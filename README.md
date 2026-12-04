# Shoplist connectors

Workflow integrations for the [Shoplist REST API](https://shoplist.co/docs). The n8n community node supports searching stores, getting a store, enriching domains, counting stores, and getting an app.

- `packages/client` provides the shared TypeScript client, the versioned OpenAPI snapshot, and partner OAuth constants for future connectors.
- `connectors/n8n` contains the Shoplist node and its API key credential.
- `test/n8n` exercises the node with mocked HTTP. The client tests live with the client.

## Develop

Use Node 22.12 or newer and the pnpm version in `package.json`.

```sh
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm lint:n8n
pnpm build:n8n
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

## Production smoke check

`pnpm smoke` skips if `SHOPLIST_API_KEY` is unset. With an authorized test key it makes one production request per action. The order is search, get store, enrich, count, and get app. It prints only HTTP status, count, and request ID. It exits nonzero if an action fails.

## Release

For a future approved n8n release, bump the version in `connectors/n8n/package.json`, run the checks above, and inspect the archive from `pnpm --filter n8n-nodes-shoplist pack`. The build bundles the workspace client into the node, so users install only `n8n-nodes-shoplist` in their n8n instance. Use the approved npm publishing workflow from the package directory. For n8n verification, follow the [n8n submission requirements](https://docs.n8n.io/connect/create-nodes/build-your-node/reference/verification-guidelines/), including a public source repository and GitHub Actions publishing with provenance.
