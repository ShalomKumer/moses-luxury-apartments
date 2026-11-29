// The short "about us" of the home page (the user, 2026-11-29): between the top photo and the apartments, centred, with a
// link to the whole "about" page. Its two sentences are the user's, taken from that page word for word.
import { expect, test } from '@playwright/test';

const HOMES = [
  { path: '/', about: '/about/', href: '/about', heading: 'קצת עלינו', more: 'עוד עלינו' },
  { path: '/en/', about: '/en/about/', href: '/en/about', heading: 'A Little About Us', more: 'More about us' },
];

for (const { path, about, href, heading, more } of HOMES) {
  test.describe(`about us on the home page ${path}`, () => {
    test('comes after the top photo and before the apartments, centred', async ({ page }) => {
      await page.goto(path);
      const section = page.locator('.home-about');
      await expect(section.getByRole('heading', { level: 2 })).toHaveText(heading);
      await expect(section.locator('p').first()).toHaveCSS('text-align', 'center');
      const tops = await page.evaluate(() =>
        ['h1', '.home-about', '#cabins'].map((selector) =>
          Math.round(document.querySelector(selector)!.getBoundingClientRect().top),
        ),
      );
      expect(tops).toEqual([...tops].sort((a, b) => a - b));
    });

    test('says only sentences of the "about" page, and links to it', async ({ page }) => {
      await page.goto(path);
      const sentences = await page.locator('.home-about p:not(.home-about__more)').allTextContents();
      expect(sentences).toHaveLength(2);
      await expect(page.locator('.home-about').getByRole('link', { name: more })).toHaveAttribute('href', href);
      await page.goto(about);
      const whole = (await page.locator('.legal__text').innerText()).replace(/\s+/g, ' ');
      for (const sentence of sentences) expect(whole).toContain(sentence.replace(/\s+/g, ' ').trim());
    });
  });
}
