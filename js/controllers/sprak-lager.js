// Språken på jordgloben (#5229, steg 3; beslut 2027-01-01): knapparna i Följ-fältet för temat Språk och skrift och det de gör. Första texterna,
// Släktingar, Möten och Ensamma tänder språken på den stora globen (lagret js/layers/languages.js) i en mörklagd karta; temats händelser göms
// medan det pågår. Läget lämnas med Lämna språken, en gång till på den valda knappen, Escape, Tillbaka eller genom att temat lämnas.
// Lista och fakta öppnar samma språkvy som "Se språken" (js/sprakhistoria.js), som också är vägen för tangentbord och skärmläsare till varje språk.
// Hämtas först när temat börjar (js/main.js), och språkdatan först när en knapp trycks.
import { arNyaSidan } from '../prova.js';
import { ui } from '../i18n.js';
import { t, formatYear } from '../model.js';
import { latLonToVec3 } from '../globe.js';
import { START } from '../sprak-former.js';
import { say } from '../ui/status.js';

const TEMA = 'sprak-skrift';
const LAGEN = ['roster', 'slakt', 'moten', 'ensamma'];
const FORMER = ['rund', 'ring', 'romb', 'rombring', 'kvadrat'];
const TRAFF_PX = 30; // samma träffyta kring en punkt som på det mörka klotet
const TANDA = ['laser', 'skrivs', 'fott', 'talas'];

export function createSprakLager(app) {
  const { $, state, store, registry, globe, flatMap, timeline, panel, surfaces } = app;
  const layer = registry.get('sprak');
  const u = (k, v) => ui(`prova.sprak.${k}`, v);
  let block = null, data = null, vy = null, forstaText = null, dolda = null;
  const pa = () => !!state.sprak;
  const galler = () => arNyaSidan && state.focus?.type === 'theme' && state.focus.theme.id === TEMA;

  /** Funktionen och datan (samma som scenen), hämtade vid första trycket. */
  async function ladda() {
    if (vy) return;
    const [modul, svar] = await Promise.all([import('../sprakhistoria.js'), fetch('data/sprak.json')]);
    if (!svar.ok) throw new Error(`sprak.json ${svar.status}`);
    data = await svar.json();
    vy = modul.vy;
    forstaText = modul.forstaText;
    // Bara Första texterna ändras med tiden; de andra tre visar dagens läge, som i scenen
    layer.kalla = ({ lage, vald }, ar) => vy(data, lage, lage === 'roster' ? Math.floor(ar) : new Date().getFullYear(), vald);
  }

  const el = (tag, attr = {}, ...barn) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attr)) n.setAttribute(k, v);
    n.append(...barn);
    return n;
  };
  const knapp = (klass, text, fn, attr = {}) => { const b = el('button', { type: 'button', class: klass, ...attr }, text); b.addEventListener('click', fn); return b; };

  function bygg() {
    if (block) return;
    const val = el('div', { class: 'sprak-lager-val' }, ...LAGEN.map(l => knapp('chip-btn', u(l), () => (state.sprak?.lage === l ? slack() : tand(l)), { 'data-sprak-lage': l, 'aria-pressed': 'false' })));
    const forklaring = el('ul', { class: 'sprak-lager-forklaring', id: 'sprak-lager-forklaring', 'aria-label': u('fork.rubrik') },
      ...FORMER.map(f => el('li', {}, el('span', { class: `prova-sprak-form is-${f}`, 'aria-hidden': 'true' }), u(`fork.${f}`))));
    forklaring.hidden = true;
    const fork = knapp('chip-btn sprak-lager-fork', '?', () => { forklaring.hidden = !forklaring.hidden; fork.setAttribute('aria-expanded', String(!forklaring.hidden)); },
      { 'aria-label': u('fork.knapp'), 'aria-expanded': 'false', 'aria-controls': 'sprak-lager-forklaring' });
    const tandKnapp = knapp('chip-btn sprak-lager-tand', u('lager.tand'), () => tand('roster'));
    const verktyg = el('div', { class: 'sprak-lager-verktyg' }, knapp('chip-btn sprak-lager-lista', u('lager.lista'), () => oppnaLista()), fork,
      knapp('chip-btn sprak-lager-lamna', u('lager.lamna'), () => slack()));
    // Före den första texten går inget att läsa: knappen leder dit (#5722, V5)
    const forsta = knapp('chip-btn sprak-lager-forsta', '', () => { timeline.pause(); timeline.setByUser(Number(forsta.dataset.ar)); say(rad(), 'sprak'); block.querySelector('[data-sprak-lage="roster"]').focus({ preventScroll: true }); });
    forsta.hidden = true;
    block = el('div', { id: 'sprak-lager', class: 'sprak-lager', role: 'group', 'aria-labelledby': 'sprak-lager-rubrik' },
      el('p', { class: 'sr-only', id: 'sprak-lager-rubrik' }, u('lager.namn')), tandKnapp, val, el('p', { class: 'sprak-lager-rad' }), forsta, verktyg, forklaring);
    block.hidden = true;
    $('focus-state').after(block);
  }

  /** Raden under knapparna: hur många språk som går att läsa det året, eller att sättet gäller alla år. */
  function rad() {
    if (!pa()) return '';
    if (state.sprak.lage !== 'roster') return u('allaAr');
    return u('count.roster', { n: layer.poster.filter(p => TANDA.includes(p.status)).length, total: layer.poster.filter(p => p.typ !== 'morker').length });
  }

  function rita() {
    if (!block) return;
    for (const b of block.querySelectorAll('[data-sprak-lage]')) b.setAttribute('aria-pressed', String(b.dataset.sprakLage === state.sprak?.lage));
    const p = block.querySelector('.sprak-lager-rad');
    const text = rad();
    if (p.textContent !== text) p.textContent = text;
    p.hidden = !text;
    for (const s of ['.sprak-lager-val', '.sprak-lager-verktyg']) block.querySelector(s).hidden = !pa();
    block.querySelector('.sprak-lager-tand').hidden = pa();
    const forsta = block.querySelector('.sprak-lager-forsta');
    const ar = state.sprak?.lage === 'roster' ? forstaText(layer.poster) : null;
    forsta.hidden = ar === null;
    if (ar !== null) { forsta.dataset.ar = ar; forsta.textContent = u('firstAt', { year: formatYear(ar) }); }
    if (!pa()) { block.querySelector('.sprak-lager-forklaring').hidden = true; block.querySelector('.sprak-lager-fork').setAttribute('aria-expanded', 'false'); }
    const app_ = $('app');
    app_.classList.toggle('sprak-pa', pa());
    app_.classList.toggle('sprak-alla-ar', pa() && state.sprak.lage !== 'roster');
  }
  layer.onUpdate = rita;

  function ritaOm() { app.applyLayers(); app.refresh(); rita(); app.relift?.(); }

  function flyg([lon, lat], ms = 900) {
    if (!flatMap.hidden) flatMap.reveal(lat, lon);
    else globe.flyTo(lat, lon, state.calm || matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : ms);
  }

  /** Tänder språken på ett av de fyra sätten. */
  async function tand(lage) {
    try { await ladda(); } catch (err) { console.error('Språken kunde inte tändas', err); say(u('lager.fel'), 'sprak'); return; }
    if (!galler()) return; // temat lämnades medan datan hämtades
    const redan = pa();
    timeline.pause();
    app.omradeEtikett?.dolj();
    if (!redan) {
      // Temats kort, faktarutan och panelerna hör till händelserna, som göms nu
      store.setSelected(null); panel.setDetailOpen(false);
      surfaces.closeAll(); surfaces.closeGroup('kort');
      dolda = [globe.markerGroup.visible, globe.arcGroup.visible];
      globe.markerGroup.visible = globe.arcGroup.visible = false;
      app.address?.flush(); app.address?.hold(true); // året kan ändras här: Tillbaka släcker språken och året står kvar
    }
    store.setSprak({ lage, vald: null });
    if (!redan) surfaces.opened('sprak-lager');
    ritaOm();
    if (!redan) block.querySelector(`[data-sprak-lage="${lage}"]`).focus({ preventScroll: true });
    flyg(START[lage]);
    say(`${u(lage)}. ${rad()}`, 'sprak');
  }

  /** Släcker språken: kartan blir ljus och temats händelser kommer tillbaka. fokus: fokus tillbaka på knappen som tänder dem. */
  function slack({ fokus = true } = {}) {
    if (!pa()) return;
    const inne = block.contains(document.activeElement) || document.activeElement === document.body;
    timeline.pause();
    app.omradeEtikett?.dolj();
    store.setSprak(null);
    if (dolda) [globe.markerGroup.visible, globe.arcGroup.visible] = dolda;
    dolda = null;
    app.address?.hold(false);
    ritaOm();
    surfaces.sync(); // Tillbaka-markeringen tas bort när ingen yta är öppen
    if (fokus && inne) block.querySelector('.sprak-lager-tand').focus({ preventScroll: true });
    say(u('lager.slackt'), 'sprak');
  }

  /** Samma språkvy som "Se språken", på det sätt och den post som visas här; när den stängs följer lagret det som valdes där. */
  function oppnaLista(vald = state.sprak?.vald ?? null) {
    const knappen = block.querySelector('.sprak-lager-lista');
    app.omradeEtikett?.dolj();
    app.oppnaSprakScen?.(ut => {
      if (!pa()) return;
      app.address?.hold(true); // scenen släpper adressen när den stängs
      store.setSprak(ut);
      ritaOm();
      knappen.focus({ preventScroll: true });
    }, { lage: state.sprak.lage, vald });
  }

  /** Lyftet av klotet medan språken visas (js/main.js): mitten hamnar mitt i den fria ytan ovanför Följ-fältet. null = språken visas inte. */
  function lyft() {
    if (!pa() || !flatMap.hidden) return null;
    const topp = Math.max(...['.top-actions', '#year-jump'].map(q => document.querySelector(q)?.getBoundingClientRect().bottom ?? 0));
    const falt = $('focus-bar').getBoundingClientRect();
    if (!falt.height) return 0;
    return Math.max(0, globe.centerY() - (topp + falt.top) / 2);
  }

  surfaces.register('sprak-lager', 'uppdrag', () => slack(), { isOpen: pa, central: true, backable: () => true });

  /* ---------- Tryck på en punkt ---------- */
  function valj(p, x, y) {
    store.setSprak({ lage: state.sprak.lage, vald: p?.val ?? null });
    ritaOm();
    if (!p) return;
    const post = layer.poster.find(q => q.nyckel === p.val);
    const namn = p.namn || (Array.isArray(post?.namn) ? post.namn.map(t).join(' · ') : post ? t(post.namn) : '');
    if (namn) app.omradeEtikett?.visa(namn, x, y, () => oppnaLista(p.val));
  }
  const narmast = matt => layer.punkter.map(p => ({ p, d: matt(p) })).filter(q => q.d <= TRAFF_PX).sort((a, b) => a.d - b.d)[0]?.p ?? null;
  const pkGlob = (x, y) => {
    const r = globe.canvas.getBoundingClientRect();
    return narmast(p => { const s = globe.project(latLonToVec3(p.lat, p.lon)); return s.facing > 0.1 ? Math.hypot(s.x - (x - r.left), s.y - (y - r.top)) : Infinity; });
  };
  /** Tryck på globen (main.js). Sant medan språken visas: då hör trycket till dem och inte till det som ligger under. */
  function klick(x, y) {
    if (!pa()) return false;
    app.omradeEtikett?.dolj();
    valj(pkGlob(x, y), x, y);
    return true;
  }
  /** Tryck i Platt karta; ll = { lon, lat } under trycket. */
  function klickPlatt(ll, x, y) {
    if (!pa()) return false;
    app.omradeEtikett?.dolj();
    const grad = flatMap.degPerPx();
    valj(ll ? narmast(p => Math.hypot(((p.lon - ll.lon + 540) % 360 - 180) / grad.lon, (p.lat - ll.lat) / grad.lat)) : null, x, y);
    return true;
  }
  globe.canvas.addEventListener('pointermove', e => { if (pa() && e.pointerType === 'mouse') globe.canvas.classList.toggle('on-sprak', !!pkGlob(e.clientX, e.clientY)); });

  /* ---------- Temat ---------- */
  function visa() {
    const ja = galler();
    if (ja) bygg();
    if (!ja && pa()) slack({ fokus: false });
    if (block) { block.hidden = !ja; rita(); }
  }
  store.subscribe(({ type }) => {
    if (type === 'focus') visa();
    else if (type === 'selected' && state.selectedId && pa()) slack({ fokus: false }); // något annat vill visa en händelse
    else if (type === 'domain' && pa()) slack({ fokus: false });
  });

  return { visa, tand, slack, klick, klickPlatt, lyft, rad, formatera: () => `${formatYear(Math.floor(timeline.year))}. ${rad()}` };
}
