// The small line at the top of the bar (the user, 2026-12-03): "בס"ד" on the Hebrew pages, "BS"D" on the English ones, centred
// in the bar, in the upper part of its height but not stuck to the top edge (the user asked for it lower, the same day), and
// never over the logo, a link or a button, in every language and at both widths.
import { expect, test } from '@playwright/test';

const PAGES = [
  { label: 'Hebrew home', path: '/', text: 'בס"ד' },
  { label: 'English home', path: '/en/', text: 'BS"D' },
  { label: 'a Hebrew apartment', path: '/cabins/nobility-1/', text: 'בס"ד' },
  { label: 'an English apartment', path: '/en/cabins/nobility-1/', text: 'BS"D' },
];

for (const { label, path, text } of PAGES) {
  test(`${label}: the blessing is centred, in the upper part of the bar, and covers nothing`, async ({ page }) => {
    await page.goto(path);
    const line = page.locator('.site-header__blessing');
    await expect(line).toHaveText(text);
    const bar = (await page.locator('.site-header').boundingBox())!;
    const place = (await line.boundingBox())!;
    expect(Math.abs(place.x + place.width / 2 - (bar.x + bar.width / 2))).toBeLessThanOrEqual(1);
    // its middle is above the middle of the bar, and lower than the very top (a fifth to two fifths of the height)
    const share = (place.y + place.height / 2 - bar.y) / bar.height;
    expect(share).toBeGreaterThanOrEqual(0.15);
    expect(share).toBeLessThanOrEqual(0.4);
    // it sits over nothing: the logo, the links, the language switch, the contact button and the menu button
    const covered = await page.evaluate(() => {
      // the line's paragraph is as wide as the bar: only its words count
      const words = document.createRange();
      words.selectNodeContents(document.querySelector('.site-header__blessing')!);
      const line = words.getBoundingClientRect();
      const shown = [
        ...document.querySelectorAll('.site-header__logo img, .site-header a, .site-header button'),
      ].filter((node) => (node as HTMLElement).offsetParent !== null);
      return shown
        .filter((node) => {
          const box = node.getBoundingClientRect();
          return box.left < line.right && box.right > line.left && box.top < line.bottom && box.bottom > line.top;
        })
        .map((node) => node.className || node.tagName);
    });
    expect(covered).toEqual([]);
  });
}
