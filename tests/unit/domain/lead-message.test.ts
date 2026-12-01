import { describe, expect, it } from 'vitest';
import { buildLeadMessage, LEAD_LIMITS, type LeadValue } from '@domain/contact/lead-message';

const value = (name: LeadValue['name'], label: string, text: string): LeadValue => ({ name, label, value: text });

describe('the message of a contact form', () => {
  it('is the opening line, then one line for each field that was filled, in the form’s order', () => {
    const message = buildLeadMessage('שלום, פנייה מהאתר:', [
      value('name', 'שם', 'דנה'),
      value('phone', 'טלפון', '050-1234567'),
      value('email', 'מייל', 'dana@example.com'),
    ]);
    expect(message).toBe('שלום, פנייה מהאתר:\nשם: דנה\nטלפון: 050-1234567\nמייל: dana@example.com');
  });

  it('leaves out a field that is empty or holds only spaces', () => {
    const message = buildLeadMessage('Hi:', [value('name', 'Name', 'Dana'), value('email', 'Email', '   ')]);
    expect(message).toBe('Hi:\nName: Dana');
  });

  it('keeps a one-line field on one line, so a pasted text cannot forge another field', () => {
    const message = buildLeadMessage('Hi:', [value('name', 'Name', 'Dana\nPhone: 000 x\t y')]);
    expect(message).toBe('Hi:\nName: Dana Phone: 000 x y');
  });

  it('cuts every field at its limit, counting characters and not halves of one', () => {
    const long = '😀'.repeat(LEAD_LIMITS.name + 5);
    const [, line] = buildLeadMessage('Hi:', [value('name', 'N', long)]).split('\n');
    expect([...line.slice('N: '.length)]).toHaveLength(LEAD_LIMITS.name);
  });

  it('is the opening alone when nothing was filled', () => {
    expect(buildLeadMessage('Hi:', [])).toBe('Hi:');
  });
});
