// The carousel of an apartment's row on the home page (the user, 2026-12-02): the main photo never changes; the three small
// ones under it move along by one place every two seconds, going round through the apartment's other photos, with arrows, a
// swipe and a pause button; a click on any of the photos opens the apartment's page.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { axeViolations } from './helpers/run-axe';

const PAGES = [
  {
    path: '/',
    label: 'Hebrew',
    rtl: true,
    previous: 'התמונות הקודמות',
    next: 'התמונות הבאות',
    pause: 'עצירת החלפת התמונות',
    play: 'המשך החלפת התמונות',
  },
  {
    path: '/en/',
    label: 'English',
    rtl: false,
    previous: 'Previous photos',
    next: 'Next photos',
    pause: 'Pause the photo changes',
    play: 'Resume the photo changes',
  },
];

/** One small photo of an apartment, as its data file holds it. */
interface SmallPhoto {
  thumb: string;
  keep?: string;
}

/** The first row of the list, scrolled into view and drawn by the script, with its small photos as the data file holds them. */
async function firstRow(page: Page): Promise<{ row: Locator; id: string; small: SmallPhoto[]; main: string }> {
  const row = page.locator('#cabins article.row[data-carousel-id]').first();
  await row.scrollIntoViewIfNeeded();
  await expect(row.locator('.row__media')).toHaveAttribute('data-ready', '');
  await expect(row.locator('.row__thumbs img')).toHaveCount(3);
  const id = (await row.getAttribute('data-carousel-id'))!;
  const small = (await (await page.request.get(`/carousel/${id}.json`)).json()) as SmallPhoto[];
  const main = (await row.locator('.row__photo').getAttribute('src'))!;
  return { row, id, small, main };
}

/** Holds the pointer over the row: the clock stops, so a test is not moved on by the two seconds. */
async function hold(row: Locator): Promise<void> {
  await row.locator('.row__media').hover();
}

/**
 * Presses a control the way a screen reader does (the pause button is out of sight until the keyboard reaches it, so it has no
 * place on the screen to click).
 */
async function press(button: Locator): Promise<void> {
  await button.dispatchEvent('click');
}

/** The files of the three small photos under the main one, in order. */
const thumbFiles = (row: Locator) =>
  row
    .locator('.row__thumbs img:not([data-extra])')
    .evaluateAll((images) => images.map((image) => image.getAttribute('src')));

/** The three small photos that stand at a place of the circle through all of an apartment's other photos. */
function windowAt(small: SmallPhoto[], start: number): string[] {
  return [0, 1, 2].map((offset) => small[(((start + offset) % small.length) + small.length) % small.length].thumb);
}

for (const { path, label, rtl, previous, next, pause, play } of PAGES) {
  test.describe(`the row carousel, ${label}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
    });

    test('has no photo links for a screen reader, only the name and the details button, and the data file serves the other photos', async ({
      page,
    }) => {
      const { row, id, small, main } = await firstRow(page);
      const link = row.locator('.row__media-link');
      await expect(link).toHaveAttribute('aria-hidden', 'true');
      await expect(link).toHaveAttribute('tabindex', '-1');
      await expect(row.locator('.row__name')).toHaveCount(1);
      expect(small.length, id).toBeGreaterThan(3);
      for (const photo of small) {
        expect(photo.thumb, id).toMatch(/^\/photos\/[a-z0-9-]+\/[a-z0-9-]+-320\.webp$/);
        expect((await page.request.get(photo.thumb)).ok(), photo.thumb).toBe(true);
      }
      // the main photo is not among the small ones, and the small ones under it are the first three
      expect(small.map((photo) => photo.thumb)).not.toContain(main.replace(/-\d+\.webp$/, '-320.webp'));
      expect(await thumbFiles(row)).toEqual(windowAt(small, 0));
    });

    test('the arrows move the small photos one place on and back, go round at the start, and never touch the main photo', async ({
      page,
    }) => {
      const { row, small, main } = await firstRow(page);
      await hold(row);
      const photo = row.locator('.row__photo');
      await press(row.getByRole('button', { name: next }));
      await expect.poll(() => thumbFiles(row)).toEqual(windowAt(small, 1));
      await press(row.getByRole('button', { name: previous }));
      await expect.poll(() => thumbFiles(row)).toEqual(windowAt(small, 0));
      await press(row.getByRole('button', { name: previous }));
      await expect.poll(() => thumbFiles(row)).toEqual(windowAt(small, -1));
      await expect(photo).toHaveAttribute('src', main);
      await expect(row.locator('.row__thumbs [data-extra]')).toHaveCount(0);
    });

    test('goes all the way round through every other photo and comes back to where it began', async ({ page }) => {
      // one slide takes half a second and the first apartment has over thirty photos
      test.setTimeout(120_000);
      const { row, small } = await firstRow(page);
      await hold(row);
      for (let step = 1; step <= small.length; step += 1) {
        await press(row.getByRole('button', { name: next }));
        await expect.poll(() => thumbFiles(row)).toEqual(windowAt(small, step));
      }
      expect(await thumbFiles(row)).toEqual(windowAt(small, 0));
    });

    test('moves the small photos by itself every two seconds, the main photo stays, and the pause button stops it and starts it again', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.reload();
      const { row, small, main } = await firstRow(page);
      await page.mouse.move(2, 2);
      await row.scrollIntoViewIfNeeded();
      await expect.poll(() => thumbFiles(row), { timeout: 6000 }).not.toEqual(windowAt(small, 0));
      await expect(row.locator('.row__photo')).toHaveAttribute('src', main);
      await press(row.getByRole('button', { name: pause }));
      await expect(row.getByRole('button', { name: play })).toBeVisible();
      // the click's own pointer is on the row: take it off, then nothing moves for longer than a step
      await page.mouse.move(2, 2);
      await page.waitForTimeout(500);
      const held = await thumbFiles(row);
      await page.waitForTimeout(3200);
      expect(await thumbFiles(row)).toEqual(held);
      await press(row.getByRole('button', { name: play }));
      await page.mouse.move(2, 2);
      await expect.poll(() => thumbFiles(row), { timeout: 6000 }).not.toEqual(held);
    });

    test('stands still while the pointer is on it', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.reload();
      const { row, small } = await firstRow(page);
      await hold(row);
      await page.waitForTimeout(3200);
      expect(await thumbFiles(row)).toEqual(windowAt(small, 0));
    });

    test('does not move by itself when less motion is asked for, has no pause button, and the arrows still work', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.reload();
      const { row, small } = await firstRow(page);
      await page.mouse.move(2, 2);
      await page.waitForTimeout(3200);
      expect(await thumbFiles(row)).toEqual(windowAt(small, 0));
      await expect(row.getByRole('button', { name: pause })).toHaveCount(0);
      await press(row.getByRole('button', { name: next }));
      await expect.poll(() => thumbFiles(row)).toEqual(windowAt(small, 1));
    });

    test('a drag along the photos moves them (toward the start of the line shows the next ones)', async ({ page }) => {
      test.skip((page.viewportSize()?.width ?? 0) < 768, 'a mouse drag; a phone swipe is tested below');
      const { row, small } = await firstRow(page);
      const box = (await row.locator('.row__photo').boundingBox())!;
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width / 2, y);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + (rtl ? 120 : -120), y, { steps: 6 });
      await page.mouse.up();
      await expect.poll(() => thumbFiles(row)).toEqual(windowAt(small, 1));
      // the click that ends a drag does not open the apartment
      await expect(page).toHaveURL(new RegExp(`^[^#]*${path.replace('/', '\\/')}$`));
    });

    test('a finger swiped along the photos moves them, whichever way the text runs', async ({ page }) => {
      const { row, small } = await firstRow(page);
      await hold(row);
      // a touch swipe is pointer events: down, then up 120 px along the line toward its start (the next photos)
      const swipe = (dx: number) =>
        row.locator('.row__media-link').evaluate((link, shift) => {
          const box = link.getBoundingClientRect();
          const at = (x: number) => ({
            bubbles: true,
            pointerId: 7,
            pointerType: 'touch',
            clientX: x,
            clientY: box.top + 80,
          });
          link.dispatchEvent(new PointerEvent('pointerdown', at(box.left + box.width / 2)));
          link.dispatchEvent(new PointerEvent('pointerup', at(box.left + box.width / 2 + shift)));
        }, dx);
      await swipe(rtl ? 120 : -120);
      await expect.poll(() => thumbFiles(row)).toEqual(windowAt(small, 1));
      await swipe(rtl ? -120 : 120);
      await expect.poll(() => thumbFiles(row)).toEqual(windowAt(small, 0));
      // a swipe that is mostly up and down is the page being scrolled, and moves nothing
      await row.locator('.row__media-link').evaluate((link) => {
        const box = link.getBoundingClientRect();
        const at = (x: number, y: number) => ({ bubbles: true, pointerId: 8, clientX: x, clientY: y });
        link.dispatchEvent(new PointerEvent('pointerdown', at(box.left + 50, box.top + 20)));
        link.dispatchEvent(new PointerEvent('pointerup', at(box.left + 100, box.top + 200)));
      });
      await page.waitForTimeout(800);
      expect(await thumbFiles(row)).toEqual(windowAt(small, 0));
    });

    test('a click on the main photo or on a small one opens the apartment', async ({ page }) => {
      const { row, id } = await firstRow(page);
      const target = `${path === '/' ? '' : '/en'}/cabins/${id}`;
      await row.locator('.row__thumbs img').nth(1).click();
      await expect(page).toHaveURL(new RegExp(`${target}/?$`));
      await page.goBack();
      await row.locator('.row__photo').click();
      await expect(page).toHaveURL(new RegExp(`${target}/?$`));
    });

    // the user, 2026-12-02: the arrows keep their chevrons but not their dark circle; a background a little lighter than black along
    // the whole edge of the three small photos, only while the mouse is over it; no mark on the pause button, and it is not on the
    // main photo
    test('the arrows are two edges of the small photos with a chevron each, lit only under the mouse', async ({
      page,
    }) => {
      const { row } = await firstRow(page);
      await hold(row);
      const strip = (await row.locator('.row__thumbs').boundingBox())!;
      for (const [name, atStart] of [
        [previous, true],
        [next, false],
      ] as const) {
        const arrow = row.getByRole('button', { name });
        await expect(arrow).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(arrow.locator('svg')).toBeVisible();
        const place = (await arrow.boundingBox())!;
        expect(place.width, name).toBeGreaterThanOrEqual(44);
        expect(place.height, name).toBeGreaterThanOrEqual(strip.height - 1);
        // each sits on an edge of the strip: the first at the start of the line, the second at its end
        const gapToEdge = atStart === rtl ? strip.x + strip.width - (place.x + place.width) : place.x - strip.x;
        expect(Math.abs(gapToEdge), name).toBeLessThanOrEqual(1);
        await arrow.hover();
        await expect(arrow).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await row.locator('.row__body').hover();
        await expect(arrow).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      }
    });

    test('the pause button is out of sight until the keyboard reaches it, and then stands over the small photos, never the main one', async ({
      page,
    }) => {
      const { row } = await firstRow(page);
      const pauseButton = row.getByRole('button', { name: pause });
      const hidden = (await pauseButton.boundingBox())!;
      expect(hidden.width).toBeLessThanOrEqual(2);
      // the keyboard reaches it: Tab from the arrow before it
      await row.getByRole('button', { name: next }).focus();
      await page.keyboard.press('Tab');
      await expect(pauseButton).toBeFocused();
      const main = (await row.locator('.row__photo').boundingBox())!;
      const strip = (await row.locator('.row__thumbs').boundingBox())!;
      const box = (await pauseButton.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.y).toBeGreaterThanOrEqual(main.y + main.height - 1);
      expect(box.y + box.height).toBeLessThanOrEqual(strip.y + strip.height + 1);
      await expect(pauseButton.locator('svg')).toBeVisible();
    });

    test('pointing at the main photo zooms it in a little and darkens it a little, and moving away puts it back', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const { row } = await firstRow(page);
      const photo = row.locator('.row__photo');
      await expect(photo).toHaveCSS('transform', 'none');
      await expect(photo).toHaveCSS('filter', 'none');
      await photo.hover();
      await expect(photo).toHaveCSS('transform', 'matrix(1.1, 0, 0, 1.1, 0, 0)');
      await expect(photo).toHaveCSS('filter', 'brightness(0.78)');
      // the frame keeps the corners and cuts what the zoom pushes out
      await expect(row.locator('.row__picture')).toHaveCSS('overflow', 'hidden');
      await row.locator('.row__body').hover();
      await expect(photo).toHaveCSS('transform', 'none');
      await expect(photo).toHaveCSS('filter', 'none');
    });

    test('a finger over the main photo or an arrow leaves no hover look behind, a mouse does, on any device', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const { row } = await firstRow(page);
      const picture = row.locator('.row__picture');
      const photo = row.locator('.row__photo');
      const arrow = row.getByRole('button', { name: next });
      // a phone keeps :hover on what was tapped: a touch pointer must not zoom or darken anything
      for (const target of [picture, arrow]) {
        await target.dispatchEvent('pointerover', { pointerType: 'touch', bubbles: true });
        await expect(target).not.toHaveAttribute('data-mouse-hover', '');
      }
      await expect(photo).toHaveCSS('transform', 'none');
      await expect(arrow).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      // a mouse or a pen does, whatever the device says about hover (the user's touch laptop said none)
      for (const pointerType of ['mouse', 'pen']) {
        await picture.dispatchEvent('pointerover', { pointerType, bubbles: true });
        await expect(photo).toHaveCSS('transform', 'matrix(1.1, 0, 0, 1.1, 0, 0)');
        await picture.dispatchEvent('pointerout', { pointerType, bubbles: true });
        await expect(photo).toHaveCSS('transform', 'none');
      }
      // a finger put down after a mouse takes the look off
      await picture.dispatchEvent('pointerover', { pointerType: 'mouse', bubbles: true });
      await picture.dispatchEvent('pointerdown', { pointerType: 'touch', bubbles: true });
      await expect(picture).not.toHaveAttribute('data-mouse-hover', '');
    });

    test('axe finds nothing while the carousel runs, with the pointer on the row', async ({ page }) => {
      const { row } = await firstRow(page);
      await hold(row);
      expect(await axeViolations(page)).toEqual([]);
    });

    test('draws the main photo as a wide 16:9 frame that covers, with rounded corners, and the small ones as 3:2 frames', async ({
      page,
    }) => {
      const { row } = await firstRow(page);
      const main = row.locator('.row__photo');
      await expect(main).toHaveCSS('object-fit', 'cover');
      const box = (await main.boundingBox())!;
      expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
      await expect(main).not.toHaveCSS('border-top-left-radius', '0px');
      await expect(row.locator('.row__thumbs img').first()).toHaveCSS('object-fit', 'cover');
      const thumb = (await row.locator('.row__thumbs img').first().boundingBox())!;
      expect(thumb.width / thumb.height).toBeCloseTo(1.5, 1);
    });

    // the user, 2026-12-02: one row took most of the screen; nearly two should stand on it
    test('on a computer a row is small enough that nearly two stand on one screen', async ({ page }) => {
      test.skip((page.viewportSize()?.width ?? 0) < 1024, 'the photos take about half of the row on a computer only');
      const { row } = await firstRow(page);
      const media = (await row.locator('.row__media').boundingBox())!;
      const box = (await row.boundingBox())!;
      const viewport = page.viewportSize()!;
      expect(media.width).toBeLessThanOrEqual(480 + 1);
      // the main photo, the small ones under it and the gap between them: 30rem * 9/16 + 8 + 30rem / 3 * 2/3
      expect(box.height).toBeLessThanOrEqual(400);
      // two rows and the space between them are less than one and a half screens, so the second one shows well before the end
      expect(box.height * 2 + 32).toBeLessThan(viewport.height * 1.25);
    });

    test('has nothing scrolling sideways, and three small photos under the main one', async ({ page }) => {
      const { row } = await firstRow(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(
        0,
      );
      const main = (await row.locator('.row__photo').boundingBox())!;
      const thumbs = await row
        .locator('.row__thumbs img')
        .evaluateAll((images) => images.map((image) => image.getBoundingClientRect().toJSON()));
      expect(thumbs).toHaveLength(3);
      for (const thumb of thumbs) {
        expect(thumb.top).toBeGreaterThan(main.y + main.height - 1);
        expect(thumb.x).toBeGreaterThanOrEqual(main.x - 1);
        expect(thumb.right).toBeLessThanOrEqual(main.x + main.width + 1);
      }
    });
  });
}

test.describe('the row carousel without its data', () => {
  test('stays the main photo alone, with no buttons, when the photos cannot be had', async ({ page }) => {
    await page.route('**/carousel/*.json', (route) => route.abort());
    await page.goto('/');
    const row = page.locator('#cabins article.row[data-carousel-id]').first();
    await row.scrollIntoViewIfNeeded();
    await expect(row.locator('.row__media')).toHaveAttribute('data-ready', '');
    await expect(row.locator('.row__thumbs')).toHaveCount(0);
    await expect(row.locator('.row__controls button, .row__pause')).toHaveCount(0);
    await expect(row.locator('.row__photo')).toBeVisible();
  });

  test('is the main photo alone, with its link and its details button, without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const row = page.locator('#cabins article.row').first();
    await expect(row.locator('.row__photo')).toBeVisible();
    await expect(row.locator('.row__thumbs')).toHaveCount(0);
    await expect(row.locator('a.button')).toHaveAttribute('href', /\/cabins\//);
    await context.close();
  });

  test('is not on an apartment page: its other apartments are plain rows', async ({ page }) => {
    await page.goto('/cabins/nobility-1/');
    await expect(page.locator('[data-carousel-id]')).toHaveCount(0);
    await expect(page.locator('.row__media')).toHaveCount(0);
  });
});
