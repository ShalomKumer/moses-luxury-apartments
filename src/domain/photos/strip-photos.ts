/** One photo of the strip's list: an apartment's file name, the photo's place in its viewer (from one) and the file it should be. */
export interface StripPick {
  cabin: string;
  photo: number;
  file: string;
}

/**
 * Turns the strip's list into the photos it names, in the list's order. `photosOf` gives the photos of an apartment by its file
 * name, or nothing when there is none. An apartment that does not exist, or a number that is not a whole number from one up to
 * the apartment's photos, or a place that now holds another file than the list expects (photos were added or moved), is a
 * mistake in the list and stops the build with a message that names it (H1: no wrong picture).
 */
export function pickStripPhotos<T extends { src: string }>(
  list: readonly StripPick[],
  photosOf: (cabin: string) => readonly T[] | undefined,
): T[] {
  return list.map(({ cabin, photo, file }) => {
    const photos = photosOf(cabin);
    if (!photos) throw new Error(`The photo strip names the apartment "${cabin}", which does not exist.`);
    if (!Number.isInteger(photo) || photo < 1 || photo > photos.length) {
      throw new Error(`The photo strip asks for photo ${photo} of "${cabin}", which has ${photos.length} photos.`);
    }
    const found = photos[photo - 1];
    if (found.src !== file) {
      throw new Error(
        `Photo ${photo} of "${cabin}" is now ${found.src}, not ${file}: the photos moved, so check the photo strip's list.`,
      );
    }
    return found;
  });
}
