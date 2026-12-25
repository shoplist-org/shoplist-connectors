import { randomUUID } from 'node:crypto';

import type { SearchStoresInput, ShoplistClient, ShoplistResponse, StoreFilterFields } from '@shoplist/api-client';
// The Zapier build bundles the private client into the entry point.
// eslint-disable-next-line import-x/no-extraneous-dependencies
import {
    appStoresLimit,
    collectSearchPages,
    InvalidSearchCursor,
    mergeStoreFilters,
    ShoplistApiError,
    storeBooleanFields,
    storeListFields,
} from '@shoplist/api-client';
import type { Bundle, Create, Search, Trigger, ZObject } from 'zapier-platform-core';

import { withShoplist } from './client.js';

// The integration covers stores and apps, so it leaves out the company group.
const include = ['location' as const, 'traffic' as const, 'apps' as const];

const maxResults = 100;
const defaultLimit = 25;

// Each multi-value filter loads its options from Shoplist, so nobody has to look up an ID.
const listFieldOptions = {
    countries: { dynamic: 'listCountries.id.name' },
    categories: { dynamic: 'listCategories.id.name' },
    apps_any: {
        dynamic: 'listApps.id.name',
        helpText: 'A store must run at least one of these apps. To use an ID from an earlier step, choose Custom.',
    },
    traffic_tiers: { dynamic: 'listTrafficTiers.id.name' },
} satisfies Record<keyof typeof storeListFields, { dynamic: string; helpText?: string }>;

// Zapier's review bars third-party marks, so these labels replace the shared ones that carry them.
const booleanFieldOverrides: Partial<Record<keyof typeof storeBooleanFields, { label: string; helpText: string }>> = {
    shopify_plus_only: {
        label: 'Plus Plan Only',
        helpText: "Only match stores on their platform's enterprise plan.",
    },
};

// The integration doesn't offer contact data, so the form leaves these filters out. Saved values still apply.
const hiddenFilters = new Set(['require_email', 'require_phone']);

const storeFilterFields = [
    ...Object.entries(storeListFields).map(([key, { label }]) => ({
        key,
        label,
        type: 'string' as const,
        list: true,
        ...listFieldOptions[key as keyof typeof storeListFields],
    })),
    ...Object.entries(storeBooleanFields)
        .filter(([key]) => !hiddenFilters.has(key))
        .map(([key, label]) => ({
            key,
            label,
            type: 'boolean' as const,
            ...booleanFieldOverrides[key as keyof typeof storeBooleanFields],
        })),
    {
        key: 'filters',
        label: 'Advanced Filters (JSON)',
        type: 'text' as const,
        helpText: 'Enter more filters as a JSON object. Form fields take priority over this JSON.',
    },
];

const storeSample = {
    id: '5f0c6a8e-3b7d-5c41-9a2e-6d1b8f4c2a90',
    object: 'store',
    domain: 'harborcoffee.example',
    name: 'Harbor Coffee',
};
// Labels for output keys that are unclear on their own or would show a third-party mark in the Zap editor.
const storeOutputFields = [
    { key: 'id', label: 'Store ID' },
    { key: 'shopify_shop_id', label: 'Platform Shop ID' },
    { key: 'myshopify_domain', label: 'Platform Domain' },
];
const appOutputFields = [
    { key: 'id', label: 'App ID' },
    { key: 'app_store_url', label: 'Listing URL' },
    { key: 'built_for_shopify', label: 'Has Platform Quality Badge', type: 'boolean' as const },
];

// The dropdown lists apps by name. The search lets an earlier step supply the app.
const appField = {
    key: 'app',
    label: 'App',
    type: 'string' as const,
    required: true,
    dynamic: 'listApps.id.name',
    helpText: "Choose an app, or choose Custom to enter the handle from the app's listing URL.",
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
        label: 'Maximum Results',
        type: 'integer' as const,
        default: String(defaultValue),
        helpText: `Enter a number from 1 to ${max}. Choose Return all results as line items to use every match.`,
    };
}

const cursorField = {
    key: 'cursor',
    label: 'Cursor',
    helpText: 'Continue from a previous request that used the same inputs.',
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
        throw new z.errors.Error(`Maximum Results must be an integer from 1 to ${maximum}.`, 'invalid_limit');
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
    display: { label: 'Find Stores', description: 'Finds stores by country, category, app, traffic, and more.' },
    operation: {
        inputFields: [
            ...storeFilterFields,
            limitField({ default: defaultLimit, max: maxResults }),
            sortField,
            cursorField,
        ],
        sample: storeSample,
        outputFields: storeOutputFields,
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
                                    { filters, include, sort, cursor, limit: size },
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
    display: { label: 'Find Store', description: 'Finds a store by domain.' },
    operation: {
        inputFields: [
            {
                key: 'store',
                label: 'Store Domain',
                required: true,
                helpText: "Enter the store's domain, such as `shop.example`.",
            },
        ],
        sample: storeSample,
        outputFields: storeOutputFields,
        perform: async (z: ZObject, bundle: Bundle<{ store?: string }>) =>
            withShoplist(z, bundle, async (client) =>
                findOne(
                    client.getStore(identifier(z, bundle.inputData.store, 'store domain'), {
                        include: include.join(','),
                    }),
                ),
            ),
    },
} satisfies Search;

export const enrichDomains = {
    key: 'enrichDomains',
    noun: 'Domain',
    display: { label: 'Enrich Domains', description: 'Gets store data for up to 100 domains at once.' },
    operation: {
        inputFields: [
            {
                key: 'domains',
                label: 'Domains',
                type: 'string',
                list: true,
                required: true,
                helpText: 'Add up to 100 storefront domains or URLs, one per entry.',
            },
        ],
        sample: {
            data: [
                {
                    input: 'https://harborcoffee.example/',
                    normalized: 'harborcoffee.example',
                    outcome: 'found',
                    store: storeSample,
                },
            ],
        },
        // Each result nests its store, so the label overrides need the line-item path.
        outputFields: storeOutputFields.map((field) => ({ ...field, key: `data[]store__${field.key}` })),
        perform: async (z: ZObject, bundle: Bundle<{ domains?: string | string[] }>) =>
            withShoplist(z, bundle, async (client) => {
                // Zaps built before 1.2.0 hold every domain in one string, so entries still split.
                const domains = [bundle.inputData.domains ?? []]
                    .flat()
                    .flatMap((entry) => entry.split(/[,\n]/))
                    .map((domain) => domain.trim())
                    .filter(Boolean);
                if (domains.length < 1 || domains.length > 100) {
                    throw new z.errors.Error('Enter 1 to 100 storefront domains or URLs.', 'invalid_domains');
                }
                return (await client.enrichStores({ domains, include }, { idempotencyKey: randomUUID() })).body;
            }),
    },
} satisfies Create;

export const countStores = {
    key: 'countStores',
    noun: 'Store',
    display: { label: 'Count Stores', description: 'Gets the number of stores that match your filters.' },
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
    display: { label: 'Find App', description: 'Finds an app by name or listing handle.' },
    operation: {
        inputFields: [appField],
        sample: {
            id: 'c7d45447-7446-4eb8-9af6-b62c0bfdc3ed',
            object: 'app',
            handle: 'loyalty-points',
            name: 'Loyalty Points',
        },
        outputFields: appOutputFields,
        perform: async (z: ZObject, bundle: Bundle<{ app?: string }>) =>
            withShoplist(z, bundle, async (client) =>
                findOne(client.getApp(identifier(z, bundle.inputData.app, 'app'))),
            ),
    },
} satisfies Search;

export const findAppStores = {
    key: 'findAppStores',
    noun: 'Store',
    display: { label: 'Find Stores Using App', description: 'Finds stores that run a selected app.' },
    operation: {
        inputFields: [
            { ...appField, search: 'findApp.id' },
            ...storeFilterFields,
            limitField(appStoresLimit),
            sortField,
            cursorField,
        ],
        sample: storeSample,
        outputFields: storeOutputFields,
        perform: async (z: ZObject, bundle: Bundle<SearchInput & { app?: string }>) =>
            withShoplist(z, bundle, async (client) => {
                const input = bundle.inputData;
                const app = identifier(z, input.app, 'app');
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
                                    { filters, include, sort, cursor, limit: size },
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

function dropdownTrigger<K extends string>(
    key: K,
    noun: string,
    label: string,
    sample: { id: string; name: string },
    perform: DropdownPerform,
) {
    return {
        key,
        noun,
        display: {
            label,
            description: `Triggers when ${noun.toLowerCase()} options load in a dropdown.`,
            hidden: true,
        },
        operation: { perform, sample },
    } satisfies Trigger;
}

type DropdownPerform = (z: ZObject, bundle: Bundle) => Promise<{ id: string; name: string }[]>;

function taxonomyOptions(field: 'countries' | 'categories' | 'traffic_tiers'): DropdownPerform {
    return async (z, bundle) =>
        withShoplist(z, bundle, async (client) => {
            const { body } = await client.getTaxonomy();
            return body.data[field].map(({ value, label }) => ({ id: value, name: label }));
        });
}

type OptionsPage<T> = { data: T[]; next_cursor: string | null };

/** Serves one API page per dropdown page. Zapier keeps the cursor between pages. */
function pagedOptions<T>(
    fetchPage: (client: ShoplistClient, cursor: string | undefined) => Promise<OptionsPage<T>>,
    toOption: (item: T) => { id: string; name: string },
): DropdownPerform {
    return async (z, bundle) =>
        withShoplist(z, bundle, async (client) => {
            const cursor = bundle.meta?.page ? await z.cursor.get() : undefined;
            // A later page without a cursor means the previous page was the last one.
            if (bundle.meta?.page && !cursor) return [];
            const page = await fetchPage(client, cursor || undefined);
            await z.cursor.set(page.next_cursor ?? '');
            return page.data.map(toOption);
        });
}

export const listCountries = dropdownTrigger(
    'listCountries',
    'Country',
    'List Countries',
    { id: 'US', name: 'United States' },
    taxonomyOptions('countries'),
);
export const listCategories = dropdownTrigger(
    'listCategories',
    'Category',
    'List Categories',
    { id: '32e4d994-807a-4d54-912b-4762d452bd12', name: 'Apparel & Accessories' },
    taxonomyOptions('categories'),
);
export const listTrafficTiers = dropdownTrigger(
    'listTrafficTiers',
    'Traffic Tier',
    'List Traffic Tiers',
    { id: 'Top 10k', name: 'Top 10k' },
    taxonomyOptions('traffic_tiers'),
);

const listAppsTrigger = dropdownTrigger(
    'listApps',
    'App',
    'List Apps',
    { id: 'c7d45447-7446-4eb8-9af6-b62c0bfdc3ed', name: 'Loyalty Points' },
    pagedOptions(
        async (client, cursor) => (await client.searchApps({ limit: 100, cursor })).body,
        ({ id, name }) => ({ id, name }),
    ),
);
export const listApps = {
    ...listAppsTrigger,
    operation: { ...listAppsTrigger.operation, canPaginate: true },
} satisfies Trigger;

/** Lists that share a name are told apart by how many stores they hold. */
const listListsTrigger = dropdownTrigger(
    'listLists',
    'List',
    'List Store Lists',
    { id: '0f8f7a52-6a0e-4a53-9f0b-0d7c1f6f2b11', name: 'Stores to call (214 stores)' },
    pagedOptions(
        async (client, cursor) => (await client.listLists({ limit: 100, cursor })).body,
        ({ id, name, store_count: count }) => ({
            id,
            name: `${name} (${count.toLocaleString('en-US')} ${count === 1 ? 'store' : 'stores'})`,
        }),
    ),
);
export const listLists = {
    ...listListsTrigger,
    operation: { ...listListsTrigger.operation, canPaginate: true },
} satisfies Trigger;

// Lists refresh once a day. Three days covers a paused poll without reading a whole list again
// when a new billing period starts.
const newStoreWindowMs = 3 * 24 * 60 * 60 * 1000;
const sampleSize = 3;

// Zapier holds a Zap's runs when 100 or more start at once, until someone replays them. A busy
// refresh is handed over in parts instead. The gap is longer than any plan waits between polls.
const burstSize = 90;
const burstGapMs = 20 * 60 * 1000;

/** The stores due by now, newest first: each waits its turn behind the one `burstSize` before it. */
function dueStores<T extends { joined_at: string | null }>(newestFirst: T[], now: number): T[] {
    const dueAt: number[] = [];
    return [...newestFirst]
        .reverse()
        .filter(({ joined_at }, index) => {
            const turn = index < burstSize ? 0 : dueAt[index - burstSize] + burstGapMs;
            dueAt.push(Math.max(joined_at ? Date.parse(joined_at) : 0, turn));
            return dueAt[index] <= now;
        })
        .reverse();
}

export const newListStore = {
    key: 'newListStore',
    noun: 'Store',
    display: {
        label: 'New Store on a List',
        description: 'Triggers when a store joins one of your lists, with the reason it is there.',
    },
    operation: {
        type: 'polling' as const,
        inputFields: [
            {
                key: 'list',
                label: 'List',
                type: 'string' as const,
                required: true,
                dynamic: 'listLists.id.name',
                helpText:
                    'Choose the list to watch. Lists refresh once a day. When many stores join at once, they arrive up to 90 at a time, every 20 minutes.',
            },
        ],
        sample: {
            ...storeSample,
            reason: 'Dropped Example Reviews',
            reason_at: '2026-12-01T18:00:00Z',
            joined_at: '2026-12-02T12:00:00.000000Z',
            list_status: 'replied',
            note: null,
        },
        outputFields: [
            { key: 'reason', label: 'Reason' },
            { key: 'reason_at', label: 'Reason Date', type: 'datetime' as const },
            { key: 'joined_at', label: 'Joined List At', type: 'datetime' as const },
            { key: 'list_status', label: 'Your Status' },
            { key: 'note', label: 'Your Note' },
            ...storeOutputFields,
        ],
        // Zapier starts a Zap for each store ID it has not seen before.
        perform: async (z: ZObject, bundle: Bundle<{ list?: string }>) =>
            withShoplist(z, bundle, async (client) => {
                const list = identifier(z, bundle.inputData.list, 'list');
                // Setting up a Zap needs an example, and a quiet list has no new stores to show.
                const sampling = Boolean(bundle.meta?.isLoadingSample);
                const joined_after = sampling ? undefined : new Date(Date.now() - newStoreWindowMs).toISOString();
                const found = await searchResults(
                    z,
                    collectSearchPages(
                        async (cursor, limit) =>
                            (
                                await client.listListStores(list, {
                                    include: include.join(','),
                                    joined_after,
                                    cursor,
                                    limit,
                                })
                            ).body,
                        undefined,
                        sampling ? sampleSize : Number.POSITIVE_INFINITY,
                        maxResults,
                    ),
                );
                const due = sampling ? found : dueStores(found, Date.now());
                return due.map(({ store, reason, reason_at, joined_at, status, note }) => ({
                    ...store,
                    reason,
                    reason_at,
                    joined_at,
                    // `status` says whether the store is open.
                    list_status: status,
                    note,
                }));
            }),
    },
} satisfies Trigger;
