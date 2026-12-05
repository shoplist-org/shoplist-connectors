import { randomUUID } from 'node:crypto';

import type {
    RevealContactsInput,
    SearchContactsInput,
    SearchStoresInput,
    ShoplistResponse,
    StoreFilterFields,
} from '@shoplist/api-client';
// The Zapier build bundles the private client into the entry point.
// eslint-disable-next-line import-x/no-extraneous-dependencies
import {
    actionDescriptions,
    advancedFiltersHelp,
    appStoresLimit,
    collectSearchPages,
    contactFields,
    contactFilters,
    contactSearchLimit,
    creditLimitHelp,
    InvalidSearchCursor,
    mergeStoreFilters,
    revealIdempotencyKey,
    ShoplistApiError,
    storeBooleanFields,
    storeListFields,
} from '@shoplist/api-client';
import type { Bundle, Create, Search, Trigger, ZObject } from 'zapier-platform-core';

import { withShoplist } from './client.js';

const maxResults = 100;
const defaultLimit = 25;

const storeFilterFields = [
    ...Object.entries(storeListFields).map(([key, { label, help }]) => ({
        key,
        label,
        helpText: help,
        type: 'string' as const,
        list: true,
        ...(key === 'categories' ? { dynamic: 'listCategories.id.name' } : {}),
    })),
    ...Object.entries(storeBooleanFields).map(([key, label]) => ({ key, label, type: 'boolean' as const })),
    { key: 'filters', label: 'Advanced Filters (JSON)', type: 'text' as const, helpText: advancedFiltersHelp },
];

const storeSample = { id: 'store_example', object: 'store', domain: 'shop.example', name: 'Example Shop' };
const contactSample = {
    id: 'contact_example',
    object: 'contact',
    store_id: storeSample.id,
    masked_name: 'J*** D**',
    title: 'Operations Manager',
    seniority: 'manager',
    has_email: true,
    has_phone: false,
    has_linkedin: false,
    revealed: false,
};

type SearchInput = StoreFilterFields & {
    filters?: string;
    limit?: number | string;
    sort?: SearchStoresInput['sort'];
    cursor?: string;
};

function storeFilters(z: ZObject, input: SearchInput) {
    try {
        return mergeStoreFilters(input.filters, input);
    } catch (error) {
        if (error instanceof TypeError) throw new z.errors.Error(error.message, 'invalid_filters');
        throw error;
    }
}

function limitField({ default: defaultValue, max }: { default: number; max: number }) {
    return {
        key: 'limit',
        label: 'Return First N',
        type: 'integer' as const,
        default: String(defaultValue),
        helpText: `Enter a number from 1 to ${max}. Choose Return all results as line items to use every match.`,
    };
}

const cursorField = {
    key: 'cursor',
    label: 'Cursor',
    helpText: 'Optional Shoplist search cursor from a previous request with the same inputs.',
};

const sortField = {
    key: 'sort',
    label: 'Sort',
    choices: { top: 'Top', newest: 'Newest', id: 'Stable Store ID' },
    default: 'top',
};

function searchLimit(z: ZObject, value: number | string | undefined, maximum: number, fallback: number) {
    const limit = Number(value ?? fallback);
    if (!Number.isInteger(limit) || limit < 1 || limit > maximum) {
        throw new z.errors.Error(`Return First N must be an integer from 1 to ${maximum}.`, 'invalid_limit');
    }
    return limit;
}

async function searchResults<T>(z: ZObject, request: Promise<{ data: T[] }>): Promise<T[]> {
    try {
        return (await request).data;
    } catch (error) {
        if (error instanceof InvalidSearchCursor) throw new z.errors.Error(error.message, 'invalid_cursor');
        throw error;
    }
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
    display: { label: 'Find Stores', description: actionDescriptions.findStores },
    operation: {
        inputFields: [
            ...storeFilterFields,
            limitField({ default: defaultLimit, max: maxResults }),
            sortField,
            cursorField,
        ],
        sample: storeSample,
        perform: async (z: ZObject, bundle: Bundle<SearchInput>) =>
            withShoplist(z, bundle, async (client) => {
                const input = bundle.inputData;
                const limit = searchLimit(z, input.limit, maxResults, defaultLimit);
                const filters = storeFilters(z, input);
                const sort = input.sort ?? 'top';
                return searchResults(
                    z,
                    collectSearchPages(
                        async (cursor, size) =>
                            (
                                await client.searchStores(
                                    { filters, sort, cursor, limit: size },
                                    { idempotencyKey: randomUUID() },
                                )
                            ).body,
                        input.cursor?.trim() || undefined,
                        limit,
                    ),
                );
            }),
    },
} satisfies Search;

export const findStore = {
    key: 'findStore',
    noun: 'Store',
    display: { label: 'Find Store', description: actionDescriptions.findStore },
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
    display: { label: 'Enrich Domains', description: actionDescriptions.enrichDomains },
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
    display: { label: 'Count Stores', description: actionDescriptions.countStores },
    operation: {
        inputFields: storeFilterFields,
        sample: { data: { count: 7, counted_at: '2026-01-01T00:00:00Z' } },
        perform: async (z: ZObject, bundle: Bundle<SearchInput>) =>
            withShoplist(
                z,
                bundle,
                async (client) => (await client.countStores({ filters: storeFilters(z, bundle.inputData) })).body,
            ),
    },
} satisfies Create;

export const findApp = {
    key: 'findApp',
    noun: 'App',
    display: { label: 'Find App', description: actionDescriptions.findApp },
    operation: {
        inputFields: [{ key: 'app', label: 'App ID or Handle', required: true }],
        sample: { id: 'app_example', object: 'app', handle: 'example-app', name: 'Example App' },
        perform: async (z: ZObject, bundle: Bundle<{ app?: string }>) =>
            withShoplist(z, bundle, async (client) =>
                findOne(client.getApp(identifier(z, bundle.inputData.app, 'app ID or handle'))),
            ),
    },
} satisfies Search;

export const findContacts = {
    key: 'findContacts',
    noun: 'Contact',
    display: { label: 'Find Contacts', description: actionDescriptions.findContacts },
    operation: {
        inputFields: [
            ...Object.entries(contactFields).map(([key, label]) => ({ key, label, type: 'string' as const })),
            limitField(contactSearchLimit),
            cursorField,
        ],
        sample: contactSample,
        perform: async (
            z: ZObject,
            bundle: Bundle<NonNullable<SearchContactsInput['filters']> & Pick<SearchInput, 'limit' | 'cursor'>>,
        ) =>
            withShoplist(z, bundle, async (client) => {
                const input = bundle.inputData;
                const limit = searchLimit(z, input.limit, contactSearchLimit.max, contactSearchLimit.default);
                const filters = contactFilters(input);
                return searchResults(
                    z,
                    collectSearchPages(
                        async (cursor, size) => (await client.searchContacts({ filters, cursor, limit: size })).body,
                        input.cursor?.trim() || undefined,
                        limit,
                    ),
                );
            }),
    },
} satisfies Search;

export const revealContacts = {
    key: 'revealContacts',
    noun: 'Contact',
    display: { label: 'Reveal Contacts', description: actionDescriptions.revealContacts },
    operation: {
        inputFields: [
            {
                key: 'contact_ids',
                label: 'Contact IDs',
                type: 'string',
                list: true,
                required: true,
                helpText: 'Enter 1 to 10 distinct contact IDs.',
            },
            {
                key: 'max_credits',
                label: 'Credit Limit',
                type: 'integer',
                default: '0',
                required: true,
                helpText: creditLimitHelp,
            },
        ],
        sample: {
            data: [
                {
                    contact_id: contactSample.id,
                    outcome: 'revealed',
                    contact: {
                        ...contactSample,
                        full_name: 'Jane Doe',
                        email: 'jane@shop.example',
                        phone: null,
                        linkedin_url: null,
                        revealed: true,
                    },
                },
            ],
        },
        perform: async (z: ZObject, bundle: Bundle<{ contact_ids?: string[]; max_credits?: number | string }>) =>
            withShoplist(z, bundle, async (client) => {
                const input: RevealContactsInput = {
                    contact_ids: bundle.inputData.contact_ids ?? [],
                    max_credits: Number(bundle.inputData.max_credits ?? 0),
                };
                let key: string;
                try {
                    key = revealIdempotencyKey(input);
                } catch (error) {
                    if (error instanceof TypeError) throw new z.errors.Error(error.message, 'invalid_reveal');
                    throw error;
                }
                return (await client.revealContacts(input, { idempotencyKey: key })).body;
            }),
    },
} satisfies Create;

export const findAppStores = {
    key: 'findAppStores',
    noun: 'Store',
    display: { label: 'Find Stores Using App', description: actionDescriptions.findAppStores },
    operation: {
        inputFields: [
            {
                key: 'app',
                label: 'App',
                required: true,
                helpText: 'Enter a Shoplist app ID or Shopify App Store handle.',
            },
            ...storeFilterFields,
            limitField(appStoresLimit),
            sortField,
            cursorField,
        ],
        sample: storeSample,
        perform: async (z: ZObject, bundle: Bundle<SearchInput & { app?: string }>) =>
            withShoplist(z, bundle, async (client) => {
                const input = bundle.inputData;
                const app = identifier(z, input.app, 'app ID or handle');
                const filters = storeFilters(z, input);
                const limit = searchLimit(z, input.limit, appStoresLimit.max, appStoresLimit.default);
                const sort = input.sort ?? 'top';
                return searchResults(
                    z,
                    collectSearchPages(
                        async (cursor, size) =>
                            (
                                await client.listAppStores(
                                    app,
                                    { filters, sort, cursor, limit: size },
                                    { idempotencyKey: randomUUID() },
                                )
                            ).body,
                        input.cursor?.trim() || undefined,
                        limit,
                    ),
                );
            }),
    },
} satisfies Search;

export const listCategories = {
    key: 'listCategories',
    noun: 'Category',
    display: { label: 'List Categories', description: 'Get category options for store filters.', hidden: true },
    operation: {
        perform: async (z: ZObject, bundle: Bundle) =>
            withShoplist(z, bundle, async (client) => {
                const { body } = await client.getTaxonomy();
                return body.data.categories.map(({ value, label }) => ({ id: value, name: label }));
            }),
    },
} satisfies Trigger;
