// Mätning av flödesmotorn (#399): bildfrekvensen med flödet i rörelse, i globvyn och Platt vy, på dator och i en mobilprofil med
// processorn strypt fyra gånger. Ingen kontroll (heter inte *.test.mjs och ingår inte i webblasare.mjs); resultatet står i
// docs/granskningar/2026-12-11-flodesmotor-matning.md.
//
//   python3 -m http.server 8000 &
//   NODE_PATH=/opt/node22/lib/node_modules THREE_LOCAL=/sökväg/three.module.js node tests/flodesmatning.mjs 8000
//
// Prickarna kommer ur provdata som skapas här, i minnet: provdatans fil (tests/fixtures/flodesprov.json) byts mot samma form med
// N prickar fördelade på provfilens etapper (syntetiska värden, aldrig i data/). Uppspelningen går med 1 år/s från 1750, så att
// lagerbilden ritas om en gång per sekund (som när en besökare spelar upp) och bildrutorna däremellan bara ritar flödet.
// Lägen: utan = appen som besökare ser den (inget flöde), snurr = utan flöde men med globen i rörelse varje bildruta (piltangenten
// varje bildruta; bara globvyn), sedan flödet med 0, 1 000 och 5 000 prickar.
// Miljövariabler: THREE_LOCAL (lokal three.js 0.160.0), SEK (mätsekunder, standard 8), LAGEN (till exempel "utan|snurr|0|1000|5000"),
// FLODESBREDD (flödesbildens bredd, standard appens 1024), JSON_UT (fil för rådata).
import { createRequire } from 'node:module';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const PORT = Number(process.argv[2] || 8000);
const BASE = `http://localhost:${PORT}/`;
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js'; // sidan hämtar three.js från egen domän sedan #4239, så THREE_LOCAL behövs inte
const THREE_LOCAL = process.env.THREE_LOCAL;
const SEK = Number(process.env.SEK || 8);
const LAGEN = (process.env.LAGEN || 'utan|snurr|0|1000|5000').split('|');
const FLODESBREDD = process.env.FLODESBREDD ? `&flodesbredd=${Number(process.env.FLODESBREDD)}` : '';
const utanFlode = mode => mode === 'utan' || mode === 'snurr';
const PROV = JSON.parse(fs.readFileSync(new URL('./fixtures/flodesprov.json', import.meta.url), 'utf8'));

/** Provdatans form med n prickar sammanlagt, jämnt fördelade på etapperna i provfilen. */
function provMed(n) {
  const legs = Object.entries(PROV.routes).flatMap(([id, legs]) => Object.keys(legs).map(i => [id, i]));
  const routes = {};
  legs.forEach(([id, i], k) => {
    const share = Math.floor(n / legs.length) + (k < n % legs.length ? 1 : 0);
    (routes[id] ??= {})[i] = [{ from: -10000, to: 3000, people: share * PROV.perParticle }];
  });
  return { ...PROV, routes };
}

async function measure(browser, profile, view, mode) {
  const context = await browser.newContext({ locale: 'sv-SE', ...profile.context });
  await context.addInitScript(() => {
    localStorage.setItem('hg-speed-ars', '1');
    localStorage.setItem('hg-ff-min', '1');
  });
  const page = await context.newPage();
  if (THREE_LOCAL) {
    const body = fs.readFileSync(THREE_LOCAL, 'utf8');
    await page.route(THREE_URL, r => r.fulfill({ status: 200, contentType: 'application/javascript', body }));
    await page.route(u => /fonts\.(googleapis|gstatic)\.com/.test(u.href), r => r.abort());
  }
  if (!utanFlode(mode)) await page.route(u => u.pathname.endsWith('/data/prov/flodesprov.json'), r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(provMed(Number(mode))) }));
  if (profile.cpu > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
  }
  await page.goto(`${BASE}${utanFlode(mode) ? '' : `?flodesprov=1${FLODESBREDD}`}#y=1750&l=routes,areas,events`);
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 180000 });
  if (!utanFlode(mode) && Number(mode) > 0) await page.waitForFunction(() => Number(document.getElementById('globe-canvas')?.dataset.flow?.split(',')[0]) > 0, null, { timeout: 60000 });
  // Inga pauser vid Visste du?-kortet under mätningen
  await page.evaluate(() => document.querySelectorAll('input[data-pause]').forEach(i => { if (i.checked) i.click(); }));
  if (view === 'platt') {
    await page.evaluate(() => document.getElementById('btn-flat').click());
    await page.waitForSelector('#flat-view', { state: 'visible', timeout: 30000 });
  }
  await page.evaluate(() => document.getElementById('btn-play').click());
  if (mode === 'snurr') await page.evaluate(() => {
    const c = document.getElementById('globe-canvas');
    const f = () => { c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' })); requestAnimationFrame(f); };
    f();
  });
  await page.waitForTimeout(2500);
  const res = await page.evaluate(async sek => {
    const read = () => (document.getElementById('globe-canvas')?.dataset.flow ?? '').split(',');
    const a = read();
    const gaps = [];
    let prev = performance.now();
    const t0 = prev;
    await new Promise(done => {
      const f = now => { gaps.push(now - prev); prev = now; if (now - t0 < sek * 1000) requestAnimationFrame(f); else done(); };
      requestAnimationFrame(f);
    });
    const b = read();
    const ms = performance.now() - t0;
    gaps.sort((x, y) => x - y);
    const q = p => gaps[Math.min(gaps.length - 1, Math.floor(p * gaps.length))];
    const frames = Number(b[1]) - Number(a[1]);
    return {
      fps: gaps.length / (ms / 1000), median: q(0.5), p95: q(0.95), particles: Number(b[0]) || 0,
      flowFps: a.length > 1 ? frames / (ms / 1000) : null,
      paintMs: a.length > 4 && frames > 0 ? (Number(b[4]) - Number(a[4])) / frames : null,
      playing: document.getElementById('btn-play').getAttribute('aria-pressed') === 'true',
      size: b[3] ?? null,
    };
  }, SEK);
  const renderer = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '?';
  });
  await context.close();
  return { ...res, renderer };
}

const PROFILES = [
  { name: 'dator', cpu: 1, context: { viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 } },
  { name: 'mobil 4×', cpu: 4, context: { viewport: { width: 400, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const out = [];
for (const profile of PROFILES) {
  for (const view of ['glob', 'platt']) {
    for (const mode of LAGEN) {
      if (mode === 'snurr' && view !== 'glob') continue;
      const r = await measure(browser, profile, view, mode);
      out.push({ profile: profile.name, view, mode, ...r });
      const f = n => (n == null ? '–' : n.toFixed(1));
      console.log(`${profile.name}\t${view}\t${mode}\tbilder/s ${f(r.fps)}\tmedian ${f(r.median)} ms\tp95 ${f(r.p95)} ms\tflödets bilder/s ${f(r.flowFps)}\tflöde ms/bild ${f(r.paintMs)}\tprickar ${r.particles}\tspelar ${r.playing}\t${r.size ?? ''}`);
    }
  }
}
console.log(`Grafik: ${out[0]?.renderer}`);
if (process.env.JSON_UT) fs.writeFileSync(process.env.JSON_UT, JSON.stringify(out, null, 1));
await browser.close();
