// The main menu (docs/design/menu.md; the user, 2026-11-29): five links and the other language. On a wide screen they are
// a row in the header; on a narrow one a "menu" button opens a side drawer, a modal <dialog>, that closes by its button, by
// Esc, by a click beside it and by any of its links. Without JavaScript the links stay in the header at every width.
import { expect, test, type Page } from '@playwright/test';
import { obscuredFocus } from './helpers/focus-obscured';
import { axeViolations } from './helpers/run-axe';

const LANGUAGES = [
  {
    label: 'Hebrew',
    base: '',
    open: 'תפריט',
    close: 'סגירה',
    links: ['הדירות שלנו', 'אודות', 'קצת על צפת', 'ניהול נכסים', 'לקוחות כתבו עלינו'],
    hrefs: ['/#cabins', '/about', '/safed', '/property-management', '/reviews'],
    contact: 'יצירת קשר',
    side: 'right',
  },
  {
    label: 'English',
    base: '/en',
    open: 'Menu',
    close: 'Close',
    links: ['Our Apartments', 'About Us', 'About Safed', 'Property Management', 'Reviews'],
    hrefs: ['/en/#cabins', '/en/about', '/en/safed', '/en/property-management', '/en/reviews'],
    contact: 'Contact',
    side: 'left',
  },
];

/** True on the narrow project, where the drawer is the menu. */
const isNarrow = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

const trigger = (page: Page) => page.locator('[data-menu-open]');
const drawer = (page: Page) => page.locator('dialog#site-menu');

/** Opens the drawer and waits until it has slid in. */
async function openDrawer(page: Page): Promise<void> {
  await trigger(page).click();
  await expect(drawer(page)).toBeVisible();
  await drawer(page).evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)));
}

for (const { label, base, open, close, links, hrefs, contact, side } of LANGUAGES) {
  test.describe(`the menu, ${label}`, () => {
    test('a wide screen shows the five links in a row, and no menu button', async ({ page }) => {
      test.skip(isNarrow(page), 'the wide header');
      await page.goto(`${base}/about/`);
      const row = page.locator('header .site-header__nav a:not([data-lang-switch], .contact-button)');
      await expect(row).toHaveText(links);
      for (const [index, href] of hrefs.entries()) await expect(row.nth(index)).toHaveAttribute('href', href);
      await expect(row.nth(1)).toBeVisible();
      await expect(row.nth(1)).toHaveAttribute('aria-current', 'page');
      // contact is a button at the end of the row, not one of the links (the user, 2026-12-03)
      const button = page.locator('header .site-header__nav .contact-button');
      await expect(button).toHaveText(contact);
      await expect(button).toHaveAttribute('href', '#contact');
      await expect(button).toBeVisible();
      await expect(page.locator('header .site-header__nav [aria-current]')).toHaveCount(1);
      await expect(page.locator('header .site-header__nav [data-lang-switch]')).toBeVisible();
      await expect(trigger(page)).toBeHidden();
      await expect(drawer(page)).toBeHidden();
    });

    test('the links start beside the logo, the language switch comes next and the contact button is at the far end', async ({
      page,
    }) => {
      test.skip(isNarrow(page), 'the wide header');
      await page.goto(`${base}/about/`);
      const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
      const logo = await box('header .site-header__logo');
      const first = await box('header .site-header__nav a:not([data-lang-switch], .contact-button)');
      const language = await box('header .site-header__nav [data-lang-switch]');
      const button = await box('header .site-header__nav .contact-button');
      const inner = await box('header .site-header__inner');
      const rtl = side === 'right';
      const fromLogo = rtl ? logo.x - (first.x + first.width) : first.x - (logo.x + logo.width);
      expect(fromLogo).toBeGreaterThanOrEqual(0);
      expect(fromLogo).toBeLessThanOrEqual(48);
      // the button is the last thing in the row: on the left in Hebrew, on the right in English, with the flag beside it
      const fromEnd = rtl ? button.x - inner.x : inner.x + inner.width - (button.x + button.width);
      expect(Math.abs(fromEnd)).toBeLessThanOrEqual(1);
      const flagToButton = rtl ? language.x - (button.x + button.width) : button.x - (language.x + language.width);
      expect(flagToButton).toBeGreaterThanOrEqual(0);
      expect(flagToButton).toBeLessThanOrEqual(48);
    });

    test('a phone shows the menu button, which opens the drawer from its side', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/about/`);
      await expect(page.locator('header .site-header__nav')).toBeHidden();
      // an icon on screen, its name for a screen reader only (the user, 2026-11-29)
      await expect(trigger(page)).toHaveAccessibleName(open);
      expect((await trigger(page).boundingBox())!.width).toBeLessThanOrEqual(48);
      await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
      await openDrawer(page);
      await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
      await expect(drawer(page).getByRole('button', { name: close })).toBeFocused();
      expect((await drawer(page).getByRole('button', { name: close }).boundingBox())!.width).toBeLessThanOrEqual(48);
      const items = drawer(page).locator('nav a:not([data-lang-switch])');
      await expect(items).toHaveText(links);
      for (const [index, href] of hrefs.entries()) await expect(items.nth(index)).toHaveAttribute('href', href);
      await expect(items.nth(1)).toHaveAttribute('aria-current', 'page');
      await expect(drawer(page).locator('img[src="/brand/logo-full.webp"]')).toBeVisible();
      await expect(drawer(page).locator('[data-lang-switch]')).toBeVisible();
      const box = (await drawer(page).boundingBox())!;
      const width = page.viewportSize()!.width;
      expect(box.width).toBeLessThan(width);
      expect(side === 'right' ? Math.round(box.x + box.width) : Math.round(box.x)).toBe(side === 'right' ? width : 0);
    });

    test('the icon sits in the middle of the menu button and of the close button', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/about/`);
      const offCentre = (selector: string) =>
        page.locator(selector).evaluate((button) => {
          const outer = button.getBoundingClientRect();
          const icon = button.querySelector('svg')!.getBoundingClientRect();
          return Math.abs(outer.left + outer.width / 2 - (icon.left + icon.width / 2));
        });
      expect(await offCentre('[data-menu-open]')).toBeLessThanOrEqual(1);
      await openDrawer(page);
      expect(await offCentre('[data-menu-close]')).toBeLessThanOrEqual(1);
    });

    test('the drawer closes by its button, by Esc and by a click beside it, and focus goes back', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/about/`);
      const closers = [
        () => drawer(page).getByRole('button', { name: close }).click(),
        () => page.keyboard.press('Escape'),
        () => page.mouse.click(side === 'right' ? 12 : page.viewportSize()!.width - 12, 400),
      ];
      for (const closeIt of closers) {
        await openDrawer(page);
        await closeIt();
        await expect(drawer(page)).toBeHidden();
        await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(trigger(page)).toBeFocused();
      }
    });

    test('a press that starts on the drawer and is let go beside it does not close it', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/about/`);
      await openDrawer(page);
      const logo = (await drawer(page).locator('.site-menu__logo').boundingBox())!;
      await page.mouse.move(logo.x + logo.width / 2, logo.y + logo.height / 2);
      await page.mouse.down();
      await page.mouse.move(side === 'right' ? 12 : page.viewportSize()!.width - 12, logo.y + 20, { steps: 4 });
      await page.mouse.up();
      await expect(drawer(page)).toBeVisible();
    });

    test('a click inside the drawer, beside its links, does not close it', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/about/`);
      await openDrawer(page);
      await drawer(page).locator('.site-menu__logo').click();
      await expect(drawer(page)).toBeVisible();
    });

    test('the page behind the open drawer does not scroll', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/safed/`);
      await openDrawer(page);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
      await page.keyboard.press('Escape');
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
    });

    test('a link to a part of the same page closes the drawer and shows that part', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      for (const [name, target] of [
        [contact, '#contact'],
        [links[0], '#cabins'],
      ]) {
        await page.goto(`${base}/`);
        await openDrawer(page);
        await drawer(page).getByRole('link', { name, exact: true }).click();
        await expect(drawer(page)).toBeHidden();
        await expect(page.locator(target)).toBeInViewport();
        await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
      }
    });

    test('after a link to a part of the same page, Tab goes on from that part, not from the header', async ({
      page,
    }) => {
      test.skip(!isNarrow(page), 'the phone header');
      for (const [name, target] of [
        [contact, '#contact'],
        [links[0], '#cabins'],
      ]) {
        await page.goto(`${base}/`);
        await openDrawer(page);
        await drawer(page).getByRole('link', { name, exact: true }).press('Enter');
        await expect(drawer(page)).toBeHidden();
        await expect(page.locator(target)).toBeInViewport();
        await page.keyboard.press('Tab');
        const inside = await page.evaluate((selector) => {
          const section = document.querySelector(selector)!;
          return section.contains(document.activeElement);
        }, target);
        expect(inside).toBe(true);
      }
    });

    test('a link to another page opens it', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/`);
      await openDrawer(page);
      await drawer(page).getByRole('link', { name: links[2], exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${base}/safed/?$`));
      await expect(drawer(page)).toBeHidden();
    });

    test('widening the window closes the drawer', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/about/`);
      await openDrawer(page);
      await page.setViewportSize({ width: 1280, height: 800 });
      await expect(drawer(page)).toBeHidden();
      await expect(page.locator('header .site-header__nav')).toBeVisible();
    });

    test('the open drawer passes axe and keeps every focused element visible', async ({ page }) => {
      test.skip(!isNarrow(page), 'the phone header');
      await page.goto(`${base}/about/`);
      await openDrawer(page);
      expect(await axeViolations(page)).toEqual([]);
      expect(await obscuredFocus(page)).toEqual([]);
    });

    test('every link in the row fits the header at the narrowest wide screen, on one line', async ({ page }) => {
      test.skip(isNarrow(page), 'the wide header');
      // 64rem: the first width that shows the row (SiteHeader.astro)
      await page.setViewportSize({ width: 1024, height: 800 });
      await page.goto(`${base}/about/`);
      // the items are centred on one line, and the contact button is a few pixels taller than a link, so their middles are compared
      const middles = await page.locator('header .site-header__nav li').evaluateAll((items) =>
        items.map((item) => {
          const box = item.getBoundingClientRect();
          return Math.round((box.top + box.bottom) / 2);
        }),
      );
      expect(new Set(middles).size).toBe(1);
      const header = (await page.locator('.site-header').boundingBox())!;
      // the logo and its padding, not a second row of links
      expect(header.height).toBeLessThan(140);
    });
  });

  test.describe(`the menu without JavaScript, ${label}`, () => {
    test.use({ javaScriptEnabled: false });

    test('every link stays in the header, and there is no button that does nothing', async ({ page }) => {
      await page.goto(`${base}/about/`);
      const row = page.locator('header .site-header__nav a:not([data-lang-switch], .contact-button)');
      await expect(row).toHaveText(links);
      for (const link of await row.all()) await expect(link).toBeVisible();
      await expect(page.locator('header .site-header__nav [data-lang-switch]')).toBeVisible();
      await expect(trigger(page)).toBeHidden();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

// the user, 2026-12-02: "contact" scrolls to the bottom of the page you are on, where the contact details are; it does not
// take you to another page
for (const { path, name } of [
  { path: '/about/', name: 'יצירת קשר' },
  { path: '/cabins/nobility-1/', name: 'יצירת קשר' },
  { path: '/en/safed/', name: 'Contact' },
]) {
  test(`${path}: "${name}" scrolls to this page's footer and stays on the page`, async ({ page }) => {
    await page.goto(path);
    const narrow = (page.viewportSize()?.width ?? 0) < 768;
    if (narrow) await openDrawer(page);
    const nav = narrow ? drawer(page) : page.locator('.site-header__nav');
    await nav.getByRole('link', { name, exact: true }).click();
    await expect(page.locator('footer#contact')).toBeInViewport();
    expect(new URL(page.url()).pathname).toBe(path);
    expect(new URL(page.url()).hash).toBe('#contact');
  });
}
