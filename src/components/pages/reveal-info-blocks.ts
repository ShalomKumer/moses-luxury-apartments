/**
 * Lets each block of an info page's text (a paragraph, a heading, a list) rise into place when scrolled to, as "about us" does
 * on the home page (the user, 2026-12-03). Every block is its own small target for the watcher: a whole page's text, taller
 * than the window, could never be a quarter on screen at once and would stay hidden. The closing line joins them. The owners'
 * form block does not rise: a form that moves 2.5rem between the press and the release of a click loses the click. A page with no script, or a visitor who asks for less motion, sees everything at once (reveal-on-scroll.ts).
 */
import { initRevealOnScroll } from '../home/reveal-on-scroll';

/** The blocks that rise: the direct children of the text column, and the page's closing line. */
const BLOCKS = '.info-body .legal__text > *, .info-body .closing';

/** Marks the blocks of the page and starts the rise; does nothing on a page without them. */
export function revealInfoBlocks(root: Document = document): void {
  root.querySelectorAll<HTMLElement>(BLOCKS).forEach((block) => {
    // the text column's own wrapper holds the blocks, so it is not one of them
    if (block.classList.contains('legal')) return;
    block.setAttribute('data-reveal', '');
  });
  initRevealOnScroll(root);
}
