import { createHash } from 'node:crypto';

import type { RevealContactsInput, SearchContactsInput, StoreFilters } from './index.js';

export const actionDescriptions = {
    findStores: 'Find Shopify stores by country, category, apps, traffic and more.',
    findStore: 'Find a Shopify store by domain or Shoplist store ID.',
    findApp: 'Find a Shopify app by Shoplist app ID or App Store handle.',
    enrichDomains: 'Get Shoplist data for up to 100 store domains at once.',
    countStores: 'Get the number of Shopify stores that match your filters.',
    findContacts:
        'Find people at stores your team has unlocked in Shoplist. Reveal Contacts returns their email and phone.',
    revealContacts: 'Get available email addresses and phone numbers for up to 10 contact IDs.',
    findAppStores: 'Find every Shopify store running an app. Filter the results by country, category and more.',
};

export const storeListFields = {
    countries: { label: 'Countries', help: 'Two-letter country codes, such as US or GB.' },
    categories: { label: 'Categories', help: 'Shoplist category IDs.' },
    apps_any: { label: 'Apps', help: 'Shoplist app IDs. A store must use at least one.' },
    traffic_tiers: { label: 'Traffic Tiers', help: 'Shoplist traffic tier labels.' },
} as const;

export const storeBooleanFields = {
    shopify_plus_only: 'Shopify Plus Only',
    require_email: 'Has a Public Email',
    require_phone: 'Has a Public Phone',
} as const;

export const contactFields = {
    query: 'Search Text',
    title: 'Job Title',
    seniority: 'Seniority',
    store_domain: 'Store Domain',
} as const;

export const advancedFiltersHelp = 'Enter a Shoplist filter object. Form fields take priority over this JSON.';
export const creditLimitHelp =
    'Revealing contacts at stores your team has unlocked costs 0 credits. Shoplist never charges more than this limit.';

export const contactSearchLimit = { default: 20, max: 50 };
export const appStoresLimit = { default: 25, max: 100 };

export type StoreFilterFields = Partial<
    Pick<StoreFilters, keyof typeof storeListFields | keyof typeof storeBooleanFields>
>;

export function mergeStoreFilters(advanced: unknown, fields: StoreFilterFields): StoreFilters {
    let filters: unknown = advanced ?? {};
    if (typeof filters === 'string') {
        try {
            filters = JSON.parse(filters.trim() || '{}');
        } catch {
            throw new TypeError('Advanced filters must be a valid JSON object.');
        }
    }
    if (!filters || typeof filters !== 'object' || Array.isArray(filters)) {
        throw new TypeError('Advanced filters must be a valid JSON object.');
    }
    const form = Object.fromEntries(
        Object.keys({ ...storeListFields, ...storeBooleanFields }).flatMap((name) => {
            const value = fields[name as keyof StoreFilterFields];
            return value === undefined || value === null || (Array.isArray(value) && value.length === 0)
                ? []
                : [[name, value]];
        }),
    );
    return { ...filters, ...form };
}

export function contactFilters(fields: NonNullable<SearchContactsInput['filters']>): SearchContactsInput['filters'] {
    return Object.fromEntries(
        Object.keys(contactFields).flatMap((name) => {
            const value = fields[name as keyof typeof contactFields]?.trim();
            return value ? [[name, value]] : [];
        }),
    );
}

export function revealIdempotencyKey(input: RevealContactsInput) {
    const { contact_ids: ids, max_credits: credits } = input;
    if (
        !Array.isArray(ids) ||
        ids.length < 1 ||
        ids.length > 10 ||
        new Set(ids).size !== ids.length ||
        ids.some((id) => typeof id !== 'string' || id.trim() === '' || id.length > 64)
    ) {
        throw new TypeError('Enter 1 to 10 distinct contact IDs.');
    }
    if (!Number.isSafeInteger(credits) || credits < 0) {
        throw new TypeError('Credit Limit must be a non-negative integer.');
    }
    return createHash('sha256')
        .update(`${JSON.stringify([...ids].sort())}:${credits}`)
        .digest('hex');
}
