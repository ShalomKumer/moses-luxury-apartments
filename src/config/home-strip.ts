/**
 * The photos of the scrolling strip on the home page (the user, 2026-12-06), in the order they stand. Each is an apartment's
 * file name, the number the photo has in that apartment's viewer ("3 / 10": counted from one) and the file it is now. A number that
 * no photo has, or one that now holds another file, stops the build (`pickStripPhotos`): the strip never shows a wrong picture.
 */
export interface StripEntry {
  /** The apartment's file name, such as "artist-estate". */
  cabin: string;
  /** The photo's place in its apartment's viewer, from one. */
  photo: number;
  /** The file that photo has now: if photos are added or moved so that the place holds another file, the build stops. */
  file: string;
}

/* Villa B'Chaf-Hei no. 16 (the bedroom with the orange cushions) was taken out by the user on 2026-12-06. */
export const HOME_STRIP: readonly StripEntry[] = [
  { cabin: 'artist-estate', photo: 1, file: '/photos/artist-estate/photo-33-1280.webp' },
  { cabin: 'artist-estate', photo: 12, file: '/photos/artist-estate/photo-11-1280.webp' },
  { cabin: 'atzulat-hakikar-b', photo: 7, file: '/photos/atzulat-hakikar-b/photo-06-960.webp' },
  { cabin: 'tarpat-18', photo: 12, file: '/photos/tarpat-18/photo-12-960.webp' },
  { cabin: 'ahuzat-hamaayan', photo: 1, file: '/photos/ahuzat-hamaayan/photo-24-1280.webp' },
  { cabin: 'villa-bechaf-hei', photo: 19, file: '/photos/villa-bechaf-hei/bathroom-sink-1280.webp' },
  { cabin: 'nobility-1', photo: 1, file: '/photos/nobility-1/photo-04-1280.webp' },
  { cabin: 'tet-zayin-8', photo: 1, file: '/photos/tet-zayin-8/photo-05-1280.webp' },
];
