/**
 * How many small photos a row shows under its main one (the user, 2026-12-02). The main photo never changes: only these move,
 * going round through the apartment's other photos.
 */
export const STRIP_SIZE = 3;

/** A whole number on the circle of `count` places, however far outside it `value` is. */
function onCircle(count: number, value: number): number {
  return ((Math.floor(value) % count) + count) % count;
}

/**
 * The small photos a row shows when the first of them is `start`: it and the ones after it, round the end of the list.
 * An apartment with `size` other photos or fewer shows each once, in order, so the same photo is never drawn twice.
 */
export function windowIndexes(count: number, start: number, size: number = STRIP_SIZE): number[] {
  if (count <= 0) return [];
  const first = onCircle(count, start);
  return Array.from({ length: Math.min(count, size) }, (_, offset) => (first + offset) % count);
}

/** The first small photo after a move of one place: forward (1) or back (-1), going round at both ends. */
export function stepStart(count: number, start: number, direction: 1 | -1): number {
  if (count <= 1) return 0;
  return onCircle(count, start + direction);
}

/** Whether there is anything to move to: small photos beyond the ones shown. */
export function canMove(count: number, size: number = STRIP_SIZE): boolean {
  return count > size;
}

/** How often a row moves on by itself: every two seconds (the user, 2026-12-02: "1 to 2 seconds"). */
export const STEP_MS = 2000;

/** A drag shorter than this many pixels is a press, not a swipe. */
export const SWIPE_MIN_PX = 40;

/** What the visitor's device asks for: less movement, or less data. */
export interface MotionPrefs {
  reducedMotion: boolean;
  saveData: boolean;
}

/**
 * Whether a row may change its photos by itself. Never when the visitor asked for less motion (2.3.3, 2.2.2) or for
 * less data (the next photos are fetched as it moves); the arrows still work then.
 */
export function mayAutoplay(prefs: MotionPrefs): boolean {
  return !prefs.reducedMotion && !prefs.saveData;
}

/**
 * Which way a drag asks to go: 1 for the next photos, -1 for the previous ones. Dragging the photos toward the start of the
 * line (left in left-to-right text, right in right-to-left text) shows the next ones. A drag that is short, or more up and
 * down than sideways (the page being scrolled), is no swipe.
 */
export function swipeDirection(dx: number, dy: number, rtl: boolean): 1 | -1 | null {
  if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return null;
  const towardStart = rtl ? dx > 0 : dx < 0;
  return towardStart ? 1 : -1;
}
