import { getCollection } from 'astro:content';

/**
 * Lists the address of every public page without a language: the home page, one page for each apartment file and one for each
 * Hebrew info and legal file (the English files are the same pages in the other language), and the reviews page when a review
 * exists. The 404 page is not listed: it is not a page to find. These are the same lists the page routes build from, so a
 * new apartment or text is in the sitemap at once.
 */
export async function listSitePaths(): Promise<string[]> {
  const cabins = await getCollection('cabins');
  const legal = (await getCollection('legal')).filter((page) => page.id.startsWith('he/'));
  const info = (await getCollection('pages')).filter((page) => page.id.startsWith('he/'));
  const texts = [...info, ...legal].map((page) => `/${page.id.split('/')[1]}`);
  const reviews = (await getCollection('reviews')).length > 0 ? ['/reviews'] : [];
  return ['/', '/apartments', ...cabins.map((cabin) => `/cabins/${cabin.id}`), ...texts, ...reviews];
}
