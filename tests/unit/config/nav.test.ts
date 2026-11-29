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

  it('every address starts at the site root, so it works from every page', () => {
    for (const { path } of NAV_ITEMS) expect(path.startsWith('/')).toBe(true);
  });

  it.each([
    ['Hebrew', he],
    ['English', en],
  ])('every link has a label in %s', (_language, messages) => {
    for (const { key } of NAV_ITEMS) expect(messages.nav[key].trim()).not.toBe('');
  });
});
