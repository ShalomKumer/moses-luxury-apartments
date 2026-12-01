/** What keeps a field of a contact form from being sent, named by a code the page has a sentence for. */
export type LeadProblem = 'required' | 'email';

/** Something@something.something, with no space: enough to catch a slip, not a proof that the address exists. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The problem of one field, or null when it can go into the message. */
export function findLeadProblem(field: { value: string; required: boolean; type: string }): LeadProblem | null {
  const typed = field.value.trim();
  if (!typed) return field.required ? 'required' : null;
  return field.type === 'email' && !EMAIL_PATTERN.test(typed) ? 'email' : null;
}
