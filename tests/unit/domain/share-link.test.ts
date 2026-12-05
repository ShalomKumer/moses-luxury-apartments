import { describe, expect, it } from 'vitest';
import { shareLink, shareMessage } from '@domain/share/share-link';

describe('shareMessage', () => {
  it('fills the name and the address into the language’s template', () => {
    expect(shareMessage('{name} – דירת מוזס\n{url}', 'תרפ"ט 18', 'https://example.com/cabins/tarpat-18')).toBe(
      'תרפ"ט 18 – דירת מוזס\nhttps://example.com/cabins/tarpat-18',
    );
  });

  it('leaves a slot with no value as written, so a mistake shows', () => {
    expect(shareMessage('{name} {other}', 'x', 'y')).toBe('x {other}');
  });
});

describe('shareLink', () => {
  it('opens WhatsApp with no recipient and the message typed', () => {
    const link = shareLink('שלום\nhttps://example.com/a');
    expect(link.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(link.slice('https://wa.me/?text='.length))).toBe('שלום\nhttps://example.com/a');
  });

  it('cannot add a parameter or change the address: & # ? and line breaks are encoded', () => {
    const link = shareLink('a&b=c#d?e\nf');
    const url = new URL(link);
    expect(url.host).toBe('wa.me');
    expect(url.pathname).toBe('/');
    expect([...url.searchParams.keys()]).toEqual(['text']);
    expect(url.hash).toBe('');
    expect(url.searchParams.get('text')).toBe('a&b=c#d?e\nf');
  });

  it('shares an empty message as an empty text, not a broken link', () => {
    expect(shareLink('')).toBe('https://wa.me/?text=');
  });
});
