// Fokustypen plats (#579): ett urval av händelser, valt med en geometri (dagens gräns i data/platser.json).
// Draft-platser laddas aldrig.
import { loadPlaces, loadedPlaces, placesLoadStatus, loadPlaceBoundary, loadEmpireFacts, t, isVisibleReview, formatYear, rangeText, region, pluralUi } from '../model.js';
import { ui } from '../i18n.js';
import { say } from '../ui/status.js';
import { placeEvents, placeBounds, hasBoundary } from '../place-geo.js';
import { regionButtonKey } from '../region-frame.js';
import { formatYearSpan } from '../controllers/facts.js';
import { langs, selectionSpan, warnHuntImpossible } from './util.js';
import { MIN_YEAR, MAX_YEAR } from '../state.js';

/**
 * Knappen i platskortet: "Visa i regionvyn" för en plats som får regionvyn (js/region-frame.js), i Platt vy (Skåne, Danmark) eller
 * på globen (Aotearoa, Grönland, #1644), annars "Visa på Platt karta" (Sverige; ord ändrade i #1864). En liten plats får regionvyn i
 * Platt vy bara när den fria ytan rymmer den (#1692): är fönstret för litet, till exempel en liggande telefon, ramas platsen in i
 * Platt vy, och då säger knappen det. key är textens nyckel (controllers/region.js, buttonKey), annars bara platsens storlek.
 */
export function flatAction(place, run, key = placeButtonKey(place)) {
  return { text: ui(key), label: `${ui(key)}: ${t(place.name)}`, run };
}

/** Knappens textnyckel när ytan inte är känd: regionvyn för en plats som får den, annars Platt karta. */
function placeButtonKey(place) {
  return regionButtonKey(hasBoundary(place) ? placeBounds(place) : null);
}

/** Landet som platsen ingår i (`partOf` är landets id, #1947), ur platserna som har laddats; null om platsen inte ingår i något. */
export const parentOf = (place, places = loadedPlaces()) => (place.partOf ? places.find(p => p.id === place.partOf) ?? null : null);

/**
 * Typraden under namnet (#1479): typen, och när platsen ingår i ett land (`partOf`, landets id, #1947) typen följd av landets
 * `nameIn`, till exempel "Landskap i Sverige". `nameIn` är hela frasen per språk, med preposition och artikel som landet kräver
 * ("in der Schweiz", "aux États-Unis"), så koden lägger aldrig till en preposition själv; mallen `place.typeOf` är bara "{type} {of}".
 * tx och tui är texthämtarna (för prov per språk), places platserna som partOf slås upp i.
 */
export function placeLead(place, tx = t, tui = ui, places = loadedPlaces()) {
  const type = tui(`place.type.${place.type}`), nameIn = parentOf(place, places)?.nameIn, of = nameIn ? tx(nameIn) : '';
  return of ? tui('place.typeOf', { type, of }) : type;
}

/**
 * Platsens kort (#579): samma kort i Fokus och i en turs steg (#1163). Skillnaden är det som hör till Fokus. I Fokus har kortet
 * knappen Avsluta platsen och Visa i Platt karta (#1161) och notisen om att filtren inte gäller; i en tur (follow: false)
 * har kortet ingen av dem: turen styr kameran och vyn och får inte avslutas av kortet. note är en rad direkt under namnet (att ett
 * tidsintervall avslutades när platsen började följas). focus: tar kortet tangentbordsfokus? Standard bara i Fokus; i en tur bara när
 * besökaren själv tryckte Läs om platsen.
 */
export function showPlaceCard(app, place, events, { follow = true, note = '', focus = follow } = {}) {
  const { $, panel } = app;
  // Rikena i landskortet (#1448): i Fokus är varje rike en knapp Följ riket; i en tur bara en rad, eftersom turen inte får avslutas av kortet
  const rows = placeEmpireRows(place, app.data?.empireGroups);
  const periods = rows.map(r => {
    const years = formatYearSpan(r.from, r.to);
    if (r.kind === 'gap') return { gap: ui('place.empireGap', { years }) };
    // Valfri märkning av perioden (belagt eller tolkat, #1260): står som text i raden och i knappens namn, aldrig bara som färg
    const status = r.status ? ui(`place.status.${r.status}`) : '';
    return { years, name: r.name, status, label: ui('place.followEmpire', { name: status ? `${t(r.name)} (${status})` : t(r.name), years }), mapNote: r.mapNote,
      run: follow && panel.onPlaceEmpire ? () => panel.onPlaceEmpire({ ...r, label: `${t(r.name)} ${years}`, origin: { key: `place:${place.id}`, name: t(place.name) } }) : null };
  });
  // Förklaringen står under listan, så att raderna syns först i smal skärm; i Fokus också att Följ riket lämnar platsen
  const empires = periods.length ? { title: ui('place.empires', { count: rows.filter(r => r.kind === 'empire').length }),
    note: [ui('place.empiresNote'), ...(follow ? [ui('place.followLeaves')] : [])].join(' '), follow: ui('place.followEmpireShort'), rows: periods } : null;
  app.store.setSelected(null);
  // Tillståndsraden gäller året i Fokus. I en tur styr steget året.
  const countryCard = place.type === 'country';
  panel.showSelection({ label: ui(follow ? 'place.followLabel' : 'place.label'), name: place.name, lead: placeLead(place), state: follow ? panel.placeState ?? '' : '', stateJump: follow ? panel.placeJump ?? null : null, emblems: place.emblems,
    placeId: place.id, countryCard, eventPeriods: countryCard ? app.data?.periods : [], onGlossary: countryCard ? panel.onGlossary : null, capitals: place.capitals ?? [],
    intro: place.intro, introNotes: place.introNotes, history: place.history, mapNote: ui('place.mapContext'),
    // Visa i Platt karta (#1161): byter vy och ramar in platsen; knappen finns när main.js har kopplat återanropet
    // En liten plats får regionvyn (#1641), och knappen säger det, men bara när den ryms (#1692, controllers/region.js)
    action: follow && panel.onPlaceFlat ? flatAction(place, () => panel.onPlaceFlat(place), app.region?.buttonKey(place)) : null,
    // boundary.note (#1159): en fast rad om vad konturen är när den inte är platsens egen gräns (Skåne läns gräns för landskapet Skåne)
    notes: [ui('place.borderNote'), ...(place.boundary?.note ? [t(place.boundary.note)] : []), ...(follow ? [ui('place.filters')] : [])], banner: note, exit: follow ? ui('place.exit') : null,
    empires, summary: ui('place.events', { count: events.length }), events, sources: place.sources, focus, ariaLabel: ui('place.cardLabel'), aboutLabel: ui('place.about') });
  app.surfaces.closeGroup('meny');
  app.surfaces.opened('place-card'); // Samtidigt-panelen stängs, i bred skärm också (#1865): kortet och listan delar plats
  $('app').classList.add('has-detail');
  app.region?.refreshButton?.(follow ? place : null); // kortet syns nu: knappens text räknas om på det som täcker kartan (#1692)
}

/**
 * Tillståndsraden i landskortet (#1260): vad som gäller för året som visas, så att kortet aldrig står tomt utan förklaring. Två fall:
 * året ligger före första rikesperioden i platsens periods ("Landet fanns inte i dagens form"; uppgiften ger inget rike före den, och
 * ingen egen årtalsuppgift hittas på), och året saknar händelser på platsen (empty, texten som render.js redan har räknat, med nästa
 * händelse). Båda kan gälla på en gång och skrivs då efter varandra. Tom när inget av dem gäller. Bara för typen land för det första fallet.
 */
export function placeStateLine(place, year, empty = null, groups = [], tui = ui) {
  const firsts = placeEmpireRows(place, groups).filter(r => r.kind === 'empire').map(r => r.from);
  const before = place?.type === 'country' && firsts.length > 0 && year < Math.min(...firsts);
  return [before ? tui('place.stateBefore') : '', empty ?? ''].filter(Boolean).join(' ');
}

/**
 * Rikena i landskortet (#1448): platsens periods i tidsordning, med rikets eget namn (delen, polity, i data/empires/index.json), och
 * en rad för varje lucka, år mellan första och sista perioden som ingen period täcker. Inga namn eller årtal står i koden: allt kommer
 * ur platsen och rikenas index, och scripts/validate-site.py kontrollerar att åren är rikets egna. En period vars rike eller del saknas
 * i indexet hoppas över. Ger [] när platsen saknar perioder.
 */
export function placeEmpireRows(place, groups = []) {
  const rows = [], noted = new Set();
  for (const p of place?.periods ?? []) {
    const g = (groups ?? []).find(x => x.id === p.empire), pol = g?.polities?.find(x => x.id === p.polity);
    if (!pol) continue;
    // Rikets egen rad Om kartan (facts.mapNote) står vid raden när gruppen bara har den här delen, så att texten gäller delen
    // (Kalmarunionen: källornas årtal mot kartans), och bara vid gruppens första rad. Laddas med rikenas faktarutor (ensurePlaceFacts).
    const mapNote = g.polities.length === 1 && g.facts?.mapNote && !noted.has(g.id) ? g.facts.mapNote : null;
    if (mapNote) noted.add(g.id);
    rows.push({ kind: 'empire', empire: g.id, polity: pol.id, name: pol.name, from: p.from, to: p.to, mapNote, status: p.status ?? null });
  }
  const gaps = [];
  let end = -Infinity;
  for (const r of [...rows].sort((a, b) => a.from - b.from)) {
    if (end !== -Infinity && r.from > end + 1) gaps.push({ kind: 'gap', from: end + 1, to: r.from - 1 });
    end = Math.max(end, r.to);
  }
  // Stabil sortering: perioder med samma första år står i platsens ordning, och en lucka står efter perioden före den
  return [...rows, ...gaps].sort((a, b) => a.from - b.from);
}

/**
 * Dagens länder i rikeskortet (#1955): de platser vars kort själv nämner riket i `periods` (med Cliopatria som källa, #1448), i
 * platsernas ordning. Det är samma koppling som landskortets, åt andra hållet, så ingen egen regel för historiska gränser behövs.
 * polity: ett rike med egen faktaruta (polityFacts, #301) visar bara platser med just den delen; annars gäller hela gruppen.
 * spans är platsens perioder för riket, sammanslagna när de ligger kant i kant (1612–1721 och 1722–1814 blir 1612–1814).
 */
export function empirePlaces(places, empireId, polity = null) {
  const out = [];
  for (const place of places ?? []) {
    const ps = (place.periods ?? []).filter(p => p.empire === empireId && (!polity || p.polity === polity)).sort((a, b) => a.from - b.from);
    if (!ps.length) continue;
    const spans = [];
    for (const p of ps) {
      const last = spans[spans.length - 1];
      if (last && p.from <= last.to + 1) last.to = Math.max(last.to, p.to);
      else spans.push({ from: p.from, to: p.to });
    }
    out.push({ id: place.id, name: place.name, spans });
  }
  return out;
}

/** Rikenas faktarutor (mapNote vid raderna, #1448) laddas innan kortet för en plats med perioder ritas. Ett fel stoppar inte kortet. */
export const ensurePlaceFacts = place => (place?.periods?.length ? loadEmpireFacts().catch(err => console.warn('Rikenas faktarutor kunde inte laddas', err)) : null);

/**
 * Var intervallets slutår ligger i förhållande till platsens egna händelser (#1464): 'in' inom spannet (platsen visas för slutåret),
 * 'after' efter platsens sista händelse eller 'before' före den första. when är det årtal som raden nämner, räknat ur händelserna
 * (sista händelsens slut eller första händelsens start) och aldrig skrivet för hand. Samma spann som fokuset börjar i (selectionSpan).
 */
export function rangeEndSide(to, events) {
  if (!events?.length) return { side: 'in', when: null };
  const { from, to: spanTo, lastEnd } = selectionSpan(events), end = Math.floor(to);
  if (end > spanTo) return { side: 'after', when: Math.floor(lastEnd) };
  if (end < from) return { side: 'before', when: Math.floor(events[0].start) };
  return { side: 'in', when: null };
}

/**
 * Raden i kortet när ett tidsintervall avslutades av att platsen började följas (#1163): vad som hände och vilket år platsen visas för.
 * Ligger intervallets slutår utanför platsens händelser säger raden också varför platsen inte visas för slutåret (#1464).
 */
export function rangeEndedNote(range, year, events = []) {
  const { side, when } = rangeEndSide(range.to, events);
  const key = { in: 'place.rangeEnded', after: 'place.rangeEndedAfter', before: 'place.rangeEndedBefore' }[side];
  // Slutar årtalet med f.Kr. blir punkten efter förkortningen också meningens punkt, inte två
  return ui(key, { range: rangeText(range.from, range.to), year: formatYear(year), when: when == null ? '' : formatYear(when) }).replace(/\.\.$/, '.');
}

/** Händelserna inom platsens gräns i tidsordning, bara de som syns (draft visas aldrig). */
const visibleCache = new WeakMap();
/** Ger tillbaka kontrollen till webbläsaren mellan delarna av ett långt arbete (#4245). */
const yieldToBrowser = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise(r => setTimeout(r, 0)));
/**
 * Beräkningen kostar (varje plats gräns mot alla händelser, #4245), så svaret sparas per plats och händelselista; samma lista och
 * samma urval som utan minnet. En kopia ges tillbaka, så att den som ändrar den inte rör minnet.
 */
export function visibleEvents(place, events) {
  let hit = visibleCache.get(place);
  if (hit?.events !== events) { hit = { events, list: placeEvents(place, events).filter(e => isVisibleReview(e.review)) }; visibleCache.set(place, hit); }
  return hit.list.slice();
}
/**
 * Räknar ut visibleEvents för alla platser i omgångar (högst sliceMs ms i taget, sedan lämnas huvudtråden), så att Sök och följ inte
 * fryser sidan medan platsernas gränser prövas mot händelserna (#4245). Också en enskild plats delas i bitar om händelser: en stor
 * plats (Ryssland, Kanada) tar annars flera hundra ms på en svag dator. Samma resultat som visibleEvents, som sedan svarar ur minnet.
 */
export async function warmVisibleEvents(places, events, sliceMs = 40, chunk = 50) {
  let t0 = performance.now();
  const tick = async () => { if (performance.now() - t0 > sliceMs) { await yieldToBrowser(); t0 = performance.now(); } };
  for (const place of places) {
    if (visibleCache.get(place)?.events === events) continue;
    // Listan (#4255) har händelserna uträknade (eventIds): ingen gräns att pröva, så ingen anledning att dela upp arbetet
    if (Array.isArray(place.eventIds)) { visibleEvents(place, events); await tick(); continue; }
    const found = [];
    for (let i = 0; i < events.length; i += chunk) {
      found.push(...placeEvents(place, events.slice(i, i + chunk))); // sorterad per bit; hela listan sorteras nedan, som placeEvents gör
      await tick();
    }
    visibleCache.set(place, { events, list: found.sort((a, b) => a.start - b.start).filter(e => isVisibleReview(e.review)) });
  }
}

/**
 * Ett land utan en enda synlig händelse har ändå kort (beslut 2026-12-11, alla-lander-far-kort): flagga, huvudstad och en kort historia.
 * Platsen följs då över hela tidslinjen, och kortet säger att det ännu inte finns några händelser. Gäller bara länder med gräns.
 */
export const isBareCountry = (place, events) => place?.type === 'country' && hasBoundary(place) && !events.length;

export function entry(app) {
  const { data } = app;
  /**
   * Platsens zoom (#5272): platsens egen (view.zoom i data/platser.json) men aldrig så nära att landet inte ryms. Kina och Egypten
   * har zoom 3, vilket bara visar en bit av mitten; kameran backar då tills gränsens ruta tar högst hälften av bilden, i bredd och höjd.
   * Små platser behåller sin zoom. Utan känd gräns eller bildstorlek gäller platsens zoom som förut.
   */
  function fitZoom(place) {
    const own = place.view.zoom;
    if (!hasBoundary(place) || !app.globe?.zoomToFit) return own;
    const b = placeBounds(place), [clat, clon] = place.view.center;
    const halfLat = Math.max(Math.abs(b.north - clat), Math.abs(clat - b.south));
    const halfLon = Math.max(Math.abs(b.east - clon), Math.abs(clon - b.west)) * Math.cos(Math.min(Math.abs(clat), 70) * Math.PI / 180);
    const fit = app.globe.zoomToFit(halfLat, halfLon);
    return Number.isFinite(fit) ? Math.min(own, Math.max(0.8, fit)) : own;
  }
  const visible = place => visibleEvents(place, data.events);
  /** Platsens kort (#579): knappen Fakta i fokusraden öppnar det igen. */
  function showCard(f, starting = false) {
    // Raden om intervallet står bara när platsen börjar följas; knappen Fakta visar kortet utan den
    const note = starting && f.closedRange ? rangeEndedNote(f.closedRange, f.startYear, f.themeEvents) : '';
    showPlaceCard(app, f.place, f.themeEvents, { follow: true, note });
    // Kortets rubrik läses upp med högre prioritet (js/main.js); beskedet om intervallet läses efter den och tappas inte
    if (note) setTimeout(() => { if (app.state.focus === f) say(note, 'plats', { priority: 2, immediate: true }); }, 1600);
  }
  return {
    type: 'place',
    selectsBy: 'geometry',
    startsAtRangeEnd: true, // började platsen följas under ett tidsintervall visas den för intervallets slutår, som riken och Tillbaka till ett år (#1163)
    empty: { year: 'place.emptyYear', next: 'place.emptyYearNext' },
    async load(id) {
      // retry: en delad länk som öppnas igen efter ett nätverksfel försöker hämta platserna på nytt (#2491)
      const place = (await loadPlaces({ retry: true })).find(x => x.id === id);
      // Platserna kunde inte hämtas: säg det, i stället för att säga att platsen saknas (#2491)
      if (!place && placesLoadStatus() === 'error') return { unavailable: 'place.loadError' };
      const evs = place ? visible(place) : [];
      const bare = isBareCountry(place, evs);
      if (!evs.length && !bare) return { unavailable: 'place.unavailable' };
      // Gränsen (konturen, regionvyn) och, för ett landskap, grannlandskapens (#4255). Gick den inte att ladda följs platsen ändå, utan kontur
      await Promise.all([ensurePlaceFacts(place), loadPlaceBoundary(place)]);
      const { from, to, lastEnd } = bare ? { from: MIN_YEAR, to: MAX_YEAR, lastEnd: MAX_YEAR } : selectionSpan(evs);
      return { title: bare ? t(place.name) : `${t(place.name)} · ${formatYearSpan(evs[0].start, lastEnd)}`, short: t(place.name), from, to,
        center: place.view.center, zoom: fitZoom(place), place, themeEvents: evs, eventIds: new Set(evs.map(e => e.id)) };
    },
    start(f, { fromAddress = false } = {}) {
      showCard(f, true);
      // En jakt pågår samtidigt med platsen (#893). Platsen begränsar vad som syns, så säg det när uppdraget inte går att klara (#1439)
      warnHuntImpossible(app.hunt, f.themeEvents, 'place.huntImpossible');
      // Ett landskap öppnar platsens karta av sig själv (#2514). Inte ur en adress: länken sätter vyn och kameran själv efteråt
      // (js/controllers/address.js) och kan inte säga att platsens karta ska vara öppen, så en delad länk ger Fokus på globen som förut,
      // och genvägen i fokusraden är vägen dit.
      if (!fromAddress) app.region?.autoOpen(f.place);
    },
    facts: { has: () => true, show: f => showCard(f) },
    async menuLoad(opts) { await warmVisibleEvents(await loadPlaces(opts), data.events); },
    // Spannet gäller händelser inom dagens gräns, inte när platsen existerade (#1956).
    // Listan är ett träd (#1947): världsdel → land → landskap. tree säger det till menyn, region är världsdelen (som i Samtidigt, ur
    // platsens mittpunkt med region() i model.js; ett landskap ärver landets) och parent landets id (partOf) för en plats i ett land.
    menu: () => {
      const list = loadedPlaces(), status = placesLoadStatus();
      const items = list.map(pl => {
        const evs = visible(pl), bare = isBareCountry(pl, evs);
        if (!evs.length && !bare) return null;
        const to = bare ? MAX_YEAR : Math.max(...evs.map(e => e.end));
        const parent = parentOf(pl, list), [lat, lon] = (parent ?? pl).view.center;
        return { key: `place:${pl.id}`, id: pl.id, parent: parent?.id ?? null, type: pl.type, region: region(lat, lon),
          nameIn: pl.nameIn ? t(pl.nameIn) : null, label: t(pl.name), terms: langs(pl.name),
          sub: bare ? `${ui(`place.type.${pl.type}`)} · ${ui('place.eventsNoneShort')}`
            : `${ui(`place.type.${pl.type}`)} · ${pluralUi('place.eventsWithin', evs.length, { count: evs.length })} · ${formatYearSpan(evs[0].start, to)}`,
          from: bare ? MIN_YEAR : evs[0].start, to };
      }).filter(Boolean);
      return [{ title: 'Platser', note: ui('focus.note.places'), tree: true, loading: status === 'idle' || status === 'loading', loadError: status === 'error', items }];
    },
  };
}
