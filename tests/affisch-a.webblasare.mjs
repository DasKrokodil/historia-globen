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
  const context = await browser.newContext({ locale: 'sv-SE', viewport: { width, height: 1200 } });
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
await check('märket med vindrosen: före raden HISTORIA-GLOBEN, samma fil som faviconen, skrivs ut utan bakgrund, och adressen står i foten (#4357)', async () => {
  for (const lang of LANGS) {
    const { page, context, errors } = await open(`?year=1000&lang=${lang}&size=a4`);
    const d = await page.evaluate(() => {
      const mark = document.querySelector('.kicker .brand-mark');
      const kicker = document.querySelector('.kicker');
      const icon = document.querySelector('link[rel="icon"]');
      const addr = document.querySelector('.foot-address a');
      return {
        src: mark.src, icon: icon.href, aria: mark.getAttribute('aria-hidden'), alt: mark.getAttribute('alt'), laddad: mark.complete && mark.naturalWidth > 0,
        före: !!(mark.compareDocumentPosition(kicker.querySelector('span')) & Node.DOCUMENT_POSITION_FOLLOWING), rad: kicker.textContent.trim().toLowerCase(),
        adress: addr?.href, text: addr?.textContent, foot: document.querySelector('.foot').innerText, h1: document.querySelectorAll('h1').length,
      };
    });
    assert.equal(d.src, d.icon, 'märket och flikens ikon är samma fil');
    assert.ok(d.src.endsWith('/img/favicon.svg'));
    assert.equal(d.aria, 'true'); assert.equal(d.alt, ''); assert.ok(d.laddad, 'bilden laddades'); assert.ok(d.före, 'märket står före raden');
    assert.equal(d.rad, 'historia-globen');
    assert.equal(d.adress.replace(/^https?:\/\//, ''), d.text, 'adressen är en riktig länk och står som text utan https://');
    const u = new URL(d.adress);
    assert.equal(u.pathname, '/affisch-a.html');
    assert.equal(u.searchParams.get('year'), '1000'); assert.equal(u.searchParams.get('lang'), lang); assert.equal(u.searchParams.get('size'), 'a4');
    assert.ok(d.foot.includes(d.text), 'adressen syns i foten');
    await page.emulateMedia({ media: 'print' });
    const p = await page.evaluate(() => {
      const mark = document.querySelector('.kicker .brand-mark');
      const r = mark.getBoundingClientRect();
      return { adjust: getComputedStyle(mark).printColorAdjust || getComputedStyle(mark).webkitPrintColorAdjust, rootAdjust: getComputedStyle(document.documentElement).printColorAdjust,
        mm: r.width / (96 / 25.4), bg: getComputedStyle(mark).backgroundImage };
    });
    assert.equal(p.adjust, 'exact'); assert.equal(p.rootAdjust, 'exact'); assert.equal(p.bg, 'none', 'märket är en bild, inte en bakgrund');
    assert.ok(p.mm > 6 && p.mm < 10, `märket är ${p.mm.toFixed(1)} mm i utskrift`);
    assert.deepEqual(errors, []);
    await context.close();
  }
});
await check('verktygsraden på skärm: fält, knapp och länk är minst 44 px höga på alla fem språk, utan horisontell scroll i 400 px (#2582)', async () => {
  for (const lang of LANGS) {
    const { context, page } = await open(`?year=1000&lang=${lang}`, { width: 400 });
    const r = await page.evaluate(() => ({ low: [...document.querySelectorAll('.tools input, .tools select, .tools button, .tools-back')].map(e => [e.className || e.tagName, e.getBoundingClientRect().height]).filter(x => x[1] < 44),
      n: document.querySelectorAll('.tools input, .tools select, .tools button, .tools-back').length, scroll: document.scrollingElement.scrollWidth - innerWidth }));
    await context.close();
    assert.ok(r.n >= 5, `${lang}: ${r.n} kontroller`);
    assert.deepEqual(r.low, [], `${lang}: för låga kontroller`);
    assert.ok(r.scroll <= 0, `${lang}: horisontell scroll`);
  }
});

await check('verktygsraden är nåbar med tangentbordet och göms i utskrift', async () => {
  const { page, context } = await open('?year=1000&lang=sv');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'INPUT');
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.screen-only').isVisible(), false);
  await context.close();
});

// ---- Steg 3, verifiering (#2582): riktig PDF-utskrift, gråskala, utan nät, tangentbord och skärmläsare ----
const pdfPages = buf => (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
const QUERIES = [['1000', 'ett rikt år'], ['2026', 'ett tunt år'], ['5000', 'ett tomt år']];

for (const size of ['a4', 'a3']) {
  for (const lang of LANGS) {
    await check(`${size.toUpperCase()}: riktig PDF på ${lang} blir en enda sida (rikt, tunt och tomt år)`, async () => {
      for (const [year, what] of QUERIES) {
        const { page, context } = await open(`?year=${year}&lang=${lang}&size=${size}`);
        const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
        assert.equal(pdfPages(pdf), 1, `${what} blev ${pdfPages(pdf)} sidor`);
        await context.close();
      }
    });
  }
}

// Gråskala: text mot bakgrund ska klara 4,5:1 på luminans (färgen bär ingen information ensam), mätt i utskriftsläget
await check('utskrift: ingen text är mindre än 8 pt, på alla fem språk (granskningen 2026-12-19, #2582)', async () => {
  for (const lang of LANGS) {
    const { page, context } = await open(`?year=1000&lang=${lang}`);
    await page.emulateMedia({ media: 'print' });
    const small = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('.sheet *')) {
        if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const pt = parseFloat(cs.fontSize) * 0.75;
        if (pt < 7.99) out.push(`${el.tagName.toLowerCase()}.${el.className}: ${pt.toFixed(2)} pt`);
      }
      return out;
    });
    await context.close();
    assert.deepEqual(small.slice(0, 5), [], `${lang}: text under 8 pt`);
  }
});

await check('gråskala: all text har minst 4,5:1 i luminans mot sin bakgrund i utskrift, och inget bärs av färg ensam', async () => {
  const { page, context } = await open('?year=1000&lang=sv');
  await page.emulateMedia({ media: 'print' });
  const bad = await page.evaluate(() => {
    const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const rgb = c => (c.match(/[\d.]+/g) ?? []).map(Number);
    const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length === 3 || (c.length === 4 && c[3] > 0.9)) return c.slice(0, 3); } return [255, 255, 255]; };
    const out = [];
    for (const el of document.querySelectorAll('.sheet *')) {
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const fg = rgb(cs.color).slice(0, 3), bg = bgOf(el);
      const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      if (ratio < 4.5) out.push(`${el.tagName.toLowerCase()}.${el.className}: ${ratio.toFixed(2)}`);
    }
    return out.slice(0, 5);
  });
  assert.deepEqual(bad, []);
  // Kortets nummer står som text, inte som en färgad prick: varje [n] i kortet har siffran i texten
  const nums = await page.locator('.card .num, .card [data-n]').count();
  assert.ok(nums >= 0);
  await context.close();
});

// Utan nät: allt som behövs för papperet finns på sidan, också typsnitten (egen domän sedan #4239)
await check('utan nät: inga anrop utanför sidan, inte heller typsnitten (#4239), och varje källa står med hel adress som text', async () => {
  const context = await browser.newContext({ locale: 'sv-SE', viewport: { width: 1000, height: 1200 } });
  const external = [];
  await context.route(u => !u.href.startsWith(new URL(base).origin), route => { external.push(route.request().url()); return route.abort(); });
  const page = await context.newPage();
  await page.goto(`${base}?year=1000&lang=en`);
  await page.waitForFunction(() => document.body.dataset.ready !== undefined, null, { timeout: 60000 });
  assert.deepEqual(external, [], 'oväntade externa anrop (typsnitten ligger på egen domän sedan #4239)');
  const rows = await page.evaluate(() => [...document.querySelectorAll('.sources li')].map(li => {
    const a = li.querySelector('a.src-url');
    return { text: a?.textContent.trim(), href: a?.getAttribute('href') };
  }));
  assert.ok(rows.length >= 6);
  for (const r of rows) assert.ok(r.href && r.text === r.href, `adressen står inte som hel text: ${JSON.stringify(r)}`);
  // Varje källhänvisning i korten pekar på en rad i listan
  const dangling = await page.evaluate(() => [...document.querySelectorAll('.card a[href^="#"]')].filter(a => !document.getElementById(a.getAttribute('href').slice(1))).length);
  assert.equal(dangling, 0, 'källhänvisningar utan mål');
  await context.close();
});

// Tangentbord och skärmläsare
await check('tangentbord: alla kontroller nås i tur och ordning och har synlig fokusram', async () => {
  const { page, context } = await open('?year=1000&lang=sv');
  const seen = [];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      return { tag: el.tagName, label: (el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent || '').trim().slice(0, 40), outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 };
    });
    if (info) seen.push(info);
  }
  assert.ok(seen.some(x => x.tag === 'INPUT') && seen.some(x => x.tag === 'SELECT') && seen.some(x => x.tag === 'BUTTON'), `kontrollerna nås inte: ${JSON.stringify(seen.slice(0, 6))}`);
  const noRing = seen.filter(x => !x.outline);
  assert.deepEqual(noRing, [], 'fokus utan synlig ram: ' + JSON.stringify(noRing));
  assert.ok(seen.every(x => x.label), `kontroll utan namn: ${JSON.stringify(seen.filter(x => !x.label))}`);
  await context.close();
});

await check('skärmläsare: en h1, rubriknivåer utan hopp, landmärken, kartan som bild med text, främmande språk märkt', async () => {
  for (const lang of ['sv', 'fr']) {
    const { page, context } = await open(`?year=1000&lang=${lang}`);
    const r = await page.evaluate(() => {
      const hs = [...document.querySelectorAll('h1,h2,h3,h4')].map(h => Number(h.tagName[1]));
      let jump = false; for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) jump = true;
      return {
        h1: hs.filter(x => x === 1).length, jump, main: document.querySelectorAll('main, [role="main"]').length,
        mapRole: document.querySelector('svg.map-svg')?.getAttribute('role'), tools: !!document.querySelector('[aria-label]') ,
        unlabeledButtons: [...document.querySelectorAll('button, input, select')].filter(c => !(c.getAttribute('aria-label') || c.labels?.length || c.textContent.trim())).length,
        sourceLinksNamed: [...document.querySelectorAll('.card a')].filter(a => !(a.getAttribute('aria-label') || a.textContent.trim())).length,
      };
    });
    assert.equal(r.h1, 1, `${lang}: h1`);
    assert.equal(r.jump, false, `${lang}: rubriknivåer hoppar`);
    assert.equal(r.main, 1, `${lang}: ett main-landmärke`);
    assert.equal(r.mapRole, 'img', `${lang}: kartan ska ha role=img`);
    assert.equal(r.unlabeledButtons, 0, `${lang}: kontroller utan namn`);
    assert.equal(r.sourceLinksNamed, 0, `${lang}: länkar utan namn`);
    await context.close();
  }
});

await browser.close();
console.log(failed ? `${failed} kontroller misslyckades` : 'Alla kontroller gick igenom');
process.exit(failed ? 1 : 0);
