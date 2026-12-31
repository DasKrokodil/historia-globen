// Provläget Överraska mig (#4459, ?prova=overraska): en knapp i Visste du?-kortet flyger till ett slumpat samband och visar det bild
// först, en mening och Dela; resten ligger bakom Visa mer. Utan provläget skapas ingenting (main.js hämtar inte ens modulen).
// Slumpen går genom pickBalancedFunFact, så att världsdelarna blandas och de fem senaste korten inte kommer igen.
import { pickBalancedFunFact } from './ui/funfact.js';
import { overraskaUrval, forstaMeningen, gissaFraga } from './overraska-urval.js';
import { t, isVisibleReview } from './model.js';
import { ui } from './i18n.js';
import { say } from './ui/status.js';
import { PROVA_PARAM } from './prova.js';

export const KORT_PARAM = 'kort';
const narrow = matchMedia('(max-width: 760px)');
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');

// Med gissa (?prova=gissa, Gissa först): samma knapp, men kortet frågar först vad som kom först och visar svaret efter gissningen.
// Är båda på (vanliga dev) slumpas alla kort, och de som går att gissa på frågar först (baraGissa är då falskt).
export async function createOverraska(app, { gissa = false, baraGissa = gissa, iAdressen = true } = {}) {
  const NAMN = baraGissa ? 'gissa' : 'overraska';
  const { $, data, globe, timeline, panel, layers, ff } = app;
  const svar = await fetch(new URL('../data/overraska.json', import.meta.url));
  if (!svar.ok) throw new Error(`data/overraska.json: ${svar.status}`);
  const { hoppa } = await svar.json();
  const counts = new Map(), recent = [];
  let steg = Math.floor(Math.random() * 1000);
  let kort = null, visaAllt = false, gissat = null, ratt = null; // gissat: id på kortet man har gissat på; ratt är null när man har visat svaret utan att gissa
  const root = $('funfact'), tab = $('ff-tab');
  $('app').classList.add('prova-overraska');

  const knapp = (id, klass, text, klick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.id = id; b.className = klass; b.textContent = text;
    b.addEventListener('click', e => { e.stopPropagation(); klick(b); });
    return b;
  };
  const slumpText = ui('prova.overraska.button');
  // Tre platser, en synlig åt gången: kortets fot (öppet kort), rubrikraden (stängt ark i mobil) och bredvid fliken (hopfällt i bred skärm)
  const iFot = knapp('prova-slumpa', 'prova-knapp', slumpText, () => slumpa());
  const iRubrik = knapp('prova-slumpa-rubrik', 'prova-knapp', slumpText, () => slumpa());
  const vidFlik = knapp('prova-slumpa-flik', 'prova-knapp', slumpText, () => slumpa());
  const mer = knapp('prova-mer', 'link-btn', ui('prova.overraska.more'), () => {
    visaAllt = true;
    if (narrow.matches) ff.sheet = 'full'; // hela kortet, så att resten syns
    ff._show();
    $('ff-sources').focus({ preventScroll: true });
  });
  const dela = knapp('prova-dela', 'link-btn', ui('prova.overraska.share'), b => delaKortet(b));
  // Förklaringen till de streckade strecken, bara när kortet har sådana
  const forklaring = document.createElement('p');
  forklaring.id = 'prova-streck'; forklaring.className = 'prova-streck'; forklaring.textContent = ui('prova.overraska.dashed'); forklaring.hidden = true;
  const fot = root.querySelector('.ff-foot');
  fot.before(forklaring);
  // Gissningen är valfri: i foten, där knappen alltid syns, på Visa mers plats
  const visaSvar = knapp('prova-visa-svar', 'link-btn', gissa ? ui('prova.gissa.skip') : '', () => {
    const f = data.funfacts.find(x => x.id === kort);
    if (f) gissaPa(f, null);
  });
  visaSvar.hidden = true;
  fot.append(mer, visaSvar, dela, iFot);
  // Frågan och svaret i Gissa först. Svaret har role=status, så att skärmläsaren får det när man har gissat.
  const fraga = document.createElement('div');
  fraga.id = 'prova-fraga'; fraga.className = 'prova-fraga'; fraga.hidden = true;
  const rubrik = document.createElement('p'), val = document.createElement('div'), svarstext = document.createElement('p');
  val.className = 'prova-val'; svarstext.id = 'prova-svar'; svarstext.setAttribute('role', 'status');
  if (gissa) rubrik.textContent = ui('prova.gissa.question');
  fraga.append(rubrik, val, svarstext);
  if (gissa) { ff.text.before(fraga); $('app').classList.add('prova-gissa'); ff.quiet = f => f.id === kort && gissat !== kort; }
  root.querySelector('.ff-right').append(iRubrik);
  tab.after(vidFlik);

  /** Körs varje gång kortet ritas (ff.onShown): det slumpade kortet visas kort, alla andra som vanligt. */
  function rita(f) {
    const eget = !!f && f.id === kort;
    root.classList.toggle('ff-overraska', eget && !visaAllt);
    mer.hidden = !eget || visaAllt;
    dela.hidden = !eget;
    if (eget && !visaAllt) ff.text.textContent = forstaMeningen(t(f.text));
    if (gissa) ritaFraga(f, eget);
  }
  function ritaFraga(f, eget) {
    const q = eget ? gissaFraga(f, data.byId) : null;
    const gissar = !!q && gissat !== f.id;
    root.classList.toggle('ff-gissar', gissar);
    root.classList.toggle('ff-gissat', !!q && !gissar);
    $('app').classList.toggle('prova-gissar', gissar); // årtalet i sidhuvudet döljs, det skulle kunna avslöja svaret
    if (gissar) mer.hidden = true;
    visaSvar.hidden = !gissar;
    fraga.hidden = !q;
    if (!q) return;
    rubrik.hidden = val.hidden = !gissar;
    svarstext.hidden = gissar;
    if (gissar && val.dataset.kort !== f.id) {
      val.dataset.kort = f.id;
      // Alla händelser som har en bild i kortet ska gå att välja; ordningen lottas
      const blandade = q.alla.map(e => [Math.random(), e]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      val.replaceChildren(...blandade.map(e => knapp(`prova-val-${e.id}`, 'prova-valknapp', t(e.title), () => gissaPa(f, e === q.forst))));
    } else if (!gissar) {
      svarstext.textContent = [ratt === null ? '' : ui(ratt ? 'prova.gissa.right' : 'prova.gissa.wrong'), ui('prova.gissa.answer', { name: t(q.forst.title) }),
        ui(q.approx ? 'prova.gissa.gapApprox' : 'prova.gissa.gap', { n: q.years, name: t(q.nasta.title) })].filter(Boolean).join(' ');
    }
  }
  function gissaPa(f, varRatt) {
    gissat = f.id; ratt = varRatt;
    if (narrow.matches) ff.sheet = 'full'; // så att tidsstaplarna syns när de fylls i
    ff._show();
    fraga.tabIndex = -1; fraga.focus({ preventScroll: true }); // knappen man tryckte på försvinner
  }
  /** Knappen bredvid fliken följer flikens läge. */
  function placeraVidFlik() {
    vidFlik.hidden = tab.hidden;
    if (!tab.hidden) {
      vidFlik.style.setProperty('--prova-flik', `${tab.offsetWidth}px`);
      const x = tab.getBoundingClientRect().left;
      if (x > 0) vidFlik.style.setProperty('--prova-flik-x', `${Math.round(x)}px`); // fliken står inte alltid längst till vänster (liggande telefon, #5276)
    }
  }
  // Kedjan behålls: källraderna på kortet (js/ui/amnen-kort.js) hänger på samma krok, och vem som kopplas in först varierar (#5664)
  const ritaForst = ff.onShown;
  ff.onShown = f => { ritaForst?.(f); rita(f); };
  addEventListener('resize', placeraVidFlik);
  const synkForst = ff.onSynced;
  ff.onSynced = () => { synkForst?.(); forklaring.hidden = !Number(root.dataset.dashed); placeraVidFlik(); };
  ff.linkAll = f => f.id === kort;

  /** Mitt emellan kortets platser, så att strecken syns. Ligger de för långt isär gäller den visade händelsen. */
  function siktpunkt(evs, e) {
    const rad = Math.PI / 180;
    const v = evs.map(x => [Math.cos(x._lat * rad) * Math.cos(x._lon * rad), Math.cos(x._lat * rad) * Math.sin(x._lon * rad), Math.sin(x._lat * rad)]);
    const s = v.reduce((a, b) => a.map((n, i) => n + b[i]), [0, 0, 0]), len = Math.hypot(...s);
    // cos 70°: längre bort än så ligger platsen nära klotets kant eller på baksidan
    if (len < 1e-6 || v.some(p => (p[0] * s[0] + p[1] * s[1] + p[2] * s[2]) / len < 0.34)) return e;
    return { _lat: Math.asin(s[2] / len) / rad, _lon: Math.atan2(s[1], s[0]) / rad };
  }

  /** Flyger dit. I smal skärm täcker arket nedre halvan: sikta söder om platsen, så att den hamnar ovanför arket. */
  function flyg(e) {
    if (!e || !Number.isFinite(e._lat)) return;
    const lugn = layers.calm || reducerad.matches;
    globe.flyTo(narrow.matches ? Math.max(-80, e._lat - 28) : e._lat, e._lon, lugn ? 1 : 1100);
    app.flatMap?.reveal?.(e._lat, e._lon);
  }

  function visa(fact) {
    kort = fact.id; visaAllt = false; gissat = null; delete val.dataset.kort;
    timeline.pause();
    if (!layers.on.funfacts) { layers.set('funfacts', true); layers.onChange('funfacts', true); }
    // Öppnas utan att valet sparas (hg-ff-min rörs inte), som när Spela öppnar kortet
    ff.requestedId = fact.id; ff.minimized = false; ff.autoClosed = false; ff.sheet = 'half';
    app.jumpBack.run(() => {
      timeline.year = fact.show[0];
      app.refresh();
      const evs = fact.events.map(id => data.byId[id]);
      flyg(siktpunkt(evs, evs.find(e => e.image) ?? evs[0]));
    }, iFot);
    root.scrollTop = 0;
    ff._show();
  }

  function slumpa() {
    const urval = overraskaUrval(data.funfacts, data.byId, { hoppa, filter: panel.filters, synlig: isVisibleReview });
    const mojliga = baraGissa ? urval.filter(f => gissaFraga(f, data.byId)) : urval;
    const vald = pickBalancedFunFact(mojliga.filter(f => f.id !== kort), data.byId, counts, steg++, recent);
    if (!vald) return;
    recent.push(vald.fact.id);
    if (recent.length > 5) recent.shift();
    visa(vald.fact);
  }

  /** Länken till exakt det här kortet: provläget, kortets id och året. Inget personligt. */
  function kortLank(f) {
    const q = new URLSearchParams(iAdressen ? { [PROVA_PARAM]: NAMN, [KORT_PARAM]: f.id } : { [KORT_PARAM]: f.id });
    return `${location.origin}${location.pathname}?${q}#y=${f.show[0]}`;
  }
  async function delaKortet(b) {
    const f = data.funfacts.find(x => x.id === kort);
    if (!f) return;
    const url = kortLank(f);
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: document.title, url }); return; } catch (err) { if (err?.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      b.textContent = ui('share.copied');
      say(ui('share.copied'), 'prova', { priority: 2, immediate: true });
      setTimeout(() => { b.textContent = ui('prova.overraska.share'); }, 3000);
    } catch { window.prompt(ui('share.prompt'), url); }
  }

  ff._show();
  return {
    slumpa,
    /** En delad kortlänk (?kort=<id>): visar kortet och tar bort parametern, så att adressen sedan följer besökaren. */
    oppnaLank() {
      const q = new URLSearchParams(location.search), id = q.get(KORT_PARAM);
      if (!id) return;
      q.delete(KORT_PARAM);
      history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${location.hash}`);
      const f = data.funfacts.find(x => x.id === id && isVisibleReview(x.review));
      if (f) visa(f);
    },
  };
}
