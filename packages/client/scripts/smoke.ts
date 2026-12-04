import { ShoplistApiError, ShoplistClient } from '../src/index.js';

async function main(): Promise<void> {
    const token = process.env.SHOPLIST_API_KEY?.trim();
    if (!token) {
        process.stdout.write('Skipped smoke check because SHOPLIST_API_KEY is unset.\n');
        return;
    }

    const client = new ShoplistClient({ token, maxRetries: 0 });
    const domain = 'gymshark.com';
    const filters = { countries: ['GB'] };
    const actions = [
        async () => {
            const result = await client.searchStores({ filters, limit: 1 });
            return { status: result.status, count: result.body.data.length, request_id: result.request_id };
        },
        async () => {
            const result = await client.getStore(domain);
            return { status: result.status, count: 1, request_id: result.request_id };
        },
        async () => {
            const result = await client.enrichStores({ domains: [domain] });
            return { status: result.status, count: result.body.data.length, request_id: result.request_id };
        },
        async () => {
            const result = await client.countStores({ filters });
            return { status: result.status, count: result.body.data.count, request_id: result.request_id };
        },
        async () => {
            const result = await client.getApp('klaviyo-email-marketing');
            return { status: result.status, count: 1, request_id: result.request_id };
        },
    ];

    for (const action of actions) {
        try {
            process.stdout.write(`${JSON.stringify(await action())}\n`);
        } catch (error) {
            const problem = error instanceof ShoplistApiError ? error : undefined;
            process.stdout.write(
                `${JSON.stringify({ status: problem?.status ?? null, count: null, request_id: problem?.request_id ?? null })}\n`,
            );
            process.exitCode = 1;
        }
    }
}

void main();
