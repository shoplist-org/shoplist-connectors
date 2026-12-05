/* exported parseShoplistDates */
function parseShoplistDates(bundle, paths) {
    function parseAt(value, path, index) {
        if (value == null) return value;
        if (index === path.length) return new Date(value);

        const key = path[index];
        if (key === '*') return value.map((item) => parseAt(item, path, index + 1));
        if (!Object.prototype.hasOwnProperty.call(value, key)) return value;
        return { ...value, [key]: parseAt(value[key], path, index + 1) };
    }

    return paths.split(',').reduce((value, path) => parseAt(value, path.split('.'), 0), bundle);
}
