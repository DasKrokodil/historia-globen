// Den växlande grundkartan (#1420, del av #397) i en riktig webbläsare. Ingen rad i data/bildlager.json byter hela kartan i dag
// (domains saknas), så provet lägger in en provrad med domains ["human"] och en liten vektorkarta (en ruta över Stilla havet,
// som är hav i dag) genom att svara på hämtningarna. Kontrollerar att märkningen syns när grundkartan inte är dagens och försvinner
// när året lämnar skivan, att kartan i Platt vy byter land och går tillbaka, att den gamla kartan står kvar tills den nya är laddad
// och att inga konsolfel uppstår. Starta sidan på en egen port först:
//   python3 -m http.server 8001 &      (eller dist/ efter scripts/build-site.sh)
//   NODE_PATH=<Playwrights node_modules> [THREE_LOCAL=<three.module.js>] node tests/grundkarta.webblasare.mjs 8001
import { createRequire } from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = `http://localhost:${Number(process.argv[2] || 8001)}/`;

// Rutan: lon −170…−130, lat −20…20, i land.json-formen (4096 × 2048, X = (lon + 180) / 360 · W, Y = (90 − lat) / 180 · H)
const PROV_LAND = { width: 4096, height: 2048, path: 'M114 796H569V1251H114Z' };
const LABEL = 'Rekonstruktion: provkarta';
const row = {
  id: 'provkarta', kind: 'grund', name: { sv: 'Provkarta' }, label: { sv: LABEL }, domains: ['human'],
  slices: [{ id: 'provkarta-1', format: 'vektor', file: 'data/provkarta.json', title: { sv: 'Provskivan' }, caveat: { sv: 'Bara ett prov.' }, from: 1000, to: 1100,
    sources: ['finns-inte'], review: 'source-checked', license: 'CC0' }],
};

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
let failed = 0;
const check = async (name, fn) => {
  try { await fn(); console.log(`  OK   ${name}`); } catch (e) { failed++; console.log(`  FEL  ${name}: ${e.message}`); }
};

async function open(year, { holdLand = false } = {}) {
  const context = await browser.newContext({ locale: 'sv-SE', viewport: { width: 1400, height: 900 } });
  if (process.env.THREE_LOCAL) {
    await context.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js', route => route.fulfill({
      contentType: 'application/javascript', body: fs.readFileSync(process.env.THREE_LOCAL, 'utf8') }));
  }
  await context.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  await context.route('**/data/bildlager.json', async route => {
    const res = await route.fetch(); const doc = await res.json();
    await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ...doc, layers: [...doc.layers, row] }) });
  });
  const gate = { open: !holdLand, release: null }; gate.wait = new Promise(r => { gate.release = () => { gate.open = true; r(); }; });
  await context.route('**/data/provkarta.json', async route => {
    if (!gate.open) await gate.wait;
    await route.fulfill({ contentType: 'application/json', body: JSON.stringify(PROV_LAND) });
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com|ERR_FAILED/.test(`${m.location()?.url} ${m.text()}`)) errors.push(m.text()); });
  await page.goto(`${base}#y=${year}&lang=sv`);
  await page.waitForFunction(() => !document.getElementById('loading') || document.getElementById('loading').hidden || getComputedStyle(document.getElementById('loading')).display === 'none', null, { timeout: 90000 });
  return { page, context, errors, gate };
}

/** Färgen på Platt vys karta mitt i provrutan (lon −150, lat 0) som [r, g, b]. */
async function flatPixel(page) {
  return page.evaluate(() => {
    const c = document.getElementById('flat-canvas');
    const x = Math.round((-150 + 180) / 360 * c.width), y = Math.round(c.height / 2);
    return [...c.getContext('2d', { willReadFrequently: true }).getImageData(x, y, 1, 1).data].slice(0, 3);
  });
}
const isParchment = ([r, g, b]) => r > 160 && g > 140 && b > 100 && r > b + 30; // #cdb88d
const isSea = ([r, g, b]) => b > r + 15 && r < 80;                              // #15354f–#1b3b55
const noteText = page => page.evaluate(() => document.querySelector('[data-image-note="provkarta"]')?.textContent ?? null);

async function openFlat(page) {
  await page.locator('#btn-flat').click();
  await page.waitForFunction(() => !document.getElementById('flat-view').hidden, null, { timeout: 15000 });
}

await check('året i skivan: märkningen står i teckenförklaringen och Platt vy ritar den forntida kartan', async () => {
  const { page, context, errors } = await open(1050);
  try {
    await page.waitForFunction(() => document.querySelector('[data-image-note="provkarta"]'), null, { timeout: 20000 });
    // Är märkningen ensam i teckenförklaringen står radens label som dess rubrik (knappen), annars som egen rad; resten i brödtexten
    const text = await page.evaluate(() => document.querySelector('.rl-toggle')?.textContent + ' ' + document.querySelector('[data-image-note="provkarta"]')?.textContent);
    for (const part of [LABEL, 'Provskivan', 'Bara ett prov.', 'CC0']) assert.ok(text.includes(part), `märkningen saknar "${part}": ${text}`);
    await openFlat(page);
    await page.waitForFunction(() => { const c = document.getElementById('flat-canvas'); return c.width > 0; });
    await page.waitForTimeout(500);
    const px = await flatPixel(page);
    assert.ok(isParchment(px), `rutan över Stilla havet ska vara land i den forntida kartan, fick ${px}`);
    assert.deepEqual(errors, [], errors.join('\n'));
  } finally { await context.close(); }
});

await check('året utanför skivan: ingen märkning och dagens karta (hav över Stilla havet)', async () => {
  const { page, context, errors } = await open(1500);
  try {
    assert.equal(await noteText(page), null, 'ingen märkning när kartan är dagens');
    await openFlat(page);
    await page.waitForTimeout(500);
    const px = await flatPixel(page);
    assert.ok(isSea(px), `dagens karta har hav där, fick ${px}`);
    assert.deepEqual(errors, [], errors.join('\n'));
  } finally { await context.close(); }
});

await check('tidslinjen in i skivan och ut igen: kartan byter och går tillbaka, märkningen följer', async () => {
  const { page, context, errors } = await open(1500);
  try {
    await openFlat(page);
    const setYear = async y => { await page.evaluate(year => { location.hash = `#y=${year}&lang=sv`; }, y); await page.waitForTimeout(800); };
    await setYear(1050);
    await page.waitForFunction(() => document.querySelector('[data-image-note="provkarta"]'), null, { timeout: 20000 });
    assert.ok(isParchment(await flatPixel(page)), 'forntida karta i skivan');
    await setYear(1500);
    await page.waitForFunction(() => !document.querySelector('[data-image-note="provkarta"]'), null, { timeout: 20000 });
    assert.ok(isSea(await flatPixel(page)), 'dagens karta igen efter skivan');
    assert.deepEqual(errors, [], errors.join('\n'));
  } finally { await context.close(); }
});

await check('den gamla kartan står kvar och märkningen väntar tills den nya kartan är laddad', async () => {
  const { page, context, gate, errors } = await open(1050, { holdLand: true });
  try {
    await openFlat(page);
    await page.waitForTimeout(800);
    assert.equal(await noteText(page), null, 'ingen märkning medan kartan laddas: den ska beskriva det som ritas');
    assert.ok(isSea(await flatPixel(page)), 'dagens karta står kvar under laddningen (ingen tom eller blinkande karta)');
    gate.release();
    await page.waitForFunction(() => document.querySelector('[data-image-note="provkarta"]'), null, { timeout: 20000 });
    await page.waitForTimeout(500);
    assert.ok(isParchment(await flatPixel(page)), 'forntida karta när den är laddad');
    assert.deepEqual(errors, [], errors.join('\n'));
  } finally { await context.close(); }
});

await check('det skarpa utsnittet och regionvyn ritar samma land som grundkartan (baseLand), och affischen får märkningen', async () => {
  const { page, context, errors } = await open(1500);
  try {
    const r = await page.evaluate(async () => {
      const { Globe } = await import('/js/globe.js');
      const { createPoster, baseMapNoteText } = await import('/js/ui/poster.js');
      const pick = (today, land, fine) => Globe.prototype.baseLand.call({ baseIsToday: today, _land: land, detail: { fineLand: fine } });
      const blank = document.createElement('canvas'); blank.width = 4096; blank.height = 2048;
      const { canvas } = createPoster({ baseCanvas: blank, overlayCanvas: blank, year: 1050, events: [], mapNote: baseMapNoteText({ title: 'Rekonstruktion: provkarta', text: 'Bara ett prov.', credit: 'CC0' }) });
      return { today: pick(true, 'grov', 'fin'), todayNoFine: pick(true, 'grov', null), unset: pick(undefined, 'grov', 'fin'), other: pick(false, 'forntida', 'fin'), poster: [canvas.width, canvas.height] };
    });
    assert.equal(r.today, 'fin', 'dagens karta: den finare kusten');
    assert.equal(r.todayNoFine, 'grov'); assert.equal(r.unset, 'fin', 'utan val gäller dagens karta som förut');
    assert.equal(r.other, 'forntida', 'en annan grundkarta: skivans eget land, aldrig dagens finare kust');
    assert.deepEqual(r.poster, [3508, 2480]);
    assert.deepEqual(errors, [], errors.join('\n'));
  } finally { await context.close(); }
});

await browser.close();
if (failed) { console.log(`${failed} kontroll(er) föll`); process.exit(1); }
console.log('grundkarta.webblasare: ok');
