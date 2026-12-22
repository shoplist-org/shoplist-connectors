import { randomUUID } from 'node:crypto';

import type {
    RevealContactsInput,
    SearchContactsInput,
    SearchStoresInput,
    ShoplistClient,
    ShoplistResponse,
    StoreFilterFields,
} from '@shoplist/api-client';
// The Zapier build bundles the private client into the entry point.
// eslint-disable-next-line import-x/no-extraneous-dependencies
import {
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

const storeFilterFields = [
    ...Object.entries(storeListFields).map(([key, { label }]) => ({
        key,
        label,
        type: 'string' as const,
        list: true,
        ...listFieldOptions[key as keyof typeof storeListFields],
    })),
    ...Object.entries(storeBooleanFields).map(([key, label]) => ({
        key,
        label,
        type: 'boolean' as const,
        ...booleanFieldOverrides[key as keyof typeof storeBooleanFields],
    })),
    { key: 'filters', label: 'Advanced Filters (JSON)', type: 'text' as const, helpText: advancedFiltersHelp },
];

const storeSample = { id: 'store_example', object: 'store', domain: 'shop.example', name: 'Example Shop' };
// Labels for output keys that would otherwise show a third-party mark in the Zap editor.
const storeOutputFields = [
    { key: 'shopify_shop_id', label: 'Platform Shop ID' },
    { key: 'myshopify_domain', label: 'Platform Domain' },
];
const appOutputFields = [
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
                findOne(client.getStore(identifier(z, bundle.inputData.store, 'store domain'))),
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
        sample: { data: [{ input: 'shop.example', normalized: 'shop.example', outcome: 'found', store: storeSample }] },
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
                return (await client.enrichStores({ domains }, { idempotencyKey: randomUUID() })).body;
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
        sample: { id: 'app_example', object: 'app', handle: 'example-app', name: 'Example App' },
        outputFields: appOutputFields,
        perform: async (z: ZObject, bundle: Bundle<{ app?: string }>) =>
            withShoplist(z, bundle, async (client) =>
                findOne(client.getApp(identifier(z, bundle.inputData.app, 'app'))),
            ),
    },
} satisfies Search;

export const findContacts = {
    key: 'findContacts',
    noun: 'Contact',
    display: { label: 'Find Contacts', description: 'Finds people at stores your team has unlocked.' },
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
    display: {
        label: 'Reveal Contacts',
        description: 'Gets available email addresses and phone numbers for up to 10 contacts.',
    },
    operation: {
        inputFields: [
            {
                key: 'contact_ids',
                label: 'Contacts',
                type: 'string',
                list: true,
                required: true,
                dynamic: 'listContacts.id.name',
                helpText: 'Choose up to 10 people, or choose Custom to map results from Find Contacts.',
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

function dropdownTrigger<K extends string>(key: K, noun: string, label: string, perform: DropdownPerform) {
    return {
        key,
        noun,
        display: {
            label,
            description: `Triggers when ${noun.toLowerCase()} options load in a dropdown.`,
            hidden: true,
        },
        operation: { perform },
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
    taxonomyOptions('countries'),
);
export const listCategories = dropdownTrigger(
    'listCategories',
    'Category',
    'List Categories',
    taxonomyOptions('categories'),
);
export const listTrafficTiers = dropdownTrigger(
    'listTrafficTiers',
    'Traffic Tier',
    'List Traffic Tiers',
    taxonomyOptions('traffic_tiers'),
);

const listAppsTrigger = dropdownTrigger(
    'listApps',
    'App',
    'List Apps',
    pagedOptions(
        async (client, cursor) => (await client.searchApps({ limit: 100, cursor })).body,
        ({ id, name }) => ({ id, name }),
    ),
);
export const listApps = {
    ...listAppsTrigger,
    operation: { ...listAppsTrigger.operation, canPaginate: true },
} satisfies Trigger;

const listContactsTrigger = dropdownTrigger(
    'listContacts',
    'Contact',
    'List Contacts',
    pagedOptions(
        async (client, cursor) =>
            (await client.searchContacts({ filters: {}, limit: contactSearchLimit.max, cursor })).body,
        ({ id, masked_name: name, title }) => ({ id, name: title ? `${name}, ${title}` : name }),
    ),
);
export const listContacts = {
    ...listContactsTrigger,
    operation: { ...listContactsTrigger.operation, canPaginate: true },
} satisfies Trigger;
