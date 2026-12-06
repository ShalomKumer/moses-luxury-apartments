// The user's three changes of 2026-12-05: the "send this apartment on WhatsApp" link on every apartment page, the gentle motion of
// the home page (the opening photo's slow drift on a computer, the rows rising into place), and the taller "about us" block.
import { expect, test } from '@playwright/test';
import { builtPages } from './helpers/built-pages';

const LANGUAGES = [
  { label: 'Hebrew', base: '', share: 'שלחו את הדירה בוואטסאפ', start: 'https://wa.me/?text=' },
  { label: 'English', base: '/en', share: 'Send this apartment on WhatsApp', start: 'https://wa.me/?text=' },
];
/** The Hebrew apartment pages of the build, as their ids (a new apartment is covered without a change here). */
const CABINS = builtPages()
  .filter((path) => /^\/cabins\/[^/]+\/$/.test(path))
  .map((path) => path.split('/')[2]);

for (const { label, base, share, start } of LANGUAGES) {
  test(`every apartment page has the WhatsApp share link, ${label}`, async ({ page }) => {
    test.setTimeout(120_000);
    expect(CABINS.length).toBeGreaterThanOrEqual(14);
    for (const id of CABINS) {
      await page.goto(`${base}/cabins/${id}/`);
      const link = page.locator('main .share a');
      await expect(link, id).toHaveCount(1);
      await expect(link, id).toContainText(share);
      // under the booking card, in its column (the user, 2026-12-05)
      await expect(page.locator('.cabin__aside .share a'), id).toHaveCount(1);
      const card = (await page.locator('.cabin__aside [data-request-bar]').first().boundingBox())!;
      const linkBox = (await link.boundingBox())!;
      expect(linkBox.y, id).toBeGreaterThanOrEqual(card.y + card.height - 1);
      await expect(link, id).toHaveAttribute('target', '_blank');
      await expect(link, id).toHaveAttribute('rel', /noopener/);
      const href = (await link.getAttribute('href'))!;
      expect(href.startsWith(start), id).toBe(true);
      const text = new URL(href).searchParams.get('text')!;
      // the page's own absolute address, in its language, and a name on the first line
      expect(text, id).toContain(`https://www.mosesluxuryapartments.com${base}/cabins/${id}`);
      expect(text.split('\n')[0].length, id).toBeGreaterThan(5);
    }
  });
}

test.describe('the home page’s motion', () => {
  test('the opening photo drifts on a computer, once, and not at all for reduced motion or on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const photo = page.locator('.hero__photo');
    await expect(photo).toHaveCSS('animation-name', 'hero-drift');
    await expect(photo).toHaveCSS('animation-iteration-count', '1');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(photo).toHaveCSS('animation-name', 'none');

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 375, height: 800 });
    await expect(photo).toHaveCSS('animation-name', 'none');
  });

  test('the apartment rows rise into place when scrolled to, and every row is visible after', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const rows = page.locator('#cabins .container > .rows > li[data-reveal]');
    expect(await rows.count()).toBeGreaterThanOrEqual(5);
    for (const row of await rows.all()) {
      await row.scrollIntoViewIfNeeded();
      await expect(row).toHaveAttribute('data-revealed', '');
    }
  });

  test('with reduced motion the rows are drawn at once, unmoved', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const first = page.locator('#cabins .rows > li').first();
    await expect(first).toHaveCSS('opacity', '1');
    await expect(first).toHaveCSS('transform', 'none');
  });
});

test('the folded rows rise into place too, once "show more" is opened (the user, 2026-12-05)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const folded = page.locator('#cabins details.more .rows > li[data-reveal]');
  expect(await folded.count()).toBeGreaterThanOrEqual(1);
  await page.locator('#cabins details.more > summary').click();
  for (const row of await folded.all()) {
    await row.scrollIntoViewIfNeeded();
    await expect(row).toHaveAttribute('data-revealed', '');
  }
});

test('on a tablet the about block is a quarter taller, not a third (768 px: about 459 px)', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1000 });
  await page.goto('/');
  const box = (await page.locator('.home-about').boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(440);
  expect(box.height).toBeLessThanOrEqual(475);
});

test.describe('the "about us" block is taller (the user, 2026-12-05: a quarter)', () => {
  for (const [width, least] of [
    [1280, 560],
    [375, 530],
  ] as const) {
    test(`at ${width} px it is at least ${least} px high`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const box = (await page.locator('.home-about').boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(least);
    });
  }
});
