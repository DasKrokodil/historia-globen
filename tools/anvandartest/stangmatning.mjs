#!/usr/bin/env node
// Stängmätningen (#3489 del 2, gnällpasset): öppnar varje yta i stängregistret (js/surfaces.js) och några kort utanför det, på dator
// (1280) och mobil (400 px), och mäter per yta: hur många ytor som är öppna samtidigt, om det finns ett synligt kryss eller en stängknapp
// (och hur stor träffytan är), om Escape och tryck utanför stänger, var fokus hamnar vid öppning och stängning, om något ligger över
// stängknappen eller ytans första kontroll, hur mycket text ytan har, och vilka knappar och ikoner som saknar synligt eller tillgängligt namn.
// Ingen agent i loopen. Det är en mätning, inget prov: exit-kod 0 oavsett fynd. Körs om efter varje release (regressionsuppsättning).
//
//   bash scripts/build-site.sh && mv dist /tmp/site
//   node tools/anvandartest/stangmatning.mjs --site /tmp/site --ut /tmp/stang [--enheter dator1280,mobil400] [--ytor help,layers] [--utan-par]
//                                            [--ref "main bfbb9f26e"] [--three <lokal kopia av three.module.js>]
// Följ plats (#3577): ytorna platsens-karta (Småland), folj-smaland-paus och folj-kazakstan-paus mäter stängning och Escape i platsens karta och i följarket
// vid första pausen (Spela är tryckt), och för de två sista prövas dessutom att pausen står kvar i sex sekunder och att Meny pausar spelningen
// (tabellen "Följ plats och paus" i rapporten). Kör dem på telefonprofilerna: --enheter iphone14pro,iphone14pro-liggande --ytor platsens-karta,folj-smaland-paus,folj-kazakstan-paus --utan-par
// Utan nätverk till jsDelivr: ge `--three` (eller THREE_LOCAL=<fil>), annars laddas inte globen. Skärmbilder hamnar i <ut>/bild/.
// Resultat: <ut>/rapport.md (tabell), <ut>/data.json (alla mätvärden). Tolkningen av mätdata ligger i stangtolkning.mjs (prov i
// tests/stangmatning.test.mjs), mätfunktionerna som körs i sidan i stangmatt.mjs.
//
// Stängregistret nås utan att appens kod ändras: skriptet serverar en kopia av js/main.js där en rad lagt till som visar `app`
// (och några popover-objekt) på `window.__stangmatning`. Ändras de raderna i main.js hittar skriptet dem inte: det skriver då en tydlig
// rad och mäter de ytor som går att nå med knappar.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { enhetsprofil } from './enheter.mjs';
import { installera } from './stangmatt.mjs';
import { tolkaYta, forvantanUtanfor, namnStatus, grupperaNamn, rapportMarkdown } from './stangtolkning.mjs';
import { matFolj } from './foljmatt.mjs';
import { tryckSpela, vantaPaus, holdTest, menyTest, fortsattTillNasta } from './foljflode.mjs';
import { tolkaFolj, foljRapportMarkdown, foljProblemLista, GRANS as FOLJ_GRANS } from './foljtolkning.mjs';

const require = createRequire(import.meta.url);
const arg = (n, s) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : s; };
const flagga = (n) => process.argv.includes(`--${n}`);
if (!arg('site') || !arg('ut')) { console.error('Användning: node tools/anvandartest/stangmatning.mjs --site <byggd sida> --ut <mapp> [--enheter dator1280,mobil400] [--ytor id,id] [--utan-par] [--three <fil>]'); process.exit(2); }
const site = path.resolve(arg('site'));
const ut = path.resolve(arg('ut'));
const enheter = arg('enheter', 'dator1280,mobil400').split(',');
const urval = arg('ytor') ? arg('ytor').split(',') : null;
const THREE_LOCAL = arg('three', process.env.THREE_LOCAL || '');
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const START = '?lang=sv#y=1325';
fs.mkdirSync(path.join(ut, 'bild'), { recursive: true });

// ---------- Server för den byggda kopian, med main.js som visar stängregistret ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
const APP_RAD = /(const app = \{[^\n]*surfaces: createSurfaces\(\) \};)/;
const MARKOR = '  // Tillståndet i adressen (#501) och knappen Dela (#64).';
let krokar = { app: false, popover: false };
function patchaMain(src) {
  let s = src;
  if (APP_RAD.test(s)) { s = s.replace(APP_RAD, '$1\n  window.__stangmatning = { app };'); krokar.app = true; }
  if (s.includes(MARKOR)) { s = s.replace(MARKOR, `  Object.assign(window.__stangmatning || (window.__stangmatning = {}), { empireAreaPop, relLegend, routePop, showLine });\n${MARKOR}`); krokar.popover = true; }
  return s;
}
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(site, p);
  if (!f.startsWith(site) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  if (p === '/js/main.js') res.end(patchaMain(fs.readFileSync(f, 'utf8'))); else fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const bas = `http://127.0.0.1:${server.address().port}/`;

// ---------- Recept: hur varje yta öppnas, var den ligger och hur den stängs ----------
// rot: ytans element. oppnare: knappen som öppnade den (för fokus tillbaka). rullgardin: knappen som öppnade den räknas som stängsätt när
// det inte finns något kryss. dialog: öppnas med Samtidigt-panelen öppen (dialogen ska stänga den och ligga överst). smal: bara i smal (true)
// eller bred (false) skärm. forvantan: gruppens förväntade beteende vid tryck utanför, ur stangtolkning.mjs (grupp läses ur registret).
const visa = async (p, sel) => {
  if (await p.isVisible(sel)) return;
  if (await p.isVisible('#more-toggle')) await p.click('#more-toggle'); else if (await p.isVisible('#btn-more')) await p.click('#btn-more');
};
let PEK = false;
const tryck = async (p, sel) => { const l = p.locator(sel).first(); if (PEK) await l.tap({ timeout: 15000 }); else await l.click({ timeout: 15000 }); };
const klick = async (p, sel) => { await visa(p, sel); await tryck(p, sel); };
const lärare = async (p) => { await klick(p, '#btn-teacher'); await p.waitForSelector('#teacher', { state: 'visible', timeout: 4000 }); };
const hook = (p, fn, arg2) => p.evaluate(([f, a]) => { const h = window.__stangmatning; if (!h) throw new Error('hook saknas'); return new Function('h', 'a', `return (${f})(h, a)`)(h, a); }, [fn.toString(), arg2]);
const RECEPT = {
  lang: { rot: '#lang-menu', oppnare: '#btn-lang', rullgardin: true, oppna: (p) => klick(p, '#btn-lang') },
  viewmenu: { rot: '#more-menu', oppnare: '#more-toggle', rullgardin: true, smal: true, oppna: (p) => tryck(p, '#more-toggle') },
  extra: { rot: '#extra-menu', oppnare: '#btn-more', rullgardin: true, smal: false, oppna: (p) => tryck(p, '#btn-more') },
  layers: { rot: '#layer-menu', oppnare: '#btn-layers', oppna: (p) => klick(p, '#btn-layers') },
  focus: { rot: '#focus-menu', oppnare: '#btn-focus', oppna: (p) => klick(p, '#btn-focus') },
  tours: { rot: '#tour-menu', oppnare: '#btn-tour', oppna: (p) => klick(p, '#btn-tour') },
  themes: { rot: '#theme-menu', oppnare: '#btn-themes', oppna: (p) => klick(p, '#btn-themes') },
  panel: { rot: '#panel', oppnare: '#btn-panel', oppna: (p) => tryck(p, '#btn-panel') },
  'place-card': { markeras: false, rot: '#detail', oppnare: '#btn-focus', oppna: async (p) => { await hook(p, (h) => h.app.focusMenu.onPick('place:sverige')); await p.waitForSelector('#detail.detail-place', { state: 'visible', timeout: 4000 }); } },
  help: { rot: '#help', oppnare: '#btn-help', dialog: true, oppna: (p) => klick(p, '#btn-help') },
  settings: { rot: '#settings', oppnare: '#btn-settings', dialog: true, oppna: (p) => klick(p, '#btn-settings') },
  about: { rot: '#about', oppnare: '#btn-about', dialog: true, oppna: (p) => klick(p, '#btn-about') },
  teacher: { rot: '#teacher', oppnare: '#btn-teacher', dialog: true, oppna: lärare },
  sources: { rot: '#sources-dialog', oppnare: '#btn-sources', dialog: true, oppna: (p) => klick(p, '#btn-sources') },
  intro: { rot: '#intro', oppnare: '#btn-intro', dialog: true, oppna: (p) => klick(p, '#btn-intro') },
  quiz: { markeras: false, rot: '#quiz', oppnare: '#btn-teacher', dialog: true, oppna: async (p) => { await lärare(p); await tryck(p, '#teacher-quiz'); } },
  feedback: { markeras: false, rot: '#feedback', oppnare: '#help-feedback', dialog: true, oppna: async (p) => { await klick(p, '#btn-help'); await tryck(p, '#help-feedback'); } },
  moon: { markeras: false, rot: '#moon-dialog', oppnare: '#detail [data-moon]', dialog: true, oppna: async (p) => {
    await hook(p, (h) => { h.app.timeline.year = 1969; });
    if (!(await p.isVisible('#panel.open'))) await tryck(p, '#btn-panel');
    await p.waitForSelector('#event-list .event-btn[data-id="apollo-11"]', { state: 'attached', timeout: 6000 });
    await p.evaluate(() => { document.querySelector('#event-list .event-btn[data-id="apollo-11"]').click(); });
    await p.waitForSelector('#detail [data-moon]', { state: 'attached', timeout: 4000 });
    await p.evaluate(() => document.querySelector('#detail [data-moon]').click());
  } },
  lineage: { markeras: false, rot: '#lineage-dialog', oppnare: '#detail [data-lineage-tree]', dialog: true, oppna: async (p) => {
    await hook(p, (h) => { h.app.startFocus('empire:sovjetunionen'); });
    await p.waitForSelector('#detail [data-lineage-tree]', { state: 'attached', timeout: 6000 });
    await p.evaluate(() => document.querySelector('#detail [data-lineage-tree]').click());
  } },
  hunt: { markeras: false, rot: '#hunt', oppnare: '#btn-teacher', oppna: async (p) => { await lärare(p); await tryck(p, '#teacher-hunt'); } },
  jump: { rot: '#jump-pop', oppnare: '#year-jump', rullgardin: true, oppna: (p) => tryck(p, '#year-jump') },
  range: { markeras: false, rot: '#range-pop', oppnare: '#range-open', oppna: async (p) => { await tryck(p, '#year-jump'); await tryck(p, '#range-open'); } },
  'empire-pop': { fokusKrav: false, rot: '#empire-pop', oppnare: null, oppna: (p) => hook(p, (h) => h.empireAreaPop.show([{ label: 'A', color: '#888' }, { label: 'B', color: '#888' }], innerWidth / 2, innerHeight / 2)) },
  'religion-pop': { fokusKrav: false, rot: '#religion-pop', oppnare: null, oppna: (p) => hook(p, (h) => h.relLegend.showPop({ religion: { id: 'prov', name: { sv: 'Prov' }, color: '#888' }, snapshot: {}, polities: [], loading: true }, innerWidth / 2, innerHeight / 2)) },
  'route-pop': { fokusKrav: false, rot: '#route-pop', oppnare: null, oppna: (p) => hook(p, (h) => h.showLine('atlantkabeln-1858-linje')) },
  'link-notice': { markeras: false, fokusKrav: false, rot: '#link-notice', oppnare: '#btn-share', oppna: (p) => klick(p, '#btn-share') },
  // Händelsekortet står i registret (gruppen kort) sedan stängregeln del 3 (#3522); förut mättes det som "handelsekort" utanför registret
  'event-card': { markeras: false, fokusKrav: false, rot: '#detail', oppnare: null, oppna: async (p) => {
    if (!(await p.isVisible('#panel.open'))) await tryck(p, '#btn-panel');
    await p.waitForSelector('#event-list .event-btn', { state: 'attached', timeout: 6000 });
    await p.evaluate(() => { const b = [...document.querySelectorAll('#event-list .event-btn')].find((e) => e.getClientRects().length) || document.querySelector('#event-list .event-btn'); b.click(); });
    await p.waitForSelector('#detail:not([hidden]):not(.detail-place)', { timeout: 4000 });
  } },
};
// Ytor utanför registret (kort, band): mäts på samma sätt men räknas som grupp "utanför registret". oppna=null: öppna vid start.
// escUndantag: Escape stänger med flit inte ytan (beslut, stängregeln del 3, #3522); raden visas som "nej (undantag)" och räknas inte som fel.
// Visste du?-kortets rot är kortet i halvt eller helt läge: mobilens stängda läge (en rad med handtaget) räknas som stängt, som datorns flik.
const UTANFOR = {
  funfact: { markeras: false, fokusKrav: false, escUndantag: 'stängregeln del 3', rot: '#funfact:not(.ff-s-closed)', oppnare: '#ff-tab', oppna: async (p) => {
    if (!(await p.isVisible('#funfact')) && await p.isVisible('#ff-tab')) await tryck(p, '#ff-tab'); // dator: kortet är hopfällt till en flik
    else if ((await p.getAttribute('#ff-handle', 'aria-expanded').catch(() => null)) === 'false') await tryck(p, '#ff-handle'); // mobil: halvöppet ark med ett handtag
    await p.waitForTimeout(500);
  } },
  'tur-kort': { markeras: false, fokusKrav: false, rot: '#tour-card', oppnare: '#btn-tour', oppna: async (p) => {
    await klick(p, '#btn-tour');
    await p.evaluate(() => { const k = [...document.querySelectorAll('#tour-menu button')].find((b) => b.getClientRects().length && !b.classList.contains('menu-x')); k.click(); });
    await p.waitForSelector('#tour-card:not([hidden])', { timeout: 5000 });
  } },
  foljband: { markeras: false, fokusKrav: false, escUndantag: 'stängregeln del 3', rot: '#focus-bar', oppnare: '#btn-focus', oppna: async (p) => { await hook(p, (h) => h.app.focusMenu.onPick('place:sverige')); await p.waitForSelector('#focus-bar:not([hidden])', { timeout: 4000 }); } },
};
// Följ plats (#3577): följ platsen med sidans egen väg (stängregistrets krok onPick, samma som place-card) och tryck Spela. `folj` pekar ut platsen för
// Följ-provet (matFolj, håll kvar, Meny) som körs efter den vanliga stängmätningen.
const foljHook = (p, id) => hook(p, (h, a) => h.app.focusMenu.onPick('place:' + a), id);
const PLATSENS_KARTA = '#globe-region-chip:not([hidden]), #flat-region:not([hidden])';
UTANFOR['platsens-karta'] = { markeras: false, fokusKrav: false, rot: PLATSENS_KARTA, oppnare: null, oppna: async (p) => { await foljHook(p, 'smaland'); await p.waitForSelector(PLATSENS_KARTA, { state: 'visible', timeout: 8000 }); await p.waitForTimeout(1500); } };
for (const plats of ['smaland', 'kazakstan']) {
  UTANFOR[`folj-${plats}-paus`] = { markeras: false, fokusKrav: false, escUndantag: 'stängregeln del 3', folj: plats, rot: '#focus-bar', oppnare: null, oppna: async (p) => {
    await foljHook(p, plats);
    await p.waitForSelector('#focus-bar:not([hidden])', { timeout: 6000 });
    await p.waitForTimeout(2000);
    await tryckSpela(p, PEK);
    if ((await vantaPaus(p, 40000)) == null) throw new Error('ingen paus efter Spela');
    await p.waitForTimeout(700);
  } };
}
// Följ-provet för en yta med `folj`: öppna om, mät pausen, håll kvar i sex sekunder, Meny medan det spelar, och kontrollera att Fortsätt flyttar spelningen.
async function foljProv(page, id, r, pekenhet) {
  await rensa(page, false);
  await r.oppna(page);
  const f = { m: await page.evaluate(matFolj) };
  f.hold = await holdTest(page, FOLJ_GRANS.holdS);
  f.meny = await menyTest(page, 3.5);
  const k = await fortsattTillNasta(page, pekenhet);
  f.kontroll = { gickVidare: k.gickVidare };
  return f;
}
const foljAlla = [];

// Lägen som bara läses för namnlistan: id → hur läget nås.
const NAMNLAGEN = { 'platt-karta': (p) => klick(p, '#btn-flat'), upptäcktsresor: (p) => klick(p, '#btn-discovery') };
// Pardörrar: A öppnas, sedan B utan att A stängs. Visar vad som ligger över vad och hur många som är öppna samtidigt. Namn ur RECEPT eller UTANFOR.
const PAR = [['panel', 'layers'], ['layers', 'focus'], ['focus', 'panel'], ['panel', 'help'], ['help', 'layers'], ['layers', 'help'], ['help', 'sources'], ['settings', 'help'], ['lang', 'layers'], ['themes', 'layers'], ['tours', 'panel'], ['panel', 'place-card'],
  ['event-card', 'help'], ['event-card', 'layers'], ['event-card', 'focus'], ['tur-kort', 'help'], ['tur-kort', 'layers'], ['foljband', 'help'], ['funfact', 'help'], ['funfact', 'layers']];

// ---------- Mätning ----------
const { chromium } = require('playwright');
const browser = await chromium.launch();
const alla = [];
const namnlosaAlla = [];
const parAlla = [];
const meddelanden = [];

async function nyttKontext(profil) {
  const ctx = await browser.newContext({ ...profil.ctx, locale: 'sv-SE' });
  const page = await ctx.newPage();
  const fel = [];
  page.on('pageerror', (e) => fel.push('SIDFEL ' + e.message.slice(0, 160)));
  await page.addInitScript(installera);
  await page.addInitScript(() => { // inget riktigt delande eller urklipp i en huvudlös webbläsare
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} }, configurable: true });
  });
  await page.route((u) => { try { const h = new URL(u.href).hostname; return h !== '127.0.0.1' && u.href !== THREE_URL; } catch { return false; } }, (r) => r.abort()); // typsnitt m.m. hämtas inte
  if (THREE_LOCAL) { const body = fs.readFileSync(THREE_LOCAL, 'utf8'); await page.route(THREE_URL, (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body })); }
  return { ctx, page, fel };
}
const ladda = async (page) => {
  await page.goto('about:blank'); // en adress som bara skiljer i fragmentet laddar inte om sidan
  await page.goto(bas + START, { waitUntil: 'load' });
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  await page.waitForFunction(() => !!window.__stangmatning?.app, null, { timeout: 15000 });
  await page.waitForTimeout(1200);
};
const registerLista = (page) => page.evaluate(() => window.__stangmatning.app.surfaces.list());
const lage = async (page) => {
  const reg = await registerLista(page);
  return { reg: reg.filter((y) => y.open).map((y) => y.id), ovriga: await page.evaluate(() => window.__sm.ovrigaSynliga()) };
};
const tomSida = (page) => page.evaluate(() => window.__stangmatning.app.surfaces.anyOpen() || document.getElementById('app').classList.contains('focusing')
  || document.getElementById('year-big').textContent.replace(/\s/g, '') !== '1325' || document.querySelector('#detail:not([hidden])') !== null);
const registerOppen = (page, id) => registerLista(page).then((l) => l.find((y) => y.id === id)?.open);
const vantaOppen = (page, id, ms = 5000) => page.waitForFunction((i) => window.__stangmatning.app.surfaces.list().find((y) => y.id === i)?.open, id, { timeout: ms });
const vantaStangd = (page, id, ms = 1800) => page.waitForFunction((i) => !window.__stangmatning.app.surfaces.list().find((y) => y.id === i)?.open, id, { timeout: ms }).then(() => true, () => false);
const synligRot = (page, rot) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.hidden && window.__sm.synlig(e); }, rot);
const fokusLage = (page, rot, id, sel) => page.evaluate(([r, i, s]) => {
  const op = (window.__stangmatning.app.surfaces.openerOf(i)) || (s ? document.querySelector(s) : null);
  return { ...window.__sm.fokus(r, op), oppnareSynlig: !!op && window.__sm.synlig(op) };
}, [rot, id, sel]);

async function rensa(page, dialog) {
  // Försök stänga med Escape först (en omladdning tar 20–40 s i en belastad miljö); ladda om bara om sidan inte blir ren, till exempel
  // när året har flyttats eller ett fokusläge står kvar.
  for (let i = 0; i < 3 && await tomSida(page); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
  if (await tomSida(page)) await ladda(page);
  if (dialog) { await tryck(page, '#btn-panel'); await page.waitForSelector('#panel.open', { timeout: 4000 }); }
}

/** Mäter ytan `id` med receptet `r`. `oppetFn` säger om ytan är öppen (registret eller synlighet). */
async function mataYta(page, id, r, grupp, pekenhet, enhetNamn, registrerad) {
  const rad = { id, grupp, nadd: false, escUndantag: r.escUndantag ?? null };
  const oppen = registrerad
    ? { vanta: (ms) => vantaOppen(page, id, ms), stangd: (ms) => vantaStangd(page, id, ms), ar: () => registerOppen(page, id) }
    : { vanta: (ms) => page.waitForFunction((s) => { const e = document.querySelector(s); return e && !e.hidden && window.__sm.synlig(e); }, r.rot, { timeout: ms }),
        stangd: (ms) => page.waitForFunction((s) => { const e = document.querySelector(s); return !e || e.hidden || !window.__sm.synlig(e); }, r.rot, { timeout: ms }).then(() => true, () => false),
        ar: () => synligRot(page, r.rot) };
  const oppna = async () => {
    await rensa(page, r.dialog);
    if (r.oppna) await r.oppna(page);
    await oppen.vanta(5000);
    await page.waitForTimeout(650); // paneler och kort glider in
  };
  try {
    await oppna();
  } catch (e) {
    rad.orsak = String(e.message).split('\n')[0].slice(0, 120);
    await page.screenshot({ path: path.join(ut, 'bild', `${enhetNamn}--${id}--ej-nadd.png`), scale: 'css' }).catch(() => {}); // vad som stod i vägen
    rad.bild = `bild/${enhetNamn}--${id}--ej-nadd.png`;
    return rad;
  }
  rad.nadd = true;
  const l = await lage(page);
  rad.oppnaIRegistret = l.reg;
  rad.oppnaOvriga = l.ovriga;
  rad.oppnaTotalt = l.reg.length + l.ovriga.length;
  if (r.dialog && await page.evaluate(() => document.getElementById('panel').classList.contains('open'))) rad.dialogStangdeInteSidopanelen = true;
  rad.stangsatt = await page.evaluate(([s, o, rg]) => window.__sm.stangsatt(s, o ? document.querySelector(o) : null, rg), [r.rot, r.oppnare, !!r.rullgardin]);
  rad.primar = await page.evaluate((s) => window.__sm.primar(s), r.rot);
  rad.tecken = await page.evaluate((s) => window.__sm.tecken(s), r.rot);
  const fok = await fokusLage(page, r.rot, id, r.oppnare);
  rad.fokusOppning = { plats: fok.plats, beskrivning: fok.beskrivning, ok: r.fokusKrav === false ? null : fok.plats === 'krysset' || fok.plats === 'i-ytan' || (fok.plats === 'oppnaren' && !!r.rullgardin) };
  const ariaExp = r.oppnare && r.markeras !== false ? await page.evaluate((s) => document.querySelector(s)?.getAttribute('aria-expanded') ?? null, r.oppnare) : null;
  rad.oppnare = { ariaExpanded: ariaExp, fyllning: null };
  // Skärmbild och namnlista medan ytan är öppen
  const bildnamn = `${enhetNamn}--${id}.png`;
  await page.screenshot({ path: path.join(ut, 'bild', bildnamn), scale: 'css' }).catch(() => {});
  rad.bild = `bild/${bildnamn}`;
  for (const k of await page.evaluate((s) => window.__sm.knappar(s), r.rot)) namnlosaAlla.push({ enhet: enhetNamn, lage: id, ...k });

  // Escape
  await page.keyboard.press('Escape');
  let escStangd = await oppen.stangd(1800);
  let escTryck = 1;
  // Escape stänger den översta ytan först (granskningen 2026-12-20, A1): stängde trycket något som låg ovanpå (till exempel händelsekortet över
  // turkortet), trycks Escape igen, högst tre gånger, och antalet tryck står i esc.tryck
  for (let fore = l.reg.length + l.ovriga.length; !escStangd && escTryck < 3; escTryck++) {
    const nu = await lage(page), antal = nu.reg.length + nu.ovriga.length;
    if (antal >= fore) break;
    fore = antal;
    await page.keyboard.press('Escape');
    escStangd = await oppen.stangd(1800);
  }
  await page.waitForTimeout(150);
  let esc = { stanger: escStangd, tryck: escTryck };
  if (escStangd) {
    const f = await fokusLage(page, r.rot, id, r.oppnare);
    // Fokus ska tillbaka till knappen som öppnade ytan. Är den inte synlig (Meny på mobil är hopfälld) finns inget att kräva.
    esc.fokusTillbaka = r.fokusKrav !== false && (r.oppnare || registrerad) ? (f.oppnareSynlig ? f.plats === 'oppnaren' : null) : null;
    esc.fokusEfter = f.beskrivning;
  }
  rad.escape = esc;

  // Kryss: ett klick på stängsättet
  if (rad.stangsatt.typ !== 'saknas') {
    try {
      if (!escStangd || await oppen.ar()) await ladda(page);
      await oppna();
      const k = await page.evaluateHandle(([s, o, rg]) => window.__sm.hittaStang(s, o ? document.querySelector(o) : null, rg).el, [r.rot, r.oppnare, !!r.rullgardin]);
      const el = k.asElement();
      if (el) {
        // noWaitAfter: Lämna turen skriver om adressen, och Playwright väntade då på en navigering som aldrig kom (klicket stängde turen men räknades som fel; granskningen 2026-12-20, A1)
        if (pekenhet) await el.tap({ timeout: 3000, noWaitAfter: true }); else await el.click({ timeout: 3000, noWaitAfter: true });
        const st = await oppen.stangd(1800);
        await page.waitForTimeout(150);
        const f = await fokusLage(page, r.rot, id, r.oppnare);
        rad.kryssKlick = { stanger: st, fokusTillbaka: st && r.fokusKrav !== false && (r.oppnare || registrerad) ? (f.oppnareSynlig ? f.plats === 'oppnaren' : null) : null };
      }
    } catch (e) { rad.kryssKlick = { stanger: null, fel: String(e.message).split('\n')[0].slice(0, 100) }; }
  }

  // Tryck utanför: en tom plats på kartan (en punkt där elementFromPoint ger canvas och som inte ligger i ytan)
  try {
    if (await oppen.ar().catch(() => false)) await page.keyboard.press('Escape');
    await rensa(page, false); await oppna();
    const punkt = await page.evaluate((s) => {
      const rot = document.querySelector(s);
      // Rutnät över skärmen, mitten först: första punkten där elementet överst är kartans canvas och inte ligger i ytan
      const kand = [];
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) kand.push([(i + 0.5) / 12, (j + 0.5) / 12]);
      kand.sort((a, b) => Math.hypot(a[0] - 0.5, a[1] - 0.5) - Math.hypot(b[0] - 0.5, b[1] - 0.5));
      // En punkt på en linje räknas inte som tom (#3522): ett tryck på en linje öppnar linjens ruta med flit. Linjens ruta på mobil "stängde inte"
      // förut för att punkten närmast mitten låg på Atlantkabeln, som rutan just visade, och trycket öppnade den igen.
      const h = window.__stangmatning?.app;
      const paLinje = (x, y) => { try { const ll = h?.globe && !h.globe.canvas?.hidden ? h.globe.pickLatLon(x, y) : null; return !!(ll && h.routeView?.hitAt(ll, 'touch')); } catch { return false; } };
      for (const [fx, fy] of kand) { const x = Math.round(innerWidth * fx), y = Math.round(innerHeight * fy); const el = document.elementFromPoint(x, y); if (el && el.tagName === 'CANVAS' && !(rot && rot.contains(el)) && !paLinje(x, y)) return [x, y]; }
      return null;
    }, r.rot);
    if (punkt) {
      if (pekenhet) await page.touchscreen.tap(punkt[0], punkt[1]); else await page.mouse.click(punkt[0], punkt[1]);
      const st = await oppen.stangd(1500);
      rad.utanfor = { stanger: st, forvantat: forvantanUtanfor(grupp, id) };
    } else rad.utanfor = { stanger: null, forvantat: null, notis: 'ingen tom kartplats att trycka på' };
  } catch (e) { rad.utanfor = { stanger: null, forvantat: null, notis: String(e.message).split('\n')[0].slice(0, 100) }; if (process.env.STANG_DEBUG) console.log(e.message); }
  return rad;
}

for (const enhetNamn of enheter) {
  const profil = enhetsprofil(enhetNamn);
  PEK = !!profil.puls;
  const pekenhet = !!profil.puls;
  const { ctx, page, fel } = await nyttKontext(profil);
  await ladda(page);
  const vy = page.viewportSize();
  const smal = await page.evaluate(() => matchMedia('(max-width: 760px)').matches);
  if (!krokar.app) meddelanden.push('VARNING: raden `const app = {…}` i js/main.js hittades inte, så stängregistret nås inte och inga ytor mäts. Uppdatera APP_RAD i stangmatning.mjs.');
  const enhet = { namn: enhetNamn, vy: `${vy.width}×${vy.height}`, pekenhet, smal, rader: [] };
  // Öppet vid start (det en besökare ser innan hen gjort något) och namnlistan för startläget
  const start = await lage(page);
  enhet.oppetVidStart = start;
  for (const k of await page.evaluate(() => window.__sm.knappar(null))) namnlosaAlla.push({ enhet: enhetNamn, lage: 'start', ...k });
  const ytor = krokar.app ? await registerLista(page) : [];
  const utanRecept = ytor.filter((y) => !RECEPT[y.id]).map((y) => y.id);
  const regIds = new Set(ytor.map((y) => y.id));
  for (const y of ytor) {
    const r = RECEPT[y.id];
    if (urval && !urval.includes(y.id)) continue;
    if (!r) { enhet.rader.push({ id: y.id, grupp: y.group, nadd: false, orsak: 'inget recept (ny yta: lägg till i RECEPT i stangmatning.mjs)', problem: [] }); continue; }
    if (r.smal != null && r.smal !== smal) continue;
    process.stdout.write(`${enhetNamn} ${y.id} … `);
    let rad;
    try { rad = await mataYta(page, y.id, r, y.group, pekenhet, enhetNamn, true); } catch (e) { rad = { id: y.id, grupp: y.group, nadd: false, orsak: String(e.message).split('\n')[0].slice(0, 120) }; await ladda(page).catch(() => {}); }
    rad.grupp = y.group;
    rad.problem = tolkaYta(rad, { pekenhet });
    if (rad.dialogStangdeInteSidopanelen) rad.problem.push('flera-oppna');
    enhet.rader.push(rad);
    console.log(rad.nadd ? (rad.problem.join(', ') || 'ok') : `ej nådd (${rad.orsak})`);
  }
  // Recept som saknas i registret (på den här skärmbredden) nämns inte: de gäller bara andra bredder (smal/bred) eller ytor som tagits bort.
  for (const [id, r] of Object.entries(UTANFOR)) {
    if (urval && !urval.includes(id)) continue;
    process.stdout.write(`${enhetNamn} ${id} (utanför registret) … `);
    let rad;
    try { rad = await mataYta(page, id, r, 'utanför registret', pekenhet, enhetNamn, false); } catch (e) { rad = { id, nadd: false, orsak: String(e.message).split('\n')[0].slice(0, 120) }; await ladda(page).catch(() => {}); }
    rad.grupp = 'utanför registret';
    rad.problem = tolkaYta(rad, { pekenhet });
    if (r.folj && rad.nadd) { // Följ-provet (#3577): koderna från tolkaFolj läggs till i problemkolumnen, och måtten hamnar i tabellen "Följ plats och paus"
      try { rad.folj = await foljProv(page, id, r, pekenhet); const fp = tolkaFolj(rad.folj, { pekenhet }); for (const k of fp) if (!rad.problem.includes(k)) rad.problem.push(k); foljAlla.push({ enhet: enhetNamn, lage: id, folj: rad.folj, problem: fp }); }
      catch (e) { foljAlla.push({ enhet: enhetNamn, lage: id, folj: null, problem: ['ej-nadd'] }); meddelanden.push(`${enhetNamn}: Följ-provet för ${id} gick inte att köra (${String(e.message).split('\n')[0].slice(0, 80)})`); await ladda(page).catch(() => {}); }
    }
    enhet.rader.push(rad);
    console.log(rad.nadd ? (rad.problem.join(', ') || 'ok') : `ej nådd (${rad.orsak})`);
  }
  enhet.utanRecept = utanRecept;

  // Lägen som bara läses för namnlistan (inga ytor): Platt karta och Upptäcktsresor har egna knappar (zoom, ram, Affisch)
  for (const [lage, oppna] of Object.entries(NAMNLAGEN)) {
    try {
      await ladda(page); await oppna(page); await page.waitForTimeout(1200);
      for (const k of await page.evaluate(() => window.__sm.knappar(null))) namnlosaAlla.push({ enhet: enhetNamn, lage, ...k });
      const bild = `${enhetNamn}--${lage}.png`;
      await page.screenshot({ path: path.join(ut, 'bild', bild), scale: 'css' }).catch(() => {});
    } catch (e) { meddelanden.push(`${enhetNamn}: läget ${lage} gick inte att nå för namnlistan (${String(e.message).split('\n')[0].slice(0, 80)})`); }
  }

  // Staplade ytor
  if (!flagga('utan-par') && krokar.app) {
    const recept = (id) => RECEPT[id] || UTANFOR[id];
    const oppetNu = async (id) => (regIds.has(id) ? registerOppen(page, id) : synligRot(page, recept(id).rot));
    const vantaPaOppen = (id) => (regIds.has(id) ? vantaOppen(page, id, 5000) : page.waitForFunction((sel) => { const e = document.querySelector(sel); return e && !e.hidden && window.__sm.synlig(e); }, recept(id).rot, { timeout: 5000 }));
    for (const [a, b] of PAR) {
      if (urval && !(urval.includes(a) && urval.includes(b))) continue;
      const ra = recept(a), rb = recept(b);
      if (!ra || !rb || (RECEPT[a] && !regIds.has(a)) || (RECEPT[b] && !regIds.has(b)) || (ra.smal != null && ra.smal !== smal) || (rb.smal != null && rb.smal !== smal)) continue;
      const q = { enhet: enhetNamn, a, b, efterA: [], efterB: [], tackta: [] };
      try {
        await ladda(page);
        await ra.oppna?.(page); await vantaPaOppen(a); await page.waitForTimeout(500);
        const la = await lage(page); q.efterA = [...la.reg, ...la.ovriga];
        await rb.oppna?.(page); await vantaPaOppen(b).catch(() => {}); await page.waitForTimeout(650);
        const lb = await lage(page); q.efterB = [...lb.reg, ...lb.ovriga];
        q.bOppen = await oppetNu(b).catch(() => null);
        // Stängsättet för varje yta som är öppen efter B (registret och korten): täcks det av något annat?
        const oppna = [...new Set([...lb.reg, ...lb.ovriga.filter((id) => UTANFOR[id])])];
        for (const id of oppna) {
          const rr = recept(id); if (!rr) continue;
          const st = await page.evaluate(([sel, o, rg]) => window.__sm.stangsatt(sel, o ? document.querySelector(o) : null, rg), [rr.rot, rr.oppnare, !!rr.rullgardin]);
          if (st.tackt) q.tackta.push(`${id}: ${st.namn || st.typ} täcks av ${st.tackt}`);
        }
        if (q.tackta.length) { // en skärmbild när ett stängsätt täcks, som belägg
          q.bild = `bild/${enhetNamn}--par-${a}+${b}.png`;
          await page.screenshot({ path: path.join(ut, q.bild), scale: 'css' }).catch(() => { q.bild = null; });
        }
      } catch (e) { q.fel = String(e.message).split('\n')[0].slice(0, 100); }
      parAlla.push(q);
      console.log(`${enhetNamn} ${a} + ${b}: ${q.efterB.join(' + ') || q.fel || '–'}`);
    }
  }
  enhet.sidfel = fel.slice(0, 5);
  alla.push(enhet);
  await ctx.close();
}
await browser.close(); server.close();

// ---------- Namnlistan ----------
// En knapp räknas en gång per enhet; läget där den först sågs står kvar, övriga lägen läggs till.
const sedd = new Map();
for (const k of namnlosaAlla) {
  const status = namnStatus(k);
  if (status === 'synligt') continue;
  if (status === 'bara-tillgangligt' && /^(input|select|textarea)/.test(k.element)) continue; // ett formulärfält med etikett är ingen ikon
  const nyckel = `${k.enhet}|${k.element}|${k.ariaLabel || k.title || k.text}`;
  if (sedd.has(nyckel)) { const s = sedd.get(nyckel); if (!s.lage.split(', ').includes(k.lage)) s.lage += `, ${k.lage}`; continue; }
  sedd.set(nyckel, { enhet: k.enhet, lage: k.lage, element: k.element, status, namn: k.ariaLabel || k.labelledbyText || k.title || k.bildAlt || (k.text || '').trim(), storlek: k.storlek });
}
const namn = grupperaNamn([...sedd.values()]);

// ---------- Skriv ut ----------
const meta = { datum: new Date().toISOString().slice(0, 10), sajt: path.basename(site), ref: arg('ref', ''), enheter, hooks: krokar, meddelanden };
const rapport = rapportMarkdown({ meta, enheter: alla, par: parAlla, namn });
const extra = [];
if (meddelanden.length) extra.push('', '## Meddelanden', '', ...meddelanden.map((m) => `- ${m}`));
for (const e of alla) {
  if (e.utanRecept?.length) extra.push(`- ${e.namn}: ytor i registret utan recept: ${e.utanRecept.join(', ')}`);
  if (e.sidfel?.length) extra.push(`- ${e.namn}: sidfel under mätningen: ${e.sidfel.join(' | ')}`);
}
if (foljAlla.length) {
  extra.push('', '## Följ plats och paus (#3577)', '',
    'Mätt vid första pausen efter Spela, med riktiga tryck, på en andra öppning av ytan efter stängmätningen. Förklaring av kolumnerna: se Följ-delen i `tools/anvandartest/README.md`. **Meny stoppar spelet** = Fortsätt och Meny trycks samtidigt: står året kvar efter 3,5 s har menyn pausat spelningen.', '',
    foljRapportMarkdown(foljAlla), '', '**Problemkoder (Följ plats):**', '', foljProblemLista(), '');
}
const startrader = alla.map((e) => `- ${e.namn}: öppet vid start: ${[...e.oppetVidStart.reg, ...e.oppetVidStart.ovriga].join(', ') || 'inget'}`);
fs.writeFileSync(path.join(ut, 'rapport.md'), [rapport, '## Öppet vid start', '', ...startrader, ...extra, ''].join('\n'));
fs.writeFileSync(path.join(ut, 'data.json'), JSON.stringify({ meta, enheter: alla, par: parAlla, namn, folj: foljAlla }, null, 1));
console.log('Klart: ' + path.join(ut, 'rapport.md'));
process.exit(0);
