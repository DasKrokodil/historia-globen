// Hämtar faktarutans HTML och en bakgrundsbild ur den riktiga appen för de fem händelserna, så att skisserna visar rutan där den hör hemma.
// Kör från repots rot med en server igång (python3 -m http.server 8123): node docs/ux-review/vandpunkter-2026-12-24/gemensam/hamta.mjs <mapp för bakgrunder i png>
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/')('playwright'), ut = process.argv[2]; mkdirSync(ut, { recursive: true });
const BAS = `http://localhost:${process.env.PORT ?? 8123}/`, IDN = ['slaget-vid-marathon', 'slaget-vid-salamis', 'slaget-vid-waterloo', 'slaget-vid-adwa', 'kubakrisen'];
const SOK = { 'slaget-vid-adwa': 'adwa' }, b = await chromium.launch(), kort = {};
const jobb = IDN.flatMap(id => [[id, 'dator', 1280, 800], [id, 'mobil', 400, 860]]);
async function ta([id, vy, width, height]) {
  const mobil = vy === 'mobil', c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1.5, locale: 'sv-SE', reducedMotion: 'reduce', isMobile: mobil, hasTouch: mobil }), p = await c.newPage();
  await p.goto(BAS); await p.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  await p.evaluate(() => document.getElementById('btn-focus').click()); await p.waitForTimeout(400);
  await p.click('#focus-menu [data-tab="Alla"]'); await p.fill('#focus-menu .focus-search', SOK[id] ?? id.replaceAll('-', ' '));
  await p.click(`#focus-menu [data-key="event:${id}"]`, { timeout: 60000 }); await p.waitForSelector('#detail .detail-turning', { timeout: 60000 }); await p.waitForTimeout(2500);
  const d = await p.evaluate(() => { const d = document.getElementById('detail'), r = d.getBoundingClientRect(); const x = { klass: d.className, stil: d.dataset.style, html: d.innerHTML.replace(/[ \t]*\n\s*/g, '\n'), ruta: [r.left, r.top, r.width, r.height].map(Math.round) }; d.style.visibility = 'hidden'; d.querySelectorAll('*').forEach(e => { e.style.visibility = 'hidden'; }); return x; });
  await p.screenshot({ path: `${ut}/bakgrund-${id}-${vy}.png` });
  kort[id] ??= {}; if (!mobil) Object.assign(kort[id], { klass: d.klass, stil: d.stil, html: d.html }); (kort[id].ruta ??= {})[vy] = d.ruta;
  console.log('ok', id, vy, d.ruta.join(' ')); await c.close();
}
await Promise.all([0, 1, 2].map(async () => { while (jobb.length) await ta(jobb.shift()); }));
await b.close();
writeFileSync(fileURLToPath(new URL('kort.json', import.meta.url)), JSON.stringify(Object.fromEntries(IDN.map(i => [i, kort[i]])), null, 1) + '\n');
