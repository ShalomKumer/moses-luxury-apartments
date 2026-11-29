/**
 * Draws the top of the calendar's panel: the title (the nights, once both dates are chosen), the line under it (what to
 * pick next, or the stay's dates) and the two dates, each with its remove button; the one the next click sets is marked.
 */
import { formatDateKey } from '@domain/dates/format-date';
import type { Range } from '@domain/dates/range-selection';

/** The words the top of the panel shows. */
interface StayTexts {
  dialog: string;
  noDate: string;
  hintStart: string;
  hintEnd: string;
}

/** Writes the choice into the top of the panel (text only: nothing is ever written as HTML, S1). */
export function renderStay(
  parts: { title: HTMLElement; hint: HTMLElement; stay: HTMLElement },
  range: Range,
  nights: string | null,
  texts: StayTexts,
): void {
  parts.title.textContent = nights ?? texts.dialog;
  parts.hint.textContent = !range.start
    ? texts.hintStart
    : !range.end
      ? texts.hintEnd
      : `${formatDateKey(range.start)} – ${formatDateKey(range.end)}`;

  const next = !range.start ? 'start' : !range.end ? 'end' : null;
  for (const which of ['start', 'end'] as const) {
    const day = range[which];
    const box = parts.stay.querySelector<HTMLElement>(`[data-picker-end="${which}"]`);
    const value = parts.stay.querySelector<HTMLElement>(which === 'start' ? '[data-picker-in]' : '[data-picker-out]');
    const remove = parts.stay.querySelector<HTMLButtonElement>(`[data-picker-remove="${which}"]`);
    box?.toggleAttribute('data-active', next === which);
    if (value) value.textContent = day ? formatDateKey(day) : texts.noDate;
    if (remove) remove.hidden = !day;
  }
}
