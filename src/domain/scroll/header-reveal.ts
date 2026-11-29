/**
 * Whether the top bar is hidden: it leaves while the visitor scrolls down and comes back as soon as they scroll up (the
 * user, 2026-11-29). Pure: the script that listens to the scroll only asks this.
 */

/** A move smaller than this, in pixels, changes nothing: a finger that rests on the screen trembles. */
export const SMALLEST_MOVE = 8;

/** The scroll height the last decision was made at, and what it decided. */
export interface HeaderState {
  y: number;
  hidden: boolean;
}

/** The page as the scroll finds it, in pixels. */
export interface ScrollPosition {
  /** How far the page is scrolled; a phone's rubber band reports less than 0 or more than `maxY`. */
  y: number;
  headerHeight: number;
  /** The furthest the page can scroll. */
  maxY: number;
}

/**
 * The next state. While the page is scrolled no further than the header's own height the header is shown. A small move is
 * kept for later by leaving the remembered height as it was, so a slow scroll still adds up.
 */
export function nextHeader(previous: HeaderState, { y, headerHeight, maxY }: ScrollPosition): HeaderState {
  const at = Math.min(Math.max(y, 0), Math.max(maxY, 0));
  if (at <= headerHeight) return { y: at, hidden: false };
  const move = at - previous.y;
  if (Math.abs(move) < SMALLEST_MOVE) return previous;
  return { y: at, hidden: move > 0 };
}
