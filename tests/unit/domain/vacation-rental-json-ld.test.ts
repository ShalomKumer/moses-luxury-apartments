import { describe, expect, it } from 'vitest';
import { buildVacationRentalJsonLd, splitAddress } from '@domain/seo/vacation-rental-json-ld';
import { serializeJsonLd } from '@domain/seo/lodging-json-ld';

const INPUT = {
  name: 'אחוזת האמן',
  url: 'https://www.example.com/cabins/artist-estate',
  image: 'https://www.example.com/photos/artist-estate/photo-33-1280.webp',
  address: 'רחוב יז 8, צפת',
  country: 'IL',
  maxGuests: 14,
  bedrooms: 6,
  bathrooms: 7,
  amenities: ['Wi-Fi', 'ג׳קוזי'],
};

describe('splitAddress', () => {
  it('takes the town after the last comma and keeps the street before it', () => {
    expect(splitAddress('8 Yud-Zayin Street, Tzfat')).toEqual({ street: '8 Yud-Zayin Street', locality: 'Tzfat' });
    expect(splitAddress('רחוב ט"ו 27, צפת')).toEqual({ street: 'רחוב ט"ו 27', locality: 'צפת' });
  });

  it('with no comma the whole text is the street and there is no town', () => {
    expect(splitAddress('Main 1')).toEqual({ street: 'Main 1' });
  });

  it('keeps an earlier comma in the street', () => {
    expect(splitAddress('Gate 2, Old Quarter, Tzfat')).toEqual({ street: 'Gate 2, Old Quarter', locality: 'Tzfat' });
  });
});

describe('buildVacationRentalJsonLd (E5)', () => {
  const data = buildVacationRentalJsonLd(INPUT);

  it('describes a VacationRental with the apartment’s own facts', () => {
    expect(data['@type']).toBe('VacationRental');
    expect(data).toMatchObject({
      name: INPUT.name,
      url: INPUT.url,
      image: INPUT.image,
    });
    expect(data.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'רחוב יז 8',
      addressLocality: 'צפת',
      addressCountry: 'IL',
    });
  });

  it('holds the guests, rooms and features of the place', () => {
    expect(data.containsPlace).toMatchObject({
      '@type': 'Accommodation',
      occupancy: { maxValue: 14 },
      numberOfBedrooms: 6,
      numberOfBathroomsTotal: 7,
    });
    const features = (data.containsPlace as { amenityFeature: { name: string; value: boolean }[] }).amenityFeature;
    expect(features.map((feature) => feature.name)).toEqual(['Wi-Fi', 'ג׳קוזי']);
    expect(features.every((feature) => feature.value === true)).toBe(true);
  });

  it('does not repeat the summary: the page’s meta description carries it', () => {
    expect(data).not.toHaveProperty('description');
  });

  it('claims no rating, review, price, offer or availability (H1, H2)', () => {
    expect(JSON.stringify(data)).not.toMatch(/rating|review|price|offer|availab|aggregate/i);
  });

  it('leaves out the town when the address has none, and an apartment with no features has an empty list', () => {
    const bare = buildVacationRentalJsonLd({ ...INPUT, address: 'Main 1', amenities: [] });
    expect(bare.address).not.toHaveProperty('addressLocality');
    expect((bare.containsPlace as { amenityFeature: unknown[] }).amenityFeature).toEqual([]);
  });

  it('can be written into a script safely, whatever a text holds', () => {
    const text = serializeJsonLd(buildVacationRentalJsonLd({ ...INPUT, name: '</script><b>x</b> & y' }));
    expect(text).not.toMatch(/[<>&]/);
    expect(JSON.parse(text).name).toBe('</script><b>x</b> & y');
  });
});
