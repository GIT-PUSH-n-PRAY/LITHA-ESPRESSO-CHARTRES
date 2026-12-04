import {
  LOOP,
  LithaLoader,
  clamp,
  phaseFor,
  preloadDrinks,
  timeFor,
} from '../loader-lib/src/index';
import { PRESSURE } from '../loader-lib/src/core/phases';
import { DRINK_NAMES, RSE_MESSAGES, messageFor } from '../loader-lib/src/i18n/fr';
import { COPY, type Lang } from '../data/i18n';
import {
  SCENES,
  generateCode,
  getScene,
  highlightCode,
  type FrameworkTab,
  type SceneId,
} from '../data/scenes';
import { STUDIO_MEDIA } from '../data/studio-manifest';
import {
  ICON_ALERT,
  ICON_ARROW_UP_RIGHT,
  ICON_CHECK,
  ICON_COPY,
  ICON_CUP,
  ICON_GAUGE,
  ICON_INFINITY,
  ICON_PAUSE,
  ICON_PLAY,
  observeSegmented,
  syncRangeFill,
  syncSegmentedGlider,
} from './ui-primitives';

export interface BenchController {
  setLang(lang: Lang): void;
  launchActiveModal(): void;
}

const THEME_PRESETS = [
  { id: 'litha', label: 'Litha Chartres', primary: '#00582C', crema: '#c88d51' },
  { id: 'roast', label: 'Brûlerie', primary: '#854D0E', crema: '#EAB308' },
  { id: 'vitrail', label: 'Vitrail', primary: '#1E40AF', crema: '#93C5FD' },
  { id: 'sienna', label: 'Terre Sienne', primary: '#9A3412', crema: '#FDBA74' },
];

const FRAMEWORK_TABS: Array<{ id: FrameworkTab; label: string; file: string }> = [
  { id: 'vanilla', label: 'Vanilla TS', file: 'loader.ts' },
  { id: 'react', label: 'React', file: 'BrewButton.tsx' },
  { id: 'vue', label: 'Vue 3', file: 'BrewButton.vue' },
  { id: 'nextjs', label: 'Next.js', file: 'action.tsx' },
  { id: 'cdn', label: 'HTML CDN', file: 'index.html' },
];

function preferredExt(): 'webm' | 'mp4' {
  const probe = document.createElement('video');
  if (typeof probe.canPlayType === 'function' && probe.canPlayType('video/webm; codecs="vp9"')) return 'webm';
  return 'mp4';
}

export function mountPlaygroundBench(root: HTMLElement, initialLang: Lang): BenchController {
  let lang: Lang = initialLang;
  let activeSceneId: SceneId = 'espresso';
  let activeFw: FrameworkTab = 'vanilla';
  let mode: 'real' | 'indeterminate' | 'error' = 'real';
  let progress = 38;
  let sound = false;
  let closeOnDone = true;
  let primary = '#00582C';
  let crema = '#c88d51';
  let simRunToken = 0;
  let isSimPlaying = false;
  let errorRaf = 0;
  let rseIdx = 0;
  let events: Array<{ time: string; name: string; payload: string }> = [];

  const videoExt = preferredExt();

  root.innerHTML = `
    <div class="bench-container">
      <div class="section-intro">
        <p class="section-eyebrow" data-b="eyebrow"></p>
        <h2 class="section-title" data-b="title"></h2>
        <p class="section-subtitle" data-b="subtitle"></p>
      </div>

      <div class="scene-bar" role="radiogroup" id="scene-bar"></div>

      <div class="bench-split">
        <aside class="machine-console" aria-label="Console machine interactive">
          <div class="console-header">
            <span class="console-title" data-b="consoleTitle"></span>
            <span class="phase-chip" id="bench-phase-chip" data-phase="extraction">EXTRACTION · 9 BAR</span>
          </div>

          <div class="studio-viewport" id="studio-viewport" data-phase="extraction">
            <video
              id="studio-video"
              class="studio-video"
              muted
              playsinline
              preload="auto"
              aria-hidden="true"
            ></video>
            <img
              id="studio-still"
              class="studio-still"
              src="./studio/error.webp"
              alt="Channeling sur la machine Litha"
              hidden
            />
            <div class="studio-steam" aria-hidden="true"><span></span><span></span><span></span></div>
            <div class="studio-spray" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <div class="studio-hud-overlay">
              <span id="studio-hud-drink" class="tabular">ESPRESSO</span>
              <span id="studio-hud-bar" class="tabular">9 BAR · 38 %</span>
            </div>
          </div>

          <div class="studio-status-line" id="studio-status-line" aria-live="polite"></div>

          <div class="segmented segmented--full" id="bench-mode-segmented" role="radiogroup" aria-label="Mode de chargement" data-tone="default">
            <span class="segmented__glider" aria-hidden="true"></span>
            <button type="button" role="radio" class="segmented__btn" data-mode="real" aria-checked="true">
              ${ICON_GAUGE}<span data-b="modeReal"></span>
            </button>
            <button type="button" role="radio" class="segmented__btn" data-mode="indeterminate" aria-checked="false">
              ${ICON_INFINITY}<span data-b="modeIndet"></span>
            </button>
            <button type="button" role="radio" class="segmented__btn" data-mode="error" aria-checked="false">
              ${ICON_ALERT}<span data-b="modeError"></span>
            </button>
          </div>

          <div class="timeline-panel">
            <div class="timeline-top">
              <label for="bench-scrub" data-b="scrubLabel"></label>
              <span class="tabular" id="bench-scrub-val">38 %</span>
            </div>
            <div class="timeline-bar">
              <button
                type="button"
                class="btn btn--glass btn--icon-only"
                id="btn-play-toggle"
                aria-label="Lancer la simulation"
                title="Lancer la simulation"
                data-spotlight
              >${ICON_PLAY}</button>
              <input id="bench-scrub" class="machined-range" type="range" min="0" max="100" step="1" value="38" />
              <span class="timeline-pct tabular" id="bench-scrub-pct">38%</span>
              <button type="button" class="btn btn--ghost" id="btn-serve">
                ${ICON_CHECK}<span data-b="serveBtn"></span>
              </button>
            </div>
            <p class="cap-note" id="ristretto-cap-note" hidden></p>
          </div>

          <button type="button" class="btn btn--contrast" id="btn-open-modal" data-spotlight>
            <span id="btn-open-modal-label"></span>
            <span class="btn__chip" aria-hidden="true">${ICON_ARROW_UP_RIGHT}</span>
          </button>

          <div class="console-options">
            <div class="swatch-row">
              <span data-b="themeLabel"></span>
              <div class="swatch-group" id="theme-swatches"></div>
              <label class="color-jewel" title="Couleur personnalisée">
                <span class="color-jewel__dot" id="bench-color-dot" style="background:#00582C"></span>
                <span id="bench-color-hex">#00582C</span>
                <input type="color" id="bench-color-picker" value="#00582C" aria-label="Couleur principale" />
              </label>
            </div>

            <div class="switches-grid">
              <div class="switch-row">
                <span id="lbl-sound-switch" data-b="soundLabel"></span>
                <button
                  type="button"
                  role="switch"
                  aria-checked="false"
                  aria-labelledby="lbl-sound-switch"
                  class="ui-switch"
                  id="bench-sound-switch"
                ><span class="ui-switch__thumb"></span></button>
              </div>
              <div class="switch-row">
                <span id="lbl-close-switch" data-b="closeOnDoneLabel"></span>
                <button
                  type="button"
                  role="switch"
                  aria-checked="true"
                  aria-labelledby="lbl-close-switch"
                  class="ui-switch"
                  id="bench-close-switch"
                ><span class="ui-switch__thumb"></span></button>
              </div>
            </div>
          </div>

          <div class="event-log-box">
            <div class="event-log-head">
              <span data-b="eventLogTitle"></span>
              <button type="button" class="btn btn--ghost" id="clear-event-log"></button>
            </div>
            <ul class="event-log-list" id="event-log-list"></ul>
          </div>
        </aside>

        <article class="integration-sheet" aria-live="polite">
          <div class="sheet-body">
            <header class="sheet-header">
              <div>
                <span class="sheet-badge" id="sheet-badge"></span>
                <h3 class="sheet-title" id="sheet-title"></h3>
                <p class="sheet-lead" id="sheet-lead"></p>
              </div>
              <div class="payload-chip">
                <span data-b="assetWeightTitle"></span>
                <strong id="sheet-payload" class="tabular"></strong>
              </div>
            </header>

            <div class="spec-grid">
              <div class="spec-card">
                <h4 data-b="whenToUse"></h4>
                <p id="sheet-usecase"></p>
              </div>
              <div class="spec-card">
                <h4 data-b="checklistTitle"></h4>
                <ol class="checklist" id="sheet-checklist"></ol>
              </div>
            </div>

            <div class="phase-map">
              <h4 class="phase-map__title" data-b="phaseMapTitle"></h4>
              <div class="phase-segments" id="phase-segments"></div>
            </div>
          </div>

          <div class="code-studio">
            <div class="code-studio__bar">
              <div class="segmented" role="tablist" id="code-tabs">
                <span class="segmented__glider" aria-hidden="true"></span>
              </div>
              <div class="code-studio__right">
                <span class="code-filename" id="code-filename">loader.ts</span>
                <button type="button" class="btn btn--glass btn--sm" id="copy-bench-code" data-spotlight></button>
              </div>
            </div>
            <pre class="code-pre"><code id="bench-code-block"></code></pre>
          </div>
        </article>
      </div>
    </div>
  `;

  const sceneBar = root.querySelector<HTMLElement>('#scene-bar')!;
  const viewport = root.querySelector<HTMLElement>('#studio-viewport')!;
  const video = root.querySelector<HTMLVideoElement>('#studio-video')!;
  const still = root.querySelector<HTMLImageElement>('#studio-still')!;
  const phaseChip = root.querySelector<HTMLElement>('#bench-phase-chip')!;
  const hudDrink = root.querySelector<HTMLElement>('#studio-hud-drink')!;
  const hudBar = root.querySelector<HTMLElement>('#studio-hud-bar')!;
  const statusLine = root.querySelector<HTMLElement>('#studio-status-line')!;
  const modeSegmented = root.querySelector<HTMLElement>('#bench-mode-segmented')!;
  const playBtn = root.querySelector<HTMLButtonElement>('#btn-play-toggle')!;
  const serveBtn = root.querySelector<HTMLButtonElement>('#btn-serve')!;
  const scrubInput = root.querySelector<HTMLInputElement>('#bench-scrub')!;
  const scrubVal = root.querySelector<HTMLElement>('#bench-scrub-val')!;
  const scrubPct = root.querySelector<HTMLElement>('#bench-scrub-pct')!;
  const ristrettoNote = root.querySelector<HTMLElement>('#ristretto-cap-note')!;
  const swatchesHost = root.querySelector<HTMLElement>('#theme-swatches')!;
  const colorPicker = root.querySelector<HTMLInputElement>('#bench-color-picker')!;
  const colorDot = root.querySelector<HTMLElement>('#bench-color-dot')!;
  const colorHex = root.querySelector<HTMLElement>('#bench-color-hex')!;
  const soundSwitch = root.querySelector<HTMLButtonElement>('#bench-sound-switch')!;
  const closeSwitch = root.querySelector<HTMLButtonElement>('#bench-close-switch')!;
  const eventLogList = root.querySelector<HTMLElement>('#event-log-list')!;
  const codeTabsHost = root.querySelector<HTMLElement>('#code-tabs')!;
  const codeFilename = root.querySelector<HTMLElement>('#code-filename')!;
  const codeBlock = root.querySelector<HTMLElement>('#bench-code-block')!;
  const copyCodeBtn = root.querySelector<HTMLButtonElement>('#copy-bench-code')!;

  observeSegmented(modeSegmented);
  observeSegmented(codeTabsHost);

  function nowStamp(): string {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}.${String(d.getMilliseconds()).padStart(3, '0')}`;
  }

  function pushEvent(name: string, payload: string) {
    events = [{ time: nowStamp(), name, payload }, ...events].slice(0, 14);
    renderEventLog();
  }

  function renderEventLog() {
    if (events.length === 0) {
      eventLogList.innerHTML = `<li class="event-log-empty">${COPY[lang].bench.eventLogEmpty}</li>`;
      return;
    }
    eventLogList.innerHTML = events
      .map(
        (ev) => `
      <li class="event-log-item" data-evt="${ev.name}">
        <span class="event-dot" aria-hidden="true"></span>
        <span class="event-log-time">${ev.time}</span>
        <span><strong>${ev.name}</strong> ${ev.payload}</span>
      </li>`,
      )
      .join('');
  }

  const el = LithaLoader.element;
  (['litha:start', 'litha:progress', 'litha:done', 'litha:error', 'litha:retry', 'litha:close'] as const).forEach(
    (evtName) => {
      el.addEventListener(evtName, (e) => {
        const detail = (e as CustomEvent).detail;
        pushEvent(
          evtName,
          detail ? `{ drink: "${detail.drink}", phase: "${detail.phase}", value: ${detail.value ?? 'null'} }` : '{}',
        );
      });
    },
  );

  function syncPlayButton() {
    const t = COPY[lang].bench;
    playBtn.innerHTML = isSimPlaying ? ICON_PAUSE : ICON_PLAY;
    const label = isSimPlaying ? t.pauseBtn : t.playBtn;
    playBtn.setAttribute('aria-label', label);
    playBtn.title = label;
  }

  function setProgressUi(pct: number) {
    progress = clamp(Math.round(pct));
    scrubInput.value = String(progress);
    scrubVal.textContent = `${progress} %`;
    scrubPct.textContent = `${progress}%`;
    syncRangeFill(scrubInput);
  }

  function stopInlineTimers() {
    simRunToken++;
    isSimPlaying = false;
    syncPlayButton();
    if (errorRaf) {
      cancelAnimationFrame(errorRaf);
      errorRaf = 0;
    }
    stopChase();
    video.pause();
    video.playbackRate = 1;
    video.loop = false;
  }

  // Real-progress simulation: play the clip toward the target time instead of seeking on
  // every tick. Seeks show one decoded frame at a time, which stutters on phones.
  let chaseTarget = 0;
  let chaseRaf = 0;
  function stopChase() {
    if (chaseRaf) cancelAnimationFrame(chaseRaf);
    chaseRaf = 0;
  }
  function chaseTo(t: number) {
    chaseTarget = t;
    if (video.currentTime > t + 0.25) {
      try {
        video.currentTime = t;
      } catch {
        // wait for metadata
      }
    }
    if (chaseRaf) return;
    const step = () => {
      const gap = chaseTarget - video.currentTime;
      if (gap > 0.03) {
        video.playbackRate = Math.min(4, Math.max(0.5, gap / 0.3));
        if (video.paused) void video.play().catch(() => undefined);
        chaseRaf = requestAnimationFrame(step);
      } else {
        video.pause();
        video.playbackRate = 1;
        chaseRaf = 0;
      }
    };
    chaseRaf = requestAnimationFrame(step);
  }

  function syncModeSegmented() {
    modeSegmented.dataset.tone = mode === 'error' ? 'error' : 'default';
    modeSegmented.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.mode === mode));
    });
    syncSegmentedGlider(modeSegmented);
  }

  function syncVideoFrame(pct: number, forceShowVideo = false, chase = false) {
    const scene = getScene(activeSceneId);
    const isErr = !forceShowVideo && (scene.isError || mode === 'error');

    if (isErr) {
      video.hidden = true;
      still.hidden = false;
      viewport.dataset.phase = 'error';
      phaseChip.dataset.phase = 'error';
      phaseChip.textContent = 'CHANNELING · 11 BAR';
      hudDrink.textContent = DRINK_NAMES[scene.drink].toUpperCase();
      hudBar.textContent = '4–11 BAR · ERR';
      statusLine.textContent = messageFor(scene.drink, 'error');
      return;
    }

    still.hidden = true;
    video.hidden = false;

    const clipMeta = STUDIO_MEDIA.clips[scene.clipKey === 'error' ? 'espresso' : scene.clipKey];
    const targetSrc = `./studio/${clipMeta.src}.${videoExt}`;
    if (video.getAttribute('src') !== targetSrc) {
      setClip(clipMeta.src, targetSrc);
    }

    const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : clipMeta.duration;
    const targetDrink = scene.isError ? 'espresso' : scene.drink;
    const t = timeFor(targetDrink, pct, dur);
    if (chase) {
      chaseTo(t);
    } else {
      stopChase();
      try {
        if (Math.abs(video.currentTime - t) > 0.02) video.currentTime = t;
      } catch {
        // Wait for metadata
      }
    }

    const phase = pct >= 99 ? 'ready' : phaseFor(targetDrink, pct);
    const bar = PRESSURE[phase];
    viewport.dataset.phase = phase;
    phaseChip.dataset.phase = phase;
    phaseChip.textContent = `${phase.toUpperCase()} · ${bar} BAR`;
    hudDrink.textContent = DRINK_NAMES[targetDrink].toUpperCase();
    hudBar.textContent = `${bar} BAR · ${Math.round(pct)} %`;
    statusLine.textContent = messageFor(targetDrink, phase) || messageFor(targetDrink, 'extraction');
  }

  // iOS Safari ignores preload and paints nothing until playback, so each clip gets a
  // poster frame. The first touch on the console also starts the download, so scrubbing
  // shows real frames right away.
  function setClip(name: string, src: string) {
    video.poster = `./studio/${name}.poster.webp`;
    video.setAttribute('src', src);
    video.load();
  }
  let mediaUnlocked = false;
  root.querySelector('.machine-console')?.addEventListener(
    'pointerdown',
    () => {
      if (mediaUnlocked) return;
      mediaUnlocked = true;
      // loadedmetadata below puts the clip back on the current progress.
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA && !video.hidden) video.load();
    },
    { passive: true },
  );

  video.addEventListener('loadedmetadata', () => {
    if (mode !== 'indeterminate') syncVideoFrame(progress);
  });

  function renderSceneButtons() {
    sceneBar.innerHTML = SCENES.map(
      (s, idx) => `
      <button
        type="button"
        class="scene-btn"
        role="radio"
        aria-checked="${String(s.id === activeSceneId)}"
        tabindex="${s.id === activeSceneId ? 0 : -1}"
        data-scene="${s.id}"
        data-idx="${idx}"
        data-spotlight
      >
        <div class="scene-btn__top">
          <span class="scene-btn__icon">
            ${s.isError ? ICON_ALERT : ICON_CUP}
            <span>${s.code}</span>
          </span>
          <span class="scene-btn__kbd">${s.kbd}</span>
        </div>
        <div class="scene-btn__name">${s.label[lang]}</div>
        <div class="scene-btn__tag">${s.tag[lang]}</div>
      </button>`,
    ).join('');

    const buttons = Array.from(sceneBar.querySelectorAll<HTMLButtonElement>('.scene-btn'));
    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => selectScene(btn.dataset.scene as SceneId));
      btn.addEventListener('keydown', (e) => {
        const dir =
          e.key === 'ArrowRight' || e.key === 'ArrowDown'
            ? 1
            : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
              ? -1
              : 0;
        if (!dir) return;
        e.preventDefault();
        const next = buttons[(i + dir + buttons.length) % buttons.length];
        selectScene(next.dataset.scene as SceneId);
        next.focus();
      });
    });
  }

  function renderCopyBtn(copied = false) {
    const t = COPY[lang].bench;
    copyCodeBtn.innerHTML = `${copied ? ICON_CHECK : ICON_COPY}<span>${copied ? t.copiedCode : t.copyCode}</span>`;
  }

  function renderCodeStudio() {
    const scene = getScene(activeSceneId);
    const tabsMarkup = FRAMEWORK_TABS.map(
      (t) => `
      <button
        type="button"
        role="tab"
        class="segmented__btn"
        aria-selected="${String(t.id === activeFw)}"
        data-fw="${t.id}"
      >${t.label}</button>`,
    ).join('');
    codeTabsHost.innerHTML = `<span class="segmented__glider" aria-hidden="true"></span>${tabsMarkup}`;

    codeTabsHost.querySelectorAll<HTMLButtonElement>('[data-fw]').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeFw = tab.dataset.fw as FrameworkTab;
        renderCodeStudio();
      });
    });

    const activeMeta = FRAMEWORK_TABS.find((t) => t.id === activeFw) ?? FRAMEWORK_TABS[0];
    codeFilename.textContent = activeMeta.file;

    const codeText = generateCode(scene, activeFw, { sound, primary, crema, closeOnDone, mode }, lang);
    codeBlock.innerHTML = highlightCode(codeText);
    codeBlock.dataset.raw = codeText;
    renderCopyBtn(false);
    requestAnimationFrame(() => syncSegmentedGlider(codeTabsHost));
  }

  function renderSheet() {
    const scene = getScene(activeSceneId);
    const t = COPY[lang].bench;
    root.querySelector<HTMLElement>('#sheet-badge')!.textContent = `${scene.code} · ${t.docsBadge}`;
    root.querySelector<HTMLElement>('#sheet-title')!.textContent = scene.headline[lang];
    root.querySelector<HTMLElement>('#sheet-lead')!.textContent = scene.lead[lang];
    root.querySelector<HTMLElement>('#sheet-payload')!.textContent = scene.payloadSummary;
    root.querySelector<HTMLElement>('#sheet-usecase')!.textContent = scene.useCase[lang];

    const list = root.querySelector<HTMLElement>('#sheet-checklist')!;
    list.innerHTML = scene.checklist[lang].map((item) => `<li>${item}</li>`).join('');

    const segments = root.querySelector<HTMLElement>('#phase-segments')!;
    segments.innerHTML = scene.phases
      .map(
        (p) => `
      <div class="phase-seg" data-kind="${p.kind}" style="flex:${Math.max(15, p.to - p.from)}">
        <strong>${p.phase}</strong>
        <span>${p.from}–${p.to}%</span>
      </div>`,
      )
      .join('');

    ristrettoNote.hidden = scene.id !== 'ristretto';
    ristrettoNote.textContent = t.ristrettoCapNote;
    renderCodeStudio();
  }

  function syncColorJewel(hex: string) {
    colorDot.style.background = hex;
    colorHex.textContent = hex.toUpperCase();
    colorPicker.value = hex;
  }

  function renderSwatches() {
    swatchesHost.innerHTML = THEME_PRESETS.map(
      (p) => `
      <button
        type="button"
        class="swatch-dot"
        title="${p.label}"
        aria-label="${p.label}"
        aria-pressed="${String(p.primary.toLowerCase() === primary.toLowerCase())}"
        style="background:${p.primary}"
        data-primary="${p.primary}"
        data-crema="${p.crema}"
      ></button>`,
    ).join('');

    swatchesHost.querySelectorAll<HTMLButtonElement>('.swatch-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        primary = btn.dataset.primary!;
        crema = btn.dataset.crema!;
        syncColorJewel(primary);
        renderSwatches();
        renderCodeStudio();
      });
    });
  }

  function selectScene(id: SceneId, runInitial = true) {
    stopInlineTimers();
    activeSceneId = id;
    const scene = getScene(id);
    mode = scene.defaultMode;
    setProgressUi(scene.isError ? 28 : scene.defaultMode === 'indeterminate' ? 45 : 42);

    syncModeSegmented();
    renderSceneButtons();
    renderSheet();
    syncVideoFrame(progress);

    if (scene.drink !== 'espresso' && !scene.isError) {
      void preloadDrinks([scene.drink]);
    }
    if (runInitial && scene.defaultMode === 'indeterminate') {
      void startInlineIndeterminate();
    }
  }

  async function startInlineReal() {
    stopInlineTimers();
    const token = ++simRunToken;
    isSimPlaying = true;
    syncPlayButton();
    mode = 'real';
    syncModeSegmented();
    renderCodeStudio();

    setProgressUi(0);
    syncVideoFrame(0, true);

    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let p = 0;
    while (p < 100 && token === simRunToken) {
      await wait(110);
      if (token !== simRunToken) return;
      p = Math.min(100, p + 3 + Math.random() * 5);
      setProgressUi(p);
      syncVideoFrame(progress, true, true);
    }
    if (token === simRunToken) {
      isSimPlaying = false;
      syncPlayButton();
    }
  }

  async function startInlineIndeterminate() {
    stopInlineTimers();
    const token = ++simRunToken;
    isSimPlaying = true;
    syncPlayButton();
    const scene = getScene(activeSceneId);
    mode = 'indeterminate';
    syncModeSegmented();
    renderCodeStudio();

    still.hidden = true;
    video.hidden = false;
    const clipMeta = STUDIO_MEDIA.clips[scene.clipKey === 'error' ? 'espresso' : scene.clipKey];
    const targetSrc = `./studio/${clipMeta.src}.${videoExt}`;
    if (video.getAttribute('src') !== targetSrc) {
      setClip(clipMeta.src, targetSrc);
    }

    const loop = LOOP[scene.drink];
    const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : clipMeta.duration;
    const fromSec = timeFor(scene.drink, loop.from, dur);
    const toSec = timeFor(scene.drink, loop.to, dur);

    try {
      video.currentTime = fromSec;
    } catch {
      // wait metadata
    }
    void video.play().catch(() => undefined);
    viewport.dataset.phase = 'extraction';
    phaseChip.dataset.phase = 'extraction';
    phaseChip.textContent = `LOOP · ${PRESSURE.extraction} BAR`;
    hudDrink.textContent = DRINK_NAMES[scene.drink].toUpperCase();
    statusLine.textContent = RSE_MESSAGES[rseIdx % RSE_MESSAGES.length];

    let lastMsg = performance.now();
    const step = (now: number) => {
      if (token !== simRunToken) return;
      if (video.currentTime >= toSec || video.ended) {
        try {
          video.currentTime = fromSec;
        } catch {
          // noop
        }
        void video.play().catch(() => undefined);
      }
      const pct = Math.round(((video.currentTime / Math.max(0.1, dur * scene.frameCap)) * 100) % 100);
      setProgressUi(pct);
      hudBar.textContent = `${PRESSURE.extraction} BAR · ∞`;
      if (now - lastMsg > 3500) {
        lastMsg = now;
        rseIdx = (rseIdx + 1) % RSE_MESSAGES.length;
        statusLine.textContent = RSE_MESSAGES[rseIdx];
      }
      errorRaf = requestAnimationFrame(step);
    };
    errorRaf = requestAnimationFrame(step);
  }

  function triggerInlineError() {
    stopInlineTimers();
    const token = ++simRunToken;
    mode = 'error';
    syncModeSegmented();
    renderCodeStudio();
    syncVideoFrame(progress);
    const loop = () => {
      if (token !== simRunToken) return;
      const bar = Math.round(4 + Math.random() * 7);
      hudBar.textContent = `${bar} BAR · ERR`;
      errorRaf = requestAnimationFrame(loop);
    };
    errorRaf = requestAnimationFrame(loop);
  }

  async function launchRealModal() {
    const scene = getScene(activeSceneId);
    LithaLoader.element.style.removeProperty('--litha-radius');
    const opts = {
      drink: scene.drink,
      progress: mode === 'real' && !scene.isError ? 0 : null,
      sound,
      closeOnDone,
      theme: { primary, crema, bg: undefined, text: undefined },
    };
    LithaLoader.start(opts);

    if (mode === 'error' || scene.isError) {
      await new Promise((r) => setTimeout(r, 1500));
      if (LithaLoader.isOpen) {
        LithaLoader.error(
          lang === 'fr'
            ? 'Channeling 11 bars détecté — serveurs occupés. Réessayez.'
            : '11-bar channeling fault — upstream busy. Please retry.',
        );
      }
      return;
    }

    if (mode === 'real') {
      let p = 0;
      while (p < 100 && LithaLoader.isOpen) {
        await new Promise((r) => setTimeout(r, 95 + Math.random() * 140));
        p = Math.min(100, p + 3 + Math.random() * 5);
        LithaLoader.setProgress(p);
      }
      if (LithaLoader.isOpen) await LithaLoader.stop();
    } else {
      await new Promise((r) => setTimeout(r, 4200));
      if (LithaLoader.isOpen) await LithaLoader.stop();
    }
  }

  // Bind segmented Mode glider
  modeSegmented.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.mode as 'real' | 'indeterminate' | 'error';
      if (next === 'real') void startInlineReal();
      else if (next === 'indeterminate') void startInlineIndeterminate();
      else triggerInlineError();
    });
  });

  // Timeline controls
  playBtn.addEventListener('click', () => {
    if (isSimPlaying) {
      stopInlineTimers();
    } else if (mode === 'indeterminate') {
      void startInlineIndeterminate();
    } else {
      void startInlineReal();
    }
  });

  scrubInput.addEventListener('input', () => {
    stopInlineTimers();
    if (mode !== 'real') {
      mode = 'real';
      syncModeSegmented();
      renderCodeStudio();
    }
    setProgressUi(Number(scrubInput.value));
    syncVideoFrame(progress, true);
  });

  serveBtn.addEventListener('click', () => {
    stopInlineTimers();
    mode = 'real';
    syncModeSegmented();
    setProgressUi(100);
    syncVideoFrame(100, true);
    renderCodeStudio();
  });

  root.querySelector<HTMLButtonElement>('#btn-open-modal')!.addEventListener('click', () => void launchRealModal());

  colorPicker.addEventListener('input', () => {
    primary = colorPicker.value;
    syncColorJewel(primary);
    renderSwatches();
    renderCodeStudio();
  });

  soundSwitch.addEventListener('click', () => {
    sound = !sound;
    soundSwitch.setAttribute('aria-checked', String(sound));
    renderCodeStudio();
  });

  closeSwitch.addEventListener('click', () => {
    closeOnDone = !closeOnDone;
    closeSwitch.setAttribute('aria-checked', String(closeOnDone));
    renderCodeStudio();
  });

  root.querySelector<HTMLButtonElement>('#clear-event-log')!.addEventListener('click', () => {
    events = [];
    renderEventLog();
  });

  copyCodeBtn.addEventListener('click', async () => {
    const raw = codeBlock.dataset.raw ?? '';
    try {
      await navigator.clipboard.writeText(raw);
      renderCopyBtn(true);
      setTimeout(() => renderCopyBtn(false), 1800);
    } catch {
      // noop
    }
  });

  window.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
    const match = SCENES.find((s) => s.kbd === e.key);
    if (match) selectScene(match.id);
  });

  function renderStaticCopy() {
    const t = COPY[lang].bench;
    const textMap: Record<string, string> = {
      eyebrow: t.eyebrow,
      title: t.title,
      subtitle: t.subtitle,
      consoleTitle: t.consoleTitle,
      modeReal: t.modeReal,
      modeIndet: t.modeIndet,
      modeError: t.modeError,
      scrubLabel: t.scrubLabel,
      serveBtn: t.serveBtn,
      themeLabel: t.themeLabel,
      customColor: t.customColor,
      soundLabel: t.soundLabel,
      closeOnDoneLabel: t.closeOnDoneLabel,
      eventLogTitle: t.eventLogTitle,
      whenToUse: t.whenToUse,
      phaseMapTitle: t.phaseMapTitle,
      assetWeightTitle: t.assetWeightTitle,
      checklistTitle: t.checklistTitle,
    };
    Object.entries(textMap).forEach(([k, v]) => {
      const target = root.querySelector<HTMLElement>(`[data-b="${k}"]`);
      if (target) target.textContent = v;
    });
    sceneBar.setAttribute('aria-label', t.sceneTabsLabel);
    root.querySelector<HTMLElement>('#btn-open-modal-label')!.textContent = t.openRealModal;
    root.querySelector<HTMLButtonElement>('#clear-event-log')!.textContent = t.clearLog;
    syncPlayButton();
    requestAnimationFrame(() => syncSegmentedGlider(modeSegmented));
  }

  renderStaticCopy();
  renderSwatches();
  renderEventLog();
  selectScene('espresso', false);

  return {
    setLang(next) {
      lang = next;
      renderStaticCopy();
      renderSceneButtons();
      renderSheet();
      renderEventLog();
      syncVideoFrame(progress);
    },
    launchActiveModal() {
      void launchRealModal();
    },
  };
}
