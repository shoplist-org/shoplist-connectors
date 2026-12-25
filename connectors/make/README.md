# Shoplist for Make

To connect with **Shoplist OAuth 2.0**, leave the advanced client fields empty, click **Save**, and approve access on Shoplist. Fill in the advanced fields if Shoplist gave you your own partner client. Authorize an existing OAuth connection again to add the contact and list scopes. If you use a workspace API key, grant it `contacts:search` and `contacts:reveal` for the contact modules and `lists:read` for the list trigger.

| Module                     | Result                                                                         |
| -------------------------- | ------------------------------------------------------------------------------ |
| Find stores                | Shopify stores that match your filters                                         |
| Get a store                | One store by domain or Shoplist store ID                                       |
| Get an app                 | One app by Shopify App Store handle or Shoplist app ID                         |
| Enrich domains             | A result for each of up to 100 domains or storefront URLs                      |
| Count stores               | The number of Shopify stores that match your filters                           |
| Find contacts              | Masked previews of people at stores your team has unlocked in Shoplist         |
| Reveal contacts            | One outcome per ID for up to 10 contacts, with available email and phone       |
| Find stores using an app   | Shopify stores running a selected app                                          |
| Watch new stores on a list | One bundle for each store that joins a store list, with the reason it is there |
| Make an API Call           | Status code, headers, and body from an authorized Shoplist API request         |

Find stores, Count stores, and Find stores using an app have structured fields, including a category dropdown from Shoplist taxonomy. Use **Advanced filters (JSON)** for additional filters. Filled form fields take priority.

Search modules follow Shoplist cursors and emit a bundle for each result, up to **Limit**. Set **Cursor** to resume a search with the same inputs.

**Watch new stores on a list** is a polling trigger. Choose a list and where to start. Each run reads every store that joined since the last one it processed and returns the oldest first, up to **Limit**. The next run continues with the rest. A run reads at most the 3,200 newest stores, which is Make's ceiling. Stores the list doesn't count as new have no join date, and the trigger leaves them out.

Lists refresh once a day. A refresh dates its stores when it starts and shows them when it ends, so **From now on** skips a refresh that is already running. To include it, start **Since specific date** with an earlier date.

After that first choice, the start time comes from the newest store the trigger has returned, never from the clock. It goes back one second because Make keeps dates to the millisecond and many stores join a list at the same moment. Make drops the stores it has already processed.

For **Make an API Call**, enter a path relative to `https://api.shoplist.co/v1`, such as `/taxonomy`. Enter query parameters in their own fields. The module sends the path to the Shoplist API and shows its errors for invalid routes. The connection supplies the Authorization header even if you enter one. For OAuth access to `/usage`, create a connection with `usage:read` under **Additional scopes**.

See the [repository README](../../README.md#set-up-the-make-custom-app) for setup and approved deployment.

## Deploy from the repository

Preview the upload to Shoplist's existing private Make app from the repository root.

```sh
pnpm deploy:make -- --app shoplist-7utxuy --app-version 1
```

The preview reads `makecomapp.json` and the app source offline. It lists each component and section in the upload plan without opening the OAuth Common data file.

The app uses built-in IML only. Deploying it requires standard SDK app access.

1. In your shell, set `MAKE_API_KEY` from your secret store with `sdk-apps:read` and `sdk-apps:write` scopes. Set `MAKE_ZONE` to `us2.make.com`. The script reads credentials from the environment.
2. Obtain the Make OAuth client credentials from Shoplist ops. Store them as non-empty JSON strings named `clientId` and `clientSecret` in `connectors/make/.secrets/oauth-common.json`. Git ignores this file.
3. After separate release approval, run the upload.

    ```sh
    pnpm deploy:make -- --app shoplist-7utxuy --app-version 1 --live
    ```

The uploader verifies the app is private, creates missing components, checks metadata and connection bindings, and requests readback for each source section. A section with matching readback is reported as unchanged. The uploader compares OAuth Common data as a JSON object and keeps its values out of the report. If Make accepts the write and returns no Common data on readback, the report says `set, not readable`. A null file entry is ignored by the uploader.

Keep the updated `origins` mapping in `makecomapp.json` for the next upload. It records the target and component IDs. The Make Apps Editor schema requires an `apikeyFile` field, so new origins include a placeholder path under `.secrets/`. The script uses that path only as manifest metadata.

A failed create stops the deploy and leaves a mapping with `remote: null`. Inspect the target in Make before rerunning. If Make created the component, fill in its verified remote name. If you confirm the component is absent, remove the pending mapping to allow a new create. For an existing connection with a matching label and no mapping, verify its type and add its actual remote name to the origin. If a process ended abruptly and left `connectors/make/.artifacts/make-deploy.lock`, remove the lock after confirming the process has exited.

## README and groups

`app/readme.md` is the README that Make shows for the app. `app/groups.json` sorts the modules into Stores, Lists, Apps, Contacts and Other in the module picker. `pnpm deploy:make --live` uploads both.

## App icon

`assets/icon.png` is the Shoplist trend bag (white on transparent, 512 by 512) from the brand master `other/assets/shoplist-1600x1600.png` in the brain repo. Make shows it on the app's black theme color. `pnpm deploy:make --live` uploads it on every run.
