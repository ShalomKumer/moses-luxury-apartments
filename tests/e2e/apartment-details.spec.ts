// The user's list of 2026-11-30: every apartment shows its price of a night (shekels in Hebrew, dollars in English) with
// what the price leaves out beside it, its address under the features, and its name in a row opens its page. The header
// carries the language switch with a flag at every width, once.
import { expect, test, type Page } from '@playwright/test';

const LANGUAGES = [
  {
    label: 'Hebrew',
    base: '',
    price: '5,000 ₪ ללילה',
    excluded: 'ביולי–אוגוסט',
    address: 'רחוב יז 8, צפת',
    addressHeading: 'כתובת',
    termsHeading: 'מחירים',
    other: { name: 'English', flag: '/brand/flag-us.svg', href: '/en/' },
  },
  {
    label: 'English',
    base: '/en',
    price: '$1,500 per night',
    excluded: 'July and August',
    address: '8 Yud-Zayin Street, Tzfat',
    addressHeading: 'Address',
    termsHeading: 'Prices',
    other: { name: 'עברית', flag: '/brand/flag-il.svg', href: '/' },
  },
];

/** The header's language switches a visitor can see (the drawer's one lives outside the header). */
const visibleSwitches = (page: Page) => page.locator('header [data-lang-switch]').filter({ visible: true });

for (const language of LANGUAGES) {
  const home = `${language.base}/`;
  const apartment = `${language.base}/cabins/artist-estate/`;

  test.describe(`apartment details, ${language.label}`, () => {
    // the user, 2026-12-01: no sentence under the price in a row, and none under the list of rows either; what the
    // prices leave out is said on each apartment's page and in the terms
    test('every row of the home page carries a price, and no note stands under the list', async ({ page }) => {
      await page.goto(home);
      const rows = page.locator('#cabins .row');
      const total = await rows.count();
      await expect(page.locator('#cabins .row__price strong')).toHaveCount(total);
      await expect(rows.first().locator('.row__price')).toHaveText(language.price);
      await expect(page.locator('#cabins .price-note')).toHaveCount(0);
      await page.goto(apartment);
      await expect(page.locator('.cabin__more .price-note')).toHaveCount(0);
    });

    test('the apartment page shows the price, and its note leads to the terms’ section on prices', async ({ page }) => {
      await page.goto(apartment);
      const price = page.locator('.cabin-facts__price');
      await expect(price).toContainText(language.price);
      // the sentence and the link after it are two words apart, not glued
      await expect(price.locator('.price-note')).toHaveText(/\.\s+\S/);
      const link = price.locator('.price-note a');
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${language.base}/terms/?#`));
      const id = decodeURIComponent(new URL(page.url()).hash.slice(1));
      await expect(page.locator(`[id="${id}"]`)).toHaveText(language.termsHeading);
      await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
    });

    test('the address comes right after the list of what the apartment has', async ({ page }) => {
      await page.goto(apartment);
      const block = page.locator('.cabin-facts__features + .cabin-facts__address');
      await expect(block.locator('h3')).toHaveText(language.addressHeading);
      await expect(block.locator('p')).toHaveText(language.address);
    });

    // the user, 2026-12-01: the three business placeholders left the footer; the contact details stay
    test('the footer carries no placeholder, and still the phone and the email', async ({ page }) => {
      await page.goto(home);
      const footer = page.locator('.site-footer');
      await expect(footer).not.toContainText(/למילוי|TO FILL|\[/);
      await expect(footer.locator('a[href^="tel:"]').first()).toBeVisible();
      await expect(footer.locator('a[href^="mailto:"]')).toBeVisible();
    });

    // the user, 2026-12-01: the same note under the address, the last thing before the other apartments
    test('the note about the prices also comes right under the address', async ({ page }) => {
      await page.goto(apartment);
      const note = page.locator('.cabin-facts__address + .price-note');
      await expect(note).toContainText(language.excluded);
      await expect(note.locator('a')).toHaveAttribute('href', new RegExp(`^${language.base}/terms/?#`));
    });

    test('the date picker shows no price before the dates are chosen', async ({ page }) => {
      await page.goto(apartment);
      await expect(page.locator('[data-picker-dialog]')).not.toContainText(/₪|\$/);
    });

    for (const [where, path] of [
      ['the page of all the apartments', `${home}apartments`],
      ['an apartment page’s other apartments', apartment],
    ]) {
      test(`the name in every row of ${where} leads where its button leads`, async ({ page }) => {
        await page.goto(path);
        const rows = await page.locator('.row').evaluateAll((nodes) =>
          nodes.map((row) => ({
            name: row.querySelector('h3 a')?.getAttribute('href') ?? null,
            button: row.querySelector('a.button')?.getAttribute('href') ?? null,
          })),
        );
        expect(rows.length).toBeGreaterThan(3);
        for (const row of rows) expect(row.name).toBe(row.button);
      });
    }

    test('pressing a name opens that apartment', async ({ page }) => {
      await page.goto(`${home}apartments`);
      const link = page.locator('#cabins .row h3 a').first();
      const name = await link.innerText();
      await link.click();
      await expect(page.locator('h1')).toHaveText(name);
    });

    test('the header offers the other language once, with its flag, in a target large enough', async ({ page }) => {
      await page.goto(home);
      const switches = visibleSwitches(page);
      await expect(switches).toHaveCount(1);
      await expect(switches).toHaveAccessibleName(language.other.name);
      // the flag alone is seen: the language's name is there for a screen reader only
      await expect(switches.locator('span')).toHaveClass(/visually-hidden/);
      await expect(switches.locator('span')).toHaveText(language.other.name);
      await expect(switches).toHaveAttribute('href', language.other.href);
      await expect(switches.locator('img')).toHaveAttribute('src', language.other.flag);
      await expect(switches.locator('img')).toHaveAttribute('alt', '');
      expect(await switches.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth > 0)).toBe(true);
      const box = (await switches.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    });

    test('at 320 px the bar stays one row: logo, language and menu side by side', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(home);
      const logo = (await page.locator('.site-header__logo').boundingBox())!;
      const flag = (await visibleSwitches(page).boundingBox())!;
      const menu = (await page.locator('.site-header__menu').boundingBox())!;
      for (const box of [flag, menu]) {
        expect(box.y).toBeLessThan(logo.y + logo.height);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(320);
      }
      expect(flag.x + flag.width <= menu.x || menu.x + menu.width <= flag.x).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  });

  test.describe(`apartment details without JavaScript, ${language.label}`, () => {
    test.use({ javaScriptEnabled: false });

    test('the header still offers the other language once', async ({ page }) => {
      await page.goto(home);
      await expect(visibleSwitches(page)).toHaveCount(1);
    });
  });
}
