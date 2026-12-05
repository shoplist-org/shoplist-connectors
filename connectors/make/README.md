# Shoplist for Make

Use a Shoplist OAuth connection or a workspace API key. Authorize an existing OAuth connection again to add the contact scopes. If you use an API key, grant it `contacts:search` and `contacts:reveal` for the contact modules.

| Module                | Result                                                                   |
| --------------------- | ------------------------------------------------------------------------ |
| Find Stores           | Shopify stores that match your filters                                   |
| Find Store            | One store by domain or Shoplist store ID                                 |
| Find App              | One app by Shopify App Store handle or Shoplist app ID                   |
| Enrich Domains        | A result for each of up to 100 domains or storefront URLs                |
| Count Stores          | The number of Shopify stores that match your filters                     |
| Find Contacts         | Masked previews of people at stores your team has unlocked in Shoplist   |
| Reveal Contacts       | One outcome per ID for up to 10 contacts, with available email and phone |
| Find Stores Using App | Shopify stores running a selected app                                    |

Find Stores, Count Stores, and Find Stores Using App have structured fields, including a category dropdown from Shoplist taxonomy. Use **Advanced Filters (JSON)** for additional filters. Filled form fields take priority.

Search modules follow Shoplist cursors and emit a bundle for each result, up to **Return First N**. Set **Cursor** to resume a search with the same inputs.

See the [repository README](../../README.md#set-up-the-make-custom-app) for setup and approved deployment.
