/**
 * The links that open a navigation app at an address. They are built from the address's words, not from coordinates: the
 * map service finds the place, so the owner is to check where each one lands. On a phone the app takes the link; on a
 * computer it is the service's site.
 */
export interface MapLinks {
  waze: string;
  google: string;
}

/** The two links for an address; null for an empty one, so a page never sends a guest to nowhere. */
export function mapLinks(address: string): MapLinks | null {
  const query = address.trim();
  if (!query) return null;
  const encoded = encodeURIComponent(query);
  return {
    waze: `https://waze.com/ul?q=${encoded}&navigate=yes`,
    google: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
  };
}
