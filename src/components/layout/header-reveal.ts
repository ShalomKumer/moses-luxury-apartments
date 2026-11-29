/**
 * Makes the top bar float and come back on the way up. Until this runs (and without JavaScript) the bar is an ordinary
 * part of the page. It marks the bar with `data-returning` and, while hidden, `data-hidden`; on the page it publishes
 * `--header-height` (a link's target then stops below the bar) and `--header-offset`, the room the bar takes at the top of
 * the window right now (what else sticks to the top moves down by it).
 *
 * A jump to a part of a page ("our apartments", "contact") scrolls down without the visitor scrolling, so the bar stays
 * through it (the user, 2026-11-29): from the link's click (or an address with `#`) until the page has been still for a
 * moment, nothing hides it. The next scroll down is the visitor's own, and hides it as always.
 */
import { nextHeader, type HeaderState } from '@domain/scroll/header-reveal';

/** How long the page must be still, in milliseconds, before a jump counts as over. */
const STILL_AFTER_JUMP = 300;

/** Whether a click goes to a part of the page that is open now. */
function isJumpOnThisPage(target: EventTarget | null): boolean {
  const link = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href]') : null;
  return link !== null && link.hash !== '' && link.pathname === window.location.pathname;
}

/** Starts the returning header; does nothing on a page without one. */
function setUpHeader(): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) return;
  const root = document.documentElement;
  header.dataset.returning = '';

  let state: HeaderState = { y: Math.max(window.scrollY, 0), hidden: false };
  let queued = false;
  /** Running while a jump to a part of the page is under way. */
  let jump: number | undefined;

  const show = (hidden: boolean) => {
    header.toggleAttribute('data-hidden', hidden);
    // the bar covers the top of the window only once the page has moved past it and it is shown
    const covers = !hidden && window.scrollY > 0;
    root.style.setProperty('--header-offset', covers ? `${header.offsetHeight}px` : '0px');
  };

  /** Holds the bar until the page has been still for a moment; every scroll of the jump starts the wait again. */
  const holdThroughJump = () => {
    window.clearTimeout(jump);
    jump = window.setTimeout(() => {
      jump = undefined;
    }, STILL_AFTER_JUMP);
    state = { y: Math.max(window.scrollY, 0), hidden: false };
    show(false);
  };

  const update = () => {
    queued = false;
    if (jump !== undefined) {
      holdThroughJump();
      return;
    }
    state = nextHeader(state, {
      y: window.scrollY,
      headerHeight: header.offsetHeight,
      maxY: root.scrollHeight - window.innerHeight,
    });
    // A bar that holds the keyboard's focus never leaves. Only the keyboard's: a closed drawer hands focus back to the
    // menu button after a tap too, and that must not pin the bar.
    if (header.querySelector(':focus-visible')) state = { ...state, hidden: false };
    show(state.hidden);
  };

  const schedule = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(update);
  };

  const measure = () => root.style.setProperty('--header-height', `${header.offsetHeight}px`);

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', () => {
    measure();
    schedule();
  });
  header.addEventListener('focusin', (event) => {
    if (!(event.target as Element).matches(':focus-visible')) return;
    state = { ...state, hidden: false };
    show(false);
  });

  document.addEventListener('click', (event) => {
    if (isJumpOnThisPage(event.target)) holdThroughJump();
  });
  window.addEventListener('hashchange', holdThroughJump);

  measure();
  update();
  // a page opened at a part of it (from another page) is scrolled there by the browser, now or once it has loaded
  if (window.location.hash) {
    holdThroughJump();
    window.addEventListener('load', holdThroughJump, { once: true });
  }
}

setUpHeader();
