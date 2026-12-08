import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('Shoplist brand mark', () => {
    it('the Make icon is a 512 by 512 PNG', () => {
        const png = readFileSync(new URL('../connectors/make/assets/icon.png', import.meta.url));
        expect(png.subarray(1, 4).toString()).toBe('PNG');
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([512, 512]);
    });
});
