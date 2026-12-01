/**
 * The WhatsApp message of a contact form: the page's opening line, then "label: value" for every field that was filled.
 * Nothing typed is kept anywhere else: the message is all that becomes of it (L3, L5).
 */
import { cleanLine } from '../text/clean-line';

export type LeadFieldName = 'name' | 'firstName' | 'lastName' | 'phone' | 'email';

/** The longest text each field takes, in characters; the page's fields carry the same limits. */
export const LEAD_LIMITS: Record<LeadFieldName, number> = {
  name: 60,
  firstName: 40,
  lastName: 40,
  phone: 25,
  email: 100,
};

/** One field as the guest left it, with the label the message gives it. */
export interface LeadValue {
  name: LeadFieldName;
  label: string;
  value: string;
}

/** The whole message, in the order of the fields. */
export function buildLeadMessage(opening: string, values: readonly LeadValue[]): string {
  const lines = values.flatMap((field) => {
    // every field is one line, cut at its limit
    const text = cleanLine(field.value, LEAD_LIMITS[field.name]);
    return text ? [`${field.label}: ${text}`] : [];
  });
  return [opening, ...lines].join('\n');
}
