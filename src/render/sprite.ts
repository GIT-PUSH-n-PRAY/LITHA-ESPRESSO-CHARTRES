import type { SpriteSheet } from '../../shared/types';

// Plays a horizontal WebP sprite sheet by moving its background position.
// Percentages keep it responsive: the frame box can be any size.

export function spriteStyle(sheet: SpriteSheet): string {
  return [
    `background-image:url("${sheet.src}")`,
    `background-size:${sheet.frames * 100}% 100%`,
    `aspect-ratio:${sheet.w} / ${sheet.h}`,
  ].join(';');
}

export function paintSprite(el: HTMLElement, sheet: SpriteSheet, frame: number): void {
  const last = Math.max(1, sheet.frames - 1);
  const f = Math.min(last, Math.max(0, frame));
  el.style.backgroundPosition = `${(f / last) * 100}% 0`;
}
