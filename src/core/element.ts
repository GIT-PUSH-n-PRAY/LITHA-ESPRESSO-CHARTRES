import type { Drink, LoaderEventDetail, LoaderOptions, Phase } from '../../shared/types';
import { isLoaded, preload, sheetFor, sheetUrl } from '../render/sheets';
import { paintSprite, spriteStyle } from '../render/sprite';
import { machineSvg, paintSvg } from '../render/svg-machine';
import { DRINK_NAMES, RSE_MESSAGES, UI_TEXT, messageFor } from '../i18n/fr';
import { STYLES } from '../ui/styles';
import { Sound } from '../ui/sound';
import { LOOP, PRESSURE, clamp, frameFor, phaseFor } from './phases';

const READY_HOLD_MS = 1200;
const FINISH_MS = 700;
const MESSAGE_EVERY_MS = 4000;

const FOCUSABLE = 'button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export class LithaLoaderElement extends HTMLElement {
  private root: ShadowRoot;
  private opts: Required<Omit<LoaderOptions, 'theme' | 'progress'>> & Pick<LoaderOptions, 'theme'> = {
    drink: 'espresso',
    messages: [],
    sound: false,
    closeOnDone: true,
    label: UI_TEXT.label,
    theme: undefined,
  };
  private progress: number | null = null;
  private shown = 0;
  private phase: Phase = 'idle';
  private raf = 0;
  private loopStart = 0;
  private lastFrameTime = 0;
  private messageTimer: ReturnType<typeof setInterval> | undefined;
  private messageIndex = 0;
  private previousFocus: Element | null = null;
  private finishing: Promise<void> | null = null;
  private sound = new Sound();

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
    this.root.innerHTML = `
      <style>${STYLES}</style>
      <div class="backdrop" part="backdrop"></div>
      <div class="dialog" part="dialog" role="dialog" aria-modal="true" aria-labelledby="title" aria-describedby="status" tabindex="-1">
        <p class="title" id="title"></p>
        <div class="stage">
          <div class="visual"></div>
          <div class="steam" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="spray-fx" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
        <p class="status" id="status" aria-live="polite"></p>
        <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-labelledby="title"><div></div></div>
        <div class="meta">
          <span class="gauge" aria-hidden="true">
            <svg viewBox="0 0 40 40" focusable="false">
              <circle cx="20" cy="20" r="18" class="gauge-rim"/>
              <circle cx="20" cy="20" r="15.5" class="gauge-face"/>
              <path d="M28.49 11.51 A12 12 0 0 1 32 20" class="gauge-zone"/>
              <g class="gauge-ticks"><line x1="20" y1="5" x2="20" y2="9.5" transform="rotate(-135.0 20 20)"/><line x1="20" y1="5" x2="20" y2="8" transform="rotate(-112.5 20 20)"/><line x1="20" y1="5" x2="20" y2="8" transform="rotate(-90.0 20 20)"/><line x1="20" y1="5" x2="20" y2="9.5" transform="rotate(-67.5 20 20)"/><line x1="20" y1="5" x2="20" y2="8" transform="rotate(-45.0 20 20)"/><line x1="20" y1="5" x2="20" y2="8" transform="rotate(-22.5 20 20)"/><line x1="20" y1="5" x2="20" y2="9.5" transform="rotate(0.0 20 20)"/><line x1="20" y1="5" x2="20" y2="8" transform="rotate(22.5 20 20)"/><line x1="20" y1="5" x2="20" y2="8" transform="rotate(45.0 20 20)"/><line x1="20" y1="5" x2="20" y2="9.5" transform="rotate(67.5 20 20)"/><line x1="20" y1="5" x2="20" y2="8" transform="rotate(90.0 20 20)"/><line x1="20" y1="5" x2="20" y2="8" transform="rotate(112.5 20 20)"/><line x1="20" y1="5" x2="20" y2="9.5" transform="rotate(135.0 20 20)"/></g>
              <line x1="20" y1="20" x2="20" y2="7" class="gauge-needle"/>
              <circle cx="20" cy="20" r="2" class="gauge-hub"/>
            </svg>
            <span class="pressure"></span>
          </span>
          <button type="button" class="sound" aria-pressed="false">${UI_TEXT.soundOn}</button>
        </div>
        <div class="actions">
          <button type="button" class="primary retry">${UI_TEXT.retry}</button>
          <button type="button" class="close">${UI_TEXT.close}</button>
        </div>
      </div>`;
    this.$('.retry').addEventListener('click', () => this.retry());
    this.$('.close').addEventListener('click', () => this.close());
    this.$('.sound').addEventListener('click', () => this.toggleSound());
    this.addEventListener('keydown', (e) => this.onKey(e));
  }

  private $<T extends HTMLElement = HTMLElement>(sel: string): T {
    return this.root.querySelector(sel) as T;
  }

  get isOpen(): boolean {
    return this.hasAttribute('open');
  }

  get currentPhase(): Phase {
    return this.phase;
  }

  open(options: LoaderOptions = {}): void {
    this.stopLoop();
    this.finishing = null;
    this.opts = { ...this.opts, ...options, drink: options.drink ?? 'espresso' };
    this.applyTheme();
    this.renderVisual(this.opts.drink);
    this.$('.title').textContent = `${this.opts.label} · ${DRINK_NAMES[this.opts.drink]}`;
    this.$('.dialog').setAttribute('aria-label', this.opts.label);
    this.$('.dialog').setAttribute('aria-busy', 'true');
    this.$('.sound').toggleAttribute('hidden', options.sound === undefined && !this.opts.sound);
    this.sound.setEnabled(false, false);
    this.updateSoundButton();

    this.progress = options.progress == null ? null : clamp(options.progress);
    this.shown = this.progress ?? LOOP[this.opts.drink].from;
    this.toggleAttribute('indeterminate', this.progress === null);
    this.setPhase(phaseFor(this.opts.drink, this.shown), true);

    if (!this.isOpen) {
      this.previousFocus = document.activeElement;
      this.setAttribute('open', '');
    }
    this.paint();
    this.$('.dialog').focus();
    this.startMessages();
    this.loopStart = performance.now();
    this.startLoop();
    this.emit('litha:start');
  }

  setProgress(value: number): void {
    if (!this.isOpen || this.phase === 'error' || this.finishing) return;
    this.progress = clamp(Number(value));
    this.removeAttribute('indeterminate');
    if (reducedMotion()) this.shown = this.progress;
    this.paint();
    this.emit('litha:progress');
  }

  /** Brings the drink to "ready", holds it a moment, then closes (unless closeOnDone is false). */
  finish(): Promise<void> {
    if (!this.isOpen) return Promise.resolve();
    if (this.finishing) return this.finishing;
    this.finishing = new Promise<void>((resolve) => {
      this.removeAttribute('indeterminate');
      const from = this.shown;
      const start = performance.now();
      const duration = reducedMotion() ? 0 : FINISH_MS * ((100 - from) / 100);
      this.stopLoop();
      const step = (now: number) => {
        const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
        this.shown = from + (100 - from) * t;
        this.progress = this.shown;
        this.paint();
        if (t < 1) {
          this.raf = requestAnimationFrame(step);
          return;
        }
        this.setPhase('ready');
        this.$('.dialog').setAttribute('aria-busy', 'false');
        this.sound.stopPump();
        this.sound.chime();
        this.emit('litha:done');
        setTimeout(() => {
          if (this.opts.closeOnDone) this.close();
          resolve();
        }, READY_HOLD_MS);
      };
      this.raf = requestAnimationFrame(step);
    });
    return this.finishing;
  }

  fail(message?: string): void {
    if (!this.isOpen) return;
    this.stopLoop();
    this.stopMessages();
    this.sound.stopPump();
    this.removeAttribute('indeterminate');
    this.setPhase('error');
    if (message) this.$('.status').textContent = message;
    this.$('.dialog').setAttribute('aria-busy', 'false');
    this.paint();
    this.$('.retry').focus();
    this.emit('litha:error');
    if (!reducedMotion()) this.startLoop();
  }

  close(): void {
    if (!this.isOpen) return;
    this.stopLoop();
    this.stopMessages();
    this.sound.setEnabled(false, false);
    this.removeAttribute('open');
    this.setPhase('idle', true);
    const prev = this.previousFocus as HTMLElement | null;
    if (prev && typeof prev.focus === 'function') prev.focus();
    this.emit('litha:close');
  }

  disconnectedCallback(): void {
    this.stopLoop();
    this.stopMessages();
    this.sound.dispose();
  }

  // --- internals -----------------------------------------------------------

  private retry(): void {
    this.emit('litha:retry');
    this.open({ ...this.opts, progress: null });
  }

  private onKey(e: KeyboardEvent): void {
    if (e.key === 'Escape' && this.phase === 'error') {
      e.preventDefault();
      this.close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = Array.from(this.root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => !el.hidden && el.offsetParent !== null,
    );
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = this.root.activeElement;
    if (e.shiftKey && (active === first || !items.includes(active as HTMLElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  private toggleSound(): void {
    this.sound.setEnabled(!this.sound.enabled, this.phase !== 'ready' && this.phase !== 'error');
    this.updateSoundButton();
  }

  private updateSoundButton(): void {
    const btn = this.$('.sound');
    btn.setAttribute('aria-pressed', String(this.sound.enabled));
    btn.textContent = this.sound.enabled ? UI_TEXT.soundOff : UI_TEXT.soundOn;
  }

  private applyTheme(): void {
    const t = this.opts.theme ?? {};
    const map: Record<string, string | undefined> = {
      '--litha-primary': t.primary,
      '--litha-bg': t.bg,
      '--litha-text': t.text,
      '--litha-crema': t.crema,
    };
    for (const [k, v] of Object.entries(map)) {
      if (v) this.style.setProperty(k, v);
      else this.style.removeProperty(k);
    }
  }

  private sheetKey(): Drink | 'error' {
    return this.phase === 'error' ? 'error' : this.opts.drink;
  }

  private renderVisual(drink: Drink | 'error'): void {
    const visual = this.$('.visual');
    const sheet = sheetFor(drink);
    if (sheet && isLoaded(sheet)) {
      visual.innerHTML = `<div class="sprite"></div>`;
      visual.firstElementChild!.setAttribute('style', spriteStyle({ ...sheet, src: sheetUrl(sheet) }));
      visual.dataset.mode = 'sprite';
      return;
    }
    if (sheet) {
      // Show the vector machine while the sheet downloads, then swap.
      void preload(sheet).then((ok) => {
        if (ok && this.isOpen && this.sheetKey() === drink) {
          this.renderVisual(drink);
          this.paint();
        }
      });
    }
    if (visual.dataset.mode !== 'svg') {
      visual.innerHTML = machineSvg();
      visual.dataset.mode = 'svg';
    }
  }

  private setPhase(phase: Phase, silent = false): void {
    const changed = phase !== this.phase;
    const wasError = this.phase === 'error';
    this.phase = phase;
    this.setAttribute('phase', phase);
    if (changed && (phase === 'error' || wasError)) this.renderVisual(this.sheetKey());
    if (changed && !silent) {
      const msg = messageFor(this.opts.drink, phase);
      if (msg && this.opts.messages !== false) this.$('.status').textContent = msg;
    }
    if (silent && this.opts.messages !== false) {
      this.$('.status').textContent = messageFor(this.opts.drink, phase) || messageFor(this.opts.drink, 'extraction');
    }
    const pumping = phase === 'preinfusion' || phase === 'extraction' || phase === 'blonding';
    if (pumping) this.sound.startPump();
  }

  private paint(): void {
    const drink = this.opts.drink;
    if (this.phase !== 'error' && this.phase !== 'ready') {
      const phase = phaseFor(drink, this.shown);
      if (phase !== this.phase) this.setPhase(phase);
    }
    const bar = this.phase === 'error' ? 4 + Math.random() * 7 : PRESSURE[this.phase];
    const sheet = sheetFor(this.sheetKey());
    const visual = this.$('.visual');
    if (sheet && visual.dataset.mode === 'sprite') {
      const frame =
        this.phase === 'error'
          ? Math.floor(performance.now() / 120) % sheet.frames
          : frameFor(drink, this.shown, sheet.frames);
      paintSprite(visual.firstElementChild as HTMLElement, sheet, frame);
    } else {
      paintSvg(this.root, drink, this.phase, this.phase === 'error' ? 25 : this.shown, bar);
    }

    const determinate = !this.hasAttribute('indeterminate');
    const fill = this.$('.bar > div');
    const progressbar = this.$('.bar');
    if (determinate) {
      const value = Math.round(this.progress ?? this.shown);
      fill.style.width = `${value}%`;
      progressbar.setAttribute('aria-valuenow', String(value));
    } else {
      fill.style.width = '';
      progressbar.removeAttribute('aria-valuenow');
    }
    this.$('.pressure').textContent = UI_TEXT.pressure(Math.round(bar));
    // 0 bar points down-left, 12 bar down-right (270° sweep).
    this.$('.gauge').style.setProperty('--needle', `${-135 + (Math.min(12, bar) / 12) * 270}deg`);
  }

  private startLoop(): void {
    if (this.raf) return;
    this.lastFrameTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(100, now - this.lastFrameTime);
      this.lastFrameTime = now;
      if (this.phase === 'error') {
        this.paint();
      } else if (this.progress === null) {
        if (!reducedMotion()) {
          const loop = LOOP[this.opts.drink];
          const t = ((now - this.loopStart) / 1000 / loop.seconds) % 1;
          this.shown = loop.from + (loop.to - loop.from) * t;
          this.paint();
        }
      } else if (Math.abs(this.progress - this.shown) > 0.05) {
        // Ease toward the real progress so the pour never jumps.
        this.shown += (this.progress - this.shown) * Math.min(1, dt / 180);
        this.paint();
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private startMessages(): void {
    this.stopMessages();
    if (this.opts.messages === false) return;
    const pool = this.opts.messages.length ? this.opts.messages : RSE_MESSAGES;
    this.messageTimer = setInterval(() => {
      if (this.progress !== null || this.phase === 'error') return;
      this.messageIndex = (this.messageIndex + 1) % pool.length;
      this.$('.status').textContent = pool[this.messageIndex];
    }, MESSAGE_EVERY_MS);
  }

  private stopMessages(): void {
    if (this.messageTimer) clearInterval(this.messageTimer);
    this.messageTimer = undefined;
  }

  private emit(type: string): void {
    const detail: LoaderEventDetail = { value: this.progress, phase: this.phase, drink: this.opts.drink };
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }
}
