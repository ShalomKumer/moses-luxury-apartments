import { describe, expect, it } from 'vitest';
import { isCarouselPhoto } from '@domain/photos/carousel-photo';

const photo = { thumb: '/photos/a-b/photo-01-320.webp' };

describe('isCarouselPhoto', () => {
  it('accepts a thumbnail of our own, with or without a side to keep', () => {
    expect(isCarouselPhoto(photo)).toBe(true);
    expect(isCarouselPhoto({ ...photo, keep: 'bottom-left' })).toBe(true);
  });

  it('refuses a file outside /photos, whatever else it holds', () => {
    expect(isCarouselPhoto({ thumb: 'https://elsewhere.example/a.webp' })).toBe(false);
    expect(isCarouselPhoto({ thumb: '//elsewhere.example/a-320.webp' })).toBe(false);
    expect(isCarouselPhoto({ thumb: 'javascript:alert(1)' })).toBe(false);
    expect(isCarouselPhoto({ thumb: '/photos/../secret-320.webp' })).toBe(false);
    expect(isCarouselPhoto({ thumb: '/photos/a/b-320.webp?x=1' })).toBe(false);
  });

  it('refuses what is not a photo at all', () => {
    expect(isCarouselPhoto(null)).toBe(false);
    expect(isCarouselPhoto('x')).toBe(false);
    expect(isCarouselPhoto({})).toBe(false);
    expect(isCarouselPhoto({ thumb: 5 })).toBe(false);
    expect(isCarouselPhoto({ ...photo, keep: 'top' })).toBe(false);
  });
});
