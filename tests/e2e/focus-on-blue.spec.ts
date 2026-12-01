// The keyboard's ring over the blue footer (2.4.7, 1.4.11): the ring is ink, which hardly shows on the blue, so every
// focused control there keeps the white halo around it. The two floating buttons have a shadow of their own, which must
// not take the halo away.
import { expect, test, type Locator, type Page } from '@playwright/test';

/** Gives an element the keyboard's focus (a script's focus() alone does not always match :focus-visible). */
async function focusByKeyboard(page: Page, target: Locator): Promise<void> {
  await expect(target).toBeVisible();
  await target.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(target).toBeFocused();
}

for (const selector of [
  '.site-footer nav a',
  '.site-footer [data-lead-form] input',
  '.site-footer [data-lead-form] button[type="submit"]',
  '[data-whatsapp-float]',
  '[data-back-to-top]',
]) {
  test(`${selector}: focused over the blue footer, it wears the white halo`, async ({ page }) => {
    // a long page with the blue footer under both floating buttons at its end
    await page.goto('/cabins/nobility-1/');
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    const target = page.locator(selector).first();
    await focusByKeyboard(page, target);
    // the white spread of 6px around the ink outline; a button's own soft shadow may follow it
    await expect(target).toHaveCSS('box-shadow', /rgb\(255, 255, 255\) 0px 0px 0px 6px/);
    await expect(target).toHaveCSS('outline-style', 'solid');
  });
}
