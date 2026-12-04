export type Lang = 'fr' | 'en';

export interface Dictionary {
  nav: {
    anatomy: string;
    bench: string;
    docs: string;
    reducedMotion: string;
    copyNpm: string;
    copiedNpm: string;
    launchModal: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleItalic: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    scrollPrompt: string;
    skipToBench: string;
    telemetryTitle: string;
    pressureLabel: string;
    timerLabel: string;
    yieldLabel: string;
    frameLabel: string;
    reducedNotice: string;
    chapters: Array<{
      index: string;
      phaseBadge: string;
      title: string;
      networkEquiv: string;
      body: string;
      range: [number, number];
      codeLine: number;
    }>;
  };
  bench: {
    eyebrow: string;
    title: string;
    subtitle: string;
    sceneTabsLabel: string;
    consoleTitle: string;
    modeReal: string;
    modeIndet: string;
    modeError: string;
    scrubLabel: string;
    playBtn: string;
    pauseBtn: string;
    serveBtn: string;
    openRealModal: string;
    themeLabel: string;
    customColor: string;
    soundLabel: string;
    closeOnDoneLabel: string;
    eventLogTitle: string;
    eventLogEmpty: string;
    clearLog: string;
    docsBadge: string;
    whenToUse: string;
    phaseMapTitle: string;
    assetWeightTitle: string;
    checklistTitle: string;
    copyCode: string;
    copiedCode: string;
    ristrettoCapNote: string;
  };
  docs: {
    eyebrow: string;
    title: string;
    subtitle: string;
    quickstartTitle: string;
    mediaNoteTitle: string;
    mediaNoteBody: string;
    cssLabTitle: string;
    cssLabSubtitle: string;
    cssPreviewTitle: string;
    cssCopyBtn: string;
    apiTitle: string;
    optionsTitle: string;
    eventsTitle: string;
    a11yTitle: string;
    rseEyebrow: string;
    rseTitle: string;
    rseCards: Array<{ metric: string; title: string; desc: string }>;
  };
}

export const COPY: Record<Lang, Dictionary> = {
  fr: {
    nav: {
      anatomy: 'Extraction',
      bench: 'Playground',
      docs: 'Documentation',
      reducedMotion: 'Mouvement réduit',
      copyNpm: 'npm i litha-barista-loader',
      copiedNpm: 'Copié',
      launchModal: 'Tester',
    },
    hero: {
      eyebrow: 'Litha Espresso Chartres · Web Component',
      titleLine1: 'Faites couler le café,',
      titleItalic: 'pas les performances.',
      subtitle:
        'Scrollez pour piloter une véritable extraction Litha image par image. Chaque milliseconde réseau suit le geste du barista — zéro dépendance, natif.',
      primaryCta: 'Essayer la modale',
      secondaryCta: 'Explorer les 6 boissons',
      scrollPrompt: 'Scrollez pour extraire',
      skipToBench: 'Aller au playground',
      telemetryTitle: 'Extraction en direct',
      pressureLabel: 'PRESSION',
      timerLabel: 'CHRONO SHOT',
      yieldLabel: 'RENDEMENT',
      frameLabel: 'IMAGE',
      reducedNotice: 'Mode mouvement réduit actif — transitions directes sans interpolation.',
      chapters: [
        {
          index: '01',
          phaseBadge: '0 – 15 % · TTFB',
          title: 'Pré-infusion à 3 bars',
          networkEquiv: 'LithaLoader.start({ drink: "espresso", progress: 0 })',
          body: 'La galette de café s’imbibe doucement avant la pleine pression. Côté navigateur, le composant ouvre son dialog accessible et réserve votre budget de latence.',
          range: [0, 18],
          codeLine: 0,
        },
        {
          index: '02',
          phaseBadge: '15 – 75 % · STREAMING',
          title: 'Cœur d’extraction à 9 bars',
          networkEquiv: 'LithaLoader.setProgress(pct)',
          body: 'Zébrures tigrées et flot continu sans à-coup : la vitesse de lecture vidéo s’adapte en temps réel au débit de votre fetch() sans jamais revenir en arrière.',
          range: [18, 65],
          codeLine: 2,
        },
        {
          index: '03',
          phaseBadge: '75 – 95 % · HYDRATATION',
          title: 'Blonding & montée de crema',
          networkEquiv: 'LithaLoader.setProgress(88)',
          body: 'L’émulsion s’éclaircit à la bonne seconde. Le manomètre SVG redescend à 8 bars pendant que les derniers octets finissent d’hydrater l’interface.',
          range: [65, 88],
          codeLine: 2,
        },
        {
          index: '04',
          phaseBadge: '95 – 100 % · 200 OK',
          title: 'Service & vapeur procédurale',
          networkEquiv: 'await LithaLoader.stop()',
          body: 'Le shot est servi, une volute de vapeur CSS s’élève et la modale se referme proprement en rendant le focus clavier à l’élément déclencheur.',
          range: [88, 100],
          codeLine: 3,
        },
      ],
    },
    bench: {
      eyebrow: 'Playground & Intégration',
      title: 'Choisissez un café. Testez la scène. Copiez l’intégration.',
      subtitle:
        'Chaque boisson de notre machine Litha correspond à un scénario réseau concret. Manipulez le curseur d’extraction, lancez le composant réel `<litha-loader>` et adaptez le code à votre stack.',
      sceneTabsLabel: 'Sélecteur de scènes café',
      consoleTitle: 'Machine Litha',
      modeReal: 'Progression',
      modeIndet: 'Indéterminé',
      modeError: 'Erreur 503',
      scrubLabel: 'Avancement manuel',
      playBtn: 'Lancer la simulation',
      pauseBtn: 'Mettre en pause',
      serveBtn: 'Servir',
      openRealModal: 'Ouvrir dans <litha-loader>',
      themeLabel: 'Palette',
      customColor: 'Perso',
      soundLabel: 'Son Web Audio',
      closeOnDoneLabel: 'Fermeture auto',
      eventLogTitle: 'Journal d’événements DOM',
      eventLogEmpty: 'Interagissez avec le banc ou ouvrez la modale pour tracer les événements.',
      clearLog: 'Effacer',
      docsBadge: 'Intégration',
      whenToUse: 'Cas d’usage recommandé',
      phaseMapTitle: 'Cartographie des phases Barista',
      assetWeightTitle: 'Poids média réel',
      checklistTitle: 'Protocole d’intégration en 3 étapes',
      copyCode: 'Copier',
      copiedCode: 'Copié',
      ristrettoCapNote: 'Plafond technique : FRAME_CAP.ristretto = 0.60 du clip espresso.',
    },
    docs: {
      eyebrow: 'Documentation & Tokens',
      title: 'Architecture zéro dépendance, API complète & Design System',
      subtitle:
        'Construit en Web Component natif avec Shadow DOM isolé, fallback vectoriel SVG instantané et synthèse audio Web Audio sans aucun fichier MP3.',
      quickstartTitle: 'Installation & Hébergement des médias',
      mediaNoteTitle: 'Vite / Next.js / Vercel : les clips sans configuration',
      mediaNoteBody:
        'Aucune configuration : si un bundler ne copie pas les clips (.webm VP9 + .mp4 H.264, ~1 Mo dans dist/), le loader les charge depuis jsDelivr, à la version exacte du paquet. Pour tout héberger vous-même, copiez dist/*.webm, *.mp4 et error.webp dans public/media/ puis appelez setMediaBase(new URL("/media/", window.location.origin).href) ; preloadDrinks(["espresso"]) au démarrage évite toute attente.',
      cssLabTitle: 'Bac à sable CSS Custom Properties & ::part()',
      cssLabSubtitle: 'Modifiez les jetons ci-dessous en direct et copiez la feuille de style prête pour votre projet.',
      cssPreviewTitle: 'Aperçu en direct',
      cssCopyBtn: 'Copier le CSS',
      apiTitle: 'Méthodes impératives (LithaLoader)',
      optionsTitle: 'Options de démarrage (LoaderOptions)',
      eventsTitle: 'Événements DOM émis',
      a11yTitle: 'Accessibilité & Budget Performance',
      rseEyebrow: 'Litha Espresso Chartres × Nuit de l’Info 2026',
      rseTitle: 'Une ingénierie frugale inspirée par la torréfaction responsable',
      rseCards: [
        {
          metric: '0 deps',
          title: 'Voilier-cargo & Sobriété Web',
          desc: 'Comme le café acheminé à la voile, le composant embarque zéro dépendance externe et un cœur JS minifié léger.',
        },
        {
          metric: '9 bars',
          title: 'Torréfaction aux granulés de bois',
          desc: 'Chaque phase d’extraction respecte le geste réel du barista chartrain : pré-infusion, tigre à 9 bars et blonding.',
        },
        {
          metric: 'WCAG AA',
          title: 'Emballage biosourcé & Inclusif',
          desc: 'Piège de focus clavier, annonces aria-live, support total de prefers-reduced-motion et rendu vectoriel SVG de secours.',
        },
      ],
    },
  },
  en: {
    nav: {
      anatomy: 'Extraction',
      bench: 'Playground',
      docs: 'Docs',
      reducedMotion: 'Reduced Motion',
      copyNpm: 'npm i litha-barista-loader',
      copiedNpm: 'Copied',
      launchModal: 'Live Demo',
    },
    hero: {
      eyebrow: 'Litha Espresso Chartres · Web Component',
      titleLine1: 'Pour espresso,',
      titleItalic: 'never drop a frame.',
      subtitle:
        'Scroll to scrub a real Litha Espresso extraction frame by frame. Every network millisecond follows authentic barista physics — zero dependencies, native.',
      primaryCta: 'Launch live modal',
      secondaryCta: 'Explore 6 drinks',
      scrollPrompt: 'Scroll to extract',
      skipToBench: 'Jump to playground',
      telemetryTitle: 'Live Extraction',
      pressureLabel: 'PRESSURE',
      timerLabel: 'SHOT TIMER',
      yieldLabel: 'YIELD',
      frameLabel: 'FRAME',
      reducedNotice: 'Reduced motion active — instant state transitions without interpolation.',
      chapters: [
        {
          index: '01',
          phaseBadge: '0 – 15 % · TTFB',
          title: '3-Bar Pre-infusion',
          networkEquiv: 'LithaLoader.start({ drink: "espresso", progress: 0 })',
          body: 'Grounds gently saturate before full line pressure. In the browser, the accessible dialog opens immediately and holds focus cleanly.',
          range: [0, 18],
          codeLine: 0,
        },
        {
          index: '02',
          phaseBadge: '15 – 75 % · STREAMING',
          title: '9-Bar Sweet-Spot Extraction',
          networkEquiv: 'LithaLoader.setProgress(pct)',
          body: 'Honeyed tiger striping with zero stutter: clip playback rate smoothly chases your fetch() byte velocity without ever seeking backwards.',
          range: [18, 65],
          codeLine: 2,
        },
        {
          index: '03',
          phaseBadge: '75 – 95 % · HYDRATION',
          title: 'Blonding & Crema Rise',
          networkEquiv: 'LithaLoader.setProgress(88)',
          body: 'Extraction lightens right on cue as the SVG gauge settles at 8 bar and final client chunks finish hydrating the view.',
          range: [65, 88],
          codeLine: 2,
        },
        {
          index: '04',
          phaseBadge: '95 – 100 % · 200 OK',
          title: 'Service & Procedural Steam',
          networkEquiv: 'await LithaLoader.stop()',
          body: 'The shot finishes cleanly, CSS steam rises over the crema, and the modal resolves its promise while restoring keyboard focus.',
          range: [88, 100],
          codeLine: 3,
        },
      ],
    },
    bench: {
      eyebrow: 'Interactive Playground & Docs',
      title: 'Pick a coffee. Test the scene. Copy the integration.',
      subtitle:
        'Every beverage on the Litha machine maps to a real-world loading pattern. Scrub the pour manually, launch the real `<litha-loader>` modal, and grab production-ready framework code.',
      sceneTabsLabel: 'Coffee scene selector',
      consoleTitle: 'Litha Machine',
      modeReal: 'Progress',
      modeIndet: 'Indeterminate',
      modeError: 'Error 503',
      scrubLabel: 'Manual progress',
      playBtn: 'Play simulation',
      pauseBtn: 'Pause simulation',
      serveBtn: 'Serve',
      openRealModal: 'Open in <litha-loader>',
      themeLabel: 'Palette',
      customColor: 'Custom',
      soundLabel: 'Web Audio Sound',
      closeOnDoneLabel: 'Auto-close',
      eventLogTitle: 'DOM Event Stream',
      eventLogEmpty: 'Interact with the bench or open the modal to inspect live CustomEvent payloads.',
      clearLog: 'Clear',
      docsBadge: 'Integration',
      whenToUse: 'Recommended Use Case',
      phaseMapTitle: 'Barista Phase Mapping',
      assetWeightTitle: 'Measured Media Payload',
      checklistTitle: '3-Step Integration Protocol',
      copyCode: 'Copy',
      copiedCode: 'Copied',
      ristrettoCapNote: 'Engine cap: FRAME_CAP.ristretto = 0.60 of the espresso clip.',
    },
    docs: {
      eyebrow: 'Documentation & Tokens',
      title: 'Zero-dependency architecture, full API & Design Tokens',
      subtitle:
        'Built as an encapsulated Shadow DOM Web Component with instant SVG machine fallback and zero-file Web Audio pump synthesis.',
      quickstartTitle: 'Install & Media Asset Routing',
      mediaNoteTitle: 'Vite / Next.js / Vercel: clips with zero config',
      mediaNoteBody:
        'Zero config: when a bundler does not copy the clips (.webm VP9 + .mp4 H.264, ~1 MB in dist/), the loader fetches them from jsDelivr, pinned to the exact package version. To self-host, copy dist/*.webm, *.mp4 and error.webp into public/media/ and call setMediaBase(new URL("/media/", window.location.origin).href); preloadDrinks(["espresso"]) at app boot removes any wait.',
      cssLabTitle: 'Live CSS Custom Properties & ::part() Sandbox',
      cssLabSubtitle: 'Tune the tokens below in real time and copy the exact CSS override for your stylesheet.',
      cssPreviewTitle: 'Live Token Preview',
      cssCopyBtn: 'Copy CSS',
      apiTitle: 'Imperative API (LithaLoader)',
      optionsTitle: 'Start Options (LoaderOptions)',
      eventsTitle: 'Dispatched DOM Events',
      a11yTitle: 'Accessibility & Bundle Budget',
      rseEyebrow: 'Litha Espresso Chartres × Nuit de l’Info 2026',
      rseTitle: 'Frugal engineering inspired by sustainable Chartres roasting',
      rseCards: [
        {
          metric: '0 deps',
          title: 'Sail-Cargo & Web Frugality',
          desc: 'Just like coffee beans transported by sailing cargo, the component ships with zero external dependencies and a tiny core.',
        },
        {
          metric: '9 bar',
          title: 'Wood-Pellet Craft Precision',
          desc: 'Every loading stage mirrors authentic Chartres barista craftsmanship: pre-infusion, 9-bar extraction, and blonding.',
        },
        {
          metric: 'WCAG AA',
          title: 'Biosourced & Inclusive UX',
          desc: 'Strict focus trapping, aria-live phase announcements, full prefers-reduced-motion support, and instant SVG fallback.',
        },
      ],
    },
  },
};
