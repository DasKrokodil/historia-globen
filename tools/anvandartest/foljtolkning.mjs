// Tolkningen av mätdata för "följ en plats och spela" (#3577, uppföljning av #3557). Rena funktioner utan webbläsare: de får mätvärden
// (foljmatt.mjs, foljflode.mjs) och ger problemkoder, pausar och en markdowntabell. Provas i tests/foljtolkning.test.mjs.
// Mätningen själv (Playwright) ligger i kollisionskarta.mjs och stangmatning.mjs.

/** Gränser. De är mätvärden att jämföra mot, inga beslut: de står i underlaget docs/ux-review/2026-12-13-folj-plats-spela.md (5.2, punkt 6). */
export const GRANS = {
  friKartaStaendeProcent: 40, // underlaget 5.2 punkt 6: fri karta minst 40 % av höjden i Följ plats pausad på 393 × 660
  friYtaLiggandeProcent: 15, // mätt på main efter #3564 (852 × 340): 18 % (Småland) och 30 % (Kazakstan) fri yta; under 15 % är en försämring
  maxLager: 6, // sju lager var läget som anmäldes i #3557; sex eller färre är målet
  holdS: 6, // pausen ska stå kvar minst så här länge utan att man rör något (underlaget 3.4: tid att läsa, 6 s)
};

/** Problemkoder för Följ-läget, i den ordning de visas. */
export const FOLJ_PROBLEM = {
  'ej-nadd': 'läget gick inte att nå (följa platsen, trycka Spela eller vänta in pausen)',
  'lite-karta': 'för lite karta kvar: stående under 40 % av höjden, liggande under 15 % av ytan',
  'manga-lager': 'sju eller fler lager (rutor) över kartan',
  'klippt-i-sidled': 'något går över skärmkanten (klipps) eller sidan flödar i sidled',
  'avkortad-text': 'text i följarket, pausen eller etiketten kortas av med ellips',
  'paus-utanfor-arket': 'pausen ligger inte i följarket (stående telefon) eller händelsekortet (liggande telefon)',
  'paus-osynlig': 'pausen syns inte för ögat (telefon)',
  'fortsatt-litet': 'Fortsätt är under minsta träffyta',
  'fortsatt-tackt': 'något ligger över Fortsätt',
  'fortsatt-utanfor': 'Fortsätt ligger delvis utanför skärmen',
  'paus-gick-vidare': 'pausen gick vidare av sig själv inom sex sekunder',
  'spelar-bakom-meny': 'spelningen gick vidare medan Meny var öppen',
  'stegrad-synlig': 'stegknapparna (−100 … +100) syns medan en plats följs',
  'hjalp-oppen': 'hjälptexten står öppen medan man spelar',
};

/** Är skärmen en telefon i stående eller liggande? (samma brytpunkter som följarket #3564: högst 760 px bred, eller högst 480 px hög i liggande) */
export function skarmtyp(vy) {
  const bredd = vy.bredd, hojd = vy.hojd;
  if (bredd <= 760 && bredd < hojd) return 'telefon-staende';
  if (hojd <= 480 && bredd > hojd) return 'telefon-liggande';
  return 'bred';
}

/**
 * Tolkar en mätning. `f` = { m: matFolj(), hold: holdTest()|null, meny: menyTest()|null, kontroll: { gickVidare }|null }, `ctx` = { pekenhet }.
 * Ett fält som är null betyder "inte mätt" och ger inget problem. `kontroll.gickVidare` säger att Fortsätt flyttade spelningen när Meny
 * inte var öppen: bara då säger Meny-provet något.
 */
export function tolkaFolj(f, { pekenhet }) {
  if (!f || !f.m || !f.m.paus?.synlig) return ['ej-nadd'];
  const m = f.m;
  const typ = skarmtyp(m);
  const telefon = typ !== 'bred';
  const p = [];
  if (typ === 'telefon-staende' && m.friKartaProcent != null && m.friKartaProcent < GRANS.friKartaStaendeProcent) p.push('lite-karta');
  else if (typ === 'telefon-liggande' && m.friYtaProcent < GRANS.friYtaLiggandeProcent) p.push('lite-karta');
  if (telefon && m.antalLager > GRANS.maxLager) p.push('manga-lager');
  if (m.horisontellScroll || (m.utanfor || []).length) p.push('klippt-i-sidled');
  if ((m.avkortad || []).some((a) => !['platskort', 'visste-du'].includes(a.lager))) p.push('avkortad-text');
  if (m.foljerPlats && telefon) {
    const ok = typ === 'telefon-staende' ? m.paus.iFoljarket : m.paus.iKortet || m.paus.iFoljarket;
    if (!ok) p.push('paus-utanfor-arket');
    if (!m.paus.synsForOgat) p.push('paus-osynlig');
  }
  const t = pekenhet ? 44 : 24;
  if (m.fortsatt) {
    if (Math.min(m.fortsatt.w, m.fortsatt.h) < t - 0.5) p.push('fortsatt-litet');
    if (m.fortsatt.tackt) p.push('fortsatt-tackt');
    if (!m.fortsatt.inne) p.push('fortsatt-utanfor');
  }
  if (m.foljerPlats && m.stegknappar > 0) p.push('stegrad-synlig');
  if (m.hjalpOppen === true) p.push('hjalp-oppen');
  if (f.hold && !f.hold.kvar && f.hold.gickVidareEfterS != null && f.hold.gickVidareEfterS < GRANS.holdS) p.push('paus-gick-vidare');
  if (f.meny && f.meny.spelarVidare && f.kontroll?.gickVidare !== false) p.push('spelar-bakom-meny');
  return p;
}

/**
 * Gör pausloggen (installeraPauslogg i foljmatt.mjs: en rad när pausrutan, texten, året eller föräldern ändras) till en lista pauser:
 * `{ startS, langdS, text, ar, forald, pagar }`. `slutT` är tiden (ms) då loggen lästes: en paus som då fortfarande syns har `pagar` sant
 * och längden fram till `slutT`. Tider räknas från sidans laddning.
 */
export function sammanfattaPauser(logg, slutT) {
  const ut = [];
  let nu = null;
  for (const e of logg || []) {
    if (e.synlig && !nu) nu = { startT: e.t, text: e.text, ar: e.ar, forald: e.forald };
    else if (e.synlig && nu) { if (e.text && !nu.text) nu.text = e.text; } // texten kan skrivas en tiondel efter att rutan visats
    else if (!e.synlig && nu) { ut.push({ startS: nu.startT / 1000, langdS: (e.t - nu.startT) / 1000, text: nu.text, ar: nu.ar, forald: nu.forald, pagar: false }); nu = null; }
  }
  if (nu) ut.push({ startS: nu.startT / 1000, langdS: Math.max(0, (slutT ?? nu.startT) - nu.startT) / 1000, text: nu.text, ar: nu.ar, forald: nu.forald, pagar: true });
  return ut.map((x) => ({ ...x, startS: Math.round(x.startS * 10) / 10, langdS: Math.round(x.langdS * 10) / 10 }));
}

const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const ja = (v) => (v == null ? '–' : v ? 'ja' : 'nej');

/** Markdowntabell för mätningarna av Följ-läget. `rader`: { enhet, lage, folj: { m, hold, meny, kontroll }, problem }. */
export function foljRapportMarkdown(rader) {
  const ut = ['| Enhet | Läge | Lager | Fri karta | Fri yta | Pausen ligger | Syns för ögat | Fortsätt | Över kanten / avkortat | Står kvar 6 s | Meny stoppar spelet | Problem |', '|---|---|---|---|---|---|---|---|---|---|---|---|'];
  for (const r of rader) {
    const f = r.folj;
    if (!f || !f.m) { ut.push(`| ${cell(r.enhet)} | ${cell(r.lage)} | ej nådd | | | | | | | | | ${cell((r.problem || ['ej-nadd']).join(', '))} |`); continue; }
    const m = f.m;
    const fri = m.friKartaPx == null ? '–' : `${m.friKartaPx} px (${m.friKartaProcent} %)`;
    const plats = m.paus.iFoljarket ? 'följarket' : m.paus.iKortet && !m.paus.synlig ? 'kortet' : m.paus.forald ? `${m.paus.forald}${m.paus.iKortet ? ' + kortet' : ''}` : '–';
    const fort = m.fortsatt ? `${Math.round(m.fortsatt.w)}×${Math.round(m.fortsatt.h)}${m.fortsatt.tackt ? ' TÄCKT' : ''}` : '–';
    const kant = `${(m.utanfor || []).length} / ${(m.avkortad || []).length}`;
    const hall = f.hold ? (f.hold.kvar ? `ja (${f.hold.sek} s)` : `NEJ (gick vidare efter ${f.hold.gickVidareEfterS} s)`) : '–';
    const meny = f.meny ? (f.meny.spelarVidare ? 'NEJ (spelade vidare)' : 'ja') : 'ej mätt (Meny syns inte)';
    ut.push(`| ${cell(r.enhet)} | ${cell(r.lage)} | ${m.antalLager} | ${fri} | ${m.friYtaProcent} % | ${cell(plats)} | ${ja(m.paus.synsForOgat)} | ${fort} | ${kant} | ${hall} | ${meny} | ${cell((r.problem || []).join(', ') || '–')} |`);
  }
  return ut.join('\n');
}

/** Förklaring av problemkoderna för rapporten. */
export function foljProblemLista() {
  return Object.entries(FOLJ_PROBLEM).map(([k, t]) => `- \`${k}\`: ${t}`).join('\n');
}
