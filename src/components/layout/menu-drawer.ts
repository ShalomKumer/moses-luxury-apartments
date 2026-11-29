/**
 * The phone's side menu: a modal <dialog>. The browser keeps focus inside it, closes it on Esc and gives focus back to the
 * button; this adds the open button, the close button, a click beside the panel, closing before a link is followed (a link
 * to a part of the same page would otherwise leave the panel over it) and closing when the window becomes wide.
 */

import { closeOnOutsideClick } from '../ui/close-on-outside-click';

/** The width from which the header shows the links in a row: the same as the media query of SiteHeader.astro. */
const WIDE = '(min-width: 64rem)';

/** Connects the menu button to the drawer; does nothing on a page that has neither. */
function setUpMenu(): void {
  const dialog = document.querySelector<HTMLDialogElement>('dialog[data-menu]');
  const opener = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  if (!dialog || !opener) return;

  opener.addEventListener('click', () => {
    dialog.showModal();
    opener.setAttribute('aria-expanded', 'true');
  });
  dialog.addEventListener('close', () => opener.setAttribute('aria-expanded', 'false'));

  closeOnOutsideClick(dialog);
  dialog.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a, [data-menu-close]')) dialog.close();
  });

  window.matchMedia(WIDE).addEventListener('change', (event) => {
    if (event.matches) dialog.close();
  });
}

setUpMenu();
