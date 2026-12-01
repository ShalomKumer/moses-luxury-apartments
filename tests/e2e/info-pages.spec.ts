// The "about", "Safed" and property management pages (docs/design/menu.md), in both languages: one h1, the user's lead
// sentence under it, no draft notice and no date, the owners' block on the property management page, and a place
// in the sitemap with both languages. Axe walks them with every other page (pages.spec.ts).
import { expect, test } from '@playwright/test';

const PAGES = [
  {
    path: '/about/',
    title: 'אודות',
    lead: 'ברוכים הבאים לדירות מוזס – חוויית אירוח יוקרתית בלב צפת העתיקה.',
    owners: false,
    sections: 0,
  },
  {
    path: '/safed/',
    title: 'קצת על צפת',
    lead: 'צפת – עיר של קסם, היסטוריה ונשמה',
    owners: false,
    sections: 7,
  },
  {
    path: '/property-management/',
    title: 'ניהול נכסי נופש בצפת, בסטנדרט אחר',
    lead: 'יש לכם דירה, סוויטה או וילה בצפת? תנו לנו לנהל אותה, ותיהנו מהכנסה בלי כאב ראש.',
    owners: true,
    sections: 1,
  },
  {
    path: '/en/about/',
    title: 'About Us',
    lead: 'Welcome to Moses Luxury Apartments – Where Luxury Meets the Magic of Old City Safed.',
    owners: false,
    sections: 0,
  },
  {
    path: '/en/safed/',
    title: 'Discover Safed – A City of Art, History, Beauty & Soul',
    lead: 'A Journey Through Ancient Stone Streets, Breathtaking Views, Timeless Traditions, and the Magic of the Galilee',
    owners: false,
    sections: 9,
  },
  {
    path: '/en/property-management/',
    title: 'Vacation Rental Management in Safed, to a Different Standard',
    lead: 'Do you have an apartment, a suite or a villa in Safed (Tzfat)? Let us manage it, and enjoy the income without the headache.',
    owners: true,
    sections: 1,
  },
];

for (const { path, title, lead, owners, sections } of PAGES) {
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

    test(
      owners ? 'ends with the block for property owners' : 'has no block of details of its own',
      async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('main [data-lead-form]')).toHaveCount(owners ? 1 : 0);
      },
    );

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

// the user's text of 2026-12-01: the four things taken on, and the closing line after the owners' block; the English is
// the translation the user approved. The sentence with the number under the question was removed by the user that day.
for (const { path, closingLine } of [
  { path: '/property-management/', closingLine: 'דירות מוזס | יותר מניהול נכסים. שותפות להצלחה.' },
  {
    path: '/en/property-management/',
    closingLine: 'Moses Luxury Apartments | More than property management. A partnership for success.',
  },
]) {
  test(`${path} lists the services and closes after the block`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.legal__text li')).toHaveCount(4);
    await expect(page.locator('.legal__text a')).toHaveCount(0);
    const closing = page.locator('main .closing');
    await expect(closing).toHaveText(closingLine);
    const block = (await page.locator('main [data-lead-form]').boundingBox())!;
    expect((await closing.boundingBox())!.y).toBeGreaterThanOrEqual(block.y + block.height);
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
