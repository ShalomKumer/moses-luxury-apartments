# Home page: five layouts

Branch `feature/design-home` (stage 2). Status: **decided (2026-10-31): the top of layout 2 and the bottom of layout 3.** Docs only; nothing in
`src/` changes until the stage that builds the approved page.

The exploration is live HTML: `docs/design/explorations/home-layouts.html`, also published as an artifact (private, shared
by the user as needed): https://claude.ai/artifact/Est9VWPtsFbUxHLSr9uisY. A tab per layout, a desktop and a phone frame.
The request card works: choosing an apartment or the number of guests changes the message it shows in every layout.

## How the brief changed (all 2026-10-31)

1. The user asked for a home page arranged like the discovery page of a large lodging site: a big photo with a date
   search on it, and more options below. **Layout only** (rule C6): nothing of that site's logo, colours, font, icons,
   photos or words is used.
2. The user sent the owner's logo, which dictates the style (`docs/design/brand.md`): ink black, the logo's gold, white
   paper; headings in a serif, the slogan in handwriting; the logo in the header and the contact area; the sample scenes
   are stone houses of an old town. Names are "דירה" in the exploration (the logo says apartments; open in `brand.md`).
3. The user removed availability and the date search from the site, for visitors and for the owner, and chose a
   **booking-request card** for the hero. The five layouts were redrawn: no dates, no results, no free/taken marks.
   Layout 5 changed its memorable element from the 14-night strip to a fixed action bar.

## Assumptions (no questionnaire)

- The site shows no availability to anyone, so there is no result and no free/taken mark (enforced by
  `tests/policy/no-public-availability.test.ts`). **Changed 2026-11-10 (the user's list of ten, item 1):** the two native date
  fields are replaced by **one date picker**, a calendar that only fills the dates of the message (see "The date picker" below).
- The request card has: which apartment ("any apartment, I'd like an offer" by default), **a check-in and a check-out
  date** (added at the user's request, 2026-10-31, in layouts 1 to 4), the number of guests, the message that will open
  (shown to the guest; the dates enter it only when they are valid), a WhatsApp button and a Gmail button (the
  notice with the policy links and the minimum age was removed on 2026-11-10 at the user's request: L5, L10, H4). It is a group of controls, not a form: nothing is
  submitted to the site.
- When the card was built, `tests/policy/no-public-availability.test.ts` was narrowed; on 2026-11-10 it was narrowed again
  for the picker: no native date field anywhere, the calendar only inside the picker's files, and no free/taken wording in
  them or in the words they show. The dates only write the message.
- **The date picker (2026-11-10, the user's list of ten, item 1; a screenshot of a hotel site's picker was the model, its
  layout only):** one field "When?" (a button with a calendar icon) opens a window: **two months side by side on a wide
  screen, one month with arrows on a phone** (a sheet the width of the screen). A click on a day is the check-in, the next
  later day the check-out, the nights between are shaded; a click on the check-in again or on an earlier day starts over,
  so there is no error to show. Days that passed and days more than **12 months ahead** are faded and cannot be chosen;
  the week starts on **Sunday** in both languages; no minimum nights. Under the calendar: "Clear" and "Done". The choice adds to the message
  "Dates: ... (3 nights)". **Changed 2026-11-18 (the user's list of fixes, item 5):** the flexibility buttons (exact dates, ±1, ±2, ±3, ±7 days)
  and their "Flexible dates" line in the message were removed, on a phone and on a computer. Keyboard: every day is a button; the arrows follow
  the page's direction (left is the next day in Hebrew), up and down a week, Home and End the week, Page Up and Page Down a
  month, Enter chooses, Escape closes and the focus returns to the field. A native modal dialog does the focus. Nothing is
  stored or sent; without JavaScript the fields stay hidden and the message keeps its "dates:" line to fill in.
- The message on the home page has no apartment unless one is chosen: "שלום, אשמח לבדוק זמינות והזמנה." The cabin page's
  message names the apartment. (`buildBookingMessage` takes an optional name when this is built.)
- The three points under the photo are written from what the site really does. The first (the old city of Safed) is
  from the logo's own words, to confirm with the owner. The third is a placeholder, shown dashed, until the owner gives
  a true one (H1).
- Booking stays a WhatsApp or email request with a ready message; nothing is sent from the home page itself.
- The business phone and email are the ones the user gave (`src/config/site.ts`). **Changed 2026-11-15:** the business keeps one
  number, 053-436-9490 (the user); it is the one shown, dialled, and given the booking messages. The earlier draft listed two.

## The five layouts

| # | Name | Structure | Memorable element | Cost |
| - | ---- | --------- | ----------------- | ---- |
| 1 | Floating card | Rounded photo, the request card overlapping its edge; on a phone the card drops below the photo | The card | Plain; the safest on a phone |
| 2 | Full bleed | Photo across the whole width, the logo's two lines over it, the request as a horizontal bar at its bottom; apartments in a sideways rail | The photo | Needs a scrim for readable text over any photo |
| 3 | Mosaic | Three photos, the request straddling their edge; apartments as large alternating rows | The magazine rows | Needs three good photos before it looks good |
| 4 | Split | Text and the request on one side, a tall photo on the other; a dense list with a WhatsApp button in every row | The per-apartment button | The photo is the smallest of the five |
| 5 | Fixed action bar | Photo and slogan, the three apartments overlapping its edge, no card; a bar fixed to the bottom of the screen (WhatsApp, call, email) | The bar | The simplest, and the least "form"; the guest chooses nothing before the message opens |

## Accessibility notes that hold for all five

- Every control has a visible label; the selects work from the keyboard (A3). **Changed 2026-11-18 (item 12):** the message preview is gone
  from every booking card (the guest does not need to see it); the message is in the WhatsApp and email links.
- Buttons say what they do and where they lead ("שליחת בקשה בוואטסאפ (נפתח בוואטסאפ)"), and name the apartment where
  there are several (A4).
- Photos carry a label; in the real site each carries `alt` from the cabin file (A2).
- Text over a photo sits on a scrim; gold is a fill, never small text (A1, `brand.md`).
- The fixed bar of layout 5 does not cover content: it sits in the page's flow at the end and sticks to the bottom
  while the page is in view; its buttons are 44 px; it is a labelled group (A3).
- The frame works at 390 px, and nothing scrolls sideways except layout 2's rail inside its own container.

## Decision (the user, 2026-10-31)

**The top of layout 2 (full bleed) and the bottom of layout 3 (mosaic).** The first tab of the artifact shows the combination.

**The page, from the top:**
1. Header: the logo, the two links, the language switch.
2. **Hero (layout 2):** a photo across the full width, about 580 px high on a desktop and 700 px on a phone; the logo's two
   lines over it (the tagline as the heading, the slogan in handwriting) on a scrim; the **booking-request bar** at its
   bottom: which apartment, check-in, check-out, guests, a WhatsApp button and a Gmail button, the message that will
   open (the notice with the policy links and the minimum age was removed on 2026-11-10).
3. **The apartments (layout 3's lower part):** each apartment as a large row, photo (3:2) beside its name, summary,
   capacity and a "details and booking" button, the rows alternating sides.
4. The three points (the third still a placeholder).
5. Contact: the full logo, the slogan, WhatsApp, the phone (one number since 2026-11-15), the email.

**Not taken:** layout 3's three-photo mosaic hero and layout 2's sideways rail of apartments.

**Rules for the build:**
- Left to right (English) and right to left (Hebrew) from the same CSS: logical properties only (a test enforces it); the
  alternating rows alternate by the start and end side, so they swap automatically.
- The hero needs **one strong, wide photo** (the owner's, with rights confirmed: C3) and each apartment one 3:2 photo;
  a hero photo is at most about 250 KB through the photo script (`CLAUDE.md`, rule 2).
- Over a photo, text always sits on the scrim and the bar is on a white surface (A1).
- The bar's dates only write the message; `no-public-availability.test.ts` is narrowed in the same change (see the
  assumptions above).
- The apartments' row replaces `CabinCard` on the home page; `CabinCard` stays only if another page needs it.
- States to draw before it ships: the bar with an invalid date (the note), a phone width (a stacked bar), the English page.

## Built (`feature/build-home`, 2026-11-02)

The code follows the decision above. Where it differs from the drawing, or the drawing was silent:

- **The plate.** Text over the photo sits on a dark plate (`--color-scrim` at `--scrim-strength`, 66%) that fades in from the
  photo and is solid under the heading, the slogan and the bar; `contrast.test.ts` pins white on that plate at 4.5:1 even
  over a pure white photo. The bar itself is a white card (A1).
- **Changed 2026-11-10 (the user's list of ten, items 2 and 3):** the guests select is replaced by **couples**, **children** and a **total**. Each counter has "-" and "+" buttons and a field the guest can type in (digits only); a couple is two people and each child is one; the total is worked out from the two, shows empty while both are 0, and can be typed over (the guest's own number stays until a counter changes). Every number stays within the apartment's guests (couples first, children take what is left; a number too high is lowered with a short note). A **name** field (optional, at most 60 characters) adds a "Name:" line to the message; what is typed goes into the message only and is not stored. The message then reads: greeting, name, dates, "guests: 5 (2 couples, 1 child)".
- **Changed 2026-11-19 (the user's second list, items 1 to 3, `fix/launch-polish`):** the counters are **"couples" and "individuals"** ("Individuals" in English; was "children", which
  the counter still counts as one person each, and the message reads "2 couples, 3 individuals"). The label is **centred** over the number, the "-" is on the **left** and
  the "+" on the right in both languages (the row is left to right, and the buttons come in that order, so Tab follows the eye), and the circle around the signs is
  gone: a bare bold sign in a 44 px target.
- **Guests start as "not chosen"**, not 1, so the message claims no number the guest did not pick. The options follow
  the chosen apartment's capacity (more than it takes are disabled; a number already too high resets).
- **Changed 2026-11-18 (item 13, option A of `explorations/launch-fixes-options.html`):** on a phone the main photo has its own area, 60% of the
  screen high (between 20 and 34 rem), the headline and the slogan sit on a dark plate over its bottom edge, and the booking card starts under it
  and rises 1.5 rem over the edge, so nearly all of the photo shows. The desktop hero is unchanged.
- **The email button (item 4):** named "email", not "Gmail". On a phone (a touch screen without a mouse) it is a `mailto:` link that opens a new
  message in the mail app; on a computer with a mouse the script turns it into Gmail's compose window in a new tab; without the script it is the
  `mailto:` link. This reverses the removal of the mail-app link of 2026-11-10. The contact section and the footer keep only the full address as a `mailto:` link.
- **The hero is taller on a desktop** (50 rem, not 580 px): the bar with its message preview and notice is about 300 px
  high, and a lower hero would leave almost no photo. The hero photo is the cover of the first apartment (since 2026-11-03 the Artist's Estate's terrace at sunset, with a `srcset`); the sample drawing `hero.svg` is gone.
- **`ApartmentRow` replaced `CabinCard`** (deleted: nothing else used it). The contact area gained the full logo, the
  slogan and the heart rule. The three points use a real `h2` each, so the page's outline stays flat.
- **A date problem** shows a short note (`role="alert"`) and the date stays out of the message: a check-in in the past
  drops both dates; a check-out on or before the check-in drops only the check-out (`stay-dates.ts`, tested).
- Checked in Hebrew and English, at 1280 px and 375 px: axe, no sideways scroll, rows alternate by the text direction.
- **Changed 2026-11-08 (approved by the user, `feature/home-show-more`): the list shows the first five apartments, the rest sit folded.**
  Why: every apartment added about 70 KB to the home page's first load on a phone (415 KB with five), so it would have passed
  the 1 MB ceiling at about the thirteenth of the owner's sixteen. A quiet pill (a 1 px outline in the border colour, muted text, a chevron) between two hairlines, below the fifth row:
  "Show N more apartments" (one: "Show one more apartment"), opens a native `<details>` with the other rows, drawn like the first
  ones and continuing their alternation; open, the same pill says "Hide the other apartments" and its chevron turns up. The user
  first saw a full-width bordered button and asked for something gentler and for five rows by default (2026-11-08). No script: it opens by a click, Enter
  or Space, works without JavaScript and is found by the browser's search. The folded rows' photos are lazy, so none is fetched
  until it is opened, and the page-weight check does not count a lazy image folded in a closed `<details>`. The number shown is
  `ROWS_SHOWN` in `HomePage.astro`; with five apartments nothing is folded yet, the fold appears with the sixth. Considered and not chosen: a JavaScript button (heavier without JS), a separate "all apartments"
  page, smaller rows, and changing only how the weight is measured.
- **Changed 2026-11-29 (the user):** when a photo on the home page (the top photo or a row's) was made or edited with AI, the same one line
  as on an apartment's page (`AiNote`) is the last thing of the page, under the contact details. Nothing is drawn on a photo. The
  top photo is now the Artist's Estate's roof terrace (an AI file of the new folder).
- **Changed 2026-11-29 (the user):** between the top photo and the apartment rows there is now a short, centred "about us"
  (`HomeAbout`): a heading, two sentences of the "about" page word for word, and a link to it (`docs/design/menu.md`).
- **Changed 2026-11-29 (the user):** the date picker's window is now a panel under the date field (a sheet on a phone) with the
  two dates above the months. What is written above about the window is history; see `docs/design/menu.md`, "Third round".

## Open for the user

- The layout is drawn right to left. The site is now also in English (left to right): the chosen layout is checked in both
  directions when it is built; a layout that depends on the card sitting at the "right" must use the start side instead.

- Which layout.
- The third point under the photo (a true, specific thing about the property, from the owner), and the first one (the
  old city of Safed) confirmed.
- Children and infants as a separate guests field: not assumed.
- The name and the words: "דירת מוזס / דירות" or "אחוזות מוזס / צימרים" (`brand.md`).

Iron rules touched: H1, H2, C3, C5, C6, A1, A3, A4, L5, L7, L10, H4.

## Changes of 2026-11-30 (the user)

- **Order:** the Villa B'Chaf-Hei follows Avira D'Rashbi, and Atzulat HaKikar A comes before B.
- **Rows:** the apartment's name is a link to its page (as the button is); under the badges, the price of a night and what it leaves out. One note with a link to the terms closes the list.
- **Main photos:** nine apartments got the photo the user picked by its number in the viewer.
- **Third point:** "צפת, רוח, אוויר, אווירה, נוף." with our drawing of a sun over two hills; a title with no text under it.

## The hero photo goes back (the user, 2026-12-01)

The home page's large photo, which is the Artist's Estate's main photo, is again the terrace at sunset, as before the new photos of 2026-11-29. It is `artist-estate/photo-33` (the same source file as the old `terrace-sunset`; the 1280 file is the same size to the byte). The file carries OpenAI content credentials, so it stays declared (`ai: true`) and the pages that show it carry the line about AI photos. The round terrace (`photo-06`) is now second.

**2026-12-01 (the user):** the sentence under each row's price is gone. What the prices leave out is said once under each list of rows, beside the price on the apartment's own page, and in the terms.
The slogan under the headline on the photo is gone too; it stays in the logo's picture and in the contact block.

## The user's changes of 2026-12-01

- The three points were titles alone (2026-12-01); on 2026-12-02 the user gave each a line under it (the Hebrew texts are his; the English lines are my translation, to be confirmed). "Pay less" is his claim about booking direct: the site cannot prove it, so the owner should confirm it holds (iron rule H1).
- Under the date field of the booking request: the nights and their total, "3 nights – $4,500" (the sum is not written out), with a note that it is an estimate; the same total stands at the top of the calendar's window, under the stay's dates. With "any apartment" both say to choose one first. The total is not put into the message. The Hebrew note is the user's own "* מחיר משוער"; the English one still says that the price confirmed in writing binds.
- The contact block is gone; the footer took its place (`menu.md`, "The footer"). The handwritten font now writes nothing, so no page downloads it; its file stays until the user decides.
- No price note under the list of rows, here or among an apartment page's other apartments (the user's third round). The note stays beside the price and under the address on each apartment's page, and in the terms.
- Each row shows what the apartment holds as one line with icons (guests, bedrooms, bathrooms), in place of "up to X guests" and the badges; the apartment's page shows the same line in place of its three boxes, and keeps its badges.
- The floating WhatsApp button comes in a second after the page, with a pop and two rings; with reduced motion it only appears.
- An apartment's badges are drawn like the capacity line above them: bronze icons and the same words, with no pills (one shared style, `.fact-line`).
- The back-to-top button is a thick gold arrow on an ink disc. A first design with the logo's roof and window was rejected by the user the same day: it read as a house.
- The "our apartments" link is first among the footer's site links. The property page lost the sentence with the number under its question.

## The "about us" block (the user, 2026-12-02)

- **Wider on a computer:** from 64rem the block is up to 64rem wide (was 44rem), its heading and text are larger, and the paragraphs keep a reading width of 52rem.
- **A sixth to a fifth taller (the user's second message of the day):** the vertical padding grew 1.75 times on a computer (3rem to 5.25rem) and 1.9 times on a phone (2rem to 3.8rem); the block grew about 18%.
- **Soft background art, drawn for the project:** fine gold contour lines like the hills around Safed in two opposite corners, fading toward the middle, with a faint cream wash under each (`ContourArt.astro`). Decoration only: hidden from screen readers, takes no clicks. The page the user showed as an example gave the idea of soft shapes in the corners, nothing else (C6).
- **The text rises into place:** it starts 2.5rem low and clear and rises for one second the first time a quarter of it is on screen (`reveal-on-scroll.ts`, an IntersectionObserver; 2.2.2 does not apply, it moves once and stops). Without JavaScript, or when the visitor asks for less motion, the text is simply there.

## The photos that move under each row (the user, 2026-12-02)

- **What the visitor sees:** on the home page each apartment's row has its main photo and three small ones under it, like the example the user showed. **The main photo never changes (the user stressed it); only the three small ones move.** Every two seconds they move on by one place, going round through all the apartment's other photos (the first small one leaves at the start of the line, a new one enters at the end); the visitor can also use two arrows over the small photos, or swipe along the photos; a click on the main photo or on a small one opens the apartment's page.
- **Where it is not:** the apartment pages' own "other apartments" rows stay as they were (those pages sit near their code ceiling).
- **The buttons (the user's changes of 2026-12-02):** the two arrows are the two edges of the strip of small photos (each 44 px wide and as high as the strip, a light chevron on it, no dark circle). Only while the mouse is over an edge it gets a background a little lighter than black (the scrim colour at 45%). (Removed on 2026-12-05, see the end of this page:) the pause button had no mark for a mouse or a finger and is not on the main photo: it is out of sight until the keyboard reaches it, then it shows, over the bottom middle of the small photos, with its symbol. A finger swipes the photos; the arrows take taps too.
- **Pointing at the main photo (a mouse or a pen on any device; a finger never triggers it: it is drawn for `data-mouse-hover`, which `mouse-hover.ts` sets from each pointer event's type, and not for `:hover` or a hover media query, because the user's touch-screen laptop reported no hover and the effect never showed, while a phone keeps `:hover` on a tapped photo, 2026-12-02; the arrows' light background follows the same rule):** it zooms in (110%) and darkens (78% brightness), easing in and out in 0.5 s inside its frame (the first values, 106%, 88% and 0.4 s, were hard to notice, so the zoom and darkening were strengthened and the ease slowed at the user's request, 2026-12-02), which keeps the rounded corners; with less motion asked for it changes at once. The user first showed two pictures that read as drawing the photo back into a lighter frame, built that way on the day, and then said he meant a zoom in and a darkening (2026-12-02, later).
- **It stops** while the pointer is on it or the keyboard is in it, when the row is off screen or the tab is hidden (the pause button that was here was removed on 2026-12-05, see the end of this page). With less motion asked for, or Save-Data on, it never moves by itself and slides nothing, and the arrows still work. **Known gap, told to the user:** a sighted visitor using only a mouse has no visible pause button; the moving stops under the pointer and the page can be read still.
- **Size and shape:** on a computer the photos take half of the row, at most 30rem (480 px). The user asked for 15% wider and said the block was too square, so the main photo is 16:9 (the other rows keep 3:2) and the small ones 3:2: the block is about 480 by 380 px, a row about 24rem high, and nearly two rows stand on one screen (the user: one row took most of it).
- **How the weight is kept (rule 3):** the page holds only each row's main photo. When a row first comes near the screen a script fetches that apartment's other photos as one small JSON file (`/carousel/<id>.json`, the same for both languages: it holds only each thumbnail's file and, for a marked photo, the side to keep) and draws the three small photos from 320 px thumbnails (about 15 KB each). The room for them is kept until then, so nothing moves down. Without JavaScript, or if the file cannot be had, a row is just its main photo.
- **Screen readers** hear the apartment's name and the details button, as before: the photo link is hidden from them and out of the tab order; the small photos have no text of their own; the arrows are real buttons with names.
- **Budget:** the home page's code ceiling is 150 KB (the user approved it on 2026-12-02; the others stay 140 KB, the apartment pages 170 KB). The Hebrew home page measures 147.5 KB, the English one 144.0 KB; the total weight is about 560 KB of 1,000 KB.
- **Photo pipeline:** `npm run photos:add` now also writes `name-320.webp`; `npm run photos:thumbs` filled the gap for the existing 281 photos.

## The about block, the opening photo and the rows (the user, 2026-12-05)

- **"About us" is a quarter taller** than before (measured: at 1280 px the Hebrew block went from 468 to 588 px; at 375 px from 449 to 564 px), by its padding only; the text and the order are as they were.
- **The opening photo drifts closer**, slowly and once: 6% over 24 seconds, on a computer only (a phone's photo is a block above the text and a zoom would spill over it). With less motion asked for, it does not move.
- **The first five apartment rows rise into place** when scrolled to, like "about us" (`data-reveal`); the folded rows open as before. With less motion asked for, the rows are drawn at once.

**The pause button is removed (the user, 2026-12-05):** the carousel under each row has no pause button, for the keyboard or for anyone. The moving still stops while the pointer or the keyboard is on the row and does not start with "reduce motion"; the gap against WCAG 2.2.2 is recorded in `docs/compliance.md` (A5). This replaces the pause-button paragraphs above.

**Two small changes (2026-12-06, from the review):** on a tablet (768 to 1023 px) the about block is a quarter taller too, by its own padding (about 459 px at 768 px); the apartment rows folded under "show more" rise into place when scrolled to, like the first five.

## The apartments move to a page of their own (the user, 2026-12-06)

- **The component is unchanged:** the heading, the heart rule, the large rows with the photo carousel and their rise into place stand exactly as they did, now in `CabinsSection.astro`. The page `/apartments` (and `/en/apartments`) shows all fourteen, all open; its heading is the page's `<h1>` with the same look the `<h2>` had on the home page.
- **The home page** shows the first three apartments and, under them, a centred secondary button "לכל הדירות" / "All apartments" in the site's own button style. The "show more" fold is gone from the home page (it stays on an apartment's page and the landing page).
- **Links:** "הדירות שלנו" in the menu and the footer, the "all apartments" link of an apartment page and the 404 page lead to `/apartments`. The old `/#all-cabins` address now only reaches the top of the home page.
- **The booking request** on the home page still offers all the apartments.
- **Size:** the page's code is about 98 KB and its total 977 KB of the 1,000 KB (photos are lazy and small). The apartment JSON-LD no longer repeats the summary (the meta description carries it) because the heaviest apartment page, Ahuzat HaMaayan, is at 999.8 of 1,000 KB.

## The photo strip (the user, 2026-12-06)

- **Where:** a new part between the apartments and "what the guests say", at the width of the page's container. The arrangement follows an example the user showed (the arrangement only, C5): one row of photos at one height, each at its own width (a portrait photo is narrow, a landscape one wide), no gaps and no rounded corners, the photos at the edges cut to show that there is more.
- **Photos:** the nine of `src/config/home-strip.ts`, in the user's order. The height is 16rem on a phone, 48vw on a tablet and 34rem on a computer.
- **How it moves:** by plain CSS scrolling, no script: a finger, the wheel and a trackpad; the row takes focus (a named region) and the arrow keys scroll it. It stops softly on a photo's start (`scroll-snap`, proximity). It does not move by itself.
- **Weight:** a phone loads each photo's 640 px file, a wider screen the 960 px and larger ones (`<picture>`); the home page's total went from 367 to 913 KB of the 1,000 KB.

## The strip drifts, the apartments get a band (the user, 2026-12-06, later)

- **The strip moves by itself**, slowly and for ever (40 px a second, no wait between photos), like a carousel; there is no scrollbar. It still scrolls by finger, wheel and keyboard. It stands still under the pointer, while the keyboard or a finger is on it, off screen and in a hidden tab, and never starts for "reduce motion" or Save-Data. A hidden second copy of the set (added by `photo-strip.ts`, so the page and its weight hold each photo once) makes the loop seamless. **There is no pause button: a WCAG 2.2.2 gap, recorded in `docs/compliance.md` (A5), as for the apartments' carousel.**
- **The apartments' section has a background of its own**, the band colour (`--color-band`), on the home page and on `/apartments`, and the photos hang straight under it with no gap, like the example the user showed.
- **The button "all apartments"** is the gold filled button of the site's primary actions, instead of the blue outline.

## The strip under the mouse, the panel layout (the user, 2026-12-06, last)

- **One photo out:** the bedroom with the orange cushions (Villa B'Chaf-Hei no. 16) is no longer in the strip: eight photos.
- **It does not stop under the mouse any more.** It stands still only while the keyboard is on it or a finger is on it, off screen and in a hidden tab (the docs/compliance.md A5 gap is the larger for it).
- **The apartments are a panel, not a full-width band** (an example the user showed: every part of the page has its own background on the page's own): the band colour fills a panel as wide as the page's container, the page's background shows on both sides, and the strip hangs straight under the panel at the same width, with no gap.

## The home page's panels (the user, 2026-12-06, after the strip)

- **Each part of the home page is a panel on the cream page**; since 2026-12-07 **all of them are the wide width (84rem, a rem less on each side of a phone)**, the top photo's too, with **square corners** (90 degrees, no rounding) and **a gap of at least 1.5rem** between two panels (`--panel-gap`, merged margins). The parts inside keep their own 72rem container, so the text does not spread. The footer is not a panel and does not change. One `Panel.astro` draws the ground; the part inside keeps its landmark, heading and spacing.
- **The grounds, in order:** the top photo (dark), "about us" white (`--color-surface`), the apartments and the strip together on the band's cream (`--color-band`; the strip hangs under the rows inside the same panel), the guests' reviews on the pale gold (`--color-notice-bg`), the three points on a sand (`--color-sand`, `#e6d3a8`, new, between the band and the gold). The three points were blue for a few hours; the user did not want blue there, so the sand replaced it, with the blue headings and icons the other grounds use. `/apartments` also stands on one band panel.
- **No border:** the thin gold edge was taken off too (the user, the same day): the parts are told apart by their grounds alone; `home-panels.spec.ts` pins a border of 0.
- **Ornaments:** the contour lines of "about us" and of the reviews stay. A gold inner frame, a diamond on the edge and four gold corners were tried and **taken off at the user's word the same day**; `home-panels.spec.ts` pins that none of them is there.
- **The button "all apartments"** is on the left of the page (in both languages), not in the middle, with a little air between it and the strip.
- **The header:** the small "בס"ד" line and the links are 0.6rem nearer (the bar is that much lower); the test `header-blessing.spec.ts` still shows the line covers nothing.
- **Contrast:** `contrast.test.ts` pins text and the blue headings on the sand and on the pale gold.

## The strip moves smoothly (the user, 2026-12-06, after release 13)

- **The complaint:** the strip "jerked forward" instead of rolling. **Measured** on the built page (a frame-by-frame record of the first photo's place, 3 seconds, at 1x, 2x and 3x pixel ratios): every frame moved the photo by exactly 1 px or 0 px, and **60 of 181 frames stood still**. The cause: the strip moves by its scroll position, which is a whole number of pixels, and at 40 px a second that is 0.67 px a frame.
- **The fix:** the whole pixels still go to the scroll position (so a finger, the wheel and the keyboard keep working), and the rest of a pixel goes to a `translate3d` on the list (`will-change: transform`), which the browser draws exactly. **After:** 0 frames stand still, every frame moves 0.66 to 0.67 px (a spread of 0.00).
- **A late frame** (a busy page, a picture being drawn) counts as at most 50 ms (`STRIP_MAX_STEP_MS`), so the row slows for a moment instead of leaping to catch up.
- **A tenth faster (the user, the same day):** 40 px a second became 44 (`STRIP_SPEED_PX_PER_S`); the strip still moves a little in every frame (0.73 px at 60 frames a second).
- **Tests:** `strip-scroll.test.ts` (the fraction is kept, the clamp) and `home-photo-strip.spec.ts` (every on-time frame moves between 0.2 and 1.5 px).

## Panels of one width, square, with gaps; the strip edge to edge (the user, 2026-12-07)

- **All the panels are the wide width** (84rem), the top photo's too; the corners are square (90 degrees) and there is no border; two panels are at least 1.5rem apart. This holds for every panel of the home page and of `/apartments`. The parts inside keep their own 72rem container.
- **The photo strip has no space round it:** it runs from one edge of its panel to the other and down to the panel's bottom edge (no container, no padding under it). The only air is the 1.5rem between the "all apartments" button and the photos. The keyboard's focus ring is drawn inside the row, because the panel clips what lies outside it.

## The button, the official site and the name (the user, 2026-12-07)

- **The button "all apartments"** is longer sideways (at least 12.5rem) and a little taller (3.25rem, from 2.9rem). On a tablet and up its bottom edge is **level with the bottom of the last row's three small photos** (the row ends there, so the button rises by its own height into the row's empty side). It is at the **end of the line**: on the left of the Hebrew page (as the user showed) and, mirrored, on the right of the English one, because the rows put the last photo on the start side and a button on the left of an English page would cover it. On a phone the rows are stacked and the button follows them.
- **"האתר הרשמי" (the official site):** the Hebrew home title is now "צימרים בצפת | דירות מוזס – האתר הרשמי" and its description opens "האתר הרשמי של דירות מוזס: …". The English texts are unchanged (not asked).
- **The Hebrew name is "דירות מוזס"** (was "דירת מוזס") in all seven places of the dictionary (`brand.name`, the home title and description, the logo's alt text, the apartments page's description, the reviews' description, the share message and the footer line). The logo picture itself still reads "דירת מוזס" (an image: the owner's file).
