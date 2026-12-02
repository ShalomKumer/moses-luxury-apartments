import { describe, expect, it } from 'vitest';
import { isHoverPointer } from '@domain/pointer/hover-pointer';

describe('isHoverPointer', () => {
  it('lets a mouse and a pen hover', () => {
    expect(isHoverPointer('mouse')).toBe(true);
    expect(isHoverPointer('pen')).toBe(true);
  });

  it('does not let a finger hover, since a touch screen keeps :hover on what was touched last', () => {
    expect(isHoverPointer('touch')).toBe(false);
  });

  it('does not let an unnamed or unknown pointer hover', () => {
    expect(isHoverPointer('')).toBe(false);
    expect(isHoverPointer('Mouse')).toBe(false);
    expect(isHoverPointer('stylus')).toBe(false);
  });
});
