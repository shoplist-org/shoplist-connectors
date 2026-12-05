/* exported shoplistBase64Url */
function shoplistBase64Url(value) {
    return value.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
