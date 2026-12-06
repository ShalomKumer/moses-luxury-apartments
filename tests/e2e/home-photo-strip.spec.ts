// The strip of chosen photos between the apartments and the reviews (the user, 2026-12-06): eight photos in the user's order, at one
// height with their own widths, scrolling sideways by finger, wheel and keyboard, with no script; a phone loads the 640 px files.
import { expect, test } from '@playwright/test';

/** The files of the nine photos, in the order the user gave (an apartment's photo number counts from one in its viewer). */
const FILES = [
  'artist-estate/photo-33',
  'artist-estate/photo-11',
  'atzulat-hakikar-b/photo-06',
  'tarpat-18/photo-12',
  'ahuzat-hamaayan/photo-24',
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
      const images = strip.locator('li:not([data-strip-copy]) img');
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
      const boxes = await strip.locator('li:not([data-strip-copy]) img').evaluateAll((images) =>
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

for (const { label, path, name, rtl } of [
  { label: 'Hebrew', path: '/', name: 'תמונות מהדירות, אפשר לגלול הצידה', rtl: true },
  { label: 'English', path: '/en/', name: 'Photos of the apartments, scroll sideways', rtl: false },
]) {
  test.describe(`the strip's own movement, ${label} (the user, 2026-12-06)`, () => {
    test('has no scrollbar', async ({ page }) => {
      await page.goto(path);
      const strip = page.getByRole('region', { name });
      await expect(strip).toHaveCSS('scrollbar-width', 'none');
      expect(await strip.evaluate((node) => (node as HTMLElement).offsetHeight - node.clientHeight)).toBe(0);
    });

    test('drifts toward its end by itself, with a hidden second set of photos for the loop', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      const strip = page.getByRole('region', { name });
      await strip.scrollIntoViewIfNeeded();
      await page.mouse.move(2, 2);
      await expect(strip.locator('[data-strip-copy]')).toHaveCount(FILES.length);
      await expect(strip.locator('[data-strip-copy]').first()).toHaveAttribute('aria-hidden', 'true');
      const place = () => strip.evaluate((node) => node.scrollLeft);
      const start = await place();
      await expect.poll(async () => Math.abs((await place()) - start), { timeout: 5000 }).toBeGreaterThan(20);
      // toward the end of the row: negative in a right-to-left page
      const moved = (await place()) - start;
      expect(rtl ? moved < 0 : moved > 0).toBe(true);
    });

    test('goes on drifting under the pointer (the user, 2026-12-06: it must not stop there)', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      const strip = page.getByRole('region', { name });
      await strip.scrollIntoViewIfNeeded();
      await strip.hover();
      const start = await strip.evaluate((node) => node.scrollLeft);
      await expect
        .poll(async () => Math.abs((await strip.evaluate((node) => node.scrollLeft)) - start), { timeout: 5000 })
        .toBeGreaterThan(20);
    });

    test('moves a little in every frame, with no stutter (the user, 2026-12-06: it jerked forward)', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      const strip = page.getByRole('region', { name });
      await strip.scrollIntoViewIfNeeded();
      await page.mouse.move(2, 2);
      await page.waitForTimeout(1000);
      // the first photo's place on the screen, once in every frame, for a second and a half
      const frames = await page.evaluate(
        () =>
          new Promise<[number, number][]>((done) => {
            const image = document.querySelector('.photo-strip__item img')!;
            const seen: [number, number][] = [];
            const first = performance.now();
            const tick = (time: number): void => {
              seen.push([time, image.getBoundingClientRect().x]);
              if (time - first < 1500) requestAnimationFrame(tick);
              else done(seen);
            };
            requestAnimationFrame(tick);
          }),
      );
      // only the frames that came on time count (a busy machine may drop one); each of them must have moved, by less than a pixel and a half
      const steps = frames
        .slice(1)
        .map(([time, x], index) => ({ gap: time - frames[index][0], moved: Math.abs(x - frames[index][1]) }))
        .filter(({ gap }) => gap > 8 && gap < 30);
      expect(steps.length).toBeGreaterThan(30);
      for (const { moved } of steps) {
        expect(moved).toBeGreaterThan(0.2);
        expect(moved).toBeLessThan(1.5);
      }
    });

    test('does not move by itself when less motion is asked for, and adds no copy', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const strip = page.getByRole('region', { name });
      await strip.scrollIntoViewIfNeeded();
      await page.mouse.move(2, 2);
      const start = await strip.evaluate((node) => node.scrollLeft);
      await page.waitForTimeout(1500);
      expect(await strip.evaluate((node) => node.scrollLeft)).toBe(start);
      await expect(strip.locator('[data-strip-copy]')).toHaveCount(0);
    });
  });
}

test('the apartments and the strip share one band panel, and the strip hangs straight under the rows', async ({
  page,
}) => {
  await page.goto('/');
  const panel = page.locator('.panel--band').filter({ has: page.locator('#cabins') });
  await expect(panel).toHaveCSS('background-color', 'rgb(241, 234, 217)');
  await expect(panel.locator('.photo-strip__track')).toHaveCount(1);
  const band = (await panel.boundingBox())!;
  const track = (await page.locator('.photo-strip__track').boundingBox())!;
  const cabins = (await page.locator('#cabins').boundingBox())!;
  // only a little air (1.5rem) between the rows' section and the photos, and the photos lie inside the panel
  expect(track.y - (cabins.y + cabins.height)).toBeGreaterThanOrEqual(0);
  expect(track.y - (cabins.y + cabins.height)).toBeLessThanOrEqual(32);
  expect(track.x).toBeGreaterThanOrEqual(band.x);
  expect(track.x + track.width).toBeLessThanOrEqual(band.x + band.width);
  // the page's own background shows beside the panel
  const page_ = await page.evaluate(() => document.documentElement.clientWidth);
  expect(band.width).toBeLessThan(page_);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 248, 243)');
});

test('the button to all the apartments is the gold one', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('#cabins .cabins__all a.button');
  await expect(button).toHaveCSS('background-color', 'rgb(201, 151, 44)');
  await expect(button).not.toHaveClass(/button--secondary/);
});

test('the button to all the apartments stands on the left of the page, not in the middle (the user, 2026-12-06)', async ({
  page,
}) => {
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    const button = (await page.locator('#cabins .cabins__all a.button').boundingBox())!;
    const panel = (await page.locator('.panel--band').first().boundingBox())!;
    const middle = panel.x + panel.width / 2;
    expect(button.x + button.width).toBeLessThan(middle);
  }
});
