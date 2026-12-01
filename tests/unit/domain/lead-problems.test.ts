import { describe, expect, it } from 'vitest';
import { findLeadProblem } from '@domain/contact/lead-problems';

describe('what is wrong with a field of a contact form', () => {
  it('is that a required field is empty, or holds only spaces', () => {
    expect(findLeadProblem({ value: '', required: true, type: 'text' })).toBe('required');
    expect(findLeadProblem({ value: ' \n\t ', required: true, type: 'text' })).toBe('required');
  });

  it('is nothing for an optional empty field, or a filled one', () => {
    expect(findLeadProblem({ value: '', required: false, type: 'tel' })).toBeNull();
    expect(findLeadProblem({ value: 'Dana', required: true, type: 'text' })).toBeNull();
    expect(findLeadProblem({ value: '', required: false, type: 'email' })).toBeNull();
  });

  it.each(['dana', 'dana@', '@example.com', 'dana@example', 'a b@example.com'])(
    'is that "%s" is not an email address',
    (typed) => {
      expect(findLeadProblem({ value: typed, required: false, type: 'email' })).toBe('email');
    },
  );

  it.each(['dana@example.com', ' dana.k+x@mail.co.il '])('accepts the address "%s"', (typed) => {
    expect(findLeadProblem({ value: typed, required: false, type: 'email' })).toBeNull();
  });
});
