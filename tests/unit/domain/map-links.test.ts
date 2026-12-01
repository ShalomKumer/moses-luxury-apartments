import { describe, expect, it } from 'vitest';
import { mapLinks } from '@domain/maps/map-links';

const address = 'רחוב תרפ"ט 12, צפת';

describe('the links to a navigation app', () => {
  it('send Waze to the address, ready to drive', () => {
    const url = new URL(mapLinks(address)!.waze);
    expect(url.origin + url.pathname).toBe('https://waze.com/ul');
    expect(url.searchParams.get('q')).toBe(address);
    expect(url.searchParams.get('navigate')).toBe('yes');
  });

  it('send Google Maps to a search for the address', () => {
    const url = new URL(mapLinks(address)!.google);
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/search/');
    expect(url.searchParams.get('api')).toBe('1');
    expect(url.searchParams.get('query')).toBe(address);
  });

  it('keeps an address with its own &, # and ? as one value', () => {
    const odd = 'א & ב #3?';
    expect(new URL(mapLinks(odd)!.waze).searchParams.get('q')).toBe(odd);
    expect(new URL(mapLinks(odd)!.google).searchParams.get('query')).toBe(odd);
  });

  it('trims the address', () => {
    expect(new URL(mapLinks(`  ${address} `)!.waze).searchParams.get('q')).toBe(address);
  });

  it.each(['', '   '])('gives no link for the empty address "%s"', (empty) => {
    expect(mapLinks(empty)).toBeNull();
  });
});
