// Photos made or edited with AI (the user, 2026-11-29): nothing is drawn on a photo and its words do not mention AI; one
// short line says that some photos were made or edited with AI and may differ from reality. It is under the gallery of an
// apartment that has such a photo, and once at the bottom of the home page.
import { expect, test, type Page } from '@playwright/test';

const PAGES = [
  {
    label: 'Hebrew',
    base: '/cabins',
    home: '/',
    note: 'חלק מהתמונות נוצרו או נערכו בבינה מלאכותית, וייתכנו הבדלים מהמציאות.',
  },
  {
    label: 'English',
    base: '/en/cabins',
    home: '/en/',
    note: 'Some photos were created or edited with artificial intelligence and may differ from reality.',
  },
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

for (const { label, base, home, note } of PAGES) {
  test.describe(`photos made with AI, ${label}`, () => {
    for (const id of ['artist-estate', 'tarpat-18', 'villa-bechaf-hei']) {
      test(`${id}: nothing is drawn on a photo, and one line under the gallery says it`, async ({ page }) => {
        await page.goto(`${base}/${id}/`);
        expect(await drawnMarks(page)).toEqual([]);
        expect(await wordsAboutAi(page)).toEqual([]);
        const line = page.locator('.ai-note');
        await expect(line).toHaveCount(1);
        await expect(line).toHaveText(note);
        await expect(line).toBeVisible();
        expect(await page.locator('.gallery + .ai-note').count()).toBe(1);
      });
    }

    test('the viewer draws nothing on a photo either', async ({ page }) => {
      await page.goto(`${base}/artist-estate/`);
      await page.locator('[data-gallery-all]').click();
      await expect(page.locator('[data-gallery-dialog]')).toBeVisible();
      expect(await drawnMarks(page)).toEqual([]);
      await expect(page.locator('[data-gallery-caption]')).not.toContainText('AI');
    });

    test('the home page says it once, after everything else, and marks no photo', async ({ page }) => {
      await page.goto(home);
      expect(await drawnMarks(page)).toEqual([]);
      expect(await wordsAboutAi(page)).toEqual([]);
      const line = page.locator('.ai-note');
      await expect(line).toHaveCount(1);
      await expect(line).toHaveText(note);
      await expect(line).toBeVisible();
      const endsThePage = await line.evaluate((element) => {
        const main = element.closest('main');
        return !element.nextElementSibling && main?.lastElementChild?.contains(element) === true;
      });
      expect(endsThePage).toBe(true);
    });

    for (const id of ['maayan-a', 'maayan-b']) {
      test(`${id}: with no AI photo of its own, the line is under the other apartments' photos`, async ({ page }) => {
        await page.goto(`${base}/${id}/`);
        const line = page.locator('.ai-note');
        await expect(line).toHaveCount(1);
        await expect(line).toHaveText(note);
        await expect(line).toBeVisible();
        await expect(page.locator('.cabin__more .ai-note')).toHaveCount(1);
        await expect(page.locator('.gallery + .ai-note')).toHaveCount(0);
      });
    }
  });
}
