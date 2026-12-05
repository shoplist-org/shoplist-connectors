/* exported shoplistApiRequest */
function shoplistApiRequest(path, pairs) {
    const invalidPath =
        'Enter a relative Shoplist API path such as /taxonomy. Use Query parameters for the query string.';
    if (typeof path !== 'string' || !path.startsWith('/') || path.length > 500) {
        throw new Error(invalidPath);
    }
    const segments = path.slice(1).replace(/\/$/, '').split('/');
    for (const segment of segments) {
        if (!/^(?:[A-Za-z0-9._~!$&'()*+,;=:@-]|%[\da-fA-F]{2})+$/.test(segment)) throw new Error(invalidPath);
        const decoded = decodeURIComponent(segment);
        // eslint-disable-next-line no-control-regex
        if (decoded === '.' || decoded === '..' || /[\\/%\u0000-\u001f\u007f]/.test(decoded)) {
            throw new Error(invalidPath);
        }
    }

    const headers = {};
    for (const { key, value } of pairs ?? []) {
        const name = typeof key === 'string' ? key.toLowerCase() : '';
        if (!/^[a-z0-9!#$%&'*+.^_`|~-]+$/.test(name) || typeof value !== 'string' || /[\r\n]/.test(value)) {
            throw new Error('Enter a valid HTTP header name and a single-line value.');
        }
        // Base owns authentication and the request client owns routing and framing.
        if (
            [
                'authorization',
                'cookie',
                'host',
                'content-length',
                'transfer-encoding',
                'connection',
                'upgrade',
                'forwarded',
                '__proto__',
                'constructor',
                'prototype',
            ].includes(name) ||
            /^(proxy-|x-forwarded-)/.test(name)
        ) {
            throw new Error('Use the Shoplist connection for authentication and leave routing headers unset.');
        }
        headers[name] = value;
    }
    return { path, headers };
}
