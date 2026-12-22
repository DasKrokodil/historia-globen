// Små layoutfel från persona-testet (#3407, del av #3394) i en riktig webbläsare:
//   U-11  bottenremsan på tidslinjen: markeringsnoten, skalraden, engångstipset och teckenförklaringen syns aldrig två åt gången,
//         och markeringsnoten försvinner efter ungefär fyra sekunder
//   U-10  lektionsläget har inga tomma rubriker i Meny (För skolan, och Utforska i mobil)
//   U-16  faktarutans text syns under bilden även i ett högt datorfönster (1400 × 900), där bilden förut fyllde hela rutan
//   U-17  en utfälld tur i Turer rullas in, så att Starta turen syns
// Starta sidan på en egen port först (källträdet duger, eller dist/ efter scripts/build-site.sh):
//   python3 -m http.server 8001 &
//   NODE_PATH=<Playwrights node_modules> [THREE_LOCAL=<three.module.js>] node tests/layoutfel-3407.webblasare.mjs 8001
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = `http://localhost:${Number(process.argv[2] || 8001)}/`;

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
let failed = 0;
const check = async (name, fn) => {
  try { await fn(); console.log(`  OK   ${name}`); } catch (e) { failed++; console.log(`  FEL  ${name}: ${e.message}`); }
};

/** Öppnar sidan i en egen kontext. Ger { page, context, errors }; anroparen stänger kontexten i finally. */
async function open({ width, height, touch = false, hash = '', storage = null }) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'sv-SE' });
  if (process.env.THREE_LOCAL) {
    await context.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js', route => route.fulfill({
      contentType: 'application/javascript', body: fs.readFileSync(process.env.THREE_LOCAL, 'utf8') }));
  }
  await context.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com|ERR_FAILED/.test(`${m.location()?.url} ${m.text()}`)) errors.push(m.text()); });
  if (storage) await page.addInitScript(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, storage);
  await page.goto(`${base}?ny=${Math.random().toString(36).slice(2)}${hash}`);
  await page.waitForFunction(() => !document.getElementById('loading') || document.getElementById('loading').hidden || getComputedStyle(document.getElementById('loading')).display === 'none', null, { timeout: 90000 });
  return { page, context, errors };
}

/** Vilka rader i bottenremsan som syns just nu (synliga för ögat: inte dolda, inte visibility:hidden, inte genomskinliga). */
const synligaRader = page => page.evaluate(() => {
  const synlig = el => {
    if (!el || el.hidden) return false;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0 && r.width > 0 && r.height > 0 && !!el.textContent.trim();
  };
  const legendText = [...document.querySelectorAll('#timeline-legend .tl-item')].some(synlig);
  return {
    mark: synlig(document.getElementById('timeline-mark-note')),
    scale: synlig(document.getElementById('timeline-scale-note')),
    tip: synlig(document.getElementById('year-tip')),
    legend: legendText,
  };
});
const antalSynliga = r => Object.values(r).filter(Boolean).length;

await check('bottenremsan: markeringsnot, skalrad, tips och teckenförklaring syns aldrig två åt gången (#3407, U-11)', async () => {
  const { page, context, errors } = await open({ width: 1400, height: 900, hash: '#y=1889&lang=sv' });
  try {
    // Första besöket: tipset syns och döljer teckenförklaringen
    await page.waitForFunction(() => !document.getElementById('year-tip').hidden, null, { timeout: 15000 });
    let r = await synligaRader(page);
    if (!r.tip || antalSynliga(r) !== 1) throw new Error(`vid första besöket ska bara tipset synas: ${JSON.stringify(r)}`);
    // Ett tangenttryck på reglaget som flyttar året över en skarv (Home går till reglagets första år, över alla skarvar) visar skalraden ("Här går tiden snabbare …", #3499), som tar över från tipset
    await page.focus('#track');
    await page.keyboard.press('Home');
    await page.waitForFunction(() => !document.getElementById('timeline-scale-note').hidden, null, { timeout: 15000 });
    r = await synligaRader(page);
    if (!r.scale || antalSynliga(r) !== 1) throw new Error(`skalraden ska synas ensam (tipset och teckenförklaringen döljs): ${JSON.stringify(r)}`);
    // Ett tryck på en markering visar noten, som tar över från skalraden
    const mark = page.locator('#track-ff .tff').first();
    if (!(await mark.count())) throw new Error('inga Visste du?-markeringar på tidslinjen');
    await mark.focus();
    await page.waitForFunction(() => !document.getElementById('timeline-mark-note').hidden, null, { timeout: 5000 });
    r = await synligaRader(page);
    if (!r.mark || antalSynliga(r) !== 1) throw new Error(`markeringsnoten ska synas ensam: ${JSON.stringify(r)}`);
    const text = (await page.textContent('#timeline-mark-note')).trim();
    if (!text) throw new Error('markeringsnoten är tom');
    // Efter ungefär fyra sekunder försvinner noten (och med den raden); därefter får skalraden eller teckenförklaringen synas igen
    const t0 = Date.now();
    await page.waitForFunction(() => document.getElementById('timeline-mark-note').hidden, null, { timeout: 8000 });
    const ms = Date.now() - t0;
    if (ms > 4600) throw new Error(`markeringsnoten stod kvar ${ms} ms efter att den visats (väntat cirka 4000)`);
    if ((await page.textContent('#timeline-mark-note')).trim() !== '') throw new Error('markeringsnotens text ligger kvar efter att den dolts');
    r = await synligaRader(page);
    if (antalSynliga(r) > 1) throw new Error(`efter noten ska högst en rad synas: ${JSON.stringify(r)}`);
    if (errors.length) throw new Error(`konsolfel: ${errors.join(' | ')}`);
  } finally { await context.close(); }
});

for (const [namn, vp] of [['dator', { width: 1400, height: 900 }], ['mobil', { width: 390, height: 844, touch: true }]]) {
  await check(`lektionsläget har inga tomma rubriker i Meny, ${namn} (#3407, U-10)`, async () => {
    const { page, context, errors } = await open({ ...vp, hash: '#t=andra-varldskriget&m=lektion&s=stalingrad&lang=sv' });
    try {
      await page.waitForFunction(() => document.querySelector('.app')?.classList.contains('lesson'), null, { timeout: 30000 });
      await page.click('#more-toggle');
      await page.evaluate(() => document.querySelectorAll('.menu-group-btn[aria-expanded="false"]').forEach(b => b.click()));
      await page.waitForTimeout(400);
      const tomma = await page.evaluate(() => {
        const synlig = el => { const cs = getComputedStyle(el), r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
        // En rubrik är tom om ingen synlig knapp eller länk hör till den. I smal skärm är rubriken en knapp (.menu-group-btn), i bred en etikett.
        const ut = [];
        for (const g of document.querySelectorAll('.menu-group')) {
          const label = g.querySelector('.menu-label, .menu-group-btn');
          if (![...g.querySelectorAll('.menu-label, .menu-group-btn')].some(synlig)) continue;
          const innehall = [...g.querySelectorAll('.menu-group-body button, .menu-group-body a')].filter(synlig).length;
          if (!innehall) ut.push(label.textContent.trim());
        }
        return ut;
      });
      if (tomma.length) throw new Error(`tomma rubriker syns: ${tomma.join(', ')}`);
      // Rubrikerna som har rader kvar ska finnas (så att provet inte godkänner att allt döljs)
      const rubriker = await page.evaluate(() => [...document.querySelectorAll('.menu-group')].filter(g => g.querySelector('.menu-group-body button, .menu-group-body a') && [...g.querySelectorAll('.menu-group-body button, .menu-group-body a')].some(e => e.getClientRects().length)).map(g => g.querySelector('.menu-label')).map(l => l.textContent.trim()));
      if (rubriker.length < 2) throw new Error(`rubrikerna med innehåll ska finnas kvar: ${rubriker.join(', ')}`);
      if (errors.length) throw new Error(`konsolfel: ${errors.join(' | ')}`);
    } finally { await context.close(); }
  });
}

await check('faktarutan: texten syns under bilden i 1400 × 900 (#3407, U-16)', async () => {
  const { page, context, errors } = await open({ width: 1400, height: 900, hash: '#y=1943&lang=sv' });
  try {
    if (await page.isHidden('#panel')) await page.click('#btn-panel');
    await page.locator('#event-list .event-btn[data-id="slaget-vid-stalingrad"]').first().click({ timeout: 15000 });
    await page.waitForSelector('#detail .detail-fig img', { state: 'visible', timeout: 15000 });
    const m = await page.evaluate(() => {
      const d = document.getElementById('detail'), dr = d.getBoundingClientRect();
      const text = [...d.querySelectorAll('p')].find(p => p.textContent.trim().length > 60 && p.getClientRects().length);
      const tr = text.getBoundingClientRect();
      return { bild: Math.round(d.querySelector('.detail-fig img').getBoundingClientRect().height), kort: Math.round(dr.height), synlig: Math.round(Math.min(tr.bottom, dr.bottom) - tr.top) };
    });
    // Mätt relativt: bilden tar mindre än halva kortet, och minst två rader (40 px) av första stycket syns utan att rulla
    if (m.bild > m.kort / 2) throw new Error(`bilden fyller kortet: bild ${m.bild} px av ${m.kort} px`);
    if (m.synlig < 40) throw new Error(`texten syns inte under bilden: ${m.synlig} px av första stycket syns utan rullning`);
    if (errors.length) throw new Error(`konsolfel: ${errors.join(' | ')}`);
  } finally { await context.close(); }
});

for (const [namn, vp] of [['dator', { width: 1400, height: 900 }], ['mobil', { width: 390, height: 844, touch: true }]]) {
  await check(`Turer: en utfälld sista tur rullas in så att Starta turen syns, ${namn} (#3407, U-17)`, async () => {
    const { page, context, errors } = await open({ ...vp, hash: '#y=1500&lang=sv' });
    try {
      if (vp.width < 761) await page.click('#more-toggle');
      await page.click('#btn-tour');
      await page.waitForSelector('#tour-menu:not([hidden])', { timeout: 15000 });
      const rader = page.locator('#tour-menu details.tour-row');
      const n = await rader.count();
      if (n < 5) throw new Error(`för få turer för provet: ${n}`);
      const sista = rader.nth(n - 1);
      await sista.locator('summary').click();
      await page.waitForFunction(() => {
        const rad = [...document.querySelectorAll('#tour-menu details.tour-row')].pop();
        const knapp = rad.querySelector('.tour-start-btn').getBoundingClientRect(), meny = document.getElementById('tour-menu').getBoundingClientRect();
        return rad.open && knapp.height > 0 && knapp.bottom <= Math.min(meny.bottom, innerHeight) + 1 && knapp.top >= meny.top - 1;
      }, null, { timeout: 5000 });
      if (errors.length) throw new Error(`konsolfel: ${errors.join(' | ')}`);
    } finally { await context.close(); }
  });
}

await browser.close();
if (failed) { console.log(`${failed} kontroll(er) föll`); process.exit(1); }
console.log('Alla kontroller gröna');
