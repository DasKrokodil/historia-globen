// Provläget Ditt år (#4496, ?prova=dittar): besökaren skriver ett årtal och får ett kort med en händelse per världsdel från det året,
// ur de befintliga källkontrollerade händelserna. Länken bär bara året. Inget sparas (beslutet 2026-12-20 om integritet).
// Utan provläget hämtas inte ens modulen.
import { t, formatYear, formatEventTime, isVisibleReview, isPerson, parseYearInput, region, REGIONS } from './model.js';
import { ui } from './i18n.js';
import { say } from './ui/status.js';
import { PROVA_PARAM } from './prova.js';

export const AR_PARAM = 'ar';
const rang = e => (e.top ? 0 : e.major ? 1 : e.significance === 1 ? 2 : 3);

/**
 * En händelse per världsdel som pågick året: kortast varaktighet först (så att händelsen säkrast hör till just det året), sedan de
 * viktigaste, sedan id (samma år ger samma kort). Ger [{ region, event | null }] i REGIONS ordning.
 */
export function perVarldsdel(events, year) {
  const basta = new Map();
  const nyckel = e => [(e.end ?? e.start) - e.start, rang(e), e.id];
  const fore = (a, b) => { const x = nyckel(a), y = nyckel(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i]; return false; };
  for (const e of events) {
    if (!(e.start <= year && (e.end ?? e.start) >= year) || !Number.isFinite(e._lat) || !Number.isFinite(e._lon)) continue;
    const r = region(e._lat, e._lon);
    if (!basta.has(r) || fore(e, basta.get(r))) basta.set(r, e);
  }
  return REGIONS.map(r => ({ region: r, event: basta.get(r) ?? null }));
}

export function createDittAr(app) {
  const { data, globe, timeline } = app;
  const el = (tag, klass, text) => { const n = document.createElement(tag); if (klass) n.className = klass; if (text !== undefined) n.textContent = text; return n; };

  const dialog = el('dialog', 'prova-dittar');
  dialog.id = 'prova-dittar';
  dialog.setAttribute('aria-labelledby', 'prova-dittar-rubrik');
  const rubrik = el('h2', '', ui('prova.dittar.heading'));
  rubrik.id = 'prova-dittar-rubrik';
  const kryss = el('button', 'prova-dittar-stang', '×');
  kryss.type = 'button';
  kryss.setAttribute('aria-label', ui('prova.dittar.close'));
  const form = el('form');
  const etikett = el('label', '', ui('prova.dittar.label'));
  etikett.htmlFor = 'prova-dittar-ar';
  const falt = el('input');
  falt.id = 'prova-dittar-ar';
  falt.autocomplete = 'off';
  falt.placeholder = ui('prova.dittar.placeholder');
  const visaKnapp = el('button', 'prova-knapp', ui('prova.dittar.show'));
  form.append(etikett, falt, visaKnapp);
  const fel = el('p', 'prova-dittar-fel');
  fel.setAttribute('role', 'alert');
  const kort = el('div', 'prova-dittar-kort');
  kort.setAttribute('aria-live', 'polite');
  const dela = el('button', 'link-btn prova-dittar-dela', ui('prova.dittar.share'));
  dela.type = 'button';
  dela.hidden = true;
  dialog.append(kryss, rubrik, form, fel, kort, dela);
  document.getElementById('app').append(dialog);

  const oppna = el('button', 'link-btn prova-dittar-oppna', ui('prova.dittar.open'));
  oppna.type = 'button';
  oppna.id = 'prova-dittar-oppna';
  document.getElementById('prova-note')?.append(oppna);

  let ar = null;
  const stang = () => dialog.close();
  // opened() gör rutan till den senast öppnade ytan, så att första Escape stänger den (#4665, som sprakbord.js)
  const visaRuta = () => { if (!dialog.open) { app.surfaces.opened('prova-dittar'); dialog.showModal(); } };
  oppna.addEventListener('click', () => { timeline.pause(); visaRuta(); falt.focus(); });
  kryss.addEventListener('click', stang);
  app.surfaces.register('prova-dittar', 'meny', stang, { isOpen: () => dialog.open, central: true });

  function visa(year) {
    ar = year;
    const synliga = data.events.filter(e => isVisibleReview(e.review) && !isPerson(e));
    const rubr = el('h3', '', ui('prova.dittar.result', { year: formatYear(year) }));
    const lista = el('ul');
    for (const { region: r, event } of perVarldsdel(synliga, year)) {
      const li = el('li');
      li.append(el('span', 'prova-dittar-region', ui(`region.${r}`)));
      if (event) {
        const b = el('button');
        b.type = 'button';
        b.dataset.event = event.id;
        b.append(el('strong', '', t(event.title)), el('small', '', formatEventTime(event)));
        b.addEventListener('click', () => {
          stang();
          app.jumpBack.run(() => { timeline.year = year; app.refresh(); app.select(event.id); }, oppna);
        });
        li.append(b);
      } else li.append(el('span', 'prova-dittar-tom', ui('prova.dittar.none')));
      lista.append(li);
    }
    kort.replaceChildren(rubr, lista);
    dela.hidden = false;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const tolkat = parseYearInput(falt.value);
    fel.textContent = '';
    if (tolkat.type === 'invalid') { fel.textContent = tolkat.error; kort.replaceChildren(); dela.hidden = true; return; }
    visa(tolkat.year);
  });

  dela.addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}?${new URLSearchParams({ [PROVA_PARAM]: 'dittar', [AR_PARAM]: ar })}#y=${ar}`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: document.title, url }); return; } catch (err) { if (err?.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      dela.textContent = ui('share.copied');
      say(ui('share.copied'), 'prova', { priority: 2, immediate: true });
      setTimeout(() => { dela.textContent = ui('prova.dittar.share'); }, 3000);
    } catch { window.prompt(ui('share.prompt'), url); }
  });

  // En delad länk (?ar=<år>): kortet öppnas, och parametern tas bort så att adressen sedan följer besökaren
  const q = new URLSearchParams(location.search), delad = q.get(AR_PARAM);
  if (delad !== null) {
    q.delete(AR_PARAM);
    history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`);
    if (/^-?\d{1,6}$/.test(delad)) { falt.value = formatYear(Number(delad)); visaRuta(); visa(Number(delad)); }
  } else { visaRuta(); falt.focus(); }
  globe.invalidate();
}
