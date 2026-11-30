// Every apartment's address and price of a night, pinned to the owner's list (the user, 2026-11-30): a wrong figure on the
// page would be a false offer (H1), so a change here is made only on the owner's word.
import { describe, expect, it } from 'vitest';
import { listFiles, projectPath, readText } from './helpers/source-files';

/** slug: [home order, address in Hebrew, shekels, dollars] */
const OWNER_LIST: Record<string, [number, string, number, number]> = {
  'artist-estate': [0, 'רחוב יז 8, צפת', 5000, 1500],
  'atzulat-hakikar-a': [1, 'רחוב חתם סופר 45, צפת', 4000, 1200],
  'atzulat-hakikar-b': [2, 'רחוב תרפ"ט 12, צפת', 3000, 900],
  'tarpat-18': [3, 'רחוב תרפ"ט 18, צפת', 2000, 600],
  'ahuzat-hamaayan': [4, 'רחוב ט"ו 27, צפת', 2500, 750],
  'panorami-yerushalayim-97': [5, 'רחוב ירושלים 97, צפת', 3500, 1100],
  'avira-drashbi': [6, 'רחוב ירושלים 38, צפת', 2500, 800],
  'villa-bechaf-hei': [7, 'רחוב כ"ה 4, צפת', 2800, 850],
  'maayan-a': [8, 'רחוב ט"ו 27, צפת', 750, 225],
  'maayan-b': [9, 'רחוב ט"ו 27, צפת', 750, 225],
  'nobility-1': [10, 'רחוב ירושלים 60, צפת', 750, 225],
  'nobility-2': [11, 'רחוב ירושלים 60, צפת', 900, 275],
  'nobility-3': [12, 'רחוב ירושלים 60, צפת', 1200, 350],
  'tet-zayin-8': [13, 'רחוב ט"ז 8, צפת', 750, 225],
};

const files = listFiles('src/content/cabins', ['.md']);
const slugOf = (file: string) => projectPath(file).split('/').pop()!.replace('.md', '');

describe('the owner’s list of apartments', () => {
  it('covers every apartment, and no other', () => {
    expect(files.map(slugOf).sort()).toEqual(Object.keys(OWNER_LIST).sort());
  });

  it.each(files.map((file) => [slugOf(file), file]))('%s has its place, address and prices', (slug, file) => {
    const text = readText(file).replace(/\r/g, '');
    const [order, address, ils, usd] = OWNER_LIST[slug];
    expect(text).toContain(`\norder: ${order}\n`);
    expect(text).toContain(`\naddress:\n  he: ${address}\n  en: `);
    expect(text).toContain(`\npricePerNight:\n  ils: ${ils}\n  usd: ${usd}\n`);
  });

  it('no English address carries Hebrew letters', () => {
    for (const file of files) {
      const english = /\naddress:\r?\n {2}he: .*\r?\n {2}en: (.*)/.exec(readText(file))?.[1] ?? '';
      expect(english, slugOf(file)).toMatch(/^\d+ [A-Za-z' -]+ Street, Tzfat$/);
    }
  });
});
