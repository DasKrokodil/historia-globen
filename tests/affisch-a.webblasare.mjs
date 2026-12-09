// Affisch A, utskriftsvyn (#2582): öppnar affisch-a.html i Chromium och kontrollerar att bladet byggs på alla fem
// språk, att det inte ger konsolfel eller horisontell scroll i 400 px, och att allt ryms på ett A4 i utskrift
// (inga kort över källistan), också med 0, 1 och 6 händelser. Starta dist/ på en egen port först:
//   bash scripts/build-site.sh && python3 -m http.server 8001 --directory dist &
//   NODE_PATH=<Playwrights node_modules> node tests/affisch-a.webblasare.mjs 8001
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = `http://localhost:${Number(process.argv[2] || 8001)}/affisch-a.html`;
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

const browser = await chromium.launch();
let failed = 0;
const check = async (name, fn) => {
  try { await fn(); console.log(`  OK   ${name}`); } catch (e) { failed++; console.log(`  FEL  ${name}: ${e.message}`); }
};

async function open(query, { width = 1000, singleCard = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 1200 } });
  await context.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  if (singleCard) {
    await context.route('**/data/affisch-a.json', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({
      sheets: { 1000: { events: [{ id: 'island-blir-kristet', sources: ['wp-christianization-iceland'] }] } } }) }));
  }
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com|ERR_FAILED/.test(`${m.location()?.url} ${m.text()}`)) errors.push(m.text());
  });
  await page.goto(`${base}${query}`);
  await page.waitForFunction(() => document.body.dataset.ready !== undefined, null, { timeout: 60000 });
  return { page, context, errors };
}

/** Sant om allt innehåll i korten ryms ovanför urvalsraden/källorna i utskrift (A4, eller A3 som är samma blad skalat). */
async function printFits(page) {
  await page.emulateMedia({ media: 'print' });
  return page.evaluate(() => {
    const cards = document.querySelector('.cards');
    if (cards) cards.style.alignContent = 'start'; // utan utfyllnad: då syns om innehållet är för långt
    const arts = [...document.querySelectorAll('.card article')].map(a => a.getBoundingClientRect().bottom);
    const limit = (document.querySelector('.selection') ?? document.querySelector('.sources') ?? document.querySelector('.foot')).getBoundingClientRect().top;
    const sheet = document.querySelector('.sheet');
    return { gap: arts.length ? Math.round(limit - Math.max(...arts)) : null, sheetFits: sheet.scrollHeight <= sheet.clientHeight + 1 };
  });
}

console.log('affisch A, utskriftsvy');
for (const lang of LANGS) {
  await check(`${lang}: år 1000 ger sex numrerade kort, källistan och sidfoten`, async () => {
    const { page, context, errors } = await open(`?year=1000&lang=${lang}`);
    assert.equal(await page.locator('.card').count(), 6);
    assert.equal(await page.locator('h1').count(), 1);
    assert.ok(await page.locator('.sources li').count() >= 6, 'källistan');
    assert.ok((await page.locator('.sources a.src-url').first().getAttribute('href')).startsWith('https://'), 'källan har en riktig länk');
    assert.match(await page.locator('.foot').innerText(), /6\.7|\d+\.\d+/, 'dataversionen står i sidfoten');
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.ok((await page.locator('svg.map-svg').getAttribute('aria-label')).length > 20, 'kartan har en beskrivning');
    assert.deepEqual(errors, []);
    await context.close();
  });
  await check(`${lang}: allt ryms på ett A4 i utskrift`, async () => {
    const { page, context } = await open(`?year=1000&lang=${lang}`);
    const r = await printFits(page);
    assert.ok(r.gap >= 0, `korten går ${-r.gap} px över urvalsraden`);
    assert.ok(r.sheetFits, 'bladet är högre än en sida');
    await context.close();
  });
}
await check('fr: 400 px ger ingen horisontell scroll', async () => {
  const { page, context } = await open('?year=1000&lang=fr', { width: 400 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await context.close();
});
await check('tunt år (2026): få kort, ingen utfyllnad, förklaring finns', async () => {
  const { page, context, errors } = await open('?year=2026&lang=sv');
  const n = await page.locator('.card').count();
  assert.ok(n >= 1 && n < 6, `${n} kort`);
  assert.equal(await page.locator('.selection').count(), 1);
  assert.deepEqual(errors, []);
  assert.ok((await printFits(page)).gap >= 0);
  await context.close();
});
await check('ett kort (styrt underlag): förklaringen om få händelser visas och allt ryms', async () => {
  const { page, context } = await open('?year=1000&lang=de', { singleCard: true });
  assert.equal(await page.locator('.card').count(), 1);
  assert.match(await page.locator('.selection').innerText(), /Wenige Ereignisse/);
  assert.ok((await printFits(page)).gap >= 0);
  await context.close();
});
await check('tomt år (5000): ingen lista, men en förklaring, och sidan fungerar', async () => {
  const { page, context, errors } = await open('?year=5000&lang=en');
  assert.equal(await page.locator('.card').count(), 0);
  assert.match(await page.locator('.empty').innerText(), /no reviewed event/);
  assert.equal(await page.locator('.sources').count(), 0);
  assert.deepEqual(errors, []);
  await context.close();
});
await check('A3: samma innehåll, sidstorleken sätts i @page', async () => {
  const { page, context } = await open('?year=1000&lang=sv&size=a3');
  assert.match(await page.evaluate(() => [...document.head.querySelectorAll('style')].map(x => x.textContent).join(' ')), /size: A3/);
  assert.equal(await page.locator('.card').count(), 6);
  await context.close();
});
await check('verktygsraden är nåbar med tangentbordet och göms i utskrift', async () => {
  const { page, context } = await open('?year=1000&lang=sv');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'INPUT');
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.screen-only').isVisible(), false);
  await context.close();
});

await browser.close();
console.log(failed ? `${failed} kontroller misslyckades` : 'Alla kontroller gick igenom');
process.exit(failed ? 1 : 0);
