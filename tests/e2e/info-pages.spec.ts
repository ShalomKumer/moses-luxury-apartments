// The "about", "Safed" and property management pages (docs/design/menu.md), in both languages: one h1, the user's lead
// sentence under it, no draft notice and no date, the ways to reach the owner where the page offers something, and a place
// in the sitemap with both languages. Axe walks them with every other page (pages.spec.ts).
import { expect, test } from '@playwright/test';

const PAGES = [
  {
    path: '/about/',
    title: 'אודות',
    lead: 'ברוכים הבאים לדירות מוזס – חוויית אירוח יוקרתית בלב צפת העתיקה.',
    contact: true,
    sections: 0,
  },
  {
    path: '/safed/',
    title: 'קצת על צפת',
    lead: 'צפת – עיר של קסם, היסטוריה ונשמה',
    contact: false,
    sections: 7,
  },
  {
    path: '/property-management/',
    title: 'ניהול נכסים',
    lead: 'הנכס שלכם. הניסיון שלנו. ההצלחה משותפת.',
    contact: true,
    sections: 1,
  },
  {
    path: '/en/about/',
    title: 'About Us',
    lead: 'Welcome to Moses Luxury Apartments – Where Luxury Meets the Magic of Old City Safed.',
    contact: true,
    sections: 0,
  },
  {
    path: '/en/safed/',
    title: 'Discover Safed – A City of Art, History, Beauty & Soul',
    lead: 'A Journey Through Ancient Stone Streets, Breathtaking Views, Timeless Traditions, and the Magic of the Galilee',
    contact: false,
    sections: 9,
  },
  {
    path: '/en/property-management/',
    title: 'Property Management',
    lead: 'Your Property. Our Expertise. Shared Success.',
    contact: true,
    sections: 1,
  },
];

for (const { path, title, lead, contact, sections } of PAGES) {
  test.describe(`the info page ${path}`, () => {
    test('has one h1, its lead and its sections, and no table of contents, draft notice or date', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('.legal-head__summary')).toHaveText(lead);
      await expect(page.locator('.legal__text h2')).toHaveCount(sections);
      await expect(page.locator('.draft-notice')).toHaveCount(0);
      await expect(page.locator('.toc')).toHaveCount(0);
      await expect(page.locator('.legal-head time')).toHaveCount(0);
    });

    test(contact ? 'ends with the ways to reach the owner' : 'has no contact section of its own', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('main #contact')).toHaveCount(contact ? 1 : 0);
      if (contact) await expect(page.locator('main #contact a[href^="https://wa.me/"]')).toHaveCount(1);
    });

    test('centres its title, lead, headings and text', async ({ page }) => {
      await page.goto(path);
      for (const selector of ['h1', '.legal-head__summary', '.legal__text p', '.legal__text h2']) {
        const target = page.locator(selector).first();
        if ((await target.count()) === 0) continue;
        await expect(target).toHaveCSS('text-align', 'center');
      }
      // the heart rule and the text column sit in the middle of the page, not only their words
      for (const selector of ['.legal-head .heart-rule', '.legal__text']) {
        const box = (await page.locator(selector).boundingBox())!;
        const width = await page.evaluate(() => document.documentElement.clientWidth);
        expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1);
      }
    });

    test('does not scroll sideways', async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test('a legal page keeps its text at the side the language starts on', async ({ page }) => {
  await page.goto('/privacy/');
  await expect(page.locator('.legal__text p').first()).not.toHaveCSS('text-align', 'center');
  await expect(page.locator('h1')).not.toHaveCSS('text-align', 'center');
});

test('the sitemap lists every info page in both languages', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const { path } of PAGES) {
    expect(sitemap).toContain(`<loc>https://www.mosesluxuryapartments.com${path.replace(/\/$/, '')}`);
  }
});
