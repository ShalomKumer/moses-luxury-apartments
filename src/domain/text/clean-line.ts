/** The text cut to at most so many characters (a character outside the basic plane counts once), its ends trimmed. */
export function cutText(text: string, maxLength: number): string {
  return [...text].slice(0, maxLength).join('').trim();
}

/**
 * Typed text made into one line: line breaks, tabs and other control characters become single spaces, runs of spaces
 * become one, the ends are trimmed, and the text is cut at the limit. So a pasted text cannot add a line of its own to a
 * message.
 */
export function cleanLine(raw: string, maxLength: number): string {
  const spaced = raw
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cutText(spaced, maxLength);
}
