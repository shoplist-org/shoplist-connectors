import { randomUUID } from 'node:crypto';

import type { SearchStoresInput, SearchStoresResponse, ShoplistResponse, StoreFilters } from '@shoplist/api-client';
// The Zapier build bundles the private client into the entry point.
// eslint-disable-next-line import-x/no-extraneous-dependencies
import { ShoplistApiError } from '@shoplist/api-client';
import type { Bundle, Create, Search, ZObject } from 'zapier-platform-core';

import { withShoplist } from './client.js';

const maxResults = 100;
const defaultLimit = 25;

const filtersField = {
    key: 'filters',
    label: 'Filters',
    type: 'text',
    default: '{}',
    helpText: 'Enter Shoplist store filters as a JSON object, such as `{"countries":["US"]}`.',
} as const;

const storeSample = { id: 'store_example', object: 'store', domain: 'shop.example', name: 'Example Shop' };

function parseFilters(z: ZObject, raw?: string): StoreFilters {
    let value: unknown;
    try {
        value = JSON.parse(raw?.trim() || '{}');
    } catch {
        throw new z.errors.Error('Filters must be a valid JSON object.', 'invalid_filters');
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new z.errors.Error('Filters must be a valid JSON object.', 'invalid_filters');
    }
    return value as StoreFilters;
}

function identifier(z: ZObject, value: string | undefined, label: string) {
    const trimmed = value?.trim();
    if (!trimmed || trimmed === '.' || trimmed === '..') {
        throw new z.errors.Error(`Enter a valid ${label}.`, 'invalid_identifier');
    }
    return trimmed;
}

async function findOne<T>(lookup: Promise<ShoplistResponse<{ data: T }>>): Promise<T[]> {
    try {
        return [(await lookup).body.data];
    } catch (error) {
        if (error instanceof ShoplistApiError && error.status === 404 && error.code === 'not_found') return [];
        throw error;
    }
}

export const findStores = {
    key: 'findStores',
    noun: 'Store',
    display: { label: 'Find Stores', description: 'Find Shopify stores that match your filters.' },
    operation: {
        inputFields: [
            filtersField,
            {
                key: 'limit',
                label: 'Return First N',
                type: 'integer',
                default: String(defaultLimit),
                helpText: 'Enter a number from 1 to 100. Choose Return all results as line items to use every match.',
            },
            {
                key: 'sort',
                label: 'Sort',
                choices: { top: 'Top', newest: 'Newest', id: 'Stable Store ID' },
                default: 'top',
            },
            {
                key: 'cursor',
                label: 'Cursor',
                helpText: 'Optional Shoplist search cursor from a previous request with the same filters and sort.',
            },
        ],
        sample: storeSample,
        perform: async (
            z: ZObject,
            bundle: Bundle<{
                filters?: string;
                limit?: number | string;
                sort?: SearchStoresInput['sort'];
                cursor?: string;
            }>,
        ) =>
            withShoplist(z, bundle, async (client) => {
                const limit = Number(bundle.inputData.limit ?? defaultLimit);
                if (!Number.isInteger(limit) || limit < 1 || limit > maxResults) {
                    throw new z.errors.Error('Return First N must be an integer from 1 to 100.', 'invalid_limit');
                }
                const filters = parseFilters(z, bundle.inputData.filters);
                const sort = bundle.inputData.sort ?? 'top';
                const stores: SearchStoresResponse['data'] = [];
                const seenCursors = new Set<string | undefined>();
                let cursor = bundle.inputData.cursor?.trim() || undefined;

                while (stores.length < limit) {
                    seenCursors.add(cursor);
                    const remaining = limit - stores.length;
                    const { body } = await client.searchStores(
                        { filters, sort, cursor, limit: remaining },
                        { idempotencyKey: randomUUID() },
                    );
                    stores.push(...body.data.slice(0, remaining));
                    if (!body.has_more || stores.length === limit) break;
                    if (!body.next_cursor || seenCursors.has(body.next_cursor)) {
                        throw new z.errors.Error(
                            'Shoplist returned a missing or repeated search cursor.',
                            'invalid_cursor',
                        );
                    }
                    cursor = body.next_cursor;
                }
                // An empty result enables Zapier's continue-on-miss setting without creating a record.
                return stores;
            }),
    },
} satisfies Search;

export const findStore = {
    key: 'findStore',
    noun: 'Store',
    display: { label: 'Find Store', description: 'Find a Shopify store by domain or Shoplist store ID.' },
    operation: {
        inputFields: [{ key: 'store', label: 'Store Domain or ID', required: true }],
        sample: storeSample,
        perform: async (z: ZObject, bundle: Bundle<{ store?: string }>) =>
            withShoplist(z, bundle, async (client) =>
                findOne(client.getStore(identifier(z, bundle.inputData.store, 'store domain or ID'))),
            ),
    },
} satisfies Search;

export const enrichDomains = {
    key: 'enrichDomains',
    noun: 'Domain',
    display: { label: 'Enrich Domains', description: 'Look up Shoplist store data for a batch of storefront domains.' },
    operation: {
        inputFields: [
            {
                key: 'domains',
                label: 'Domains',
                type: 'text',
                required: true,
                helpText: 'Enter up to 100 storefront domains or URLs, separated by commas or newlines.',
            },
        ],
        sample: { data: [{ input: 'shop.example', normalized: 'shop.example', outcome: 'found', store: storeSample }] },
        perform: async (z: ZObject, bundle: Bundle<{ domains?: string }>) =>
            withShoplist(z, bundle, async (client) => {
                const domains = (bundle.inputData.domains ?? '')
                    .split(/[,\n]/)
                    .map((domain) => domain.trim())
                    .filter(Boolean);
                if (domains.length < 1 || domains.length > 100) {
                    throw new z.errors.Error('Enter 1 to 100 storefront domains or URLs.', 'invalid_domains');
                }
                return (await client.enrichStores({ domains }, { idempotencyKey: randomUUID() })).body;
            }),
    },
} satisfies Create;

export const countStores = {
    key: 'countStores',
    noun: 'Store Count',
    display: { label: 'Count Stores', description: 'Count Shopify stores that match your filters.' },
    operation: {
        inputFields: [filtersField],
        sample: { data: { count: 7, counted_at: '2026-01-01T00:00:00Z' } },
        perform: async (z: ZObject, bundle: Bundle<{ filters?: string }>) =>
            withShoplist(
                z,
                bundle,
                async (client) =>
                    (await client.countStores({ filters: parseFilters(z, bundle.inputData.filters) })).body,
            ),
    },
} satisfies Create;

export const findApp = {
    key: 'findApp',
    noun: 'App',
    display: { label: 'Find App', description: 'Find a Shopify app by Shoplist app ID or app handle.' },
    operation: {
        inputFields: [{ key: 'app', label: 'App ID or Handle', required: true }],
        sample: { id: 'app_example', object: 'app', handle: 'example-app', name: 'Example App' },
        perform: async (z: ZObject, bundle: Bundle<{ app?: string }>) =>
            withShoplist(z, bundle, async (client) =>
                findOne(client.getApp(identifier(z, bundle.inputData.app, 'app ID or handle'))),
            ),
    },
} satisfies Search;
