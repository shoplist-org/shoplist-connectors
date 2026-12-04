# Shoplist for n8n

Search, count, and enrich Shopify stores and look up Shopify apps from your n8n workflows. The Shoplist node also works as an AI tool.

Install `n8n-nodes-shoplist` through **Settings → Community Nodes** in your self-hosted n8n instance once the package is available. Create a **Shoplist API** credential using a [Shoplist API key](https://shoplist.co/docs/quickstart). Give the key `stores:read` for store actions and `apps:read` for app lookups.

Choose a resource and operation. Search and Count accept a JSON filter object, for example `{"countries":["US"]}`. Search outputs a page of stores and its next cursor in one item. Turn on **Return All** to follow cursors up to your **Result Limit**. Enrich Domains accepts up to 100 comma- or newline-separated storefront domains or URLs.

See the [Shoplist API documentation](https://shoplist.co/docs) for filters and response fields.
