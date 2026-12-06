import type { Messages } from './types';

/**
 * Every text the site shows around its content, in English: approved by the user on 2026-10-31 (the owner's two logo
 * lines are our translation of his Hebrew). The legal pages in English stay drafts for a lawyer (src/content/legal/en).
 * The same keys as Hebrew; a missing or extra key fails the type check.
 * The English wording says "apartment", as the logo does, until the owner's choice of name is known.
 */
export const en: Messages = {
  language: { code: 'en', name: 'English', switchHint: 'Switch to English' },
  /** The offer shown on the Hebrew page to a visitor whose browser prefers English (written in English, for that visitor). */
  languageOffer: { label: 'Language offer', message: 'This site is also available in English', close: 'Close' },
  brand: {
    name: 'Moses Luxury Apartments',
    tagline: "Luxury apartments in the heart of Safed's Old City",
    homeTitle: 'Holiday Apartments in Old City Safed | Moses Luxury Apartments',
    description:
      "Moses Luxury Apartments: luxury holiday apartments, suites and villas in the heart of Safed's Old City. Photos and details, and direct booking by WhatsApp or email.",
    logoAlt: 'Moses Luxury Apartments',
    blessing: 'BS"D',
  },
  common: {
    skipToMain: 'Skip to the main content',
    backToTop: 'Back to top',
    lastUpdated: 'Last updated',
    phone: 'Phone',
    pageTitle: '{title} | {site}',
  },
  nav: {
    main: 'Main navigation',
    cabins: 'Our Apartments',
    about: 'About Us',
    safed: 'About Safed',
    management: 'Property Management',
    reviews: 'Reviews',
    zimmerim: 'Holiday apartments in Safed',
    contact: 'Contact',
    menu: 'Menu',
    close: 'Close',
    drawer: 'Site menu',
    breadcrumb: 'Breadcrumb',
    allCabins: 'All apartments',
  },
  apartmentsPage: {
    title: 'Our Apartments',
    description:
      'All the apartments of Moses Luxury Apartments in Safed: romantic suites, holiday homes and villas, with photos, details and direct booking.',
  },
  home: {
    request: {
      heading: 'Booking request',
      unit: 'Which apartment',
      unitAny: 'Any apartment, I would like an offer',
      picker: {
        label: 'When?',
        placeholder: 'Choose dates',
        dialog: 'Choose your dates',
        summary: '{from} – {to} · {nights}',
        summaryStart: '{from} – choose a check-out date',
        previous: 'Previous month',
        next: 'Next month',
        hintStart: 'Choose a check-in date',
        hintEnd: 'Now choose a check-out date',
        noDate: 'Add date',
        removeCheckIn: 'Remove the check-in date',
        removeCheckOut: 'Remove the check-out date',
        checkIn: 'Check-in date',
        checkOut: 'Check-out date',
        inStay: 'in your stay',
        nightsOne: '1 night',
        nights: '{count} nights',
        clear: 'Clear dates',
        done: 'Close',
      },
      stayPrice: {
        line: '{nights} – {total}',
        inPanel: '{total} · estimated price',
        estimate: 'An estimate; the price that binds is the one we confirm in writing.',
        chooseUnit: 'Choose an apartment to see a price',
      },
      couples: 'Couples',
      couplesLess: 'Fewer couples',
      couplesMore: 'One more couple',
      children: 'Individuals',
      childrenLess: 'Fewer individuals',
      childrenMore: 'One more individual',
      total: 'Total guests',
      totalHint: 'Worked out for you; you can change it',
      capNote: 'This apartment takes up to {count} guests.',
      name: 'Name (optional)',
      problems: {
        'check-in-past': 'The check-in date has already passed.',
        'check-out-not-after': 'The check-out date must be after the check-in date.',
      },
    },
    // the two sentences are the user's own, from the "about" page (content/pages/en/about.md), word for word
    about: {
      heading: 'A Little About Us',
      story:
        'For nearly 13 years, we have had the pleasure of welcoming families, couples, and groups from Israel and around the world, offering an unforgettable hospitality experience in the heart of historic Tzfat (Safed).',
      goal: 'Arrive as guests. Feel at home. Leave with beautiful memories – and a desire to return.',
      more: 'More about us',
    },
    cabinsHeading: 'The apartments',
    allApartments: 'All apartments',
    strip: { heading: 'A look at the apartments', label: 'Photos of the apartments, scroll sideways' },
    moreApartments: {
      one: 'Show one more apartment',
      many: 'Show {count} more apartments',
      hide: 'Hide the other apartments',
    },
    points: {
      place: {
        title: "In the heart of Safed's Old City",
        text: 'Step out the door and meet the real Safed.',
      },
      direct: {
        title: 'Direct booking',
        text: 'Pay less, and get fast, personal and professional service.',
      },
      third: {
        title: 'Tzfat, spirit, air, atmosphere, views.',
        text: 'Holiday apartments in the heart of the Old City of Safed, with clear mountain air and an open view toward the Galilee and the Sea of Galilee.',
      },
    },
  },
  /**
   * The guests' reviews (the user, 2026-12-03): three on the home page and all of them on /reviews. Each is a real review from
   * the business's Google profile, shown word for word with its writer's initials only (H2).
   */
  reviews: {
    heading: 'What Our Guests Say',
    all: 'All reviews',
    pageTitle: 'Reviews',
    /** Only the page's meta text: the page shows no sentence under its heading (the user, 2026-12-03). */
    pageDescription: 'What guests who stayed at Moses Luxury Apartments in Safed wrote.',
    /** The note under a translated review; the Hebrew page never shows it, the guests wrote in Hebrew. */
    translated: 'Translated from Hebrew',
    list: 'Guest reviews',
    source: {
      note: 'Reviews from Google, as of December 2026. The quotes are our translation of the Hebrew, and the writers are shown by their initials only.',
      link: 'All the reviews on our Google profile',
    },
  },
  /** The photos that move under an apartment's main photo on the home page (the user, 2026-12-02). */
  carousel: {
    previous: 'Previous photos',
    next: 'Next photos',
  },
  price: {
    label: 'Price',
    perNight: '{price} per night',
    note: 'The prices do not apply in July and August or on certain other special dates; the price for those dates is given when you ask.',
    terms: 'More about prices in the terms of use',
    termsAnchor: 'prices',
  },
  cabin: {
    metaTitle: '{name}, holiday rental in Safed',
    metaTail: 'Holiday rental in Safed, direct booking.',
    share: { label: 'Send this apartment on WhatsApp', message: '{name} – Moses Luxury Apartments, Safed\n{url}' },
    details: 'Details and booking',
    about: 'About the apartment',
    more: 'More apartments',
  },
  facts: {
    heading: 'Apartment details',
    capacityLabel: 'Guests and rooms',
    capacity: {
      guests: { one: 'Up to 1 guest', many: 'Up to {count} guests' },
      bedrooms: { one: '1 bedroom', many: '{count} bedrooms' },
      bathrooms: { one: '1 bathroom', many: '{count} bathrooms' },
    },
    checkIn: 'Check-in from {time}',
    checkOut: 'Check-out until {time}',
    featuresHeading: 'What the apartment has',
    addressHeading: 'Address',
    navigateWith: 'Directions in',
    highlightsLabel: 'Apartment highlights',
    highlights: {
      plain: {
        wifi: 'Wi-Fi',
        'shabbos-kitchen': 'Shabbos kitchen',
        jacuzzi: 'Jacuzzi',
        sauna: 'Dry sauna',
        pool: 'Heated pool',
        view: 'Scenic view',
        balcony: 'Private balcony',
        courtyard: 'Courtyard',
        loft: 'Sleeping loft',
        'separate-bedroom': 'Separate bedroom',
        stone: 'Stone walls',
        murals: 'Wall murals',
      },
      counted: {
        jacuzzi: '{count} jacuzzis',
        loft: '{count} sleeping lofts',
      },
    },
  },
  gallery: {
    heading: 'Photos of {name}',
    open: 'Enlarge photo {n} of {total}: {alt}',
    dialog: 'Photos of {name}',
    previous: 'Previous photo',
    next: 'Next photo',
    close: 'Close',
    all: 'All photos',
    position: '{n} of {total}',
  },
  booking: {
    whatsapp: 'Send a request on WhatsApp',
    email: 'Send a request by email',
    newTabHint: '{name} (opens in a new tab)',
    message: {
      intro: "Hello, I'd like to check availability and book {cabin}.",
      introAny: "Hello, I'd like to check availability and book.",
      datesPlaceholder: 'The dates that suit me: ',
      dates: 'Dates: {from} to {to} ({nights})',
      checkIn: 'Check-in: {from}',
      oneNight: '1 night',
      nights: '{count} nights',
      guests: 'Number of guests: {count}',
      guestsDetail: 'Number of guests: {count} ({detail})',
      couplesOne: '1 couple',
      couplesMany: '{count} couples',
      childOne: '1 individual',
      childMany: '{count} individuals',
      name: 'Name: {name}',
      namePlaceholder: 'Name: ',
      subject: 'Booking request - {cabin}',
    },
  },
  contact: {
    heading: 'Contact',
    whatsapp: 'WhatsApp',
    newTabHint: '(opens in a new tab)',
    whatsappFloat: 'Send us a WhatsApp message',
    whatsappMessage: 'Hello, I have a question about {name}.',
  },
  leadForm: {
    footerHeading: 'Write to us',
    ownersHeading: 'Leave your details',
    fields: {
      name: 'Name',
      firstName: 'First name',
      lastName: 'Last name',
      phone: 'Phone',
      email: 'Email',
    },
    optional: '(optional)',
    send: 'Send on WhatsApp',
    ownersSend: 'Send a message',
    notice:
      'When you press the button, your details are passed to WhatsApp; they reach us only after you press send there. The site does not keep them.',
    privacy: 'Privacy policy',
    opened: 'WhatsApp should now open with your message. Press send there.',
    retry: 'WhatsApp did not open? Click here',
    errors: {
      required: 'Please fill in "{field}".',
      email: 'The email address is not written correctly.',
    },
    fallback: 'Send a message on WhatsApp',
    footerOpening: 'Hello, a message from the website:',
    ownersOpening: 'Hello, I would like an estimate of what my property could earn (property management):',
  },
  credit: {
    label: 'Design and development:',
    name: 'Shalom Kumer',
  },
  footer: {
    ways: { call: 'Call us:', whatsapp: 'Inquire on WhatsApp', email: 'Inquire by email' },
    pagesHeading: 'On this site',
    navLabel: 'Site links',
    legalHeading: 'Information and policies',
    line: 'Moses Luxury Apartments – holiday apartments in the heart of the Old City of Safed.',
  },
  legal: {
    draft: 'Draft.',
    coordinator: {
      heading: 'Accessibility coordinator',
      name: 'Name',
      phone: 'Phone',
      email: 'Email',
      lastCheck: 'Date of the last check',
      toFill: 'To fill:',
    },
  },
  notFound: {
    title: 'Page not found',
    body: 'The link may be wrong or the page may have been removed.',
    back: 'Back to the home page',
  },
};
