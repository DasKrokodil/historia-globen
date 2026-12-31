// Ritar de tre illustrationerna i turen om punktskriftens historia (#5599) som SVG och gör webp-filerna i images/turer/ av dem.
// Kör: node tools/punktskriftsfigurer.mjs   (kräver Playwright med Chromium och Python med Pillow, som bildverktygen)
// Punktmönstren är fakta. PUNKTER är avskriven ur alfabetet på https://en.wikipedia.org/wiki/Braille (källan wp-braille) och
// jämförs med Unicodes punktskriftsblock (U+2800), där bit n-1 är punkt n. Stämmer något inte avbryts skriptet.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const PUNKTER = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245' };
const UNICODE = '⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚';
Object.values(PUNKTER).forEach((p, i) => {
  const bitar = [...p].reduce((sum, n) => sum + (1 << (n - 1)), 0x2800);
  if (bitar !== UNICODE.codePointAt(i)) throw new Error(`Mönstret för ${'abcdefghij'[i]} stämmer inte med Unicode.`);
});

const PAPPER = '#efe3c8', BLACK = '#22303c', SVAG = '#a08f6c';
const punkt = (x, y, r, fylld) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fylld ? BLACK : 'none'}" stroke="${fylld ? BLACK : SVAG}" stroke-width="${Math.max(2, r / 9)}"/>`;
const text = (x, y, s, storlek, farg = BLACK) => `<text x="${x}" y="${y}" font-size="${storlek}" fill="${farg}" text-anchor="middle" font-family="Instrument Sans, sans-serif" font-weight="600">${s}</text>`;
const ram = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="none" stroke="${SVAG}" stroke-width="3"/>`;
const svg = inre => `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="${PAPPER}"/>${inre}</svg>`;
/** Punkt n i en cell med tre rader: 1–3 uppifrån och ned till vänster, 4–6 till höger. */
const plats = n => ({ spalt: n > 3 ? 1 : 0, rad: (n - 1) % 3 });

const FIGURER = {
  // Rutnäten i samma skala: två spalter med sex rader (Barbier) och två spalter med tre rader (Braille). Alla platser är ifyllda.
  'punktskrift-tolv-och-sex': () => {
    const nat = (x, rader) => ram(x - 60, 300 - rader * 42 - 14, 210, rader * 84 + 28) + Array.from({ length: rader * 2 }, (_, i) =>
      punkt(x + (i % 2) * 90, 300 - rader * 42 + 42 + Math.floor(i / 2) * 84, 27, true)).join('');
    return svg(nat(205, 6) + nat(505, 3));
  },
  'punktskrift-cellen': () => svg(ram(230, 25, 340, 550) + [1, 2, 3, 4, 5, 6].map(n => {
    const { spalt, rad } = plats(n), x = 320 + spalt * 160, y = 120 + rad * 180;
    return punkt(x, y, 62, true) + text(x, y + 23, n, 66, PAPPER);
  }).join('')),
  'punktskrift-a-till-j': () => svg(Object.entries(PUNKTER).map(([bokstav, p], i) => {
    const x = 80 + (i % 5) * 160, y = 60 + Math.floor(i / 5) * 290;
    return [1, 2, 3, 4, 5, 6].map(n => {
      const { spalt, rad } = plats(n), fylld = p.includes(n);
      return punkt(x - 27 + spalt * 54, y + rad * 54, fylld ? 21 : 9, fylld);
    }).join('') + text(x, y + 200, bokstav, 72);
  }).join(''))
};

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
for (const [namn, rita] of Object.entries(FIGURER)) {
  await page.setContent(`<body style="margin:0">${rita()}</body>`);
  const ut = fileURLToPath(new URL(`../images/turer/${namn}.webp`, import.meta.url));
  const py = spawnSync('python3', ['-c', 'import io,sys\nfrom PIL import Image\nImage.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB").save(sys.argv[1],"WEBP",quality=90,method=6)', ut], { input: await page.screenshot() });
  if (py.status) throw new Error(String(py.stderr));
  console.log(ut);
}
await browser.close();
