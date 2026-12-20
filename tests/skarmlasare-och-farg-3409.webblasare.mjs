// Skärmläsare och färgblindhet (#3409, del av #3394) i en riktig webbläsare:
//   U-25  varje Visste du?-romb på tidslinjen har ett eget namn ("Visste du? · 1324–1337") på alla fem språk, utan råa nycklar, och reglaget har aria-valuetext som följer året
//   U-27  raderna i Samtidigt-listan har kategorin som text: i knappens namn (alla bredder) och som synlig liten text på bred skärm (inte i smal skärm)
// Provet är en hypotes tills det prövats i riktiga VoiceOver/TalkBack (beslut 2026-12-11): det visar vad som står i sidan, inte vad en skärmläsare säger.
// Starta sidan på en egen port först (källträdet duger, eller dist/ efter scripts/build-site.sh):
//   python3 -m http.server 8001 &
//   NODE_PATH=<Playwrights node_modules> [THREE_LOCAL=<three.module.js>] node tests/skarmlasare-och-farg-3409.webblasare.mjs 8001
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

/** Öppnar sidan på ett språk (?lang=) i en egen kontext. Anroparen stänger kontexten i finally. */
async function open({ lang = 'sv', width = 1400, height = 900, touch = false, hash = '#y=1889' } = {}) {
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
  await page.goto(`${base}?lang=${lang}&ny=${Math.random().toString(36).slice(2)}${hash}`);
  await page.waitForFunction(() => !document.getElementById('loading') || document.getElementById('loading').hidden || getComputedStyle(document.getElementById('loading')).display === 'none', null, { timeout: 90000 });
  return { page, context, errors };
}

// Ledtexten före årtalet på varje språk, ur språkfilerna (data/ui/<språk>.json, tlegend.funfact)
const NAMN = { sv: 'Visste du?', en: 'Did you know?', de: 'Wussten Sie?', es: '¿Sabía que…?', fr: 'Le saviez-vous ?' };

for (const lang of Object.keys(NAMN)) {
  await check(`Visste du?-romberna har egna namn med årtal, ${lang} (#3409, U-25)`, async () => {
    const { page, context, errors } = await open({ lang });
    try {
      await page.waitForSelector('#track-ff .tff', { state: 'attached', timeout: 30000 });
      const m = await page.evaluate(() => {
        const marker = [...document.querySelectorAll('#track-ff .tff')];
        return { namn: marker.map(b => b.getAttribute('aria-label')), titlar: marker.map(b => b.title) };
      });
      if (m.namn.length < 10) throw new Error(`för få romber: ${m.namn.length}`);
      for (const n of m.namn) {
        if (!n.startsWith(`${NAMN[lang]} · `)) throw new Error(`namnet börjar inte med "${NAMN[lang]} · ": "${n}"`);
        if (!/\d/.test(n)) throw new Error(`namnet saknar årtal: "${n}"`);
        if (/tlegend|\{when\}|undefined|NaN/.test(n)) throw new Error(`rå nyckel eller platshållare i namnet: "${n}"`);
      }
      // Namnen ska skilja sig åt: inte 75 likadana (några kort kan dela visningsår)
      const unika = new Set(m.namn).size;
      if (unika < m.namn.length * 0.8) throw new Error(`för få olika namn: ${unika} av ${m.namn.length}`);
      if (m.titlar.some((t, i) => t !== m.namn[i])) throw new Error('hovertexten följer inte namnet');
      if (errors.length) throw new Error(`konsolfel: ${errors.join(' | ')}`);
    } finally { await context.close(); }
  });
}

await check('markeringsnoten visar rombens namn med årtal (#3409, U-25)', async () => {
  const { page, context } = await open();
  try {
    await page.waitForSelector('#track-ff .tff', { state: 'attached', timeout: 30000 });
    const namn = await page.locator('#track-ff .tff').first().getAttribute('aria-label');
    await page.locator('#track-ff .tff').first().focus();
    await page.waitForFunction(() => !document.getElementById('timeline-mark-note').hidden, null, { timeout: 5000 });
    const text = (await page.textContent('#timeline-mark-note')).trim();
    if (text !== namn) throw new Error(`noten säger "${text}" men rombens namn är "${namn}"`);
  } finally { await context.close(); }
});

await check('reglaget har aria-valuetext som följer året (#3409, U-25)', async () => {
  const { page, context } = await open();
  try {
    await page.waitForFunction(() => document.getElementById('track').getAttribute('aria-valuenow') === '1889', null, { timeout: 15000 });
    const läs = () => page.evaluate(() => { const t = document.getElementById('track'); return [t.getAttribute('aria-valuenow'), t.getAttribute('aria-valuetext')]; });
    let [nu, text] = await läs();
    if (!text || !text.includes(nu)) throw new Error(`värdetexten "${text}" nämner inte året ${nu}`);
    await page.focus('#track');
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.getElementById('track').getAttribute('aria-valuenow') !== '1889', null, { timeout: 5000 });
    [nu, text] = await läs();
    if (!text || !text.includes(nu)) throw new Error(`efter ett steg: värdetexten "${text}" nämner inte året ${nu}`);
  } finally { await context.close(); }
});

for (const [namn, vp, synlig] of [['dator', { width: 1400, height: 900 }, true], ['mobil', { width: 390, height: 844, touch: true }, false]]) {
  await check(`Samtidigt-listan har kategorin som text, ${namn} (#3409, U-27)`, async () => {
    const { page, context, errors } = await open(vp);
    try {
      if (await page.isHidden('#panel')) await page.click('#btn-panel');
      await page.waitForSelector('#event-list .event-btn', { state: 'attached', timeout: 20000 });
      const m = await page.evaluate(() => {
        const kategorier = [...document.querySelectorAll('#panel .filter[data-cat], #panel-filters .filter[data-cat]')].map(b => b.textContent.trim());
        const rader = [...document.querySelectorAll('#event-list .event-btn')].map(b => {
          const cat = b.querySelector('.meta .cat');
          return { aria: b.getAttribute('aria-label'), cat: cat?.textContent.replace(/·\s*$/, '').trim() ?? null, display: cat ? getComputedStyle(cat).display : null, text: b.innerText };
        });
        return { kategorier, rader };
      });
      if (m.rader.length < 3) throw new Error(`för få rader: ${m.rader.length}`);
      for (const r of m.rader) {
        if (!r.cat) throw new Error(`raden saknar kategori: "${r.aria}"`);
        if (!r.aria.includes(r.cat)) throw new Error(`knappens namn nämner inte kategorin "${r.cat}": "${r.aria}"`);
        if (m.kategorier.length && !m.kategorier.some(k => k.includes(r.cat))) throw new Error(`"${r.cat}" finns inte bland kategorifiltren (${m.kategorier.join(', ')})`);
        if (synlig && (r.display === 'none' || !r.text.includes(r.cat))) throw new Error(`kategorin "${r.cat}" syns inte som text på bred skärm`);
        if (!synlig && r.display !== 'none') throw new Error(`kategorin visas i smal skärm (${r.display}), där raden är trång`);
      }
      if (errors.length) throw new Error(`konsolfel: ${errors.join(' | ')}`);
    } finally { await context.close(); }
  });
}

await browser.close();
if (failed) { console.log(`${failed} kontroll(er) föll`); process.exit(1); }
console.log('Alla kontroller gröna');
