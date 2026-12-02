/**
 * One of an apartment's small photos as the row's carousel needs it: the thumbnail file and the side a cropping frame must
 * keep, for a photo with a watermark there (C3). The main photo of a row never moves, so the carousel holds the others only.
 */
export interface CarouselPhoto {
  thumb: string;
  keep?: 'bottom' | 'bottom-left' | 'left';
}

/** The sides a frame may keep. */
const KEEPS = ['bottom', 'bottom-left', 'left'];

/**
 * Whether a value from a fetched file is a photo made of our own files: the file is under /photos and nothing else is ever
 * read as anything but plain text put into an attribute.
 */
export function isCarouselPhoto(value: unknown): value is CarouselPhoto {
  const photo = value as Partial<CarouselPhoto> | null;
  return (
    typeof photo === 'object' &&
    photo !== null &&
    typeof photo.thumb === 'string' &&
    /^\/photos\/[a-z0-9-]+\/[a-z0-9-]+-\d+\.webp$/.test(photo.thumb) &&
    (photo.keep === undefined || KEEPS.includes(photo.keep))
  );
}
