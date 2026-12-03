// The performance budget: a ceiling per page on a phone's first load, in bytes as served (before compression, which
// only makes real pages lighter). Changing a number is the user's decision, and it is written in docs/roadmap.md.
// Set 2026-11-01 from a measurement: every page was under 12 KB of HTML, 9 KB of CSS and 3 KB of JavaScript.

export const PAGE_LIMITS = {
  /** All JavaScript the page loads. The site needs almost none: a gallery dialog and a link builder. */
  js: 30_000,
  /** The page itself plus its stylesheets and scripts: what must arrive before anything can be drawn. */
  code: 140_000,
  /** Everything the page asks for on first load, pictures included (a picture below the fold counts too: on purpose). */
  total: 1_000_000,
};

/**
 * The code ceiling of an apartment page: it carries every other apartment's row folded under its button (their photos are
 * lazy and not counted, but their markup is), and its own gallery, which grows by about 0.6 KB of markup a photo. The
 * user's decisions of 2026-11-19 (125 KB), 2026-11-28 (140 KB here and 110 KB for the other pages, for the long galleries
 * of the new photos) and 2026-11-29 (155 KB here and 125 KB for the other pages, for the new menu, the returning bar, the
 * floating WhatsApp button and the calendar's panel). On 2026-12-01, for the footer with its form, the price of a stay and
 * the navigation links, the user approved 140 KB for the other pages and up to 170 KB here; it was set to 165 KB, over the
 * largest page then (159.9 KB), and to the approved 170 KB later that day, when the line of guests and rooms in every row
 * took the largest page to 165.6 KB. The JS and total ceilings are the same as for any page, and the other pages keep
 * `PAGE_LIMITS.code`.
 */
export const APARTMENT_CODE_LIMIT = 170_000;

/**
 * The code ceiling of the home page (`index.html` and `en/index.html`): 150 KB, approved by the user on 2026-12-02 for the
 * row carousel (its script is about 7 KB and its styles about 3 KB; the Hebrew page measured 147.9 KB). The pictures under the
 * main photos are drawn by that script from a small file fetched later, so the total weight stays near 560 KB of the 1,000 KB.
 * Raised to 160 KB by the user on 2026-12-03, for the row of three guest reviews (their cards, the soft contour lines in four
 * corners and the rise into place); the Hebrew page measured 155.4 KB and the English one 152.0 KB.
 */
export const HOME_CODE_LIMIT = 160_000;

/** The ceilings of one built page, by its path under `dist/client` (an apartment page lives in `cabins/` or `en/cabins/`). */
export function limitsFor(pagePath) {
  if (/(^|\/)cabins\//.test(pagePath)) return { ...PAGE_LIMITS, code: APARTMENT_CODE_LIMIT };
  if (/^(en\/)?index\.html$/.test(pagePath)) return { ...PAGE_LIMITS, code: HOME_CODE_LIMIT };
  return { ...PAGE_LIMITS };
}
