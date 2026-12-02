import { describe, expect, it } from 'vitest';
import {
  canMove,
  mayAutoplay,
  stepStart,
  STEP_MS,
  swipeDirection,
  SWIPE_MIN_PX,
  windowIndexes,
  STRIP_SIZE,
} from '@domain/photos/carousel-window';

describe('windowIndexes', () => {
  it('shows three small photos, starting at the place given', () => {
    expect(windowIndexes(10, 0)).toEqual([0, 1, 2]);
    expect(windowIndexes(10, 5)).toEqual([5, 6, 7]);
  });

  it('wraps from the end back to the start', () => {
    expect(windowIndexes(10, 8)).toEqual([8, 9, 0]);
    expect(windowIndexes(10, 9)).toEqual([9, 0, 1]);
  });

  it('shows every small photo of an apartment with three or fewer, never one twice', () => {
    expect(windowIndexes(3, 0)).toEqual([0, 1, 2]);
    expect(windowIndexes(2, 1)).toEqual([1, 0]);
    expect(windowIndexes(1, 0)).toEqual([0]);
  });

  it('shows nothing for no photos', () => {
    expect(windowIndexes(0, 0)).toEqual([]);
  });

  it('reads a start outside the list as its place on the circle', () => {
    expect(windowIndexes(10, 12)).toEqual([2, 3, 4]);
    expect(windowIndexes(10, -1)).toEqual([9, 0, 1]);
  });

  it('takes the size of the window from the caller', () => {
    expect(STRIP_SIZE).toBe(3);
    expect(windowIndexes(10, 0, 2)).toEqual([0, 1]);
  });
});

describe('stepStart', () => {
  it('moves one photo forward or back', () => {
    expect(stepStart(10, 3, 1)).toBe(4);
    expect(stepStart(10, 3, -1)).toBe(2);
  });

  it('goes round at both ends', () => {
    expect(stepStart(10, 9, 1)).toBe(0);
    expect(stepStart(10, 0, -1)).toBe(9);
  });

  it('stays at 0 when there is nothing to go round', () => {
    expect(stepStart(1, 0, 1)).toBe(0);
    expect(stepStart(0, 0, -1)).toBe(0);
  });
});

describe('canMove', () => {
  it('moves only when there are small photos beyond the ones shown', () => {
    expect(canMove(4)).toBe(true);
    expect(canMove(3)).toBe(false);
    expect(canMove(1)).toBe(false);
    expect(canMove(0)).toBe(false);
  });
});

describe('mayAutoplay', () => {
  it('moves by itself only when the visitor asked for neither less motion nor less data', () => {
    expect(mayAutoplay({ reducedMotion: false, saveData: false })).toBe(true);
    expect(mayAutoplay({ reducedMotion: true, saveData: false })).toBe(false);
    expect(mayAutoplay({ reducedMotion: false, saveData: true })).toBe(false);
    expect(mayAutoplay({ reducedMotion: true, saveData: true })).toBe(false);
  });

  it('changes every two seconds', () => {
    expect(STEP_MS).toBe(2000);
  });
});

describe('swipeDirection', () => {
  it('dragging toward the start of the line shows the next photos, in left-to-right text', () => {
    expect(swipeDirection(-80, 5, false)).toBe(1);
    expect(swipeDirection(80, 5, false)).toBe(-1);
  });

  it('is the other way round in right-to-left text', () => {
    expect(swipeDirection(80, 5, true)).toBe(1);
    expect(swipeDirection(-80, 5, true)).toBe(-1);
  });

  it('is no swipe when short, or when the page is being scrolled', () => {
    expect(swipeDirection(-SWIPE_MIN_PX + 1, 0, false)).toBeNull();
    expect(swipeDirection(-60, 70, false)).toBeNull();
    expect(swipeDirection(0, 0, false)).toBeNull();
  });
});
