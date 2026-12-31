// Raden Se resorna i temat Upptäcktsresor (#5245): en länkande rad, ingen egen scen. Den fäller ut en lista i temakortet med
// Upptäcktsvyn (lagret discovery, #101) och de källkontrollerade resorna (data/routes/), var och en med Följ och, för fartyg med
// dagdatum, Spela resan (js/figurer.js). Lämna och Escape fäller ihop listan och ger fokus tillbaka till raden. Samma mönster som
// raden Se språken (#5229): bara i nya sidan.
import { t, formatEventTime, edtfHasDays, isVisibleReview } from '../model.js';
import { ui } from '../i18n.js';
import { arNyaSidan } from '../prova.js';

export const RESOR_TEMA = 'upptacktsresor';

/** Upptäcktsresorna ur linjerna, i tidsordning. */
export const upptacktsresorna = routes => routes.filter(r => r.kind === 'voyage' && r.category === 'upptackter' && isVisibleReview(r.review))
  .sort((a, b) => a.start - b.start);

/** Spela resan finns för samma resor som knappen under årtalet: fartygsetapper med dagdatum (js/figurer.js, visaResa). */
const kanSpelas = r => edtfHasDays(r.edtf) && !!r.legs?.some(l => l.mode === 'ship' && l.to > l.from);

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};
const knapp = (className, text, onClick) => {
  const b = el('button', className, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
};

const oppenLista = () => document.querySelector('#detail:not([hidden]) [data-resor-lista]:not([hidden])');
const stang = () => {
  const lista = oppenLista(), rad = document.querySelector('#detail [data-se-resorna]');
  if (!lista) return;
  lista.hidden = true;
  rad?.setAttribute('aria-expanded', 'false');
  rad?.focus({ preventScroll: true });
  rad?.scrollIntoView({ block: 'nearest' });
};

let escapeBevakas = false;
/** Escape fäller ihop listan före kortets och Följs egna Escape (därför på window, i infångningsfasen). */
function bevakaEscape(app) {
  if (escapeBevakas) return;
  escapeBevakas = true;
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !oppenLista() || document.querySelector('dialog[open]')) return; // en öppen meny har fokus i sig (nedan)
    const fokus = document.activeElement;
    if (fokus && fokus !== document.body && !app.$('detail').contains(fokus)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    stang();
  }, { capture: true });
}

/**
 * Sätter raden i temakortet efter "Öppna första kapitlet", och ritas om varje gång kortet ritas om.
 * lamnaKortet() stänger temakortet så att kartan syns (Följ-fältet är kvar).
 */
export function seResornaRad(app, f, lamnaKortet) {
  if (!arNyaSidan || f.theme.id !== RESOR_TEMA) return;
  const box = app.$('detail');
  box.querySelectorAll('[data-se-resorna], [data-resor-lista]').forEach(n => n.remove());
  const anchor = box.querySelector('[data-scope-start]');
  if (!anchor) return;
  bevakaEscape(app);
  const fokusera = () => app.$('focus-action').focus({ preventScroll: true });
  const origin = { key: `theme:${f.theme.id}`, name: t(f.theme.name), label: 'focus.originTheme' };

  const folj = async route => {
    if (await app.startFocus(`route:${route.id}`, { origin })) fokusera();
  };
  const spela = async route => {
    await app.spelaResan(route, origin);
    if (app.state.focus?.type === 'route') fokusera();
  };
  const upptacktsvyn = () => {
    app.viewMode.setDiscovery(true);
    lamnaKortet();
  };

  const lista = el('div', 'resor-lista');
  lista.id = 'resor-lista';
  lista.dataset.resorLista = '';
  lista.hidden = true;
  const fyll = () => {
    const huvud = el('div', 'resor-huvud');
    const rubrik = el('h4', 'resor-rubrik', ui('theme.resor.title'));
    rubrik.tabIndex = -1;
    const lamna = knapp('chip-btn', ui('prova.sprak.scen.lamna'), stang);
    lamna.dataset.resorLamna = '';
    lamna.setAttribute('aria-label', ui('theme.resor.leaveLabel'));
    huvud.append(rubrik, lamna);
    const vy = knapp('chip-btn resor-vy', ui('theme.resor.discovery'), upptacktsvyn);
    vy.dataset.resorVy = '';
    const vyNot = el('p', 'theme-filter-note', ui('theme.resor.discoveryNote'));
    // Spela resan följer samma villkor som knappen under årtalet: figurerna är laddade och rörelsen är inte lugn
    const kanRora = !!app.spelaResan && !app.layers.calm && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const rader = el('ul', 'resor-rader');
    for (const route of f.resor) {
      const li = el('li');
      const b = knapp('theme-event resor-folj', null, () => folj(route));
      b.dataset.resorFolj = route.id;
      b.append(el('span', 'theme-event-year', formatEventTime(route)), ' ', el('span', null, t(route.title)));
      li.append(b);
      if (kanRora && kanSpelas(route)) {
        const s = knapp('chip-btn resor-spela', ui('prova.figurer.play'), () => spela(route));
        s.dataset.resorSpela = route.id;
        s.setAttribute('aria-label', ui('theme.resor.playLabel', { name: t(route.title) }));
        li.append(s);
      }
      rader.append(li);
    }
    lista.replaceChildren(huvud, vy, vyNot, rader);
    return rubrik;
  };

  const rad = knapp(`chip-btn${anchor.classList.contains('focus-action') ? ' focus-action' : ''}`, ui('theme.resor.open'), () => {
    if (!lista.hidden) { stang(); return; }
    const rubrik = fyll();
    lista.hidden = false;
    rad.setAttribute('aria-expanded', 'true');
    rubrik.focus({ preventScroll: true });
    lista.scrollIntoView({ block: 'start' });
  });
  rad.dataset.seResorna = '';
  rad.setAttribute('aria-expanded', 'false');
  rad.setAttribute('aria-controls', lista.id);
  anchor.insertAdjacentElement('afterend', rad);
  (rad.closest('.theme-scope-actions') ?? rad).insertAdjacentElement('afterend', lista);
}
