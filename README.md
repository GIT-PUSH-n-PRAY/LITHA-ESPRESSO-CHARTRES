# Litha Barista Loader

<p align="center">
  <a href="docs/demo/litha-demo.mp4">
    <img src="docs/demo/litha-demo.webp" alt="Démo vidéo de Litha Barista Loader : la machine Litha prépare un espresso pendant le chargement" width="100%" />
  </a>
</p>

<p align="center">
  <a href="docs/demo/litha-demo.mp4"><b>▶ Voir la vidéo avec le son</b> · <b>Watch with sound</b></a>
  &nbsp;·&nbsp;
  <a href="https://gitpushnpray.eu/coffee-playground/">Démo en ligne · Live demo</a>
</p>

<p align="center"><b>README :</b> <a href="#français">Français</a> · <a href="#english">English</a></p>

## Français

Un indicateur de chargement en fenêtre modale : une machine à espresso aux couleurs de **Litha Espresso Chartres** prépare votre boisson au rythme du chargement. Pré-infusion, extraction à 9 bars, blonding, latte art : chaque étape suit le vrai geste du barista.

Composant Web autonome (`<litha-loader>`), sans dépendance, utilisable avec n'importe quel framework.

- Démo : [gitpushnpray.eu/coffee-playground](https://gitpushnpray.eu/coffee-playground/)
- Paquet npm : [`litha-barista-loader`](https://www.npmjs.com/package/litha-barista-loader)

### Installation

```sh
npm install litha-barista-loader
```

Ou sans outil de build :

```html
<script type="module">
  import { LithaLoader } from 'https://cdn.jsdelivr.net/npm/litha-barista-loader@1/dist/litha-barista-loader.js';
</script>
```

### Utilisation

```js
import { LithaLoader } from 'litha-barista-loader';

// Chargement à durée indéterminée
LithaLoader.start({ drink: 'espresso' });
await fetch('/api/data');
await LithaLoader.stop(); // le café est servi, puis la fenêtre se ferme

// Progression réelle
LithaLoader.start({ drink: 'cappuccino', progress: 0 });
LithaLoader.setProgress(42);

// Échec : état « channeling », avec boutons Réessayer / Fermer
LithaLoader.error('Le serveur ne répond pas.');
```

### API

| Méthode | Rôle |
|---|---|
| `start(options?)` | Ouvre la fenêtre. Sans `progress`, le chargement est indéterminé. |
| `setProgress(n)` | Progression de 0 à 100 (valeurs hors bornes ramenées dans l'intervalle). |
| `stop()` | Termine la boisson, la sert, puis ferme. Renvoie une promesse. |
| `error(message?)` | Affiche l'état d'erreur (channeling). |
| `isOpen` | `true` si la fenêtre est ouverte. |

Événements (sur l'élément, avec `detail: { value, phase, drink }`) : `litha:start`, `litha:progress`, `litha:done`, `litha:error`, `litha:retry`, `litha:close`.

### Options

| Option | Type | Défaut |
|---|---|---|
| `drink` | `'espresso' \| 'ristretto' \| 'cappuccino' \| 'cafe-creme' \| 'latte-macchiato'` | `'espresso'` |
| `progress` | `number \| null` | `null` (indéterminé) |
| `messages` | `string[] \| false` | messages barista et RSE Litha |
| `sound` | `boolean` | `false` : bouton son affiché, son coupé |
| `closeOnDone` | `boolean` | `true` |
| `label` | `string` | `'Chargement en cours'` |
| `theme` | `{ primary, bg, text, crema }` | couleurs Litha |

### Médias (clips vidéo)

Les boissons sont de vraies vidéos courtes (WebM VP9 + MP4 H.264, ~1 Mo au total), livrées dans `dist/` à côté du bundle. Aucune configuration n'est nécessaire :

- via `<script>` ou le CDN, les clips sont lus à côté du fichier JS ;
- avec un bundler (Vite, webpack, Next.js), qui ne copie pas ces fichiers, le loader les charge depuis jsDelivr, à la version exacte du paquet installé ;
- pour tout héberger soi-même (sans requête tierce), copiez `dist/*.webm`, `dist/*.mp4` et `dist/error.webp` dans votre dossier public, puis :

```js
import { setMediaBase, preloadDrinks } from 'litha-barista-loader';
setMediaBase('/media/');          // désactive le repli CDN
preloadDrinks(['espresso']);      // optionnel : préchargement au démarrage
```

Si aucun clip n'est disponible, une machine vectorielle SVG prend le relais.

### Personnalisation

Variables CSS sur `litha-loader` : `--litha-primary` (#00582C), `--litha-bg`, `--litha-text`, `--litha-crema`, `--litha-radius`, `--litha-font`. Parties stylables : `::part(dialog)`, `::part(backdrop)`.

### Accessibilité

`role="dialog"`, `aria-modal`, `aria-busy`, zone `aria-live` pour les étapes, barre de progression annoncée, focus piégé puis rendu à l'élément d'origine. Avec `prefers-reduced-motion: reduce`, plus aucune animation : image fixe et barre de progression.

### Frameworks

```jsx
// React
useEffect(() => {
  if (loading) LithaLoader.start({ drink: 'latte-macchiato' });
  else LithaLoader.stop();
}, [loading]);
```

```js
// Vue
watch(loading, (on) => (on ? LithaLoader.start() : LithaLoader.stop()));
```

### Développement

```sh
npm install
npm run dev       # site vitrine (showcase/) sur http://localhost:5174
npm test          # tests Vitest
npm run build     # paquet dans dist/
npm run media     # assets/raw/video/* -> vidéos WebM + MP4 dans media/ (ffmpeg requis)
```

### Crédits

Défi « Litha Coffee Loading » proposé par Litha Espresso Chartres pour la Nuit de l'Info 2026. Équipe GIT-PUSH-n-PRAY : _(noms à compléter)_. Visuels générés pour le projet à partir de photos de latte art de l'équipe. Licence MIT.

## English

A loading modal in which a **Litha Espresso Chartres** espresso machine brews your drink in step with your app's loading: pre-infusion, 9-bar extraction, blonding, latte art. A dependency-free Web Component (`<litha-loader>`) that works with any framework.

```sh
npm install litha-barista-loader
```

```js
import { LithaLoader } from 'litha-barista-loader';

LithaLoader.start({ drink: 'espresso' }); // indeterminate
LithaLoader.setProgress(60);              // real progress, 0-100
await LithaLoader.stop();                 // serve, then close
LithaLoader.error();                      // channeling error state
```

Live demo: [gitpushnpray.eu/coffee-playground](https://gitpushnpray.eu/coffee-playground/). Options, events, CSS variables and accessibility notes are the same as in the French section above. Drink clips (~1 MB of WebM/MP4 in `dist/`) need no setup: with a bundler that does not copy them, they load from jsDelivr pinned to the installed version; call `setMediaBase('/media/')` to self-host them instead. An SVG machine is the last-resort fallback. `prefers-reduced-motion` is respected. Sound is procedural (Web Audio, no files) and off by default.

Licence: MIT.
