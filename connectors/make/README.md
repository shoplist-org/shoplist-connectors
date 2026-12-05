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

## Deploy from the repository

Preview the upload to Shoplist's existing private Make app from the repository root.

```sh
pnpm deploy:make -- --app shoplist-7utxuy --app-version 1
```

The preview reads `makecomapp.json` and its source files offline. It lists each component and section in the upload plan.

1. Confirm that the target app has custom IML function **write** access. Make may require its support form for enablement or for changes to function code. The SDK cannot confirm or grant that access. [Make's custom IML function guide](https://developers.make.com/custom-apps-documentation/app-components/iml-functions)
2. In your shell, set `MAKE_API_KEY` from your secret store with `sdk-apps:read` and `sdk-apps:write` scopes. Set `MAKE_ZONE` to `us2.make.com`. The script reads credentials from the environment.
3. After confirming IML write access, run the upload.

    ```sh
    pnpm deploy:make -- --app shoplist-7utxuy --app-version 1 --live --iml-enabled
    ```

The uploader verifies the app is private, creates missing components, checks metadata and connection bindings, and reads back every source section. A section with matching readback is reported as unchanged. Common data is compared as a JSON object when the manifest points to a file. A null file entry is ignored by the uploader.

Keep the updated `origins` mapping in `makecomapp.json` for the next upload. It records the target and component IDs. The Make Apps Editor schema requires an `apikeyFile` field, so new origins include a placeholder path under `.secrets/`. The script uses that path only as manifest metadata.

A failed create stops the deploy and leaves a mapping with `remote: null`. Inspect the target in Make before rerunning. If Make created the component, fill in its verified remote name. If you confirm the component is absent, remove the pending mapping to allow a new create. For an existing connection with a matching label and no mapping, verify its type and add its actual remote name to the origin. If a process ended abruptly and left `connectors/make/.artifacts/make-deploy.lock`, remove the lock after confirming the process has exited.
