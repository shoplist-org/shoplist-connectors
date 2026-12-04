# Shoplist connectors

Workflow integrations for the [Shoplist REST API](https://shoplist.co/docs). The n8n node and Zapier integration support searching stores, getting a store, enriching domains, counting stores, and getting an app.

- `packages/client` provides the shared TypeScript client, the versioned OpenAPI snapshot, and partner OAuth constants.
- `connectors/n8n` contains the Shoplist node and its API key credential.
- `connectors/zapier` contains the Zapier actions and Shoplist partner OAuth configuration.
- `test/n8n` and `test/zapier` exercise the connectors with mocked HTTP. The client tests live with the client.

## Develop

Use Node 22.12 or newer and the pnpm version in `package.json`.

```sh
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm lint:n8n
pnpm build:n8n
pnpm validate:zapier
```

`pnpm test` checks the generated types against the committed OpenAPI snapshot before running Vitest. Run `pnpm generate:types` after editing the snapshot, or refresh the snapshot and types together.

```sh
# Use the public documentation snapshot.
pnpm refresh:openapi

# Or use the snapshot from a keat checkout.
pnpm refresh:openapi ../keat/apps/api-docs/openapi/v1.json
```

The client reads `Retry-After` on HTTP 429 and 503 and retries up to twice when the server asks for a wait of 30 seconds or less. Search and enrichment accept an idempotency key. Reuse the same key and body when retrying the same request.

## Use the n8n node

Create a **Shoplist API** credential with an API key from your Shoplist workspace. Store actions require `stores:read` and Get App requires `apps:read`. The credential test calls `GET /v1/me`.

Search and Count accept the API's filter object as JSON, such as `{"countries":["US"]}`. Search returns `data`, `has_more`, and `next_cursor` in one output item. For one page, set **Limit** to 1–100. To follow pages, turn on **Return All** and set **Result Limit**. You can resume from `next_cursor` with the same filters and sort. Enrich Domains takes up to 100 domains or storefront URLs separated by commas or newlines and keeps a result for each input.

## Zapier

**Find Stores** and **Count Stores** accept the same JSON filters as n8n. **Find Stores** returns the first 1–100 matches in the selected sort order, with 25 as the default. In Zapier, choose **Return all results as line items** to use every returned match. Set **Successful if no search results are found?** to true to continue on a miss without creating a record. [Zapier search settings](https://help.zapier.com/hc/en-us/articles/8496241402253-Search-for-existing-data-in-Zap-workflows)

**Find Store** accepts a domain or Shoplist store ID. **Find App** accepts a handle or Shoplist app ID. **Enrich Domains** returns one row per input, including misses, for up to 100 domains or storefront URLs separated by commas or newlines.

The integration uses Shoplist partner OAuth with PKCE and labels the connection with the team name from `GET /v1/me`. For a separately approved setup, configure `CLIENT_ID` and `CLIENT_SECRET` in Zapier. The redirect URI follows `https://zapier.com/dashboard/auth/oauth/return/App{ZAPIER_APP_ID}CLIAPI/`. Copy the exact URI from the registered integration's Authentication settings when creating the Shoplist partner client. [Zapier OAuth setup](https://docs.zapier.com/integrations/build/oauth#oauth-redirect-url)

`pnpm validate:zapier` bundles the shared client, then runs `zapier-platform validate --without-style` locally. The mocked tests cover the OAuth request templates, the refresh signal and token exchange, and all five actions.

## Production smoke check

`pnpm smoke` skips if `SHOPLIST_API_KEY` is unset. With an authorized test key it makes one production request per action. The order is search, get store, enrich, count, and get app. It prints only HTTP status, count, and request ID. It exits nonzero if an action fails.

## Release

For a future approved n8n release, bump the version in `connectors/n8n/package.json`, run the checks above, and inspect the archive from `pnpm --filter n8n-nodes-shoplist pack`. The build bundles the workspace client into the node, so users install only `n8n-nodes-shoplist` in their n8n instance. Use the approved npm publishing workflow from the package directory. For n8n verification, follow the [n8n submission requirements](https://docs.n8n.io/connect/create-nodes/build-your-node/reference/verification-guidelines/), including a public source repository and GitHub Actions publishing with provenance.
