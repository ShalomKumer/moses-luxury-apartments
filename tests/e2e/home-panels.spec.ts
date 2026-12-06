// The home page's panels (the user, 2026-12-06): every part stands on a panel of its own on the cream page, as wide as the apartments'
// panel (the top photo's is wider), each with its own ground; the footer is not a panel.
import { expect, test } from '@playwright/test';

for (const { label, path } of [
  { label: 'Hebrew', path: '/' },
  { label: 'English', path: '/en/' },
]) {
  test.describe(`the home panels, ${label}`, () => {
    test('there are five panels: photo, about, apartments with the strip, reviews, points', async ({ page }) => {
      await page.goto(path);
      const panels = page.locator('main .panel');
      await expect(panels).toHaveCount(5);
      const classes = await panels.evaluateAll((nodes) =>
        nodes.map((node) => [...node.classList].find((name) => name.startsWith('panel--') && name !== 'panel--wide')),
      );
      expect(classes).toEqual(['panel--photo', 'panel--surface', 'panel--band', 'panel--gold', 'panel--sand']);
    });

    test('each panel has its own ground, and the grounds differ', async ({ page }) => {
      await page.goto(path);
      const grounds = await page
        .locator('main .panel')
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor));
      expect(new Set(grounds).size).toBe(grounds.length);
    });

    test('the panels are as wide as the apartments panel on a computer; the top photo is wider', async ({ page }) => {
      test.skip((page.viewportSize()?.width ?? 0) < 1280);
      await page.goto(path);
      const widths = await page
        .locator('main .panel')
        .evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
      const [photo, ...others] = widths;
      expect(new Set(others).size).toBe(1);
      expect(photo).toBeGreaterThan(others[0]);
    });

    test('the page keeps its cream ground between the panels and the footer is not a panel', async ({ page }) => {
      await page.goto(path);
      const body = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const panels = await page
        .locator('main .panel')
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor));
      expect(panels).not.toContain(body);
      await expect(page.locator('footer .panel')).toHaveCount(0);
    });

    test('a panel has no frame, diamond or corners round it (the user, 2026-12-06)', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('main .panel__corner')).toHaveCount(0);
      const content = await page
        .locator('main .panel')
        .first()
        .evaluate((node) => getComputedStyle(node, '::before').content);
      expect(['none', 'normal']).toContain(content);
    });
  });
}

test('the apartments page keeps its heading inside one band panel', async ({ page }) => {
  await page.goto('/apartments');
  await expect(page.locator('main .panel--band')).toHaveCount(1);
  await expect(page.locator('main .panel--band h1')).toHaveCount(1);
});
