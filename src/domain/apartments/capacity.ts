/**
 * What an apartment holds, as one line shows it: the guests it takes, its bedrooms and its bathrooms, each in the words
 * of the page's language. Pure: the numbers and the words are handed in.
 */

import { fillTemplate } from '../text/fill-template';

export type CapacityKind = 'guests' | 'bedrooms' | 'bathrooms';

/** The order the line shows them in. */
const ORDER: readonly CapacityKind[] = ['guests', 'bedrooms', 'bathrooms'];

/** The words for one of a kind, and for more, with {count}. */
export interface CountTexts {
  one: string;
  many: string;
}

export type CapacityTexts = Record<CapacityKind, CountTexts>;

/** One item of the line. */
export interface CapacityItem {
  kind: CapacityKind;
  label: string;
}

/** The items of the line, in order. A count that is not a whole number above zero is left out, never written. */
export function describeCapacity(counts: Record<CapacityKind, number>, texts: CapacityTexts): CapacityItem[] {
  return ORDER.flatMap((kind) => {
    const count = counts[kind];
    if (!Number.isInteger(count) || count <= 0) return [];
    const label = count === 1 ? texts[kind].one : fillTemplate(texts[kind].many, { count });
    return [{ kind, label }];
  });
}
