# The main menu and the info pages

Branch `feature/menu-and-about-pages`. Status: **the user picked layout A, the side drawer (2026-11-29).**

The exploration is live HTML: `docs/design/explorations/menu-options.html`, also published as a private artifact:
https://claude.ai/artifact/6a2ZJjqbnYT6CjR54v5qgb. Three phone menus, each closed and open, with the computer header, a
scored table and a recommendation. Three and not five: the menu is a part inside an approved design, not a new kind of page
(the user approved the plan that said so, "מאשר").

| Layout | Score (of 30) |
| --- | --- |
| **A, side drawer (picked)** | 29 |
| B, full screen | 22 |
| C, a panel under the bar | 19 |

**Why A:** it is the "side bar" the user asked for; it has room for the whole logo at a size where its small lines are
read; its links are large rows with room for more. **Taken from B:** the logo's heart rule under the links.

## The links

In this order, in the header's row and in the drawer, from one list (`src/config/nav.ts`):

| Hebrew | English | Address |
| --- | --- | --- |
| הדירות שלנו | Our Apartments | `/#cabins` |
| אודות | About Us | `/about` |
| קצת על צפת | About Safed | `/safed` |
| ניהול נכסים | Property Management | `/property-management` |
| יצירת קשר | Contact | `/#contact` |

Then the other language. The heading inside the home page stays "הדירות" / "Apartments".

## The user's changes after seeing it built (2026-11-29)

- **The whole logo in the top bar** (asked in the first request and again here): roof, both names, the two gold lines, the
  heart rule and the slogan (`logo-full.webp`), 6.5rem high on a computer and 6rem on a phone. The first build kept the
  roof and names there, as the approved plan said, because the small lines are hard to read at a bar's height; they still
  are small. The bar is about 121 px high. `logo-name.webp` is still built, and no page shows it now.
- **The links sit beside the logo** (right in Hebrew, left in English), not at the far end. The language switch, which is
  not a page of the site, stays at the far end.
- **The bar comes back on the way up:** it leaves while the visitor scrolls down and returns as soon as they scroll up, on
  every page and width. The decision is a pure function (`src/domain/scroll/header-reveal.ts`; moves under 8 px are
  ignored but add up). A bar holding the keyboard's focus never leaves. Because it floats over the page, `scroll-padding`
  keeps link targets and keyboard focus below it, and the things that stick to the top (the apartment's card, a legal
  page's table of contents) move down while it shows. Without JavaScript it is an ordinary part of the page. With reduced
  motion it appears without a slide.
- **The new pages are centred:** title, heart rule, lead, headings and text. The legal pages are not.
- **A short "about us" on the home page,** between the top photo and the apartments: the heading "קצת עלינו" / "A Little
  About Us", two sentences of the "about" page word for word (the user left the choice of text to Claude, who wrote no
  new claim), and a link to that page.

## Third round (the user, 2026-11-29)

- **A lower bar:** the whole logo at 4.75rem on a computer and 4.5rem on a phone (the bar is about 93 and 89 px). Its small
  lines are harder to read at this size.
- **After "our apartments" or "contact" the bar stays.** The jump to a part of the page scrolls down by itself, and the bar
  took it for the visitor scrolling down. It now stays from the link's click (or an address with `#`) until the page has
  been still for 300 ms; the next scroll down hides it. Found on the way and fixed: after the drawer was opened and closed
  by a tap, focus returned to the menu button and the bar never left again; only the keyboard's focus holds it now.
- **No words on the menu and close buttons,** only the icons. Each keeps its name for a screen reader.
- **A floating WhatsApp button** on every page, in the bottom corner the language starts on (right in Hebrew, left in
  English), in the site's gold; "back to top" keeps the other corner. A plain link to the site's number with a short message.
- **No table of contents on any page,** the legal pages included.
- **The date picker** is now a panel under the date field (a sheet at the bottom of a phone): the nights as its title, the
  two dates with an "x" each, two months (one on a phone), "clear dates" and "close". The arrangement follows a picture the
  user sent, the arrangement only (C6): the colours, type and shapes are the site's, and **no day is crossed out and no
  price is shown**, because the calendar knows nothing about bookings (H7). The "x" at the window's corner went: "close",
  Esc and a click beside the panel close it. The dates are not typed; they are picked in the calendar.

## States

- **Wide (64rem, 1024 px, and up):** the logo, the links in one row beside it, the language switch at the far end. A test
  holds both languages to one row at 1024 px.
- **Narrow:** the logo and a button with an icon (its name, "תפריט" / "Menu", is for a screen reader). The drawer slides in from the side the
  language starts on (right in Hebrew, left in English), 84% of the screen and at most 22rem, over a dimmed page. From the
  top: a cross that closes it, the whole logo, the links as rows at least 3.5rem high, the heart rule, the language switch
  and the phone number.
- **The current page:** bold, with a gold bar (under it in the row, at the starting side in the drawer), and
  `aria-current="page"`. A part of the home page is never marked.
- **Closing:** the button, Esc, a click beside the panel, any link, or widening the window. Focus goes back to the menu
  button. The page behind does not scroll.
- **Without JavaScript:** the row stays at every width and there is no button (`@media (scripting: enabled)`). A browser
  too old to know that media query also keeps the row.
- **Reduced motion:** no slide.
- **Not built:** closing by swiping the panel away. The user did not ask for it.

It is a native modal `<dialog>` (`MenuDrawer.astro`, `menu-drawer.ts`): the browser keeps focus inside, handles Esc and
returns focus.

## The info pages

`/about`, `/safed` and `/property-management`, each also under `/en/`. They use the approved reading layout of the legal
pages (`docs/design/legal.md`) without a date, a draft notice or a table of contents. A table of contents ("On this
page") was built on the Safed page first, and the user asked to remove it (2026-11-29); the legal pages keep theirs.
"About" and "Property management" end with the contact section of the other pages (no form).

**The words are the user's, sent 2026-11-29, kept word for word.** Only these things were decided here:

- Which line is the title, which is the sentence under it, and which lines are section headings.
- The English Safed text arrived with an assistant's notes in Hebrew before and after it; they are not on the site.
- Markdown's "smart" punctuation is off for the whole site, so an apostrophe or a Hebrew geresh stays as typed.

## Reviews of the built pages (2026-11-29)

**Accessibility** (WCAG 2.2 AA; axe, the keyboard, 320 px, a phone on its side, no JavaScript; **no screen reader yet**).
Found and fixed:

- On `/en/safed/` at 1280 x 800 two links of the table of contents were below the screen when focused (2.4.11). A list
  taller than the window now scrolls inside itself.

Checked with no finding: every new text and background pair is one the contrast test pins; the menu's controls are at
least 44 px high; the drawer has a name, traps focus, closes on Esc and returns focus; after a link to a part of the home
page, Tab goes on from that part; at 320 px nothing scrolls sideways.

**Design** (the built pages against the approved layout and `docs/design/brand.md`). Found and fixed: a long heading in the
table of contents wrapped under its number; the drawer's heart rule sat to one side. Left as they are, for the user to
judge: the "about" page is text only, with no photo; on a tall phone there is empty room above the drawer's language
switch (as in the approved drawing).

**Second round** (the user's changes above): a walk backwards with Shift+Tab over four pages, an apartment's included,
finds nothing under the returning bar; with the scroll padding taken away the same walk found 12 covered elements, so the
check can fail. The apartment's sticky booking card fits under the bar at 1024 and 1280 px wide, from 768 px high. No
screen reader yet.

**Before the push** (third round included): the code review found four things, all fixed: a drag that started inside the
calendar or the menu and ended beside it closed it (reproduced, now `components/ui/close-on-outside-click.ts`); the panel
was not placed again after the number of months changed; a screen reader was not told the number of nights; a comment
still spoke of the table of contents. The security review found nothing.

Iron rules touched: A1, A2, A3, A4, A5, A7, H1, H7, L6, L7, E1, E2, E3, E4, E6, S10, C2, C3, C6.

## The language switch (the user, 2026-11-30)

A flag alone: the US flag on Hebrew pages, the Israeli flag on English ones (our drawings). The language's own name stays for screen readers. On a narrow screen it now also sits in the bar beside the menu button (the drawer keeps its own); at 320 px the bar stays one row. A flag stands for a country, not a language: the user chose it, and the hidden name carries the meaning.

**Frame removed (the user, 2026-12-01):** the language switch has no visible frame, and the flag no outline. The edge is kept as a transparent one for forced-colours mode; the focus ring stays.

## The footer (the user, 2026-12-01)

Three columns on every page, after a picture of another site's footer (the arrangement only, C6): the logo with the phone, WhatsApp and email; the menu's links without "contact", "our apartments" first, and the legal pages (the "all apartments" button was removed by the user the same day); and a short form that opens WhatsApp: a name and a phone, both required, in one row (the user's second round of the same day removed the email and the message box). On a narrow screen the columns stack. The contact block that stood above the footer on the home, apartment, about and property pages is gone, with its handwritten slogan, and "contact" in the menu leads to the footer. The footer is the same on every page: the property management page, which has a form of its own too, shows both (the user, the same day, replacing "one form on that page").
**Later the same day** the user removed the logo from the footer: its first column holds the phone, WhatsApp and the email under "contact".
The footer is black with gold words (it was blue for a day, then white; the user, 2026-12-02), and under it a light strip names who designed and built the site, as a link to their WhatsApp.
The footer's three ways to reach the business: the phone is the number itself (053-436-9490 on a Hebrew page, +972 53-436-9490 on an English one; "call us" stays for screen readers), then "inquire on WhatsApp" and "inquire by email" as words (the user, 2026-12-02); each is a phone, WhatsApp or mail link. "Contact" in the menu scrolls to the footer of the page you are on and no longer goes to the home page.

## The blessing line (the user, 2026-12-03)

- A small line centred at the top of the bar, above the logo and the links: `בס"ד` on the Hebrew pages and `BS"D` on the English ones (`brand.blessing` in the dictionaries; the user wrote both forms and which goes where was an assumption: one per language). Small text in the muted colour on the bar's surface (a pair `contrast.test.ts` already checks); it leaves and returns with the bar, and adds about 20 px to its height. `tests/e2e/header-blessing.spec.ts` checks the text, the centring and the place above the logo.
