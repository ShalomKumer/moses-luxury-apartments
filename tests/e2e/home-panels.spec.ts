// The home page's panels (the user, 2026-12-06 and 2026-12-07): every part stands on a panel of its own on the cream page, all of the same
// (the wide) width, with square corners, no border, a gap between them and a ground of its own; the footer is not a panel.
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
        nodes.map((node) => [...node.classList].find((name) => name.startsWith('panel--'))),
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

    test('all the panels have the same width, the top photo too (the user, 2026-12-07)', async ({ page }) => {
      await page.goto(path);
      const widths = await page
        .locator('main .panel')
        .evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
      expect(new Set(widths).size).toBe(1);
      // the wide measure: the page's width less a rem on each side, or 84rem (1344 px) on a wider screen
      const viewport = page.viewportSize()!.width;
      expect(widths[0]).toBe(Math.min(viewport - 32, 1344));
    });

    test('the corners are square and there is no border (the user, 2026-12-07)', async ({ page }) => {
      await page.goto(path);
      const look = await page
        .locator('main .panel')
        .evaluateAll((nodes) =>
          nodes.map((node) => [getComputedStyle(node).borderTopLeftRadius, getComputedStyle(node).borderTopWidth]),
        );
      for (const [radius, border] of look) {
        expect(radius).toBe('0px');
        expect(border).toBe('0px');
      }
    });

    test('there is a gap of at least 1.5rem between two panels (the user, 2026-12-07)', async ({ page }) => {
      await page.goto(path);
      const boxes = await page.locator('main .panel').evaluateAll((nodes) =>
        nodes.map((node) => {
          const box = node.getBoundingClientRect();
          return { top: box.top + scrollY, bottom: box.bottom + scrollY };
        }),
      );
      for (let index = 1; index < boxes.length; index++) {
        expect(boxes[index].top - boxes[index - 1].bottom).toBeGreaterThanOrEqual(24);
      }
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

    test('a panel has no frame, diamond, corners or border round it (the user, 2026-12-06)', async ({ page }) => {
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
