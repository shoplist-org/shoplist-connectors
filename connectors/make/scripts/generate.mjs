import { readFileSync, writeFileSync } from 'node:fs';

import shoplistOAuth from '../../../packages/client/src/oauth.ts';

const { partnerOAuth } = shoplistOAuth;
const appRoot = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('makecomapp.json', appRoot), 'utf8'));
const openapi = JSON.parse(readFileSync(new URL('../../../packages/client/openapi/v1.json', import.meta.url), 'utf8'));
const check = process.argv.includes('--check');

function save(path, value) {
    const file = new URL(path, appRoot);
    if (check) {
        if (JSON.stringify(value) !== JSON.stringify(JSON.parse(readFileSync(file, 'utf8')))) {
            throw new Error(`${path} is stale. Run pnpm generate:make.`);
        }
    } else {
        writeFileSync(file, `${JSON.stringify(value, null, 4)}\n`);
    }
}

const clientFields = {
    client_id: '{{parameters.clientId}}',
    client_secret: '{{parameters.clientSecret}}',
    resource: partnerOAuth.resource,
};
const redirectUri = '{{oauth.makeRedirectUri}}';

function tokenRequest(body, sensitiveFields, refreshToken) {
    return {
        url: partnerOAuth.tokenUrl,
        method: 'POST',
        type: 'urlencoded',
        followRedirects: false,
        followAllRedirects: false,
        body: { ...clientFields, ...body },
        response: {
            data: {
                accessToken: '{{body.access_token}}',
                refreshToken,
                expires: '{{addSeconds(now, body.expires_in)}}',
            },
            error: { message: '[{{statusCode}}] Shoplist OAuth token request failed.' },
        },
        log: {
            sanitize: [
                'request.body.client_secret',
                ...sensitiveFields,
                'response.body.access_token',
                'response.body.refresh_token',
            ],
        },
    };
}

const oauthFiles = manifest.components.connection.oauth.codeFiles;
const scopeLabels = {
    offline_access: 'Stay connected when you are offline.',
    'stores:read': 'Search, count, and enrich stores.',
    'apps:read': 'Read Shopify App Store listings.',
};
save(oauthFiles.defaultScope, partnerOAuth.scopes);
save(oauthFiles.scopeList, Object.fromEntries(partnerOAuth.scopes.map((scope) => [scope, scopeLabels[scope]])));
save(oauthFiles.communication, {
    authorize: {
        url: partnerOAuth.authorizeUrl,
        // One UUID can be shorter than the 43-character PKCE minimum.
        temp: { code_verifier: '{{uuid}}{{uuid}}' },
        qs: {
            client_id: clientFields.client_id,
            resource: partnerOAuth.resource,
            response_type: 'code',
            redirect_uri: redirectUri,
            scope: "{{join(oauth.scope, ' ')}}",
            code_challenge: "{{base64url(sha256(temp.code_verifier, 'base64'))}}",
            code_challenge_method: 'S256',
        },
        response: { temp: { code: '{{query.code}}' } },
        log: { sanitize: ['response.qs.code'] },
    },
    token: tokenRequest(
        {
            code: '{{temp.code}}',
            grant_type: 'authorization_code',
            redirect_uri: redirectUri,
            code_verifier: '{{temp.code_verifier}}',
        },
        ['request.body.code', 'request.body.code_verifier'],
        '{{body.refresh_token}}',
    ),
    refresh: {
        condition: '{{data.expires < addMinutes(now, 1)}}',
        ...tokenRequest(
            { grant_type: 'refresh_token', refresh_token: '{{data.refreshToken}}' },
            ['request.body.refresh_token'],
            '{{ifempty(body.refresh_token, data.refreshToken)}}',
        ),
    },
    info: {
        url: `${partnerOAuth.resource}/me`,
        method: 'GET',
        headers: { authorization: 'Bearer {{connection.accessToken}}' },
        followRedirects: false,
        followAllRedirects: false,
        response: {
            valid: "{{statusCode == 200 && body.data.object == 'principal'}}",
            error: { message: '[{{statusCode}}] Shoplist could not validate the OAuth connection.' },
        },
        log: { sanitize: ['request.headers.authorization'] },
    },
});

function field(schema) {
    if (schema.anyOf) {
        const variants = schema.anyOf.filter((variant) => variant.type !== 'null');
        return variants.length === 1 ? field(variants[0]) : { type: 'any' };
    }
    const type = Array.isArray(schema.type) ? schema.type.find((variant) => variant !== 'null') : schema.type;
    switch (type) {
        case 'object':
            return { type: 'collection', spec: fields(schema.properties) };
        case 'array':
            return { type: 'array', spec: field(schema.items) };
        case 'string':
            return { type: schema.format === 'date-time' ? 'date' : 'text' };
        case 'number':
        case 'integer':
        case 'boolean':
            return { type };
        default:
            throw new Error(`Unsupported Shoplist response field: ${JSON.stringify(schema)}`);
    }
}

function fields(properties) {
    return Object.entries(properties).map(([name, schema]) => ({ name, ...field(schema) }));
}

for (const module of Object.values(manifest.components.module)) {
    const request = JSON.parse(readFileSync(new URL(module.codeFiles.communication, appRoot), 'utf8'));
    const path = request.url.replace(/{{encodeURL\(parameters\.(\w+)\)}}/g, '{$1}');
    const response =
        openapi.paths[path][request.method.toLowerCase()].responses['200'].content['application/json'].schema;
    const output = module.moduleType === 'search' ? response.properties.data.items : response;
    save(module.codeFiles.interface, fields(output.properties));
}

if (check) process.stdout.write('Make JSON matches the shared OAuth settings and OpenAPI output schemas.\n');
