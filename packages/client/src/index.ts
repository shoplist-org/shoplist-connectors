import type { components, operations } from './openapi.generated.js';

export { partnerOAuth } from './oauth.js';
export * from './connector-fields.js';
export * from './connector-pagination.js';
export type { components, operations, paths } from './openapi.generated.js';

type JsonOperation = {
    responses: { 200: { content: { 'application/json': unknown } } };
};

type JsonResponse<T extends JsonOperation> = T['responses'][200]['content']['application/json'];
type JsonRequest<T extends { requestBody: { content: { 'application/json': unknown } } }> =
    T['requestBody']['content']['application/json'];

export type SearchStoresInput = JsonRequest<operations['searchStores']>;
export type CountStoresInput = JsonRequest<operations['countStores']>;
export type EnrichStoresInput = JsonRequest<operations['enrichStores']>;
export type SearchAppsInput = JsonRequest<operations['searchApps']>;
export type SearchContactsInput = JsonRequest<operations['searchContacts']>;
export type RevealContactsInput = JsonRequest<operations['revealContacts']>;
export type ListAppStoresInput = JsonRequest<operations['listAppStores']>;
export type StoreFilters = NonNullable<SearchStoresInput['filters']>;
export type GetStoreQuery = NonNullable<operations['getStore']['parameters']['query']>;
export type SearchStoresResponse = JsonResponse<operations['searchStores']>;
export type CountStoresResponse = JsonResponse<operations['countStores']>;
export type EnrichStoresResponse = JsonResponse<operations['enrichStores']>;
export type GetStoreResponse = JsonResponse<operations['getStore']>;
export type GetAppResponse = JsonResponse<operations['getApp']>;
export type SearchAppsResponse = JsonResponse<operations['searchApps']>;
export type SearchContactsResponse = JsonResponse<operations['searchContacts']>;
export type RevealContactsResponse = JsonResponse<operations['revealContacts']>;
export type ListListsQuery = NonNullable<operations['listLists']['parameters']['query']>;
export type ListListsResponse = JsonResponse<operations['listLists']>;
export type ListListStoresQuery = NonNullable<operations['listListStores']['parameters']['query']>;
export type ListListStoresResponse = JsonResponse<operations['listListStores']>;
export type ListAppStoresResponse = JsonResponse<operations['listAppStores']>;
export type GetTaxonomyResponse = JsonResponse<operations['getTaxonomy']>;
export type MeResponse = JsonResponse<operations['getMe']>;
export type ShoplistProblem = components['schemas']['Problem'];

export const SHOPLIST_API_URL = 'https://api.shoplist.co';

/**
 * The User-Agent each connector sends, so Shoplist can name the connector
 * behind an API-key call as it does for its OAuth client.
 */
export const CONNECTOR_USER_AGENTS = {
    make: 'shoplist-make',
    n8n: 'shoplist-n8n',
    // Zapier's core logs a z.request twice unless the user agent contains "Zapier".
    zapier: 'shoplist-zapier (Zapier)',
} as const;

type FetchResponse = Pick<Response, 'ok' | 'status' | 'json'> & {
    headers: Pick<Headers, 'get'>;
    body?: Response['body'];
};

type FetchOptions = {
    method: 'GET' | 'POST';
    headers: Record<string, string>;
    body?: string;
    redirect: 'error';
};

type ShoplistFetch = (url: string, options: FetchOptions) => Promise<FetchResponse>;

export type ShoplistClientOptions = {
    baseUrl?: string;
    sleep?: (ms: number) => Promise<void>;
    maxRetries?: 0 | 1 | 2;
    userAgent?: string;
} & ({ token: string; fetch?: ShoplistFetch } | { token?: string; fetch: ShoplistFetch });

export interface IdempotencyOptions {
    idempotencyKey?: string;
}

export interface ShoplistResponse<T> {
    body: T;
    status: number;
    request_id: string | null;
}

export class ShoplistApiError extends Error {
    constructor(
        public readonly code: ShoplistProblem['code'] | 'http_error',
        public readonly status: number,
        public readonly detail: string,
        public readonly request_id: string | null,
    ) {
        super(detail);
        this.name = 'ShoplistApiError';
    }
}

const MAX_RETRY_DELAY_MS = 30_000;

function retryDelay(response: FetchResponse): number | undefined {
    const header = response.headers.get('Retry-After')?.trim();
    if (!header) return undefined;
    const delay = /^\d+$/.test(header) ? Number(header) * 1_000 : Math.max(0, Date.parse(header) - Date.now());
    // Surface long waits to the caller so a retry never goes out before the server's deadline.
    return delay <= MAX_RETRY_DELAY_MS ? delay : undefined;
}

async function apiError(response: FetchResponse): Promise<ShoplistApiError> {
    let value: unknown;
    if (response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() === 'application/problem+json') {
        value = await response.json().catch(() => undefined);
    } else {
        await response.body?.cancel().catch(() => undefined);
    }
    const problem: Partial<ShoplistProblem> = value && typeof value === 'object' ? value : {};
    return new ShoplistApiError(
        typeof problem.code === 'string' ? problem.code : 'http_error',
        response.status,
        typeof problem.detail === 'string' ? problem.detail : `Shoplist API returned HTTP ${response.status}.`,
        typeof problem.request_id === 'string' ? problem.request_id : response.headers.get('X-Request-Id'),
    );
}

function pathSegment(value: string): string {
    if (value === '' || value === '.' || value === '..') throw new TypeError('Invalid Shoplist identifier.');
    return encodeURIComponent(value);
}

function queryString(query: Record<string, string | number | undefined> = {}): string {
    const given = Object.entries(query).flatMap(([name, value]) =>
        value === undefined ? [] : [[name, String(value)]],
    );
    return given.length ? `?${new URLSearchParams(given)}` : '';
}

export class ShoplistClient {
    private readonly baseUrl: string;
    private readonly fetcher: ShoplistFetch;
    private readonly sleep: ShoplistClientOptions['sleep'];
    private readonly maxRetries: number;
    private readonly token: ShoplistClientOptions['token'];
    private readonly userAgent: string | undefined;

    constructor({
        token,
        baseUrl = SHOPLIST_API_URL,
        fetch: fetcher,
        sleep,
        maxRetries = 2,
        userAgent,
    }: ShoplistClientOptions) {
        let end = baseUrl.length;
        while (end > 0 && baseUrl[end - 1] === '/') end -= 1;
        this.baseUrl = baseUrl.slice(0, end);
        this.fetcher = fetcher ?? (async (url, options) => fetch(url, options));
        this.sleep = sleep;
        this.maxRetries = Math.min(2, maxRetries);
        this.token = token;
        this.userAgent = userAgent;
    }

    async getMe(): Promise<ShoplistResponse<MeResponse>> {
        return this.request('GET', '/v1/me');
    }

    async searchStores(
        input: SearchStoresInput,
        options?: IdempotencyOptions,
    ): Promise<ShoplistResponse<SearchStoresResponse>> {
        return this.request('POST', '/v1/stores/search', input, options);
    }

    async countStores(input: CountStoresInput): Promise<ShoplistResponse<CountStoresResponse>> {
        return this.request('POST', '/v1/stores/count', input);
    }

    async enrichStores(
        input: EnrichStoresInput,
        options?: IdempotencyOptions,
    ): Promise<ShoplistResponse<EnrichStoresResponse>> {
        return this.request('POST', '/v1/stores/enrich', input, options);
    }

    async getStore(
        store: operations['getStore']['parameters']['path']['store'],
        query?: GetStoreQuery,
    ): Promise<ShoplistResponse<GetStoreResponse>> {
        return this.request('GET', `/v1/stores/${pathSegment(store)}${queryString(query)}`);
    }

    async getApp(app: operations['getApp']['parameters']['path']['app']): Promise<ShoplistResponse<GetAppResponse>> {
        return this.request('GET', `/v1/apps/${pathSegment(app)}`);
    }

    async searchApps(input: SearchAppsInput): Promise<ShoplistResponse<SearchAppsResponse>> {
        return this.request('POST', '/v1/apps/search', input);
    }

    async searchContacts(input: SearchContactsInput): Promise<ShoplistResponse<SearchContactsResponse>> {
        return this.request('POST', '/v1/contacts/search', input);
    }

    async revealContacts(
        input: RevealContactsInput,
        options: Required<IdempotencyOptions>,
    ): Promise<ShoplistResponse<RevealContactsResponse>> {
        return this.request('POST', '/v1/contacts/reveal', input, options);
    }

    async listAppStores(
        app: operations['listAppStores']['parameters']['path']['app'],
        input: ListAppStoresInput,
        options?: IdempotencyOptions,
    ): Promise<ShoplistResponse<ListAppStoresResponse>> {
        return this.request('POST', `/v1/apps/${pathSegment(app)}/stores`, input, options);
    }

    async listLists(query?: ListListsQuery): Promise<ShoplistResponse<ListListsResponse>> {
        return this.request('GET', `/v1/lists${queryString(query)}`);
    }

    async listListStores(
        list: operations['listListStores']['parameters']['path']['list'],
        query?: ListListStoresQuery,
    ): Promise<ShoplistResponse<ListListStoresResponse>> {
        return this.request('GET', `/v1/lists/${pathSegment(list)}/stores${queryString(query)}`);
    }

    async getTaxonomy(): Promise<ShoplistResponse<GetTaxonomyResponse>> {
        return this.request('GET', '/v1/taxonomy');
    }

    private async request<T>(
        method: 'GET' | 'POST',
        path: string,
        input?: object,
        options?: IdempotencyOptions,
    ): Promise<ShoplistResponse<T>> {
        const headers: Record<string, string> = {
            Accept: 'application/json, application/problem+json',
        };
        if (this.token !== undefined) headers.Authorization = `Bearer ${this.token}`;
        if (this.userAgent) headers['User-Agent'] = this.userAgent;
        const body = input === undefined ? undefined : JSON.stringify(input);
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        if (options?.idempotencyKey !== undefined) headers['Idempotency-Key'] = options.idempotencyKey;

        for (let attempt = 0; ; attempt++) {
            const response = await this.fetcher(`${this.baseUrl}${path}`, { method, headers, body, redirect: 'error' });
            if (response.ok) {
                return {
                    body: (await response.json()) as T,
                    status: response.status,
                    request_id: response.headers.get('X-Request-Id'),
                };
            }

            if (this.sleep && attempt < this.maxRetries && (response.status === 429 || response.status === 503)) {
                const delay = retryDelay(response);
                if (delay !== undefined) {
                    await response.body?.cancel().catch(() => undefined);
                    await this.sleep(delay);
                    continue;
                }
            }
            throw await apiError(response);
        }
    }
}
