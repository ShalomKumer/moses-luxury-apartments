import { describe, expect, it } from 'vitest';
import { FEATURED_COUNT } from '@domain/reviews/featured-reviews';
import { listFiles, projectPath, readText } from './helpers/source-files';

/** The review files, each with its text (a Windows checkout writes CRLF line ends: they are read as plain newlines). */
const reviewFiles = () =>
  listFiles('src/content/reviews', ['.md']).map((file) => ({
    file: projectPath(file),
    text: readText(file).split(String.fromCharCode(13)).join(''),
  }));

/** Reads one top-level frontmatter value of a review file. */
const field = (text: string, key: string) => new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(text)?.[1]?.trim();

describe("the guests' reviews (H2, H1, L8)", () => {
  it("has at least one review, so the menu's link never leads to an empty page", () => {
    expect(reviewFiles().length).toBeGreaterThan(0);
  });

  it('marks at most three for the home page, and at least one so its section is drawn', () => {
    const featured = reviewFiles().filter(({ text }) => field(text, 'featured') === 'true');
    expect(featured.length).toBeGreaterThanOrEqual(1);
    expect(featured.length).toBeLessThanOrEqual(FEATURED_COUNT);
  });

  it('numbers every review once, so their order is certain', () => {
    const orders = reviewFiles().map(({ text }) => field(text, 'order'));
    expect(new Set(orders).size).toBe(orders.length);
  });

  it('shows a writer by initials only, in both languages: single letters and dots, never a whole name (the user, 2026-12-03)', () => {
    for (const { file, text } of reviewFiles()) {
      for (const language of ['he', 'en']) {
        const initials = new RegExp(`^initials:\\n(?:  .*\\n)*?  ${language}: "?(.+?)"?$`, 'm').exec(text)?.[1] ?? '';
        expect(initials, `${file} ${language}`).toMatch(/^[\p{L}. &]+$/u);
        // no run of three letters: a name would have one ("ונ" is the Hebrew "and N")
        expect(initials, `${file} ${language}`).not.toMatch(/\p{L}{3}/u);
        expect(initials.length, `${file} ${language}`).toBeLessThanOrEqual(10);
      }
      // the English initials hold no Hebrew letter: the build refuses a Hebrew letter on an English page
      expect(/initials:\n(?:\s{2}.*\n)*?\s{2}en: .*[֐-׿]/.test(text), file).toBe(false);
    }
  });

  it('gives every review its words in both languages', () => {
    for (const { file, text } of reviewFiles()) {
      expect(text, file).toMatch(/^ {2}he: \|-$/m);
      expect(text, file).toMatch(/^ {2}en: \|-$/m);
    }
  });
});

describe('no rating is claimed anywhere (H2, E5)', () => {
  it('no star, score or rating markup in the source', () => {
    const rating = /aggregateRating|ratingValue|reviewRating|itemprop=["']rating|[★⭐]/;
    const found = listFiles('src', ['.astro', '.ts', '.md']).filter((file) => rating.test(readText(file)));
    expect(found.map(projectPath)).toEqual([]);
  });

  it('nothing is loaded from Google to show the reviews: no widget, no embed, no script', () => {
    const embed = /<iframe|google\.com\/maps\/embed|elfsight|trustindex|reviewsonmywebsite/i;
    const found = listFiles('src', ['.astro', '.ts']).filter((file) => embed.test(readText(file)));
    expect(found.map(projectPath)).toEqual([]);
  });
});
