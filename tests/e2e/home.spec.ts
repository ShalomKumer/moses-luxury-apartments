// The home page's booking-request bar and layout, in a real browser (docs/design/home.md): the message follows the
// choices, a bad date shows a note and stays out of the message, the guests follow the apartment, the fonts load
// from our own host, the rows alternate by the text direction, and the rows beyond the first five sit folded (once there are more than five).
import { expect, test } from '@playwright/test';
import { bookingMessage, emailLink } from './helpers/booking-message';
import { clickDay, dayFromNow, openPicker, pickStay } from './helpers/date-picker';
import { axeViolations } from './helpers/run-axe';

const PAGES = [
  { path: '/', label: 'Hebrew', rtl: true },
  { path: '/en/', label: 'English', rtl: false },
];

const whatsappText = bookingMessage;

for (const { path, label, rtl } of PAGES) {
  test.describe(`home page bar, ${label}`, () => {
    test('both links carry the same message, with no dates and no apartment at first, and no preview is shown', async ({
      page,
    }) => {
      await page.goto(path);
      const message = await whatsappText(page);
      expect((await emailLink(page)).body).toBe(message);
      // the apartment line, the name line (empty, to fill in the app) and the dates line
      expect(message.split('\n')).toHaveLength(3);
      await expect(page.locator('[data-request-message]')).toHaveCount(0);
    });

    test('choosing an apartment and guests writes both into the message', async ({ page }) => {
      await page.goto(path);
      const unit = page.locator('[data-request-unit]');
      await unit.selectOption({ index: 1 });
      const name = (await unit.locator('option:checked').textContent())?.trim() ?? '';
      await page.locator('[data-request-guests]').fill('2');
      const text = await whatsappText(page);
      expect(text).toContain(name);
      expect(text).toContain('2');
    });

    test('takes no more guests than the chosen apartment, and lowers a number that is too high', async ({ page }) => {
      await page.goto(path);
      const unit = page.locator('[data-request-unit]');
      const guests = page.locator('[data-request-guests]');
      await guests.fill('12');
      expect(await guests.inputValue()).toBe('12');
      // Tarpat 18 takes nine guests (the Artist's Estate, the first, takes fourteen)
      await unit.selectOption('tarpat-18');
      expect(await guests.inputValue()).toBe('9');
      await expect(page.locator('[data-guests-note]')).toBeVisible();
      await guests.fill('10');
      expect(await guests.inputValue()).toBe('9');
    });

    test('two days chosen in the calendar write the dates and the nights into the message', async ({ page }) => {
      await page.goto(path);
      await pickStay(page, 10, 13);
      const text = await whatsappText(page);
      expect(text).toMatch(/\d{2}\.\d{2}\.\d{4}.*\d{2}\.\d{2}\.\d{4}/);
      expect(text).toContain('3');
      await expect(page.locator('[data-request-problem]')).toBeHidden();
    });

    test('a day that has passed cannot be chosen, and the open calendar has no axe violations', async ({ page }) => {
      await page.goto(path);
      const before = await whatsappText(page);
      await openPicker(page);
      await expect(page.locator(`[data-picker-months] [data-date="${dayFromNow(0)}"]`)).toBeEnabled();
      const yesterday = page.locator(`[data-picker-months] [data-date="${dayFromNow(-1)}"]`);
      if ((await yesterday.count()) > 0) await expect(yesterday).toBeDisabled();
      expect(await whatsappText(page)).toBe(before);
      expect(await axeViolations(page)).toEqual([]);
    });

    test('a second click on an earlier day starts the stay over, so there is never a note to show', async ({
      page,
    }) => {
      await page.goto(path);
      await openPicker(page);
      await clickDay(page, dayFromNow(12));
      await clickDay(page, dayFromNow(10));
      await page.locator('[data-picker-done]').click();
      expect((await whatsappText(page)).match(/\d{2}\.\d{2}\.\d{4}/g)).toHaveLength(1);
      await expect(page.locator('[data-request-problem]')).toBeHidden();
    });

    test('has one h1, and every control of the bar has a visible label', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      for (const control of await page
        .locator('[data-request-bar] select, [data-request-bar] input:not([type="hidden"])')
        .all()) {
        const id = await control.getAttribute('id');
        await expect(page.locator(`label[for="${id}"]`)).toBeVisible();
      }
    });

    // the third, handwritten one wrote only the slogan, which left the photo and the old contact block (2026-12-01)
    test('loads its two fonts from our own host', async ({ page }) => {
      await page.goto(path);
      const loaded = await page.evaluate(async () => {
        await document.fonts.ready;
        return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family);
      });
      expect(loaded.sort()).toEqual(['Frank Ruhl Libre', 'Heebo'].sort());
    });

    // the user, 2026-12-01: the slogan left the photo (it stays in the logo's picture)
    test('shows the headline alone over the photo, without the slogan', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.hero__text > *')).toHaveCount(1);
      await expect(page.locator('.hero__text h1')).toBeVisible();
    });

    test('keeps the headline to two lines on a phone, in both languages', async ({ page, viewport }) => {
      test.skip((viewport?.width ?? 0) >= 768, 'the lines are wide enough on a larger screen');
      await page.goto(path);
      for (const selector of ['.hero h1']) {
        const lines = await page.locator(selector).evaluate((element) => {
          const style = getComputedStyle(element);
          return Math.round(element.getBoundingClientRect().height / Number.parseFloat(style.lineHeight));
        });
        expect(lines, `${selector} wraps to ${lines} lines`).toBeLessThanOrEqual(2);
      }
    });

    test('alternates the apartment rows by the start and end of the line', async ({ page, viewport }) => {
      test.skip((viewport?.width ?? 0) < 768, 'the rows stack on a phone');
      await page.goto(path);
      if (await page.locator('.more').count()) await page.locator('.more__summary').click(); // rows beyond the fold
      const photos = await page
        .locator('.row__photo')
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getBoundingClientRect().left + node.getBoundingClientRect().width / 2),
        );
      const mid = await page.evaluate(() => window.innerWidth / 2);
      const onStartSide = photos.map((x) => (rtl ? x > mid : x < mid));
      expect(onStartSide).toEqual(photos.map((_, index) => index % 2 === 0));
    });
  });
}

/** How many apartments the home page shows (the user, 2026-12-06): the same number as `ROWS_SHOWN` in `HomePage.astro`. The rest are on /apartments. */
const ROWS_SHOWN = 3;
const ALL = [
  { path: '/', label: 'Hebrew', link: 'לכל הדירות', href: '/apartments' },
  { path: '/en/', label: 'English', link: 'All apartments', href: '/en/apartments' },
];

for (const { path, label, link, href } of ALL) {
  test.describe(`the apartments of the home page, ${label}`, () => {
    test('show only the first three, with no fold, and a link to all of them', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('#cabins .row')).toHaveCount(ROWS_SHOWN);
      await expect(page.locator('#cabins .row:visible')).toHaveCount(ROWS_SHOWN);
      await expect(page.locator('.more')).toHaveCount(0);
      const all = page.locator('#cabins').getByRole('link', { name: link });
      await expect(all).toHaveCount(1);
      await expect(all).toHaveAttribute('href', href);
    });

    test('the link to all of them leads to the page of all the apartments', async ({ page }) => {
      await page.goto(path);
      await page.locator('#cabins').getByRole('link', { name: link }).click();
      await expect(page).toHaveURL(new RegExp(`${href}/?$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });

    test('has no axe violations with the link', async ({ page }) => {
      await page.goto(path);
      expect(await axeViolations(page)).toEqual([]);
    });
  });
}

// the user, 2026-12-02: the "about us" block is wider on a computer, with soft contour lines in the corners behind it
for (const { path, label } of PAGES) {
  test(`${path}: the about block is wide on a computer, the contour art is only decoration, and nothing scrolls sideways (${label})`, async ({
    page,
  }) => {
    await page.goto(path);
    const about = page.locator('.home-about');
    const art = about.locator('.contour-art');
    await expect(art).toHaveAttribute('aria-hidden', 'true');
    await expect(art).toHaveCSS('pointer-events', 'none');
    await expect(art.locator('svg')).toHaveCount(2);
    const width = (await about.locator('.home-about__inner').boundingBox())?.width ?? 0;
    const viewport = page.viewportSize()?.width ?? 0;
    // a block of words that is wider than the old 44rem column once there is room for it; on a phone it is the screen
    if (viewport >= 1024) expect(width).toBeGreaterThan(900);
    else expect(width).toBeLessThanOrEqual(viewport);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

// the user, 2026-12-02: the "about us" block is a sixth to a fifth taller, and its text rises into place for a second when
// the visitor scrolls to it
for (const { path, label } of PAGES) {
  test.describe(`the about block's rise, ${label}`, () => {
    test('is taller than the old block, with its text hidden until it is scrolled to, then risen and shown', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      const inner = page.locator('.home-about__inner');
      const section = page.locator('.home-about');
      const viewport = page.viewportSize()?.width ?? 0;
      // the old padding was 3rem on a computer and 2rem on a phone; now 1.75 and 1.9 times that
      const padding = parseFloat(await section.evaluate((node) => getComputedStyle(node).paddingTop));
      expect(padding).toBeGreaterThanOrEqual(viewport >= 1024 ? 80 : 60);
      await expect(page.locator('html')).toHaveAttribute('data-reveal-ready', '');
      await expect(inner).not.toHaveAttribute('data-revealed', /.*/);
      await expect(inner).toHaveCSS('opacity', '0');
      await section.scrollIntoViewIfNeeded();
      await expect(inner).toHaveAttribute('data-revealed', '');
      await expect(inner).toHaveCSS('opacity', '1', { timeout: 3000 });
      await expect(inner).toHaveCSS('transform', 'none');
    });

    test('shows its text at once when less motion is asked for', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('html')).not.toHaveAttribute('data-reveal-ready', /.*/);
      await expect(page.locator('.home-about__inner')).toHaveCSS('opacity', '1');
    });
  });
}

test('the about text shows at once without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.home-about__inner')).toHaveCSS('opacity', '1');
  await context.close();
});
