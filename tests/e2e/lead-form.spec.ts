// The two WhatsApp forms (the user, 2026-12-01): the footer's, and the property owners' block. A form only builds a
// message that opens in WhatsApp: nothing is sent to the site and nothing is kept (L3, L5). Keyboard, errors (A3, A4),
// the notice beside the button, and what is left without the script.
import { expect, test, type Page } from '@playwright/test';

const FORMS = [
  {
    label: 'the footer’s form, Hebrew',
    path: '/about/',
    root: '.site-footer [data-lead-form]',
    send: 'שליחה בוואטסאפ',
    fields: [
      { name: 'name', label: 'שם', required: true, typed: 'דנה' },
      { name: 'phone', label: 'טלפון', required: true, typed: '050-1234567' },
    ],
    message: 'שלום, פנייה מהאתר:\nשם: דנה\nטלפון: 050-1234567',
    required: 'צריך למלא את השדה "שם".',
    badEmail: 'כתובת המייל לא נכתבה נכון.',
    privacy: '/privacy',
  },
  {
    label: 'the footer’s form, English',
    path: '/en/about/',
    root: '.site-footer [data-lead-form]',
    send: 'Send on WhatsApp',
    fields: [
      { name: 'name', label: 'Name', required: true, typed: 'Dana' },
      { name: 'phone', label: 'Phone', required: true, typed: '+1 555 0100' },
    ],
    message: 'Hello, a message from the website:\nName: Dana\nPhone: +1 555 0100',
    required: 'Please fill in "Name".',
    badEmail: 'The email address is not written correctly.',
    privacy: '/en/privacy',
  },
  {
    label: 'the owners’ block, Hebrew',
    path: '/property-management/',
    root: 'main [data-lead-form]',
    send: 'שלח הודעה',
    fields: [
      { name: 'firstName', label: 'שם פרטי', required: true, typed: 'דנה' },
      { name: 'lastName', label: 'שם משפחה', required: true, typed: 'לוי' },
      { name: 'phone', label: 'טלפון', required: true, typed: '050-1234567' },
      { name: 'email', label: 'מייל', required: false, typed: '' },
    ],
    message: 'שלום, אשמח להערכת פוטנציאל לנכס שלי (ניהול נכסים):\nשם פרטי: דנה\nשם משפחה: לוי\nטלפון: 050-1234567',
    required: 'צריך למלא את השדה "שם פרטי".',
    badEmail: 'כתובת המייל לא נכתבה נכון.',
    privacy: '/privacy',
  },
  {
    label: 'the owners’ block, English',
    path: '/en/property-management/',
    root: 'main [data-lead-form]',
    send: 'Send a message',
    fields: [
      { name: 'firstName', label: 'First name', required: true, typed: 'Dana' },
      { name: 'lastName', label: 'Last name', required: true, typed: 'Levi' },
      { name: 'phone', label: 'Phone', required: true, typed: '+1 555 0100' },
      { name: 'email', label: 'Email', required: false, typed: '' },
    ],
    message:
      'Hello, I would like an estimate of what my property could earn (property management):\nFirst name: Dana\nLast name: Levi\nPhone: +1 555 0100',
    required: 'Please fill in "First name".',
    badEmail: 'The email address is not written correctly.',
    privacy: '/en/privacy',
  },
];

/** Keeps the links the page asks to open, without opening them (no request leaves for WhatsApp). */
async function catchOpenedLinks(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const opened: string[] = [];
    Object.assign(window, { openedLinks: opened });
    window.open = (url?: string | URL) => {
      opened.push(String(url));
      return null;
    };
  });
}

const openedLinks = (page: Page) => page.evaluate(() => (window as unknown as { openedLinks: string[] }).openedLinks);

for (const form of FORMS) {
  test.describe(form.label, () => {
    test.beforeEach(async ({ page }) => {
      await catchOpenedLinks(page);
      await page.goto(form.path);
    });

    const field = (page: Page, name: string) => page.locator(`${form.root} [name="${name}"]`);
    const sendButton = (page: Page) => page.locator(form.root).getByRole('button', { name: form.send });

    test('has a visible label over every field, and says which ones may be left empty', async ({ page }) => {
      for (const { name, label, required } of form.fields) {
        const control = field(page, name);
        const id = await control.getAttribute('id');
        const text = page.locator(`label[for="${id}"]`);
        await expect(text).toBeVisible();
        await expect(text).toContainText(label);
        expect(await control.evaluate((node) => (node as HTMLInputElement).required)).toBe(required);
        const labelBox = (await text.boundingBox())!;
        expect(labelBox.y + labelBox.height).toBeLessThanOrEqual((await control.boundingBox())!.y + 1);
        await expect(control).toHaveAttribute('maxlength', /^\d+$/);
      }
    });

    test('names what is missing, in words tied to the field, and moves the focus there', async ({ page }) => {
      await sendButton(page).click();
      const first = field(page, form.fields[0].name);
      await expect(first).toBeFocused();
      await expect(first).toHaveAttribute('aria-invalid', 'true');
      const errorId = await first.getAttribute('aria-describedby');
      await expect(page.locator(`#${errorId}`)).toHaveText(form.required);
      expect(await openedLinks(page)).toEqual([]);
      // typing puts it right, and the error goes with it
      await first.fill(form.fields[0].typed);
      await expect(first).not.toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator(`#${errorId}`)).toHaveText('');
    });

    test('refuses an email address that is not one, and accepts an empty one', async ({ page }) => {
      test.skip(!form.fields.some((entry) => entry.name === 'email'), 'this form asks for no email');
      for (const { name, typed } of form.fields) await field(page, name).fill(typed);
      await field(page, 'email').fill('dana@');
      await sendButton(page).click();
      await expect(field(page, 'email')).toBeFocused();
      await expect(page.locator(form.root)).toContainText(form.badEmail);
      await field(page, 'email').fill('');
      await sendButton(page).click();
      expect(await openedLinks(page)).toHaveLength(1);
    });

    test('opens WhatsApp with what was typed, sends nothing to the site and keeps nothing', async ({ page }) => {
      const requests: string[] = [];
      for (const { name, typed } of form.fields) await field(page, name).fill(typed);
      const address = page.url();
      page.on('request', (request) => requests.push(request.url()));
      await sendButton(page).click();
      const [link] = await openedLinks(page);
      const url = new URL(link);
      expect(url.origin + url.pathname).toBe('https://wa.me/972534369490');
      expect(url.searchParams.get('text')).toBe(form.message);
      // a way on if the window did not open
      await expect(page.locator(`${form.root} [data-lead-retry]`)).toHaveAttribute('href', link);
      await expect(page.locator(`${form.root} [data-lead-status]`)).toContainText(/\S/);
      expect(page.url()).toBe(address);
      expect(requests).toEqual([]);
      const kept = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
      expect(kept).not.toContain(form.fields[0].typed);
      expect(await page.context().cookies()).toEqual([]);
    });

    test('is filled and sent by the keyboard alone', async ({ page }) => {
      await field(page, form.fields[0].name).focus();
      for (const { typed } of form.fields) {
        await page.keyboard.type(typed);
        await page.keyboard.press('Tab');
      }
      await expect(sendButton(page)).toBeFocused();
      await page.keyboard.press('Enter');
      expect(await openedLinks(page)).toHaveLength(1);
    });

    test('says beside the button what becomes of the details, with a link to the privacy policy (L5)', async ({
      page,
    }) => {
      const notice = page.locator(`${form.root} .lead__notice`);
      await expect(notice).toBeVisible();
      await expect(notice.locator('a')).toHaveAttribute('href', form.privacy);
      await expect(notice).toContainText(
        form.privacy.startsWith('/en')
          ? 'When you press the button, your details are passed to WhatsApp'
          : 'בלחיצה על הכפתור הפרטים עוברים לוואטסאפ',
      );
    });
  });
}

// the user, 2026-12-01: the footer asks for a name and a phone only, side by side on every width
for (const path of ['/about/', '/en/about/']) {
  test(`${path}: the footer’s form is a name and a phone in one row`, async ({ page }) => {
    await page.goto(path);
    const fields = page.locator('.site-footer [data-lead-form] :is(input, textarea)');
    await expect(fields).toHaveCount(2);
    const name = (await fields.nth(0).boundingBox())!;
    const phone = (await fields.nth(1).boundingBox())!;
    expect(Math.abs(name.y - phone.y)).toBeLessThanOrEqual(2);
    expect(Math.min(name.width, phone.width)).toBeGreaterThanOrEqual(100);
  });
}

// what the eye meets last, the keyboard meets last too (2.4.3): in a row, the button stands after the last field in the
// language's direction
for (const { path, rtl } of [
  { path: '/property-management/', rtl: true },
  { path: '/en/property-management/', rtl: false },
]) {
  test(`${path}: on a wide screen the owners’ button follows the last field in its row`, async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 1024, 'one under another on a narrow screen');
    await page.goto(path);
    const email = (await page.locator('main [data-lead-form] [name="email"]').boundingBox())!;
    const send = (await page.locator('main [data-lead-form] button[type="submit"]').boundingBox())!;
    expect(Math.abs(send.y - email.y)).toBeLessThanOrEqual(2);
    if (rtl) expect(send.x + send.width).toBeLessThanOrEqual(email.x);
    else expect(send.x).toBeGreaterThanOrEqual(email.x + email.width);
  });
}

test.describe('without the script', () => {
  test.use({ javaScriptEnabled: false });

  for (const { label, path, root } of FORMS) {
    // a form that could be sent without the script would put the typed details in the site's own address
    test(`${label}: no form to send, only a plain WhatsApp link`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator(`${root} form`)).toBeHidden();
      const plain = page.locator(`${root} a.lead__plain`);
      await expect(plain).toBeVisible();
      await expect(plain).toHaveAttribute('href', /^https:\/\/wa\.me\/972534369490\?text=/);
    });
  }
});
