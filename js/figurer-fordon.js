// Fordonen i provläget 3D-figurer, omritade efter riktiga förebilder så att de inte ser ut som leksaker (#4906). Varje fordon byggs i förebildens
// egna mått (meter eller fot) med fronten åt +x, och fardig() skalar det, ställer det på marken och ger det den gemensamma stilen. Vilken källa varje
// drag kommer ur, och vad som är valt, står i docs/beslut/2026-12-25-figurer-fordon-och-foremal.md. Illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';
import { del, spira, linor, nat, mjuka, balk, svarv, tub, vinge, ekerhjul } from './figurer-farder.js';
import { lugnFarg } from './figurer-stil.js';
import { STEN } from './figurer-skulpt.js';
import { brus, mjuk } from './jordens-skulptur.js';

const SVART = 0x24231f, JARN = 0x4b4a46, STAL = 0x8b8f90, MASSING = 0xa58a50, EK = 0x6b5236, GLAS = 0x27323a, GUMMI = 0x2b2a28, VITT = 0xdedace;
const { PI, cos, sin, abs, sign } = Math;

/**
 * Slår ihop alla delar till ett enda nät (ett ritanrop i stället för hundra) och ger det samma stil som de andra figurerna: dämpade färger, lite ojämn
 * ton och mörkare mot marken. skala: figurens storlek mot förebildens mått,
 * lyft: hur högt över marken den hänger (satelliter). Linorna slås ihop för sig. En generator, så att kartan inte hackar.
 */
export function* fardig(ut, fig, skala, lyft = 0) {
  fig.updateMatrixWorld(true);
  const lada = new THREE.Box3().setFromObject(fig, true), mitt = lada.getCenter(new THREE.Vector3());
  const m = new THREE.Matrix4().makeTranslation(0, lyft, 0).multiply(new THREE.Matrix4().makeScale(skala, skala, skala).multiply(new THREE.Matrix4().makeTranslation(-mitt.x, -lada.min.y, -mitt.z))), n3 = new THREE.Matrix3();
  const pos = [], norm = [], farg = [], lin = [], v = new THREE.Vector3(), c = new THREE.Color(), h = new THREE.Color(), forra = new THREE.Color(-1, 0, 0), lugn = new THREE.Color(), rgb = {};
  const delar = []; fig.traverse(o => { if (o.geometry) delar.push(o); });
  for (const o of delar) {
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, varld = m.clone().multiply(o.matrixWorld);
    if (o.isLineSegments) { for (let i = 0; i < p.count; i++) lin.push(...v.fromBufferAttribute(p, i).applyMatrix4(varld).toArray()); continue; }
    n3.getNormalMatrix(varld);
    for (let i = 0; i < p.count; i++) {
      if (i % 1500 === 0) yield;
      norm.push(...v.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(n3).normalize().toArray());
      pos.push(...v.fromBufferAttribute(p, i).applyMatrix4(varld).toArray());
      c.copy(o.material.color);
      if (o.material.vertexColors) c.multiply(h.fromBufferAttribute(g.attributes.color, i));
      if (!c.equals(forra)) { forra.copy(c); c.getRGB(rgb, THREE.SRGBColorSpace); lugn.setRGB(...lugnFarg([rgb.r, rgb.g, rgb.b]), THREE.SRGBColorSpace); } // samma färg som förra hörnet räknas inte om
      const ton = (0.95 + 0.1 * brus(v.x * 9, v.y * 9, v.z * 9)) * (0.76 + 0.24 * mjuk(0, 0.25, v.y));
      farg.push(lugn.r * ton, lugn.g * ton, lugn.b * ton);
    }
  }
  for (const o of delar) { o.geometry.dispose(); o.material.dispose(); }
  const geo = new THREE.BufferGeometry();
  for (const [namn, varden] of [['position', pos], ['normal', norm], ['color', farg]]) geo.setAttribute(namn, new THREE.Float32BufferAttribute(varden, 3));
  ut.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x15110a, side: THREE.DoubleSide })));
  if (lin.length) {
    const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3));
    ut.add(new THREE.LineSegments(l, new THREE.LineBasicMaterial({ color: 0x2b2219, transparent: true, opacity: 0.6 })));
  }
}

/** En kaross ur tvärsnitt [x, halva bredden, överkant, underkant, kantighet (2 är en ellips, högre är mer fyrkantigt)] med egen färg per ruta: farg(x, y, z). */
export function kaross(fig, snitt, farg, { antal = 40, n = 36 } = {}) {
  const S = mjuka(snitt, antal), rader = S.map(([x, b, t, k, q]) => Array.from({ length: n + 1 }, (_, j) => {
    const v = j / n * PI * 2, av = u => sign(u) * abs(u) ** (2 / q);
    return [x, (t + k) / 2 + (t - k) / 2 * av(sin(v)), b * av(cos(v))];
  }));
  for (const r of [rader[0], rader.at(-1)]) { const m = [r[0][0], (r[n / 4][1] + r[3 * n / 4][1]) / 2, 0]; nat(fig, [r, r.map(q => q.map((v, k) => m[k] + (v - m[k]) * 0.5)), r.map(() => m)], () => [farg(...m)]); } // gavlarna
  return nat(fig, rader, (i, j) => { const p = [rader[i][j], rader[i + 1][j + 1]]; return [farg(...[0, 1, 2].map(k => (p[0][k] + p[1][k]) / 2))]; });
}
/** Ett rakt rör mellan två punkter, med lock. spets: tjockleken i b mot den i a. */
export function ror(fig, a, b, r, farg, spets = 1) {
  const m = spira(fig, a, b, r, farg, spets), p = m.geometry.parameters;
  if (r > 0.1) { m.geometry.dispose(); m.geometry = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 24); } // tjocka rör är runda
  return m;
}
/** En liggande cylinder längs x med stängda gavlar. */
export const tunna = (fig, x0, x1, y, r, farg, z = 0) => svarv(fig, [[0.001, 0], [r * 0.96, 0], [r, (x1 - x0) * 0.015], [r, (x1 - x0) * 0.985], [r * 0.96, x1 - x0], [0.001, x1 - x0]], farg, [x0, y, z], true);
/** Två räler på syllar, så att loket står på spår. */
function spar(fig, x0, x1, vidd, h, steg) {
  for (let x = x0 + steg / 2; x < x1; x += steg) balk(fig, [steg * 0.36, h * 0.5, vidd * 1.5], 0x5d4b38, [x, h * 0.25, 0]);
  for (const s of [-1, 1]) balk(fig, [x1 - x0, h * 0.5, h * 0.42], 0x77736b, [(x0 + x1) / 2, h * 0.75, s * vidd / 2]);
}

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const fordon = {
  // Rocket 1829, i meter: stort drivhjulspar fram och litet löphjulspar bak, liggande panna, snedställda cylindrar, hög vit skorsten med krona, och tendern med vattentunnan
  *locomotive(ut) {
    const fig = new THREE.Group(), GUL = 0xc79a35, H = 0.16, V = 1.435;
    spar(fig, -4.6, 2.1, V, H, 0.62);
    const y = v => v + H;
    tunna(fig, -0.62, 1.2, y(1.38), 0.5, GUL);
    for (const x of [-0.5, 0.02, 0.56, 1.08]) tunna(fig, x, x + 0.07, y(1.38), 0.512, SVART);
    tunna(fig, 1.2, 1.27, y(1.38), 0.5, SVART); // pannans främre gavel
    balk(fig, [0.62, 0.95, 0.72], 0x6d4632, [-0.96, y(1.2), 0]); balk(fig, [0.66, 0.07, 0.76], SVART, [-0.96, y(1.68), 0]); // eldstaden, klädd med koppar
    for (const s of [-1, 1]) { // ramen, hjulen, cylindrarna och vevstakarna
      balk(fig, [2.9, 0.11, 0.09], GUL, [-0.15, y(0.86), s * 0.52]);
      ekerhjul(fig, [0.85, y(0.7175), s * V / 2], 0.7175, GUL, 12);
      ekerhjul(fig, [-1.31, y(0.38), s * V / 2], 0.38, GUL, 8);
      const nav = [0.85, y(0.7175), s * 0.86], fram = [cos(38 * PI / 180), -sin(38 * PI / 180)], pa = l => [nav[0] - fram[0] * l, nav[1] - fram[1] * l, s * 0.86];
      ror(fig, pa(2.3), pa(1.68), 0.15, SVART); ror(fig, pa(1.68), pa(1.62), 0.17, MASSING); ror(fig, pa(2.36), pa(2.3), 0.17, MASSING);
      ror(fig, pa(1.62), pa(1.1), 0.032, STAL); ror(fig, pa(1.12), [nav[0] - 0.12, nav[1] + 0.17, s * 0.86], 0.035, STAL); // kolvstång och vevstake
      ror(fig, [nav[0], nav[1], s * 0.72], [nav[0], nav[1], s * 0.88], 0.07, STAL);
      ror(fig, [-1.0, y(0.92), s * 0.6], pa(1.95).map((q, i) => (i === 2 ? s * 0.74 : q)), 0.05, SVART); // cylinderns stöd
      ror(fig, [-0.75, y(1.62), s * 0.44], [1.22, y(1.12), s * 0.5], 0.05, 0x9a6040); // avloppsröret till skorstenen
      ror(fig, [-1.05, y(1.72), s * 0.3], [1.36, y(3.6), s * 0.12], 0.016, SVART); // skorstenens stag
    }
    for (const x of [0.85, -1.31]) ror(fig, [x, y(x > 0 ? 0.7175 : 0.38), -0.8], [x, y(x > 0 ? 0.7175 : 0.38), 0.8], 0.05, JARN);
    svarv(fig, [[0.24, 0], [0.24, 0.12], [0.19, 0.4], [0.185, 3.2], [0.21, 3.22], [0.21, 3.28], [0.18, 3.28]], VITT, [1.4, y(1), 0]);
    for (let i = 0; i < 12; i++) { const v = i / 12 * PI * 2; const blad = (h, r, d) => [-1, 1].map(k => [1.4 + cos(v + k * d) * r, y(h), sin(v + k * d) * r]); nat(fig, [blad(4.24, 0.2, 0.26), blad(4.42, 0.225, 0.2), blad(4.56, 0.27, 0.1), blad(4.66, 0.32, 0.01)], () => [VITT]); } // kronan
    svarv(fig, [[0.16, 0], [0.16, 0.05], [0.1, 0.12], [0.1, 0.24], [0.13, 0.26], [0.02, 0.34]], MASSING, [0.3, y(1.86), 0]);
    // Tendern: en öppen vagn med vattentunnan ovanpå
    for (const s of [-1, 1]) {
      for (const x of [-2.5, -3.85]) ekerhjul(fig, [x, y(0.4), s * V / 2], 0.4, GUL, 8);
      balk(fig, [2.2, 0.09, 0.09], GUL, [-3.17, y(1.3), s * 0.62]);
      for (let i = 0; i < 9; i++) balk(fig, [0.07, 0.42, 0.05], GUL, [-4.2 + i * 0.257, y(1.08), s * 0.62]);
    }
    balk(fig, [2.3, 0.14, 1.3], GUL, [-3.17, y(0.82), 0]);
    for (const x of [-4.26, -2.08]) balk(fig, [0.06, 0.42, 1.24], GUL, [x, y(1.08), 0]);
    svarv(fig, [[0.001, 0], [0.4, 0], [0.47, 0.4], [0.49, 0.65], [0.47, 0.9], [0.4, 1.3], [0.001, 1.3]], GUL, [-3.85, y(1.5), 0], true);
    for (const [x, r] of [[-3.71, 0.455], [-3.35, 0.495], [-3.05, 0.495], [-2.71, 0.455]]) tunna(fig, x - 0.03, x + 0.03, y(1.5), r, SVART);
    for (const x of [-3.6, -2.8]) balk(fig, [0.12, 0.34, 0.9], 0x8a6c33, [x, y(1.0), 0]); // tunnans vaggor
    yield* fardig(ut, fig, 1.25 / 6.7);
  },

  // Vulcan Foundrys lok till Great Indian Peninsula Railway 1851 (2-4-0), i fot efter ritningen: hög skorsten, hög kupolformad eldstad, öppen förarplats och tender
  *'steam-train'(ut) {
    const fig = new THREE.Group(), GRON = 0x3d5244, ROTT = 0x7d3a2f, H = 0.55, y = v => v + H, Z = 2.75;
    spar(fig, -19.6, 19.6, 5.5, H, 2.6);
    tunna(fig, 2.6, 13.9, y(6.3), 2.05, GRON);
    for (const x of [2.7, 5.9, 9.2, 12.4]) tunna(fig, x, x + 0.28, y(6.3), 2.1, MASSING);
    tunna(fig, 13.9, 16.6, y(6.3), 2.15, JARN); // rökskåpet
    tunna(fig, 16.6, 16.75, y(6.3), 1.5, SVART);
    balk(fig, [2.6, 3.2, 3.9], JARN, [15.25, y(4.9), 0]);
    svarv(fig, [[1.15, 0], [0.85, 0.7], [0.74, 1.2], [0.7, 5.2], [0.95, 5.35], [1, 5.9], [0.72, 6]], SVART, [15.4, y(8.1), 0]);
    svarv(fig, [[1.03, 5.3], [1.08, 5.95]], MASSING, [15.4, y(8.1), 0]);
    // Eldstaden med hög rund kupol och säkerhetsventil
    svarv(fig, [[2.35, 0], [2.35, 3.1], [2.28, 4], [1.95, 4.9], [1.35, 5.55], [0.62, 5.85], [0.55, 6.3], [0.72, 6.5], [0.72, 6.75], [0.45, 6.9], [0.01, 6.9]], GRON, [0.7, y(4.2), 0]);
    svarv(fig, [[2.4, 3], [2.4, 3.3]], MASSING, [0.7, y(4.2), 0]); svarv(fig, [[0.66, 5.8], [0.6, 6.3], [0.78, 6.5], [0.78, 6.78], [0.4, 7]], MASSING, [0.7, y(4.2), 0]);
    balk(fig, [36.5 - 17.6, 0.75, 4.4], ROTT, [8.3, y(3.55), 0]); // ramen
    for (const s of [-1, 1]) {
      balk(fig, [18.8, 0.2, 1.5], SVART, [8.2, y(4.25), s * 3.2]); // gångbordet
      ekerhjul(fig, [13.1, y(1.72), s * Z], 1.72, JARN, 10);
      for (const x of [6.5, -1]) {
        ekerhjul(fig, [x, y(2.5), s * Z], 2.5, JARN, 14);
        const skydd = Array.from({ length: 13 }, (_, i) => { const v = PI * (0.12 + 0.76 * i / 12); return [2.35, 4].map(z => [x + cos(v) * 2.75, y(2.5) + sin(v) * 2.75, s * z]); });
        nat(fig, skydd, () => [GRON]);
      }
      ror(fig, [6.5, y(1.7), s * 3.35], [-1, y(1.7), s * 3.35], 0.17, STAL); // koppelstången
      ror(fig, [2.8, y(7.6), s * 2.15], [15.6, y(7.6), s * 2.2], 0.08, MASSING); // ledstången
      balk(fig, [4.4, 2.5, 0.16], GRON, [-1.4, y(5.5), s * 2.9]); balk(fig, [4.5, 0.16, 0.24], MASSING, [-1.4, y(6.8), s * 2.9]);
      for (const x of [17.6, -18.2]) { ror(fig, [x, y(3.6), s * 2.1], [x + sign(x) * 1.2, y(3.6), s * 2.1], 0.24, JARN); ror(fig, [x + sign(x) * 1.1, y(3.6), s * 2.1], [x + sign(x) * 1.35, y(3.6), s * 2.1], 0.62, STAL); }
      for (const x of [-8.6, -15.1]) ekerhjul(fig, [x, y(1.72), s * Z], 1.72, JARN, 10);
      balk(fig, [12.4, 2.9, 0.2], GRON, [-11.8, y(5.6), s * 3.1]); balk(fig, [12.6, 0.2, 0.4], MASSING, [-11.8, y(7.1), s * 3.1]);
      ror(fig, [-3.9, y(4.2), s * 2.7], [-3.9, y(7.6), s * 2.7], 0.1, MASSING);
    }
    for (const x of [13.1, 6.5, -1, -8.6, -15.1]) ror(fig, [x, y(x === 6.5 || x === -1 ? 2.5 : 1.72), -Z], [x, y(x === 6.5 || x === -1 ? 2.5 : 1.72), Z], 0.24, JARN);
    balk(fig, [0.5, 1.1, 7.2], ROTT, [17.5, y(3.6), 0]); balk(fig, [0.5, 1.1, 7], ROTT, [-18, y(3.6), 0]);
    balk(fig, [3.6, 0.25, 5.6], EK, [-3.1, y(4), 0]); balk(fig, [13, 0.6, 6], ROTT, [-11.8, y(3.9), 0]); balk(fig, [12.4, 1.8, 6], 0x35332f, [-11.8, y(5), 0]);
    for (const x of [-5.6, -18]) balk(fig, [0.2, 2.9, 6.3], GRON, [x, y(5.6), 0]);
    for (let i = 0; i < 46; i++) { // kolet
      const u = (i * 0.618) % 1, w = (i * 0.379 + 0.2) % 1, r = 0.55 + 0.3 * ((i * 0.77) % 1), k = del(fig, new THREE.IcosahedronGeometry(r, 0), i % 3 ? 0x25241f : 0x34322c);
      k.position.set(-17 + u * 10.6, y(5.9 + 1.5 * (1 - abs(w * 2 - 1)) * (1 - abs(u * 2 - 1) * 0.6)), (w * 2 - 1) * 2.5); k.rotation.set(i, i * 2, i * 3);
    }
    yield* fardig(ut, fig, 1.35 / 39.2);
  },

  // Bugatti Type 35B, segraren i Monaco 1929, i meter: hästskoformad kylare, slät kaross som smalnar till en spetsig svans, åtta platta ekrar i gjutna fälgar, två öppna platser
  *'vintage-racer'(ut) {
    const fig = new THREE.Group(), GRON = 0x3c5745, LADER = 0x4e3626, FALG = 0xa9aba6, R = 0.37, AX = 1.2, SP = 0.6;
    const K = [[1.2, 0.2, 0.93, 0.42, 2.8], [1.05, 0.23, 0.96, 0.33, 2.9], [0.6, 0.3, 1.0, 0.28, 3], [0.12, 0.37, 1.04, 0.26, 3], [-0.3, 0.4, 0.93, 0.26, 3], [-0.8, 0.37, 0.95, 0.28, 2.8], [-1.25, 0.23, 0.86, 0.36, 2.5], [-1.65, 0.08, 0.7, 0.48, 2.2], [-1.86, 0.008, 0.61, 0.57, 2]];
    const kant = [[0.02, 1.05, 0.3], [-0.12, 0.96, 0.37], [-0.3, 0.9, 0.398], [-0.48, 0.905, 0.385], [-0.64, 0.95, 0.31], [-0.74, 0.985, 0.17]]; // sittbrunnens kant: [x, höjd, z]
    const oppen = (x, y) => { const i = kant.findIndex(q => q[0] <= x); if (i < 1) return false; const [a, c] = [kant[i - 1], kant[i]]; return y > a[1] + (c[1] - a[1]) * (x - a[0]) / (c[0] - a[0]); };
    kaross(fig, K, (x, y) => (oppen(x, y) ? 0x1d1a16 : GRON), { antal: 100, n: 64 });
    // Kanten av läder runt sittbrunnen, ryggstödet, ratten och vindrutan
    tub(fig, [...kant.map(([x, y, z]) => [x, y, -z, 0.03]), [-0.76, 0.995, 0, 0.03], ...kant.map(([x, y, z]) => [x, y, z, 0.03]).reverse()], LADER);
    for (const z of [-0.16, 0.16]) { const s = balk(fig, [0.13, 0.36, 0.28], LADER, [-0.64, 0.93, z]); s.rotation.z = 0.18; }
    const ratt = del(fig, new THREE.TorusGeometry(0.17, 0.014, 8, 30), 0x3a2a1c); ratt.position.set(-0.24, 1.06, 0.16); ratt.rotation.set(0, PI / 2, -0.35, 'ZYX');
    for (let i = 0; i < 4; i++) { const v = i * PI / 2 + 0.78; ror(fig, [-0.24, 1.06, 0.16], [-0.24 + sin(v) * 0.055, 1.06 + sin(v) * 0.155, 0.16 + cos(v) * 0.165], 0.008, STAL); }
    ror(fig, [-0.24, 1.06, 0.16], [0.06, 0.95, 0.16], 0.015, STAL);
    const ruta = balk(fig, [0.012, 0.15, 0.3], 0x5d6b70, [0.04, 1.12, 0.16]); ruta.rotation.z = 0.4;
    // Kylaren: hästskoformad ram av blank metall runt ett mörkt galler
    const sko = (b, h) => { const f = new THREE.Shape(); f.moveTo(-b * 0.62, 0); f.bezierCurveTo(-b * 1.1, h * 0.45, -b * 1.05, h, 0, h); f.bezierCurveTo(b * 1.05, h, b * 1.1, h * 0.45, b * 0.62, 0); f.closePath(); return f; };
    const sida = (b, h, d, farg, x, y) => { const g = new THREE.ExtrudeGeometry(sko(b, h), { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 14 }); const m = del(fig, g, farg); m.rotation.y = PI / 2; m.position.set(x, y, 0); };
    sida(0.27, 0.62, 0.1, 0xb4b3aa, 1.14, 0.38); sida(0.215, 0.5, 0.012, 0x23262a, 1.25, 0.43);
    for (let i = -3; i <= 3; i++) balk(fig, [0.012, 0.46 - abs(i) * 0.035, 0.008], 0x565b5e, [1.28, 0.665, i * 0.05]);
    svarv(fig, [[0.05, 0], [0.05, 0.03], [0.03, 0.05], [0.005, 0.055]], 0xb4b3aa, [1.19, 1.0, 0]);
    // Gälarna på huven, läderremmen, avgasröret på höger sida och handbromsen
    for (const s of [-1, 1]) {
      for (let i = 0; i < 15; i++) { const x = 0.98 - i * 0.055, b = 0.236 + (1.05 - x) * 0.145; balk(fig, [0.012, 0.17, 0.014], 0x1f2c24, [x, 0.74, s * b]).rotation.z = 0.12; }
      for (let i = 0; i < 12; i++) balk(fig, [0.03, 0.028, 0.01], 0x1f2c24, [0.95 - i * 0.07, 0.47, s * (0.246 + i * 0.0093)]);
    }
    tub(fig, [0, 0.2, 0.5, 0.8, 1].map(t => { const v = -0.35 + t * (PI + 0.7); return [0.62, 0.64 + sin(v) * 0.375, cos(v) * 0.318, 0.014]; }), LADER);
    tub(fig, [[0.75, 0.5, 0.33, 0.035], [0.4, 0.4, 0.43, 0.042], [-0.5, 0.35, 0.46, 0.042], [-1.75, 0.36, 0.36, 0.042]], 0x6d6459);
    // Axlar, fjädrar och hjul
    for (const x of [AX, -AX]) ror(fig, [x, R, -SP], [x, R, SP], 0.032, STAL);
    for (const s of [-1, 1]) {
      tub(fig, [[1.42, 0.44, s * 0.24, 0.02], [1.2, 0.37, s * 0.245, 0.028], [0.8, 0.44, s * 0.26, 0.02]], JARN); tub(fig, [[-0.95, 0.45, s * 0.34, 0.02], [-1.2, 0.37, s * 0.36, 0.028], [-1.5, 0.46, s * 0.22, 0.02]], JARN);
      for (const x of [AX, -AX]) {
        const z = s * SP, d = del(fig, new THREE.TorusGeometry(R - 0.062, 0.062, 14, 44), GUMMI); d.position.set(x, R, z);
        const f = del(fig, new THREE.TorusGeometry(R - 0.115, 0.024, 10, 40), FALG); f.position.set(x, R, z); f.scale.z = 1.9;
        for (let i = 0; i < 8; i++) { const v = i / 8 * PI * 2; const e = balk(fig, [R - 0.14, 0.062, 0.022], FALG, [x + cos(v) * (R - 0.12) / 2, R + sin(v) * (R - 0.12) / 2, z + s * 0.022]); e.rotation.z = v; }
        ror(fig, [x, R, z - s * 0.05], [x, R, z + s * 0.012], 0.165, 0x5a5b57); // bromstrumman
        ror(fig, [x, R, z], [x, R, z + s * 0.085], 0.058, FALG, 0.7);
      }
    }
    yield* fardig(ut, fig, 1.3 / 3.7);
  },

  // Ariane 1 på startplattan, i meter: 50 m hög och 3,8 m i diameter, tre steg som blir smalare, bred noskåpa, fyra små fenor och kåpor vid motorerna, och navelmasten bredvid
  *'launch-rocket'(ut) {
    const fig = new THREE.Group(), VIT = 0xd9d8d2, MORK = 0x3a3c40, B = 2.4, y = v => v + B;
    svarv(fig, [[5.4, 0], [5.4, 0.5], [3.4, 0.9], [3.2, B], [1.4, B]], 0x7b776e, [0, 0, 0]); // startbordet
    svarv(fig, [[1.7, 1.2], [1.9, 3.4], [1.9, 20.4], [1.9, 23.4], [1.3, 27.2], [1.3, 38.6], [1.3, 40.6], [1.6, 41.4], [1.6, 46], [1.45, 47.2], [0.85, 49.1], [0.5, 49.75], [0.001, 50]], VIT, [0, B, 0]);
    svarv(fig, [[1.93, 20.5], [1.93, 21]], MORK, [0, B, 0]); svarv(fig, [[1.93, 8.6], [1.93, 8.75]], 0x8d8f90, [0, B, 0]); svarv(fig, [[1.93, 14.4], [1.93, 14.55]], 0x8d8f90, [0, B, 0]);
    svarv(fig, [[1.32, 37.6], [1.32, 40.4]], MORK, [0, B, 0]); svarv(fig, [[1.33, 29.2], [1.33, 29.35]], 0x8d8f90, [0, B, 0]); svarv(fig, [[1.62, 41.5], [1.62, 41.9]], 0x8d8f90, [0, B, 0]);
    svarv(fig, [[1.325, 34.2], [1.325, 34.7]], MORK, [0, B, 0]);
    for (let i = 0; i < 4; i++) {
      const v = i * PI / 2 + PI / 4, g = new THREE.Group(); g.rotation.y = v; fig.add(g);
      svarv(g, [[0.35, 0], [0.62, 0.3], [0.85, 1.4], [0.85, 5.2], [0.55, 7.4], [0.05, 9.4]], VIT, [1.75, B + 0.1, 0]); // kåpan runt motorn
      svarv(g, [[0.62, 0], [0.42, 0.7], [0.25, 1.3]], MORK, [1.75, B - 1.2, 0]);
      const form = new THREE.Shape([[1.8, 7.6], [3.5, 4.2], [3.5, 1.5], [1.8, 2.2]].map(p => new THREE.Vector2(...p))), f = new THREE.Group(); f.rotation.y = i * PI / 2; fig.add(f);
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.08, bevelSegments: 1 }); geo.translate(0, B, -0.08); del(f, geo, VIT);
    }
    for (const [v, h] of [[0.5, 24.6], [2.2, 24.6], [3.8, 24.6], [5.4, 24.6]]) balk(fig, [0.3, 1.6, 0.3], 0x8d8f90, [cos(v) * 1.75, y(h - 1.6), sin(v) * 1.75]);
    // Navelmasten: ett torn av fackverk med armar till de övre stegen
    const T = -6.6, W = 1.15, topp = 43;
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) ror(fig, [T + a * W, 0, b * W], [T + a * W * 0.8, topp, b * W * 0.8], 0.17, 0x5e5c59);
    for (let i = 0; i < 14; i++) {
      const h = i * topp / 14, k = h + topp / 14, w = 1.15 - 0.23 * i / 14;
      for (const [a, b] of [[[-w, -w], [w, -w]], [[w, -w], [w, w]], [[w, w], [-w, w]], [[-w, w], [-w, -w]]]) {
        ror(fig, [T + a[0], k, a[1]], [T + b[0], k, b[1]], 0.1, 0x5e5c59); ror(fig, [T + (i % 2 ? a : b)[0], h, (i % 2 ? a : b)[1]], [T + (i % 2 ? b : a)[0], k, (i % 2 ? b : a)[1]], 0.075, 0x5e5c59);
      }
    }
    for (const [h, l] of [[27.5, 1.9], [37, 1.4]]) for (const z of [-0.45, 0.45]) { ror(fig, [T, h, z], [-l, h, z * 0.5], 0.14, 0x5e5c59); ror(fig, [T + 1, h - 1.8, z], [-l - 1.2, h, z * 0.5], 0.1, 0x5e5c59); }
    linor(fig, [[[T, 34, 0.3], [-1.3, 32.5, 0]], [[T, 41, 0.3], [-1.4, 39.5, 0]]]);
    yield* fardig(ut, fig, 1.25 / 52);
  },

  // Kinesiskt diesellok DFH2 på TAZARA, i meter: hytt i båda ändar, blått under fönstren och ljust ovanför, ljus spets mitt på nosen, två boggier med två axlar
  *'diesel-locomotive'(ut) {
    const fig = new THREE.Group(), BLA = 0x35598c, LJUS = 0xd6d0bb, TAK = 0x6f6c62, L = 8, B = 1.5, h = 0.3, R = 0.35;
    spar(fig, -L - 0.9, L + 0.9, 1.067, h, 0.75);
    const hojder = [1.3, 1.44, 1.7, 1.95, 2.1, 2.25, 2.4, 2.55, 2.68, 2.82, 2.98, 3.14, 3.3, 3.42, 3.55, 3.68, 3.8, 3.89, 3.95, 3.98], plan = [];
    for (let i = 0; i < 100; i++) plan.push([-(L - R) + i * (L - R) / 50, -B]); // karossens omkrets uppifrån, ett varv
    for (let i = 0; i <= 6; i++) { const v = -PI / 2 + i * PI / 12; plan.push([L - R + cos(v) * R, -B + R + sin(v) * R]); }
    for (let i = 1; i < 20; i++) plan.push([L, (-B + R) * (1 - i / 10)]);
    for (let i = 0; i <= 6; i++) { const v = i * PI / 12; plan.push([L - R + cos(v) * R, B - R + sin(v) * R]); }
    const runt = [...plan, ...plan.map(([x, z]) => [-x, -z])]; runt.push(runt[0]);
    const rader = hojder.map(y => { const t = Math.min(1, Math.max(0, y - 3.42) / 0.56), w = Math.sqrt(Math.max(0, 1 - t * t)), lut = Math.max(0, y - 2.68) * 0.42; return runt.map(([x, z]) => [x * (1 - lut / L) - sign(x) * (1 - w) * 0.8, y + h - 0.3, z * w]); });
    nat(fig, rader, (i, j) => {
      const [x, z] = runt[j], y = (hojder[i] + hojder[i + 1]) / 2, ax = abs(x), az = abs(z), ande = ax > L - R - 0.45;
      if (y > 3.42) return [TAK];
      if (y > 2.68 && y < 3.3) {
        if (ande && az < 1.12 && az > 0.09) return [GLAS]; // vindrutorna
        if (!ande && az > 1.3 && ((ax > 6.5 && ax < 7.2) || (ax < 5.2 && ((x + 20) % 1.1) > 0.4 && y > 2.82))) return [GLAS]; // hyttens och maskinrummets fönster
      }
      if (az > 1.4 && ax > 5.7 && ax < 6.25 && y > 1.5 && y < 3.3) return [y > 2.55 ? 0xb9b4a2 : 0x2c4a76]; // hyttdörren
      if (az > 1.4 && y > 1.95 && y < 2.4 && ax < 4.6 && ax > 0.5 && ((x + 20) % 1.1) > 0.3) return [0x25364f]; // luftgallren
      if (y < 1.44 || y > 2.55) return [LJUS];
      return [BLA];
    });
    yield;
    balk(fig, [2 * L - 0.5, 0.16, 2.7], JARN, [0, 1.24, 0]); balk(fig, [3.6, 0.62, 2.3], SVART, [0, 0.86, 0]); // ramen och bränsletanken
    for (const b of [-4.9, 4.9]) {
      for (const a of [-1.2, 1.2]) {
        ror(fig, [b + a, h + 0.5, -0.8], [b + a, h + 0.5, 0.8], 0.09, STAL);
        for (const s of [-1, 1]) { const hjul = svarv(fig, [[0.1, 0.13], [0.4, 0.08], [0.44, 0.13], [0.5, 0.13], [0.5, 0], [0.55, -0.02], [0.001, -0.02]], JARN, [b + a, h + 0.5, s * 0.55]); hjul.rotation.x = s * PI / 2; balk(fig, [0.34, 0.34, 0.2], SVART, [b + a, h + 0.5, s * 0.98]); }
      }
      for (const s of [-1, 1]) { balk(fig, [3.5, 0.24, 0.16], SVART, [b, h + 0.72, s * 0.92]); for (const a of [-0.75, 0.75]) svarv(fig, [[0.001, 0], [0.13, 0], [0.13, 0.36], [0.001, 0.36]], JARN, [b + a, h + 0.44, s * 1.02]); }
    }
    yield;
    for (const s of [-1, 1]) {
      nat(fig, [[[s * (L + 0.015), 2.56, -1.08], [s * (L + 0.015), 2.56, 1.08]], [[s * (L + 0.015), 1.7, -0.02], [s * (L + 0.015), 1.7, 0.02]]], () => [LJUS]); // den ljusa spetsen på nosen
      balk(fig, [0.22, 0.34, 2.5], SVART, [s * (L - 0.02), 1.13, 0]); ror(fig, [s * L, 1.05, 0], [s * (L + 0.42), 1.05, 0], 0.13, JARN); // koppelbalken
      for (let i = -5; i <= 5; i++) spira(fig, [s * (L + 0.1), 1.0, i * 0.22], [s * (L + 0.42 - abs(i) * 0.035), h + 0.14, i * 0.235], 0.05, 0x7a3b30, 1); // banröjaren
      balk(fig, [0.07, 0.09, 2.3], 0x7a3b30, [s * (L + 0.24), h + 0.16, 0]);
      for (const z of [-1, 1]) { const m = svarv(fig, [[0.13, 0], [0.13, 0.07], [0.1, 0.07], [0.001, 0.04]], LJUS, [s * (L - 0.02), 2.2, z]); m.rotation.z = -s * PI / 2; }
      const lykta = svarv(fig, [[0.001, 0], [0.2, 0], [0.24, 0.34], [0.2, 0.34], [0.001, 0.2]], JARN, [s * (L - 1.25), 3.98, 0]); lykta.rotation.z = -s * PI / 2; // strålkastaren på taket
      for (const z of [-0.6, 0.6]) ror(fig, [s * (L - 1.6), 3.93, z], [s * (L - 1.1), 3.95, z], 0.05, STAL, 1.6);
      for (const z of [-1, 1]) for (const x of [6.35, 5.6]) spira(fig, [s * x, 1.4, z * 1.55], [s * x, 2.7, z * 1.55], 0.025, STAL, 1);
    }
    for (const x of [-2.6, 0, 2.6]) svarv(fig, [[0.6, 0], [0.6, 0.12], [0.52, 0.14], [0.001, 0.1]], 0x59574f, [x, 3.93, 0]);
    balk(fig, [7.4, 0.05, 1.1], 0x625f56, [0, 3.95, 0]);
    yield* fardig(ut, fig, 1.35 / 17.8);
  },

  // Tåget i 0-serien från 1964, främre vagnen, i meter: 25 m lång, 3,4 m bred, vitt med blått band vid fönstren och blå nederdel, rund nos med två runda strålkastare
  *'bullet-train'(ut) {
    const fig = new THREE.Group(), VIT = 0xdfddd3, BLA = 0x33496f, H = 0.3;
    spar(fig, -13.2, 13.2, 1.435, H, 1.1);
    const S = mjuka([[-12.4, 1.66, 4.2, 0.55, 5], [-8, 1.69, 4.2, 0.55, 5], [4.6, 1.69, 4.2, 0.55, 5], [6.5, 1.69, 4.16, 0.5, 4.6], [8.3, 1.63, 3.5, 0.45, 3.6], [9.8, 1.52, 3.2, 0.42, 3], [11, 1.33, 2.98, 0.42, 2.6], [11.8, 1.0, 2.68, 0.5, 2.3], [12.3, 0.58, 2.28, 0.85, 2.1], [12.5, 0.03, 1.62, 1.52, 2]], 60);
    const fonster = 5.6;
    kaross(fig, S, (x, y) => (y < 1.12 + 0.1 * mjuk(9, 12, x) ? BLA : y > 2.2 && y < 3.12 && x < fonster && y < 3.9 ? BLA : VIT), { antal: 150, n: 88 });
    const vid = x => { const i = S.findIndex(q => q[0] >= x), a = S[i - 1], b = S[i], f = (x - a[0]) / (b[0] - a[0]); return a.map((v, k) => v + (b[k] - v) * f); };
    // Bandet slutar rundat vid förardörren
    for (const s of [-1, 1]) {
      const rund = del(fig, new THREE.CylinderGeometry(0.46, 0.46, 0.03, 24), BLA); rund.rotation.x = PI / 2; rund.scale.x = 1.6; rund.position.set(fonster - 0.05, 2.66, s * 1.68);
      for (let i = 0; i < 10; i++) { const x = -10.7 + i * 1.42; balk(fig, [0.98, 0.5, 0.03], GLAS, [x, 2.68, s * 1.685]); }
      for (const x of [4.25, -11.8]) { balk(fig, [0.72, 1.95, 0.02], VIT, [x, 2.2, s * 1.695]); balk(fig, [0.36, 0.5, 0.03], GLAS, [x, 2.72, s * 1.7]); for (const d of [-0.38, 0.38]) balk(fig, [0.03, 1.95, 0.03], 0x8a8f94, [x + d, 2.2, s * 1.695]); }
      const lykta = new THREE.Group(); { const q = vid(11.1), u = abs(1.95 - (q[2] + q[3]) / 2) / ((q[2] - q[3]) / 2); lykta.position.set(11.1, 1.95, s * q[1] * (1 - u ** q[4]) ** (1 / q[4])); } lykta.rotation.y = -s * 0.98; fig.add(lykta); // strålkastaren i sin krage
      const krage = del(lykta, new THREE.SphereGeometry(0.36, 24, 14), 0x34383c); krage.scale.set(0.35, 1, 1); krage.position.x = 0.02;
      const glas = del(lykta, new THREE.SphereGeometry(0.29, 24, 14), 0xb9a585); glas.scale.set(0.42, 1, 1); glas.position.x = 0.05;
      ror(fig, [-9.2, 0.45, s * 1], [-7.4, 0.45, s * 1], 0.12, JARN);
      for (const x of [-9.7, -7.2, 6.2, 8.7]) { const h = del(fig, new THREE.CylinderGeometry(0.45, 0.45, 0.13, 28), JARN); h.rotation.x = PI / 2; h.position.set(x, 0.45, s * 0.75); }
      for (const x of [-8.45, 7.45]) balk(fig, [3.6, 0.35, 0.16], 0x33343a, [x, 0.5, s * 1.05]);
    }
    // Vindrutan: två lutande rutor framåt och en liten på varje sida
    const pa = (x, z) => { const q = vid(x), u = Math.min(0.999, abs(z) / q[1]); return [x, (q[2] + q[3]) / 2 + (q[2] - q[3]) / 2 * (1 - u ** q[4]) ** (1 / q[4]) + 0.035, z]; };
    for (const s of [-1, 1]) {
      nat(fig, Array.from({ length: 9 }, (_, i) => Array.from({ length: 7 }, (_, j) => pa(6.75 + i / 8 * 1.65, s * (0.05 + j / 6 * 1.12)))), () => [GLAS]);
      nat(fig, Array.from({ length: 9 }, (_, i) => Array.from({ length: 6 }, (_, j) => { const p = pa(6.25 + i / 8 * 1.75, s * (1.25 + j / 5 * (0.33 - 0.06 * i / 8))); return [p[0], p[1], p[2] + s * 0.03]; })), () => [GLAS]);
    }
    const nos = del(fig, new THREE.TorusGeometry(0.66, 0.012, 6, 40), 0x9a9b96); nos.rotation.y = PI / 2; nos.scale.set(1.24, 1.32, 1); nos.position.set(12.03, 1.6, 0); // skarven runt noskåpan
    for (const x of [-9, -4.5, 0]) balk(fig, [2.6, 0.24, 1.7], 0xc4c3bb, [x, 4.26, 0]); // luftkonditioneringen på taket
    yield* fardig(ut, fig, 1.3 / 25);
  },

  // Wright Flyer 1903, i meter: två lika långa vingar som hänger lite nedåt mot spetsarna, dubbelt höjdroder fram, dubbelt sidroder bak, två propellrar bakom vingarna, medar
  // i stället för hjul, motorn till höger om mitten och piloten liggande till vänster
  *biplane(ut) {
    const fig = new THREE.Group(), DUK = 0xcfc3a4, GRAN = 0x8d7148, SP = 6.145, GAP = 1.88, Y0 = 0.62, KORDA = 1.98, F = 0.99, K = F - KORDA;
    const hang = z => -0.25 * (z / SP) ** 2; // vingarna hänger
    const yta = (y, fram, bak, halv, valv, spant) => { // duk över spryglar, välvd, med rundade bakhörn
      const nz = spant * 4, nx = 8, p = (u, w) => { const horn = Math.max(0, abs(w) - 0.93) / 0.07, b = bak + (fram - bak) * 0.3 * horn ** 2.2; return [fram + (b - fram) * u, y + hang(w * halv) * (halv > 3 ? 1 : 0) + valv * 4 * u ** 0.75 * (1 - u) * 1.1, w * halv]; };
      nat(fig, Array.from({ length: nz + 1 }, (_, i) => Array.from({ length: nx + 1 }, (_, j) => p(j / nx, i / nz * 2 - 1))), i => [DUK, i % 4 === 0 ? 0.86 : 1]);
      for (const u of [0, 0.72]) for (let i = 0; i < 12; i++) ror(fig, p(u, i / 6 - 1), p(u, (i + 1) / 6 - 1), 0.03, GRAN);
    };
    yta(Y0, F, K, SP, 0.1, 18); yta(Y0 + GAP, F, K, SP, 0.1, 18);
    const Z = [0.75, 2.2, 3.9, 5.75], rep = [];
    for (const s of [-1, 1]) for (const [i, z] of Z.entries()) {
      for (const x of [F - 0.03, F - KORDA * 0.72]) ror(fig, [x, Y0 + hang(z) + 0.04, s * z], [x, Y0 + GAP + hang(z), s * z], 0.028, GRAN);
      if (i) for (const x of [F - 0.03, F - KORDA * 0.72]) rep.push([[x, Y0 + hang(Z[i - 1]), s * Z[i - 1]], [x, Y0 + GAP + hang(z), s * z]], [[x, Y0 + GAP + hang(Z[i - 1]), s * Z[i - 1]], [x, Y0 + hang(z), s * z]]);
    }
    for (const s of [-1, 1]) { // medarna som böjer upp till höjdrodret
      tub(fig, [[-1.15, 0.05, s * 0.62, 0.035], [0.4, 0.05, s * 0.62, 0.04], [1.7, 0.09, s * 0.62, 0.04], [2.6, 0.5, s * 0.62, 0.036], [3.15, 1.12, s * 0.62, 0.032]], GRAN);
      for (const x of [F - 0.03, K + 0.55]) ror(fig, [x, 0.07, s * 0.62], [x, Y0, s * 0.62], 0.028, GRAN);
      ror(fig, [F, Y0 + GAP, s * 0.62], [2.95, 1.0, s * 0.62], 0.026, GRAN); ror(fig, [F, Y0, s * 0.62], [2.75, 0.68, s * 0.62], 0.024, GRAN);
    }
    for (const y of [0.92, 1.68]) yta(y, 3.55, 2.8, 1.75, 0.03, 8); // höjdrodret: två plan ovanför varandra
    for (const z of [-1.3, -0.45, 0.45, 1.3]) ror(fig, [3.3, 0.94, z], [3.3, 1.7, z], 0.02, GRAN);
    for (const z of [-0.4, 0.4]) { // sidrodret: två lodräta blad på bommar
      const r = Array.from({ length: 7 }, (_, i) => Array.from({ length: 5 }, (_, j) => [-2.5 - j / 4 * 0.62, 0.75 + i / 6 * 1.95, z])); nat(fig, r, () => [DUK]);
      for (const x of [-2.5, -3.12]) ror(fig, [x, 0.75, z], [x, 2.7, z], 0.026, GRAN);
      for (const y of [0.75, 1.72, 2.7]) ror(fig, [-2.5, y, z], [-3.12, y, z], 0.024, GRAN);
      for (const y of [Y0 + 0.05, Y0 + GAP]) ror(fig, [K + 0.5, y, z * 1.5], [-2.55, y < 1 ? 1.0 : 2.45, z], 0.022, GRAN);
    }
    for (const s of [-1, 1]) { // propellrarna bakom vingarna, drivna med kedjor i rör från motorn
      const z = s * 1.62, y = Y0 + GAP / 2, x = K - 0.42, bl = Array.from({ length: 17 }, (_, i) => { const t = i / 8 - 1, b = 0.045 + 0.1 * abs(t) ** 0.8, v = 0.55; return [-1, 1].map(k => [x + k * b * sin(0.35 + 0.5 * (1 - abs(t))) * sign(t || 1), y + t * 1.295 * cos(v) - k * b * sin(v) * 0.9, z + t * 1.295 * sin(v) + k * b * cos(v) * 0.9]); });
      nat(fig, bl, () => [0x8d8878]);
      ror(fig, [K + 0.45, y, z], [x - 0.05, y, z], 0.035, JARN);
      for (const h of [Y0 + 0.1, Y0 + GAP]) for (const d of [-0.18, 0.18]) ror(fig, [K + 0.5, h, z + d * 2], [K - 0.2, y, z], 0.018, GRAN);
      ror(fig, [K + 0.45, y, z], [K + 0.8, Y0 + 0.3, 0.45], 0.022, STAL);
    }
    balk(fig, [0.75, 0.26, 0.32], 0x5b5c59, [0.2, Y0 + 0.36, 0.5]); for (let i = 0; i < 4; i++) ror(fig, [-0.06 + i * 0.17, Y0 + 0.36, 0.34], [-0.06 + i * 0.17, Y0 + 0.36, 0.76], 0.065, JARN); // motorn med fyra liggande cylindrar
    balk(fig, [0.07, 1.35, 0.14], 0x7f7a6a, [F - 0.1, Y0 + 1.05, 0.62]); // kylaren på framstöttan
    tub(fig, [[0.78, Y0 + 0.3, -0.4, 0.13], [0.45, Y0 + 0.28, -0.4, 0.17], [0.05, Y0 + 0.25, -0.4, 0.15]], 0x3a3d42, 1.25); // piloten på magen
    for (const s of [-1, 1]) { tub(fig, [[0.05, Y0 + 0.24, -0.4 + s * 0.09, 0.1], [-0.4, Y0 + 0.2, -0.4 + s * 0.11, 0.075], [-0.85, Y0 + 0.17, -0.4 + s * 0.12, 0.055]], 0x33353a); tub(fig, [[0.7, Y0 + 0.3, -0.4 + s * 0.17, 0.06], [0.88, Y0 + 0.17, -0.4 + s * 0.26, 0.05], [1.05, Y0 + 0.2, -0.4 + s * 0.2, 0.04]], 0x3a3d42); }
    const huvud = del(fig, new THREE.SphereGeometry(0.115, 18, 14), STEN); huvud.scale.set(1.15, 1, 0.9); huvud.position.set(0.97, Y0 + 0.43, -0.4);
    linor(fig, rep);
    yield* fardig(ut, fig, 1.35 / 12.3);
  },
};
