import { defineApp, version as platformVersion } from 'zapier-platform-core';

import packageJson from '../package.json' with { type: 'json' };
import {
    countStores,
    enrichDomains,
    findApp,
    findAppStores,
    findStore,
    findStores,
    listApps,
    listCategories,
    listCountries,
    listLists,
    listTrafficTiers,
    newListStore,
} from './actions.js';
import { authentication } from './authentication.js';
import { withExplicitInputCleaning } from './clean-input.js';

// Zapier loads the app definition as the default export.
// eslint-disable-next-line import-x/no-default-export
export default defineApp({
    version: packageJson.version,
    platformVersion,
    authentication,
    triggers: withExplicitInputCleaning({
        listCountries,
        listCategories,
        listTrafficTiers,
        listApps,
        listLists,
        newListStore,
    }),
    searches: withExplicitInputCleaning({ findStores, findStore, findApp, findAppStores }),
    creates: withExplicitInputCleaning({ enrichDomains, countStores }),
});
