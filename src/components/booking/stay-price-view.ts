/** Writes the price of the stay under the date field and where the dates are chosen, from the request's data attributes. */
import { describeStayPrice, type StayPriceTexts, type UnitPrice } from '@domain/booking/stay-price';

/** The sentences the page wrote in its language; null when they are unreadable. */
function readTexts(root: HTMLElement): StayPriceTexts | null {
  try {
    return JSON.parse(root.dataset.priceTexts ?? '') as StayPriceTexts;
  } catch {
    return null;
  }
}

/**
 * The price of a night of the apartment the request is for: the chosen option's, or the page's own apartment when there
 * is no list to choose from. Null while "any apartment" is chosen.
 */
function unitPrice(root: HTMLElement, select: HTMLSelectElement | null): UnitPrice | null {
  const raw = select ? (select.value ? select.selectedOptions[0]?.dataset.price : undefined) : root.dataset.unitPrice;
  return raw ? { perNight: Number(raw), language: root.dataset.priceLanguage === 'en' ? 'en' : 'he' } : null;
}

/**
 * Returns the function that shows the price of a stay of so many nights (null while the stay has no two dates). A text
 * is written only when it changes, so typing in another field does not make a screen reader repeat the price. A page
 * without the price's parts gets a function that does nothing.
 */
export function readStayPrice(root: HTMLElement, select: HTMLSelectElement | null): (nights: number | null) => void {
  const box = root.querySelector<HTMLElement>('[data-stay-price]');
  const line = box?.querySelector<HTMLElement>('[data-stay-price-line]');
  const note = box?.querySelector<HTMLElement>('[data-stay-price-note]');
  // the second place of the price, at the top of the panel where the dates are chosen
  const panel = root.querySelector<HTMLElement>('[data-stay-price-panel]');
  const texts = readTexts(root);
  if (!box || !line || !note || !texts) return () => {};
  return (nights) => {
    const view = describeStayPrice(texts, nights, unitPrice(root, select));
    if (line.textContent !== view.line) line.textContent = view.line;
    if (note.textContent !== view.note) note.textContent = view.note;
    if (panel && panel.textContent !== view.panel) panel.textContent = view.panel;
    box.toggleAttribute('data-shown', view.line !== '');
  };
}
