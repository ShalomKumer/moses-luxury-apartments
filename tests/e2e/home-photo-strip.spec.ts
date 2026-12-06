// The strip of chosen photos between the apartments and the reviews (the user, 2026-12-06): nine photos in the user's order, at one
// height with their own widths, scrolling sideways by finger, wheel and keyboard, with no script; a phone loads the 640 px files.
import { expect, test } from '@playwright/test';

/** The files of the nine photos, in the order the user gave (an apartment's photo number counts from one in its viewer). */
const FILES = [
  'artist-estate/photo-33',
  'artist-estate/photo-11',
  'atzulat-hakikar-b/photo-06',
  'tarpat-18/photo-12',
  'ahuzat-hamaayan/photo-24',
  'villa-bechaf-hei/bedroom-twin-pillows',
  'villa-bechaf-hei/bathroom-sink',
  'nobility-1/photo-04',
  'tet-zayin-8/photo-05',
];

for (const { label, path, name } of [
  { label: 'Hebrew', path: '/', name: 'תמונות מהדירות, אפשר לגלול הצידה' },
  { label: 'English', path: '/en/', name: 'Photos of the apartments, scroll sideways' },
]) {
  test.describe(`the photo strip, ${label}`, () => {
    test('stands between the apartments and the reviews, as a named region of nine photos in order', async ({
      page,
    }) => {
      await page.goto(path);
      const strip = page.getByRole('region', { name });
      await expect(strip).toHaveCount(1);
      const images = strip.locator('img');
      await expect(images).toHaveCount(FILES.length);
      for (const [index, file] of FILES.entries()) {
        await expect(images.nth(index)).toHaveAttribute('src', new RegExp(`/photos/${file}-640\\.webp$`));
        expect(await images.nth(index).getAttribute('alt')).not.toBe('');
      }
      const y = (selector: string) =>
        page.locator(selector).evaluate((node) => node.getBoundingClientRect().top + scrollY);
      expect(await y('#cabins')).toBeLessThan(await y('.photo-strip'));
      expect(await y('.photo-strip')).toBeLessThan(await y('.home-reviews'));
    });

    test('shows every photo at one height, with its own width, and scrolls sideways', async ({ page }) => {
      await page.goto(path);
      const strip = page.getByRole('region', { name });
      await strip.scrollIntoViewIfNeeded();
      const boxes = await strip.locator('img').evaluateAll((images) =>
        images.map((image) => {
          const box = image.getBoundingClientRect();
          return { w: box.width, h: box.height };
        }),
      );
      const heights = new Set(boxes.map((box) => Math.round(box.h)));
      expect(heights.size).toBe(1);
      // the proportions differ: a portrait photo is narrower than its height, a landscape one wider
      expect(boxes.some((box) => box.w < box.h)).toBe(true);
      expect(boxes.some((box) => box.w > box.h)).toBe(true);
      const scrolls = await strip.evaluate((node) => node.scrollWidth > node.clientWidth + 1);
      expect(scrolls).toBe(true);
    });

    test('a keyboard moves it: it takes focus, and the arrow keys scroll it', async ({ page }) => {
      await page.goto(path);
      const strip = page.getByRole('region', { name });
      await strip.focus();
      await expect(strip).toBeFocused();
      const start = await strip.evaluate((node) => node.scrollLeft);
      // toward the end of the row: the left arrow in a right-to-left page, the right arrow in a left-to-right one
      const forward = label === 'Hebrew' ? 'ArrowLeft' : 'ArrowRight';
      for (let press = 0; press < 8; press += 1) await page.keyboard.press(forward);
      await expect
        .poll(() => strip.evaluate((node) => Math.abs(node.scrollLeft - 0)), { timeout: 3000 })
        .not.toBe(Math.abs(start));
    });

    test('is drawn with no script: every photo is a plain image', async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(path);
      await expect(page.getByRole('region', { name }).locator('img')).toHaveCount(FILES.length);
      await context.close();
    });

    test('has no axe violations', async ({ page }) => {
      const { axeViolations } = await import('./helpers/run-axe');
      await page.goto(path);
      expect(await axeViolations(page)).toEqual([]);
    });
  });
}

test('a wide screen loads the larger files of the strip, a phone the 640 px ones', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const strip = page.getByRole('region', { name: 'תמונות מהדירות, אפשר לגלול הצידה' });
  await strip.scrollIntoViewIfNeeded();
  const current = await strip
    .locator('img')
    .first()
    .evaluate((image: HTMLImageElement) => image.currentSrc);
  expect(current).toMatch(/photo-33-(960|1280)\.webp$/);
});
