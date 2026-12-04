import { fileURLToPath } from 'node:url';

import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
    test: { exclude: [...configDefaults.exclude, '**/.artifacts/**'] },
    resolve: {
        alias: {
            '@shoplist/api-client': fileURLToPath(new URL('./packages/client/src/index.ts', import.meta.url)),
        },
    },
});
