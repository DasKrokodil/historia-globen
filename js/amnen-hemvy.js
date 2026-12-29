// Ämnena, spår 2C (#5056, bara ?prova=amnen): hemvyn, samtidighet över ämnen, källraden, Sök som följer ämnet och Spela ämne.
// Filen har inga importer från webbläsaren och testas i node (tests/amnen-hemvy.test.mjs). Allt räknas ur datan (händelser, fun facts,
// källregistret, ämnena); inga årtal, texter eller händelser står här (CLAUDE.md, datamodellen). Ett ämne är en grupp kategorier:
// amnen = [{ id, kategorier: [CATEGORIES-id…], … }] (data/amnen.json, spår 2A). Hemvyns ögonblick pekar ut sig själv ur datan:
// hemvyKort() tar den fun fact med hemvy-id och kräver att den är two-sources.
import { overlapOf, spanOf } from './samtidighet.js';

/** Fun facten som är startbilden (flaggskeppet: Cheopspyramiden och de sista ullhårsmammutarna). Id:t pekar ut en post i datan, inget mer. */
export const HEMVY_ID = 'mammut-pyramid';

const synlig = r => r === 'source-checked' || r === 'two-sources';

// ---------- Ämnen ----------

/** Ämnet som en kategori hör till (varje kategori ligger i exakt ett ämne), eller null. */
export function amneForKategori(amnen, kategori) {
  return (amnen ?? []).find(a => (a.kategorier ?? []).includes(kategori))?.id ?? null;
}

/** Ämnena som en grupp händelser rör, i ämnenas egen ordning (inga dubbletter). */
export function amnenForHandelser(amnen, events) {
  const ids = new Set(events.filter(Boolean).map(e => amneForKategori(amnen, e.category)).filter(Boolean));
  return (amnen ?? []).map(a => a.id).filter(id => ids.has(id));
}

/** Ligger NÅGOT led i Visste du?-kortet i ämnet? (S2, his-p0 K1: i p0 försvann 69 av 106 kort under varje tema.) Utan valt ämne syns alla. */
export function visasIAmne(funfact, byId, amnen, amneId) {
  if (!amneId) return true;
  return amnenForHandelser(amnen, (funfact.events ?? []).map(id => byId[id])).includes(amneId);
}

/** "Samtidigt i andra ämnen": ämnena i kortet utom det valda. Utan valt ämne alla ämnen kortet rör. */
export function andraAmnen(funfact, byId, amnen, amneId) {
  return amnenForHandelser(amnen, (funfact.events ?? []).map(id => byId[id])).filter(id => id !== amneId);
}

/** Antal kort som syns i ett ämne enligt regeln "något led" (för att mäta efteråt, his-p0 K1). Bara synliga kort utan särskilt slag. */
export function kortPerAmne(funfacts, byId, amnen) {
  const synliga = funfacts.filter(f => !f.kind && synlig(f.review));
  return Object.fromEntries((amnen ?? []).map(a => [a.id, synliga.filter(f => visasIAmne(f, byId, amnen, a.id)).length]));
}

/** Ämnet ur adressens kategorier (k=) och lager (l=): ett ämne är aktivt när adressens kategorier är exakt ämnets. Annars null. */
export function amneFranKategorier(amnen, kategorier) {
  const set = new Set(kategorier ?? []);
  if (!set.size) return null;
  return (amnen ?? []).find(a => (a.kategorier ?? []).length === set.size && a.kategorier.every(k => set.has(k)))?.id ?? null;
}

/** Ämnet ur frågedelen (?k=krig,makt): k är de valda kategorierna, kommaseparerade (adressformatet i js/address.js). */
export function amneFranAdress(amnen, search) {
  const k = new URLSearchParams(String(search ?? '').replace(/^#/, '')).get('k');
  return amneFranKategorier(amnen, k ? k.split(',').filter(Boolean) : []);
}

// ---------- Hemvyn ----------

/**
 * Startbilden: { funfact, year, events, punkt } eller null. Kortet får bara bli hemvy när det är two-sources och alla led finns och
 * är synliga; året ur datan är första året där alla led pågår (överlappet), och det ska ligga i kortets eget show-fönster, annars
 * ingen hemvy. punkt är [lon, lat] för det första ledet med en exakt punkt som inte är ett utsträckt område (kameran vrids dit).
 */
export function hemvyKort(funfacts, byId, id = HEMVY_ID) {
  const f = funfacts.find(x => x.id === id);
  if (!f || f.review !== 'two-sources') return null;
  const events = (f.events ?? []).map(e => byId[e]);
  if (events.length < 2 || events.some(e => !e || !synlig(e.review))) return null;
  const ov = overlapOf(events);
  if (!ov) return null;
  const year = ov.start;
  const [from, to] = f.show ?? [];
  if (!(year >= from && year <= to)) return null;
  const punkt = [...events].reverse().find(e => e.location?.type === 'Point' && !e.scope)?.location.coordinates ?? null;
  return { funfact: f, year, events, punkt };
}

/** Ska hemvyn användas? Bara utan delad adress (en länk anger själv tid och vy) och aldrig om besökaren redan har bett om något annat. */
export const skaVisaHemvy = ({ delad }) => !delad;

// ---------- Källan på kortet ----------

/**
 * Källraden per led på Visste du?-kortet: [{ id, titel, sources: [{ id, title, url }] }]. Titel och länk ur källregistret
 * (data/sources.json), per led; en källa som saknas i registret hoppas över men ledet står kvar utan länk (ärligt: "källa saknas").
 */
export function kallorPerLed(funfact, byId, srcById, t = x => x?.sv ?? x) {
  return (funfact.events ?? []).map(id => byId[id]).filter(Boolean).map(e => ({
    id: e.id,
    titel: t(e.title),
    sources: (e.sources ?? []).map(s => srcById[s]).filter(Boolean).map(s => ({ id: s.id, title: s.title, url: s.url })),
  }));
}

/** "Källorna skiljer sig" är en anteckning av typen disagreement på någon av händelserna (samma regel som panelens sourcesDisagree). */
export const skiljerSig = events => events.some(e => e?.note?.kind === 'disagreement');

// ---------- Sök som tar årtal och följer ämnet ----------

/** Ett årtal i frågan: "1066", "1066 e.Kr.", "2550 f.Kr." (→ astronomiskt år, 1 − N). Ger null för allt annat. */
export function arUrFraga(query) {
  const m = String(query ?? '').trim().match(/^(\d{1,5})\s*(f\.?\s?kr\.?|e\.?\s?kr\.?|bc|bce|ad|ce)?$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return /^(f|bc)/i.test(m[2] ?? '') ? 1 - n : n;
}

/**
 * Träffar på ett årtal: poster ur sökindexet (js/search-index.js) vars spann täcker året. De som börjar just då kommer först
 * (Hastings för 1066), sedan krig, riken och teman före linjer och enskilda händelser, och korta spann före långa. Högst limit.
 */
export function traffarPaAr(index, ar, limit = 30) {
  if (!Number.isFinite(ar)) return [];
  const TYP = { war: 0, empire: 1, theme: 1, route: 2, line: 2, event: 3 };
  const hit = index.filter(i => Number.isFinite(i.start) && i.start <= ar && ar <= (Number.isFinite(i.end) ? i.end : i.start));
  const starts = i => (i.start === ar ? 0 : 1);
  hit.sort((a, b) => starts(a) - starts(b) || (a.type === 'event' || a.type === 'war' ? 0 : 1) - (b.type === 'event' || b.type === 'war' ? 0 : 1)
    || ((a.end ?? a.start) - a.start) - ((b.end ?? b.start) - b.start) || TYP[a.type] - TYP[b.type]);
  return hit.slice(0, limit);
}

/**
 * Sök under ett ämne (advokatens brott 6): bara händelser och krig i ämnets kategorier ritas som markörer och listas; teman, resor,
 * riken och linjer har ingen kategori och följer med bara som textträffar utan markör (markor: false). Utan valt ämne rörs inget.
 */
export function foljAmne(hits, amnen, amneId) {
  if (!amneId) return hits.map(h => ({ hit: h, markor: true }));
  const kat = new Set((amnen ?? []).find(a => a.id === amneId)?.kategorier ?? []);
  return hits.map(h => ({ hit: h, markor: (h.type === 'event' || h.type === 'war') ? kat.has(h.ref?.category) : false }));
}

/** De som får rita en markör (och stå i listan under ämnet) ur foljAmne; resten visas som textträff i en egen grupp "Andra ämnen". */
export const delaEfterAmne = rader => ({ iAmnet: rader.filter(r => r.markor).map(r => r.hit), andra: rader.filter(r => !r.markor).map(r => r.hit) });

// ---------- Spela ämne ----------

/** Ord per minut för läsfartstakt (vuxen i tyst läsning ligger kring 200–250; vi tar en lugn fart så att texten hinns läsas). */
export const LASFART_ORD_PER_MIN = 160;
export const MIN_VISNING_MS = 4000;
export const MAX_VISNING_MS = 14000;

/** Hur länge ett steg står kvar: tiden det tar att läsa titeln och sammanfattningen i läsfart, inom ett tak och ett golv. */
export function visningstid(text) {
  const ord = String(text ?? '').split(/\s+/).filter(Boolean).length;
  const ms = Math.round(ord / LASFART_ORD_PER_MIN * 60000) + 1500;
  return Math.max(MIN_VISNING_MS, Math.min(MAX_VISNING_MS, ms));
}

/**
 * Stegen i ett ämne från ett år: ämnets synliga händelser, i tidsordning, från året och framåt, högst max. Den som spelar ser alltså ett
 * ändligt ämne med synligt slut. tragedier är en mängd händelse-id (ögonblicken med tragedy i data/moments.json); katastrofer räknas
 * också. Ger { steg: [event…], total, tragedier } där total är antalet steg (N av M räknas mot dem).
 */
export function spelaPlan(events, amnen, amneId, fran, { max = 12, tragedier = new Set() } = {}) {
  const kat = new Set((amnen ?? []).find(a => a.id === amneId)?.kategorier ?? []);
  const alla = events.filter(e => synlig(e.review) && kat.has(e.category) && spanOf(e).start >= fran)
    .sort((a, b) => a.start - b.start || String(a.id).localeCompare(String(b.id)));
  const steg = alla.slice(0, max);
  return { steg, total: steg.length, tragedier: new Set(steg.filter(e => tragedier.has(e.id) || e.category === 'katastrofer').map(e => e.id)) };
}

/** Tillstånd för en spelning som aldrig startar av sig själv: skapas stillastående och går bara framåt på uttryckliga anrop. */
export function nySpelning(plan) {
  return { plan, i: 0, spelar: false, klar: false, pausadVid: null };
}

/** Starta (eller fortsätta) spelningen; efter slutet startar den om från början. */
export function starta(s) {
  if (s.klar) return { ...s, i: 0, klar: false, spelar: true, pausadVid: null };
  return { ...s, spelar: true, pausadVid: null };
}

/** Ett steg framåt. Vid en tragedi pausar spelningen och väntar (pausadVid); efter sista steget är den klar: "Slut på ämnet". */
export function nasta(s) {
  if (!s.spelar && !s.pausadVid) return s;
  if (s.i + 1 >= s.plan.steg.length) return { ...s, spelar: false, klar: true, pausadVid: null };
  const i = s.i + 1;
  const e = s.plan.steg[i];
  return s.plan.tragedier.has(e.id) ? { ...s, i, spelar: false, pausadVid: e.id } : { ...s, i };
}

/**
 * Ett steg för hand (Föregående och Nästa i Följ-raden, #5348): spelningen står stilla på det nya steget. Före första steget ändras inget;
 * efter sista steget är den klar (samma slut som när det spelas). Ett steg på en tragedi pausar inte på något särskilt sätt (den står redan stilla).
 */
export function steg(s, riktning) {
  const sista = s.plan.steg.length - 1;
  if (riktning < 0) return s.i <= 0 && !s.klar ? s : { ...s, i: s.klar ? sista : s.i - 1, spelar: false, klar: false, pausadVid: null };
  if (s.klar) return s;
  if (s.i >= sista) return { ...s, spelar: false, klar: true, pausadVid: null };
  return { ...s, i: s.i + 1, spelar: false, klar: false, pausadVid: null };
}

/** "N av M" och slutet: ui-nycklarna väljs i gränssnittet, här bara talen. */
export const framsteg = s => ({ n: Math.min(s.i + 1, s.plan.steg.length), m: s.plan.steg.length, slut: s.klar });
