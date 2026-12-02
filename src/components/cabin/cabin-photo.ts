import type { CollectionEntry } from 'astro:content';
import { photoSources } from '@domain/photos/photo-sources';
import type { Locale } from '@i18n/locales';
import { pick } from '@i18n/pick';

/** A cabin's photo as the pages draw it: the files, the alt text in the page's language and the size of the default file. */
export interface PagePhoto {
  src: string;
  srcset?: string;
  small: string;
  full: string;
  /** The small thumbnail under a row's main photo on the home page. */
  thumb: string;
  alt: string;
  /** Made or edited with AI: a record only; no page says so since 2026-12-01 (the user). */
  ai: boolean;
  width: number;
  height: number;
  /** The side a cropping frame must keep, for a photo with a watermark there (global.css reads `data-keep`). */
  keep?: 'bottom' | 'bottom-left' | 'left';
}

/** Turns a photo of the cabin content into what a page needs, in one language. */
export function toPagePhoto(photo: CollectionEntry<'cabins'>['data']['photos'][number], locale: Locale): PagePhoto {
  return {
    ...photoSources(photo.src, photo.widths),
    alt: pick(photo.alt, locale),
    ai: photo.ai === true,
    width: photo.width,
    height: photo.height,
    keep: photo.keep,
  };
}
