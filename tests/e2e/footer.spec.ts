// The footer of every page (the user, 2026-12-01): the logo with the ways to reach the business, the links, and a short
// form that opens WhatsApp. It is where "contact" in the menu leads; the contact block above it is gone.
import { expect, test } from '@playwright/test';
import { builtPages } from './helpers/built-pages';

const OWNERS_PAGES = ['/property-management/', '/en/property-management/'];

test('every page ends with the footer: phone, WhatsApp, email, links and the button to the apartments', async ({
  page,
}) => {
  test.setTimeout(180_000);
  for (const path of builtPages()) {
    await page.goto(path);
    const base = path.startsWith('/en/') ? '/en' : '';
    const footer = page.locator('footer.site-footer#contact');
    await expect(footer, path).toHaveCount(1);
    await expect(page.locator('main #contact'), path).toHaveCount(0);
    // the user removed the logo from the footer (2026-12-01); it stays at the top of every page
    await expect(footer.locator('img'), path).toHaveCount(0);
    const ways = footer.locator('.site-footer__ways');
    await expect(ways.locator('a[href="tel:+972534369490"]'), path).toHaveCount(1);
    await expect(ways.locator('a[href^="https://wa.me/972534369490?text="]'), path).toHaveAttribute('target', '_blank');
    await expect(ways.locator('a[href^="mailto:"]'), path).toHaveCount(1);
    // the user, 2026-12-02: the phone is the number itself (05x in Hebrew, +972 in English); WhatsApp and the address are plain words
    const words = base
      ? ['Call us: +972 53-436-9490', 'Inquire on WhatsApp', 'Inquire by email']
      : ['התקשרו אלינו 053-436-9490', 'לפניה בוואטסאפ', 'לפניה במייל'];
    const lines = await ways
      .locator('a')
      .evaluateAll((links) => links.map((link) => link.textContent?.replace(/\s+/g, ' ').trim() ?? ''));
    expect(
      lines.map((line) => line.replace(/ \(.*\)$/, '')),
      path,
    ).toEqual(words);
    for (const page_ of [
      'about',
      'safed',
      'property-management',
      'reviews',
      'privacy',
      'terms',
      'cancellation',
      'accessibility',
    ]) {
      await expect(footer.locator(`nav a[href="${base}/${page_}"]`), `${path} ${page_}`).toHaveCount(1);
    }
    // the user removed the "all apartments" button (2026-12-01), and asked for "our apartments" among the site's links
    await expect(footer.locator('a.button[href$="/apartments"]'), path).toHaveCount(0);
    const apartments = footer.locator(`nav a[href="${base}/apartments"]`);
    await expect(apartments, path).toHaveText(base ? 'Our Apartments' : 'הדירות שלנו');
    // first in its list, as in the menu at the top
    await expect(footer.locator('nav ul').first().locator('a').first(), path).toHaveAttribute(
      'href',
      `${base}/apartments`,
    );
    // the same footer everywhere, its form included (the user, 2026-12-01); the property page adds its owners' block
    await expect(footer.locator('form'), path).toHaveCount(1);
    await expect(footer.getByRole('button', { name: base ? 'Send on WhatsApp' : 'שליחה בוואטסאפ' }), path).toHaveCount(
      1,
    );
    await expect(page.locator('form'), path).toHaveCount(OWNERS_PAGES.includes(path) ? 2 : 1);
  }
});

for (const path of ['/', '/en/', '/property-management/']) {
  test(`${path}: the footer’s columns stand side by side when wide and one under another on a phone`, async ({
    page,
    viewport,
  }) => {
    await page.goto(path);
    const columns = page.locator('.site-footer__inner > :not(script)');
    await expect(columns).toHaveCount(3);
    const boxes = await columns.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
    const wide = (viewport?.width ?? 0) >= 1024;
    for (let index = 1; index < boxes.length; index += 1) {
      if (wide) expect(Math.abs(boxes[index].top - boxes[0].top)).toBeLessThan(2);
      else expect(boxes[index].top).toBeGreaterThanOrEqual(boxes[index - 1].bottom);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

// the user, 2026-12-01: under the footer, who designed and built the site, as a link to their WhatsApp
for (const { path, text, name } of [
  { path: '/', text: 'עיצוב ובנייה:', name: 'שלום קומער' },
  { path: '/accessibility/', text: 'עיצוב ובנייה:', name: 'שלום קומער' },
  { path: '/en/', text: 'Design and development:', name: 'Shalom Kumer' },
]) {
  test(`${path}: the credit stands under the footer's columns and links to its owner's WhatsApp`, async ({ page }) => {
    await page.goto(path);
    const credit = page.locator('.site-footer .site-credit');
    await expect(credit).toContainText(text);
    const link = credit.locator('a');
    await expect(link).toContainText(name);
    await expect(link).toHaveAttribute('href', 'https://wa.me/972584770499');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
    const columns = (await page.locator('.site-footer__inner').boundingBox())!;
    const box = (await credit.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(columns.y + columns.height - 1);
    // nothing floats over it at the end of the page
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(page.locator('[data-whatsapp-float]')).toBeVisible();
    const reached = await link.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return node === top || node.contains(top);
    });
    expect(reached).toBe(true);
  });
}
