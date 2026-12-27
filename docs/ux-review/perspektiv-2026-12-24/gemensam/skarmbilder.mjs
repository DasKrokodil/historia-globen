// Skärmbilder av skisserna, med kontroll av konsolfel, externa anrop, sidledsrullning och tryckytor. Kör från repots rot med en server igång
// (python3 -m http.server 8123): node docs/ux-review/perspektiv-2026-12-24/gemensam/skarmbilder.mjs <utmapp> [del av namnet] [--titta]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
const require = createRequire('/'), { chromium } = require('playwright');
const [ut, filter = ''] = process.argv.slice(2).filter(a => !a.startsWith('--')), titta = process.argv.includes('--titta');
mkdirSync(ut, { recursive: true });
const BAS = `http://localhost:${process.env.PORT ?? 8123}/docs/ux-review/perspektiv-2026-12-24/`;
const VYER = {
  '1-namnsparet': [['1938', () => { }], ['utfalld', () => { SKISS.oppna('ryssland'); document.querySelector('[data-id=ryssland]').scrollIntoView(); }]],
  '3-berattelsen': [['steg-1', () => { }], ['steg-4', () => SKISS.ga(3)], ['steg-5', () => SKISS.ga(4)]],
  '2-aret-fragar': [['1938', () => { }], ['1942', () => SKISS.satt(1942)]],
  '4-sida-vid-sida': [['ryssland-kina', () => { }]],
  '5-namnen-pa-globen': [['kina', () => { }], ['usa', () => SKISS.valj('arkivet')]],
};
let fel = 0; const b = await chromium.launch();
const jobb = Object.entries(VYER).filter(([n]) => n.includes(filter)).flatMap(([n, v]) => [[n, v, 'dator', 1280, 800], [n, v, 'mobil', 400, 860]]);
async function ta([namn, vyer, vy, width, height]) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: titta ? 1 : 2, locale: 'sv-SE', reducedMotion: 'reduce', hasTouch: vy !== 'dator', isMobile: vy !== 'dator' }), p = await c.newPage(), logg = [];
  p.on('pageerror', e => logg.push(e.message)); p.on('console', m => m.type() === 'error' && logg.push(m.text())); p.on('request', r => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) logg.push(`externt anrop ${r.url()}`); });
  await p.goto(`${BAS}${namn}.html`); await p.waitForFunction(() => window.SKISS, null, { timeout: 60000 });
  for (const [del, gor] of vyer) {
    await p.evaluate(gor); await p.waitForTimeout(900); await p.screenshot({ path: path.join(ut, `${namn}-${del}-${vy}.png`) });
    logg.push(...await p.evaluate(() => { const k = document.getElementById('kort'), f = []; const mitt = SKISS.globe.project(SKISS.globe.group.position.clone()).y; if (Math.abs(mitt - innerHeight * (innerWidth < 760 ? .2 : .47)) > 4) f.push(`klotet på fel höjd: ${mitt}`); if (k.scrollHeight > k.clientHeight && document.title.includes('Året')) f.push('kortet ryms inte'); if (document.documentElement.scrollWidth > innerWidth || k.scrollWidth > k.clientWidth) f.push('sidledsrullning'); for (const e of document.querySelectorAll('button, select, input')) { const r = e.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) f.push(`liten tryckyta: ${e.textContent.trim()}`); } return f; }));
  }
  console.log(logg.length ? 'FEL' : 'ok ', namn, vy, logg.join(' | ')); fel += logg.length; await c.close();
}
await Promise.all([0, 1, 2, 3].map(async () => { while (jobb.length) await ta(jobb.shift()); }));
await b.close(); process.exitCode = fel ? 1 : 0;
