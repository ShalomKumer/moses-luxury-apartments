/** How far the strip moves each second, in pixels: a calm pace (the user, 2026-12-06: 40, then a tenth faster, 44, after the strip moved smoothly). */
export const STRIP_SPEED_PX_PER_S = 44;

/** The longest time one step counts, in milliseconds: after a late frame (a busy page, a picture being drawn) the row goes on from where it was at its own pace instead of leaping to catch up. */
export const STRIP_MAX_STEP_MS = 50;

/**
 * The next place of the strip's slow movement. `position` and the result count how far the row has moved toward its end, from 0
 * up to `loopWidth`, the width of one whole set of photos: past it the row is shown again from the start, which looks the same
 * because the page holds a second copy of the set after the first. A step that is not a time, or a loop with no width, changes nothing.
 * @param position how far the row is now, in pixels
 * @param elapsedMs the time since the last step, in milliseconds (at most `STRIP_MAX_STEP_MS` of it counts)
 * @param loopWidth the width of one set of photos, in pixels
 * @param speed pixels a second
 */
export function nextStripPosition(
  position: number,
  elapsedMs: number,
  loopWidth: number,
  speed: number = STRIP_SPEED_PX_PER_S,
): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0 || !Number.isFinite(loopWidth) || loopWidth <= 0) return position;
  const moved = position + (speed * Math.min(elapsedMs, STRIP_MAX_STEP_MS)) / 1000;
  return moved >= loopWidth ? moved % loopWidth : moved;
}

/**
 * Brings a place of the row (how far it is scrolled, in pixels, never negative) back into one set: after the visitor scrolls past
 * the first set by hand, the row continues from the same picture in the first set.
 */
export function foldStripPosition(position: number, loopWidth: number): number {
  if (!Number.isFinite(position) || !Number.isFinite(loopWidth) || loopWidth <= 0) return position;
  const folded = position % loopWidth;
  return folded < 0 ? folded + loopWidth : folded;
}
