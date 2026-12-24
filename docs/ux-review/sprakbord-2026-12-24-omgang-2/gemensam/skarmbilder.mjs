// Skärmbilder av skisserna i omgång 2. Kör från repots rot med en server igång: python3 -m http.server 8123
// node docs/ux-review/sprakbord-2026-12-24-omgang-2/gemensam/skarmbilder.mjs [del av filnamnet] [--titta]
// Dator 1280 px och mobil 400 px. Lägen läses ur sidans window.LAGEN = { namn: async () => {...} }.
// --titta ger enkel upplösning till $TITTA för egen kontroll, annars dubbel upplösning i bilder/ (JPEG, sedan omkodad till WebP med Pillow, kvalitet 78).
import { createRequire } from 'node:module';
import { readdirSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const require = createRequire('/'); const { chromium } = require('playwright');
const HAR = path.resolve(import.meta.dirname, '..');
const titta = process.argv.includes('--titta');
const filter = process.argv.slice(2).find(a => !a.startsWith('--')) ?? '';
const UT = titta ? (process.env.TITTA ?? '/tmp/titta') : path.join(HAR, 'bilder');
mkdirSync(UT, { recursive: true });
const BAS = `http://localhost:${process.env.PORT ?? 8123}/docs/ux-review/${path.basename(HAR)}/`;
const sidor = readdirSync(HAR).filter(f => f.endsWith('.html') && f.includes(filter));
const b = await chromium.launch();
let fel = 0;
await Promise.all(sidor.flatMap(sida => [['dator', 1280, 800], ['mobil', 400, 860]].map(async ([vy, width, height]) => {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: titta ? 1 : 2, locale: 'sv-SE', hasTouch: vy === 'mobil', isMobile: vy === 'mobil', reducedMotion: 'reduce' });
  const p = await c.newPage();
  const logg = [];
  p.on('pageerror', e => logg.push(e.message)); p.on('console', m => m.type() === 'error' && logg.push(m.text()));
  p.on('request', r => new URL(r.url()).hostname !== 'localhost' && !r.url().startsWith('data:') && logg.push(`externt anrop: ${r.url()}`));
  await p.goto(BAS + sida, { waitUntil: 'load' });
  await p.waitForFunction(() => window.LAGEN, null, { timeout: 8000 });
  await p.evaluate(() => document.fonts.ready);
  for (const lage of await p.evaluate(() => Object.keys(window.LAGEN))) {
    await p.evaluate(l => window.LAGEN[l](), lage); await p.waitForTimeout(200);
    const m = await p.evaluate(() => ({ bred: document.documentElement.scrollWidth, vy: document.documentElement.clientWidth,
      ror: document.getAnimations().filter(a => a.playState === 'running').length,
      sma: [...document.querySelectorAll('button, summary, [role=button], select, label:has(input)')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map(e => e.textContent.trim().slice(0, 20)) }));
    if (m.bred > m.vy) logg.push(`${lage}: sidledsrullning ${m.bred} > ${m.vy}`);
    if (m.ror) logg.push(`${lage}: ${m.ror} animationer trots minskad rörelse`);
    if (m.sma.length) logg.push(`${lage}: tryckytor under 44 px: ${m.sma.join(' | ')}`);
    await p.screenshot({ path: path.join(UT, `${sida.replace('.html', '')}-${lage}-${vy}.jpg`), type: 'jpeg', quality: titta ? 82 : 92, fullPage: true });
  }
  console.log(`${logg.length ? 'FEL ' : 'ok  '} ${sida} ${vy}`, logg.join('; ')); fel += logg.length;
  await c.close();
})));
await b.close();
process.exitCode = fel ? 1 : 0;
