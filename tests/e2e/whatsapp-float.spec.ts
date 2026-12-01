// The floating WhatsApp button (the user, 2026-11-29): on every page, in the bottom corner the language starts on (right in
// Hebrew, left in English), a plain link that opens a message to the site's number in a new tab. It covers neither the
// "back to top" button nor an apartment's request bar.
import { expect, test } from '@playwright/test';

const PAGES = [
  { path: '/', rtl: true, name: 'שליחת הודעה בוואטסאפ' },
  { path: '/cabins/nobility-1/', rtl: true, name: 'שליחת הודעה בוואטסאפ' },
  { path: '/privacy/', rtl: true, name: 'שליחת הודעה בוואטסאפ' },
  { path: '/en/', rtl: false, name: 'Send us a WhatsApp message' },
  { path: '/en/about/', rtl: false, name: 'Send us a WhatsApp message' },
  { path: '/en/cabins/nobility-1/', rtl: false, name: 'Send us a WhatsApp message' },
];

for (const { path, rtl, name } of PAGES) {
  test.describe(`the WhatsApp button on ${path}`, () => {
    test('opens a message to the site number in a new tab, and says so', async ({ page }) => {
      await page.goto(path);
      const button = page.locator('[data-whatsapp-float]');
      await expect(button).toHaveCount(1);
      await expect(button).toBeVisible();
      await expect(button).toHaveAccessibleName(new RegExp(name));
      await expect(button).toHaveAttribute('href', /^https:\/\/wa\.me\/972534369490\?text=.+/);
      await expect(button).toHaveAttribute('target', '_blank');
      await expect(button).toHaveAttribute('rel', /noopener/);
    });

    test('sits in the bottom corner the language starts on, clear of the other buttons', async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
      // it is measured where it comes to rest, after its entrance
      await expect(page.locator('[data-whatsapp-float]')).toBeVisible();
      await page
        .locator('[data-whatsapp-float]')
        .evaluate((node) => Promise.all(node.getAnimations({ subtree: true }).map((animation) => animation.finished)));
      const { width, height } = page.viewportSize()!;
      const box = (await page.locator('[data-whatsapp-float]').boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(48);
      expect(box.y + box.height).toBeLessThanOrEqual(height);
      expect(box.y).toBeGreaterThan(height / 2);
      const fromSide = rtl ? width - (box.x + box.width) : box.x;
      expect(fromSide).toBeGreaterThanOrEqual(0);
      expect(fromSide).toBeLessThanOrEqual(40);
      for (const selector of ['[data-back-to-top]', '.jump .button']) {
        const other = page.locator(selector);
        if ((await other.count()) === 0 || !(await other.isVisible())) continue;
        const o = (await other.boundingBox())!;
        const apart =
          o.x + o.width <= box.x || o.x >= box.x + box.width || o.y + o.height <= box.y || o.y >= box.y + box.height;
        expect(apart, `${selector} is under the button`).toBe(true);
      }
    });
  });
}

// the user, 2026-12-01: it comes in a second after the page, with a short animation; less than five seconds in all, so it
// needs no stop button (2.2.2), and a visitor who asked for less motion gets it with no movement
for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`comes in after a second, ${reducedMotion === 'reduce' ? 'without movement when asked' : 'with a short animation'}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/about/');
    const button = page.locator('[data-whatsapp-float]');
    const entrance = await button.evaluate((node) =>
      node.getAnimations({ subtree: true }).map((animation) => {
        const timing = animation.effect!.getComputedTiming();
        const frames = (animation.effect as KeyframeEffect).getKeyframes();
        return {
          delay: timing.delay,
          end: timing.endTime as number,
          moves: frames.some((frame) => 'transform' in frame || 'scale' in frame || 'translate' in frame),
        };
      }),
    );
    expect(Math.min(...entrance.map((part) => part.delay!))).toBe(1000);
    expect(Math.max(...entrance.map((part) => part.end))).toBeLessThanOrEqual(5000);
    expect(entrance.some((part) => part.moves)).toBe(reducedMotion === 'no-preference');
    await expect(button).toBeVisible({ timeout: 3000 });
  });
}

test('is not there to be pressed during its first second', async ({ page }) => {
  await page.goto('/about/');
  const button = page.locator('[data-whatsapp-float]');
  await button.evaluate((node) => {
    for (const animation of node.getAnimations({ subtree: true })) {
      animation.pause();
      animation.currentTime = 500;
    }
  });
  await expect(button).toBeHidden();
});
