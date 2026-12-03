import { describe, expect, it } from 'vitest';
import { CONTACT_PATH, NAV_ITEMS } from '@config/nav';
import { en } from '@i18n/messages/en';
import { he } from '@i18n/messages/he';

describe('the main menu', () => {
  // reviews took the place of contact on 2026-12-03; contact is a button at the end of the header
  it('lists the five links in the order the user gave, reviews last', () => {
    expect(NAV_ITEMS.map((item) => item.key)).toEqual(['cabins', 'about', 'safed', 'management', 'reviews']);
  });

  it('has no contact link among them: the contact button leads to the footer anchor every page has', () => {
    expect(NAV_ITEMS.map((item) => item.key)).not.toContain('contact');
    expect(CONTACT_PATH).toBe('#contact');
  });

  it('has no two links to the same place', () => {
    expect(new Set(NAV_ITEMS.map((item) => item.path)).size).toBe(NAV_ITEMS.length);
  });

  it('every address starts at the site root', () => {
    for (const { path } of NAV_ITEMS) expect(path.startsWith('/')).toBe(true);
  });

  it.each([
    ['Hebrew', he],
    ['English', en],
  ])('every link has a label in %s', (_language, messages) => {
    for (const key of [...NAV_ITEMS.map((item) => item.key), 'contact' as const]) {
      expect(messages.nav[key].trim()).not.toBe('');
    }
  });
});
