/** What the home page tells a search engine about the business: only real details the business itself has given (E5, H1, H2). */
export interface LodgingInput {
  name: string;
  description: string;
  /** The page's absolute address. */
  url: string;
  /** The absolute address of the business's picture (its logo; never a photo of an apartment, C3). */
  image: string;
  /** The phone number in international form. */
  telephone: string;
  address: { street: string; locality: string; postalCode: string; country: string };
}

/**
 * Builds the `LodgingBusiness` description of schema.org for the home page. It holds the name, the address, the phone number, the
 * page's address, the logo and the description, and nothing else: no rating, no review, no price and no availability, because the
 * site has no source for them that a search engine could check (H1, H2).
 */
export function buildLodgingJsonLd(input: LodgingInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.image,
    telephone: input.telephone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: input.address.street,
      addressLocality: input.address.locality,
      postalCode: input.address.postalCode,
      addressCountry: input.address.country,
    },
  };
}

const UNSAFE_IN_SCRIPT: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

/**
 * Writes JSON for the inside of a `<script type="application/ld+json">`: the characters that could end the script or start a
 * tag (`<`, `>`, `&`) and the two line separators become `\uXXXX` escapes, which a JSON reader reads back as the same text. So a
 * value can never close the script and open markup (S1).
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (char) => UNSAFE_IN_SCRIPT[char] ?? char);
}
