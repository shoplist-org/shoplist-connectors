import {
    closeSync,
    mkdirSync,
    mkdtempSync,
    openSync,
    readFileSync,
    realpathSync,
    renameSync,
    rmSync,
    statSync,
    writeFileSync,
} from 'node:fs';
import { isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';

import type {
    CreateSDKModuleBody,
    SDKAppCommon,
    SDKAppSectionType,
    SDKConnectionSectionType,
    SDKModule,
    SDKModuleSectionType,
    SDKRPC,
    SDKRPCSectionType,
    UpdateSDKModuleBody,
    UpdateSDKRPCBody,
} from '@makehq/sdk';
import { Make, MakeError } from '@makehq/sdk';

// IDs and section aliases follow Make Apps Editor, revision c8290d1342bbde2384914313e2a604c636832025.
const moduleTypes = { trigger: 1, action: 4, search: 9, universal: 12 };
const appSections = { base: 'base', groups: 'groups', common: 'common', readme: 'readme' } as const satisfies Record<
    string,
    SDKAppSectionType | 'common' | 'readme'
>;
const connectionSections = {
    params: 'parameters',
    communication: 'api',
    defaultScope: 'scope',
    scopeList: 'scopes',
    common: 'common',
    installDirectives: 'install',
    installSpec: 'installSpec',
} as const satisfies Record<string, SDKConnectionSectionType | 'common'>;
const moduleSections = {
    staticParams: 'parameters',
    mappableParams: 'expect',
    communication: 'api',
    epoch: 'epoch',
    interface: 'interface',
    scope: 'scope',
    samples: 'samples',
} as const satisfies Record<string, SDKModuleSectionType>;
const rpcSections = { params: 'parameters', communication: 'api' } as const satisfies Record<string, SDKRPCSectionType>;
const functionSections = { code: 'code', test: 'test' } as const;
const safeName = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
const makeHostname = /^[a-z0-9-]+\.make\.(?:com|celonis\.com)$/;
const oauthCommonFile = '.secrets/oauth-common.json';
const kinds = ['function', 'connection', 'rpc', 'module'] as const;
type Kind = (typeof kinds)[number];
type Files = Record<string, string | null>;
type Bindings = { connection?: string | null; altConnection?: string | null };
type Definition = Bindings & {
    codeFiles: Files;
    label?: string;
    description?: string;
    moduleType?: keyof typeof moduleTypes;
    connectionType?: 'basic' | 'oauth';
    actionCrud?: 'create' | 'read' | 'update' | 'delete' | null;
};
type Pair = { local: string | null; remote: string | null; localDeleted?: boolean; nonOwnedByApp?: boolean };
type Origin = {
    appId: string;
    appVersion: number;
    baseUrl: string;
    apikeyFile: string;
    idMapping?: Record<Kind | 'endpoint' | 'webhook', Pair[]>;
};
type Manifest = {
    fileVersion: number;
    generalCodeFiles: Files;
    components: Record<Kind | 'endpoint' | 'webhook', Record<string, Definition | null>>;
    origins: Origin[];
};
type Section<S extends string> = { name: S; source: string; common?: SDKAppCommon };
type Component<S extends string> = Definition & { local: string; sections: Section<S>[] };
type Target = { app: string; version: number };
type Log = (line: string) => void;
type Sdk = Make['sdk'];
type DeployClient = {
    apps: Pick<
        Sdk['apps'],
        'get' | 'getSection' | 'setSection' | 'getCommon' | 'setCommon' | 'getDocs' | 'setDocs' | 'setIcon'
    >;
    connections: Pick<
        Sdk['connections'],
        'list' | 'get' | 'create' | 'update' | 'getSection' | 'setSection' | 'getCommon' | 'setCommon'
    >;
    functions: Pick<Sdk['functions'], 'get' | 'create' | 'getCode' | 'setCode' | 'getTest' | 'setTest'>;
    rpcs: Pick<Sdk['rpcs'], 'get' | 'create' | 'update' | 'getSection' | 'setSection'>;
    modules: Pick<Sdk['modules'], 'get' | 'create' | 'update' | 'getSection' | 'setSection'>;
};

class DeployFailure extends Error {}

function check(condition: unknown, message: string): asserts condition {
    if (!condition) throw new DeployFailure(message);
}

function status(error: unknown): number | undefined {
    return error instanceof MakeError ? error.statusCode : undefined;
}

function bindingsMatch(current: SDKModule | SDKRPC, desired: Bindings) {
    return (
        (desired.connection === undefined || current.connection === desired.connection) &&
        (desired.altConnection === undefined || current.altConnection === desired.altConnection)
    );
}

function sameJson(saved: unknown, wanted: unknown) {
    if (typeof saved !== 'string' || typeof wanted !== 'string') return isDeepStrictEqual(saved, wanted);
    try {
        return isDeepStrictEqual(JSON.parse(saved), JSON.parse(wanted));
    } catch {
        return false;
    }
}

async function readIfPresent<T>(read: () => Promise<T>): Promise<T | undefined> {
    try {
        const value = await read();
        check(value != null, 'Make returned an empty readback.');
        return value;
    } catch (error) {
        if (status(error) !== 404) throw error;
        return undefined;
    }
}

function loadOAuthCommon(root: string): SDKAppCommon {
    const path = join(root, oauthCommonFile);
    const unreadable = `connection oauth/common file is missing or unreadable: ${oauthCommonFile}.`;
    let source: string;
    try {
        check(realpathSync(path) === path && statSync(path).isFile(), unreadable);
        source = readFileSync(path, 'utf8');
    } catch {
        throw new DeployFailure(unreadable);
    }

    const invalid = `connection oauth/common needs a JSON object with non-empty string clientId and clientSecret in ${oauthCommonFile}.`;
    let common: SDKAppCommon | null;
    try {
        common = JSON.parse(source) as SDKAppCommon | null;
    } catch {
        throw new DeployFailure(invalid);
    }
    check(
        common &&
            typeof common === 'object' &&
            !Array.isArray(common) &&
            typeof common.clientId === 'string' &&
            common.clientId.trim() &&
            typeof common.clientSecret === 'string' &&
            common.clientSecret.trim(),
        invalid,
    );
    return common;
}

function loadProject(directory: string, live = false) {
    const root = realpathSync(directory);
    const manifestPath = join(root, 'makecomapp.json');
    check(realpathSync(manifestPath) === manifestPath, 'Make manifest must be a regular project file.');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Manifest;
    check(manifest.fileVersion === 1, 'Unsupported Make manifest version.');
    for (const kind of ['endpoint', 'webhook'] as const) {
        check(
            Object.values(manifest.components[kind]).every((component) => component === null),
            `Deploy ${kind} components manually in Make Apps Editor.`,
        );
    }

    function loadSections<S extends string>(
        files: Files,
        names: Readonly<Partial<Record<string, S>>>,
        owner: string,
    ): Section<S>[] {
        return Object.entries(files).flatMap(([key, file]) => {
            if (file === null) return [];
            const name = Object.hasOwn(names, key) ? names[key] : undefined;
            check(name, `${owner} has an unsupported code section. Deploy it manually in Make Apps Editor.`);
            if (owner === 'connection oauth' && name === 'common' && file === oauthCommonFile) {
                return [{ name, source: '', common: live ? loadOAuthCommon(root) : undefined }];
            }
            const path = realpathSync(join(root, file));
            const parts = relative(root, path).split(sep);
            check(
                !isAbsolute(file) && parts.every((part) => part && !part.startsWith('.')),
                `${owner}/${name} must be a source file inside the Make project.`,
            );
            const source = readFileSync(path, 'utf8');
            if (name !== 'common') return [{ name, source }];
            const common = JSON.parse(source) as SDKAppCommon | null;
            check(
                common && typeof common === 'object' && !Array.isArray(common),
                `${owner}/common must be a JSON object.`,
            );
            return [{ name, source, common }];
        });
    }

    function loadComponents<S extends string>(kind: Kind, names: Readonly<Partial<Record<string, S>>>): Component<S>[] {
        return Object.entries(manifest.components[kind]).flatMap(([local, definition]) => {
            if (definition === null) return [];
            check(safeName.test(local), `Invalid local ${kind} name.`);
            if (kind === 'connection' && local === 'oauth') {
                check(
                    definition.codeFiles.common === oauthCommonFile,
                    `connection oauth/common must point to ${oauthCommonFile}. Run pnpm generate:make.`,
                );
            }
            return [{ ...definition, local, sections: loadSections(definition.codeFiles, names, `${kind} ${local}`) }];
        });
    }

    const plan = {
        app: loadSections(manifest.generalCodeFiles, appSections, 'app'),
        function: loadComponents('function', functionSections),
        connection: loadComponents('connection', connectionSections),
        rpc: loadComponents('rpc', rpcSections),
        module: loadComponents('module', moduleSections),
    };
    for (const item of plan.connection) {
        check(
            item.label && (item.connectionType === 'basic' || item.connectionType === 'oauth'),
            `connection ${item.local} needs a label and a supported connection type.`,
        );
    }
    for (const item of [...plan.rpc, ...plan.module]) {
        check(item.label, `${item.local} needs a label.`);
        for (const binding of [item.connection, item.altConnection]) {
            check(
                binding == null || plan.connection.some(({ local }) => local === binding),
                `${item.local} references a connection missing from the manifest.`,
            );
        }
    }
    for (const item of plan.module) {
        check(
            item.moduleType && Object.hasOwn(moduleTypes, item.moduleType) && typeof item.description === 'string',
            `module ${item.local} needs a supported type and description.`,
        );
    }
    // The app icon is the Shoplist trend bag (brain other/assets/shoplist-1600x1600.png), white on transparent.
    const iconPath = join(root, 'assets', 'icon.png');
    check(realpathSync(iconPath) === iconPath, 'Make app icon must be a regular project file at assets/icon.png.');
    const icon = new Uint8Array(readFileSync(iconPath));
    return { manifest, manifestPath, plan, icon };
}

type Project = ReturnType<typeof loadProject>;

function printPlan(plan: Project['plan'], log: Log) {
    log('app would verify private');
    for (const section of plan.app) log(`app/${section.name} would set and read back`);
    for (const kind of kinds) {
        for (const item of plan[kind]) {
            const label = `${kind} ${item.local}`;
            log(`${label} would create if missing`);
            for (const section of item.sections) log(`${label}/${section.name} would set and read back`);
        }
    }
}

function saveManifest(project: Project, artifacts: string) {
    const temp = mkdtempSync(join(artifacts, 'make-manifest-'));
    try {
        const file = join(temp, 'makecomapp.json');
        writeFileSync(file, `${JSON.stringify(project.manifest, null, 4)}\n`);
        renameSync(file, project.manifestPath);
    } finally {
        rmSync(temp, { recursive: true, force: true });
    }
}

function originMapping(manifest: Manifest, { app, version }: Target, zone: string) {
    const baseUrl = `https://${zone}/api`;
    const matches = manifest.origins.filter(
        (entry) => entry.appId === app && entry.appVersion === version && entry.baseUrl === baseUrl,
    );
    check(matches.length <= 1, 'The target has duplicate Make manifest origins.');
    const origin = matches[0] ?? { appId: app, appVersion: version, baseUrl, apikeyFile: '.secrets/make-api-key' };
    origin.idMapping ??= { connection: [], endpoint: [], function: [], module: [], rpc: [], webhook: [] };
    if (!matches.length) manifest.origins.push(origin);
    return origin.idMapping;
}

async function upload(
    { apps, connections, functions, rpcs, modules }: DeployClient,
    project: Project,
    { app, version }: Target,
    zone: string,
    artifacts: string,
    log: Log,
) {
    async function step(label: string, run: () => Promise<'created' | 'updated' | 'unchanged'>) {
        try {
            log(`${label} ${await run()}`);
        } catch (error) {
            const code = status(error);
            const detail = code ? `Make returned HTTP ${code}.` : 'Request or local operation failed.';
            const message = error instanceof DeployFailure ? error.message : detail;
            const iml =
                label.startsWith('function ') && (code === 401 || code === 403)
                    ? ' Confirm custom IML function write access with Make before rerunning.'
                    : '';
            log(`${label} failed. ${message}${iml}`);
            throw new DeployFailure('Deployment stopped. Check the failed step before rerunning.');
        }
    }

    async function section<T>(
        label: string,
        source: T,
        read: () => Promise<T>,
        write: (body: T) => Promise<unknown>,
        same: (saved: T | undefined, wanted: T) => boolean = isDeepStrictEqual,
    ) {
        await step(label, async () => {
            if (same(await readIfPresent(read), source)) return 'unchanged';
            await write(source);
            check(same(await read(), source), 'Readback differs from the source.');
            return 'updated';
        });
    }

    await step('app', async () => {
        const remote = await apps.get(app, version, { cols: ['name', 'version', 'public'] });
        check(
            remote?.name === app && remote.version === version && remote.public === false,
            'Make did not confirm the exact app and version are private.',
        );
        return 'unchanged';
    });
    // Make renders the icon on read, so its bytes cannot be compared; upload it on every run instead.
    await step('app icon', async () => {
        await apps.setIcon(app, version, project.icon);
        return 'updated';
    });
    const mapping = originMapping(project.manifest, { app, version }, zone);
    const nameOf = new Map<string, string>();
    let oauthCommonUnreadable = false;

    async function readOAuthCommon(name: string) {
        try {
            const common: unknown = await connections.getCommon(name);
            // The SDK returns an empty string for a successful response with no body.
            return common == null || common === '' ? undefined : common;
        } catch (error) {
            if (status(error) !== 404) throw error;
            return undefined;
        }
    }

    async function uploadOAuthCommon(label: string, name: string, common: SDKAppCommon | undefined) {
        let unreadable = false;
        await step(label, async () => {
            check(common, 'OAuth Common data was not loaded.');
            if (isDeepStrictEqual(await readOAuthCommon(name), common)) return 'unchanged';
            await connections.setCommon(name, common);
            const saved = await readOAuthCommon(name);
            unreadable = saved === undefined;
            check(unreadable || isDeepStrictEqual(saved, common), 'Readback differs from the source.');
            return 'updated';
        });
        if (unreadable) log(`${label} readback: set, not readable`);
        return unreadable;
    }

    function remoteBinding(local: string | null | undefined) {
        if (local == null) return local;
        const name = nameOf.get(local);
        check(name, 'Connection mapping is missing.');
        return name;
    }

    function bindings(item: Bindings) {
        return { connection: remoteBinding(item.connection), altConnection: remoteBinding(item.altConnection) };
    }

    async function component<T extends { name: string }>(
        kind: Kind,
        local: string,
        find: (remote: string | undefined) => Promise<T | undefined>,
        create: () => Promise<{ name: string }>,
        converge?: (detail: T) => Promise<boolean>,
    ) {
        let name = '';
        await step(`${kind} ${local}`, async () => {
            const pairs = mapping[kind].filter((entry) => entry.local === local);
            const pair = pairs[0];
            check(
                pairs.length <= 1 && !pair?.localDeleted && !pair?.nonOwnedByApp,
                'Review this component mapping in the manifest.',
            );
            const mapped = pair?.remote ?? undefined;
            let expected = mapped ?? (kind === 'connection' ? undefined : local);
            check(!mapped || safeName.test(mapped), 'Invalid remote name in the manifest mapping.');
            let detail = await find(mapped);
            const created = detail === undefined;
            if (created) {
                check(
                    !pair,
                    'The saved mapping is missing or a create is pending. Inspect Make and repair the manifest mapping.',
                );
                const pending: Pair = { local, remote: null };
                mapping[kind].push(pending);
                saveManifest(project, artifacts);
                let result;
                try {
                    result = await create();
                } catch (error) {
                    const code = status(error);
                    const http = code ? ` (HTTP ${code})` : '';
                    if (kind === 'function' && (code === 401 || code === 403)) {
                        throw new DeployFailure(
                            `Function create denied${http}. Confirm custom IML function write access with Make and inspect the pending mapping before rerunning.`,
                        );
                    }
                    throw new DeployFailure(
                        `Create failed or has an uncertain outcome${http}. Inspect Make and repair the pending mapping before rerunning.`,
                    );
                }
                check(
                    result?.name && safeName.test(result.name) && (kind === 'connection' || result.name === local),
                    'Create did not return the expected name. Inspect Make and repair the pending mapping.',
                );
                pending.remote = result.name;
                saveManifest(project, artifacts);
                expected = result.name;
                detail = await find(result.name);
                check(detail, 'Created component was missing from readback.');
            }
            check(
                detail && safeName.test(detail.name) && detail.name === expected,
                'Component readback did not confirm its name.',
            );
            name = detail.name;
            check(
                !mapping[kind].some((entry) => entry.local !== local && entry.remote === name),
                'Remote component is already paired with a different local name.',
            );
            if (!created && mapped !== name) {
                if (pair) pair.remote = name;
                else mapping[kind].push({ local, remote: name });
                saveManifest(project, artifacts);
            }
            const changed = await converge?.(detail);
            if (created) return 'created';
            return changed ? 'updated' : 'unchanged';
        });
        return name;
    }

    // Connection and module code can call the app's IML functions.
    for (const { local, sections } of project.plan.function) {
        const name = await component(
            'function',
            local,
            async (mapped) => readIfPresent(async () => functions.get(app, version, mapped ?? local)),
            async () => functions.create(app, version, { name: local }),
        );
        for (const { name: key, source } of sections) {
            await section(
                `function ${local}/${key}`,
                source,
                async () =>
                    key === 'code' ? functions.getCode(app, version, name) : functions.getTest(app, version, name),
                async (body) =>
                    key === 'code'
                        ? functions.setCode(app, version, name, body)
                        : functions.setTest(app, version, name, body),
            );
        }
    }

    for (const { name, source, common } of project.plan.app) {
        const label = `app/${name}`;
        if (name === 'common') {
            await section(
                label,
                common!,
                async () => apps.getCommon(app, version),
                async (body) => apps.setCommon(app, version, body),
            );
        } else if (name === 'readme') {
            await section(
                label,
                source,
                async () => apps.getDocs(app, version),
                async (body) => apps.setDocs(app, version, body),
            );
        } else {
            await section(
                label,
                source,
                async () => apps.getSection(app, version, name),
                async (body) => apps.setSection(app, version, name, body),
                // Make parses groups and returns them re-serialized, so compare their JSON values.
                name === 'groups' ? sameJson : isDeepStrictEqual,
            );
        }
    }

    for (const { local, label, connectionType, sections } of project.plan.connection) {
        const name = await component(
            'connection',
            local,
            async (mapped) => {
                const inventory = await connections.list(app);
                if (mapped) {
                    if (!inventory.some((entry) => entry.name === mapped)) return undefined;
                    return connections.get(mapped);
                }
                check(
                    !inventory.some((entry) => entry.label === label),
                    'An unpaired connection already has this label. Verify it in Make and pair its remote name in the manifest.',
                );
                return undefined;
            },
            async () => connections.create(app, { label: label!, type: connectionType! }),
            async (detail) => {
                check(detail.type === connectionType, 'Connection readback returned a different type.');
                if (detail.label === label) return false;
                await connections.update(detail.name, { label });
                const saved = await connections.get(detail.name);
                check(
                    saved?.name === detail.name && saved.label === label && saved.type === connectionType,
                    'Connection metadata readback differs from the manifest.',
                );
                return true;
            },
        );
        nameOf.set(local, name);
        for (const { name: key, source, common } of sections) {
            const line = `connection ${local}/${key}`;
            if (local === 'oauth' && key === 'common') {
                oauthCommonUnreadable = await uploadOAuthCommon(line, name, common);
            } else if (key === 'common') {
                await section(
                    line,
                    common!,
                    async () => connections.getCommon(name),
                    async (body) => connections.setCommon(name, body),
                );
            } else {
                await section(
                    line,
                    source,
                    async () => connections.getSection(name, key),
                    async (body) => connections.setSection(name, key, body),
                );
            }
        }
    }

    for (const item of project.plan.rpc) {
        const { local, label, sections } = item;
        const desired = { label, ...bindings(item) };
        const matches = (detail: SDKRPC) => detail.label === label && bindingsMatch(detail, desired);
        const name = await component(
            'rpc',
            local,
            async (mapped) => readIfPresent(async () => rpcs.get(app, version, mapped ?? local)),
            async () => rpcs.create(app, version, { name: local, label: label! }),
            async (detail) => {
                if (matches(detail)) return false;
                const body: UpdateSDKRPCBody = {
                    label,
                    connection: desired.connection === null ? '' : desired.connection,
                    altConnection: desired.altConnection === null ? '' : desired.altConnection,
                };
                await rpcs.update(app, version, detail.name, body);
                const saved = await rpcs.get(app, version, detail.name);
                check(
                    saved?.name === detail.name && matches(saved),
                    'RPC metadata readback differs from the manifest.',
                );
                return true;
            },
        );
        for (const { name: key, source } of sections) {
            await section(
                `rpc ${local}/${key}`,
                source,
                async () => rpcs.getSection(app, version, name, key),
                async (body) => rpcs.setSection(app, version, name, key, body),
            );
        }
    }

    for (const item of project.plan.module) {
        const { local, label, description, moduleType, actionCrud, sections } = item;
        const typeId = moduleTypes[moduleType!];
        const desired = { label, description, typeId, crud: actionCrud, ...bindings(item) };
        const matches = (detail: SDKModule) =>
            detail.label === label &&
            detail.description === description &&
            detail.typeId === typeId &&
            (actionCrud === undefined || detail.crud === actionCrud) &&
            bindingsMatch(detail, desired);
        const name = await component(
            'module',
            local,
            async (mapped) => readIfPresent(async () => modules.get(app, version, mapped ?? local)),
            async () => {
                // The SDK serializes the entire body. The Editor sends subtype on the same POST route.
                const body: CreateSDKModuleBody & { subtype?: 'Universal' } = {
                    name: local,
                    label: label!,
                    description: description!,
                    typeId,
                    moduleInitMode: 'blank',
                    subtype: moduleType === 'universal' ? 'Universal' : undefined,
                };
                return modules.create(app, version, body);
            },
            async (detail) => {
                if (matches(detail)) return false;
                // The Editor sends typeId, crud and altConnection on this same PATCH route.
                const body: UpdateSDKModuleBody & { altConnection?: string; typeId: number; crud?: string | null } = {
                    ...desired,
                    connection: desired.connection === null ? '' : desired.connection,
                    altConnection: desired.altConnection === null ? '' : desired.altConnection,
                };
                await modules.update(app, version, detail.name, body);
                const saved = await modules.get(app, version, detail.name);
                check(
                    saved?.name === detail.name && matches(saved),
                    'Module metadata readback differs from the manifest.',
                );
                return true;
            },
        );
        for (const { name: key, source } of sections) {
            await section(
                `module ${local}/${key}`,
                source,
                async () => modules.getSection(app, version, name, key),
                async (body) => modules.setSection(app, version, name, key, body),
            );
        }
    }
    return oauthCommonUnreadable;
}

const appDirectory = fileURLToPath(new URL('../', import.meta.url));

export async function runDeploy(
    argv: string[],
    {
        env = process.env,
        directory = appDirectory,
        connect = (key: string, zone: string): DeployClient =>
            new Make(key, zone, {
                retry: { maxRetries: 0, onRateLimit: false, onServerError: false },
            }).sdk,
        out = (line) => {
            process.stdout.write(`${line}\n`);
        },
    }: {
        env?: NodeJS.ProcessEnv;
        directory?: string;
        connect?: (key: string, zone: string) => DeployClient;
        out?: Log;
    } = {},
) {
    const { MAKE_API_KEY: key, MAKE_ZONE: zone } = env;
    const log: Log = (line) =>
        out(
            [key, zone].reduce<string>(
                (message, secret) => (secret ? message.replaceAll(secret, '[redacted]') : message),
                line,
            ),
        );
    let lock: string | undefined;
    try {
        let options;
        try {
            options = parseArgs({
                args: argv[0] === '--' ? argv.slice(1) : argv,
                options: {
                    app: { type: 'string' },
                    'app-version': { type: 'string' },
                    live: { type: 'boolean' },
                    'iml-enabled': { type: 'boolean' },
                },
            }).values;
        } catch {
            throw new DeployFailure('Use --app NAME --app-version NUMBER [--live --iml-enabled].');
        }
        const { app } = options;
        const version = Number(options['app-version']);
        check(
            app &&
                /^[a-z][a-z0-9-]+[a-z0-9]$/.test(app) &&
                safeName.test(app) &&
                /^[1-9][0-9]*$/.test(options['app-version'] ?? '') &&
                Number.isSafeInteger(version),
            'Supply a valid --app and positive integer --app-version.',
        );
        if (!options.live) {
            log(`Dry run for ${app} version ${version}`);
            printPlan(loadProject(directory).plan, log);
            return 0;
        }
        check(
            key && zone && makeHostname.test(zone),
            'Set MAKE_API_KEY and MAKE_ZONE in the environment. MAKE_ZONE must be a bare Make hostname.',
        );
        const artifacts = join(directory, '.artifacts');
        mkdirSync(artifacts, { recursive: true });
        const lockPath = join(artifacts, 'make-deploy.lock');
        try {
            const descriptor = openSync(lockPath, 'wx');
            lock = lockPath;
            closeSync(descriptor);
        } catch {
            throw new DeployFailure('Could not lock the Make project. Check for another deployment or a stale lock.');
        }
        const project = loadProject(directory, true);
        check(
            !project.plan.function.length || options['iml-enabled'],
            'Confirm custom IML function write access with Make, then rerun with --iml-enabled. The SDK cannot enable or confirm this access.',
        );
        const oauthCommonUnreadable = await upload(connect(key, zone), project, { app, version }, zone, artifacts, log);
        log(oauthCommonUnreadable ? 'Deployment completed with an unverified readback.' : 'Deployment verified.');
        return 0;
    } catch (error) {
        log(
            error instanceof DeployFailure
                ? error.message
                : 'Deployment failed while loading local sources or preparing the SDK.',
        );
        return 1;
    } finally {
        if (lock) rmSync(lock, { force: true });
    }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
    process.exitCode = await runDeploy(process.argv.slice(2));
}
