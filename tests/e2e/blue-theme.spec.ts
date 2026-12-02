// The blue of Safed (the user, 2026-12-01: RAL 5000 as Nirlat shows it, #17336b; option "C" of the three shown): the
// headings, the links and the icons of the facts and the outline buttons (the footer was blue for a day, then white, and is
// black with gold words since 2026-12-02). Gold stays the leading accent.
import { expect, test } from '@playwright/test';
import { axeViolations } from './helpers/run-axe';

const BLUE = 'rgb(23, 51, 107)';
const WHITE = 'rgb(255, 255, 255)';

test('headings, links, fact icons and outline buttons are blue; the headline over the photo stays white', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#cabins-title')).toHaveCSS('color', BLUE);
  await expect(page.locator('.row__name').first()).toHaveCSS('color', BLUE);
  await expect(page.locator('.row .capacity .icon').first()).toHaveCSS('color', BLUE);
  await expect(page.locator('.point svg').first()).toHaveCSS('color', BLUE);
  const outline = page.locator('.row .button--secondary').first();
  await expect(outline).toHaveCSS('color', BLUE);
  await expect(outline).toHaveCSS('border-top-color', BLUE);
  await expect(page.locator('.hero h1')).toHaveCSS('color', WHITE);
});

// the user, 2026-12-02: the footer is black with gold words, on every page (the credit under it is light)
const BLACK = 'rgb(18, 16, 14)';
const GOLD = 'rgb(217, 174, 76)';
for (const path of ['/', '/property-management/', '/en/privacy/']) {
  test(`${path}: the footer is black with gold words, links and form labels`, async ({ page }) => {
    await page.goto(path);
    const footer = page.locator('.site-footer');
    await expect(footer).toHaveCSS('background-color', BLACK);
    await expect(footer.locator('.site-footer__title').first()).toHaveCSS('color', GOLD);
    await expect(footer.locator('nav a').first()).toHaveCSS('color', GOLD);
    await expect(footer.locator('[data-lead-form] label').first()).toHaveCSS('color', GOLD);
    await expect(footer.locator('.site-footer__ways .icon').first()).toHaveCSS('color', GOLD);
  });
}

test('a mistake in the footer’s form is written in a pale rose that reads on the black, and axe finds nothing', async ({
  page,
}) => {
  await page.goto('/about/');
  await page.locator('.site-footer [data-lead-form] button[type="submit"]').click();
  const error = page.locator('.site-footer .lead__error').first();
  await expect(error).toBeVisible();
  await expect(error).toHaveCSS('color', 'rgb(255, 214, 204)');
  expect(await axeViolations(page)).toEqual([]);
});
