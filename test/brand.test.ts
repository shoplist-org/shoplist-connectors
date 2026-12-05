import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

// The Shoplist mark is the shopping bag with an up-trend arrow (keat apps/dashboard/app/favicon.svg;
// brand master: brain other/assets/shoplist-1600x1600.png). Two wrong marks shipped before:
// a zigzag SVG left unused in keat's web header folder, and the older list bag (keat apps/web/app/icon0.svg).
const zigzag = 'm48 0h-48l48 48h-48l48 48h48l-48-48h48z';
const listBag = 'SvgjsClipPath';
const trendArrow = 'M19.8716 18.3624';

describe('Shoplist brand mark', () => {
    for (const file of ['connectors/n8n/icons/shoplist.svg', 'connectors/n8n/icons/shoplist-dark.svg']) {
        it(`${file} is the trend bag`, () => {
            const svg = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
            expect(svg).not.toContain(zigzag);
            expect(svg).not.toContain(listBag);
            expect(svg).toContain(trendArrow);
        });
    }

    it('the Make icon is a 512 by 512 PNG', () => {
        const png = readFileSync(new URL('../connectors/make/assets/icon.png', import.meta.url));
        expect(png.subarray(1, 4).toString()).toBe('PNG');
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([512, 512]);
    });
});
