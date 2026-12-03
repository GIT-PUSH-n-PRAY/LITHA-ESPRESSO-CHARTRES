import type { Drink, SpriteSheet } from '../../shared/types';
import { SPRITES } from '../assets/sprites';

// Sprite sheets ship as separate .webp files next to the bundle and are fetched
// only for the drink being brewed, so the JS stays a few KB.

// ESM: the module URL. UMD via <script>: the script's src (import.meta is unavailable there).
const script = typeof document !== 'undefined' ? (document.currentScript as HTMLScriptElement | null) : null;
const here = script?.src || import.meta.url;
let base = '';
try {
  base = new URL('./', here).href;
} catch {
  base = '';
}

/** Where the .webp sheets live. Defaults to the folder of the loaded script. */
export function setSpriteBase(url: string): void {
  base = url.endsWith('/') ? url : `${url}/`;
}

export function sheetFor(key: Drink | 'error'): SpriteSheet | undefined {
  return SPRITES[key] ?? (key === 'ristretto' ? SPRITES.espresso : undefined);
}

export function sheetUrl(sheet: SpriteSheet): string {
  if (/^(data:|blob:|https?:|\/)/.test(sheet.src)) return sheet.src;
  try {
    return new URL(sheet.src, base || document.baseURI).href;
  } catch {
    return sheet.src;
  }
}

const cache = new Map<string, Promise<boolean>>();
const ready = new Set<string>();

export function isLoaded(sheet: SpriteSheet): boolean {
  return ready.has(sheetUrl(sheet));
}

export function preload(sheet: SpriteSheet): Promise<boolean> {
  const url = sheetUrl(sheet);
  let p = cache.get(url);
  if (!p) {
    p = new Promise<boolean>((resolve) => {
      if (typeof Image === 'undefined') return resolve(false);
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        ready.add(url);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = url;
    });
    cache.set(url, p);
  }
  return p;
}

/** Warm the cache for drinks you are about to use. */
export function preloadDrinks(drinks: Array<Drink | 'error'>): Promise<boolean[]> {
  return Promise.all(drinks.map((d) => sheetFor(d)).filter(Boolean).map((s) => preload(s!)));
}
