// The price of a stay (the user, 2026-12-01), in a real browser: the nights and their total under the date field and at
// the top of the calendar's window, in shekels in Hebrew and dollars in English, marked as an estimate (H1); on the home
// page it asks for an apartment first; the sum is not put into the booking message.
import { expect, test, type Page } from '@playwright/test';
import { bookingMessage } from './helpers/booking-message';
import { clickDay, dayFromNow, openPicker, pickStay } from './helpers/date-picker';

const LOCALES = [
  {
    label: 'Hebrew',
    home: '/',
    apartment: '/cabins/artist-estate/',
    three: '3 לילות – 15,000 ₪',
    calendar: '15,000 ₪ · מחיר משוער',
    one: 'לילה אחד – 5,000 ₪',
    other: '3 לילות – 2,250 ₪',
    estimate: '* מחיר משוער',
    choose: 'בחרו דירה כדי לראות מחיר',
    sign: '₪',
  },
  {
    label: 'English',
    home: '/en/',
    apartment: '/en/cabins/artist-estate/',
    three: '3 nights – $4,500',
    calendar: '$4,500 · estimated price',
    one: '1 night – $1,500',
    other: '3 nights – $675',
    estimate: 'An estimate; the price that binds is the one we confirm in writing.',
    choose: 'Choose an apartment to see a price',
    sign: '$',
  },
];

const priceBox = (page: Page) => page.locator('[data-request-bar] [data-stay-price]');
const line = (page: Page) => page.locator('[data-request-bar] [data-stay-price-line]');
const note = (page: Page) => page.locator('[data-request-bar] [data-stay-price-note]');

for (const language of LOCALES) {
  test.describe(`the price of a stay, ${language.label}`, () => {
    test('says nothing before the two dates are chosen', async ({ page }) => {
      await page.goto(language.apartment);
      await expect(priceBox(page)).toHaveAttribute('role', 'status');
      await expect(line(page)).toHaveText('');
      await expect(note(page)).toHaveText('');
    });

    test('shows the nights and their total, and says it is an estimate', async ({ page }) => {
      await page.goto(language.apartment);
      await pickStay(page, 10, 13);
      await expect(line(page)).toHaveText(language.three);
      await expect(note(page)).toHaveText(language.estimate);
      await expect(line(page)).toBeVisible();
    });

    test('has its own words for one night', async ({ page }) => {
      await page.goto(language.apartment);
      await pickStay(page, 10, 11);
      await expect(line(page)).toHaveText(language.one);
    });

    test('stands right under the date field', async ({ page }) => {
      await page.goto(language.apartment);
      await pickStay(page, 10, 13);
      const field = (await page.locator('[data-request-bar] [data-picker-open]').boundingBox())!;
      const sum = (await line(page).boundingBox())!;
      const guests = (await page.locator('[data-request-bar] [data-counter="couples"]').boundingBox())!;
      expect(sum.y).toBeGreaterThanOrEqual(field.y + field.height);
      expect(sum.y + sum.height).toBeLessThanOrEqual(guests.y);
    });

    test('asks for an apartment on the home page, then follows the one chosen', async ({ page }) => {
      await page.goto(language.home);
      await pickStay(page, 10, 13);
      await expect(line(page)).toHaveText(language.choose);
      await expect(note(page)).toHaveText('');
      await page.locator('[data-request-unit]').selectOption('artist-estate');
      await expect(line(page)).toHaveText(language.three);
      await page.locator('[data-request-unit]').selectOption('maayan-a');
      await expect(line(page)).toHaveText(language.other);
      await page.locator('[data-request-unit]').selectOption('');
      await expect(line(page)).toHaveText(language.choose);
    });

    // the user, 2026-12-01: the total also at the top of the calendar's window, after the dates
    test('shows the total in the calendar window, under the stay’s dates', async ({ page }) => {
      await page.goto(language.apartment);
      await openPicker(page);
      const inWindow = page.locator('[data-picker-dialog] [data-stay-price-panel]');
      await expect(inWindow).toHaveText('');
      await clickDay(page, dayFromNow(10));
      await expect(inWindow).toHaveText('');
      await clickDay(page, dayFromNow(13));
      await expect(inWindow).toHaveText(language.calendar);
      const dates = (await page.locator('[data-picker-hint]').boundingBox())!;
      expect((await inWindow.boundingBox())!.y).toBeGreaterThanOrEqual(dates.y + dates.height - 1);
      await page.locator('[data-picker-clear]').click();
      await expect(inWindow).toHaveText('');
    });

    test('asks for an apartment in the calendar window too, on the home page', async ({ page }) => {
      await page.goto(language.home);
      await openPicker(page);
      await clickDay(page, dayFromNow(10));
      await clickDay(page, dayFromNow(13));
      await expect(page.locator('[data-stay-price-panel]')).toHaveText(language.choose);
    });

    test('keeps the sum out of the booking message', async ({ page }) => {
      await page.goto(language.apartment);
      await pickStay(page, 10, 13);
      expect(await bookingMessage(page)).not.toContain(language.sign);
    });
  });
}
