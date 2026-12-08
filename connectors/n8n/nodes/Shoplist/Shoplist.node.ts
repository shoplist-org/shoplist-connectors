import { randomUUID } from 'node:crypto';

import {
    CONNECTOR_USER_AGENTS,
    ShoplistApiError,
    ShoplistClient,
    appStoresLimit,
    collectSearchPages,
    contactFields,
    contactFilters,
    contactSearchLimit,
    mergeStoreFilters,
    revealIdempotencyKey,
} from '@shoplist/api-client';
import type { SearchStoresInput, StoreFilterFields } from '@shoplist/api-client';
import { NodeConnectionTypes, NodeOperationError, UserError, sleep } from 'n8n-workflow';
import type {
    IDataObject,
    IExecuteFunctions,
    ILoadOptionsFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
} from 'n8n-workflow';

import { properties } from './description.js';

const searchPageSize = 100;
const enrichmentBatchSize = 100;

function createClient(context: IExecuteFunctions | ILoadOptionsFunctions) {
    return new ShoplistClient({
        async fetch(url, { method, headers, body }) {
            const response: {
                statusCode: number;
                headers: Record<string, string | string[] | undefined>;
                body: string;
            } = await context.helpers.httpRequestWithAuthentication.call(context, 'shoplistApi', {
                url,
                method,
                headers: { ...headers },
                body,
                encoding: 'text',
                disableFollowRedirect: true,
                returnFullResponse: true,
                ignoreHttpStatusErrors: true,
            });
            const responseHeaders = new Map(
                Object.entries(response.headers).map(([name, value]) => [
                    name.toLowerCase(),
                    Array.isArray(value) ? value.join(', ') : value,
                ]),
            );
            return {
                ok: response.statusCode >= 200 && response.statusCode < 300,
                status: response.statusCode,
                headers: { get: (name) => responseHeaders.get(name.toLowerCase()) ?? null },
                json: async () => JSON.parse(response.body) as unknown,
            };
        },
        sleep,
        userAgent: CONNECTOR_USER_AGENTS.n8n,
    });
}

function resultLimit(value: unknown, maximum: number, fallback: number) {
    const limit = Number(value ?? fallback);
    if (!Number.isInteger(limit) || limit < 1 || limit > maximum) {
        throw new UserError(`Return First N must be an integer from 1 to ${maximum}.`);
    }
    return limit;
}

async function runAction(context: IExecuteFunctions, client: ShoplistClient, itemIndex: number): Promise<IDataObject> {
    const param = (name: string, fallback?: string | number | boolean | IDataObject) =>
        context.getNodeParameter(name, itemIndex, fallback);
    const resource = param('resource');
    const operation = param('operation');
    const cursor = () => (param('cursor', '') as string | undefined)?.trim() || undefined;
    const sort = () => (param('sort', 'top') ?? 'top') as SearchStoresInput['sort'];
    const storeFilters = () =>
        mergeStoreFilters(param('filters', '{}'), (param('storeFilters', {}) ?? {}) as StoreFilterFields);

    if (resource === 'contact' && operation === 'search') {
        const filters = contactFilters(
            Object.fromEntries(Object.keys(contactFields).map((name) => [name, param(name, '')])),
        );
        const limit = resultLimit(
            param('returnFirstN', contactSearchLimit.default),
            contactSearchLimit.max,
            contactSearchLimit.default,
        );
        return collectSearchPages(
            async (next, size) => (await client.searchContacts({ filters, cursor: next, limit: size })).body,
            cursor(),
            limit,
        );
    }
    if (resource === 'contact' && operation === 'reveal') {
        const input = {
            contact_ids: param('contact_ids') as string[],
            max_credits: Number(param('max_credits', 0) ?? 0),
        };
        const idempotencyKey = revealIdempotencyKey(input);
        return (await client.revealContacts(input, { idempotencyKey })).body;
    }
    if (resource === 'app' && operation === 'get') {
        return (await client.getApp((param('app') as string).trim())).body;
    }
    if (resource !== 'store') throw new UserError('Unknown Shoplist resource.');

    switch (operation) {
        case 'search': {
            const returnAll = param('returnAll') as boolean;
            const limit = Number(param(returnAll ? 'resultLimit' : 'limit'));
            if (!Number.isSafeInteger(limit) || limit < 1 || (!returnAll && limit > searchPageSize)) {
                throw new UserError(
                    returnAll ? 'Result Limit must be a positive integer.' : 'Limit must be an integer from 1 to 100.',
                );
            }
            const filters = storeFilters();
            const order = sort();
            const fetchPage = async (next: string | undefined, size: number) =>
                (
                    await client.searchStores(
                        { filters, sort: order, cursor: next, limit: size },
                        { idempotencyKey: randomUUID() },
                    )
                ).body;
            return returnAll
                ? collectSearchPages(fetchPage, cursor(), limit, searchPageSize)
                : fetchPage(cursor(), limit);
        }
        case 'appStores': {
            const app = (param('app') as string).trim();
            const filters = storeFilters();
            const order = sort();
            const limit = resultLimit(
                param('returnFirstN', appStoresLimit.default),
                appStoresLimit.max,
                appStoresLimit.default,
            );
            return collectSearchPages(
                async (next, size) =>
                    (
                        await client.listAppStores(
                            app,
                            { filters, sort: order, cursor: next, limit: size },
                            { idempotencyKey: randomUUID() },
                        )
                    ).body,
                cursor(),
                limit,
            );
        }
        case 'count':
            return (await client.countStores({ filters: storeFilters() })).body;
        case 'get':
            return (await client.getStore((context.getNodeParameter('store', itemIndex) as string).trim())).body;
        case 'enrich': {
            const domains = (context.getNodeParameter('domains', itemIndex) as string)
                .split(/[,\n]/)
                .map((domain) => domain.trim())
                .filter(Boolean);
            if (domains.length < 1 || domains.length > enrichmentBatchSize) {
                throw new UserError('Enter 1 to 100 storefront domains or URLs.');
            }
            return (await client.enrichStores({ domains }, { idempotencyKey: randomUUID() })).body;
        }
        default:
            throw new UserError('Unknown Shoplist operation.');
    }
}

export class Shoplist implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Shoplist',
        name: 'shoplist',
        icon: { light: 'file:../../icons/shoplist.svg', dark: 'file:../../icons/shoplist-dark.svg' },
        group: ['input'],
        version: 1,
        subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
        description: 'Find Shopify stores, apps and contacts with Shoplist',
        defaults: { name: 'Shoplist' },
        inputs: [NodeConnectionTypes.Main],
        outputs: [NodeConnectionTypes.Main],
        usableAsTool: true,
        credentials: [{ name: 'shoplistApi', required: true }],
        properties,
    };

    methods = {
        loadOptions: {
            async listCategories(this: ILoadOptionsFunctions) {
                const { body } = await createClient(this).getTaxonomy();
                return body.data.categories.map(({ label, value }) => ({ name: label, value }));
            },
        },
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const client = createClient(this);
        const items = this.getInputData();
        const output: INodeExecutionData[] = [];

        for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
            try {
                output.push({ json: await runAction(this, client, itemIndex), pairedItem: { item: itemIndex } });
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Shoplist request failed.';
                if (this.continueOnFail()) {
                    const json: IDataObject = { error: message };
                    if (error instanceof ShoplistApiError) {
                        Object.assign(json, { code: error.code, status: error.status, request_id: error.request_id });
                    }
                    output.push({ json, pairedItem: { item: itemIndex } });
                    continue;
                }
                const description =
                    error instanceof ShoplistApiError
                        ? [`HTTP ${error.status} (${error.code})`, error.request_id].filter(Boolean).join(' · ')
                        : undefined;
                throw new NodeOperationError(this.getNode(), message, { itemIndex, description });
            }
        }

        return [output];
    }
}
