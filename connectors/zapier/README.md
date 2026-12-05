# Shoplist for Zapier

Connect a Shoplist workspace with partner OAuth. To use the contact actions with an existing connection, reconnect to grant the contact scopes.

| Action                | Result                                                                   |
| --------------------- | ------------------------------------------------------------------------ |
| Find Stores           | Shopify stores that match your filters                                   |
| Find Store            | One store by domain or Shoplist store ID                                 |
| Find App              | One app by Shopify App Store handle or Shoplist app ID                   |
| Enrich Domains        | A result for each of up to 100 domains or storefront URLs                |
| Count Stores          | The number of Shopify stores that match your filters                     |
| Find Contacts         | Masked previews of people at stores your team has unlocked in Shoplist   |
| Reveal Contacts       | One outcome per ID for up to 10 contacts, with available email and phone |
| Find Stores Using App | Shopify stores running a selected app                                    |

Find Stores, Count Stores, and Find Stores Using App have structured filter fields. Categories loads the options from Shoplist. Use **Advanced Filters (JSON)** for additional filters. Filled form fields take priority.

In a search step, choose **Return all results as line items** to use every match. Set **Successful if no search results are found?** to true to continue when a search has no matches.

See the [repository README](../../README.md#zapier) for local validation and setup.
