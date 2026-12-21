// Text under 12 px och träffytor under 44 px utanför mobil (#3408, del av #3394), i en riktig webbläsare:
//   U-08  ingen synlig text under 12 px i de lägen mätningen pekade ut (Lager, Sök och följ, Turer, För lärare, Källor, årshopp, språk, tidsskalan, Upptäcktsresor)
//         på dator och iPad, och tidsskalans årtal överlappar inte varandra med 12 px
//   U-12  på en pekskärm träffar en tryckning 20 px från mitten av språkraderna, årshoppets Gå-knapp och Visste du?-kortets Fäll ihop-knapp (iPad) knappen själv, dvs. den osynliga ytan
//         är minst 44 px (utseendet är oförändrat: knappens egen ruta mäts i kollisionskartan, tools/anvandartest)
// Starta sidan på en egen port först (källträdet duger, eller dist/ efter scripts/build-site.sh):
//   python3 -m http.server 8001 &
//   NODE_PATH=<Playwrights node_modules> [THREE_LOCAL=<three.module.js>] node tests/text-och-tryckytor-3408.webblasare.mjs 8001
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const playwright = require('playwright');
const { chromium } = playwright;
const base = `http://localhost:${Number(process.argv[2] || 8001)}/`;

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
let failed = 0;
const check = async (name, fn) => {
  try { await fn(); console.log(`  OK   ${name}`); } catch (e) { failed++; console.log(`  FEL  ${name}: ${e.message}`); }
};

const PROFILER = {
  dator: { viewport: { width: 1440, height: 900 } },
  ipad: { viewport: { width: 810, height: 1080 }, hasTouch: true, isMobile: true },
};

/** Öppnar sidan i en egen kontext. Anroparen stänger kontexten i finally. */
async function open(profil, hash = '#y=1889&lang=sv') {
  const context = await browser.newContext({ ...PROFILER[profil], locale: 'sv-SE' });
  if (process.env.THREE_LOCAL) {
    await context.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js', route => route.fulfill({
      contentType: 'application/javascript', body: fs.readFileSync(process.env.THREE_LOCAL, 'utf8') }));
  }
  await context.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com|ERR_FAILED/.test(`${m.location()?.url} ${m.text()}`)) errors.push(m.text()); });
  await page.goto(`${base}?ny=${Math.random().toString(36).slice(2)}${hash}`);
  await page.waitForFunction(() => !document.getElementById('loading') || document.getElementById('loading').hidden || getComputedStyle(document.getElementById('loading')).display === 'none', null, { timeout: 90000 });
  return { page, context, errors };
}

/** Synlig text under 12 px i en ruta (rot), som lista med väljare, storlek och text. */
const litenText = (page, rot) => page.evaluate(sel => {
  const root = document.querySelector(sel);
  if (!root) return [`saknar ${sel}`];
  const ut = [], sedd = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.nodeValue.replace(/\s+/g, ' ').trim();
    const el = n.parentElement;
    if (!text || !el || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 12) {
      const nyckel = `${el.tagName}.${el.className}${fs}`;
      if (!sedd.has(nyckel)) { sedd.add(nyckel); ut.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} ${fs} px "${text.slice(0, 24)}"`); }
    }
  }
  return ut;
}, rot);

async function oppna(page, knapp, ruta) {
  if (!(await page.locator(knapp).first().isVisible())) { // Mer-menyn (dator) eller Meny (mobil)
    for (const via of ['#btn-more', '#more-toggle']) if (await page.locator(via).first().isVisible()) { await page.click(via); break; }
  }
  await page.click(knapp);
  await page.waitForSelector(ruta, { state: 'visible', timeout: 15000 });
}

for (const profil of ['dator', 'ipad']) {
  await check(`${profil}: ingen synlig text under 12 px i Lager, Sök och följ, Turer, För lärare, Källor och årshopp (#3408, U-08)`, async () => {
    const { page, context, errors } = await open(profil);
    try {
      const fel = [];
      const prova = async (namn, knapp, ruta, stang) => {
        await oppna(page, knapp, ruta);
        for (const x of await litenText(page, ruta)) fel.push(`${namn}: ${x}`);
        await page.keyboard.press('Escape');
        if (stang) await page.locator(stang).first().click({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(200);
      };
      for (const x of await litenText(page, '.timebar')) fel.push(`tidsraden: ${x}`);
      await prova('Lager', '#btn-layers', '#layer-menu');
      await prova('Sök och följ', '#btn-focus', '#focus-menu');
      await prova('Turer', '#btn-tour', '#tour-menu');
      await prova('Mer', '#btn-more', '#extra-menu');
      await prova('För lärare', '#btn-teacher', '#teacher', '#teacher .panel-x');
      await prova('Källor', '#btn-sources', '#sources-dialog', '#sources-close');
      await prova('årshopp', '#year-jump', '.jump-pop');
      await prova('språk', '#btn-lang', '#lang-menu');
      if (fel.length) throw new Error(fel.slice(0, 8).join(' | '));
      if (errors.length) throw new Error(`konsolfel: ${errors.join(' | ')}`);
    } finally { await context.close(); }
  });
}

await check('tidsskalans årtal är 12 px på dator och överlappar inte varandra (#3408, U-08)', async () => {
  const { page, context } = await open('dator');
  try {
    for (const hash of ['#y=1889&lang=sv', '#y=-2000&lang=sv']) {
      await page.goto(`${base}?ny=${Math.random().toString(36).slice(2)}${hash}`);
      await page.waitForSelector('#track .tick', { state: 'attached', timeout: 15000 });
      await page.waitForTimeout(600);
      const m = await page.evaluate(() => {
        const ticks = [...document.querySelectorAll('#track .tick')].filter(t => t.checkVisibility({ checkVisibilityCSS: true }) && !t.classList.contains('tick-hidden'));
        const rutor = ticks.map(t => t.getBoundingClientRect()).sort((a, b) => a.left - b.left);
        let over = 0;
        for (let i = 1; i < rutor.length; i++) if (rutor[i].left < rutor[i - 1].right - 0.5) over++;
        return { antal: ticks.length, minsta: Math.min(...ticks.map(t => parseFloat(getComputedStyle(t).fontSize))), over };
      });
      if (m.antal < 3) throw new Error(`${hash}: för få årtal syns (${m.antal})`);
      if (m.minsta < 12) throw new Error(`${hash}: årtal med ${m.minsta} px`);
      if (m.over) throw new Error(`${hash}: ${m.over} årtal överlappar`);
    }
  } finally { await context.close(); }
});

/** Träffar en tryckning dx, dy px från mitten av elementet elementet självt (eller något i det)? */
const traffar = (page, sel, dx, dy) => page.evaluate(([s, x, y]) => {
  const el = document.querySelector(s);
  if (!el) return 'saknas';
  const r = el.getBoundingClientRect();
  const t = document.elementFromPoint(r.left + r.width / 2 + x, r.top + r.height / 2 + y);
  return !!t && (t === el || el.contains(t));
}, [sel, dx, dy]);

await check('iPad: språkraderna och årshoppets Gå-knapp har 44 px träffyta (#3408, U-12)', async () => {
  const { page, context } = await open('ipad');
  try {
    await page.click('#btn-lang');
    await page.waitForSelector('#lang-menu .lang-item', { state: 'visible', timeout: 15000 });
    const n = await page.locator('#lang-menu .lang-item').count();
    for (let i = 0; i < n; i++) {
      const rad = page.locator('#lang-menu .lang-item').nth(i);
      const r = await rad.boundingBox();
      for (const dy of [-20, 20]) {
        const ok = await page.evaluate(([x, y, i]) => { const t = document.elementFromPoint(x, y); const rad = document.querySelectorAll('#lang-menu .lang-item')[i]; return !!t && (t === rad || rad.contains(t)); }, [r.x + r.width / 2, r.y + r.height / 2 + dy, i]);
        if (!ok) throw new Error(`språkrad ${i}: en tryckning ${dy} px från mitten träffar inte raden`);
      }
    }
    await page.keyboard.press('Escape');
    await page.click('#year-jump');
    await page.waitForSelector('.jump-pop .jump-go', { state: 'visible', timeout: 15000 });
    for (const [dx, dy] of [[-20, 0], [20, 0], [0, -20], [0, 20]]) {
      const ok = await traffar(page, '.jump-pop .jump-go', dx, dy);
      if (ok !== true) throw new Error(`Gå-knappen: en tryckning ${dx},${dy} px från mitten träffar inte knappen (${ok})`);
    }
  } finally { await context.close(); }
});

await check('iPad: Visste du?-kortets Fäll ihop-knapp har 44 px träffyta (#3408, U-12)', async () => {
  const { page, context } = await open('ipad');
  try {
    // Kortet startar som en flik ("Visste du? N"); fliken öppnar kortet, och först då syns Fäll ihop
    await page.waitForSelector('#ff-tab:not([hidden]), #ff-min:not([hidden])', { state: 'attached', timeout: 20000 });
    if (await page.locator('#ff-tab').isVisible()) await page.click('#ff-tab');
    await page.waitForSelector('#ff-min', { state: 'visible', timeout: 20000 });
    for (const [dx, dy] of [[-20, 0], [20, 0], [0, -20], [0, 20]]) {
      const ok = await traffar(page, '#ff-min', dx, dy);
      if (ok !== true) throw new Error(`Fäll ihop: en tryckning ${dx},${dy} px från mitten träffar inte knappen (${ok})`);
    }
  } finally { await context.close(); }
});

await browser.close();
if (failed) { console.log(`${failed} kontroll(er) föll`); process.exit(1); }
console.log('Alla kontroller gröna');
