type Page<T> = { data: T[]; has_more: boolean; next_cursor: string | null };

export class InvalidSearchCursor extends Error {
    constructor() {
        super('Shoplist returned a missing or repeated search cursor.');
    }
}

export async function collectSearchPages<T>(
    fetchPage: (cursor: string | undefined, limit: number) => Promise<Page<T>>,
    startingCursor: string | undefined,
    limit: number,
    pageSize = limit,
): Promise<Page<T>> {
    const data: T[] = [];
    let cursor = startingCursor;
    const seenCursors = new Set<string | undefined>();
    for (;;) {
        seenCursors.add(cursor);
        const remaining = limit - data.length;
        const page = await fetchPage(cursor, Math.min(pageSize, remaining));
        data.push(...page.data.slice(0, remaining));
        if (!page.has_more || data.length >= limit) return { ...page, data };
        if (!page.next_cursor || seenCursors.has(page.next_cursor)) throw new InvalidSearchCursor();
        cursor = page.next_cursor;
    }
}
