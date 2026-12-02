import { describe, expect, it } from 'vitest';
import { NAV_ITEMS } from '@config/nav';
import { en } from '@i18n/messages/en';
import { he } from '@i18n/messages/he';

describe('the main menu', () => {
  it('lists the five links in the order the user gave, contact last', () => {
    expect(NAV_ITEMS.map((item) => item.key)).toEqual(['cabins', 'about', 'safed', 'management', 'contact']);
  });

  it('has no two links to the same place', () => {
    expect(new Set(NAV_ITEMS.map((item) => item.path)).size).toBe(NAV_ITEMS.length);
  });

  // "contact" is the footer of the page the visitor is on (the user, 2026-12-02), so it is an anchor with no page in it
  it('every address starts at the site root, or is the footer anchor that every page has', () => {
    for (const { path } of NAV_ITEMS) expect(path.startsWith('/') || path === '#contact').toBe(true);
  });

  it.each([
    ['Hebrew', he],
    ['English', en],
  ])('every link has a label in %s', (_language, messages) => {
    for (const { key } of NAV_ITEMS) expect(messages.nav[key].trim()).not.toBe('');
  });
});
