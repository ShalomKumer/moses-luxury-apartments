/**
 * Puts the calendar's panel under the date field on a wide screen, lined up with the side of the field the language starts
 * on and kept inside the window. When there is no room under the field the page is scrolled up first, as far as the field
 * can go. A phone's sheet is placed by CSS alone. The position is set through the element's style object, which the
 * content security policy allows (no style attribute is written in the markup, S10).
 */

/** The room between the field and the panel, and between the panel and the window's edge, in pixels. */
const GAP = 8;

/** Places (or, on a phone, releases) the open panel. */
export function placeUnderField(
  dialog: HTMLElement,
  field: HTMLElement,
  { wide, rtl }: { wide: boolean; rtl: boolean },
): void {
  for (const property of ['margin', 'inset', 'top', 'left', 'max-height']) dialog.style.removeProperty(property);
  if (!wide) return;

  const height = dialog.offsetHeight;
  const below = () => window.innerHeight - field.getBoundingClientRect().bottom - 2 * GAP;
  if (below() < height) {
    const canRise = field.getBoundingClientRect().top - GAP;
    window.scrollBy({ top: Math.min(height - below(), canRise), behavior: 'instant' });
  }

  const box = field.getBoundingClientRect();
  const width = dialog.offsetWidth;
  const room = document.documentElement.clientWidth;
  const aligned = rtl ? box.right - width : box.left;
  const left = Math.min(Math.max(aligned, GAP), Math.max(room - width - GAP, GAP));
  const top = box.bottom + GAP;

  dialog.style.margin = '0';
  dialog.style.inset = 'auto';
  dialog.style.top = `${top}px`;
  dialog.style.left = `${left}px`;
  // a window too low for the whole panel: it scrolls inside itself
  dialog.style.maxHeight = `${Math.max(window.innerHeight - top - GAP, 0)}px`;
}
