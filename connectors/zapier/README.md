# Shoplist for Zapier

Connect a Shoplist workspace with partner OAuth. The integration covers stores, apps and store lists. People, contact details and company facts stay in the API and the dashboard.

| Trigger             | Starts a Zap                                                      |
| ------------------- | ----------------------------------------------------------------- |
| New Store on a List | When a store joins one of your lists, with the reason it is there |

The trigger reads the stores that joined in the last three days, and Zapier passes each on once. Connections made before 1.3.0 need to reconnect to allow reading lists.

| Action                | Result                                                    |
| --------------------- | --------------------------------------------------------- |
| Find Stores           | Shopify stores that match your filters                    |
| Find Store            | One store by domain. A Shoplist store ID also works.      |
| Find App              | One app chosen by name, listing handle or Shoplist app ID |
| Enrich Domains        | A result for each of up to 100 domains or storefront URLs |
| Count Stores          | The number of Shopify stores that match your filters      |
| Find Stores Using App | Shopify stores running a selected app                     |

Find Stores, Count Stores, and Find Stores Using App have structured filter fields. Countries, Categories, Apps and Traffic Tiers load their options from Shoplist, and each accepts several values. Use **Advanced Filters (JSON)** for additional filters. Filled form fields take priority.

In a search step, choose **Return all results as line items** to use every match. Set **Successful if no search results are found?** to true to continue when a search has no matches.

See the [repository README](../../README.md#zapier) for local validation and setup.

## Wording rules for Zapier's review

Zapier reviews the text users see. Labels, descriptions, help text and dropdown options must not name Shopify or any other service, and action and search descriptions start with a plural verb and leave out "Shoplist". `test/zapier` checks this. Input and output keys such as `shopify_plus_only` stay as they are, because renaming one breaks saved Zaps. The integration's own description is set in Zapier's developer site, not in this repository.
