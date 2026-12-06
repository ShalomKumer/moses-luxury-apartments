import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readText, ROOT } from './helpers/source-files';

/** Reads every "--color-x: #rrggbb" token of tokens.css. */
function colorTokens(): Map<string, string> {
  const css = readText(join(ROOT, 'src/styles/tokens.css'));
  return new Map([...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})/gi)].map((match) => [match[1], match[2]]));
}

/** Returns the relative luminance of a #rrggbb colour (WCAG 2.1). */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Returns the contrast ratio of two colours. */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Text on background: 4.5:1. Every pair the pages use is listed here. */
const TEXT_PAIRS: [string, string][] = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['text-muted', 'bg'],
  ['text-muted', 'surface'],
  ['link', 'bg'],
  ['link', 'surface'],
  ['link-hover', 'bg'],
  ['link-hover', 'surface'],
  ['on-accent', 'accent'],
  ['on-accent', 'accent-hover'],
  ['notice-text', 'notice-bg'],
  ['free-text', 'free-bg'],
  ['taken-text', 'taken-bg'],
  ['taken-text', 'surface'],
  ['unknown-text', 'unknown-bg'],
  ['selected-text', 'selected-bg'],
  // the date picker: a day between the two ends of the stay is shaded with the notice colour
  ['text', 'notice-bg'],
  // the band of the other apartments under an apartment's details: the heading, the rows' text and their links
  ['text', 'band'],
  ['text-muted', 'band'],
  ['link', 'band'],
  // the header's contact button: white words on the blue of Safed (the user, 2026-12-03)
  ['on-blue', 'blue'],
  // the reviews page's source note: the Google link in the blue of Safed on a card (the user, 2026-12-04)
  ['blue', 'surface'],
  // the home page's panels (the user, 2026-12-06): headings in the blue on the pale gold panel and on the band
  ['blue', 'notice-bg'],
  ['blue', 'band'],
  ['text', 'sand'],
  ['blue', 'sand'],
];

/** Edges of controls and the focus ring: 3:1. */
const EDGE_PAIRS: [string, string][] = [
  ['border', 'bg'],
  ['border', 'surface'],
  ['focus', 'bg'],
  ['focus', 'surface'],
  // the other apartments' rows on their band: the edge of a chip or a button and the focus ring
  ['border', 'band'],
  ['focus', 'band'],
  ['unknown-text', 'surface'],
  ['selected-bg', 'surface'],
  // the date picker's focus ring on a shaded day
  ['focus', 'notice-bg'],
  // the white part of the focus ring on the viewer's dark stage
  ['surface', 'scrim'],
  // the viewer's arrows: a light chevron on the dark stage, with no disc behind it
  ['on-scrim', 'scrim'],
  // the blue of Safed: headings and links on the site's grounds
  ['blue', 'bg'],
  ['blue', 'surface'],
  ['blue', 'band'],
  ['blue', 'notice-bg'],
  // the footer: gold words and links, and a pale rose for a form's mistakes, on its black ground (the user, 2026-12-02)
  ['accent-hover', 'footer'],
  ['accent', 'footer'],
  ['on-footer-error', 'footer'],
  // the corner button: the gold arrow on ink
  ['accent', 'text'],
  // the band's edge against the page, and a card's edge on the band
  ['border', 'band'],
];

/** Mixes a foreground over a background at a strength (0 to 1), as the browser blends a translucent plate. */
function blend(fg: string, bg: string, strength: number): string {
  const mixed = [1, 3, 5].map((start) => {
    const a = parseInt(fg.slice(start, start + 2), 16);
    const b = parseInt(bg.slice(start, start + 2), 16);
    return Math.round(a * strength + b * (1 - strength));
  });
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

describe('colour contrast (A1)', () => {
  const tokens = colorTokens();

  /** Measures a pair, failing clearly if a token is missing. */
  const ratio = ([fg, bg]: [string, string]) => {
    expect(tokens.has(fg), `--color-${fg}`).toBe(true);
    expect(tokens.has(bg), `--color-${bg}`).toBe(true);
    return contrast(tokens.get(fg)!, tokens.get(bg)!);
  };

  it.each(TEXT_PAIRS)('text %s on %s is at least 4.5:1', (fg, bg) => {
    expect(ratio([fg, bg])).toBeGreaterThanOrEqual(4.5);
  });

  it('white text over the scrim plate holds 4.5:1 even where the photo behind it is pure white', () => {
    const css = readText(join(ROOT, 'src/styles/tokens.css'));
    const strength = Number(/--scrim-strength:\s*(\d+)%/.exec(css)?.[1]) / 100;
    expect(strength).toBeGreaterThanOrEqual(0.5);
    const plate = blend(tokens.get('scrim')!, '#ffffff', strength);
    expect(contrast(tokens.get('on-scrim')!, plate)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(EDGE_PAIRS)('edge %s on %s is at least 3:1', (fg, bg) => {
    expect(ratio([fg, bg])).toBeGreaterThanOrEqual(3);
  });
});
