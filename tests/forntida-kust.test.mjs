// Prov för tools/forntida_kust.mjs (#1515): shapefile-läsaren, ringarnas riktning och, om d3-geo finns (NODE_PATH),
// projektionen med en yta som innesluter sydpolen och en yta som korsar datumgränsen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { lasShp, planArea, skiva } from '../tools/forntida_kust.mjs';

const harD3 = (() => { try { createRequire(import.meta.url)('d3-geo'); return true; } catch { return false; } })();

/** Bygger en shapefile (typ 5) av poster: [[ring, …], …] med ring = [[lng, lat], …]. */
function shp(poster) {
  const delar = poster.map(ringar => {
    const punkter = ringar.flat();
    const len = 44 + 4 * ringar.length + 16 * punkter.length; // innehållets längd i byte
    const b = new DataView(new ArrayBuffer(8 + len));
    b.setInt32(4, len / 2, false);
    b.setInt32(8, 5, true);
    b.setInt32(44, ringar.length, true);
    b.setInt32(48, punkter.length, true);
    let k = 0;
    ringar.forEach((r, i) => { b.setInt32(52 + 4 * i, k, true); k += r.length; });
    punkter.forEach(([x, y], i) => { b.setFloat64(52 + 4 * ringar.length + 16 * i, x, true); b.setFloat64(60 + 4 * ringar.length + 16 * i, y, true); });
    return new Uint8Array(b.buffer);
  });
  const total = 100 + delar.reduce((s, d) => s + d.length, 0);
  const ut = new Uint8Array(total);
  new DataView(ut.buffer).setInt32(0, 9994, false);
  let pos = 100;
  for (const d of delar) { ut.set(d, pos); pos += d.length; }
  return ut;
}
const medurs = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]]; // medurs i plan (ESRI:s yttre ring)

test('shapefile-läsaren ger ringarna och känner igen en yttre ring (medurs) och ett hål (moturs)', () => {
  const yttre = medurs(0, 0, 10, 10), hal = [...medurs(2, 2, 4, 4)].reverse();
  const poster = lasShp(shp([[yttre, hal]]));
  assert.equal(poster.length, 1);
  assert.deepEqual(poster[0][0], yttre);
  assert.ok(planArea(poster[0][0]) < 0 && planArea(poster[0][1]) > 0);
});

test('en fil som inte är en shapefile eller har en annan formtyp avvisas', () => {
  assert.throws(() => lasShp(new Uint8Array(120)), /fel filkod/);
  const fel = shp([[medurs(0, 0, 1, 1)]]);
  new DataView(fel.buffer).setInt32(108, 3, true); // formtyp 3 (linjer)
  assert.throws(() => lasShp(fel), /typ 5/);
});

test('d3-geo: en yta som innesluter sydpolen fylls ner till kartans nederkant', { skip: !harD3 }, () => {
  // Som Antarktis i skivorna: en ring längs latitud -70 med punkter på -90 i ändarna (över hela -180…180).
  const antarktis = [[-180, -90], [-180, -70], [-90, -70], [0, -70], [90, -70], [180, -70], [180, -90], [-180, -90]];
  const r = skiva(shp([[antarktis]]), 1);
  assert.equal(r.vanda, 0, 'ringen är redan lindad som d3 vill');
  const y = [...r.path.matchAll(/[ML]-?[\d.]+,(-?[\d.]+)/g)].map(m => Number(m[1]));
  assert.ok(Math.min(...y) > 1500, 'ytan ligger i söder (y > 1500 av 2048), inte över hela kartan');
  assert.ok(Math.max(...y) >= 2047.9, 'och når nederkanten');
});

test('d3-geo: en ring lindad åt fel håll vänds och räknas, i stället för att fylla hela klotet', { skip: !harD3 }, () => {
  const ring = medurs(10, 10, 20, 20).reverse(); // moturs = "allt utom ringen" för d3
  const r = skiva(shp([[ring]]), 1);
  assert.equal(r.vanda, 1);
  const y = [...r.path.matchAll(/[ML]-?[\d.]+,(-?[\d.]+)/g)].map(m => Number(m[1]));
  assert.ok(Math.min(...y) > 790 && Math.max(...y) < 920, 'bara den lilla rutan (10–20° N) ritas, inte hela klotet');
});

test('d3-geo: en yta som korsar datumgränsen klipps vid ±180°, utan att punkterna blir fler än källans plus klippet', { skip: !harD3 }, () => {
  const o = [[170, 10], [170, 20], [-170, 20], [-170, 10], [170, 10]]; // 170° ö till 170° v, medurs
  const r = skiva(shp([[o]]), 1);
  assert.ok(/M0,/.test(r.path) && /4096/.test(r.path), 'ytan delas i en del vid kartans vänsterkant och en vid högerkanten');
  assert.ok(r.utdata <= r.indata + 8, `inga extra punkter utöver klippet (${r.utdata} mot ${r.indata})`);
});

test('d3-geo: path har källans punkter, inte tätare (ingen förfining av långa kanter)', { skip: !harD3 }, () => {
  const lang = [[-60, 50], [-60, 60], [60, 60], [60, 50], [-60, 50]]; // 120° lång kant på 60° nord
  const r = skiva(shp([[lang]]), 1);
  assert.equal(r.indata, 4);
  assert.equal(r.utdata, 4, 'en fyrkant förblir en fyrkant (inga punkter läggs till längs kanten)');
});
