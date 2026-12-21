// Gör sidans PNG-ikoner och favicon.ico ur vindrosen i img/favicon.svg (#4359, I-03 och I-04). Körs för hand, inte i CI:
// de färdiga filerna checkas in, så att bygget (scripts/build-site.sh) inte behöver någon webbläsare.
//
//   node tools/ikoner.mjs            skriver alla ikoner
//   node tools/ikoner.mjs --kontroll avslutas med kod 1 om någon ikon saknas eller har fel storlek (ritar inget)
//
// Ritas med Playwrights Chromium (redan använd i testerna), inga nya beroenden. Filerna:
//   img/icon-192.png, img/icon-512.png     manifestets ikoner (purpose "any"): den rundade pergamentrutan som i favicon.svg
//   img/icon-maskable-512.png              manifestets maskbara ikon: fylld pergamentbakgrund utan rundning, rosen skalad till 62 %
//                                          så att allt viktigt ligger inom säkra zonen (en cirkel med 40 % av sidan som radie,
//                                          alltså minst 20 % marginal; Android klipper ikonen till valfri form)
//   img/apple-touch-icon.png (180×180)     heltäckande pergamentbakgrund utan rundade hörn: iOS rundar själv, och en redan
//                                          rundad ikon fick transparenta hörn som blev svarta
//   favicon.ico (16, 32 och 48 px)         i rotmappen, där webbläsare letar utan länk; PNG-bilder packade i ICO-format
//   img/favicon-32.png finns redan och görs inte om här (rundad ruta, 32 px).
// Ändras img/favicon.svg: kör skriptet igen och checka in filerna.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SVG_FIL = path.join(ROT, 'img/favicon.svg');
const MASKABEL_SKALA = 0.62;

const IKONER = [
  { fil: 'img/icon-192.png', px: 192, art: 'rund' },
  { fil: 'img/icon-512.png', px: 512, art: 'rund' },
  { fil: 'img/icon-maskable-512.png', px: 512, art: 'maskabel' },
  { fil: 'img/apple-touch-icon.png', px: 180, art: 'fyld' },
];
const ICO_STORLEKAR = [16, 32, 48];

/** Pngens bredd och höjd ur IHDR. */
export function pngStorlek(buf) {
  if (buf.length < 24 || buf.toString('latin1', 1, 4) !== 'PNG') throw new Error('ingen PNG');
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

/** Packar PNG-bilder i en ICO-fil (ICONDIR + ICONDIRENTRY per bild, PNG-data oförändrad). */
export function packaIco(bilder) {
  const huvud = Buffer.alloc(6 + 16 * bilder.length);
  huvud.writeUInt16LE(0, 0); huvud.writeUInt16LE(1, 2); huvud.writeUInt16LE(bilder.length, 4);
  let offset = huvud.length;
  bilder.forEach(({ px, png }, i) => {
    const o = 6 + 16 * i;
    huvud.writeUInt8(px >= 256 ? 0 : px, o); huvud.writeUInt8(px >= 256 ? 0 : px, o + 1);
    huvud.writeUInt8(0, o + 2); huvud.writeUInt8(0, o + 3);
    huvud.writeUInt16LE(1, o + 4); huvud.writeUInt16LE(32, o + 6);
    huvud.writeUInt32LE(png.length, o + 8); huvud.writeUInt32LE(offset, o + 12);
    offset += png.length;
  });
  return Buffer.concat([huvud, ...bilder.map(b => b.png)]);
}

/** SVG-text för en ikonart. Ritningen i favicon.svg är 64×64 med en rund pergamentruta (rect rx) först. */
export function svgFor(svg, art) {
  const ruta = svg.match(/<rect[^>]*\/>/)?.[0];
  if (!ruta || !/rx=/.test(ruta)) throw new Error('img/favicon.svg: väntade en rect med rx först i ritningen');
  if (art === 'rund') return svg;
  const fylld = ruta.replace(/\s*rx="[^"]*"/, '');
  let ut = svg.replace(ruta, fylld);
  if (art === 'maskabel') {
    const delar = ut.split(fylld);
    const s = MASKABEL_SKALA;
    const t = 32 * (1 - s);
    ut = `${delar[0]}${fylld}<g transform="translate(${t} ${t}) scale(${s})">${delar[1].replace(/<\/svg>\s*$/, '')}</g></svg>`;
  }
  return ut;
}

const alla = [...IKONER.map(i => ({ fil: i.fil, px: i.px })), { fil: 'favicon.ico', px: null }];
if (process.argv.includes('--kontroll')) {
  let fel = 0;
  for (const { fil, px } of alla) {
    const p = path.join(ROT, fil);
    if (!fs.existsSync(p)) { console.error(`saknas: ${fil}`); fel++; continue; }
    if (px) {
      const { w, h } = pngStorlek(fs.readFileSync(p));
      if (w !== px || h !== px) { console.error(`${fil}: ${w}×${h}, väntade ${px}×${px}`); fel++; }
    }
  }
  process.exit(fel ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const require = createRequire(import.meta.url);
  const { chromium } = require('playwright');
  const svg = fs.readFileSync(SVG_FIL, 'utf8');
  const browser = await chromium.launch();
  try {
    const rita = async (art, px) => {
      const sida = await browser.newPage({ viewport: { width: px, height: px }, deviceScaleFactor: 1 });
      const b64 = Buffer.from(svgFor(svg, art)).toString('base64');
      await sida.setContent(`<!doctype html><style>html,body{margin:0;background:transparent}img{display:block;width:${px}px;height:${px}px}</style><img src="data:image/svg+xml;base64,${b64}">`);
      await sida.waitForFunction(() => document.images[0].complete);
      const png = await sida.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: px, height: px } });
      await sida.close();
      return png;
    };
    for (const { fil, px, art } of IKONER) {
      fs.writeFileSync(path.join(ROT, fil), await rita(art, px));
      console.log(`${fil} ${px}×${px} (${art})`);
    }
    const bilder = [];
    for (const px of ICO_STORLEKAR) bilder.push({ px, png: await rita('rund', px) });
    fs.writeFileSync(path.join(ROT, 'favicon.ico'), packaIco(bilder));
    console.log(`favicon.ico ${ICO_STORLEKAR.join('/')} px`);
  } finally {
    await browser.close();
  }
}
