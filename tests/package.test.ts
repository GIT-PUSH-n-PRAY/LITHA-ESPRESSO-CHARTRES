import { afterEach, describe, expect, it, vi } from 'vitest';
import { VERSION } from '../src/version';
import pkg from '../package.json';

describe('npm package', () => {
  it('keeps VERSION in sync with package.json (the CDN fallback is pinned to it)', () => {
    expect(VERSION).toBe(pkg.version);
  });

  it('points every export at the dist folder', () => {
    const entry = pkg.exports['.'];
    for (const file of [pkg.main, pkg.module, pkg.types, entry.import, entry.require, entry.types]) {
      expect(file).toMatch(/^\.\/dist\//);
    }
  });
});

describe('media fallback', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  async function freshMedia() {
    vi.resetModules();
    const media = await import('../src/render/media');
    HTMLMediaElement.prototype.canPlayType = (t: string) => (t.includes('webm') ? 'probably' : '');
    URL.createObjectURL = () => 'blob:clip';
    return media;
  }

  function respond(ok: boolean, type: string) {
    return Promise.resolve(new Response(ok ? 'x' : '', { status: ok ? 200 : 404, headers: { 'content-type': type } }));
  }

  it('falls back to the version-pinned CDN when the local clip is missing', async () => {
    const media = await freshMedia();
    const fetch = vi.fn((url: string) => respond(url.startsWith(media.CDN_BASE), 'video/webm'));
    vi.stubGlobal('fetch', fetch);
    const url = await media.loadClip(media.clipFor('espresso')!);
    expect(url).toBe('blob:clip');
    expect(fetch).toHaveBeenLastCalledWith(`${media.CDN_BASE}espresso.webm`);
    expect(media.CDN_BASE).toContain(`litha-barista-loader@${VERSION}/dist/`);
  });

  it('treats an index.html answer (SPA / dev server) as missing', async () => {
    const media = await freshMedia();
    const fetch = vi.fn((url: string) => respond(true, url.startsWith(media.CDN_BASE) ? 'video/webm' : 'text/html'));
    vi.stubGlobal('fetch', fetch);
    await media.loadClip(media.clipFor('cappuccino')!);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('does not use the CDN once setMediaBase is called (self-hosting)', async () => {
    const media = await freshMedia();
    media.setMediaBase('https://example.test/media');
    const fetch = vi.fn(() => respond(false, 'text/plain'));
    vi.stubGlobal('fetch', fetch);
    expect(await media.loadClip(media.clipFor('espresso')!)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('https://example.test/media/espresso.webm');
  });
});
