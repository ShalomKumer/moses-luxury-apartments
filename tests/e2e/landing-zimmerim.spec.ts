// The landing page for "צימרים בצפת" (the user, 2026-12-04): it lists every apartment (five open, the rest folded), is linked from
// the footer and from the Safed page, and is not a link of the menu.
import { expect, test } from '@playwright/test';

const PAGES = [
  {
    label: 'Hebrew',
    path: '/zimmerim-safed/',
    safed: '/safed/',
    link: '/zimmerim-safed',
    title: 'צימרים בצפת | דירות מוזס',
  },
  {
    label: 'English',
    path: '/en/zimmerim-safed/',
    safed: '/en/safed/',
    link: '/en/zimmerim-safed',
    title: 'Holiday Apartments in Safed | Moses Luxury Apartments',
  },
];

for (const { label, path, safed, link, title } of PAGES) {
  test.describe(`the landing page, ${label}`, () => {
    test('has its own title and lists all the apartments, five open and the rest folded', async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(title);
      const rows = page.locator('.info-apartments .row');
      const total = await rows.count();
      expect(total).toBeGreaterThanOrEqual(5);
      await expect(page.locator('.info-apartments > .rows > li')).toHaveCount(5);
      await expect(page.locator('.info-apartments details.more .row')).toHaveCount(total - 5);
    });

    test('is linked from the footer and from the Safed page, and not from the menu', async ({ page }) => {
      await page.goto(safed);
      await expect(page.locator('header').locator(`a[href="${link}"]`)).toHaveCount(0);
      await expect(page.locator('footer').locator(`a[href="${link}"]`)).toHaveCount(1);
      await expect(page.locator('main').locator(`a[href="${link}"]`)).toHaveCount(1);
    });

    test('carries no structured data and no rating', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
      await expect(page.locator('main')).not.toContainText(/★|⭐/);
    });
  });
}
