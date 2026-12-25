export const partnerOAuth = {
    issuer: 'https://app.shoplist.co/api/auth',
    authorizeUrl: 'https://app.shoplist.co/api/auth/oauth2/authorize',
    tokenUrl: 'https://app.shoplist.co/api/auth/oauth2/token',
    resource: 'https://api.shoplist.co/v1',
    scopes: ['offline_access', 'stores:read', 'apps:read', 'lists:read', 'contacts:search', 'contacts:reveal'],
    scopesByAction: {
        searchStores: ['stores:read'],
        getStore: ['stores:read'],
        enrichStores: ['stores:read'],
        countStores: ['stores:read'],
        getApp: ['apps:read'],
        searchContacts: ['contacts:search'],
        revealContacts: ['contacts:reveal'],
        listAppStores: ['stores:read'],
        listLists: ['lists:read'],
        listListStores: ['lists:read'],
    },
} as const;
