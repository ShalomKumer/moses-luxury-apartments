# Apartment page: five layouts

Branch `feature/design-apartment-page` (stage 3). Status: **decided (2026-11-02): layout 1, gallery first, with the
phone jump button of layout 5 and the apartment rows of layout 2.** Docs only; nothing in `src/` changes until stage 4
builds the approved page.

The exploration is live HTML: `docs/design/explorations/apartment-layouts.html`, also published as an artifact (private,
shared by the user as needed): https://claude.ai/artifact/3xX4qkduVATPkZ6sDxQEQS. A tab per layout and a comparison tab;
a phone-frame toggle, an English (left to right) toggle, and a "state to check" menu (five photos, one photo, a long
name, a past check-in date). Every photo opens the photo viewer.

## Assumptions (no questionnaire)

- **The name stays as in the logo for now** (the user, 2026-11-02: "תשאיר כרגע דירות מוזס"): "דירת מוזס / Moses Luxury
  Apartments", and each unit is a "דירה". (The sample apartments of the first drafts were removed on 2026-11-04.)
- **The page's purpose:** a guest who came from the home page decides whether this apartment fits and sends a request.
  So the order is photos, then the facts, then the request, with the request always close to the facts.
- **The language is the home page's** (`home.md`, "Decision"): ink, the logo's gold as a fill, white paper; Frank Ruhl
  Libre headings, Heebo text, Gveret Levin for the slogan only; the request card with its gold edge; the heart rule
  under a heading. The five vary the layout inside it, as `CLAUDE.md` ("Design") asks from the second page on.
- **The request on this page names the apartment** and has no apartment choice: check-in, check-out, guests (up to the
  apartment's `maxGuests`), the message it will open, the WhatsApp and Gmail buttons (the notice with the policy
  links and the minimum age was removed on 2026-11-10 at the user's request: L5, L10, H4). The dates only write the message; a past or reversed date shows a note and
  is left out of it. No availability is shown (`no-public-availability.test.ts`).
- Photos come through the photo script only (C3, rule 2); the drawn sample scenes of the first drafts are gone.
- The other apartments appear under the page, so a guest who does not like this one is not sent back to the start.

## The five layouts

| # | Name | Structure | Memorable element | Cost |
| - | ---- | --------- | ----------------- | ---- |
| 1 | Gallery first | Title, a grid of one large and four small photos with "all photos", then the details beside a request card that stays in view | The 1 + 4 grid | Needs about five good photos to look its best; shrinks cleanly to one |
| 2 | Full bleed | The home page's full-width photo with the name on a scrim, the request as a bar on its edge, a strip of photos, details in two columns | Continuity with the home page | The request sits above the details; text over a photo needs the scrim |
| 3 | Story | A large serif title and the slogan, one wide photo, chapters of photo and text, the request closing the story; a stuck "go to the request" button on a phone | The magazine chapters | Needs real text and a photo per chapter; the longest page |
| 4 | Split | The photos run down one side; the title, the facts and the request card stay in view on the other | The column that stays | The stuck side must be shorter than the screen; on a 768 px high laptop the card's buttons fall below it |
| 5 | Fact sheet | One photo at a time with previous and next, the facts as a table, a bar of actions fixed to the bottom (WhatsApp, call, email) | The action bar | No date fields, so the first message carries less; the least luxurious |

All five share the palette, the type, the buttons (gold primary, ink-outlined secondary, 44 px), the request card and
the contact area; the differences are structure, density, where the photos sit and the one memorable element.

## Comparison (scores 1-10, an estimate, not a measurement)

| Layout | Usability | Aesthetics | Accessibility | Fit to the product | Performance | Maintainability | Total (of 60) |
| ------ | --------- | ---------- | ------------- | ------------------ | ----------- | --------------- | ------------- |
| **1 Gallery first** | 9 | 8 | 9 | 9 | 8 | 8 | **51** |
| 2 Full bleed | 8 | 9 | 8 | 9 | 7 | 8 | 49 |
| 3 Story | 6 | 9 | 8 | 6 | 6 | 6 | 41 |
| 4 Split | 7 | 8 | 7 | 7 | 7 | 6 | 42 |
| 5 Fact sheet | 8 | 6 | 8 | 6 | 9 | 9 | 46 |

## Recommendation: 1, gallery first

1. **The order in which a guest decides.** Photos first, then the facts, with the request always beside them. On the
   home page the job is the impression; here it is the decision.
2. **It works with any number of photos.** The grid goes from five to one without breaking, and the owner has not sent
   photos yet.
3. **The same request card as the home page,** without the apartment choice, so the code stage 4 writes for the home
   page serves this page too.

**What to take from the others:**
- From 5: on a phone, a button stuck to the bottom that jumps to the request card, because there the card falls below
  the details.
- From 2: the other apartments as the home page's alternating rows instead of cards, so the two pages read as one site.

## Design critique (the `design-critique` skill, 2026-11-02)

- **First look:** in 1, 2 and 4 the eye lands on the main photo, then the name: right for this page. In 3 the title
  wins, then the photo; in 5 the bar at the bottom competes with the photo.
- **Usability:** the request is reachable without scrolling back in 1 and 4 (desktop) and through the stuck button in 3
  and 5. In 2 a guest who reads to the end must scroll back up. In 4 a stuck side taller than the screen hides the
  card's buttons (a moderate finding; it would need the side to stop sticking on short screens).
- **Hierarchy:** one primary action per view (the gold WhatsApp button); email is secondary. The message preview and the
  notice make the card tall; on a phone in 2 the bar comes before any photo but one. Keep the preview, it tells the
  guest what will be sent (8.2, "visible feedback").
- **Consistency:** palette, type, buttons and the card are the home page's in all five. 1's cards for the other
  apartments differ from the home page's rows (taken from 2 above).
- **Copy:** buttons say what they do and where they lead; the apartment's name is in every hidden label.

## Accessibility check (the `accessibility-review` skill and axe, 2026-11-02)

- **axe** (WCAG 2.0 to 2.2, A and AA) over every layout and the photo viewer, at 1280 px and 375 px, Hebrew and English:
  **no violations** after one fix. The fix: the stuck bars of 3 and 5 could rise over the header's links when the page
  starts low on a phone (2.5.8, target size); each bar now lives in the block below the title, so it can never cover a
  link above it.
- **Keyboard:** every photo is a button named "enlarge photo 2 of 5: <what it shows>"; the viewer is a native modal
  dialog, opens with focus on "close", the arrows step through the photos (mirrored for English), Escape closes it,
  and focus returns to the photo that opened it. The carousel of 5 has "previous" and "next" buttons with a live count.
- **Dates (changed 2026-11-10):** the two date fields are one date picker (`docs/design/home.md`). A past day cannot be
  chosen and an earlier second click starts over, so there is no error note for dates; the old note stays in the code only
  as a defence.
- **Direction:** one layout serves right to left and left to right (logical properties; the back and next arrows flip).
- **For the build (stage 4):** any bar stuck to the bottom needs `scroll-padding-bottom` on the page so a focused
  element is never hidden under it (2.4.11; the browser tests check it); the viewer's arrows and focus return get a
  browser test; a screen-reader pass stays in stage 7.

## States drawn

- Five photos; one photo (the grid, the strip and the carousel give way to one photo, "all photos" and the arrows go).
- A long name (wraps in the title, the viewer and the message; no sideways scroll at 375 px).
- A past check-in date (the note, the red edge, the date left out of the message).
- The photo viewer, opened from any photo.
- English, left to right.
- A phone width (the toggle, and checked at 375 px).

Not drawn here, because the page has none: loading, empty and error states of data (the page is static).

## Decision (the user, 2026-11-02)

**Layout 1, gallery first, as recommended, with what was taken from 5 and 2.** The first tab of the artifact
("✓ הנבחר") shows the combination.

**The page, from the top:**
1. Header: the logo, the two links, the language switch (the home page's).
2. "All apartments", the apartment's name (h1) and its summary.
3. **The gallery:** one large photo and four small ones (with fewer photos the grid shrinks: 3 is one large and two,
   2 is two halves, 1 is one), and "all photos (n)" on its edge. Every photo opens the photo viewer. On a phone, the
   first photo with the button.
4. **Two columns:** the details ("about the apartment", then "what it has": guests, bedrooms, bathrooms, a row of badges, the features) and, beside
   them, the **request card** that stays in view while the details scroll. On a phone, one column: the details, then
   the card, and a button stuck to the bottom under the details that jumps to the card's first field (from 5).
5. **More apartments** as the home page's alternating rows (from 2; in a band of their own since 2026-11-18, see below), then the contact area. **Changed 2026-11-04 (approved by the user,
   `feature/lighter-apartment-rows`):** the page shows the **next three** apartments in the list (wrapping to the start; never itself) and an
   "All apartments" button to the home page's list, not every other apartment; on a phone a row loads the smallest file of its photo. Why: every
   row costs a photo, so the page grew with each apartment the site gained and reached the 1 MB ceiling at five. The home page still lists all of them.

**Changed 2026-11-18 (the user's list of fixes, items 7, 9, 10 and 11):**
- **The end of the apartment (7, option B; replaced by option A on 2026-11-19, see below).** After the details and the request comes a closing line (a heart
  rule, "that is everything about {name}", a link back up to the request), then the other apartments in a band of their own (`--color-band`, a hairline
  above and below) headed "you might also like", as **compact cards**: the photo, the name as a link stretched over the whole card, the guests. On a phone the
  cards are one row that moves sideways, 72% wide each, so the next shows its edge; from 48 rem three side by side. The "All apartments" button stays under them.
- **The viewer (9, 10).** Under the photo there is only a counter, "3 / 12" (a small pill, left to right in both languages); the description of the photo
  stays in a visually hidden live line with its position, so a screen reader still announces it (A2). (Replaced on 2026-11-19, see below: a tap anywhere closes the viewer.)
- **The grid on a phone (11).** The main photo and three small ones in a row under it (fewer where the apartment has fewer photos; the heaviest page stays
  under the 1 MB ceiling, 842 KB, so the two-photo fallback was not needed), each opening the viewer at its photo; the "All photos" button is under them. A computer keeps one large photo and four small.
- **How many photos (8).** The viewer has no limit; the "about ten" of the intake was a choice of the photos, not of the page.

**Changed 2026-11-19 (the user's second list, items 5, 6 and 7, `fix/launch-polish`):**
- **The end of the apartment (6, 7: option A of `explorations/launch-fixes-options.html`, replacing option B above).** The closing line ("that is everything about
  {name}") and the compact cards are gone. After the details and the request comes the band alone (`--color-band`, a hairline above and below, the full width of
  the window), headed "More apartments" with the heart rule, and in it the home page's **large rows** as they were before 2026-11-18, the next three, then the
  "All apartments" button.
- **The viewer on a phone (5).** A window about 70% of the screen high and 92% wide, the page dimmed around it, not the whole screen. **A tap anywhere closes it**,
  the photo included (this reverses the "a tap on the photo does nothing" of 2026-11-18, on every screen size); only the arrows and the close button have their
  own work, and a drag or a swipe never closes it. `domain/gallery/photo-area.ts` was removed with the rule that needed it.
- **The button (4)** says "All photos", with no number.

**Changed 2026-11-19, later (the user's follow-up, `fix/apartment-more-fold`):**
- **The rest of the apartments open on the page.** Under the three rows of the band the "All apartments" button is the home page's fold (`MoreApartments`): one
  click opens every other apartment here (no second "show more", no trip to the home page); it then reads "Hide the other apartments". The rows are in the page, their
  photos lazy, so the phone weight stays under the 1 MB ceiling and no photo is made smaller. The old link button to the home page's list is gone.
- **The "All apartments" link at the top** (the breadcrumb) leads to `/#all-cabins`: the home page then arrives with every apartment already open and stands at the
  start of the list (an empty anchor `#all-cabins` before the section; `open-folds.ts` opens the fold; without JavaScript the list arrives closed). The header's
  "Apartments" and the 404 page's button keep `#cabins` (fold closed, as before).
- **Code ceiling:** an apartment page carries about 110 KB of markup as served (about 12 KB compressed), over the 100 KB ceiling, so apartment pages have their own
  ceiling of 125 KB (`scripts/budget/limits.mjs`, `limitsFor`); every other page keeps 100 KB. The user's decision.

**Rules for the build (stage 4):**
- The request card is the home page's card without the apartment choice; its message names the apartment, and its
  guests run up to the apartment's `maxGuests` (`buildBookingMessage` takes the name, as `home.md` says).
- The gallery reads `photos` from the apartment's file in order; the first is the large one. The photos come through
  the photo script, 3:2, with `alt` from the file (A2, C3).
- **Changed 2026-11-10 (the user: the viewer must not change size, and its buttons must not move):** the viewer is one frame of a fixed size (a wide window on a desktop, the whole screen on a phone). The photo fits a dark stage (`object-fit: contain`), so a tall photo and a wide one take the same room; the previous and next arrows sit at the sides of the stage (previous at the start of the line, next at its end), the close button in the corner, and the caption has a box of three lines (a longer text ends in "..."). The next and previous photos load before they are asked for, the picture changes after the new file is ready (a short fade, none under "reduce motion"), and a swipe moves on a touch screen.
- The photo viewer is a native modal `<dialog>`: focus on "close" when it opens, the arrows step (mirrored in English),
  Escape closes, focus returns to the photo that opened it; a browser test walks it by keyboard (the existing
  `gallery.spec.ts` grows to it).
- The stuck card (desktop) and the stuck jump button (phone) need `scroll-padding` on the page so a focused element is
  never hidden under them (2.4.11); the focus-not-obscured browser test covers the page.
- Logical properties only, so the same CSS serves Hebrew and English.
- States to build and test: five photos, one photo, a long name, an invalid date (the note), English, 375 px.

**Not taken:** the full-bleed hero of 2, the chapters of 3, the stuck column of 4 and the action bar of 5.

**Changed 2026-11-29 (the user, `feature/replace-apartment-photos`):** one line under the gallery of an apartment that has a photo
made or edited with AI: "some photos were created or edited with artificial intelligence and may differ from reality" (small,
muted text, `AiNote`; outside the gallery's box, so the "All photos" button keeps its place). Nothing is drawn on a photo, in
the grid or in the viewer. On a page whose own gallery has no such photo but whose other apartments' rows show one (Ma'ayan A and B),
the line is under those rows, so every page that shows such a photo says it, once. A very small "AI" in the corner of each such photo was built first, and the user asked to remove it.

## Built (feature/build-apartment-page, 2026-11-02)

The page follows the decision above. Where the build differs or decides something the drawing did not:

- **One request for both pages.** `BookingRequest` is the home page's request; with `fixed` the apartment select is
  replaced by the page's own apartment (`data-unit-name`), and the guests run up to its `maxGuests`. The old `BookingPanel`
  is gone, so the page has dates now, drawn as the home page's bar (`tests/e2e/apartment.spec.ts`).
- **The grid** takes its shape from the photo count (`domain/gallery/gallery-shape.ts`): 1 alone (at most 45 rem wide), 2
  halves, 3 one large and two, 4 one large and three (the last takes the whole second row), 5 one large and four. More
  than five stay in the viewer. On a phone the first photo and "all photos (n)". Without JavaScript the grid's photos show
  in a plain grid; the grid hides photos only once the controller has marked the gallery `data-enhanced`. **Changed
  2026-11-03 (the Artist's Estate has ten photos):** a photo beyond the grid is no longer an `<img>` in the page but a
  link named by its alt text, so without JavaScript the rest are links to the full file, and the page weighs five
  photos, not ten (the budget). Every grid photo has a `srcset` of the widths the photo script made. **Changed 2026-11-14:**
  the closed viewer's own `<img>` is `loading="lazy"`: a browser fetches even a hidden image otherwise, and the first photo
  was loaded twice (the grid's file and the viewer's 1280 px file, 248 KB on the heaviest page). The controller sets the
  file when the viewer opens.
- **The jump button** is a plain link to the request's id, so it needs no script; the next Tab lands in the request's
  first field. It sits at the end of the details' own column and sticks to the bottom of the screen while they scroll.
- **The stuck card** (a wide and tall screen only, 62 rem by 48 rem) keeps its top 1 rem from the screen's top; on a short
  screen it scrolls with the page, because it would not fit (the critique's moderate finding).
- **Sample content (removed 2026-11-04):** the drafts had apartments with five, one and three drawn photos; the shapes are
  now covered by the unit tests of `galleryShape`. The cabin wording in the content moved from "צימר" to "דירה".

## Open for the user

- Children and infants as a separate guests field: not assumed (as on the home page).

Iron rules touched: H1, H2, C3, C5, C6, A1, A3, A4, L5, L7, L10, H4.

## Price and address (the user, 2026-11-30)

- **Price:** first thing under "Apartment details": the figure for a night in bold, and under it what it leaves out, with a link to the terms' section on prices. Shekels in Hebrew, US dollars in English.
- **Address:** its own small heading right after "What the apartment has". No map and no navigation link (that is `feature/directions`).
- The date picker shows no price, and the search data carries none.
- **Fixed on the way:** with the keyboard on the phone's "go to the booking request" button, the language offer could cover it where it stood in the page's flow; the bar now rises above it while it has focus (2.4.11).

## The viewer's controls (the user, 2026-12-01)

The close button and the two arrows have no visible frame. The close button is its icon on the viewer's light surface. The arrows have no disc either (the user, later the same day): a light chevron with a dark halo, on the stage or on the photo; pointed at, it darkens what is behind it. On a very light photo the halo is what holds it apart, so it shows less strongly there than the disc did. The edge is kept as a transparent one for forced-colours mode; the focus ring stays.

**The price note again under the address (the user, 2026-12-01):** the same sentence and link as under the price, the last thing of the details, before the band of other apartments.

## The user's changes of 2026-12-01

- Under the date field: the estimated price of the stay (`home.md`).
- Under the address: two links, Waze and Google Maps, each with its mark in the text's colour; the price note follows them.
- The contact block is gone; the footer took its place (`menu.md`, "The footer").
- The two navigation marks are in their own colours (the user, the same day).

## The viewer floats (the user, 2026-12-01, last)

This replaces the framed window above: the viewer has no white frame and no dark box. It covers the window with nothing of its own, the photo floats in the middle, and the page shows through a dimming of 86% (15% darker than the 75% before). On a wide screen the arrows stand beside the photo; on a phone they lie on its edges. The close button, like the arrows, is a light icon with a dark halo and no disc.

## The phone's jump button is removed (the user, 2026-12-02)

The gold "to the booking request" button stuck to the bottom of an apartment page on a phone is gone: it stopped right above the request card at the end of the details, where it was unclear. On a phone the request card follows the details directly. `--bottom-bar`, which lifted the other floating parts above it, is gone with it.

## "Send this apartment on WhatsApp" (the user, 2026-12-05)

A plain link with the WhatsApp mark under the apartment's summary, above the gallery: it opens WhatsApp with the apartment's name and the page's address typed and no recipient, so the visitor chooses who gets it. It opens in a new tab, runs no script and stores nothing (`ShareApartment.astro`, `src/domain/share/share-link.ts`).

**Moved (the user, 2026-12-05, later):** the share link now stands under the booking card, centred, in the card's column (it stays with the card when the card sticks on a tall screen, whose minimum height went from 48rem to 52rem for the extra line); it was under the summary.
