import { LithaLoader } from '../loader-lib/src/index';
import { COPY, type Lang } from '../data/i18n';
import { ICON_ARROW_UP_RIGHT, ICON_CHECK, ICON_COPY, syncRangeFill } from './ui-primitives';

export interface DocsLabController {
  setLang(lang: Lang): void;
}

export function mountDocsLab(docsRoot: HTMLElement, footerRoot: HTMLElement, initialLang: Lang): DocsLabController {
  let lang: Lang = initialLang;
  let tokPrimary = '#00582c';
  let tokBg = '#fbf7f0';
  let tokText = '#1f1a16';
  let tokCrema = '#c68b4e';
  let tokRadius = 18;

  function render() {
    const t = COPY[lang].docs;
    const isFr = lang === 'fr';

    docsRoot.innerHTML = `
      <div class="docs-container">
        <div class="section-intro">
          <p class="section-eyebrow">${t.eyebrow}</p>
          <h2 class="section-title">${t.title}</h2>
          <p class="section-subtitle">${t.subtitle}</p>
        </div>

        <div class="docs-cards-2col">
          <article class="doc-panel">
            <h3>${t.quickstartTitle}</h3>
            <p>${
              isFr
                ? 'Installez le paquet npm sans aucune dépendance transitive, ou importez-le directement via ESM depuis jsDelivr.'
                : 'Install the zero-dependency npm package, or import it directly via native ES modules from jsDelivr.'
            }</p>
            <pre class="doc-code-mini"><code>npm install litha-barista-loader</code></pre>
            <pre class="doc-code-mini"><code>import { LithaLoader, setMediaBase, preloadDrinks } from 'litha-barista-loader';

setMediaBase(new URL('/media/', window.location.origin).href);
preloadDrinks(['espresso', 'cappuccino']);</code></pre>
          </article>

          <article class="doc-panel">
            <h3>${t.mediaNoteTitle}</h3>
            <p>${t.mediaNoteBody}</p>
            <div class="doc-callout">
              <strong>${isFr ? 'Repli automatique intelligent' : 'Built-in Progressive Fallback'}</strong>
              ${
                isFr
                  ? 'Si le clip WebM/MP4 n’est pas encore en cache ou si un navigateur bloque la vidéo, `<litha-loader>` dessine instantanément la machine SVG vectorielle animée sans erreur.'
                  : 'While a WebM/MP4 clip downloads—or if a device restricts video—`<litha-loader>` immediately renders its animated vector SVG machine with zero broken frames.'
              }
            </div>
          </article>
        </div>

        <article class="doc-panel">
          <div>
            <h3>${t.cssLabTitle}</h3>
            <p>${t.cssLabSubtitle}</p>
          </div>
          <div class="css-lab-grid">
            <div class="css-controls">
              <div class="css-field">
                <span>--litha-primary</span>
                <label class="color-jewel color-jewel--light">
                  <span class="color-jewel__dot" id="tok-primary-dot" style="background:${tokPrimary}"></span>
                  <span id="tok-primary-val">${tokPrimary.toUpperCase()}</span>
                  <input type="color" id="tok-primary" value="${tokPrimary}" />
                </label>
              </div>
              <div class="css-field">
                <span>--litha-crema</span>
                <label class="color-jewel color-jewel--light">
                  <span class="color-jewel__dot" id="tok-crema-dot" style="background:${tokCrema}"></span>
                  <span id="tok-crema-val">${tokCrema.toUpperCase()}</span>
                  <input type="color" id="tok-crema" value="${tokCrema}" />
                </label>
              </div>
              <div class="css-field">
                <span>--litha-bg</span>
                <label class="color-jewel color-jewel--light">
                  <span class="color-jewel__dot" id="tok-bg-dot" style="background:${tokBg}"></span>
                  <span id="tok-bg-val">${tokBg.toUpperCase()}</span>
                  <input type="color" id="tok-bg" value="${tokBg}" />
                </label>
              </div>
              <div class="css-field">
                <span>--litha-text</span>
                <label class="color-jewel color-jewel--light">
                  <span class="color-jewel__dot" id="tok-text-dot" style="background:${tokText}"></span>
                  <span id="tok-text-val">${tokText.toUpperCase()}</span>
                  <input type="color" id="tok-text" value="${tokText}" />
                </label>
              </div>
              <label class="css-field css-field--wide">
                <span>--litha-radius: <strong id="tok-radius-val">${tokRadius}px</strong></span>
                <input type="range" class="machined-range machined-range--light" id="tok-radius" min="4" max="32" value="${tokRadius}" />
              </label>
              <pre class="doc-code-mini" style="grid-column: 1 / -1;"><code id="tok-css-out"></code></pre>
              <div class="css-actions-row">
                <button type="button" class="btn btn--primary" id="tok-copy-btn" data-spotlight>
                  <span id="tok-copy-label">${t.cssCopyBtn}</span>
                  <span class="btn__chip" id="tok-copy-chip" aria-hidden="true">${ICON_COPY}</span>
                </button>
                <button type="button" class="btn btn--paper" id="tok-test-modal" data-spotlight>
                  <span>${isFr ? 'Tester ce thème en modale' : 'Preview Theme in Modal'}</span>
                  ${ICON_ARROW_UP_RIGHT}
                </button>
              </div>
            </div>

            <div class="css-preview-card" id="css-preview-card">
              <p class="css-preview-title">${t.cssPreviewTitle} · &lt;litha-loader&gt;</p>
              <p style="margin:0; font-size:0.86rem; opacity:0.85;">
                ${
                  isFr
                    ? 'Extraction à 9 bars : zébrures parfaites, 0 % de lag.'
                    : '9-bar extraction: crisp tiger striping, 0% lag.'
                }
              </p>
              <div class="css-preview-bar"><div></div></div>
              <span class="css-preview-part">::part(dialog)</span>
            </div>
          </div>
        </article>

        <div class="api-tables-grid">
          <div class="doc-panel">
            <h3>${t.apiTitle}</h3>
            <div class="table-wrap">
              <table class="api-table">
                <thead>
                  <tr>
                    <th>${isFr ? 'Méthode' : 'Method'}</th>
                    <th>${isFr ? 'Signature' : 'Signature'}</th>
                    <th>${isFr ? 'Comportement' : 'Behavior'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>start(opts?)</code></td>
                    <td><code>(opts?: LoaderOptions) =&gt; void</code></td>
                    <td>${isFr ? 'Ouvre la modale. Sans progress, lance une boucle indéterminée.' : 'Opens the modal. Without progress, starts indeterminate loop.'}</td>
                  </tr>
                  <tr>
                    <td><code>setProgress(n)</code></td>
                    <td><code>(value: number) =&gt; void</code></td>
                    <td>${isFr ? 'Borne n entre 0 et 100 et synchronise le débit vidéo en temps réel.' : 'Clamps n to 0–100 and adjusts playback chase rate smoothly.'}</td>
                  </tr>
                  <tr>
                    <td><code>stop()</code></td>
                    <td><code>() =&gt; Promise&lt;void&gt;</code></td>
                    <td>${isFr ? 'Finalise le shot (état ready + vapeur), puis referme si closeOnDone.' : 'Completes the pour (ready + steam), then resolves after closing.'}</td>
                  </tr>
                  <tr>
                    <td><code>error(message?)</code></td>
                    <td><code>(message?: string) =&gt; void</code></td>
                    <td>${isFr ? 'Bascule en état channeling (11 bars) avec boutons Réessayer et Fermer.' : 'Switches to channeling error state with Retry and Close actions.'}</td>
                  </tr>
                  <tr>
                    <td><code>isOpen / element</code></td>
                    <td><code>boolean / LithaLoaderElement</code></td>
                    <td>${isFr ? 'État courant et référence directe à l’élément DOM pour écouter les événements.' : 'Open state getter and direct element handle for event listeners.'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="doc-panel">
            <h3>${t.optionsTitle}</h3>
            <div class="table-wrap">
              <table class="api-table">
                <thead>
                  <tr>
                    <th>Option</th>
                    <th>Type</th>
                    <th>${isFr ? 'Défaut' : 'Default'}</th>
                    <th>${isFr ? 'Détail' : 'Notes'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>drink</code></td>
                    <td><code>'espresso' | 'ristretto' | 'cappuccino' | 'cafe-creme' | 'latte-macchiato'</code></td>
                    <td><code>'espresso'</code></td>
                    <td>${isFr ? 'Sélectionne la vidéo et les seuils de phases barista.' : 'Selects the drink clip and barista phase breakpoints.'}</td>
                  </tr>
                  <tr>
                    <td><code>progress</code></td>
                    <td><code>number | null</code></td>
                    <td><code>null</code></td>
                    <td>${isFr ? '0–100 pour suivi réel, ou null pour boucle indéterminée.' : '0–100 for determinate progress, or null for indeterminate loop.'}</td>
                  </tr>
                  <tr>
                    <td><code>messages</code></td>
                    <td><code>string[] | false</code></td>
                    <td>RSE Litha</td>
                    <td>${isFr ? 'Textes rotatifs toutes les 4 s en mode indéterminé.' : 'Rotating copy every 4 s during indeterminate loads.'}</td>
                  </tr>
                  <tr>
                    <td><code>sound</code></td>
                    <td><code>boolean</code></td>
                    <td><code>false</code></td>
                    <td>${isFr ? 'Affiche le bouton audio Web Audio (toujours coupé par défaut).' : 'Reveals procedural Web Audio toggle (always muted initially).'}</td>
                  </tr>
                  <tr>
                    <td><code>closeOnDone</code></td>
                    <td><code>boolean</code></td>
                    <td><code>true</code></td>
                    <td>${isFr ? 'Ferme la fenêtre 1,2 s après l’état ready.' : 'Closes modal 1.2 s after reaching ready state.'}</td>
                  </tr>
                  <tr>
                    <td><code>label</code></td>
                    <td><code>string</code></td>
                    <td><code>'Chargement en cours'</code></td>
                    <td>${isFr ? 'Nom accessible du dialog et préfixe du titre affiché.' : 'Accessible dialog name and visible title prefix.'}</td>
                  </tr>
                  <tr>
                    <td><code>theme</code></td>
                    <td><code>{ primary, bg, text, crema }</code></td>
                    <td>Litha</td>
                    <td>${isFr ? 'Surcharge ponctuelle des variables CSS sur l’hôte.' : 'Inline override of Shadow DOM CSS custom properties.'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="docs-cards-2col">
            <div class="doc-panel">
              <h3>${t.eventsTitle}</h3>
              <p><code>litha:start</code> · <code>litha:progress</code> · <code>litha:done</code> · <code>litha:error</code> · <code>litha:retry</code> · <code>litha:close</code></p>
              <p>${
                isFr
                  ? 'Chaque CustomEvent remonte (bubbles + composed) avec detail: { value, phase, drink }.'
                  : 'All events bubble through Shadow DOM (composed: true) with detail: { value, phase, drink }.'
              }</p>
            </div>
            <div class="doc-panel">
              <h3>${t.a11yTitle}</h3>
              <p>${
                isFr
                  ? 'Rôle dialog + aria-modal="true", aria-busy, région aria-live="polite", piège de focus Tab/Shift+Tab, restauration du focus à la fermeture et prise en charge native de prefers-reduced-motion.'
                  : 'Semantic role="dialog", aria-modal="true", aria-busy, aria-live="polite" announcements, strict Tab focus trap, focus restoration, and instant prefers-reduced-motion compliance.'
              }</p>
            </div>
          </div>
        </div>
      </div>
    `;

    footerRoot.innerHTML = `
      <div class="rse-container">
        <div class="section-intro">
          <p class="section-eyebrow">${t.rseEyebrow}</p>
          <h2 class="section-title">${t.rseTitle}</h2>
        </div>
        <div class="rse-grid">
          ${t.rseCards
            .map(
              (c) => `
            <article class="rse-card">
              <div class="rse-metric">${c.metric}</div>
              <h3>${c.title}</h3>
              <p>${c.desc}</p>
            </article>`,
            )
            .join('')}
        </div>
        <div class="footer-bottom">
          <div class="footer-links">
            <a class="btn btn--glass btn--sm" href="https://www.npmjs.com/package/litha-barista-loader" target="_blank" rel="noreferrer" data-spotlight>
              <span>npm</span>
              ${ICON_ARROW_UP_RIGHT}
            </a>
            <a class="btn btn--glass btn--sm" href="https://github.com/git-push-n-pray/litha-espresso-chartres" target="_blank" rel="noreferrer" data-spotlight>
              <span>GitHub</span>
              ${ICON_ARROW_UP_RIGHT}
            </a>
          </div>
        </div>
      </div>
    `;

    bindCssLab();
  }

  function updateCssPreview() {
    const card = docsRoot.querySelector<HTMLElement>('#css-preview-card');
    const codeOut = docsRoot.querySelector<HTMLElement>('#tok-css-out');
    const radInput = docsRoot.querySelector<HTMLInputElement>('#tok-radius');
    if (!card || !codeOut || !radInput) return;

    card.style.setProperty('--preview-primary', tokPrimary);
    card.style.setProperty('--preview-bg', tokBg);
    card.style.setProperty('--preview-text', tokText);
    card.style.setProperty('--preview-crema', tokCrema);
    card.style.setProperty('--preview-radius', `${tokRadius}px`);
    syncRangeFill(radInput);

    const pairs: Array<[string, string]> = [
      ['primary', tokPrimary],
      ['crema', tokCrema],
      ['bg', tokBg],
      ['text', tokText],
    ];
    for (const [key, val] of pairs) {
      const valEl = docsRoot.querySelector<HTMLElement>(`#tok-${key}-val`);
      const dotEl = docsRoot.querySelector<HTMLElement>(`#tok-${key}-dot`);
      if (valEl) valEl.textContent = val.toUpperCase();
      if (dotEl) dotEl.style.background = val;
    }

    const rVal = docsRoot.querySelector<HTMLElement>('#tok-radius-val');
    if (rVal) rVal.textContent = `${tokRadius}px`;

    codeOut.textContent = `litha-loader {
  --litha-primary: ${tokPrimary};
  --litha-crema: ${tokCrema};
  --litha-bg: ${tokBg};
  --litha-text: ${tokText};
  --litha-radius: ${tokRadius}px;
}

litha-loader::part(dialog) {
  border: 1px solid color-mix(in srgb, ${tokPrimary} 30%, transparent);
}`;
  }

  function bindCssLab() {
    const p = docsRoot.querySelector<HTMLInputElement>('#tok-primary')!;
    const c = docsRoot.querySelector<HTMLInputElement>('#tok-crema')!;
    const b = docsRoot.querySelector<HTMLInputElement>('#tok-bg')!;
    const tx = docsRoot.querySelector<HTMLInputElement>('#tok-text')!;
    const rad = docsRoot.querySelector<HTMLInputElement>('#tok-radius')!;

    p.addEventListener('input', () => {
      tokPrimary = p.value;
      updateCssPreview();
    });
    c.addEventListener('input', () => {
      tokCrema = c.value;
      updateCssPreview();
    });
    b.addEventListener('input', () => {
      tokBg = b.value;
      updateCssPreview();
    });
    tx.addEventListener('input', () => {
      tokText = tx.value;
      updateCssPreview();
    });
    rad.addEventListener('input', () => {
      tokRadius = Number(rad.value);
      updateCssPreview();
    });

    const copyBtn = docsRoot.querySelector<HTMLButtonElement>('#tok-copy-btn')!;
    const copyLabel = docsRoot.querySelector<HTMLElement>('#tok-copy-label')!;
    const copyChip = docsRoot.querySelector<HTMLElement>('#tok-copy-chip')!;

    copyBtn.addEventListener('click', async () => {
      const text = docsRoot.querySelector<HTMLElement>('#tok-css-out')?.textContent ?? '';
      try {
        await navigator.clipboard.writeText(text);
        copyLabel.textContent = lang === 'fr' ? 'CSS copié' : 'CSS copied';
        copyChip.innerHTML = ICON_CHECK;
        setTimeout(() => {
          copyLabel.textContent = COPY[lang].docs.cssCopyBtn;
          copyChip.innerHTML = ICON_COPY;
        }, 1600);
      } catch {
        // noop
      }
    });

    docsRoot.querySelector<HTMLButtonElement>('#tok-test-modal')!.addEventListener('click', async () => {
      LithaLoader.element.style.setProperty('--litha-radius', `${tokRadius}px`);
      LithaLoader.start({
        drink: 'cappuccino',
        progress: 0,
        theme: { primary: tokPrimary, bg: tokBg, text: tokText, crema: tokCrema },
      });
      for (const pct of [25, 60, 88, 100]) {
        await new Promise((r) => setTimeout(r, 420));
        if (!LithaLoader.isOpen) return;
        LithaLoader.setProgress(pct);
      }
      if (LithaLoader.isOpen) await LithaLoader.stop();
    });

    updateCssPreview();
  }

  render();

  return {
    setLang(next) {
      lang = next;
      render();
    },
  };
}
