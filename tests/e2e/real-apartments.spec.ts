// The real apartments (stage 5), one table entry each: the grid shows five of the entry's `photos` and the viewer reaches
// all of them; the photos are WebP with a srcset; the request takes up to the apartment's own guest cap; the page works without
// JavaScript; the features list says Wi-Fi (the owner's standing rule). The home page opens with the first apartment's photo.
// Add an entry when a real apartment arrives.
import { expect, test } from '@playwright/test';

// `gridSrc`: the width of the file each of the five grid photos names as its src. A small source (a phone photo, a
// cropped screenshot) has no 1280 file, so its src is the 960 one; every other photo must keep its 1280 file.
const FULL_SRC = [1280, 1280, 1280, 1280, 1280];
const APARTMENTS = [
  {
    id: 'artist-estate',
    second: 'photo-06',
    secondWidth: 1280,
    photos: 33,
    maxGuests: 14,
    bathrooms: 7,
    kinds: ['wifi', 'shabbos-kitchen', 'view', 'courtyard'],
    gridSrc: FULL_SRC,
    nameHe: 'אחוזת האמן',
    nameEn: "The Artist's Estate",
  },
  {
    id: 'atzulat-hakikar-a',
    second: 'photo-18',
    secondWidth: 1280,
    photos: 35,
    maxGuests: 11,
    bathrooms: 4,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'pool', 'balcony', 'courtyard'],
    gridSrc: FULL_SRC,
    nameHe: 'אצולת הכיכר א׳',
    nameEn: 'Atzulat HaKikar A',
  },
  {
    id: 'atzulat-hakikar-b',
    second: 'photo-01',
    secondWidth: 1280,
    photos: 27,
    maxGuests: 11,
    bathrooms: 3,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'courtyard'],
    gridSrc: [1280, 1280, 1280, 960, 1280],
    nameHe: 'אצולת הכיכר ב׳',
    nameEn: 'Atzulat HaKikar B',
  },
  {
    id: 'tarpat-18',
    second: 'photo-06',
    secondWidth: 1920,
    photos: 19,
    maxGuests: 9,
    bathrooms: 2,
    kinds: ['wifi', 'shabbos-kitchen', 'view', 'courtyard'],
    gridSrc: FULL_SRC,
    nameHe: 'ווילה בתרפ"ט 18',
    nameEn: 'Villa Tarpat 18',
  },
  {
    id: 'ahuzat-hamaayan',
    second: 'photo-05',
    secondWidth: 1280,
    photos: 28,
    maxGuests: 9,
    bathrooms: 2,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'courtyard', 'loft', 'murals'],
    gridSrc: FULL_SRC,
    nameHe: 'אחוזת המעיין',
    nameEn: 'Ahuzat HaMaayan',
  },
  {
    id: 'panorami-yerushalayim-97',
    second: 'photo-29',
    secondWidth: 1280,
    photos: 31,
    maxGuests: 18,
    bathrooms: 6,
    kinds: ['wifi', 'shabbos-kitchen', 'view', 'stone'],
    gridSrc: [1280, 1280, 1280, 1280, 960],
    nameHe: 'פנורמי ירושלים 97',
    nameEn: 'Panorami',
  },
  {
    id: 'avira-drashbi',
    second: 'photo-20',
    secondWidth: 1280,
    photos: 33,
    maxGuests: 14,
    bathrooms: 4,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'sauna', 'view'],
    gridSrc: FULL_SRC,
    nameHe: 'אווירא דרשב"י',
    nameEn: "Avira D'Rashbi",
  },
  {
    // twenty-one photos from 1536 px sources, so the largest file of each is the 1280 one
    id: 'villa-bechaf-hei',
    second: 'dining-hall',
    secondWidth: 1280,
    photos: 21,
    maxGuests: 14,
    bathrooms: 3,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'view', 'courtyard'],
    gridSrc: FULL_SRC,
    nameHe: 'הווילה בכ"ה',
    nameEn: "Villa B'Chaf-Hei",
  },
  {
    // eight photos; most were cut to 1600 px for weight, so the second one's largest file is the 1280 one
    id: 'maayan-a',
    second: 'bedroom-vault',
    secondWidth: 1280,
    photos: 8,
    maxGuests: 2,
    bathrooms: 1,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'courtyard', 'loft', 'stone'],
    gridSrc: FULL_SRC,
    nameHe: 'מעיין א׳',
    nameEn: "Ma'ayan A",
  },
  {
    // the same eight photo files as Ma'ayan A (another unit; the user's decision, 2026-11-08), led by another photo (2026-11-09)
    id: 'maayan-b',
    photoFolder: 'maayan-a',
    second: 'living-loft',
    secondWidth: 1280,
    photos: 8,
    maxGuests: 2,
    bathrooms: 1,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'courtyard', 'loft', 'stone'],
    gridSrc: FULL_SRC,
    nameHe: 'מעיין ב׳',
    nameEn: "Ma'ayan B",
  },
  {
    id: 'nobility-1',
    second: 'photo-07',
    secondWidth: 1280,
    photos: 8,
    maxGuests: 2,
    bathrooms: 1,
    kinds: ['wifi', 'shabbos-kitchen', 'view', 'balcony'],
    gridSrc: FULL_SRC,
    nameHe: 'נוביליטי 1',
    nameEn: 'Nobility 1',
  },
  {
    id: 'nobility-2',
    second: 'photo-01',
    secondWidth: 1920,
    photos: 14,
    maxGuests: 2,
    bathrooms: 1,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'view', 'balcony', 'separate-bedroom'],
    gridSrc: FULL_SRC,
    nameHe: 'נוביליטי 2',
    nameEn: 'Nobility 2',
  },
  {
    id: 'nobility-3',
    second: 'photo-07',
    secondWidth: 1280,
    photos: 16,
    maxGuests: 2,
    bathrooms: 1,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'view', 'balcony', 'separate-bedroom'],
    gridSrc: FULL_SRC,
    nameHe: 'נוביליטי 3',
    nameEn: 'Nobility 3',
  },
  {
    id: 'tet-zayin-8',
    second: 'photo-01',
    secondWidth: 1920,
    photos: 8,
    maxGuests: 2,
    bathrooms: 1,
    kinds: ['wifi', 'shabbos-kitchen', 'jacuzzi', 'stone'],
    gridSrc: [1280, 1280, 960, 960, 960],
    nameHe: 'צימר ט״ז 8',
    nameEn: 'Tet-Zayin 8',
  },
];

const LOCALES = [
  {
    label: 'Hebrew',
    base: '/cabins',
    forward: 'ArrowLeft',
    position: (n: number) => new RegExp(`^.* \\(${n} מתוך ${n}\\)$`),
    wifi: 'אינטרנט אלחוטי',
    bathroomsLabel: 'חדרי רחצה',
    highlightsLabel: 'מה מיוחד בדירה',
  },
  {
    label: 'English',
    base: '/en/cabins',
    forward: 'ArrowRight',
    position: (n: number) => new RegExp(`^.* \\(${n} of ${n}\\)$`),
    wifi: 'Wi-Fi',
    bathroomsLabel: 'Bathrooms',
    highlightsLabel: 'Apartment highlights',
  },
];

for (const {
  id,
  photoFolder = id,
  second,
  secondWidth = 1920,
  maxGuests,
  gridSrc,
  photos = 10,
  bathrooms,
  kinds,
} of APARTMENTS) {
  for (const { label, base, forward, position, wifi, bathroomsLabel, highlightsLabel } of LOCALES) {
    test.describe(`${id}, ${label}`, () => {
      const path = `${base}/${id}/`;

      test('the grid shows five photos, the rest are reached by the viewer only', async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('.gallery__item:not(.gallery__item--extra) img')).toHaveCount(5);
        await expect(page.locator('[data-gallery-item]')).toHaveCount(photos);
        await expect(page.locator('.gallery__item--extra img')).toHaveCount(0);
        await expect(page.locator('[data-gallery-all]')).toHaveText(/^(כל התמונות|All photos)$/);
        // once the script runs, the five beyond the grid are hidden (a rule once showed them on a wide screen)
        for (const extra of await page.locator('.gallery__item--extra').all()) await expect(extra).toBeHidden();
      });

      test('every grid photo is a WebP with a srcset and really loads', async ({ page }) => {
        await page.goto(path);
        const images = page.locator('.gallery__item:not(.gallery__item--extra) img');
        for (let index = 0; index < 5; index++) {
          const image = images.nth(index);
          const width = gridSrc[index];
          await expect(image).toHaveAttribute('srcset', new RegExp(`640w, .*${width}w`));
          await expect(image).toHaveAttribute('src', new RegExp(`/photos/${photoFolder}/.+-${width}\\.webp$`));
        }
        expect(await images.first().evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(
          true,
        );
      });

      test('the viewer opens the largest file and reaches the last photo', async ({ page }) => {
        await page.goto(path);
        await page.locator('[data-gallery-all]').click();
        await page.keyboard.press(forward);
        await expect(page.locator('[data-gallery-image]')).toHaveAttribute(
          'src',
          new RegExp(`/photos/${photoFolder}/${second}-${secondWidth}\\.webp$`),
        );
        for (let step = 0; step < photos - 2; step++) await page.keyboard.press(forward);
        await expect(page.locator('[data-gallery-caption]')).toHaveText(position(photos));
      });

      test('the features list says the apartment has Wi-Fi (a standing rule of the owner)', async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('.cabin-facts__features')).toContainText(wifi);
      });

      test('the details show the bathrooms and the badges the owner’s text backs, in the page order', async ({
        page,
      }) => {
        await page.goto(path);
        const facts = page.locator('.cabin-facts');
        const bathroomLine = facts.locator('.capacity [data-capacity="bathrooms"]');
        // one bathroom has its own words; more are the number before the plural
        if (bathrooms === 1) await expect(bathroomLine).toHaveText(/^(חדר רחצה אחד|1 bathroom)$/);
        else {
          await expect(bathroomLine).toContainText(bathroomsLabel, { ignoreCase: true });
          await expect(bathroomLine).toContainText(String(bathrooms));
        }
        const shown = await facts
          .locator('.tags__item')
          .evaluateAll((items) => items.map((item) => (item as HTMLElement).dataset.highlight));
        expect(shown).toEqual(kinds);
        await expect(facts.locator('.tags')).toHaveAttribute('aria-label', highlightsLabel);
        await expect(facts.locator('[data-highlight="wifi"]')).toContainText('Wi-Fi');
      });

      test(`the request takes up to ${maxGuests} guests`, async ({ page }) => {
        await page.goto(path);
        const guests = page.locator('[data-request-guests]');
        await guests.fill(String(maxGuests));
        expect(await guests.inputValue()).toBe(String(maxGuests));
        await guests.fill(String(maxGuests + 1));
        expect(await guests.inputValue()).toBe(String(maxGuests));
      });
    });
  }
}

for (const { label, home, nameKey } of [
  { label: 'Hebrew', home: '/', nameKey: 'nameHe' as const },
  { label: 'English', home: '/en/', nameKey: 'nameEn' as const },
]) {
  test.describe(`the home page, ${label}`, () => {
    test('opens with the Artist’s Estate terrace at sunset (the user, 2026-12-01), described in words', async ({
      page,
    }) => {
      await page.goto(home);
      const hero = page.locator('.hero__photo');
      await expect(hero).toHaveAttribute('src', /\/photos\/artist-estate\/photo-33-1280\.webp$/);
      await expect(hero).toHaveAttribute('srcset', /photo-33-640\.webp 640w, .*photo-33-1280\.webp 1280w/);
      expect(await hero.getAttribute('alt')).not.toBe('');
      expect(await hero.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    });

    // the home page shows the first three (the user, 2026-12-06); the page of all the apartments lists every one, in the same order
    test('lists the real apartments first, in their order, on the page of all of them', async ({ page }) => {
      await page.goto(`${home}apartments/`);
      const rows = page.locator('.row');
      for (const [index, apartment] of APARTMENTS.entries()) {
        await expect(rows.nth(index)).toContainText(apartment[nameKey]);
      }
    });

    test('shows the first three of them on the home page, in the same order', async ({ page }) => {
      await page.goto(home);
      const rows = page.locator('.row');
      await expect(rows).toHaveCount(3);
      for (const [index, apartment] of APARTMENTS.slice(0, 3).entries()) {
        await expect(rows.nth(index)).toContainText(apartment[nameKey]);
      }
    });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const { id, photos = 10 } of APARTMENTS) {
    test(`${id}: the photos beyond the grid are links named by their words, and every link goes to a real file`, async ({
      page,
      request,
      baseURL,
    }) => {
      await page.goto(`/en/cabins/${id}/`);
      const extras = page.locator('.gallery__item--extra a');
      await expect(extras).toHaveCount(photos - 5);
      await expect(extras.first()).toBeVisible();
      await expect(extras.first()).not.toHaveText('');
      const hrefs = await page
        .locator('[data-gallery-item]')
        .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).getAttribute('href')));
      expect(hrefs).toHaveLength(photos);
      for (const href of hrefs) expect((await request.get(`${baseURL}${href}`)).ok(), href ?? '').toBe(true);
    });
  }
});
