/**
 * Opens every fold of the apartments (`details.more`) when the address asks for all of them: `#all-cabins`. No link of the site
 * uses it since 2026-12-06 (the "All apartments" links lead to `/apartments`), and the home page has no anchor of that name
 * now; it stays for an old link to an apartment page's folds. Without JavaScript the list simply arrives closed. It reads the address and changes nothing stored. The plain `#cabins` address leaves the fold as it is.
 */
const ALL_APARTMENTS = '#all-cabins';

/** Opens the folds now if the address asks, and again whenever the address changes to ask. */
export function openFoldsOnRequest(): void {
  const open = (): void => {
    if (location.hash !== ALL_APARTMENTS) return;
    for (const fold of document.querySelectorAll<HTMLDetailsElement>('details.more')) fold.open = true;
  };
  open();
  window.addEventListener('hashchange', open);
}
