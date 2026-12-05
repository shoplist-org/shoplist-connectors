import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { ESLint } from 'eslint';

// Resolve the same pinned plugins and parser as n8n-node lint under pnpm.
const require = createRequire(import.meta.url);
const requireFromCli = createRequire(require.resolve('@n8n/node-cli/eslint'));
const requireFromTypescriptEslint = createRequire(requireFromCli.resolve('typescript-eslint'));
const { n8nCommunityNodesPlugin } = requireFromCli('@n8n/eslint-plugin-community-nodes');
const n8nNodesPlugin = requireFromCli('eslint-plugin-n8n-nodes-base');
const parser = requireFromTypescriptEslint('@typescript-eslint/parser');

// This mirrors scanner.ts for the tarball. The nodes and credentials overrides apply to TS source.
const tarballConfig = [
    n8nCommunityNodesPlugin.configs.recommended,
    { rules: { 'no-console': 'error' } },
    { plugins: { 'n8n-nodes-base': n8nNodesPlugin } },
    { files: ['package.json'], rules: { ...n8nNodesPlugin.configs.community.rules } },
    { files: ['**/*.json'], languageOptions: { parser } },
];

const cwd = mkdtempSync(join(tmpdir(), 'shoplist-n8n-scan-'));
try {
    const packed = JSON.parse(
        execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', cwd], { encoding: 'utf8' }),
    );
    // npm 10 prints an array of packs; npm 11 prints an object keyed by package name.
    const [pack] = Array.isArray(packed) ? packed : Object.values(packed);
    const files = pack.files.map(({ path }) => path);
    console.log(`Packed ${pack.id}\n${files.join('\n')}`);
    const jsFiles = files.filter((path) => path.endsWith('.js'));
    if (jsFiles.length === 0) throw new Error('No compiled JavaScript in the tarball. Run pnpm build:n8n first.');

    execFileSync('tar', ['-xzf', join(cwd, pack.filename), '-C', cwd, '--strip-components=1']);
    const eslint = new ESLint({
        cwd,
        allowInlineConfig: false,
        overrideConfigFile: true,
        overrideConfig: tarballConfig,
    });
    const results = await eslint.lintFiles(['package.json', ...jsFiles]);
    const formatter = await eslint.loadFormatter('stylish');
    const output = formatter.format(results);
    if (output) console.log(output);

    const errors = results.reduce((total, result) => total + result.errorCount, 0);
    const warnings = results.reduce((total, result) => total + result.warningCount, 0);
    console.log(`Scanned ${results.length} files: ${errors} errors, ${warnings} warnings`);
    if (errors > 0) process.exitCode = 1;
} finally {
    rmSync(cwd, { recursive: true, force: true });
}
