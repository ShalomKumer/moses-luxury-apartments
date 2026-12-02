// The terms and the privacy policy write the business's phone and email in their own text: they must stay the site's own
// (src/config/site.ts), and the check-in and check-out times the terms state must be the ones the apartment pages show.
import { describe, expect, it } from 'vitest';
import { SITE, WHATSAPP_PHONE } from '@config/site';
import { toInternationalDigits } from '@domain/booking/phone-number';
import { listFiles, projectPath, readText } from './helpers/source-files';

const pages = listFiles('src/content/legal', ['.md']);
const digits = toInternationalDigits(WHATSAPP_PHONE);

describe('the contact details written in the legal pages', () => {
  it('every WhatsApp and phone link carries the site’s number', () => {
    const links = pages.flatMap((file) =>
      [...readText(file).matchAll(/\]\((?:https:\/\/wa\.me\/|tel:\+)(\d+)\)/g)].map((match) => match[1]),
    );
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link).toBe(digits);
  });

  it('every email address is the site’s', () => {
    const emails = pages.flatMap((file) => readText(file).match(/[\w.+-]+@[\w-]+\.[\w.]+\w/g) ?? []);
    expect(emails.length).toBeGreaterThan(0);
    for (const email of emails) expect(email).toBe(SITE.email);
  });

  it.each(['he', 'en'])('the terms in %s state the check-in and check-out times of the site', (language) => {
    const terms = readText(pages.find((file) => projectPath(file).endsWith(`${language}/terms.md`))!);
    expect(SITE.checkInTime).toBeTruthy();
    expect(terms).toContain(SITE.checkInTime);
    expect(terms).toContain(SITE.checkOutTime);
  });
});

// the user, 2026-12-02: a reader of the English pages is probably abroad, so the number is written as it is dialled from there
describe('the phone as the legal pages write it', () => {
  it.each([
    ['he', '[053-436-9490]', '[+972 53-436-9490]'],
    ['en', '[+972 53-436-9490]', '[053-436-9490]'],
  ])('the %s pages write it as %s and never as %s', (language, shown, other) => {
    for (const file of pages.filter((page) => projectPath(page).includes(`/${language}/`))) {
      const text = readText(file);
      if (!text.includes('tel:+972534369490')) continue;
      expect(text, projectPath(file)).toContain(shown);
      expect(text, projectPath(file)).not.toContain(other);
    }
  });
});
