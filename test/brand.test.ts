import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

// The Shoplist mark is the shopping bag with a list (keat apps/web/app/icon0.svg).
// A stray zigzag SVG once sat unused in keat's web header folder and was mistaken for the logo.
const zigzag = 'm48 0h-48l48 48h-48l48 48h48l-48-48h48z';

describe('Shoplist brand mark', () => {
    for (const file of ['connectors/n8n/icons/shoplist.svg', 'connectors/n8n/icons/shoplist-dark.svg']) {
        it(`${file} is the bag mark`, () => {
            const svg = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
            expect(svg).not.toContain(zigzag);
            expect(svg).toContain('rx="250"');
        });
    }

    it('the Make icon is a 512 by 512 PNG', () => {
        const png = readFileSync(new URL('../connectors/make/assets/icon.png', import.meta.url));
        expect(png.subarray(1, 4).toString()).toBe('PNG');
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([512, 512]);
    });
});
