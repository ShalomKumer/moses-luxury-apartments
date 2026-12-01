import { describe, expect, it } from 'vitest';
import { formatNightPrice } from '@domain/apartments/price';

const price = { ils: 5000, usd: 1500 };

describe('the price of a night', () => {
  it('is in shekels in Hebrew, the sign after the number', () => {
    expect(formatNightPrice(price, 'he')).toBe('5,000 ₪');
  });

  it('is in US dollars in English, the sign before the number', () => {
    expect(formatNightPrice(price, 'en')).toBe('$1,500');
  });

  it('takes each currency from its own figure: nothing is converted', () => {
    expect(formatNightPrice({ ils: 750, usd: 225 }, 'he')).toBe('750 ₪');
    expect(formatNightPrice({ ils: 750, usd: 225 }, 'en')).toBe('$225');
  });

  it('groups the thousands, and only them', () => {
    expect(formatNightPrice({ ils: 999, usd: 1000 }, 'he')).toBe('999 ₪');
    expect(formatNightPrice({ ils: 999, usd: 1000 }, 'en')).toBe('$1,000');
    expect(formatNightPrice({ ils: 1234567, usd: 1 }, 'he')).toBe('1,234,567 ₪');
  });

  it.each([0, -5, 12.5, Number.NaN, Number.POSITIVE_INFINITY])('refuses %s: a wrong price is never shown', (bad) => {
    expect(() => formatNightPrice({ ils: bad, usd: 100 }, 'he')).toThrow(RangeError);
    expect(() => formatNightPrice({ ils: 100, usd: bad }, 'en')).toThrow(RangeError);
  });
});
