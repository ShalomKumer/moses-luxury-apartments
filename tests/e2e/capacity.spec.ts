// What an apartment holds (the user, 2026-12-01, after a picture of another site: the arrangement only, C6): one line of
// guests, bedrooms and bathrooms, each with our own outline icon. It stands in every apartment's row, in place of the
// guests' line and the badges, and on the apartment's page in place of the three boxes.
import { expect, test, type Locator } from '@playwright/test';

const LOCALES = [
  { label: 'Hebrew', base: '', many: ['עד 11 אורחים', '4 חדרי שינה', '4 חדרי רחצה'], one: 'חדר שינה אחד' },
  { label: 'English', base: '/en', many: ['Up to 11 guests', '4 bedrooms', '4 bathrooms'], one: '1 bedroom' },
];

/** The three items, in order, each with an icon a screen reader does not read. */
async function expectCapacity(list: Locator, labels: string[]): Promise<void> {
  const items = list.locator('li');
  await expect(items).toHaveText(labels);
  for (let index = 0; index < labels.length; index += 1) {
    await expect(items.nth(index).locator('svg[aria-hidden="true"]')).toBeVisible();
  }
}

for (const { label, base, many, one } of LOCALES) {
  test.describe(`what an apartment holds, ${label}`, () => {
    test('stands in every row of the home page, with no badges beside it', async ({ page }) => {
      await page.goto(`${base}/`);
      const rows = page.locator('#cabins .row');
      const total = await rows.count();
      await expect(page.locator('#cabins .row .capacity')).toHaveCount(total);
      await expect(page.locator('#cabins .row .tags')).toHaveCount(0);
      // the second apartment of the home order is Atzulat A
      await expectCapacity(rows.nth(1).locator('.capacity'), many);
    });

    test('stands in the rows of an apartment page’s other apartments too', async ({ page }) => {
      await page.goto(`${base}/cabins/maayan-a/`);
      const rows = page.locator('.cabin__more .row');
      await expect(page.locator('.cabin__more .row .capacity')).toHaveCount(await rows.count());
      await expect(page.locator('.cabin__more .tags')).toHaveCount(0);
    });

    test('takes the place of the three boxes on the apartment’s page; the badges stay there', async ({ page }) => {
      await page.goto(`${base}/cabins/atzulat-hakikar-a/`);
      const facts = page.locator('.cabin-facts');
      await expectCapacity(facts.locator('.capacity'), many);
      await expect(facts.locator('.cabin-facts__list')).toHaveCount(0);
      // the check-in and check-out times of the terms, in the same line style (the user, 2026-12-01)
      const times = facts.locator('.stay-times li');
      await expect(times).toHaveCount(2);
      await expect(times.nth(0)).toContainText('15:00');
      await expect(times.nth(1)).toContainText('11:00');
      expect(await facts.locator('.tags__item').count()).toBeGreaterThan(0);
    });

    test('says one bedroom in the words for one', async ({ page }) => {
      await page.goto(`${base}/cabins/maayan-a/`);
      await expect(page.locator('.cabin-facts .capacity [data-capacity="bedrooms"]')).toHaveText(one);
    });

    test('is one row on a wide screen and does not push a phone sideways', async ({ page, viewport }) => {
      await page.goto(`${base}/`);
      const boxes = await page
        .locator('#cabins .row .capacity')
        .nth(1)
        .locator('li')
        .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
      if ((viewport?.width ?? 0) >= 1024) expect(new Set(boxes.map(Math.round)).size).toBe(1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

// the user, 2026-12-01: "make the design uniform, I like it as in the top row": the badges under the line look like it
test('the badges of an apartment’s page are drawn like the line above them', async ({ page }) => {
  await page.goto('/cabins/tarpat-18/');
  const look = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((item) => {
        const style = getComputedStyle(item);
        return {
          size: style.fontSize,
          weight: style.fontWeight,
          colour: style.color,
          edge: style.borderTopWidth,
          background: style.backgroundColor,
          icon: getComputedStyle(item.querySelector('svg')!).color,
        };
      });
  const line = await look('.cabin-facts .capacity li');
  expect(await look('.cabin-facts .tags li')).toEqual(line);
  expect(line.edge).toBe('0px');
});
