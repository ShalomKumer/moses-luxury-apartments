import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { hasWifi, HIGHLIGHT_KINDS, missingEvidence } from './domain/apartments/highlights';

/** A text in both languages. A cabin or a page missing one of them fails the build, so nothing ships half translated. */
const text = z.strictObject({ he: z.string().min(1), en: z.string().min(1) });

/** A one-line summary in both languages, each at most 160 characters. */
const summary = z.strictObject({ he: z.string().min(1).max(160), en: z.string().min(1).max(160) });

/** A photo of a cabin: a file of ours under /photos, with its alt text required in both languages (A2, C3). */
const photo = z.strictObject({
  src: z.string().regex(/^\/photos\/[a-z0-9-]+\/[a-z0-9-]+\.(jpg|jpeg|webp|png|svg)$/),
  alt: text,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Made or edited with AI: kept as a record (C3, H1; photos.md). No page says so since 2026-12-01 (the user). */
  ai: z.literal(true).optional(),
  /**
   * Where a photographer's watermark sits, when it is near an edge: a frame that cuts the photo to its own shape keeps that
   * side, so the mark is never cropped out (C3).
   */
  keep: z.enum(['bottom', 'bottom-left', 'left']).optional(),
  /** The widths the photo script made (name-640.webp ...); `src` is one of them. Absent for a single-file photo (an SVG). */
  widths: z.array(z.number().int().positive()).min(1).optional(),
});

/** One badge of an apartment (Wi-Fi, a jacuzzi, a sauna...): a kind from the list, and a count for the kinds that can be many. */
const highlight = z.strictObject({
  kind: z.enum(HIGHLIGHT_KINDS),
  count: z.number().int().min(2).max(9).optional(),
});

/**
 * One cabin per file, all in the frontmatter: the file name is its id; the description's paragraphs are split by blank lines.
 * The badges (`highlights`) must include Wi-Fi (the owner's standing rule) and each must have its line in the features
 * text, in both languages, so a badge never claims what the owner's text does not (H1).
 */
const cabins = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/cabins' }),
  schema: z
    .strictObject({
      name: text,
      order: z.number().int(),
      summary,
      description: text,
      /** The street address, as the owner gave it (the user, 2026-11-30). */
      address: text,
      /** The owner's two figures for one night, shekels and US dollars (the user, 2026-11-30); neither is converted. */
      pricePerNight: z.strictObject({ ils: z.number().int().positive(), usd: z.number().int().positive() }),
      maxGuests: z.number().int().min(1).max(20),
      bedrooms: z.number().int().min(0),
      bathrooms: z.number().int().min(1),
      highlights: z.array(highlight).min(1),
      features: z.array(text).min(1),
      photos: z.array(photo).min(1),
    })
    .superRefine((cabin, context) => {
      if (!hasWifi(cabin.highlights)) {
        context.addIssue({ code: 'custom', path: ['highlights'], message: 'every apartment lists Wi-Fi' });
      }
      for (const language of ['he', 'en'] as const) {
        const missing = missingEvidence(
          cabin.highlights,
          cabin.features.map((feature) => feature[language]),
          language,
        );
        if (missing.length > 0) {
          context.addIssue({
            code: 'custom',
            path: ['highlights'],
            message: `no line in the ${language} features for: ${missing.join(', ')}`,
          });
        }
      }
    }),
});

/** The legal and accessibility pages: one file per language, in legal/he and legal/en, with the same file names. */
const legal = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/legal' }),
  schema: z.strictObject({
    title: z.string().min(1),
    description: z.string().min(1),
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    order: z.number().int(),
    /** While present the page is a draft: the words of the notice shown at its top (removed when the text is final). */
    draft: z.string().min(1).optional(),
    /** Shows the coordinator's card at the page's end (A6). No page sets it until the coordinator's details arrive. */
    coordinator: z.boolean().optional(),
  }),
});

/**
 * The pages about the business and the town (about, Safed, property management): one file per language, in pages/he and
 * pages/en, with the same file names. Their words are the user's, kept word for word.
 */
const pages = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/pages' }),
  schema: z.strictObject({
    title: z.string().min(1),
    description: z.string().min(1).max(200),
    order: z.number().int(),
    /** True on the page for property owners: their block of details ends it. */
    ownersForm: z.boolean().optional(),
    /** The page's closing line, written after everything else on it (after the owners' block). */
    closing: z.string().min(1).optional(),
    /** True on a landing page: the list of the apartments follows its text (the "zimmerim" page, the user, 2026-12-04). */
    apartments: z.boolean().optional(),
  }),
});

/**
 * The guests' words about the apartments, one per file (src/content/reviews). Each is a real review, copied word for word from
 * the business's Google profile and shown with its writer's initials only (the user, 2026-12-03). `text.he` is what the guest
 * wrote (every one so far in Hebrew); `text.en` is our translation of it, marked as one on the English page (H2). There are
 * no stars and no average: the site claims no rating. `featured` puts it in the row of the home page (three at most).
 */
const reviews = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/reviews' }),
  schema: z.strictObject({
    /** The writer's initials, as shown: no name (the user, 2026-12-03). The English page writes them in Latin letters (it holds no Hebrew letter). */
    initials: z.strictObject({ he: z.string().min(1).max(12), en: z.string().min(1).max(12) }),
    order: z.number().int(),
    featured: z.literal(true).optional(),
    text,
  }),
});

export const collections = { cabins, legal, pages, reviews };
