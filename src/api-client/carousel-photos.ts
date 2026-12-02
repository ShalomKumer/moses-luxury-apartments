import { isCarouselPhoto, type CarouselPhoto } from '@domain/photos/carousel-photo';

/**
 * The photos of one apartment from its small file next to the page (`/carousel/<id>.json`), or null when they cannot be
 * had (offline, a missing file, a file that is not what was written): the row then stays as the page drew it.
 */
export async function fetchCarouselPhotos(url: string, mostShown: number): Promise<CarouselPhoto[] | null> {
  try {
    const response = await fetch(url, { credentials: 'same-origin' });
    if (!response.ok) return null;
    const photos: unknown = await response.json();
    return Array.isArray(photos) && photos.length > mostShown && photos.every(isCarouselPhoto) ? photos : null;
  } catch {
    return null;
  }
}
