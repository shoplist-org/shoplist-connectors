import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

import {
    CONNECTOR_USER_AGENTS,
    partnerOAuth,
    SHOPLIST_API_URL,
    storeBooleanFields,
    storeListFields,
} from '@shoplist/api-client';
import { describe, expect, it } from 'vitest';

const app = new URL('../../connectors/make/', import.meta.url);

function readJson<T = unknown>(file: URL): T {
    return JSON.parse(readFileSync(file, 'utf8')) as T;
}

type CodeFiles = Record<string, string>;
type Component = {
    label: string;
    description?: string;
    moduleType?: string;
    connectionType?: string;
    connection?: string;
    altConnection?: string;
    codeFiles: CodeFiles;
};
type Request = {
    url: string;
    method: string;
    type?: string;
    headers?: Record<string, string>;
    qs?: Record<string, string>;
    body?: Record<string, string | Record<string, string>>;
    response: Record<string, unknown>;
    pagination?: Pick<Request, 'body' | 'headers' | 'qs'> & { condition: string };
    log?: { sanitize: string[] };
};
type Field = {
    name: string;
    type: string;
    required?: boolean;
    options?: { value: string }[] | string;
    multiple?: boolean;
    validate?: Record<string, string | number>;
    spec?: Field[] | { spec: Field[] };
};
type OpenApiOperation = {
    operationId: string;
    parameters: { name: string; in: string; required?: boolean; schema: { pattern?: string } }[];
    requestBody?: {
        content: {
            'application/json': {
                schema: {
                    required: string[];
                    properties: Record<
                        string,
                        { minItems?: number; maxItems?: number; enum?: string[]; items?: { enum?: string[] } }
                    >;
                };
            };
        };
    };
};

const manifest = readJson<{
    generalCodeFiles: { base: string };
    components: {
        connection: Record<string, Component>;
        module: Record<string, Component>;
        function: Record<string, Component>;
        rpc: Record<string, Component>;
    };
    origins: unknown[];
}>(new URL('makecomapp.json', app));
const { connection, module: modules, rpc } = manifest.components;
const openapi = readJson<{ paths: Record<string, Record<string, OpenApiOperation>> }>(
    new URL('../../packages/client/openapi/v1.json', import.meta.url),
);

function readBlock<T>(component: Component, block: string): T {
    return readJson<T>(new URL(component.codeFiles[block], app));
}

const operationIds = {
    searchStores: 'searchStores',
    getStore: 'getStore',
    enrichDomains: 'enrichStores',
    countStores: 'countStores',
    getApp: 'getApp',
    findContacts: 'searchContacts',
    revealContacts: 'revealContacts',
    findAppStores: 'listAppStores',
    watchListStores: 'listListStores',
};

// Models the JavaScript-compatible expressions under test, without using Make's runtime.
function evaluateIml<T>(expression: string, values: Record<string, unknown>): T {
    expect(expression).toMatch(/^\{\{.*\}\}$/);
    return runInNewContext(expression.slice(2, -2), {
        replace: (text: string, regex: string, replacement: string) => {
            const end = regex.lastIndexOf('/');
            return text.replace(new RegExp(regex.slice(1, end), regex.slice(end + 1)), replacement);
        },
        ...values,
    }) as T;
}

describe('Make Custom App', () => {
    it('sends the shared Make user agent from every file that sets one', () => {
        const files = readdirSync(app, { recursive: true, encoding: 'utf8' }).filter(
            (file) => file.endsWith('.json') && !file.includes('node_modules'),
        );
        const agents = files.flatMap((file) =>
            [...readFileSync(new URL(file, app), 'utf8').matchAll(/"user-agent":\s*"([^"]*)"/gi)].map(([, agent]) => [
                file,
                agent,
            ]),
        );
        expect(agents.length).toBeGreaterThanOrEqual(3);
        for (const [file, agent] of agents) expect(agent, file).toBe(CONNECTOR_USER_AGENTS.make);
    });

    it('ships no custom IML functions or references', () => {
        expect(manifest.components.function).toEqual({});
        expect(existsSync(new URL('functions/', app))).toBe(false);
        for (const file of readdirSync(app, { encoding: 'utf8', recursive: true })) {
            if (!file.startsWith('.') && /\.(?:json|[cm]?[jt]s|md)$/.test(file)) {
                expect(readFileSync(new URL(file, app), 'utf8'), file).not.toMatch(
                    /shoplistBase64Url|shoplistApiRequest|parseShoplistDates/,
                );
            }
        }
    });

    it('exposes nine named operations and one universal module with both connection choices', () => {
        expect(manifest.origins).toHaveLength(1);
        expect(manifest.origins[0]).toMatchObject({
            appId: 'shoplist-7utxuy',
            appVersion: 1,
            baseUrl: 'https://us2.make.com/api',
        });
        expect(JSON.stringify(manifest.origins)).not.toMatch(/apiKey"\s*:|token/i);
        expect(Object.keys(modules).sort()).toEqual([...Object.keys(operationIds), 'makeApiCall'].sort());
        expect(connection.oauth.connectionType).toBe('oauth');
        expect(connection.apiKey.connectionType).toBe('basic');

        for (const [key, module] of Object.entries(modules)) {
            expect(module.connection).toBe('oauth');
            expect(module.altConnection).toBe('apiKey');
            const searchModules = ['searchStores', 'findContacts', 'findAppStores'];
            const otherTypes: Record<string, string> = { makeApiCall: 'universal', watchListStores: 'trigger' };
            expect(module.moduleType).toBe(otherTypes[key] ?? (searchModules.includes(key) ? 'search' : 'action'));
            expect(module.description!.length).toBeLessThan(120);
            expect(Object.keys(module.codeFiles)).toEqual(
                expect.arrayContaining(['staticParams', 'communication', 'interface']),
            );
            // Make's triggers have only static parameters, and only triggers have an epoch panel.
            const trigger = module.moduleType === 'trigger';
            expect('mappableParams' in module.codeFiles, key).toBe(!trigger);
            expect('epoch' in module.codeFiles, key).toBe(trigger);
        }
        const groups = readJson<{ label: string; modules: string[] }[]>(new URL('app/groups.json', app));
        expect(groups.flatMap((group) => group.modules).sort()).toEqual(Object.keys(modules).sort());
        expect(groups).toContainEqual({ label: 'Lists', modules: ['watchListStores'] });
    });

    it.each(Object.entries(operationIds))('%s matches the OpenAPI operation %s', (key, operationId) => {
        const module = modules[key];
        const request = readBlock<Request>(module, 'communication');
        const parameters = readBlock<Field[]>(
            module,
            module.moduleType === 'trigger' ? 'staticParams' : 'mappableParams',
        );
        const pathParameters: string[] = [];
        const path = request.url.replace(/{{encodeURL\(parameters\.(\w+)\)}}/g, (_, name: string) => {
            pathParameters.push(name);
            return `{${name}}`;
        });
        const operation = openapi.paths[`/v1${path}`]?.[request.method.toLowerCase()];
        expect(operation?.operationId).toBe(operationId);

        const bodySchema = operation.requestBody?.content['application/json'].schema;
        const bodyKeys = Object.keys(request.body ?? {}).sort();
        expect(Object.keys(bodySchema?.properties ?? {})).toEqual(expect.arrayContaining(bodyKeys));
        expect(bodyKeys).toEqual(expect.arrayContaining(bodySchema?.required ?? []));
        expect(pathParameters.sort()).toEqual(
            operation.parameters
                .filter((parameter) => parameter.in === 'path')
                .map(({ name }) => name)
                .sort(),
        );
        expect(Object.keys({ ...request.qs, ...request.pagination?.qs }).sort()).toEqual(
            operation.parameters
                .filter((parameter) => parameter.in === 'query')
                .map(({ name }) => name)
                .sort(),
        );
        expect(Object.keys(request.headers ?? {}).sort()).toEqual(
            operation.parameters
                .filter((parameter) => parameter.in === 'header')
                .map(({ name }) => name)
                .sort(),
        );
        expect(parameters.filter(({ required }) => required).map(({ name }) => name)).toEqual(
            expect.arrayContaining([
                ...(bodySchema?.required ?? []).filter((name) => name !== 'filters'),
                ...operation.parameters
                    .filter(({ required, in: source }) => required && source !== 'header')
                    .map(({ name }) => name),
            ]),
        );

        if (request.body) expect(request.type).toBe('json');
        for (const [name, expression] of Object.entries({ ...request.body, ...request.qs })) {
            // The trigger sets its own page size and start time.
            const fixed = module.moduleType === 'trigger' ? ['limit', 'joined_after'] : ['filters'];
            if (!fixed.includes(name)) expect(expression).toMatch(new RegExp(String.raw`parameters\.${name}\b`));
        }
        if (pathParameters.length) expect(request).toMatchObject({ encodeUrl: false });
        if (request.pagination?.body) expect(Object.keys(request.pagination.body ?? {}).sort()).toEqual(bodyKeys);

        for (const parameter of parameters) {
            const bodyField = bodySchema?.properties[parameter.name];
            const enumValues = bodyField?.enum ?? bodyField?.items?.enum;
            if (enumValues && Array.isArray(parameter.options)) {
                expect(parameter.options.map(({ value }) => value).sort()).toEqual([...enumValues].sort());
            }
            if (bodyField?.minItems !== undefined) expect(parameter.validate?.minItems).toBe(bodyField.minItems);
            if (bodyField?.maxItems !== undefined) expect(parameter.validate?.maxItems).toBe(bodyField.maxItems);
        }
        const idempotency = parameters.find(({ name }) => name === 'idempotencyKey');
        if (idempotency) {
            expect(request.headers?.['Idempotency-Key']).toContain('parameters.idempotencyKey');
            expect(idempotency.validate?.pattern).toBe(
                operation.parameters.find(({ name }) => name === 'Idempotency-Key')?.schema.pattern,
            );
        }

        const interfaceFields = readBlock<Field[]>(module, 'interface');
        expect(interfaceFields.length).toBeGreaterThan(0);
    });

    it.each([
        ['searchStores', 100, 25],
        ['findAppStores', 100, 25],
        ['findContacts', 50, 20],
    ] as const)('uses Shoplist cursors for %s with a bounded result count', (moduleName, max, fallback) => {
        const { body, pagination, response } = readBlock<Request>(modules[moduleName], 'communication');
        const parameters = readBlock<(Field & { default: number })[]>(modules[moduleName], 'mappableParams');
        expect(parameters.find(({ name }) => name === 'limit')?.default).toBe(fallback);
        expect(parameters.at(-1)).toMatchObject({ name: 'limit', validate: { max: expect.any(Number) } });
        expect(parameters.at(-1)?.validate?.max).toBeGreaterThan(max);
        expect(body).toMatchObject({
            limit: `{{min(${max}, parameters.limit)}}`,
            cursor: '{{ifempty(parameters.cursor, undefined)}}',
        });
        expect(pagination).toMatchObject({
            condition: expect.stringContaining('body.has_more && body.next_cursor && temp.remaining > 0'),
            body: { ...body, limit: `{{min(${max}, temp.remaining)}}`, cursor: '{{body.next_cursor}}' },
        });
        expect(response).toMatchObject({
            temp: { remaining: '{{ifempty(temp.remaining, parameters.limit) - length(body.data)}}' },
            iterate: '{{body.data}}',
            output: moduleName === 'findContacts' ? '{{item}}' : expect.stringContaining('parseDate(item.'),
            limit: '{{parameters.limit}}',
        });
    });

    it('maps the four optional contact inputs to the API filter object', () => {
        const { body } = readBlock<Request>(modules.findContacts, 'communication');
        expect(body?.filters).toEqual(
            Object.fromEntries(
                ['query', 'title', 'seniority', 'store_domain'].map((name) => [
                    name,
                    `{{ifempty(trim(ifempty(parameters.${name}, '')), undefined)}}`,
                ]),
            ),
        );
    });

    it('forms the reveal key from sorted contact IDs and the credit limit, and sends the original ID order', () => {
        const request = readBlock<Request>(modules.revealContacts, 'communication');
        expect(request.headers).toEqual({
            'Idempotency-Key':
                "{{sha256(createJSON(sort(parameters.contact_ids, 'asc')) + ':' + ifempty(parameters.max_credits, 0), 'hex')}}",
        });
        expect(request.body).toEqual({
            contact_ids: '{{parameters.contact_ids}}',
            max_credits: '{{ifempty(parameters.max_credits, 0)}}',
        });
        expect(request.response.output).toBe('{{body}}');
    });

    it.each(['searchStores', 'countStores', 'findAppStores'])(
        'uses taxonomy-backed categories and replaces only populated JSON fields in %s',
        (moduleName) => {
            const request = readBlock<Request>(modules[moduleName], 'communication');
            const parameters = readBlock<Field[]>(modules[moduleName], 'mappableParams');
            const filterNames = [...Object.keys(storeListFields), ...Object.keys(storeBooleanFields), 'filters'];
            expect(parameters.map(({ name }) => name)).toEqual(expect.arrayContaining(filterNames));
            expect(parameters.find(({ name }) => name === 'categories')).toMatchObject({
                type: 'select',
                multiple: true,
                options: 'rpc://listCategories?limit=500',
            });
            const expression = request.body?.filters as string;
            expect(expression).toContain("toArray(omit(ifempty(parameters.filters, parseJSON('{}')), ");
            expect(expression).toContain('toArray(pick(parameters, ');
            for (const field of Object.keys(storeBooleanFields)) {
                expect(expression).toContain(`if(ifempty(parameters.${field}, null) != null, '${field}', '')`);
            }
            for (const field of Object.keys(storeListFields)) {
                expect(expression).toContain(
                    `if(length(ifempty(parameters.${field}, parseJSON('[]'))) > 0, '${field}', '')`,
                );
            }
        },
    );

    it('fetches categories from Shoplist taxonomy with either connection', () => {
        expect(rpc.listCategories).toMatchObject({ connection: 'oauth', altConnection: 'apiKey' });
        expect(readBlock(rpc.listCategories, 'communication')).toMatchObject({
            url: '/taxonomy',
            method: 'GET',
            response: {
                limit: '{{min(500, max(1, parseNumber(toString(ifempty(parameters.limit, 500)))))}}',
                iterate: '{{body.data.categories}}',
                output: { value: '{{item.value}}', label: '{{item.label}}' },
            },
        });
        expect(readBlock(rpc.listCategories, 'params')).toEqual([
            { name: 'limit', label: 'Limit', type: 'integer', default: 500, validate: { min: 1, max: 500 } },
        ]);
    });

    it('lists every store list with its store count for either connection', () => {
        expect(rpc.listLists).toMatchObject({ connection: 'oauth', altConnection: 'apiKey' });
        const request = readBlock<Request>(rpc.listLists, 'communication');
        expect(openapi.paths[`/v1${request.url}`].get.operationId).toBe('listLists');
        expect(request).toMatchObject({
            method: 'GET',
            qs: { limit: 100 },
            pagination: { condition: '{{body.has_more && body.next_cursor}}', qs: { cursor: '{{body.next_cursor}}' } },
            response: {
                limit: '{{min(300, max(1, parseNumber(toString(ifempty(parameters.limit, 300)))))}}',
                iterate: '{{body.data}}',
                output: { value: '{{item.id}}' },
            },
        });
        const { label } = request.response.output as { label: string };
        for (const [count, text] of [
            [1, 'Stores to call (1 store)'],
            [214, 'Stores to call (214 stores)'],
            [1500, 'Stores to call (1,500 stores)'],
        ] as const) {
            const helpers = {
                formatNumber: (value: number) => value.toLocaleString('en-US'),
                when: (test: boolean, yes: string, no: string) => (test ? yes : no),
                item: { name: 'Stores to call', store_count: count },
            };
            expect(evaluateIml(label.replaceAll('if(', 'when('), helpers)).toBe(text);
        }
    });

    describe('Watch new stores on a list', () => {
        const trigger = modules.watchListStores;
        const request = readBlock<Request>(trigger, 'communication');

        it('takes a list, the shared groups with contact channels, and a limit', () => {
            const parameters = readBlock<(Field & { default?: unknown })[]>(trigger, 'staticParams');
            const include = readBlock<(Field & { default: string[] })[]>(modules.searchStores, 'mappableParams').find(
                ({ name }) => name === 'include',
            )!;
            expect(parameters).toEqual([
                expect.objectContaining({
                    name: 'list',
                    type: 'select',
                    required: true,
                    options: 'rpc://listLists?limit=300',
                }),
                { ...include, default: [...include.default, 'contact_channels'] },
                expect.objectContaining({ name: 'limit', required: true, default: 100 }),
            ]);
            expect(readBlock(trigger, 'scope')).toEqual(['lists:read']);
        });

        // Models Make's date functions on a last date that Make keeps to the millisecond.
        const joinedAfter = (lastDate?: string) =>
            evaluateIml<string>(request.qs!.joined_after.replace('if(', 'when('), {
                data: { lastDate: lastDate && new Date(lastDate) },
                when: (test: unknown, yes: string, no: string) => (test ? yes : no),
                addSeconds: (date: Date | undefined, seconds: number) =>
                    new Date((date?.getTime() ?? 0) + seconds * 1000),
                formatDate: (date: Date, format: string, zone: string) => {
                    expect([format, zone]).toEqual(['YYYY-MM-DDTHH:mm:ss', 'UTC']);
                    return date.toISOString().slice(0, 19);
                },
            });

        it.each(['2026-12-02T12:00:00.000000Z', '2026-12-02T12:00:00.123456Z', '2026-12-02T12:00:00.999999Z'])(
            'asks again for every store that joined with the last one at %s',
            (joinedAt) => {
                const after = joinedAfter(joinedAt);
                expect(after).toBe('2026-12-02T11:59:59Z');
                expect(new Date(after).getTime()).toBeLessThan(new Date(joinedAt).getTime());
            },
        );

        it('starts from the stores it received, never from the clock, and never asks for undated stores', () => {
            expect(joinedAfter()).toBe('1970-01-01T00:00:00Z');
            expect(JSON.stringify(request)).not.toMatch(/\bnow\b/);
        });

        it('reads every page of new stores whatever the limit', () => {
            expect(request.qs?.limit).toBe(100);
            expect(request.pagination).toEqual({
                condition: expect.stringMatching(/^\{\{body\.has_more && body\.next_cursor && /),
                qs: { cursor: '{{body.next_cursor}}' },
            });
            expect(request.pagination?.condition).not.toMatch(/limit|remaining/);
        });

        it('tells Make how to order stores and tell them apart', () => {
            expect(request.response).toMatchObject({
                iterate: '{{body.data}}',
                limit: '{{parameters.limit}}',
                trigger: {
                    type: 'date',
                    order: 'desc',
                    id: '{{item.store.id}}',
                    date: '{{parseDate(item.joined_at)}}',
                },
            });
            const parsed = (request.response.output as string).match(/parseDate\([^)]+\)/g);
            expect(parsed).toEqual(
                [
                    'reason_at',
                    'joined_at',
                    'store.first_recorded_at',
                    'store.last_checked_at',
                    'store.contact_channels.checked_at',
                ].map((path) => `parseDate(item.${path})`),
            );
        });

        it('offers one page of dated stores to start from', () => {
            expect(readBlock(trigger, 'epoch')).toEqual({
                qs: { limit: 100, joined_after: '1970-01-01T00:00:00Z' },
                response: {
                    limit: 100,
                    output: {
                        label: '{{ifempty(item.store.name, item.store.domain)}}',
                        date: '{{parseDate(item.joined_at)}}',
                    },
                },
            });
        });
    });

    it('uses the Make OAuth client by default and exchanges the same verifier with S256', () => {
        const oauth = readBlock<{
            authorize: Request & { qs: Record<string, string>; temp: Record<string, string> };
            token: Request;
            refresh: Request;
            info: Request;
        }>(connection.oauth, 'communication');
        expect(connection.oauth.codeFiles.common).toBe('.secrets/oauth-common.json');
        expect(readBlock(connection.oauth, 'defaultScope')).toEqual(partnerOAuth.scopes);
        const scopeList = readBlock<Record<string, string>>(connection.oauth, 'scopeList');
        expect(Object.keys(scopeList)).toEqual([...partnerOAuth.scopes, 'exports:write', 'usage:read']);
        expect(scopeList['lists:read']).toBe('Read your store lists, with your notes and statuses.');
        expect(readBlock<Field[]>(connection.oauth, 'params')).toEqual([
            expect.objectContaining({ name: 'clientId', type: 'text', required: false, advanced: true }),
            expect.objectContaining({ name: 'clientSecret', type: 'password', required: false, advanced: true }),
            expect.objectContaining({
                name: 'additionalScopes',
                options: ['exports:write', 'usage:read'].map((scope) => ({ value: scope, label: scope })),
            }),
        ]);
        expect(oauth.authorize).toMatchObject({
            url: partnerOAuth.authorizeUrl,
            qs: {
                client_id: '{{ifempty(parameters.clientId, common.clientId)}}',
                resource: partnerOAuth.resource,
                redirect_uri: '{{oauth.localRedirectUri}}',
                scope: "{{join(distinct(merge(oauth.scope, ifempty(parameters.additionalScopes, emptyarray))), ' ')}}",
                code_challenge_method: 'S256',
                code_challenge: expect.stringContaining("sha256(temp.code_verifier, 'base64')"),
            },
        });
        expect(oauth.authorize.qs).not.toHaveProperty('client_secret');
        expect(oauth.authorize.log?.sanitize).toContain('request.qs.client_id');
        expect(oauth.authorize.temp.code_verifier).toBe('{{uuid}}{{uuid}}');
        const challenge = oauth.authorize.qs!.code_challenge;
        const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
        expect(
            evaluateIml(challenge, {
                temp: { code_verifier: verifier },
                sha256: (value: string, encoding: 'base64') => createHash('sha256').update(value).digest(encoding),
            }),
        ).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
        expect(evaluateIml(challenge, { temp: {}, sha256: () => '+/+/==' })).toBe('-_-_');
        for (const request of [oauth.token, oauth.refresh]) {
            expect(request).toMatchObject({
                url: partnerOAuth.tokenUrl,
                method: 'POST',
                type: 'urlencoded',
                body: {
                    resource: partnerOAuth.resource,
                    client_id: '{{ifempty(parameters.clientId, common.clientId)}}',
                    client_secret: '{{ifempty(parameters.clientSecret, common.clientSecret)}}',
                },
            });
            expect(request.log?.sanitize).toEqual(
                expect.arrayContaining([
                    'request.body.client_id',
                    'request.body.client_secret',
                    'response.body.access_token',
                    'response.body.refresh_token',
                ]),
            );
        }
        expect(oauth.token.body).toMatchObject({
            grant_type: 'authorization_code',
            code: '{{temp.code}}',
            code_verifier: '{{temp.code_verifier}}',
            redirect_uri: oauth.authorize.qs.redirect_uri,
        });
        expect(oauth.refresh.body).toMatchObject({
            grant_type: 'refresh_token',
            refresh_token: '{{data.refreshToken}}',
        });
        expect(oauth.refresh.response.data).toMatchObject({
            accessToken: '{{body.access_token}}',
            refreshToken: '{{ifempty(body.refresh_token, data.refreshToken)}}',
            expires: '{{addSeconds(now, body.expires_in)}}',
        });
    });

    it('validates both connections with GET /v1/me and supplies the same module bearer header', () => {
        const { info } = readBlock<{ info: Request }>(connection.oauth, 'communication');
        const key = readBlock<Request>(connection.apiKey, 'communication');
        expect(readBlock<Field[]>(connection.apiKey, 'params')).toEqual([
            expect.objectContaining({ name: 'apiKey', type: 'password', required: true }),
        ]);
        expect(key.headers?.authorization).toBe('Bearer {{parameters.apiKey}}');
        expect(key.response.data).toEqual({ accessToken: '{{parameters.apiKey}}' });
        expect(info.headers?.authorization).toBe('Bearer {{connection.accessToken}}');

        for (const request of [info, key]) {
            expect(request.url).toBe(`${SHOPLIST_API_URL}/v1/me`);
            const operation = openapi.paths[new URL(request.url).pathname]?.[request.method.toLowerCase()];
            expect(operation?.operationId).toBe('getMe');
            expect(request.log?.sanitize).toContain('request.headers.authorization');
            expect(request.response.valid).toBe("{{statusCode == 200 && body.data.object == 'principal'}}");
            expect(request.response.error).toMatchObject({ message: expect.stringContaining('{{statusCode}}') });
        }
        const base = readJson<{ baseUrl: string; headers: Record<string, string>; log: { sanitize: string[] } }>(
            new URL(manifest.generalCodeFiles.base, app),
        );
        expect(base.baseUrl).toBe(partnerOAuth.resource);
        expect(base.headers.authorization).toBe(info.headers?.authorization);
        expect(base.log.sanitize).toContain('request.headers.authorization');
    });

    it('sends normalized universal paths to the Shoplist API and inherits Base errors', () => {
        const request = readBlock<Request>(modules.makeApiCall, 'communication');
        expect(request).not.toHaveProperty('condition');
        expect(request).not.toHaveProperty('temp');
        expect(request).toMatchObject({
            method: '{{parameters.method}}',
            type: 'json',
            body: '{{parameters.body}}',
            qs: { '{{...}}': "{{toCollection(ifempty(parameters.qs, emptyarray), 'key', 'value')}}" },
            response: { output: { statusCode: '{{statusCode}}', headers: '{{headers}}', body: '{{body}}' } },
        });
        expect(request.response).not.toHaveProperty('error');
        const base = readJson<{ baseUrl: string; response: { error: { message: string } } }>(
            new URL(manifest.generalCodeFiles.base, app),
        );
        expect(base.response.error.message).toContain('{{statusCode}}');
        for (const [input, path] of [
            ['/taxonomy', '/taxonomy'],
            ['taxonomy', '/taxonomy'],
            ['https://example.test/taxonomy', '/taxonomy'],
            ['//example.test/taxonomy', '/example.test/taxonomy'],
            ['/mistyped-route', '/mistyped-route'],
        ]) {
            const url = evaluateIml<string>(request.url, {
                parameters: { url: input },
                ifempty: (value: string, fallback: string) => value || fallback,
            });
            expect(new URL(url).origin, input).toBe(SHOPLIST_API_URL);
            expect(url, input).toBe(base.baseUrl + path);
        }
    });

    it('writes connection authorization after the universal custom headers', () => {
        const request = readBlock<Request>(modules.makeApiCall, 'communication');
        const [[spreadKey, spread], [credentialName, credential]] = Object.entries(request.headers!);
        expect(spreadKey).toBe('{{...}}');
        expect(spread).toBe("{{toCollection(ifempty(parameters.headers, emptyarray), 'key', 'value')}}");
        expect(credentialName).toBe('authorization');
        const custom = evaluateIml<Record<string, string>>(spread, {
            parameters: {
                headers: [
                    { key: 'Authorization', value: 'Bearer user-supplied' },
                    { key: 'Idempotency-Key', value: 'review' },
                ],
            },
            emptyarray: [],
            ifempty: (value: unknown, fallback: unknown) => value ?? fallback,
            toCollection: (entries: Record<string, string>[], key: string, value: string) =>
                Object.fromEntries(entries.map((entry) => [entry[key], entry[value]])),
        });
        const effective = new Headers(custom);
        effective.set(credentialName, credential);
        expect(effective.get('authorization')).toBe('Bearer {{connection.accessToken}}');
        expect(effective.get('idempotency-key')).toBe('review');
    });

    it.each([
        ['searchStores', 'item'],
        ['findAppStores', 'item'],
        ['getStore', 'body.data'],
    ])('parses only fixed store dates in %s', (key, source) => {
        const { output } = readBlock<Request>(modules[key], 'communication').response;
        expect((output as string).match(/parseDate\([^)]+\)/g)).toEqual(
            ['first_recorded_at', 'last_checked_at', 'contact_channels.checked_at'].map(
                (path) => `parseDate(${source}.${path})`,
            ),
        );
        expect(output).toContain(`if(${source}.contact_channels, set(${source}.contact_channels,`);
        expect(output).toContain(
            `if(${source}.last_checked_at, parseDate(${source}.last_checked_at), ${source}.last_checked_at)`,
        );
    });

    it('parses the count timestamp and keeps date interfaces for timestamps inside arrays', () => {
        const countOutput = readBlock<Request>(modules.countStores, 'communication').response.output;
        expect(countOutput).toContain('parseDate(body.data.counted_at)');
        expect(readBlock<Request>(modules.enrichDomains, 'communication').response.output).toBe('{{body}}');
        const interfaceFields = readBlock<Field[]>(modules.enrichDomains, 'interface');
        const data = interfaceFields.find(({ name }) => name === 'data')!;
        const store = (data.spec as { spec: Field[] }).spec.find(({ name }) => name === 'store')!;
        expect(store.spec).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ name: 'first_recorded_at', type: 'date' }),
                expect.objectContaining({ name: 'last_checked_at', type: 'date' }),
                expect.objectContaining({
                    name: 'contact_channels',
                    spec: expect.arrayContaining([expect.objectContaining({ name: 'checked_at', type: 'date' })]),
                }),
                expect.objectContaining({
                    name: 'apps',
                    spec: expect.arrayContaining([
                        expect.objectContaining({
                            name: 'items',
                            type: 'array',
                            spec: expect.objectContaining({
                                spec: expect.arrayContaining([
                                    expect.objectContaining({ name: 'first_detected_at', type: 'date' }),
                                ]),
                            }),
                        }),
                    ]),
                }),
            ]),
        );
    });
});
