/**
 * Closes a modal dialog on a click beside it (`closedby="any"` does this only in some browsers). A click on the dialog's
 * own empty room also has the dialog as its target, so the place decides; and the press must have started beside it too,
 * or a drag that begins on the panel (selecting text) would close it when let go outside.
 */
export function closeOnOutsideClick(dialog: HTMLDialogElement): void {
  const isBeside = (event: MouseEvent) => {
    if (event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    return x < box.left || x > box.right || y < box.top || y > box.bottom;
  };
  let pressedBeside = false;
  dialog.addEventListener('pointerdown', (event) => {
    pressedBeside = isBeside(event);
  });
  dialog.addEventListener('click', (event) => {
    if (dialog.open && pressedBeside && isBeside(event)) dialog.close();
    pressedBeside = false;
  });
}
