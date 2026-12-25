# Shoplist

Shoplist tracks the Shopify ecosystem: every store, the apps each store runs, and the people behind them. Use this app to find stores by country, category, traffic and installed apps, enrich a list of domains, look up any Shopify app, reach store contacts, and act on each new store on your lists, all inside your Make scenarios.

## Connect Shoplist

Choose one of two connection types.

- **Shoplist OAuth 2.0** (recommended): leave the advanced client fields empty, click **Save**, and approve access on Shoplist. To add the contact and list scopes to an existing connection, authorize it again. To read usage with **Make an API Call**, add `usage:read` under **Additional scopes**.
- **Shoplist API Key**: a team owner creates a key in [Shoplist API settings](https://app.shoplist.co/settings/api). Grant `stores:read` and `apps:read`, and add `contacts:search` and `contacts:reveal` for the contact modules and `lists:read` for the list trigger. Make checks the key when you save the connection.

## Modules

### Stores

- **Find stores**: Shopify stores that match your filters.
- **Get a store**: one store by domain or Shoplist store ID.
- **Enrich domains**: a result for each of up to 100 domains or storefront URLs, in the order you sent them.
- **Count stores**: the number of Shopify stores that match your filters.

### Lists

- **Watch new stores on a list**: starts your scenario when a store joins one of your Shoplist lists, with the reason it is there.

### Apps

- **Get an app**: one app by Shopify App Store handle or Shoplist app ID.
- **Find stores using an app**: Shopify stores running the app you select.

### Contacts

- **Find contacts**: masked previews of people at stores your team has unlocked in Shoplist.
- **Reveal contacts**: available email addresses and phone numbers for up to 10 contact IDs.

### Other

- **Make an API Call**: any authorized request to the Shoplist API. Enter a path relative to `https://api.shoplist.co/v1`, such as `/taxonomy`. The connection supplies the Authorization header.

## Tips

- Search modules follow Shoplist cursors and return one bundle per result, up to **Limit**. To resume a search, set **Cursor** and keep the same inputs.
- **Categories** loads from Shoplist taxonomy. For filters without a form field, use **Advanced filters (JSON)**. Filled form fields take priority.
- Shoplist lists refresh once a day, so running **Watch new stores on a list** every few hours is enough. It returns the oldest new stores first, up to **Limit**, and continues with the rest in the next run. **From now on** skips a refresh that is already running; to include it, choose **Since specific date** with an earlier date.
- Store lookup, domain enrichment, store search and the list trigger, including its **Choose manually** picker, count each distinct store once per billing period against your team's allowance. App lookups, counts and domain misses are free. Revealing contacts at stores your team has unlocked costs 0 credits, and **Reveal contacts** never spends more than **Credit Limit**.
- Shoplist errors reach Make as module errors with the HTTP status and the API's explanation, for example `[404]` followed by the reason.

## Learn more

- [Shoplist API documentation](https://shoplist.co/docs)
- [Usage and billing](https://shoplist.co/docs/usage)
- [Errors](https://shoplist.co/docs/errors)
