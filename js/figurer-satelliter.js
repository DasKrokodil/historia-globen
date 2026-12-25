// De små satelliterna i provläget 3D-figurer, omritade efter riktiga förebilder så att de inte ser ut som leksaker (#4906). Samma regler som i
// js/figurer-fordon.js, men de hänger fritt ovanför sin skugga. Källa per drag i docs/beslut/2026-12-25-figurer-fordon-och-foremal.md.
import { THREE } from './globe.js';
import { del, nat, balk, svarv, tub } from './figurer-farder.js';
import { fardig, ror } from './figurer-fordon.js';

const SVART = 0x26241f, STAL = 0x9a9d9c, ALU = 0xb3b3ac, MASSING = 0xa58a50, CELL = 0x2c3548, SPALT = 0x8f9294, VITT = 0xdcd8cb, FOLIE = 0x3a4152;
const { PI, cos, sin } = Math;
const mellan = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const LYFT = 0.32; // så högt över marken hänger de

/** En lutad grupp att bygga i. */
function lutad(fig, x, y, z) { const g = new THREE.Group(); g.rotation.set(x, y, z); fig.add(g); return g; }
/** En plan fyrhörning [a, b, c, d], ett varv runt. in: hur mycket kanten dras in, ut: hur långt ytan skjuts ut från axeln. */
function flata(fig, horn, farg, { indrag = 0, ut = 0, nx = 1, ny = 1, spalt = 0, spaltfarg = SPALT } = {}) {
  const mitt = [0, 1, 2].map(k => horn.reduce((s, p) => s + p[k], 0) / 4), n = new THREE.Vector3(...horn[1]).sub(new THREE.Vector3(...horn[0])).cross(new THREE.Vector3(...horn[3]).sub(new THREE.Vector3(...horn[0]))).normalize();
  if (n.dot(new THREE.Vector3(...mitt)) < 0) n.negate();
  const [a, b, c, d] = horn.map(p => mellan(p, mitt, indrag).map((v, k) => v + n.getComponent(k) * ut));
  const delning = m => (spalt ? Array.from({ length: m }, (_, i) => [(i + spalt / 2) / m, (i + 1 - spalt / 2) / m]).flat() : Array.from({ length: m + 1 }, (_, i) => i / m));
  const U = spalt ? [0, ...delning(nx), 1] : delning(nx), V = spalt ? [0, ...delning(ny), 1] : delning(ny);
  const m = nat(fig, V.map(v => U.map(u => mellan(mellan(a, b, u), mellan(d, c, u), v))), (i, j) => (spalt && (i % 2 === 0 || j % 2 === 0) ? [spaltfarg] : [farg, 0.88 + 0.24 * ((i * 7 + j * 13 + i * j) % 5) / 5]));
  const N = m.geometry.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, n.x, n.y, n.z); // plan yta: alla hörn har samma normal
  return m;
}
/** En mångsidig kropp ur ringar [y, radie till hörnen] med n sidor. rita(rad, sida, hörn) ritar varje yta. */
function mangsidig(ringar, n, rita, vrid = 0) {
  const p = ([y, r], j) => { const v = (j / n) * 2 * PI + vrid; return [cos(v) * r, y, sin(v) * r]; };
  for (let i = 0; i < ringar.length - 1; i++) for (let j = 0; j < n; j++) rita(i, j, [p(ringar[i], j), p(ringar[i], j + 1), p(ringar[i + 1], j + 1), p(ringar[i + 1], j)]);
}
/** Ett lock: en mångsidig skiva i höjden y. */
function lock(fig, y, r, n, farg, vrid = 0) { const m = del(fig, new THREE.CylinderGeometry(r, r, 0.02 * r, n), farg); m.position.y = y; m.rotation.y = PI / 2 - vrid; return m; }
/** Nitar längs en linje. */
function nitar(fig, a, b, antal, r, farg = STAL) { for (let i = 0; i < antal; i++) { const m = del(fig, new THREE.SphereGeometry(r, 5, 3), farg); m.position.set(...mellan(a, b, (i + 0.5) / antal)); } }

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const satelliter = {
  // Sputnik 1, i cm: två polerade halvor med skruvad fog, 58 cm tvärs över, och fyra antenner bakåt i två par
  *satellite(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.1, 0.5, 0.35);
    del(g, new THREE.SphereGeometry(29, 56, 40), ALU);
    const fog = del(g, new THREE.TorusGeometry(29, 0.55, 8, 72), STAL); fog.rotation.y = PI / 2;
    for (let i = 0; i < 36; i++) { const v = (i / 36) * 2 * PI, b = del(g, new THREE.CylinderGeometry(0.5, 0.5, 2.4, 6), 0x6f7272); b.position.set(0, cos(v) * 29.3, sin(v) * 29.3); b.rotation.z = PI / 2; }
    yield;
    for (let i = 0; i < 4; i++) {
      const v = PI / 4 + i * PI / 2, u = [0, cos(v), sin(v)], p = (x, r) => [x, u[1] * r, u[2] * r], l = i % 2 ? 145 : 118;
      ror(g, p(12, 25), p(3, 33), 2.4, STAL, 0.8); ror(g, p(5, 31.5), p(-7, 36), 1.5, 0x77797a, 0.9);
      ror(g, p(-5, 35), p(-5 - l * 0.82, 35 + l * 0.42), 0.95, STAL, 0.45);
    }
    yield* fardig(ut, fig, 1.15 / 190, LYFT);
  },

  // Explorer 1, i cm: 203 lång och 15,2 bred. Raketsteget längst bak, instrumentdelen med ränder framtill och fyra böjliga antenner
  *'pencil-satellite'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0, 0, 0.4);
    svarv(g, [[5.5, -101], [5, -97], [3.2, -91], [2.6, -88], [4.5, -86]], 0x5e5f5c, [0, 0, 0], true); // munstycket
    svarv(g, [[0.001, -88], [6.2, -87], [7.4, -84], [7.6, -82], [7.6, 12], [7.2, 13]], 0xc6c2b5, [0, 0, 0], true);
    for (const x of [-80, -56, 10]) svarv(g, [[7.6, -1.6], [8.4, -1.4], [8.4, 1.4], [7.6, 1.6]], STAL, [x, 0, 0], true);
    yield;
    svarv(g, [[7.2, 13], [7.6, 14], [7.6, 80], [7.3, 84], [6, 92], [3.8, 98], [1.5, 101.5], [0.001, 102]], 0x8d8f8d, [0, 0, 0], true);
    for (let i = 0; i < 8; i++) for (const s of [0, 1]) { const v = (i / 8) * 2 * PI, x = s ? 62 : 34, m = balk(g, [21, 0.5, 2.9], i % 2 ? VITT : 0x4c4a45, [x, cos(v) * 7.55, sin(v) * 7.55]); m.rotation.x = v; } // ränderna
    for (const x of [15, 47, 76]) svarv(g, [[7.6, -1.5], [8, -1.3], [8, 1.3], [7.6, 1.5]], 0x6d4634, [x, 0, 0], true);
    for (let i = 0; i < 4; i++) { const v = PI / 4 + i * PI / 2, p = (x, r) => [x, cos(v) * r, sin(v) * r]; tub(g, [[...p(15, 7.5), 0.55], [...p(13, 25), 0.5], [...p(4, 42), 0.45], [...p(-12, 55), 0.4]], MASSING); }
    yield* fardig(ut, fig, 1.2 / 195, LYFT);
  },

  // Dong Fang Hong 1, i cm: 72 ytor (här tolv runt om i sex rader), ljus metall överst, mörkt bälte och fyra raka antenner (förkortade: förebildens är minst två meter)
  *'antenna-ball'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.12, 0.2, 0.08), R = [[46, 17], [36, 34], [17, 48], [2, 51], [-20, 46], [-38, 30], [-47, 14]];
    mangsidig(R, 12, (i, j, h) => { flata(g, h, [0xb9b6a9, 0xaaa89d, 0x2c2e33, 0x3b3f47, 0x3b3f47, 0x8f8f8a][i], { nx: 2, ny: 2 }); nitar(g, mellan(h[0], [0, 0, 0], -0.004), mellan(h[3], [0, 0, 0], -0.004), 6, 0.55); });
    yield;
    lock(g, 46, 17, 12, ALU); lock(g, -47, 14, 12, STAL); svarv(g, [[10, 0], [10, 4], [6, 6], [0.001, 6]], STAL, [0, 46, 0]);
    svarv(g, [[17, 0], [19, -1], [19, -4], [0.001, -4]], 0x7a4a38, [0, -46.5, 0]);
    for (const y of [17, 2]) { const m = del(g, new THREE.TorusGeometry(y === 17 ? 48 : 51, 0.7, 6, 12), STAL); m.rotation.x = PI / 2; m.position.y = y; }
    for (let j = 0; j < 12; j += 3) { const v = ((j + 1.5) / 12) * 2 * PI, m = balk(g, [1, 5, 9], VITT, [cos(v) * 48.6, 10, sin(v) * 48.6]); m.rotation.y = -v; }
    for (let i = 0; i < 4; i++) { const v = PI / 4 + i * PI / 2, p = (r, y) => [cos(v) * r, y, sin(v) * r]; ror(g, p(46, 7), p(58, 7), 2.2, STAL, 0.7); ror(g, p(56, 7), p(165, 7), 0.9, STAL, 0.55); }
    yield* fardig(ut, fig, 1.25 / 250, LYFT);
  },

  // Omid, i cm: en kub med 40 cm sida. Ljusa kanter, mässingsfärgad ram med skruvar, mörka lådor innanför, åtta raka antenner och kontakter
  *'cube-satellite'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.12, 0.15, 0.1), h = 20;
    balk(g, [36.5, 36.5, 36.5], 0x35332f, [0, 0, 0]);
    for (let k = 0; k < 4; k++) { // sidorna
      const s = new THREE.Group(); s.rotation.y = k * PI / 2; g.add(s);
      for (const q of [-1, 1]) {
        balk(s, [35, 3.4, 0.9], MASSING, [0, q * 16.4, 18.7]); balk(s, [3.4, 29.6, 0.9], MASSING, [q * 15.8, 0, 18.7]);
        balk(s, [40, 1.6, 1.6], VITT, [0, q * 19.2, 19.2]);
        for (let i = 0; i < 7; i++) { ror(s, [-15 + i * 5, q * 16.4, 19], [-15 + i * 5, q * 16.4, 19.9], 0.55, STAL); if (i > 0 && i < 6) ror(s, [q * 15.8, -15 + i * 5, 19], [q * 15.8, -15 + i * 5, 19.9], 0.55, STAL); }
      }
      balk(s, [1.6, 38, 1.6], VITT, [19.2, 0, 19.2]);
      balk(s, [k % 2 ? 24 : 14, 25, 1.4], SVART, [k % 2 ? 0 : -6, 0, 18.6]); if (k % 2 === 0) balk(s, [11, 19, 1], 0x3f3d3a, [7.5, -2, 18.5]);
      for (const [x, y] of k % 2 ? [[-6, 5], [7, -6]] : [[4, 7], [4, -3]]) { ror(s, [x, y, 19], [x, y, 22.6], 1.5, MASSING); ror(s, [x, y, 22.4], [x, y, 23.4], 1.9, STAL); }
      yield;
    }
    for (const q of [-1, 1]) { balk(g, [38, 0.9, 38], q > 0 ? 0xbcb8ab : 0x8d897d, [0, q * 19.4, 0]); for (let i = 0; i < 16; i++) { const a = -15 + (i % 4) * 10, r = i >> 2, [x, z] = [[a, 17.5], [a, -17.5], [17.5, a], [-17.5, a]][r]; ror(g, [x, q * 19.6, z], [x, q * 20.4, z], 0.55, STAL); } }
    svarv(g, [[0.001, 0], [11, 0], [11, -2], [13, -2.4], [13, -4], [0.001, -4]], MASSING, [0, -h, 0]);
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { balk(g, [2.6, 2.6, 2.6], VITT, [x * 12, h + 0.9, z * 12]); ror(g, [x * 12, h + 1.5, z * 12], [x * 24, h + 18, z * 24], 0.42, STAL); } // fyra på ovansidan
    for (const y of [-13, 13]) for (const s of [-1, 1]) { balk(g, [2.6, 3, 2.6], VITT, [s * 20.6, y, 9]); ror(g, [s * 21, y, 9], [s * 43, y, 9], 0.42, STAL); }
    yield* fardig(ut, fig, 1.15 / 88, LYFT);
  },

  // Early Bird (Intelsat I), i cm: en trumma klädd med solceller, antennen i en burk uppe på mitten, motorn under och fyra smala stavar vid sidan
  *'drum-comsat'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.12, 0, -0.14), r = 36, N = 44, M = 21, H = 59;
    const V = Array.from({ length: M }, (_, i) => [(i + 0.05) / M, (i + 0.95) / M]).flat();
    nat(g, V.map(v => Array.from({ length: N * 2 + 1 }, (_, j) => { const a = ((j >> 1) + (j % 2 ? 0.94 : 0)) / N * 2 * PI; return [cos(a) * r, (v - 0.5) * H, sin(a) * r]; })), (i, j) => (i % 2 || j % 2 ? [0x6f716d] : [((i / 2) * 5 + (j >> 1) * 3 + (i * j) % 7) % 5 ? 0x34384a : 0x4d5364])); // solcellerna
    yield;
    for (const s of [-1, 1]) svarv(g, [[r + 0.5, s * (H / 2 - 1)], [r + 0.7, s * (H / 2 + 0.6)], [r - 1.5, s * (H / 2 + 0.8)], [0.001, s * (H / 2 - 1.5)]], s > 0 ? 0xa3a29a : 0x66655f, [0, 0, 0]);
    svarv(g, [[13, 0], [13, 11], [12, 12], [0.001, 12]], 0x4a4843, [0, H / 2 - 1, 0]); svarv(g, [[13.4, 0], [13.4, 1.6], [13, 1.8]], STAL, [0, H / 2 + 8, 0]);
    svarv(g, [[0.001, 0], [14, 0], [14, -7], [9, -9], [6, -12], [9, -19], [8.4, -19]], 0x55524b, [0, -H / 2, 0]);
    for (let i = 0; i < 4; i++) { const v = PI / 4 + i * PI / 2, c = cos(v), s = sin(v); balk(g, [1.6, H + 1, 2.2], STAL, [c * (r + 0.4), 0, s * (r + 0.4)]).rotation.y = -v; ror(g, [c * (r - 4), H / 2, s * (r - 4)], [c * (r - 9), H / 2 + 27, s * (r - 9)], 0.6, STAL, 0.6); }
    yield* fardig(ut, fig, 1 / 92, LYFT);
  },

  // Telstar 1, i cm: 88 tvärs över, vit med solceller i rutor, två band av antennöppningar runt mitten och en spiralantenn överst
  *'faceted-satellite'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.16, 0.13, 0.05), n = 14, R = [[40, 17], [31, 30], [18, 39], [4, 43.4], [-13, 43], [-26, 35], [-36, 24], [-41, 14]], KRAMA = 0xd3cfc2;
    mangsidig(R, n, (i, j, h) => {
      if (i === 3) return;
      flata(g, h, KRAMA, { nx: 2, ny: 2 });
      if (i === 0 || i === 6 ? j % 4 !== 3 : i === 2 ? j % 3 !== 1 : (j + i) % 3 !== 0) flata(g, h, 0x3d4160, { indrag: 0.2, ut: 0.5, nx: 5, ny: 5, spalt: 0.14, spaltfarg: 0xa9a9ac });
      else for (const t of [0.25, 0.42, 0.58, 0.75]) ror(g, mellan(mellan(h[0], h[1], t), mellan(h[3], h[2], t), 0.12), mellan(mellan(h[0], h[1], t), mellan(h[3], h[2], t), 0.88), 0.5, KRAMA);
      nitar(g, h[0], h[3], 5, 0.42, 0xa9a598);
    });
    yield;
    svarv(g, [[43, -13.5], [44, -13], [44, 4], [43, 4.5]], KRAMA, [0, 0, 0]);
    for (const [antal, y, hojd] of [[56, 0.8, 3.6], [40, -7.6, 7]]) for (let k = 0; k < antal; k++) { const v = (k / antal) * 2 * PI, b = (2 * PI * 44 / antal) * 0.68, m = balk(g, [0.6, hojd, b], 0x5b3a22, [cos(v) * 43.95, y, sin(v) * 43.95]); m.rotation.y = -v; }
    yield;
    lock(g, 40, 17, n, 0xc4c1b6); lock(g, -41, 14, n, 0xc4c1b6);
    ror(g, [0, 39, 0], [0, 56, 0], 1.6, MASSING, 0.7);
    tub(g, Array.from({ length: 49 }, (_, i) => { const v = (i / 48) * 8 * PI; return [cos(v) * 14, 42 + (i / 48) * 11, sin(v) * 14, 0.4]; }), 0xb8b4a6);
    for (let i = 0; i < 4; i++) { const v = i * PI / 2; ror(g, [cos(v) * 14, 40, sin(v) * 14], [cos(v) * 14, 53, sin(v) * 14], 0.4, MASSING); }
    yield* fardig(ut, fig, 1 / 98, LYFT);
  },

  // Prospero: åtta sidor i tre rader med solceller, blå värmefolie i gavlarna innanför en ljus ram, och fyra vinklade antenner. Källan ger inga mått
  *'octagon-satellite'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.95, 0.25, -0.3), R = [[35, 35], [15, 55], [-15, 55], [-35, 35]], u = PI / 8;
    mangsidig(R, 8, (i, j, h) => {
      flata(g, h, SVART);
      if (i === 1 && j === 2) { flata(g, h, 0xb59a5c, { indrag: 0.12, ut: 0.5 }); flata(g, h, VITT, { indrag: 0.3, ut: 0.9, nx: 3, ny: 3, spalt: 0.3, spaltfarg: 0x6b5536 }); return; } // provytan med andra solceller
      const [a, b, c, d] = h, m1 = mellan(a, b, 0.5), m2 = mellan(d, c, 0.5);
      if ((i + j) % 5 === 4) flata(g, h, 0x4e6270, { indrag: 0.22, ut: 0.5 });
      else for (const q of [[a, m1, m2, d], [m1, b, c, m2]]) flata(g, q, CELL, { indrag: 0.1, ut: 0.6, nx: 5, ny: 7, spalt: 0.12 });
    }, u);
    yield;
    for (const s of [-1, 1]) {
      lock(g, s * 34, 34, 8, FOLIE, u);
      for (let j = 0; j < 8; j++) { const p = k => [cos((k / 8) * 2 * PI + u) * 34, s * 35.2, sin((k / 8) * 2 * PI + u) * 34]; ror(g, p(j), p(j + 1), 1.3, VITT); }
      for (let k = 0; k < 14; k++) { const v = k * 2.4, r = 6 + (k * 17) % 22; const m = del(g, new THREE.TetrahedronGeometry(5), k % 2 ? 0x4a5267 : 0x30364a); m.scale.y = 0.16; m.rotation.y = k; m.position.set(cos(v) * r, s * 34.6, sin(v) * r); } // skrynklig folie
      svarv(g, [[0.001, 1], [4, 1], [5, 0]], VITT, [4, s > 0 ? 34.6 : -35.6, 6]);
    }
    for (let i = 0; i < 4; i++) { const v = i * PI / 2, p = (r, y) => [cos(v) * r, y, sin(v) * r]; ror(g, p(48, -20), p(56, -30), 2, STAL); ror(g, p(55, -29), p(78, -52), 0.9, VITT); ror(g, p(78, -52), p(74, -76), 0.8, VITT, 0.7); }
    yield* fardig(ut, fig, 1 / 145, LYFT);
  },

  // Aryabhata, i cm: 26 ytor och 140 tvärs över. Alla sidor utom över- och undersidan är täckta med solceller
  *'polyhedron-satellite'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.08, 0.12, 0), R = [[53, 36], [20, 70], [-24, 70], [-50, 40]], u = PI / 8;
    mangsidig(R, 8, (i, j, h) => {
      flata(g, h, 0x55565a);
      flata(g, h, i === 1 && (j * 3) % 4 === 1 ? 0x6a7080 : CELL, { indrag: 0.1, ut: 0.7, nx: 8, ny: i === 1 ? 7 : 5, spalt: 0.13, spaltfarg: 0x8b8d8c });
      if (i === 1 && j % 2) flata(g, h.map(p => mellan(p, mellan(h[2], h[3], 0.25), 0.68)), 0x3a3833, { ut: 1.4 }); // luckor för instrumenten
      nitar(g, h[0], h[3], 9, 0.8);
    }, u);
    yield;
    lock(g, 53, 36, 8, 0x77777a, u); lock(g, -50, 40, 8, 0x5d5d5f, u);
    for (let j = 0; j < 8; j++) { const p = k => [cos((k / 8) * 2 * PI + u) * 71, -25, sin((k / 8) * 2 * PI + u) * 71]; ror(g, p(j), p(j + 1), 1.3, STAL); }
    svarv(g, [[12, 0], [12, 3], [9, 4], [0.001, 4]], STAL, [0, 53, 0]);
    for (let i = 0; i < 4; i++) { const v = i * PI / 2, p = (r, y) => [cos(v) * r, y, sin(v) * r]; ror(g, p(66, 14), p(70, 17), 2.4, STAL); ror(g, p(68, 15), p(112, 62), 0.9, VITT, 0.6); }
    yield* fardig(ut, fig, 1 / 165, LYFT);
  },

  // Ohsumi, i cm: 100 lång och 48 som bredast. Klotet är det sista raketstegets motor, som satt kvar, med den ljusa instrumentdelen framför
  *'stage-satellite'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.1, 0, -0.3), N = 26, KLOT = 0x302e2b;
    svarv(g, Array.from({ length: 33 }, (_, i) => { const v = (i / 32) * PI; return [Math.max(0.001, sin(v) * 24), -cos(v) * 24]; }), KLOT, [0, 0, 0]);
    svarv(g, [[24, -1.2], [24.5, -0.8], [24.5, 0.8], [24, 1.2]], 0x4a4742, [0, 0, 0]);
    svarv(g, [[0.001, -22], [10.5, -22], [10.5, -25], [8, -26], [8.4, -34], [9.4, -38], [8.6, -38], [7, -27]], 0x4d4a44, [0, 0, 0]);
    for (let i = 0; i < 14; i++) { const v = (i / 14) * 2 * PI; ror(g, [cos(v) * 8.4, -26, sin(v) * 8.4], [cos(v) * 9.6, -37, sin(v) * 9.6], 0.8, 0x7a756a); }
    yield;
    svarv(g, [[16.6, 19], [17, 20], [17, 25], [16, 26]], 0x57534b, [0, 0, 0]);
    for (let i = 0; i < 26; i++) { const v = (i / 26) * 2 * PI, m = del(g, new THREE.SphereGeometry(0.55, 5, 3), STAL); m.position.set(cos(v) * 17, 22.5, sin(v) * 17); }
    mangsidig([[60, 6.5], [48, 9.6], [36, 12.8], [26, 15.6]], N, (i, j, h) => flata(g, h, 0xa9a498, { ny: 2 }));
    yield;
    lock(g, 60, 6.5, N, 0x8f8b81);
    for (const y of [48, 36]) { const m = del(g, new THREE.TorusGeometry(y === 48 ? 9.6 : 12.8, 0.25, 5, 40), 0x7d7a72); m.rotation.x = PI / 2; m.position.y = y; }
    for (let i = 0; i < 4; i++) { const v = PI / 4 + i * PI / 2, p = (r, y) => [cos(v) * r, y, sin(v) * r]; ror(g, p(14, 27), p(19, 26), 1, STAL); tub(g, [[...p(18, 26), 0.4], [...p(32, 24), 0.36], [...p(46, 18), 0.3]], MASSING); }
    for (const s of [-1, 1]) tub(g, [[s * 11, 40, 0, 0.45], [s * 17, 41, 0, 0.45], [s * 18, 46, 0, 0.45], [s * 17, 52, 0, 0.4]], STAL); // krokantennerna
    yield* fardig(ut, fig, 1.05 / 100, LYFT);
  },

  // Astérix, i cm: cirka 55 bred och 55 hög, formad som en snurra i glasfiber med svarta ränder, fyra antenner snett ut och ett vitt lock i toppen
  *'top-satellite'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.3, 0.2, -0.35);
    const P = [[6, 26], [13, 24.5], [19, 20.5], [23.5, 15], [26.4, 8], [27.4, 1], [26.6, -6], [24.6, -13], [22, -20], [19.6, -27]], r = y => { for (let i = 1; i < P.length; i++) if (y >= P[i][1]) { const t = (y - P[i][1]) / (P[i - 1][1] - P[i][1]); return P[i][0] + (P[i - 1][0] - P[i][0]) * t; } return P.at(-1)[0]; };
    const BAND = [[22.4, 24], [16.8, 19.2], [10.4, 13], [3.4, 6.2], [-3.8, -1], [-10.8, -8], [-17.6, -15], [-24, -21.6]], n = 48, m = 88;
    nat(g, Array.from({ length: m + 1 }, (_, i) => { const y = 26 - (53 * i) / m; return Array.from({ length: n + 1 }, (_, j) => { const v = (j / n) * 2 * PI; return [cos(v) * r(y), y, sin(v) * r(y)]; }); }), i => { const y = 26 - (53 * (i + 0.5)) / m; return [BAND.some(([a, b]) => y > a && y < b) ? SVART : 0xb5b2a6]; });
    yield;
    svarv(g, [[8, 0], [8, 1.6], [6, 2], [6, 4.4], [5, 5], [0.001, 5]], VITT, [0, 25.6, 0]);
    svarv(g, [[19.6, 0], [20.6, -0.6], [20.6, -2.6], [17.5, -2.6], [17, -0.8], [0.001, -0.8]], 0x5a4a34, [0, -26.6, 0]);
    for (const [x, z] of [[9, 3], [-7, 7], [-2, -10]]) svarv(g, [[0.001, -1.4], [2.6, -1.4], [3, 0]], MASSING, [x, -27.4, z]);
    for (let i = 0; i < 24; i++) { const v = (i / 24) * 2 * PI, q = del(g, new THREE.SphereGeometry(0.45, 5, 3), STAL); q.position.set(cos(v) * 27.4, 0.2, sin(v) * 27.4); }
    for (let i = 0; i < 4; i++) { const v = PI / 4 + i * PI / 2, p = (R0, y) => [cos(v) * R0, y, sin(v) * R0]; ror(g, p(24, 13), p(27, 15), 1.5, STAL); ror(g, p(26, 14.4), p(49, 32), 0.75, STAL); ror(g, p(47.6, 31), p(51.5, 34), 1.2, VITT); }
    yield* fardig(ut, fig, 1.1 / 88, LYFT);
  },
};
