import { copyFile, unlink } from 'node:fs/promises';

import { build } from 'esbuild';

// Keep the workspace client in the published node without a separate npm dependency.
await build({
    entryPoints: ['dist/nodes/Shoplist/Shoplist.node.js'],
    outfile: 'dist/nodes/Shoplist/Shoplist.node.js',
    bundle: true,
    allowOverwrite: true,
    platform: 'node',
    target: 'node22',
    format: 'cjs',
    external: ['n8n-workflow'],
});

const codexPath = 'nodes/Shoplist/Shoplist.node.json';
await copyFile(codexPath, `dist/${codexPath}`);
await unlink('dist/nodes/Shoplist/description.js');
