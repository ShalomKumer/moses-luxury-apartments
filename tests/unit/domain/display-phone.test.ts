import { describe, expect, it } from 'vitest';
import { displayPhone } from '@domain/booking/phone-number';

const phone = { display: '053-436-9490', international: '+972 53-436-9490' };

describe('the phone as a page writes it', () => {
  it('is written the Israeli way on a Hebrew page', () => {
    expect(displayPhone(phone, 'he')).toBe('053-436-9490');
  });

  it('is written the way a caller from abroad dials it on an English page', () => {
    expect(displayPhone(phone, 'en')).toBe('+972 53-436-9490');
  });
});
