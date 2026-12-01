import { cleanLine } from '../text/clean-line';

/** The longest name the message takes, in characters (a name is short; a long text is a mistake or a paste). */
export const MAX_NAME_LENGTH = 60;

/**
 * The name a guest typed, made safe to put in the booking message: one line, cut at {@link MAX_NAME_LENGTH} characters.
 * The name is never stored; it only goes into the message the guest sends.
 */
export function cleanName(raw: string): string {
  return cleanLine(raw, MAX_NAME_LENGTH);
}
