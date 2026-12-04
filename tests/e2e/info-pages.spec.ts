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
    sections: 8,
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
    sections: 10,
  },
  {
    path: '/zimmerim-safed/',
    title: 'צימרים בצפת',
    lead: 'צימרים, סוויטות ווילות נופש בצפת, רבות מהן בלב העיר העתיקה. הזמנה ישירה בוואטסאפ או במייל.',
    owners: false,
    sections: 3,
  },
  {
    path: '/en/zimmerim-safed/',
    title: 'Holiday Apartments in Safed',
    lead: 'Holiday apartments, romantic suites and villas in Safed (Tzfat), many of them in the heart of the Old City. Direct booking by WhatsApp or email.',
    owners: false,
    sections: 3,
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

// The ornaments and the rise of the info pages (the user, 2026-12-03): the soft contour lines in the four corners of the body,
// and each block of the text rising into place when scrolled to, like "about us" on the home page.
for (const { path } of PAGES) {
  test.describe(`ornaments and rise of ${path}`, () => {
    test('has the contour lines in four corners, behind the text', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.info-body .contour-art__set')).toHaveCount(4);
      await expect(page.locator('.info-body .contour-art')).toHaveCSS('pointer-events', 'none');
      await expect(page.locator('.info-body .contour-art')).toHaveAttribute('aria-hidden', 'true');
    });

    test('every block is shown by the time the visitor has scrolled to the end: none stays hidden, however tall', async ({
      page,
    }) => {
      await page.goto(path);
      const blocks = page.locator('.info-body [data-reveal]');
      expect(await blocks.count()).toBeGreaterThan(0);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      const view = page.viewportSize()!.height;
      for (let y = 0; y < height; y += Math.floor(view / 2)) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(60);
      }
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(page.locator('.info-body [data-reveal]:not([data-revealed])')).toHaveCount(0);
    });

    test('shows all its text at once with no script', async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(path);
      await expect(page.locator('html[data-reveal-ready]')).toHaveCount(0);
      await expect(page.locator('.legal__text').first()).toBeVisible();
      expect(
        await page
          .locator('.legal__text > *')
          .first()
          .evaluate((node) => getComputedStyle(node).opacity),
      ).toBe('1');
      await context.close();
    });
  });
}
