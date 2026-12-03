// Platsens karta: papperskartans yta och vatten (#2699, del av #2556).
// Regionvyn (#1641) ritar grundkartan skarpt i skärmens upplösning (paintBase i globe.js). Här läggs papperskartans yta ovanpå
// landet och det dagens vatten som Natural Earth har (sjöar och floder, data/vatten.json, tools/vatten.py): landet får
// pergamentkorn, fläckar och mörkare kant mot havet som papperskartan i Upptäcktsvyn (layers/discovery.js), havet får svaga
// vattenlinjer längs kusten, och sjöar och floder ritas i havets färg med bläckkant. Det mörka havet och gradnätet är kvar,
// så observatorietemat runt omkring ändras inte. Bara regionvyn (platsens karta) ritas så; globen, Platt vy och Fokus på globen
// ritar grundkartan som förut. Det här är regionvyns skärmbundna ritväg och ändrar inte de ekvirektangulära bilderna (beslut 1).
// Vattnet är dagens, inte tidens; kortets ruta säger det (map.regionpaper.note i data/ui).
import { paintBase } from './globe.js';

const WATER_FILE = 'data/vatten.json';
const GRAIN = 192;       // papperskornets bricka i bildpunkter
const SEED = 2699;
// Linjernas tjocklek i skärmpixlar (gånger enhetspixlar), efter Natural Earths scalerank
const RIVER_PX = { major: 1.5, mid: 1.05, minor: 0.7 };
const LAKE_EDGE_PX = 1;
const SEA_LINES = [{ px: 14, alpha: 0.4 }, { px: 8, alpha: 0.6 }, { px: 3.5, alpha: 1 }]; // vattenlinjer: breda och svaga ytterst
const STAINS = 14;       // fläckar per skärmbredd

const cssVar = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

let water = null, loading = null;

/** Sjöarna och floderna, laddade första gången platsens karta öppnas (cirka 0,8 MB, 0,23 MB komprimerat). */
export function loadWater() {
  if (water) return Promise.resolve(water);
  return loading ??= fetch(WATER_FILE).then(r => r.ok ? r.json() : null).then(doc => {
    if (doc) water = { doc, lakes: new Path2D(doc.lakes), rivers: Object.fromEntries(Object.entries(doc.rivers).map(([k, d]) => [k, new Path2D(d)])) };
    return water;
  }).catch(() => null);
}

/** Har vattnet laddats? (så att anroparen vet om en omritning behövs när det kommer) */
export const waterLoaded = () => !!water;

let scaled = new WeakMap(); // banorna skalade till kartans skala: { kx, ky, paths }
function scaledPaths(base, W, H, kx, ky, make) {
  let c = scaled.get(base);
  if (!c || c.kx !== kx || c.ky !== ky) scaled.set(base, c = { kx, ky, paths: make() });
  return c.paths;
}
const scale = (path, kx, ky) => { const p = new Path2D(); p.addPath(path, new DOMMatrix([kx, 0, 0, ky, 0, 0])); return p; };

let grain = null;
/** Papperskorn: en bricka med brus som går att upprepa utan skarvar. */
function grainPattern(ctx) {
  if (!grain) {
    const c = document.createElement('canvas');
    c.width = c.height = GRAIN;
    const g = c.getContext('2d'), img = g.createImageData(GRAIN, GRAIN);
    let a = SEED >>> 0;
    const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 255 - Math.round(Math.pow(rnd(), 3) * 120);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    grain = c;
  }
  return ctx.createPattern(grain, 'repeat');
}

/** Det som syns av kartan i bildens koordinater (ctx har kartans förskjutning som transform). */
function visible(ctx) {
  const m = ctx.getTransform(), c = ctx.canvas;
  return { x: -m.e / m.a, y: -m.f / m.d, w: c.width / m.a, h: c.height / m.d };
}

/**
 * Regionvyns grundkarta: paintBase (hav, gradnät, land, kust) och sedan papperskartans yta och vattnet. unit = skärmens
 * enhetspixlar per bildpunkt som linjerna räknas i (dpr). Utan laddat vatten ritas bara papperskartans yta.
 */
export function paintRegionBase(ctx, W, H, land, widths = {}) {
  paintBase(ctx, W, H, land, widths);
  const unit = widths.grid || 1; // grid är satt till dpr av flatmap.js
  const kx = W / land.width, ky = H / land.height;
  const landPath = scaledPaths(land, W, H, kx, ky, () => scale(new Path2D(land.path), kx, ky));
  const ink = cssVar('--discovery-ink', '#4a3519'), stain = cssVar('--discovery-stain', '#a57b45');
  const v = visible(ctx);

  // Vattenlinjer i havet längs kusten, bara utanför landet (landet ritas om över dem)
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = cssVar('--region-sea-line', 'rgba(214,190,140,0.07)');
  for (const { px, alpha } of SEA_LINES) { ctx.globalAlpha = alpha; ctx.lineWidth = px * unit; ctx.stroke(landPath); }
  ctx.restore();
  ctx.fillStyle = '#cdb88d'; // samma pergament som paintBase, så att landet inte skiftar i färg
  ctx.fill(landPath);

  // Papperskornet och fläckarna, bara på landet
  ctx.save();
  ctx.clip(landPath);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = grainPattern(ctx);
  ctx.fillRect(v.x, v.y, v.w, v.h);
  // Fläckar med frö, i skärmens rutnät så att de ligger fast på kartan oavsett vad som syns: en per cell
  const cell = Math.max(160 * unit, 1)
  const c0 = Math.floor(v.x / cell), c1 = Math.ceil((v.x + v.w) / cell), r0 = Math.floor(v.y / cell), r1 = Math.ceil((v.y + v.h) / cell);
  for (let i = c0; i < c1; i++) for (let j = r0; j < r1; j++) {
    const h = Math.imul(i * 73856093 ^ j * 19349663 ^ SEED, 0x9E3779B1) >>> 0;
    if (h % 7 > 1) continue; // ungefär var fjärde cell
    const x = (i + (h >>> 8 & 255) / 255) * cell, y = (j + (h >>> 16 & 255) / 255) * cell, rad = cell * (0.35 + (h >>> 24) / 255 * 0.6);
    const g = ctx.createRadialGradient(x, y, rad * 0.1, x, y, rad);
    g.addColorStop(0, stain); g.addColorStop(0.6, stain); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  ctx.restore();

  // Sjöar och floder: havets blå med bläckkant, under bläckkusten
  const w = water;
  if (w) {
    const lakes = scaledPaths(w.lakes, W, H, W / w.doc.width, H / w.doc.height, () => scale(w.lakes, W / w.doc.width, H / w.doc.height));
    const rivers = scaledPaths(w.rivers, W, H, W / w.doc.width, H / w.doc.height,
      () => Object.fromEntries(Object.entries(w.rivers).map(([k, p]) => [k, scale(p, W / w.doc.width, H / w.doc.height)])));
    const blue = cssVar('--region-water', '#2d5f84');
    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = blue;
    for (const k of ['minor', 'mid', 'major']) { ctx.lineWidth = RIVER_PX[k] * unit; ctx.stroke(rivers[k]); }
    ctx.fillStyle = blue;
    ctx.fill(lakes, 'evenodd');
    ctx.strokeStyle = ink; ctx.globalAlpha = 0.7; ctx.lineWidth = LAKE_EDGE_PX * unit;
    ctx.stroke(lakes);
    ctx.restore();
  }

  // Bläckkusten, skarp ovanpå kornen och vattnet
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.85; ctx.strokeStyle = ink; ctx.lineWidth = (widths.coast ?? 1.3) * 1.1;
  ctx.stroke(landPath);
  ctx.restore();
}
