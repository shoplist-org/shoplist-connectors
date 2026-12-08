// The Zapier build bundles the private client into the entry point.
// eslint-disable-next-line import-x/no-extraneous-dependencies
import { CONNECTOR_USER_AGENTS, ShoplistApiError, ShoplistClient } from '@shoplist/api-client';
import type { Bundle, HttpRequestOptions, ZObject } from 'zapier-platform-core';

export async function withShoplist<T>(z: ZObject, bundle: Bundle, perform: (client: ShoplistClient) => Promise<T>) {
    const client = new ShoplistClient({
        token: bundle.authData.access_token,
        userAgent: CONNECTOR_USER_AGENTS.zapier,
        // Let Zapier schedule rate-limit retries outside the action's execution window.
        maxRetries: 0,
        fetch: async (url, options) => {
            const response = await z.request({
                url: String(url),
                method: options?.method as HttpRequestOptions['method'],
                headers: Object.fromEntries(new Headers(options?.headers)),
                body: typeof options?.body === 'string' ? options.body : undefined,
                redirect: options?.redirect,
                // Keep Zapier's native 401 and 429 handling. The client parses other API errors.
                skipThrowForStatus: true,
            });
            return new Response(response.content || null, {
                status: response.status,
                headers: Object.fromEntries(response.headers.entries()),
            });
        },
    });

    try {
        return await perform(client);
    } catch (error) {
        if (error instanceof ShoplistApiError) {
            const message = error.request_id ? `${error.detail} (Request ID: ${error.request_id})` : error.detail;
            throw new z.errors.Error(message, error.code, error.status);
        }
        throw error;
    }
}
