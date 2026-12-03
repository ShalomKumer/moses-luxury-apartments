/**
 * Lets a block of text rise into place, for one second, when the visitor scrolls it into view (the user, 2026-12-02, for
 * the home page's "about us"; 2026-12-03 for the reviews and the info pages). The page starts the block hidden only after
 * this script has run (`data-reveal-ready` on the root), so a page without JavaScript, or one that asks for less motion,
 * always shows the text at once.
 */

/** How much of the block must be on screen before it rises. */
const VISIBLE_SHARE = 0.25;

/**
 * The observer reports every hundredth, so a block taller than the window (a phone held sideways, a page zoomed to 400%) is
 * still seen: a quarter of it can never be on screen there, but a quarter of the window can (WCAG 1.4.10).
 */
const THRESHOLDS = Array.from({ length: 101 }, (_, step) => step / 100);

/** True when enough of the block is on screen: a quarter of it, or a quarter of the window when the block is taller. */
function isSeenEnough(entry: IntersectionObserverEntry): boolean {
  if (!entry.isIntersecting) return false;
  const windowHeight = entry.rootBounds?.height ?? window.innerHeight;
  return entry.intersectionRatio >= VISIBLE_SHARE || entry.intersectionRect.height >= windowHeight * VISIBLE_SHARE;
}

/** True once the keyboard rule below has been set up: it is added once however many components call this. */
let keyboardReady = false;

/**
 * A block the keyboard reaches before the eye does (Tab or Shift+Tab to a link inside it) is shown at once, with no rise, and
 * the focused element is scrolled into place again: the browser had scrolled to the element where the hidden block drew it,
 * 2.5rem lower than where it ends, which would leave it under the floating bar (2.4.11). A press of the mouse or a finger
 * does nothing here: moving the target between the press and the release would lose the click.
 */
function showBlockAtFocus(root: Document): void {
  if (keyboardReady) return;
  keyboardReady = true;
  let pressing = false;
  root.addEventListener('pointerdown', () => (pressing = true), true);
  root.addEventListener('keydown', () => (pressing = false), true);
  root.addEventListener('focusin', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || pressing) return;
    const block = target.closest<HTMLElement>('[data-reveal]:not([data-revealed])');
    if (!block) return;
    block.style.transition = 'none';
    block.dataset.revealed = '';
    // reading the layout here applies the new state with no transition, before the inline style is taken off again
    target.scrollIntoView({ block: 'nearest' });
    block.style.removeProperty('transition');
  });
}

/** Starts the rise for each block marked `data-reveal`, once, the first time it is seen. */
export function initRevealOnScroll(root: Document = document): void {
  // a block is watched once, however many components call this
  const blocks = root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-reveal-watched])');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (blocks.length === 0 || calm || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!isSeenEnough(entry)) continue;
        (entry.target as HTMLElement).dataset.revealed = '';
        observer.unobserve(entry.target);
      }
    },
    { threshold: THRESHOLDS },
  );
  root.documentElement.dataset.revealReady = '';
  blocks.forEach((block) => {
    block.dataset.revealWatched = '';
    observer.observe(block);
  });
  showBlockAtFocus(root);
}
