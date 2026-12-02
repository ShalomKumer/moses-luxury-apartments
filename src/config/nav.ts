/**
 * The links of the main menu, in the order the user gave (2026-11-29), contact last. The header's row and the phone's
 * drawer are both drawn from this one list. `path` is without a language; `key` is the label's name in `nav` of the
 * dictionaries. A path with `#` after a page is a part of the home page; "contact" is `#contact` alone, the footer of the
 * page the visitor is on (the user, 2026-12-02), which every page has.
 */
export const NAV_ITEMS = [
  { key: 'cabins', path: '/#cabins' },
  { key: 'about', path: '/about' },
  { key: 'safed', path: '/safed' },
  { key: 'management', path: '/property-management' },
  { key: 'contact', path: '#contact' },
] as const;
