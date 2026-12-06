// The page of all the apartments (the user, 2026-12-06): the rows and the carousel the home page used to show, unchanged, all of
// them open; the menu, the footer, an apartment's "all apartments" link and the 404 page lead here; it is in the sitemap.
import { expect, test } from '@playwright/test';

const PAGES = [
  { label: 'Hebrew', path: '/apartments/', home: '/', heading: 'הדירות שלנו', menu: 'הדירות שלנו' },
  { label: 'English', path: '/en/apartments/', home: '/en/', heading: 'The apartments', menu: 'Our Apartments' },
];

for (const { label, path, home, heading, menu } of PAGES) {
  test.describe(`the page of all the apartments, ${label}`, () => {
    test('shows every apartment open, with the carousel drawn, under one h1', async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.trim());
      await expect(page.locator('h1')).toHaveCount(1);
      const rows = page.locator('#cabins article.row');
      const total = await rows.count();
      expect(total).toBeGreaterThanOrEqual(14);
      await expect(page.locator('#cabins article.row:visible')).toHaveCount(total);
      await expect(page.locator('.more')).toHaveCount(0);
      const first = page.locator('#cabins article.row[data-carousel-id]').first();
      await first.scrollIntoViewIfNeeded();
      await expect(first.locator('.row__media')).toHaveAttribute('data-ready', '');
      await expect(first.locator('.row__thumbs img')).toHaveCount(3);
    });

    test('the heading looks as the section heading of the home page did (the same size and colour)', async ({
      page,
    }) => {
      await page.goto(home);
      const before = await page.locator('#cabins-title').evaluate((node) => {
        const style = getComputedStyle(node);
        return { size: style.fontSize, color: style.color, family: style.fontFamily, weight: style.fontWeight };
      });
      await page.goto(path);
      await expect(page.locator('#cabins-title')).toHaveCSS('font-size', before.size);
      await expect(page.locator('#cabins-title')).toHaveCSS('color', before.color);
      await expect(page.locator('#cabins-title')).toHaveCSS('font-family', before.family);
      await expect(page.locator('#cabins-title')).toHaveCSS('font-weight', before.weight);
    });

    test('is the menu’s first link, marked as the current page, and its title names it', async ({ page }) => {
      await page.goto(path);
      const link = page.locator('header nav a[aria-current="page"]');
      await expect(link).toHaveAttribute('href', path.replace(/\/$/, ''));
      await expect(link).toHaveText(menu);
      await expect(page).toHaveTitle(new RegExp(`^${menu}`));
    });

    test('the footer leads here from the home page (the menu’s link is checked in menu.spec.ts)', async ({ page }) => {
      await page.goto(home);
      await page.locator('footer nav').getByRole('link', { name: menu, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path.replace(/\/$/, '')}/?$`));
    });
  });
}

test('the sitemap lists the page in both languages', async ({ request }) => {
  const text = await (await request.get('/sitemap.xml')).text();
  expect(text).toContain('https://www.mosesluxuryapartments.com/apartments');
  expect(text).toContain('https://www.mosesluxuryapartments.com/en/apartments');
});

test('the 404 page offers all the apartments in both languages', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('main a[href="/apartments"]')).toHaveCount(1);
  await expect(page.locator('main a[href="/en/apartments"]')).toHaveCount(1);
});
