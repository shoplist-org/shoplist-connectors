import { defineApp, version as platformVersion } from 'zapier-platform-core';

import packageJson from '../package.json' with { type: 'json' };
import { countStores, enrichDomains, findApp, findStore, findStores } from './actions.js';
import { authentication } from './authentication.js';

// Zapier loads the app definition as the default export.
// eslint-disable-next-line import-x/no-default-export
export default defineApp({
    version: packageJson.version,
    platformVersion,
    authentication,
    searches: { findStores, findStore, findApp },
    creates: { enrichDomains, countStores },
});
