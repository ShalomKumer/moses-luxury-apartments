/**
 * Runs a contact form: checks it, writes the WhatsApp message and opens it. Nothing is sent to the site, stored or
 * remembered; the typed details live only in the fields and in the link to WhatsApp.
 */
import { whatsappLink } from '@domain/booking/whatsapp-link';
import { buildLeadMessage, type LeadFieldName } from '@domain/contact/lead-message';
import { findLeadProblem, type LeadProblem } from '@domain/contact/lead-problems';
import { fillTemplate } from '@domain/text/fill-template';

/** The sentences of the errors, written by the page in its language; null when they are unreadable. */
function readErrors(root: HTMLElement): Record<LeadProblem, string> | null {
  try {
    return JSON.parse(root.dataset.errors ?? '') as Record<LeadProblem, string>;
  } catch {
    return null;
  }
}

/** What is wrong with one field as it stands. */
function problemOf(control: HTMLInputElement): LeadProblem | null {
  return findLeadProblem({ value: control.value, required: control.required, type: control.type });
}

/**
 * Writes a field's error under it, or clears it. The error is tied to the field only while there is one, so a screen
 * reader reads it with the field and not before.
 */
function showProblem(control: HTMLInputElement, sentence: string): void {
  const line = control.ownerDocument.getElementById(`${control.id}-error`);
  if (line) line.textContent = sentence;
  if (sentence) {
    control.setAttribute('aria-invalid', 'true');
    control.setAttribute('aria-describedby', `${control.id}-error`);
  } else {
    control.removeAttribute('aria-invalid');
    control.removeAttribute('aria-describedby');
  }
}

/** Starts a contact form; a page that lacks a part of it keeps the plain WhatsApp link. */
export function initLeadForm(root: HTMLElement): void {
  const form = root.querySelector('form');
  const status = root.querySelector<HTMLElement>('[data-lead-status]');
  const retry = root.querySelector<HTMLAnchorElement>('[data-lead-retry]');
  const errors = readErrors(root);
  const digits = root.dataset.phoneDigits;
  if (!form || !status || !retry || !errors || !digits) return;
  const controls = [...form.querySelectorAll('input')];
  root.dataset.enhanced = '';

  /** Takes back what was said about the last message: it no longer matches the fields. */
  const forgetStatus = () => {
    status.textContent = '';
    retry.hidden = true;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    forgetStatus();
    for (const control of controls) {
      const problem = problemOf(control);
      showProblem(control, problem ? fillTemplate(errors[problem], { field: control.dataset.label ?? '' }) : '');
    }
    const first = controls.find((control) => control.hasAttribute('aria-invalid'));
    if (first) {
      first.focus();
      return;
    }
    const values = controls.map((control) => ({
      name: control.name as LeadFieldName,
      label: control.dataset.label ?? '',
      value: control.value,
    }));
    const link = whatsappLink(digits, buildLeadMessage(root.dataset.opening ?? '', values));
    window.open(link, '_blank', 'noopener,noreferrer');
    // the page cannot know whether WhatsApp opened, so it offers the link too and never says "sent"
    retry.href = link;
    retry.hidden = false;
    status.textContent = root.dataset.opened ?? '';
  });

  // typing clears an error as soon as the field is right; it never raises one while the visitor types
  form.addEventListener('input', (event) => {
    forgetStatus();
    const control = event.target as HTMLInputElement;
    if (control.hasAttribute('aria-invalid') && !problemOf(control)) showProblem(control, '');
  });
}
