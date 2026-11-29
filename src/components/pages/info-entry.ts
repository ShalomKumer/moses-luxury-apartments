import { getEntry, type CollectionEntry } from 'astro:content';
import type { Locale } from '@i18n/locales';

/** The info page of one language; a missing file stops the build, so no route ships empty. */
export async function infoEntry(locale: Locale, slug: string): Promise<CollectionEntry<'pages'>> {
  const entry = await getEntry('pages', `${locale}/${slug}`);
  if (!entry) throw new Error(`No info page ${locale}/${slug} under src/content/pages.`);
  return entry;
}
