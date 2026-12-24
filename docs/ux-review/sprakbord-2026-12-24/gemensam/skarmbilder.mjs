// Skärmbilder av skisserna. Kör från repots rot med en server igång: python3 -m http.server 8123
// node docs/ux-review/sprakbord-2026-12-24/gemensam/skarmbilder.mjs [del av filnamnet] [--titta]
// Varje skiss öppnas på dator (1280 px) och mobil (400 px). Lägen läses ur sidans window.LAGEN = { namn: async () => {...} }.
// --titta ger enkel upplösning för snabb egen kontroll (skrivs till $TITTA eller /tmp), annars dubbel upplösning (JPEG) i bilder/.
// Bilderna i repot är sedan omkodade till WebP (Pillow, kvalitet 78) för att ta mindre plats.
import { createRequire } from 'node:module';
import { readdirSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const require = createRequire('/'); const { chromium } = require('playwright');
const HAR = path.resolve(import.meta.dirname, '..');
const titta = process.argv.includes('--titta');
const filter = process.argv.slice(2).find(a => !a.startsWith('--')) ?? '';
const UT = titta ? (process.env.TITTA ?? '/tmp/titta') : path.join(HAR, 'bilder');
mkdirSync(UT, { recursive: true });
const BAS = `http://localhost:${process.env.PORT ?? 8123}/docs/ux-review/sprakbord-2026-12-24/`;
const sidor = readdirSync(HAR).filter(f => f.endsWith('.html') && f.includes(filter) && f !== 'index.html');
const b = await chromium.launch();
let fel = 0;
await Promise.all(sidor.flatMap(sida => [['dator', 1280, 800], ['mobil', 400, 860]].map(async ([vy, width, height]) => {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: titta ? 1 : 2, locale: 'sv-SE', hasTouch: vy === 'mobil', isMobile: vy === 'mobil', reducedMotion: 'reduce' });
  const p = await c.newPage();
  const logg = [];
  p.on('pageerror', e => logg.push(e.message)); p.on('console', m => m.type() === 'error' && logg.push(m.text()));
  await p.goto(BAS + sida, { waitUntil: 'load' });
  await p.waitForFunction(() => window.LAGEN, null, { timeout: 8000 });
  await p.evaluate(() => document.fonts.ready);
  for (const lage of await p.evaluate(() => Object.keys(window.LAGEN))) {
    await p.evaluate(l => window.LAGEN[l](), lage); await p.waitForTimeout(150);
    const m = await p.evaluate(() => ({ bred: document.documentElement.scrollWidth, vy: document.documentElement.clientWidth,
      sma: [...document.querySelectorAll('button, summary, [role=tab], select')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5) && !e.closest('[data-skissram]'); }).map(e => e.textContent.trim().slice(0, 20)) }));
    if (m.bred > m.vy) logg.push(`${lage}: sidledsrullning ${m.bred} > ${m.vy}`);
    if (m.sma.length) logg.push(`${lage}: tryckytor under 44 px: ${m.sma.join(' | ')}`);
    await p.screenshot({ path: path.join(UT, `${sida.replace('.html', '')}-${lage}-${vy}.jpg`), type: 'jpeg', quality: 82, fullPage: true });
  }
  console.log(`${logg.length ? 'FEL ' : 'ok  '} ${sida} ${vy}`, logg.join('; ')); fel += logg.length;
  await c.close();
})));
await b.close();
process.exitCode = fel ? 1 : 0;
