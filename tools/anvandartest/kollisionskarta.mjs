#!/usr/bin/env node
// Kollisionskartan (förstudien docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md, lager A, #3394).
// Går igenom lägen × skärmstorlekar på en byggd kopia av sidan och mäter vad som ligger i vägen för vad. Ingen agent i loopen.
//   node tools/anvandartest/kollisionskarta.mjs --site <byggd sida> --ut <mapp> [--enheter iphone13,ipad,dator] [--lagen start,samtidigt,...] [--ar 1945]
// --ar sätter året (som i "Hoppa till år": "1945", "2500 f.Kr.") före varje läge; utan --ar står året som vid ett första besök.
// Lägena alla-händelser och alla-händelser-platt väljer förvalet Alla händelser i Lager (och Platt karta) och ligger sist i listan,
// eftersom valet sparas i localStorage (hg-vy) och annars skulle gälla de lägen som kommer efter (#3502).
// Läget nås med sidans egna knappar (id). Kan ett läge inte nås på en enhet står det "ej nådd" i rapporten, det är inget fel i mätningen.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { enhetsprofil } from './enheter.mjs';
import { mat } from './matt.mjs';

const require = createRequire(import.meta.url);
const arg = (n, s) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : s; };
const site = path.resolve(arg('site'));
const ut = path.resolve(arg('ut'));
const enheter = arg('enheter', 'iphone13,ipad,dator').split(',');
const ar = arg('ar', null);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
fs.mkdirSync(path.join(ut, 'bild'), { recursive: true });

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(site, p);
  if (!f.startsWith(site) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const bas = `http://127.0.0.1:${server.address().port}/`;

// Öppnar en knapp som kan ligga i Meny (mobil) eller Mer. Returnerar false om den inte går att nå.
async function klicka(page, sel) {
  const syns = async () => page.locator(sel).first().isVisible().catch(() => false);
  if (!(await syns())) for (const via of ['#more-toggle', '#btn-more']) {
    if (await page.locator(via).first().isVisible().catch(() => false)) { await page.locator(via).first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500); }
    if (await syns()) break;
  }
  if (!(await syns())) return false;
  await page.locator(sel).first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(900);
  return true;
}
const förstaIPanel = (page) => page.evaluate(() => {
  const k = [...document.querySelectorAll('#panel button')].find((b) => b.checkVisibility && b.checkVisibility() && !b.closest('.panel-head, .panel-filterbar, .panel-tabs, #panel-filters') && !b.classList.contains('link-btn'));
  if (!k) return false; k.click(); return true;
});

// Hoppar till ett år med sidans egen "Hoppa till år" (#year-jump), så att året sätts som en besökare sätter det.
async function hoppaTillÅr(page, text) {
  if (!(await klicka(page, '#year-jump'))) return false;
  await page.locator('#jump-input').fill(text);
  await page.locator('#jump-input').press('Enter');
  await page.waitForTimeout(1200);
  return true;
}
async function allaHändelser(page) {
  if (!(await klicka(page, '#btn-layers'))) return false;
  const chip = page.locator('.view-chip[data-view="standard"]').first();
  if (!(await chip.isVisible().catch(() => false))) return false;
  await chip.click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(1200);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  if (await page.locator('#layer-menu').isVisible().catch(() => false)) { await page.locator('#btn-layers').click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(600); }
  return (await page.locator('.view-chip[data-view="standard"][aria-pressed="true"]').count()) > 0;
}

const LÄGEN = {
  start: async () => true,
  'visste-du-läs-mer': async (p) => { const l = p.getByText('Läs mer').first(); if (!(await l.isVisible().catch(() => false))) return false; await l.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(900); return true; },
  samtidigt: (p) => klicka(p, '#btn-panel'),
  // Händelselagret är av vid första besöket (listan säger "Slå på Händelser"): slå på det, öppna sedan första raden
  'samtidigt+händelse': async (p) => {
    if (!(await klicka(p, '#btn-panel'))) return false;
    const på = p.locator('.panel-enable-events').first();
    if (await på.isVisible().catch(() => false)) { await på.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1200); }
    const ok = await förstaIPanel(p); await p.waitForTimeout(1000); return ok;
  },
  'sök-och-följ': (p) => klicka(p, '#btn-focus'),
  lager: (p) => klicka(p, '#btn-layers'),
  turer: (p) => klicka(p, '#btn-tour'),
  mer: (p) => klicka(p, '#btn-more'), // finns bara på dator och surfplatta; i mobil ligger innehållet direkt i Meny
  hjälp: (p) => klicka(p, '#btn-help'),
  källor: (p) => klicka(p, '#btn-sources'),
  'för-lärare': (p) => klicka(p, '#btn-teacher'),
  inställningar: (p) => klicka(p, '#btn-settings'),
  'dagens-citat': (p) => klicka(p, '#btn-quote'),
  introduktion: (p) => klicka(p, '#btn-intro'),
  språk: (p) => klicka(p, '#btn-lang'),
  årshopp: (p) => klicka(p, '#year-jump'),
  'platt-karta': (p) => klicka(p, '#btn-flat'),
  upptäcktsresor: (p) => klicka(p, '#btn-discovery'),
  förhistoria: async (p) => { const ok = await klicka(p, 'button.door-prev'); await p.waitForTimeout(1200); return ok; },
  // Förvalet Alla händelser (#3502): öppna Lager, välj förvalet, stäng Lager igen. Platt karta ovanpå i det andra läget.
  'alla-händelser': (p) => allaHändelser(p),
  'alla-händelser-platt': async (p) => {
    if (!(await allaHändelser(p)) || !(await klicka(p, '#btn-flat'))) return false;
    await p.waitForTimeout(1500); return true;
  },
};
const lagen = arg('lagen') ? arg('lagen').split(',') : Object.keys(LÄGEN);

const { chromium } = require('playwright');
const browser = await chromium.launch();
const resultat = [];
for (const enhet of enheter) {
  const profil = enhetsprofil(enhet);
  const troskel = { tryck: profil.puls ? 44 : 24, text: 12 };
  const ctx = await browser.newContext({ ...profil.ctx, locale: 'sv-SE' });
  const page = await ctx.newPage();
  const konsol = [];
  page.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => konsol.push('SIDFEL ' + e.message.slice(0, 160)));
  for (const läge of lagen) {
    const rad = { enhet, läge };
    try {
      await page.goto(bas, { waitUntil: 'load' });
      await page.waitForTimeout(3500);
      konsol.length = 0;
      if (ar) rad.år = (await hoppaTillÅr(page, ar)) ? ar : 'ej satt';
      rad.nådd = await LÄGEN[läge](page);
      if (rad.nådd) {
        await page.waitForTimeout(500);
        rad.mått = await page.evaluate(mat, troskel);
        rad.konsolfel = [...konsol];
        const bild = `${enhet}--${läge.replace(/[^a-zåäö0-9+-]/gi, '_')}.png`;
        await page.screenshot({ path: path.join(ut, 'bild', bild) });
        rad.bild = `bild/${bild}`;
      }
    } catch (e) { rad.nådd = false; rad.fel = String(e.message).split('\n')[0]; }
    resultat.push(rad);
    process.stdout.write(`${enhet} ${läge}: ${rad.nådd ? 'ok' : 'ej nådd'}\n`);
  }
  await ctx.close();
}
await browser.close(); server.close();
fs.writeFileSync(path.join(ut, 'kollisionskarta.json'), JSON.stringify(resultat, null, 1));

// Sammanfattning
const rader = ['# Kollisionskarta', '', `Enheter: ${enheter.join(', ')}. Mäts mot ${enheter.map((e) => `${e} (träffyta under ${enhetsprofil(e).puls ? 44 : 24} px)`).join(', ')}. Träffytor mäts på elementets egen ruta, osynliga ::after-ytor räknas inte.`, '',
  '| Enhet | Läge | Täckta knappar | Små träffytor | Text <12 px | Utanför skärm | Överlapp | Fri glob % | Horis. scroll | Konsolfel | Tidslinjens markeringar |', '|---|---|---|---|---|---|---|---|---|---|---|'];
for (const r of resultat) {
  if (!r.nådd) { rader.push(`| ${r.enhet} | ${r.läge} | ej nådd | | | | | | | |`); continue; }
  const m = r.mått;
  rader.push(`| ${r.enhet} | ${r.läge} | ${m.tackta.length} | ${m.sma.length} | ${m.litenText.length} | ${m.utanfor.length} | ${m.overlapp.length} | ${m.fri_glob_procent} | ${m.horisontell_scroll ? 'JA' : 'nej'} | ${r.konsolfel.length} | ${m.tidslinjemarkeringar.antal} st, minst ${m.tidslinjemarkeringar.minsta} |`);
}
rader.push('', '## Detaljer (täckta knappar, utanför skärm och överlapp)', '');
for (const r of resultat.filter((x) => x.nådd)) {
  const m = r.mått;
  if (!m.tackta.length && !m.utanfor.length && !m.overlapp.length) continue;
  rader.push(`### ${r.enhet} · ${r.läge}`, '');
  for (const t of m.tackta.slice(0, 12)) rader.push(`- **Täckt:** ${t.knapp} (${t.rutor}) täcks av ${t.tacks_av}`);
  for (const t of m.utanfor.slice(0, 8)) rader.push(`- **Utanför skärmen:** ${t.panel} ${t.ruta}`);
  for (const t of m.overlapp.slice(0, 8)) rader.push(`- **Överlapp:** ${t.a} × ${t.b} (${t.yta} px²)`);
  rader.push('');
}
fs.writeFileSync(path.join(ut, 'kollisionskarta.md'), rader.join('\n'));
console.log('Klart: ' + path.join(ut, 'kollisionskarta.md'));
