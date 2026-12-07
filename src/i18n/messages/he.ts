/**
 * Every text the site shows around its content, in Hebrew. `en.ts` has the same keys: a key missing there fails the
 * type check. Texts the owner wrote himself (the logo's two lines) are marked.
 */
export const he = {
  language: { code: 'he', name: 'עברית', switchHint: 'מעבר לעברית' },
  /** The offer shown on the English page to a visitor whose browser prefers Hebrew (written in Hebrew, for that visitor). */
  languageOffer: { label: 'הצעת שפה', message: 'האתר זמין גם בעברית', close: 'סגירה' },
  brand: {
    name: 'דירות מוזס',
    /** The logo's own line (the owner's words). */
    tagline: 'דירות יוקרה בלב העיר העתיקה צפת',
    /** The home page's tab and search title (the user, 2026-12-04): invisible on the page, it carries the words people search for. */
    homeTitle: 'צימרים בצפת | דירות מוזס – האתר הרשמי',
    description:
      'האתר הרשמי של דירות מוזס: צימרים ודירות נופש יוקרתיות בלב העיר העתיקה בצפת. תמונות ופרטים, והזמנה ישירה בוואטסאפ או במייל.',
    logoAlt: 'דירות מוזס, Moses Luxury Apartments',
    /** The small line at the top of the bar, centred (the user, 2026-12-03). */
    blessing: 'בס"ד',
  },
  common: {
    skipToMain: 'דילוג לתוכן הראשי',
    backToTop: 'חזרה למעלה',
    lastUpdated: 'עודכן לאחרונה',
    phone: 'טלפון',
    pageTitle: '{title} | {site}',
  },
  nav: {
    main: 'ניווט ראשי',
    cabins: 'הדירות שלנו',
    about: 'אודות',
    safed: 'קצת על צפת',
    management: 'ניהול נכסים',
    reviews: 'לקוחות כתבו עלינו',
    zimmerim: 'צימרים בצפת',
    contact: 'יצירת קשר',
    menu: 'תפריט',
    close: 'סגירה',
    drawer: 'תפריט האתר',
    breadcrumb: 'פירורי לחם',
    allCabins: 'כל הדירות',
  },
  /** The page of all the apartments (the user, 2026-12-06): its tab title and its description. */
  apartmentsPage: {
    title: 'הדירות שלנו',
    description:
      'כל הדירות והצימרים של דירות מוזס בצפת: סוויטות זוגיות, בתי נופש ווילות, עם תמונות ופרטים והזמנה ישירה.',
  },
  home: {
    request: {
      heading: 'בקשת הזמנה',
      unit: 'איזו דירה',
      unitAny: 'כל דירה, אשמח להצעה',
      picker: {
        label: 'מתי?',
        placeholder: 'בחירת תאריכים',
        dialog: 'בחירת תאריכים',
        summary: '{from} – {to} · {nights}',
        summaryStart: '{from} – בחרו תאריך יציאה',
        previous: 'החודש הקודם',
        next: 'החודש הבא',
        hintStart: 'בחרו תאריך כניסה',
        hintEnd: 'עכשיו בחרו תאריך יציאה',
        noDate: 'בחרו תאריך',
        removeCheckIn: 'הסרת תאריך הכניסה',
        removeCheckOut: 'הסרת תאריך היציאה',
        checkIn: 'תאריך כניסה',
        checkOut: 'תאריך יציאה',
        inStay: 'בתוך השהייה',
        nightsOne: 'לילה אחד',
        nights: '{count} לילות',
        clear: 'הסרת התאריכים',
        done: 'סגירה',
      },
      stayPrice: {
        line: '{nights} – {total}',
        inPanel: '{total} · מחיר משוער',
        estimate: '* מחיר משוער',
        chooseUnit: 'בחרו דירה כדי לראות מחיר',
      },
      couples: 'זוגות',
      couplesLess: 'פחות זוגות',
      couplesMore: 'עוד זוג',
      children: 'יחידים',
      childrenLess: 'פחות יחידים',
      childrenMore: 'עוד יחיד',
      total: 'סה"כ אורחים',
      totalHint: 'מחושב לבד, אפשר לשנות',
      capNote: 'הדירה מתאימה עד {count} אורחים.',
      name: 'שם (לא חובה)',
      problems: {
        'check-in-past': 'תאריך הכניסה כבר עבר.',
        'check-out-not-after': 'תאריך היציאה צריך להיות אחרי תאריך הכניסה.',
      },
    },
    // the two sentences are the user's own, from the "about" page (content/pages/he/about.md), word for word
    about: {
      heading: 'קצת עלינו',
      story:
        'כבר קרוב ל־13 שנה שאנחנו מארחים באהבה משפחות, זוגות וקבוצות מכל רחבי הארץ והעולם, ומעניקים להם חופשה מיוחדת שמשלבת יוקרה, נוחות, פרטיות ואווירה צפתית קסומה.',
      goal: 'המטרה שלנו פשוטה: שתגיעו כאורחים, תרגישו בבית, ותעזבו עם זיכרונות יפים ורצון לחזור שוב.',
      more: 'עוד עלינו',
    },
    cabinsHeading: ' הדירות שלנו',
    /** The link under the home page's three apartments (the user, 2026-12-06). */
    allApartments: 'לכל הדירות',
    /** The scrolling strip of photos between the apartments and the reviews (the user, 2026-12-06). */
    strip: { heading: 'הצצה לדירות', label: 'תמונות מהדירות, אפשר לגלול הצידה' },
    moreApartments: {
      one: 'הצגת דירה נוספת',
      many: 'הצגת עוד {count} דירות',
      hide: 'הסתרת הדירות הנוספות',
    },
    points: {
      place: {
        title: 'בלב העיר העתיקה צפת',
        text: 'יוצאים מהדלת ופוגשים את צפת האמיתית.',
      },
      direct: {
        title: 'הזמנה ישירה',
        text: 'משלמים פחות, ומקבלים מענה אישי מהיר ומקצועי',
      },
      third: {
        title: 'צפת, רוח, אוויר, אווירה, נוף.',
        text: 'צימרים ודירות נופש בלב העיר העתיקה בצפת, עם אוויר הרים צלול ונוף פתוח אל הגליל והכנרת.',
      },
    },
  },
  /**
   * The guests' reviews (the user, 2026-12-03): three on the home page and all of them on /reviews. Each is a real review from
   * the business's Google profile, shown word for word with its writer's initials only (H2).
   */
  reviews: {
    heading: 'מה אומרים האורחים',
    all: 'לכל ההמלצות',
    /** The heading of /reviews (the user, 2026-12-03); the menu's link says "לקוחות כתבו עלינו" (the user, 2026-12-04). The description is only the page's meta text. */
    pageTitle: 'לקוחות כתבו עלינו',
    pageDescription: 'מה כתבו אורחים שהתארחו בדירות מוזס בצפת.',
    /** The note under a translated review; the Hebrew page never shows it, the guests wrote in Hebrew. */
    translated: 'תורגם מעברית',
    list: 'המלצות אורחים',
    /** The note at the foot of /reviews (the user, 2026-12-04): where the words come from, and a link to the business's Google profile. */
    source: {
      note: 'ביקורות מ-Google, נכון לדצמבר 2026. הציטוטים מילה במילה, והכותבים מסומנים בראשי תיבות בלבד.',
      link: 'לכל הביקורות בפרופיל שלנו ב-Google',
    },
  },
  /** The photos that move under an apartment's main photo on the home page (the user, 2026-12-02). */
  carousel: {
    previous: 'התמונות הקודמות',
    next: 'התמונות הבאות',
  },
  price: {
    label: 'מחיר',
    perNight: '{price} ללילה',
    note: 'המחירים אינם חלים ביולי–אוגוסט ובתאריכים מיוחדים נוספים. המחיר לתאריכים אלה נמסר בפנייה.',
    terms: 'עוד על המחירים בתנאי השימוש',
    /** The id of the terms page's section on prices, made from its heading. */
    termsAnchor: 'מחירים',
  },
  cabin: {
    /** The tab and search title of an apartment page, and the line added to its description (the user, 2026-12-04). */
    metaTitle: '{name} – צימר בצפת',
    metaTail: 'צימר בצפת, הזמנה ישירה.',
    /** The link that shares an apartment's page on WhatsApp (the user, 2026-12-05); the message has the {name} and {url} slots. */
    share: { label: 'שלחו את הדירה בוואטסאפ', message: '{name} – דירות מוזס, צפת\n{url}' },
    details: 'לפרטים והזמנה',
    about: 'על הדירה',
    more: 'דירות נוספות',
  },
  facts: {
    heading: 'פרטי הדירה',
    capacityLabel: 'אורחים וחדרים',
    capacity: {
      guests: { one: 'עד אורח אחד', many: 'עד {count} אורחים' },
      bedrooms: { one: 'חדר שינה אחד', many: '{count} חדרי שינה' },
      bathrooms: { one: 'חדר רחצה אחד', many: '{count} חדרי רחצה' },
    },
    checkIn: 'כניסה מהשעה {time}',
    checkOut: 'יציאה עד השעה {time}',
    featuresHeading: 'מה יש בדירה',
    addressHeading: 'כתובת',
    navigateWith: 'ניווט עם',
    highlightsLabel: 'מה מיוחד בדירה',
    highlights: {
      plain: {
        wifi: 'Wi-Fi',
        'shabbos-kitchen': 'מטבח לשבת',
        jacuzzi: 'ג׳קוזי',
        sauna: 'סאונה יבשה',
        pool: 'בריכה מחוממת',
        view: 'נוף',
        balcony: 'מרפסת פרטית',
        courtyard: 'חצר',
        loft: 'לופט שינה',
        'separate-bedroom': 'חדר שינה נפרד',
        stone: 'קירות אבן',
        murals: 'ציורי קיר',
      },
      counted: {
        jacuzzi: '{count} ג׳קוזי',
        loft: '{count} לופטים',
      },
    },
  },
  gallery: {
    heading: 'תמונות של {name}',
    open: 'הגדלת תמונה {n} מתוך {total}: {alt}',
    dialog: 'תמונות של {name}',
    previous: 'התמונה הקודמת',
    next: 'התמונה הבאה',
    close: 'סגירה',
    all: 'כל התמונות',
    position: '{n} מתוך {total}',
  },
  booking: {
    whatsapp: 'שליחת בקשה בוואטסאפ',
    email: 'שליחת בקשה באימייל',
    newTabHint: '{name} (נפתח בכרטיסייה חדשה)',
    message: {
      intro: 'שלום, אשמח לבדוק זמינות והזמנה ב{cabin}.',
      introAny: 'שלום, אשמח לבדוק זמינות והזמנה.',
      datesPlaceholder: 'התאריכים שמתאימים לי: ',
      dates: 'תאריכים: {from} עד {to} ({nights})',
      checkIn: 'תאריך כניסה: {from}',
      oneNight: 'לילה אחד',
      nights: '{count} לילות',
      guests: 'מספר אורחים: {count}',
      guestsDetail: 'מספר אורחים: {count} ({detail})',
      couplesOne: 'זוג אחד',
      couplesMany: '{count} זוגות',
      childOne: 'יחיד אחד',
      childMany: '{count} יחידים',
      name: 'שם: {name}',
      namePlaceholder: 'שם: ',
      subject: 'בקשת הזמנה - {cabin}',
    },
  },
  contact: {
    heading: 'יצירת קשר',
    whatsapp: 'וואטסאפ',
    newTabHint: '(נפתח בכרטיסייה חדשה)',
    whatsappFloat: 'שליחת הודעה בוואטסאפ',
    whatsappMessage: 'שלום, יש לי שאלה על {name}.',
  },
  leadForm: {
    footerHeading: 'כתבו לנו',
    ownersHeading: 'השאירו פרטים',
    fields: {
      name: 'שם',
      firstName: 'שם פרטי',
      lastName: 'שם משפחה',
      phone: 'טלפון',
      email: 'מייל',
    },
    optional: '(לא חובה)',
    send: 'שליחה בוואטסאפ',
    ownersSend: 'שלח הודעה',
    notice: 'בלחיצה על הכפתור הפרטים עוברים לוואטסאפ, ואלינו הם מגיעים רק אחרי שלוחצים שם על שליחה. האתר לא שומר אותם.',
    privacy: 'מדיניות הפרטיות',
    opened: 'וואטסאפ אמור להיפתח עם ההודעה. לחצו שם על שליחה.',
    retry: 'וואטסאפ לא נפתח? לחצו כאן',
    errors: {
      required: 'צריך למלא את השדה "{field}".',
      email: 'כתובת המייל לא נכתבה נכון.',
    },
    fallback: 'שליחת הודעה בוואטסאפ',
    footerOpening: 'שלום, פנייה מהאתר:',
    ownersOpening: 'שלום, אשמח להערכת פוטנציאל לנכס שלי (ניהול נכסים):',
  },
  credit: {
    label: 'עיצוב ובנייה:',
    name: 'שלום קומער',
  },
  footer: {
    ways: { call: 'התקשרו אלינו', whatsapp: 'לפניה בוואטסאפ', email: 'לפניה במייל' },
    pagesHeading: 'באתר',
    navLabel: 'קישורי האתר',
    legalHeading: 'מידע ומדיניות',
    line: 'דירות מוזס – צימרים ודירות נופש בלב העיר העתיקה בצפת.',
  },
  legal: {
    draft: 'טיוטה.',
    coordinator: {
      heading: 'רכז הנגישות',
      name: 'שם',
      phone: 'טלפון',
      email: 'מייל',
      lastCheck: 'תאריך הבדיקה האחרון',
      toFill: 'למילוי:',
    },
  },
  notFound: {
    title: 'העמוד לא נמצא',
    body: 'ייתכן שהקישור שגוי או שהעמוד הוסר.',
    back: 'חזרה לדף הבית',
  },
} as const;
