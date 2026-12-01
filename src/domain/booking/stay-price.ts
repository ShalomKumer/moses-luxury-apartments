/**
 * The price of a stay, as the request shows it: the nights and their total (the nights times the price of a night, which
 * is not written out; the user, 2026-12-01), under the date field and again where the dates are chosen. It is an estimate
 * the page says is one (H1): it knows no season and no special date, and the number of guests does not change it. It
 * never enters the booking message.
 */
import { formatAmount } from '../apartments/price';
import { fillTemplate } from '../text/fill-template';

/** The sentences of one language. */
export interface StayPriceTexts {
  /** The line under the date field, with {nights} and {total}. */
  line: string;
  /** The line under the stay's dates where they are chosen, with {total}: the nights are the title there already. */
  inPanel: string;
  nightsOne: string;
  /** More than one night, with {count}. */
  nights: string;
  estimate: string;
  chooseUnit: string;
}

/** The price of one night of the chosen apartment, in the page's own currency. */
export interface UnitPrice {
  perNight: number;
  language: 'he' | 'en';
}

/** What is written: the two lines under the date field and the panel's one; all empty when there is nothing to say. */
export interface StayPriceView {
  line: string;
  note: string;
  panel: string;
}

const NOTHING: StayPriceView = { line: '', note: '', panel: '' };

/** True for a whole number above zero: the only kind of count and of price that is multiplied. */
function isWhole(value: number): boolean {
  return Number.isInteger(value) && value > 0;
}

/** The nights times the price of a night, or null when either one is missing or cannot be a figure. */
export function stayTotal(nights: number | null, perNight: number): number | null {
  return nights !== null && isWhole(nights) && isWhole(perNight) ? nights * perNight : null;
}

/**
 * What is written: nothing until the stay has its nights, a request to choose an apartment while none is chosen (`price`
 * is null), and otherwise the nights with their total, said to be an estimate.
 */
export function describeStayPrice(
  texts: StayPriceTexts,
  nights: number | null,
  price: UnitPrice | null,
): StayPriceView {
  if (nights === null) return NOTHING;
  if (!price) return { line: texts.chooseUnit, note: '', panel: texts.chooseUnit };
  const total = stayTotal(nights, price.perNight);
  if (total === null) return NOTHING;
  const amount = formatAmount(total, price.language);
  return {
    line: fillTemplate(texts.line, {
      nights: nights === 1 ? texts.nightsOne : fillTemplate(texts.nights, { count: nights }),
      total: amount,
    }),
    note: texts.estimate,
    panel: fillTemplate(texts.inPanel, { total: amount }),
  };
}
