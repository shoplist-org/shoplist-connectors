import { randomUUID } from 'node:crypto';

import { ShoplistApiError, ShoplistClient } from '@shoplist/api-client';
import type { SearchStoresInput, SearchStoresResponse, StoreFilters } from '@shoplist/api-client';
import { NodeConnectionTypes, NodeOperationError, OperationalError, UserError } from 'n8n-workflow';
import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';

import { properties } from './description.js';

const searchPageSize = 100;
const enrichmentBatchSize = 100;

function parseFilters(raw: unknown): StoreFilters {
    const value: unknown = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new UserError('Filters must be a JSON object.');
    }
    return value as StoreFilters;
}

async function search(
    client: ShoplistClient,
    input: SearchStoresInput,
    returnAll: boolean,
    limit: number,
): Promise<SearchStoresResponse> {
    if (!Number.isSafeInteger(limit) || limit < 1 || (!returnAll && limit > searchPageSize)) {
        throw new UserError(
            returnAll ? 'Result Limit must be a positive integer.' : 'Limit must be an integer from 1 to 100.',
        );
    }

    const stores: SearchStoresResponse['data'] = [];
    const seenCursors = new Set<string | undefined>();
    let cursor = input.cursor;

    for (;;) {
        seenCursors.add(cursor);
        const { body } = await client.searchStores(
            { ...input, cursor, limit: Math.min(searchPageSize, limit - stores.length) },
            { idempotencyKey: randomUUID() },
        );
        if (!returnAll) return body;
        stores.push(...body.data);
        if (!body.has_more || stores.length >= limit) return { ...body, data: stores };

        if (!body.next_cursor || seenCursors.has(body.next_cursor)) {
            throw new OperationalError('Shoplist returned a missing or repeated search cursor.');
        }
        cursor = body.next_cursor;
    }
}

async function runAction(context: IExecuteFunctions, client: ShoplistClient, itemIndex: number): Promise<IDataObject> {
    const resource = context.getNodeParameter('resource', itemIndex);
    const operation = context.getNodeParameter('operation', itemIndex);
    if (resource === 'app' && operation === 'get') {
        return (await client.getApp((context.getNodeParameter('app', itemIndex) as string).trim())).body;
    }
    if (resource !== 'store') throw new UserError('Unknown Shoplist resource.');

    switch (operation) {
        case 'search': {
            const returnAll = context.getNodeParameter('returnAll', itemIndex) as boolean;
            const limit = context.getNodeParameter(returnAll ? 'resultLimit' : 'limit', itemIndex) as number;
            const filters = parseFilters(context.getNodeParameter('filters', itemIndex));
            const sort = context.getNodeParameter('sort', itemIndex) as SearchStoresInput['sort'];
            const cursor = (context.getNodeParameter('cursor', itemIndex) as string).trim() || undefined;
            return search(client, { filters, sort, cursor }, returnAll, limit);
        }
        case 'count': {
            const filters = parseFilters(context.getNodeParameter('filters', itemIndex));
            return (await client.countStores({ filters })).body;
        }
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
        description: 'Search, count, and enrich Shopify stores and look up apps with Shoplist',
        defaults: { name: 'Shoplist' },
        inputs: [NodeConnectionTypes.Main],
        outputs: [NodeConnectionTypes.Main],
        usableAsTool: true,
        credentials: [{ name: 'shoplistApi', required: true }],
        properties,
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const { apiKey } = await this.getCredentials<{ apiKey: string }>('shoplistApi');
        const client = new ShoplistClient({ token: apiKey.trim() });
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
