import { describe, expect, it } from 'vitest';
import { nextHeader, SMALLEST_MOVE, type HeaderState } from '@domain/scroll/header-reveal';

const HEADER = 80;
const MAX = 3000;

/** The state after a run of scroll positions, starting at the top with the header shown. */
function after(...positions: number[]): HeaderState {
  return positions.reduce<HeaderState>((state, y) => nextHeader(state, { y, headerHeight: HEADER, maxY: MAX }), {
    y: 0,
    hidden: false,
  });
}

describe('the returning header', () => {
  it('stays at the top of the page while the scroll is within its own height', () => {
    expect(after(40).hidden).toBe(false);
    expect(after(HEADER).hidden).toBe(false);
  });

  it('hides on the way down', () => {
    expect(after(600).hidden).toBe(true);
  });

  it('comes back on the way up, far from the top', () => {
    expect(after(1200, 1100).hidden).toBe(false);
  });

  it('hides again when the way turns down', () => {
    expect(after(1200, 1100, 1300).hidden).toBe(true);
  });

  it('is shown back at the top', () => {
    expect(after(1200, 0).hidden).toBe(false);
  });

  it('ignores a tremble smaller than the smallest move, either way', () => {
    expect(after(1200, 1200 - (SMALLEST_MOVE - 1)).hidden).toBe(true);
    expect(after(1200, 1100, 1100 + (SMALLEST_MOVE - 1)).hidden).toBe(false);
  });

  it('adds up a slow scroll made of small moves', () => {
    const slow = [1199, 1198, 1197, 1196, 1195, 1194, 1193, 1192, 1191, 1190];
    expect(after(1200, ...slow).hidden).toBe(false);
  });

  it('does not take the bounce past the end of the page for a scroll up', () => {
    expect(after(MAX, MAX + 90, MAX).hidden).toBe(true);
  });

  it('treats the bounce above the top as the top', () => {
    expect(after(1200, -60)).toEqual({ y: 0, hidden: false });
  });

  it('keeps the header shown on a page too short to scroll', () => {
    expect(nextHeader({ y: 0, hidden: false }, { y: 20, headerHeight: HEADER, maxY: 0 }).hidden).toBe(false);
  });
});
