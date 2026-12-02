/**
 * The hover look of a row's main photo and of the strip's arrows, drawn for a mouse or a pen only. It is not `:hover` and not a
 * hover media query: a touch screen keeps `:hover` on the last thing touched (a photo tapped to open its page would come back
 * zoomed and dark), and a laptop with a touch screen can report no hover at all while its mouse works. Each pointer event says
 * what kind of pointer it is, so the element that a mouse or a pen is over gets `data-mouse-hover`, and the styles ask for that.
 */
import { isHoverPointer } from '@domain/pointer/hover-pointer';

/** What can show the hover look: a row's main photo and the two arrows over the small photos. */
const TARGETS = '.row__media-link .row__picture, .row__arrow';
const MARK = 'data-mouse-hover';

/** Takes the mark off everything that has it. */
function clearAll(root: Document): void {
  root.querySelectorAll(`[${MARK}]`).forEach((element) => element.removeAttribute(MARK));
}

/** The target a pointer event is on, or null when it is on something else. */
function targetOf(event: Event): Element | null {
  return event.target instanceof Element ? event.target.closest(TARGETS) : null;
}

/** Starts marking what a mouse or a pen is over, for every row of the page, including arrows drawn later. */
export function initMouseHover(root: Document = document): void {
  root.addEventListener('pointerover', (event) => {
    if (!isHoverPointer(event.pointerType)) return;
    targetOf(event)?.setAttribute(MARK, '');
  });
  root.addEventListener('pointerout', (event) => {
    const target = targetOf(event);
    // moving between a target's own children is still being over it
    if (target && !(event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) {
      target.removeAttribute(MARK);
    }
  });
  // a finger on a laptop that also has a mouse, a page put away and brought back, or a lost pointer: nothing stays marked
  root.addEventListener('pointerdown', (event) => {
    if (!isHoverPointer(event.pointerType)) clearAll(root);
  });
  root.addEventListener('pointercancel', () => clearAll(root));
  window.addEventListener('pagehide', () => clearAll(root));
  window.addEventListener('pageshow', () => clearAll(root));
}
