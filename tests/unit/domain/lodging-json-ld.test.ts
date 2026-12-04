import { describe, expect, it } from 'vitest';
import { buildLodgingJsonLd, serializeJsonLd } from '@domain/seo/lodging-json-ld';

const INPUT = {
  name: 'דירת מוזס',
  description: 'צימרים ודירות נופש בצפת',
  url: 'https://www.example.com/',
  image: 'https://www.example.com/brand/share.jpg',
  telephone: '+972 53-436-9490',
  address: { street: 'ירושלים 36', locality: 'צפת', postalCode: '1320625', country: 'IL' },
};

describe('buildLodgingJsonLd (E5)', () => {
  it('describes a LodgingBusiness with the business details it was given', () => {
    const data = buildLodgingJsonLd(INPUT);
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toBe('LodgingBusiness');
    expect(data).toMatchObject({ name: 'דירת מוזס', url: INPUT.url, image: INPUT.image, telephone: INPUT.telephone });
    expect(data.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'ירושלים 36',
      addressLocality: 'צפת',
      postalCode: '1320625',
      addressCountry: 'IL',
    });
  });

  it('claims no rating, review, price or availability (H1, H2)', () => {
    const text = JSON.stringify(buildLodgingJsonLd(INPUT));
    expect(text).not.toMatch(/rating|review|price|offer|availab|aggregate/i);
  });
});

describe('serializeJsonLd (S1)', () => {
  it('can never close the script or open a tag, and reads back as the same data', () => {
    const data = { name: '</script><script>alert(1)</script> & <b>', line: 'a\u2028b\u2029c' };
    const text = serializeJsonLd(data);
    expect(text).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(text)).toEqual(data);
  });

  it('keeps Hebrew letters as they are', () => {
    expect(serializeJsonLd({ name: 'דירת מוזס' })).toBe('{"name":"דירת מוזס"}');
  });
});
