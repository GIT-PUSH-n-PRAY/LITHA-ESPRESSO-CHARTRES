import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import {
  LithaLoader,
  preloadDrinks,
  setMediaBase,
  timeFor,
} from '../src/loader-lib/src/index';
import { mountDocsLab } from '../src/components/docs-lab';
import { mountPlaygroundBench } from '../src/components/playground-bench';
import { SCENES, generateCode, type FrameworkTab, type SceneCodeOptions } from '../src/data/scenes';
import { HERO_FRAMES, STUDIO_MEDIA } from '../src/data/studio-manifest';

const SHOWCASE_ROOT = resolve(__dirname, '..');

function extractSnippetSource(code: string, fw: FrameworkTab): { ext: string; source: string } {
  if (fw === 'vue') {
    const m = code.match(/<script setup lang="ts">\n([\s\S]*?)\n<\/script>/);
    return { ext: '.ts', source: m ? m[1] : '' };
  }
  if (fw === 'cdn') {
    const m = code.match(/<script type="module">\n([\s\S]*?)\n<\/script>/);
    const body = (m ? m[1] : '').replace(
      "https://cdn.jsdelivr.net/npm/litha-barista-loader@1/dist/litha-barista-loader.js",
      'litha-barista-loader',
    );
    return { ext: '.ts', source: body };
  }
  if (fw === 'react' || fw === 'nextjs') {
    return { ext: '.tsx', source: code };
  }
  return { ext: '.ts', source: code };
}

describe('Generated integration code snippets (strict TypeScript + TSX compiler check)', () => {
  it('compiles every scene × mode × framework × language snippet with zero TypeScript errors', () => {
    const frameworks: FrameworkTab[] = ['vanilla', 'react', 'vue', 'nextjs', 'cdn'];
    const modes: Array<SceneCodeOptions['mode']> = ['real', 'indeterminate', 'error'];
    const langs = ['fr', 'en'] as const;

    const virtualFiles = new Map<string, string>();
    virtualFiles.set(
      '/virtual/ambient.d.ts',
      `
declare module 'litha-barista-loader' {
  export type Drink = 'espresso' | 'ristretto' | 'latte-macchiato' | 'cappuccino' | 'cafe-creme';
  export type Phase = 'idle' | 'preinfusion' | 'extraction' | 'blonding' | 'milk' | 'rest' | 'art' | 'ready' | 'error';
  export interface LoaderTheme { primary: string; bg: string; text: string; crema: string; }
  export interface LoaderOptions {
    drink?: Drink;
    progress?: number | null;
    messages?: string[] | false;
    sound?: boolean;
    closeOnDone?: boolean;
    label?: string;
    theme?: Partial<LoaderTheme>;
  }
  export const LithaLoader: {
    start(opts?: LoaderOptions): void;
    setProgress(value: number): void;
    stop(): Promise<void>;
    error(message?: string): void;
    readonly isOpen: boolean;
    readonly element: HTMLElement;
  };
  export function setMediaBase(url: string): void;
  export function preloadDrinks(drinks: Array<Drink | 'error'>): Promise<boolean[]>;
}

declare module 'react' {
  export function useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useState<T>(initial: T): [T, (next: T | ((prev: T) => T)) => void];
  export function useCallback<T extends (...args: never[]) => unknown>(fn: T, deps: readonly unknown[]): T;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      button: {
        type?: 'button' | 'submit' | 'reset';
        disabled?: boolean;
        onClick?: () => void | Promise<void>;
        children?: unknown;
      };
    }
  }
}

declare module 'react/jsx-runtime' {
  export function jsx(type: unknown, props: unknown): unknown;
  export function jsxs(type: unknown, props: unknown): unknown;
  export namespace JSX {
    interface IntrinsicElements {
      button: {
        type?: 'button' | 'submit' | 'reset';
        disabled?: boolean;
        onClick?: () => void | Promise<void>;
        children?: unknown;
      };
    }
  }
}

declare module 'vue' {
  export function onMounted(fn: () => void): void;
  export function onUnmounted(fn: () => void): void;
}
`,
    );

    // Quickstart snippet from docs-lab.ts
    virtualFiles.set(
      '/virtual/quickstart.ts',
      `import { LithaLoader, setMediaBase, preloadDrinks } from 'litha-barista-loader';
setMediaBase(new URL('/media/', window.location.origin).href);
void preloadDrinks(['espresso', 'cappuccino']);
void LithaLoader;
`,
    );

    let snippetCount = 0;
    for (const scene of SCENES) {
      for (const mode of modes) {
        for (const fw of frameworks) {
          for (const lang of langs) {
            const opts: SceneCodeOptions = {
              mode,
              sound: mode === 'indeterminate',
              closeOnDone: mode !== 'error',
              primary: mode === 'error' ? '#1E40AF' : '#00582c',
              crema: mode === 'error' ? '#93C5FD' : '#c88d51',
            };
            const code = generateCode(scene, fw, opts, lang);
            const { ext, source } = extractSnippetSource(code, fw);
            expect(source.trim().length, `${scene.id}/${mode}/${fw}/${lang} empty`).toBeGreaterThan(20);
            expect(source).not.toContain("setMediaBase('/media/')");
            const fileName = `/virtual/s_${scene.id}_${mode}_${fw}_${lang}${ext}`.replace(/[^a-zA-Z0-9_./-]/g, '_');
            virtualFiles.set(fileName, source);
            snippetCount++;
          }
        }
      }
    }

    expect(snippetCount).toBe(180);

    const compilerOptions: ts.CompilerOptions = {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
    };

    const defaultHost = ts.createCompilerHost(compilerOptions, true);
    const customHost: ts.CompilerHost = {
      ...defaultHost,
      fileExists: (f) => virtualFiles.has(f) || defaultHost.fileExists(f),
      readFile: (f) => virtualFiles.get(f) ?? defaultHost.readFile(f),
      getSourceFile: (fileName, languageVersion, onError, shouldCreate) => {
        const content = virtualFiles.get(fileName);
        if (content !== undefined) {
          return ts.createSourceFile(fileName, content, languageVersion, true);
        }
        return defaultHost.getSourceFile(fileName, languageVersion, onError, shouldCreate);
      },
    };

    const program = ts.createProgram(Array.from(virtualFiles.keys()), compilerOptions, customHost);
    const diagnostics = ts.getPreEmitDiagnostics(program);
    const formatted = diagnostics.map((d) => {
      const msg = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      const pos = d.file && d.start != null ? d.file.getLineAndCharacterOfPosition(d.start) : null;
      return `${d.file?.fileName ?? 'global'}${pos ? `:${pos.line + 1}:${pos.character + 1}` : ''} - ${msg}`;
    });

    expect(formatted).toEqual([]);
  });
});

describe('Public media assets integrity', () => {
  it('ships every frame, studio clip, and modal media asset referenced in code', () => {
    for (let i = 0; i < HERO_FRAMES.count; i++) {
      const name = `f_${String(i).padStart(3, '0')}.webp`;
      expect(existsSync(resolve(SHOWCASE_ROOT, 'public/frames/espresso', name))).toBe(true);
    }
    for (const clip of Object.values(STUDIO_MEDIA.clips)) {
      expect(existsSync(resolve(SHOWCASE_ROOT, 'public/studio', `${clip.src}.webm`))).toBe(true);
      expect(existsSync(resolve(SHOWCASE_ROOT, 'public/studio', `${clip.src}.mp4`))).toBe(true);
      expect(existsSync(resolve(SHOWCASE_ROOT, 'public/media', `${clip.src}.webm`))).toBe(true);
      expect(existsSync(resolve(SHOWCASE_ROOT, 'public/media', `${clip.src}.mp4`))).toBe(true);
    }
    expect(existsSync(resolve(SHOWCASE_ROOT, 'public/studio', STUDIO_MEDIA.stills.error.src))).toBe(true);
    expect(existsSync(resolve(SHOWCASE_ROOT, 'public/media/error.webp'))).toBe(true);
  });
});

describe('LithaLoader runtime API, options, phases, events & CSS parts', () => {
  beforeAll(() => {
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: q.includes('reduce'),
      media: q,
      addEventListener() {},
      removeEventListener() {},
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    vi.useRealTimers();
    if (LithaLoader.isOpen) LithaLoader.element.close();
  });

  it('resolves setMediaBase(new URL("/media/", window.location.origin).href) in preloadDrinks()', async () => {
    const canPlaySpy = vi
      .spyOn(HTMLVideoElement.prototype, 'canPlayType')
      .mockImplementation((type) => (type.includes('webm') ? 'probably' : ''));
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () =>
        ({
          ok: true,
          status: 200,
          blob: async () => new Blob(['ok'], { type: 'video/webm' }),
        }) as unknown as Response,
    );
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-clip');

    const OrigImage = globalThis.Image;
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      decoding = 'async';
      private _src = '';
      set src(val: string) {
        this._src = val;
        queueMicrotask(() => this.onload?.());
      }
      get src() {
        return this._src;
      }
    }
    vi.stubGlobal('Image', MockImage);

    setMediaBase(new URL('/media/', window.location.origin).href);
    const results = await preloadDrinks(['espresso', 'cappuccino', 'error']);

    expect(results).toEqual([true, true, true]);
    expect(fetchSpy).toHaveBeenCalledWith(`${window.location.origin}/media/espresso.webm`);
    expect(fetchSpy).toHaveBeenCalledWith(`${window.location.origin}/media/cappuccino.webm`);

    vi.stubGlobal('Image', OrigImage);
    canPlaySpy.mockRestore();
    fetchSpy.mockRestore();
    createUrlSpy.mockRestore();
  });

  it('drives espresso, ristretto (60% cap), cappuccino & latte-macchiato phases accurately', async () => {
    expect(timeFor('ristretto', 100, 5)).toBeCloseTo(3);

    LithaLoader.start({ drink: 'espresso', progress: 0 });
    expect(LithaLoader.element.currentPhase).toBe('preinfusion');
    LithaLoader.setProgress(45);
    expect(LithaLoader.element.currentPhase).toBe('extraction');
    LithaLoader.setProgress(85);
    expect(LithaLoader.element.currentPhase).toBe('blonding');
    await LithaLoader.stop();
    expect(LithaLoader.isOpen).toBe(false);

    LithaLoader.start({ drink: 'cappuccino', progress: 0 });
    expect(LithaLoader.element.currentPhase).toBe('extraction');
    LithaLoader.setProgress(25);
    expect(LithaLoader.element.currentPhase).toBe('milk');
    LithaLoader.setProgress(65);
    expect(LithaLoader.element.currentPhase).toBe('art');
    await LithaLoader.stop();

    LithaLoader.start({
      drink: 'latte-macchiato',
      progress: 10,
      theme: { primary: '#1E40AF', crema: '#93C5FD', bg: '#101210', text: '#ffffff' },
    });
    expect(LithaLoader.element.currentPhase).toBe('milk');
    LithaLoader.setProgress(40);
    expect(LithaLoader.element.currentPhase).toBe('rest');
    LithaLoader.setProgress(70);
    expect(LithaLoader.element.currentPhase).toBe('extraction');
    expect(LithaLoader.element.style.getPropertyValue('--litha-primary')).toBe('#1E40AF');
    expect(LithaLoader.element.style.getPropertyValue('--litha-crema')).toBe('#93C5FD');
    await LithaLoader.stop();
  });

  it('rotates custom indeterminate messages and respects sound, label, closeOnDone, parts & all 6 DOM events', async () => {
    vi.useFakeTimers();
    const seen: Array<{ type: string; detail: unknown }> = [];
    const el = LithaLoader.element;
    const names = ['litha:start', 'litha:progress', 'litha:done', 'litha:error', 'litha:retry', 'litha:close'];
    const listeners = names.map((name) => {
      const fn = (e: Event) => seen.push({ type: name, detail: (e as CustomEvent).detail });
      el.addEventListener(name, fn);
      return [name, fn] as const;
    });

    LithaLoader.start({
      drink: 'cafe-creme',
      progress: null,
      messages: ['Msg A', 'Msg B', 'Msg C'],
      sound: true,
      closeOnDone: false,
      label: 'Préparation API',
    });

    const sr = el.shadowRoot!;
    expect(sr.querySelector('[part="dialog"]')?.getAttribute('aria-label')).toBe('Préparation API');
    expect(sr.querySelector('[part="backdrop"]')).toBeTruthy();
    expect(sr.querySelector('.title')?.textContent).toContain('Préparation API');
    const soundBtn = sr.querySelector<HTMLButtonElement>('.sound')!;
    expect(soundBtn.hidden).toBe(false);
    expect(soundBtn.getAttribute('aria-pressed')).toBe('false');

    vi.advanceTimersByTime(4000);
    expect(sr.querySelector('.status')?.textContent).toBe('Msg B');
    vi.advanceTimersByTime(4000);
    expect(sr.querySelector('.status')?.textContent).toBe('Msg C');

    LithaLoader.setProgress(50);
    const stopPromise = LithaLoader.stop();
    vi.advanceTimersByTime(1500);
    await stopPromise;
    expect(LithaLoader.isOpen).toBe(true);
    expect(el.currentPhase).toBe('ready');

    LithaLoader.error('503 Upstream');
    expect(el.currentPhase).toBe('error');

    const retryHandler = () => {
      queueMicrotask(() => {
        LithaLoader.start({ drink: 'espresso', progress: 0 });
        LithaLoader.setProgress(60);
      });
    };
    el.addEventListener('litha:retry', retryHandler, { once: true });
    sr.querySelector<HTMLButtonElement>('.retry')!.click();
    await Promise.resolve();
    expect(el.hasAttribute('indeterminate')).toBe(false);
    expect(el.currentPhase).toBe('extraction');

    el.close();
    expect(LithaLoader.isOpen).toBe(false);
    expect(seen.map((s) => s.type)).toEqual(
      expect.arrayContaining(['litha:start', 'litha:progress', 'litha:done', 'litha:error', 'litha:retry', 'litha:close']),
    );

    listeners.forEach(([name, fn]) => el.removeEventListener(name, fn));
  });
});

describe('Interactive Showcase UI components mount & respond', () => {
  beforeAll(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  it('switches scenes, framework tabs, switches & CSS tokens cleanly in DOM', () => {
    const benchHost = document.createElement('section');
    const docsHost = document.createElement('section');
    const footerHost = document.createElement('footer');
    document.body.append(benchHost, docsHost, footerHost);

    const bench = mountPlaygroundBench(benchHost, 'fr');
    mountDocsLab(docsHost, footerHost, 'fr');

    benchHost.querySelector<HTMLButtonElement>('[data-scene="cappuccino"]')!.click();
    expect(benchHost.querySelector('#sheet-title')?.textContent).toContain('Cappuccino');

    benchHost.querySelector<HTMLButtonElement>('[data-fw="react"]')!.click();
    expect(benchHost.querySelector('#code-filename')?.textContent).toBe('BrewButton.tsx');
    expect(benchHost.querySelector('#bench-code-block')?.textContent).toContain('CappuccinoButton');

    benchHost.querySelector<HTMLButtonElement>('#bench-sound-switch')!.click();
    expect(benchHost.querySelector('#bench-code-block')?.textContent).toContain('sound: true');

    const rad = docsHost.querySelector<HTMLInputElement>('#tok-radius')!;
    rad.value = '28';
    rad.dispatchEvent(new Event('input'));
    expect(docsHost.querySelector('#tok-css-out')?.textContent).toContain('--litha-radius: 28px;');

    bench.setLang('en');
    expect(benchHost.querySelector('#sheet-title')?.textContent).toContain('Cocoa Dust');
  });
});
