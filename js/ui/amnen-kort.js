// Ämnena, spår 2C (#5056, bara ?prova=amnen): hemvyn, källan på Visste du?-kortet, "Samtidigt i andra ämnen", Sök som följer ämnet och
// tar årtal, Spela ämne och långt tryck som öppnar Samtidigt. Reglerna ligger i js/amnen-hemvy.js (testade i node); här sitter bara DOM.
// Ämnena läses ur data/amnen.json (spår 2A); saknas filen gör hemvyn och källraderna sitt, och ämnesdelarna ligger vilande.
import { t, formatYear, needDetails } from '../model.js';
import { ui, langAttr } from '../i18n.js';
import { say } from './status.js';
import * as A from '../amnen-hemvy.js';
import { aktivtAmne } from '../amnen.js';
import { amneForTema } from '../amnen-ark-rules.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LONG_PRESS_MS = 600, LONG_PRESS_SLOP = 8;

async function laddaAmnen() {
  try {
    const r = await fetch('data/amnen.json');
    if (!r.ok) return [];
    return (await r.json()).amnen ?? [];
  } catch { return []; }
}

/** Ögonblicken som är tragedier (data/moments.json, fältet tragedy): Spela ämne pausar vid dem. */
async function laddaTragedier() {
  try {
    const r = await fetch('data/moments.json');
    return r.ok ? new Set(((await r.json()).moments ?? []).filter(m => m.tragedy).map(m => m.event)) : new Set();
  } catch { return new Set(); }
}

/**
 * Kopplar in allt. ctx: { $, data, ff, panel, focusMenu, timeline, globe, shared, buildIndex, visible, beskriv, farg, visaHandelse }.
 * shared = sidan öppnades med en delad adress (då rörs varken år eller kamera).
 */
export async function startaAmnen(ctx) {
  const { $, data, ff, panel, focusMenu, timeline, globe, shared } = ctx;
  const amnen = await laddaAmnen();
  const tragedier = await laddaTragedier();
  const amneNamn = id => t(amnen.find(a => a.id === id)?.namn) || id;
  // Samma härledning som ämnesarket (js/amnen.js): kategorierna ur adressens k= och lagren ur l=, så att en omladdning eller en delad länk
  // ger samma ämne i raden, på kortet, i Sök och i Spela ämne. Bara kategorier utan ämnets lager är "Eget urval" (null).
  const getAmne = () => aktivtAmne({ filters: panel.filters, layers: ctx.app?.layers?.on }, amnen);

  // Hemvyn: en stillbild utan uppspelning (beslut 2026-12-24 punkt 4); året och platsen ur datan
  if (!shared) {
    const h = A.hemvyKort(data.funfacts, data.byId);
    if (h) {
      timeline.pause?.();
      timeline.year = h.year;
      if (h.punkt) globe.flyTo(h.punkt[1], h.punkt[0], 1200);
      ff.requestedId = h.funfact.id;
      ff.update(timeline.year, panel.filters);
      ff.openForPlay();
      ff._show();
      say(ui('amnen.hemvy.besked', { year: formatYear(h.year) }), 'amnen-hemvy', { priority: 1 });
      ctx.app?.address?.rebase?.(); // hemvyn är startvyn: den ersätter startposten i historiken (#5273)
    }
  }

  // Visste du?-kortet syns när NÅGOT led ligger i ämnet (S2); utan ett ämne gäller regeln som förut
  ff.ledRegel = (f, filters, themeIds) => {
    const amne = getAmne();
    if (!amne || themeIds || f.kind) return null;
    return A.visasIAmne(f, data.byId, amnen, amne);
  };

  // Under texten: källan per led, "Källorna skiljer sig" och "Samtidigt i andra ämnen"
  let rad = null;
  const efter = ff.onShown;
  ff.onShown = f => {
    efter?.(f);
    if (!rad) {
      rad = document.createElement('div');
      rad.id = 'ff-amnen';
      rad.className = 'ff-amnen';
      $('ff-text').after(rad); // källan direkt under texten (k3:s idé)
    }
    if (f.kind) { rad.hidden = true; return; }
    const ritaRad = () => {
      if (ff.active[ff.index] !== f) return;
      const led = A.kallorPerLed(f, data.byId, data.srcById, t);
      const andra = A.andraAmnen(f, data.byId, amnen, getAmne());
      const skiljer = A.skiljerSig(f.events.map(id => data.byId[id]));
      rad.hidden = false;
      rad.innerHTML = `<ul class="ff-kallor" aria-label="${esc(ui('amnen.kallor.label'))}">${led.map(l => `<li><span class="ff-kalla-led">${esc(l.titel)}:</span> ${l.sources.length
        ? l.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`).join(' · ')
        : `<em>${esc(ui('amnen.kallor.saknas'))}</em>`}</li>`).join('')}</ul>`
        + (skiljer ? `<p class="ff-skiljer" role="note">${esc(ui('amnen.skiljer'))}</p>` : '')
        + (andra.length ? `<p class="ff-andra-amnen"><span ${langAttr(amnen[0]?.namn)}>${esc(ui('amnen.andra', { namn: andra.map(amneNamn).join(', ') }))}</span></p>` : '');
    };
    // Källorna ligger i de långa fälten och i källregistret: hämtas vid behov, kortet ritar sin rad när de har kommit
    const evs = f.events.map(id => data.byId[id]);
    const klar = needDetails(evs, { sources: true });
    if (klar) klar.then(ritaRad).catch(err => console.error(err)); else ritaRad();
  };
  // "Källorna skiljer sig" intill statusraden (revisorn): samma rad som granskningsmärket i kortets fot
  const badge = $('ff-review');
  new MutationObserver(() => {
    const f = ff.active[ff.index];
    const bred = f && !f.kind && A.skiljerSig(f.events.map(id => data.byId[id]));
    let m = $('ff-skiljer-badge');
    if (!bred) { m?.remove(); return; }
    if (!m) { m = document.createElement('span'); m.id = 'ff-skiljer-badge'; m.className = 'review-badge ff-skiljer-badge'; badge.after(m); }
    m.textContent = ui('amnen.skiljer');
  }).observe(badge, { childList: true, characterData: true, subtree: true, attributes: true });

  // Sök: årtal och ämnet. Händelser i ett annat ämne än det valda står sist och märks; de ritas inte som markörer förrän man väljer dem.
  const tidigare = focusMenu.searchEvents;
  let arIndex = null;
  focusMenu.searchEvents = q => {
    const ar = A.arUrFraga(q);
    let rader = tidigare(q);
    if (ar !== null) {
      arIndex ??= ctx.buildIndex({ events: [...data.events, ...data.globalEvents] }, { t, visible: ctx.visible }).filter(it => it.type === 'event' || it.type === 'war');
      rader = A.traffarPaAr(arIndex, ar, 30).map(it => ({
        key: `event:${it.id}`, label: it.title, from: it.start, to: it.end, sub: ctx.beskriv(it.ref), color: ctx.farg(it.ref),
      }));
    }
    const amne = getAmne();
    if (!amne || !amnen.length) return rader;
    const kat = new Set(amnen.find(a => a.id === amne)?.kategorier ?? []);
    const iAmnet = [], andra = [];
    for (const r of rader) {
      const e = data.byId[r.key.slice(6)];
      if (!e || kat.has(e.category)) iAmnet.push(r);
      else andra.push({ ...r, sub: [ui('amnen.sok.annat', { namn: amneNamn(A.amneForKategori(amnen, e.category)) }), r.sub].filter(Boolean).join(' · ') });
    }
    return [...iAmnet, ...andra];
  };

  // Sök: de 22 handplockade temana står kvar i fliken Teman men märks med sitt ämne ("Ämne: Krig och konflikter"), så att de syns som underrader
  // under ämnena (advokatens brott 7). Ämnet är det som flest av temats händelser ligger i (samma regel som i ämnesarket).
  if (amnen.length) {
    try {
      const tr = await fetch('data/teman.json');
      const teman = tr.ok ? (await tr.json()).themes ?? [] : [];
      const perTema = new Map(teman.map(th => [`theme:${th.id}`, amneForTema(th, data.byId, amnen)]));
      const markera = grupper => { for (const g of grupper) if (g.title === 'Teman') for (const it of g.items) {
        const a = perTema.get(it.key);
        if (a && !it._amneMarkerat) { it.sub = [ui('amnen.sok.tema', { namn: amneNamn(a) }), it.sub].filter(Boolean).join(' · '); it._amneMarkerat = true; }
      } };
      const sattGrupper = focusMenu.setGroups.bind(focusMenu);
      focusMenu.setGroups = grupper => { sattGrupper(grupper); markera(focusMenu.groups); focusMenu.render?.(); }; // ritar om efter märkningen (#5150)
      if (focusMenu.groups?.length) { markera(focusMenu.groups); focusMenu.render?.(); }
    } catch (err) { console.warn('Ämnen: temana kunde inte märkas med ämne', err); }
  }

  // Långt tryck på globen öppnar Samtidigt; den synliga knappen Samtidigt (btn-panel) är alternativet och finns alltid
  const duk = $('globe-canvas');
  let tryck = null;
  duk.addEventListener('pointerdown', ev => {
    if (!ev.isPrimary) return;
    const x0 = ev.clientX, y0 = ev.clientY;
    tryck = { x0, y0, timer: setTimeout(() => { tryck = null; if (!$('panel').classList.contains('open') && $('btn-panel').getAttribute('aria-expanded') !== 'true') $('btn-panel').click(); }, LONG_PRESS_MS) };
  });
  const avbryt = () => { if (tryck) { clearTimeout(tryck.timer); tryck = null; } };
  duk.addEventListener('pointerup', avbryt);
  duk.addEventListener('pointercancel', avbryt);
  // Enter på globen öppnar Samtidigt (S6) när ingen plats i mitten har kort (js/controllers/places.js anropar kroken); har en plats kort gäller Enter kortet
  ctx.app.ingenPlatsMedKort = () => {
    if ($('panel').classList.contains('open') || $('btn-panel').getAttribute('aria-expanded') === 'true') return false;
    $('btn-panel').click();
    return true;
  };

  duk.addEventListener('pointermove', ev => { if (tryck && Math.hypot(ev.clientX - tryck.x0, ev.clientY - tryck.y0) > LONG_PRESS_SLOP) avbryt(); });

  // Spela ämne: syns bara med ett valt ämne, startar aldrig av sig självt
  const bar = document.createElement('div');
  bar.id = 'amnen-spela';
  bar.className = 'amnen-spela';
  bar.hidden = true;
  bar.innerHTML = `<button type="button" class="amnen-spela-knapp"></button><button type="button" class="amnen-spela-borja"></button><span class="amnen-spela-rad" aria-live="polite"></span>`;
  const prov = $('prova-note') ?? $('year-segment');
  prov.after(bar); // i sidhuvudets flöde under årtalet, så att den aldrig täcker kortet eller faktarutan
  const knapp = bar.querySelector('.amnen-spela-knapp'), borja = bar.querySelector('.amnen-spela-borja'), radText = bar.querySelector('.amnen-spela-rad');
  borja.textContent = ui('amnen.spela.franBorjan');
  let s = null, timer = null;
  const stoppaTimer = () => { clearTimeout(timer); timer = null; };
  // Var spelningen börjar och var den är (DasKrokodil 2026-12-28: "förstår inte i vilken tid jag är i"): "Spelar Religion från 1405 · 2 av 12"
  const franText = () => formatYear(s.fran ?? Math.round(timeline.year));
  const spelarText = f => ui('amnen.spela.fran', { namn: s.titel ?? amneNamn(s.amne ?? getAmne()), year: franText(), n: f.n, m: f.m });
  const rita = () => {
    bar.classList.toggle('spelar-nu', !!(s && s.spelar && !s.klar)); // medan det spelas ska Pausa gå att nå även när ett kort är öppet (#5282)
    if (!s) { knapp.textContent = ui('amnen.spela.franAr', { year: formatYear(Math.round(timeline.year)) }); radText.textContent = ''; return; } // knappen säger själv var spelningen börjar
    const f = A.framsteg(s);
    knapp.textContent = s.klar ? ui('amnen.spela.om') : s.pausadVid ? ui('amnen.spela.forts') : s.spelar ? ui('amnen.spela.paus') : ui('amnen.spela.forts');
    radText.textContent = s.klar ? ui('amnen.spela.slut') : s.pausadVid ? `${spelarText(f)} · ${ui('amnen.spela.tragedi')}` : spelarText(f);
  };
  const visaSteg = () => {
    const e = s.plan.steg[s.i];
    if (!e) return;
    ctx.visaHandelse(e);
    const tid = A.visningstid(`${t(e.title)} ${t(e.summary)}`);
    stoppaTimer();
    if (s.spelar) timer = setTimeout(() => { s = A.nasta(s); rita(); if (s.spelar) visaSteg(); else if (s.pausadVid) visaSteg(); }, tid);
  };
  // Startar en ny spelning av ämnet från ett år (null = ämnets första händelse). fran = året som visas i raden.
  const startaFran = (fran, amne) => {
    stoppaTimer();
    const plan = A.spelaPlan(data.events, amnen, amne, fran ?? -Infinity, { tragedier });
    if (!plan.total) { s = null; rita(); say(ui('amnen.spela.tom'), 'amnen-spela'); return; }
    s = { ...A.starta(A.nySpelning(plan)), amne, fran: fran ?? Math.round(Math.min(...plan.steg.map(e => e.start))) };
    rita(); visaSteg();
  };
  knapp.addEventListener('click', () => {
    if (s && s.spelar) { stoppaTimer(); s = { ...s, spelar: false }; rita(); return; } // pausa
    const amne = getAmne();
    if (!s || s.klar && !amne) { startaFran(Math.round(timeline.year), amne); return; }
    s = A.starta(s);
    rita(); visaSteg();
  });
  // Från början: hoppar till ämnets första händelse (tidigaste året i ämnet) och spelar därifrån; Spela om fortsätter att börja om där spelningen började
  borja.addEventListener('click', () => { if (s?.urval) { spelaUrval(s.urval); return; } const amne = getAmne(); if (amne) startaFran(null, amne); });
  // Ett urval händelser inom ämnet, till exempel en enskild religion (Spela på raden i ämnesarket): spelas från sin första händelse
  const spelaUrval = urval => {
    stoppaTimer();
    const steg = urval.ids.map(id => data.byId[id]).filter(Boolean).sort((a, b) => a.start - b.start || String(a.id).localeCompare(String(b.id)));
    if (!steg.length) { say(ui('amnen.spela.tom'), 'amnen-spela'); return; }
    const plan = { steg, total: steg.length, tragedier: new Set(steg.filter(e => tragedier.has(e.id) || e.category === 'katastrofer').map(e => e.id)) };
    s = { ...A.starta(A.nySpelning(plan)), amne: urval.amne, fran: Math.round(steg[0].start), titel: urval.namn, urval };
    rita(); visaSteg();
  };
  ctx.app.spelaUrval = spelaUrval;
  const syncBar = () => {
    const amne = getAmne();
    const eget = !!s?.urval?.tema && !amne; // Personer och Kvinnors historia (rader i ämnesarket) hör inte till något ämne: fältet visas ändå så länge de spelas
    bar.hidden = (!amne || !amnen.length) && !eget;
    if ((bar.hidden || (s && s.amne !== amne)) && !eget) { stoppaTimer(); s = null; }
    if (s && !s.amne && !eget) s.amne = amne;
    rita();
  };
  panel.chips && new MutationObserver(syncBar).observe(panel.chips, { childList: true, subtree: true, attributes: true });
  const orgFilter = panel.onFilter;
  panel.onFilter = (...a) => { orgFilter?.(...a); syncBar(); };
  syncBar();
  timeline.addEventListener('change', () => { if (!s && !bar.hidden) rita(); }); // före start står året som spelningen skulle börja från
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && s?.spelar) { stoppaTimer(); s = { ...s, spelar: false }; rita(); } });
}
