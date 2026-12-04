/**
 * The business behind the site: what does not depend on the language. The words (the brand's name and lines, the
 * placeholders for the business details) live in `src/i18n/messages`. Every placeholder is filled with the owner's real
 * details before launch; `npm run launch:check` fails while any is left (L11).
 */
export const SITE = {
  /**
   * The owner's logo, cut from the file the user sent on 2026-11-15 (docs/design/brand/logo-new-original.jpg) with
   * `npm run brand:build`: the whole lockup, shown at the top of every page (the user, 2026-11-29), and in the phone's menu; and the roof with both names, which no page shows since then.
   * The sizes are those of the files (tests/unit/config/logo-files.test.ts fails when they differ).
   */
  logo: {
    full: { src: '/brand/logo-full.webp', width: 720, height: 561 },
    name: { src: '/brand/logo-name.webp', width: 520, height: 245 },
  },
  /**
   * The preview image a chat app or a social network shows when a page is shared (E2): the owner's logo alone, never a photo of
   * an apartment (C3), made by `npm run brand:share`. The size is that of the file (tests/unit/config/share-image.test.ts).
   */
  shareImage: { src: '/brand/share.jpg', width: 1200, height: 630 },
  /**
   * The phone numbers. The user gave two on 2026-10-31 (both on WhatsApp, 2026-11-03) and on 2026-11-15 kept only this one:
   * it is shown, dialled, and receives the booking messages (the first marked `whatsapp`).
   */
  phones: [{ display: '053-436-9490', international: '+972 53-436-9490', whatsapp: true }],
  /**
   * The business's street address, given by the user on 2026-12-04. No page shows it: it goes only into the home page's structured
   * data (E5). The English street is the same words in English.
   */
  address: {
    he: { street: 'ירושלים 36', locality: 'צפת' },
    en: { street: '36 Jerusalem St', locality: 'Safed' },
    postalCode: '1320625',
    country: 'IL',
  },
  /**
   * The address of the business's Google profile, where all its reviews are (the link under the reviews page's source note), given
   * by the user on 2026-12-04. A null shows the note without the link.
   */
  googleReviewsUrl: 'https://share.google/qQWg8BF6ltrTHPUX7' as string | null,
  /** The booking email (given by the user, 2026-10-31). */
  email: 'Mnm783@gmail.com',
  /** Who designed and built the site, named under the footer with a link to their WhatsApp (their request, 2026-12-01). */
  creditPhone: '058-477-0499',
  /**
   * The accessibility coordinator (A6). No page shows it since the user removed the empty card from the accessibility
   * statement (2026-12-01); a page gets it back with `coordinator: true`. A null is a part still to fill; every
   * one is filled with the owner's real details before launch (`npm run launch:check` fails while a null is left).
   */
  accessibilityCoordinator: {
    name: null as string | null,
    phone: null as string | null,
    email: null as string | null,
    lastCheck: null as string | null,
  },
  /** Minimum age to book, the owner's rule (L10). To confirm with the owner. */
  minimumAge: 18,
  /**
   * Check-in and check-out times as "HH:MM", shown on the apartment pages: those of the owner's terms, section 5.1 (the
   * user, 2026-12-01; tests/policy/legal-contacts.test.ts holds the two together). A null shows no time (H1).
   */
  checkInTime: '15:00' as string | null,
  checkOutTime: '11:00' as string | null,
} as const;

/** The number that receives WhatsApp booking messages. */
export const WHATSAPP_PHONE: string = SITE.phones.find((phone) => phone.whatsapp)?.display ?? SITE.phones[0].display;
