import { describe, expect, it } from 'vitest';
import { pickStripPhotos } from '@domain/photos/strip-photos';

const photo = (src: string) => ({ src });
const PHOTOS: Record<string, { src: string }[]> = {
  a: [photo('a1'), photo('a2'), photo('a3')],
  b: [photo('b1'), photo('b2')],
};
const photosOf = (cabin: string) => PHOTOS[cabin];

describe('pickStripPhotos', () => {
  it('gives the photos the list names, counted from one, in the list’s order', () => {
    expect(
      pickStripPhotos(
        [
          { cabin: 'b', photo: 2, file: 'b2' },
          { cabin: 'a', photo: 1, file: 'a1' },
          { cabin: 'a', photo: 3, file: 'a3' },
        ],
        photosOf,
      ).map((found) => found.src),
    ).toEqual(['b2', 'a1', 'a3']);
  });

  it('gives nothing for an empty list', () => {
    expect(pickStripPhotos([], photosOf)).toEqual([]);
  });

  it('stops on an apartment that does not exist, naming it', () => {
    expect(() => pickStripPhotos([{ cabin: 'zzz', photo: 1, file: 'x' }], photosOf)).toThrow(/"zzz"/);
  });

  it('stops when a place now holds another file than the list expects, naming both', () => {
    expect(() => pickStripPhotos([{ cabin: 'a', photo: 2, file: 'a1' }], photosOf)).toThrow(/is now a2, not a1/);
  });

  it.each([0, -1, 4, 1.5, Number.NaN])('stops on the number %s, naming the apartment and its photo count', (photo) => {
    expect(() => pickStripPhotos([{ cabin: 'a', photo, file: 'a1' }], photosOf)).toThrow(/"a".*3 photos/);
  });
});
