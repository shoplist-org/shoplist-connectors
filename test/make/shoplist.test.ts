import { readdirSync, readFileSync } from 'node:fs';

import { partnerOAuth, SHOPLIST_API_URL } from '@shoplist/api-client';
import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';

const app = new URL('../../connectors/make/', import.meta.url);
const schemaDir = new URL('./schemas/', import.meta.url);

function readJson<T = unknown>(file: URL): T {
    return JSON.parse(readFileSync(file, 'utf8')) as T;
}

type CodeFiles = Record<string, string>;
type Component = {
    label: string;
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
    body?: Record<string, string>;
    response: Record<string, unknown>;
    pagination?: Pick<Request, 'body' | 'headers'> & { condition: string };
    log?: { sanitize: string[] };
};
type Field = {
    name: string;
    type: string;
    required?: boolean;
    options?: { value: string }[];
    validate?: Record<string, string | number>;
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
    components: { connection: Record<string, Component>; module: Record<string, Component> };
    origins: unknown[];
}>(new URL('makecomapp.json', app));
const { connection, module: modules } = manifest.components;
const openapi = readJson<{ paths: Record<string, Record<string, OpenApiOperation>> }>(
    new URL('../../packages/client/openapi/v1.json', import.meta.url),
);

function readBlock<T>(component: Component, block: string): T {
    return readJson<T>(new URL(component.codeFiles[block], app));
}

const operationIds = {
    'Search Stores': 'searchStores',
    'Get a Store': 'getStore',
    'Enrich Domains': 'enrichStores',
    'Count Stores': 'countStores',
    'Get an App': 'getApp',
};

describe('Make Custom App', () => {
    it('validates the manifest and every referenced JSON file against the published Make Apps Editor schemas', () => {
        const validator = new Ajv({ allErrors: true });
        for (const name of readdirSync(schemaDir).filter((file) => file.endsWith('.json'))) {
            validator.addSchema(readJson<object>(new URL(name, schemaDir)), name);
        }

        function validate(schema: string, value: unknown, file: string) {
            expect(validator.validate(schema, value), `${file}: ${validator.errorsText()}`).toBe(true);
        }

        validate('makecomapp.schema.json', manifest, 'makecomapp.json');
        validate('base.json', readJson(new URL(manifest.generalCodeFiles.base, app)), manifest.generalCodeFiles.base);
        expect(manifest.origins).toEqual([]);

        const parameterBlocks = ['staticParams', 'mappableParams', 'params', 'interface'];
        const scopeBlocks: Record<string, string> = { defaultScope: 'scope.json', scopeList: 'scopes.json' };
        for (const component of [...Object.values(connection), ...Object.values(modules)]) {
            for (const [block, file] of Object.entries(component.codeFiles)) {
                const communication = component.connectionType === 'oauth' ? 'api-oauth.json' : 'api.json';
                const schema = parameterBlocks.includes(block)
                    ? 'parameters.json'
                    : (scopeBlocks[block] ?? communication);
                validate(schema, readJson(new URL(file, app)), file);
            }
        }
    });

    it('exposes exactly the five requested modules with both connection choices', () => {
        expect(
            Object.values(modules)
                .map(({ label }) => label)
                .sort(),
        ).toEqual(Object.keys(operationIds).sort());
        expect(connection.oauth.connectionType).toBe('oauth');
        expect(connection.apiKey.connectionType).toBe('basic');

        for (const module of Object.values(modules)) {
            expect(module.connection).toBe('oauth');
            expect(module.altConnection).toBe('apiKey');
            expect(module.moduleType).toBe(module.label === 'Search Stores' ? 'search' : 'action');
            expect(Object.keys(module.codeFiles).sort()).toEqual(
                ['staticParams', 'mappableParams', 'communication', 'interface'].sort(),
            );
        }
    });

    it.each(Object.entries(operationIds))('%s matches the OpenAPI operation %s', (label, operationId) => {
        const module = Object.values(modules).find((candidate) => candidate.label === label)!;
        const request = readBlock<Request>(module, 'communication');
        const parameters = readBlock<Field[]>(module, 'mappableParams');
        const pathParameters: string[] = [];
        const path = request.url.replace(/{{encodeURL\(parameters\.(\w+)\)}}/g, (_, name: string) => {
            pathParameters.push(name);
            return `{${name}}`;
        });
        const operation = openapi.paths[path]?.[request.method.toLowerCase()];
        expect(operation?.operationId).toBe(operationId);

        const bodySchema = operation.requestBody?.content['application/json'].schema;
        const bodyKeys = Object.keys(bodySchema?.properties ?? {}).sort();
        expect(Object.keys(request.body ?? {}).sort()).toEqual(bodyKeys);
        expect(pathParameters.sort()).toEqual(
            operation.parameters
                .filter((parameter) => parameter.in === 'path')
                .map(({ name }) => name)
                .sort(),
        );
        expect(Object.keys(request.qs ?? {}).sort()).toEqual(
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
        expect(parameters.map(({ name }) => name).sort()).toEqual(
            [
                ...bodyKeys,
                ...operation.parameters.map(({ name }) => (name === 'Idempotency-Key' ? 'idempotencyKey' : name)),
            ].sort(),
        );
        expect(parameters.filter(({ required }) => required).map(({ name }) => name)).toEqual(
            expect.arrayContaining([
                ...(bodySchema?.required ?? []),
                ...operation.parameters.filter(({ required }) => required).map(({ name }) => name),
            ]),
        );

        if (request.body) expect(request.type).toBe('json');
        for (const [name, expression] of Object.entries({ ...request.body, ...request.qs })) {
            expect(expression).toMatch(new RegExp(`parameters\\.${name}\\b`));
        }
        if (pathParameters.length) expect(request).toMatchObject({ encodeUrl: false });
        if (request.pagination) expect(Object.keys(request.pagination.body ?? {}).sort()).toEqual(bodyKeys);

        for (const parameter of parameters) {
            const bodyField = bodySchema?.properties[parameter.name];
            const enumValues = bodyField?.enum ?? bodyField?.items?.enum;
            if (enumValues) expect(parameter.options?.map(({ value }) => value).sort()).toEqual([...enumValues].sort());
            if (bodyField?.minItems !== undefined) expect(parameter.validate?.minItems).toBe(bodyField.minItems);
            if (bodyField?.maxItems !== undefined) expect(parameter.validate?.maxItems).toBe(bodyField.maxItems);
        }
        const idempotency = operation.parameters.find(({ name }) => name === 'Idempotency-Key');
        if (idempotency) {
            expect(request.headers?.['Idempotency-Key']).toContain('parameters.idempotencyKey');
            expect(parameters.find(({ name }) => name === 'idempotencyKey')?.validate?.pattern).toBe(
                idempotency.schema.pattern,
            );
        }

        const interfaceFields = readBlock<Field[]>(module, 'interface');
        expect(interfaceFields.length).toBeGreaterThan(0);
    });

    it('uses the Shoplist cursor to paginate the same search and limits the last page to the remaining results', () => {
        const { body, headers, pagination, response } = readBlock<Request>(modules.searchStores, 'communication');
        expect(body).toEqual({
            filters: '{{parameters.filters}}',
            include: '{{parameters.include}}',
            sort: '{{parameters.sort}}',
            limit: '{{min(100, parameters.limit)}}',
            cursor: '{{ifempty(parameters.cursor, undefined)}}',
        });
        expect(pagination).toEqual({
            condition: '{{body.has_more && body.next_cursor && temp.remaining > 0}}',
            body: { ...body, limit: '{{min(100, temp.remaining)}}', cursor: '{{body.next_cursor}}' },
            headers: {
                'Idempotency-Key':
                    "{{if(parameters.idempotencyKey, sha256(parameters.idempotencyKey + ':' + body.next_cursor), undefined)}}",
            },
        });
        expect(headers?.['Idempotency-Key']).toBe(
            "{{if(parameters.idempotencyKey, sha256(parameters.idempotencyKey + ':' + ifempty(parameters.cursor, '')), undefined)}}",
        );
        expect(response).toEqual({
            temp: { remaining: '{{ifempty(temp.remaining, parameters.limit) - length(body.data)}}' },
            iterate: '{{body.data}}',
            output: '{{item}}',
            limit: '{{parameters.limit}}',
        });
    });

    it('uses the shared OAuth constants and exchanges the same verifier with S256', () => {
        const oauth = readBlock<{
            authorize: { url: string; qs: Record<string, string>; temp: Record<string, string> };
            token: Request;
            refresh: Request;
            info: Request;
        }>(connection.oauth, 'communication');
        expect(readBlock(connection.oauth, 'defaultScope')).toEqual(partnerOAuth.scopes);
        expect(Object.keys(readBlock<Record<string, string>>(connection.oauth, 'scopeList'))).toEqual(
            partnerOAuth.scopes,
        );
        expect(readBlock<Field[]>(connection.oauth, 'params')).toEqual([
            expect.objectContaining({ name: 'clientId', type: 'text', required: true }),
            expect.objectContaining({ name: 'clientSecret', type: 'password', required: true }),
        ]);
        expect(oauth.authorize).toMatchObject({
            url: partnerOAuth.authorizeUrl,
            qs: {
                client_id: '{{parameters.clientId}}',
                resource: partnerOAuth.resource,
                redirect_uri: '{{oauth.makeRedirectUri}}',
                scope: "{{join(oauth.scope, ' ')}}",
                code_challenge_method: 'S256',
                code_challenge: "{{base64url(sha256(temp.code_verifier, 'base64'))}}",
            },
        });
        expect(oauth.authorize.temp.code_verifier).toBe('{{uuid}}{{uuid}}');
        for (const request of [oauth.token, oauth.refresh]) {
            expect(request).toMatchObject({
                url: partnerOAuth.tokenUrl,
                method: 'POST',
                type: 'urlencoded',
                body: {
                    resource: partnerOAuth.resource,
                    client_id: '{{parameters.clientId}}',
                    client_secret: '{{parameters.clientSecret}}',
                },
            });
            expect(request.log?.sanitize).toEqual(
                expect.arrayContaining([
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
        }
        const base = readJson<{ baseUrl: string; headers: Record<string, string>; log: { sanitize: string[] } }>(
            new URL(manifest.generalCodeFiles.base, app),
        );
        expect(base.baseUrl).toBe(SHOPLIST_API_URL);
        expect(base.headers.authorization).toBe(info.headers?.authorization);
        expect(base.log.sanitize).toContain('request.headers.authorization');
    });
});
