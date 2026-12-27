// De större rymdfarkosterna i provläget 3D-figurer, omritade efter riktiga förebilder så att de inte ser ut som leksaker (#4906). Byggda i meter med
// fören åt +x. Samma regler som i js/figurer-satelliter.js. Källa per drag i docs/beslut/2026-12-25-figurer-fordon-och-foremal.md.
import { THREE } from './globe.js';
import { del, balk, svarv, tub, nat } from './figurer-farder.js';
import { fardig, kaross, ror } from './figurer-fordon.js';
import { lutad, flata } from './figurer-satelliter.js';

const SVART = 0x26241f, STAL = 0x9a9d9c, MASSING = 0xa58a50, CELL = 0x2f3a52, VITT = 0xdcd8cb, GRA = 0xa8a69c, GRONT = 0x54604c;
const { PI, cos, sin } = Math, LYFT = 0.32;

/** En kropp längs x ur en profil [x, radie] med egen färg per avsnitt, så att varje modul får skarpa skarvar. */
const kropp = (fig, profil, farg) => svarv(fig, profil.map(([x, r]) => [Math.max(r, 0.001), x]), farg, [0, 0, 0], true);
/** Ett band runt kroppen. */
const band = (fig, x, r, b, farg) => kropp(fig, [[x - b / 2, r], [x - b / 2, r + 0.03], [x + b / 2, r + 0.03], [x + b / 2, r]], farg);
/** Punkten på kroppens yta i vinkeln v runt x-axeln (0 uppåt). */
const runt = (x, r, v) => [x, cos(v) * r, sin(v) * r];
/** En solpanel i xz-planet från z0 till z1 med bredden b kring x: delar är antalet fält, med ram, celler och skarvar. */
function solpanel(fig, x, b, z0, z1, { delar = 4, nx = 4, nz = 4, farg = CELL, y = 0 } = {}) {
  const l = (z1 - z0) / delar;
  for (let i = 0; i < delar; i++) {
    const a = z0 + l * (i + 0.02), c = z0 + l * (i + 0.98);
    balk(fig, [b, 0.05, Math.abs(c - a)], 0x6d6f6d, [x, y - 0.03, (a + c) / 2]);
    flata(fig, [[x - b / 2, y + 0.01, a], [x + b / 2, y + 0.01, a], [x + b / 2, y + 0.01, c], [x - b / 2, y + 0.01, c]], farg, { indrag: 0.03, nx, ny: nz, spalt: 0.1, spaltfarg: 0x7f838a });
  }
}

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const rymdskepp = {
  // Vostok med det sista raketsteget kvar, som på modellen: klotet 2,3 m, den dubbelkoniska instrumentdelen 2,43 m bred, gastankar i en krans och antenner
  *'vostok-sphere'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.15, 0.1, 0.4);
    const k = del(g, new THREE.SphereGeometry(1.15, 44, 30), 0xaaa9a0); k.position.x = 2.15;
    for (const [v, w] of [[0.5, 0.35], [2.6, 0.2], [4.2, -0.35]]) { const r = new THREE.Vector3(sin(w), cos(v) * cos(w), sin(v) * cos(w)), m = del(g, new THREE.CylinderGeometry(0.4, 0.42, 0.06, 28), 0x8b8a80); m.position.set(2.15 + r.x * 1.13, r.y * 1.13, r.z * 1.13); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), r); } // luckorna
    for (let i = 0; i < 4; i++) { const v = PI / 4 + i * PI / 2; tub(g, Array.from({ length: 9 }, (_, j) => { const a = 0.25 + (j / 8) * 2.1; return [2.15 + cos(a) * 1.17, sin(a) * 1.17 * cos(v), sin(a) * 1.17 * sin(v), 0.03]; }), 0x8f8562); } // banden som höll klotet
    kropp(g, [[3.24, 0.16], [3.42, 0.16], [3.42, 0]], VITT);
    yield;
    kropp(g, [[1.35, 0.85], [0.95, 1.02], [0.45, 1.215], [0.3, 1.215]], 0x77776c); kropp(g, [[0.3, 1.215], [-0.15, 1.17]], GRONT);
    for (let i = 0; i < 16; i++) { const v = (i / 16) * 2 * PI, t = del(g, new THREE.SphereGeometry(i % 4 ? 0.17 : 0.22, 14, 10), i % 3 ? GRONT : 0x7d8274); t.position.set(...runt(1.14, 1.13, v)); ror(g, runt(1.0, 1.05, v), runt(0.4, 1.23, v + 0.12), 0.025, STAL); }
    for (let i = 0; i < 18; i++) { const v = i * 2.4; balk(g, [0.12 + (i % 3) * 0.07, 0.07, 0.16], i % 2 ? 0x55564d : GRA, runt(0.45 + (i % 4) * 0.1, 1.22, v)).rotation.x = v; }
    yield;
    kropp(g, [[-0.1, 1.28], [-0.1, 1.32], [-0.9, 1.32]], 0xa99a72); kropp(g, [[-0.9, 1.31], [-1.25, 1.31]], 0x45443f); kropp(g, [[-1.25, 1.32], [-2.9, 1.32], [-2.9, 1.2], [-2.85, 0]], 0xa99a72); kropp(g, [[-0.1, 1.32], [-0.12, 1.1]], STAL);
    for (let i = 0; i < 40; i++) { const v = (i / 40) * 2 * PI; balk(g, [0.34, 0.03, 0.05], 0x8d8b80, runt(-1.075, 1.325, v)).rotation.x = v; } // gallret
    for (let i = 0; i < 4; i++) { const v = PI / 4 + i * PI / 2; balk(g, [1.1, 0.08, 0.12], 0x99895f, runt(-2.1, 1.35, v)).rotation.x = v; ror(g, runt(-2.7, 1.4, v), runt(-3.05, 1.5, v), 0.11, SVART, 1.3); }
    kropp(g, [[-3.25, 0.52], [-3.05, 0.4], [-2.85, 0.3]], SVART);
    for (let i = 0; i < 4; i++) { const v = i * PI / 2 + 0.4, q = (x, r) => runt(x, r, v); if (i % 2) ror(g, q(3.35, 0.1), q(4.6, 0.32), 0.022, STAL); else tub(g, [[...q(3.35, 0.12), 0.022], [...q(4.3, 0.5), 0.022], [...q(4.5, 0.62), 0.022], [...q(4.4, 0.75), 0.022], [...q(3.7, 0.72), 0.022]], STAL); }
    yield* fardig(ut, fig, 1.2 / 7.4, LYFT);
  },

  // Mirs kärnmodul 1986, 13,13 m lång: dockningsklotet med fem portar i fören, två arbetsdelar med olika bredd och två långa solpaneler
  *'mir-core'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.45, 0.35, 0.14);
    const k = del(g, new THREE.SphereGeometry(1.1, 32, 22), VITT); k.position.x = 5.35;
    for (const d of [[1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const q = r => [5.35 + d[0] * r, d[1] * r, d[2] * r]; ror(g, q(0.8), q(1.22), 0.52, GRA); ror(g, q(1.2), q(1.27), 0.6, STAL); ror(g, q(1.2), q(1.3), 0.4, 0x3a3935, 0.5); }
    yield;
    kropp(g, [[4.5, 0.8], [4.2, 1.1], [3.5, 1.45], [3.5, 1.45], [0.2, 1.45]], VITT); kropp(g, [[0.2, 1.45], [-0.6, 2.05]], 0xc6c2b5); kropp(g, [[-0.6, 2.05], [-5.3, 2.05]], VITT); kropp(g, [[-5.3, 2.05], [-5.35, 1.95], [-6.2, 1.9], [-6.25, 1.1], [-6.45, 1.05], [-6.5, 0]], 0xb3b0a5);
    for (const [x, r] of [[3.4, 1.45], [2, 1.45], [0.3, 1.45], [-0.7, 2.05], [-2.2, 2.05], [-3.8, 2.05], [-5.2, 2.05]]) band(g, x, r, 0.09, GRA);
    for (let i = 0; i < 18; i++) { const v = i * 1.9, stor = i % 2, x = stor ? -1.2 - (i % 5) * 0.8 : 0.8 + (i % 4) * 0.7; balk(g, [0.62, 0.05, 0.5], i % 3 ? 0xcdc9bd : 0xb9b6aa, runt(x, (stor ? 2.05 : 1.45) + 0.02, v)).rotation.x = v; } // filtar och luckor
    for (const v of [0.9, 2.2, 4.1, 5.4]) { ror(g, runt(-1.6, 2, v), runt(-1.6, 2.1, v), 0.23, GRA); ror(g, runt(-1.6, 2.05, v), runt(-1.6, 2.12, v), 0.16, SVART); }
    for (const v of [0.5, 2.6, 3.7, 5.8]) ror(g, runt(3.3, 1.55, v), runt(0.5, 1.55, v), 0.035, STAL); // ledstängerna
    for (const s of [-1, 1]) { ror(g, [-6.1, s * 0.95, 0], [-6.65, s * 1.05, 0], 0.2, SVART, 1.7); kropp(g, [[-6.8, 0.6], [-6.5, 0.6]], STAL); }
    yield;
    for (const s of [-1, 1]) {
      ror(g, [1.4, 0, s * 1.4], [1.4, 0, s * 2.7], 0.13, STAL); ror(g, [1.4, -0.08, s * 2.6], [1.4, -0.08, s * 12.6], 0.09, VITT);
      for (const x of [0.55, 2.25]) { ror(g, [1.4, 0, s * 2.2], [x, 0, s * 2.8], 0.05, STAL); solpanel(g, x, 1.5, s * 2.8, s * 12.6, { delar: 7, nx: 3, nz: 2 }); }
      yield;
    }
    ror(g, [-4.6, 2, 0], [-4.6, 3.2, 0], 0.06, STAL); svarv(g, [[0.001, 0], [0.4, 0.06], [0.7, 0.22]], VITT, [-4.6, 3.2, 0]);
    yield* fardig(ut, fig, 1.3 / 25.4, LYFT);
  },

  // Shenzhou 5, 9,25 m lång och 2,8 m bred: servicedelen med stora solpaneler, den klockformade landningskapseln i mitten och bostadsdelen med mindre paneler
  *'shenzhou-craft'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.5, 0.35, 0.16);
    kropp(g, [[-4.62, 0], [-4.58, 1.42], [-4.1, 1.34]], 0xb7b4a9); kropp(g, [[-4.1, 1.34], [-1.55, 1.34]], VITT);
    for (let i = 0; i < 9; i++) band(g, -3.55 + i * 0.16, 1.33, 0.07, i % 2 ? 0xa3a196 : 0xc9c5b9); // kylaren
    band(g, -1.62, 1.33, 0.12, MASSING); kropp(g, [[-5.0, 0.42], [-4.6, 0.25]], SVART);
    kropp(g, [[-1.55, 1.36], [-1.0, 1.35], [-0.4, 1.25], [0.05, 1.08], [0.4, 0.82], [0.6, 0.55]], 0x4d555a);
    for (const v of [0.6, 1.5, 3.6]) ror(g, runt(0.05, 0.98, v), runt(0.05, 1.12, v), 0.15, 0x2b2f33);
    yield;
    kropp(g, [[0.6, 0.55], [0.72, 0.5], [1.2, 1.18], [1.3, 1.25], [3.45, 1.25], [3.6, 1.2], [3.95, 0.72], [3.95, 0.55], [4.6, 0.55], [4.6, 0]], VITT);
    for (const x of [1.35, 2.4, 3.4]) band(g, x, 1.25, 0.08, GRA); band(g, 3.95, 0.66, 0.1, STAL);
    for (let i = 0; i < 8; i++) { const v = i * PI / 4 + 0.2; balk(g, [0.16, 0.14, 0.14], MASSING, runt(1.15, 1.24, v)).rotation.x = v; balk(g, [0.16, 0.14, 0.14], MASSING, runt(-1.75, 1.42, v)).rotation.x = v; if (i % 2) balk(g, [0.9, 0.05, 0.6], 0xc6c2b5, runt(2, 1.27, v)).rotation.x = v; }
    for (const s of [-1, 1]) {
      for (const [x, r, l, d] of [[-2.8, 1.34, 7.6, 4], [2.4, 1.25, 3.9, 2]]) {
        for (const q of [-0.95, 0.95]) ror(g, [x, 0, s * r], [x + q, 0, s * (r + 0.6)], 0.06, SVART);
        solpanel(g, x, 2, s * (r + 0.6), s * (r + 0.6 + l), { delar: d, nx: 5, nz: 5 });
      }
      yield;
    }
    yield* fardig(ut, fig, 1.3 / 19.1, LYFT);
  },

  // Zarja 1998: en lång kropp med ljusa kylare och tankar längs sidorna, dockningsklot i fören och två solpaneler på 10,67 × 3,35 m
  *'zarya-module'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.5, 0.35, 0.14);
    kropp(g, [[-6.2, 0], [-6.2, 0.7], [-5.8, 0.75], [-5.5, 1.35], [-4.7, 1.75], [-4.7, 1.85], [3.2, 1.85], [3.6, 1.7], [4, 1.35], [4.3, 1.2]], 0x9b978a);
    for (const x of [-4.6, -2.9, -0.6, 1.5, 3.1]) band(g, x, 1.85, 0.12, STAL);
    for (let i = 0; i < 30; i++) { const v = i * 2.4; balk(g, [0.35 + (i % 4) * 0.2, 0.06, 0.3 + (i % 3) * 0.12], [0xb7b1a0, 0x6f6a5e, 0x8a7a5c, 0x54514a][i % 4], runt(-4.2 + (i % 9) * 0.85, 1.87, v)).rotation.x = v; }
    yield;
    for (const v of [0.45, 1.25, 1.9, 2.7, 3.6, 4.4, 5.05, 5.85]) { // långa ljusa kylare och tankar
      if (v < 1 || (v > 2.3 && v < 4) || v > 5.5) { const m = balk(g, [7.4, 0.1, 0.95], VITT, runt(-0.8, 1.98, v)); m.rotation.x = v; }
      else for (const [a, b] of [[-4.3, -1.2], [-0.4, 2.7]]) { const p = [runt(a, 1.98, v), runt(b, 1.98, v)]; ror(g, p[0], p[1], 0.22, 0xc6c2b5); for (const q of p) { const m = del(g, new THREE.SphereGeometry(0.22, 12, 8), 0xc6c2b5); m.position.set(...q); } }
    }
    const k = del(g, new THREE.SphereGeometry(1.2, 30, 20), 0xaaa79b); k.position.x = 5;
    for (const d of [[1, 0], [0, -1]]) { const q = r => [5 + d[0] * r, d[1] * r, 0]; ror(g, q(0.9), q(1.35), 0.6, STAL); ror(g, q(1.3), q(1.42), 0.42, 0x6d3f2c, 0.5); }
    yield;
    for (const s of [-1, 1]) {
      ror(g, [0.6, 0, s * 1.8], [0.6, 0, s * 2.5], 0.16, STAL); ror(g, [0.6, 0.08, s * 2.4], [0.6, 0.08, s * 13.1], 0.08, VITT);
      for (const x of [-0.28, 1.48]) solpanel(g, x, 1.58, s * 2.45, s * 13.12, { delar: 8, nx: 3, nz: 2, farg: 0x3a3850 });
      yield;
    }
    for (const v of [0.8, 2.3]) ror(g, runt(4.6, 1.1, v), runt(5.4, 2.2, v), 0.04, STAL);
    yield* fardig(ut, fig, 1.3 / 26.4, LYFT);
  },

  // Saljut 1 1971, i meter: smal del med dockning i fören, mellandel, bred arbetsdel och motordel, och två par solpaneler, ett i varje ände
  *'salyut-station'(ut) {
    const fig = new THREE.Group(), g = lutad(fig, 0.5, 0.35, 0.14);
    kropp(g, [[7.4, 0], [7.4, 0.45], [6.9, 0.5], [6.7, 0.95], [6.3, 1.02], [4.6, 1.02]], GRA); kropp(g, [[4.6, 1.02], [4.3, 1.45], [0.6, 1.45]], VITT);
    kropp(g, [[0.6, 1.45], [-0.6, 2.05]], 0xc6c2b5); kropp(g, [[-0.6, 2.05], [-4.7, 2.05], [-4.9, 1.9]], VITT); kropp(g, [[-4.9, 1.9], [-5, 1.1], [-7.2, 1.1], [-7.25, 0]], GRA);
    for (const [x, r] of [[6.2, 1.02], [4.7, 1.02], [4.1, 1.45], [2.4, 1.45], [0.7, 1.45], [-0.7, 2.05], [-2.6, 2.05], [-4.6, 2.05], [-5.2, 1.1], [-6.9, 1.1]]) band(g, x, r, 0.1, 0x8f8d84);
    yield;
    for (let i = 0; i < 22; i++) { const v = i * 2.1, stor = i % 2, x = stor ? -1.2 - (i % 5) * 0.72 : 1.1 + (i % 4) * 0.8; balk(g, [0.6, 0.06, 0.5], i % 3 ? 0xcdc9bd : 0x85837a, runt(x, (stor ? 2.05 : 1.45) + 0.02, v)).rotation.x = v; }
    for (const v of [0.7, 2.4, 3.9, 5.6]) { ror(g, runt(3.6, 1.55, v), runt(0.9, 1.55, v), 0.04, STAL); ror(g, runt(-1.5, 2, v), runt(-1.5, 2.12, v), 0.26, SVART); }
    balk(g, [2.6, 1.3, 1.9], 0xb3b0a5, [-2.7, -2, 0]); ror(g, [-2.7, -2.6, 0], [-2.7, -2.8, 0], 0.7, SVART); // instrumenten under arbetsdelen
    for (const s of [-1, 1]) ror(g, [-7.1, 0, s * 0.45], [-7.7, 0, s * 0.45], 0.2, SVART, 1.7);
    for (const v of [0.4, 2.7]) { ror(g, runt(6.3, 1, v), runt(6.9, 2, v), 0.04, STAL); const m = del(g, new THREE.SphereGeometry(0.13, 10, 8), VITT); m.position.set(...runt(6.9, 2, v)); }
    yield;
    for (const x of [5.5, -6]) for (const s of [-1, 1]) { ror(g, [x, 0, s], [x, 0, s * 1.6], 0.08, STAL); solpanel(g, x, 2, s * 1.55, s * 5, { delar: 3, nx: 5, nz: 3 }); yield; }
    yield* fardig(ut, fig, 1.3 / 16, LYFT);
  },

  // Buran 1988, i meter, som den stod efter landningen: vit ovansida, svart undersida och framkant, deltavingar, fena och landställ. Inga huvudmotorer
  *'glider-shuttle'(ut) {
    const fig = new THREE.Group(), y0 = 3.4;
    kaross(fig, [[17.6, 0.12, 2.75, 2.55, 2], [16.8, 0.95, 3.5, 1.9, 2.1], [15, 1.75, 4.6, 1.45, 2.3], [12.6, 2.4, 6.3, 1.3, 2.6], [10.6, 2.7, 7, 1.3, 2.9], [0, 2.75, 7, 1.3, 3.2], [-13, 2.75, 7, 1.35, 3.2], [-16, 2.7, 6.9, 1.8, 3]],
      (x, y, z) => (y < 2.3 || (x > 16.3) ? SVART : x < 16 && x > 13.3 && y > 4.9 && y < 5.75 && Math.abs(z) < 1.8 ? 0x2a3238 : 0xdedacd), { antal: 130, n: 60 });
    yield;
    for (const s of [-1, 1]) { // vingarna: brant framkant längs kroppen och sedan 45 grader
      const plan = [[2.4, 9.5, -13.2], [4.2, 2, -13.2], [6.2, -3.6, -13.2], [9, -7.2, -13], [11.9, -10.2, -12.8]], rad = plan.map(([z, fram, bak], i) => { const t = [0.75, 0.62, 0.5, 0.36, 0.22][i], p = (u, h) => [fram + (bak - fram) * u, 1.75 + i * 0.12 + h * t, s * z]; return [p(1, 0), p(0.7, 0.55), p(0.35, 0.95), p(0.08, 0.7), p(0, 0), p(0.08, -0.45), p(0.35, -0.6), p(0.7, -0.5), p(1, 0)]; });
      nat(fig, rad, (i, j) => [j < 3 ? (j === 0 ? 0xc9c5b8 : 0xdedacd) : SVART]); nat(fig, [rad.at(-1), rad.at(-1).map(() => [-11.7, 2.25, s * 11.95])], () => [0x4c4a46]);
      balk(fig, [2.4, 0.05, 1.4], 0xa3473a, [-10.6, 2.62, s * 8.2]).rotation.x = -s * 0.03; // den röda flaggans plats
      const m = svarv(fig, [[0.001, 0], [0.95, 0.2], [1.25, 1.2], [1.2, 3.4], [0.7, 5], [0.001, 5.4]], 0xdedacd, [-16.8, 6.5, s * 1.7], true); m.scale.z = 0.95; // manövermotorernas gondoler
      for (const x of [-6.5]) { ror(fig, [x, 2, s * 3.6], [x, 0.7, s * 3.6], 0.2, STAL, 0.8); for (const d of [-0.45, 0.45]) { const h = del(fig, new THREE.CylinderGeometry(0.68, 0.68, 0.42, 24), SVART); h.rotation.x = PI / 2; h.position.set(x, 0.68, s * 3.6 + d); const n = del(fig, new THREE.CylinderGeometry(0.3, 0.3, 0.46, 16), GRA); n.rotation.x = PI / 2; n.position.copy(h.position); } balk(fig, [2.4, 1.1, 0.07], VITT, [x, 1.45, s * 2.75]); }
      yield;
    }
    ror(fig, [12.2, 1.8, 0], [12.2, 0.5, 0], 0.16, STAL, 0.8); for (const d of [-0.33, 0.33]) { const h = del(fig, new THREE.CylinderGeometry(0.5, 0.5, 0.3, 22), SVART); h.rotation.x = PI / 2; h.position.set(12.2, 0.5, d); }
    const fena = [[6.6, -8.2, -15.2, 0.34], [9, -10.8, -16.2, 0.3], [12, -13.6, -17.4, 0.24], [14.9, -16.2, -18.6, 0.16]].map(([y, f, b, t]) => [[b, y, 0], [b + (f - b) * 0.35, y, t], [b + (f - b) * 0.85, y, t * 0.8], [f, y, 0], [b + (f - b) * 0.85, y, -t * 0.8], [b + (f - b) * 0.35, y, -t], [b, y, 0]]);
    nat(fig, fena, (i, j) => [j === 2 || j === 3 ? 0x8f8d84 : 0xdedacd]); nat(fig, [fena.at(-1), fena.at(-1).map(() => [-17.4, 14.95, 0])], () => [0xdedacd]);
    balk(fig, [2.6, 0.3, 4.6], SVART, [-17, 1.95, 0]); // klaffen under bakkroppen
    for (const x of [9.6, 4, -1.6, -7.2, -12.4]) balk(fig, [0.05, 0.03, 3.4], 0xa9a69b, [x, 7.01, 0]); balk(fig, [22, 0.03, 0.06], 0x8f8d84, [-1.4, 7.02, 0]); // lastrummets luckor
    yield* fardig(ut, fig, 1.25 / 36.4);
  },
};
