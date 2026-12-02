/**
 * Which pointers can really hover. A mouse or a pen can rest over a photo or a button; a finger cannot, and a touch screen
 * keeps `:hover` on whatever was touched last, so a photo tapped to open its page would come back (Back, bfcache) still
 * zoomed and dark. A media query cannot tell these apart on a laptop with a touch screen, which reports no hover at all
 * while its mouse works, so the page asks each pointer event for its type instead.
 */

/** True for a pointer that can hover (a mouse or a pen), false for a finger or anything unnamed. */
export function isHoverPointer(pointerType: string): boolean {
  return pointerType === 'mouse' || pointerType === 'pen';
}
