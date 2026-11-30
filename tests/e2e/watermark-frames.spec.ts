// A photographer's watermark is never cropped out (C3; the project's standing rule). A page's frames cut a photo to their
// own shape (`object-fit: cover`), so each marked photo that stands in a frame must keep the side its mark is on. The
// viewer shows the whole photo and needs no check.
import { expect, test } from '@playwright/test';

/** Where each mark sits, in pixels of the 1280 file: [left, top, right, bottom], and that file's size. */
const MARKS = [
  { photo: 'atzulat-hakikar-a/photo-30', size: [1280, 960], mark: [840, 887, 952, 934] },
  { photo: 'atzulat-hakikar-a/photo-02', size: [1280, 960], mark: [32, 894, 154, 954] },
  { photo: 'atzulat-hakikar-a/photo-03', size: [1280, 960], mark: [16, 894, 150, 956] },
  { photo: 'atzulat-hakikar-b/photo-01', size: [1280, 854], mark: [10, 436, 28, 504] },
];

/** The pages whose frames show a marked photo: the home rows, the two apartments' grids and another page's rows. */
const PAGES = ['/', '/cabins/atzulat-hakikar-a/', '/cabins/atzulat-hakikar-b/', '/cabins/artist-estate/'];

for (const path of PAGES) {
  test(`${path}: no frame cuts a photographer’s mark`, async ({ page }) => {
    await page.goto(path);
    let checked = 0;
    for (const { photo, size, mark } of MARKS) {
      const frames = await page.locator(`img[src*="/photos/${photo}-"]:not([data-gallery-image])`).evaluateAll(
        (images, [width, height]) =>
          images.map((image) => {
            const box = image.getBoundingClientRect();
            const style = getComputedStyle(image);
            const scale = Math.max(box.width / width, box.height / height);
            const [x, y] = style.objectPosition.split(' ').map((value) => Number.parseFloat(value) / 100);
            const shownWidth = box.width / (width * scale);
            const shownHeight = box.height / (height * scale);
            return {
              drawn: box.width > 0 && box.height > 0,
              fit: style.objectFit,
              left: (1 - shownWidth) * x,
              top: (1 - shownHeight) * y,
              right: (1 - shownWidth) * x + shownWidth,
              bottom: (1 - shownHeight) * y + shownHeight,
            };
          }),
        size,
      );
      for (const frame of frames.filter((each) => each.drawn && each.fit === 'cover')) {
        const slack = 0.002;
        const where = `${photo} shows ${JSON.stringify(frame)}`;
        expect(frame.left, where).toBeLessThanOrEqual(mark[0] / size[0] + slack);
        expect(frame.top, where).toBeLessThanOrEqual(mark[1] / size[1] + slack);
        expect(frame.right, where).toBeGreaterThanOrEqual(mark[2] / size[0] - slack);
        expect(frame.bottom, where).toBeGreaterThanOrEqual(mark[3] / size[1] - slack);
        checked += 1;
      }
    }
    expect(checked, 'a marked photo stands in a frame on this page').toBeGreaterThan(0);
  });
}
