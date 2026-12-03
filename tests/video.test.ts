import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

// Pretend the espresso clip is already downloaded, so the loader plays it as a video.
vi.mock('../src/render/media', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/render/media')>();
  return {
    ...real,
    loadedClip: () => 'blob:clip',
    loadClip: () => Promise.resolve('blob:clip'),
  };
});

import { LithaLoader } from '../src/index';

const play = vi.fn();
const pause = vi.fn();

beforeAll(() => {
  // jsdom has no media playback: track play/pause and the paused flag by hand.
  Object.defineProperty(HTMLMediaElement.prototype, 'play', {
    configurable: true,
    value(this: HTMLMediaElement & { _paused?: boolean }) {
      play();
      this._paused = false;
      return Promise.resolve();
    },
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
    configurable: true,
    value(this: HTMLMediaElement & { _paused?: boolean }) {
      pause();
      this._paused = true;
    },
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
    configurable: true,
    get(this: HTMLMediaElement & { _paused?: boolean }) {
      return this._paused ?? true;
    },
  });
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  if (LithaLoader.isOpen) LithaLoader.element.close();
  play.mockClear();
  pause.mockClear();
});

function video(): HTMLVideoElement {
  return LithaLoader.element.shadowRoot!.querySelector('video')!;
}

describe('video clips', () => {
  it('plays the drink as a muted, inline, hidden video', () => {
    LithaLoader.start({ drink: 'espresso', progress: 0 });
    const v = video();
    expect(v).toBeTruthy();
    expect(v.getAttribute('src')).toBe('blob:clip');
    expect(v.muted).toBe(true);
    expect(v.hasAttribute('playsinline')).toBe(true);
    expect(v.hasAttribute('disablepictureinpicture')).toBe(true);
    expect(v.getAttribute('aria-hidden')).toBe('true');
  });

  it('pauses the clip when the loader closes', () => {
    LithaLoader.start({ drink: 'espresso', progress: 10 });
    LithaLoader.element.close();
    expect(pause).toHaveBeenCalled();
  });

  it('shows the error still instead of the clip on failure', () => {
    LithaLoader.start({ drink: 'espresso' });
    LithaLoader.error();
    expect(pause).toHaveBeenCalled();
    expect(LithaLoader.element.getAttribute('phase')).toBe('error');
  });
});
