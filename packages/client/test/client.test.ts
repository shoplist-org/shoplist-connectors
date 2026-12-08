import nock from 'nock';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    CONNECTOR_USER_AGENTS,
    partnerOAuth,
    revealIdempotencyKey,
    ShoplistApiError,
    ShoplistClient,
} from '../src/index.js';

const token = `sl_live_${'x'.repeat(43)}`;
const requestId = 'req_0123456789abcdef01234567';

function problem(status: number, code: string, retryAfter?: string): Response {
    const headers: Record<string, string> = { 'Content-Type': 'application/problem+json' };
    if (retryAfter !== undefined) headers['Retry-After'] = retryAfter;
    return new Response(JSON.stringify({ status, code, detail: 'Problem detail', request_id: requestId }), {
        status,
        headers,
    });
}

function success(): Response {
    return new Response('{"data":{}}', { headers: { 'X-Request-Id': requestId } });
}

const sleep = async (ms: number) =>
    new Promise<void>((resolve) => {
        setTimeout(resolve, ms);
    });

describe('ShoplistClient', () => {
    afterEach(() => vi.useRealTimers());

    it('uses bearer auth on the default host and returns request metadata', async () => {
        const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(success());
        const client = new ShoplistClient({ token, fetch: fetcher });

        await expect(client.getMe()).resolves.toEqual({ body: { data: {} }, status: 200, request_id: requestId });
        expect(fetcher).toHaveBeenCalledWith('https://api.shoplist.co/v1/me', {
            method: 'GET',
            headers: { Accept: 'application/json, application/problem+json', Authorization: `Bearer ${token}` },
            body: undefined,
            redirect: 'error',
        });
    });

    it('sends the connector User-Agent when one is given', async () => {
        const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(success());
        const client = new ShoplistClient({ token, fetch: fetcher, userAgent: CONNECTOR_USER_AGENTS.zapier });

        await client.getMe();
        expect(fetcher.mock.calls[0][1]?.headers).toMatchObject({ 'User-Agent': 'shoplist-zapier (Zapier)' });
    });

    it('accepts a base URL and encodes the store identifier and include query', async () => {
        const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(success());
        const client = new ShoplistClient({ token, fetch: fetcher, baseUrl: 'https://example.test/' });

        await client.getStore('opaque/of?store', { include: 'location,apps' });
        expect(fetcher.mock.calls[0][0]).toBe(
            'https://example.test/v1/stores/opaque%2Fof%3Fstore?include=location%2Capps',
        );
    });

    it('uses the same JSON body and optional idempotency key on retries', async () => {
        vi.useFakeTimers();
        const fetcher = vi
            .fn<typeof fetch>()
            .mockResolvedValueOnce(problem(429, 'rate_limited', '2'))
            .mockResolvedValueOnce(success());
        const client = new ShoplistClient({ token, fetch: fetcher, sleep });
        const result = client.enrichStores({ domains: ['shop.example'] }, { idempotencyKey: 'enrich-batch-1' });

        await vi.advanceTimersByTimeAsync(1999);
        expect(fetcher).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(1);
        await expect(result).resolves.toMatchObject({ status: 200 });

        expect(fetcher.mock.calls[1]).toEqual(fetcher.mock.calls[0]);
        expect(fetcher.mock.calls[0][1]).toMatchObject({
            method: 'POST',
            body: '{"domains":["shop.example"]}',
            headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'enrich-batch-1' },
        });
    });

    it('sets an idempotency key for search when supplied and omits it for count', async () => {
        const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => success());
        const client = new ShoplistClient({ token, fetch: fetcher });

        await client.searchStores({ filters: {}, limit: 2 }, { idempotencyKey: 'search-page-1' });
        await client.countStores({ filters: {} });
        expect(new Headers(fetcher.mock.calls[0][1]?.headers).get('Idempotency-Key')).toBe('search-page-1');
        expect(new Headers(fetcher.mock.calls[1][1]?.headers).has('Idempotency-Key')).toBe(false);
    });

    it('maps a problem+json response to a typed error without a retry on 403', async () => {
        const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(problem(403, 'insufficient_scope', '1'));
        const client = new ShoplistClient({ token, fetch: fetcher });

        const error = await client.getApp('example-app').catch((reason: unknown) => reason);
        expect(error).toBeInstanceOf(ShoplistApiError);
        expect(error).toMatchObject({
            status: 403,
            code: 'insufficient_scope',
            detail: 'Problem detail',
            request_id: requestId,
        });
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it('preserves the HTTP status and request ID when an intermediary returns HTML', async () => {
        const fetcher = vi
            .fn<typeof fetch>()
            .mockResolvedValueOnce(
                new Response('<h1>Bad gateway</h1>', { status: 502, headers: { 'X-Request-Id': requestId } }),
            );
        const client = new ShoplistClient({ token, fetch: fetcher });

        await expect(client.getMe()).rejects.toMatchObject({
            status: 502,
            code: 'http_error',
            request_id: requestId,
        });
    });

    it('handles an HTTP-date and stops after two retries', async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
        const fetcher = vi
            .fn<typeof fetch>()
            .mockResolvedValueOnce(problem(503, 'service_unavailable', 'Thu, 01 Jan 2026 00:00:03 GMT'))
            .mockResolvedValueOnce(problem(503, 'service_unavailable', '1'))
            .mockResolvedValueOnce(problem(503, 'service_unavailable', '1'));
        const client = new ShoplistClient({ token, fetch: fetcher, sleep });

        const outcome = expect(client.getMe()).rejects.toMatchObject({ status: 503, code: 'service_unavailable' });
        await vi.advanceTimersByTimeAsync(2999);
        expect(fetcher).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(1);
        expect(fetcher).toHaveBeenCalledTimes(2);
        await vi.runAllTimersAsync();
        await outcome;
        expect(fetcher).toHaveBeenCalledTimes(3);
    });

    it.each([undefined, 'invalid', '31'])(
        'surfaces a retryable error immediately with Retry-After %s',
        async (value) => {
            const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(problem(429, 'rate_limited', value));
            const wait = vi.fn(sleep);
            await expect(new ShoplistClient({ token, fetch: fetcher, sleep: wait }).getMe()).rejects.toMatchObject({
                status: 429,
            });
            expect(fetcher).toHaveBeenCalledTimes(1);
            expect(wait).not.toHaveBeenCalled();
        },
    );

    it('makes a single attempt when no sleep function is supplied', async () => {
        const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(problem(429, 'rate_limited', '0'));
        await expect(new ShoplistClient({ token, fetch: fetcher }).getMe()).rejects.toMatchObject({ status: 429 });
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it('honors maxRetries: 0 even with a sleep function', async () => {
        const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(problem(503, 'service_unavailable', '0'));
        const wait = vi.fn(sleep);
        await expect(
            new ShoplistClient({ token, fetch: fetcher, sleep: wait, maxRetries: 0 }).getMe(),
        ).rejects.toMatchObject({ status: 503 });
        expect(fetcher).toHaveBeenCalledTimes(1);
        expect(wait).not.toHaveBeenCalled();
    });
});

describe('Contact and app store client methods', () => {
    const client = new ShoplistClient({ token });
    const http = () => nock('https://api.shoplist.co', { reqheaders: { authorization: `Bearer ${token}` } });

    beforeEach(() => nock.disableNetConnect());
    afterEach(() => {
        const pending = nock.pendingMocks();
        nock.cleanAll();
        nock.enableNetConnect();
        expect(pending).toEqual([]);
    });

    it('posts contact search filters and a cursor with no idempotency header', async () => {
        const input = { filters: { store_domain: 'shop.example', query: 'Sam' }, limit: 3, cursor: 'next' };
        const body = { data: [], has_more: false, next_cursor: null };
        nock('https://api.shoplist.co', { badheaders: ['idempotency-key'] })
            .post('/v1/contacts/search', input)
            .reply(200, body);
        await expect(client.searchContacts(input)).resolves.toMatchObject({ body });
    });

    it('posts contact IDs and the credit limit with a key that depends on the IDs and limit', async () => {
        const input = { contact_ids: ['contact_b', 'contact_a'], max_credits: 2 };
        const idempotencyKey = revealIdempotencyKey(input);
        expect(revealIdempotencyKey({ ...input, contact_ids: [...input.contact_ids].reverse() })).toBe(idempotencyKey);
        expect(revealIdempotencyKey({ ...input, max_credits: 3 })).not.toBe(idempotencyKey);
        expect(revealIdempotencyKey({ ...input, contact_ids: ['contact_c'] })).not.toBe(idempotencyKey);

        const body = {
            data: input.contact_ids.map((contact_id) => ({ contact_id, outcome: 'not_found', contact: null })),
        };
        http().matchHeader('idempotency-key', idempotencyKey).post('/v1/contacts/reveal', input).reply(200, body);
        await expect(client.revealContacts(input, { idempotencyKey })).resolves.toMatchObject({ body });
    });

    it('encodes the app path segment and posts its store search filters', async () => {
        const input = { filters: { countries: ['GB'] }, limit: 1, sort: 'top' } as const;
        const filters = { ...input, filters: { countries: ['GB'] } };
        const body = { data: [{ id: 'store_a' }], has_more: false, next_cursor: null };
        http()
            .matchHeader('idempotency-key', 'app-stores-page')
            .post('/v1/apps/opaque%2Fapp/stores', filters)
            .reply(200, body);
        await expect(
            client.listAppStores('opaque/app', filters, { idempotencyKey: 'app-stores-page' }),
        ).resolves.toMatchObject({ body });
    });

    it('assigns the API scopes to the new actions and the partner OAuth grant', () => {
        expect(partnerOAuth.scopes).toEqual(expect.arrayContaining(['contacts:search', 'contacts:reveal']));
        expect(partnerOAuth.scopesByAction).toMatchObject({
            searchContacts: ['contacts:search'],
            revealContacts: ['contacts:reveal'],
            listAppStores: ['stores:read'],
        });
    });
});
