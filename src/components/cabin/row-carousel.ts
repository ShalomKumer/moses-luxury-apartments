/**
 * The carousel of an apartment's row on the home page (the user, 2026-12-02): under the main photo, which never changes, three
 * small photos that move along by one place every two seconds while the row is on screen, going round through the
 * apartment's other photos. The visitor can also use the arrows or swipe; it stops while the pointer or the keyboard is on it
 * and has a pause button (2.2.2). The page holds only the main photo: the small ones are fetched as one small file when the
 * row first comes into view and drawn then, so the page keeps its weight. Without this script, or when the file cannot be
 * had, the row is just its main photo.
 */
import { fetchCarouselPhotos } from '@api-client/carousel-photos';
import type { CarouselPhoto } from '@domain/photos/carousel-photo';
import {
  mayAutoplay,
  STEP_MS,
  stepStart,
  STRIP_SIZE,
  swipeDirection,
  windowIndexes,
} from '@domain/photos/carousel-window';

/** The texts of the controls: the list of rows carries them, in the page's language. */
interface Labels {
  previous: string;
  next: string;
  pause: string;
  play: string;
}

/** How long one slide lasts. */
const MOVE_MS = 450;

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICONS = {
  chevron: 'M9 5l7 7-7 7',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 5l12 7-12 7z',
} as const;

/** Draws one of the icons as an SVG, hidden from a screen reader (the button has its own name). */
function makeIcon(icon: keyof typeof ICONS): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', ICONS[icon]);
  svg.append(path);
  return svg;
}

/** Builds a small icon button; the icon is drawn here, for this project (C2). */
function makeButton(className: string, label: string, icon: keyof typeof ICONS): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.append(makeIcon(icon));
  return button;
}

/** Puts a small photo's file into an image, with the side its frame must keep when its watermark is near an edge (C3). */
function showThumb(image: HTMLImageElement, photo: CarouselPhoto): void {
  image.src = photo.thumb;
  if (photo.keep) image.dataset.keep = photo.keep;
  else delete image.dataset.keep;
}

/** Makes a small photo's image: no text of its own (the row's name and button say what it is), loaded as it comes near. */
function makeThumb(photo: CarouselPhoto): HTMLImageElement {
  const image = document.createElement('img');
  image.alt = '';
  image.loading = 'lazy';
  showThumb(image, photo);
  return image;
}

/** The moving small photos of one row, once its photos are known. */
class RowCarousel {
  private start = 0;
  private busy = false;
  private timer: number | undefined;
  private paused = false;
  private pointerOn = false;
  private focusOn = false;
  private inView = false;
  private readonly rtl: boolean;
  private readonly strip: HTMLElement;
  private readonly link: HTMLElement;
  private readonly pauseButton: HTMLButtonElement | null;
  private readonly auto: boolean;

  constructor(
    private readonly media: HTMLElement,
    private readonly photos: CarouselPhoto[],
    private readonly labels: Labels,
    private readonly calm: boolean,
    saveData: boolean,
  ) {
    this.link = media.querySelector<HTMLElement>('.row__media-link')!;
    this.rtl = getComputedStyle(media).direction === 'rtl';
    this.auto = mayAutoplay({ reducedMotion: calm, saveData });
    this.strip = this.buildStrip();

    const controls = document.createElement('div');
    controls.className = 'row__controls';
    const previous = makeButton('row__arrow row__arrow--prev', labels.previous, 'chevron');
    const next = makeButton('row__arrow row__arrow--next', labels.next, 'chevron');
    controls.append(previous, next);
    previous.addEventListener('click', () => void this.go(-1));
    next.addEventListener('click', () => void this.go(1));

    // the pause button (2.2.2) stands over the small photos, which are what moves, and not on the main one
    this.pauseButton = this.auto ? makeButton('row__pause', labels.pause, 'pause') : null;
    if (this.pauseButton) {
      controls.append(this.pauseButton);
      this.pauseButton.addEventListener('click', () => this.togglePause());
    }
    media.append(controls);

    media.addEventListener('pointerenter', () => this.hold('pointerOn', true));
    media.addEventListener('pointerleave', () => this.hold('pointerOn', false));
    // a button reached by the keyboard holds the clock; one only clicked with a mouse does not
    media.addEventListener('focusin', (event) =>
      this.hold('focusOn', (event.target as Element).matches(':focus-visible')),
    );
    media.addEventListener('focusout', () => this.hold('focusOn', false));
    this.listenForSwipes();
    document.addEventListener('visibilitychange', () => this.refresh());
  }

  /** Draws the three small photos under the main one (the page holds none) and takes the room that was kept for them. */
  private buildStrip(): HTMLElement {
    const strip = document.createElement('span');
    strip.className = 'row__thumbs';
    for (const index of windowIndexes(this.photos.length, 0)) strip.append(makeThumb(this.photos[index]));
    this.link.append(strip);
    this.media.dataset.ready = '';
    return strip;
  }

  /** Called by the script when the row enters or leaves the screen. */
  setInView(inView: boolean): void {
    this.inView = inView;
    this.refresh();
  }

  /** Remembers that the pointer or the keyboard is, or is no longer, on the row, and runs or stops the clock to match. */
  private hold(reason: 'pointerOn' | 'focusOn', on: boolean): void {
    this[reason] = on;
    this.refresh();
  }

  /** The pause button: stops the moving until it is pressed again. */
  private togglePause(): void {
    this.paused = !this.paused;
    this.pauseButton?.setAttribute('aria-label', this.paused ? this.labels.play : this.labels.pause);
    this.pauseButton?.replaceChildren(makeIcon(this.paused ? 'play' : 'pause'));
    this.refresh();
  }

  /** Runs the clock when the row may move by itself, and stops it otherwise. */
  private refresh(): void {
    const run =
      this.auto &&
      this.inView &&
      !this.paused &&
      !this.pointerOn &&
      !this.focusOn &&
      document.visibilityState === 'visible';
    if (run && this.timer === undefined) this.timer = window.setTimeout(() => void this.tick(), STEP_MS);
    if (!run && this.timer !== undefined) {
      window.clearTimeout(this.timer);
      this.timer = undefined;
    }
  }

  /** One move by the clock, then the next one is awaited. */
  private async tick(): Promise<void> {
    this.timer = undefined;
    await this.go(1);
    this.refresh();
  }

  /** Swipes: a sideways drag over the photos moves them, and the click that ends it does not open the page. */
  private listenForSwipes(): void {
    let origin: { x: number; y: number } | null = null;
    let swiped = false;
    // a picture dragged with the mouse would be picked up as an image to drop elsewhere, and the swipe would be lost
    this.link.addEventListener('dragstart', (event) => event.preventDefault());
    this.link.addEventListener('pointerdown', (event) => {
      origin = { x: event.clientX, y: event.clientY };
      swiped = false;
    });
    this.link.addEventListener('pointerup', (event) => {
      if (!origin) return;
      const direction = swipeDirection(event.clientX - origin.x, event.clientY - origin.y, this.rtl);
      origin = null;
      if (direction === null) return;
      swiped = true;
      void this.go(direction);
    });
    this.link.addEventListener('pointercancel', () => (origin = null));
    this.link.addEventListener('click', (event) => {
      if (!swiped) return;
      swiped = false;
      event.preventDefault();
    });
  }

  /** Moves the small photos one place on: forward (1) or back (-1). A move that is still going on is not interrupted. */
  async go(direction: 1 | -1): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const after = stepStart(this.photos.length, this.start, direction);
    try {
      if (!this.calm && typeof this.strip.animate === 'function') await this.slide(after, direction);
    } catch {
      // a slide that fails is only skipped: the photos are drawn in their new place below
    } finally {
      this.start = after;
      this.draw();
      this.busy = false;
    }
  }

  /** Puts the small photos of the current place into the strip, and clears what a slide left behind. */
  private draw(): void {
    // the slide's own animations end here, so the photos are drawn from the new place and nothing is left shifted
    this.strip.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    this.strip.querySelectorAll('[data-extra]').forEach((extra) => extra.remove());
    const images = this.strip.querySelectorAll('img');
    windowIndexes(this.photos.length, this.start).forEach((index, place) =>
      showThumb(images[place], this.photos[index]),
    );
  }

  /** The small photos slide one place, toward the start of the line when going forward; the one that enters comes from the end. */
  private async slide(after: number, direction: 1 | -1): Promise<void> {
    const images = Array.from(this.strip.querySelectorAll('img'));
    const gap = parseFloat(getComputedStyle(this.strip).columnGap) || 0;
    const slot = images[0].getBoundingClientRect().width + gap;
    // forward: the photo that enters is the one after the last small photo; back: the one before the first
    const enters = this.photos[direction === 1 ? (this.start + STRIP_SIZE) % this.photos.length : after];
    const extra = makeThumb(enters);
    extra.dataset.extra = '';
    extra.style.width = `${slot - gap}px`;
    // beyond the end of the line when going forward, beyond its start when going back
    extra.style.setProperty(direction === 1 ? 'inset-inline-start' : 'inset-inline-end', `${images.length * slot}px`);
    this.strip.append(extra);
    // toward the start of the line is left in left-to-right text and right in right-to-left text
    const sign = (direction === 1 ? -1 : 1) * (this.rtl ? -1 : 1);
    const slides = [...images, extra].map(
      (image) =>
        image.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${sign * slot}px)` }], {
          duration: MOVE_MS,
          easing: 'ease',
          fill: 'forwards',
        }).finished,
    );
    await Promise.all(slides);
  }
}

/** Starts the carousels of every list of rows on the page: each row's photos are fetched when it first comes into view. */
export function initRowCarousels(root: Document = document): void {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const started = new Map<Element, RowCarousel | null>();

  async function start(row: HTMLElement): Promise<void> {
    const list = row.closest<HTMLElement>('[data-carousel-base]');
    const media = row.querySelector<HTMLElement>('.row__media');
    const id = row.dataset.carouselId;
    if (!list || !media || !id) return;
    const photos = await fetchCarouselPhotos(`${list.dataset.carouselBase}${id}.json`, STRIP_SIZE);
    // the room kept for the small photos is given back when there are none to draw
    if (!photos) {
      media.dataset.ready = '';
      return;
    }
    const { previous = '', next = '', pause = '', play = '' } = list.dataset;
    const carousel = new RowCarousel(media, photos, { previous, next, pause, play }, calm, saveData);
    started.set(row, carousel);
    const box = row.getBoundingClientRect();
    carousel.setInView(box.top < window.innerHeight && box.bottom > 0);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const row = entry.target as HTMLElement;
        if (!started.has(row) && entry.isIntersecting) {
          started.set(row, null);
          void start(row);
        }
        started.get(row)?.setInView(entry.intersectionRatio >= 0.4);
      }
    },
    { threshold: [0, 0.4], rootMargin: '200px 0px' },
  );
  root.querySelectorAll<HTMLElement>('[data-carousel-id]').forEach((row) => observer.observe(row));
}
