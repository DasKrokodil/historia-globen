// Skärmbilder och rörliga förhandsbilder av skisserna. Kör från repots rot med en server igång (python3 -m http.server 8123):
//   node docs/ux-review/animationer-2026-12-24/gemensam/skarmbilder.mjs <utmapp> [del av filnamnet] [--titta | --film]
// Utan val: dator 1280 och mobil 400 px i dubbel upplösning (PNG). --titta: enkel upplösning. --film: en bildserie i mobilbredd.
// PNG-filerna görs om till WebP av gemensam/webp.py.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
const require = createRequire('/'), { chromium } = require('playwright');
const [ut, filter = ''] = process.argv.slice(2).filter(a => !a.startsWith('--')), titta = process.argv.includes('--titta'), film = process.argv.includes('--film');
mkdirSync(ut, { recursive: true });
const BAS = `http://localhost:${process.env.PORT ?? 8123}/docs/ux-review/animationer-2026-12-24/`;
// Fyra lägen per skiss: före, två mitt i och slutbilden
const TIDER = { '1-manskuggan': [2.9, 7.8], '2-atlantkabeln': [2.4, 6.1], '3-tjeljabinsk': [4.6, 6.1], '4-krakatau': [3.2, 7.2], '5-lindbergh': [2.6, 6.2] };
let fel = 0;
const b = await chromium.launch();
await Promise.all(Object.entries(TIDER).filter(([n]) => n.includes(filter)).flatMap(([namn, mitt]) => (film ? [['film', 400, 640]] : [['dator', 1280, 800], ['mobil', 400, 860]]).map(async ([vy, width, height]) => {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: titta || film ? 1 : 2, locale: 'sv-SE', hasTouch: vy !== 'dator', isMobile: vy !== 'dator' }), p = await c.newPage(), logg = [];
  p.on('pageerror', e => logg.push(e.message)); p.on('console', m => ['error'].includes(m.type()) && logg.push(m.text())); p.on('request', r => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) logg.push(`externt anrop ${r.url()}`); });
  await p.goto(`${BAS}${namn}.html`); await p.waitForFunction(() => window.SKISS, null, { timeout: 60000 });
  const langd = await p.evaluate(() => window.SKISS.langd);
  const ta = async (t, lage, fil) => { await p.evaluate(([x, l]) => window.SKISS.visa(x, l), [t, lage]); await p.waitForTimeout(film ? 60 : 900); await p.screenshot({ path: path.join(ut, fil) }); };
  if (film) for (let i = 0; i <= langd * 8; i++) await ta(i / 8, 'spelar-stilla', `${namn}-${String(i).padStart(3, '0')}.png`);
  else {
    await ta(0, 'vila', `${namn}-0-fore-${vy}.png`); await ta(mitt[0], 'mitt', `${namn}-1-mitt-${vy}.png`); await ta(mitt[1], 'mitt', `${namn}-2-mitt-${vy}.png`); await ta(langd, 'klar', `${namn}-3-slut-${vy}.png`);
    const m = await p.evaluate(() => ({ bred: document.documentElement.scrollWidth - document.documentElement.clientWidth, sma: [...document.querySelectorAll('button, select, input')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map(e => e.textContent) }));
    if (m.bred > 0) logg.push('sidledsrullning'); if (m.sma.length) logg.push(`små tryckytor ${m.sma}`);
  }
  console.log(logg.length ? 'FEL' : 'ok ', namn, vy, logg.join(' | ')); fel += logg.length; await c.close();
})));
await b.close(); process.exitCode = fel ? 1 : 0;
