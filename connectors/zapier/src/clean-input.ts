import type { Bundle, ZObject } from 'zapier-platform-core';

type Perform = (z: ZObject, bundle: Bundle<never>) => unknown;
type Operation = { key: string; operation: { perform: Perform } };

function isEmpty(value: unknown) {
    if (value === '' || value === null || value === undefined) return true;
    if (Array.isArray(value)) return value.length === 0;
    return typeof value === 'object' && Object.keys(value).length === 0;
}

/** Drops the empty values Zapier's default input cleaning removes, recursively. */
export function cleanInputData(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(cleanInputData).filter((item) => !isEmpty(item));
    if (value === null || typeof value !== 'object') return value;
    const cleaned: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
        const next = cleanInputData(item);
        if (!isEmpty(next)) cleaned[key] = next;
    }
    return cleaned;
}

/**
 * Turns off Zapier's implicit input cleaning (integration check D028) and applies the same
 * cleaning in code, so every operation keeps receiving the input it received before.
 */
export function withExplicitInputCleaning<T extends Record<string, Operation>>(operations: T): T {
    return Object.fromEntries(
        Object.entries(operations).map(([name, definition]) => {
            const { perform } = definition.operation;
            return [
                name,
                {
                    ...definition,
                    operation: {
                        ...definition.operation,
                        cleanInputData: false,
                        perform: (z: ZObject, bundle: Bundle<never>) =>
                            perform(z, { ...bundle, inputData: cleanInputData(bundle.inputData ?? {}) as never }),
                    },
                },
            ];
        }),
    ) as unknown as T;
}
