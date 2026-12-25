import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { runDeploy } from '../../connectors/make/scripts/deploy.js';

const source = fileURLToPath(new URL('../../connectors/make/', import.meta.url));
const target = ['--app', 'shoplist-7utxuy', '--app-version', '1'];
const live = [...target, '--live'];
const env = { MAKE_API_KEY: 'fake-credential-never-log', MAKE_ZONE: 'us2.make.com' };
const manifestFile = 'makecomapp.json';
const commonFile = '.secrets/oauth-common.json';
const commonPath = '/api/v2/sdk/apps/connections/shoplist-7utxuy-oauth-34/common';
const common = { clientId: 'fake-client-id-never-log', clientSecret: 'fake-client-secret-never-log' };
const directories: string[] = [];

function fixture(commonSource: string | null = JSON.stringify(common)) {
    const directory = mkdtempSync(join(tmpdir(), 'shoplist-make-deploy-'));
    directories.push(directory);
    for (const name of [manifestFile, 'app', 'assets', 'connections', 'rpcs', 'modules']) {
        cpSync(join(source, name), join(directory, name), { recursive: true });
    }
    // Fixtures start from a fresh Make app, so drop the repo's recorded upload mapping.
    const manifestPath = join(directory, manifestFile);
    writeFileSync(
        manifestPath,
        JSON.stringify({ ...JSON.parse(readFileSync(manifestPath, 'utf8')), origins: [] }, null, 4),
    );
    if (commonSource !== null) {
        mkdirSync(join(directory, '.secrets'));
        writeFileSync(join(directory, commonFile), commonSource);
    }
    return directory;
}

afterEach(() => {
    vi.unstubAllGlobals();
    for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

// Exercise the installed SDK's real URL and body handling with an in-memory Make API.
function mockSdk({
    publicApp = false,
    mismatch = '',
    failCreate = false,
    commonReadback = 200,
    failCommonWrite = false,
} = {}) {
    const requests: { path: string; method: string; body: unknown }[] = [];
    const components = new Map<string, Record<string, unknown>>();
    const sections = new Map<string, string>();
    const app = '/api/v2/sdk/apps/shoplist-7utxuy';
    const version = `${app}/1`;
    const globalConnections = '/api/v2/sdk/apps/connections';
    const collection = new Map([
        [`${app}/connections`, 'appConnection'],
        [`${version}/functions`, 'appFunction'],
        [`${version}/rpcs`, 'appRpc'],
        [`${version}/modules`, 'appModule'],
    ]);
    const fetch = vi.fn((url: string, options: RequestInit) => {
        const { hostname, pathname: path } = new URL(url);
        expect(hostname).toBe(env.MAKE_ZONE);
        const method = options.method ?? 'GET';
        const contentType = new Headers(options.headers).get('content-type');
        const text = options.body?.toString() ?? '';
        const body = contentType === 'application/json' ? (JSON.parse(text) as Record<string, unknown>) : text;
        requests.push({ path, method, body });
        if (path === version && method === 'GET') {
            return Response.json({ app: { name: 'shoplist-7utxuy', version: 1, public: publicApp } });
        }
        const envelope = collection.get(path);
        if (envelope && method === 'POST' && typeof body !== 'string') {
            if (failCreate)
                return Response.json({ message: env.MAKE_API_KEY, detail: 'private server detail' }, { status: 503 });
            const connection = envelope === 'appConnection';
            const name = connection ? `shoplist-7utxuy-${String(body.type)}-34` : String(body.name);
            const detail = {
                name,
                label: body.label,
                description: body.description,
                type: body.type,
                typeId: body.typeId,
                connection: null,
                altConnection: null,
                crud: null,
            };
            const detailPath = `${connection ? globalConnections : path}/${name}`;
            components.set(detailPath, detail);
            return Response.json({ [envelope]: { name } });
        }
        if (path === `${app}/connections` && method === 'GET') {
            return Response.json({
                appConnections: [...components]
                    .filter(([name]) => name.startsWith(globalConnections))
                    .map(([, detail]) => detail),
            });
        }
        const detail = components.get(path);
        if (detail) {
            if (method === 'PATCH') Object.assign(detail, body);
            const key = collection.get(path.slice(0, path.lastIndexOf('/'))) ?? 'appConnection';
            return Response.json({ [key]: detail });
        }
        if (method === 'PUT') {
            if (path === commonPath && failCommonWrite) {
                return Response.json({ message: JSON.stringify(common) }, { status: 400 });
            }
            sections.set(path, text);
            return Response.json({ changed: true });
        }
        const saved = sections.get(path);
        if (saved !== undefined && method === 'GET') {
            if (path === commonPath) {
                if (commonReadback !== 200) return new Response(null, { status: commonReadback });
                const { clientId, clientSecret } = JSON.parse(saved);
                return Response.json({ clientSecret, clientId: mismatch === path ? 'different client ID' : clientId });
            }
            if (path.endsWith('/common'))
                return new Response(saved, { headers: { 'content-type': 'application/json' } });
            if (path.endsWith(mismatch) && mismatch) return new Response('different source');
            // Make stores groups as parsed JSON and returns them re-serialized with tabs.
            if (path.endsWith('/groups')) return new Response(JSON.stringify(JSON.parse(saved), null, '\t'));
            return new Response(saved);
        }
        return new Response(null, { status: 404 });
    });
    vi.stubGlobal('fetch', fetch);
    return { requests, fetch, components, sections };
}

describe('Make app deploy', () => {
    it('plans the manifest offline without credentials or a client', async () => {
        const connect = vi.fn();
        const out = vi.fn();
        expect(await runDeploy(['--', ...target], { env: {}, directory: fixture(null), connect, out })).toBe(0);
        const lines = out.mock.calls.map(([line]) => line);
        expect(lines.filter((line: string) => line.endsWith('would create if missing'))).toHaveLength(14);
        expect(lines.filter((line: string) => line.endsWith('would set and read back'))).toHaveLength(73);
        expect(lines).toContain('app/groups would set and read back');
        expect(lines).toContain('app/readme would set and read back');
        expect(lines.filter((line: string) => line.startsWith('function '))).toEqual([]);
        expect(lines).toContain('connection oauth/scopes would set and read back');
        expect(lines).toContain('connection oauth/common would set and read back');
        expect(lines).toContain('module makeApiCall/expect would set and read back');
        expect(lines).toContain('module watchListStores/epoch would set and read back');
        expect(lines).toContain('rpc listCategories/api would set and read back');
        expect(connect).not.toHaveBeenCalled();
    });

    it('requires the ignored OAuth Common data file before contacting the SDK on a live run', async () => {
        const connect = vi.fn();
        const out = vi.fn();
        expect(await runDeploy(live, { env, directory: fixture(null), connect, out })).toBe(1);
        expect(connect).not.toHaveBeenCalled();
        expect(out).toHaveBeenCalledWith(`connection oauth/common file is missing or unreadable: ${commonFile}.`);
    });

    it.each([
        ['malformed JSON', JSON.stringify(common).slice(0, -1)],
        ['an array', JSON.stringify([common])],
        ['a blank client ID', JSON.stringify({ ...common, clientId: ' ' })],
        ['a non-string client secret', JSON.stringify({ ...common, clientSecret: 123 })],
    ])('rejects %s in OAuth Common data without printing file contents', async (_, commonSource) => {
        const connect = vi.fn();
        const out = vi.fn();
        expect(await runDeploy(live, { env, directory: fixture(commonSource), connect, out })).toBe(1);
        expect(connect).not.toHaveBeenCalled();
        expect(out.mock.calls).toEqual([
            [
                `connection oauth/common needs a JSON object with non-empty string clientId and clientSecret in ${commonFile}.`,
            ],
        ]);
    });

    it.each([204, 404])('reports Common data as set when its readback returns HTTP %i', async (commonReadback) => {
        const out = vi.fn();
        const { requests } = mockSdk({ commonReadback });
        expect(await runDeploy(live, { env, directory: fixture(), out })).toBe(0);
        expect(requests.filter(({ path }) => path === commonPath).map(({ method }) => method)).toEqual([
            'GET',
            'PUT',
            'GET',
        ]);
        expect(out).toHaveBeenCalledWith('connection oauth/common updated');
        expect(out).toHaveBeenCalledWith('connection oauth/common readback: set, not readable');
        expect(out).toHaveBeenCalledWith('Deployment completed with an unverified readback.');
        expect(JSON.stringify(out.mock.calls)).not.toMatch(/fake-client-(?:id|secret)-never-log/);
    });

    it.each([
        [{ failCommonWrite: true }, 'Make returned HTTP 400.'],
        [{ mismatch: commonPath }, 'Readback differs from the source.'],
    ] as const)('reports OAuth Common data errors without printing credentials', async (options, message) => {
        const out = vi.fn();
        mockSdk(options);
        expect(await runDeploy(live, { env, directory: fixture(), out })).toBe(1);
        expect(out).toHaveBeenCalledWith(`connection oauth/common failed. ${message}`);
        expect(JSON.stringify(out.mock.calls)).not.toMatch(/fake-client-(?:id|secret)-never-log/);
    });

    it('creates missing components, persists both assigned connection names and only writes changed sections on rerun', async () => {
        const directory = fixture();
        const path = join(directory, manifestFile);
        const manifest = JSON.parse(readFileSync(path, 'utf8'));
        manifest.generalCodeFiles.common = 'app/common.json';
        writeFileSync(path, JSON.stringify(manifest));
        writeFileSync(join(directory, manifest.generalCodeFiles.common), '{"testOnly":true}');
        const out = vi.fn();
        const { requests, components, sections } = mockSdk();
        expect(await runDeploy(live, { env, directory, out })).toBe(0);
        expect(requests.filter(({ method }) => method === 'POST')).toHaveLength(14);
        // Every code section plus the app icon.
        expect(requests.filter(({ method }) => method === 'PUT')).toHaveLength(75);
        expect(
            requests.filter(
                (request) => request.method === 'PUT' && request.path === '/api/v2/sdk/apps/shoplist-7utxuy/1/icon',
            ),
        ).toHaveLength(1);
        expect(requests.some((request) => request.path.includes('/functions'))).toBe(false);
        expect(
            requests.find(
                ({ method, body }) =>
                    method === 'POST' &&
                    typeof body === 'object' &&
                    body !== null &&
                    'name' in body &&
                    body.name === 'makeApiCall',
            )?.body,
        ).toMatchObject({
            typeId: 12,
            subtype: 'Universal',
            moduleInitMode: 'blank',
        });
        expect(components.get('/api/v2/sdk/apps/shoplist-7utxuy/1/modules/watchListStores')).toMatchObject({
            typeId: 1,
        });
        for (const [remotePath, detail] of components) {
            if (remotePath.includes('/modules/') || remotePath.includes('/rpcs/')) {
                expect(detail).toMatchObject({
                    connection: 'shoplist-7utxuy-oauth-34',
                    altConnection: 'shoplist-7utxuy-basic-34',
                });
            }
        }
        expect(sections.get('/api/v2/sdk/apps/shoplist-7utxuy/1/common')).toBe('{"testOnly":true}');
        expect(sections.get(commonPath)).toBe(JSON.stringify(common));
        expect(out).toHaveBeenCalledWith('connection oauth/common updated');
        expect(JSON.stringify(out.mock.calls)).not.toMatch(/fake-client-(?:id|secret)-never-log/);
        const saved = readFileSync(path, 'utf8');
        const [origin] = JSON.parse(saved).origins;
        expect(origin).toMatchObject({
            appId: 'shoplist-7utxuy',
            appVersion: 1,
            baseUrl: 'https://us2.make.com/api',
            idMapping: {
                connection: [
                    { local: 'oauth', remote: 'shoplist-7utxuy-oauth-34' },
                    { local: 'apiKey', remote: 'shoplist-7utxuy-basic-34' },
                ],
            },
        });
        expect(saved).not.toContain(env.MAKE_API_KEY);
        expect(saved).not.toMatch(/fake-client-(?:id|secret)-never-log/);
        const base = join(directory, 'app/base.iml.json');
        writeFileSync(base, `${readFileSync(base, 'utf8')}\n`);
        requests.length = 0;
        out.mockClear();
        expect(await runDeploy(live, { env, directory, out })).toBe(0);
        expect(requests.filter(({ method }) => method !== 'GET')).toEqual([
            expect.objectContaining({ method: 'PUT', path: '/api/v2/sdk/apps/shoplist-7utxuy/1/icon' }),
            expect.objectContaining({ method: 'PUT', path: '/api/v2/sdk/apps/shoplist-7utxuy/1/base' }),
        ]);
        expect(out).toHaveBeenCalledWith('connection oauth unchanged');
        expect(out).toHaveBeenCalledWith('connection oauth/common unchanged');
        expect(out).toHaveBeenCalledWith('module searchStores/expect unchanged');
        expect(out).toHaveBeenCalledWith('app/groups unchanged');
    });

    it('fails and stops when a section does not read back exactly', async () => {
        const out = vi.fn();
        const { requests } = mockSdk({ mismatch: '/base' });
        expect(await runDeploy(live, { env, directory: fixture(), out })).toBe(1);
        expect(out).toHaveBeenCalledWith('app/base failed. Readback differs from the source.');
        expect(requests.at(-1)).toMatchObject({ method: 'GET', path: '/api/v2/sdk/apps/shoplist-7utxuy/1/base' });
    });

    it('refuses a public app before any write', async () => {
        const out = vi.fn();
        const { requests } = mockSdk({ publicApp: true });
        expect(await runDeploy(live, { env, directory: fixture(), out })).toBe(1);
        expect(requests.map(({ method }) => method)).toEqual(['GET']);
        expect(out).toHaveBeenCalledWith(expect.stringContaining('private'));
    });

    it('requires confirmation of custom IML function access before contacting the SDK', async () => {
        const directory = fixture();
        const path = join(directory, manifestFile);
        const manifest = JSON.parse(readFileSync(path, 'utf8'));
        manifest.components.function.fixture = { codeFiles: { code: 'fixture.js' } };
        writeFileSync(path, JSON.stringify(manifest));
        writeFileSync(join(directory, 'fixture.js'), 'function fixture() { return true; }');
        const { fetch } = mockSdk();
        const out = vi.fn();
        expect(await runDeploy(live, { env, directory, out })).toBe(1);
        expect(fetch).not.toHaveBeenCalled();
        expect(out).toHaveBeenCalledWith(expect.stringContaining('--iml-enabled'));
    });

    it('does not retry an uncertain create or expose an error body or credentials', async () => {
        const directory = fixture();
        const out = vi.fn();
        const { requests } = mockSdk({ failCreate: true });
        expect(await runDeploy(live, { env, directory, out })).toBe(1);
        expect(await runDeploy(live, { env, directory, out })).toBe(1);
        expect(requests.filter(({ method }) => method === 'POST')).toHaveLength(1);
        expect(out).toHaveBeenCalledWith(expect.stringContaining('HTTP 503'));
        expect(out).toHaveBeenCalledWith(expect.stringContaining('create is pending'));
        expect(JSON.stringify(out.mock.calls)).not.toMatch(
            /fake-credential-never-log|us2\.make\.com|private server detail/,
        );
    });
});
