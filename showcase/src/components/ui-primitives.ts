// Shared SVG icons, pointer-tracked radial spotlights, and segmented glider physics.

export const ICON_ARROW_UP_RIGHT = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5"/><path d="M5.5 4.5h6v6"/></svg>`;

export const ICON_ARROW_RIGHT = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8h9"/><path d="m8.5 4 4 4-4 4"/></svg>`;

export const ICON_ARROW_DOWN = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3.5v9"/><path d="m4 8.5 4 4 4-4"/></svg>`;

export const ICON_PLAY = `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 3.4a.6.6 0 0 1 .9-.52l7.4 4.6a.6.6 0 0 1 0 1.04l-7.4 4.6a.6.6 0 0 1-.9-.52V3.4Z"/></svg>`;

export const ICON_PAUSE = `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="4" y="3" width="2.8" height="10" rx="1"/><rect x="9.2" y="3" width="2.8" height="10" rx="1"/></svg>`;

export const ICON_COPY = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M3.5 10.5H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5"/></svg>`;

export const ICON_CHECK = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-6.5"/></svg>`;

export const ICON_CUP = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5h8.5v3a4.25 4.25 0 0 1-8.5 0v-3Z"/><path d="M11.5 7.2h1.2a1.8 1.8 0 0 1 0 3.6h-1.2"/><path d="M5.5 3.5c0-1 1-1.2 1-2M8.5 3.5c0-1 1-1.2 1-2"/></svg>`;

export const ICON_ALERT = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.4 14 13H2L8 2.4Z"/><path d="M8 6.5v3"/><circle cx="8" cy="11.2" r=".5" fill="currentColor"/></svg>`;

export const ICON_INFINITY = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 10.2c-1 .9-2.7.9-3.6-.1a2.5 2.5 0 0 1 0-3.5c.9-1 2.6-1 3.6-.1l3.6 3.7c1 .9 2.7.9 3.6-.1a2.5 2.5 0 0 0 0-3.5c-.9-1-2.6-1-3.6-.1l-3.6 3.7Z"/></svg>`;

export const ICON_GAUGE = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 12.2a6 6 0 1 1 9.6 0"/><path d="M8 9.2 10.8 6"/></svg>`;

export const ICON_SPARK = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v2.2M8 11.8V14M2 8h2.2M11.8 8H14M4 4l1.5 1.5M10.5 10.5 12 12M12 4l-1.5 1.5M5.5 10.5 4 12"/></svg>`;

/** Lightweight delegated radial spotlight tracker on `[data-spotlight]` elements. */
let spotlightBound = false;

export function bindSpotlights(): void {
  if (spotlightBound) return;
  spotlightBound = true;
  document.addEventListener(
    'pointermove',
    (e) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>('[data-spotlight]');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
      target.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
    },
    { passive: true },
  );
}

/** Positions `.segmented__glider` behind the currently active segmented option. */
export function syncSegmentedGlider(container: HTMLElement | null): void {
  if (!container) return;
  const glider = container.querySelector<HTMLElement>('.segmented__glider');
  const active = container.querySelector<HTMLElement>(
    '.segmented__btn.is-active, .segmented__btn[aria-checked="true"], .segmented__btn[aria-selected="true"]',
  );
  if (!glider || !active) return;

  const w = active.offsetWidth;
  const x = active.offsetLeft;
  if (w === 0) return;

  glider.style.width = `${w}px`;
  glider.style.transform = `translateX(${x}px)`;
}

/** Attaches a ResizeObserver to keep a `.segmented` glider aligned on font load or language changes. */
export function observeSegmented(container: HTMLElement | null): void {
  if (!container) return;
  syncSegmentedGlider(container);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncSegmentedGlider(container));
    ro.observe(container);
  }
}

/** Updates CSS `--pct` track fill variable on a `.machined-range` slider. */
export function syncRangeFill(input: HTMLInputElement): void {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const val = Number(input.value || 0);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  input.style.setProperty('--pct', `${pct.toFixed(1)}%`);
}
