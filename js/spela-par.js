// Provläget Spela ett par (#4224, ?prova=par): en liten motor som spelar ett Visste du?-par. Kameran åker till plats 1, årtalet
// rullar, sedan plats 2 (och 3), och till sist poängtexten och källorna. Därefter lämnar den över till besökaren. Motorn startas från
// Visste du?-kortet; startsidan ändras inte. Lugn rörelse och prefers-reduced-motion: ingen kameraåkning, inget rullande årtal och
// inget som går vidare av sig självt. Utan provläget hämtas inte ens modulen.
// Poängsteget visar bågen mellan platserna och dubbelspåret (samma regler som i kortet). app.spelaPar.spela(id) är motorns ingång
// för andra starter (en ny starts kort, en berättelses film).
import { t, formatYear, formatEventTime } from './model.js';
import { ui } from './i18n.js';
import { rulerLayout, arcLit } from './samtidighet.js';

const STEG_MS = 4200, RULL_MS = 1200;
const narrow = matchMedia('(max-width: 760px)');
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');

/** Stegen för ett par: en plats i taget (i kortets ordning) och sist poängen. */
export function parSteg(fact, byId) {
  if (fact.kind) return null; // krig, perspektiv och rikens berättelser har egna kort
  const platser = fact.events.map(id => byId[id]).filter(e => e && Number.isFinite(e._lat) && Number.isFinite(e._lon));
  if (platser.length < 2) return null;
  return [...platser.map(e => ({ event: e })), { poang: true }];
}

export function createSpelaPar(app) {
  const { $, data, globe, ff, timeline, layers } = app;
  const lugn = () => layers.calm || reducerad.matches;
  const el = (tag, klass, text) => { const n = document.createElement(tag); if (klass) n.className = klass; if (text !== undefined) n.textContent = text; return n; };
  const knapp = (klass, text, klick) => { const b = el('button', klass, text); b.type = 'button'; b.addEventListener('click', klick); return b; };

  const ruta = el('div', 'prova-par');
  ruta.id = 'prova-par';
  ruta.setAttribute('role', 'region');
  ruta.setAttribute('aria-label', ui('prova.par.label'));
  ruta.hidden = true;
  const rad = el('p', 'prova-par-rad'), ar = el('p', 'prova-par-ar'), titel = el('p', 'prova-par-titel'), text = el('p', 'prova-par-text');
  const live = el('p', 'sr-only');
  live.setAttribute('aria-live', 'polite');
  const nasta = knapp('prova-knapp', ui('prova.par.next'), () => visa(i + 1));
  const kallor = knapp('link-btn', ui('prova.par.sources'), () => { stang(false); $('ff-sources').click(); });
  const slut = knapp('link-btn prova-par-slut', ui('prova.par.done'), () => stang());
  const fot = el('div', 'prova-par-fot');
  fot.append(nasta, kallor, slut);
  const spar = el('ul', 'prova-par-spar');
  ruta.append(rad, ar, titel, text, spar, fot, live);
  $('app').append(ruta);

  const start = knapp('prova-knapp', ui('prova.par.play'), e => { e.stopPropagation(); spela(); });
  start.id = 'prova-par-start';
  $('funfact').querySelector('.ff-foot').prepend(start);

  let steg = null, i = 0, klocka = 0, rull = 0, fakta = null, forraAr = null;

  function stang(fokus = true) {
    if (ruta.hidden) return;
    clearTimeout(klocka); cancelAnimationFrame(rull);
    ruta.hidden = true;
    $('app').classList.remove('prova-spelar');
    steg = null;
    ff._syncArcs(true); // kortets egna bågar igen
    if (fokus && start.offsetParent) start.focus({ preventScroll: true });
  }

  function rulla(fran, till) {
    cancelAnimationFrame(rull);
    if (lugn() || fran === null) { ar.textContent = formatYear(till); return; }
    const t0 = performance.now();
    const tick = nu => {
      const f = Math.min(1, (nu - t0) / RULL_MS), e = 1 - (1 - f) ** 3;
      ar.textContent = formatYear(Math.round(fran + (till - fran) * e) || (till <= 0 ? 0 : 1));
      if (f < 1) rull = requestAnimationFrame(tick);
    };
    rull = requestAnimationFrame(tick);
  }

  function visa(n) {
    clearTimeout(klocka);
    if (!steg || n >= steg.length) return;
    i = n;
    const s = steg[i], sist = !!s.poang;
    rad.textContent = sist ? ui('prova.par.point') : ui('prova.par.place', { current: i + 1, total: steg.length - 1 });
    ar.hidden = titel.hidden = sist;
    text.hidden = spar.hidden = !sist;
    nasta.hidden = sist;
    kallor.hidden = !sist;
    if (sist) {
      text.textContent = t(fakta.text);
      live.textContent = text.textContent;
      poangen();
    } else {
      const e = s.event;
      titel.textContent = `${t(e.title)} · ${formatEventTime(e)}`;
      rulla(forraAr, e.start);
      forraAr = e.start;
      live.textContent = titel.textContent;
      // I smal skärm täcker rutan nedre delen: sikta söder om platsen
      globe.flyTo(narrow.matches ? Math.max(-80, e._lat - 20) : e._lat, e._lon, lugn() ? 1 : 1400);
      app.flatMap?.reveal?.(e._lat, e._lon);
      if (!lugn()) klocka = setTimeout(() => visa(i + 1), STEG_MS);
    }
  }

  /** Bågen från första platsen till de övriga (streckad när de inte pågick samtidigt) och dubbelspåret på en gemensam skala. */
  function poangen() {
    const evs = steg.filter(x => x.event).map(x => x.event);
    const [a, ...rest] = evs;
    ff.onArcs(rest.map(b => [[a._lat, a._lon], [b._lat, b._lon], !arcLit(a, b, timeline.year)]));
    const { bars } = rulerLayout(evs, timeline.year);
    spar.replaceChildren(...evs.map((e, n) => {
      const li = el('li'), bana = el('span', 'prova-par-bana'), band = el('i');
      band.style.left = `${bars[n].left.toFixed(2)}%`;
      band.style.width = `${bars[n].width.toFixed(2)}%`;
      bana.setAttribute('aria-hidden', 'true');
      bana.append(band);
      li.append(el('span', '', `${t(e.title)} · ${formatEventTime(e)}`), bana);
      return li;
    }));
  }

  /** Spelar kortet med id (utan id: det kort som visas). Ger false om det inte går att spela. */
  function spela(id = $('funfact').dataset.funfactId) {
    fakta = data.funfacts.find(x => x.id === id);
    steg = fakta && parSteg(fakta, data.byId);
    if (!steg) return false;
    timeline.pause();
    forraAr = null;
    $('app').classList.add('prova-spelar');
    ruta.hidden = false;
    visa(0);
    (nasta.hidden ? slut : nasta).focus({ preventScroll: true });
    return true;
  }
  app.spelaPar = { spela, stang };

  // Esc visar först poängen och stänger vid nästa tryck, så att ett par inte försvinner av misstag
  app.surfaces.register('prova-par', 'meny', () => { if (steg && !steg[i].poang) visa(steg.length - 1); else stang(); }, { isOpen: () => !ruta.hidden, central: true });
  globe.canvas.addEventListener('pointerdown', () => clearTimeout(klocka)); // den som vrider på klotet tar över
  timeline.addEventListener('userplay', () => stang(false));

  // Knappen syns bara för kort som går att spela
  const uppdatera = () => { const f = data.funfacts.find(x => x.id === $('funfact').dataset.funfactId); start.hidden = !(f && parSteg(f, data.byId)); };
  new MutationObserver(uppdatera).observe($('funfact'), { attributes: true, attributeFilter: ['data-funfact-id'] });
  uppdatera();
}
