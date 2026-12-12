// Tolkningen av mätdata i stängmätningen (tools/anvandartest/stangmatning.mjs, #3489 del 2).
// Rena funktioner utan webbläsare: de får mätvärden och ger problemkoder, räknare och en markdownrapport.
// Provas i tests/stangmatning.test.mjs. Mätningen själv (Playwright) ligger i stangmatning.mjs.

/** Minsta träffyta i px: 44 på pekenhet (WCAG 2.5.5, projektets mål), 24 med mus (WCAG 2.5.8). */
export const TROSKEL = { pekenhet: 44, mus: 24 };
export const tryckTroskel = (pekenhet) => (pekenhet ? TROSKEL.pekenhet : TROSKEL.mus);

/** Problemkoder, i den ordning de visas, med kort text på svenska. */
export const PROBLEM = {
  'ej-nadd': 'ytan gick inte att öppna i mätningen',
  'saknar-stangsatt': 'inget synligt kryss eller stängknapp',
  'stangsatt-litet': 'stängsättet (kryss, stängknapp eller öppnarknapp) är under minsta träffyta',
  'stangsatt-tackt': 'något ligger över stängknappen',
  'stangsatt-utanfor': 'stängknappen är utanför skärmen eller dold',
  'primar-tackt': 'något ligger över ytans första kontroll',
  'kryss-stanger-inte': 'ett klick på krysset stänger inte ytan',
  'esc-stanger-inte': 'Escape stänger inte ytan',
  'utanfor-avviker': 'tryck utanför gör inte det som förväntas',
  'fokus-oppning': 'fokus hamnar inte i ytan eller på dess knapp när den öppnas',
  'fokus-stangning': 'fokus går inte tillbaka till knappen som öppnade ytan',
  'oppnare-ej-markerad': 'öppnarknappen visar inte att ytan är öppen (aria-expanded)',
  'flera-oppna': 'fler än en yta i registret är öppen samtidigt',
  'texttung': 'mycket synlig text i ytan',
};

/** Över så här många synliga tecken räknas en yta som texttung (en mobil skärm rymmer ungefär 1 200 tecken text). */
export const TEXTTUNG_GRANS = 1500;

/**
 * Tolkar mätningen av en yta på en enhet. `m` är ett objekt med fälten som stangmatning.mjs fyller i
 * (se `nyYta` nedan); `ctx` är `{ pekenhet }`. Ger en lista med problemkoder (nycklar i PROBLEM).
 * Ett fält som är null/undefined betyder "inte mätt" och ger inget problem.
 */
export function tolkaYta(m, { pekenhet }) {
  if (!m.nadd) return ['ej-nadd'];
  const p = [];
  const s = m.stangsatt;
  if (!s || s.typ === 'saknas') p.push('saknar-stangsatt');
  else {
    if (s.synlig === false || s.inne === false) p.push('stangsatt-utanfor');
    if (s.tackt) p.push('stangsatt-tackt');
    if (s.w != null && s.h != null && Math.min(s.w, s.h) < tryckTroskel(pekenhet) - 0.5) p.push('stangsatt-litet');
  }
  if (m.primar && m.primar.tackt) p.push('primar-tackt');
  if (m.kryssKlick && m.kryssKlick.stanger === false) p.push('kryss-stanger-inte');
  if (m.escape && m.escape.stanger === false && !m.escUndantag) p.push('esc-stanger-inte'); // escUndantag: ytan är ett beslutat undantag (#3522)
  if (m.utanfor && m.utanfor.forvantat != null && m.utanfor.stanger != null && m.utanfor.forvantat !== m.utanfor.stanger) p.push('utanfor-avviker');
  if (m.fokusOppning && m.fokusOppning.ok === false) p.push('fokus-oppning');
  const tillbaka = [m.escape?.fokusTillbaka, m.kryssKlick?.fokusTillbaka].filter((v) => v != null);
  if (tillbaka.some((v) => v === false)) p.push('fokus-stangning');
  if (m.oppnare && m.oppnare.ariaExpanded === 'false') p.push('oppnare-ej-markerad');
  if ((m.oppnaIRegistret?.length ?? 0) > 1) p.push('flera-oppna');
  if ((m.tecken ?? 0) > TEXTTUNG_GRANS) p.push('texttung');
  return p;
}

/** Förväntat beteende vid tryck utanför per ytgrupp (js/surfaces.js; åtgärdsförslaget i docs/ux-review/2026-12-12-gnallpass-atgardsforslag-3489.md). */
export function forvantanUtanfor(grupp, id) {
  if (id === 'panel') return false; // tryck på kartan stänger inte Samtidigt-panelen, med flit
  // Platskortet och händelsekortet stängs av ett tryck på tom karta: trycket väljer det som ligger där, eller inget (uttalat undantag,
  // stängregeln del 3, #3522, docs/beslut/2026-12-12-stangregel-del-3-kort.md)
  if (id === 'place-card' || id === 'event-card') return true;
  if (grupp === 'meny' || grupp === 'popover') return true;
  return null; // dialoger, uppdrag och besked: ingen gemensam regel (formulär och Källor stänger inte), mäts men bedöms inte
}

/**
 * Hur synlig och tillgänglig är namnet på en knapp eller ikon? `e` har fälten text (synlig text), ariaLabel, labelledbyText,
 * title, bildAlt (alt på en img i knappen eller titel på en svg) och harIkon (innehåller svg/img/ikontecken).
 * Ger 'synligt' (texten syns), 'bara-tillgangligt' (ikon med aria-label eller title: syns inte för seende, och title syns bara vid hovring),
 * eller 'namnlos' (inget namn alls).
 */
export function namnStatus(e) {
  const text = (e.text || '').replace(/\s+/g, ' ').trim();
  // Ett enda tecken som × eller ✕ är en symbol, inte ett ord: räknas som ikon men har ett namn om aria-label finns
  const ikontecken = /^[×✕✖xX+−\-–?≡☰⋯…▶▷⏸◀‹›«»↑↓←→]$/.test(text);
  const harNamn = !!((e.ariaLabel || '').trim() || (e.labelledbyText || '').trim() || (e.title || '').trim() || (e.bildAlt || '').trim());
  if (text && !ikontecken) return 'synligt';
  if (ikontecken) return harNamn ? 'bara-tillgangligt' : 'namnlos';
  if (harNamn) return 'bara-tillgangligt';
  return 'namnlos';
}

/**
 * Delar upp listan med knappar utan synligt namn: namnlösa (inget namn alls) redovisas en och en, ikoner med bara tillgängligt namn
 * (till exempel × med aria-label) grupperas per enhet och elementtyp med antal och ett par exempel, annars dränker kartans markörer allt.
 * `lista`: { enhet, lage, element, status, namn, storlek }.
 */
export function grupperaNamn(lista) {
  const namnlosa = lista.filter((k) => k.status === 'namnlos');
  const grupper = new Map();
  for (const k of lista.filter((x) => x.status === 'bara-tillgangligt')) {
    const nyckel = `${k.enhet}|${k.element}`;
    const g = grupper.get(nyckel) || { enhet: k.enhet, element: k.element, antal: 0, exempel: [], lagen: [] };
    g.antal++;
    if (g.exempel.length < 2 && k.namn && !g.exempel.includes(k.namn)) g.exempel.push(k.namn);
    if (!g.lagen.includes(k.lage)) g.lagen.push(k.lage);
    grupper.set(nyckel, g);
  }
  return { namnlosa, ikoner: [...grupper.values()].sort((a, b) => b.antal - a.antal) };
}

/** Räknare över alla ytrader: antal öppnade, antal med varje problemkod. */
export function sammanfatta(rader) {
  const per = {};
  let nadda = 0, utanProblem = 0;
  for (const r of rader) {
    if (!r.nadd) continue;
    nadda++;
    if (!r.problem.length) utanProblem++;
    for (const k of r.problem) per[k] = (per[k] || 0) + 1;
  }
  return { ytor: rader.length, nadda, utanProblem, perKod: per };
}

const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const ja = (v) => (v == null ? '–' : v ? 'ja' : 'nej');

function storlek(s) { return s && s.w != null ? `${Math.round(s.w)}×${Math.round(s.h)}` : '–'; }

/** Markdownrapport för en enhet. `rader` = ytrader med fältet problem; se nyYta. */
export function tabellForEnhet(enhet, rader) {
  const ut = [
    `### ${enhet.namn} (${enhet.vy}, ${enhet.pekenhet ? 'pekskärm, minsta träffyta 44 px' : 'mus, minsta träffyta 24 px'})`, '',
    '| Yta | Grupp | Stängsätt | Storlek | Täckt av | Esc | Tryck utanför | Fokus in | Fokus ut | Öppna | Tecken | Problem |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const r of rader) {
    if (!r.nadd) { ut.push(`| ${cell(r.id)} | ${cell(r.grupp)} | ej nådd | | | | | | | | | ${cell(r.orsak || 'ej-nadd')} |`); continue; }
    const s = r.stangsatt;
    const stang = !s || s.typ === 'saknas' ? 'SAKNAS' : `${s.typ === 'kryss' ? 'kryss' : s.typ === 'knapp' ? 'knapp' : 'öppnarknapp'} ${cell(s.namn)}`;
    const fok = r.fokusOppning ? `${r.fokusOppning.ok === false ? 'FEL: ' : ''}${r.fokusOppning.plats}` : '–';
    const fokUt = [r.escape?.fokusTillbaka, r.kryssKlick?.fokusTillbaka].filter((v) => v != null);
    const fut = fokUt.length ? (fokUt.every(Boolean) ? 'ja' : 'NEJ') : '–';
    const utan = r.utanfor ? `${ja(r.utanfor.stanger)}${r.utanfor.forvantat != null && r.utanfor.forvantat !== r.utanfor.stanger ? ' (avviker)' : ''}` : '–';
    const esc = `${ja(r.escape?.stanger)}${r.escUndantag && r.escape?.stanger === false ? ' (undantag)' : ''}`;
    ut.push(`| ${cell(r.id)} | ${cell(r.grupp)} | ${stang} | ${storlek(s)} | ${cell(s?.tackt || '')} | ${esc} | ${utan} | ${fok} | ${fut} | ${r.oppnaTotalt ?? '–'} | ${r.tecken ?? '–'} | ${r.problem.map((k) => k).join(', ') || '–'} |`);
  }
  return ut.join('\n');
}

/** Markdownrapporten: sammanfattning, en tabell per enhet, staplingsprov, namnlösa knappar. */
export function rapportMarkdown({ meta, enheter, par, namn }) {
  const ut = ['# Stängmätning', '', `Mätt ${meta.datum} på en byggd kopia av sidan (${meta.sajt}${meta.ref ? `, ${meta.ref}` : ''}). Det här är en mätning, inget prov: exit-kod 0 oavsett fynd. Körs om efter varje release och jämförs med föregående rapport (\`docs/ux-review/\`).`, ''];
  ut.push('## Sammanfattning', '', '| Enhet | Ytor | Nådda | Utan problem | Problem (antal ytor per kod) |', '|---|---|---|---|---|');
  for (const e of enheter) {
    const s = sammanfatta(e.rader);
    const koder = Object.entries(s.perKod).map(([k, n]) => `${k} ${n}`).join(', ') || '–';
    ut.push(`| ${e.namn} | ${s.ytor} | ${s.nadda} | ${s.utanProblem} | ${koder} |`);
  }
  ut.push('', '**Problemkoder:**', '');
  for (const [k, t] of Object.entries(PROBLEM)) ut.push(`- \`${k}\`: ${t}`);
  ut.push('');
  ut.push('## Per yta', '', '**Storlek** = träffytan kring stängsättets mitt, mätt med elementFromPoint (en osynlig ::after-yta räknas, det som ligger över räknas bort; #3522). **Esc** "nej (undantag)" = ytan stänger med flit inte med Escape (Visste du?-kortet och Följ-bandet, stängregeln del 3). **Öppna** = antal ytor som är öppna samtidigt när ytan har öppnats: stängregistret plus kort och band utanför det, också sådant som redan var öppet vid start (Visste du?-kortet räknas inte i mobilens stängda läge, en rad med handtaget, som datorns flik; se "Öppet vid start" sist). **Tryck utanför** = ett tryck på en tom kartplats; "–" betyder att ingen tom kartplats fanns eller att ytan inte har någon regel. **Fokus ut** = fokus tillbaka på knappen som öppnade ytan; "–" = inte mätt (knappen syns inte eller ytan öppnas inte av en knapp).', '');
  for (const e of enheter) ut.push(tabellForEnhet(e, e.rader), '');
  if (par?.length) {
    ut.push('## Staplade ytor (öppna A, sedan B utan att stänga A)', '', '| Enhet | A | B | Öppna efter A | Öppna efter B | Stängsätt täckt efter B |', '|---|---|---|---|---|---|');
    for (const q of par) ut.push(`| ${cell(q.enhet)} | ${cell(q.a)} | ${cell(q.b)} | ${cell(q.efterA.join(' + ') || '–')} | ${cell(q.efterB.join(' + ') || '–')} | ${cell(q.tackta.join('; ') || '–')} |`);
    ut.push('');
  }
  if (namn) {
    ut.push('## Knappar och ikoner utan synligt eller tillgängligt namn', '',
      'Alla synliga knappar och länkar i startläget och i varje öppnad yta. **Namnlös** = varken text, aria-label, title eller bildtext (en skärmläsare säger bara "knapp"). **Ikon med bara tillgängligt namn** = ingen synlig text (till exempel ×, ▶ eller en symbol); namnet finns för skärmläsare men syns inte för seende, och `title` syns bara vid hovring. Namnet räknas ur attribut i sidan, inte ur webbläsarens fulla namnberäkning.', '');
    ut.push(`### Namnlösa (${namn.namnlosa.length})`, '');
    if (namn.namnlosa.length) { ut.push('| Enhet | Läge | Element | Storlek |', '|---|---|---|---|'); for (const n of namn.namnlosa) ut.push(`| ${cell(n.enhet)} | ${cell(n.lage)} | ${cell(n.element)} | ${cell(n.storlek)} |`); } else ut.push('Inga.');
    ut.push('', `### Ikoner med bara tillgängligt namn (${namn.ikoner.reduce((a, g) => a + g.antal, 0)} knappar i ${namn.ikoner.length} grupper)`, '');
    if (namn.ikoner.length) { ut.push('| Enhet | Element | Antal | Exempel på namn | Lägen |', '|---|---|---|---|---|'); for (const g of namn.ikoner) ut.push(`| ${cell(g.enhet)} | ${cell(g.element)} | ${g.antal} | ${cell(g.exempel.join(' · '))} | ${cell(g.lagen.join(', '))} |`); } else ut.push('Inga.');
    ut.push('');
  }
  return ut.join('\n');
}
