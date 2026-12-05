import prettier from 'eslint-config-prettier';

import apify from '@apify/eslint-config/ts.js';
import globals from 'globals';
import tsEslint from 'typescript-eslint';

export default [
    {
        ignores: [
            '**/dist/',
            '**/.artifacts/',
            '**/*.config.mjs',
            '**/scripts/*.mjs',
            '**/openapi.generated.ts',
            'connectors/n8n/credentials/',
            'connectors/n8n/nodes/',
        ],
    },
    ...apify,
    prettier,
    {
        languageOptions: {
            parser: tsEslint.parser,
            parserOptions: { project: 'tsconfig.json' },
            globals: globals.node,
        },
        plugins: { '@typescript-eslint': tsEslint.plugin },
    },
    {
        files: ['connectors/make/functions/**/*.js'],
        languageOptions: { sourceType: 'script', parserOptions: { project: false } },
    },
    {
        files: ['**/test/**/*.ts', '**/scripts/**/*.ts', 'vitest.config.ts'],
        rules: {
            'import-x/no-extraneous-dependencies': [
                'error',
                { devDependencies: true, packageDir: [import.meta.dirname] },
            ],
            'import-x/no-default-export': 'off',
            'import-x/extensions': 'off',
        },
    },
];
