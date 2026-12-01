// The legal pages and the 404 page (docs/design/legal.md), in a real browser: the page head, the published texts (no
// draft notice and nothing left to fill), the accessibility statement's way to reach the business, the cancellation
// fees, the current policy in the footer, and the 404's two ways on.
import { expect, test } from '@playwright/test';
import { obscuredFocus } from './helpers/focus-obscured';
import { axeViolations } from './helpers/run-axe';

const PAGES = [
  { base: '', label: 'Hebrew', home: 'חזרה לדף הבית' },
  { base: '/en', label: 'English', home: 'Back to the home page' },
];

for (const { base, label, home } of PAGES) {
  test.describe(`legal pages, ${label}`, () => {
    test('the head shows the title, the summary and the date, with one h1', async ({ page }) => {
      await page.goto(`${base}/privacy/`);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.legal-head time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
      await expect(page.locator('.legal-head__summary')).not.toBeEmpty();
    });

    test('shows no table of contents, on a computer or a phone', async ({ page }) => {
      await page.goto(`${base}/terms/`);
      await expect(page.locator('.toc')).toHaveCount(0);
      await expect(page.locator('.legal__text h2').first()).toBeVisible();
    });

    // the user's own cancellation policy (2026-12-01): three fees by the time of the notice, and no draft left
    test('the cancellation policy lists its three fees, with nothing left to fill', async ({ page }) => {
      await page.goto(`${base}/cancellation/`);
      const fees = page.locator('.legal__text li');
      await expect(fees).toHaveCount(3);
      await expect(fees.nth(0)).toContainText('14');
      await expect(fees.nth(1)).toContainText('50%');
      await expect(fees.nth(2)).toContainText('100%');
      await expect(page.locator('.to-fill')).toHaveCount(0);
      await expect(page.locator('.draft-notice')).toHaveCount(0);
      await expect(page.locator('h1')).toHaveText(
        base ? 'Cancellation Policy and Cancellation Fees' : 'מדיניות ביטולים ודמי ביטול',
      );
    });

    test('the footer marks the current policy and only that one', async ({ page }) => {
      await page.goto(`${base}/cancellation/`);
      const current = page.locator('.site-footer a[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveAttribute('href', new RegExp(`${base}/cancellation/?$`));
    });

    test('a very long title wraps and the page never scrolls sideways', async ({ page }) => {
      await page.goto(`${base}/privacy/`);
      await page.locator('h1').evaluate((node) => {
        node.textContent = `${'Privacy '.repeat(30)}${'x'.repeat(60)}`;
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    // the user's accessibility statement; the empty coordinator card and the draft notice were removed by the user
    // (2026-12-01), so the way to reach the business about accessibility is written in the text itself
    test('the accessibility statement carries the user’s sections and a way to reach the business', async ({
      page,
    }) => {
      await page.goto(`${base}/accessibility/`);
      await expect(page.locator('.legal__text h2')).toHaveCount(6);
      await expect(page.locator('.legal__text')).toContainText(base ? 'IS 5568' : 'ת"י 5568');
      await expect(page.locator('.legal__text a[href="tel:+972534369490"]')).toBeVisible();
      await expect(page.locator('.legal__text a[href^="mailto:"]')).toBeVisible();
      await expect(page.locator('.coordinator')).toHaveCount(0);
    });

    test('no legal page is left as a draft, with a part to fill', async ({ page }) => {
      for (const slug of ['privacy', 'terms', 'cancellation', 'accessibility']) {
        await page.goto(`${base}/${slug}/`);
        await expect(page.locator('.draft-notice'), slug).toHaveCount(0);
        await expect(page.locator('.to-fill'), slug).toHaveCount(0);
        await expect(page.locator('main'), slug).not.toContainText(
          /להשלמה|למילוי|To be provided|To be completed following|TO FILL|To fill/,
        );
      }
    });

    // the user's terms and the privacy policy written for them (2026-12-01) are published: no draft, nothing to fill
    for (const slug of ['terms', 'privacy']) {
      test(`${slug} is published: no draft notice, nothing left to fill, and axe finds nothing`, async ({ page }) => {
        await page.goto(`${base}/${slug}/`);
        await expect(page.locator('.draft-notice')).toHaveCount(0);
        await expect(page.locator('.to-fill')).toHaveCount(0);
        await expect(page.locator('.legal__text')).not.toContainText(/להשלמה|למילוי|TO FILL|To fill|\[/);
        await expect(page.locator('.legal__text a[href^="tel:+972534369490"]').first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
      });
    }

    test('the terms keep the eleven sections, and one cancellation rule: the policy’s page', async ({ page }) => {
      await page.goto(`${base}/terms/`);
      const numbered = page.locator('.legal__text h2').filter({ hasText: /^\d+\. / });
      await expect(numbered).toHaveCount(11);
      const text = page.locator('.legal__text');
      await expect(text.locator(`a[href="${base}/cancellation"]`)).toBeVisible();
      // the clauses that gave other fees are gone; the full refund when war keeps the guests away stays
      await expect(text).not.toContainText(base ? '10 days' : '10 ימים');
      await expect(text).toContainText(base ? 'full refund' : 'החזר מלא');
      await expect(text).toContainText('15:00');
      await expect(text).toContainText('18');
    });

    test('no focused element is hidden behind a stuck bar', async ({ page }) => {
      await page.goto(`${base}/accessibility/`);
      expect(await obscuredFocus(page)).toEqual([]);
    });

    test('the 404 page has two ways on in this language', async ({ page }) => {
      await page.goto('/404.html');
      const block = page.locator(`section[lang="${base ? 'en' : 'he'}"]`);
      await expect(block.locator('h1')).toHaveCount(1);
      await expect(block.locator('.not-found__number')).toHaveAttribute('aria-hidden', 'true');
      await expect(block.getByRole('link', { name: home })).toBeVisible();
      await expect(block.locator('.not-found__ways a')).toHaveCount(2);
    });
  });
}
