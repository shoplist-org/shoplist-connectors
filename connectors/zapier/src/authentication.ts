// The Zapier build bundles the private client into the entry point.
// eslint-disable-next-line import-x/no-extraneous-dependencies
import { partnerOAuth } from '@shoplist/api-client';
import type { Authentication, Bundle, ZObject } from 'zapier-platform-core';

import { withShoplist } from './client.js';

const scope = partnerOAuth.scopes.filter((name) => !name.startsWith('contacts:')).join(' ');

const tokenRequest = {
    method: 'POST',
    url: partnerOAuth.tokenUrl,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
} as const;

const clientCredentials = {
    client_id: '{{process.env.CLIENT_ID}}',
    client_secret: '{{process.env.CLIENT_SECRET}}',
    resource: partnerOAuth.resource,
};

export const authentication = {
    type: 'oauth2',
    oauth2Config: {
        authorizeUrl: {
            method: 'GET',
            url: partnerOAuth.authorizeUrl,
            params: {
                client_id: '{{process.env.CLIENT_ID}}',
                state: '{{bundle.inputData.state}}',
                redirect_uri: '{{bundle.inputData.redirect_uri}}',
                response_type: 'code',
                scope,
                resource: partnerOAuth.resource,
            },
        },
        getAccessToken: {
            ...tokenRequest,
            body: {
                ...clientCredentials,
                grant_type: 'authorization_code',
                code: '{{bundle.inputData.code}}',
                redirect_uri: '{{bundle.inputData.redirect_uri}}',
                code_verifier: '{{bundle.inputData.code_verifier}}',
            },
        },
        refreshAccessToken: {
            ...tokenRequest,
            body: {
                ...clientCredentials,
                grant_type: 'refresh_token',
                refresh_token: '{{bundle.authData.refresh_token}}',
            },
        },
        scope,
        autoRefresh: true,
        enablePkce: true,
    },
    test: async (z: ZObject, bundle: Bundle) =>
        withShoplist(z, bundle, async (client) => {
            const { body } = await client.getMe();
            const { team } = body.data;
            // Zapier shows the app name beside the label, so an unnamed team shows its short ID instead.
            return { team_name: team?.name || (team ? `Workspace ${team.id.slice(0, 8)}` : 'Unknown workspace') };
        }),
    connectionLabel: async (_z: ZObject, bundle: Bundle<{ team_name?: string }>) =>
        bundle.inputData.team_name || 'Unknown workspace',
} satisfies Authentication;
