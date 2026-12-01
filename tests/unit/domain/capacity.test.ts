import { describe, expect, it } from 'vitest';
import { describeCapacity, type CapacityTexts } from '@domain/apartments/capacity';

const texts: CapacityTexts = {
  guests: { one: 'עד אורח אחד', many: 'עד {count} אורחים' },
  bedrooms: { one: 'חדר שינה אחד', many: '{count} חדרי שינה' },
  bathrooms: { one: 'חדר רחצה אחד', many: '{count} חדרי רחצה' },
};

describe('what an apartment holds', () => {
  it('is the guests, then the bedrooms, then the bathrooms', () => {
    expect(describeCapacity({ guests: 11, bedrooms: 4, bathrooms: 3 }, texts)).toEqual([
      { kind: 'guests', label: 'עד 11 אורחים' },
      { kind: 'bedrooms', label: '4 חדרי שינה' },
      { kind: 'bathrooms', label: '3 חדרי רחצה' },
    ]);
  });

  // Hebrew and English both have their own words for one
  it('has its own words for one of each', () => {
    expect(describeCapacity({ guests: 2, bedrooms: 1, bathrooms: 1 }, texts).map((item) => item.label)).toEqual([
      'עד 2 אורחים',
      'חדר שינה אחד',
      'חדר רחצה אחד',
    ]);
    expect(describeCapacity({ guests: 1, bedrooms: 1, bathrooms: 1 }, texts)[0].label).toBe('עד אורח אחד');
  });

  it.each([0, -1, 1.5, Number.NaN])('leaves out a count of %s: no "0 bedrooms" and no broken figure', (bad) => {
    expect(describeCapacity({ guests: 2, bedrooms: bad, bathrooms: 1 }, texts).map((item) => item.kind)).toEqual([
      'guests',
      'bathrooms',
    ]);
  });
});
