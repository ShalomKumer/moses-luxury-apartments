import { fillTemplate } from '@domain/text/fill-template';

/**
 * The words that a visitor sends to someone from an apartment's page: the apartment's name and the page's address, made from
 * the language's own template with the {name} and {url} slots. No phone number and nothing else is added (H1).
 */
export function shareMessage(template: string, name: string, url: string): string {
  return fillTemplate(template, { name, url });
}

/**
 * A link that opens WhatsApp with the message already typed and no recipient, so the visitor picks who gets it. The text goes
 * through `encodeURIComponent`: line breaks, `&`, `#` and Hebrew letters cannot change the address or add a parameter.
 */
export function shareLink(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
