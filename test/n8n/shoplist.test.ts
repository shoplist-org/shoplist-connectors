import { CONNECTOR_USER_AGENTS } from '@shoplist/api-client';
import nock from 'nock';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ShoplistApi } from '../../connectors/n8n/credentials/ShoplistApi.credentials.js';
import { Shoplist } from '../../connectors/n8n/nodes/Shoplist/Shoplist.node.js';

type ExecuteContext = ThisParameterType<Shoplist['execute']>;
type LoadOptionsContext = ThisParameterType<Shoplist['methods']['loadOptions']['listCategories']>;
type RequestOptions = Parameters<ExecuteContext['helpers']['httpRequestWithAuthentication']>[1];
const token = `sl_live_${'x'.repeat(43)}`;

async function httpRequestWithAuthentication(
    this: ExecuteContext | LoadOptionsContext,
    credential: string,
    options: RequestOptions,
) {
    expect(this.helpers.httpRequestWithAuthentication).toBe(httpRequestWithAuthentication);
    expect(credential).toBe('shoplistApi');
    expect(options).toMatchObject({
        encoding: 'text',
        disableFollowRedirect: true,
        returnFullResponse: true,
        ignoreHttpStatusErrors: true,
    });
    const headers = new Headers(options.headers as Record<string, string>);
    expect(headers.has('Authorization')).toBe(false);
    headers.set('Authorization', `Bearer ${token}`);
    if (typeof options.url !== 'string') throw new Error('Expected a URL string from the Shoplist node.');
    const response = await fetch(options.url, {
        method: options.method,
        headers,
        body: typeof options.body === 'string' ? options.body : undefined,
        redirect: 'error',
    });
    return {
        statusCode: response.status,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
    };
}

function context(parameters: Record<string, unknown>[], continueOnFail = false): ExecuteContext {
    return {
        helpers: { httpRequestWithAuthentication },
        getInputData: () => parameters.map(() => ({ json: {} })),
        getNodeParameter: (name: string, index: number, fallback: unknown) => parameters[index][name] ?? fallback,
        getNode: () => ({ name: 'Shoplist', type: 'n8n-nodes-shoplist.shoplist' }),
        continueOnFail: () => continueOnFail,
    } as unknown as ExecuteContext;
}

function mockHttp() {
    const fetcher = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetcher);
    return fetcher;
}

const search = {
    resource: 'store',
    operation: 'search',
    returnAll: false,
    filters: '{}',
    sort: 'top',
    cursor: '',
    limit: 25,
};

describe('Shoplist n8n node', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('declares a masked API key and tests GET /v1/me', () => {
        const credential = new ShoplistApi();
        const node = new Shoplist();
        expect(credential.properties[0].typeOptions?.password).toBe(true);
        expect(credential.authenticate.properties.headers?.Authorization).toBe('=Bearer {{$credentials.apiKey}}');
        expect(credential.test.request).toEqual({
            method: 'GET',
            baseURL: 'https://api.shoplist.co',
            url: '/v1/me',
            headers: { 'User-Agent': CONNECTOR_USER_AGENTS.n8n },
        });
        expect(node.description.credentials).toEqual([{ name: credential.name, required: true }]);
        expect(node.description.usableAsTool).toBe(true);
    });

    it('searches for one page and exposes the next cursor', async () => {
        const fetcher = mockHttp();
        const body = { data: [{ id: 's1' }], has_more: true, next_cursor: 'resume' };
        fetcher.mockResolvedValueOnce(Response.json(body));

        const output = await new Shoplist().execute.call(
            context([
                {
                    ...search,
                    filters: '{"countries":["GB"]}',
                    storeFilters: { countries: ['US'] },
                    sort: 'newest',
                    cursor: 'start',
                    limit: 5,
                },
            ]),
        );

        expect(fetcher).toHaveBeenCalledWith(
            'https://api.shoplist.co/v1/stores/search',
            expect.objectContaining({
                method: 'POST',
                body: JSON.stringify({ filters: { countries: ['US'] }, sort: 'newest', cursor: 'start', limit: 5 }),
                headers: expect.any(Headers),
            }),
        );
        expect(new Headers(fetcher.mock.calls[0][1]?.headers).get('Authorization')).toBe(`Bearer ${token}`);
        expect(new Headers(fetcher.mock.calls[0][1]?.headers).get('User-Agent')).toBe(CONNECTOR_USER_AGENTS.n8n);
        expect(output).toEqual([[{ json: body, pairedItem: { item: 0 } }]]);
    });

    it('retries authenticated requests and preserves Shoplist error details', async () => {
        const fetcher = mockHttp()
            .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '0' } }))
            .mockResolvedValueOnce(
                Response.json(
                    { code: 'insufficient_scope', detail: 'Missing the stores scope' },
                    {
                        status: 403,
                        headers: { 'Content-Type': 'application/problem+json', 'X-Request-Id': 'request-test' },
                    },
                ),
            );

        const output = await new Shoplist().execute.call(context([search], true));
        expect(fetcher).toHaveBeenCalledTimes(2);
        expect(fetcher.mock.calls[1]).toEqual(fetcher.mock.calls[0]);
        expect(output).toEqual([
            [
                {
                    json: {
                        error: 'Missing the stores scope',
                        code: 'insufficient_scope',
                        status: 403,
                        request_id: 'request-test',
                    },
                    pairedItem: { item: 0 },
                },
            ],
        ]);
    });

    it('follows a short page and reduces the final request to the remaining result limit', async () => {
        const fetcher = mockHttp()
            .mockResolvedValueOnce(Response.json({ data: [{ id: 's1' }], has_more: true, next_cursor: 'page_2' }))
            .mockResolvedValueOnce(
                Response.json({ data: [{ id: 's2' }, { id: 's3' }], has_more: true, next_cursor: 'page_3' }),
            );

        const output = await new Shoplist().execute.call(
            context([{ ...search, returnAll: true, resultLimit: 3, filters: { shopify_plus_only: true }, sort: 'id' }]),
        );
        const [first, second] = fetcher.mock.calls.map(([, request]) => request);
        expect(JSON.parse(first?.body as string)).toEqual({
            filters: { shopify_plus_only: true },
            sort: 'id',
            limit: 3,
        });
        expect(JSON.parse(second?.body as string)).toEqual({
            filters: { shopify_plus_only: true },
            sort: 'id',
            cursor: 'page_2',
            limit: 2,
        });
        const firstKey = new Headers(first?.headers).get('Idempotency-Key');
        const secondKey = new Headers(second?.headers).get('Idempotency-Key');
        expect(firstKey).toBeTruthy();
        expect(secondKey).toBeTruthy();
        expect(secondKey).not.toBe(firstKey);
        expect(fetcher).toHaveBeenCalledTimes(2);
        expect(output[0][0].json).toEqual({
            data: [{ id: 's1' }, { id: 's2' }, { id: 's3' }],
            has_more: true,
            next_cursor: 'page_3',
        });
    });

    it('stops at the end of the search and caps individual API pages at 100', async () => {
        const fetcher = mockHttp().mockResolvedValueOnce(
            Response.json({ data: [{ id: 's1' }], has_more: false, next_cursor: null }),
        );

        const output = await new Shoplist().execute.call(context([{ ...search, returnAll: true, resultLimit: 1000 }]));
        expect(fetcher).toHaveBeenCalledTimes(1);
        expect(JSON.parse(fetcher.mock.calls[0][1]?.body as string)).toMatchObject({ limit: 100 });
        expect(output[0][0].json).toMatchObject({ has_more: false, next_cursor: null });
    });

    it('fails cleanly for a repeated cursor', async () => {
        const fetcher = mockHttp().mockResolvedValueOnce(
            Response.json({ data: [{ id: 's1' }], has_more: true, next_cursor: 'repeat' }),
        );

        await expect(
            new Shoplist().execute.call(context([{ ...search, returnAll: true, resultLimit: 3, cursor: 'repeat' }])),
        ).rejects.toThrow('Shoplist returned a missing or repeated search cursor.');
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it('counts stores with the supplied filters', async () => {
        const body = { data: { count: 7, counted_at: '2026-01-01T00:00:00Z' } };
        const fetcher = mockHttp().mockResolvedValueOnce(Response.json(body));
        const output = await new Shoplist().execute.call(
            context([
                {
                    resource: 'store',
                    operation: 'count',
                    filters: '{"countries":["US"]}',
                    storeFilters: { countries: ['GB'] },
                },
            ]),
        );

        expect(fetcher).toHaveBeenCalledWith(
            'https://api.shoplist.co/v1/stores/count',
            expect.objectContaining({ method: 'POST', body: '{"filters":{"countries":["GB"]}}' }),
        );
        expect(output[0][0].json).toEqual(body);
    });

    it.each(['shop.example', 'store_123'])('gets each store by domain or ID (%s)', async (store) => {
        const body = { data: { id: 'store_123', domain: 'shop.example' } };
        const fetcher = mockHttp().mockResolvedValueOnce(Response.json(body));
        const output = await new Shoplist().execute.call(context([{ resource: 'store', operation: 'get', store }]));

        expect(fetcher).toHaveBeenCalledWith(
            `https://api.shoplist.co/v1/stores/${store}`,
            expect.objectContaining({ method: 'GET' }),
        );
        expect(output[0][0].json).toEqual(body);
    });

    it('enriches a domain list and preserves a row for a miss', async () => {
        const body = { data: [{ outcome: 'not_found', store: null }] };
        const fetcher = mockHttp().mockResolvedValueOnce(Response.json(body));
        const output = await new Shoplist().execute.call(
            context([{ resource: 'store', operation: 'enrich', domains: 'one.example, two.example\nthree.example\n' }]),
        );

        expect(fetcher).toHaveBeenCalledWith(
            'https://api.shoplist.co/v1/stores/enrich',
            expect.objectContaining({
                method: 'POST',
                body: '{"domains":["one.example","two.example","three.example"]}',
            }),
        );
        expect(new Headers(fetcher.mock.calls[0][1]?.headers).get('Idempotency-Key')).toEqual(expect.any(String));
        expect(output[0][0].json).toEqual(body);
    });

    it('accepts 100 domains and rejects 101 before sending an HTTP request for that item', async () => {
        const fetcher = mockHttp().mockResolvedValueOnce(Response.json({ data: [] }));
        const domains = Array.from({ length: 100 }, (_, index) => `shop${index}.example`).join('\n');
        const output = await new Shoplist().execute.call(
            context(
                [
                    { resource: 'store', operation: 'enrich', domains },
                    { resource: 'store', operation: 'enrich', domains: `${domains},overflow.example` },
                ],
                true,
            ),
        );

        expect(JSON.parse(fetcher.mock.calls[0][1]?.body as string).domains).toHaveLength(100);
        expect(fetcher).toHaveBeenCalledTimes(1);
        expect(output[0][1]).toEqual({
            json: { error: 'Enter 1 to 100 storefront domains or URLs.' },
            pairedItem: { item: 1 },
        });
    });

    it.each(['example-app', 'app_123'])('gets an app by handle or ID (%s)', async (app) => {
        const body = { data: { id: 'app_123', handle: 'example-app' } };
        const fetcher = mockHttp().mockResolvedValueOnce(Response.json(body));
        const output = await new Shoplist().execute.call(context([{ resource: 'app', operation: 'get', app }]));

        expect(fetcher).toHaveBeenCalledWith(
            `https://api.shoplist.co/v1/apps/${app}`,
            expect.objectContaining({ method: 'GET' }),
        );
        expect(output[0][0].json).toEqual(body);
    });
});

describe('Shoplist n8n contact and app store actions', () => {
    const node = new Shoplist();
    const shoplist = () => nock('https://api.shoplist.co', { reqheaders: { authorization: `Bearer ${token}` } });

    beforeEach(() => nock.disableNetConnect());
    afterEach(() => {
        const pending = nock.pendingMocks();
        nock.cleanAll();
        nock.enableNetConnect();
        expect(pending).toEqual([]);
    });

    it('finds contacts with form values, follows the next cursor and returns an empty data array on a miss', async () => {
        const filters = { title: 'Manager', store_domain: 'shop.example' };
        const record = { id: 'contact_a', masked_name: 'P*** B**', revealed: false };
        const body = { data: [], has_more: false, next_cursor: null };
        shoplist()
            .post('/v1/contacts/search', { filters, limit: 2, cursor: 'start' })
            .reply(200, { data: [record], has_more: true, next_cursor: 'next' })
            .post('/v1/contacts/search', { filters, limit: 1, cursor: 'next' })
            .reply(200, body)
            .post('/v1/contacts/search', { filters: {}, limit: 20 })
            .reply(200, body);
        const output = await node.execute.call(
            context([
                { resource: 'contact', operation: 'search', ...filters, returnFirstN: 2, cursor: 'start' },
                { resource: 'contact', operation: 'search' },
            ]),
        );
        expect(output[0].map(({ json }) => json)).toEqual([{ ...body, data: [record] }, body]);
    });

    it('reveals contacts in the requested order with a stable key and a default credit limit of zero', async () => {
        const first = ['contact_b', 'contact_a'];
        const second = [...first].reverse();
        const outcomes = first.map((contact_id) => ({ contact_id, outcome: 'not_found', contact: null }));
        let key: string | undefined;
        shoplist()
            .matchHeader('idempotency-key', (value) => {
                key = String(value);
                return /^[a-f0-9]{64}$/.test(key);
            })
            .post('/v1/contacts/reveal', { contact_ids: first, max_credits: 0 })
            .reply(200, { data: outcomes });
        shoplist()
            .matchHeader('idempotency-key', (value) => value === key && /^[a-f0-9]{64}$/.test(String(value)))
            .post('/v1/contacts/reveal', { contact_ids: second, max_credits: 0 })
            .reply(200, { data: [...outcomes].reverse() });
        const output = await node.execute.call(
            context([
                { resource: 'contact', operation: 'reveal', contact_ids: first },
                { resource: 'contact', operation: 'reveal', contact_ids: second, max_credits: 0 },
            ]),
        );
        expect(output[0].map(({ json }) => json)).toEqual([{ data: outcomes }, { data: [...outcomes].reverse() }]);
    });

    it('finds stores by app ID with the same filter merge and cursor on the first request', async () => {
        const body = { data: [{ id: 'store_a' }], has_more: false, next_cursor: null };
        shoplist()
            .post('/v1/apps/app_example/stores', {
                filters: { countries: ['US'], shopify_plus_only: false, require_phone: true },
                sort: 'top',
                cursor: 'resume',
                limit: 25,
            })
            .reply(200, body);
        const output = await node.execute.call(
            context([
                {
                    resource: 'store',
                    operation: 'appStores',
                    app: ' app_example ',
                    filters: { countries: ['GB'], shopify_plus_only: true, require_phone: true },
                    storeFilters: { countries: ['US'], shopify_plus_only: false },
                    cursor: 'resume',
                },
            ]),
        );
        expect(output[0][0].json).toEqual(body);
    });

    it('loads category options with the current API key', async () => {
        shoplist()
            .get('/v1/taxonomy')
            .reply(200, { data: { categories: [{ value: 'category-id', label: 'Books' }] } });
        const loadContext = { helpers: { httpRequestWithAuthentication } } as unknown as LoadOptionsContext;
        await expect(node.methods.loadOptions.listCategories.call(loadContext)).resolves.toEqual([
            { name: 'Books', value: 'category-id' },
        ]);
    });
});
