/**
 * `/carousel/<id>.json`: the small photos of one apartment (all but its main one), for the carousel of its row on the home
 * page, in both languages (it holds no text). A script fetches it once, when the row first comes into view, so the page itself
 * carries only the main photo (rule 3).
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import type { APIRoute } from 'astro';
import { carouselPhotos } from '@components/cabin/carousel-photos';

export async function getStaticPaths() {
  const cabins = await getCollection('cabins');
  return cabins.map((cabin) => ({ params: { id: cabin.id }, props: { cabin } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(carouselPhotos((props as { cabin: CollectionEntry<'cabins'> }).cabin)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
