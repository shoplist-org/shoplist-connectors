import nock from 'nock';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppTester } from 'zapier-platform-core';

import { authentication } from '../../connectors/zapier/src/authentication.js';
import app from '../../connectors/zapier/src/index.js';

const testApp = createAppTester(app);
const oauthHost = 'https://app.shoplist.co';
const apiHost = 'https://api.shoplist.co';
const tokenPath = '/api/auth/oauth2/token';
const redirectUri = 'https://zapier.com/dashboard/auth/oauth/return/App123456CLIAPI/';
const resource = 'https://api.shoplist.co/v1';
const authData = { access_token: 'fake-access-token', refresh_token: 'fake-refresh-token' };
const clientCredentials = { client_id: 'fake-client-id', client_secret: 'fake-client-secret', resource };
const store = { id: 'store_example', domain: 'shop.example', name: 'Example Shop' };
const appRecord = { id: 'app_example', handle: 'example-app', name: 'Example App' };
const requestId = 'req_example';
const { findStores, findStore, findApp, findContacts, findAppStores } = app.searches;
const { countStores, enrichDomains, revealContacts } = app.creates;

function shoplist(token = authData.access_token) {
    return nock(apiHost, {
        reqheaders: { authorization: `Bearer ${token}`, 'user-agent': 'shoplist-zapier (Zapier)' },
    });
}

function tokenEndpoint() {
    return nock(oauthHost, {
        reqheaders: { 'content-type': 'application/x-www-form-urlencoded' },
        badheaders: ['authorization'],
    });
}

function problem(code: string, detail: string) {
    return JSON.stringify({ code, detail, request_id: requestId });
}

const problemHeaders = { 'Content-Type': 'application/problem+json' };

beforeEach(() => {
    nock.disableNetConnect();
    vi.stubEnv('CLIENT_ID', clientCredentials.client_id);
    vi.stubEnv('CLIENT_SECRET', clientCredentials.client_secret);
});

afterEach(() => {
    const pending = nock.pendingMocks();
    nock.cleanAll();
    nock.enableNetConnect();
    vi.unstubAllEnvs();
    expect(pending).toEqual([]);
});

describe('Shoplist Zapier OAuth', () => {
    it('renders the partner authorization URL and opts into Zapier-managed PKCE', async () => {
        const oauth = authentication.oauth2Config;
        expect(oauth.enablePkce).toBe(true);
        expect(oauth.scope).toBe('offline_access stores:read apps:read contacts:search contacts:reveal');
        const url = new URL(
            String(
                await testApp(oauth.authorizeUrl, { inputData: { redirect_uri: redirectUri, state: 'fake-state' } }),
            ),
        );

        expect(url.origin + url.pathname).toBe(`${oauthHost}/api/auth/oauth2/authorize`);
        expect(Object.fromEntries(url.searchParams)).toEqual({
            client_id: clientCredentials.client_id,
            redirect_uri: redirectUri,
            state: 'fake-state',
            response_type: 'code',
            scope: oauth.scope,
            resource,
        });
    });

    it('exchanges the code with the resource, client credentials and Zapier-supplied verifier in the body', async () => {
        const code = 'fake-code';
        const codeVerifier = 'fake-verifier-for-the-mocked-oauth-code-exchange';
        tokenEndpoint()
            .post(tokenPath, {
                ...clientCredentials,
                grant_type: 'authorization_code',
                code,
                redirect_uri: redirectUri,
                code_verifier: codeVerifier,
            })
            .reply(200, authData);

        await expect(
            testApp(authentication.oauth2Config.getAccessToken, {
                inputData: { code, redirect_uri: redirectUri, code_verifier: codeVerifier },
            }),
        ).resolves.toEqual(authData);
    });

    it('tests GET /v1/me and labels the connection from the test response', async () => {
        shoplist()
            .get('/v1/me')
            .reply(200, {
                data: { object: 'principal', kind: 'oauth', team: { id: 'team_example', name: 'Team Example' } },
            });

        const inputData = await testApp(authentication.test, { authData });
        await expect(testApp(authentication.connectionLabel, { inputData })).resolves.toBe('Team Example');
    });

    it('labels a connection to an unnamed team with its short workspace ID, never the app name', async () => {
        shoplist()
            .get('/v1/me')
            .reply(200, {
                data: {
                    object: 'principal',
                    kind: 'oauth',
                    team: { id: '3f2a9c1e-0000-4000-8000-000000000000', name: null },
                },
            });

        const inputData = await testApp(authentication.test, { authData });
        await expect(testApp(authentication.connectionLabel, { inputData })).resolves.toBe('Workspace 3f2a9c1e');
    });

    it('signals an automatic refresh on 401 and can replay with the refreshed access token', async () => {
        const oauth = authentication.oauth2Config;
        expect(oauth.autoRefresh).toBe(true);
        shoplist()
            .get('/v1/stores/shop.example')
            .reply(401, problem('unauthenticated', 'Token expired.'), problemHeaders);
        const inputData = { store: 'shop.example' };
        await expect(testApp(findStore.operation.perform, { authData, inputData })).rejects.toMatchObject({
            name: 'RefreshAuthError',
        });

        // createAppTester runs one handler at a time. Zapier's host orchestrates these next two calls.
        const refreshed = { access_token: 'fake-renewed-access-token', refresh_token: 'fake-renewed-refresh-token' };
        tokenEndpoint()
            .post(tokenPath, {
                ...clientCredentials,
                grant_type: 'refresh_token',
                refresh_token: authData.refresh_token,
            })
            .reply(200, refreshed);
        await expect(testApp(oauth.refreshAccessToken, { authData })).resolves.toEqual(refreshed);

        shoplist(refreshed.access_token).get('/v1/stores/shop.example').reply(200, { data: store });
        await expect(testApp(findStore.operation.perform, { authData: refreshed, inputData })).resolves.toEqual([
            store,
        ]);
    });
});

describe('Shoplist Zapier actions', () => {
    it('finds the first N stores across short pages in API order', async () => {
        const secondStore = { id: 'store_second', domain: 'second.example' };
        const filters = { countries: ['US'], require_email: false, include_closed: true };
        shoplist()
            .matchHeader('idempotency-key', /.+/)
            .post('/v1/stores/search', { filters, limit: 2, sort: 'newest', cursor: 'start' })
            .reply(200, { data: [store], has_more: true, next_cursor: 'next' })
            .post('/v1/stores/search', { filters, limit: 1, sort: 'newest', cursor: 'next' })
            .reply(200, { data: [secondStore], has_more: true, next_cursor: 'unused' });

        const inputData = {
            filters: '{"countries":["GB"],"require_email":true,"include_closed":true}',
            countries: ['US'],
            require_email: false,
            limit: '2',
            sort: 'newest' as const,
            cursor: 'start',
        };
        await expect(testApp(findStores.operation.perform, { authData, inputData })).resolves.toEqual([
            store,
            secondStore,
        ]);
    });

    it('returns no matches so Zapier can continue without creating a record', async () => {
        shoplist()
            .post('/v1/stores/search', { filters: {}, limit: 25, sort: 'top' })
            .reply(200, { data: [], has_more: false, next_cursor: null });

        await expect(testApp(findStores.operation.perform, { authData })).resolves.toEqual([]);
    });

    it('drops the empty inputs Zapier no longer cleans, so blank optional fields keep their defaults', async () => {
        shoplist()
            .post('/v1/stores/search', { filters: {}, limit: 25, sort: 'top' })
            .reply(200, { data: [], has_more: false, next_cursor: null });

        expect(findStores.operation).toHaveProperty('cleanInputData', false);
        await expect(
            testApp(findStores.operation.perform, {
                authData,
                // Blank values as Zapier now passes them, which the typed input does not allow.
                inputData: { limit: '', sort: '', cursor: '', filters: '', categories: [''], has_email: null } as never,
            }),
        ).resolves.toEqual([]);
    });

    it('rejects an out-of-range result limit before sending a request', async () => {
        await expect(testApp(findStores.operation.perform, { authData, inputData: { limit: 101 } })).rejects.toThrow(
            'Maximum Results must be an integer from 1 to 100.',
        );
    });

    it('fails cleanly when the search cursor repeats', async () => {
        shoplist()
            .post('/v1/stores/search', { filters: {}, limit: 25, sort: 'top', cursor: 'repeat' })
            .reply(200, { data: [store], has_more: true, next_cursor: 'repeat' });

        await expect(
            testApp(findStores.operation.perform, { authData, inputData: { cursor: 'repeat' } }),
        ).rejects.toThrow('Shoplist returned a missing or repeated search cursor.');
    });

    it.each(['shop.example', 'store_example'])('finds one store by %s', async (identifier) => {
        shoplist().get(`/v1/stores/${identifier}`).reply(200, { data: store });
        await expect(
            testApp(findStore.operation.perform, { authData, inputData: { store: identifier } }),
        ).resolves.toEqual([store]);
    });

    it.each(['app_example', 'example-app'])('finds one app by %s', async (identifier) => {
        shoplist().get(`/v1/apps/${identifier}`).reply(200, { data: appRecord });
        await expect(testApp(findApp.operation.perform, { authData, inputData: { app: identifier } })).resolves.toEqual(
            [appRecord],
        );
    });

    it('returns empty search results only for a Shoplist not-found problem', async () => {
        shoplist()
            .get('/v1/stores/missing.example')
            .reply(404, problem('not_found', 'Store not found.'), problemHeaders);
        shoplist().get('/v1/apps/missing-app').reply(404, problem('not_found', 'App not found.'), problemHeaders);

        await expect(
            testApp(findStore.operation.perform, { authData, inputData: { store: 'missing.example' } }),
        ).resolves.toEqual([]);
        await expect(
            testApp(findApp.operation.perform, { authData, inputData: { app: 'missing-app' } }),
        ).resolves.toEqual([]);
    });

    it('enriches domains in order and returns a line item for each input', async () => {
        const data = [
            { input: 'https://shop.example/', normalized: 'shop.example', outcome: 'found', store },
            { input: 'miss.example', normalized: 'miss.example', outcome: 'not_found', store: null },
            { input: 'shop.example', normalized: 'shop.example', outcome: 'found', store },
        ];
        shoplist()
            .matchHeader('idempotency-key', /.+/)
            .post('/v1/stores/enrich', { domains: data.map((item) => item.input) })
            .reply(200, { data });

        const inputData = { domains: 'https://shop.example/, miss.example\nshop.example' };
        await expect(testApp(enrichDomains.operation.perform, { authData, inputData })).resolves.toEqual({ data });
    });

    it('enriches one domain per list entry and still splits an entry that holds several', async () => {
        shoplist()
            .post('/v1/stores/enrich', { domains: ['one.example', 'two.example', 'three.example'] })
            .reply(200, { data: [] });

        const inputData = { domains: ['one.example', 'two.example, three.example'] };
        await expect(testApp(enrichDomains.operation.perform, { authData, inputData })).resolves.toEqual({ data: [] });
    });

    it('counts stores using the same filters as Find Stores', async () => {
        const body = { data: { count: 7, counted_at: '2026-01-01T00:00:00Z' } };
        shoplist()
            .post('/v1/stores/count', { filters: { countries: ['GB'] } })
            .reply(200, body);

        const inputData = { filters: '{"countries":["US"]}', countries: ['GB'] };
        await expect(testApp(countStores.operation.perform, { authData, inputData })).resolves.toEqual(body);
    });

    it('finds masked contacts across short pages with the same search fields', async () => {
        const filters = { query: 'Operations', title: 'Manager', seniority: 'Lead', store_domain: 'shop.example' };
        const first = { id: 'contact_one', masked_name: 'J*** D**', revealed: false };
        const second = { id: 'contact_two', masked_name: 'B** A**', revealed: false };
        shoplist()
            .post('/v1/contacts/search', { filters, limit: 2, cursor: 'start' })
            .reply(200, { data: [first], has_more: true, next_cursor: 'next' })
            .post('/v1/contacts/search', { filters, limit: 1, cursor: 'next' })
            .reply(200, { data: [second], has_more: false, next_cursor: null });
        await expect(
            testApp(findContacts.operation.perform, { authData, inputData: { ...filters, limit: 2, cursor: 'start' } }),
        ).resolves.toEqual([first, second]);
    });

    it('returns an empty array for an empty contact page with the default limit', async () => {
        shoplist()
            .post('/v1/contacts/search', { filters: {}, limit: 20 })
            .reply(200, { data: [], has_more: false, next_cursor: null });
        await expect(testApp(findContacts.operation.perform, { authData })).resolves.toEqual([]);
    });

    it('reveals in request order and sends the same key for the same IDs and limit in any order', async () => {
        const input = { contact_ids: ['contact_b', 'contact_a'], max_credits: 0 };
        const reversed = { ...input, contact_ids: ['contact_a', 'contact_b'] };
        const outcomes = [
            { contact_id: 'contact_b', outcome: 'not_found', contact: null },
            { contact_id: 'contact_a', outcome: 'store_locked', contact: null },
        ];
        let sentKey: string | undefined;
        shoplist()
            .matchHeader('idempotency-key', (value) => {
                sentKey = String(value);
                return /^[a-f0-9]{64}$/.test(sentKey);
            })
            .post('/v1/contacts/reveal', input)
            .reply(200, { data: outcomes });
        await expect(
            testApp(revealContacts.operation.perform, { authData, inputData: { contact_ids: input.contact_ids } }),
        ).resolves.toEqual({ data: outcomes });
        expect(sentKey).toMatch(/^[a-f0-9]{64}$/);

        shoplist()
            .matchHeader('idempotency-key', sentKey!)
            .post('/v1/contacts/reveal', reversed)
            .reply(200, { data: [...outcomes].reverse() });
        await expect(testApp(revealContacts.operation.perform, { authData, inputData: reversed })).resolves.toEqual({
            data: [...outcomes].reverse(),
        });
    });

    it('finds stores using an app handle with form fields over the advanced JSON', async () => {
        const inputData = {
            app: 'example-app',
            filters: '{"require_phone":false,"include_closed":true}',
            require_phone: true,
            categories: ['category-id'],
            apps_any: ['app-id'],
            traffic_tiers: ['tier-from-taxonomy'],
            shopify_plus_only: true,
            cursor: 'first',
        };
        const filters = {
            require_phone: true,
            include_closed: true,
            categories: ['category-id'],
            apps_any: ['app-id'],
            traffic_tiers: ['tier-from-taxonomy'],
            shopify_plus_only: true,
        };
        shoplist()
            .matchHeader('idempotency-key', /.+/)
            .post('/v1/apps/example-app/stores', { filters, sort: 'top', limit: 25, cursor: 'first' })
            .reply(200, { data: [store], has_more: false, next_cursor: null });
        await expect(testApp(findAppStores.operation.perform, { authData, inputData })).resolves.toEqual([store]);
    });

    it.each([
        ['listCountries', 'countries'],
        ['listCategories', 'categories'],
        ['listTrafficTiers', 'traffic_tiers'],
    ] as const)('loads the hidden %s dropdown from the API taxonomy', async (key, field) => {
        shoplist()
            .get('/v1/taxonomy')
            .reply(200, { data: { [field]: [{ value: 'value', label: 'Label' }] } });
        const trigger = app.triggers[key];
        expect(trigger.display.hidden).toBe(true);
        await expect(testApp(trigger.operation.perform, { authData })).resolves.toEqual([
            { id: 'value', name: 'Label' },
        ]);
    });

    it.each([
        {
            trigger: app.triggers.listApps,
            path: '/v1/apps/search',
            body: { limit: 100 },
            item: { id: 'app_example', name: 'Example App' },
            option: { id: 'app_example', name: 'Example App' },
        },
        {
            trigger: app.triggers.listContacts,
            path: '/v1/contacts/search',
            body: { filters: {}, limit: 50 },
            item: { id: 'contact_example', masked_name: 'J*** D**', title: 'Founder' },
            option: { id: 'contact_example', name: 'J*** D**, Founder' },
        },
    ])(
        'pages the dropdown served by $path and stops after the last page',
        async ({ trigger, path, body, item, option }) => {
            let stored: string | undefined;
            const perform = async (page: number) =>
                trigger.operation.perform(
                    {
                        request: async ({ url, body: sent }: { url: string; body: string }) => {
                            const cursor = page ? { cursor: 'next' } : {};
                            expect(url).toBe(`${apiHost}${path}`);
                            expect(JSON.parse(sent)).toEqual({ ...body, ...cursor });
                            return {
                                status: 200,
                                headers: new Headers(),
                                content: JSON.stringify({
                                    data: [item],
                                    has_more: !page,
                                    next_cursor: page ? null : 'next',
                                }),
                            };
                        },
                        cursor: {
                            get: async () => stored,
                            set: async (value: string) => {
                                stored = value;
                            },
                        },
                    } as never,
                    { authData, inputData: {}, meta: { page } } as never,
                );

            await expect(perform(0)).resolves.toEqual([option]);
            await expect(perform(1)).resolves.toEqual([option]);
            await expect(perform(2)).resolves.toEqual([]);
        },
    );

    it('names no other service, uses plural verbs and keeps every existing key', () => {
        const { version: _version, ...definition } = app;
        const visible = JSON.stringify(definition, (key, value) =>
            // Keys and OAuth settings never show in the editor.
            ['key', 'dynamic', 'search', 'authentication'].includes(key) ? undefined : value,
        );
        expect(visible).not.toMatch(/shopify|app store/i);
        for (const { display } of [...Object.values(app.searches), ...Object.values(app.creates)]) {
            expect(display.description).toMatch(/^(Finds|Gets) .+\.$/);
            expect(display.description).not.toContain('Shoplist');
        }
        // Renaming one of these would break saved Zaps.
        expect(findAppStores.operation.inputFields.map(({ key }) => key)).toEqual([
            'app',
            'countries',
            'categories',
            'apps_any',
            'traffic_tiers',
            'shopify_plus_only',
            'require_email',
            'require_phone',
            'filters',
            'limit',
            'sort',
            'cursor',
        ]);
    });

    it.each(['{broken', '[]'])('rejects invalid filters (%s) before sending a request', async (filters) => {
        await expect(testApp(countStores.operation.perform, { authData, inputData: { filters } })).rejects.toThrow(
            'Advanced filters must be a valid JSON object.',
        );
    });

    it('maps Shoplist problem details, status, code and request ID into the Zapier error', async () => {
        shoplist()
            .get('/v1/apps/example-app')
            .reply(403, problem('insufficient_scope', 'Missing apps:read.'), problemHeaders);

        await expect(
            testApp(findApp.operation.perform, { authData, inputData: { app: 'example-app' } }),
        ).rejects.toMatchObject({
            name: 'AppError',
            message: JSON.stringify({
                message: `Missing apps:read. (Request ID: ${requestId})`,
                code: 'insufficient_scope',
                status: 403,
            }),
        });
    });

    it('passes rate limits through Zapier with the server retry delay', async () => {
        shoplist().post('/v1/stores/count', { filters: {} }).reply(429, {}, { 'Retry-After': '12' });

        await expect(testApp(countStores.operation.perform, { authData })).rejects.toMatchObject({
            name: 'ThrottledError',
            message: expect.stringContaining('"delay":12'),
        });
    });
});
