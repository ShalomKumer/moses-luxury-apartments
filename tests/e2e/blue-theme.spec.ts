// The blue of Safed (the user, 2026-12-01: RAL 5000 as Nirlat shows it, #17336b; option "C" of the three shown): the
// headings, the links, the icons of the facts, the outline buttons and the whole footer. Gold stays the leading accent.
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

for (const path of ['/', '/property-management/', '/en/privacy/']) {
  test(`${path}: the footer is blue, with white words and light gold links`, async ({ page }) => {
    await page.goto(path);
    const footer = page.locator('.site-footer');
    await expect(footer).toHaveCSS('background-color', BLUE);
    await expect(footer.locator('.site-footer__title').first()).toHaveCSS('color', WHITE);
    await expect(footer.locator('nav a').first()).toHaveCSS('color', 'rgb(240, 207, 126)');
    await expect(footer.locator('[data-lead-form] label').first()).toHaveCSS('color', WHITE);
  });
}

// a dark red on blue could not be read: the footer's form has its own, light error colour
test('a mistake in the footer’s form is written in a colour that reads on blue', async ({ page }) => {
  await page.goto('/about/');
  await page.locator('.site-footer [data-lead-form] button[type="submit"]').click();
  const error = page.locator('.site-footer .lead__error').first();
  await expect(error).toBeVisible();
  await expect(error).toHaveCSS('color', 'rgb(255, 214, 204)');
  expect(await axeViolations(page)).toEqual([]);
});
