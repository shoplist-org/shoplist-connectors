import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

import connectorFields from '../../../packages/client/src/connector-fields.ts';
import shoplistOAuth from '../../../packages/client/src/oauth.ts';

const { partnerOAuth } = shoplistOAuth;
const { actionDescriptions, advancedFiltersHelp, contactFields, creditLimitHelp, storeBooleanFields, storeListFields } =
    connectorFields;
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
        mkdirSync(new URL('.', file), { recursive: true });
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
    'contacts:search': 'Find masked contact previews.',
    'contacts:reveal': 'Read available contact details for unlocked stores.',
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

const modules = manifest.components.module;
for (const [key, module] of Object.entries(modules)) {
    const action = { searchStores: 'findStores', getStore: 'findStore', getApp: 'findApp' }[key] ?? key;
    if (module.description !== actionDescriptions[action]) {
        throw new Error(`The Make description for ${module.label} must match the shared action description.`);
    }
}

const categories = manifest.components.rpc.listCategories.codeFiles;
save(categories.params, []);
save(categories.communication, {
    url: '/v1/taxonomy',
    method: 'GET',
    response: {
        limit: 500,
        iterate: '{{body.data.categories}}',
        output: { label: '{{item.label}}', value: '{{item.value}}' },
    },
});

function postSchema(path) {
    return openapi.paths[path].post.requestBody.content['application/json'].schema.properties;
}

function textValidation(schema) {
    return {
        ...(schema.minLength === undefined ? {} : { min: schema.minLength }),
        ...(schema.maxLength === undefined ? {} : { max: schema.maxLength }),
        ...(schema.pattern === undefined ? {} : { pattern: schema.pattern }),
    };
}

function listField(name, label, schema, help) {
    return {
        name,
        label,
        ...(help ? { help } : {}),
        type: 'array',
        validate: {
            ...(schema.minItems === undefined ? {} : { minItems: schema.minItems }),
            maxItems: schema.maxItems,
        },
        spec: { type: 'text', label: 'Value', required: true, validate: textValidation(schema.items) },
    };
}

const storeSearch = postSchema('/v1/stores/search');
const storeFilterFields = [
    ...Object.entries(storeListFields).map(([name, { label, help }]) =>
        name === 'categories'
            ? {
                  name,
                  label,
                  help,
                  type: 'select',
                  multiple: true,
                  options: 'rpc://listCategories',
                  validate: { maxItems: storeSearch.filters.properties[name].maxItems },
              }
            : listField(name, label, storeSearch.filters.properties[name], help),
    ),
    ...Object.entries(storeBooleanFields).map(([name, label]) => ({ name, label, type: 'boolean' })),
    { name: 'filters', label: 'Advanced Filters (JSON)', type: 'json', advanced: true, help: advancedFiltersHelp },
];

// Select only filled fields. Explicit false must override the advanced JSON value.
const presentKeys = [
    ...Object.keys(storeListFields).map(
        (key) => `if(length(ifempty(parameters.${key}, parseJSON('[]'))) > 0, '${key}', '')`,
    ),
    ...Object.keys(storeBooleanFields).map((key) => `if(ifempty(parameters.${key}, null) != null, '${key}', '')`),
].join(', ');
const advanced = "ifempty(parameters.filters, parseJSON('{}'))";
const mergedStoreFilters = `{{toCollection(merge(toArray(omit(${advanced}, ${presentKeys})), toArray(pick(parameters, ${presentKeys}))), 'key', 'value')}}`;

const sort = {
    name: 'sort',
    label: 'Sort',
    type: 'select',
    default: storeSearch.sort.default,
    options: storeSearch.sort.enum.map((value) => ({
        value,
        label: { top: 'Top', newest: 'Newest', id: 'Stable Store ID' }[value],
    })),
};

function searchFields(schema, maximum = schema.limit.maximum) {
    return [
        {
            name: 'limit',
            label: 'Return First N',
            type: 'integer',
            required: true,
            default: schema.limit.default,
            validate: { min: schema.limit.minimum, max: maximum },
        },
        {
            name: 'cursor',
            label: 'Cursor',
            type: 'text',
            advanced: true,
            validate: textValidation(schema.cursor),
            help: 'Use a Shoplist cursor from a previous search with the same inputs.',
        },
    ];
}

function searchRequest(url, schema, body, headers, pageHeaders = headers) {
    const max = schema.limit.maximum;
    return {
        url,
        ...(url.includes('{{encodeURL(') ? { encodeUrl: false } : {}),
        method: 'POST',
        type: 'json',
        ...(headers ? { headers } : {}),
        body: {
            ...body,
            limit: `{{min(${max}, parameters.limit)}}`,
            cursor: '{{ifempty(parameters.cursor, undefined)}}',
        },
        pagination: {
            condition:
                '{{body.has_more && body.next_cursor && temp.remaining > 0 && length(distinct(temp.cursors)) == length(temp.cursors)}}',
            ...(pageHeaders ? { headers: pageHeaders } : {}),
            body: { ...body, limit: `{{min(${max}, temp.remaining)}}`, cursor: '{{body.next_cursor}}' },
        },
        response: {
            temp: {
                remaining: '{{ifempty(temp.remaining, parameters.limit) - length(body.data)}}',
                cursors: "{{add(ifempty(temp.cursors, parseJSON('[]')), body.next_cursor)}}",
            },
            iterate: '{{body.data}}',
            output: '{{item}}',
            limit: '{{parameters.limit}}',
        },
    };
}

function saveModule(key, mappableParams, request) {
    const files = modules[key].codeFiles;
    save(files.staticParams, []);
    save(files.mappableParams, mappableParams);
    save(files.communication, request);
}

const storeOptions = { filters: mergedStoreFilters, sort: '{{parameters.sort}}' };
const optionalSearchKey = (cursor) => ({
    'Idempotency-Key': `{{if(parameters.idempotencyKey, sha256(parameters.idempotencyKey + ':' + ${cursor}), undefined)}}`,
});
const include = {
    name: 'include',
    type: 'select',
    label: 'Include Groups',
    multiple: true,
    options: storeSearch.include.items.enum.map((value) => ({
        value,
        label: value
            .split('_')
            .map((word) => word[0].toUpperCase() + word.slice(1))
            .join(' '),
    })),
    advanced: true,
    default: storeSearch.include.default,
};
const idempotencyKey = {
    name: 'idempotencyKey',
    type: 'text',
    label: 'Idempotency Key',
    advanced: true,
    validate: { pattern: openapi.paths['/v1/stores/search'].post.parameters[0].schema.pattern },
    help: 'Reuse a key with the same inputs when retrying the operation.',
};
saveModule(
    'searchStores',
    [...storeFilterFields, sort, ...searchFields(storeSearch, 3200), include, idempotencyKey],
    searchRequest(
        '/v1/stores/search',
        storeSearch,
        { ...storeOptions, include: '{{parameters.include}}' },
        optionalSearchKey("ifempty(parameters.cursor, '')"),
        optionalSearchKey('body.next_cursor'),
    ),
);
saveModule('countStores', storeFilterFields, {
    url: '/v1/stores/count',
    method: 'POST',
    type: 'json',
    body: { filters: mergedStoreFilters },
    response: { output: '{{body}}' },
});

const appStoresPath = '/v1/apps/{app}/stores';
const appStores = postSchema(appStoresPath);
saveModule(
    'findAppStores',
    [
        {
            name: 'app',
            label: 'App',
            type: 'text',
            required: true,
            help: 'Shoplist app ID or Shopify App Store handle.',
        },
        ...storeFilterFields,
        sort,
        ...searchFields(appStores),
    ],
    searchRequest('/v1/apps/{{encodeURL(parameters.app)}}/stores', appStores, storeOptions, {
        'Idempotency-Key': '{{uuid}}',
    }),
);

const contactsPath = '/v1/contacts/search';
const contacts = postSchema(contactsPath);
saveModule(
    'findContacts',
    [
        ...Object.entries(contactFields).map(([name, label]) => ({
            name,
            label,
            type: 'text',
            validate: textValidation(contacts.filters.properties[name]),
        })),
        ...searchFields(contacts),
    ],
    searchRequest(contactsPath, contacts, {
        filters: Object.fromEntries(
            Object.keys(contactFields).map((name) => [
                name,
                `{{ifempty(trim(ifempty(parameters.${name}, '')), undefined)}}`,
            ]),
        ),
    }),
);

const revealPath = '/v1/contacts/reveal';
const reveal = postSchema(revealPath);
saveModule(
    'revealContacts',
    [
        {
            ...listField('contact_ids', 'Contact IDs', reveal.contact_ids, 'Enter 1 to 10 distinct contact IDs.'),
            required: true,
        },
        {
            name: 'max_credits',
            label: 'Credit Limit',
            type: 'integer',
            required: true,
            default: 0,
            validate: { min: reveal.max_credits.minimum, max: reveal.max_credits.maximum },
            help: creditLimitHelp,
        },
    ],
    {
        url: revealPath,
        method: 'POST',
        type: 'json',
        headers: {
            'Idempotency-Key':
                "{{sha256(createJSON(sort(parameters.contact_ids, 'asc')) + ':' + ifempty(parameters.max_credits, 0), 'hex')}}",
        },
        body: {
            contact_ids: '{{parameters.contact_ids}}',
            max_credits: '{{ifempty(parameters.max_credits, 0)}}',
        },
        response: { output: '{{body}}' },
    },
);

function field(schema) {
    const alternatives = schema.anyOf ?? schema.oneOf;
    if (alternatives) {
        const variants = alternatives.filter((variant) => variant.type !== 'null');
        if (variants.length === 1) return field(variants[0]);
        if (variants.every((variant) => variant.type === 'object')) {
            const names = new Set(variants.flatMap((variant) => Object.keys(variant.properties)));
            const properties = Object.fromEntries(
                [...names].map((name) => [
                    name,
                    { anyOf: variants.map((variant) => variant.properties[name]).filter(Boolean) },
                ]),
            );
            return { type: 'collection', spec: fields(properties) };
        }
        if (variants.length && variants.every((variant) => variant.type === 'string')) return { type: 'text' };
        return { type: 'any' };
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
