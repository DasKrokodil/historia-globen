// Tolkningen av mätdata för "följ en plats och spela" (tools/anvandartest/foljtolkning.mjs, #3577). Rena funktioner, ingen webbläsare:
// mätningen själv (foljmatt.mjs, foljflode.mjs, kollisionskarta.mjs, stangmatning.mjs) kräver Playwright och körs inte i CI.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tolkaFolj, sammanfattaPauser, skarmtyp, foljRapportMarkdown, foljProblemLista, FOLJ_PROBLEM, GRANS } from '../tools/anvandartest/foljtolkning.mjs';

/** En mätning som följer målen: stående telefon 393 × 660, Småland, första pausen i följarket (så som main mäter efter #3564). */
const bra = () => ({
  m: {
    bredd: 393, hojd: 660, vy: '393×660', foljerPlats: true, arText: '1475', antalLager: 5, friKartaPx: 292, friKartaProcent: 44, friYtaProcent: 49,
    horisontellScroll: false, utanfor: [], avkortad: [],
    paus: { synlig: true, text: 'Pausad vid Gravhögen vid Sagaholm', forald: 'focus-bar', iFoljarket: true, iKortet: false, synsForOgat: true, vantarPaFortsatt: true },
    fortsatt: { w: 111, h: 44, inne: true, tackt: null }, stegknappar: 0, hjalpOppen: false,
  },
  hold: { sek: 6, kvar: true, arFore: '1475', arEfter: '1475', gickVidareEfterS: null },
  meny: { sek: 3.5, arFore: '1475', arEfter: '1475', spelarVidare: false, menyOppen: true },
  kontroll: { gickVidare: true },
});

test('Skärmtyp: stående telefon, liggande telefon och bred skärm följer följarkets brytpunkter', () => {
  assert.equal(skarmtyp({ bredd: 393, hojd: 660 }), 'telefon-staende');
  assert.equal(skarmtyp({ bredd: 360, hojd: 740 }), 'telefon-staende');
  assert.equal(skarmtyp({ bredd: 852, hojd: 340 }), 'telefon-liggande'); // 852 × 340 är över 761 px bred men högst 480 hög
  assert.equal(skarmtyp({ bredd: 750, hojd: 342 }), 'telefon-liggande');
  assert.equal(skarmtyp({ bredd: 1366, hojd: 768 }), 'bred');
  assert.equal(skarmtyp({ bredd: 1080, hojd: 810 }), 'bred');
});

test('Ett läge som följer målen ger inga problem', () => {
  assert.deepEqual(tolkaFolj(bra(), { pekenhet: true }), []);
});

test('Ingen synlig paus är "ej nådd"', () => {
  const f = bra(); f.m.paus.synlig = false;
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['ej-nadd']);
  assert.deepEqual(tolkaFolj(null, { pekenhet: true }), ['ej-nadd']);
  assert.deepEqual(tolkaFolj({ m: null }, { pekenhet: true }), ['ej-nadd']);
});

test('Lite karta: stående mäts i procent av höjden (underlaget 5.2: minst 40 %), liggande i fri yta', () => {
  const f = bra(); f.m.friKartaProcent = 21; f.m.friKartaPx = 140; // läget före #3562–#3564 (underlaget 1.1)
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['lite-karta']);
  f.m.friKartaProcent = GRANS.friKartaStaendeProcent; // exakt på gränsen räknas som godkänt
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), []);
  const l = bra(); l.m.bredd = 852; l.m.hojd = 340; l.m.friKartaPx = null; l.m.friKartaProcent = null; l.m.friYtaProcent = 11; l.m.paus.iFoljarket = false; l.m.paus.iKortet = true; // liggande 852 × 393 före #3564: 11 %
  assert.deepEqual(tolkaFolj(l, { pekenhet: true }), ['lite-karta']);
  l.m.friYtaProcent = 18; // main efter #3564, Småland
  assert.deepEqual(tolkaFolj(l, { pekenhet: true }), []);
});

test('Sju lager över kartan på en telefon ger manga-lager, men inte på en bred skärm', () => {
  const f = bra(); f.m.antalLager = 7;
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['manga-lager']);
  f.m.bredd = 1366; f.m.hojd = 768; f.m.friKartaProcent = null; f.m.paus.iFoljarket = false; f.m.paus.iKortet = true;
  assert.deepEqual(tolkaFolj(f, { pekenhet: false }), []);
});

test('Något över kanten, eller sidan som flödar i sidled, ger klippt-i-sidled; avkortad text ger avkortad-text utom i platskortet', () => {
  const f = bra(); f.m.utanfor = [{ lager: 'följ-rad', element: 'button#focus-exit', ruta: '714,196 145×44', utanforPx: 7 }];
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['klippt-i-sidled']);
  const g = bra(); g.m.horisontellScroll = true;
  assert.deepEqual(tolkaFolj(g, { pekenhet: true }), ['klippt-i-sidled']);
  const h = bra(); h.m.avkortad = [{ lager: 'platskort', element: 'span.fig-caption-text', klippt: 174 }];
  assert.deepEqual(tolkaFolj(h, { pekenhet: true }), []); // bildtexten i kortet kortas med flit
  h.m.avkortad.push({ lager: 'följ-rad', element: 'span#pause-next', klippt: 40 });
  assert.deepEqual(tolkaFolj(h, { pekenhet: true }), ['avkortad-text']);
});

test('Pausen ska ligga i följarket (stående) eller i kortet (liggande) och synas för ögat på en telefon', () => {
  const f = bra(); f.m.paus.iFoljarket = false; f.m.paus.forald = 'timebar'; // som före #3564: pausrutan i tidsraden, under Följ-raden
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['paus-utanfor-arket']);
  f.m.paus.synsForOgat = false;
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['paus-utanfor-arket', 'paus-osynlig']);
  // Liggande: pausrutan i följarket är 1 × 1 px och pausen syns i kortet: godkänt. Ligger den varken i kortet eller syns, är det två fel.
  const l = bra(); l.m.bredd = 852; l.m.hojd = 340; l.m.friKartaPx = null; l.m.friKartaProcent = null; l.m.friYtaProcent = 30; l.m.paus.iFoljarket = true; l.m.paus.iKortet = true; l.m.paus.synsForOgat = true;
  assert.deepEqual(tolkaFolj(l, { pekenhet: true }), []);
  l.m.paus.iKortet = false; l.m.paus.synsForOgat = false;
  assert.deepEqual(tolkaFolj(l, { pekenhet: true }), ['paus-osynlig']);
  // Platser som inte följs (till exempel ett krig) bedöms inte efter följarkets regler
  const k = bra(); k.m.foljerPlats = false; k.m.paus.iFoljarket = false;
  assert.deepEqual(tolkaFolj(k, { pekenhet: true }), []);
});

test('Fortsätt: träffytan 44 px på pekenhet, 24 px med mus, täckt eller utanför skärmen', () => {
  const f = bra(); f.m.fortsatt = { w: 96, h: 28, inne: true, tackt: null }; // dator 1366: 96 × 28
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['fortsatt-litet']);
  assert.deepEqual(tolkaFolj(f, { pekenhet: false }), []);
  f.m.fortsatt = { w: 111, h: 44, inne: false, tackt: 'div#detail' };
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['fortsatt-tackt', 'fortsatt-utanfor']);
});

test('Stegknappar och öppen hjälptext när en plats följs ger problem', () => {
  const f = bra(); f.m.stegknappar = 6; f.m.hjalpOppen = true;
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['stegrad-synlig', 'hjalp-oppen']);
  f.m.foljerPlats = false; // stegknapparna hör hemma i krig, resor och riken
  f.m.hjalpOppen = null;
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), []);
});

test('Håll-kvar-provet: en paus som går vidare av sig själv före sex sekunder är ett problem, en som står kvar inte', () => {
  const f = bra(); f.hold = { sek: 6, kvar: false, arFore: '1475', arEfter: '1170', gickVidareEfterS: 2.8 }; // som före #3563: två sekunder
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['paus-gick-vidare']);
  f.hold = null; // inte mätt
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), []);
});

test('Meny-provet: spelningen som går vidare bakom menyn är ett problem, men bara om Fortsätt kan flytta spelningen', () => {
  const f = bra(); f.meny = { sek: 3.5, arFore: '1475', arEfter: '1170', spelarVidare: true, menyOppen: true };
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), ['spelar-bakom-meny']);
  f.kontroll = { gickVidare: false }; // kontrollen visade att spelningen inte går att flytta alls: provet säger ingenting
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), []);
  f.meny = null; // liggande telefon: Meny syns inte medan en plats följs
  assert.deepEqual(tolkaFolj(f, { pekenhet: true }), []);
});

test('Pausloggen: start, längd och om pausen pågår; en rubrik som skrivs en tiondel senare tas med', () => {
  const logg = [
    { t: 120, synlig: false, text: '', ar: '1325', forald: 'timebar' },
    { t: 19243, synlig: true, text: '', ar: '1475', forald: 'focus-bar' },
    { t: 19343, synlig: true, text: 'Pausad vid Gravhögen vid Sagaholm', ar: '1475', forald: 'focus-bar' },
    { t: 27440, synlig: false, text: '', ar: '1475', forald: 'focus-bar' },
    { t: 31500, synlig: true, text: 'Pausad vid Växjö blir biskopssäte', ar: '1170', forald: 'focus-bar' },
  ];
  assert.deepEqual(sammanfattaPauser(logg, 36000), [
    { startS: 19.2, langdS: 8.2, text: 'Pausad vid Gravhögen vid Sagaholm', ar: '1475', forald: 'focus-bar', pagar: false },
    { startS: 31.5, langdS: 4.5, text: 'Pausad vid Växjö blir biskopssäte', ar: '1170', forald: 'focus-bar', pagar: true },
  ]);
  assert.deepEqual(sammanfattaPauser([], 1000), []);
  assert.deepEqual(sammanfattaPauser(undefined, 1000), []);
});

test('Rapporten: en rad per mätning, med "ej nådd" och markerade fel', () => {
  const rad = (enhet, lage, f, problem) => ({ enhet, lage, folj: f, problem });
  const md = foljRapportMarkdown([
    rad('iphone14pro', 'följ-småland-paus', bra(), []),
    rad('iphone14pro-liggande', 'följ-småland-paus', { m: null }, ['ej-nadd']),
    rad('iphone14pro', 'följ-kazakstan-paus', { ...bra(), hold: { sek: 6, kvar: false, gickVidareEfterS: 2.8 }, meny: null }, ['paus-gick-vidare']),
  ]);
  const rader = md.split('\n');
  assert.equal(rader.length, 5); // rubrik, avdelare och tre rader
  assert.match(rader[2], /292 px \(44 %\)/);
  assert.match(rader[2], /följarket/);
  assert.match(rader[3], /ej nådd/);
  assert.match(rader[4], /NEJ \(gick vidare efter 2\.8 s\)/);
  assert.match(rader[4], /ej mätt \(Meny syns inte\)/);
});

test('Varje problemkod som tolkaFolj kan ge har en förklaring', () => {
  const alla = new Set();
  const prova = (f) => tolkaFolj(f, { pekenhet: true }).forEach((k) => alla.add(k));
  prova(null);
  const f = bra();
  Object.assign(f.m, { friKartaProcent: 10, antalLager: 9, utanfor: [{ lager: 'x' }], avkortad: [{ lager: 'följ-rad' }], stegknappar: 2, hjalpOppen: true, fortsatt: { w: 20, h: 20, inne: false, tackt: 'x' } });
  Object.assign(f.m.paus, { iFoljarket: false, synsForOgat: false });
  f.hold = { kvar: false, gickVidareEfterS: 2 }; f.meny = { spelarVidare: true };
  prova(f);
  for (const k of alla) assert.ok(FOLJ_PROBLEM[k], `kod utan förklaring: ${k}`);
  for (const k of Object.keys(FOLJ_PROBLEM)) assert.match(foljProblemLista(), new RegExp(`\`${k}\``));
  assert.equal(alla.size, Object.keys(FOLJ_PROBLEM).length, 'varje kod i FOLJ_PROBLEM kan framkallas (ej-nadd av prova(null))');
});
