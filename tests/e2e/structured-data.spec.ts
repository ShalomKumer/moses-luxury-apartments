// The home page's structured data (E5, the user, 2026-12-04): the business's real details only, in both languages, on the home
// page alone, and never a rating, a review or a price (H1, H2).
import { expect, test } from '@playwright/test';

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

test('no other page has structured data', async ({ page }) => {
  for (const path of ['/safed/', '/reviews/', '/cabins/artist-estate/', '/en/about/', '/en/cabins/artist-estate/']) {
    await page.goto(path);
    await expect(page.locator('script[type="application/ld+json"]'), path).toHaveCount(0);
  }
});
