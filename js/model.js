// Gemensam modell: språk, kategorier, tidsformat och laddning av data.
// All data ligger i data/*.json (beslut: data skild från kod).

// Språket väljs i js/i18n.js (#63): adressen, det sparade valet eller webbläsaren, annars svenska.
// Gränssnittets texter hämtas med ui('nyckel') ur data/ui/<språk>.json.
import { LANG, ui, hasUi } from './i18n.js';
import { HUMAN_SCALE, HISTORY_FIRST } from './time-scale.js';
import { linkIncludeEvents, hasBoundary } from './place-geo.js';
import { splitGlobal } from './global-events.js';
export { LANG, ui };
const FALLBACK = ['en', 'sv'];

/** Plockar text på aktuellt språk, annars engelska, annars svenska. */
export function t(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  if (obj[LANG]) return obj[LANG];
  for (const l of FALLBACK) if (obj[l]) return obj[l];
  return Object.values(obj)[0] ?? '';
}

// Fast kategorilista (beslut 7). Färgerna är valda för att synas mot mörk bakgrund.
// Tio av färgerna justerades 2026-11-17 (#1318, docs/beslut/2026-11-17-kategorifarger-och-etiketter-1318.md) så att inga två utan egen form
// blandas ihop vid simulerad färgblindhet; tests/farger.test.mjs låser det. Krigsfärgen står också i Hjälp (index.html).
// count = ord i ental och flertal när en klunga säger vad den innehåller (#243), till exempel "3 krigshändelser".
export const CATEGORIES = [
  { id: 'natur',          name: { sv: 'Natur och djur' },                 color: '#98c692', count: { sv: ['naturhändelse', 'naturhändelser'] } },
  { id: 'manniskan',      name: { sv: 'Människans ursprung' },            color: '#c2956f', count: { sv: ['händelse om människans ursprung', 'händelser om människans ursprung'] } },
  { id: 'civilisationer', name: { sv: 'Civilisationer och riken' },       color: '#efa536', count: { sv: ['rike eller civilisation', 'riken och civilisationer'] } },
  { id: 'religion',       name: { sv: 'Religion' },                       color: '#bc8af1', count: { sv: ['religiös händelse', 'religiösa händelser'] } },
  { id: 'vetenskap',      name: { sv: 'Vetenskap och uppfinningar' },     color: '#7bbbdc', count: { sv: ['vetenskaplig händelse', 'vetenskapliga händelser'] } },
  { id: 'upptackter',     name: { sv: 'Upptäcktsresor' },                 color: '#4fc6b2', count: { sv: ['upptäcktsresa', 'upptäcktsresor'] } },
  { id: 'krig',           name: { sv: 'Krig och konflikter' },            color: '#e5675a', count: { sv: ['krigshändelse', 'krigshändelser'] } },
  { id: 'kultur',         name: { sv: 'Kultur och arkitektur' },          color: '#f4aac4', count: { sv: ['kulturhändelse', 'kulturhändelser'] } },
  { id: 'sport',          name: { sv: 'Sport' },                          color: '#e28546', count: { sv: ['sporthändelse', 'sporthändelser'] } },
  { id: 'ekonomi',        name: { sv: 'Ekonomi och handel' },             color: '#b6c56f', count: { sv: ['händelse i ekonomin', 'händelser i ekonomin'] } },
  { id: 'halsa',          name: { sv: 'Hälsa och epidemier' },            color: '#e6dd6f', count: { sv: ['hälsohändelse', 'hälsohändelser'] } },
  { id: 'klimat',         name: { sv: 'Klimat' },                         color: '#7698c2', count: { sv: ['klimathändelse', 'klimathändelser'] } },
  // Katastrofer (#554, beslut 2026-11-03): natur- och teknikkatastrofer, svält. Inte epidemier (halsa) eller krig.
  // Violett, eftersom den skiljer sig från krig och de andra färgerna även vid simulerad färgblindhet.
  { id: 'katastrofer',    name: { sv: 'Katastrofer' },                    color: '#c256f5', count: { sv: ['katastrof', 'katastrofer'] } },
  { id: 'rymden',         name: { sv: 'Rymden' },                         color: '#cfcbff', count: { sv: ['rymdhändelse', 'rymdhändelser'] } },
  // Barn och familjeliv (#4492, beslut 2026-12-23): barns och familjers vardag, skola, lek, barnarbete och barns rättigheter. Inte krig där barn drabbas.
  { id: 'barn',           name: { sv: 'Barn och familjeliv' },            color: '#bc6c94', count: { sv: ['händelse om barn och familj', 'händelser om barn och familj'] } },
];
// Kategorierna på andra språk (#63): svenskan står ovan, övriga språk i data/ui/<språk>.json (cat.<id> och cat.<id>.count)
for (const c of CATEGORIES) {
  if (hasUi(`cat.${c.id}`)) c.name[LANG] = ui(`cat.${c.id}`);
  if (hasUi(`cat.${c.id}.count`)) c.count[LANG] = ui(`cat.${c.id}.count`);
}
export const CAT = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

// Grafisk symbol när en händelse saknar bild (#237, #3654): händelsens egen ikon, annars kategorins.
// Varje kategori har en egen symbol, och ingen symbol delas av två kategorier (#4362, docs/beslut/2026-12-22-kategorisymboler-4362.md; prov i tests/kategoriforklaring.test.mjs).
// Symbolen är en andra kodning bredvid färgen och formen (CAT_SHAPE); namnet är fortfarande det som bär betydelsen.
export const CAT_ICON = {
  natur: 'leaf', manniskan: 'footprint', civilisationer: 'crown', religion: 'dome', vetenskap: 'scroll', upptackter: 'ship', krig: 'swords',
  kultur: 'columns', sport: 'trophy', ekonomi: 'scales', halsa: 'heart-pulse', klimat: 'mountain-city', katastrofer: 'flame', rymden: 'rocket',
  barn: 'family',
};

// Egen form för färgblinda (#1931, docs/beslut/2026-12-18-form-per-kategori-1931.md): händelser utan egen ikon har en prick
// i kategorins färg. Fem kategorier ersätter pricken med en form, så att alla par som annars blandas ihop vid simulerad
// färgblindhet (religion/vetenskap, civilisationer/sport, upptäcktsresor/kultur, religion/klimat, sport/ekonomi,
// vetenskap/klimat, civilisationer/ekonomi) har minst en form som skiljer. Övriga kategorier behåller pricken.
export const CAT_SHAPE = { religion: 'triangle', vetenskap: 'square', civilisationer: 'diamond', sport: 'triangle-down', upptackter: 'plus' };

// Granskningsstatus (källpolicy). Bara kontrollerade uppgifter visas som standard.
// Nivån säger hur väl källorna är kontrollerade; ingen människogranskning (#252).
// Texterna står i data/ui/<språk>.json (review.<status>), label är texten på valt språk.
export const REVIEW = {
  'draft':          { label: ui('review.draft'),          cls: 'draft' },
  'source-checked': { label: ui('review.source-checked'), cls: 'checked' },
  'two-sources':    { label: ui('review.two-sources'),    cls: 'two' },
};
// Statusraden säger vad statusen gäller (#196): "Händelsen: källkontrollerad". På Visste du?-kortet står bara "Källkontrollerad" (#3499, js/ui/funfact.js).
// subject = Fun facten, Kriget, Riket, Händelsen, Religionen … (den svenska formen är nyckeln; texten på valt
// språk står i review.subject.<subject>). Förklaringen visas som tooltip (review.subjectHelp.<subject>).
const SUBJECTS_WITH_HELP = ['Fun facten', 'Kriget', 'Riket', 'Religionen', 'Landet', 'Händelsen'];
export const REVIEW_SUBJECT_HELP = Object.fromEntries(SUBJECTS_WITH_HELP.map(s => [s, ui(`review.subjectHelp.${s}`)]));
// Vad statusarna betyder (#310), samma betydelse som källpolicyn i CLAUDE.md. Visas bakom (i)-knappen i faktarutan.
export const REVIEW_HELP = ['source-checked', 'two-sources'].map(status => ({ status, text: ui(`review.help.${status}`) }));
export function reviewLabel(status, subject) {
  const rv = REVIEW[status] ?? REVIEW.draft;
  const key = `review.subject.${subject}`, translated = ui(key);
  const subj = LANG === 'sv' || translated === key ? subject : translated;
  return ui('review.line', { subject: subj, status: rv.label.charAt(0).toLowerCase() + rv.label.slice(1) });
}
export const settings = { showDrafts: false };
/** Vyn Översikt (#868) är ingen tagg i datan utan fältet significance: händelserna ur den godkända listan har det satt till 1. */
export const OVERVIEW_TAG = 'oversikt';
/**
 * Alla taggar en händelse har (#555, #868, #1141): taggarna i datan plus Översikt. Det enda stället som avgör det; Översikt-menyns antal
 * (panel.js), det som ritas och Lager-vyerna (layers/events.js, som exporterar den vidare) läser alla samma lista.
 * Ligger i model.js och inte i layers/events.js, som drar in three.js och därför inte går att läsa i node-testerna.
 */
export const eventTags = e => [...(Array.isArray(e?.tags) ? e.tags : []), ...(e?.significance === 1 ? [OVERVIEW_TAG] : [])];

// Lokal nivå (#4315, beslut 2026-12-22): landskapshändelser med reach "local" väger lägre i världsvyerna.
export const isLocal = e => e?.reach === 'local';
/** Vikt i världsvyerna, lägst först: top 0, major 1, vanlig 2, lokal med major 3, lokal 4. */
export const worldTier = e => (e.top ? 0 : isLocal(e) ? (e.major ? 3 : 4) : e.major ? 1 : 2);
/** Sorteringsnyckel som bara flyttar ner lokala händelser: 0 för alla andra, så att deras inbördes ordning är orörd. */
export const localDemotion = e => (isLocal(e) && !e.top ? worldTier(e) : 0);
/** Världshändelser (top) före viktiga (major) före övriga (#4435). Fälten saknas oftast, därför jämförs de som ja eller nej, aldrig som tal. */
export const importanceOrder = (a, b) => (Number(!!b.top) - Number(!!a.top)) || (Number(!!b.major) - Number(!!a.major));
/** Listan med de lokala händelserna sist (stabil sortering, #4437). exempt(item): väger som vanligt. Utan något att flytta ges samma lista tillbaka. */
export function localLast(items, eventOf, exempt = () => false) {
  const demotion = it => (exempt(it) ? 0 : localDemotion(eventOf(it)));
  return items.some(demotion) ? items.slice().sort((a, b) => demotion(a) - demotion(b)) : items;
}

export const isVisibleReview = r => settings.showDrafts || r === 'source-checked' || r === 'two-sources';
/** Personer (#161, #2644, beslut 2026-12-01 punkt 8 och 10): kind "person" syns bara i temat Personer (och när de väljs eller söks fram), inte bland vanliga händelser. */
export const isPerson = e => e?.kind === 'person';

// ---------- Världsdelar ----------
// Grov indelning efter koordinater, för att gruppera listan "Samtidigt i världen" (#120).
// Gränserna är ungefärliga: Gibraltar, Medelhavet, Suez och Röda havet, Bosporen, Kaukasus och Ural.
export const REGIONS = ['Europa', 'Asien', 'Afrika', 'Amerika', 'Oceanien'];
// Västra Anatoliens kust som [lat, lon] från Dardanellerna i norr till Knidos i söder (#1334). Ungefärlig linje:
// öster om den ligger Mindre Asien, väster om den öarna i Egeiska havet (Lesbos, Chios, Samos, Kos) och Gallipoli.
const AEGEAN_COAST = [[40.45, 26.75], [40.0, 26.2], [39.5, 26.05], [39.4, 26.62], [39.0, 26.75], [38.7, 26.7],
  [38.45, 26.4], [38.3, 26.25], [38.0, 26.9], [37.75, 27.1], [37.6, 27.05], [37.4, 27.15], [37.0, 27.2],
  [36.95, 27.38], [36.6, 27.6]];
function aegeanCoastLon(lat) {
  for (let i = 1; i < AEGEAN_COAST.length; i++) {
    const [a, x] = AEGEAN_COAST[i - 1], [b, y] = AEGEAN_COAST[i];
    if (lat >= b) return y + (lat - b) / (a - b) * (x - y);
  }
  return AEGEAN_COAST[AEGEAN_COAST.length - 1][1];
}
// Stora Kaukasus huvudkam (vattendelaren) som [lat, lon] från Anapa vid Svarta havet till Apsjeronhalvön vid
// Kaspiska havet (#2010, docs/omstridda-granser.md). Ungefärlig linje genom toppar på eller nära kammen; norr om
// den ligger Europa (Ciskaukasien: Majkop, Naltjik, Groznyj), söder om den Asien (Georgien, Armenien, Baku).
// Koordinater ur engelska Wikipedia, öppnade 2026-11-20: Anapa (Q15758), Fisht (Q2392222), Dombaj-Ulgen
// (Q768409), Elbrus (Q43105), Sjchara (artikeln Greater Caucasus), Kazbek (Q207680), Tebulosmta (Q768463),
// Bazardüzü (Q725591), Babadağ (Babadağ (Azerbaijan)) och Apsjeronhalvön (Q336969).
const CAUCASUS_CREST = [[44.89, 37.32], [43.94, 39.9], [43.24, 41.73], [43.36, 42.44], [43.01, 43.17],
  [42.7, 44.52], [42.57, 45.32], [41.22, 47.86], [41.02, 48.3], [40.46, 49.96]];
function caucasusCrestLat(lon) {
  for (let i = 1; i < CAUCASUS_CREST.length; i++) {
    const [a, x] = CAUCASUS_CREST[i - 1], [b, y] = CAUCASUS_CREST[i];
    if (lon <= y) return a + (lon - x) / (y - x) * (b - a);
  }
  return CAUCASUS_CREST[CAUCASUS_CREST.length - 1][0];
}
// Bosporen (#2017) som [lat, lon] från sundets södra mynning vid 41,0° N till Svarta havet: en mittlinje mellan Trakiens och Anatoliens kuster i Natural Earth
// 1:10m (ne_10m_admin_0_countries, där de är två skilda ytor), kontrollerad mot alla kustpunkter norr om 41° N på båda sidor
// (cirka 400 m marginal där sundet är smalast). Norr om sundets mynning fortsätter linjen rakt norrut ut i havet.
const BOSPORUS = [[41.0, 29.0], [41.03, 29.0], [41.05, 29.035], [41.08, 29.057], [41.13, 29.079], [41.15, 29.06], [41.17, 29.072], [41.19, 29.095], [41.21, 29.115], [41.24, 29.14]];
function bosporusLon(lat) {
  if (lat <= BOSPORUS[0][0]) return BOSPORUS[0][1];
  for (let i = 1; i < BOSPORUS.length; i++) {
    const [a, x] = BOSPORUS[i - 1], [b, y] = BOSPORUS[i];
    if (lat <= b) return x + (lat - a) / (b - a) * (y - x);
  }
  return BOSPORUS[BOSPORUS.length - 1][1];
}
// Norra Anatolien (#2017): norr om 41° N, öster om Bosporen och väster om Kaukasuslinjens början vid Anapa. Söder om 43,2° N finns
// där bara Anatolien och Svarta havet: Turkiets nordligaste punkt ligger vid 42,10° N och Krims sydspets vid 44,38° N (Natural Earth
// 1:10m). Sinop och Samsun blir Asien; Istanbuls europeiska sida, Edirne och Kırklareli ligger väster om linjen och förblir Europa.
const northAnatolia = (lat, lon) => lat >= 41 && lat < 43.2 && lon < CAUCASUS_CREST[0][1] && lon >= bosporusLon(lat);
// Norr om 41° N och väster om 60° Ö: Europa, utom söder om Kaukasus huvudkam (#2010) och, öster om kammens
// slut vid Apsjeron, söder om 44,5° N (Kaspiska havets östra strand, Ustjurt).
function northOfCaucasus(lat, lon) {
  if (lon >= CAUCASUS_CREST[0][1] && lon <= CAUCASUS_CREST[CAUCASUS_CREST.length - 1][1]) return lat >= caucasusCrestLat(lon);
  return !(lon > 40 && lat < 44.5);
}
export function region(lat, lon) {
  // Sibiriens östspets och Wrangelön vid datumlinjen (#2898). Väster om -168° gäller Asien bara från 64° N (Tjuktjerhalvön, Wrangelön):
  // Aleuterna (Anangula, 53° N) och Pribiloföarna (57° N) hör till Alaska, och Sankt Lawrence-ön når bara 63,8° N.
  if ((lat > 50 && lon > 160) || (lat >= 64 && lon < -168)) return 'Asien';
  if (lon < -125 && lat < 35) return 'Oceanien'; // Hawaii, Midway och Stilla havet (Kalifornien ligger öster om -125)
  if (lon < -105 && lat < -10) return 'Oceanien'; // östra Polynesien med Rapa Nui; geografin går före politiken (#630)
  // Atlantöarna mellan -32 och -20 (#1334): Azorerna hör till Europa och Kap Verde till Afrika
  if (lon >= -32 && lon < -20) {
    if (lat > 36 && lat < 40.5) return 'Europa';
    if (lat > 13 && lat < 18) return 'Afrika';
  }
  if (lon < -25) return 'Amerika';
  // Grönlands östkust går öster om -25 norr om cirka 69° N; Island slutar vid 66,5° N (Natural Earth 1:10m, #1135)
  if (lon < -10 && lat >= 68) return 'Amerika';
  // Mikronesien (Guam, Marianerna, Palau, Pohnpei) ligger öster om 130° Ö och söder om 22° N; Filippinerna,
  // Taiwan och Japan ligger väster eller norr om det (#630)
  if ((lat < -10 && lon > 110) || (lat < 22 && lon > 130) || lon > 160) return 'Oceanien';
  const africa = lon >= -20 && lon < 52 && lat > -36 && (
    lon < -1.5 ? lat < 36 :
    lon <= 11.5 ? lat < 37.5 :
    lon <= 32.5 ? lat < 33.5 :
    (lat < 31.5 && lon < 32.5 + (30 - lat) * 0.62) || lat < 12); // väster om Röda havet; Somalia söder om Adenviken (#1334)
  if (africa) return 'Afrika';
  if (lon >= 52 && lon < 64 && lat > -22 && lat < -3) return 'Afrika'; // Maskarenerna och Seychellerna (#1334)
  if (lat >= 36.6 && lat <= 40.45 && lon < 28.9 && lon > aegeanCoastLon(lat)) return 'Asien'; // västra Anatolien (#1334)
  if (northAnatolia(lat, lon)) return 'Asien'; // Svartahavskusten (#2017)
  // Cypern (beslut DasKrokodil 2026-12-07, #1832): hela ön, även norr om 35° N, räknas som Europa (Natural Earth 1:10m: 34,55–35,71° N, 32,26–34,60° Ö).
  if (lat >= 34.5 && lat <= 35.75 && lon >= 32.2 && lon <= 34.7) return 'Europa';
  if (lat >= 35 && (lon < 28.9 || (lat >= 41 && lon < 60 && northOfCaucasus(lat, lon)))) return 'Europa';
  return 'Asien';
}

// ---------- Bildstilar (#129) ----------
// Varje händelse får en bildstil efter år och plats (data/styles.json): en regional
// variant om året och platsen matchar, annars grundstilen för året. Ramen följer
// grundstilen, utom när den regionala stilen har en egen ram (kina-brons, #1397; etiopien, #2039); exceptIds undantar enstaka händelser från en regional stil, och en variant kan väljas efter kategori (till exempel portolankarta för resor).
export function styleFor(e, doc) {
  // En global händelse (#3386) har ingen punkt: lat och lon blir NaN, så ingen regional stil träffar och grundstilen för året gäller
  const year = e.start, lat = e._lat ?? e.location?.coordinates?.[1] ?? NaN, lon = e._lon ?? e.location?.coordinates?.[0] ?? NaN;
  const inTime = s => year >= s.from && year <= s.to;
  const inRegion = id => (doc.regions[id]?.bbox ?? []).some(([w, so, ea, n]) => lon >= w && lon <= ea && lat >= so && lat <= n);
  const base = doc.styles.find(s => !s.regions.length && inTime(s)) ?? doc.styles.at(0);
  const regional = doc.styles.find(s => s.regions.length && inTime(s) && !s.exceptIds?.includes(e.id) && s.regions.some(inRegion));
  const style = regional ?? base;
  return { style, base, frame: style.frame ?? base.frame, variant: style.variants?.[e.category] ?? null };
}

// ---------- Tid ----------
// År lagras astronomiskt (ISO 8601): 0 = 1 f.Kr., -1 = 2 f.Kr.
export const isBCE = y => y <= 0;
export const bce = y => 1 - y;

// Tideräkningens förkortningar på valt språk: f.Kr./e.Kr., BC/AD … (data/ui/<språk>.json)
const BCE_TXT = ui('time.bce'), CE_TXT = ui('time.ce');
export { BCE_TXT, CE_TXT };

// Stora år (#1085): från fem siffror med språkets tusentalsavgränsare ur språkfilen (time.groupSep, enligt ordlistan avsnitt 3
// och 13.3: hårt mellanrum på svenska, spanska och franska, komma på engelska, punkt på tyska). År med upp till fyra siffror
// skrivs som förut ("2600 f.Kr."). Intl ger grupperna; bara tecknet mellan dem kommer från språkfilen.
const NUM_LOCALE = LANG === 'en' ? 'en-GB' : LANG;
const GROUP_SEP = ui('time.groupSep');
export function groupDigits(n) {
  if (Math.abs(n) < 10000) return String(n);
  return new Intl.NumberFormat(NUM_LOCALE, { useGrouping: true, maximumFractionDigits: 0 }).formatToParts(n)
    .map(p => p.type === 'group' ? GROUP_SEP : p.value).join('');
}

/** Ett tal med högst en decimal på språkets sätt: "2,5" på svenska, tyska, spanska och franska, "2.5" på engelska (#1101). Utan tusentalsavgränsare, för tal under 10. */
export function formatDecimal(n) {
  return new Intl.NumberFormat(NUM_LOCALE, { maximumFractionDigits: 1, useGrouping: false }).format(n);
}

/** Kort årtal för listor: "551 f.Kr.", "793", "1325", "300 000 f.Kr.". */
export function formatYear(y) {
  // Före 10 000 f.Kr. är årtalen tusental (#1320): i datan skrivs djup tid som Y-66000000 ("för 66 miljoner år sedan"), och som
  // astronomiskt år vore det 66 000 001 f.Kr. Mellan 10 000 och 3000 f.Kr. lämnas källornas årtal orörda.
  if (y <= -10000) y = roundToStep(y);
  return isBCE(y) ? yearParts(y).join(' ') : groupDigits(y);
}

/**
 * Ett antal miljoner år (#1085), till exempel "1 miljon år", "1,8 miljoner år", "2,5 millions d’années". Singular och plural väljs med
 * Intl.PluralRules för språket (franskan har singular under 2: "1,8 million d’années"), texten kommer ur språkfilen
 * (time.millionYears.one och .other) och decimaltecknet ur Intl. `years` är antalet år, inte ett astronomiskt år.
 */
export function formatYearCount(years) {
  return millionYears(years / 1e6, 1);
}

// "N miljoner år" med högst `digits` decimaler; singular och plural väljs på det avrundade talet. `key` är språkfilens nyckel utan
// .one/.other (delas av formatYearCount, time.millionYears, och formatMa, time.ma.ago, som har hela frasen för att ordföljden och böjningen följer språket).
function millionYears(m, digits, key = 'time.millionYears') {
  const n = new Intl.NumberFormat(NUM_LOCALE, { maximumFractionDigits: digits }).format(m);
  const form = new Intl.PluralRules(NUM_LOCALE).select(Number(m.toFixed(digits))) === 'one' ? 'one' : 'other';
  return ui(`${key}.${form}`).replace('{n}', n);
}

/**
 * En tid i jordens läge (#3778): miljoner år före nutid som text, "cirka 66 miljoner år sedan", "cirka 251,9 miljoner år sedan",
 * "cirka 12 000 år sedan" och "i dag". Avrundningen följer hur bred osäkerheten är: `margin` (± i miljoner år, som i data/geologi.json)
 * på 5 eller mer ger jämna tiotal, på 0,5 eller mer hela miljoner, annars en decimal (aldrig fler, så att ingen falsk exakthet
 * visas); utan margin visas tal från 100 som hela miljoner och mindre tal med en decimal om talet inte är helt. Under en miljon år
 * visas hela år avrundade till två gällande siffror. Hela frasen ligger i språkfilen (time.ma.ago.one och .other, time.ma.yearsAgo och time.ma.today),
 * så att ordföljd och böjning följer språket (tyskans "vor etwa 66 Millionen Jahren"). Ett värde som inte är ett tal ger tom text.
 */
export function formatMa(ma, margin = 0) {
  if (typeof ma !== 'number' || !Number.isFinite(ma) || ma < 0) return '';
  if (ma === 0) return ui('time.ma.today');
  if (ma < 1) {
    const years = ma * 1e6;
    const unit = 10 ** Math.max(0, Math.floor(Math.log10(years)) - 1);
    return ui('time.ma.yearsAgo').replace('{n}', groupDigits(Math.max(unit, Math.round(years / unit) * unit)));
  }
  const m = Number.isFinite(margin) && margin > 0 ? margin : 0;
  let value = ma, digits = 1;
  if (m >= 5) { value = Math.round(ma / 10) * 10; digits = 0; }
  else if (m >= 0.5 || (m === 0 && ma >= 100)) { value = Math.round(ma); digits = 0; }
  else value = Math.round(ma * 10) / 10;
  return millionYears(value, digits, 'time.ma.ago');
}

/**
 * Århundradet ett år ligger i, enligt svenskt bruk (#994): "1300-talet" är 1300–1399 och är det 14:e århundradet;
 * före vår tideräkning räknas från 1 f.Kr. (astronomiskt år 0), så 2901 f.Kr. ligger i "2900-talet f.Kr.".
 * År 1–99 (och 99–1 f.Kr.) är det första århundradet. Samma indelning i alla språk, bara skrivsättet skiljer.
 */
export function centuryOf(y) {
  const n = isBCE(y) ? bce(y) : y;
  return { bce: isBCE(y), c: Math.floor(n / 100) + 1, hundred: Math.floor(n / 100) * 100 };
}

// Upp till 100 (århundrade 100 = 9900–9999 f.Kr., #1101): förut saknades L och C, så 5000 f.Kr. blev "XXXXXI" i stället för "LI"
const ROMAN = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const roman = n => ROMAN.reduce((out, [v, r]) => { while (n >= v) { out += r; n -= v; } return out; }, '');
/** Engelskans ordningstal: 1st, 2nd, 3rd, 14th, 21st. Suffixen ligger i språkfilen (time.ordSuffix), tom i övriga språk. */
function ordinal(n) {
  const [st, nd, rd, th] = ui('time.ordSuffix');
  const last = n % 10;
  return `${n}${n % 100 >= 11 && n % 100 <= 13 ? th : last === 1 ? st : last === 2 ? nd : last === 3 ? rd : th}`;
}

/** Århundradet för året i ord: "1300-talet", "2900-talet f.Kr.", "14th century", "XIVe siècle". I förhistorien (före 10 000 f.Kr.,
 *  #1088) är århundraden för fina, och raden visar året avrundat till tusental i stället: "50 000 f.Kr.". */
export function formatCentury(y) {
  if (y < -9999) return formatYear(1 - Math.round(bce(y) / 1000) * 1000);
  const { bce: before, c, hundred } = centuryOf(y);
  const key = `time.century${c === 1 ? '1' : ''}.${before ? 'bce' : 'ce'}`;
  // Språket väljer hur numret skrivs (time.centuryStyle): 1300 (sv), 14th (en), 14 (de), XIV (es, fr)
  const n = { hundred, ordinal: ordinal(c), number: c, roman: roman(c) }[ui('time.centuryStyle')] ?? c;
  return ui(key, { n });
}

/** Tidsfönstret visar enskilda år i förhistorien och på den historiska sidan av skarven (#2152). */
export function formatWindowYear(y) {
  return y <= HISTORY_FIRST + 1 ? formatYear(y) : formatCentury(y);
}

/**
 * Tidsfönstret avrundat för visning (#1191): fönstret är en andel av tidslinjen och blir därför ojämnt (38, 72, 120, cirka
 * 11 år). Raden visar ett avrundat tal, till närmaste 5 under 30 år och annars till närmaste 10 (11 → 10, 38 → 40,
 * 72 → 70, 120 → 120). Det som ritas använder fortfarande det exakta fönstret.
 */
export function roundWindow(n) {
  if (!(n > 0)) return 0;
  if (n >= 1000) return Math.round(n / 1000) * 1000; // förhistoriens glesa segment (#1088): ±11 640 blir ±12 000
  return n < 30 ? Math.max(5, Math.round(n / 5) * 5) : Math.round(n / 10) * 10;
}

/**
 * Fönstret före och efter året som avrundade tal (#1319): { before, after, same }. `same` är sant när de två sidorna blir
 * lika långa efter avrundningen; då visas fönstret med "±" som förut, annars skrivs båda sidorna i klartext.
 */
export function roundWindowSpan({ before, after }) {
  const b = roundWindow(before), a = roundWindow(after);
  return { before: b, after: a, same: b === a };
}

/** Text ur språkfilen som är en lista [en, flera] ("±1 år", "±3 år"), med {n} ersatt och eventuella andra värden i vars. */
export function pluralUi(key, n, vars = {}) {
  return String(ui(key)[n === 1 ? 0 : 1]).replace(/\{(\w+)\}/g, (m, k) => ({ n, ...vars })[k] ?? m);
}

/**
 * Raden som förklarar en vy med smalt urval (#1379): vyn Framsteg visar bara händelser som källan själv beskriver som
 * framsteg, och det är få. Antalet räknas ur datan (count = händelser med taggen), aldrig skrivet i texten. Ger '' för
 * taggar utan egen rad (Översikt har sin egen i Samtidigt, #1139) och när ingen händelse har taggen (då gäller tomläget).
 */
const TAG_VIEW_NOTE = { framsteg: 'view.progressNote' };
export function tagViewNote(tag, count) {
  const key = TAG_VIEW_NOTE[tag];
  return key && count > 0 ? pluralUi(key, count, { count }) : '';
}

/**
 * Hur långt en händelse ligger från året (hela år), med riktning (#995). Etiketten på klotet: "4 år före (1912)" för det som är
 * slut, "om 2 år (1918)" för det som börjar. Året står i parentes och formateras som vanligt (f.Kr. blir rätt).
 * Astronomiska år räknas rakt av: 1 e.Kr. minus 1 f.Kr. är 1 år, så det finns inget år 0 att räkna bort.
 */
export function formatDirection(when, year, eventYear) {
  // Hela år mellan årtalet på tidslinjen och årtalet i parentes, så att siffran alltid går att räkna efter. Spannen med månader
  // ger bråkdelar i dist (Afghanistankriget slutade 2021-08, alltså 4,3 år före 2026), men etiketten säger "5 år före (2021)".
  const n = Math.max(1, Math.abs(Math.floor(year) - eventYear));
  return pluralUi(when === 'past' ? 'time.beforeLabel' : 'time.afterLabel', n, { year: formatYear(eventYear) });
}

/**
 * Reglagets upplösning (#1320, beslut 2026-11-13): hur många år ett steg är, som en enda källa för avrundningen av året,
 * stegknapparna, piltangenterna, uppspelningens fart och det som skärmläsaren läser upp. Tusental före 10 000 f.Kr. och
 * hundratal till 3000 f.Kr., där ett steg på reglaget är hundratals år; därefter hela år. `to` är det sista året i delen.
 */
export const RESOLUTION = HUMAN_SCALE.resolution;
/** Upplösningen vid ett år: 1000, 100 eller 1. */
export const stepAt = (y, scale = HUMAN_SCALE) => scale.resolution.find(r => y <= r.to).step;

/**
 * Året avrundat till reglagets upplösning (#1320). Avrundningen görs i f.Kr.-tal, så att 100 000 f.Kr. och 7400 f.Kr. blir runda
 * i visningen: "99 001 f.Kr." eller "7413 f.Kr." låtsas en exakthet som inte finns. 3000 f.Kr. och senare lämnas orörda.
 */
export function roundToStep(y, scale = HUMAN_SCALE) {
  const step = stepAt(y, scale);
  return step === 1 ? y : 1 - Math.round(bce(y) / step) * step;
}
/** Samma som roundToStep (namnet från v6.3.0). */
export const roundPrehistoric = roundToStep;

/**
 * Ett stort avstånd i år avrundat (inför v6.3.0): från 1000 år till närmaste hundratal och från 10 000 år till närmaste tusental,
 * så att panelen inte skriver "1001 år senare" i förhistorien. Mindre avstånd är exakta, som förut.
 */
export function roundLargeOffset(n) {
  if (n >= 10000) return Math.round(n / 1000) * 1000;
  if (n >= 1000) return Math.round(n / 100) * 100;
  return n;
}

/** Samma avstånd i Samtidigt-panelen: "34 år tidigare", "21 år senare". `amount` är hela år, och i fokusläget för korta krig (fine, #204) år som bråkdel som blir dagar. */
export function formatOffset(when, amount, fine = false) {
  const n = fine ? Math.max(1, Math.round(amount * 365.25)) : roundLargeOffset(Math.max(1, Math.round(amount)));
  return pluralUi(`panel.${when === 'past' ? 'earlier' : 'later'}${fine ? 'Days' : ''}`, n, { n: groupDigits(n) }); // "5 000 år tidigare" (#1093)
}

/** Stort årtal i huvudet: [siffra, epok]. */
export function yearParts(y) {
  if (isBCE(y)) return [groupDigits(bce(y)), BCE_TXT];
  if (y < 1000) return [String(y), CE_TXT];
  return [groupDigits(y), ''];
}

/** Intervallet som text: "1914–1918", "500–400 f.Kr." eller "50 f.Kr.–50". Ger [siffror, tideräkning] för huvudet (#755). */
export function rangeParts(from, to) {
  const [n1, e1] = yearParts(from), [n2, e2] = yearParts(to);
  return e1 === e2 ? [`${n1}–${n2}`, e1] : [`${formatYear(from)}–${formatYear(to)}`, ''];
}
export const rangeText = (from, to) => rangeParts(from, to).filter(Boolean).join(' ');

/** Tolkar ett inskrivet år till astronomiskt år, eller null. "2600 f.Kr.", "44 fkr", "300 BC" och
 *  "-500" blir före vår tideräkning; "1969", "800 e.Kr." och "AD 800" efter. Utan tideräkning i texten
 *  används `defaultEra` ('ce' eller 'bce'). Det finns inget år 0 i visningen: 1 f.Kr. är 0. */
export function parseYear(text, defaultEra = 'ce') {
  // Stora år (#1085) får skrivas med mellanrum mellan grupperna: "300 000 f.Kr."
  const m = /^\s*(?:(ad|a\.d\.)\s*)?([-−–]?)\s*(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d{1,9})\s*(?:(f\.?\s*kr\.?|fkr|bc|b\.c\.|bce|e\.?\s*kr\.?|ekr|ad|a\.d\.|ce)\s*)?$/i.exec(text);
  if (!m) return null;
  const n = Number(m[3].replace(/[ \u00a0\u202f]/g, ''));
  if (n === 0) return null;
  const tag = (m[4] || '').toLowerCase().replace(/[.\s]/g, '');
  const isBc = m[2] ? true : tag ? /^(fkr|bc|bce)$/.test(tag) : m[1] ? false : defaultEra === 'bce';
  return isBc ? 1 - n : n;
}

function isValidDate(y, m, d) {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (m < 1 || m > 12) return false;
  const maxDays = [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return d >= 1 && d <= maxDays[m - 1];
}

/** Språk där snedstreck skrivs dag före månad (14/07/1789). Engelskan har inget: 07/04/1776 betyder olika dagar i Storbritannien och USA (#4612). */
const SLASH_DATE_LANGS = ['fr', 'es'];

export function parseYearInput(text, defaultEra = 'ce', now = new Date(), lang = LANG) {
  const value = String(text ?? '').trim();
  if (!value) return { type: 'invalid', year: null, date: null, error: ui('time.error.input') };
  // Ett inledande minustecken (#4265, ändrar #1075) betyder f.Kr., som besökaren menar: −2500 är 2500 f.Kr. (astronomiskt 1 − 2500 = −2499),
  // inte astronomiska −2500 (2501 f.Kr.). Minus gäller före eraknapparna. `read` säger att året tolkades, så att rutan kan visa tolkningen.
  // Minus tillsammans med f.Kr./e.Kr. i texten ("-500 f.Kr.", "AD -500") är tvetydigt och avvisas.
  if (/[-−–]/.test(value) && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const minus = /^[-−–]\s*(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d{1,9})$/.exec(value);
    if (!minus) return { type: 'invalid', year: null, date: null, error: ui(parseYear(value) != null ? 'jump.error.minusEra' : 'time.error.input') };
    const n = Number(minus[1].replace(/[ \u00a0\u202f]/g, ''));
    // −0 finns inte som år: samma som 0, alltså 1 f.Kr.
    return n === 0 ? { type: 'year', year: 0, date: null, read: 'zero' } : { type: 'year', year: 1 - n, date: null, read: 'minus' };
  }
  // Besökarens 0 är modellens astronomiska år 0, alltså 1 f.Kr. i visningen (#1075); det finns inget år 0, och rutan säger det.
  if (/^0{1,4}$/.test(value)) return { type: 'year', year: 0, date: null, read: 'zero' };
  // Stora år (#1085): sex och åtta siffror utan något annat är datum (860426, 19860426). Ett stort år skrivs med
  // mellanrum ("300 000") eller med tideräkning ("300000 f.Kr."); fem, sju och nio siffror läses som år av parseYear.

  const iso = /^\d{4}-\d{2}-\d{2}$/.exec(value);
  if (iso) {
    const [y, mo, d] = value.split('-').map(Number);
    if (!isValidDate(y, mo, d)) return { type: 'invalid', year: null, date: null, error: ui('time.error.date') };
    return { type: 'date', year: y, date: value };
  }

  // Dag.månad.år på alla språk och dag/månad/år på franska och spanska (#4612). Året skrivs med fyra siffror, som i ISO-datumet.
  const dmy = /^(\d{1,2})([./])(\d{1,2})\2(\d{4})$/.exec(value);
  if (dmy) {
    if (dmy[2] === '/' && !SLASH_DATE_LANGS.includes(lang)) return { type: 'invalid', year: null, date: null, error: ui('time.error.slashDate') };
    const d = Number(dmy[1]), mo = Number(dmy[3]), y = Number(dmy[4]);
    if (!isValidDate(y, mo, d)) return { type: 'invalid', year: null, date: null, error: ui('time.error.date') };
    return { type: 'date', year: y, date: `${dmy[4]}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}` };
  }

  const full = /^\d{8}$/.exec(value);
  if (full) {
    const y = Number(value.slice(0, 4));
    const mo = Number(value.slice(4, 6));
    const d = Number(value.slice(6, 8));
    if (!isValidDate(y, mo, d)) return { type: 'invalid', year: null, date: null, error: ui('time.error.date') };
    return { type: 'date', year: y, date: `${value.slice(0, 4)}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}` };
  }

  const short = /^\d{6}$/.exec(value);
  if (short) {
    const yy = Number(value.slice(0, 2));
    const mo = Number(value.slice(2, 4));
    const d = Number(value.slice(4, 6));
    const currentYear = now.getFullYear();
    const year = yy <= currentYear % 100 ? 2000 + yy : 1900 + yy;
    if (!isValidDate(year, mo, d)) return { type: 'invalid', year: null, date: null, error: ui('time.error.date') };
    return { type: 'date', year, date: `${year}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}` };
  }

  const year = parseYear(value, defaultEra);
  if (year != null) return { type: 'year', year, date: null };
  return { type: 'invalid', year: null, date: null, error: ui('time.error.input') };
}

const MONTHS = ui('time.months'); // januari … december på valt språk
// Engelskan behåller dag–månad–år. Intl ger språkets skiljetecken och ordning; månad och år kommer från vår modell.
const calendarDate = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});
function formatCalendarDate(year, month, day, yearText) {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day); // Date.UTC behandlar annars år 0–99 som 1900–1999
  return calendarDate.formatToParts(date).map(part => {
    if (part.type === 'month') return MONTHS[month - 1];
    if (part.type === 'year') return yearText;
    return part.value;
  }).join('');
}

/** Datum ur data ("2026-10-30") som text: "30 oktober 2026". */
export function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m && isValidDate(Number(m[1]), Number(m[2]), Number(m[3]))
    ? formatCalendarDate(Number(m[1]), Number(m[2]), Number(m[3]), m[1]) : (iso || '');
}

/**
 * Ersätter datum på formen ÅÅÅÅ-MM-DD inne i en text (till exempel kreditraden "AI-genererad med ChatGPT, 2026-10-29") med
 * språkets datumform: "29 oktober 2026". Månadsnamnen kommer ur språkfilen via formatDate; ogiltiga datum lämnas som de är (#4343).
 */
export function localizeIsoDates(text) {
  return String(text ?? '').replace(/(?<![\d-])\d{4}-\d{2}-\d{2}(?![\d-])/g, iso => formatDate(iso));
}

// EDTF:s årstidskoder (nivå 1): 21 vår, 22 sommar, 23 höst, 24 vinter. Texterna ligger i språkfilerna (time.season.*, #1473).
const SEASONS = { 21: 'spring', 22: 'summer', 23: 'autumn', 24: 'winter' };

/**
 * Datumet för ett stopp på en resa (#376): egen etikett, dagsdatum, en årstid ur edtf ("1405-23" blir "hösten 1405" på svenska,
 * "autumn 1405" på engelska) eller edtf som det står. Texterna kommer ur språkfilen (#1473), aldrig ur koden.
 * Samma funktion används av pausraden, stegknapparna och tidslinjemärkena (routeStops i lines.js).
 */
export function stopDate(place) {
  if (place.dateLabel) return t(place.dateLabel);
  if (place.date) return formatDate(place.date);
  const season = /^(-?\d{4})-(2[1-4])$/.exec(place.edtf ?? '');
  if (season) return ui(`time.season.${SEASONS[season[2]]}`, { year: formatYear(Number(season[1])) });
  return place.edtf ?? '';
}

/** Tid för en händelse enligt dess precision och EDTF-markering. */
export function formatEventTime(e) {
  const edtf = e.edtf || '';
  if (e.ongoing) return ui('time.ongoing', { start: formatYear(e.start) }); // pågående krig (#223)
  const approx = edtf.includes('~') ? ui('time.approx') : '';
  const day = /^(-?\d{4})-(\d{2})-(\d{2})$/.exec(edtf);
  if (day && e.start === e.end && isValidDate(Number(day[1]), Number(day[2]), Number(day[3]))) {
    return formatCalendarDate(Number(day[1]), Number(day[2]), Number(day[3]), formatYear(e.start));
  }
  if (edtf.endsWith('/..')) return ui('time.since', { start: formatYear(e.start) });
  if (edtf.startsWith('../')) return ui('time.until', { end: approx + formatYear(e.end) });
  if (e.start === e.end) return approx + formatYear(e.start);
  // Stora år med språkets avgränsare (#1085, #1093): "cirka 53 000–50 000 f.Kr." Före 10 000 f.Kr. avrundas ändarna som enstaka år
  // (formatYear, roundToStep), så att spannet inte ger falsk exakthet: −46050/−32050 blir 46 000–32 000 f.Kr., inte 46 051–32 051 (#2155)
  const start = e.start <= -10000 ? roundToStep(e.start) : e.start, end = e.end <= -10000 ? roundToStep(e.end) : e.end;
  // Avrundningen kan göra ändarna lika (24 049–23 951 blir 24 000–24 000, #2491): visa då ett enda år, inte ett spann
  if (start === end && isBCE(start)) return `${approx}${groupDigits(bce(start))} ${BCE_TXT}`;
  if (isBCE(start) && isBCE(end)) return `${approx}${groupDigits(bce(start))}–${groupDigits(bce(end))} ${BCE_TXT}`;
  if (isBCE(start)) return `${approx}${groupDigits(bce(start))} ${BCE_TXT}–${end} ${CE_TXT}`;
  return `${approx}${e.start}–${e.end}`;
}

/** Pågående institutioner hör hemma i panelens egen, hopfällda grupp först efter ett sekel (#508). */
export const isLongRunning = (e, year) => /\/\.\.$/.test(e.edtf ?? '') && year - e.start >= 100;

// ---------- Delar av år (#204) ----------
// I fokusläget för korta krig räknar tidslinjen i dagar. Året är då ett decimaltal: året plus den
// andel av året som har gått, så att 1 januari 1879 är 1879,0 och 2 juli 1879 ungefär 1879,5.
// Datumen läses ur händelsernas edtf (proleptisk gregoriansk kalender, astronomiska år som i datan).
export const MONTHS_SHORT = ui('time.monthsShort'); // jan … dec på valt språk
function utcMs(y, m, d) { const t = new Date(0); t.setUTCFullYear(y, m, d); return t.getTime(); } // fungerar även före år 100
const yearMs = y => [utcMs(y, 0, 1), utcMs(y + 1, 0, 1)];
function msToYear(ms) {
  const y = new Date(ms).getUTCFullYear(), [a, b] = yearMs(y);
  return y + (ms - a) / (b - a);
}
function yearToDate(yf) {
  const y = Math.floor(yf), [a, b] = yearMs(y);
  return new Date(a + (yf - y) * (b - a) + 1000); // en sekunds marginal mot avrundningsfel vid dygnsgränsen
}
const dateToYear = (y, m = 1, d = 1) => msToYear(utcMs(y, m - 1, d));
/** Avrundar ett decimalår till närmaste dagsgräns (midnatt UTC), som tidslinjen avrundar till hela år annars. */
export function roundDay(yf) {
  const y = Math.floor(yf), [a, b] = yearMs(y);
  return msToYear(Math.round((a + (yf - y) * (b - a)) / 86400000) * 86400000);
}

// En del av en EDTF-sträng: "1879-01-22", "1879-01" eller "1879", som [början, slut] i decimalår.
// Slutet är början av nästa dag, månad eller år, så att en dag täcker hela dygnet.
const EDTF_PART = /^(-?\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;
// År med fler än fyra siffror skrivs med prefixet Y i EDTF (#1085): "Y-60000" är astronomiskt år -60000, ett helt år
const EDTF_LONG = /^Y(-?\d{5,})$/;
function edtfPart(s) {
  const clean = s.replace(/[~?%]/g, '');
  const long = EDTF_LONG.exec(clean);
  if (long) { const y = Number(long[1]); return [y, y + 1]; }
  const m = EDTF_PART.exec(clean);
  if (!m) return null;
  const y = Number(m[1]), mo = m[2] && Number(m[2]), d = m[3] && Number(m[3]);
  if (d) return [dateToYear(y, mo, d), dateToYear(y, mo, d + 1)];
  if (mo) return [dateToYear(y, mo), dateToYear(y, mo + 1)];
  return [y, y + 1];
}
/** Händelsens tid som [början, slut] i decimalår, ur edtf, även år med fler än fyra siffror ("Y-60000", #1085). Går edtf
 *  inte att läsa (öppna spann) används start och slut som hela år. Används bara i fokusläget för korta krig. */
export function edtfSpan(e) {
  if (e._span) return e._span;
  const parts = (e.edtf || '').split('/').map(edtfPart);
  const ok = parts.length <= 2 && parts.every(Boolean);
  return (e._span = ok ? [parts[0][0], parts.at(-1)[1]] : [e.start, e.end + 1]);
}
/** Har edtf datum med dag i både början och slut? (till exempel "1879-01-11/1879-07-04") */
export const edtfHasDays = edtf => (edtf || '').replace(/[~?%]/g, '').split('/').every(s => /^-?\d{4}-\d{2}-\d{2}$/.test(s));

/** Datum för ett decimalår, för det stora årtalet: ["22 jan", "1879"]. */
export function dayParts(yf) {
  const d = yearToDate(yf);
  return [`${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}`, formatYear(d.getUTCFullYear())];
}
export const formatDay = yf => dayParts(yf).join(' ');

/** Månadernas början mellan två decimalår: [{ t, y, m }], m = 0 för januari. För tidslinjens skala. */
export function monthStarts(a, b) {
  const d = yearToDate(a), out = [];
  for (let y = d.getUTCFullYear(), m = d.getUTCMonth(); ; m++) {
    if (m === 12) { m = 0; y++; }
    const t = dateToYear(y, m + 1);
    if (t > b) return out;
    if (t >= a) out.push({ t, y, m });
  }
}

// ---------- Laddning ----------
// Det som syns direkt laddas vid start; det som bara behövs vid klick laddas när det behövs (#337).
// Händelserna och rikena kommer från de uppdelade filerna i data/genererat/, som tools/dela_data.py skriver ur
// data/events.json och data/empires/index.json (källfilerna är det man redigerar, docs/datamodell.md).
async function getJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Kunde inte läsa ${path} (${res.status})`);
  return res.json();
}

const isPlain = v => v != null && typeof v === 'object' && !Array.isArray(v);
/**
 * Lägger fälten i src på target, och slår ihop objekt på djupet (texter per språk, #337, #675). En fil med bara
 * engelska texter ({ title: { en } }) kan då läggas ovanpå en med svenska utan att de svenska försvinner,
 * och t() väljer språk som förut. Ett objekt ovanpå en lista ({ "2": { label: { en } } }) slås ihop med posten
 * på den platsen i listan, så att en språkfil kan översätta texter i en lista (tools/dela_data.py). Annars
 * ersätts listor (källor, berättelsens parter).
 */
export function mergeTexts(target, src) {
  for (const [k, v] of Object.entries(src)) {
    if (isPlain(v) && isPlain(target[k])) mergeTexts(target[k], v);
    else if (isPlain(v) && Array.isArray(target[k])) {
      for (const [i, part] of Object.entries(v)) {
        if (isPlain(part) && isPlain(target[k][i])) mergeTexts(target[k][i], part);
        else target[k][i] = part;
      }
    } else target[k] = v;
  }
  return target;
}

// Språkfilerna (#675): tools/dela_data.py skriver svenskan i grundfilerna och varje annat språk i en egen fil
// ovanpå (handelser-fkr.en.json …), listade i fältet translations i handelser.json. Sidan laddar bara det valda
// språket och engelska, som är reservspråket i t(). På svenska laddas inga språkfiler, eftersom varje text som
// delas upp har svenska. Kan en språkfil inte laddas visas svenskan i stället.
const TEXT_LANGS = LANG === 'sv' ? [] : [...new Set([LANG, ...FALLBACK])].filter(l => l !== 'sv');
let translations = {};
function languageFiles(file) {
  const stem = file.replace(/^.*\//, '').replace(/\.json$/, '');
  return Promise.all(TEXT_LANGS.filter(l => translations[l]?.includes(stem)).map(l =>
    getJSON(file.replace(/\.json$/, `.${l}.json`))
      .catch(err => { console.warn(`Texterna på ${l} kunde inte laddas (${file})`, err); return null; })));
}
/** Lägger språkfilernas texter (doc[key] = { id: texter }) på posterna; target(id) ger posten. */
function mergeLanguages(docs, key, target) {
  for (const doc of docs) {
    for (const [id, fields] of Object.entries(doc?.[key] ?? {})) {
      const t = target(id);
      if (t) mergeTexts(t, fields);
    }
  }
}

let DATA = null; // det loadAll() returnerade; de senare laddningarna fyller i samma objekt

export async function loadAll() {
  const [events, funfacts, land, empires, styles, discovery, imageLayers, perspektiv] = await Promise.all([
    getJSON('data/genererat/handelser.json'),
    getJSON('data/funfacts.json'),
    getJSON('data/land.json'),
    getJSON('data/genererat/riken.json'),
    getJSON('data/styles.json'),
    // Upptäcktsvyn (#101): liten fil; saknas den fungerar sidan ändå, utan upptäcktsvyn
    getJSON('data/upptackt.json').catch(err => { console.warn('Upptäcktsvyn kunde inte laddas', err); return null; }),
    getJSON('data/bildlager.json').catch(err => { console.warn('Bildlagren kunde inte laddas', err); return { layers: [] }; }),
    // "I perspektiv" (#128): liten fil; saknas den fungerar sidan ändå, utan jämförelserna
    getJSON('data/perspektiv.json').catch(err => { console.warn('Jämförelserna kunde inte laddas', err); return { perspektiv: [] }; }),
  ]);
  const byId = Object.fromEntries(events.events.map(e => [e.id, e]));
  // Språkfilerna för händelserna och rikena (#675) läggs på innan något annat räknas ut
  translations = events.translations ?? {};
  const groupsById = Object.fromEntries(empires.groups.map(g => [g.id, g]));
  const [eventLangs, empireLangs] = await Promise.all([
    languageFiles('data/genererat/handelser.json'), languageFiles('data/genererat/riken.json')]);
  mergeLanguages(eventLangs, 'events', id => byId[id]);
  mergeLanguages(empireLangs, 'groups', id => groupsById[id]);
  // Pågående (#223): end i datan är året då läget senast kontrollerades; det räknas till i år enligt datorns klocka
  // Det gäller också andra händelser som pågår, med öppet slut i edtf ("1096/..", till exempel Oxford, #229)
  for (const e of events.events) if (e.ongoing || /\/\.\.$/.test(e.edtf ?? '')) e.end = Math.max(e.end, new Date().getFullYear());
  // Krig och slag (#27): slagen pekar på sitt krig med partOf
  for (const e of events.events) if (e.kind === 'war') e._battles = [];
  for (const e of events.events) {
    const war = e.partOf && byId[e.partOf];
    if (war?._battles) { e._war = war; war._battles.push(e); }
  }
  for (const e of events.events) e._battles?.sort((a, b) => a.start - b.start || (a.edtf < b.edtf ? -1 : 1));
  // Krig och riken (#76): kriget anger rikena i empires (grupp-id i empires/index.json). Slagen ärver dem via
  // partOf (e._war._empires). Varje rike får sina krig i tidsordning i g._wars.
  for (const g of empires.groups) g._wars = [];
  for (const e of events.events) {
    if (e.kind !== 'war' || !Array.isArray(e.empires)) continue;
    e._empires = e.empires.map(id => groupsById[id]).filter(Boolean);
    for (const g of e._empires) g._wars.push(e);
  }
  for (const g of empires.groups) g._wars.sort((a, b) => a.start - b.start || a.end - b.end);
  // Hela jorden (#3386): globala händelser har ingen plats och hålls utanför events, som allt som ritar en punkt läser.
  // De finns i byId (faktarutan, sökningen, teman) och i globalEvents, som rutan Hela jorden visar (js/ui/global-box.js).
  const { local, global } = splitGlobal(events.events);
  DATA = {
    events: local, globalEvents: global, byId, funfacts: funfacts.funfacts, perspektiv: perspektiv.perspektiv ?? [], land,
    // Källregistret laddas vid första klick (loadSources); sources och srcById fylls i då, i samma objekt och lista
    sources: [], srcById: {},
    // Händelsernas långa fält (sammanfattning, källor, bild, berättelse) ligger per period (loadEventDetails)
    periods: events.periods.map(p => ({ ...p, from: p.from ?? -Infinity })).sort((a, b) => a.from - b.from),
    // Rikena ligger i en fil per rike (R1): indexet vid start, själva gränserna med loadEmpire(), faktarutorna med loadEmpireFacts()
    empireGroups: empires.groups, polities: empires.groups.flatMap(g => g.polities.map(p => ({ ...p, group: g.id }))),
    // Dagens gränser laddas när lagret slås på (loadBorders)
    borders: null, orbits: null, styles, discovery, imageLayers,
  };
  return DATA;
}

/** Tidsresenärens regler och resmål (#472), bara när spelet öppnas. */
export const loadResa = () => getJSON('data/resa.json');
export const loadResaLjud = () => getJSON('data/resa-ljud.json').then(doc => doc.klipp ?? []);
/** Ljudklippen till språkvyn (#5558), per språk i data/sprak.json (fältet sprak). */
export const loadSprakLjud = () => getJSON('data/resa-ljud.json').then(doc => doc.sprakvyn ?? []);
export const loadQuotes = () => getJSON('data/citat.json').then(doc => doc.citat ?? []);

/** Källregistret (data/sources.json), första gången en faktaruta, Om källorna eller en källrad behöver det. */
let sourcesPromise = null;
export const sourcesReady = () => !!DATA?.sourcesLoaded;
export function loadSources() {
  sourcesPromise ??= getJSON('data/sources.json').then(doc => {
    // Källtitlar som står på svenska i data/sources.json översätts i data/ui/ (nyckeln source.title.<id>, #5283): datamodellen är oförändrad
    for (const src of doc.sources) if (hasUi(`source.title.${src.id}`)) src.title = ui(`source.title.${src.id}`);
    DATA.sources.push(...doc.sources);
    Object.assign(DATA.srcById, Object.fromEntries(doc.sources.map(s => [s.id, s])));
    DATA.sourcesLoaded = true;
    return DATA.srcById;
  }).catch(err => { sourcesPromise = null; throw err; });
  return sourcesPromise;
}

/**
 * Epokerna (#845, #965): indelningarna i data/perioder.json (Lgr22 och Nordens forntid) som snabbknappar i intervallformuläret.
 * Laddas första gången formuläret öppnas, inte vid start. Går filen inte att ladda blir listan tom och knapparna uteblir;
 * formuläret med årsfälten fungerar ändå.
 */
let perioderPromise = null;
export function loadPerioder() {
  perioderPromise ??= getJSON('data/perioder.json').then(doc => doc.divisions ?? []).catch(err => {
    console.warn('Epokerna kunde inte laddas', err);
    return [];
  });
  return perioderPromise;
}

/**
 * Teman (data/teman.json, #398): namngivna urval av befintliga händelser som Fokus följer. Laddas första gången
 * Fokusmenyn öppnas eller ett tema i adressen börjar. Bara teman som är kontrollerade (inte draft) behålls, och en
 * fil som saknas eller inte går att läsa ger en tom lista; sidan fungerar ändå.
 */
/**
 * Platser (#579): kurerade kort om platsers historia, med dagens gräns som kontur. Laddas första gången Fokusmenyn öppnas
 * eller en plats i adressen börjar. Sidan läser listan data/genererat/platser.json (#4255, beslut 2026-12-20), som
 * tools/dela_platser.py skriver ur källfilen data/platser.json: utan gränsens geometri, men med platsens ruta och händelser
 * uträknade (js/place-geo.js). Gränsen laddas per plats med loadBoundary. Bara kontrollerade platser (inte draft) behålls; en
 * fil som saknas eller inte går att läsa ger en tom lista.
 */
/** Platslistan som sidan laddar (#4255); källfilen data/platser.json läses bara av verktygen och proven. */
export const PLACES_LIST = 'data/genererat/platser.json';
let placesPromise = null, placesList = [], placesStatus = 'idle';
export const placesLoadStatus = () => placesStatus;
export function loadPlaces({ retry = false } = {}) {
  if (retry && placesStatus === 'error') placesPromise = null;
  if (!placesPromise) {
    placesStatus = 'loading';
    placesPromise = getJSON(PLACES_LIST).then(doc => {
      if (!Array.isArray(doc?.places)) throw new Error(`Ogiltig lista i ${PLACES_LIST}`);
      return doc.places.filter(p => p && typeof p.id === 'string' && hasBoundary(p) && isVisibleReview(p.review));
    }).then(linkIncludeEvents).then(list => { // #2333
      placesStatus = 'ready';
      placesList = list;
      return list;
    }).catch(err => {
      placesStatus = 'error';
      console.warn('Platser kunde inte laddas', err);
      return [];
    });
  }
  return placesPromise;
}
/** Platserna som redan har laddats (tom lista före loadPlaces). Regionvyn öppnas från ett platskort, så då finns de (#1674). */
export const loadedPlaces = () => placesList;

/**
 * Platsens gräns (data/platser/gransen/<id>.json, #4255): läggs på platsen som `boundary.geometry` första gången den behövs (platsen
 * följs, ett turssteg visar den, regionvyn öppnas, konturerna syns inzoomat eller ett tryck på kartan prövas). En gång per plats.
 * Samma felhantering som loadOrtnamn: en fil som saknas eller inte går att läsa ger null och en varning, och nästa gång försöker
 * den igen. Ger platsen när gränsen finns, annars null. En plats som redan har sin gräns (källfilen, proven) ges direkt.
 */
const boundaryPromises = new Map();
export function loadBoundary(place) {
  if (!place) return Promise.resolve(null);
  if (place.boundary?.geometry) return Promise.resolve(place);
  const id = place.id;
  if (!/^[a-z0-9-]+$/.test(String(id)) || !place.bbox) return Promise.resolve(null);
  if (!boundaryPromises.has(id)) {
    boundaryPromises.set(id, getJSON(`data/platser/gransen/${id}.json`).then(doc => (doc?.place === id && doc.geometry ? doc.geometry : null)).catch(err => {
      console.warn('Platsens gräns kunde inte laddas', err);
      boundaryPromises.delete(id); // ett tillfälligt nätfel: nästa gång försöker den igen
      return null;
    }));
  }
  return boundaryPromises.get(id).then(geometry => {
    if (!geometry) return null;
    if (!place.boundary?.geometry) place.boundary = { ...place.boundary, geometry };
    return place;
  });
}
/** Gränserna för flera platser; ger dem vars gräns finns. */
export const loadBoundaries = places => Promise.all(places.map(loadBoundary)).then(list => list.filter(Boolean));
/**
 * Platsen och det som ritas med den (#4255): för ett landskap också syskonlandskapens gränser (`_siblings`, grannarnas linjer i platsens
 * karta, #2698). Ger platsen när dess egen gräns finns, annars null; ett syskon som inte gick att ladda ritas bara inte.
 */
export function loadPlaceBoundary(place) {
  return Promise.all([loadBoundary(place), ...(place?._siblings ?? []).map(loadBoundary)]).then(([own]) => own);
}

/**
 * Ortnamn för regionvyn (data/ortnamn/<plats>.json, #1643, #1642): orter, grannländer och hav runt en plats, skrivna av
 * tools/ortnamn.py ur Natural Earth. Laddas först när regionvyn öppnas för platsen, en gång per plats. En fil som saknas eller inte
 * går att läsa ger null; regionvyn fungerar ändå, utan namn.
 */
const ortnamnPromises = new Map();
export function loadOrtnamn(id) {
  if (!/^[a-z0-9-]+$/.test(String(id))) return Promise.resolve(null);
  if (!ortnamnPromises.has(id)) {
    ortnamnPromises.set(id, getJSON(`data/ortnamn/${id}.json`).then(doc => (doc?.place === id ? doc : null)).catch(err => {
      console.warn('Ortnamnen kunde inte laddas', err);
      ortnamnPromises.delete(id); // ett tillfälligt nätfel: nästa gång vyn öppnas försöker den igen
      return null;
    }));
  }
  return ortnamnPromises.get(id);
}

let themesPromise = null;
export function loadThemes() {
  themesPromise ??= getJSON('data/teman.json').then(doc => (Array.isArray(doc?.themes) ? doc.themes : [])
    .filter(th => th && typeof th.id === 'string' && Array.isArray(th.events) && isVisibleReview(th.review))).catch(err => {
    console.warn('Teman kunde inte laddas', err);
    return [];
  });
  return themesPromise;
}

/**
 * Människoarterna (data/arter.json, #3721) för temat Människoarter (#3722). Bara de som är kontrollerade (inte draft) behålls.
 * Filen hämtas första gången temat eller menyn behöver den; ett fel ger en tom lista, så att temat bara inte visas.
 */
let speciesDocPromise = null;
function loadSpeciesDoc() {
  speciesDocPromise ??= getJSON('data/arter.json').catch(err => {
    console.warn('Arterna kunde inte laddas', err);
    return null;
  });
  return speciesDocPromise;
}
export function loadSpecies() {
  return loadSpeciesDoc().then(doc => (Array.isArray(doc?.species) ? doc.species : [])
    .filter(s => s && typeof s.id === 'string' && isVisibleReview(s.review)));
}
/** Nutida referensen för kroppskonturerna i artjämförelsen (#3725): medellängd för vuxna, med källa. Saknas den ritas inga konturer. */
export function loadSpeciesReference() {
  return loadSpeciesDoc().then(doc => {
    const r = doc?.reference, h = r?.height;
    return h && [h.women, h.men, h.drawn].every(v => Number.isFinite(v) && v > 0) ? r : null;
  });
}

/**
 * Missuppfattningarna (data/missuppfattningar.json, #838), första gången en faktaruta visas. Bara de som är
 * kontrollerade (inte draft) behålls. En post hör till faktarutan för varje händelse i sitt fält events;
 * poster utan händelse visas inte än.
 */
let misconceptionsPromise = null;
export const misconceptionsReady = () => !!DATA?.misconceptionsLoaded;
export function loadMisconceptions() {
  misconceptionsPromise ??= getJSON('data/missuppfattningar.json').then(doc => {
    DATA.misconceptions = (doc.misconceptions ?? []).filter(m => isVisibleReview(m.review));
    DATA.misconceptionsLoaded = true;
  }).catch(err => {
    // Går filen inte att ladda räknas den som färdig med en tom lista: ingen ny laddning vid varje omritning,
    // och felet loggas en gång. Faktarutan ritas ändå med händelsens egen källrad.
    console.warn('Missuppfattningarna kunde inte laddas', err);
    DATA.misconceptions = [];
    DATA.misconceptionsLoaded = true;
  });
  return misconceptionsPromise;
}
/** Quizets frågor om tid (data/quiz.json, #846), första gången quizet öppnas. Går filen inte att läsa blir listan tom. */
let quizPostsPromise = null;
export function loadQuizPosts() {
  // quizExclude är händelserna som aldrig används i quizet (#4981). Utan filen är den null, och då ställs inga frågor; nästa anrop försöker igen
  quizPostsPromise ??= getJSON('data/quiz.json').then(doc => { DATA.quizPosts = doc.questions ?? []; DATA.quizExclude = doc.exclude ?? []; })
    .catch(err => { console.warn('Quizets data kunde inte laddas', err); DATA.quizPosts = []; DATA.quizExclude = null; quizPostsPromise = null; });
  return quizPostsPromise;
}
// Allmänbildningsquizets konstfrågor (#1126): laddas när en nivå väljs (js/ui/allmanbildning.js); misslyckas den försöker nästa anrop igen
let artQuestionsPromise = null;
export function loadArtQuestions() {
  artQuestionsPromise ??= getJSON('data/allmanbildning/konst.json').then(doc => doc.questions ?? [])
    .catch(err => { artQuestionsPromise = null; throw err; });
  return artQuestionsPromise;
}
/** Missuppfattningarna som hör till en händelse (tom lista innan de har laddats). */
export const misconceptionsFor = id => (DATA?.misconceptions ?? []).filter(m => m.events?.includes(id));

/** Perioden en händelse hör till efter sitt startår (samma regel som period_of i tools/dela_data.py). */
function periodOf(e) {
  let p = DATA.periods[0];
  for (const q of DATA.periods) if (e.start >= q.from) p = q;
  return p;
}
const periodFiles = new Map();
function loadPeriod(p) {
  if (!periodFiles.has(p.id)) {
    periodFiles.set(p.id, Promise.all([getJSON(p.file), languageFiles(p.file)]).then(([doc, langs]) => {
      for (const [id, fields] of Object.entries(doc.events)) if (DATA.byId[id]) mergeTexts(DATA.byId[id], fields);
      mergeLanguages(langs, 'events', id => DATA.byId[id]);
      // Alla händelser i perioden räknas som klara, också en som saknas i filen, så att ingen väntar i en evig loop
      for (const e of [...DATA.events, ...DATA.globalEvents]) if (periodOf(e) === p) e._full = true;
    }).catch(err => { periodFiles.delete(p.id); throw err; }));
  }
  return periodFiles.get(p.id);
}
/**
 * Händelsernas långa fält (summary, note, story, image, sources, wikidata, evidence) för de här händelserna. Filerna per
 * period laddas en gång; händelserna får fälten i samma objekt och _full = true. Ger ett löfte.
 */
export function loadEventDetails(events) {
  const ps = new Set(events.filter(e => e && !e._full).map(periodOf));
  return Promise.all([...ps].map(loadPeriod));
}
/** Alla perioder (Om källorna räknar källor för alla händelser). Fun facts ärver då källorna från sina händelser. */
export function loadAllEventDetails() {
  return Promise.all(DATA.periods.map(loadPeriod)).then(() => {
    // Fun facts ärver källorna från sina händelser (källa krävs för båda leden).
    for (const f of DATA.funfacts) f.sources = [...new Set(f.events.flatMap(id => DATA.byId[id]?.sources ?? []))];
  });
}
/**
 * Det som saknas för att visa de här händelserna i en faktaruta: deras långa fält och källregistret.
 * Ger null om allt redan finns (då kan anroparen rita klart direkt), annars ett löfte.
 */
export function needDetails(events = [], { sources = true, misconceptions = false } = {}) {
  const missing = events.some(e => e && !e._full);
  const needMisc = misconceptions && !misconceptionsReady();
  if (!missing && !needMisc && (!sources || sourcesReady())) return null;
  return Promise.all([missing ? loadEventDetails(events) : null, sources ? loadSources() : null,
    // loadMisconceptions misslyckas aldrig: faktarutan ritas även om filen inte kan laddas
    needMisc ? loadMisconceptions() : null]);
}

/** Rikenas faktarutor (data/genererat/riken-fakta.json): fyller i facts i varje grupp som har hasFacts. */
let empireFactsPromise = null;
export function loadEmpireFacts() {
  const file = 'data/genererat/riken-fakta.json';
  empireFactsPromise ??= Promise.all([getJSON(file), languageFiles(file)]).then(([doc, langs]) => {
    for (const g of DATA.empireGroups) if (doc.facts[g.id]) g.facts = doc.facts[g.id];
    mergeLanguages(langs, 'facts', id => DATA.empireGroups.find(g => g.id === id)?.facts);
  }).catch(err => { empireFactsPromise = null; throw err; });
  return empireFactsPromise;
}

/** Dagens gränser (data/borders.json), när lagret slås på eller Om källorna öppnas. */
let bordersPromise = null;
export function loadBorders() {
  bordersPromise ??= getJSON('data/borders.json').then(doc => (DATA.borders = doc))
    .catch(err => { bordersPromise = null; throw err; });
  return bordersPromise;
}

/** Människans spridning (data/spridning.json, #1094) och källregistret, när lagret slås på. */
let spreadPromise = null;
export function loadSpread() {
  spreadPromise ??= Promise.all([getJSON('data/spridning.json'), loadSources()]).then(([doc]) => doc)
    .catch(err => { spreadPromise = null; throw err; });
  return spreadPromise;
}

/** Schematiska banor runt jorden (data/rymd-banor.json, #3742) och källregistret, när lagret slås på eller Om källorna öppnas. */
let orbitsPromise = null, orbitDocPromise = null;
/** Bara bandatan, utan källregistret: rymdobjekten i rörelse (#4670) hämtar den direkt efter starten. */
export function loadOrbitObjects() {
  orbitDocPromise ??= getJSON('data/rymd-banor.json').catch(err => { orbitDocPromise = null; throw err; });
  return orbitDocPromise;
}
export function loadOrbits() {
  orbitsPromise ??= Promise.all([loadOrbitObjects(), loadSources()]).then(([doc]) => (DATA.orbits = doc))
    .catch(err => { orbitsPromise = null; throw err; });
  return orbitsPromise;
}

/**
 * Rymden (data/rymd.json, #1527): platser på andra himlakroppar. Filen är liten och laddas efter starten, så att knappen
 * Visa på månen kan visas i faktarutan; själva månkartan (bilden) laddas först när månvyn öppnas. Saknas filen, eller
 * går den inte att läsa, finns ingen post och ingen knapp (DATA.space blir { maps: {}, items: [] }).
 */
let spacePromise = null;
export function loadSpace() {
  spacePromise ??= getJSON('data/rymd.json').catch(err => { console.warn(err.message); return { maps: {}, items: [] }; })
    .then(doc => (DATA.space = doc));
  return spacePromise;
}
/**
 * Ögonblick (data/moments.json, #2605): händelser som har ett kort sken på kartan som besökaren själv startar. Filen är liten
 * och laddas efter starten. Saknas den eller går den inte att läsa finns inga ögonblick och ingen knapp ({ moments: [] }).
 */
let momentsPromise = null;
export function loadMoments() {
  momentsPromise ??= getJSON('data/moments.json').catch(err => { console.warn(err.message); return { moments: [] }; })
    .then(doc => (DATA.moments = doc));
  return momentsPromise;
}
/** En animations mätvärden (data/animationer/, fältet track i moments.json, #4739). Hämtas när animationen spelas; går det fel går det att försöka igen. */
export const loadTrack = path => getJSON(path);

/**
 * Händelsens post för en himlakropp (#1527), eller null. Bara poster som inte är utkast visas, som för händelserna. Utan body
 * (Mars, #3738) är det händelsens första synliga post på vilken himlakropp som helst.
 */
export function spaceFor(eventId, body = null) {
  const item = DATA.space?.items?.find(x => x.eventId === eventId && (!body || x.body === body) && (settings.showDrafts || x.review !== 'draft'));
  return item ?? null;
}
/**
 * Gränssnittsnyckeln för en himlakropp (#3738): månens nycklar har sina gamla namn (space.show), de andra kropparna samma namn med
 * kroppens namn efter (space.showMars). Måste finnas på alla fem språken, som övrig gränssnittstext.
 */
export const spaceKey = (base, body) => (!body || body === 'moon' ? base : `${base}${body.charAt(0).toUpperCase()}${body.slice(1)}`);

/** Allt som Om källorna räknar med: källregistret, alla händelsers källor och bilder, rikenas faktarutor och gränserna, och rymden (#1527). */
export function loadForSources() {
  return Promise.all([loadSources(), loadAllEventDetails(), loadEmpireFacts(), loadBorders(), loadSpace(), loadOrbits()]);
}

/** Ett rikes gränser (data/empires/<grupp>.json), laddas första gången riket behövs.
 *  Ett försvunnet land utan gräns i Cliopatria har ingen fil, bara en punkt (vanished.point, #72). */
const empireFiles = new Map();
/**
 * Fast medaljplats (#1189): labelAt i gruppen ersätter label-punkten för de perioder som ligger helt inom
 * from–to, när den största delen av ytan ger fel bild (Danmark på Grönland). at: null betyder ingen medalj
 * och inget namn de åren, när källans yta inte innehåller landet självt (Norge 1941–1944 är bara Jan Mayen).
 */
function applyLabelAt(group, polities) {
  for (const r of group.labelAt ?? []) {
    const polity = polities.find(p => p.id === r.polity);
    for (const period of polity?.periods ?? []) {
      if (period.start >= r.from && period.end <= r.to) period.label = Array.isArray(r.at) ? r.at : null;
    }
  }
  return polities;
}

export function loadEmpire(group) {
  // En fil som inte gick att läsa sparas inte: nästa försök hämtar den igen (Försök igen, #5050)
  if (!empireFiles.has(group.id)) empireFiles.set(group.id, group.file ? getJSON(group.file).then(d => applyLabelAt(group, d.polities)).catch(err => { empireFiles.delete(group.id); throw err; }) : Promise.resolve([]));
  return empireFiles.get(group.id);
}

/**
 * Vägar och resor (#38): data/routes/index.json listar filerna (files), och varje fil har { routes: [...] }.
 * Filerna laddas efter starten, så att sidan inte väntar på dem. En fil som saknas eller inte går att läsa
 * hoppas över med en varning, och saknas index.json blir det inga vägar; sidan fungerar ändå.
 * En post i files är en sökväg från repots rot ("data/routes/columbus.json") eller ett filnamn i data/routes/.
 */
let routesPromise = null;
export function loadRoutes() {
  routesPromise ??= getJSON('data/routes/index.json').then(async index => {
    const paths = (index.files ?? []).map(f => typeof f === 'string' ? f : f?.file).filter(Boolean)
      .map(f => f.includes('/') ? f : `data/routes/${f}`);
    const files = await Promise.allSettled(paths.map(getJSON));
    return files.flatMap((r, i) => {
      if (r.status === 'fulfilled' && Array.isArray(r.value?.routes)) return r.value.routes;
      console.warn(`Vägarna i ${paths[i]} kunde inte läsas`, r.reason ?? '');
      return [];
    });
  }).catch(err => { console.warn('Vägar och resor kunde inte laddas', err); return []; });
  return routesPromise;
}

/** Religionsdatan är stor och laddas först när religionslagret slås på. */
let religionsPromise = null;
export function loadReligions() {
  religionsPromise ??= getJSON('data/religions.json');
  return religionsPromise;
}

/**
 * Varje rikes gräns i religionslagret (#194), för klickrutan. Filen laddas först vid det
 * första klicket på ett religionsområde, så att startladdningen inte blir tyngre.
 */
let religionPolitiesPromise = null;
export function loadReligionPolities() {
  religionPolitiesPromise ??= getJSON('data/religions-polities.json').catch(err => { religionPolitiesPromise = null; throw err; });
  return religionPolitiesPromise;
}

/**
 * Religionens symbol (#271): fältet symbol i religions.json är namnet på en egen teckning i img/icons/.
 * symbolUrl ger sökvägen (null om symbol saknas), symbolImg en <img> som står bredvid färgen i menyer och rutor.
 * Symbolen är dekor bredvid namnet, så alt är tomt.
 */
export const symbolUrl = r => /^[\w-]+$/.test(r?.symbol ?? '') ? `img/icons/${r.symbol}.svg` : null;
export const symbolImg = (r, cls = 'rel-sym') => symbolUrl(r) ? `<img class="${cls}" src="${symbolUrl(r)}" alt="" width="16" height="16">` : '';
export const flagUrl = r => /^[\w-]+$/.test(r?.file ?? '') ? `img/flags/${r.file}.svg` : null;
export const flagImg = (r, cls = 'rel-sym') => flagUrl(r) ? `<img class="${cls}" src="${flagUrl(r)}" alt="" width="16" height="16">` : '';
