# Shoplist connectors

Workflow integrations for the [Shoplist REST API](https://shoplist.co/docs). The n8n node, the Zapier integration and the Make custom app support finding Shopify stores, apps, and contacts, enriching domains, counting stores, and finding stores that use a specific app.

- `packages/client` provides the shared TypeScript client, the versioned OpenAPI snapshot, and partner OAuth constants.
- `connectors/n8n` contains the Shoplist node and its API key credential.
- `connectors/zapier` contains the Zapier actions and Shoplist partner OAuth configuration.
- `connectors/make` contains the Make Apps Editor project and its OAuth 2.0 and API key connections.
- `test/n8n` and `test/zapier` exercise the connectors with mocked HTTP; `test/make` checks the Make project against Make's published schemas and Shoplist's OpenAPI snapshot offline. The client tests live with the client.

## Develop

Use Node 22.12 or newer and the pnpm version in `package.json`.

```sh
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm lint:n8n
pnpm build:n8n
pnpm scan:n8n
pnpm validate:zapier
```

`pnpm test` checks the generated types and Make definitions before running Vitest. Run `pnpm generate:types` after editing the OpenAPI snapshot, or refresh the snapshot and types together. Run `pnpm generate:make` after changing the shared partner OAuth constants or the Make modules' OpenAPI response schemas.

```sh
# Use the public documentation snapshot.
pnpm refresh:openapi

# Or use the snapshot from a keat checkout.
pnpm refresh:openapi ../keat/apps/api-docs/openapi/v1.json
```

With a `sleep` function supplied, the client reads `Retry-After` on HTTP 429 and 503 and retries up to twice when the server asks for a wait of 30 seconds or less. The n8n node supplies n8n's sleep helper. Search and enrichment accept an idempotency key. Reuse the same key and body when retrying the same request.

## Use the n8n node

See the [n8n action list and credential setup](connectors/n8n/README.md). The credential test calls `GET /v1/me`.

Run `pnpm lint:n8n` to check source files and `pnpm scan:n8n` after building to apply n8n's vetting rules to the packed manifest and compiled JavaScript.

## Zapier

See the [Zapier action list and search settings](connectors/zapier/README.md).

The integration uses Shoplist partner OAuth with PKCE and labels the connection with the team name from `GET /v1/me`. For a separately approved setup, configure `CLIENT_ID` and `CLIENT_SECRET` in Zapier. The redirect URI follows `https://zapier.com/dashboard/auth/oauth/return/App{ZAPIER_APP_ID}CLIAPI/`. Copy the exact URI from the registered integration's Authentication settings when creating the Shoplist partner client. [Zapier OAuth setup](https://docs.zapier.com/integrations/build/oauth#oauth-redirect-url)

`pnpm validate:zapier` bundles the shared client, then runs `zapier-platform validate --without-style` locally. The mocked tests cover the OAuth request templates, the refresh signal and token exchange, and the connector actions.

After the workspace install and validation, run `pnpm --filter shoplist-zapier build` to create `connectors/zapier/build/build.zip` and `connectors/zapier/build/source.zip` for an approved upload. The workspace root supplies the private client to esbuild. Zapier's temporary install uses the app's standalone manifest and inherits the workspace's minimum release age. The build script skips Zapier's remote style check and runs the CLI's archive test.

## Set up the Make custom app

For a separately approved setup, create an empty private **Shoplist** custom app in Make. The app uses built-in IML only. Open `connectors/make` in VS Code with the Make Apps Editor extension. Right-click `makecomapp.json`, select **Deploy to Make**, and add an origin for the new app. Enter its Make zone API URL, app ID, and version. Point the origin at a Make deployment API token file under the local `.secrets/` directory. Select the origin and deploy the unpaired connections, category RPC, and modules as new components. In Scenario Builder, the app should offer both Shoplist connection types on each module. [Make's deployment guide](https://developers.make.com/custom-apps-documentation/get-started/choose-how-to-build-your-custom-app/apps-sdk/local-development-for-apps/deploy-changes-from-local-app-to-make-app) · [Origin setup](https://developers.make.com/custom-apps-documentation/get-started/choose-how-to-build-your-custom-app/apps-sdk/local-development-for-apps/create-a-new-app-origin)

Make OAuth uses the Shoplist client registered for `https://www.make.com/oauth/cb/app`. Shoplist ops holds the values. For an approved deployment, put `clientId` and `clientSecret` in the gitignored file `connectors/make/.secrets/oauth-common.json` and follow the [repository deploy steps](connectors/make/README.md#deploy-from-the-repository).

In the scenario, choose **Shoplist OAuth 2.0**, leave the advanced client fields empty, click **Save**, and approve access on Shoplist. You can also choose **Shoplist API Key** and enter a workspace key with `stores:read` for store modules and `apps:read` for app lookups. Both connections validate against `GET /v1/me`. [Make's OAuth connection documentation](https://developers.make.com/custom-apps-documentation/app-components/connections/oauth2)

See the [Make module list](connectors/make/README.md) and [review test scenarios](connectors/make/TEST-SCENARIOS.md). For Find stores and Enrich domains, you can reuse the optional **Idempotency Key** when retrying with the same inputs. Find stores derives a distinct key for each page.

## Production smoke check

`pnpm smoke` skips if `SHOPLIST_API_KEY` is unset. With an authorized test key it makes five production requests. The order is search, get store, enrich, count, and get app. It prints only HTTP status, count, and request ID. It exits nonzero if an action fails.

## Release

To release the n8n node, bump the version in `connectors/n8n/package.json`, run the checks above, merge, then push a tag `n8n-v<version>` on that commit. The `Publish n8n node` workflow publishes it to npm with a provenance statement through npm trusted publishing (no token in the repo), which n8n's [verified node requirements](https://docs.n8n.io/connect/create-nodes/build-your-node/reference/verification-guidelines/) ask for. The build bundles the workspace client into the node, so users install only `n8n-nodes-shoplist`.
