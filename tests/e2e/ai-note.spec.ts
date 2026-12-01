// Photos made or edited with AI (the user, 2026-11-29): nothing is drawn on a photo and its words do not mention AI. The
// line that said some photos were made or edited with AI was removed in both languages (the user, 2026-12-01, told what
// that leaves unsaid; docs/compliance.md, C3 and H1). Which photos are such stays recorded (`ai: true`, photos.md).
import { expect, test, type Page } from '@playwright/test';

const PAGES = [
  { label: 'Hebrew', base: '/cabins', home: '/' },
  { label: 'English', base: '/en/cabins', home: '/en/' },
];

/** The elements of the page that draw "AI" over themselves with a pseudo-element. */
const drawnMarks = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('body *')]
      .filter((element) => getComputedStyle(element, '::after').content.includes('AI'))
      .map((element) => element.className),
  );

/** Every photo description on the page that mentions AI: image alt texts, link texts of the gallery and its data. */
const wordsAboutAi = (page: Page) =>
  page.evaluate(() =>
    [
      ...[...document.querySelectorAll('img')].map((image) => image.alt),
      ...[...document.querySelectorAll<HTMLElement>('[data-gallery-item]')].map(
        (link) => `${link.dataset.alt} ${link.getAttribute('aria-label') ?? ''} ${link.textContent}`,
      ),
    ].filter((text) => /\bAI\b|בינה מלאכותית/.test(text)),
  );

for (const { label, base, home } of PAGES) {
  test.describe(`photos made with AI, ${label}`, () => {
    for (const path of ['artist-estate', 'tarpat-18', 'maayan-a']) {
      test(`${path}: no line about them, nothing drawn on a photo and no word in a description`, async ({ page }) => {
        await page.goto(`${base}/${path}/`);
        expect(await drawnMarks(page)).toEqual([]);
        expect(await wordsAboutAi(page)).toEqual([]);
        await expect(page.locator('main')).not.toContainText(/בינה מלאכותית|artificial intelligence/i);
      });
    }

    test('the viewer draws nothing on a photo either', async ({ page }) => {
      await page.goto(`${base}/artist-estate/`);
      await page.locator('[data-gallery-all]').click();
      await expect(page.locator('[data-gallery-dialog]')).toBeVisible();
      expect(await drawnMarks(page)).toEqual([]);
      await expect(page.locator('[data-gallery-caption]')).not.toContainText('AI');
    });

    test('the home page carries no line about them', async ({ page }) => {
      await page.goto(home);
      expect(await drawnMarks(page)).toEqual([]);
      expect(await wordsAboutAi(page)).toEqual([]);
      await expect(page.locator('main')).not.toContainText(/בינה מלאכותית|artificial intelligence/i);
    });
  });
}
