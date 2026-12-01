import { describe, expect, it } from 'vitest';
import { describeStayPrice, stayTotal, type StayPriceTexts } from '@domain/booking/stay-price';
import { resolveStay } from '@domain/booking/stay-dates';

const texts: StayPriceTexts = {
  line: '{nights} – {total}',
  inPanel: '{total} · מחיר משוער',
  nightsOne: 'לילה אחד',
  nights: '{count} לילות',
  estimate: 'מחיר משוער',
  chooseUnit: 'בחרו דירה כדי לראות מחיר',
};

const price = { perNight: 5000, language: 'he' as const };

describe('the total of a stay', () => {
  it('is the number of nights times the price of a night', () => {
    expect(stayTotal(3, 5000)).toBe(15000);
    expect(stayTotal(1, 225)).toBe(225);
    expect(stayTotal(30, 750)).toBe(22500);
  });

  it.each([null, 0, -2, 1.5, Number.NaN])('is nothing for %s nights', (nights) => {
    expect(stayTotal(nights, 5000)).toBeNull();
  });

  it.each([0, -750, 12.5, Number.NaN, Number.POSITIVE_INFINITY])('is nothing for a price of %s', (bad) => {
    expect(stayTotal(3, bad)).toBeNull();
  });

  // Israel moves its clocks in late March and late October: a night is still one night
  it.each([
    ['2027-03-25', '2027-03-28', 3],
    ['2027-10-29', '2027-11-01', 3],
  ])('counts whole nights across a clock change, %s to %s', (from, to, nights) => {
    expect(resolveStay(from, to, '2027-01-01').nights).toBe(nights);
  });
});

describe('what is written under the dates', () => {
  it('is nothing while the stay has no two dates', () => {
    expect(describeStayPrice(texts, null, price)).toEqual({ line: '', note: '', panel: '' });
    expect(describeStayPrice(texts, null, null)).toEqual({ line: '', note: '', panel: '' });
  });

  it('is the nights and their total, with the note that it is an estimate', () => {
    expect(describeStayPrice(texts, 3, price)).toEqual({
      line: '3 לילות – 15,000 ₪',
      note: 'מחיר משוער',
      panel: '15,000 ₪ · מחיר משוער',
    });
  });

  it('has its own words for one night, and dollars in English', () => {
    expect(describeStayPrice(texts, 1, { perNight: 1500, language: 'en' }).line).toBe('לילה אחד – $1,500');
  });

  it('asks for an apartment when none is chosen, with no sum and no note', () => {
    const choose = 'בחרו דירה כדי לראות מחיר';
    expect(describeStayPrice(texts, 3, null)).toEqual({ line: choose, note: '', panel: choose });
  });

  it('shows no sum for a price that cannot be one', () => {
    const view = describeStayPrice(texts, 3, { perNight: Number.NaN, language: 'he' });
    expect(view).toEqual({ line: '', note: '', panel: '' });
  });
});
