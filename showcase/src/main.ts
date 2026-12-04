import './styles/tokens.css';
import './styles/controls.css';
import './styles/hero.css';
import './styles/bench.css';
import './styles/docs.css';
import './styles/mobile.css';

import { preloadDrinks, setMediaBase } from './loader-lib/src/index';
import { COPY, type Lang } from './data/i18n';
import { mountScrollHero } from './components/scroll-hero';
import { mountPlaygroundBench } from './components/playground-bench';
import { mountDocsLab } from './components/docs-lab';
import {
  ICON_CHECK,
  ICON_COPY,
  bindSpotlights,
  observeSegmented,
  syncSegmentedGlider,
} from './components/ui-primitives';

setMediaBase(new URL('./media/', document.baseURI).href);
void preloadDrinks(['espresso', 'error']);

bindSpotlights();

let lang: Lang = 'fr';
let reducedMotion = false;

const heroRoot = document.getElementById('anatomy')!;
const benchRoot = document.getElementById('bench')!;
const docsRoot = document.getElementById('docs')!;
const footerRoot = document.getElementById('rse-footer')!;

const bench = mountPlaygroundBench(benchRoot, lang);
const hero = mountScrollHero(heroRoot, lang, () => bench.launchActiveModal());
const docs = mountDocsLab(docsRoot, footerRoot, lang);

const navSegmented = document.getElementById('nav-segmented')!;
const langSegmented = document.getElementById('lang-segmented')!;
const motionBtn = document.getElementById('motion-toggle') as HTMLButtonElement;
const npmBtn = document.getElementById('copy-npm-btn') as HTMLButtonElement;
const npmText = npmBtn.querySelector('.cmd-chip__text') as HTMLElement;
const npmIcon = document.getElementById('copy-npm-icon') as HTMLElement;
const quickModalBtn = document.getElementById('quick-modal-btn') as HTMLButtonElement;
const quickModalLabel = document.getElementById('quick-modal-label') as HTMLElement;

npmIcon.innerHTML = ICON_COPY;
observeSegmented(navSegmented);
observeSegmented(langSegmented);

function syncChromeText() {
  const t = COPY[lang].nav;
  document.documentElement.lang = lang;
  document.querySelector('[data-i18n="nav.anatomy"]')!.textContent = t.anatomy;
  document.querySelector('[data-i18n="nav.bench"]')!.textContent = t.bench;
  document.querySelector('[data-i18n="nav.docs"]')!.textContent = t.docs;
  motionBtn.title = t.reducedMotion;
  motionBtn.setAttribute('aria-label', t.reducedMotion);
  quickModalLabel.textContent = t.launchModal;
  if (npmBtn.dataset.copied !== 'true') {
    npmText.textContent = t.copyNpm;
  }

  langSegmented.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  requestAnimationFrame(() => {
    syncSegmentedGlider(navSegmented);
    syncSegmentedGlider(langSegmented);
  });
}

langSegmented.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.lang as Lang;
    if (next === lang) return;
    lang = next;
    syncChromeText();
    hero.setLang(lang);
    bench.setLang(lang);
    docs.setLang(lang);
  });
});

motionBtn.addEventListener('click', () => {
  reducedMotion = !reducedMotion;
  motionBtn.setAttribute('aria-pressed', String(reducedMotion));
  document.documentElement.classList.toggle('reduced-motion', reducedMotion);
  hero.setReducedMotion(reducedMotion);
});

npmBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('npm install litha-barista-loader');
    npmBtn.dataset.copied = 'true';
    npmText.textContent = COPY[lang].nav.copiedNpm;
    npmIcon.innerHTML = ICON_CHECK;
    setTimeout(() => {
      npmBtn.dataset.copied = 'false';
      npmText.textContent = COPY[lang].nav.copyNpm;
      npmIcon.innerHTML = ICON_COPY;
    }, 1500);
  } catch {
    // noop
  }
});

quickModalBtn.addEventListener('click', () => {
  bench.launchActiveModal();
});

// Highlight active section in floating dock glider
const navLinks = Array.from(navSegmented.querySelectorAll<HTMLAnchorElement>('a'));
const sections = ['anatomy', 'bench', 'docs'].map((id) => document.getElementById(id)!);
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
        syncSegmentedGlider(navSegmented);
      }
    }
  },
  { rootMargin: '-40% 0px -50% 0px' },
);
sections.forEach((s) => observer.observe(s));

syncChromeText();
