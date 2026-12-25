import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

import Ajv from 'ajv';

const app = new URL('../', import.meta.url);
const schemas = new URL('../../../test/make/schemas/', import.meta.url);
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const validator = new Ajv({
    allErrors: true,
    strict: false,
    unicodeRegExp: false,
    formats: { uri: (value) => URL.canParse(value) },
});
for (const file of readdirSync(schemas).filter((name) => name.endsWith('.json'))) {
    validator.addSchema(readJson(new URL(file, schemas)), file);
}

const manifest = readJson(new URL('makecomapp.json', app));
const schemaForBlock = {
    base: 'base.json',
    groups: 'groups.json',
    params: 'parameters.json',
    staticParams: 'parameters.json',
    mappableParams: 'parameters.json',
    epoch: 'epoch.json',
    interface: 'parameters.json',
    samples: 'samples.json',
    scope: 'scope.json',
    defaultScope: 'scope.json',
    scopeList: 'scopes.json',
};
const files = new Set();
let functions = 0;
let failures = 0;

function validate(file, schema) {
    if (!schema) throw new Error(`No editor schema mapped for ${file}`);
    const data = readJson(new URL(file, app));
    files.add(file);
    if (validator.validate(schema, data)) return;
    failures += 1;
    console.error(`${file} (${schema}): ${validator.errorsText()}`);
}

validate('makecomapp.json', 'makecomapp.schema.json');
for (const [block, file] of Object.entries(manifest.generalCodeFiles)) {
    // The readme is Markdown, which has no editor schema.
    if (file && block !== 'readme') validate(file, schemaForBlock[block]);
}
for (const [kind, components] of Object.entries(manifest.components)) {
    for (const [id, component] of Object.entries(components)) {
        for (const [block, file] of Object.entries(component.codeFiles)) {
            if (kind === 'connection' && id === 'oauth' && block === 'common' && file === '.secrets/oauth-common.json')
                continue;
            if (block === 'code' || block === 'test') {
                const source = new URL(file, app);
                new Script(readFileSync(source, 'utf8'), { filename: fileURLToPath(source) });
                if (block === 'code') functions += 1;
                continue;
            }
            const schema =
                block === 'communication'
                    ? component.connectionType === 'oauth'
                        ? 'api-oauth.json'
                        : 'api.json'
                    : schemaForBlock[block];
            if (!schema) throw new Error(`No editor schema mapped for ${id}.${block}`);
            validate(file, schema);
        }
    }
}

for (const file of readdirSync(app, { recursive: true })) {
    if (file.endsWith('.iml.json') && !files.has(file)) {
        failures += 1;
        console.error(`${file} is not referenced by makecomapp.json.`);
    }
}
if (files.size < 2) throw new Error('No Make editor sections were validated.');
console.log(
    `Make editor: ${files.size - 1} JSON sections and manifest checked, ${failures} invalid. ${functions} function scripts syntax checked.`,
);
if (failures) process.exitCode = 1;
