import { readFile, writeFile } from 'node:fs/promises';

import openapiTS, { astToString } from 'openapi-typescript';

const snapshot = new URL('../openapi/v1.json', import.meta.url);
const output = new URL('../src/openapi.generated.ts', import.meta.url);
const docsUrl = 'https://shoplist.co/docs/openapi/v1.json';
const [command, localPath, ...extra] = process.argv.slice(2);

if (!['check', 'generate', 'refresh'].includes(command) || extra.length || (localPath && command !== 'refresh')) {
    throw new Error('Usage: openapi.mjs check | generate | refresh [local path to v1.json]');
}

async function readDocs() {
    const response = await fetch(docsUrl);
    if (!response.ok) throw new Error(`OpenAPI download failed (HTTP ${response.status})`);
    return response.text();
}

const source = await (command === 'refresh' && !localPath ? readDocs() : readFile(localPath ?? snapshot, 'utf8'));
const schema = JSON.parse(source);
const ast = await openapiTS(schema, { defaultNonNullable: false });
const generated =
    '// Generated from openapi/v1.json by openapi-typescript. Run pnpm generate:types to update.\n\n' +
    astToString(ast);

if (command === 'check') {
    if ((await readFile(output, 'utf8')) !== generated) {
        console.error('OpenAPI types are stale. Run pnpm generate:types and commit the result.');
        process.exitCode = 1;
    } else {
        console.log('OpenAPI types match packages/client/openapi/v1.json.');
    }
} else {
    if (command === 'refresh') await writeFile(snapshot, source);
    await writeFile(output, generated);
}
