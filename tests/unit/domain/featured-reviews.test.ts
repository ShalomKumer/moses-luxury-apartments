import { describe, expect, it } from 'vitest';
import { FEATURED_COUNT, featuredReviews, sortReviews } from '@domain/reviews/featured-reviews';

/** A review with just what the picking reads. */
const review = (id: string, order: number, featured?: true) => ({ id, order, featured });

describe('sortReviews', () => {
  it('puts the reviews in the order of their number', () => {
    const sorted = sortReviews([review('c', 3), review('a', 1), review('b', 2)]);
    expect(sorted.map((item) => item.id)).toEqual(['a', 'b', 'c']);
  });

  it('keeps the given order for two reviews with the same number', () => {
    const sorted = sortReviews([review('x', 1), review('y', 1)]);
    expect(sorted.map((item) => item.id)).toEqual(['x', 'y']);
  });

  it('does not change the list it was given', () => {
    const given = [review('b', 2), review('a', 1)];
    sortReviews(given);
    expect(given.map((item) => item.id)).toEqual(['b', 'a']);
  });

  it('gives an empty list for an empty list', () => {
    expect(sortReviews([])).toEqual([]);
  });
});

describe('featuredReviews', () => {
  it('shows three by default', () => {
    expect(FEATURED_COUNT).toBe(3);
  });

  it('takes only the ones marked, in their order', () => {
    const picked = featuredReviews([review('d', 4), review('b', 2, true), review('a', 1, true), review('c', 3)]);
    expect(picked.map((item) => item.id)).toEqual(['a', 'b']);
  });

  it('never shows more than the limit, even when more are marked', () => {
    const marked = [1, 2, 3, 4, 5].map((n) => review(`r${n}`, n, true));
    expect(featuredReviews(marked).map((item) => item.id)).toEqual(['r1', 'r2', 'r3']);
    expect(featuredReviews(marked, 2).map((item) => item.id)).toEqual(['r1', 'r2']);
  });

  it('shows none when none is marked: the site never fills the row on its own', () => {
    expect(featuredReviews([review('a', 1), review('b', 2)])).toEqual([]);
  });

  it('shows none for an empty list', () => {
    expect(featuredReviews([])).toEqual([]);
  });

  it('shows none when the limit is not a whole number of at least one', () => {
    const marked = [review('a', 1, true)];
    expect(featuredReviews(marked, 0)).toEqual([]);
    expect(featuredReviews(marked, -2)).toEqual([]);
    expect(featuredReviews(marked, Number.NaN)).toEqual([]);
  });
});
