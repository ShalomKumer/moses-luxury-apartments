/**
 * The price of a night as the page shows it. The owner gives two figures, shekels and US dollars: each language shows its
 * own, and nothing is converted from one to the other.
 */

/** The owner's two figures for one night, whole units. */
export interface NightPrice {
  ils: number;
  usd: number;
}

/** Writes a whole number with a comma between the thousands; throws on anything that cannot be a price. */
function grouped(amount: number): string {
  if (!Number.isInteger(amount) || amount <= 0) throw new RangeError(`not a price: ${amount}`);
  return String(amount).replace(/\B(?=(\d{3})+$)/g, ',');
}

/** A figure with its language's currency sign: "5,000 ₪" in Hebrew, "$1,500" in English. */
export function formatAmount(amount: number, language: 'he' | 'en'): string {
  return language === 'he' ? `${grouped(amount)} ₪` : `$${grouped(amount)}`;
}

/** The price of a night in the language's own currency, from its own figure. */
export function formatNightPrice(price: NightPrice, language: 'he' | 'en'): string {
  return formatAmount(language === 'he' ? price.ils : price.usd, language);
}
