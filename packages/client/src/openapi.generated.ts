// Generated from openapi/v1.json by openapi-typescript. Run pnpm generate:types to update.

export interface paths {
    "/v1/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the authenticated caller
         * @description Returns the caller type, team, and granted API scopes.
         */
        get: operations["getMe"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/apps/{app}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a Shopify app
         * @description Returns a public Shopify App Store app by ID or handle. The handle `search` is reserved; read that app by its ID.
         */
        get: operations["getApp"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/apps/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Search Shopify apps
         * @description Returns public Shopify App Store apps by relevance, or by name when query is omitted.
         */
        post: operations["searchApps"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/apps/{app}/stores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * List stores using a Shopify app
         * @description Returns stores where Shoplist currently detects the app. Closed and password-protected stores are excluded unless the filters include them. The paging rules are the same as for POST /v1/stores/search. Each distinct returned store counts once per billing period.
         */
        post: operations["listAppStores"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/contacts/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Search contacts
         * @description Returns masked contact previews in contact ID order for stores whose people your team has already unlocked in Shoplist.
         */
        post: operations["searchContacts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/contacts/reveal": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reveal contacts
         * @description Returns one outcome per contact ID in request order. Revealing contacts at a store your team has unlocked costs nothing. This call never charges more than max_credits. Safe to retry: a reveal is never charged twice. Shoplist checks access again on each retry.
         */
        post: operations["revealContacts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/exports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Export stores to a file
         * @description Starts a CSV export of every store that matches the filters, in store ID order. The person who created the API key or approved the OAuth connection owns the export. The export reserves credits for the estimated rows, charges one credit per row written with a minimum of 10, and refunds the rest. Poll GET /v1/exports/{id} until it completes. The same Idempotency-Key and body return the same export across team API keys and OAuth connections, with one charge.
         */
        post: operations["createExport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/exports/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an export
         * @description Returns the export with its status and credits. A completed export usually includes a download link that lasts 15 minutes; each request returns a fresh link. When the link is null on a completed export, request the export again.
         */
        get: operations["getExport"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/lists": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List your store lists
         * @description Returns the store lists that the person who created the API key or approved the connection can open, newest first, up to 100.
         */
        get: operations["listLists"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/lists/{list}/stores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the stores on a store list
         * @description Returns the stores a list shows, the newest to join first, each with why it is there, its status and your note. Send the newest joined_at you have received as joined_after to get only the stores that joined later. Lists refresh once a day, so checking every few hours is enough. The plan limits how many stores of a list are returned, as it does in Shoplist. Each distinct returned store counts once per billing period.
         */
        get: operations["listListStores"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/stores/{store}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get one store
         * @description Returns a store by ID or domain with its current status, including closed and password-protected stores. A found store counts once per billing period. A miss is free.
         */
        get: operations["getStore"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/stores/enrich": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Look up stores by domain in bulk
         * @description Returns one result for each input in order. Closed and password-protected stores are returned with their current status. Each distinct found store counts once per billing period. Misses are free. When there are multiple domain matches, lookup returns the best match without a separate ambiguity outcome.
         */
        post: operations["enrichStores"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/stores/count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Count matching stores
         * @description Returns the number of store records that match the filters. Counts have no charge. Duplicate records are counted separately until duplicate-store mapping is available.
         */
        post: operations["countStores"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/stores/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Search matching stores
         * @description Returns a page of matching stores. With id order, a store record that keeps matching is never repeated or skipped. In top and newest order, a store whose score or record date changes between pages can move. Use id order to sync a full result set. A page can contain fewer stores than the limit even when has_more is true because records without usable domains are omitted and records that resolve to the same store appear once per page. Each distinct returned store counts once per billing period.
         */
        post: operations["searchStores"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/tiles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Enqueue a Project Tile generation job
         * @description Asynchronously queues a Project Tile dossier and proposal page generation job. Poll GET /v1/tile-jobs/{id} until status is ok, then fetch GET /v1/tiles/{tile_id}/dossier.
         */
        post: operations["createTile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/tile-jobs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read a Project Tile generation job status
         * @description Returns the current status, run profile, cost trace summary, and resulting tile_id / tile_url for a team-owned tile generation job.
         */
        get: operations["getTileJob"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/tiles/{id}/dossier": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read a Project Tile headless dossier and outreach touchpoints
         * @description Returns the team-owned structured dossier, multi-channel outreach touchpoints, and masked contact previews (never raw emails or phones).
         */
        get: operations["getTileDossier"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the team’s API usage
         * @description Returns the current billing period and the team’s unique-store allowance and usage.
         */
        get: operations["getUsage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/taxonomy": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List store filter options
         * @description Returns filter values, labels, and active store counts. This request is free.
         */
        get: operations["getTaxonomy"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Store: {
            /**
             * @description The resource type.
             * @constant
             */
            object: "store";
            /** @description The opaque store identifier, which clients should treat as an uninterpreted string. */
            id: string;
            /** @description The primary domain of the store. */
            domain: string;
            /** @description The display name of the store. */
            name: string | null;
            /**
             * @description The observed storefront availability.
             * @enum {string}
             */
            status: "open" | "closed" | "password_protected";
            /** @description The absolute storefront URL (https:// or http://), or null. */
            url: string | null;
            /** @description The other observed domains belonging to the same Shopify shop. */
            other_domains: string[];
            /** @description The store subdomain on myshopify.com. */
            myshopify_domain: string | null;
            /** @description The Shopify numeric shop identifier encoded as decimal digits. */
            shopify_shop_id: string | null;
            /** @description The description of the store. */
            description: string | null;
            /** @description The URL of the store logo. */
            logo_url: string | null;
            /** @description The top-level Shopify store taxonomy category. */
            category: string | null;
            /** @description The Shopify store taxonomy subcategory. */
            subcategory: string | null;
            /** @description The UTC time when Shoplist first recorded the store facts. */
            first_recorded_at: string | null;
            /** @description The UTC time when Shoplist last checked the storefront for apps. */
            last_checked_at: string | null;
            /** @description The store location, currency, and shipping destinations. */
            location?: {
                /** @description The store country as an uppercase ISO 3166-1 alpha-2 code. */
                country: string | null;
                /** @description The state or province of the store. */
                state: string | null;
                /** @description The city of the store. */
                city: string | null;
                /** @description The store currency as an uppercase ISO 4217 code. */
                currency: string | null;
                /** @description The countries the store ships to as uppercase ISO 3166-1 alpha-2 codes. */
                ships_to_countries: string[];
            };
            /** @description The company facts associated with the store. */
            company?: {
                /** @description The estimated company headcount. */
                employees: {
                    /** @description The estimated headcount as a number of employees. */
                    count: number | null;
                    /** @description The lower bound of the headcount range in employees. */
                    min: number | null;
                    /** @description The upper bound of the headcount range in employees. */
                    max: number | null;
                    /** @description The display label for the headcount estimate. */
                    label: string;
                } | null;
                /** @description The estimated company revenue range per year. */
                estimated_annual_revenue: {
                    /** @description The display label for the annual revenue range. */
                    label: string;
                    /** @description The inclusive lower bound of estimated annual revenue in whole USD. */
                    min_usd: number;
                    /** @description The exclusive upper bound of estimated annual revenue in whole USD, with null for an open-ended range. */
                    max_usd: number | null;
                } | null;
                /** @description The four-digit calendar year when the company was founded. */
                founded_year: number | null;
                /** @description The company location formatted as city, region, and country where available. */
                address: string | null;
                /** @description The description of the company. */
                description: string | null;
                /** @description The number of followers on the company LinkedIn profile. */
                linkedin_followers: number | null;
                /** @description The name of the agency matched to the store. */
                built_by_agency: string | null;
                /** @description The recorded company funding totals and latest round. */
                funding: {
                    /** @description The total funding raised in whole USD. */
                    total_usd: number | null;
                    /** @description The type of the most recent recorded funding round. */
                    latest_round: string | null;
                    /** @description The amount raised in the latest recorded funding round in whole USD. */
                    latest_amount_usd: number | null;
                    /** @description The calendar date of the latest recorded funding round. */
                    latest_on: string | null;
                } | null;
            };
            /** @description The relative traffic, ranking, and device mix of the store. */
            traffic?: {
                /** @description The relative traffic score on an integer scale from 1 to 10. */
                score: number | null;
                /** @description The current Chrome UX Report traffic rank tier label, such as Top 10k. */
                rank_tier: string | null;
                /** @description The Chrome UX Report traffic rank tier label from one year earlier. */
                rank_tier_year_ago: string | null;
                /** @description The direction of change in the Chrome UX Report traffic ranking. */
                rank_trend: string | null;
                /** @description The latest Chrome UX Report profile month in YYYY-MM format. */
                rank_month: string | null;
                /** @description The ranked traffic markets in source order as uppercase ISO 3166-1 alpha-2 codes. */
                ranked_market_countries: string[];
                /** @description The fraction of Chrome UX Report visits from phones, on a scale from 0 to 1. */
                mobile_visit_share: number | null;
            };
            /** @description The currently installed apps detected on the store. */
            apps?: {
                /** @description The total number of currently installed apps detected on the store. */
                total: number;
                /** @description The number of app records in items. */
                returned: number;
                /** @description Whether total exceeds the number of returned app records. */
                truncated: boolean;
                /** @description The returned records for currently installed apps. */
                items: {
                    /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                    id: string;
                    /** @description The Shopify App Store listing handle. */
                    handle: string | null;
                    /** @description The display name of the Shopify app. */
                    name: string;
                    /** @description The primary Shopify App Store category. */
                    category: string | null;
                    /** @description The display name of the developer. */
                    developer: string | null;
                    /** @description When Shoplist first detected this app on the store. It is not an install date. */
                    first_detected_at: string | null;
                    /**
                     * @description Whether the app is currently detected on the store.
                     * @constant
                     */
                    currently_installed: true;
                }[];
            };
            /** @description The public business contact channels for the store. */
            contact_channels?: {
                /** @description The primary public business email address for the store. */
                primary_email: string | null;
                /** @description The public business email addresses for the store. */
                emails: string[];
                /** @description The primary public business phone number for the store. */
                primary_phone: string | null;
                /** @description The public business phone numbers for the store. */
                phones: string[];
                /** @description The UTC time when the business contact channels were checked. */
                checked_at: string | null;
            };
            /** @description The observed social profiles of the store. */
            social?: {
                /** @description The URL of the store Instagram profile. */
                instagram_url: string | null;
                /** @description The number of followers on the store Instagram profile. */
                instagram_followers: number | null;
                /** @description The URL of the store Facebook page. */
                facebook_url: string | null;
                /** @description The URL of the store TikTok profile. */
                tiktok_url: string | null;
                /** @description The URL of the store X profile. */
                x_url: string | null;
                /** @description The URL of the store YouTube channel. */
                youtube_url: string | null;
                /** @description The URL of the store Pinterest profile. */
                pinterest_url: string | null;
                /** @description The URL of the store LinkedIn page. */
                linkedin_url: string | null;
            };
            /** @description The observed Shopify storefront, checkout, catalog, and performance facts. */
            storefront?: {
                /** @description Whether Shopify Plus was detected on the store, with null when unconfirmed. */
                shopify_plus: true | null;
                /** @description The detected storefront implementation type. */
                storefront_type: string | null;
                /** @description The current Shopify theme observed on the store. */
                theme: {
                    /** @description The observed Shopify theme name. */
                    name: string | null;
                    /** @description The observed Shopify theme version. */
                    version: string | null;
                    /** @description Whether the matched theme is a paid theme. */
                    is_paid: boolean | null;
                } | null;
                /** @description The payment methods observed at checkout. */
                payment_methods: string[];
                /** @description The accepted payment card brands observed at checkout. */
                accepted_cards: string[];
                /** @description Whether the store offers Shop Pay Installments. */
                shop_pay_installments: boolean | null;
                /** @description The names of apps observed in checkout. */
                checkout_apps: string[];
                /** @description The number of products observed in the store catalog. */
                product_count: number | null;
                /** @description The number of collections observed in the store catalog. */
                collection_count: number | null;
                /** @description The observed Core Web Vitals assessment and measurements. */
                core_web_vitals: {
                    /**
                     * @description Whether the store passes the Core Web Vitals assessment.
                     * @enum {string}
                     */
                    status: "pass" | "fail";
                    /** @description The 75th-percentile Largest Contentful Paint in milliseconds. */
                    lcp_ms: number | null;
                    /** @description The 75th-percentile Interaction to Next Paint in milliseconds. */
                    inp_ms: number | null;
                    /** @description The 75th-percentile Cumulative Layout Shift as a unitless score. */
                    cls: number | null;
                } | null;
            };
        };
        App: {
            /**
             * @description The resource type.
             * @constant
             */
            object: "app";
            /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
            id: string;
            /** @description The Shopify App Store listing handle. */
            handle: string | null;
            /** @description The display name of the Shopify app. */
            name: string;
            /** @description The URL of the Shopify App Store listing. */
            app_store_url: string | null;
            /** @description The URL of the app icon. */
            icon_url: string | null;
            /** @description The developer listed for the Shopify app. */
            developer: {
                /** @description The display name of the developer. */
                name: string;
            } | null;
            /** @description The primary Shopify App Store category. */
            category: string | null;
            /** @description The App Store rating on a scale from 0 to 5 stars. */
            rating: number | null;
            /** @description The number of reviews reported by the App Store. */
            review_count: number | null;
            /** @description Whether the app has the Built for Shopify designation. */
            built_for_shopify: boolean | null;
            /** @description Whether the app offers a free plan. */
            has_free_plan: boolean | null;
        };
        ContactPreview: {
            /**
             * @description The resource type.
             * @constant
             */
            object: "contact";
            /** @description The opaque contact identifier, which clients should treat as an uninterpreted string. */
            id: string;
            /** @description The opaque identifier of the associated store, when available. */
            store_id: string | null;
            /** @description The contact name with identifying characters masked. */
            masked_name: string;
            /** @description The job title of the contact. */
            title: string | null;
            /** @description The seniority level of the contact. */
            seniority: string | null;
            /** @description Whether a work email address is available for the contact. */
            has_email: boolean;
            /** @description Whether a phone number is available for the contact. */
            has_phone: boolean;
            /** @description Whether a LinkedIn profile is available for the contact. */
            has_linkedin: boolean;
            /**
             * @description Whether the caller has received the unmasked name and available contact channels in this record.
             * @constant
             */
            revealed: false;
        };
        Contact: {
            /**
             * @description The resource type.
             * @constant
             */
            object: "contact";
            /** @description The opaque contact identifier, which clients should treat as an uninterpreted string. */
            id: string;
            /** @description The opaque identifier of the associated store, when available. */
            store_id: string | null;
            /** @description The contact name with identifying characters masked. */
            masked_name: string;
            /** @description The job title of the contact. */
            title: string | null;
            /** @description The seniority level of the contact. */
            seniority: string | null;
            /** @description Whether a work email address is available for the contact. */
            has_email: boolean;
            /** @description Whether a phone number is available for the contact. */
            has_phone: boolean;
            /** @description Whether a LinkedIn profile is available for the contact. */
            has_linkedin: boolean;
            /**
             * @description Whether the caller has received the unmasked name and available contact channels in this record.
             * @constant
             */
            revealed: true;
            /** @description The unmasked name of the contact. */
            full_name: string;
            /** @description The work email address of the contact. */
            email: string | null;
            /** @description The phone number of the contact. */
            phone: string | null;
            /** @description The URL of the LinkedIn profile of the contact. */
            linkedin_url: string | null;
        };
        Event: {
            /**
             * @description The resource type.
             * @constant
             */
            object: "event";
            /** @description The positive integer event identifier encoded as decimal digits in publication order. */
            id: string;
            /** @description The event type as a dotted resource and action name. */
            type: string;
            /**
             * Format: date-time
             * @description The UTC time when the event occurred.
             */
            occurred_at: string;
            /**
             * Format: date-time
             * @description The UTC time when Shoplist published the event.
             */
            published_at: string;
            /** @description The store associated with the event. */
            store: {
                /** @description The opaque store identifier, which clients should treat as an uninterpreted string. */
                id: string;
                /** @description The primary domain of the store. */
                domain: string;
            };
            /** @description The app associated with the event, when applicable. */
            app: {
                /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                id: string;
                /** @description The Shopify App Store listing handle. */
                handle: string | null;
                /** @description The display name of the Shopify app. */
                name: string;
            } | null;
        };
        Export: {
            /**
             * @description The resource type.
             * @constant
             */
            object: "export";
            /**
             * Format: uuid
             * @description The export identifier. Shoplist derives it from your team and the Idempotency-Key that created the export.
             */
            id: string;
            /**
             * @description The export state: queued, running, completed, or failed.
             * @enum {string}
             */
            status: "queued" | "running" | "completed" | "failed";
            /**
             * @description The file format: a ZIP archive that holds one CSV file of stores.
             * @constant
             */
            format: "csv_zip";
            /** @description The number of stores that matched the filters when the export was created. */
            estimated_rows: number;
            /** @description The most rows this export writes: max_rows or the plan limit, whichever is lower. */
            row_limit: number;
            /** @description The number of store rows in the file, or null until the export completes. */
            rows_written: number | null;
            /** @description The credits this export reserved, charged, and refunded. */
            credits: {
                /** @description The credits reserved when the export was created. */
                reserved: number;
                /** @description The credits charged for the rows written, or null until the export completes or fails. */
                charged: number | null;
                /** @description The reserved credits returned to the team. */
                refunded: number;
            };
            /**
             * Format: date-time
             * @description The UTC time when the export was created.
             */
            created_at: string;
            /** @description The UTC time when the export completed or failed, or null until then. */
            finished_at: string | null;
            /** @description The download link of a completed export, or null otherwise. Each request returns a fresh link. On a completed export it can be null for a moment or while the file is unavailable; request the export again. */
            download: {
                /**
                 * Format: uri
                 * @description The signed HTTPS link to the ZIP file.
                 */
                url: string;
                /**
                 * Format: date-time
                 * @description The UTC time when the link stops working.
                 */
                expires_at: string;
            } | null;
            /** @description Why a failed export failed, or null otherwise. */
            failure: {
                /** @description The machine-readable reason the export failed. */
                code: string;
            } | null;
            /**
             * @description Present and true when the export is taking longer than usual to finish.
             * @constant
             */
            delayed?: true;
        };
        Problem: {
            /** @description The URL that identifies and documents this error type. */
            type: string;
            /** @description The fixed title of the error type. */
            title: string;
            /** @description The HTTP status code of the response. */
            status: number;
            /** @description An explanation of the error for this request. */
            detail: string;
            /**
             * @description The stable machine-readable error code.
             * @enum {string}
             */
            code: "invalid_request" | "unauthenticated" | "plan_required" | "allowance_exceeded" | "insufficient_credits" | "spending_cap_exceeded" | "insufficient_scope" | "api_access_suspended" | "key_owner_unavailable" | "not_found" | "method_not_allowed" | "idempotency_in_progress" | "cursor_expired" | "payload_too_large" | "idempotency_key_reused" | "empty_selection" | "rate_limited" | "internal_error" | "service_unavailable";
            /** @description The server-generated identifier for this request. */
            request_id: string;
            /** @description Details for up to 20 invalid inputs. */
            errors?: {
                /** @description The dotted path to the invalid input. */
                path: string;
                /** @description The validation message for that input. */
                message: string;
            }[];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "principal";
                            /**
                             * @description The authentication method of this caller.
                             * @enum {string}
                             */
                            kind: "team_key" | "oauth" | "marketplace";
                            /** @description The team associated with the caller, or null for a marketplace caller. */
                            team: {
                                /** @description The opaque identifier of the team. */
                                id: string;
                                /** @description The display name of the team. */
                                name: string | null;
                            } | null;
                            /** @description The public API permissions granted to the caller. */
                            scopes: ("stores:read" | "apps:read" | "lists:read" | "contacts:search" | "contacts:reveal" | "exports:write" | "events:read" | "webhooks:write" | "usage:read")[];
                        };
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description API access suspended */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    getApp: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "object": "app",
                     *         "id": "e71a3427-e07e-4b23-8208-fba9d7e17c4f",
                     *         "handle": "example-reviews",
                     *         "name": "Example Reviews",
                     *         "app_store_url": "https://apps.shopify.com/example-reviews",
                     *         "icon_url": null,
                     *         "developer": {
                     *           "name": "Example Developer"
                     *         },
                     *         "category": "Product reviews",
                     *         "rating": 4.8,
                     *         "review_count": 120,
                     *         "built_for_shopify": true,
                     *         "has_free_plan": true
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "app";
                            /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                            id: string;
                            /** @description The Shopify App Store listing handle. */
                            handle: string | null;
                            /** @description The display name of the Shopify app. */
                            name: string;
                            /** @description The URL of the Shopify App Store listing. */
                            app_store_url: string | null;
                            /** @description The URL of the app icon. */
                            icon_url: string | null;
                            /** @description The developer listed for the Shopify app. */
                            developer: {
                                /** @description The display name of the developer. */
                                name: string;
                            } | null;
                            /** @description The primary Shopify App Store category. */
                            category: string | null;
                            /** @description The App Store rating on a scale from 0 to 5 stars. */
                            rating: number | null;
                            /** @description The number of reviews reported by the App Store. */
                            review_count: number | null;
                            /** @description Whether the app has the Built for Shopify designation. */
                            built_for_shopify: boolean | null;
                            /** @description Whether the app offers a free plan. */
                            has_free_plan: boolean | null;
                        };
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    searchApps: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "query": "reviews",
                 *       "category": "Product reviews",
                 *       "limit": 25
                 *     }
                 */
                "application/json": {
                    /**
                     * @description The maximum number of resources to return, from 1 to 100.
                     * @default 25
                     */
                    limit?: number;
                    /** @description The opaque cursor returned by the preceding page. */
                    cursor?: string;
                    /** @description Text to match against Shopify App Store apps. */
                    query?: string;
                    /** @description The exact primary Shopify App Store category name. */
                    category?: string;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": [
                     *         {
                     *           "object": "app",
                     *           "id": "e71a3427-e07e-4b23-8208-fba9d7e17c4f",
                     *           "handle": "example-reviews",
                     *           "name": "Example Reviews",
                     *           "app_store_url": "https://apps.shopify.com/example-reviews",
                     *           "icon_url": null,
                     *           "developer": {
                     *             "name": "Example Developer"
                     *           },
                     *           "category": "Product reviews",
                     *           "rating": 4.8,
                     *           "review_count": 120,
                     *           "built_for_shopify": true,
                     *           "has_free_plan": true
                     *         }
                     *       ],
                     *       "has_more": false,
                     *       "next_cursor": null
                     *     }
                     */
                    "application/json": {
                        /** @description The resources on this page. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "app";
                            /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                            id: string;
                            /** @description The Shopify App Store listing handle. */
                            handle: string | null;
                            /** @description The display name of the Shopify app. */
                            name: string;
                            /** @description The URL of the Shopify App Store listing. */
                            app_store_url: string | null;
                            /** @description The URL of the app icon. */
                            icon_url: string | null;
                            /** @description The developer listed for the Shopify app. */
                            developer: {
                                /** @description The display name of the developer. */
                                name: string;
                            } | null;
                            /** @description The primary Shopify App Store category. */
                            category: string | null;
                            /** @description The App Store rating on a scale from 0 to 5 stars. */
                            rating: number | null;
                            /** @description The number of reviews reported by the App Store. */
                            review_count: number | null;
                            /** @description Whether the app has the Built for Shopify designation. */
                            built_for_shopify: boolean | null;
                            /** @description Whether the app offers a free plan. */
                            has_free_plan: boolean | null;
                        }[];
                        /** @description Whether additional results are available. */
                        has_more: boolean;
                        /** @description The opaque cursor for the next page, or null at the end. */
                        next_cursor: string | null;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    listAppStores: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                app: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "sort": "id",
                 *       "limit": 25
                 *     }
                 */
                "application/json": {
                    /**
                     * @description The maximum number of resources to return, from 1 to 100.
                     * @default 25
                     */
                    limit?: number;
                    /** @description The opaque cursor returned by the preceding page. */
                    cursor?: string;
                    /**
                     * @description The filters that stores must match.
                     * @default {}
                     */
                    filters?: {
                        /**
                         * @description Match stores with at least one of these Shoplist app IDs.
                         * @default []
                         */
                        apps_any?: string[];
                        /**
                         * @description Match stores with every one of these Shoplist app IDs.
                         * @default []
                         */
                        apps_all?: string[];
                        /**
                         * @description Exclude stores with any of these Shoplist app IDs.
                         * @default []
                         */
                        apps_none?: string[];
                        /**
                         * @description Match stores based in one of these country codes.
                         * @default []
                         */
                        countries?: string[];
                        /**
                         * @description Match stores in one of these category IDs.
                         * @default []
                         */
                        categories?: string[];
                        /**
                         * @description Match stores in one of these traffic tier labels.
                         * @default []
                         */
                        traffic_tiers?: string[];
                        /**
                         * @description Match stores by estimated monthly visits, from Chrome popularity data. Stores without an estimate never match.
                         * @default []
                         */
                        monthly_visit_ranges?: ("Under 50K" | "50K–200K" | "200K–1M" | "1M–5M" | "5M–20M" | "20M+")[];
                        /**
                         * @description Match stores by the estimated headcount of the company behind them. Most stores have no estimate, and those never match.
                         * @default []
                         */
                        employee_ranges?: ("1–10" | "11–50" | "51–200" | "201–500" | "501–1,000" | "1,001–5,000" | "5,001–10,000" | "10,001+")[];
                        /**
                         * @description Match stores whose real Chrome visitors have a good (passes) or poor (fails) experience on all of Google's Core Web Vitals. Stores Google has no measurement for never match.
                         * @default []
                         */
                        core_web_vitals?: ("passes" | "fails")[];
                        /**
                         * @description Match stores by how long the main content takes to appear for real Chrome visitors (Largest Contentful Paint). Stores Google has no measurement for never match.
                         * @default []
                         */
                        loading_times?: ("Up to 1 s" | "1.1–1.5 s" | "1.6–2.5 s" | "2.6–4 s" | "Over 4 s")[];
                        /**
                         * @description Match stores by how quickly the page reacts to a tap or click for real Chrome visitors (Interaction to Next Paint). Stores Google has no measurement for never match.
                         * @default []
                         */
                        tap_response_times?: ("Up to 100 ms" | "125–200 ms" | "225–500 ms" | "Over 500 ms")[];
                        /**
                         * @description Match stores by how much the page jumps around while it loads for real Chrome visitors (Cumulative Layout Shift). Stores Google has no measurement for never match.
                         * @default []
                         */
                        layout_shifts?: ("0" | "0.05–0.1" | "0.15–0.25" | "Over 0.25")[];
                        /**
                         * @description Match stores by how well AI shopping assistants can read the store, 0 to 100. Stores we have not scored yet never match.
                         * @default []
                         */
                        ai_readiness_scores?: ("80–100" | "60–79" | "40–59" | "Under 40")[];
                        /**
                         * @description Match stores missing any of these things AI shopping assistants look for. Stores we have not scored yet never match.
                         * @default []
                         */
                        ai_readiness_gaps?: ("Product data" | "Price data" | "Stock data" | "Brand data" | "Barcodes (GTIN)" | "Review ratings" | "Shipping & returns" | "Price in the HTML" | "Text in the HTML" | "One main heading" | "Main content tag" | "Meta description" | "Image alt text" | "Button names" | "Organization data" | "Agent payments" | "Returns answer")[];
                        /**
                         * @description Match stores using one of these theme IDs.
                         * @default []
                         */
                        themes?: string[];
                        /**
                         * @description Match stores using one of these currency codes.
                         * @default []
                         */
                        currencies?: string[];
                        /**
                         * @description Match stores that ship to any of these country codes.
                         * @default []
                         */
                        ships_to?: string[];
                        /**
                         * @description Match stores that accept any of these card brands.
                         * @default []
                         */
                        accepted_cards?: string[];
                        /** @description Filter stores by whether they offer Shop Pay Installments. */
                        shop_pay_installments?: boolean | null;
                        /**
                         * @description Only match Shopify Plus stores.
                         * @default false
                         */
                        shopify_plus_only?: boolean;
                        /**
                         * @description Match stores in one of these product count ranges.
                         * @default []
                         */
                        product_ranges?: string[];
                        /**
                         * @description Require a public business email address.
                         * @default false
                         */
                        require_email?: boolean;
                        /**
                         * @description Require a public business phone number.
                         * @default false
                         */
                        require_phone?: boolean;
                        /**
                         * @description Include stores marked as closed.
                         * @default false
                         */
                        include_closed?: boolean;
                        /**
                         * @description Include stores marked as password-protected.
                         * @default false
                         */
                        include_password_protected?: boolean;
                    };
                    /**
                     * @description The groups to include, with the default groups used when omitted.
                     * @default [
                     *       "location",
                     *       "company",
                     *       "traffic",
                     *       "apps"
                     *     ]
                     */
                    include?: ("location" | "company" | "traffic" | "apps" | "contact_channels" | "social" | "storefront")[];
                    /**
                     * @description Use top for best stores first, newest for most recently recorded first, or id for a stable walk in store ID order.
                     * @default top
                     * @enum {string}
                     */
                    sort?: "top" | "newest" | "id";
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": [
                     *         {
                     *           "object": "store",
                     *           "id": "32e4d994-807a-4d54-912b-4762d452bd12",
                     *           "domain": "shop.example",
                     *           "name": "Example Shop",
                     *           "status": "open",
                     *           "url": "https://shop.example",
                     *           "other_domains": [],
                     *           "myshopify_domain": "example-shop.myshopify.com",
                     *           "shopify_shop_id": "123456789",
                     *           "description": null,
                     *           "logo_url": null,
                     *           "category": null,
                     *           "subcategory": null,
                     *           "first_recorded_at": "2026-10-01T12:00:00Z",
                     *           "last_checked_at": "2026-12-01T12:00:00Z",
                     *           "location": {
                     *             "country": "US",
                     *             "state": null,
                     *             "city": null,
                     *             "currency": "USD",
                     *             "ships_to_countries": [
                     *               "US",
                     *               "CA"
                     *             ]
                     *           },
                     *           "apps": {
                     *             "total": 1,
                     *             "returned": 1,
                     *             "truncated": false,
                     *             "items": [
                     *               {
                     *                 "id": "c7d45447-7446-4eb8-9af6-b62c0bfdc3ed",
                     *                 "handle": "example-app",
                     *                 "name": "Example App",
                     *                 "category": null,
                     *                 "developer": "Example Developer",
                     *                 "first_detected_at": "2026-11-01T12:00:00Z",
                     *                 "currently_installed": true
                     *               }
                     *             ]
                     *           }
                     *         }
                     *       ],
                     *       "has_more": false,
                     *       "next_cursor": null
                     *     }
                     */
                    "application/json": {
                        /** @description The resources on this page. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "store";
                            /** @description The opaque store identifier, which clients should treat as an uninterpreted string. */
                            id: string;
                            /** @description The primary domain of the store. */
                            domain: string;
                            /** @description The display name of the store. */
                            name: string | null;
                            /**
                             * @description The observed storefront availability.
                             * @enum {string}
                             */
                            status: "open" | "closed" | "password_protected";
                            /** @description The absolute storefront URL (https:// or http://), or null. */
                            url: string | null;
                            /** @description The other observed domains belonging to the same Shopify shop. */
                            other_domains: string[];
                            /** @description The store subdomain on myshopify.com. */
                            myshopify_domain: string | null;
                            /** @description The Shopify numeric shop identifier encoded as decimal digits. */
                            shopify_shop_id: string | null;
                            /** @description The description of the store. */
                            description: string | null;
                            /** @description The URL of the store logo. */
                            logo_url: string | null;
                            /** @description The top-level Shopify store taxonomy category. */
                            category: string | null;
                            /** @description The Shopify store taxonomy subcategory. */
                            subcategory: string | null;
                            /** @description The UTC time when Shoplist first recorded the store facts. */
                            first_recorded_at: string | null;
                            /** @description The UTC time when Shoplist last checked the storefront for apps. */
                            last_checked_at: string | null;
                            /** @description The store location, currency, and shipping destinations. */
                            location?: {
                                /** @description The store country as an uppercase ISO 3166-1 alpha-2 code. */
                                country: string | null;
                                /** @description The state or province of the store. */
                                state: string | null;
                                /** @description The city of the store. */
                                city: string | null;
                                /** @description The store currency as an uppercase ISO 4217 code. */
                                currency: string | null;
                                /** @description The countries the store ships to as uppercase ISO 3166-1 alpha-2 codes. */
                                ships_to_countries: string[];
                            };
                            /** @description The company facts associated with the store. */
                            company?: {
                                /** @description The estimated company headcount. */
                                employees: {
                                    /** @description The estimated headcount as a number of employees. */
                                    count: number | null;
                                    /** @description The lower bound of the headcount range in employees. */
                                    min: number | null;
                                    /** @description The upper bound of the headcount range in employees. */
                                    max: number | null;
                                    /** @description The display label for the headcount estimate. */
                                    label: string;
                                } | null;
                                /** @description The estimated company revenue range per year. */
                                estimated_annual_revenue: {
                                    /** @description The display label for the annual revenue range. */
                                    label: string;
                                    /** @description The inclusive lower bound of estimated annual revenue in whole USD. */
                                    min_usd: number;
                                    /** @description The exclusive upper bound of estimated annual revenue in whole USD, with null for an open-ended range. */
                                    max_usd: number | null;
                                } | null;
                                /** @description The four-digit calendar year when the company was founded. */
                                founded_year: number | null;
                                /** @description The company location formatted as city, region, and country where available. */
                                address: string | null;
                                /** @description The description of the company. */
                                description: string | null;
                                /** @description The number of followers on the company LinkedIn profile. */
                                linkedin_followers: number | null;
                                /** @description The name of the agency matched to the store. */
                                built_by_agency: string | null;
                                /** @description The recorded company funding totals and latest round. */
                                funding: {
                                    /** @description The total funding raised in whole USD. */
                                    total_usd: number | null;
                                    /** @description The type of the most recent recorded funding round. */
                                    latest_round: string | null;
                                    /** @description The amount raised in the latest recorded funding round in whole USD. */
                                    latest_amount_usd: number | null;
                                    /** @description The calendar date of the latest recorded funding round. */
                                    latest_on: string | null;
                                } | null;
                            };
                            /** @description The relative traffic, ranking, and device mix of the store. */
                            traffic?: {
                                /** @description The relative traffic score on an integer scale from 1 to 10. */
                                score: number | null;
                                /** @description The current Chrome UX Report traffic rank tier label, such as Top 10k. */
                                rank_tier: string | null;
                                /** @description The Chrome UX Report traffic rank tier label from one year earlier. */
                                rank_tier_year_ago: string | null;
                                /** @description The direction of change in the Chrome UX Report traffic ranking. */
                                rank_trend: string | null;
                                /** @description The latest Chrome UX Report profile month in YYYY-MM format. */
                                rank_month: string | null;
                                /** @description The ranked traffic markets in source order as uppercase ISO 3166-1 alpha-2 codes. */
                                ranked_market_countries: string[];
                                /** @description The fraction of Chrome UX Report visits from phones, on a scale from 0 to 1. */
                                mobile_visit_share: number | null;
                            };
                            /** @description The currently installed apps detected on the store. */
                            apps?: {
                                /** @description The total number of currently installed apps detected on the store. */
                                total: number;
                                /** @description The number of app records in items. */
                                returned: number;
                                /** @description Whether total exceeds the number of returned app records. */
                                truncated: boolean;
                                /** @description The returned records for currently installed apps. */
                                items: {
                                    /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                                    id: string;
                                    /** @description The Shopify App Store listing handle. */
                                    handle: string | null;
                                    /** @description The display name of the Shopify app. */
                                    name: string;
                                    /** @description The primary Shopify App Store category. */
                                    category: string | null;
                                    /** @description The display name of the developer. */
                                    developer: string | null;
                                    /** @description When Shoplist first detected this app on the store. It is not an install date. */
                                    first_detected_at: string | null;
                                    /**
                                     * @description Whether the app is currently detected on the store.
                                     * @constant
                                     */
                                    currently_installed: true;
                                }[];
                            };
                            /** @description The public business contact channels for the store. */
                            contact_channels?: {
                                /** @description The primary public business email address for the store. */
                                primary_email: string | null;
                                /** @description The public business email addresses for the store. */
                                emails: string[];
                                /** @description The primary public business phone number for the store. */
                                primary_phone: string | null;
                                /** @description The public business phone numbers for the store. */
                                phones: string[];
                                /** @description The UTC time when the business contact channels were checked. */
                                checked_at: string | null;
                            };
                            /** @description The observed social profiles of the store. */
                            social?: {
                                /** @description The URL of the store Instagram profile. */
                                instagram_url: string | null;
                                /** @description The number of followers on the store Instagram profile. */
                                instagram_followers: number | null;
                                /** @description The URL of the store Facebook page. */
                                facebook_url: string | null;
                                /** @description The URL of the store TikTok profile. */
                                tiktok_url: string | null;
                                /** @description The URL of the store X profile. */
                                x_url: string | null;
                                /** @description The URL of the store YouTube channel. */
                                youtube_url: string | null;
                                /** @description The URL of the store Pinterest profile. */
                                pinterest_url: string | null;
                                /** @description The URL of the store LinkedIn page. */
                                linkedin_url: string | null;
                            };
                            /** @description The observed Shopify storefront, checkout, catalog, and performance facts. */
                            storefront?: {
                                /** @description Whether Shopify Plus was detected on the store, with null when unconfirmed. */
                                shopify_plus: true | null;
                                /** @description The detected storefront implementation type. */
                                storefront_type: string | null;
                                /** @description The current Shopify theme observed on the store. */
                                theme: {
                                    /** @description The observed Shopify theme name. */
                                    name: string | null;
                                    /** @description The observed Shopify theme version. */
                                    version: string | null;
                                    /** @description Whether the matched theme is a paid theme. */
                                    is_paid: boolean | null;
                                } | null;
                                /** @description The payment methods observed at checkout. */
                                payment_methods: string[];
                                /** @description The accepted payment card brands observed at checkout. */
                                accepted_cards: string[];
                                /** @description Whether the store offers Shop Pay Installments. */
                                shop_pay_installments: boolean | null;
                                /** @description The names of apps observed in checkout. */
                                checkout_apps: string[];
                                /** @description The number of products observed in the store catalog. */
                                product_count: number | null;
                                /** @description The number of collections observed in the store catalog. */
                                collection_count: number | null;
                                /** @description The observed Core Web Vitals assessment and measurements. */
                                core_web_vitals: {
                                    /**
                                     * @description Whether the store passes the Core Web Vitals assessment.
                                     * @enum {string}
                                     */
                                    status: "pass" | "fail";
                                    /** @description The 75th-percentile Largest Contentful Paint in milliseconds. */
                                    lcp_ms: number | null;
                                    /** @description The 75th-percentile Interaction to Next Paint in milliseconds. */
                                    inp_ms: number | null;
                                    /** @description The 75th-percentile Cumulative Layout Shift as a unitless score. */
                                    cls: number | null;
                                } | null;
                            };
                        }[];
                        /** @description Whether additional results are available. */
                        has_more: boolean;
                        /** @description The opaque cursor for the next page, or null at the end. */
                        next_cursor: string | null;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required / Allowance exceeded / Insufficient credits / Spending cap exceeded */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "allowance_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#allowance_exceeded";
                        /** @constant */
                        title?: "Allowance exceeded";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_credits";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_credits";
                        /** @constant */
                        title?: "Insufficient credits";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "spending_cap_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#spending_cap_exceeded";
                        /** @constant */
                        title?: "Spending cap exceeded";
                        /** @constant */
                        status?: 402;
                    });
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Request in progress */
            409: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_in_progress";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_in_progress";
                        /** @constant */
                        title?: "Request in progress";
                        /** @constant */
                        status?: 409;
                    };
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Idempotency key reused */
            422: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_key_reused";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_key_reused";
                        /** @constant */
                        title?: "Idempotency key reused";
                        /** @constant */
                        status?: 422;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    searchContacts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "filters": {
                 *         "store_domain": "shop.example"
                 *       },
                 *       "limit": 20
                 *     }
                 */
                "application/json": {
                    /**
                     * @description The maximum number of contacts to return, from 1 to 50.
                     * @default 20
                     */
                    limit?: number;
                    /** @description The opaque cursor returned by the preceding page. */
                    cursor?: string;
                    /**
                     * @description The filters that contacts must match.
                     * @default {}
                     */
                    filters?: {
                        /** @description Matches a contact name or the name or domain of their store. */
                        query?: string;
                        /** @description The case-insensitive substring of the job title to match. */
                        title?: string;
                        /** @description The exact seniority label to match, ignoring case. */
                        seniority?: string;
                        /** @description The public domain of the store to search. */
                        store_domain?: string;
                    };
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": [
                     *         {
                     *           "object": "contact",
                     *           "id": "07a00000-0000-4000-8000-000000000006",
                     *           "store_id": "07a00000-0000-4000-8000-000000000004",
                     *           "masked_name": "Taylor O.",
                     *           "title": "Director of Operations",
                     *           "seniority": "Director",
                     *           "has_email": true,
                     *           "has_phone": false,
                     *           "has_linkedin": false,
                     *           "revealed": false
                     *         }
                     *       ],
                     *       "has_more": false,
                     *       "next_cursor": null
                     *     }
                     */
                    "application/json": {
                        /** @description The resources on this page. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "contact";
                            /** @description The opaque contact identifier, which clients should treat as an uninterpreted string. */
                            id: string;
                            /** @description The opaque identifier of the associated store, when available. */
                            store_id: string | null;
                            /** @description The contact name with identifying characters masked. */
                            masked_name: string;
                            /** @description The job title of the contact. */
                            title: string | null;
                            /** @description The seniority level of the contact. */
                            seniority: string | null;
                            /** @description Whether a work email address is available for the contact. */
                            has_email: boolean;
                            /** @description Whether a phone number is available for the contact. */
                            has_phone: boolean;
                            /** @description Whether a LinkedIn profile is available for the contact. */
                            has_linkedin: boolean;
                            /**
                             * @description Whether the caller has received the unmasked name and available contact channels in this record.
                             * @constant
                             */
                            revealed: false;
                        }[];
                        /** @description Whether additional results are available. */
                        has_more: boolean;
                        /** @description The opaque cursor for the next page, or null at the end. */
                        next_cursor: string | null;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    revealContacts: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "contact_ids": [
                 *         "07a00000-0000-4000-8000-000000000006"
                 *       ],
                 *       "max_credits": 0
                 *     }
                 */
                "application/json": {
                    /** @description From 1 to 10 distinct opaque contact IDs to reveal, in request order. */
                    contact_ids: string[];
                    /** @description The maximum credits this call may charge. Revealing already-unlocked contacts costs zero credits. */
                    max_credits: number;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": [
                     *         {
                     *           "contact_id": "07a00000-0000-4000-8000-000000000006",
                     *           "outcome": "revealed",
                     *           "contact": {
                     *             "object": "contact",
                     *             "id": "07a00000-0000-4000-8000-000000000006",
                     *             "store_id": "07a00000-0000-4000-8000-000000000004",
                     *             "masked_name": "Taylor O.",
                     *             "title": "Director of Operations",
                     *             "seniority": "Director",
                     *             "has_email": true,
                     *             "has_phone": false,
                     *             "has_linkedin": false,
                     *             "revealed": true,
                     *             "full_name": "Taylor Orchard",
                     *             "email": "taylor@example.test",
                     *             "phone": null,
                     *             "linkedin_url": null
                     *           }
                     *         }
                     *       ]
                     *     }
                     */
                    "application/json": {
                        /** @description The outcome for each requested contact ID, in request order. */
                        data: ({
                            /** @description The opaque contact identifier, which clients should treat as an uninterpreted string. */
                            contact_id: string;
                            /**
                             * @description The contact was revealed.
                             * @constant
                             */
                            outcome: "revealed";
                            /** @description The full contact record. */
                            contact: {
                                /**
                                 * @description The resource type.
                                 * @constant
                                 */
                                object: "contact";
                                /** @description The opaque contact identifier, which clients should treat as an uninterpreted string. */
                                id: string;
                                /** @description The opaque identifier of the associated store, when available. */
                                store_id: string | null;
                                /** @description The contact name with identifying characters masked. */
                                masked_name: string;
                                /** @description The job title of the contact. */
                                title: string | null;
                                /** @description The seniority level of the contact. */
                                seniority: string | null;
                                /** @description Whether a work email address is available for the contact. */
                                has_email: boolean;
                                /** @description Whether a phone number is available for the contact. */
                                has_phone: boolean;
                                /** @description Whether a LinkedIn profile is available for the contact. */
                                has_linkedin: boolean;
                                /**
                                 * @description Whether the caller has received the unmasked name and available contact channels in this record.
                                 * @constant
                                 */
                                revealed: true;
                                /** @description The unmasked name of the contact. */
                                full_name: string;
                                /** @description The work email address of the contact. */
                                email: string | null;
                                /** @description The phone number of the contact. */
                                phone: string | null;
                                /** @description The URL of the LinkedIn profile of the contact. */
                                linkedin_url: string | null;
                            };
                        } | {
                            /** @description The opaque contact identifier, which clients should treat as an uninterpreted string. */
                            contact_id: string;
                            /**
                             * @description Whether the store is locked or the contact was not found.
                             * @enum {string}
                             */
                            outcome: "store_locked" | "not_found";
                            /** @description No contact details were revealed. */
                            contact: null;
                        })[];
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Request in progress */
            409: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_in_progress";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_in_progress";
                        /** @constant */
                        title?: "Request in progress";
                        /** @constant */
                        status?: 409;
                    };
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Idempotency key reused */
            422: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_key_reused";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_key_reused";
                        /** @constant */
                        title?: "Idempotency key reused";
                        /** @constant */
                        status?: 422;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    createExport: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "filters": {
                 *         "countries": [
                 *           "US"
                 *         ],
                 *         "apps_any": [
                 *           "c7d45447-7446-4eb8-9af6-b62c0bfdc3ed"
                 *         ]
                 *       },
                 *       "include": [
                 *         "location",
                 *         "apps"
                 *       ],
                 *       "max_rows": 1000,
                 *       "max_credits": 1000
                 *     }
                 */
                "application/json": {
                    /** @description The filters that stores must match, as in store search. Send {} to export every open store. */
                    filters: {
                        /**
                         * @description Match stores with at least one of these Shoplist app IDs.
                         * @default []
                         */
                        apps_any?: string[];
                        /**
                         * @description Match stores with every one of these Shoplist app IDs.
                         * @default []
                         */
                        apps_all?: string[];
                        /**
                         * @description Exclude stores with any of these Shoplist app IDs.
                         * @default []
                         */
                        apps_none?: string[];
                        /**
                         * @description Match stores based in one of these country codes.
                         * @default []
                         */
                        countries?: string[];
                        /**
                         * @description Match stores in one of these category IDs.
                         * @default []
                         */
                        categories?: string[];
                        /**
                         * @description Match stores in one of these traffic tier labels.
                         * @default []
                         */
                        traffic_tiers?: string[];
                        /**
                         * @description Match stores by estimated monthly visits, from Chrome popularity data. Stores without an estimate never match.
                         * @default []
                         */
                        monthly_visit_ranges?: ("Under 50K" | "50K–200K" | "200K–1M" | "1M–5M" | "5M–20M" | "20M+")[];
                        /**
                         * @description Match stores by the estimated headcount of the company behind them. Most stores have no estimate, and those never match.
                         * @default []
                         */
                        employee_ranges?: ("1–10" | "11–50" | "51–200" | "201–500" | "501–1,000" | "1,001–5,000" | "5,001–10,000" | "10,001+")[];
                        /**
                         * @description Match stores whose real Chrome visitors have a good (passes) or poor (fails) experience on all of Google's Core Web Vitals. Stores Google has no measurement for never match.
                         * @default []
                         */
                        core_web_vitals?: ("passes" | "fails")[];
                        /**
                         * @description Match stores by how long the main content takes to appear for real Chrome visitors (Largest Contentful Paint). Stores Google has no measurement for never match.
                         * @default []
                         */
                        loading_times?: ("Up to 1 s" | "1.1–1.5 s" | "1.6–2.5 s" | "2.6–4 s" | "Over 4 s")[];
                        /**
                         * @description Match stores by how quickly the page reacts to a tap or click for real Chrome visitors (Interaction to Next Paint). Stores Google has no measurement for never match.
                         * @default []
                         */
                        tap_response_times?: ("Up to 100 ms" | "125–200 ms" | "225–500 ms" | "Over 500 ms")[];
                        /**
                         * @description Match stores by how much the page jumps around while it loads for real Chrome visitors (Cumulative Layout Shift). Stores Google has no measurement for never match.
                         * @default []
                         */
                        layout_shifts?: ("0" | "0.05–0.1" | "0.15–0.25" | "Over 0.25")[];
                        /**
                         * @description Match stores by how well AI shopping assistants can read the store, 0 to 100. Stores we have not scored yet never match.
                         * @default []
                         */
                        ai_readiness_scores?: ("80–100" | "60–79" | "40–59" | "Under 40")[];
                        /**
                         * @description Match stores missing any of these things AI shopping assistants look for. Stores we have not scored yet never match.
                         * @default []
                         */
                        ai_readiness_gaps?: ("Product data" | "Price data" | "Stock data" | "Brand data" | "Barcodes (GTIN)" | "Review ratings" | "Shipping & returns" | "Price in the HTML" | "Text in the HTML" | "One main heading" | "Main content tag" | "Meta description" | "Image alt text" | "Button names" | "Organization data" | "Agent payments" | "Returns answer")[];
                        /**
                         * @description Match stores using one of these theme IDs.
                         * @default []
                         */
                        themes?: string[];
                        /**
                         * @description Match stores using one of these currency codes.
                         * @default []
                         */
                        currencies?: string[];
                        /**
                         * @description Match stores that ship to any of these country codes.
                         * @default []
                         */
                        ships_to?: string[];
                        /**
                         * @description Match stores that accept any of these card brands.
                         * @default []
                         */
                        accepted_cards?: string[];
                        /** @description Filter stores by whether they offer Shop Pay Installments. */
                        shop_pay_installments?: boolean | null;
                        /**
                         * @description Only match Shopify Plus stores.
                         * @default false
                         */
                        shopify_plus_only?: boolean;
                        /**
                         * @description Match stores in one of these product count ranges.
                         * @default []
                         */
                        product_ranges?: string[];
                        /**
                         * @description Require a public business email address.
                         * @default false
                         */
                        require_email?: boolean;
                        /**
                         * @description Require a public business phone number.
                         * @default false
                         */
                        require_phone?: boolean;
                        /**
                         * @description Include stores marked as closed.
                         * @default false
                         */
                        include_closed?: boolean;
                        /**
                         * @description Include stores marked as password-protected.
                         * @default false
                         */
                        include_password_protected?: boolean;
                    };
                    /**
                     * @description The store groups whose columns the file includes, with the default groups used when omitted.
                     * @default [
                     *       "location",
                     *       "company",
                     *       "traffic",
                     *       "apps"
                     *     ]
                     */
                    include?: ("location" | "company" | "traffic" | "apps" | "contact_channels" | "social" | "storefront")[];
                    /** @description The most rows to write. The plan limit applies when it is lower or omitted. */
                    max_rows?: number;
                    /** @description The most credits this export may spend. */
                    max_credits: number;
                };
            };
        };
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "object": "export",
                     *         "id": "5f0c6a8e-3b7d-5c41-9a2e-6d1b8f4c2a90",
                     *         "status": "queued",
                     *         "format": "csv_zip",
                     *         "estimated_rows": 1240,
                     *         "row_limit": 1000,
                     *         "rows_written": null,
                     *         "credits": {
                     *           "reserved": 1000,
                     *           "charged": null,
                     *           "refunded": 0
                     *         },
                     *         "created_at": "2026-12-01T12:00:00.000Z",
                     *         "finished_at": null,
                     *         "download": null,
                     *         "failure": null
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "export";
                            /**
                             * Format: uuid
                             * @description The export identifier. Shoplist derives it from your team and the Idempotency-Key that created the export.
                             */
                            id: string;
                            /**
                             * @description The export state: queued, running, completed, or failed.
                             * @enum {string}
                             */
                            status: "queued" | "running" | "completed" | "failed";
                            /**
                             * @description The file format: a ZIP archive that holds one CSV file of stores.
                             * @constant
                             */
                            format: "csv_zip";
                            /** @description The number of stores that matched the filters when the export was created. */
                            estimated_rows: number;
                            /** @description The most rows this export writes: max_rows or the plan limit, whichever is lower. */
                            row_limit: number;
                            /** @description The number of store rows in the file, or null until the export completes. */
                            rows_written: number | null;
                            /** @description The credits this export reserved, charged, and refunded. */
                            credits: {
                                /** @description The credits reserved when the export was created. */
                                reserved: number;
                                /** @description The credits charged for the rows written, or null until the export completes or fails. */
                                charged: number | null;
                                /** @description The reserved credits returned to the team. */
                                refunded: number;
                            };
                            /**
                             * Format: date-time
                             * @description The UTC time when the export was created.
                             */
                            created_at: string;
                            /** @description The UTC time when the export completed or failed, or null until then. */
                            finished_at: string | null;
                            /** @description The download link of a completed export, or null otherwise. Each request returns a fresh link. On a completed export it can be null for a moment or while the file is unavailable; request the export again. */
                            download: {
                                /**
                                 * Format: uri
                                 * @description The signed HTTPS link to the ZIP file.
                                 */
                                url: string;
                                /**
                                 * Format: date-time
                                 * @description The UTC time when the link stops working.
                                 */
                                expires_at: string;
                            } | null;
                            /** @description Why a failed export failed, or null otherwise. */
                            failure: {
                                /** @description The machine-readable reason the export failed. */
                                code: string;
                            } | null;
                            /**
                             * @description Present and true when the export is taking longer than usual to finish.
                             * @constant
                             */
                            delayed?: true;
                        };
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required / Insufficient credits / Spending cap exceeded */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_credits";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_credits";
                        /** @constant */
                        title?: "Insufficient credits";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "spending_cap_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#spending_cap_exceeded";
                        /** @constant */
                        title?: "Spending cap exceeded";
                        /** @constant */
                        status?: 402;
                    });
                };
            };
            /** @description API access suspended / Key owner unavailable / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "key_owner_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#key_owner_unavailable";
                        /** @constant */
                        title?: "Key owner unavailable";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Request in progress */
            409: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_in_progress";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_in_progress";
                        /** @constant */
                        title?: "Request in progress";
                        /** @constant */
                        status?: 409;
                    };
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Empty selection / Idempotency key reused */
            422: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "empty_selection";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#empty_selection";
                        /** @constant */
                        title?: "Empty selection";
                        /** @constant */
                        status?: 422;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_key_reused";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_key_reused";
                        /** @constant */
                        title?: "Idempotency key reused";
                        /** @constant */
                        status?: 422;
                    });
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    getExport: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "object": "export",
                     *         "id": "5f0c6a8e-3b7d-5c41-9a2e-6d1b8f4c2a90",
                     *         "status": "completed",
                     *         "format": "csv_zip",
                     *         "estimated_rows": 1240,
                     *         "row_limit": 1000,
                     *         "rows_written": 1000,
                     *         "credits": {
                     *           "reserved": 1000,
                     *           "charged": 1000,
                     *           "refunded": 0
                     *         },
                     *         "created_at": "2026-12-01T12:00:00.000Z",
                     *         "finished_at": "2026-12-01T12:01:30.000Z",
                     *         "download": {
                     *           "url": "https://downloads.shoplist.example/exports/export.zip?signature=example",
                     *           "expires_at": "2026-12-01T12:20:00.000Z"
                     *         },
                     *         "failure": null
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "export";
                            /**
                             * Format: uuid
                             * @description The export identifier. Shoplist derives it from your team and the Idempotency-Key that created the export.
                             */
                            id: string;
                            /**
                             * @description The export state: queued, running, completed, or failed.
                             * @enum {string}
                             */
                            status: "queued" | "running" | "completed" | "failed";
                            /**
                             * @description The file format: a ZIP archive that holds one CSV file of stores.
                             * @constant
                             */
                            format: "csv_zip";
                            /** @description The number of stores that matched the filters when the export was created. */
                            estimated_rows: number;
                            /** @description The most rows this export writes: max_rows or the plan limit, whichever is lower. */
                            row_limit: number;
                            /** @description The number of store rows in the file, or null until the export completes. */
                            rows_written: number | null;
                            /** @description The credits this export reserved, charged, and refunded. */
                            credits: {
                                /** @description The credits reserved when the export was created. */
                                reserved: number;
                                /** @description The credits charged for the rows written, or null until the export completes or fails. */
                                charged: number | null;
                                /** @description The reserved credits returned to the team. */
                                refunded: number;
                            };
                            /**
                             * Format: date-time
                             * @description The UTC time when the export was created.
                             */
                            created_at: string;
                            /** @description The UTC time when the export completed or failed, or null until then. */
                            finished_at: string | null;
                            /** @description The download link of a completed export, or null otherwise. Each request returns a fresh link. On a completed export it can be null for a moment or while the file is unavailable; request the export again. */
                            download: {
                                /**
                                 * Format: uri
                                 * @description The signed HTTPS link to the ZIP file.
                                 */
                                url: string;
                                /**
                                 * Format: date-time
                                 * @description The UTC time when the link stops working.
                                 */
                                expires_at: string;
                            } | null;
                            /** @description Why a failed export failed, or null otherwise. */
                            failure: {
                                /** @description The machine-readable reason the export failed. */
                                code: string;
                            } | null;
                            /**
                             * @description Present and true when the export is taking longer than usual to finish.
                             * @constant
                             */
                            delayed?: true;
                        };
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    listLists: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": [
                     *         {
                     *           "object": "list",
                     *           "id": "0f8f7a52-6a0e-4a53-9f0b-0d7c1f6f2b11",
                     *           "name": "Dropped Example Reviews",
                     *           "url": "https://app.shoplist.co/store-lists/0f8f7a52-6a0e-4a53-9f0b-0d7c1f6f2b11",
                     *           "store_count": 214,
                     *           "created_at": "2026-12-01T12:00:00Z",
                     *           "refreshed_at": "2026-12-02T12:00:00.000000Z"
                     *         }
                     *       ],
                     *       "has_more": false,
                     *       "next_cursor": null
                     *     }
                     */
                    "application/json": {
                        /** @description The resources on this page. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "list";
                            /**
                             * Format: uuid
                             * @description The list ID.
                             */
                            id: string;
                            /** @description The name the list has in Shoplist. */
                            name: string;
                            /**
                             * Format: uri
                             * @description The address of the list in Shoplist.
                             */
                            url: string;
                            /** @description The number of stores on the list, including any the plan does not show. */
                            store_count: number;
                            /**
                             * Format: date-time
                             * @description The UTC time when the list was made.
                             */
                            created_at: string;
                            /** @description The UTC time when the list was last brought up to date. */
                            refreshed_at: string | null;
                        }[];
                        /** @description Whether additional results are available. */
                        has_more: boolean;
                        /** @description The opaque cursor for the next page, or null at the end. */
                        next_cursor: string | null;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description API access suspended / Key owner unavailable / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "key_owner_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#key_owner_unavailable";
                        /** @constant */
                        title?: "Key owner unavailable";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    listListStores: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                joined_after?: string;
                include?: string;
            };
            header?: never;
            path: {
                list: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": [
                     *         {
                     *           "object": "list_store",
                     *           "reason": "Dropped Example Reviews",
                     *           "reason_at": "2026-12-01T18:00:00Z",
                     *           "joined_at": "2026-12-02T12:00:00.000000Z",
                     *           "status": "not_contacted",
                     *           "note": null,
                     *           "store": {
                     *             "object": "store",
                     *             "id": "32e4d994-807a-4d54-912b-4762d452bd12",
                     *             "domain": "shop.example",
                     *             "name": "Example Shop",
                     *             "status": "closed",
                     *             "url": "https://shop.example",
                     *             "other_domains": [],
                     *             "myshopify_domain": "example-shop.myshopify.com",
                     *             "shopify_shop_id": "123456789",
                     *             "description": null,
                     *             "logo_url": null,
                     *             "category": null,
                     *             "subcategory": null,
                     *             "first_recorded_at": "2026-10-01T12:00:00Z",
                     *             "last_checked_at": "2026-12-01T12:00:00Z",
                     *             "location": {
                     *               "country": "US",
                     *               "state": null,
                     *               "city": null,
                     *               "currency": "USD",
                     *               "ships_to_countries": [
                     *                 "US",
                     *                 "CA"
                     *               ]
                     *             },
                     *             "apps": {
                     *               "total": 1,
                     *               "returned": 1,
                     *               "truncated": false,
                     *               "items": [
                     *                 {
                     *                   "id": "c7d45447-7446-4eb8-9af6-b62c0bfdc3ed",
                     *                   "handle": "example-app",
                     *                   "name": "Example App",
                     *                   "category": null,
                     *                   "developer": "Example Developer",
                     *                   "first_detected_at": "2026-11-01T12:00:00Z",
                     *                   "currently_installed": true
                     *                 }
                     *               ]
                     *             }
                     *           }
                     *         }
                     *       ],
                     *       "has_more": false,
                     *       "next_cursor": null
                     *     }
                     */
                    "application/json": {
                        /** @description The resources on this page. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "list_store";
                            /** @description What happened at the store, in the words the list shows, such as an app it dropped. */
                            reason: string | null;
                            /** @description The UTC time when that was first seen. */
                            reason_at: string | null;
                            /** @description The UTC time when the store joined the list, or null when the list does not count it as new, such as a store it opened with. */
                            joined_at: string | null;
                            /**
                             * @description Where the team is with the store.
                             * @enum {string}
                             */
                            status: "not_contacted" | "contacted" | "replied" | "won";
                            /** @description The note the team keeps on the store. */
                            note: string | null;
                            /** @description The store. */
                            store: {
                                /**
                                 * @description The resource type.
                                 * @constant
                                 */
                                object: "store";
                                /** @description The opaque store identifier, which clients should treat as an uninterpreted string. */
                                id: string;
                                /** @description The primary domain of the store. */
                                domain: string;
                                /** @description The display name of the store. */
                                name: string | null;
                                /**
                                 * @description The observed storefront availability.
                                 * @enum {string}
                                 */
                                status: "open" | "closed" | "password_protected";
                                /** @description The absolute storefront URL (https:// or http://), or null. */
                                url: string | null;
                                /** @description The other observed domains belonging to the same Shopify shop. */
                                other_domains: string[];
                                /** @description The store subdomain on myshopify.com. */
                                myshopify_domain: string | null;
                                /** @description The Shopify numeric shop identifier encoded as decimal digits. */
                                shopify_shop_id: string | null;
                                /** @description The description of the store. */
                                description: string | null;
                                /** @description The URL of the store logo. */
                                logo_url: string | null;
                                /** @description The top-level Shopify store taxonomy category. */
                                category: string | null;
                                /** @description The Shopify store taxonomy subcategory. */
                                subcategory: string | null;
                                /** @description The UTC time when Shoplist first recorded the store facts. */
                                first_recorded_at: string | null;
                                /** @description The UTC time when Shoplist last checked the storefront for apps. */
                                last_checked_at: string | null;
                                /** @description The store location, currency, and shipping destinations. */
                                location?: {
                                    /** @description The store country as an uppercase ISO 3166-1 alpha-2 code. */
                                    country: string | null;
                                    /** @description The state or province of the store. */
                                    state: string | null;
                                    /** @description The city of the store. */
                                    city: string | null;
                                    /** @description The store currency as an uppercase ISO 4217 code. */
                                    currency: string | null;
                                    /** @description The countries the store ships to as uppercase ISO 3166-1 alpha-2 codes. */
                                    ships_to_countries: string[];
                                };
                                /** @description The company facts associated with the store. */
                                company?: {
                                    /** @description The estimated company headcount. */
                                    employees: {
                                        /** @description The estimated headcount as a number of employees. */
                                        count: number | null;
                                        /** @description The lower bound of the headcount range in employees. */
                                        min: number | null;
                                        /** @description The upper bound of the headcount range in employees. */
                                        max: number | null;
                                        /** @description The display label for the headcount estimate. */
                                        label: string;
                                    } | null;
                                    /** @description The estimated company revenue range per year. */
                                    estimated_annual_revenue: {
                                        /** @description The display label for the annual revenue range. */
                                        label: string;
                                        /** @description The inclusive lower bound of estimated annual revenue in whole USD. */
                                        min_usd: number;
                                        /** @description The exclusive upper bound of estimated annual revenue in whole USD, with null for an open-ended range. */
                                        max_usd: number | null;
                                    } | null;
                                    /** @description The four-digit calendar year when the company was founded. */
                                    founded_year: number | null;
                                    /** @description The company location formatted as city, region, and country where available. */
                                    address: string | null;
                                    /** @description The description of the company. */
                                    description: string | null;
                                    /** @description The number of followers on the company LinkedIn profile. */
                                    linkedin_followers: number | null;
                                    /** @description The name of the agency matched to the store. */
                                    built_by_agency: string | null;
                                    /** @description The recorded company funding totals and latest round. */
                                    funding: {
                                        /** @description The total funding raised in whole USD. */
                                        total_usd: number | null;
                                        /** @description The type of the most recent recorded funding round. */
                                        latest_round: string | null;
                                        /** @description The amount raised in the latest recorded funding round in whole USD. */
                                        latest_amount_usd: number | null;
                                        /** @description The calendar date of the latest recorded funding round. */
                                        latest_on: string | null;
                                    } | null;
                                };
                                /** @description The relative traffic, ranking, and device mix of the store. */
                                traffic?: {
                                    /** @description The relative traffic score on an integer scale from 1 to 10. */
                                    score: number | null;
                                    /** @description The current Chrome UX Report traffic rank tier label, such as Top 10k. */
                                    rank_tier: string | null;
                                    /** @description The Chrome UX Report traffic rank tier label from one year earlier. */
                                    rank_tier_year_ago: string | null;
                                    /** @description The direction of change in the Chrome UX Report traffic ranking. */
                                    rank_trend: string | null;
                                    /** @description The latest Chrome UX Report profile month in YYYY-MM format. */
                                    rank_month: string | null;
                                    /** @description The ranked traffic markets in source order as uppercase ISO 3166-1 alpha-2 codes. */
                                    ranked_market_countries: string[];
                                    /** @description The fraction of Chrome UX Report visits from phones, on a scale from 0 to 1. */
                                    mobile_visit_share: number | null;
                                };
                                /** @description The currently installed apps detected on the store. */
                                apps?: {
                                    /** @description The total number of currently installed apps detected on the store. */
                                    total: number;
                                    /** @description The number of app records in items. */
                                    returned: number;
                                    /** @description Whether total exceeds the number of returned app records. */
                                    truncated: boolean;
                                    /** @description The returned records for currently installed apps. */
                                    items: {
                                        /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                                        id: string;
                                        /** @description The Shopify App Store listing handle. */
                                        handle: string | null;
                                        /** @description The display name of the Shopify app. */
                                        name: string;
                                        /** @description The primary Shopify App Store category. */
                                        category: string | null;
                                        /** @description The display name of the developer. */
                                        developer: string | null;
                                        /** @description When Shoplist first detected this app on the store. It is not an install date. */
                                        first_detected_at: string | null;
                                        /**
                                         * @description Whether the app is currently detected on the store.
                                         * @constant
                                         */
                                        currently_installed: true;
                                    }[];
                                };
                                /** @description The public business contact channels for the store. */
                                contact_channels?: {
                                    /** @description The primary public business email address for the store. */
                                    primary_email: string | null;
                                    /** @description The public business email addresses for the store. */
                                    emails: string[];
                                    /** @description The primary public business phone number for the store. */
                                    primary_phone: string | null;
                                    /** @description The public business phone numbers for the store. */
                                    phones: string[];
                                    /** @description The UTC time when the business contact channels were checked. */
                                    checked_at: string | null;
                                };
                                /** @description The observed social profiles of the store. */
                                social?: {
                                    /** @description The URL of the store Instagram profile. */
                                    instagram_url: string | null;
                                    /** @description The number of followers on the store Instagram profile. */
                                    instagram_followers: number | null;
                                    /** @description The URL of the store Facebook page. */
                                    facebook_url: string | null;
                                    /** @description The URL of the store TikTok profile. */
                                    tiktok_url: string | null;
                                    /** @description The URL of the store X profile. */
                                    x_url: string | null;
                                    /** @description The URL of the store YouTube channel. */
                                    youtube_url: string | null;
                                    /** @description The URL of the store Pinterest profile. */
                                    pinterest_url: string | null;
                                    /** @description The URL of the store LinkedIn page. */
                                    linkedin_url: string | null;
                                };
                                /** @description The observed Shopify storefront, checkout, catalog, and performance facts. */
                                storefront?: {
                                    /** @description Whether Shopify Plus was detected on the store, with null when unconfirmed. */
                                    shopify_plus: true | null;
                                    /** @description The detected storefront implementation type. */
                                    storefront_type: string | null;
                                    /** @description The current Shopify theme observed on the store. */
                                    theme: {
                                        /** @description The observed Shopify theme name. */
                                        name: string | null;
                                        /** @description The observed Shopify theme version. */
                                        version: string | null;
                                        /** @description Whether the matched theme is a paid theme. */
                                        is_paid: boolean | null;
                                    } | null;
                                    /** @description The payment methods observed at checkout. */
                                    payment_methods: string[];
                                    /** @description The accepted payment card brands observed at checkout. */
                                    accepted_cards: string[];
                                    /** @description Whether the store offers Shop Pay Installments. */
                                    shop_pay_installments: boolean | null;
                                    /** @description The names of apps observed in checkout. */
                                    checkout_apps: string[];
                                    /** @description The number of products observed in the store catalog. */
                                    product_count: number | null;
                                    /** @description The number of collections observed in the store catalog. */
                                    collection_count: number | null;
                                    /** @description The observed Core Web Vitals assessment and measurements. */
                                    core_web_vitals: {
                                        /**
                                         * @description Whether the store passes the Core Web Vitals assessment.
                                         * @enum {string}
                                         */
                                        status: "pass" | "fail";
                                        /** @description The 75th-percentile Largest Contentful Paint in milliseconds. */
                                        lcp_ms: number | null;
                                        /** @description The 75th-percentile Interaction to Next Paint in milliseconds. */
                                        inp_ms: number | null;
                                        /** @description The 75th-percentile Cumulative Layout Shift as a unitless score. */
                                        cls: number | null;
                                    } | null;
                                };
                            };
                        }[];
                        /** @description Whether additional results are available. */
                        has_more: boolean;
                        /** @description The opaque cursor for the next page, or null at the end. */
                        next_cursor: string | null;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required / Allowance exceeded */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "allowance_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#allowance_exceeded";
                        /** @constant */
                        title?: "Allowance exceeded";
                        /** @constant */
                        status?: 402;
                    });
                };
            };
            /** @description API access suspended / Key owner unavailable / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "key_owner_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#key_owner_unavailable";
                        /** @constant */
                        title?: "Key owner unavailable";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    getStore: {
        parameters: {
            query?: {
                include?: string;
            };
            header?: never;
            path: {
                store: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "object": "store",
                     *         "id": "32e4d994-807a-4d54-912b-4762d452bd12",
                     *         "domain": "shop.example",
                     *         "name": "Example Shop",
                     *         "status": "closed",
                     *         "url": "https://shop.example",
                     *         "other_domains": [],
                     *         "myshopify_domain": "example-shop.myshopify.com",
                     *         "shopify_shop_id": "123456789",
                     *         "description": null,
                     *         "logo_url": null,
                     *         "category": null,
                     *         "subcategory": null,
                     *         "first_recorded_at": "2026-10-01T12:00:00Z",
                     *         "last_checked_at": "2026-12-01T12:00:00Z",
                     *         "location": {
                     *           "country": "US",
                     *           "state": null,
                     *           "city": null,
                     *           "currency": "USD",
                     *           "ships_to_countries": [
                     *             "US",
                     *             "CA"
                     *           ]
                     *         },
                     *         "apps": {
                     *           "total": 1,
                     *           "returned": 1,
                     *           "truncated": false,
                     *           "items": [
                     *             {
                     *               "id": "c7d45447-7446-4eb8-9af6-b62c0bfdc3ed",
                     *               "handle": "example-app",
                     *               "name": "Example App",
                     *               "category": null,
                     *               "developer": "Example Developer",
                     *               "first_detected_at": "2026-11-01T12:00:00Z",
                     *               "currently_installed": true
                     *             }
                     *           ]
                     *         }
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "store";
                            /** @description The opaque store identifier, which clients should treat as an uninterpreted string. */
                            id: string;
                            /** @description The primary domain of the store. */
                            domain: string;
                            /** @description The display name of the store. */
                            name: string | null;
                            /**
                             * @description The observed storefront availability.
                             * @enum {string}
                             */
                            status: "open" | "closed" | "password_protected";
                            /** @description The absolute storefront URL (https:// or http://), or null. */
                            url: string | null;
                            /** @description The other observed domains belonging to the same Shopify shop. */
                            other_domains: string[];
                            /** @description The store subdomain on myshopify.com. */
                            myshopify_domain: string | null;
                            /** @description The Shopify numeric shop identifier encoded as decimal digits. */
                            shopify_shop_id: string | null;
                            /** @description The description of the store. */
                            description: string | null;
                            /** @description The URL of the store logo. */
                            logo_url: string | null;
                            /** @description The top-level Shopify store taxonomy category. */
                            category: string | null;
                            /** @description The Shopify store taxonomy subcategory. */
                            subcategory: string | null;
                            /** @description The UTC time when Shoplist first recorded the store facts. */
                            first_recorded_at: string | null;
                            /** @description The UTC time when Shoplist last checked the storefront for apps. */
                            last_checked_at: string | null;
                            /** @description The store location, currency, and shipping destinations. */
                            location?: {
                                /** @description The store country as an uppercase ISO 3166-1 alpha-2 code. */
                                country: string | null;
                                /** @description The state or province of the store. */
                                state: string | null;
                                /** @description The city of the store. */
                                city: string | null;
                                /** @description The store currency as an uppercase ISO 4217 code. */
                                currency: string | null;
                                /** @description The countries the store ships to as uppercase ISO 3166-1 alpha-2 codes. */
                                ships_to_countries: string[];
                            };
                            /** @description The company facts associated with the store. */
                            company?: {
                                /** @description The estimated company headcount. */
                                employees: {
                                    /** @description The estimated headcount as a number of employees. */
                                    count: number | null;
                                    /** @description The lower bound of the headcount range in employees. */
                                    min: number | null;
                                    /** @description The upper bound of the headcount range in employees. */
                                    max: number | null;
                                    /** @description The display label for the headcount estimate. */
                                    label: string;
                                } | null;
                                /** @description The estimated company revenue range per year. */
                                estimated_annual_revenue: {
                                    /** @description The display label for the annual revenue range. */
                                    label: string;
                                    /** @description The inclusive lower bound of estimated annual revenue in whole USD. */
                                    min_usd: number;
                                    /** @description The exclusive upper bound of estimated annual revenue in whole USD, with null for an open-ended range. */
                                    max_usd: number | null;
                                } | null;
                                /** @description The four-digit calendar year when the company was founded. */
                                founded_year: number | null;
                                /** @description The company location formatted as city, region, and country where available. */
                                address: string | null;
                                /** @description The description of the company. */
                                description: string | null;
                                /** @description The number of followers on the company LinkedIn profile. */
                                linkedin_followers: number | null;
                                /** @description The name of the agency matched to the store. */
                                built_by_agency: string | null;
                                /** @description The recorded company funding totals and latest round. */
                                funding: {
                                    /** @description The total funding raised in whole USD. */
                                    total_usd: number | null;
                                    /** @description The type of the most recent recorded funding round. */
                                    latest_round: string | null;
                                    /** @description The amount raised in the latest recorded funding round in whole USD. */
                                    latest_amount_usd: number | null;
                                    /** @description The calendar date of the latest recorded funding round. */
                                    latest_on: string | null;
                                } | null;
                            };
                            /** @description The relative traffic, ranking, and device mix of the store. */
                            traffic?: {
                                /** @description The relative traffic score on an integer scale from 1 to 10. */
                                score: number | null;
                                /** @description The current Chrome UX Report traffic rank tier label, such as Top 10k. */
                                rank_tier: string | null;
                                /** @description The Chrome UX Report traffic rank tier label from one year earlier. */
                                rank_tier_year_ago: string | null;
                                /** @description The direction of change in the Chrome UX Report traffic ranking. */
                                rank_trend: string | null;
                                /** @description The latest Chrome UX Report profile month in YYYY-MM format. */
                                rank_month: string | null;
                                /** @description The ranked traffic markets in source order as uppercase ISO 3166-1 alpha-2 codes. */
                                ranked_market_countries: string[];
                                /** @description The fraction of Chrome UX Report visits from phones, on a scale from 0 to 1. */
                                mobile_visit_share: number | null;
                            };
                            /** @description The currently installed apps detected on the store. */
                            apps?: {
                                /** @description The total number of currently installed apps detected on the store. */
                                total: number;
                                /** @description The number of app records in items. */
                                returned: number;
                                /** @description Whether total exceeds the number of returned app records. */
                                truncated: boolean;
                                /** @description The returned records for currently installed apps. */
                                items: {
                                    /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                                    id: string;
                                    /** @description The Shopify App Store listing handle. */
                                    handle: string | null;
                                    /** @description The display name of the Shopify app. */
                                    name: string;
                                    /** @description The primary Shopify App Store category. */
                                    category: string | null;
                                    /** @description The display name of the developer. */
                                    developer: string | null;
                                    /** @description When Shoplist first detected this app on the store. It is not an install date. */
                                    first_detected_at: string | null;
                                    /**
                                     * @description Whether the app is currently detected on the store.
                                     * @constant
                                     */
                                    currently_installed: true;
                                }[];
                            };
                            /** @description The public business contact channels for the store. */
                            contact_channels?: {
                                /** @description The primary public business email address for the store. */
                                primary_email: string | null;
                                /** @description The public business email addresses for the store. */
                                emails: string[];
                                /** @description The primary public business phone number for the store. */
                                primary_phone: string | null;
                                /** @description The public business phone numbers for the store. */
                                phones: string[];
                                /** @description The UTC time when the business contact channels were checked. */
                                checked_at: string | null;
                            };
                            /** @description The observed social profiles of the store. */
                            social?: {
                                /** @description The URL of the store Instagram profile. */
                                instagram_url: string | null;
                                /** @description The number of followers on the store Instagram profile. */
                                instagram_followers: number | null;
                                /** @description The URL of the store Facebook page. */
                                facebook_url: string | null;
                                /** @description The URL of the store TikTok profile. */
                                tiktok_url: string | null;
                                /** @description The URL of the store X profile. */
                                x_url: string | null;
                                /** @description The URL of the store YouTube channel. */
                                youtube_url: string | null;
                                /** @description The URL of the store Pinterest profile. */
                                pinterest_url: string | null;
                                /** @description The URL of the store LinkedIn page. */
                                linkedin_url: string | null;
                            };
                            /** @description The observed Shopify storefront, checkout, catalog, and performance facts. */
                            storefront?: {
                                /** @description Whether Shopify Plus was detected on the store, with null when unconfirmed. */
                                shopify_plus: true | null;
                                /** @description The detected storefront implementation type. */
                                storefront_type: string | null;
                                /** @description The current Shopify theme observed on the store. */
                                theme: {
                                    /** @description The observed Shopify theme name. */
                                    name: string | null;
                                    /** @description The observed Shopify theme version. */
                                    version: string | null;
                                    /** @description Whether the matched theme is a paid theme. */
                                    is_paid: boolean | null;
                                } | null;
                                /** @description The payment methods observed at checkout. */
                                payment_methods: string[];
                                /** @description The accepted payment card brands observed at checkout. */
                                accepted_cards: string[];
                                /** @description Whether the store offers Shop Pay Installments. */
                                shop_pay_installments: boolean | null;
                                /** @description The names of apps observed in checkout. */
                                checkout_apps: string[];
                                /** @description The number of products observed in the store catalog. */
                                product_count: number | null;
                                /** @description The number of collections observed in the store catalog. */
                                collection_count: number | null;
                                /** @description The observed Core Web Vitals assessment and measurements. */
                                core_web_vitals: {
                                    /**
                                     * @description Whether the store passes the Core Web Vitals assessment.
                                     * @enum {string}
                                     */
                                    status: "pass" | "fail";
                                    /** @description The 75th-percentile Largest Contentful Paint in milliseconds. */
                                    lcp_ms: number | null;
                                    /** @description The 75th-percentile Interaction to Next Paint in milliseconds. */
                                    inp_ms: number | null;
                                    /** @description The 75th-percentile Cumulative Layout Shift as a unitless score. */
                                    cls: number | null;
                                } | null;
                            };
                        };
                        /** @description The requested store ID when it points to a different surviving store. */
                        redirected_from?: string;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required / Allowance exceeded / Insufficient credits / Spending cap exceeded */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "allowance_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#allowance_exceeded";
                        /** @constant */
                        title?: "Allowance exceeded";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_credits";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_credits";
                        /** @constant */
                        title?: "Insufficient credits";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "spending_cap_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#spending_cap_exceeded";
                        /** @constant */
                        title?: "Spending cap exceeded";
                        /** @constant */
                        status?: 402;
                    });
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    enrichStores: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "domains": [
                 *         "https://www.shop.example/"
                 *       ],
                 *       "include": [
                 *         "location",
                 *         "apps"
                 *       ]
                 *     }
                 */
                "application/json": {
                    /** @description From 1 to 100 storefront domains or URLs, in the order to look them up. */
                    domains: string[];
                    /**
                     * @description The groups to include, with the default groups used when omitted.
                     * @default [
                     *       "location",
                     *       "company",
                     *       "traffic",
                     *       "apps"
                     *     ]
                     */
                    include?: ("location" | "company" | "traffic" | "apps" | "contact_channels" | "social" | "storefront")[];
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": [
                     *         {
                     *           "input": "https://www.shop.example/",
                     *           "normalized": "shop.example",
                     *           "outcome": "found",
                     *           "store": {
                     *             "object": "store",
                     *             "id": "32e4d994-807a-4d54-912b-4762d452bd12",
                     *             "domain": "shop.example",
                     *             "name": "Example Shop",
                     *             "status": "password_protected",
                     *             "url": "https://shop.example",
                     *             "other_domains": [],
                     *             "myshopify_domain": "example-shop.myshopify.com",
                     *             "shopify_shop_id": "123456789",
                     *             "description": null,
                     *             "logo_url": null,
                     *             "category": null,
                     *             "subcategory": null,
                     *             "first_recorded_at": "2026-10-01T12:00:00Z",
                     *             "last_checked_at": "2026-12-01T12:00:00Z",
                     *             "location": {
                     *               "country": "US",
                     *               "state": null,
                     *               "city": null,
                     *               "currency": "USD",
                     *               "ships_to_countries": [
                     *                 "US",
                     *                 "CA"
                     *               ]
                     *             },
                     *             "apps": {
                     *               "total": 1,
                     *               "returned": 1,
                     *               "truncated": false,
                     *               "items": [
                     *                 {
                     *                   "id": "c7d45447-7446-4eb8-9af6-b62c0bfdc3ed",
                     *                   "handle": "example-app",
                     *                   "name": "Example App",
                     *                   "category": null,
                     *                   "developer": "Example Developer",
                     *                   "first_detected_at": "2026-11-01T12:00:00Z",
                     *                   "currently_installed": true
                     *                 }
                     *               ]
                     *             }
                     *           }
                     *         }
                     *       ]
                     *     }
                     */
                    "application/json": {
                        /** @description The lookup results in input order, including repeated inputs. */
                        data: {
                            /** @description The original domain or URL supplied by the caller. */
                            input: string;
                            /** @description The normalized domain used for lookup. */
                            normalized: string;
                            /**
                             * @description Whether a store was found.
                             * @enum {string}
                             */
                            outcome: "found" | "not_found";
                            /** @description The matching store, or null on a miss. */
                            store: {
                                /**
                                 * @description The resource type.
                                 * @constant
                                 */
                                object: "store";
                                /** @description The opaque store identifier, which clients should treat as an uninterpreted string. */
                                id: string;
                                /** @description The primary domain of the store. */
                                domain: string;
                                /** @description The display name of the store. */
                                name: string | null;
                                /**
                                 * @description The observed storefront availability.
                                 * @enum {string}
                                 */
                                status: "open" | "closed" | "password_protected";
                                /** @description The absolute storefront URL (https:// or http://), or null. */
                                url: string | null;
                                /** @description The other observed domains belonging to the same Shopify shop. */
                                other_domains: string[];
                                /** @description The store subdomain on myshopify.com. */
                                myshopify_domain: string | null;
                                /** @description The Shopify numeric shop identifier encoded as decimal digits. */
                                shopify_shop_id: string | null;
                                /** @description The description of the store. */
                                description: string | null;
                                /** @description The URL of the store logo. */
                                logo_url: string | null;
                                /** @description The top-level Shopify store taxonomy category. */
                                category: string | null;
                                /** @description The Shopify store taxonomy subcategory. */
                                subcategory: string | null;
                                /** @description The UTC time when Shoplist first recorded the store facts. */
                                first_recorded_at: string | null;
                                /** @description The UTC time when Shoplist last checked the storefront for apps. */
                                last_checked_at: string | null;
                                /** @description The store location, currency, and shipping destinations. */
                                location?: {
                                    /** @description The store country as an uppercase ISO 3166-1 alpha-2 code. */
                                    country: string | null;
                                    /** @description The state or province of the store. */
                                    state: string | null;
                                    /** @description The city of the store. */
                                    city: string | null;
                                    /** @description The store currency as an uppercase ISO 4217 code. */
                                    currency: string | null;
                                    /** @description The countries the store ships to as uppercase ISO 3166-1 alpha-2 codes. */
                                    ships_to_countries: string[];
                                };
                                /** @description The company facts associated with the store. */
                                company?: {
                                    /** @description The estimated company headcount. */
                                    employees: {
                                        /** @description The estimated headcount as a number of employees. */
                                        count: number | null;
                                        /** @description The lower bound of the headcount range in employees. */
                                        min: number | null;
                                        /** @description The upper bound of the headcount range in employees. */
                                        max: number | null;
                                        /** @description The display label for the headcount estimate. */
                                        label: string;
                                    } | null;
                                    /** @description The estimated company revenue range per year. */
                                    estimated_annual_revenue: {
                                        /** @description The display label for the annual revenue range. */
                                        label: string;
                                        /** @description The inclusive lower bound of estimated annual revenue in whole USD. */
                                        min_usd: number;
                                        /** @description The exclusive upper bound of estimated annual revenue in whole USD, with null for an open-ended range. */
                                        max_usd: number | null;
                                    } | null;
                                    /** @description The four-digit calendar year when the company was founded. */
                                    founded_year: number | null;
                                    /** @description The company location formatted as city, region, and country where available. */
                                    address: string | null;
                                    /** @description The description of the company. */
                                    description: string | null;
                                    /** @description The number of followers on the company LinkedIn profile. */
                                    linkedin_followers: number | null;
                                    /** @description The name of the agency matched to the store. */
                                    built_by_agency: string | null;
                                    /** @description The recorded company funding totals and latest round. */
                                    funding: {
                                        /** @description The total funding raised in whole USD. */
                                        total_usd: number | null;
                                        /** @description The type of the most recent recorded funding round. */
                                        latest_round: string | null;
                                        /** @description The amount raised in the latest recorded funding round in whole USD. */
                                        latest_amount_usd: number | null;
                                        /** @description The calendar date of the latest recorded funding round. */
                                        latest_on: string | null;
                                    } | null;
                                };
                                /** @description The relative traffic, ranking, and device mix of the store. */
                                traffic?: {
                                    /** @description The relative traffic score on an integer scale from 1 to 10. */
                                    score: number | null;
                                    /** @description The current Chrome UX Report traffic rank tier label, such as Top 10k. */
                                    rank_tier: string | null;
                                    /** @description The Chrome UX Report traffic rank tier label from one year earlier. */
                                    rank_tier_year_ago: string | null;
                                    /** @description The direction of change in the Chrome UX Report traffic ranking. */
                                    rank_trend: string | null;
                                    /** @description The latest Chrome UX Report profile month in YYYY-MM format. */
                                    rank_month: string | null;
                                    /** @description The ranked traffic markets in source order as uppercase ISO 3166-1 alpha-2 codes. */
                                    ranked_market_countries: string[];
                                    /** @description The fraction of Chrome UX Report visits from phones, on a scale from 0 to 1. */
                                    mobile_visit_share: number | null;
                                };
                                /** @description The currently installed apps detected on the store. */
                                apps?: {
                                    /** @description The total number of currently installed apps detected on the store. */
                                    total: number;
                                    /** @description The number of app records in items. */
                                    returned: number;
                                    /** @description Whether total exceeds the number of returned app records. */
                                    truncated: boolean;
                                    /** @description The returned records for currently installed apps. */
                                    items: {
                                        /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                                        id: string;
                                        /** @description The Shopify App Store listing handle. */
                                        handle: string | null;
                                        /** @description The display name of the Shopify app. */
                                        name: string;
                                        /** @description The primary Shopify App Store category. */
                                        category: string | null;
                                        /** @description The display name of the developer. */
                                        developer: string | null;
                                        /** @description When Shoplist first detected this app on the store. It is not an install date. */
                                        first_detected_at: string | null;
                                        /**
                                         * @description Whether the app is currently detected on the store.
                                         * @constant
                                         */
                                        currently_installed: true;
                                    }[];
                                };
                                /** @description The public business contact channels for the store. */
                                contact_channels?: {
                                    /** @description The primary public business email address for the store. */
                                    primary_email: string | null;
                                    /** @description The public business email addresses for the store. */
                                    emails: string[];
                                    /** @description The primary public business phone number for the store. */
                                    primary_phone: string | null;
                                    /** @description The public business phone numbers for the store. */
                                    phones: string[];
                                    /** @description The UTC time when the business contact channels were checked. */
                                    checked_at: string | null;
                                };
                                /** @description The observed social profiles of the store. */
                                social?: {
                                    /** @description The URL of the store Instagram profile. */
                                    instagram_url: string | null;
                                    /** @description The number of followers on the store Instagram profile. */
                                    instagram_followers: number | null;
                                    /** @description The URL of the store Facebook page. */
                                    facebook_url: string | null;
                                    /** @description The URL of the store TikTok profile. */
                                    tiktok_url: string | null;
                                    /** @description The URL of the store X profile. */
                                    x_url: string | null;
                                    /** @description The URL of the store YouTube channel. */
                                    youtube_url: string | null;
                                    /** @description The URL of the store Pinterest profile. */
                                    pinterest_url: string | null;
                                    /** @description The URL of the store LinkedIn page. */
                                    linkedin_url: string | null;
                                };
                                /** @description The observed Shopify storefront, checkout, catalog, and performance facts. */
                                storefront?: {
                                    /** @description Whether Shopify Plus was detected on the store, with null when unconfirmed. */
                                    shopify_plus: true | null;
                                    /** @description The detected storefront implementation type. */
                                    storefront_type: string | null;
                                    /** @description The current Shopify theme observed on the store. */
                                    theme: {
                                        /** @description The observed Shopify theme name. */
                                        name: string | null;
                                        /** @description The observed Shopify theme version. */
                                        version: string | null;
                                        /** @description Whether the matched theme is a paid theme. */
                                        is_paid: boolean | null;
                                    } | null;
                                    /** @description The payment methods observed at checkout. */
                                    payment_methods: string[];
                                    /** @description The accepted payment card brands observed at checkout. */
                                    accepted_cards: string[];
                                    /** @description Whether the store offers Shop Pay Installments. */
                                    shop_pay_installments: boolean | null;
                                    /** @description The names of apps observed in checkout. */
                                    checkout_apps: string[];
                                    /** @description The number of products observed in the store catalog. */
                                    product_count: number | null;
                                    /** @description The number of collections observed in the store catalog. */
                                    collection_count: number | null;
                                    /** @description The observed Core Web Vitals assessment and measurements. */
                                    core_web_vitals: {
                                        /**
                                         * @description Whether the store passes the Core Web Vitals assessment.
                                         * @enum {string}
                                         */
                                        status: "pass" | "fail";
                                        /** @description The 75th-percentile Largest Contentful Paint in milliseconds. */
                                        lcp_ms: number | null;
                                        /** @description The 75th-percentile Interaction to Next Paint in milliseconds. */
                                        inp_ms: number | null;
                                        /** @description The 75th-percentile Cumulative Layout Shift as a unitless score. */
                                        cls: number | null;
                                    } | null;
                                };
                            } | null;
                        }[];
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required / Allowance exceeded / Insufficient credits / Spending cap exceeded */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "allowance_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#allowance_exceeded";
                        /** @constant */
                        title?: "Allowance exceeded";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_credits";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_credits";
                        /** @constant */
                        title?: "Insufficient credits";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "spending_cap_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#spending_cap_exceeded";
                        /** @constant */
                        title?: "Spending cap exceeded";
                        /** @constant */
                        status?: 402;
                    });
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Request in progress */
            409: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_in_progress";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_in_progress";
                        /** @constant */
                        title?: "Request in progress";
                        /** @constant */
                        status?: 409;
                    };
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Idempotency key reused */
            422: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_key_reused";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_key_reused";
                        /** @constant */
                        title?: "Idempotency key reused";
                        /** @constant */
                        status?: 422;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    countStores: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "filters": {
                 *         "countries": [
                 *           "US"
                 *         ]
                 *       }
                 *     }
                 */
                "application/json": {
                    /** @description The filters that stores must match. */
                    filters: {
                        /**
                         * @description Match stores with at least one of these Shoplist app IDs.
                         * @default []
                         */
                        apps_any?: string[];
                        /**
                         * @description Match stores with every one of these Shoplist app IDs.
                         * @default []
                         */
                        apps_all?: string[];
                        /**
                         * @description Exclude stores with any of these Shoplist app IDs.
                         * @default []
                         */
                        apps_none?: string[];
                        /**
                         * @description Match stores based in one of these country codes.
                         * @default []
                         */
                        countries?: string[];
                        /**
                         * @description Match stores in one of these category IDs.
                         * @default []
                         */
                        categories?: string[];
                        /**
                         * @description Match stores in one of these traffic tier labels.
                         * @default []
                         */
                        traffic_tiers?: string[];
                        /**
                         * @description Match stores by estimated monthly visits, from Chrome popularity data. Stores without an estimate never match.
                         * @default []
                         */
                        monthly_visit_ranges?: ("Under 50K" | "50K–200K" | "200K–1M" | "1M–5M" | "5M–20M" | "20M+")[];
                        /**
                         * @description Match stores by the estimated headcount of the company behind them. Most stores have no estimate, and those never match.
                         * @default []
                         */
                        employee_ranges?: ("1–10" | "11–50" | "51–200" | "201–500" | "501–1,000" | "1,001–5,000" | "5,001–10,000" | "10,001+")[];
                        /**
                         * @description Match stores whose real Chrome visitors have a good (passes) or poor (fails) experience on all of Google's Core Web Vitals. Stores Google has no measurement for never match.
                         * @default []
                         */
                        core_web_vitals?: ("passes" | "fails")[];
                        /**
                         * @description Match stores by how long the main content takes to appear for real Chrome visitors (Largest Contentful Paint). Stores Google has no measurement for never match.
                         * @default []
                         */
                        loading_times?: ("Up to 1 s" | "1.1–1.5 s" | "1.6–2.5 s" | "2.6–4 s" | "Over 4 s")[];
                        /**
                         * @description Match stores by how quickly the page reacts to a tap or click for real Chrome visitors (Interaction to Next Paint). Stores Google has no measurement for never match.
                         * @default []
                         */
                        tap_response_times?: ("Up to 100 ms" | "125–200 ms" | "225–500 ms" | "Over 500 ms")[];
                        /**
                         * @description Match stores by how much the page jumps around while it loads for real Chrome visitors (Cumulative Layout Shift). Stores Google has no measurement for never match.
                         * @default []
                         */
                        layout_shifts?: ("0" | "0.05–0.1" | "0.15–0.25" | "Over 0.25")[];
                        /**
                         * @description Match stores by how well AI shopping assistants can read the store, 0 to 100. Stores we have not scored yet never match.
                         * @default []
                         */
                        ai_readiness_scores?: ("80–100" | "60–79" | "40–59" | "Under 40")[];
                        /**
                         * @description Match stores missing any of these things AI shopping assistants look for. Stores we have not scored yet never match.
                         * @default []
                         */
                        ai_readiness_gaps?: ("Product data" | "Price data" | "Stock data" | "Brand data" | "Barcodes (GTIN)" | "Review ratings" | "Shipping & returns" | "Price in the HTML" | "Text in the HTML" | "One main heading" | "Main content tag" | "Meta description" | "Image alt text" | "Button names" | "Organization data" | "Agent payments" | "Returns answer")[];
                        /**
                         * @description Match stores using one of these theme IDs.
                         * @default []
                         */
                        themes?: string[];
                        /**
                         * @description Match stores using one of these currency codes.
                         * @default []
                         */
                        currencies?: string[];
                        /**
                         * @description Match stores that ship to any of these country codes.
                         * @default []
                         */
                        ships_to?: string[];
                        /**
                         * @description Match stores that accept any of these card brands.
                         * @default []
                         */
                        accepted_cards?: string[];
                        /** @description Filter stores by whether they offer Shop Pay Installments. */
                        shop_pay_installments?: boolean | null;
                        /**
                         * @description Only match Shopify Plus stores.
                         * @default false
                         */
                        shopify_plus_only?: boolean;
                        /**
                         * @description Match stores in one of these product count ranges.
                         * @default []
                         */
                        product_ranges?: string[];
                        /**
                         * @description Require a public business email address.
                         * @default false
                         */
                        require_email?: boolean;
                        /**
                         * @description Require a public business phone number.
                         * @default false
                         */
                        require_phone?: boolean;
                        /**
                         * @description Include stores marked as closed.
                         * @default false
                         */
                        include_closed?: boolean;
                        /**
                         * @description Include stores marked as password-protected.
                         * @default false
                         */
                        include_password_protected?: boolean;
                    };
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "count": 42,
                     *         "counted_at": "2026-12-01T12:00:00Z"
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /** @description The number of matching store records. */
                            count: number;
                            /**
                             * Format: date-time
                             * @description The UTC time when the count was completed.
                             */
                            counted_at: string;
                        };
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    searchStores: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "filters": {
                 *         "countries": [
                 *           "US"
                 *         ]
                 *       },
                 *       "include": [
                 *         "location",
                 *         "apps"
                 *       ],
                 *       "sort": "id",
                 *       "limit": 25
                 *     }
                 */
                "application/json": {
                    /**
                     * @description The maximum number of resources to return, from 1 to 100.
                     * @default 25
                     */
                    limit?: number;
                    /** @description The opaque cursor returned by the preceding page. */
                    cursor?: string;
                    /** @description The filters that stores must match. */
                    filters: {
                        /**
                         * @description Match stores with at least one of these Shoplist app IDs.
                         * @default []
                         */
                        apps_any?: string[];
                        /**
                         * @description Match stores with every one of these Shoplist app IDs.
                         * @default []
                         */
                        apps_all?: string[];
                        /**
                         * @description Exclude stores with any of these Shoplist app IDs.
                         * @default []
                         */
                        apps_none?: string[];
                        /**
                         * @description Match stores based in one of these country codes.
                         * @default []
                         */
                        countries?: string[];
                        /**
                         * @description Match stores in one of these category IDs.
                         * @default []
                         */
                        categories?: string[];
                        /**
                         * @description Match stores in one of these traffic tier labels.
                         * @default []
                         */
                        traffic_tiers?: string[];
                        /**
                         * @description Match stores by estimated monthly visits, from Chrome popularity data. Stores without an estimate never match.
                         * @default []
                         */
                        monthly_visit_ranges?: ("Under 50K" | "50K–200K" | "200K–1M" | "1M–5M" | "5M–20M" | "20M+")[];
                        /**
                         * @description Match stores by the estimated headcount of the company behind them. Most stores have no estimate, and those never match.
                         * @default []
                         */
                        employee_ranges?: ("1–10" | "11–50" | "51–200" | "201–500" | "501–1,000" | "1,001–5,000" | "5,001–10,000" | "10,001+")[];
                        /**
                         * @description Match stores whose real Chrome visitors have a good (passes) or poor (fails) experience on all of Google's Core Web Vitals. Stores Google has no measurement for never match.
                         * @default []
                         */
                        core_web_vitals?: ("passes" | "fails")[];
                        /**
                         * @description Match stores by how long the main content takes to appear for real Chrome visitors (Largest Contentful Paint). Stores Google has no measurement for never match.
                         * @default []
                         */
                        loading_times?: ("Up to 1 s" | "1.1–1.5 s" | "1.6–2.5 s" | "2.6–4 s" | "Over 4 s")[];
                        /**
                         * @description Match stores by how quickly the page reacts to a tap or click for real Chrome visitors (Interaction to Next Paint). Stores Google has no measurement for never match.
                         * @default []
                         */
                        tap_response_times?: ("Up to 100 ms" | "125–200 ms" | "225–500 ms" | "Over 500 ms")[];
                        /**
                         * @description Match stores by how much the page jumps around while it loads for real Chrome visitors (Cumulative Layout Shift). Stores Google has no measurement for never match.
                         * @default []
                         */
                        layout_shifts?: ("0" | "0.05–0.1" | "0.15–0.25" | "Over 0.25")[];
                        /**
                         * @description Match stores by how well AI shopping assistants can read the store, 0 to 100. Stores we have not scored yet never match.
                         * @default []
                         */
                        ai_readiness_scores?: ("80–100" | "60–79" | "40–59" | "Under 40")[];
                        /**
                         * @description Match stores missing any of these things AI shopping assistants look for. Stores we have not scored yet never match.
                         * @default []
                         */
                        ai_readiness_gaps?: ("Product data" | "Price data" | "Stock data" | "Brand data" | "Barcodes (GTIN)" | "Review ratings" | "Shipping & returns" | "Price in the HTML" | "Text in the HTML" | "One main heading" | "Main content tag" | "Meta description" | "Image alt text" | "Button names" | "Organization data" | "Agent payments" | "Returns answer")[];
                        /**
                         * @description Match stores using one of these theme IDs.
                         * @default []
                         */
                        themes?: string[];
                        /**
                         * @description Match stores using one of these currency codes.
                         * @default []
                         */
                        currencies?: string[];
                        /**
                         * @description Match stores that ship to any of these country codes.
                         * @default []
                         */
                        ships_to?: string[];
                        /**
                         * @description Match stores that accept any of these card brands.
                         * @default []
                         */
                        accepted_cards?: string[];
                        /** @description Filter stores by whether they offer Shop Pay Installments. */
                        shop_pay_installments?: boolean | null;
                        /**
                         * @description Only match Shopify Plus stores.
                         * @default false
                         */
                        shopify_plus_only?: boolean;
                        /**
                         * @description Match stores in one of these product count ranges.
                         * @default []
                         */
                        product_ranges?: string[];
                        /**
                         * @description Require a public business email address.
                         * @default false
                         */
                        require_email?: boolean;
                        /**
                         * @description Require a public business phone number.
                         * @default false
                         */
                        require_phone?: boolean;
                        /**
                         * @description Include stores marked as closed.
                         * @default false
                         */
                        include_closed?: boolean;
                        /**
                         * @description Include stores marked as password-protected.
                         * @default false
                         */
                        include_password_protected?: boolean;
                    };
                    /**
                     * @description The groups to include, with the default groups used when omitted.
                     * @default [
                     *       "location",
                     *       "company",
                     *       "traffic",
                     *       "apps"
                     *     ]
                     */
                    include?: ("location" | "company" | "traffic" | "apps" | "contact_channels" | "social" | "storefront")[];
                    /**
                     * @description Use top for best stores first, newest for most recently recorded first, or id for a stable walk in store ID order.
                     * @default top
                     * @enum {string}
                     */
                    sort?: "top" | "newest" | "id";
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": [
                     *         {
                     *           "object": "store",
                     *           "id": "32e4d994-807a-4d54-912b-4762d452bd12",
                     *           "domain": "shop.example",
                     *           "name": "Example Shop",
                     *           "status": "open",
                     *           "url": "https://shop.example",
                     *           "other_domains": [],
                     *           "myshopify_domain": "example-shop.myshopify.com",
                     *           "shopify_shop_id": "123456789",
                     *           "description": null,
                     *           "logo_url": null,
                     *           "category": null,
                     *           "subcategory": null,
                     *           "first_recorded_at": "2026-10-01T12:00:00Z",
                     *           "last_checked_at": "2026-12-01T12:00:00Z",
                     *           "location": {
                     *             "country": "US",
                     *             "state": null,
                     *             "city": null,
                     *             "currency": "USD",
                     *             "ships_to_countries": [
                     *               "US",
                     *               "CA"
                     *             ]
                     *           },
                     *           "apps": {
                     *             "total": 1,
                     *             "returned": 1,
                     *             "truncated": false,
                     *             "items": [
                     *               {
                     *                 "id": "c7d45447-7446-4eb8-9af6-b62c0bfdc3ed",
                     *                 "handle": "example-app",
                     *                 "name": "Example App",
                     *                 "category": null,
                     *                 "developer": "Example Developer",
                     *                 "first_detected_at": "2026-11-01T12:00:00Z",
                     *                 "currently_installed": true
                     *               }
                     *             ]
                     *           }
                     *         }
                     *       ],
                     *       "has_more": false,
                     *       "next_cursor": null
                     *     }
                     */
                    "application/json": {
                        /** @description The resources on this page. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "store";
                            /** @description The opaque store identifier, which clients should treat as an uninterpreted string. */
                            id: string;
                            /** @description The primary domain of the store. */
                            domain: string;
                            /** @description The display name of the store. */
                            name: string | null;
                            /**
                             * @description The observed storefront availability.
                             * @enum {string}
                             */
                            status: "open" | "closed" | "password_protected";
                            /** @description The absolute storefront URL (https:// or http://), or null. */
                            url: string | null;
                            /** @description The other observed domains belonging to the same Shopify shop. */
                            other_domains: string[];
                            /** @description The store subdomain on myshopify.com. */
                            myshopify_domain: string | null;
                            /** @description The Shopify numeric shop identifier encoded as decimal digits. */
                            shopify_shop_id: string | null;
                            /** @description The description of the store. */
                            description: string | null;
                            /** @description The URL of the store logo. */
                            logo_url: string | null;
                            /** @description The top-level Shopify store taxonomy category. */
                            category: string | null;
                            /** @description The Shopify store taxonomy subcategory. */
                            subcategory: string | null;
                            /** @description The UTC time when Shoplist first recorded the store facts. */
                            first_recorded_at: string | null;
                            /** @description The UTC time when Shoplist last checked the storefront for apps. */
                            last_checked_at: string | null;
                            /** @description The store location, currency, and shipping destinations. */
                            location?: {
                                /** @description The store country as an uppercase ISO 3166-1 alpha-2 code. */
                                country: string | null;
                                /** @description The state or province of the store. */
                                state: string | null;
                                /** @description The city of the store. */
                                city: string | null;
                                /** @description The store currency as an uppercase ISO 4217 code. */
                                currency: string | null;
                                /** @description The countries the store ships to as uppercase ISO 3166-1 alpha-2 codes. */
                                ships_to_countries: string[];
                            };
                            /** @description The company facts associated with the store. */
                            company?: {
                                /** @description The estimated company headcount. */
                                employees: {
                                    /** @description The estimated headcount as a number of employees. */
                                    count: number | null;
                                    /** @description The lower bound of the headcount range in employees. */
                                    min: number | null;
                                    /** @description The upper bound of the headcount range in employees. */
                                    max: number | null;
                                    /** @description The display label for the headcount estimate. */
                                    label: string;
                                } | null;
                                /** @description The estimated company revenue range per year. */
                                estimated_annual_revenue: {
                                    /** @description The display label for the annual revenue range. */
                                    label: string;
                                    /** @description The inclusive lower bound of estimated annual revenue in whole USD. */
                                    min_usd: number;
                                    /** @description The exclusive upper bound of estimated annual revenue in whole USD, with null for an open-ended range. */
                                    max_usd: number | null;
                                } | null;
                                /** @description The four-digit calendar year when the company was founded. */
                                founded_year: number | null;
                                /** @description The company location formatted as city, region, and country where available. */
                                address: string | null;
                                /** @description The description of the company. */
                                description: string | null;
                                /** @description The number of followers on the company LinkedIn profile. */
                                linkedin_followers: number | null;
                                /** @description The name of the agency matched to the store. */
                                built_by_agency: string | null;
                                /** @description The recorded company funding totals and latest round. */
                                funding: {
                                    /** @description The total funding raised in whole USD. */
                                    total_usd: number | null;
                                    /** @description The type of the most recent recorded funding round. */
                                    latest_round: string | null;
                                    /** @description The amount raised in the latest recorded funding round in whole USD. */
                                    latest_amount_usd: number | null;
                                    /** @description The calendar date of the latest recorded funding round. */
                                    latest_on: string | null;
                                } | null;
                            };
                            /** @description The relative traffic, ranking, and device mix of the store. */
                            traffic?: {
                                /** @description The relative traffic score on an integer scale from 1 to 10. */
                                score: number | null;
                                /** @description The current Chrome UX Report traffic rank tier label, such as Top 10k. */
                                rank_tier: string | null;
                                /** @description The Chrome UX Report traffic rank tier label from one year earlier. */
                                rank_tier_year_ago: string | null;
                                /** @description The direction of change in the Chrome UX Report traffic ranking. */
                                rank_trend: string | null;
                                /** @description The latest Chrome UX Report profile month in YYYY-MM format. */
                                rank_month: string | null;
                                /** @description The ranked traffic markets in source order as uppercase ISO 3166-1 alpha-2 codes. */
                                ranked_market_countries: string[];
                                /** @description The fraction of Chrome UX Report visits from phones, on a scale from 0 to 1. */
                                mobile_visit_share: number | null;
                            };
                            /** @description The currently installed apps detected on the store. */
                            apps?: {
                                /** @description The total number of currently installed apps detected on the store. */
                                total: number;
                                /** @description The number of app records in items. */
                                returned: number;
                                /** @description Whether total exceeds the number of returned app records. */
                                truncated: boolean;
                                /** @description The returned records for currently installed apps. */
                                items: {
                                    /** @description The opaque app identifier, which clients should treat as an uninterpreted string. */
                                    id: string;
                                    /** @description The Shopify App Store listing handle. */
                                    handle: string | null;
                                    /** @description The display name of the Shopify app. */
                                    name: string;
                                    /** @description The primary Shopify App Store category. */
                                    category: string | null;
                                    /** @description The display name of the developer. */
                                    developer: string | null;
                                    /** @description When Shoplist first detected this app on the store. It is not an install date. */
                                    first_detected_at: string | null;
                                    /**
                                     * @description Whether the app is currently detected on the store.
                                     * @constant
                                     */
                                    currently_installed: true;
                                }[];
                            };
                            /** @description The public business contact channels for the store. */
                            contact_channels?: {
                                /** @description The primary public business email address for the store. */
                                primary_email: string | null;
                                /** @description The public business email addresses for the store. */
                                emails: string[];
                                /** @description The primary public business phone number for the store. */
                                primary_phone: string | null;
                                /** @description The public business phone numbers for the store. */
                                phones: string[];
                                /** @description The UTC time when the business contact channels were checked. */
                                checked_at: string | null;
                            };
                            /** @description The observed social profiles of the store. */
                            social?: {
                                /** @description The URL of the store Instagram profile. */
                                instagram_url: string | null;
                                /** @description The number of followers on the store Instagram profile. */
                                instagram_followers: number | null;
                                /** @description The URL of the store Facebook page. */
                                facebook_url: string | null;
                                /** @description The URL of the store TikTok profile. */
                                tiktok_url: string | null;
                                /** @description The URL of the store X profile. */
                                x_url: string | null;
                                /** @description The URL of the store YouTube channel. */
                                youtube_url: string | null;
                                /** @description The URL of the store Pinterest profile. */
                                pinterest_url: string | null;
                                /** @description The URL of the store LinkedIn page. */
                                linkedin_url: string | null;
                            };
                            /** @description The observed Shopify storefront, checkout, catalog, and performance facts. */
                            storefront?: {
                                /** @description Whether Shopify Plus was detected on the store, with null when unconfirmed. */
                                shopify_plus: true | null;
                                /** @description The detected storefront implementation type. */
                                storefront_type: string | null;
                                /** @description The current Shopify theme observed on the store. */
                                theme: {
                                    /** @description The observed Shopify theme name. */
                                    name: string | null;
                                    /** @description The observed Shopify theme version. */
                                    version: string | null;
                                    /** @description Whether the matched theme is a paid theme. */
                                    is_paid: boolean | null;
                                } | null;
                                /** @description The payment methods observed at checkout. */
                                payment_methods: string[];
                                /** @description The accepted payment card brands observed at checkout. */
                                accepted_cards: string[];
                                /** @description Whether the store offers Shop Pay Installments. */
                                shop_pay_installments: boolean | null;
                                /** @description The names of apps observed in checkout. */
                                checkout_apps: string[];
                                /** @description The number of products observed in the store catalog. */
                                product_count: number | null;
                                /** @description The number of collections observed in the store catalog. */
                                collection_count: number | null;
                                /** @description The observed Core Web Vitals assessment and measurements. */
                                core_web_vitals: {
                                    /**
                                     * @description Whether the store passes the Core Web Vitals assessment.
                                     * @enum {string}
                                     */
                                    status: "pass" | "fail";
                                    /** @description The 75th-percentile Largest Contentful Paint in milliseconds. */
                                    lcp_ms: number | null;
                                    /** @description The 75th-percentile Interaction to Next Paint in milliseconds. */
                                    inp_ms: number | null;
                                    /** @description The 75th-percentile Cumulative Layout Shift as a unitless score. */
                                    cls: number | null;
                                } | null;
                            };
                        }[];
                        /** @description Whether additional results are available. */
                        has_more: boolean;
                        /** @description The opaque cursor for the next page, or null at the end. */
                        next_cursor: string | null;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required / Allowance exceeded / Insufficient credits / Spending cap exceeded */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "allowance_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#allowance_exceeded";
                        /** @constant */
                        title?: "Allowance exceeded";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_credits";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_credits";
                        /** @constant */
                        title?: "Insufficient credits";
                        /** @constant */
                        status?: 402;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "spending_cap_exceeded";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#spending_cap_exceeded";
                        /** @constant */
                        title?: "Spending cap exceeded";
                        /** @constant */
                        status?: 402;
                    });
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Request in progress */
            409: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_in_progress";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_in_progress";
                        /** @constant */
                        title?: "Request in progress";
                        /** @constant */
                        status?: 409;
                    };
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Idempotency key reused */
            422: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_key_reused";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_key_reused";
                        /** @constant */
                        title?: "Idempotency key reused";
                        /** @constant */
                        status?: 422;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    createTile: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "play_id": "shoplist-to-company",
                 *       "target": {
                 *         "kind": "company",
                 *         "id": "b35bb519-9b3f-4682-a217-b3efbb2412ee"
                 *       },
                 *       "run_profile": "balanced",
                 *       "publish": false
                 *     }
                 */
                "application/json": {
                    play_id: string;
                    target: {
                        /** @enum {string} */
                        kind: "brand" | "app_developer" | "company";
                        /** Format: uuid */
                        id: string;
                        domain?: string | null;
                    } | {
                        /** @constant */
                        kind: "external";
                        domain: string;
                    };
                    /** Format: uuid */
                    seller_profile_id?: string;
                    /** @enum {string} */
                    run_profile?: "scripted" | "balanced" | "v1_crutch" | "whale";
                    publish?: boolean;
                };
            };
        };
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "object": "tile_job",
                     *         "id": "5f0c6a8e-3b7d-5c41-9a2e-6d1b8f4c2a91",
                     *         "status": "pending",
                     *         "play_id": "shoplist-to-company",
                     *         "run_profile": "balanced",
                     *         "total_cost_cents": 0,
                     *         "tile_id": null,
                     *         "tile_url": null,
                     *         "error": null,
                     *         "created_at": "2026-12-08T12:00:00.000Z",
                     *         "completed_at": null
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /** @constant */
                            object: "tile_job";
                            /** Format: uuid */
                            id: string;
                            /** @enum {string} */
                            status: "pending" | "running" | "ok" | "failed";
                            play_id: string;
                            run_profile: string;
                            total_cost_cents: number;
                            tile_id: string | null;
                            tile_url: string | null;
                            error: string | null;
                            created_at: string;
                            completed_at: string | null;
                        };
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Request in progress */
            409: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_in_progress";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_in_progress";
                        /** @constant */
                        title?: "Request in progress";
                        /** @constant */
                        status?: 409;
                    };
                };
            };
            /** @description Payload too large */
            413: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "payload_too_large";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#payload_too_large";
                        /** @constant */
                        title?: "Payload too large";
                        /** @constant */
                        status?: 413;
                    };
                };
            };
            /** @description Idempotency key reused */
            422: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "idempotency_key_reused";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#idempotency_key_reused";
                        /** @constant */
                        title?: "Idempotency key reused";
                        /** @constant */
                        status?: 422;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    getTileJob: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "object": "tile_job",
                     *         "id": "5f0c6a8e-3b7d-5c41-9a2e-6d1b8f4c2a91",
                     *         "status": "ok",
                     *         "play_id": "shoplist-to-company",
                     *         "run_profile": "balanced",
                     *         "total_cost_cents": 0,
                     *         "tile_id": "384e83cc-fcce-4641-89ba-ae7450cc485b",
                     *         "tile_url": "https://shoplist.co/t/nodus-works-0G9CtUyIr1N8F7_FX661qQ",
                     *         "error": null,
                     *         "created_at": "2026-12-08T12:00:00.000Z",
                     *         "completed_at": "2026-12-08T12:00:08.000Z"
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /** @constant */
                            object: "tile_job";
                            /** Format: uuid */
                            id: string;
                            /** @enum {string} */
                            status: "pending" | "running" | "ok" | "failed";
                            play_id: string;
                            run_profile: string;
                            total_cost_cents: number;
                            tile_id: string | null;
                            tile_url: string | null;
                            error: string | null;
                            created_at: string;
                            completed_at: string | null;
                        };
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    getTileDossier: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "object": "tile_dossier",
                     *         "id": "384e83cc-fcce-4641-89ba-ae7450cc485b",
                     *         "slug": "nodus-works-0G9CtUyIr1N8F7_FX661qQ",
                     *         "status": "published",
                     *         "play_id": "shoplist-to-company",
                     *         "play_version": "1.0",
                     *         "target_kind": "company",
                     *         "target_name": "Nodus Works",
                     *         "target_domain": "https://nodusworks.com/",
                     *         "as_of": "2026-12-08T12:00:00.000Z",
                     *         "tile_url": "https://shoplist.co/t/nodus-works-0G9CtUyIr1N8F7_FX661qQ",
                     *         "public_dossier": {
                     *           "schemaVersion": "dossier_v1",
                     *           "evidence": []
                     *         },
                     *         "touchpoints": {
                     *           "email1": {
                     *             "subject": "Lookalike Shopify brands for Nodus Works",
                     *             "body": "Sample draft."
                     *           }
                     *         },
                     *         "masked_contacts": [
                     *           {
                     *             "contactId": "66666666-6666-4666-8666-666666666666",
                     *             "maskedName": "Jane D.",
                     *             "role": "Founder",
                     *             "route": "named_person",
                     *             "source": "rds_company_people"
                     *           }
                     *         ],
                     *         "data_gaps": []
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /** @constant */
                            object: "tile_dossier";
                            /** Format: uuid */
                            id: string;
                            slug: string;
                            /** @enum {string} */
                            status: "draft" | "published" | "archived";
                            play_id: string;
                            play_version: string;
                            target_kind: string;
                            target_name: string;
                            target_domain: string | null;
                            as_of: string;
                            tile_url: string | null;
                            public_dossier: {
                                [key: string]: unknown;
                            };
                            touchpoints: {
                                [key: string]: unknown;
                            };
                            masked_contacts: {
                                contactId: string | null;
                                maskedName: string;
                                role: string | null;
                                route: string;
                                source: string;
                            }[];
                            data_gaps: string[];
                        };
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "invalid_request";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#invalid_request";
                        /** @constant */
                        title?: "Invalid request";
                        /** @constant */
                        status?: 400;
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description Plan required */
            402: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "plan_required";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#plan_required";
                        /** @constant */
                        title?: "Plan required";
                        /** @constant */
                        status?: 402;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    getUsage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /**
                             * @description The resource type.
                             * @constant
                             */
                            object: "usage";
                            /** @description The current billing period. */
                            period: {
                                /**
                                 * Format: date-time
                                 * @description The inclusive start of the billing period in UTC.
                                 */
                                start_at: string;
                                /**
                                 * Format: date-time
                                 * @description The exclusive end of the billing period in UTC.
                                 */
                                end_at: string;
                            };
                            /** @description The team’s unique-store allowance in the current period. */
                            unique_stores: {
                                /** @description The number of unique stores the plan allows per billing period. */
                                limit: number;
                                /** @description The number of unique stores charged in this period. */
                                used: number;
                                /** @description The number of additional unique stores available in this period. */
                                remaining: number;
                            };
                        };
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "not_found";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#not_found";
                        /** @constant */
                        title?: "Not found";
                        /** @constant */
                        status?: 404;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
    getTaxonomy: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "data": {
                     *         "countries": [
                     *           {
                     *             "value": "US",
                     *             "label": "United States",
                     *             "stores": 42
                     *           }
                     *         ],
                     *         "categories": [],
                     *         "traffic_tiers": [],
                     *         "monthly_visit_ranges": [],
                     *         "employee_ranges": [],
                     *         "core_web_vitals": [],
                     *         "loading_times": [],
                     *         "tap_response_times": [],
                     *         "layout_shifts": [],
                     *         "ai_readiness_scores": [],
                     *         "ai_readiness_gaps": [],
                     *         "themes": [],
                     *         "currencies": [],
                     *         "ships_to": [],
                     *         "accepted_cards": [],
                     *         "product_ranges": [],
                     *         "generated_at": "2026-12-01T12:00:00Z"
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @description The requested resource. */
                        data: {
                            /** @description Store country options. */
                            countries: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Shopify store category options. */
                            categories: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Store traffic tier options. */
                            traffic_tiers: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Estimated monthly visit range options. */
                            monthly_visit_ranges: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Estimated company headcount range options. */
                            employee_ranges: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Options for whether a store passes Google Core Web Vitals. */
                            core_web_vitals: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Options for how long the main content takes to appear. */
                            loading_times: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Options for how quickly a store reacts to a tap or click. */
                            tap_response_times: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Options for how much a store page jumps around while it loads. */
                            layout_shifts: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Options for how well AI shopping assistants can read a store. */
                            ai_readiness_scores: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Options for what a store is missing for AI shopping assistants. */
                            ai_readiness_gaps: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Store theme options. */
                            themes: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Store currency options. */
                            currencies: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Shipping destination country options. */
                            ships_to: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Checkout card brand options. */
                            accepted_cards: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /** @description Store product count range options. */
                            product_ranges: {
                                /** @description The value to send in the corresponding filter. */
                                value: string;
                                /** @description The display label of the filter option. */
                                label: string;
                                /** @description The number of active stores with this value. */
                                stores: number;
                            }[];
                            /**
                             * Format: date-time
                             * @description The UTC time when the options were generated.
                             */
                            generated_at: string;
                        };
                    };
                };
            };
            /** @description Unauthenticated */
            401: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "unauthenticated";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#unauthenticated";
                        /** @constant */
                        title?: "Unauthenticated";
                        /** @constant */
                        status?: 401;
                    };
                };
            };
            /** @description API access suspended / Insufficient scope */
            403: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "api_access_suspended";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#api_access_suspended";
                        /** @constant */
                        title?: "API access suspended";
                        /** @constant */
                        status?: 403;
                    }) | (components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "insufficient_scope";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#insufficient_scope";
                        /** @constant */
                        title?: "Insufficient scope";
                        /** @constant */
                        status?: 403;
                    });
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "rate_limited";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#rate_limited";
                        /** @constant */
                        title?: "Rate limit exceeded";
                        /** @constant */
                        status?: 429;
                    };
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    "X-Request-Id": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "internal_error";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#internal_error";
                        /** @constant */
                        title?: "Internal error";
                        /** @constant */
                        status?: 500;
                    };
                };
            };
            /** @description Service unavailable */
            503: {
                headers: {
                    "X-Request-Id": string;
                    "RateLimit-Limit"?: number;
                    "RateLimit-Remaining"?: number;
                    /** @description Seconds until the rate limit resets. */
                    "RateLimit-Reset"?: number;
                    /** @description Seconds to wait before retrying. */
                    "Retry-After": number;
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["Problem"] & {
                        /** @constant */
                        code?: "service_unavailable";
                        /** @constant */
                        type?: "https://shoplist.co/docs/errors#service_unavailable";
                        /** @constant */
                        title?: "Service unavailable";
                        /** @constant */
                        status?: 503;
                    };
                };
            };
        };
    };
}
