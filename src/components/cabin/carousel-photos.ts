import type { CollectionEntry } from 'astro:content';
import type { CarouselPhoto } from '@domain/photos/carousel-photo';
import { photoSources } from '@domain/photos/photo-sources';

/**
 * The small photos of an apartment's row carousel, in the order of the apartment's page: every photo after the first (the
 * main one never moves). Only the thumbnail and the side to keep are sent, so the file is a few hundred bytes a photo.
 */
export function carouselPhotos(cabin: CollectionEntry<'cabins'>): CarouselPhoto[] {
  return cabin.data.photos.slice(1).map((photo) => {
    const { thumb } = photoSources(photo.src, photo.widths);
    return photo.keep ? { thumb, keep: photo.keep } : { thumb };
  });
}
