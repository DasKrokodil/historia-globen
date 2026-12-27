// Skärmbilder av skisserna, med kontroll av konsolfel, externa anrop, sidledsrullning, tryckytor och kontrast. Kör från repots rot med en server igång
// (python3 -m http.server 8123): node docs/ux-review/vandpunkter-2026-12-24/gemensam/skarmbilder.mjs <utmapp>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright'), ut = process.argv[2]; mkdirSync(ut, { recursive: true });
const BAS = `http://localhost:${process.env.PORT ?? 8123}/docs/ux-review/vandpunkter-2026-12-24/`, b = await chromium.launch(); let fel = 0;
const till = () => SKISS.tillRutan(), W = 'slaget-vid-waterloo', M = 'slaget-vid-marathon', SA = 'slaget-vid-salamis', K = 'kubakrisen';
const VYER = { '1-randnoten': [[W, '', till], [M, '-oppnad', () => { }], [K, '', till]], '2-vagskalet': [[W, '', till], [M, '', till]], '3-rosterna': [[W, '', till], [K, '', till]],
  '4-om-och-da': [[SA, '', till], [W, '', till]], '5-hopfalld': [[W, '-stangd', till], [W, '-oppen', () => { document.querySelector('.vp details').open = true; SKISS.tillRutan(); }]] };
const kolla = () => {
  const f = [], c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = s => { c.clearRect(0, 0, 1, 1); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; }, lum = v => v.slice(0, 3).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
  if (document.documentElement.scrollWidth > innerWidth) f.push('sidledsrullning');
  for (const k of document.querySelectorAll('.detail-card')) {
    if (k.scrollWidth > k.clientWidth) f.push('sidledsrullning i kortet');
    const g = getComputedStyle(k), bg = lum(rgb(rgb(g.backgroundColor)[3] > 200 ? g.backgroundColor : g.backgroundImage.match(/linear-gradient\(((rgb|color)\([^()]*\))/)[1]));
    for (const e of k.querySelectorAll('.vp h4, .vp .vp-h, .vp p, .vp a, .vp li, .vp span, .vp b, .vp strong, .vp-hopp')) { const l = lum(rgb(getComputedStyle(e).color)), kv = (Math.max(l, bg) + .05) / (Math.min(l, bg) + .05); window.LAGST = Math.min(window.LAGST ?? 99, kv); if (kv < 4.5) f.push(`kontrast ${kv.toFixed(1)}: ${e.textContent.slice(0, 20)}`); if (parseFloat(getComputedStyle(e).fontSize) < 14) f.push('text under 14 px'); }
    for (const e of k.querySelectorAll('.vp a, .vp summary, .vp-hopp')) if (e.getBoundingClientRect().height < 43.5) f.push(`liten tryckyta ${e.getBoundingClientRect().height}: ${e.textContent.slice(0, 20)}`);
  }
  return f;
};
const jobb = Object.entries(VYER).flatMap(([n, v]) => [[n, v, 'dator', 1280, 864], [n, v, 'mobil', 400, 960]]);
async function ta([namn, vyer, vy, width, height]) {
  const mobil = vy === 'mobil', c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, locale: 'sv-SE', reducedMotion: 'reduce', isMobile: mobil, hasTouch: mobil }), p = await c.newPage(), logg = [];
  p.on('pageerror', e => logg.push(e.message)); p.on('console', m => m.type() === 'error' && logg.push(m.text())); p.on('request', r => { if (!/^(http:\/\/localhost|data:)/.test(r.url())) logg.push(`externt anrop ${r.url()}`); });
  await p.goto(`${BAS}${namn}.html`); await p.waitForFunction(() => window.SKISS);
  for (const [id, del, gor] of vyer) {
    await p.evaluate(i => SKISS.visa(i), id); await p.waitForLoadState('networkidle'); await p.evaluate(gor); await p.waitForTimeout(150);
    await p.locator('#scen').screenshot({ path: `${ut}/${namn}-${id.replace('slaget-vid-', '')}${del}-${vy}.png` }); logg.push(...await p.evaluate(kolla));
  }
  await p.evaluate(() => SKISS.visa('alla')); await p.evaluate(() => { document.querySelectorAll('.vp details').forEach(d => { d.open = true; }); }); await p.waitForTimeout(100); logg.push(...await p.evaluate(kolla));
  if (!mobil) await p.locator('#scen').screenshot({ path: `${ut}/${namn}-alla.png` });
  console.log(logg.length ? 'FEL' : 'ok ', namn, vy, `lägsta kontrast ${(await p.evaluate(() => LAGST)).toFixed(1)}`, logg.join(' | ')); fel += logg.length; await c.close();
}
await Promise.all([0, 1, 2].map(async () => { while (jobb.length) await ta(jobb.shift()); }));
await b.close(); process.exitCode = fel ? 1 : 0;
