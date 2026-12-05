# Shoplist for Make

Use a Shoplist OAuth connection or a workspace API key. Authorize an existing OAuth connection again to add the contact scopes. If you use an API key, grant it `contacts:search` and `contacts:reveal` for the contact modules.

| Module                   | Result                                                                   |
| ------------------------ | ------------------------------------------------------------------------ |
| Find stores              | Shopify stores that match your filters                                   |
| Get a store              | One store by domain or Shoplist store ID                                 |
| Get an app               | One app by Shopify App Store handle or Shoplist app ID                   |
| Enrich domains           | A result for each of up to 100 domains or storefront URLs                |
| Count stores             | The number of Shopify stores that match your filters                     |
| Find contacts            | Masked previews of people at stores your team has unlocked in Shoplist   |
| Reveal contacts          | One outcome per ID for up to 10 contacts, with available email and phone |
| Find stores using an app | Shopify stores running a selected app                                    |
| Make an API Call         | Status code, headers, and body from an authorized Shoplist API request   |

Find stores, Count stores, and Find stores using an app have structured fields, including a category dropdown from Shoplist taxonomy. Use **Advanced filters (JSON)** for additional filters. Filled form fields take priority.

Search modules follow Shoplist cursors and emit a bundle for each result, up to **Limit**. Set **Cursor** to resume a search with the same inputs.

For **Make an API Call**, enter a path relative to `https://api.shoplist.co/v1`, such as `/taxonomy`. Enter query parameters in their own fields. For OAuth access to `/usage`, create a connection with `usage:read` under **Additional scopes** using a Shoplist partner client allowed to request that scope.

See the [repository README](../../README.md#set-up-the-make-custom-app) for setup and approved deployment.
