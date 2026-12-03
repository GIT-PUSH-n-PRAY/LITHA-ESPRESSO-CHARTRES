import { LithaLoader, preloadDrinks, setMediaBase, type Drink } from '../src/index';

// The demo serves the drink clips from its own folder.
setMediaBase(new URL('./', document.baseURI).href);
preloadDrinks(['espresso']);

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
let drink: Drink = 'espresso';

const radios = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-drink]'));
radios.forEach((btn, i) => {
  btn.addEventListener('click', () => select(btn));
  btn.addEventListener('keydown', (e) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = radios[(i + dir + radios.length) % radios.length];
    select(next);
    next.focus();
  });
});

function select(btn: HTMLButtonElement) {
  radios.forEach((b) => {
    b.setAttribute('aria-checked', String(b === btn));
    b.tabIndex = b === btn ? 0 : -1;
  });
  drink = btn.dataset.drink as Drink;
  renderSnippet();
}
radios.forEach((b, i) => (b.tabIndex = i === 0 ? 0 : -1));

function mode(): string {
  return (document.querySelector('input[name="mode"]:checked') as HTMLInputElement).value;
}

function options() {
  return {
    drink,
    sound: ($('input[name="sound"]') as HTMLInputElement).checked,
    theme: { primary: ($('input[name="primary"]') as HTMLInputElement).value },
  };
}

function renderSnippet() {
  const o = options();
  const m = mode();
  const lines = [
    "import { LithaLoader } from 'litha-barista-loader';",
    '',
    `LithaLoader.start({ drink: '${o.drink}'${o.sound ? ', sound: true' : ''}${
      o.theme.primary.toLowerCase() !== '#00582c' ? `, theme: { primary: '${o.theme.primary}' }` : ''
    } });`,
  ];
  if (m === 'real') lines.push('// pendant le chargement', 'LithaLoader.setProgress(42);', 'await LithaLoader.stop();');
  else if (m === 'error') lines.push('LithaLoader.error();');
  else lines.push('// ... quand c\'est prêt', 'await LithaLoader.stop();');
  $('#snippet').textContent = lines.join('\n');
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

$('#brew').addEventListener('click', async () => {
  const m = mode();
  LithaLoader.start({ ...options(), progress: m === 'real' ? 0 : null });
  if (m === 'real') {
    // Fake network: uneven chunks, like a real download.
    let p = 0;
    while (p < 100 && LithaLoader.isOpen) {
      await wait(120 + Math.random() * 180);
      p = Math.min(100, p + 1 + Math.random() * 3);
      LithaLoader.setProgress(p);
    }
    await LithaLoader.stop();
  } else if (m === 'indeterminate') {
    await wait(9000);
    await LithaLoader.stop();
  } else {
    await wait(3500);
    LithaLoader.error();
  }
});

document.querySelectorAll('input').forEach((i) => i.addEventListener('change', renderSnippet));

$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('#snippet').textContent ?? '');
    $('#copied').textContent = 'Code copié.';
  } catch {
    $('#copied').textContent = 'Copie impossible, sélectionnez le code à la main.';
  }
});

renderSnippet();
