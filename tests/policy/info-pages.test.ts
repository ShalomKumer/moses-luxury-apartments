// The "about", "Safed" and property management pages (the user's texts of 2026-11-29): each exists in both languages, and
// no English page carries Hebrew text. The English Safed text arrived with an assistant's notes in Hebrew around it,
// which are not the site's text.
import { describe, expect, it } from 'vitest';
import { listFiles, projectPath, readText } from './helpers/source-files';

const SLUGS = ['about', 'property-management', 'safed'];

/** The page files of one language, as their slugs. */
function slugsOf(language: 'he' | 'en'): string[] {
  return listFiles(`src/content/pages/${language}`, ['.md'])
    .map((file) => projectPath(file).split('/').pop()!.replace('.md', ''))
    .sort();
}

describe('the info pages', () => {
  it.each(['he', 'en'] as const)('every page exists in %s', (language) => {
    expect(slugsOf(language)).toEqual(SLUGS);
  });

  it('no English page carries Hebrew letters', () => {
    const offenders = listFiles('src/content/pages/en', ['.md'])
      .filter((file) => /[֐-׿]/.test(readText(file)))
      .map(projectPath);
    expect(offenders).toEqual([]);
  });
});
