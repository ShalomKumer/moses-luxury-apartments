/**
 * The slow, continuous movement of the home page's photo strip (the user, 2026-12-06): the row of photos drifts toward its end at a
 * calm pace and goes round for ever, like a carousel, with no wait between photos. It works on the row's own scroll position, so a
 * finger, the wheel and the keyboard still move it; it goes on under the mouse (the user, 2026-12-06: it must not stop there), and
 * stands still only while the keyboard is on it, while a finger is on it, while it is off screen or the tab is hidden, and never starts when the visitor asked for less motion or less data. The
 * page holds each photo once: this script adds a second, hidden copy of the set after the first so the loop has no seam, and
 * the copy loads the same files, which the browser already has.
 */
import { mayAutoplay } from '@domain/photos/carousel-window';
import { foldStripPosition, nextStripPosition } from '@domain/photos/strip-scroll';

/** The saved-data hint some browsers give (not in the standard types). */
interface ConnectionHint {
  connection?: { saveData?: boolean };
}

/** Adds the hidden second set of photos after the first, and returns the width of one set. */
function addSecondSet(track: HTMLElement): number {
  const list = track.querySelector<HTMLElement>('ul');
  if (!list) return 0;
  const set = [...list.children] as HTMLElement[];
  for (const item of set) {
    const copy = item.cloneNode(true) as HTMLElement;
    copy.setAttribute('aria-hidden', 'true');
    copy.dataset.stripCopy = '';
    list.append(copy);
  }
  return list.scrollWidth / 2;
}

/** Starts the movement of the strip, if there is one on the page and the visitor allows motion. */
export function initPhotoStrip(): void {
  const track = document.querySelector<HTMLElement>('[data-photo-strip]');
  if (!track) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = (navigator as Navigator & ConnectionHint).connection?.saveData === true;
  if (!mayAutoplay({ reducedMotion: calm, saveData })) return;

  const rtl = getComputedStyle(track).direction === 'rtl';
  // the browser counts the scroll of a right-to-left row from 0 downward (to the left): "toward the end" is -1 there
  const sign = rtl ? -1 : 1;
  let loopWidth = addSecondSet(track);
  if (loopWidth <= 0) return;

  const list = track.querySelector<HTMLElement>('ul')!;
  let position = Math.abs(track.scrollLeft);
  let last = 0;
  let frame = 0;
  const holds = { focus: false, touch: false, hidden: false, away: true };
  const mayRun = () => !Object.values(holds).some(Boolean);

  const step = (now: number): void => {
    frame = 0;
    if (!mayRun()) return;
    // the visitor scrolled by hand since the last step: go on from where the row is now
    const actual = Math.abs(track.scrollLeft);
    if (Math.abs(actual - Math.floor(position)) > 2) position = foldStripPosition(actual, loopWidth);
    position = nextStripPosition(position, last === 0 ? 0 : now - last, loopWidth);
    last = now;
    // a row can only scroll by whole pixels, and at 40 px a second (44 now) that is a pixel in one frame and none in the next, which looks
    // like a stutter (measured: a third of the frames stood still): the whole pixels go to the scroll, the rest of a pixel to a
    // transform, which is drawn exactly, so the picture moves a little every frame
    const whole = Math.floor(position);
    track.scrollLeft = sign * whole;
    list.style.transform = `translate3d(${-sign * (position - whole)}px, 0, 0)`;
    frame = requestAnimationFrame(step);
  };
  const refresh = (): void => {
    if (mayRun() && frame === 0) {
      last = 0;
      position = foldStripPosition(Math.abs(track.scrollLeft), loopWidth);
      frame = requestAnimationFrame(step);
    }
    if (!mayRun() && frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
  const hold = (reason: keyof typeof holds, on: boolean): void => {
    holds[reason] = on;
    refresh();
  };

  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') hold('touch', true);
  });
  for (const end of ['pointerup', 'pointercancel'] as const) {
    track.addEventListener(end, () => hold('touch', false));
  }
  // a keyboard on the row holds it; one only clicked with a mouse does not
  track.addEventListener('focusin', (event) => hold('focus', (event.target as Element).matches(':focus-visible')));
  track.addEventListener('focusout', () => hold('focus', false));
  document.addEventListener('visibilitychange', () => hold('hidden', document.visibilityState !== 'visible'));
  new IntersectionObserver((entries) => hold('away', !entries.some((entry) => entry.isIntersecting))).observe(track);
  // the width of a set changes when the photos are drawn and when the window changes size (the photos' height follows the width):
  // measure again then, or the loop would jump at its seam
  const measure = (): void => {
    loopWidth = list.scrollWidth / 2 || loopWidth;
  };
  window.addEventListener('load', measure);
  new ResizeObserver(measure).observe(track);
  holds.hidden = document.visibilityState !== 'visible';
}
