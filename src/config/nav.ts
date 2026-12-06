/**
 * The links of the main menu, in the order the user gave (2026-11-29). The header's row and the phone's drawer are both drawn
 * from this one list. `path` is without a language; `key` is the label's name in `nav` of the dictionaries. A path with `#`
 * after a page is a part of the home page. "Reviews" took the place of "contact" on 2026-12-03 (the user): contact is no
 * longer a link of the row but a button (`CONTACT_PATH`) at the far end of the header and at the foot of the phone's drawer.
 */
export const NAV_ITEMS = [
  { key: 'cabins', path: '/apartments' },
  { key: 'about', path: '/about' },
  { key: 'safed', path: '/safed' },
  { key: 'management', path: '/property-management' },
  { key: 'reviews', path: '/reviews' },
] as const;

/**
 * Pages linked from the footer only, after the menu's own links (the user, 2026-12-04): a landing page for a search, which
 * the menu does not need. `key` is the label's name in `nav` of the dictionaries.
 */
export const FOOTER_ONLY_ITEMS = [{ key: 'zimmerim', path: '/zimmerim-safed' }] as const;

/** The contact button leads to the footer of the page the visitor is on (the user, 2026-12-02), which every page has. */
export const CONTACT_PATH = '#contact';
