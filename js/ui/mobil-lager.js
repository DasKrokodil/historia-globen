// Telefonen i ämnesläget (#5554, DasKrokodil 2026-12-30: "så in i helvete många olika rutor tända"): högst fyra lager över klotet,
// sidhuvudet, en rad (ämne, Spela, Mer), Visste du? och tidsaxeln. Modulen flyttar bara befintliga knappar och sätter klasser; utseendet
// ligger i css/style.css. Bara stående telefon; datorn och liggande telefon är som förut.
import { ui } from '../i18n.js';

const TELEFON = '(max-width: 760px) and (min-height: 481px)';
/** Så länge en händelseetikett syns efter att året har ändrats. */
const ETIKETT_MS = 3000;

export function createMobilLager(app) {
  const telefon = matchMedia(TELEFON);
  const rad = document.getElementById('amne-rad'), hel = rad?.querySelector('.amne-hel'), klar = document.getElementById('amne-klar');
  if (!rad || !hel || !klar) return;
  let bar = null, mer = null, panel = null, plats = null; // plats: märket där Spela-raden stod i sidhuvudet
  let platser = null, platserPlats = null;

  const oppet = () => !!bar?.classList.contains('mer-oppen');
  const fallIhop = () => { if (!bar) return; bar.classList.remove('mer-oppen'); mer.setAttribute('aria-expanded', 'false'); };

  /** Flyttar ett element utan att tangentbordsfokus tappas. */
  const flytta = (el, till) => {
    const fokus = el.contains(document.activeElement) ? document.activeElement : null;
    till(el);
    fokus?.focus({ preventScroll: true });
  };

  function placera() {
    if (!bar) return;
    const amne = telefon.matches && !klar.hidden && !bar.hidden, spelar = bar.classList.contains('spelar-nu');
    document.body.classList.toggle('mobil-amne', telefon.matches && (amne || spelar));
    // Före start står Spela i ämnesraden; medan det spelas står kontrollerna under årtalet, så att kortet får platsen där nere (#5348)
    const iRaden = amne && !spelar;
    if (iRaden !== (bar.parentElement === hel)) { fallIhop(); flytta(bar, el => (iRaden ? hel.append(el) : plats.after(el))); }
    // Länder och landskap här ligger bakom Mer i stället för att vara en egen ruta över kartan
    platser ??= document.getElementById('places-here');
    if (platser) {
      const iMer = telefon.matches && (amne || spelar);
      if (iMer !== (platser.parentElement === panel)) {
        if (iMer) { platserPlats = document.createComment('places-here'); platser.before(platserPlats); flytta(platser, el => panel.append(el)); }
        else { flytta(platser, el => platserPlats.replaceWith(el)); }
      }
    }
  }

  function koppla() {
    if (bar) return placera();
    bar = document.getElementById('amnen-spela');
    if (!bar) return;
    mer = bar.querySelector('.amnen-spela-mer'); panel = bar.querySelector('.amnen-mer');
    plats = document.createComment('amnen-spela'); bar.before(plats);
    mer.addEventListener('click', () => {
      const pa = !oppet();
      bar.classList.toggle('mer-oppen', pa); mer.setAttribute('aria-expanded', String(pa));
    });
    // Ett val i Mer stänger den (listan över platser fälls ut inne i Mer och stänger den inte)
    panel.addEventListener('click', e => { if (e.target.closest('.amnen-spela-borja, .places-here-btn')) { fallIhop(); if (!bar.contains(document.activeElement)) mer.focus({ preventScroll: true }); } });
    new MutationObserver(placera).observe(bar, { attributes: true, attributeFilter: ['class', 'hidden'] });
    placera();
  }

  // Ett tryck utanför och Esc stänger Mer. Esc fångas före ämnes-Följ, så att samma tryck inte också lämnar Följ
  document.addEventListener('pointerdown', e => { if (oppet() && !panel.contains(e.target) && !mer.contains(e.target)) fallIhop(); }, { capture: true });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && oppet()) { e.stopPropagation(); fallIhop(); mer.focus({ preventScroll: true }); } }, { capture: true });
  new MutationObserver(placera).observe(klar, { attributes: true, attributeFilter: ['hidden'] });
  telefon.addEventListener('change', placera);
  document.addEventListener('amnen-spela-klar', koppla);
  koppla();

  // Händelseetiketten står inte kvar: den visas en kort stund när året ändras (ett tryck på märket öppnar kortet som förut)
  let ar = app.timeline.year, timer = 0;
  const visaEtikett = () => {
    document.body.classList.add('etikett-nu');
    clearTimeout(timer);
    timer = setTimeout(() => document.body.classList.remove('etikett-nu'), ETIKETT_MS);
  };
  app.timeline.addEventListener('change', () => { if (app.timeline.year !== ar) { ar = app.timeline.year; visaEtikett(); } });

  // Listan över väsen: knappen i sidhuvudet blir en rad i Meny på telefon (css visar bara en av dem). Väsen laddas för sig (js/vasen.js) och kan
  // bli klart efter den här filen, så raden läggs till också när det säger till (#5722, V6)
  const laggTillVasen = () => {
    const lista = document.getElementById('vasen-lista-knapp'), meny = document.getElementById('mg-show-body');
    if (!lista || !meny || document.getElementById('menu-vasen')) return;
    const b = Object.assign(document.createElement('button'), { type: 'button', id: 'menu-vasen', className: 'chip-btn', textContent: ui('prova.vasen.open') });
    b.insertAdjacentHTML('afterbegin', '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-teman"/></svg>');
    const synk = () => { b.hidden = lista.hidden; };
    b.addEventListener('click', () => { document.getElementById('more-toggle')?.focus({ preventScroll: true }); lista.click(); });
    new MutationObserver(synk).observe(lista, { attributes: true, attributeFilter: ['hidden'] });
    synk();
    meny.append(b);
  };
  laggTillVasen();
  document.addEventListener('vasen-klar', laggTillVasen);
}
