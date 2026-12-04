import type { Drink, MediaClip, MediaStill } from '../../shared/types';
import { MEDIA } from '../assets/media';
import { VERSION } from '../version';

// Drink clips ship as small videos (WebM VP9 + MP4 H.264) next to the bundle.
// They are fetched once into a blob URL, so playback and seeks never wait on the network.

// ESM: the module URL. UMD via <script>: the script's src.
const script = typeof document !== 'undefined' ? (document.currentScript as HTMLScriptElement | null) : null;
let base = '';
try {
  base = new URL('./', script?.src || import.meta.url).href;
} catch {
  base = '';
}

// When a bundler (Vite, webpack, Next.js...) inlines the package, the clips are not copied
// next to the bundle. The loader then falls back to the same files on the npm CDN, pinned
// to this exact version, so `npm install` + `LithaLoader.start()` works with zero setup.
export const CDN_BASE = `https://cdn.jsdelivr.net/npm/litha-barista-loader@${VERSION}/dist/`;
let cdnFallback = true;

/**
 * Where the media files live. Defaults to the folder of the loaded script, then the npm CDN.
 * Setting it explicitly (self-hosting) turns the CDN fallback off.
 */
export function setMediaBase(url: string): void {
  base = url.endsWith('/') ? url : `${url}/`;
  cdnFallback = false;
}

/** @deprecated Use setMediaBase. */
export const setSpriteBase = setMediaBase;

export function clipFor(drink: Drink): MediaClip | undefined {
  return MEDIA.clips[drink] ?? (drink === 'ristretto' ? MEDIA.clips.espresso : undefined);
}

export function stillFor(key: Drink | 'error'): MediaStill | undefined {
  return MEDIA.stills[key];
}

function resolve(file: string, from = base): string {
  if (/^(data:|blob:|https?:|\/)/.test(file)) return file;
  try {
    return new URL(file, from || document.baseURI).href;
  } catch {
    return file;
  }
}

/** The CDN copy of a file, or null when there is no distinct fallback. */
function cdnUrl(file: string, local: string): string | null {
  if (!cdnFallback) return null;
  const url = resolve(file, CDN_BASE);
  return url === local ? null : url;
}

let format: 'webm' | 'mp4' | '' | undefined;

/** The video format this browser plays, or '' when it can play neither. */
export function videoFormat(): 'webm' | 'mp4' | '' {
  if (format !== undefined) return format;
  format = '';
  if (typeof document === 'undefined') return format;
  const probe = document.createElement('video');
  if (typeof probe.canPlayType !== 'function') return format;
  if (probe.canPlayType('video/webm; codecs="vp9"')) format = 'webm';
  else if (probe.canPlayType('video/mp4; codecs="avc1.4D401E"')) format = 'mp4';
  return format;
}

const blobs = new Map<string, Promise<string | null>>();
const ready = new Map<string, string>();

// A dev server or SPA host often answers a missing file with index.html and a 200.
function fetchMedia(url: string): Promise<Blob> {
  return fetch(url).then((r) => {
    const type = r.headers?.get('content-type') ?? '';
    if (!r.ok || type.includes('text/html')) throw new Error(`${r.status} ${type}`);
    return r.blob();
  });
}

function fetchBlob(url: string, fallback: string | null = null): Promise<string | null> {
  let p = blobs.get(url);
  if (!p) {
    p =
      typeof fetch !== 'function' || typeof URL.createObjectURL !== 'function'
        ? Promise.resolve(null)
        : fetchMedia(url)
            .catch((err: unknown) => (fallback ? fetchMedia(fallback) : Promise.reject(err)))
            .then((b) => {
              const blobUrl = URL.createObjectURL(b);
              ready.set(url, blobUrl);
              return blobUrl;
            })
            .catch(() => {
              blobs.delete(url);
              return null;
            });
    blobs.set(url, p);
  }
  return p;
}

function clipFile(clip: MediaClip): string | null {
  const ext = videoFormat();
  return ext ? `${clip.src}.${ext}` : null;
}

function clipUrl(clip: MediaClip): string | null {
  const file = clipFile(clip);
  return file ? resolve(file) : null;
}

/** Blob URL of the clip if it is already downloaded. */
export function loadedClip(clip: MediaClip): string | null {
  const url = clipUrl(clip);
  return url ? (ready.get(url) ?? null) : null;
}

/** Downloads the clip; resolves to its blob URL, or null if it cannot be played. */
export function loadClip(clip: MediaClip): Promise<string | null> {
  const file = clipFile(clip);
  if (!file) return Promise.resolve(null);
  const url = resolve(file);
  return fetchBlob(url, cdnUrl(file, url));
}

const stills = new Map<string, Promise<boolean>>();
// Local URL -> the URL that actually loaded (local or CDN).
const stillsReady = new Map<string, string>();

export function stillUrl(still: MediaStill): string {
  const url = resolve(still.src);
  return stillsReady.get(url) ?? url;
}

export function isStillLoaded(still: MediaStill): boolean {
  return stillsReady.has(resolve(still.src));
}

function loadImage(url: string): Promise<boolean> {
  return new Promise<boolean>((done) => {
    if (typeof Image === 'undefined') return done(false);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => done(true);
    img.onerror = () => done(false);
    img.src = url;
  });
}

export function loadStill(still: MediaStill): Promise<boolean> {
  const url = resolve(still.src);
  let p = stills.get(url);
  if (!p) {
    const fallback = cdnUrl(still.src, url);
    p = loadImage(url)
      .then((ok) => (ok ? url : fallback ? loadImage(fallback).then((ok2) => (ok2 ? fallback : null)) : null))
      .then((loaded) => {
        if (loaded) stillsReady.set(url, loaded);
        else stills.delete(url);
        return loaded !== null;
      });
    stills.set(url, p);
  }
  return p;
}

/** Warm the cache for drinks you are about to use. */
export function preloadDrinks(drinks: Array<Drink | 'error'>): Promise<boolean[]> {
  return Promise.all(
    drinks.map((d) => {
      if (d === 'error') {
        const still = stillFor('error');
        return still ? loadStill(still) : Promise.resolve(false);
      }
      const clip = clipFor(d);
      return clip ? loadClip(clip).then((u) => u !== null) : Promise.resolve(false);
    }),
  );
}
