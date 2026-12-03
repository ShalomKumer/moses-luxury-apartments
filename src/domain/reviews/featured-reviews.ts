/** What the picking needs to know about a review: its place in the list and whether the owner chose it for the home page. */
export interface RankedReview {
  order: number;
  featured?: boolean;
}

/** How many reviews the home page shows (the user, 2026-12-03). */
export const FEATURED_COUNT = 3;

/** Puts the reviews in the order of their number; two with the same number keep the order they came in. */
export function sortReviews<T extends RankedReview>(reviews: readonly T[]): T[] {
  return [...reviews].sort((a, b) => a.order - b.order);
}

/**
 * Picks the reviews of the home page: only the ones the owner marked, in their order, at most `limit`. Nothing is added to
 * fill the row, so a site with no marked review shows no section at all, and a limit that is not a whole number of at least
 * one shows none (a mistake never shows more than was chosen).
 */
export function featuredReviews<T extends RankedReview>(reviews: readonly T[], limit: number = FEATURED_COUNT): T[] {
  if (!Number.isInteger(limit) || limit < 1) return [];
  return sortReviews(reviews)
    .filter((review) => review.featured === true)
    .slice(0, limit);
}
