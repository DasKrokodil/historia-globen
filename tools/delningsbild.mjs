// Delningsbilden (#4358, I-02): img/delningsbild.png, 1200×630, tas ur appen själv med Playwright.
// Den visas när en länk till sidan delas i chattar och sociala medier (og:image och twitter:image i index.html).
//
//   python3 -m http.server 8000 &
//   node tools/delningsbild.mjs 8000              (porten är valfri, standard 8000)
//   node tools/delningsbild.mjs 8000 annan.png    (valfri målfil; standard img/delningsbild.png)
//
// Globen visas i observatorietemat vid 2561 f.Kr. (astronomiskt år -2560, pyramiderna i Giza byggs) med kameran över Afrika
// och Främre Orienten. Skriptet väntar tills laddningsrutan är borta och typsnitten är laddade, stänger engångstipset och
// sparar bilden som PNG med 256 färger (Pillow, som tools/bild_hamta.py redan använder), så att filen blir cirka 140 kB.
// Inga nya beroenden: Playwright och Pillow finns redan för webbläsarproven och bildverktygen. Ändras utseendet påtagligt
// körs skriptet om; bilden ska godkännas av DasKrokodil innan den byts.
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const PORT = Number(process.argv[2] || 8000);
const MAL = path.resolve(process.argv[3] || new URL('../img/delningsbild.png', import.meta.url).pathname);
const ADRESS = `http://localhost:${PORT}/#y=-2560&c=22,28,1.1`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'delningsbild-'));
const rå = path.join(tmp, 'ra.png');

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, locale: 'sv-SE' });
  // Engångstipset (#996) och teckenförklaringen under tidslinjen (#1003) ska inte med på bilden.
  await context.addInitScript(() => {
    try { localStorage.setItem('hg-year-tip', '1'); localStorage.setItem('hg-teckenforklaring', 'hopfalld'); } catch { /* utan lagring */ }
  });
  const page = await context.newPage();
  const fel = [];
  page.on('console', m => { if (m.type() === 'error') fel.push(m.text()); });
  page.on('pageerror', e => fel.push(String(e)));
  await page.goto(ADRESS);
  await page.waitForFunction(() => {
    const l = document.getElementById('loading');
    return l && (l.hidden || getComputedStyle(l).display === 'none');
  }, null, { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  // Rubriken "Tecken" hamnar halvt utanför bilden vid 630 px höjd och säger inget i en delad länk: dölj raden.
  await page.addStyleTag({ content: '#timeline-legend { display: none !important; }' });
  await page.mouse.move(2, 315); // pekaren bort från alla knappar
  await page.waitForTimeout(3000); // globen, markörerna och etiketterna har satt sig
  await page.screenshot({ path: rå });
  if (fel.length) throw new Error(`Fel i konsolen: ${fel.join(' | ')}`);
} finally {
  await browser.close();
}

const py = spawnSync('python3', ['-I', '-c', [
  'import sys',
  'from PIL import Image',
  'im = Image.open(sys.argv[1]).convert("RGB")',
  'assert im.size == (1200, 630), im.size',
  'im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(sys.argv[2], optimize=True)',
].join('\n'), rå, MAL], { encoding: 'utf8' });
fs.rmSync(tmp, { recursive: true, force: true });
if (py.status !== 0) throw new Error(`Pillow misslyckades: ${py.stderr}`);
console.log(`${MAL}: ${fs.statSync(MAL).size} byte`);
