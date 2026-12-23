// Provläget Överraska mig (#4459, ?prova=overraska): en knapp i Visste du?-kortet flyger till ett slumpat samband och visar det bild
// först, en mening och Dela; resten ligger bakom Visa mer. Utan provläget skapas ingenting (main.js hämtar inte ens modulen).
// Slumpen går genom pickBalancedFunFact, så att världsdelarna blandas och de fem senaste korten inte kommer igen.
import { pickBalancedFunFact } from './ui/funfact.js';
import { overraskaUrval, forstaMeningen } from './overraska-urval.js';
import { t, isVisibleReview } from './model.js';
import { ui } from './i18n.js';
import { say } from './ui/status.js';
import { PROVA_PARAM } from './prova.js';

const NAMN = 'overraska';
export const KORT_PARAM = 'kort';
const narrow = matchMedia('(max-width: 760px)');
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');

export async function createOverraska(app) {
  const { $, data, globe, timeline, panel, layers, ff } = app;
  const svar = await fetch(new URL('../data/overraska.json', import.meta.url));
  if (!svar.ok) throw new Error(`data/overraska.json: ${svar.status}`);
  const { hoppa } = await svar.json();
  const counts = new Map(), recent = [];
  let steg = Math.floor(Math.random() * 1000);
  let kort = null, visaAllt = false;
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
  const fot = root.querySelector('.ff-foot');
  fot.append(mer, dela, iFot);
  root.querySelector('.ff-right').append(iRubrik);
  tab.after(vidFlik);

  /** Körs varje gång kortet ritas (ff.onShown): det slumpade kortet visas kort, alla andra som vanligt. */
  function rita(f) {
    const eget = !!f && f.id === kort;
    root.classList.toggle('ff-overraska', eget && !visaAllt);
    mer.hidden = !eget || visaAllt;
    dela.hidden = !eget;
    if (eget && !visaAllt) ff.text.textContent = forstaMeningen(t(f.text));
  }
  /** Knappen bredvid fliken följer flikens läge. */
  function placeraVidFlik() {
    vidFlik.hidden = tab.hidden;
    if (!tab.hidden) vidFlik.style.setProperty('--prova-flik', `${tab.offsetWidth}px`);
  }
  ff.onShown = rita;
  ff.onSynced = placeraVidFlik;

  /** Flyger dit. I smal skärm täcker arket nedre halvan: sikta söder om platsen, så att den hamnar ovanför arket. */
  function flyg(e) {
    if (!e || !Number.isFinite(e._lat)) return;
    const lugn = layers.calm || reducerad.matches;
    globe.flyTo(narrow.matches ? Math.max(-80, e._lat - 28) : e._lat, e._lon, lugn ? 1 : 1100);
    app.flatMap?.reveal?.(e._lat, e._lon);
  }

  function visa(fact) {
    kort = fact.id; visaAllt = false;
    timeline.pause();
    if (!layers.on.funfacts) { layers.set('funfacts', true); layers.onChange('funfacts', true); }
    // Öppnas utan att valet sparas (hg-ff-min rörs inte), som när Spela öppnar kortet
    ff.requestedId = fact.id; ff.minimized = false; ff.autoClosed = false; ff.sheet = 'half';
    app.jumpBack.run(() => {
      timeline.year = fact.show[0];
      app.refresh();
      flyg(data.byId[fact.events.find(id => data.byId[id].image) ?? fact.events[0]]);
    }, iFot);
    root.scrollTop = 0;
    ff._show();
  }

  function slumpa() {
    const urval = overraskaUrval(data.funfacts, data.byId, { hoppa, filter: panel.filters, synlig: isVisibleReview });
    const vald = pickBalancedFunFact(urval.filter(f => f.id !== kort), data.byId, counts, steg++, recent);
    if (!vald) return;
    recent.push(vald.fact.id);
    if (recent.length > 5) recent.shift();
    visa(vald.fact);
  }

  /** Länken till exakt det här kortet: provläget, kortets id och året. Inget personligt. */
  function kortLank(f) {
    const q = new URLSearchParams({ [PROVA_PARAM]: NAMN, [KORT_PARAM]: f.id });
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
      history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`);
      const f = data.funfacts.find(x => x.id === id && isVisibleReview(x.review));
      if (f) visa(f);
    },
  };
}
