export const STYLES = /* css */ `
:host {
  --litha-primary: #00582C;
  --litha-bg: #fbf7f0;
  --litha-text: #1f1a16;
  --litha-crema: #c68b4e;
  --litha-radius: 18px;
  --litha-font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: none;
  font-family: var(--litha-font);
}
:host([open]) { display: block; }
.backdrop {
  position: absolute; inset: 0;
  background: rgb(10 20 14 / 0.55);
  animation: fade .25s ease-out;
}
.dialog {
  position: absolute; left: 50%; top: 50%;
  transform: translate(-50%, -50%);
  width: min(92vw, 360px);
  max-height: 92vh;
  overflow: auto;
  box-sizing: border-box;
  padding: 20px 20px 16px;
  background: var(--litha-bg);
  color: var(--litha-text);
  border-radius: var(--litha-radius);
  box-shadow: 0 20px 60px rgb(0 0 0 / .35);
  text-align: center;
  animation: pop .3s cubic-bezier(.2,.9,.3,1.2);
}
.dialog:focus { outline: none; }
.dialog:focus-visible { outline: 3px solid var(--litha-primary); outline-offset: 3px; }
.title { margin: 0 0 8px; font-size: 1rem; font-weight: 700; color: var(--litha-primary); }
.stage { position: relative; margin: 0 auto; width: 100%; max-width: 280px; }
.machine { display: block; width: 100%; height: auto; }
.clip { display: block; width: 100%; height: auto; border-radius: 12px; background: #141816; pointer-events: none; }
.still { width: 100%; background-size: cover; background-repeat: no-repeat; border-radius: 12px; }
.steam { position: absolute; left: 50%; top: 52%; width: 40px; height: 60px; transform: translateX(-50%); pointer-events: none; opacity: 0; transition: opacity .6s; }
.steam span {
  position: absolute; bottom: 0; width: 6px; height: 34px; border-radius: 50%;
  background: linear-gradient(to top, rgb(255 255 255 / .55), transparent);
  filter: blur(2px);
  animation: steam 2.4s ease-in infinite;
}
.steam span:nth-child(1) { left: 8px; }
.steam span:nth-child(2) { left: 18px; animation-delay: .8s; }
.steam span:nth-child(3) { left: 28px; animation-delay: 1.6s; }
:host([phase="ready"]) .steam { opacity: 1; }
:host([phase="error"]) .stage { animation: shake .35s linear infinite; }
/* Channeling spurts drawn over the still error frame (still mode). */
.spray-fx { position: absolute; left: var(--litha-spout-x, 50%); top: var(--litha-spout-y, 58%); width: 0; height: 0; display: none; pointer-events: none; }
:host([phase="error"]) .visual[data-mode="still"] ~ .spray-fx { display: block; }
.spray-fx i {
  position: absolute; left: 0; top: 0; width: 4px; height: 4px; border-radius: 50%;
  background: #d7b48a; opacity: 0;
  animation: spurt 0.9s ease-out infinite;
}
.spray-fx i:nth-child(2) { animation-delay: .15s; --dx: 26px; --dy: 30px; }
.spray-fx i:nth-child(3) { animation-delay: .3s; --dx: -18px; --dy: 34px; }
.spray-fx i:nth-child(4) { animation-delay: .45s; --dx: 34px; --dy: 18px; }
.spray-fx i:nth-child(5) { animation-delay: .6s; --dx: 12px; --dy: 40px; }
.spray-fx i:nth-child(6) { animation-delay: .75s; --dx: -28px; --dy: 22px; }
.status { min-height: 2.6em; margin: 10px 0 8px; font-size: .9rem; line-height: 1.3; }
.bar { height: 8px; border-radius: 4px; background: rgb(0 0 0 / .1); overflow: hidden; }
.bar > div { height: 100%; width: 0; background: var(--litha-primary); transition: width .2s linear; }
:host([indeterminate]) .bar > div { width: 35%; animation: slide 1.6s ease-in-out infinite; }
.meta { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: .8rem; opacity: .85; }
.gauge { display: inline-flex; align-items: center; gap: 6px; }
.gauge svg { width: 34px; height: 34px; }
.gauge-rim { fill: #c9cfcc; }
.gauge-face { fill: #fbfbf8; stroke: #8b9491; stroke-width: .6; }
.gauge-ticks line { stroke: #2b2b2b; stroke-width: .8; }
/* 8-10 bar: the extraction sweet spot. */
.gauge-zone { fill: none; stroke: var(--litha-primary); stroke-width: 2.4; }
.gauge-needle {
  stroke: #c0392b; stroke-width: 1.6; stroke-linecap: round;
  transform-origin: 20px 20px; transform: rotate(var(--needle, -135deg));
  transition: transform .35s cubic-bezier(.3,1.6,.5,1);
}
:host([phase="error"]) .gauge-needle { transition-duration: .12s; }
.gauge-hub { fill: #2b2b2b; }
.actions { display: none; gap: 8px; justify-content: center; margin-top: 12px; }
:host([phase="error"]) .actions { display: flex; }
button {
  font: inherit; font-size: .85rem; cursor: pointer;
  min-height: 36px; padding: 6px 14px; border-radius: 999px;
  border: 2px solid var(--litha-primary); background: transparent; color: var(--litha-primary);
}
button.primary { background: var(--litha-primary); color: #fff; }
button:focus-visible { outline: 3px solid var(--litha-crema); outline-offset: 2px; }
.sound { border: none; min-height: 32px; padding: 4px 8px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@keyframes fade { from { opacity: 0; } }
@keyframes pop { from { opacity: 0; transform: translate(-50%, -46%) scale(.96); } }
@keyframes steam { 0% { transform: translateY(0) scaleX(1); opacity: 0; } 30% { opacity: .9; } 100% { transform: translateY(-40px) scaleX(1.8); opacity: 0; } }
@keyframes spurt { 0% { transform: translate(0, 0); opacity: .95; } 100% { transform: translate(var(--dx, 20px), var(--dy, 36px)) scale(.6); opacity: 0; } }
@keyframes shake { 25% { transform: translateX(-2px); } 75% { transform: translateX(2px); } }
@keyframes slide { from { transform: translateX(-100%); } to { transform: translateX(300%); } }
@media (prefers-reduced-motion: reduce) {
  .backdrop, .dialog, .steam span, .spray-fx i, :host([phase="error"]) .stage, :host([indeterminate]) .bar > div { animation: none; }
  .bar > div, .gauge-needle { transition: none; }
  :host([indeterminate]) .bar > div { width: 100%; opacity: .35; }
}
`;
