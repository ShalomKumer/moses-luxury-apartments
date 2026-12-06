// The home page's structured data (E5, the user, 2026-12-04): the business's real details only, in both languages, on the home
// page alone, and never a rating, a review or a price (H1, H2).
import { expect, test } from '@playwright/test';
import { builtPages } from './helpers/built-pages';

const HOMES = [
  { label: 'Hebrew', path: '/', url: 'https://www.mosesluxuryapartments.com/', street: 'ירושלים 36', city: 'צפת' },
  {
    label: 'English',
    path: '/en/',
    url: 'https://www.mosesluxuryapartments.com/en/',
    street: '36 Jerusalem St',
    city: 'Safed',
  },
];

for (const { label, path, url, street, city } of HOMES) {
  test(`the ${label} home page has one LodgingBusiness block with the real address`, async ({ page }) => {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks).toHaveLength(1);
    const data = JSON.parse(blocks[0]);
    expect(data['@type']).toBe('LodgingBusiness');
    expect(data.url).toBe(url);
    expect(data.address).toMatchObject({
      streetAddress: street,
      addressLocality: city,
      postalCode: '1320625',
      addressCountry: 'IL',
    });
    expect(blocks[0]).not.toMatch(/rating|review|price|offer/i);
  });
}

/** The apartment pages of the build, as their ids. */
const CABINS = builtPages()
  .filter((path) => /^\/cabins\/[^/]+\/$/.test(path))
  .map((path) => path.split('/')[2]);

for (const { label, base } of [
  { label: 'Hebrew', base: '' },
  { label: 'English', base: '/en' },
]) {
  test(`every ${label} apartment page has one VacationRental block with its own facts and no rating or price`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    expect(CABINS.length).toBeGreaterThanOrEqual(14);
    for (const id of CABINS) {
      await page.goto(`${base}/cabins/${id}/`);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks, id).toHaveLength(1);
      const data = JSON.parse(blocks[0]);
      expect(data['@type'], id).toBe('VacationRental');
      expect(data.name, id).toBe(await page.locator('h1').innerText());
      expect(data.url, id).toBe(`https://www.mosesluxuryapartments.com${base}/cabins/${id}`);
      expect(data.image, id).toMatch(/^https:\/\/www\.mosesluxuryapartments\.com\/photos\/.+\.webp$/);
      expect(data.address.streetAddress, id).toBeTruthy();
      expect(data.address.addressCountry, id).toBe('IL');
      expect(data.containsPlace.occupancy.maxValue, id).toBeGreaterThan(0);
      expect(data.containsPlace.amenityFeature.length, id).toBeGreaterThan(0);
      expect(blocks[0], id).not.toMatch(/rating|review|price|offer|availab/i);
    }
  });
}

test('only the home page and the apartment pages have structured data', async ({ page }) => {
  for (const path of [
    '/safed/',
    '/reviews/',
    '/zimmerim-safed/',
    '/en/about/',
    '/en/reviews/',
    '/privacy/',
    '/en/terms/',
  ]) {
    await page.goto(path);
    await expect(page.locator('script[type="application/ld+json"]'), path).toHaveCount(0);
  }
});
