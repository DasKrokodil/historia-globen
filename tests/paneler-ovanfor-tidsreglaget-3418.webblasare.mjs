// Paneler täcker inte tidsreglagets knappar på iPad och dator (#3418, del av #3394), i en riktig webbläsare.
// Turer, Hjälp, För lärare, Sök och följ, Lager, Inställningar och Dagens citat slutar ovanför tidsraden (footer.timebar) och rullar internt;
// lagerordningen (z-index) är oförändrad (beslut 2026-12-11, punkt 10). Kontrollen mäter vad en tryckning faktiskt träffar:
// mitten av spela/paus och stegknapparna ska träffa knapparna själva, och panelens nederkant ska ligga ovanför tidsraden.
// Starta sidan på en egen port först (källträdet duger, eller dist/ efter scripts/build-site.sh):
//   python3 -m http.server 8001 &
//   NODE_PATH=<Playwrights node_modules> [THREE_LOCAL=<three.module.js>] node tests/paneler-ovanfor-tidsreglaget-3418.webblasare.mjs 8001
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

const PROFILER = {
  'iPad stående (810 × 1080)': { viewport: { width: 810, height: 1080 }, hasTouch: true, isMobile: true },
  'iPad liggande (1080 × 810)': { viewport: { width: 1080, height: 810 }, hasTouch: true, isMobile: true },
  'dator (1440 × 900)': { viewport: { width: 1440, height: 900 } },
  'bärbar (1366 × 768)': { viewport: { width: 1366, height: 768 } },
};
// knapp (direkt eller via Mer), panel
const PANELER = [
  ['Turer', '#btn-tour', '#tour-menu'],
  ['Hjälp', '#btn-help', '#help'],
  ['För lärare', '#btn-teacher', '#teacher'],
  ['Sök och följ', '#btn-focus', '#focus-menu'],
  ['Lager', '#btn-layers', '#layer-menu'],
  ['Inställningar', '#btn-settings', '#settings'],
  ['Dagens citat', '#btn-quote', '#quote'],
];

async function open(profil) {
  const context = await browser.newContext({ ...profil, locale: 'sv-SE' });
  if (process.env.THREE_LOCAL) {
    await context.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js', route => route.fulfill({
      contentType: 'application/javascript', body: fs.readFileSync(process.env.THREE_LOCAL, 'utf8') }));
  }
  await context.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com|ERR_FAILED/.test(`${m.location()?.url} ${m.text()}`)) errors.push(m.text()); });
  await page.goto(`${base}?ny=${Math.random().toString(36).slice(2)}#y=1500`);
  await page.waitForFunction(() => !document.getElementById('loading') || document.getElementById('loading').hidden || getComputedStyle(document.getElementById('loading')).display === 'none', null, { timeout: 90000 });
  return { page, context, errors };
}

for (const [namn, profil] of Object.entries(PROFILER)) {
  await check(`${namn}: panelerna slutar ovanför tidsraden och spela och steg går att trycka på (#3418, U-14)`, async () => {
    const { page, context, errors } = await open(profil);
    try {
      const fel = [];
      for (const [titel, knapp, panel] of PANELER) {
        if (!(await page.locator(knapp).first().isVisible())) {
          for (const via of ['#btn-more', '#more-toggle']) if (await page.locator(via).first().isVisible()) { await page.click(via); break; }
        }
        if (!(await page.locator(knapp).first().isVisible())) { fel.push(`${titel}: knappen nås inte`); continue; }
        await page.click(knapp);
        await page.waitForSelector(panel, { state: 'visible', timeout: 15000 });
        await page.waitForTimeout(250);
        const m = await page.evaluate(([p]) => {
          const el = document.querySelector(p), bar = document.querySelector('.timebar');
          const r = el.getBoundingClientRect(), b = bar.getBoundingClientRect();
          // knapparna på tidsraden: mitten ska träffa knappen själv, inte panelen
          const knappar = [...bar.querySelectorAll('#btn-play, .step')].filter(k => k.checkVisibility({ checkVisibilityCSS: true }) && k.getBoundingClientRect().width > 0);
          const tacks = knappar.filter(k => { const q = k.getBoundingClientRect(); const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !(t === k || k.contains(t)); }).map(k => k.getAttribute('aria-label') || k.id);
          return { nederkant: Math.round(r.bottom), tidsrad: Math.round(b.top), hojd: Math.round(r.height), rullar: el.scrollHeight > el.clientHeight + 1, antal: knappar.length, tacks };
        }, [panel]);
        if (m.nederkant > m.tidsrad) fel.push(`${titel}: nederkanten ${m.nederkant} ligger under tidsradens överkant ${m.tidsrad}`);
        if (m.tacks.length) fel.push(`${titel}: täcker ${m.tacks.join(', ')}`);
        if (m.antal < 4) fel.push(`${titel}: för få knappar på tidsraden att prova (${m.antal})`);
        if (m.hojd < 120) fel.push(`${titel}: panelen är bara ${m.hojd} px hög`);
        await page.keyboard.press('Escape');
        await page.waitForSelector(panel, { state: 'hidden', timeout: 5000 }).catch(() => {});
        if (await page.locator(panel).isVisible()) { // vissa kort stängs med sin ×
          await page.locator(`${panel} .panel-x, ${panel} .menu-x`).first().click({ timeout: 2000 }).catch(() => {});
        }
      }
      if (fel.length) throw new Error(fel.join(' | '));
      if (errors.length) throw new Error(`konsolfel: ${errors.join(' | ')}`);
    } finally { await context.close(); }
  });
}

await check('dator: en lång Turer-lista rullar internt i stället för att växa över tidsraden (#3418, U-14)', async () => {
  const { page, context } = await open(PROFILER['bärbar (1366 × 768)']);
  try {
    await page.click('#btn-tour');
    await page.waitForSelector('#tour-menu', { state: 'visible', timeout: 15000 });
    // Fäll ut raderna så att innehållet blir högre än fönstret
    await page.evaluate(() => { for (const d of document.querySelectorAll('#tour-menu details.tour-row')) d.open = true; });
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => {
      const el = document.getElementById('tour-menu'), bar = document.querySelector('.timebar');
      return { nederkant: Math.round(el.getBoundingClientRect().bottom), tidsrad: Math.round(bar.getBoundingClientRect().top), rullar: el.scrollHeight > el.clientHeight + 1, overflow: getComputedStyle(el).overflowY };
    });
    if (!m.rullar) throw new Error('listan är inte högre än rutan: provet prövar ingenting');
    if (!/auto|scroll/.test(m.overflow)) throw new Error(`rutan rullar inte (overflow-y ${m.overflow})`);
    if (m.nederkant > m.tidsrad) throw new Error(`nederkanten ${m.nederkant} ligger under tidsradens överkant ${m.tidsrad}`);
  } finally { await context.close(); }
});

await browser.close();
if (failed) { console.log(`${failed} kontroll(er) föll`); process.exit(1); }
console.log('Alla kontroller gröna');
