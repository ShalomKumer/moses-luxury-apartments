/** What an apartment's page tells a search engine about it: only facts the apartment's own file holds (E5, H1, H2). */
export interface RentalInput {
  name: string;
  /** The page's absolute address. */
  url: string;
  /** The absolute address of the apartment's main photo. */
  image: string;
  /** The address as the owner gave it, with the town last ("8 Yud-Zayin Street, Tzfat"). */
  address: string;
  /** The country's code ("IL"). */
  country: string;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  /** The words of the badges the owner's text backs ("Wi-Fi", "3 jacuzzis"), in the page's language. */
  amenities: string[];
}

/** Splits "8 Yud-Zayin Street, Tzfat" into the street and the town: the town is what follows the last comma; with none, the whole text is the street. */
export function splitAddress(text: string): { street: string; locality?: string } {
  const cut = text.lastIndexOf(',');
  if (cut < 0) return { street: text.trim() };
  return { street: text.slice(0, cut).trim(), locality: text.slice(cut + 1).trim() };
}

/**
 * Builds the `VacationRental` description of schema.org for an apartment page: its name, address, main photo, the
 * number of guests, bedrooms and bathrooms, and its badges as features. The summary is not repeated here: the page's own
 * `<meta name="description">` carries it, and the heaviest apartment page is at its weight budget (docs/compliance.md, E5).
 * No rating, review, price or availability: the site has no source for them that a search engine could check (H1, H2).
 */
export function buildVacationRentalJsonLd(input: RentalInput): Record<string, unknown> {
  const { street, locality } = splitAddress(input.address);
  return {
    '@context': 'https://schema.org',
    '@type': 'VacationRental',
    name: input.name,
    url: input.url,
    image: input.image,
    address: {
      '@type': 'PostalAddress',
      streetAddress: street,
      ...(locality ? { addressLocality: locality } : {}),
      addressCountry: input.country,
    },
    containsPlace: {
      '@type': 'Accommodation',
      occupancy: { '@type': 'QuantitativeValue', maxValue: input.maxGuests },
      numberOfBedrooms: input.bedrooms,
      numberOfBathroomsTotal: input.bathrooms,
      amenityFeature: input.amenities.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
    },
  };
}
