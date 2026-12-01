// The user, 2026-12-01: no frame around the flag of the language switch, nor around the photo viewer's close button and
// arrows. The edge stays in the markup as a transparent one, so a forced-colours mode (Windows high contrast) still draws
// it, and the keyboard's focus ring stays.
import { expect, test, type Locator } from '@playwright/test';

/** The colour of an element's four edges, as the page paints them (a missing edge counts as transparent). */
const edges = (locator: Locator) =>
  locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return ['Top', 'Right', 'Bottom', 'Left'].map((side) => {
      const width = style.getPropertyValue(`border-${side.toLowerCase()}-width`);
      return width === '0px' ? 'rgba(0, 0, 0, 0)' : style.getPropertyValue(`border-${side.toLowerCase()}-color`);
    });
  });

const CLEAR = Array.from({ length: 4 }, () => 'rgba(0, 0, 0, 0)');

for (const home of ['/', '/en/']) {
  test(`${home}: the language switch is the flag alone, with no frame, and shows its focus`, async ({ page }) => {
    await page.goto(home);
    const link = page.locator('header [data-lang-switch]').filter({ visible: true });
    expect(await edges(link)).toEqual(CLEAR);
    const flag = link.locator('img');
    expect(await flag.evaluate((image) => getComputedStyle(image).outlineStyle)).toBe('none');
    expect(await edges(flag)).toEqual(CLEAR);
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    expect(await link.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe('none');
  });

  test(`${home}cabins/artist-estate/: the viewer’s close button and arrows have no frame`, async ({ page }) => {
    await page.goto(`${home}cabins/artist-estate/`);
    await page.locator('[data-gallery-all]').click();
    for (const control of ['[data-gallery-close]', '[data-gallery-prev]', '[data-gallery-next]']) {
      const button = page.locator(control);
      await expect(button).toBeVisible();
      expect(await edges(button), control).toEqual(CLEAR);
      // kept for a forced-colours mode, which paints a transparent edge
      expect(await button.evaluate((element) => getComputedStyle(element).borderTopStyle), control).toBe('solid');
    }
  });

  // the user, 2026-12-01: no white disc behind the arrows. They stand on the dark stage or on the photo itself, so the
  // chevron is light and carries a dark halo that holds it apart from a light photo (1.4.11).
  test(`${home}cabins/artist-estate/: the viewer’s arrows have no background, and still show`, async ({ page }) => {
    await page.goto(`${home}cabins/artist-estate/`);
    await page.locator('[data-gallery-all]').click();
    for (const control of ['[data-gallery-prev]', '[data-gallery-next]']) {
      const button = page.locator(control);
      const look = () =>
        button.evaluate((element) => {
          const style = getComputedStyle(element);
          const icon = getComputedStyle(element.querySelector('svg')!);
          return { background: style.backgroundColor, color: style.color, halo: icon.filter };
        });
      const resting = await look();
      expect(resting.background, control).toBe('rgba(0, 0, 0, 0)');
      expect(resting.color, control).toBe('rgb(255, 255, 255)');
      expect(resting.halo, control).toContain('drop-shadow');
      // pointed at, it darkens what is behind it; it never turns back into a white disc
      await button.hover();
      expect((await look()).background, control).not.toMatch(/^rgb\(2\d\d, 2\d\d, 2\d\d\)$/);
    }
  });
}
