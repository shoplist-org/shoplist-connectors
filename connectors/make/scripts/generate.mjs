import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

import connectorFields from '../../../packages/client/src/connector-fields.ts';
import { CONNECTOR_USER_AGENTS } from '../../../packages/client/src/index.ts';
import shoplistOAuth from '../../../packages/client/src/oauth.ts';

const { partnerOAuth } = shoplistOAuth;
// base.iml.json and the API-key connection send it too; the Make test holds them to this value.
const userAgent = CONNECTOR_USER_AGENTS.make;
const { advancedFiltersHelp, contactFields, creditLimitHelp, storeBooleanFields, storeListFields } = connectorFields;
const appRoot = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('makecomapp.json', appRoot), 'utf8'));
const openapi = JSON.parse(readFileSync(new URL('../../../packages/client/openapi/v1.json', import.meta.url), 'utf8'));
const check = process.argv.includes('--check');
const apiVersionPath = new URL(partnerOAuth.resource).pathname;
const apiPath = (path) => path.slice(apiVersionPath.length);
const imlPattern = (pattern) => JSON.stringify(pattern.toString());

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
    client_id: '{{ifempty(parameters.clientId, common.clientId)}}',
    client_secret: '{{ifempty(parameters.clientSecret, common.clientSecret)}}',
    resource: partnerOAuth.resource,
};
const redirectUri = '{{oauth.localRedirectUri}}';
const codeChallenge = [
    [/[+]/g, '-'],
    [/[/]/g, '_'],
    [/=+$/, ''],
].reduce(
    (value, [pattern, replacement]) => `replace(${value}, ${imlPattern(pattern)}, '${replacement}')`,
    "sha256(temp.code_verifier, 'base64')",
);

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
                'request.body.client_id',
                'request.body.client_secret',
                ...sensitiveFields,
                'response.body.access_token',
                'response.body.refresh_token',
            ],
        },
    };
}

const oauthConnection = manifest.components.connection.oauth;
const { common, ...oauthFiles } = oauthConnection.codeFiles;
const oauthCommonFile = '.secrets/oauth-common.json';
if (common !== oauthCommonFile) {
    oauthConnection.codeFiles = { common: oauthCommonFile, ...oauthFiles };
    save('makecomapp.json', manifest);
}
const extraScopes = Object.keys(openapi.components.securitySchemes.partnerOAuth.flows.authorizationCode.scopes).filter(
    // Shoplist's Make client isn't allowed exports.
    (scope) => !partnerOAuth.scopes.includes(scope) && scope !== 'exports:write',
);
const scopeLabels = {
    offline_access: 'Stay connected when you are offline.',
    'stores:read': 'Search, count, and enrich stores.',
    'apps:read': 'Read Shopify App Store listings.',
    'lists:read': 'Read your store lists, with your notes and statuses.',
    'contacts:search': 'Find masked contact previews.',
    'contacts:reveal': 'Read available contact details for unlocked stores.',
    'usage:read': 'Read API usage and billing-period allowances.',
};
const partnerClientHelp = 'Leave empty unless Shoplist gave you your own partner client.';
save(oauthFiles.params, [
    {
        name: 'clientId',
        type: 'text',
        label: 'Shoplist Client ID',
        required: false,
        editable: true,
        advanced: true,
        help: partnerClientHelp,
    },
    {
        name: 'clientSecret',
        type: 'password',
        label: 'Shoplist Client Secret',
        required: false,
        editable: true,
        advanced: true,
        help: partnerClientHelp,
    },
    {
        name: 'additionalScopes',
        type: 'select',
        label: 'Additional scopes',
        multiple: true,
        editable: true,
        advanced: true,
        options: extraScopes.map((scope) => ({ value: scope, label: scope })),
        help: 'For **Make an API Call**, select the extra scopes your Shoplist partner client allows.',
    },
]);
save(oauthFiles.defaultScope, partnerOAuth.scopes);
save(
    oauthFiles.scopeList,
    Object.fromEntries([...partnerOAuth.scopes, ...extraScopes].map((scope) => [scope, scopeLabels[scope]])),
);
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
            scope: "{{join(distinct(merge(oauth.scope, ifempty(parameters.additionalScopes, emptyarray))), ' ')}}",
            code_challenge: `{{${codeChallenge}}}`,
            code_challenge_method: 'S256',
        },
        response: { temp: { code: '{{query.code}}' } },
        log: { sanitize: ['request.qs.client_id', 'request.qs.state', 'response.qs.code', 'response.qs.state'] },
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
        headers: { authorization: 'Bearer {{connection.accessToken}}', 'user-agent': userAgent },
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
const requests = new Map();

// An RPC sees the calling module's parameters, so each picker pins its own limit in the URL.
function saveOptions(key, max, { response, ...request }) {
    const files = manifest.components.rpc[key].codeFiles;
    save(files.params, [{ name: 'limit', label: 'Limit', type: 'integer', default: max, validate: { min: 1, max } }]);
    save(files.communication, {
        ...request,
        response: {
            limit: `{{min(${max}, max(1, parseNumber(toString(ifempty(parameters.limit, ${max})))))}}`,
            ...response,
        },
    });
    return `rpc://${key}?limit=${max}`;
}

const categoryOptions = saveOptions('listCategories', 500, {
    url: '/taxonomy',
    method: 'GET',
    response: {
        iterate: '{{body.data.categories}}',
        output: { label: '{{item.label}}', value: '{{item.value}}' },
    },
});
// Make advises at most three requests to fill a picker or the epoch panel.
const listOptions = saveOptions('listLists', 300, {
    url: '/lists',
    method: 'GET',
    qs: { limit: 100 },
    pagination: { condition: '{{body.has_more && body.next_cursor}}', qs: { cursor: '{{body.next_cursor}}' } },
    response: {
        iterate: '{{body.data}}',
        output: {
            // Lists can share a name, so the store count tells them apart.
            label: "{{item.name + ' (' + formatNumber(item.store_count, 0, '.', ',') + if(item.store_count == 1, ' store)', ' stores)')}}",
            value: '{{item.id}}',
        },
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
                  options: categoryOptions,
                  validate: { maxItems: storeSearch.filters.properties[name].maxItems },
              }
            : listField(name, label, storeSearch.filters.properties[name], help),
    ),
    ...Object.entries(storeBooleanFields).map(([name, label]) => ({ name, label, type: 'boolean' })),
];
const advancedFilters = {
    name: 'filters',
    label: 'Advanced filters (JSON)',
    type: 'json',
    advanced: true,
    help: advancedFiltersHelp,
};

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

function searchFields(schema) {
    return [
        {
            name: 'cursor',
            label: 'Cursor',
            type: 'text',
            advanced: true,
            validate: textValidation(schema.cursor),
            help: 'Use a Shoplist cursor from a previous search with the same inputs.',
        },
        {
            name: 'limit',
            label: 'Limit',
            type: 'integer',
            required: true,
            default: schema.limit.default,
            validate: { min: schema.limit.minimum, max: Math.min(3200, schema.limit.maximum * 50) },
            help: 'Maximum number of results to return across all pages.',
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
    requests.set(key, request);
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
    [...storeFilterFields, sort, advancedFilters, include, idempotencyKey, ...searchFields(storeSearch)],
    searchRequest(
        '/stores/search',
        storeSearch,
        { ...storeOptions, include: '{{parameters.include}}' },
        optionalSearchKey("ifempty(parameters.cursor, '')"),
        optionalSearchKey('body.next_cursor'),
    ),
);
saveModule('countStores', [...storeFilterFields, advancedFilters], {
    url: '/stores/count',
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
        advancedFilters,
        include,
        ...searchFields(appStores),
    ],
    searchRequest(
        '/apps/{{encodeURL(parameters.app)}}/stores',
        appStores,
        { ...storeOptions, include: '{{parameters.include}}' },
        {
            'Idempotency-Key': '{{uuid}}',
        },
    ),
);

requests.set('getStore', {
    url: '/stores/{{encodeURL(parameters.store)}}',
    encodeUrl: false,
    method: 'GET',
    qs: { include: "{{if(length(parameters.include) > 0, join(parameters.include, ','), undefined)}}" },
    response: {},
});
requests.set('getApp', {
    url: '/apps/{{encodeURL(parameters.app)}}',
    encodeUrl: false,
    method: 'GET',
    response: {},
});
requests.set('enrichDomains', {
    url: '/stores/enrich',
    method: 'POST',
    type: 'json',
    headers: { 'Idempotency-Key': '{{ifempty(parameters.idempotencyKey, undefined)}}' },
    body: { domains: '{{parameters.domains}}', include: '{{parameters.include}}' },
    response: {},
});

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
    searchRequest(apiPath(contactsPath), contacts, {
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
        url: apiPath(revealPath),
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

const newListStores = modules.watchListStores.codeFiles;
const listPage = 100;
const beforeAnyList = '1970-01-01T00:00:00Z';
save(newListStores.staticParams, [
    {
        name: 'list',
        label: 'List',
        type: 'select',
        required: true,
        options: listOptions,
        help: 'Shoplist refreshes your lists once a day.',
    },
    { ...include, default: [...include.default, 'contact_channels'] },
    {
        name: 'limit',
        label: 'Limit',
        type: 'integer',
        required: true,
        default: listPage,
        validate: { min: 1, max: 3200 },
        help: 'Maximum number of stores to return in one run. The next run continues with the rest.',
    },
]);
requests.set('watchListStores', {
    url: '/lists/{{encodeURL(parameters.list)}}/stores',
    encodeUrl: false,
    method: 'GET',
    qs: {
        // Results are newest first, so a run reads every new store, whatever its limit, to reach the oldest.
        limit: listPage,
        // Make's last date drops the microseconds of joined_at, and a limit can split stores that joined
        // together. Going back a second returns that group again for Make to drop the ones it has processed.
        // The time is always sent: without it the API also returns, and counts, stores with no joined_at.
        joined_after: `{{if(data.lastDate, formatDate(addSeconds(data.lastDate, -1), 'YYYY-MM-DDTHH:mm:ss', 'UTC') + 'Z', '${beforeAnyList}')}}`,
        include: "{{if(length(parameters.include) > 0, join(parameters.include, ','), undefined)}}",
    },
    pagination: {
        condition: '{{body.has_more && body.next_cursor && length(distinct(temp.cursors)) == length(temp.cursors)}}',
        qs: { cursor: '{{body.next_cursor}}' },
    },
    response: {
        temp: { cursors: "{{add(ifempty(temp.cursors, parseJSON('[]')), body.next_cursor)}}" },
        iterate: '{{body.data}}',
        trigger: {
            type: 'date',
            order: 'desc',
            id: '{{item.store.id}}',
            date: '{{parseDate(item.joined_at)}}',
        },
        limit: '{{parameters.limit}}',
    },
});
// The rest of the request comes from the module. One page keeps the picker's use of the store allowance small.
save(newListStores.epoch, {
    qs: { limit: listPage, joined_after: beforeAnyList },
    response: {
        limit: listPage,
        output: {
            label: '{{ifempty(item.store.name, item.store.domain)}}',
            date: '{{parseDate(item.joined_at)}}',
        },
    },
});

const universal = modules.makeApiCall.codeFiles;
const pathPrefix = /^(?:[a-z][a-z0-9+.-]*:\/\/[^/?#]*)?\/*/i;
const pairField = (name, label, entryLabel, help) => ({
    name,
    label,
    help,
    type: 'array',
    labels: { add: `Add ${entryLabel}` },
    spec: {
        type: 'collection',
        label: entryLabel,
        spec: [
            { name: 'key', label: 'Name', type: 'text', required: true },
            { name: 'value', label: 'Value', type: 'text', required: true },
        ],
    },
});
saveModule(
    'makeApiCall',
    [
        {
            name: 'url',
            label: 'URL',
            type: 'text',
            required: true,
            validate: { max: 500 },
            help: `Enter a path relative to \`${partnerOAuth.resource}\`, for example \`/taxonomy\`. Add query parameters below.`,
        },
        {
            name: 'method',
            label: 'Method',
            type: 'select',
            required: true,
            default: 'GET',
            options: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((value) => ({ value, label: value })),
        },
        pairField('headers', 'Headers', 'header', 'The connection supplies the Authorization header.'),
        pairField('qs', 'Query parameters', 'parameter', 'Enter names and values without URL encoding.'),
        {
            name: 'body',
            label: 'Body',
            type: 'json',
            help: 'Enter JSON or map JSON text from **JSON > Create JSON** for requests that need a body.',
        },
    ],
    {
        url: `{{'${partnerOAuth.resource}/' + replace(ifempty(parameters.url, ''), ${imlPattern(pathPrefix)}, '')}}`,
        method: '{{parameters.method}}',
        encodeUrl: false,
        headers: {
            '{{...}}': "{{toCollection(ifempty(parameters.headers, emptyarray), 'key', 'value')}}",
            authorization: 'Bearer {{connection.accessToken}}',
        },
        qs: { '{{...}}': "{{toCollection(ifempty(parameters.qs, emptyarray), 'key', 'value')}}" },
        type: 'json',
        body: '{{parameters.body}}',
        response: { output: { statusCode: '{{statusCode}}', headers: '{{headers}}', body: '{{body}}' } },
        log: { sanitize: ['request.headers', 'request.qs', 'request.body', 'response.headers.set-cookie'] },
    },
);
save(universal.interface, [
    { name: 'statusCode', label: 'Status code', type: 'integer' },
    { name: 'headers', label: 'Headers', type: 'collection' },
    { name: 'body', label: 'Body', type: 'any' },
]);
save(universal.samples, {
    statusCode: 200,
    headers: { 'content-type': 'application/json' },
    body: openapi.paths['/v1/taxonomy'].get.responses['200'].content['application/json'].example,
});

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

function dateOutput(outputFields, source) {
    let output = source;
    for (const { name, type, spec } of outputFields) {
        const value = `${source}.${name}`;
        if (type === 'date') {
            output = `set(${output}, '${name}', if(${value}, parseDate(${value}), ${value}))`;
        } else if (type === 'collection') {
            const collection = dateOutput(spec, value);
            if (collection !== value) {
                output = `set(${output}, '${name}', if(${value}, ${collection}, ${value}))`;
            }
        }
        // Arrays retain the provider's ISO text and use date fields in the interface.
    }
    return output;
}

for (const [key, module] of Object.entries(modules)) {
    const request = requests.get(key);
    if (module.moduleType !== 'universal') {
        const path = apiVersionPath + request.url.replace(/{{encodeURL\(parameters\.(\w+)\)}}/g, '{$1}');
        const operation = openapi.paths[path][request.method.toLowerCase()];
        const { schema: response, example } = operation.responses['200'].content['application/json'];
        const source = ['search', 'trigger'].includes(module.moduleType) ? 'item' : 'body';
        const output = source === 'item' ? response.properties.data.items : response;
        const outputFields = fields(output.properties);
        request.response.output = `{{${dateOutput(outputFields, source)}}}`;
        save(module.codeFiles.interface, outputFields);
        save(module.codeFiles.samples, source === 'item' ? example.data[0] : example);
        const scopes = operation.security.find(({ partnerOAuth: allowed }) => allowed).partnerOAuth;
        save(module.codeFiles.scope, scopes);
    }
    save(module.codeFiles.communication, request);
}

if (check) process.stdout.write('Make JSON matches the shared OAuth settings and OpenAPI output schemas.\n');
