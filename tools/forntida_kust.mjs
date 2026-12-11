// Bygger skivor av forntida kustlinjer ur PaleoMAP PaleoCoastlines v7.3 (#1515, del av #397), i samma form som data/land.json:
// { source, note, width, height, path, ma }, path i pixelrymden 4096 × 2048, ekvirektangulär, klippt vid datumlinjen.
// En fil per tidssteg, och källans egna tidssteg behålls (inga mellanliggande steg, ingen utjämning).
//
//   NODE_PATH=<mapp med d3-geo> node tools/forntida_kust.mjs <mapp med CS> <utmapp> [decimaler] [CS|CM]
//
// Indata: mappen CS (kustlinjer, "NNNMa_CS_v7.shp") eller CM (kontinentalsocklar, -1400 m) ur
// paleocoastlines_v7_shapefiles.zip (Kocsis & Scotese, CC BY 4.0, https://zenodo.org/records/7994000), urpackad.
// Verktyget läser shapefilerna själv (typ 5, polygoner; ingen parser från ett paket) och använder d3-geo, samma
// bibliotek och samma sätt som tools/land_10m.mjs, bara för projektionen och klippningen.
//
// Det här gör verktyget med det som skiljer de här skivorna från Natural Earth:
//  - Ytor som innesluter en pol. Skivornas polygoner når sydpolen (ringar med punkter på latitud -90 över hela
//    -180…180); d3 klarar det när ringarna är lindade som d3 vill (ESRI och d3 har samma riktning: yttre ringar
//    medurs). En ring som ändå är lindad åt fel håll skulle fylla hela klotet; verktyget vänder den och räknar den,
//    och stannar om något fortfarande täcker mer än en halvklot.
//  - Segment över datumgränsen klipps av d3 vid ±180°.
//  - Ingen förfining: projektionen ritar varje kant rakt i planet (precision 0) och lägger inga punkter mellan
//    källans. Punktantalet i path är källans, plus de punkter klippningen vid datumgränsen och polen lägger till.
//    Verktyget skriver båda antalen så att en tätare path syns.
// Slutsiffror: indexet index.json i utmappen har skivornas ålder, filstorlek och punktantal.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
// d3-geo hämtas först när det behövs (NODE_PATH, som tools/land_10m.mjs), så att shapefile-läsaren går att prova utan det.
const d3 = () => require('d3-geo');

const W = 4096, H = 2048;
const HALVKLOT = 2 * Math.PI; // en yta större än så är lindad åt fel håll (täcker "allt utom ringen")

/** Läser polygonposterna i en shapefile: [[ring, ring, …], …] med ring = [[lng, lat], …]. */
export function lasShp(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (dv.getInt32(0, false) !== 9994) throw new Error('inte en shapefile (fel filkod)');
  const poster = [];
  let pos = 100;
  while (pos < buf.length) {
    const len = dv.getInt32(pos + 4, false) * 2;
    const b = pos + 8;
    const typ = dv.getInt32(b, true);
    pos = b + len;
    if (typ === 0) continue; // tom post
    if (typ !== 5) throw new Error(`oväntad formtyp ${typ} (väntade polygoner, typ 5)`);
    const antalDelar = dv.getInt32(b + 36, true), antalPunkter = dv.getInt32(b + 40, true);
    const delar = [];
    for (let i = 0; i < antalDelar; i++) delar.push(dv.getInt32(b + 44 + 4 * i, true));
    const p0 = b + 44 + 4 * antalDelar;
    const ringar = [];
    for (let i = 0; i < antalDelar; i++) {
      const a = delar[i], z = i + 1 < antalDelar ? delar[i + 1] : antalPunkter;
      const ring = [];
      for (let k = a; k < z; k++) ring.push([dv.getFloat64(p0 + 16 * k, true), dv.getFloat64(p0 + 16 * k + 8, true)]);
      ringar.push(ring);
    }
    poster.push(ringar);
  }
  return poster;
}

/** Ytans tecken i plan (längd/bredd): negativt = medurs (en yttre ring i ESRI och d3). */
export function planArea(ring) {
  let s = 0;
  for (let i = 0; i < ring.length - 1; i++) s += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return s / 2;
}

/** GeoJSON MultiPolygon av posterna. Medurs ring = ny polygon, moturs ring = hål i den senaste polygonen.
 *  Returnerar också hur många ringar som vändes. */
export function tillMultiPolygon(poster) {
  const polygoner = [];
  let vanda = 0;
  for (const ringar of poster) {
    let aktuell = null;
    for (const ring of ringar) {
      const yttre = planArea(ring) < 0;
      if (yttre || !aktuell) {
        aktuell = [ring];
        polygoner.push(aktuell);
      } else aktuell.push(ring);
    }
  }
  // Vänd varje yttre ring som blir "allt utom ringen" och hål som gör det; stanna om det inte hjälper.
  const ut = polygoner.map(poly => {
    const klar = poly.map((ring, i) => {
      if (d3().geoArea({ type: 'Polygon', coordinates: [ring] }) > HALVKLOT && i === 0) { vanda++; return [...ring].reverse(); }
      return ring;
    });
    if (d3().geoArea({ type: 'Polygon', coordinates: klar }) > HALVKLOT) {
      throw new Error(`en yta täcker mer än ett halvklot även efter att ringen vänts (första punkten ${klar[0][0]})`);
    }
    return klar;
  });
  return { land: { type: 'MultiPolygon', coordinates: ut }, vanda };
}

export function skiva(buf, decimaler = 1) {
  const poster = lasShp(buf);
  const { land, vanda } = tillMultiPolygon(poster);
  const { geoEquirectangular, geoPath } = d3();
  const projektion = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]).precision(0);
  const p = geoPath(projektion).digits(decimaler)(land);
  const indata = poster.reduce((s, ringar) => s + ringar.reduce((t, r) => t + r.length - 1, 0), 0);
  const utdata = (p.match(/[ML]/g) || []).length;
  return { path: p, indata, utdata, ringar: poster.reduce((s, r) => s + r.length, 0), vanda };
}

function main() {
  const [, , inMapp, utMapp, decArg = '1', typ = 'CS'] = process.argv;
  if (!inMapp || !utMapp || !['CS', 'CM'].includes(typ)) {
    console.error('Användning: node tools/forntida_kust.mjs <mapp med CS eller CM> <utmapp> [decimaler] [CS|CM]');
    process.exit(1);
  }
  const filer = fs.readdirSync(inMapp).map(f => f.match(new RegExp(`^(\\d+)Ma_${typ}_v7\\.shp$`))).filter(Boolean)
    .map(m => ({ ma: Number(m[1]), fil: m[0] })).sort((a, b) => a.ma - b.ma);
  if (!filer.length) { console.error(`Hittade inga NNNMa_${typ}_v7.shp i ${inMapp}`); process.exit(1); }
  fs.mkdirSync(utMapp, { recursive: true });
  const index = [];
  for (const { ma, fil } of filer) {
    const r = skiva(fs.readFileSync(path.join(inMapp, fil)), Number(decArg));
    const doc = {
      source: 'paleocoastlines-v7.3',
      note: `PaleoMAP PaleoCoastlines v7.3 (Kocsis & Scotese, CC BY 4.0), ${typ === 'CS' ? 'kustlinjer' : 'kontinentalsockel (-1400 m)'} ${ma} miljoner år före nutid, projicerad ekvirektangulärt med d3-geo och klippt vid datumlinjen. Path i pixelrymden ${W}x${H}. Källans punkter, ingen förfining.`,
      ma, width: W, height: H, path: r.path,
    };
    const namn = `${ma}Ma.json`;
    fs.writeFileSync(path.join(utMapp, namn), JSON.stringify(doc));
    const bytes = fs.statSync(path.join(utMapp, namn)).size;
    index.push({ ma, fil: namn, bytes, ringar: r.ringar, punkterKalla: r.indata, punkterPath: r.utdata, vandaRingar: r.vanda });
    const tatare = r.utdata > r.indata * 1.1 + 20 ? '  OBS: tätare än källan' : '';
    console.log(`${String(ma).padStart(3)} Ma: ${String(r.indata).padStart(6)} punkter i källan, ${String(r.utdata).padStart(6)} i path, ${(bytes / 1024).toFixed(0)} kB${r.vanda ? `, ${r.vanda} ring(ar) vända` : ''}${tatare}`);
  }
  fs.writeFileSync(path.join(utMapp, 'index.json'), JSON.stringify({ source: 'paleocoastlines-v7.3', typ, width: W, height: H, skivor: index }, null, 1) + '\n');
  const summa = index.reduce((s, x) => s + x.bytes, 0);
  console.log(`${index.length} skivor, ${(summa / 1048576).toFixed(1)} MB sammanlagt, största ${(Math.max(...index.map(x => x.bytes)) / 1024).toFixed(0)} kB`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
