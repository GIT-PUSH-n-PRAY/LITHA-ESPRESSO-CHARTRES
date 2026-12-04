import type { Drink, MediaClip, MediaStill } from '../../shared/types';
import { MEDIA } from '../assets/media';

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

/** Where the media files live. Defaults to the folder of the loaded script. */
export function setMediaBase(url: string): void {
  base = url.endsWith('/') ? url : `${url}/`;
}

/** @deprecated Use setMediaBase. */
export const setSpriteBase = setMediaBase;

export function clipFor(drink: Drink): MediaClip | undefined {
  return MEDIA.clips[drink] ?? (drink === 'ristretto' ? MEDIA.clips.espresso : undefined);
}

export function stillFor(key: Drink | 'error'): MediaStill | undefined {
  return MEDIA.stills[key];
}

function resolve(file: string): string {
  if (/^(data:|blob:|https?:|\/)/.test(file)) return file;
  try {
    return new URL(file, base || document.baseURI).href;
  } catch {
    return file;
  }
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

function fetchBlob(url: string): Promise<string | null> {
  let p = blobs.get(url);
  if (!p) {
    p =
      typeof fetch !== 'function' || typeof URL.createObjectURL !== 'function'
        ? Promise.resolve(null)
        : fetch(url)
            .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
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

function clipUrl(clip: MediaClip): string | null {
  const ext = videoFormat();
  return ext ? resolve(`${clip.src}.${ext}`) : null;
}

/** Blob URL of the clip if it is already downloaded. */
export function loadedClip(clip: MediaClip): string | null {
  const url = clipUrl(clip);
  return url ? (ready.get(url) ?? null) : null;
}

/** Downloads the clip; resolves to its blob URL, or null if it cannot be played. */
export function loadClip(clip: MediaClip): Promise<string | null> {
  const url = clipUrl(clip);
  return url ? fetchBlob(url) : Promise.resolve(null);
}

const stills = new Map<string, Promise<boolean>>();
const stillsReady = new Set<string>();

export function stillUrl(still: MediaStill): string {
  return resolve(still.src);
}

export function isStillLoaded(still: MediaStill): boolean {
  return stillsReady.has(stillUrl(still));
}

export function loadStill(still: MediaStill): Promise<boolean> {
  const url = stillUrl(still);
  let p = stills.get(url);
  if (!p) {
    p = new Promise<boolean>((done) => {
      if (typeof Image === 'undefined') return done(false);
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        stillsReady.add(url);
        done(true);
      };
      img.onerror = () => done(false);
      img.src = url;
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
