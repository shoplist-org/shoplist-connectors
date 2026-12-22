import { defineApp, version as platformVersion } from 'zapier-platform-core';

import packageJson from '../package.json' with { type: 'json' };
import {
    countStores,
    enrichDomains,
    findApp,
    findAppStores,
    findContacts,
    findStore,
    findStores,
    listApps,
    listCategories,
    listContacts,
    listCountries,
    listTrafficTiers,
    revealContacts,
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
        listContacts,
    }),
    searches: withExplicitInputCleaning({ findStores, findStore, findApp, findContacts, findAppStores }),
    creates: withExplicitInputCleaning({ enrichDomains, countStores, revealContacts }),
});
