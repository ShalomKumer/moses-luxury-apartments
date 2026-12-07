import { describe, expect, it } from 'vitest';
import {
  foldStripPosition,
  nextStripPosition,
  STRIP_MAX_STEP_MS,
  STRIP_SPEED_PX_PER_S,
} from '@domain/photos/strip-scroll';

describe('nextStripPosition', () => {
  it('moves by the speed over the time that passed', () => {
    expect(nextStripPosition(100, 50, 5000, 40)).toBe(102);
    expect(nextStripPosition(0, 25, 5000, 40)).toBe(1);
  });

  it('keeps a fraction of a pixel (the strip draws it with a transform)', () => {
    expect(nextStripPosition(0, 16.7, 5000, 40)).toBeCloseTo(0.668, 3);
  });

  it('counts a late frame as no more than the longest step, so the row does not leap to catch up', () => {
    expect(nextStripPosition(100, 1000, 5000, 40)).toBe(100 + (40 * STRIP_MAX_STEP_MS) / 1000);
    expect(nextStripPosition(100, STRIP_MAX_STEP_MS, 5000, 40)).toBe(nextStripPosition(100, 5000, 5000, 40));
  });

  it('starts again from the start of the set when it reaches the end of it, keeping the extra', () => {
    expect(nextStripPosition(4999, 50, 5000, 40)).toBeCloseTo(1, 6);
    expect(nextStripPosition(4998, 50, 5000, 40)).toBeCloseTo(0, 6);
  });

  it('uses a calm default speed', () => {
    expect(STRIP_SPEED_PX_PER_S).toBeLessThanOrEqual(60);
    expect(nextStripPosition(0, 50, 5000)).toBe((STRIP_SPEED_PX_PER_S * 50) / 1000);
  });

  it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY])('does not move for a time of %s', (elapsed) => {
    expect(nextStripPosition(10, elapsed, 5000)).toBe(10);
  });

  it.each([0, -1, Number.NaN])('does not move for a loop width of %s', (width) => {
    expect(nextStripPosition(10, 1000, width)).toBe(10);
  });
});

describe('foldStripPosition', () => {
  it('leaves a place inside the set as it is', () => {
    expect(foldStripPosition(1200, 5000)).toBe(1200);
  });

  it('brings a place past the first set back into it', () => {
    expect(foldStripPosition(5300, 5000)).toBe(300);
    expect(foldStripPosition(10000, 5000)).toBe(0);
  });

  it('brings a place before the start to the end of the set', () => {
    expect(foldStripPosition(-200, 5000)).toBe(4800);
  });

  it('changes nothing for a loop with no width', () => {
    expect(foldStripPosition(300, 0)).toBe(300);
  });
});
