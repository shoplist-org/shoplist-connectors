import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShoplistApi } from '../../connectors/n8n/credentials/ShoplistApi.credentials.js';
import { Shoplist } from '../../connectors/n8n/nodes/Shoplist/Shoplist.node.js';

type ExecuteContext = ThisParameterType<Shoplist['execute']>;
const token = `sl_live_${'x'.repeat(43)}`;

function context(parameters: Record<string, unknown>[], continueOnFail = false): ExecuteContext {
    return {
        getCredentials: vi.fn().mockResolvedValue({ apiKey: token }),
        getInputData: () => parameters.map(() => ({ json: {} })),
        getNodeParameter: (name: string, index: number) => parameters[index][name],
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
        });
        expect(node.description.credentials).toEqual([{ name: credential.name, required: true }]);
        expect(node.description.usableAsTool).toBe(true);
    });

    it('searches for one page and exposes the next cursor', async () => {
        const fetcher = mockHttp();
        const body = { data: [{ id: 's1' }], has_more: true, next_cursor: 'resume' };
        fetcher.mockResolvedValueOnce(Response.json(body));

        const output = await new Shoplist().execute.call(
            context([{ ...search, filters: '{"countries":["US"]}', sort: 'newest', cursor: 'start', limit: 5 }]),
        );

        expect(fetcher).toHaveBeenCalledWith(
            'https://api.shoplist.co/v1/stores/search',
            expect.objectContaining({
                method: 'POST',
                body: JSON.stringify({ filters: { countries: ['US'] }, sort: 'newest', cursor: 'start', limit: 5 }),
                headers: expect.objectContaining({ Authorization: `Bearer ${token}` }),
            }),
        );
        expect(output).toEqual([[{ json: body, pairedItem: { item: 0 } }]]);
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
            context([{ resource: 'store', operation: 'count', filters: '{"countries":["GB"]}' }]),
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
                headers: expect.objectContaining({ 'Idempotency-Key': expect.any(String) }),
            }),
        );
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
