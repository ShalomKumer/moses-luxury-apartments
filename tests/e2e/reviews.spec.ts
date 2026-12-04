// The guests' reviews (the user, 2026-12-03): three on the home page between the apartments and the three points, a button
// to all of them on /reviews, shown with initials only, no stars, no names, and our translation marked on the English page.
import { expect, test } from '@playwright/test';

const PAGES = [
  {
    label: 'Hebrew',
    home: '/',
    page: '/reviews/',
    href: '/reviews',
    heading: 'מה אומרים האורחים',
    pageTitle: 'לקוחות כתבו עלינו',
    all: 'לכל ההמלצות',
    translated: null,
    sourceNote: 'ביקורות מ-Google, נכון לדצמבר 2026',
  },
  {
    label: 'English',
    home: '/en/',
    page: '/en/reviews/',
    href: '/en/reviews',
    heading: 'What Our Guests Say',
    pageTitle: 'Reviews',
    all: 'All reviews',
    translated: 'Translated from Hebrew',
    sourceNote: 'Reviews from Google, as of December 2026',
  },
];

for (const { label, home, page: reviewsPage, href, heading, pageTitle, all, translated, sourceNote } of PAGES) {
  test.describe(`reviews, ${label}`, () => {
    test('a block taller than the window still rises: a short window, as when zoomed to 400%', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.setViewportSize({ width: 320, height: 256 });
      await page.goto(home);
      const inner = page.locator('.home-reviews__inner');
      await expect(page.locator('html')).toHaveAttribute('data-reveal-ready', '');
      // a quarter of this block is taller than the window, so a quarter of the block can never be seen at once
      expect((await inner.boundingBox())!.height).toBeGreaterThan(256 * 4);
      await inner.scrollIntoViewIfNeeded();
      await page.mouse.wheel(0, 300);
      await expect(inner).toHaveAttribute('data-revealed', '');
    });

    test('the home page shows three, between the apartments and the three points, with a button to all of them', async ({
      page,
    }) => {
      await page.goto(home);
      const section = page.locator('.home-reviews');
      await expect(section.getByRole('heading', { level: 2, name: heading })).toBeVisible();
      await expect(section.locator('figure.review')).toHaveCount(3);
      await expect(section.getByRole('link', { name: all })).toHaveAttribute('href', href);
      const y = async (selector: string) => (await page.locator(selector).first().boundingBox())!.y;
      expect(await y('#cabins')).toBeLessThan(await y('.home-reviews'));
      expect(await y('.home-reviews')).toBeLessThan(await y('.points'));
    });

    test('shows only initials, with no stars and no score', async ({ page }) => {
      await page.goto(home);
      const writers = await page.locator('.home-reviews .review__by bdi').allTextContents();
      expect(writers).toHaveLength(3);
      // initials only: no word of more than one letter
      for (const writer of writers) expect(writer).toMatch(/^[^\s.]\.[^\s.](\.[^\s.])?( .*)?$/);
      await expect(page.locator('.home-reviews')).not.toContainText(/★|⭐|[0-9](\.[0-9])?\s*\/\s*5/);
    });

    test('only the reviews page has the source note (the user, 2026-12-04), and nothing is loaded from Google', async ({
      page,
    }) => {
      // the home page's reviews have no source line and no link to Google (the user, 2026-12-03); its apartment rows hold Google Maps links of their own
      await page.goto(home);
      await expect(page.locator('.review-source')).toHaveCount(0);
      await expect(page.locator('.home-reviews a[href*="google"]')).toHaveCount(0);
      await expect(page.locator('iframe, script[src*="google"]')).toHaveCount(0);

      // the reviews page ends with the note; the link to the business's Google profile is a plain link that opens a new tab
      await page.goto(reviewsPage);
      await expect(page.locator('.review-source')).toHaveCount(1);
      await expect(page.locator('.review-source__note')).toContainText(sourceNote);
      await expect(page.locator('.review-source a')).toHaveCount(1);
      for (const link of await page.locator('.review-source a').all()) {
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', /noopener/);
      }
      await expect(page.locator('iframe, script[src*="google"]')).toHaveCount(0);
    });

    test('the page has its own heading, no sentence under it, and the contour lines in four corners', async ({
      page,
    }) => {
      await page.goto(reviewsPage);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(pageTitle);
      await expect(page.locator('.legal-head__summary')).toHaveCount(0);
      await expect(page.locator('.reviews-page .contour-art__set')).toHaveCount(4);
    });

    test('the page lists every review, one card each', async ({ page }) => {
      await page.goto(reviewsPage);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.locator('figure.review').count()).toBeGreaterThanOrEqual(3);
      await expect(
        page.getByRole('list', { name: label === 'Hebrew' ? 'המלצות אורחים' : 'Guest reviews' }),
      ).toBeVisible();
    });

    test(
      translated
        ? 'every card says it is a translation'
        : 'no card says it is a translation, the guests wrote in Hebrew',
      async ({ page }) => {
        await page.goto(reviewsPage);
        const cards = await page.locator('figure.review').count();
        await expect(page.locator('.review__note')).toHaveCount(translated ? cards : 0);
        if (translated) await expect(page.locator('.review__note').first()).toHaveText(translated);
      },
    );
  });
}

test('a review keeps the line breaks the guest wrote', async ({ page }) => {
  await page.goto('/reviews/');
  const style = await page
    .locator('.review__text')
    .first()
    .evaluate((node) => getComputedStyle(node).whiteSpace);
  expect(style).toBe('pre-line');
});
