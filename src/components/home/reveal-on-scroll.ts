/**
 * Lets a block of text rise into place, for one second, when the visitor scrolls it into view (the user, 2026-12-02, for
 * the home page's "about us"). The page starts the block hidden only after this script has run (`data-reveal-ready` on the
 * root), so a page without JavaScript, or one that asks for less motion, always shows the text at once.
 */

/** How much of the block must be on screen before it rises. */
const VISIBLE_SHARE = 0.25;

/** Starts the rise for each block marked `data-reveal`, once, the first time it is seen. */
export function initRevealOnScroll(root: Document = document): void {
  const blocks = root.querySelectorAll<HTMLElement>('[data-reveal]');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (blocks.length === 0 || calm || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.revealed = '';
        observer.unobserve(entry.target);
      }
    },
    { threshold: VISIBLE_SHARE },
  );
  root.documentElement.dataset.revealReady = '';
  blocks.forEach((block) => observer.observe(block));
}
