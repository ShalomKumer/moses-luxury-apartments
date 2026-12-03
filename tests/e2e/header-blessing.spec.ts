// The small line at the top of the bar (the user, 2026-12-03): "בס"ד" on the Hebrew pages, "BS"D" on the English ones, centred
// in the bar and above the logo and the links, in every language and at both widths.
import { expect, test } from '@playwright/test';

const PAGES = [
  { label: 'Hebrew home', path: '/', text: 'בס"ד' },
  { label: 'English home', path: '/en/', text: 'BS"D' },
  { label: 'a Hebrew apartment', path: '/cabins/nobility-1/', text: 'בס"ד' },
  { label: 'an English apartment', path: '/en/cabins/nobility-1/', text: 'BS"D' },
];

for (const { label, path, text } of PAGES) {
  test(`${label}: the blessing is centred at the top of the bar, above the logo`, async ({ page }) => {
    await page.goto(path);
    const line = page.locator('.site-header__blessing');
    await expect(line).toHaveText(text);
    const bar = (await page.locator('.site-header').boundingBox())!;
    const place = (await line.boundingBox())!;
    expect(Math.abs(place.x + place.width / 2 - (bar.x + bar.width / 2))).toBeLessThanOrEqual(1);
    expect(place.y).toBeLessThanOrEqual(bar.y + 8);
    const logo = (await page.locator('.site-header__logo img').boundingBox())!;
    expect(logo.y).toBeGreaterThanOrEqual(place.y + place.height);
  });
}
