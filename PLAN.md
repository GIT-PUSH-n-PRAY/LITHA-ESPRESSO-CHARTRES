# Litha Barista Loader - Nuit de l'Info 2026

> Status: v0.3 (21:10). Times are Paris time. Solo build (one developer on this défi). Open questions are marked **[?]**.

## Subject (summary + source)

Défi **"Litha Coffee Loading - Faites couler le café, pas les performances !"** from Litha Espresso Chartres (hub: Lycée Fulbert). Theme: ergonomics, UX/UI, web animation. Prize: a JBL speaker.

Build a loading indicator shown as a modal, in which an animated Litha Espresso coffee machine progressively fills a glass. When loading ends, the coffee is ready and the modal can close. It must ship as a reusable, customisable, framework-agnostic JavaScript component, published on npm.

Source: https://www.nuitdelinfo.com/defis/01a22be3-cb75-733d-846a-5edcdaae6cfa and our blueprint (`Litha_Coffee_Loading_Project_Plan.pdf`).

## Analysis

**Problem.** Waiting is dead time. Litha wants that time to feel like a short coffee break, and wants it as a drop-in component any developer can install, without hurting the host app's performance.

**Users.** (1) Front-end developers who install the package: they need a tiny API, zero dependencies, clear docs and easy theming. (2) End users who wait: they need clear progress, calm motion, and an accessible modal.

**Hard constraints (from the subject).**
- Modal with a coffee machine in Litha colours; animation of coffee flowing and a glass filling.
- Start/stop from JavaScript; indeterminate mode and real 0-100 % progress.
- Standalone, framework-independent component; npm package installable and **published**.
- Docs (install, usage, customisation); online demo; responsive and accessible, including `prefers-reduced-motion`.
- Submission: **public** Git repo, npm link, demo link, README.md, 60 s demo video, all before the official end of the night (Nuit de l'Info upload system preferred).

**What the jury will likely reward.** The motto puts performance next to animation, so a small bundle and a smooth 60 FPS matter as much as the visuals. Litha's identity (forest green `#00582C`, RSE: wood-pellet roasting, biosourced packaging, sailing-cargo transport). Real craft and originality over "brown rectangle filling a mug". Developer experience: clean API, docs, demo playground.

**Competition.** The npm name `litha-coffee-loader` was published on 2 Dec by another account with almost the same pitch. Expect several teams with a similar loader. Our edge is barista accuracy (phases mapped to real extraction), a light photoreal look, and polish.

**Risks and assumptions.**
| Risk / unknown | Assumption we make |
|---|---|
| Dreamina frames drift between generations (glass moves, lighting changes) | Generate one base still, then image-to-video and extract frames; keep an SVG liquid layer as fallback **[?]** |
| Sprites make the package heavy | Only the small extraction zone animates; target < 200 KB gzipped total, < 60 KB JS+CSS |
| npm publish blocked at 06:00 (2FA, name, account) | Create the npm account and do a `0.0.1` publish before midnight |
| Repo is private | Daniel makes it public before submission |
| Deadline not stated on the défi page | Final submission at 07:30, official end assumed 08:04 **[?]** |
| Litha logo rights | Use colours only, no logo in the package; credit Litha in the README |

## Requirements checklist (from the subject)

- [ ] Modal showing a coffee machine in Litha colours
- [ ] Animation of coffee flowing and a glass filling progressively
- [ ] Start and stop from JavaScript
- [ ] Indeterminate mode and real 0-100 % progress
- [ ] Standalone, framework-independent JS component
- [ ] npm package, installable and published
- [ ] Docs: install, usage, customisation
- [ ] Online demo page
- [ ] Responsive and accessible, respects `prefers-reduced-motion`
- [ ] Public Git repo with all source code
- [ ] README.md (project, install, usage examples, customisation)
- [ ] 60 s demo video showing the component inside a web app

Bonus ("pour aller plus loin"): several drinks; custom colours and messages; steam, foam, beans; humorous messages; optional sound off by default; React/Vue/Angular integration; automated tests; small weight and low resource use.

## Features

### Drinks (Daniel's barista spec)
| Preset | View | 0-25 % | 25-75 % | 75-100 % |
|---|---|---|---|---|
| espresso | front, double-walled glass | pre-infusion, 3 bar, first drops | 9 bar tiger striping | blonding, crema, steam |
| ristretto | front | pre-infusion | dense extraction (espresso frames) | cut before blonding |
| latte-macchiato | front, tall glass mug | milk + foam pour | rest, 2 layers | espresso through foam, 3 layers + caramel |
| cappuccino | 45° ceramic cup | shot + cacao dusting | milk swirl | tulip latte art |
| cafe-creme | 45° ceramic cup | shot | light golden canvas | swan/heart art |
| `error()` | front | channeling: pale stream spraying, gauge spiking 4-11 bar, glass jitter, retry/close |

Milk drinks: the shot is pulled in the front view, then a camera push-in to the 45° cup view **[?]**.
Delivery order if time runs short: espresso + ristretto + error, then cappuccino, then latte macchiato, then café crème.

### MVP (online by 00:30)
1. **`<litha-loader>` Web Component + imperative API** (`LithaLoader.start()`, `.setProgress(n)`, `.stop()`, `.done` promise). Done when: a plain HTML page can open, update and close the modal with 3 lines of JS.
2. **Extraction animation mapped to progress.** Done when: 0-100 % drives the glass fill through the 4 barista phases, and indeterminate mode loops the pour until `stop()`.
3. **Finish and dismiss.** Done when: `stop()` plays the "ready" state (full glass, crema, steam) then closes, with focus returned to the trigger.
4. **Accessible modal.** Done when: `role="dialog"`, `aria-modal`, `aria-busy`, a live region announcing the phase, focus trap, `Esc` policy documented; reduced motion shows a static machine + progress bar.
5. **Published package + live demo.** Done when: `npm i litha-barista-loader` works in a fresh project and the demo URL is online.

### Nice-to-have (in order)
1. Drink presets and `error()` channeling state, in the delivery order above.
1b. Demo page styled as the touchscreen of a Litha office machine (pick a drink, it brews in the modal) **[?]**.
2. Live 0-9 bar pressure gauge (SVG) following the phase.
3. Rotating French messages: barista humour + Litha RSE facts; custom messages option.
4. Theming via CSS custom properties and options (`--litha-primary`, `--litha-bg`, `--litha-text`).
5. Vitest + jsdom tests (start/stop, clamping, drink switch, reduced motion) in CI.
6. Demo playground: drink selector, mode toggle, progress slider, colour picker, code snippet generator.

### Stretch
- Web Audio procedural pump hum and steam hiss, muted by default, toggle in the modal.
- React and Vue wrappers (`litha-barista-loader/react`, `/vue`).
- Latte-art finish for cappuccino.

### Out of scope
- A full coffee-ordering app around the loader.
- 3D/WebGL rendering.
- A backend of any kind.

## Stack & hosting

- **Component:** TypeScript, Vite library mode, ESM + UMD output, `.d.ts` types. Shadow DOM, zero runtime dependencies.
- **Rendering:** a static WebP of the machine (from Dreamina) + a WebP sprite sheet of the extraction zone, played with CSS `steps()` or a canvas driven by progress. Steam and the gauge in CSS/SVG. An SVG liquid layer is the fallback if the sprites are not ready or not consistent.
- **Assets pipeline:** Dreamina keyframes (start/end stills) → first/last-frame video clips → frames extracted with ffmpeg → `assets/raw/<clip>/*.png` → `scripts/build-sprites.mjs` (sharp: crop the extraction zone, WebP q75-80, horizontal sheet) → `src/assets/*.webp` + `manifest.json`. Raw files stay out of the npm package.
- **Steam:** drawn in code (CSS/SVG) over the final frame of every drink, not a video clip.

```mermaid
flowchart LR
  D[Dreamina keyframes + clips] --> F[ffmpeg frames]
  F --> S[build-sprites.mjs]
  S --> A[src/assets: machine.webp, drink sheets, manifest]
  A --> C[litha-loader Web Component]
  API[LithaLoader.start / setProgress / stop / error] --> C
  C --> UI[Gauge, steam, messages, sound]
  C --> P[npm: litha-barista-loader]
  C --> DEMO[demo/ on GitHub Pages]
```
- **Tests:** Vitest + jsdom.
- **Demo:** Vite static site in `demo/`, deployed on **GitHub Pages** via Actions (repo must be public; otherwise Netlify/Vercel). Vite `base: '/litha-espresso-chartres/'`.
- **Package:** `litha-barista-loader` on npm (`litha-coffee-loader` is taken by another account), MIT licence.

## Tasks (4)

### 1. Loader core
- Goal: the component and its API, working on placeholder visuals from minute one.
- Features: MVP 1-4, nice-to-have 1 (switching logic), 4 (theming hooks).
- Owns: `src/core/`, `src/index.ts`.
- Uses: `shared/types.ts`, `src/assets/manifest.json` (mock until task 2 delivers). Provides: `LithaLoader` API, `<litha-loader>` element, events `litha:start`, `litha:progress`, `litha:done`.
- Checkpoints: 22:00 modal opens/closes; 00:30 progress + indeterminate + finish + a11y done; 04:30 drinks + theming.
- Branch: `feat/loader-core`
- Owner: _(to assign)_

### 2. Visuals & sprite pipeline
- Goal: the Litha machine and the pour, light and consistent.
- Features: MVP 2 (frames), nice-to-have 1 (one sheet per drink), stretch latte art.
- Owns: `assets/`, `scripts/`, `src/assets/`, `src/render/`.
- Uses: Dreamina; `shared/manifest.schema` contract. Provides: `machine.webp`, `<drink>-sprite.webp`, `manifest.json` (frame count, size, phase ranges), SVG fallback layer.
- Checkpoints: 22:00 base machine approved; 22:30 espresso sheet in `main`; 00:30 espresso final; 03:00 lungo + cappuccino.
- Branch: `feat/sprites`
- Owner: _(to assign)_

### 3. Barista UX, accessibility & sound
- Goal: everything that makes the wait pleasant and accessible.
- Features: MVP 4 (styles, reduced motion), nice-to-have 2, 3, 4; stretch sound and channeling.
- Owns: `src/ui/` (gauge, steam, messages, styles), `src/audio/`, `src/i18n/fr.ts`.
- Uses: phase events from task 1. Provides: `Gauge`, `Steam`, `MessageTicker`, `Sound` modules, design tokens.
- Checkpoints: 22:00 tokens + French copy; 00:30 reduced motion + messages; 04:30 gauge + steam + sound.
- Branch: `feat/barista-ux`
- Owner: _(to assign)_

### 4. Demo, packaging & delivery
- Goal: get it installable, online and submitted.
- Features: MVP 5, nice-to-have 5, 6; stretch wrappers; README, video.
- Owns: `demo/`, `tests/`, `package.json`, `vite.config.ts`, `.github/`, `README.md`, `LICENSE`.
- Uses: public API from task 1. Provides: CI, Pages deploy, npm publish, the playground, the video.
- Checkpoints: 22:00 placeholder demo online; 23:30 `0.0.1` on npm; 00:30 MVP demo online; 06:30 final publish; 07:30 submitted.
- Branch: `feat/demo-release`
- Owner: _(to assign)_

## Shared contracts

`shared/types.ts` (on `main` before anyone starts):

```ts
export type Drink = 'espresso' | 'ristretto' | 'latte-macchiato' | 'cappuccino' | 'cafe-creme';
export type Phase = 'idle' | 'preinfusion' | 'extraction' | 'blonding' | 'milk' | 'rest' | 'art' | 'ready' | 'error';

export interface LoaderOptions {
  drink?: Drink;              // default 'espresso'
  progress?: number | null;   // null = indeterminate
  messages?: string[] | false;
  sound?: boolean;            // default false
  closeOnDone?: boolean;      // default true
  label?: string;             // accessible name, default 'Chargement en cours'
  theme?: Partial<{ primary: string; bg: string; text: string; crema: string }>;
}

export interface LithaLoaderAPI {
  start(opts?: LoaderOptions): void;
  setProgress(value: number): void;   // clamped 0-100
  stop(): Promise<void>;              // resolves after the ready state and close
  error(message?: string): void;     // channeling state + retry/close button
}

// Progress -> phase per drink (barista timing, from the adapted spec)
export const PHASES: Record<Drink, Array<[Phase, number, number]>> = {
  espresso:          [['preinfusion', 0, 15], ['extraction', 15, 75], ['blonding', 75, 95], ['ready', 95, 100]],
  ristretto:         [['preinfusion', 0, 15], ['extraction', 15, 95], ['ready', 95, 100]], // espresso sheet capped ~60 %, faster
  'latte-macchiato': [['milk', 0, 35], ['rest', 35, 50], ['extraction', 50, 90], ['ready', 90, 100]],
  cappuccino:        [['extraction', 0, 25], ['milk', 25, 60], ['art', 60, 100]],
  'cafe-creme':      [['extraction', 0, 25], ['milk', 25, 60], ['art', 60, 100]],
};
// Indeterminate: loop the extraction range, paced like a real 25-30 s shot.
```

`src/assets/manifest.json`: `{ "<drink>": { "src": "...webp", "frames": 10, "w": 240, "h": 320, "phaseFrames": { "preinfusion": [0,1], ... } } }`.

CSS custom properties: `--litha-primary: #00582C`, `--litha-bg`, `--litha-text`, `--litha-crema: #C68B4E`, `--litha-radius`, `--litha-font`.

Events (on the element and `window`): `litha:start`, `litha:progress` (`detail.value`, `detail.phase`), `litha:done`, `litha:error`.

Any change to `shared/` gets announced to the team.

## Timeline

Solo build from 21:10. Visual assets are generated in parallel on the Dreamina side.

| Time | Work | Checkpoint |
|---|---|---|
| 21:10-22:00 | Scaffold (Vite lib + demo), shared contracts, CI + Pages; `scripts/build-sprites.mjs` (frames → cropped WebP sheets) | **22:00 placeholder demo online** |
| 22:00-23:30 | Core: `<litha-loader>`, API, phase engine, espresso sheet, indeterminate loop, `stop()` finish | standup with team 22:00 |
| 23:30-00:30 | `error()` channeling, a11y (dialog, focus, live region, reduced motion), npm `0.0.1` publish | **00:30 MVP online and on npm (hard)** |
| 00:30-02:30 | Milk drinks (cappuccino, café crème, latte macchiato), ristretto, gauge SVG, French messages | standup 02:30 |
| 02:30-04:30 | Steam layer in code, demo as office-machine touchscreen, theming, sound (off by default), tests | **04:30 feature freeze** |
| 04:30-06:30 | Size budget, cross-browser and phone checks, README, React/Vue examples | standup 06:30 |
| 06:30-07:30 | Final publish + deploy, 60 s video, submit | **06:30 code freeze, 07:30 submitted** |
| 07:30-08:04 | Buffer | |

## Decisions

| Decision | Chosen | Why |
|---|---|---|
| Package name | `litha-barista-loader` | `litha-coffee-loader` already taken |
| Machine | Pro espresso machine in Litha green, bottomless portafilter (horizontal, single central stream) | Barista accuracy is the edge |
| Frames | Keyframes + first/last-frame clips, frames extracted | Far more consistent than image-to-image per frame |
| Milk drinks | Front pour, then cut to a 45° cup view for latte art; cup half full before milk | Realistic levels; camera push-in dropped |
| Steam | Code layer on every final frame | No extra assets, works on all drinks |
| Tie to Litha's offer | Demo styled as an office-machine touchscreen; RSE messages | Jury sees their product **[?]** |

## Git workflow

- Each task branches off `main` (`feat/<slug>`; fixes `fix/<slug>`, docs `docs/<slug>`).
- Pull or rebase `main` often.
- Merge into `main` at least every 2 hours and at every checkpoint.
- Keep commits small, conventional, in English (`feat: add pressure gauge`).
- Never force-push `main` or someone else's branch.
- Resolve conflicts with the owner of the file.

## Submission checklist

- [ ] Repo switched to **public**
- [ ] npm package published, checked with `npm i` in a fresh project
- [ ] Demo URL online, tested on a phone and a second browser
- [ ] README.md: pitch, install, usage (vanilla, React, Vue), API table, customisation, credits
- [ ] 60 s video: the loader inside a real page, the drinks, reduced motion
- [ ] Bundle size measured and stated in README
- [ ] Links uploaded on the Nuit de l'Info site before the end
