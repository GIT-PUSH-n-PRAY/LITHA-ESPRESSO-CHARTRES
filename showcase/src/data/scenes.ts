import type { Drink, Phase } from '../loader-lib/shared/types';
import { PHASES } from '../loader-lib/src/index';
import type { Lang } from './i18n';
import { STUDIO_MEDIA } from './studio-manifest';

export type SceneId = Drink | 'error';
export type FrameworkTab = 'vanilla' | 'react' | 'vue' | 'nextjs' | 'cdn';

export interface SceneCodeOptions {
  sound: boolean;
  primary: string;
  crema: string;
  closeOnDone: boolean;
  mode: 'real' | 'indeterminate' | 'error';
}

export interface SceneSpec {
  id: SceneId;
  code: string;
  kbd: string;
  isError?: boolean;
  drink: Drink;
  clipKey: 'espresso' | 'cappuccino' | 'cafe-creme' | 'latte-macchiato' | 'error';
  defaultMode: 'real' | 'indeterminate' | 'error';
  frameCap: number;
  label: Record<Lang, string>;
  tag: Record<Lang, string>;
  headline: Record<Lang, string>;
  lead: Record<Lang, string>;
  useCase: Record<Lang, string>;
  checklist: Record<Lang, string[]>;
  payloadSummary: string;
  phases: Array<{ phase: Phase; from: number; to: number; kind: 'coffee' | 'milk' | 'art' | 'error' }>;
}

function mapPhases(drink: Drink): SceneSpec['phases'] {
  return PHASES[drink].map(([phase, from, to]) => ({
    phase,
    from,
    to,
    kind: phase === 'milk' || phase === 'rest' ? 'milk' : phase === 'art' || phase === 'ready' ? 'art' : 'coffee',
  }));
}

export const SCENES: SceneSpec[] = [
  {
    id: 'espresso',
    code: '01',
    kbd: '1',
    drink: 'espresso',
    clipKey: 'espresso',
    defaultMode: 'real',
    frameCap: 1,
    label: { fr: 'Espresso', en: 'Espresso' },
    tag: { fr: 'Stream fetch() 0→100%', en: 'fetch() Stream 0→100%' },
    headline: {
      fr: 'Espresso · L’Étalon 9 Bars',
      en: 'Espresso · The 9-Bar Standard',
    },
    lead: {
      fr: 'Extraction frontale dans un verre double paroi : pré-infusion 3 bars, cœur tigré à 9 bars puis blonding jusqu’au service.',
      en: 'Front-view extraction into a double-walled glass: 3-bar pre-infusion, 9-bar tiger striping, and blonding into service.',
    },
    useCase: {
      fr: 'Téléchargements trackés, imports CSV/PDF volumineux ou lecture de flux ReadableStream avec pourcentage d’avancement exact.',
      en: 'Tracked file uploads/downloads, large dataset imports, or ReadableStream fetch() responses with exact byte progress.',
    },
    checklist: {
      fr: [
        'Appelez LithaLoader.start({ drink: "espresso", progress: 0 }) avant la requête.',
        'Transmettez chaque chunk reçu via LithaLoader.setProgress(pct).',
        'Awaitez LithaLoader.stop() pour afficher la crema finale puis fermer.',
      ],
      en: [
        'Call LithaLoader.start({ drink: "espresso", progress: 0 }) right before fetch().',
        'Push byte progress updates via LithaLoader.setProgress(pct).',
        'Await LithaLoader.stop() to finish the crema pour and close cleanly.',
      ],
    },
    payloadSummary: `${STUDIO_MEDIA.clips.espresso.kbWebm} KB WebM · ${STUDIO_MEDIA.clips.espresso.duration}s`,
    phases: mapPhases('espresso'),
  },
  {
    id: 'ristretto',
    code: '02',
    kbd: '2',
    drink: 'ristretto',
    clipKey: 'espresso',
    defaultMode: 'real',
    frameCap: 0.6,
    label: { fr: 'Ristretto', en: 'Ristretto' },
    tag: { fr: 'Mutation rapide (60% cap)', en: 'Fast Mutation (60% cap)' },
    headline: {
      fr: 'Ristretto · Shot Court Serré (0→60%)',
      en: 'Ristretto · Short Concentrated Pull (0→60%)',
    },
    lead: {
      fr: 'Réutilise le flux espresso mais coupe l’extraction à 60 % avant le blonding : concentré, nerveux et zéro octet média supplémentaire.',
      en: 'Reuses the espresso clip capped at 60% right before blonding — intense, fast, and adds 0 KB of extra media assets.',
    },
    useCase: {
      fr: 'Soumissions de paiement, mutations GraphQL/tRPC rapides (< 3 secondes) ou validations de formulaire critiques.',
      en: 'Checkout submissions, snappy GraphQL/tRPC mutations (< 3 seconds), or critical form saves.',
    },
    checklist: {
      fr: [
        'Lancez avec drink: "ristretto" sans même charger un second clip vidéo.',
        'Même sans appeler setProgress(), la boucle indéterminée reste courte (18s).',
        'Utilisez closeOnDone: true pour rendre immédiatement la main après paiement.',
      ],
      en: [
        'Start with drink: "ristretto" — reuses the cached espresso clip automatically.',
        'Even in indeterminate mode, LOOP.ristretto keeps pacing tight and focused.',
        'Pair with closeOnDone: true to return focus right after confirmation.',
      ],
    },
    payloadSummary: `0 KB extra (partage espresso · 60% cap)`,
    phases: mapPhases('ristretto'),
  },
  {
    id: 'cappuccino',
    code: '03',
    kbd: '3',
    drink: 'cappuccino',
    clipKey: 'cappuccino',
    defaultMode: 'real',
    frameCap: 1,
    label: { fr: 'Cappuccino', en: 'Cappuccino' },
    tag: { fr: 'Pipeline multi-étapes', en: 'Multi-Step Pipeline' },
    headline: {
      fr: 'Cappuccino · Tulipe & Poudre de Cacao',
      en: 'Cappuccino · Cocoa Dust & Tulip Art',
    },
    lead: {
      fr: 'Vue plongeante 45° sur tasse en céramique : shot corsé, nuage de lait micro-moussé et motif tulipe dessiné au dernier tiers.',
      en: '45° ceramic cup angle: dark base shot, velvety micro-foam pour, and hand-poured tulip latte art in the final stretch.',
    },
    useCase: {
      fr: 'Pipelines en 3 étapes distinctes : Authentification → Génération IA → Rendu final, avec jalons 25 % / 60 % / 100 %.',
      en: 'Distinct 3-stage workflows such as Auth → AI Synthesis → Export, stepping through 25% / 60% / 100%.',
    },
    checklist: {
      fr: [
        'Démarrez à progress: 0 pour caler la tasse dès la première étape serveur.',
        'Passez à 35 % quand le lait monte (étape intermédiaire), puis 70 % pour le dessin.',
        'Écoutez l’événement litha:done si vous devez déclencher un toast de succès.',
      ],
      en: [
        'Initialize with progress: 0 to lock the ceramic stage on step one.',
        'Bump progress to 35% during stage two and 70% during final assembly.',
        'Listen for litha:done if you trigger analytics or a confirmation toast.',
      ],
    },
    payloadSummary: `${STUDIO_MEDIA.clips.cappuccino.kbWebm} KB WebM · ${STUDIO_MEDIA.clips.cappuccino.duration}s`,
    phases: mapPhases('cappuccino'),
  },
  {
    id: 'cafe-creme',
    code: '04',
    kbd: '4',
    drink: 'cafe-creme',
    clipKey: 'cafe-creme',
    defaultMode: 'indeterminate',
    frameCap: 1,
    label: { fr: 'Café crème', en: 'Café crème' },
    tag: { fr: 'Indéterminé + Messages', en: 'Indeterminate + Copy' },
    headline: {
      fr: 'Café Crème · Le Cygne en Boucle Douce',
      en: 'Café Crème · Velvety Swan Indeterminate Wait',
    },
    lead: {
      fr: 'Mousse dorée onctueuse et latte art cygne en tasse large. Idéal quand la durée exacte du serveur reste inconnue.',
      en: 'Silky golden emulsion finishing in swan latte art. Built for indeterminate operations when total duration is unknown.',
    },
    useCase: {
      fr: 'Cold-starts serverless, génération de rapports PDF ou requêtes LLM sans estimation d’octets côté client.',
      en: 'Serverless cold starts, PDF report compilation, or LLM calls with unknown duration.',
    },
    checklist: {
      fr: [
        'Omettez progress (ou passez null) pour activer le mode indéterminé fluide.',
        'Personnalisez messages: [...] pour afficher vos propres étapes métier toutes les 4s.',
        'Appelez await LithaLoader.stop() dès que la réponse HTTP arrive.',
      ],
      en: [
        'Omit progress (or pass null) to activate seamless indeterminate looping.',
        'Pass custom messages: [...] to rotate domain-specific status lines every 4s.',
        'Call await LithaLoader.stop() as soon as your promise settles.',
      ],
    },
    payloadSummary: `${STUDIO_MEDIA.clips['cafe-creme'].kbWebm} KB WebM · ${STUDIO_MEDIA.clips['cafe-creme'].duration}s`,
    phases: mapPhases('cafe-creme'),
  },
  {
    id: 'latte-macchiato',
    code: '05',
    kbd: '5',
    drink: 'latte-macchiato',
    clipKey: 'latte-macchiato',
    defaultMode: 'real',
    frameCap: 1,
    label: { fr: 'Latte macchiato', en: 'Latte macchiato' },
    tag: { fr: 'SSE / WebSocket 3 couches', en: '3-Layer SSE / Socket' },
    headline: {
      fr: 'Latte Macchiato · Trois Couches & Caramel',
      en: 'Latte Macchiato · Three-Density Pour & Caramel',
    },
    lead: {
      fr: 'Grand verre double paroi : montée du lait (0–35 %), pause de décantation (35–50 %) puis traversée d’espresso et filet caramel.',
      en: 'Tall double-walled mug: steamed milk base (0–35%), density rest (35–50%), espresso pierce (50–90%), and caramel finish.',
    },
    useCase: {
      fr: 'Déploiements temps réel (WebSocket / SSE), migrations cloud ou tâches longues dépassant 8 secondes.',
      en: 'Real-time WebSocket/SSE progress streams, cloud builds, or long tasks exceeding 8 seconds.',
    },
    checklist: {
      fr: [
        'Préchargez le clip dès le clic de confirmation avec preloadDrinks(["latte-macchiato"]).',
        'Reliez chaque message SSE { percent } directement à LithaLoader.setProgress(percent).',
        'Accordez theme: { primary, crema } aux couleurs de votre console produit.',
      ],
      en: [
        'Pre-warm cache ahead of time with preloadDrinks(["latte-macchiato"]).',
        'Pipe each SSE/socket { percent } event straight into LithaLoader.setProgress(percent).',
        'Match theme: { primary, crema } to your dashboard brand palette.',
      ],
    },
    payloadSummary: `${STUDIO_MEDIA.clips['latte-macchiato'].kbWebm} KB WebM · ${STUDIO_MEDIA.clips['latte-macchiato'].duration}s`,
    phases: mapPhases('latte-macchiato'),
  },
  {
    id: 'error',
    code: '06',
    kbd: '6',
    isError: true,
    drink: 'espresso',
    clipKey: 'error',
    defaultMode: 'error',
    frameCap: 1,
    label: { fr: 'Channeling (Err)', en: 'Channeling (Err)' },
    tag: { fr: 'Reprise sur erreur 503', en: '503 Retry Recovery' },
    headline: {
      fr: 'Channeling · Surpression à 11 Bars & Reprise',
      en: 'Channeling · 11-Bar Blowout & Graceful Retry',
    },
    lead: {
      fr: 'Quand la mouture cède ou que l’API répond 503 : projection de crema animée, aiguille affolée (4–11 bars) et boutons Réessayer / Fermer.',
      en: 'When the puck fractures or the API returns 503: crema spray animation, oscillating 4–11 bar gauge, and accessible Retry / Close controls.',
    },
    useCase: {
      fr: 'Pannes réseau, timeouts HTTP 5xx ou erreurs de validation avec reprise en un clic via l’événement litha:retry.',
      en: 'Network drops, HTTP 5xx timeouts, or recoverable failures wired to the litha:retry event.',
    },
    checklist: {
      fr: [
        'Dans votre bloc catch (err), appelez LithaLoader.error("Serveur momentanément indisponible.").',
        'Abonnez-vous à LithaLoader.element.addEventListener("litha:retry", runTask).',
        'Touche Échap ou bouton Fermer rend proprement le focus au bouton initial.',
      ],
      en: [
        'Inside catch (err), call LithaLoader.error("Upstream service timed out.").',
        'Bind LithaLoader.element.addEventListener("litha:retry", runTask) for instant replay.',
        'Pressing Escape or Close cleanly restores focus to the triggering button.',
      ],
    },
    payloadSummary: `${STUDIO_MEDIA.stills.error.kb} KB WebP still + CSS spray FX`,
    phases: [
      { phase: 'preinfusion', from: 0, to: 20, kind: 'coffee' },
      { phase: 'error', from: 20, to: 100, kind: 'error' },
    ],
  },
];

export function getScene(id: SceneId): SceneSpec {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}

function buildOptionsLiteral(scene: SceneSpec, opts: SceneCodeOptions): string {
  const fields: string[] = [`drink: '${scene.drink}'`];
  if (opts.mode === 'real' && !scene.isError) fields.push('progress: 0');
  if (scene.id === 'cafe-creme') {
    fields.push(`messages: ['Connexion au cluster Chartres…', 'Torréfaction des paquets…', 'Infusion de votre réponse…']`);
  }
  if (opts.sound) fields.push('sound: true');
  if (!opts.closeOnDone) fields.push('closeOnDone: false');
  if (opts.primary.toLowerCase() !== '#00582c' || opts.crema.toLowerCase() !== '#c88d51') {
    const t: string[] = [];
    if (opts.primary.toLowerCase() !== '#00582c') t.push(`primary: '${opts.primary}'`);
    if (opts.crema.toLowerCase() !== '#c88d51') t.push(`crema: '${opts.crema}'`);
    fields.push(`theme: { ${t.join(', ')} }`);
  }
  return `{ ${fields.join(', ')} }`;
}

export function generateCode(scene: SceneSpec, fw: FrameworkTab, opts: SceneCodeOptions, lang: Lang): string {
  const optStr = buildOptionsLiteral(scene, opts);

  if (fw === 'cdn') {
    const body =
      scene.isError || opts.mode === 'error'
        ? `  try {
    const res = await fetch('/api/checkout', { method: 'POST' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    await LithaLoader.stop();
  } catch (err) {
    LithaLoader.error('${lang === 'fr' ? 'Serveur occupé — vérifiez votre connexion.' : 'Upstream timeout — please retry.'}');
  }`
        : opts.mode === 'indeterminate'
          ? `  await fetch('/api/generate-report');
  await LithaLoader.stop();`
          : `  LithaLoader.setProgress(35);
  await new Promise((r) => setTimeout(r, 600));
  LithaLoader.setProgress(85);
  await LithaLoader.stop();`;

    return `<!-- ${lang === 'fr' ? 'Sans outil de build (CDN ES Module)' : 'Zero-build HTML (CDN ES Module)'} -->
<button id="brew-btn">${lang === 'fr' ? 'Lancer' : 'Start'}</button>

<script type="module">
  import { LithaLoader, setMediaBase } from 'https://cdn.jsdelivr.net/npm/litha-barista-loader/+esm';

  // ${lang === 'fr' ? 'Optionnel : pointez vers vos clips hébergés localement' : 'Optional: point to self-hosted media files'}
  setMediaBase('https://cdn.jsdelivr.net/npm/litha-barista-loader/dist/');

  document.getElementById('brew-btn')?.addEventListener('click', async () => {
    LithaLoader.start(${optStr});
${body}
  });
</script>`;
  }

  if (fw === 'react') {
    const isErr = Boolean(scene.isError || opts.mode === 'error');
    const isIndet = !isErr && opts.mode === 'indeterminate';
    const hookImports = isIndet ? `import { useEffect, useState } from 'react';` : `import { useEffect } from 'react';`;

    const hookBody = isErr
      ? `  async function submitOrder() {
    LithaLoader.start(${optStr});
    try {
      const res = await fetch('/api/order', { method: 'POST' });
      if (!res.ok) throw new Error('Channeling');
      await LithaLoader.stop();
    } catch {
      LithaLoader.error('${lang === 'fr' ? 'Échec d’extraction — réessayez.' : 'Extraction failed — tap retry.'}');
    }
  }

  useEffect(() => {
    const el = LithaLoader.element;
    const onRetry = () => queueMicrotask(() => void submitOrder());
    el.addEventListener('litha:retry', onRetry);
    return () => el.removeEventListener('litha:retry', onRetry);
  }, []);`
      : isIndet
        ? `  const [isLoading, setIsLoading] = useState(false);

  async function runAsyncTask() {
    setIsLoading(true);
    LithaLoader.start(${optStr});
    try {
      await fetch('/api/generate-report');
      await LithaLoader.stop();
    } catch {
      LithaLoader.error('${lang === 'fr' ? 'Impossible de joindre le serveur.' : 'Unable to reach server.'}');
    } finally {
      setIsLoading(false);
    }
  }`
        : `  async function runStreamedTask() {
    LithaLoader.start(${optStr});
    const steps = [18, 46, 74, 92];
    for (const pct of steps) {
      await fetch(\`/api/step?p=\${pct}\`);
      LithaLoader.setProgress(pct);
    }
    await LithaLoader.stop();
  }`;

    const onClickHandler = isErr ? 'submitOrder' : isIndet ? 'runAsyncTask' : 'runStreamedTask';
    const disabledAttr = isIndet ? ' disabled={isLoading}' : '';

    return `${hookImports}
import { LithaLoader, preloadDrinks, setMediaBase } from 'litha-barista-loader';

export function ${scene.drink.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase())}Button() {
  useEffect(() => {
    setMediaBase(new URL('/media/', window.location.origin).href);
    void preloadDrinks(['${scene.drink}']);
  }, []);

${hookBody}

  return (
    <button type="button"${disabledAttr} onClick={${onClickHandler}}>
      ${scene.label[lang]}
    </button>
  );
}`;
  }

  if (fw === 'vue') {
    return `<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { LithaLoader, preloadDrinks, setMediaBase } from 'litha-barista-loader';

async function handleAction() {
  LithaLoader.start(${optStr});
  try {
    ${
      scene.isError || opts.mode === 'error'
        ? `throw new Error('503 Service Unavailable');`
        : opts.mode === 'indeterminate'
          ? `await fetch('/api/export');
    await LithaLoader.stop();`
          : `LithaLoader.setProgress(30);
    await fetch('/api/process');
    LithaLoader.setProgress(85);
    await LithaLoader.stop();`
    }
  } catch {
    LithaLoader.error('${lang === 'fr' ? 'Erreur serveur détectée.' : 'Server timeout detected.'}');
  }
}

const onRetry = () => queueMicrotask(() => void handleAction());
onMounted(() => {
  setMediaBase(new URL('/media/', window.location.origin).href);
  void preloadDrinks(['${scene.drink}']);
  LithaLoader.element.addEventListener('litha:retry', onRetry);
});
onUnmounted(() => LithaLoader.element.removeEventListener('litha:retry', onRetry));
</script>

<template>
  <button @click="handleAction">${scene.label[lang]}</button>
</template>`;
  }

  if (fw === 'nextjs') {
    return `'use client';
// Next.js App Router (Vercel) — place dist/*.webm|mp4 in public/media/
import { useCallback } from 'react';

export function LithaActionButton() {
  const trigger = useCallback(async () => {
    const { LithaLoader, setMediaBase } = await import('litha-barista-loader');
    setMediaBase(new URL('/media/', window.location.origin).href);
    LithaLoader.start(${optStr});

    try {
      const res = await fetch('/api/edge-stream');
      ${
        scene.isError || opts.mode === 'error'
          ? `if (!res.ok) throw new Error('Edge timeout');
      await LithaLoader.stop();`
          : opts.mode === 'indeterminate'
            ? `await res.json();
      await LithaLoader.stop();`
            : `const total = Number(res.headers.get('content-length') || 100);
      const reader = res.body?.getReader();
      let loaded = 0;
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        loaded += value.byteLength;
        LithaLoader.setProgress(Math.min(98, (loaded / total) * 100));
      }
      await LithaLoader.stop();`
      }
    } catch {
      LithaLoader.error('${lang === 'fr' ? 'Requête interrompue sur Vercel Edge.' : 'Vercel Edge request failed.'}');
    }
  }, []);

  return <button onClick={trigger}>${scene.label[lang]}</button>;
}`;
  }

  // Vanilla TS/JS tailored per scene
  if (scene.isError || opts.mode === 'error') {
    return `import { LithaLoader, preloadDrinks, setMediaBase } from 'litha-barista-loader';

setMediaBase(new URL('/media/', window.location.origin).href);
void preloadDrinks(['${scene.drink}', 'error']);

async function syncWithRetry() {
  LithaLoader.start(${optStr});
  try {
    const response = await fetch('/api/payment');
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    await LithaLoader.stop();
  } catch {
    LithaLoader.error('${lang === 'fr' ? 'Mouture instable (503) — cliquez sur Réessayer.' : 'Channeling fault (503) — click Retry.'}');
  }
}

LithaLoader.element.addEventListener('litha:retry', () => {
  queueMicrotask(() => void syncWithRetry());
});

void syncWithRetry();`;
  }

  if (opts.mode === 'indeterminate') {
    return `import { LithaLoader, preloadDrinks, setMediaBase } from 'litha-barista-loader';

setMediaBase(new URL('/media/', window.location.origin).href);
void preloadDrinks(['${scene.drink}']);

// ${lang === 'fr' ? 'Mode indéterminé : boucle fluide jusqu’à stop()' : 'Indeterminate mode: smooth barista loop until stop()'}
LithaLoader.start(${optStr});

try {
  await fetch('/api/compile-document');
  await LithaLoader.stop(); // ${lang === 'fr' ? 'sert le café et ferme la modale' : 'serves drink then resolves'}
} catch {
  LithaLoader.error('${lang === 'fr' ? 'Impossible de joindre le serveur.' : 'Unable to reach server.'}');
}`;
  }

  if (scene.id === 'espresso') {
    return `import { LithaLoader, preloadDrinks, setMediaBase } from 'litha-barista-loader';

setMediaBase(new URL('/media/', window.location.origin).href);
void preloadDrinks(['espresso']);

export async function downloadWithExtraction(url: string) {
  LithaLoader.start(${optStr});
  const res = await fetch(url);
  const total = Number(res.headers.get('content-length') ?? 0);
  const reader = res.body?.getReader();
  let received = 0;

  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (total > 0) LithaLoader.setProgress((received / total) * 100);
  }
  await LithaLoader.stop();
}`;
  }

  if (scene.id === 'ristretto') {
    return `import { LithaLoader, preloadDrinks, setMediaBase } from 'litha-barista-loader';

setMediaBase(new URL('/media/', window.location.origin).href);
void preloadDrinks(['espresso']); // ${lang === 'fr' ? 'ristretto partage le clip espresso (0–60%)' : 'ristretto shares the espresso clip (0–60%)'}

export async function saveQuickMutation(payload: unknown) {
  LithaLoader.start(${optStr});
  LithaLoader.setProgress(35);
  await fetch('/api/quick-save', { method: 'POST', body: JSON.stringify(payload) });
  LithaLoader.setProgress(90);
  await LithaLoader.stop();
}`;
  }

  if (scene.id === 'cappuccino') {
    return `import { LithaLoader, preloadDrinks, setMediaBase } from 'litha-barista-loader';

setMediaBase(new URL('/media/', window.location.origin).href);
void preloadDrinks(['cappuccino']);

export async function runThreeStagePipeline() {
  LithaLoader.start(${optStr});

  await fetch('/api/auth', { method: 'POST' });
  LithaLoader.setProgress(25); // -> ${lang === 'fr' ? 'phase lait monté' : 'milk phase'}

  await fetch('/api/generate-assets', { method: 'POST' });
  LithaLoader.setProgress(65); // -> ${lang === 'fr' ? 'latte art tulipe' : 'tulip latte art'}

  await LithaLoader.stop();
}`;
  }

  // latte-macchiato
  return `import { LithaLoader, preloadDrinks, setMediaBase } from 'litha-barista-loader';

setMediaBase(new URL('/media/', window.location.origin).href);
void preloadDrinks(['latte-macchiato']);

LithaLoader.start(${optStr});
const stream = new EventSource('/api/deploy-progress');

stream.onmessage = async (event) => {
  const { percent, failed } = JSON.parse(event.data);
  if (failed) {
    stream.close();
    LithaLoader.error('${lang === 'fr' ? 'Build interrompu.' : 'Build aborted.'}');
    return;
  }
  LithaLoader.setProgress(percent);
  if (percent >= 100) {
    stream.close();
    await LithaLoader.stop();
  }
};`;
}

/** Safe, dependency-free HTML tokenizer for code display (escapes raw HTML first). */
export function highlightCode(raw: string): string {
  const esc = raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

  return esc.replace(
    /(\/\/[^\n]*|&lt;!--[\s\S]*?--&gt;)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|\b(import|from|export|function|async|await|const|let|return|try|catch|throw|new|if|for|of|while|break|true|false|null)\b|\b(LithaLoader|preloadDrinks|setMediaBase|useEffect|useCallback|onMounted|onUnmounted|fetch|EventSource)\b|\b(\d+(?:\.\d+)?)\b/g,
    (match, comment, str, kw, fn, num) => {
      if (comment) return `<span class="tok-com">${comment}</span>`;
      if (str) return `<span class="tok-str">${str}</span>`;
      if (kw) return `<span class="tok-kw">${kw}</span>`;
      if (fn) return `<span class="tok-fn">${fn}</span>`;
      if (num) return `<span class="tok-num">${num}</span>`;
      return match;
    },
  );
}
