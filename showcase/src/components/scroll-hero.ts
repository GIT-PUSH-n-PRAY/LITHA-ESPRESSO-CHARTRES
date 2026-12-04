import { clamp, phaseFor } from '../loader-lib/src/index';
import { PRESSURE } from '../loader-lib/src/core/phases';
import { COPY, type Lang } from '../data/i18n';
import { HERO_FRAMES } from '../data/studio-manifest';
import { ICON_ARROW_DOWN, ICON_ARROW_UP_RIGHT } from './ui-primitives';

export interface ScrollHeroController {
  setLang(lang: Lang): void;
  setReducedMotion(reduced: boolean): void;
}

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function mountScrollHero(
  root: HTMLElement,
  initialLang: Lang,
  onLaunchModal: () => void,
): ScrollHeroController {
  let lang: Lang = initialLang;
  let forceReduced = false;

  const isReduced = (): boolean =>
    forceReduced || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);

  root.innerHTML = `
    <div class="scroll-stage">
      <div class="hero-headline" id="hero-headline">
        <div class="hero-eyebrow" data-h="eyebrow"></div>
        <h1 class="hero-title"><span data-h="title1"></span> <em data-h="titleItalic"></em></h1>
        <p class="hero-subtitle" data-h="subtitle"></p>
        <div class="hero-actions">
          <button type="button" class="btn btn--primary" id="hero-launch-btn" data-spotlight>
            <span data-h="primaryCta"></span>
            <span class="btn__chip" aria-hidden="true">${ICON_ARROW_UP_RIGHT}</span>
          </button>
          <a class="btn btn--glass" href="#bench" data-spotlight>
            <span data-h="secondaryCta"></span>
            ${ICON_ARROW_DOWN}
          </a>
        </div>
        <p class="hero-reduced-banner" data-h="reducedNotice"></p>
      </div>

      <div class="stage-grid">
        <div class="hero-chapters" id="hero-chapters"></div>

        <div class="machine-stage">
          <div class="machine-aura" id="machine-aura"></div>
          <div class="machine-canvas-wrap">
            <div class="caliper-tick caliper-tick--left" aria-hidden="true"></div>
            <canvas
              id="hero-canvas"
              class="machine-canvas"
              width="${HERO_FRAMES.w}"
              height="${HERO_FRAMES.h}"
              aria-label="Animation d'extraction Litha Espresso pilotée par le défilement"
            ></canvas>
            <div class="caliper-tick caliper-tick--right" aria-hidden="true"></div>
          </div>
        </div>

        <aside class="hero-hud" aria-label="Télémétrie d'extraction">
          <div class="hud-panel">
            <div class="hud-panel__header">
              <span data-h="telemetryTitle"></span>
              <span id="hud-phase-tag" class="tabular">PREINFUSION</span>
            </div>
            <div class="hud-gauge-row">
              <svg class="manometer-svg" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="45" fill="#121411" stroke="#c88d51" stroke-opacity="0.45" stroke-width="2" />
                <circle cx="50" cy="50" r="39" fill="#181b16" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
                <path d="M 73.5 26.5 A 33 33 0 0 1 83 50" fill="none" stroke="#1f7a4c" stroke-width="4.5" stroke-linecap="round" />
                <line x1="50" y1="50" x2="50" y2="17" stroke="#e4b480" stroke-width="2.6" stroke-linecap="round" id="hero-needle" class="manometer-needle" />
                <circle cx="50" cy="50" r="4.2" fill="#c88d51" />
              </svg>
              <div class="hud-readouts">
                <div class="readout-item readout-item--accent">
                  <span data-h="pressureLabel"></span>
                  <strong id="hud-bar" class="tabular">3.0 BAR</strong>
                </div>
                <div class="readout-item">
                  <span data-h="timerLabel"></span>
                  <strong id="hud-timer" class="tabular">00:00.0</strong>
                </div>
                <div class="readout-item">
                  <span data-h="yieldLabel"></span>
                  <strong id="hud-yield" class="tabular">0.0 g</strong>
                </div>
                <div class="readout-item">
                  <span data-h="frameLabel"></span>
                  <strong id="hud-frame" class="tabular">01 / ${HERO_FRAMES.count}</strong>
                </div>
              </div>
            </div>
          </div>

          <div class="hud-code" aria-label="Appel JavaScript synchronisé">
            <div class="hud-code-line" data-cline="0"><span class="hud-code-num">01</span><code>LithaLoader.start({ drink: 'espresso', progress: 0 });</code></div>
            <div class="hud-code-line" data-cline="1"><span class="hud-code-num">02</span><code>const res = await fetch('/api/dataset.json');</code></div>
            <div class="hud-code-line" data-cline="2"><span class="hud-code-num">03</span><code id="hud-live-call">LithaLoader.setProgress(0);</code></div>
            <div class="hud-code-line" data-cline="3"><span class="hud-code-num">04</span><code>await LithaLoader.stop(); // 200 OK · crema ready</code></div>
          </div>
        </aside>

        <nav class="sight-rail" aria-label="Saut rapide par phase">
          <div class="sight-track"><div class="sight-fill" id="sight-fill"></div></div>
          <div class="sight-stops" id="sight-stops"></div>
        </nav>
      </div>

      <div class="hero-footer-cue">
        <div class="scroll-pill">
          <span class="scroll-pill__chevron" aria-hidden="true">↓</span>
          <span data-h="scrollPrompt"></span>
          <span id="hud-pct-foot" class="tabular">· 0 %</span>
        </div>
        <a class="btn btn--glass btn--sm" href="#bench" data-spotlight>
          <span data-h="skipToBench"></span>
          ${ICON_ARROW_DOWN}
        </a>
      </div>
    </div>
  `;

  root.querySelector<HTMLButtonElement>('#hero-launch-btn')!.addEventListener('click', onLaunchModal);

  const canvas = root.querySelector<HTMLCanvasElement>('#hero-canvas')!;
  const ctx = canvas.getContext('2d')!;
  const chaptersHost = root.querySelector<HTMLElement>('#hero-chapters')!;
  const stopsHost = root.querySelector<HTMLElement>('#sight-stops')!;
  const needle = root.querySelector<SVGLineElement>('#hero-needle')!;
  const barEl = root.querySelector<HTMLElement>('#hud-bar')!;
  const timerEl = root.querySelector<HTMLElement>('#hud-timer')!;
  const yieldEl = root.querySelector<HTMLElement>('#hud-yield')!;
  const frameEl = root.querySelector<HTMLElement>('#hud-frame')!;
  const phaseTagEl = root.querySelector<HTMLElement>('#hud-phase-tag')!;
  const liveCallEl = root.querySelector<HTMLElement>('#hud-live-call')!;
  const sightFillEl = root.querySelector<HTMLElement>('#sight-fill')!;
  const footPctEl = root.querySelector<HTMLElement>('#hud-pct-foot')!;
  const headlineEl = root.querySelector<HTMLElement>('#hero-headline')!;
  const auraEl = root.querySelector<HTMLElement>('#machine-aura')!;
  const codeLines = Array.from(root.querySelectorAll<HTMLElement>('[data-cline]'));

  const total = HERO_FRAMES.count;
  const frames: Array<HTMLImageElement | null> = new Array(total).fill(null);
  const loaded = new Array<boolean>(total).fill(false);
  let lastDrawnIdx = -1;

  function loadFrame(idx: number): Promise<void> {
    if (frames[idx]) return Promise.resolve();
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        loaded[idx] = true;
        if (lastDrawnIdx === -1 || Math.abs(idx - Math.round(currentProg * (total - 1))) <= 3) {
          drawFrame(Math.round(currentProg * (total - 1)));
        }
        resolve();
      };
      img.onerror = () => resolve();
      img.src = `./frames/espresso/f_${pad3(idx)}.webp`;
      frames[idx] = img;
    });
  }

  async function warmFrames() {
    await Promise.all([loadFrame(0), loadFrame(total - 1)]);
    const coarse: number[] = [];
    const rest: number[] = [];
    for (let i = 1; i < total - 1; i++) {
      if (i % 6 === 0) coarse.push(i);
      else rest.push(i);
    }
    await Promise.all(coarse.map(loadFrame));
    for (let i = 0; i < rest.length; i += 6) {
      await Promise.all(rest.slice(i, i + 6).map(loadFrame));
    }
  }

  function nearestLoaded(target: number): number {
    if (loaded[target]) return target;
    for (let offset = 1; offset < total; offset++) {
      if (target - offset >= 0 && loaded[target - offset]) return target - offset;
      if (target + offset < total && loaded[target + offset]) return target + offset;
    }
    return -1;
  }

  function drawFrame(idx: number) {
    const pick = nearestLoaded(idx);
    if (pick === -1 || pick === lastDrawnIdx) return;
    const img = frames[pick];
    if (!img || !img.complete || img.naturalWidth === 0) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    lastDrawnIdx = pick;
  }

  function renderText() {
    const t = COPY[lang].hero;
    const map: Record<string, string> = {
      eyebrow: t.eyebrow,
      title1: t.titleLine1,
      titleItalic: t.titleItalic,
      subtitle: t.subtitle,
      primaryCta: t.primaryCta,
      secondaryCta: t.secondaryCta,
      telemetryTitle: t.telemetryTitle,
      pressureLabel: t.pressureLabel,
      timerLabel: t.timerLabel,
      yieldLabel: t.yieldLabel,
      frameLabel: t.frameLabel,
      scrollPrompt: t.scrollPrompt,
      skipToBench: t.skipToBench,
      reducedNotice: t.reducedNotice,
    };
    Object.entries(map).forEach(([k, val]) => {
      const el = root.querySelector<HTMLElement>(`[data-h="${k}"]`);
      if (el) el.textContent = val;
    });

    chaptersHost.innerHTML = t.chapters
      .map(
        (ch, i) => `
      <article class="chapter-card" data-chapter="${i}">
        <div class="chapter-meta">
          <span class="chapter-num">PHASE ${ch.index}</span>
          <span class="chapter-badge">${ch.phaseBadge}</span>
        </div>
        <h2>${ch.title}</h2>
        <p>${ch.body}</p>
        <code class="chapter-call">${ch.networkEquiv}</code>
      </article>`,
      )
      .join('');

    stopsHost.innerHTML = t.chapters
      .map(
        (ch, i) => `
      <button type="button" class="sight-stop" data-jump="${i}" aria-label="${ch.title}">
        <span class="sight-stop__label">${ch.title}</span>
        <span>${ch.index}</span>
      </button>`,
      )
      .join('');

    stopsHost.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.jump);
        const ch = COPY[lang].hero.chapters[idx];
        const midPct = (ch.range[0] + ch.range[1]) / 200;
        const scrollable = Math.max(1, root.offsetHeight - window.innerHeight);
        const top = root.offsetTop + midPct * scrollable;
        window.scrollTo({ top, behavior: isReduced() ? 'auto' : 'smooth' });
      });
    });

    updateTelemetry(currentProg);
  }

  let targetProg = 0;
  let currentProg = 0;
  let rafId = 0;

  function computeScrollProgress(): number {
    const rect = root.getBoundingClientRect();
    const scrollable = Math.max(1, root.offsetHeight - window.innerHeight);
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function updateTelemetry(prog: number) {
    const pct = Math.round(prog * 100);
    const frameIdx = Math.min(total - 1, Math.round(prog * (total - 1)));
    drawFrame(frameIdx);

    const phase = phaseFor('espresso', pct);
    let bar = PRESSURE[phase];
    if (pct < 5) bar = (pct / 5) * 3;
    else if (pct >= 15 && pct < 30) bar = 3 + ((pct - 15) / 15) * 6;
    else if (pct >= 96) bar = Math.max(0, 8 * (1 - (pct - 96) / 4));

    const angle = -135 + (Math.min(12, bar) / 12) * 270;
    needle.style.transform = `rotate(${angle.toFixed(1)}deg)`;
    barEl.textContent = `${bar.toFixed(1)} BAR`;
    timerEl.textContent = `00:${(prog * 27).toFixed(1).padStart(4, '0')}`;
    yieldEl.textContent = `${(prog * 36).toFixed(1)} g`;
    frameEl.textContent = `${String(frameIdx + 1).padStart(2, '0')} / ${total}`;
    phaseTagEl.textContent = phase.toUpperCase();
    liveCallEl.textContent = `LithaLoader.setProgress(${pct});`;
    sightFillEl.style.height = `${pct}%`;
    footPctEl.textContent = `· ${pct} %`;
    headlineEl.classList.toggle('is-compact', prog > 0.08);
    auraEl.style.opacity = String(0.55 + prog * 0.45);

    const chapters = COPY[lang].hero.chapters;
    let activeChapter = 0;
    chapters.forEach((ch, idx) => {
      if (pct >= ch.range[0] && (pct < ch.range[1] || idx === chapters.length - 1)) {
        activeChapter = idx;
      }
    });

    chaptersHost.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el, i) => {
      el.classList.toggle('is-active', i === activeChapter);
    });
    stopsHost.querySelectorAll<HTMLElement>('[data-jump]').forEach((el, i) => {
      el.classList.toggle('is-active', i === activeChapter);
    });
    const activeLine = chapters[activeChapter]?.codeLine ?? 0;
    codeLines.forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.cline) === activeLine);
    });
  }

  function tick() {
    rafId = 0;
    targetProg = computeScrollProgress();
    if (isReduced()) {
      currentProg = targetProg;
    } else {
      const diff = targetProg - currentProg;
      currentProg = Math.abs(diff) < 0.0008 ? targetProg : currentProg + diff * 0.18;
    }
    updateTelemetry(currentProg);
    if (Math.abs(targetProg - currentProg) >= 0.0008) {
      rafId = requestAnimationFrame(tick);
    }
  }

  const onScroll = () => {
    targetProg = computeScrollProgress();
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  renderText();
  void warmFrames();
  onScroll();

  return {
    setLang(next) {
      lang = next;
      renderText();
    },
    setReducedMotion(reduced) {
      forceReduced = reduced;
      onScroll();
    },
  };
}
