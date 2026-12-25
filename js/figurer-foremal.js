// Föremålen i provläget 3D-figurer, omritade efter riktiga förebilder så att de inte ser ut som leksaker (#4906). Samma regler som i
// js/figurer-fordon.js, men framsidan är vänd åt +z. Källa per drag i docs/beslut/2026-12-25-figurer-fordon-och-foremal.md.
import { THREE } from './globe.js';
import { del, spira, nat, balk, svarv, tub } from './figurer-farder.js';
import { fardig, ror } from './figurer-fordon.js';
import { brus } from './jordens-skulptur.js';

const SVART = 0x26241f, STAL = 0x8d9294, MASSING = 0xa58a50, KOPPAR = 0x9a6a45, TRA = 0x6e452b, LJUSTRA = 0x9a7448, LINA = 0x4a4236;
const { PI, cos, sin } = Math;

/** En låda med fasade kanter: [längd, höjd, bredd], mitten i [x, y, z], fas i samma mått. */
function block(fig, [l, h, b], farg, [x, y, z], fas) {
  const s = new THREE.Shape(), u = l / 2 - fas, v = h / 2 - fas;
  s.moveTo(-u, -v); s.lineTo(u, -v); s.lineTo(u, v); s.lineTo(-u, v); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: b - 2 * fas, bevelEnabled: true, bevelThickness: fas, bevelSize: fas, bevelSegments: 2 });
  g.translate(0, 0, -(b / 2 - fas));
  const m = del(fig, g, farg); m.position.set(x, y, z);
  return m;
}
/** En rund detalj som sticker ut åt +z: rattar, lock och uttag. profil [radie, djup]. */
function ratt(fig, profil, farg, [x, y, z]) { const m = svarv(fig, profil, farg, [x, y, z]); m.rotation.x = PI / 2; return m; }
/** En liten knapp eller lampa, med få sidor eftersom det blir hundratals. */
function knapp(fig, r, djup, farg, [x, y, z]) { const m = del(fig, new THREE.CylinderGeometry(r * 0.7, r, djup, 7), farg); m.rotation.x = PI / 2; m.position.set(x, y, z + djup / 2); }
/** En graderad skiva med vred och visare. */
function skala(fig, [x, y, z], r, v = 0.6) {
  ratt(fig, [[0.001, r * 0.12], [r * 0.9, r * 0.12], [r, 0]], 0x34322e, [x, y, z]);
  for (let i = 0; i < 13; i++) { const a = PI * (0.1 + i / 15); balk(fig, [r * 0.035, r * 0.14, r * 0.02], 0xcfcabb, [x + cos(a) * r * 0.82, y + sin(a) * r * 0.82, z + r * 0.13]).rotation.z = a - PI / 2; }
  ratt(fig, [[0.001, r * 0.62], [r * 0.4, r * 0.62], [r * 0.47, r * 0.5], [r * 0.5, r * 0.12]], SVART, [x, y, z]);
  balk(fig, [r * 0.05, r * 0.4, r * 0.03], 0xcfcabb, [x + sin(v) * r * 0.2, y + cos(v) * r * 0.2, z + r * 0.63]).rotation.z = -v;
}
/** En oregelbunden bit bergsalt. */
function saltbit(fig, [x, y, z], r, fro) {
  const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], n = 0.72 + 0.5 * brus(q[0] / r * 1.3 + fro * 7.1, q[1] / r * 1.3 + fro, q[2] / r * 1.3); p.setXYZ(i, q[0] * n * 1.1, Math.max(q[1] * n * 0.85, -r * 0.55), q[2] * n); }
  g.computeVertexNormals();
  const m = del(fig, g, [0xc9b9a6, 0xd2c8ba, 0xb99c88][fro % 3]); m.position.set(x, y, z); m.rotation.y = fro * 1.7;
}

function* filmkamera(ut) {
  const fig = new THREE.Group(), y = 0.88; // meter, stativet nedfällt
  for (let i = 0; i < 3; i++) { // stativet
    const a = PI / 2 + PI + i * 2 * PI / 3, u = [cos(a), sin(a)], t = [-u[1], u[0]];
    for (const s of [-0.045, 0.045]) spira(fig, [u[0] * 0.33 + t[0] * s * 0.4, 0.3, u[1] * 0.33 + t[1] * s * 0.4], [u[0] * 0.07 + t[0] * s, y - 0.03, u[1] * 0.07 + t[1] * s], 0.014, LJUSTRA, 1);
    spira(fig, [u[0] * 0.47, 0, u[1] * 0.47], [u[0] * 0.25, 0.45, u[1] * 0.25], 0.017, TRA, 1);
    ror(fig, [u[0] * 0.33 - t[0] * 0.035, 0.3, u[1] * 0.33 - t[1] * 0.035], [u[0] * 0.33 + t[0] * 0.035, 0.3, u[1] * 0.33 + t[1] * 0.035], 0.02, MASSING, 1);
  }
  svarv(fig, [[0.001, 0], [0.09, 0], [0.1, 0.02], [0.1, 0.045], [0.001, 0.045]], TRA, [0, y - 0.045, 0]);
  block(fig, [0.24, 0.3, 0.34], 0x7d5230, [0, y + 0.15, 0], 0.008);
  block(fig, [0.252, 0.022, 0.352], TRA, [0, y + 0.011, 0], 0.005); block(fig, [0.252, 0.018, 0.352], TRA, [0, y + 0.3, 0], 0.005);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const h of [0.035, 0.275]) balk(fig, [0.03, 0.03, 0.03], MASSING, [sx * 0.109, y + h, sz * 0.159]); // hörnbeslagen
  ratt(fig, [[0.062, 0], [0.062, 0.012], [0.042, 0.016], [0.042, 0.075], [0.049, 0.077], [0.049, 0.1], [0.036, 0.1], [0.034, 0.06], [0.001, 0.058]], MASSING, [0, y + 0.17, 0.17]);
  ratt(fig, [[0.001, 0.066], [0.034, 0.062]], 0x1c2428, [0, y + 0.17, 0.17]); // linsen
  block(fig, [0.075, 0.2, 0.22], 0x7d5230, [0, y + 0.41, -0.02], 0.007); block(fig, [0.082, 0.014, 0.228], TRA, [0, y + 0.512, -0.02], 0.004); // kassetten med filmen
  const vev = ratt(fig, [[0.001, 0.02], [0.03, 0.02], [0.034, 0]], MASSING, [0.12, y + 0.14, -0.05]); vev.rotation.set(0, 0, -PI / 2);
  ror(fig, [0.12, y + 0.14, -0.05], [0.165, y + 0.14, -0.05], 0.009, STAL, 1); spira(fig, [0.16, y + 0.14, -0.05], [0.16, y + 0.05, 0.02], 0.008, STAL, 1); ror(fig, [0.155, y + 0.05, 0.02], [0.225, y + 0.05, 0.02], 0.014, TRA, 1);
  yield* fardig(ut, fig, 1.15 / 1.4);
}

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const foremal = {
  // Westinghouse RA-DA, i tum: mottagaren och förstärkaren i samma trälåda, med svarta paneler och graderade rattar
  *'radio-set'(ut) {
    const fig = new THREE.Group();
    block(fig, [13.5, 9.75, 9.6], TRA, [0, 4.9, -0.6], 0.16);
    block(fig, [13.8, 0.45, 10.2], 0x7a4e31, [0, 9.75, -0.5], 0.14);
    for (const x of [-1.5, 1.7]) { ror(fig, [x - 0.7, 10, -1], [x + 0.7, 10, -1], 0.16, STAL, 1); balk(fig, [1.4, 0.06, 1.5], STAL, [x, 9.99, -1]); } // gångjärnen
    yield;
    block(fig, [6.1, 9.3, 0.4], SVART, [-3.4, 4.85, 4.3], 0.09); block(fig, [7.1, 9.3, 0.4], SVART, [3.3, 4.85, 4.3], 0.09);
    skala(fig, [-3.4, 6.4, 4.5], 1.85, 0.5); skala(fig, [-4.9, 2.7, 4.5], 1.15, -0.4); skala(fig, [-1.9, 2.7, 4.5], 1.15, 0.9);
    ratt(fig, [[1.05, 0], [1.05, 0.14], [0.92, 0.14], [0.9, 0.03], [0.001, 0.03]], 0x5b5347, [3.3, 7.3, 4.5]); // gallret framför rören
    for (let i = -3; i < 4; i++) balk(fig, [0.05, 1.7 - 0.09 * i * i, 0.04], 0x8a8069, [3.3 + i * 0.25, 7.3, 4.56]);
    balk(fig, [1.5, 0.75, 0.05], MASSING, [3.3, 5.05, 4.52]); balk(fig, [1.3, 0.55, 0.05], MASSING, [-3.4, 1.05, 4.52]);
    skala(fig, [1.7, 3, 4.5], 0.85, 0.3); skala(fig, [5, 3, 4.5], 0.85, -0.7);
    for (const x of [1.7, 3.3, 4.9]) ratt(fig, [[0.38, 0], [0.38, 0.22], [0.18, 0.22], [0.18, 0.02], [0.001, 0.02]], STAL, [x, 1.2, 4.5]); // uttagen
    for (const [a, b] of [[-6.1, -0.7], [0.1, 6.5]]) for (const x of [a, b]) for (const y of [0.55, 9.1]) ratt(fig, [[0.001, 0.09], [0.13, 0.07], [0.17, 0]], STAL, [x, y, 4.5]);
    yield* fardig(ut, fig, 1.05 / 13.8);
  },

  // Bells telefon efter patentritningens figur 7: tratten att tala i, membranet och elektromagneten, ledningen, och mottagarens elektromagnet och tratt
  *telephone(ut) {
    const fig = new THREE.Group(), y = 0.3;
    block(fig, [1.3, 0.05, 0.34], TRA, [0, 0.025, 0], 0.012);
    const tratt = (x, s, r0, r1, l) => { // väggen är tjock, så att tratten är ihålig
      const m = svarv(fig, [[r0, 0], [r1, l], [r1 - 0.012, l], [r0 - 0.012, 0.012], [0.001, 0.012]], 0x8a6a42, [x, y, 0]); m.rotation.z = -s * PI / 2;
      const ring = svarv(fig, [[r0, -0.012], [r0 + 0.014, -0.012], [r0 + 0.014, 0.02], [r0, 0.02]], MASSING, [x, y, 0]); ring.rotation.z = -s * PI / 2;
      const mun = del(fig, new THREE.TorusGeometry(r1 - 0.004, 0.009, 8, 32), 0x6f5231); mun.rotation.y = PI / 2; mun.position.set(x + s * l, y, 0);
      const hud = del(fig, new THREE.CylinderGeometry(r0, r0, 0.006, 28), 0xd6c8a4); hud.rotation.z = PI / 2; hud.position.set(x - s * 0.008, y, 0); // membranet
    };
    tratt(-0.27, -1, 0.125, 0.19, 0.31); tratt(0.27, 1, 0.115, 0.03, 0.34);
    yield;
    for (const s of [-1, 1]) {
      const x = s * 0.19;
      for (let i = 0; i < 9; i++) { const v = del(fig, new THREE.TorusGeometry(0.047, 0.0065, 6, 22), KOPPAR); v.rotation.y = PI / 2; v.position.set(x + (i - 4) * 0.0115, y - 0.02, 0); } // spolen
      ror(fig, [x - 0.062, y - 0.02, 0], [x + 0.062, y - 0.02, 0], 0.024, 0x4b4a46, 1);
      for (const e of [-0.056, 0.056]) ror(fig, [x + e - 0.004, y - 0.02, 0], [x + e + 0.004, y - 0.02, 0], 0.058, TRA, 1);
      tub(fig, [[s * 0.12, y - 0.02, 0, 0.009], [s * 0.115, y + 0.06, 0, 0.009], [s * 0.14, y + 0.105, 0, 0.009], [s * 0.255, y + 0.11, 0, 0.009]], 0x4b4a46); // bygeln
      spira(fig, [s * 0.255, y + 0.11, 0], [s * 0.255, y - 0.015, 0], 0.007, STAL, 1); // ankaret mot membranet
      block(fig, [0.05, 0.19, 0.07], TRA, [x, 0.14, 0], 0.008); block(fig, [0.1, 0.025, 0.12], TRA, [x, 0.06, 0], 0.006);
      block(fig, [0.03, y - 0.15, 0.09], TRA, [s * 0.3, 0.095, 0], 0.006);
      svarv(fig, [[0.014, 0], [0.014, 0.02], [0.007, 0.024], [0.007, 0.04], [0.013, 0.045], [0.001, 0.055]], MASSING, [s * 0.1, 0.05, 0.11]);
    }
    tub(fig, [[-0.14, y - 0.045, 0.03, 0.004], [-0.06, y - 0.11, 0.05, 0.004], [0.06, y - 0.11, 0.05, 0.004], [0.14, y - 0.045, 0.03, 0.004]], LINA); // ledningen
    for (const s of [-1, 1]) tub(fig, [[s * 0.2, y - 0.06, 0.04, 0.004], [s * 0.16, 0.14, 0.09, 0.004], [s * 0.1, 0.09, 0.11, 0.004]], LINA);
    yield* fardig(ut, fig, 0.92);
  },

  // En filmkamera av trä på stativ. Byggs i ett svep, eftersom animationsserierna inte kör steg (#4953)
  'film-projector'(ut) { for (const _ of filmkamera(ut)); },

  // ENIAC, i meter: några av de höga skåpen med paneler, rattar och kablar, och framför dem ett funktionsbord på hjul med rader av strömställare
  *'computer-cabinets'(ut) {
    const fig = new THREE.Group(), SKAP = 0x34373a, PANEL = 0x43474a;
    for (let k = 0; k < 5; k++) {
      const x = (k - 2) * 0.72;
      block(fig, [0.7, 2.45, 0.6], SKAP, [x, 1.225, -0.6], 0.015);
      block(fig, [0.62, 0.62, 0.03], PANEL, [x, 2.05, -0.29], 0.006); block(fig, [0.62, 0.72, 0.03], PANEL, [x, 1.33, -0.29], 0.006); block(fig, [0.62, 0.5, 0.03], 0x2a2c2e, [x, 0.66, -0.29], 0.006);
      if (k % 2) for (let i = 0; i < 2; i++) block(fig, [0.2, 0.34, 0.02], 0x15171a, [x - 0.14 + i * 0.28, 2.07, -0.27], 0.004);
      else for (let i = 0; i < 40; i++) knapp(fig, 0.015, 0.014, i % 7 ? 0x8f8a7a : 0xd9b36a, [x - 0.25 + (i % 10) * 0.055, 1.92 + Math.floor(i / 10) * 0.075, -0.275]); // lamporna
      for (let i = 0; i < 15; i++) knapp(fig, 0.026, 0.035, 0x15171a, [x - 0.24 + (i % 5) * 0.12, 1.12 + Math.floor(i / 5) * 0.2, -0.275]);
      for (let i = 0; i < 6; i++) { const a = x - 0.26 + i * 0.1, b = Math.min(1.74, a + 0.12 + 0.3 * brus(k * 3.1 + i, 2, 5)); tub(fig, [[a, 0.8, -0.27, 0.012], [a + 0.02, 0.5 - 0.02 * i, -0.17, 0.012], [b, 0.48, -0.17, 0.012], [b, 0.72, -0.27, 0.012]], i % 3 ? 0x1f1f1f : 0x5d5648); } // kablarna
      yield;
    }
    const bord = new THREE.Group(); bord.position.set(0.55, 0, 0.55); bord.rotation.y = -0.35; fig.add(bord); // funktionsbordet
    block(bord, [1, 1.66, 0.3], 0x4a4d4e, [0, 1.03, 0], 0.012);
    for (const s of [-1, 1]) block(bord, [0.96, 1.56, 0.02], 0x5b5e5d, [0, 1.03, s * 0.155], 0.004);
    for (let r = 0; r < 17; r++) { for (let c = 0; c < 14; c++) knapp(bord, 0.017, 0.03, 0x17181a, [-0.42 + c * 0.0646, 0.33 + r * 0.088, 0.165]); if (r % 6 === 5) yield; }
    for (const x of [-0.42, 0.42]) { block(bord, [0.07, 0.07, 0.72], 0x3b3d3e, [x, 0.165, 0], 0.01); for (const z of [-0.3, 0.3]) ror(bord, [x - 0.02, 0.065, z], [x + 0.02, 0.065, z], 0.065, SVART, 1); }
    yield* fardig(ut, fig, 1.3 / 3.6);
  },

  // En sejdel av grått stengods efter Keferloher-typen, med tennlock och tumgrepp
  *'beer-stein'(ut) {
    const fig = new THREE.Group(), GODS = 0xa9a294, TENN = 0x85878a;
    const m = svarv(fig, [[0.001, 0], [0.345, 0], [0.36, 0.015], [0.36, 0.1], [0.345, 0.115], [0.35, 0.125], [0.35, 0.145], [0.335, 0.16], [0.333, 0.5], [0.33, 0.78], [0.318, 0.86], [0.305, 0.91], [0.303, 0.94], [0.29, 0.94], [0.285, 0.9], [0.001, 0.9]], GODS, [0, 0, 0]);
    m.geometry.dispose(); m.geometry = new THREE.LatheGeometry([[0.001, 0], [0.345, 0], [0.36, 0.015], [0.36, 0.1], [0.345, 0.115], [0.35, 0.125], [0.35, 0.145], [0.335, 0.16], [0.333, 0.5], [0.33, 0.78], [0.318, 0.86], [0.305, 0.91], [0.303, 0.94], [0.001, 0.94]].map(p => new THREE.Vector2(...p)), 56);
    tub(fig, [[0.31, 0.77, 0, 0.055], [0.42, 0.79, 0, 0.052], [0.53, 0.7, 0, 0.048], [0.555, 0.53, 0, 0.045], [0.5, 0.36, 0, 0.042], [0.4, 0.24, 0, 0.042], [0.325, 0.2, 0, 0.05]], GODS, 1.25);
    yield;
    const lock = del(fig, new THREE.LatheGeometry([[0.318, 0], [0.33, 0.008], [0.33, 0.028], [0.3, 0.045], [0.24, 0.075], [0.15, 0.1], [0.05, 0.112], [0.035, 0.12], [0.045, 0.14], [0.03, 0.165], [0.001, 0.17]].map(p => new THREE.Vector2(...p)), 56), TENN); lock.position.y = 0.94;
    ror(fig, [0.36, 0.955, -0.05], [0.36, 0.955, 0.05], 0.022, TENN, 1); tub(fig, [[0.3, 0.965, 0, 0.018], [0.36, 0.975, 0, 0.02], [0.4, 1.02, 0, 0.018], [0.39, 1.09, 0, 0.024], [0.365, 1.12, 0, 0.012]], TENN, 1.5); // gångjärnet och tumgreppet
    tub(fig, [[0.36, 0.95, 0, 0.018], [0.41, 0.9, 0, 0.02], [0.43, 0.84, 0, 0.016]], TENN, 1.4); const krage = del(fig, new THREE.TorusGeometry(0.058, 0.014, 8, 20), TENN); krage.position.set(0.425, 0.785, 0); krage.rotation.y = PI / 2;
    yield* fardig(ut, fig, 1);
  },

  // Bryggeriet i Tell el-Farkha efter arkeologernas rekonstruktion, i meter: tre karplatser som ett treklöver, en låg mur av brända tegelstavar, och kar på stöttor
  *'foaming-vat'(ut) {
    const fig = new THREE.Group(), TEGEL = [0xa5634a, 0x9b5a40, 0xb06f50, 0x8f543f], R = 0.98, platser = [0, 1, 2].map(i => { const a = PI / 2 + PI + i * 2 * PI / 3 + PI; return [cos(a) * 0.98, sin(a) * 0.98]; });
    let k = 0;
    const stav = (x, y, z, vrid, l = 0.34, lut = 0) => { const m = balk(fig, [l, 0.085, 0.1], TEGEL[k++ % 4], [x, y, z]); m.rotation.set(0, -vrid, lut); };
    for (const [i, [px, pz]] of platser.entries()) {
      const golv = del(fig, new THREE.CylinderGeometry(R, R, 0.03, 40), 0xb08a5c); golv.position.set(px, 0.015, pz);
      for (let v = 0; v < 48; v++) { // muren, bara där platserna inte möts
        const a = v / 48 * 2 * PI, x = px + cos(a) * R, z = pz + sin(a) * R;
        if (platser.some(([qx, qz], j) => j !== i && Math.hypot(x - qx, z - qz) < R * 0.98)) continue;
        const varv = z < 0.1 ? 6 : z < 0.8 ? 3 : 2; // högst baktill, så att karen syns
        for (let h = 0; h < varv; h++) stav(x, 0.045 + h * 0.09, z, a + 0.05 * brus(v, h, i), 0.3 + 0.05 * brus(v * 2, h, 3));
      }
      yield;
      const y0 = 0.36, kar = del(fig, new THREE.LatheGeometry([[0.001, 0], [0.1, 0.005], [0.2, 0.09], [0.36, 0.28], [0.44, 0.46], [0.47, 0.52], [0.43, 0.53], [0.4, 0.47], [0.001, 0.44]].map(p => new THREE.Vector2(...p)), 40), 0x9c7450); kar.position.set(px, y0, pz);
      const mask = del(fig, new THREE.CylinderGeometry(0.405, 0.405, 0.01, 36), 0xc9b78c); mask.position.set(px, y0 + 0.48, pz); // den jäsande mäsken
      for (let s = 0; s < 12; s++) { const a = s / 12 * 2 * PI, m = balk(fig, [0.09, 0.56, 0.1], TEGEL[k++ % 4], [px + cos(a) * 0.37, 0.27, pz + sin(a) * 0.37]); m.rotation.order = 'YXZ'; m.rotation.set(0, -a, 0.42); } // stöttorna lutar in mot karet
      yield;
    }
    yield* fardig(ut, fig, 1.25 / 4);
  },

  // Saltbrytningen i Hallstatt: bärsäcken av kohud från gruvan, med trästavar längs sidorna, sydda band och bärrem, och bitar av bergsalt
  *'salt-cubes'(ut) {
    const fig = new THREE.Group(), HUD = 0x7a5534, HUD2 = 0x5f432b;
    const rad = h => { const t = h / 1.02, b = 0.17 + 0.1 * t ** 0.8, d = 0.045 + 0.105 * t ** 0.7; return Array.from({ length: 41 }, (_, j) => { const a = j / 40 * 2 * PI, u = 1 + 0.035 * (brus(cos(a) * 2.2, h * 5, sin(a) * 2.2) - 0.5) * 2; return [b * u * Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.75, h, d * u * Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.75]; }); };
    const S = Array.from({ length: 31 }, (_, i) => rad(0.04 + i * 0.98 / 30));
    nat(fig, S, (i, j) => [i > 28 ? HUD2 : HUD, 0.9 + 0.2 * brus(j * 0.35, i * 0.3, 1)]);
    nat(fig, [S[0].map(p => [p[0] * 0.02, 0.03, p[2] * 0.02]), S[0]], () => [HUD2]);
    yield;
    const flik = Array.from({ length: 15 }, (_, i) => S[30 - i].slice(1, 20).map(([x, y, z]) => [x * 1.02, y, z * 1.05 + 0.012])); // framstycket med tvärgående sömmar
    nat(fig, flik, i => [i % 3 === 0 ? 0x3f2d1f : 0x6b4b30, 0.95]);
    tub(fig, Array.from({ length: 21 }, (_, j) => [...S[30][j * 2].map((v, n) => (n === 1 ? v : v * 1.01)), 0.011]), HUD2);
    for (const s of [-1, 1]) { // trästavarna, lindade med remmar
      spira(fig, [s * 0.165, 0, 0.005], [s * 0.285, 1.13, 0.005], 0.019, 0xa98a5c, 0.85);
      for (const h of [0.1, 0.17, 0.42, 0.72]) { const v = del(fig, new THREE.TorusGeometry(0.024, 0.008, 6, 16), HUD2); v.position.set(s * (0.167 + 0.106 * h), h, 0.005); v.rotation.x = PI / 2; }
    }
    tub(fig, [[0.265, 0.9, 0.02, 0.011], [0.305, 0.72, 0.06, 0.011], [0.27, 0.42, 0.09, 0.011], [0.27, 0.12, 0.13, 0.011], [0.36, 0.014, 0.17, 0.011], [0.5, 0.012, 0.08, 0.011]], HUD2, 1.8); // bärremmen, som hänger lös
    yield;
    for (const [i, [x, y, z, r]] of [[-0.12, 1.02, 0.01, 0.1], [0.04, 1.05, 0.02, 0.115], [0.16, 1.01, -0.02, 0.085], [0, 1.0, -0.06, 0.09]].entries()) saltbit(fig, [x, y, z], r, i + 1);
    for (const [i, [x, z, r]] of [[-0.4, 0.2, 0.16], [-0.22, 0.33, 0.1], [0.32, 0.34, 0.13], [0.05, 0.36, 0.07], [-0.52, 0.02, 0.09], [0.5, 0.22, 0.075]].entries()) saltbit(fig, [x, r * 0.55, z], r, i + 6);
    yield* fardig(ut, fig, 1);
  },

  // Surdo, sambans djupa bastrumma: metallskal, skinn av hud, spännstag av stål och en klubba med mjukt huvud
  *'carnival-drum'(ut) {
    const fig = new THREE.Group(), R = 0.42, H = 0.74, SKAL = 0x8c4a3a, runt = (r, y, t, farg) => { const m = del(fig, new THREE.TorusGeometry(r, t, 8, 56), farg); m.rotation.x = PI / 2; m.position.y = y; return m; };
    const skal = del(fig, new THREE.CylinderGeometry(R, R, H - 0.06, 56, 1, true), SKAL); skal.position.y = H / 2;
    for (const y of [0.2, H - 0.2]) runt(R + 0.002, y, 0.007, 0x7a3f32); // sickarna i plåten
    yield;
    for (const [y, s] of [[H, 1], [0.02, -1]]) {
      const skinn = del(fig, new THREE.LatheGeometry([[0.001, 0.004], [R * 0.6, 0.003], [R, 0], [R + 0.012, -0.012], [R + 0.012, -0.05]].map(([r, h]) => new THREE.Vector2(r, h * s)), 56), 0xcdbf9f); skinn.position.y = y;
      const ring = del(fig, new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.034, 56, 1, true), STAL); ring.position.y = y + s * -0.006; runt(R + 0.02, y + s * 0.012, 0.006, STAL); runt(R + 0.015, y - s * 0.045, 0.011, 0xb8a884);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i + 0.5) / 10 * 2 * PI, x = cos(a) * (R + 0.045), z = sin(a) * (R + 0.045);
      spira(fig, [x, 0.005, z], [x, H + 0.055, z], 0.0075, STAL, 1);
      for (const y of [0.03, H - 0.01]) { const m = balk(fig, [0.05, 0.032, 0.024], 0x777b7d, [cos(a) * (R + 0.035), y, sin(a) * (R + 0.035)]); m.rotation.y = -a; const mut = svarv(fig, [[0.001, 0], [0.013, 0], [0.013, 0.02], [0.001, 0.02]], STAL, [x, y + 0.016, z]); mut.rotation.y = a; }
    }
    yield;
    spira(fig, [0.36, H + 0.03, -0.1], [-0.12, H + 0.062, 0.12], 0.014, 0x7a4e31, 1); // klubban
    const huvud = del(fig, new THREE.SphereGeometry(0.062, 20, 14), 0xcbb27c); huvud.position.set(-0.13, H + 0.064, 0.125); huvud.scale.set(1.15, 0.95, 0.95);
    yield* fardig(ut, fig, 1.2);
  },
};
