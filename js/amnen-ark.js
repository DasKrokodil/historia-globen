// Ämnesarket och ämnesraden (#5055, storstädningen k1, bara ?prova=amnen i dev-bygget): ett enda första val, "Välj ett ämne", som ersätter Lager, förval,
// kategoriknappar och Händelser-växeln. Ett ämne är en visningsgruppering av kategorierna (data/amnen.json, spår 2A) och tillämpas med samma mekanism som
// förvalen: panel.setFilters, så att adressen (k=) och gamla länkar är oförändrade. Ämnet flyttar aldrig tiden: raden under knappen säger hur många
// händelser ämnet har nära det här året, och "Gå till närmaste" är ett eget val. De 22 gamla temana ligger som underrader i det ämne de mest hör till.
// Utan provläget hämtas inte ens modulen. Rena delar: js/amnen-ark-rules.js.
import { CATEGORIES, CAT, t, formatYear, isVisibleReview, loadThemes, loadReligions, pluralUi } from './model.js';
import { ui, LANG_INFO } from './i18n.js';
import { say } from './ui/status.js';
import { iconSvg } from './ui/icons.js';
import { parseAmnen, aktivtAmne, tillampaAmne, styrdaLager, antalPerAmne } from './amnen.js'; // spår 2A (#5054): datan och härledningen
import { amneForTema, narmasteAr, iAmnetNara } from './amnen-ark-rules.js';
import { skapaOmradeEtikett } from './ui/omrade-etikett.js'; // ett tryck på ett område ger bara en etikett (#4572)
import { startaStartbild } from './amnen-start.js'; // lugn startbild tills besökaren rör något (k1, kombination A)

const forstaMening = text => { const m = String(text ?? '').match(/^.*?[.!?](?=\s|$)/); return m ? m[0] : String(text ?? ''); };
/** Ikonen först på en rad i Meny: samma svg som i index.html (<use href="#i-…">), dold för skärmläsare. */
const menyIkon = id => { const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), use = document.createElementNS(NS, 'use'); svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); use.setAttribute('href', id); svg.append(use); return svg; };
const el = (tag, klass, text) => { const n = document.createElement(tag); if (klass) n.className = klass; if (text !== undefined) n.textContent = text; return n; };

const SMAL_K = 1.06, SMAL_KAM_Y = -0.3; // klotets marginal (förut 1,1) och kamerans y (förut -0,06) i smal, stående skärm

/** Så många kopplade händelser behöver en religion för att stå direkt i ämnesarket; övriga ligger under Fler religioner (#5597). */
const RELIGION_MINST = 4;

export async function createAmnenArk(app) {
  const { data, timeline, panel, store } = app;
  let doc;
  try { doc = await (await fetch('data/amnen.json')).json(); } catch { doc = null; }
  let amnen = [];
  try { amnen = parseAmnen(doc); } catch { amnen = []; }
  if (!amnen.length) { console.warn('Ämnesarket: data/amnen.json saknas eller är tomt, provläget ?prova=amnen gör inget'); return null; }
  const events = data.events.filter(e => isVisibleReview(e.review));
  const alla = new Set(CATEGORIES.map(c => c.id));
  const antal = new Map(Object.entries(antalPerAmne(events, amnen)));
  const namnAv = a => t(a.namn);
  const prickar = a => a.kategorier.map(k => `<span class="amne-prick" style="background:${CAT[k]?.color ?? '#999'}"></span>`).join('');
  const allaKategorier = () => { const f = new Set(store.state.filters); return f.size === alla.size && [...alla].every(k => f.has(k)); };

  document.body.classList.add('prova-amnen');
  app.omradeEtikett = skapaOmradeEtikett();
  // Jordens historia (#4659): på nya sidan står växlaren Människans/Jordens historia inte i startbilden (högst 9 kontroller, k1) utan visas först i jordens läge
  // (css/style.css); ingången är en rad i Meny (mobilprov 2026-12-28, punkt 3) som trycker på växlarens knapp, så att adressen och Bakåt går som med växlaren.
  {
    const host = document.getElementById('mg-help-body');
    if (host) {
      const b = el('button', 'chip-btn', ui('geo.switch.earth')); b.type = 'button'; b.id = 'btn-earth-history';
      b.prepend(menyIkon('#i-lager')); // som de andra raderna i Meny (#5278); lagerikonen (jordlager) i stället för globen, som Språk och Glob redan har (#5349)
      b.addEventListener('click', () => document.querySelector('#mode-switch button[data-domain="geologic"]')?.click());
      host.append(b);
    }
  }
  // Hjälpen säger var Teman finns: i nya sidan under Välj ett ämne (Meny har ingen gruppen Visa där; granskningen 2026-12-28, fynd 18)
  { const h = document.querySelector('[data-i18n="help.s3t"]'); if (h) h.textContent = ui('help.s3t.amnen'); }
  // Samtidigt och Lager i Hjälpen beskrev knappar som inte finns i nya toppraden (Händelser, Lager); nya sidan har egna texter (#5274)
  for (const k of ['help.samtidigt', 'help.samtidigtT', 'help.samtidigtE', 'help.lager', 'help.lagerT', 'help.lagerS']) document.querySelectorAll(`[data-i18n="${k}"]`).forEach(h => { h.textContent = ui(`${k}.amnen`); });
  app.avslutaStart ??= startaStartbild(document.body, document); // main.js har redan satt den (#5236)
  // C1 (#4572, 2026-12-28): på mobil ligger klotet högre upp och är några procent större, så att remsan mellan årtal och glob minskar. Datorn är som den var.
  app.globe?.setSmalView?.(SMAL_K, SMAL_KAM_Y);

  // Språk och Större text som rader i Meny (#5089): toppknappen #btn-lang göms i provläget (CSS), raden öppnar samma språklista; Större text är samma val som
  // Stor text i Inställningar (app.bigText, sparas som hg-stor-text) och blir en växlingsrad. Båda står i gruppen Om, före Inställningar.
  const omRader = document.getElementById('mg-about-body');
  if (omRader) {
    const meny = (id, text, ikon) => { const b = el('button', 'chip-btn'); b.type = 'button'; b.id = id; b.append(menyIkon(ikon), text); return b; }; // ikon som de andra raderna i Meny (#5278)
    const sprak = meny('menu-lang', `${ui('lang.label')}: ${LANG_INFO.name}`, '#i-sprak');
    sprak.setAttribute('aria-haspopup', 'true');
    sprak.addEventListener('click', () => document.getElementById('btn-lang')?.click()); // språklistan öppnas och tar fokus; Meny stängs av raden själv
    const stor = meny('menu-big-text', ui('amne.bigText'), '#i-storre-text');
    stor.setAttribute('data-keep-open', ''); // valet syns direkt, menyn ligger kvar
    const synk = () => stor.setAttribute('aria-pressed', String(!!app.bigText?.pref));
    stor.addEventListener('click', () => { app.bigText?.setPref(!app.bigText.pref); synk(); });
    document.querySelector('#settings input[data-big-text]')?.addEventListener('change', synk);
    document.getElementById('more-toggle')?.addEventListener('click', synk);
    synk();
    omRader.prepend(sprak, stor);
  }

  // Kartor, Lager och Stöd sidan i Meny (#4572, DasKrokodil 2026-12-28 "Ja till alla tre"): de tre vägarna som k1 gömde. "Kartor" är en rad som fäller ut Glob,
  // Platt karta, Gammal karta (resorna) och Jämför två tider; knapparna är de gamla (samma id och samma kod), de flyttas bara hit. "Lager" är den gamla
  // knappen igen (öppnar dagens lagerpanel som den är) och Stöd sidan är den gamla kaffelänken. Startsidan rörs inte.
  const visaRader = document.getElementById('mg-show-body');
  if (visaRader) {
    const kartor = el('button', 'chip-btn amne-kartor-knapp'); kartor.type = 'button'; kartor.id = 'menu-kartor';
    kartor.setAttribute('aria-expanded', 'false'); kartor.setAttribute('aria-controls', 'amne-kartor-lista'); kartor.setAttribute('data-keep-open', '');
    kartor.innerHTML = '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-karta"/></svg><span></span><span class="more-chev" aria-hidden="true"></span>';
    kartor.querySelector('span').textContent = ui('amne.kartor');
    const kartLista = el('div', 'amne-kartor-lista'); kartLista.id = 'amne-kartor-lista'; kartLista.hidden = true; kartLista.setAttribute('role', 'group'); kartLista.setAttribute('aria-label', ui('amne.kartor'));
    for (const id of ['btn-globe', 'btn-flat', 'btn-discovery', 'btn-compare']) { const b = document.getElementById(id); if (b) kartLista.append(b); }
    const fall = oppna => { kartLista.hidden = !oppna; kartor.setAttribute('aria-expanded', String(oppna)); };
    kartor.addEventListener('click', () => fall(kartLista.hidden));
    document.getElementById('more-toggle')?.addEventListener('click', () => fall(false)); // Meny öppnas alltid med Kartor hopfälld
    visaRader.prepend(kartor, kartLista);
  }
  // Menyn i tre synliga grupper (#5350 d, DasKrokodil 2026-12-29): Visa (hur du ser världen: Kartor, Jordens historia, Språk, Större text), Om (Hjälp, Om projektet,
  // Om källorna, Inställningar, Om dina uppgifter) och Dela (Skicka förslag). För lärare står kvar överst och Börja om från början längst ned. Knapparna är de gamla (samma id),
  // de flyttas bara; den gamla gruppen Hjälp döljs. Etiketterna ritas av css (de gamla grupptexterna menu.show, menu.about och menu.share).
  const grupp = namn => document.getElementById(`mg-${namn}-body`);
  const flytta = (till, ...ids) => { const kropp = grupp(till); if (kropp) for (const id of ids) { const b = document.getElementById(id); if (b) kropp.append(b); } };
  flytta('show', 'btn-earth-history', 'menu-lang', 'menu-big-text');
  flytta('about', 'btn-help', 'btn-about', 'btn-sources', 'btn-settings', 'btn-privacy');
  document.querySelector('#more-menu .menu-group[data-group="help"]')?.setAttribute('hidden', ''); // Hjälp bor nu under Om; kvar i gruppen finns bara det som k1 gömmer (Kom igång)
  const stod = document.querySelector('#btn-support [data-i18n="more.supportCoffee"]');
  if (stod) { stod.dataset.i18n = 'amne.stod'; stod.textContent = ui('amne.stod'); }

  // Raden: knappen som öppnar arket, och under den vad ämnet ger nära det här året
  const rad = el('section', 'amne-rad');
  rad.id = 'amne-rad';
  rad.setAttribute('aria-label', ui('amne.open'));
  const knapp = el('button', 'amne-knapp'); knapp.type = 'button'; knapp.id = 'amne-knapp';
  knapp.setAttribute('aria-haspopup', 'dialog'); knapp.setAttribute('aria-expanded', 'false'); knapp.setAttribute('aria-controls', 'amne-ark');
  const status = el('p', 'amne-status'); status.id = 'amne-status'; status.setAttribute('role', 'status');
  const nara = el('span', 'amne-nara'); nara.id = 'amne-nara';
  const narmaste = el('button', 'link-btn amne-narmaste'); narmaste.type = 'button'; narmaste.id = 'amne-narmaste'; narmaste.hidden = true;
  // Vad ämnet handlar om (DasKrokodil 2026-12-28: "står inget om vad ämnet handlar om"): beskrivningen ur data/amnen.json på en rad under pillret
  const beskr = el('span', 'amne-beskr'); beskr.id = 'amne-beskr';
  status.append(beskr, nara, narmaste);
  // Knappen bredvid pillret när ett ämne är valt släpper ämnet (granskningen 2026-12-28, fynd 21); texten syns sedan #5664
  const hel = el('div', 'amne-hel');
  const klar = el('button', 'amne-klar', ui('amne.leave')); klar.type = 'button'; klar.id = 'amne-klar'; klar.hidden = true;
  hel.append(knapp, klar);
  rad.append(hel, status);
  // Före Visste du?-kortet i DOM, så att Tab når "Välj ett ämne" före kortets inre kontroller (#5340, WCAG 2.4.3)
  const kortet = document.getElementById('funfact');
  if (kortet && kortet.parentNode) kortet.before(rad); else document.querySelector('footer.timebar')?.before(rad);

  // Arket: en riktig modal <dialog> (fokusfälla och Esc av webbläsaren), åtta rader och överst "Samtidigt: alla ämnen"
  const ark = el('dialog', 'amne-ark kort-in'); ark.id = 'amne-ark'; ark.setAttribute('aria-labelledby', 'amne-ark-rubrik');
  const rubrik = el('h2', 'amne-ark-rubrik', ui('amne.sheetTitle')); rubrik.id = 'amne-ark-rubrik';
  const stang = el('button', 'amne-ark-stang', '×'); stang.type = 'button'; stang.setAttribute('aria-label', ui('common.close'));
  // Kort (#5637): längre notiser tog för mycket av arket på mobil. {spela} blir samma ikon som på spelaknappen (tecknet kan bli emoji på iOS), med ordet för skärmläsare
  const nota = el('p', 'amne-ark-nota'), [fore, efter = ''] = ui('amne.intro').split('{spela}'), ikon = el('span');
  ikon.innerHTML = iconSvg('play');
  nota.append(fore, ikon, el('span', 'sr-only', ui('amne.religionPlay')), efter);
  const lista = el('ul', 'amne-lista'); lista.setAttribute('role', 'list');
  ark.append(stang, rubrik, nota, lista);
  document.body.append(ark);

  const rader = new Map(); // ämnes-id (eller 'alla') → knappen
  const rad1 = (id, namn, sub, antalText, dot, antalN) => {
    const li = el('li', 'amne-post');
    const b = el('button', 'amne-val'); b.type = 'button'; b.dataset.amne = id;
    b.innerHTML = `<span class="amne-pr">${dot}</span><span class="amne-txt"><span class="amne-namn"></span><span class="amne-sub"></span></span><span class="amne-ant"></span>`;
    b.querySelector('.amne-namn').textContent = namn; b.querySelector('.amne-sub').textContent = sub; { // siffran syns ensam (arkets rad säger vad den är); hela texten ("908 händelser") finns för skärmläsare
      const ant = b.querySelector('.amne-ant'); const synlig = el('span', null, String(antalN)); synlig.setAttribute('aria-hidden', 'true');
      ant.append(synlig, el('span', 'sr-only', antalText));
    }
    li.append(b); lista.append(li); rader.set(id, b);
    return li;
  };
  rad1('alla', ui('amne.all'), ui('amne.allSub'), pluralUi('amne.count', events.length), '', events.length);
  for (const a of amnen) rad1(a.id, namnAv(a), t(a.beskrivning), pluralUi('amne.count', antal.get(a.id)), prickar(a), antal.get(a.id));

  // Underrader: de gamla temana (data/teman.json) under det ämne de mest hör till, och turerna under det ämne data/amnen.json listar dem i (fältet turer;
  // titlarna kommer ur turregistret som redan är laddat, ingen turfil läses). Inget raderas.
  // C4 (#4572, 2026-12-28): turer och teman ligger bakom ett tryck vid raden; länken finns bara när ämnet har något. Sedan #5664 är den en synlig textlänk
  // ("19 turer · 1 underämne ›") längst ned i radens kort, i stället för en pil utan text
  const vidOppning = new Map(); // amnes-id → det som fylls i första gången pilen öppnas (religionerna läser data/religions.json först då)
  /** Länken längst ned i radens kort och listan den fäller ut. Texten sätts av den som vet vad listan rymmer (textaLank). */
  const skapaLank = (amneId, klass) => {
    const li = rader.get(amneId).closest('li');
    const under = el('div', 'amne-under'); under.hidden = true; under.id = `amne-under-${amneId}`;
    const mer = el('button', klass); mer.type = 'button';
    const pil = el('span', 'amne-mer-pil', '›'); pil.setAttribute('aria-hidden', 'true');
    mer.append(el('span', 'amne-mer-txt'), pil);
    mer.setAttribute('aria-expanded', 'false'); mer.setAttribute('aria-controls', under.id);
    mer.addEventListener('click', () => {
      const oppet = under.hidden; under.hidden = !oppet; mer.setAttribute('aria-expanded', String(oppet)); li.classList.toggle('amne-oppen', oppet);
      if (oppet && vidOppning.has(amneId)) { const fyll = vidOppning.get(amneId); vidOppning.delete(amneId); fyll(); }
    });
    li.querySelector('.amne-val').after(mer);
    li.classList.add('amne-har-mer');
    li.append(under);
    return under;
  };
  /** Länkens synliga text är delarna med punkter emellan; skärmläsare får dem med komman och radens namn efter. */
  const textaLank = (li, delar) => {
    const mer = li.querySelector('.amne-mer, .amne-mer-alla');
    mer.querySelector('.amne-mer-txt').replaceChildren(...delar.flatMap((d, i) => (i ? [' · ', el('span', null, d)] : [el('span', null, d)])));
    mer.setAttribute('aria-label', `${delar.join(', ')}: ${li.querySelector('.amne-namn').textContent}`);
  };
  const sakraUnder = amneId => {
    const li = rader.get(amneId)?.closest('li');
    if (!li) return null;
    return li.querySelector('.amne-under') ?? skapaLank(amneId, 'amne-mer');
  };
  // Länkens text (#5637, #5664): vad som finns i listan, turerna först, räknat ur det som ligger under raden (religionernas antal ur data/religions.json,
  // när den är läst). Finns inget blir det ingen länk.
  let antalReligioner = 0, raknaReligioner = null;
  // Händelsernas religion (fältet religion) och ämnet de hör till: de enskilda religionerna ligger bakom det ämnets pil (se nedan)
  const perReligion = new Map();
  for (const e of events) if (e.religion) (perReligion.get(e.religion) ?? perReligion.set(e.religion, []).get(e.religion)).push(e);
  const religionAmne = amnen.find(a => a.kategorier.includes('religion'))?.id;
  const BAKOM = [['tur', 'amne.antalTurer'], ['mytologi', 'amne.antalMytologier'], ['religion', 'amne.antalReligioner'], ['tema', 'amne.antalUnderamnen']];
  const ritaBakom = amneId => {
    const li = rader.get(amneId)?.closest('li'), under = li?.querySelector('.amne-under');
    if (!under) return;
    // Ingen halv länk (#5637): för ämnet med religionerna visas texten först när deras antal är känt, inte bara "1 tur · 25 mytologier"
    if (amneId === religionAmne && perReligion.size && !antalReligioner) return;
    const delar = BAKOM.map(([art, nyckel]) => {
      const n = art === 'religion' ? (under.querySelector('[data-art="religion"]') ? antalReligioner : 0) : under.querySelectorAll(`[data-art="${art}"] > ul > li`).length;
      return n ? pluralUi(nyckel, n) : null;
    }).filter(Boolean);
    if (delar.length) textaLank(li, delar);
  };
  const underrad = (amneId, art, text, klass, id, namn) => {
    const under = sakraUnder(amneId);
    if (!under) return;
    let grupp = under.querySelector(`[data-art="${art}"]`);
    if (!grupp) {
      grupp = el('div', 'amne-grupp'); grupp.dataset.art = art;
      grupp.append(el('p', 'amne-grupp-rubrik', text), el('ul', 'amne-under-lista'));
      if (art === 'tur') under.prepend(grupp); else under.append(grupp); // turer före teman
    }
    const u = el('li'); const b = el('button', klass, namn); b.type = 'button'; b.dataset[art] = id; u.append(b); grupp.querySelector('ul').append(u);
    grupp.querySelector('.amne-grupp-rubrik').textContent = `${text} (${grupp.querySelectorAll('li').length})`;
    ritaBakom(amneId);
  };
  // Personer och Kvinnors historia (#4572, DasKrokodil 2026-12-28 "Ja, gör det"): egna synliga rader under de åtta ämnena, inte underrader. Raden väljer temat som underraden gjorde
  // (app.startFocus); Spela spelar temats händelser från den tidigaste. Namn och beskrivning ur temats egna fält (name, intro).
  const EGNA_TEMAN = ['personer', 'kvinnor'];
  // Rubriken Urval (#5637) skiljer raderna med Spela (personer, inte ämnen) från ämnesraderna ovanför
  loadThemes().then(teman => {
    const urval = [];
    for (const id of EGNA_TEMAN) {
      const th = teman.find(x => x.id === id);
      if (!th) continue;
      const ids = (th.events ?? []).filter(i => data.byId[i] && isVisibleReview(data.byId[i].review));
      const li = el('li', 'amne-post amne-post-tema');
      const b = el('button', 'amne-val amne-val-tema'); b.type = 'button'; b.dataset.temaRad = id;
      // Plupparna (#5557): radens fyra vanligaste kategorier, räknade ur temats händelser
      const perKat = new Map();
      for (const i of ids) perKat.set(data.byId[i].category, (perKat.get(data.byId[i].category) ?? 0) + 1);
      const vanligast = [...perKat].sort((x, y) => y[1] - x[1]).slice(0, 4).map(x => x[0]);
      b.innerHTML = `<span class="amne-pr">${prickar({ kategorier: vanligast })}</span><span class="amne-txt"><span class="amne-namn"></span><span class="amne-sub"></span></span><span class="amne-ant"></span>`;
      b.querySelector('.amne-namn').textContent = t(th.name);
      b.querySelector('.amne-sub').textContent = forstaMening(t(th.intro));
      const ant = b.querySelector('.amne-ant'), synlig = el('span', null, String(ids.length)); synlig.setAttribute('aria-hidden', 'true'); ant.append(synlig, el('span', 'sr-only', pluralUi('amne.count', ids.length)));
      const spela = el('button', 'amne-religion-spela amne-tema-spela', ui('amne.religionPlay')); spela.type = 'button'; spela.dataset.temaSpela = id;
      spela.setAttribute('aria-label', ui('amne.religionPlayName', { name: t(th.name) }));
      spela.addEventListener('click', () => { valj('alla'); app.ff?.foldForTopic(); app.spelaUrval?.({ amne: null, tema: id, namn: t(th.name), ids }); });
      li.append(b, spela); urval.push(li);
    }
    if (!urval.length) return;
    const rubrikRad = el('li', 'amne-urval'); rubrikRad.append(el('h3', 'amne-grupp-rubrik', ui('amne.urval')));
    lista.append(rubrikRad, ...urval);
  });
  loadThemes().then(teman => {
    for (const th of teman.filter(x => !EGNA_TEMAN.includes(x.id))) underrad(amneForTema(th, data.byId, amnen), 'tema', ui('amne.themes'), 'amne-tema', th.id, t(th.name));
  });
  const turPost = new Map((app.tour?.entries ?? []).map(x => [x.id, x]));
  for (const a of amnen) for (const id of a.turer ?? []) { const x = turPost.get(id); if (x) underrad(a.id, 'tur', ui('amne.tours'), 'amne-tur', id, t(x.title)); }

  // "Alla ämnen" leder till alla turer (#5664), ämne för ämne; en tur i en mytologi står under sitt ämne. Listan byggs när länken öppnas första gången.
  if (turPost.size) {
    const under = skapaLank('alla', 'amne-mer-alla');
    textaLank(under.closest('li'), [pluralUi('amne.antalTurer', turPost.size)]);
    vidOppning.set('alla', () => {
      const kvar = new Set(turPost.keys());
      const grupp = (rubrik, ids) => {
        const med = ids.filter(id => kvar.delete(id));
        if (!med.length) return;
        const g = el('div', 'amne-grupp'); const ul = el('ul', 'amne-under-lista');
        for (const id of med) { const li = el('li'); const b = el('button', 'amne-alltur', t(turPost.get(id).title)); b.type = 'button'; b.dataset.tur = id; li.append(b); ul.append(li); }
        if (rubrik) g.append(el('p', 'amne-grupp-rubrik', `${rubrik} (${med.length})`));
        g.append(ul); under.append(g);
      };
      for (const a of amnen) grupp(namnAv(a), [...(a.turer ?? []), ...(a.mytologier ?? []).map(m => m.tur)]);
      grupp(null, [...kvar]); // en tur utan ämne försvinner inte
    });
  }

  // Religionerna enskilt (#4572, 2026-12-28, DasKrokodil: "Tidigare frågorna kring religion 1-2: ja"): ämnet Religion får en pil till de enskilda religionerna, var och en med egen Spela.
  // Kopplingen mellan händelse och enskild religion är fältet `religion` på händelsen (data/events.json). Spela finns bara för religioner som har minst en sådan händelse;
  // ingen koppling byggs ur minnet. Namnen kommer ur data/religions.json, som läses först när pilen öppnas.
  {
    const under = perReligion.size && religionAmne ? sakraUnder(religionAmne) : null;
    if (under) {
      const grupp = el('div', 'amne-grupp'); grupp.dataset.art = 'religion';
      const rubrik = el('p', 'amne-grupp-rubrik', `${ui('amne.religions')} (${perReligion.size})`);
      const lista = el('ul', 'amne-under-lista amne-religioner');
      grupp.append(rubrik, lista, el('p', 'amne-religioner-nota', ui('amne.religionsNote')));
      under.prepend(grupp);
      const lasReligioner = async () => {
        let doc = null;
        try { doc = await loadReligions(); } catch (err) { console.warn('Ämnesarket: religionernas namn kunde inte läsas', err); }
        const post = new Map((doc?.religions ?? []).map(r => [r.id, r]));
        // Också religioner utan kopplad händelse listas när de har en faktaruta (facts i data/religions.json): de får Läs men ingen Spela (#5597)
        const ids = new Set([...perReligion.keys(), ...[...post.values()].filter(r => r.facts).map(r => r.id)]);
        return { doc, post, ids };
      };
      // Antalet i raden under ämnet (#5637): filen läses när arket öppnas första gången, inte vid sidans start
      raknaReligioner = async () => {
        antalReligioner = (await lasReligioner()).ids.size;
        rubrik.textContent = `${ui('amne.religions')} (${antalReligioner})`;
        ritaBakom(religionAmne);
      };
      vidOppning.set(religionAmne, async () => {
        const { doc, post, ids } = await lasReligioner();
        const rader1 = [...ids].map(id => ({ id, namn: post.has(id) ? t(post.get(id).name) : id, fakta: !!post.get(id)?.facts, evs: perReligion.get(id) ?? [] }))
          .sort((a, b) => a.namn.localeCompare(b.namn, document.documentElement.lang || 'sv'));
        rubrik.textContent = `${ui('amne.religions')} (${rader1.length})`;
        const rad = r => {
          const li = el('li', 'amne-religion');
          li.append(el('span', 'amne-religion-namn', r.namn));
          if (r.evs.length) li.append(el('span', 'amne-religion-antal', pluralUi('amne.count', r.evs.length)));
          if (r.fakta) {
            const las = el('button', 'amne-religion-spela amne-religion-las', ui('amne.religionRead')); las.type = 'button';
            las.setAttribute('aria-label', ui('amne.religionReadName', { name: r.namn }));
            las.addEventListener('click', () => { grupp.closest('dialog')?.close(); data.religionsDoc ??= doc; app.setReligions?.(doc); app.showReligionFacts?.(r.id); });
            li.append(las);
          }
          if (r.evs.length) {
            const spela = el('button', 'amne-religion-spela', ui('amne.religionPlay')); spela.type = 'button';
            spela.dataset.religion = r.id; spela.setAttribute('aria-label', ui('amne.religionPlayName', { name: r.namn }));
            spela.addEventListener('click', () => { valj(religionAmne); app.spelaUrval?.({ amne: religionAmne, namn: r.namn, ids: r.evs.map(e => e.id) }); });
            li.append(spela);
          }
          return li;
        };
        // De med flest händelser står först; resten ligger i en fällbar lista, så att arket går att läsa på mobil (#5597)
        const stora = rader1.filter(r => r.evs.length >= RELIGION_MINST), sma = rader1.filter(r => r.evs.length < RELIGION_MINST);
        lista.append(...stora.map(rad));
        if (sma.length) {
          const fler = el('details', 'amne-religioner-fler'), flerLista = el('ul', 'amne-under-lista amne-religioner');
          flerLista.append(...sma.map(rad));
          fler.append(el('summary', null, `${ui('amne.religionsMore')} (${sma.length})`), flerLista);
          lista.after(fler);
        }
      });
    }
  }

  // Mytologierna (#5485, beslut 2026-12-30): underämnet Mytologier under det ämne data/amnen.json listar dem i (fältet mytologier: namn och tur), en rad per mytologi.
  // Spela startar turen som turmenyn gör. Fler mytologier är bara nya rader i datan.
  for (const a of amnen) {
    const myter = (a.mytologier ?? []).filter(m => turPost.has(m.tur));
    const under = myter.length ? sakraUnder(a.id) : null;
    if (!under) continue;
    const grupp = el('div', 'amne-grupp'); grupp.dataset.art = 'mytologi';
    const lista = el('ul', 'amne-under-lista amne-mytologier');
    // Egen hopfälld grupp (#5637), som Fler religioner: en lång lista som man öppnar själv
    lista.id = `amne-mytologier-${a.id}`; lista.hidden = true;
    const fall = el('button', 'amne-fall', `${ui('amne.mythologies')} (${myter.length})`); fall.type = 'button';
    fall.setAttribute('aria-expanded', 'false'); fall.setAttribute('aria-controls', lista.id);
    fall.addEventListener('click', () => { lista.hidden = !lista.hidden; fall.setAttribute('aria-expanded', String(!lista.hidden)); });
    grupp.append(fall, lista);
    for (const m of myter) {
      const li = el('li', 'amne-mytologi');
      const txt = el('span', 'amne-mytologi-txt'); txt.append(el('span', 'amne-mytologi-namn', namnAv(m)), el('span', 'amne-mytologi-tur', t(turPost.get(m.tur).title)));
      const spela = el('button', 'amne-religion-spela amne-mytologi-spela', ui('amne.religionPlay')); spela.type = 'button';
      spela.dataset.tur = m.tur; spela.setAttribute('aria-label', ui('amne.religionPlayName', { name: namnAv(m) }));
      // Läs (#5598): inledningen och mytologins gudar och gestalter, i samma ruta som väsenlistan. Visas när js/vasen.js har läst sina data
      const las = el('button', 'amne-religion-spela amne-mytologi-las', ui('amne.religionRead')); las.type = 'button';
      las.dataset.myt = m.id; las.setAttribute('aria-label', ui('amne.religionReadName', { name: namnAv(m) }));
      li.append(txt, las, spela); lista.append(li);
    }
    const visaLas = () => { for (const b of lista.querySelectorAll('.amne-mytologi-las')) b.hidden = !app.vasen; };
    visaLas(); document.addEventListener('vasen-klar', visaLas, { once: true });
    under.append(grupp); // efter religionerna; temana läggs till senare och hamnar sist
    ritaBakom(a.id);
  }

  // Ämnets områden (#4572, DasKrokodil 2026-12-28 "Gör som rekommenderat"): det valda ämnet tänder sitt område i Lager, utan att spara valet, och släpper det när ämnet byts.
  // Animationerna hör till sina händelser och följer redan ämnets kategorier; figurerna likaså. Väsen, mytologi, musik och relief är av vid start och tänds här
  // (Väsen ur folktro och Musik hör till Kultur och arkitektur, #5237; Mytologi, gudarna i väsenlistan, hör till Religion, #5485).
  const AMNE_OMRADEN = { tro: ['mytologi'], ideer: ['vasen', 'musik'], jorden: ['relief'] };
  const tvingade = new Map(); // område → värdet före ämnet
  let senastAmne = null;
  const omraden = () => {
    const onskade = new Set(AMNE_OMRADEN[aktivt] ?? []);
    for (const [id, fore] of [...tvingade]) if (!onskade.has(id)) { app.omraden?.get(id)?.satt(fore); tvingade.delete(id); }
    for (const id of onskade) { const o = app.omraden?.get(id); if (o && !tvingade.has(id)) { tvingade.set(id, o.pa()); o.satt(true); } }
  };
  document.addEventListener('omrade-val-klar', () => omraden());

  // Alla läsare av tillståndet ritas om en gång per bildruta
  let aktivt = null, vantar = 0;
  // 2A:s härledning ger ett id eller null; null med alla kategorier på är hemvyn, annars Eget urval
  const alltid = () => aktivtAmne({ filters: store.state.filters, layers: app.layers?.on }, amnen) ?? (allaKategorier() ? null : 'eget');
  const rita = () => {
    vantar = 0;
    rad.hidden = store.state.domain === 'geologic'; // ämnena gäller människans år, inte jordens läge (miljoner år före nutid)
    if (rad.hidden) return;
    aktivt = alltid();
    const a = amnen.find(x => x.id === aktivt);
    knapp.textContent = aktivt === null ? ui('amne.open') : aktivt === 'eget' ? ui('amne.nowOwn') : ui('amne.now', { name: namnAv(a) });
    for (const [id, b] of rader) { const pa = (id === 'alla' ? aktivt === null : id === aktivt); b.setAttribute('aria-pressed', String(pa)); if (pa) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
    klar.hidden = aktivt === null;
    if (aktivt !== senastAmne) { senastAmne = aktivt; omraden(); }
    narmaste.hidden = true;
    beskr.textContent = a ? t(a.beskrivning) : '';
    if (!a) { nara.textContent = ''; status.hidden = aktivt !== 'eget'; if (aktivt === 'eget') nara.textContent = ui('amne.own'); return; }
    status.hidden = false;
    const ar = Math.round(timeline.year);
    const fonster = Math.max(1, timeline.windowYears(ar));
    const n = iAmnetNara(events, a.kategorier, ar, fonster);
    if (n > 0) { nara.textContent = pluralUi('amne.nearby', n); return; }
    nara.textContent = ui('amne.nearNone');
    const dit = narmasteAr(events, a.kategorier, ar);
    if (dit != null) { narmaste.hidden = false; narmaste.textContent = ui('amne.goNearest', { year: formatYear(dit) }); narmaste.dataset.ar = String(dit); }
  };
  // C2 (#4572): raden ligger 16 px ovanför Visste du?-kortet (eller fliken när kortet är hopfällt); utan kort ligger den kvar längst ned
  const lyft = () => {
    const kort = ['funfact', 'ff-tab'].map(id => document.getElementById(id)).filter(n => n && n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden');
    const topp = kort.length ? Math.min(...kort.map(n => n.getBoundingClientRect().top)) : null;
    // Liggande telefon (800 × 360, #5171): kortet står till höger om knappen och är högt; då ligger raden kvar nere till vänster i stället för att lyftas upp över rubriken
    const knappen = rad.querySelector('#amne-knapp'), kortVanster = kort.length ? Math.min(...kort.map(n => n.getBoundingClientRect().left)) : null;
    const pausrad = !!document.querySelector('#pause-note:not([hidden])'); // pausraden ligger nere till vänster: då får knappen inte stå kvar där
    const bredvid = !pausrad && matchMedia('(max-height: 480px) and (orientation: landscape)').matches && knappen && kortVanster !== null && kortVanster >= knappen.getBoundingClientRect().right + 8;
    // 200 % zoom (640 × 400, #5283): kortet är högt och knappen lyftes upp över årtalet och täckte det. Då står knappen i toppraden, till höger om årtalet, om det ryms före knapparna Samtidigt/Sök/Meny.
    const arKnapp = document.getElementById('year-jump'), toppKnappar = document.getElementById('btn-panel') ?? document.querySelector('.masthead .actions, .masthead-actions');
    const lagt = rad.dataset.vidArtalet === '1';
    // Utan kort och pausrad finns inget att väja för nere till vänster: då stannar raden där (i liggande telefon lade den sig annars över märkningsraden, #5276)
    if (window.innerHeight < 480 && (topp !== null || pausrad) && !bredvid && knappen && arKnapp && arKnapp.getClientRects().length) {
      const ar = arKnapp.getBoundingClientRect(), x = ar.right + 36, stopp = toppKnappar?.getClientRects().length ? toppKnappar.getBoundingClientRect().left : window.innerWidth;
      if (x + knappen.getBoundingClientRect().width + 8 <= stopp) {
        rad.dataset.vidArtalet = '1'; rad.style.bottom = 'auto'; rad.style.right = 'auto'; rad.style.left = `${Math.round(x)}px`; rad.style.top = `${Math.round(ar.top + Math.max(0, (ar.height - 44) / 2))}px`;
        return;
      }
    }
    if (lagt) { delete rad.dataset.vidArtalet; for (const k of ['top', 'left', 'right']) rad.style.removeProperty(k); }
    if (topp === null || topp <= 0 || bredvid) rad.style.removeProperty('bottom');
    else rad.style.bottom = `${Math.round(window.innerHeight - topp + 16)}px`;
  };
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(lyft); for (const id of ['funfact', 'ff-tab']) { const n = document.getElementById(id); if (n) ro.observe(n); } }
  window.addEventListener('resize', lyft);
  // Kortet växer och krymper med en övergång och byter läge (class): mät om efter det också, så att raden aldrig står kvar på ett gammalt läge ovanpå ett utfällt kort (mobilprov 2026-12-28)
  for (const id of ['funfact', 'ff-tab', 'pause-note']) {
    const n = document.getElementById(id); if (!n) continue;
    n.addEventListener('transitionend', lyft);
    if (typeof MutationObserver === 'function') new MutationObserver(() => { lyft(); requestAnimationFrame(lyft); setTimeout(lyft, 350); }).observe(n, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  }
  // Ett helt utfällt Visste du?-kort döljer ämnesraden (visibility:hidden, CSS). Låg fokus på "Välj ett ämne" försvinner den med raden och fokus hamnar på body: flytta det till kortet (UX-fynd 5, #5233)
  { const kortet = document.getElementById('funfact');
    if (kortet && typeof MutationObserver === 'function') new MutationObserver(() => {
      if (kortet.classList.contains('ff-s-full') && !kortet.hidden && rad.contains(document.activeElement)) (document.getElementById('ff-min') ?? document.getElementById('ff-handle'))?.focus({ preventScroll: true });
    }).observe(kortet, { attributes: true, attributeFilter: ['class', 'hidden'] }); }
  const ritaSnart = () => { if (!vantar) vantar = requestAnimationFrame(() => { rita(); lyft(); }); };
  timeline.addEventListener('change', ritaSnart);
  store.subscribe(({ type }) => { if (type === 'filters' || type === 'mode' || type === 'focus' || type === 'domain') ritaSnart(); });

  const oppna = () => { raknaReligioner?.(); raknaReligioner = null; timeline.pause(); if (!ark.open) ark.showModal(); app.relift?.(); knapp.setAttribute('aria-expanded', 'true'); (lista.querySelector('[aria-pressed="true"]') ?? lista.querySelector('.amne-val'))?.focus(); };
  const stangArk = () => { if (ark.open) ark.close(); };
  ark.addEventListener('close', () => { knapp.setAttribute('aria-expanded', 'false'); knapp.focus({ preventScroll: true }); });
  ark.addEventListener('click', e => { if (e.target === ark) stangArk(); }); // ett tryck utanför
  stang.addEventListener('click', stangArk);
  // Fokusfällan: en modal <dialog> släpper ut Tab till webbläsarens egna fält efter sista knappen, så Tab och Skift+Tab går runt i arket här
  ark.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const rutor = [...ark.querySelectorAll('button, summary')].filter(n => n.getClientRects().length && !n.closest('details:not([open])') || n.tagName === 'SUMMARY' && n.getClientRects().length);
    if (!rutor.length) return;
    const forst = rutor[0], sist = rutor[rutor.length - 1];
    if (e.shiftKey && (document.activeElement === forst || !ark.contains(document.activeElement))) { e.preventDefault(); sist.focus(); }
    else if (!e.shiftKey && (document.activeElement === sist || !ark.contains(document.activeElement))) { e.preventDefault(); forst.focus(); }
  });
  knapp.addEventListener('click', oppna);
  klar.addEventListener('click', () => { valj('alla'); knapp.focus({ preventScroll: true }); });
  // Esc lämnar ämnet när inget annat är öppet (#5664). Vad som var öppet mäts i fönstrets fångstfas, före de lyssnare som stänger något i samma tryck
  // (de får stänga det ensamma); själva utträdet görs sist, och bara om ingen annan har tagit tangenten.
  const syns = id => { const n = document.getElementById(id); return !!n && !n.hidden; };
  const kanLamna = mal => !rad.hidden && aktivt !== null && !mal?.closest?.('input, textarea, select, [contenteditable]')
    && !app.surfaces.anyOpen() && !document.querySelector('dialog[open]') && !store.state.focus
    && !app.tour?.active && !app.lesson?.active && !app.compare?.active
    && !['detail', 'flat-view', 'jump-back'].some(syns)
    && !document.querySelector('#app.panel-open, #amnen-spela.spelar-nu, .omrade-etikett:not([hidden])');
  let fri = false;
  window.addEventListener('keydown', e => { if (e.key === 'Escape') fri = kanLamna(e.target); }, true);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !fri || e.defaultPrevented) return;
    fri = false;
    e.preventDefault();
    valj('alla');
    knapp.focus({ preventScroll: true });
  });
  app.surfaces.register('amnen-ark', 'dialog', stangArk, { isOpen: () => ark.open, central: true });

  // Ett ämne ersätter det förra och lägger aldrig ovanpå; tiden rörs inte. Händelserna tänds om de var släckta.
  // Ämnet och ett hopp till dess närmaste händelse är ett enda steg i historiken (#5664): ett Bakåt lämnar ämnet och går tillbaka till året man stod på
  const valj = id => {
    if (id !== 'alla') app.ff?.foldForTopic(); // kort telefon: Visste du? viker för Spela-raden och ämnesknappen (#5507)
    if (app.address) app.address.step(() => byt(id)); else byt(id);
    ritaSnart();
    say(id === 'alla' ? ui('amne.all') : ui('amne.chosen', { name: namnAv(amnen.find(a => a.id === id)) }), 'amne', { priority: 1, immediate: true });
    stangArk();
  };
  const byt = id => {
    if (id === 'alla') {
      // Hemvyn nollställer: alla kategorier, händelserna på, och lagren som något ämne styr av
      if (app.layers?.on && app.layers.on.events === false) { app.layers.set('events', true); app.layers.onChange?.('events', true); }
      for (const l of styrdaLager(amnen)) if (l in (app.layers?.on ?? {}) && app.layers.on[l]) { app.layers.set(l, false); app.layers.onChange?.(l, false); }
      panel.setFilters(alla);
    } else {
      tillampaAmne(app, amnen, id);
      // Tom glob (beslut efter granskningen 2026-12-28, fynd 12): finns inget i ämnet nära året hoppar vi till närmaste händelse; Tillbaka-raden för oss tillbaka
      const a = amnen.find(x => x.id === id), ar = Math.round(timeline.year);
      if (a && !iAmnetNara(events, a.kategorier, ar, Math.max(1, timeline.windowYears(ar)))) {
        const dit = narmasteAr(events, a.kategorier, ar);
        if (dit != null) app.jumpBack.run(() => { timeline.year = dit; app.refresh?.(); }, knapp);
      }
    }
  };
  lista.addEventListener('click', e => {
    const tur = e.target.closest('.amne-tur, .amne-mytologi-spela, .amne-alltur');
    if (tur) { stangArk(); app.tour?.open(tur.dataset.tur, knapp); return; }
    const las = e.target.closest('.amne-mytologi-las');
    if (las) { stangArk(); app.vasen?.mytologi(las.dataset.myt); return; }
    const tema = e.target.closest('.amne-tema');
    if (tema) { stangArk(); app.startFocus?.(`theme:${tema.dataset.tema}`); return; }
    const tr = e.target.closest('[data-tema-rad]');
    if (tr) { stangArk(); app.startFocus?.(`theme:${tr.dataset.temaRad}`); return; }
    const v = e.target.closest('.amne-val');
    if (v) valj(v.dataset.amne);
  });
  narmaste.addEventListener('click', () => { const ar = Number(narmaste.dataset.ar); if (Number.isFinite(ar)) timeline.year = ar; });

  // Kom igång och Dela tillbaka i Meny (#5350 g, DasKrokodil 2026-12-29): Kom igång (introduktionen) bor under Om, efter Hjälp, och Dela under Dela; css visar dem igen.
  // Sist i funktionen, så att de hamnar rätt även när menygrupperna (#5350 d) har flyttat sina knappar före oss. Lager, Ämnen, Dagens citat och Bjud på en kaffe förblir dolda.
  {
    const intro = document.getElementById('btn-intro'), hjalp = document.getElementById('btn-help'), om = document.getElementById('mg-about-body');
    if (intro && om) { if (hjalp?.parentElement === om) hjalp.after(intro); else om.append(intro); }
  }

  rita();
  lyft();
  return { oppna, stang: stangArk, valj };
}
