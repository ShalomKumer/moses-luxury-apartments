// The two navigation links under an apartment's address (the user, 2026-12-01): Waze and Google Maps with their marks.
// Plain links to the address, which a phone opens in the app and a computer opens as the site; nothing is embedded and
// nothing is loaded from either one before a click (L7).
import { expect, test } from '@playwright/test';

const PAGES = [
  { label: 'Hebrew', path: '/cabins/atzulat-hakikar-a/', hint: '(נפתח בכרטיסייה חדשה)' },
  { label: 'English', path: '/en/cabins/atzulat-hakikar-a/', hint: '(opens in a new tab)' },
];

for (const { label, path, hint } of PAGES) {
  test.describe(`the navigation links, ${label}`, () => {
    test('stand under the address, each with its mark and its name', async ({ page }) => {
      await page.goto(path);
      const links = page.locator('.cabin-facts__address .map-links a');
      await expect(links).toHaveCount(2);
      for (const [index, name] of ['Waze', 'Google Maps'].entries()) {
        await expect(links.nth(index)).toContainText(name);
        await expect(links.nth(index)).toContainText(hint);
        await expect(links.nth(index).locator('svg[aria-hidden="true"]')).toBeVisible();
        const box = (await links.nth(index).boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
    });

    // the user, 2026-12-01: each mark in its own colours; the name beside it stays in the text's colour
    test('draw each mark in its owner’s colours', async ({ page }) => {
      await page.goto(path);
      const fills = (index: number) =>
        page
          .locator('.map-links a')
          .nth(index)
          .locator('svg path')
          .evaluateAll((shapes) => shapes.map((shape) => getComputedStyle(shape).fill));
      expect(await fills(0)).toEqual(['rgb(51, 204, 255)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)']);
      expect([...(await fills(1))].sort()).toEqual(
        ['rgb(26, 115, 232)', 'rgb(234, 67, 53)', 'rgb(66, 133, 244)', 'rgb(251, 188, 4)', 'rgb(52, 168, 83)'].sort(),
      );
    });

    // the Hebrew address on both languages: the map services find it better than its English spelling
    test('lead to the apartment’s own address, in a new tab', async ({ page }) => {
      await page.goto(path);
      const links = page.locator('.cabin-facts__address .map-links a');
      const waze = new URL((await links.nth(0).getAttribute('href'))!);
      const google = new URL((await links.nth(1).getAttribute('href'))!);
      expect(waze.host).toBe('waze.com');
      expect(waze.searchParams.get('q')).toBe('רחוב חתם סופר 45, צפת');
      expect(google.host).toBe('www.google.com');
      expect(google.searchParams.get('query')).toBe('רחוב חתם סופר 45, צפת');
      for (const index of [0, 1]) {
        await expect(links.nth(index)).toHaveAttribute('target', '_blank');
        await expect(links.nth(index)).toHaveAttribute('rel', /noopener/);
      }
    });

    test('load nothing from the map services before a click', async ({ page }) => {
      const hosts: string[] = [];
      page.on('request', (request) => hosts.push(new URL(request.url()).host));
      await page.goto(path);
      await page.locator('.map-links').scrollIntoViewIfNeeded();
      await page.waitForLoadState('networkidle');
      expect(hosts.filter((host) => /waze|google/.test(host))).toEqual([]);
    });
  });
}
