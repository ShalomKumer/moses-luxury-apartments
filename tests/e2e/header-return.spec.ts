// The top bar (the user, 2026-11-29): it is at the top of the page, leaves on the way down and comes back on the way up.
// Because it then floats over the page, a focused link must never end up under it (2.4.11), and a part of a page reached by
// a link must start below it. Without JavaScript it stays
// where it was: at the top of the page only.
import { expect, test, type Page } from '@playwright/test';
import { obscuredFocus } from './helpers/focus-obscured';

/** Where the header's box is against the window: its top and bottom, in pixels. */
const headerBox = (page: Page) =>
  page.locator('.site-header').evaluate((node) => {
    const { top, bottom } = node.getBoundingClientRect();
    return { top: Math.round(top), bottom: Math.round(bottom) };
  });

/** Scrolls at once to a height, as a visitor's finger would end there, and lets the page's scroll handler run. */
async function scrollTo(page: Page, y: number): Promise<void> {
  await page.evaluate(async (to) => {
    window.scrollTo({ top: to, behavior: 'instant' });
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, y);
}

for (const path of ['/safed/', '/en/safed/', '/']) {
  test.describe(`the returning top bar on ${path}`, () => {
    test('leaves on the way down, comes back on the way up, and is whole again at the top', async ({ page }) => {
      await page.goto(path);
      expect((await headerBox(page)).top).toBe(0);
      await scrollTo(page, 1500);
      await expect.poll(async () => (await headerBox(page)).bottom).toBeLessThanOrEqual(0);
      await scrollTo(page, 1300);
      await expect.poll(async () => (await headerBox(page)).top).toBe(0);
      await scrollTo(page, 1600);
      await expect.poll(async () => (await headerBox(page)).bottom).toBeLessThanOrEqual(0);
      await scrollTo(page, 0);
      await expect.poll(async () => (await headerBox(page)).top).toBe(0);
    });

    test('comes back when the keyboard reaches one of its links', async ({ page }) => {
      await page.goto(path);
      await scrollTo(page, 1500);
      await expect.poll(async () => (await headerBox(page)).bottom).toBeLessThanOrEqual(0);
      await page.locator('.site-header__logo').evaluate((node: HTMLElement) => node.focus({ preventScroll: true }));
      await expect.poll(async () => (await headerBox(page)).top).toBe(0);
    });
  });
}

// an apartment's page too: its booking card sticks to the top under the bar
for (const path of ['/safed/', '/en/terms/', '/en/', '/cabins/villa-bechaf-hei/']) {
  test(`going back up ${path} by keyboard never leaves the focused element under the bar (2.4.11)`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    expect(await obscuredFocus(page, 'Shift+Tab')).toEqual([]);
  });
}

test('a part of the home page reached from another page starts below the bar', async ({ page }) => {
  await page.goto('/');
  await scrollTo(page, 4000);
  await page.evaluate(() => (location.hash = 'cabins'));
  await expect
    .poll(async () => {
      const heading = await page.locator('#cabins-title').boundingBox();
      return heading!.y >= Math.max(0, (await headerBox(page)).bottom);
    })
    .toBe(true);
});

/** Waits until the page has stopped scrolling (a jump to a part of a page is a smooth scroll). */
async function scrollSettled(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((done) => {
        let last = window.scrollY;
        let still = 0;
        const look = () => {
          still = window.scrollY === last ? still + 1 : 0;
          last = window.scrollY;
          if (still >= 4) done(Math.round(last));
          else window.setTimeout(look, 100);
        };
        window.setTimeout(look, 100);
      }),
  );
}

/** Follows a link of the menu: in the header's row on a wide screen, in the drawer on a phone. */
async function followMenuLink(page: Page, name: string): Promise<void> {
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    await page.locator('[data-menu-open]').click();
    await page.locator('dialog#site-menu').getByRole('link', { name, exact: true }).click();
  } else {
    await page.locator('.site-header__nav').getByRole('link', { name, exact: true }).click();
  }
}

for (const { from, name, target } of [
  { from: '/', name: 'הדירות שלנו', target: '#cabins-title' },
  { from: '/', name: 'יצירת קשר', target: '#contact-title' },
  { from: '/en/', name: 'Our Apartments', target: '#cabins-title' },
  { from: '/about/', name: 'הדירות שלנו', target: '#cabins-title' },
  { from: '/safed/', name: 'יצירת קשר', target: '#contact-title' },
]) {
  test(`after "${name}" from ${from} the bar stays, then leaves on the way down and returns on the way up`, async ({
    page,
  }) => {
    await page.goto(from);
    await followMenuLink(page, name);
    await expect(page.locator(target)).toBeInViewport();
    const landed = await scrollSettled(page);
    // longer than the bar's own wait for the jump to end
    await page.waitForTimeout(500);
    expect((await headerBox(page)).top).toBe(0);
    const heading = (await page.locator(target).boundingBox())!;
    expect(heading.y).toBeGreaterThanOrEqual((await headerBox(page)).bottom);
    // the footer's contact part ends the page, so "down" is tried only where there is room for it
    const room = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    if (room - landed >= 300) {
      await scrollTo(page, landed + 300);
      await expect.poll(async () => (await headerBox(page)).bottom).toBeLessThanOrEqual(0);
    } else {
      await scrollTo(page, landed - 400);
      await scrollTo(page, landed - 100);
      await expect.poll(async () => (await headerBox(page)).bottom).toBeLessThanOrEqual(0);
    }
    await scrollTo(page, (await page.evaluate(() => window.scrollY)) - 150);
    await expect.poll(async () => (await headerBox(page)).top).toBe(0);
  });
}

test('after the drawer is opened and closed by a tap, the bar still leaves on the way down', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 1024, 'the drawer is the narrow screen menu');
  await page.goto('/safed/');
  await page.locator('[data-menu-open]').click();
  await page.locator('dialog#site-menu [data-menu-close]').click();
  await expect(page.locator('dialog#site-menu')).toBeHidden();
  await scrollTo(page, 1500);
  await expect.poll(async () => (await headerBox(page)).bottom).toBeLessThanOrEqual(0);
});

test.describe('the top bar without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('scrolls away with the page and does not float over it', async ({ page }) => {
    await page.goto('/safed/');
    await expect(page.locator('.site-header')).toHaveCSS('position', 'static');
  });
});
