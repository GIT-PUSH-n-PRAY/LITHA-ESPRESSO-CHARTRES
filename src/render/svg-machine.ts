import type { Drink, Phase } from '../../shared/types';

// Vector fallback: used before the sprite sheets are ready, and as a tiny alternative to them.
// Front view: green machine, horizontal bottomless portafilter, double-walled glass.

const GLASS_TOP = 150;
const GLASS_BOTTOM = 222;
const GLASS_HEIGHT = GLASS_BOTTOM - GLASS_TOP;

export function machineSvg(): string {
  return `
<svg class="machine" viewBox="0 0 200 260" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="steel" x1="0" x2="1">
      <stop offset="0" stop-color="#9aa3a0"/><stop offset=".5" stop-color="#e6ebe9"/><stop offset="1" stop-color="#8b9491"/>
    </linearGradient>
    <linearGradient id="coffee" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#6b3a1c"/><stop offset="1" stop-color="#2a1309"/>
    </linearGradient>
    <clipPath id="glass-clip"><rect x="74" y="${GLASS_TOP}" width="52" height="${GLASS_HEIGHT}" rx="6"/></clipPath>
  </defs>
  <rect x="28" y="18" width="144" height="80" rx="8" fill="var(--litha-primary)"/>
  <rect x="40" y="98" width="120" height="136" fill="var(--litha-primary)" opacity=".92"/>
  <circle cx="100" cy="52" r="17" fill="#f4f4f1" stroke="url(#steel)" stroke-width="4"/>
  <line class="needle" x1="100" y1="52" x2="100" y2="40" stroke="#c0392b" stroke-width="2" stroke-linecap="round"/>
  <rect x="78" y="98" width="44" height="18" fill="url(#steel)"/>
  <rect x="30" y="118" width="46" height="9" rx="4.5" fill="#1c1c1c"/>
  <path d="M76 116 h48 v6 q0 10 -24 12 q-24 -2 -24 -12z" fill="url(#steel)"/>
  <rect class="stream" x="98.6" y="133" width="2.8" height="0" rx="1.4" fill="#5a2f14"/>
  <g class="spray" opacity="0">
    <path d="M104 134 q14 6 26 4" stroke="#c9a77c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="132" cy="146" r="1.6" fill="#c9a77c"/><circle cx="126" cy="156" r="1.2" fill="#c9a77c"/>
  </g>
  <g clip-path="url(#glass-clip)">
    <rect class="milk" x="74" y="${GLASS_BOTTOM}" width="52" height="0" fill="#f6f1e7"/>
    <rect class="liquid" x="74" y="${GLASS_BOTTOM}" width="52" height="0" fill="url(#coffee)"/>
    <rect class="crema" x="74" y="${GLASS_BOTTOM}" width="52" height="0" fill="var(--litha-crema)"/>
  </g>
  <rect x="72" y="${GLASS_TOP - 2}" width="56" height="${GLASS_HEIGHT + 4}" rx="8" fill="none" stroke="#dfe7e4" stroke-opacity=".7" stroke-width="2.5"/>
  <rect x="36" y="224" width="128" height="8" rx="2" fill="url(#steel)"/>
  <rect x="40" y="232" width="120" height="14" rx="4" fill="var(--litha-primary)"/>
</svg>`;
}

/** Updates the vector scene for a drink, a phase and a fill level (0-100). */
export function paintSvg(root: ParentNode, drink: Drink, phase: Phase, fill: number, bar: number): void {
  const q = <T extends Element>(sel: string) => root.querySelector<T>(sel);
  const liquid = q<SVGRectElement>('.liquid');
  const crema = q<SVGRectElement>('.crema');
  const milk = q<SVGRectElement>('.milk');
  const stream = q<SVGRectElement>('.stream');
  const spray = q<SVGGElement>('.spray');
  const needle = q<SVGLineElement>('.needle');
  if (!liquid || !crema || !milk || !stream || !spray || !needle) return;

  const isMilkDrink = drink === 'cappuccino' || drink === 'cafe-creme' || drink === 'latte-macchiato';
  const level = (fill / 100) * GLASS_HEIGHT * (drink === 'ristretto' ? 0.55 : 0.85);
  const milkShare = isMilkDrink ? 0.55 : 0;
  const coffeeH = level * (1 - milkShare);
  const milkH = level * milkShare;
  const cremaH = Math.min(6, level * 0.12);

  milk.setAttribute('y', String(GLASS_BOTTOM - milkH));
  milk.setAttribute('height', String(milkH));
  liquid.setAttribute('y', String(GLASS_BOTTOM - milkH - coffeeH));
  liquid.setAttribute('height', String(coffeeH));
  crema.setAttribute('y', String(GLASS_BOTTOM - level - cremaH));
  crema.setAttribute('height', String(level > 2 ? cremaH : 0));

  const pouring = phase === 'preinfusion' || phase === 'extraction' || phase === 'blonding';
  const streamTop = 133;
  const streamLen = pouring ? GLASS_BOTTOM - level - streamTop : 0;
  stream.setAttribute('height', String(phase === 'preinfusion' ? Math.min(6, streamLen) : Math.max(0, streamLen)));
  stream.setAttribute('fill', phase === 'blonding' ? '#c99a5b' : '#5a2f14');
  spray.setAttribute('opacity', phase === 'error' ? '1' : '0');

  // Gauge: 0 bar points down-left, 12 bar down-right.
  const angle = -135 + (bar / 12) * 270;
  needle.setAttribute('transform', `rotate(${angle} 100 52)`);
}
