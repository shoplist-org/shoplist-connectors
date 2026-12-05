# Shoplist for n8n

Find Shopify stores, apps, and contacts from your n8n workflows. The Shoplist node also works as an AI tool.

Install `n8n-nodes-shoplist` through **Settings → Community Nodes** in your self-hosted n8n instance once the package is available. Create a **Shoplist API** credential using a [Shoplist API key](https://shoplist.co/docs/quickstart). Give the key `stores:read` for store actions, `apps:read` for app lookups, and `contacts:search` and `contacts:reveal` for the corresponding contact actions.

| Operation             | Result                                                                                |
| --------------------- | ------------------------------------------------------------------------------------- |
| Find Stores           | Shopify stores that match your filters                                                |
| Find Store            | One store by domain or Shoplist store ID                                              |
| Find App              | One app by Shopify App Store handle or Shoplist app ID                                |
| Enrich Domains        | A result for each of up to 100 comma- or newline-separated domains or storefront URLs |
| Count Stores          | The number of Shopify stores that match your filters                                  |
| Find Contacts         | Masked previews of people at stores your team has unlocked in Shoplist                |
| Reveal Contacts       | One outcome per ID for up to 10 contacts, with available email and phone              |
| Find Stores Using App | Shopify stores running a selected app                                                 |

For Find Stores, Count Stores, and Find Stores Using App, use **Add Filter** to select each filter to apply. The Categories field loads options from Shoplist. Use **Advanced Filters (JSON)** for additional filters. Filled form fields take priority.

Search operations return results and cursor information in one output item. Find Stores also offers **Return All** to follow cursors up to **Result Limit**.

See the [Shoplist API documentation](https://shoplist.co/docs) for filters and response fields.
