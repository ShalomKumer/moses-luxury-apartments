import type { Page } from '@playwright/test';

/** What the page reports about the element that has focus. */
interface FocusReport {
  /** True once focus has left the page's elements (it reached the end of the tab order). */
  done: boolean;
  /** A short description of the element, for the failure message. */
  label: string;
  /** True when the middle of none of the element's lines is reached by it: covered by another element or off-window. */
  covered: boolean;
}

/** Runs in the page: what has focus, and whether its middle is reached or covered. */
function readFocus(): FocusReport {
  const element = document.activeElement;
  if (!element || element === document.body || element === document.documentElement) {
    return { done: true, label: '', covered: false };
  }
  // A link that wraps onto two lines has one rectangle per line; its bounding box can be mostly empty space, so
  // each line's own middle is tried, and the link counts as visible when any one of them is reached.
  const reached = [...element.getClientRects()].some((box) => {
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    if (box.width === 0 || box.height === 0 || x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) {
      return false;
    }
    const top = document.elementFromPoint(x, y);
    return top !== null && (element === top || element.contains(top));
  });
  const label = `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''} "${(element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 40)}"`;
  return { done: false, label, covered: !reached };
}

/**
 * Waits until the page is still: the scroll position unchanged for six frames in a row (a smooth scroll is over; at most
 * three seconds), then every running animation of up to three seconds finished (a slow decorative one is not waited out).
 */
async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const deadline = performance.now() + 3000;
    let last = Number.NaN;
    for (let still = 0; still < 6 && performance.now() < deadline;) {
      await frame();
      still = window.scrollY === last ? still + 1 : 0;
      last = window.scrollY;
    }
    // an animation that lasts longer than the wait for the scroll (the opening photo's 24-second drift, a decoration) is not a state
    // to wait out: a page that draws a slow motion is still at rest
    const shortOnes = document.getAnimations().filter((animation) => {
      const end = animation.effect?.getComputedTiming().endTime;
      return typeof end === 'number' && end <= 3000;
    });
    await Promise.all(shortOnes.map((animation) => animation.finished.catch(() => undefined)));
  });
}

/**
 * Presses Tab through the whole page and returns the focusable elements whose middle is hidden behind something else
 * (WCAG 2.2, success criterion 2.4.11, focus not obscured). A sticky header or a cookie bar that covers the focused
 * link fails here. The browser scrolls a focused element into view, so a covered one is covered by the page's own
 * content, not by the scroll position. With `Shift+Tab` it walks the page backwards, the way up on which the floating top
 * bar comes back; there each step first lets the page come to rest. On the way down a step waits only when something
 * looks covered, and is judged again once the smooth scroll and the bar's slide are over.
 */
export async function obscuredFocus(page: Page, key: 'Tab' | 'Shift+Tab' = 'Tab'): Promise<string[]> {
  const limit = (await page.locator('a[href], button, input, select, textarea, summary, [tabindex]').count()) + 2;
  const found: string[] = [];
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  for (let step = 0; step < limit; step += 1) {
    await page.keyboard.press(key);
    if (key === 'Shift+Tab') await settle(page);
    let report = await page.evaluate(readFocus);
    if (report.covered) {
      // what is judged is where focus ends up, not a frame of the scroll or of the bar's slide on the way there
      await settle(page);
      report = await page.evaluate(readFocus);
    }
    if (report.done) break;
    if (report.covered) found.push(report.label);
  }
  return [...new Set(found)];
}
