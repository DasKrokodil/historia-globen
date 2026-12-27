// Provläget 3D-figurer: seder, högtider och folktro (#4981). Föremål i stället för människor, efter riktiga förebilder, utan ansikten och utan
// karikatyr. Samma regler som i js/figurer-foremal.js: förebildens egna mått, framsidan åt +z, ett nät och gemensam stil. Vilken källa varje drag
// kommer ur, och vad som är valt, står i docs/beslut/2026-12-25-figurer-seder-4981.md. Illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';
import { del, spira, linor, nat, mjuka, balk, svarv, tub } from './figurer-farder.js';
import { fardig, ror } from './figurer-fordon.js';
import { brus } from './jordens-skulptur.js';

const MASSING = 0xa58a50, SILVER = 0xb9b6a6, TRA = 0x6e452b, LJUSTRA = 0x9a7448, JARN = 0x3f3d3a, LERA = 0x9c6243, LINA = 0x4a4236, VAX = 0xe2d6b4, LAGA = 0xe9a54a;
const { PI, cos, sin, abs, max, min, hypot } = Math;
const blanda = (a, b, t) => a + (b - a) * t;

/** En rund form ur [radie, höjd] med egen färg per ruta: farg(rad, varv) ger [färg, ljus]. */
function rund(fig, profil, farg, [x, y, z] = [0, 0, 0], n = 48) {
  return nat(fig, profil.map(([r, h]) => Array.from({ length: n + 1 }, (_, j) => { const a = j / n * 2 * PI; return [x + r * sin(a), y + h, z + r * cos(a)]; })), farg);
}
/** Punkter på jämnt avstånd längs en profil, så att mönstret får lagom stora rutor. */
const tata = (profil, steg) => profil.flatMap((p, i) => { const q = profil[i + 1]; if (!q) return [p]; const k = max(1, Math.round(hypot(q[0] - p[0], q[1] - p[1]) / steg)); return Array.from({ length: k }, (_, s) => [blanda(p[0], q[0], s / k), blanda(p[1], q[1], s / k)]); });
/** En liten låga. */
function laga(fig, [x, y, z], h) { svarv(fig, [[0.001, 0], [h * 0.16, h * 0.18], [h * 0.19, h * 0.34], [h * 0.11, h * 0.66], [0.001, h]], LAGA, [x, y, z]); }
/** Ett vaxljus med låga. */
function ljus(fig, [x, y, z], r, h) { svarv(fig, [[0.001, 0], [r, 0], [r, h], [r * 0.7, h * 1.004], [0.001, h * 0.99]], VAX, [x, y, z]); laga(fig, [x, y + h, z], r * 3.2); }
/** En knölig klump: frukt, blommor, färgpulver. platt trycker ihop den i höjdled. */
function klump(fig, [x, y, z], r, farg, { platt = 1, knol = 0.25, fro = 1, fint = 2 } = {}) {
  const g = new THREE.IcosahedronGeometry(r, fint), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const q = [p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r], n = 1 - knol / 2 + knol * brus(q[0] * 2.1 + fro * 3.7, q[1] * 2.1 + fro, q[2] * 2.1); p.setXYZ(i, q[0] * n * r, q[1] * n * r * platt, q[2] * n * r); }
  g.computeVertexNormals();
  const m = del(fig, g, farg); m.position.set(x, y, z);
  return m;
}
/** En liten lerlampa med pip, olja och låga. */
function lerlampa(fig, [x, y, z], r, vrid) {
  const rader = [[0.45, 0], [0.8, 0.12], [1, 0.34], [1.02, 0.4], [0.93, 0.4], [0.72, 0.22], [0.02, 0.2]].map(([k, h]) => Array.from({ length: 33 }, (_, j) => {
    const a = j / 32 * 2 * PI, pip = 1 + 0.42 * max(0, cos(a)) ** 9; return [x + r * k * pip * sin(a + vrid), y + r * h, z + r * k * pip * cos(a + vrid)];
  }));
  nat(fig, rader, i => [i > 4 ? 0x6b4a22 : LERA]);
  laga(fig, [x + r * 1.12 * sin(vrid), y + r * 0.36, z + r * 1.12 * cos(vrid)], r * 0.75);
}

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const seder = {
  // Ljusstake i mässing med inläggningar av silver, i cm: vid klockformad fot med hålkäl, hals och hylsa. Ljuset är tillagt
  *'inlaid-candlestick'(ut) {
    const fig = new THREE.Group(), profil = tata([[0.01, 0], [10.6, 0], [10.6, 1.4], [9.8, 2], [9.8, 4.2], [9.5, 4.6], [8.5, 6.6], [7.9, 8.8], [7.9, 10.6], [8.3, 12], [9.1, 13.1], [8.9, 13.5], [4, 13.2], [3.2, 13.6], [3.1, 15], [2.6, 15.4], [2.6, 19.6], [4.3, 20], [4.3, 20.7], [3.4, 21.6], [3.1, 22.6], [3.6, 24.2], [3.6, 24.5], [2.3, 24.4]], 0.32);
    rund(fig, profil, (i, j) => {
      const [r, h] = profil[i], a = ((j + 0.5) / 96 * 6) % 1 - 0.5, v = (h - 9.2) / 2.6, u = a * 2 * PI * 8 / 6 / 2.6, d = hypot(u, v);
      if (h > 2.1 && h < 4.1) return [(j + Math.round(h / 0.4)) % 4 < 2 ? SILVER : MASSING, 0.95];
      if (r > 7.5 && h > 5 && h < 12.8) { if (d < 1) return [d > 0.84 || (Math.floor(d * 6) + Math.floor((Math.atan2(v, u) / PI + 1) * 6)) % 2 ? SILVER : 0x5d4a2a]; return [(j * 7 + Math.round(h * 3) * 5) % 11 < 2 ? SILVER : 0x86703f]; }
      if (h > 15.8 && h < 19.2) return [(j + Math.round(h * 2)) % 8 < 3 ? SILVER : 0x86703f];
      if (h > 21.6 && h < 24) return [j % 12 < 5 && h > 22.1 && h < 23.6 ? SILVER : MASSING];
      return [MASSING, 1.05];
    }, [0, 0, 0], 96);
    yield;
    ljus(fig, [0, 24, 0], 2, 9);
    yield* fardig(ut, fig, 1.25 / 39);
  },

  // Lamppelaren av sten vid Vitthalatemplet i Hampi: låg terrass, åttkantigt skaft som smalnar, kapitäl av skivor, och en lampa av metall med fyra armar
  *'lamp-column'(ut) {
    const fig = new THREE.Group(), STEN = 0x9a8b76, MORK = 0x857763;
    const skiva = (r0, r1, y, h, n, farg = STEN) => { const m = del(fig, new THREE.CylinderGeometry(r1, r0, h, n), farg); m.position.y = y + h / 2; if (n < 9) m.rotation.y = PI / n; return m; };
    const lada = (b, h, y, farg = STEN) => balk(fig, [b, h, b], farg, [0, y + h / 2, 0]);
    lada(1.5, 0.05, 0); lada(1.36, 0.17, 0.05, MORK); lada(1.55, 0.07, 0.22); lada(1.0, 0.09, 0.29);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const u = (i - 4) * 0.155; balk(fig, [0.05, 0.16, 0.03], STEN, [u, 0.13, s * 0.69]); balk(fig, [0.03, 0.16, 0.05], STEN, [s * 0.69, 0.13, u]); }
    yield;
    lada(0.4, 0.72, 0.38);
    for (const s of [0, 1, 2, 3]) { const g = new THREE.Group(); g.rotation.y = s * PI / 2; fig.add(g); balk(g, [0.2, 0.26, 0.02], MORK, [0, 0.95, 0.2]); klump(g, [0, 0.95, 0.21], 0.07, STEN, { platt: 1.2, knol: 0.3 }); } // enkla reliefer
    lada(0.36, 0.05, 1.1); skiva(0.205, 0.15, 1.15, 2.05, 8); lada(0.31, 0.1, 1.9);
    yield;
    svarv(fig, [[0.15, 0], [0.2, 0.03], [0.21, 0.07], [0.17, 0.12], [0.13, 0.15], [0.13, 0.2], [0.2, 0.25], [0.22, 0.3], [0.16, 0.34], [0.14, 0.38]], STEN, [0, 3.18, 0]);
    skiva(0.15, 0.3, 3.55, 0.11, 8); lada(0.66, 0.08, 3.66); lada(0.56, 0.05, 3.74, MORK);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const u = (i - 2) * 0.14; for (const p of [[u, s * 0.33], [s * 0.33, u]]) { const k = del(fig, new THREE.ConeGeometry(0.035, 0.09, 8), MORK); k.rotation.x = PI; k.position.set(p[0], 3.63, p[1]); } }
    yield;
    svarv(fig, [[0.06, 0], [0.045, 0.05], [0.03, 0.08], [0.03, 0.36], [0.09, 0.4], [0.1, 0.43], [0.001, 0.41]], JARN, [0, 3.79, 0]); laga(fig, [0, 4.2, 0], 0.15);
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + i * PI / 2, [c, s] = [cos(a), sin(a)];
      tub(fig, [[0, 3.95, 0, 0.022], [c * 0.13, 3.92, s * 0.13, 0.022], [c * 0.25, 3.95, s * 0.25, 0.02], [c * 0.29, 4.05, s * 0.29, 0.018]], JARN);
      svarv(fig, [[0.02, 0], [0.085, 0.035], [0.095, 0.06], [0.001, 0.045]], JARN, [c * 0.29, 4.05, s * 0.29]); laga(fig, [c * 0.29, 4.09, s * 0.29], 0.14);
    }
    yield* fardig(ut, fig, 1.38 / 4.4);
  },

  // Holi och Diwali: fat med uppstaplat färgpulver och sprutan för färgat vatten efter målningar från mogultiden, och små lerlampor
  *'colour-powder-and-lamps'(ut) {
    const fig = new THREE.Group();
    const fat = ([x, z], r, farg, fro) => {
      rund(fig, [[0.02, 0], [0.55, 0], [0.62, 0.05], [0.95, 0.12], [1, 0.16], [0.95, 0.17], [0.6, 0.09], [0.02, 0.08]].map(([k, h]) => [k * r, h * r * 1.3]), i => [MASSING, i > 4 ? 0.85 : 1], [x, 0, z]);
      const rader = Array.from({ length: 15 }, (_, i) => Array.from({ length: 41 }, (_, j) => { const t = 1 - i / 14, a = j / 40 * 2 * PI, q = r * 0.8 * t, n = brus(cos(a) * t * 3 + fro * 5, sin(a) * t * 3, fro); return [x + q * sin(a), r * (0.13 + 0.62 * (1 - t) ** 0.9 + 0.09 * (n - 0.5) * (t < 1 ? 1 : 0)), z + q * cos(a)]; }));
      nat(fig, rader, (i, j) => [farg, 0.93 + 0.12 * brus(i * 0.8, j * 0.5, fro)]);
    };
    fat([-0.42, -0.2], 0.4, 0xb23a3f, 1); yield; fat([0.42, -0.22], 0.4, 0xd59a2d, 2); yield; fat([0.02, 0.32], 0.34, 0x5f7f49, 3); yield;
    const sp = new THREE.Group(); sp.position.set(0.62, 0.07, 0.42); sp.rotation.y = 0.55; fig.add(sp); // sprutan
    ror(sp, [-0.34, 0, 0], [0.2, 0, 0], 0.052, MASSING, 1); ror(sp, [0.2, 0, 0], [0.33, 0, 0], 0.05, MASSING, 0.25);
    for (const x of [-0.34, -0.2, -0.06, 0.08, 0.2]) ror(sp, [x - 0.012, 0, 0], [x + 0.012, 0, 0], 0.062, MASSING, 1);
    ror(sp, [-0.56, 0, 0], [-0.34, 0, 0], 0.016, LJUSTRA, 1); ror(sp, [-0.58, 0, -0.07], [-0.58, 0, 0.07], 0.022, LJUSTRA, 1);
    yield;
    for (const [x, z, v] of [[-0.62, 0.36, -0.2], [-0.4, 0.55, 0.1], [0.12, 0.78, 0], [-0.14, 0.72, -0.3]]) lerlampa(fig, [x, 0, z], 0.105, v);
    yield* fardig(ut, fig, 1.2 / 1.65);
  },

  // Sorgespelets scen: en rund, tom och upphöjd scen mitt i en rund byggnad i våningar, med sandad bana runt om. Halva byggnaden är bortskuren
  *'round-theatre'(ut) {
    const fig = new THREE.Group(), TEGEL = 0xb08a62, LJUS = 0xcdb48c, KAKEL = 0x3f7480, SAND = 0xc9ac7c, R = 1.0, VAN = 12;
    const m = del(fig, new THREE.CylinderGeometry(R * 1.02, R * 1.04, 0.05, 56), SAND); m.position.y = 0.025;
    svarv(fig, [[0.001, 0.13], [0.33, 0.13], [0.35, 0.12], [0.35, 0], [0.4, 0], [0.4, 0.05], [0.36, 0.05]], LJUS, [0, 0.05, 0]);
    for (const a of [0, PI]) for (let i = 0; i < 3; i++) balk(fig, [0.06, 0.04 * (i + 1), 0.16], LJUS, [cos(a) * (0.47 - i * 0.045), 0.05 + 0.02 * (i + 1), 0]); // trapporna
    yield;
    for (let v = 0; v < 4; v++) {
      const y0 = 0.05 + v * 0.25, h = 0.25;
      for (let i = 0; i < VAN; i++) { // logerna: pelare, spetsbåge och mörk nisch
        const a0 = PI + i / VAN * PI, a1 = PI + (i + 1) / VAN * PI, mitt = (a0 + a1) / 2, b = 2 * R * sin((a1 - a0) / 2), g = new THREE.Group();
        g.position.set(cos(mitt) * R * cos((a1 - a0) / 2), y0, sin(mitt) * R * cos((a1 - a0) / 2)); g.rotation.y = -mitt - PI / 2; fig.add(g);
        const s = new THREE.Shape(), w = b / 2 + 0.002; s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(-w, h); s.closePath();
        const o = new THREE.Path(), q = b * 0.36; o.moveTo(-q, 0.025); o.lineTo(q, 0.025); o.lineTo(q, h * 0.5); o.quadraticCurveTo(q * 0.9, h * 0.74, 0, h * 0.86); o.quadraticCurveTo(-q * 0.9, h * 0.74, -q, h * 0.5); o.closePath(); s.holes.push(o);
        const geo = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 5 }); del(g, geo, v % 2 ? LJUS : TEGEL);
        balk(g, [b + 0.01, h, 0.02], 0x4b3524, [0, h / 2, -0.07]); balk(g, [b * 0.72, 0.045, 0.012], KAKEL, [0, 0.05, 0.058]); balk(g, [b + 0.01, 0.02, 0.13], LJUS, [0, h - 0.004, 0]);
      }
      yield;
    }
    for (const a of [PI, 2 * PI]) balk(fig, [0.17, 1.02, 0.05], TEGEL, [cos(a) * (R + 0.01), 0.56, 0.01]); // snittytorna
    for (let i = 0; i <= 8; i++) { const a = PI + i / 8 * PI, p = Array.from({ length: 6 }, (_, k) => { const t = k / 5 * PI / 2; return [cos(a) * R * cos(t), 1.05 + 0.42 * sin(t), sin(a) * R * cos(t), 0.013]; }); tub(fig, p, 0x5d4a38); } // valvets bågar
    for (const t of [0.35, 0.75, 1.1]) tub(fig, Array.from({ length: 13 }, (_, i) => { const a = PI + i / 12 * PI; return [cos(a) * R * cos(t), 1.05 + 0.42 * sin(t), sin(a) * R * cos(t), 0.009]; }), 0x5d4a38);
    yield* fardig(ut, fig, 1.3 / 2.1);
  },

  // Tomtens gröt: en svarvad träskål med gröt, smörklicken på toppen och en träsked
  *'porridge-bowl'(ut) {
    const fig = new THREE.Group(), profil = tata([[0.02, 0], [0.42, 0], [0.45, 0.05], [0.42, 0.09], [0.66, 0.2], [0.86, 0.4], [0.95, 0.62], [0.94, 0.7], [0.88, 0.7], [0.86, 0.62], [0.8, 0.52]], 0.04);
    rund(fig, profil, (i, j) => { const h = profil[i][1]; return [h > 0.5 && h < 0.56 ? 0x4f3220 : LJUSTRA, 0.86 + 0.22 * brus(j * 0.16, i * 0.7, 2)]; });
    yield;
    const G = Array.from({ length: 19 }, (_, i) => Array.from({ length: 57 }, (_, j) => { const t = 1 - i / 18, a = j / 56 * 2 * PI, x = 0.87 * t * sin(a), z = 0.87 * t * cos(a); return [x, 0.6 + 0.13 * (1 - t * t) + 0.05 * (brus(x * 6 + 4, 1, z * 6) - 0.5) * (t < 1 ? 1 : 0) - 0.05 * max(0, 1 - t / 0.25), z]; }));
    nat(fig, G, (i, j) => { const p = G[i][j], d = hypot(p[0], p[2]) + 0.09 * (brus(p[0] * 7, 3, p[2] * 7) - 0.5); return [d < 0.27 ? 0xd8a944 : 0xe3dac3, 0.94 + 0.1 * brus(p[0] * 14, 1, p[2] * 14)]; }); // smält smör runt klicken
    const smor = balk(fig, [0.2, 0.1, 0.17], 0xe6c368, [0.01, 0.73, 0.02]); smor.rotation.set(0.1, 0.5, -0.12);
    yield;
    tub(fig, [[0.28, 0.66, 0.26, 0.035], [0.55, 0.77, 0.36, 0.036], [0.95, 0.96, 0.47, 0.038], [1.18, 1.07, 0.53, 0.05], [1.24, 1.1, 0.545, 0.02]], TRA, 1.3); // skeden
    yield* fardig(ut, fig, 1.15 / 2.2);
  },

  // Ipu heke, hulans dubbla kalebasstrumma: en stor och en mindre kalebass skurna och hopfogade vid halsarna, och en ögla för handen
  *'double-gourd-drum'(ut) {
    const fig = new THREE.Group(), profil = mjuka([[0.02, 0], [0.16, 0.005], [0.3, 0.06], [0.395, 0.18], [0.42, 0.32], [0.38, 0.47], [0.28, 0.6], [0.17, 0.69], [0.125, 0.75], [0.125, 0.79], [0.17, 0.84], [0.25, 0.92], [0.285, 1.03], [0.26, 1.13], [0.2, 1.2], [0.155, 1.225], [0.135, 1.22], [0.13, 1.16], [0.02, 1.1]], 84);
    rund(fig, profil, (i, j) => { const a = j / 60 * 2 * PI; return [i > 77 ? 0x4b2f1a : 0x8f5a2c, 0.8 + 0.4 * brus(sin(a) * 2.2 + 5, profil[i][1] * 3.5, cos(a) * 2.2)]; }, [0, 0, 0], 60);
    yield;
    for (const h of [0.745, 0.77, 0.795]) { const t = del(fig, new THREE.TorusGeometry(0.128, 0.014, 8, 40), LINA); t.rotation.x = PI / 2; t.position.y = h; } // fogen är lindad
    tub(fig, [[0.12, 0.79, 0.05, 0.014], [0.26, 0.8, 0.1, 0.018], [0.36, 0.72, 0.13, 0.02], [0.31, 0.63, 0.12, 0.018], [0.14, 0.74, 0.06, 0.014]], 0x8b3b32);
    yield* fardig(ut, fig, 1.2 / 1.225);
  },

  // Soldansens plats, i meter, efter Short Bulls (sicangu lakota) egen målning: öppen ring med lövtak och poppeln i mitten. Tom: inga människor,
  // offergåvor eller föremål ur riten, eftersom ceremonin är helig
  *'cottonwood-and-arbour'(ut) {
    const fig = new THREE.Group(), OPP = 0.42, GRON = [0x5f6b3a, 0x6f7a45, 0x7a7440, 0x566234];
    const vid = (a, R, y) => [R * sin(a), y, R * cos(a)], vinkel = u => OPP + u * (2 * PI - 2 * OPP); // öppningen är vänd framåt
    // Dubbel ring av störar med slanor ovanpå
    for (const [R, n, h] of [[6.9, 24, 2.3], [9, 30, 2.1]]) {
      for (let i = 0; i < n; i++) { const a = vinkel(i / (n - 1)); spira(fig, vid(a, R, 0), vid(a + 0.012 * sin(i * 5), R, h), 0.1, TRA, 0.8); if (i) spira(fig, vid(vinkel((i - 1) / (n - 1)), R, h), vid(a, R, h), 0.07, LJUSTRA, 1); if (i % 8 === 7) yield; }
    }
    // Taket av löv och kvistar
    for (let i = 0; i < 58; i++) for (const R of [6.9, 7.95, 9]) {
      const a = vinkel((i + 0.5 * brus(i, R, 1)) / 57.5), k = klump(fig, vid(a, R + 0.4 * (brus(i * 1.7, R, 4) - 0.5), 2.4), 0.72, GRON[(i * 7 + Math.round(R)) % 4], { platt: 0.4, knol: 0.9, fro: i + R, fint: 1 }); k.rotation.y = i;
      if (R === 9 && i % 5 === 4) yield;
    }
    // Trädet i mitten: poppelstam, kvistad så när som på kronan
    const stam = [[0, 0, 0], [0.06, 3, 0.03], [-0.04, 6.4, 0.05]];
    spira(fig, stam[0], stam[1], 0.3, 0x8a7a62, 0.85); spira(fig, stam[1], stam[2], 0.255, 0x8a7a62, 0.75);
    yield;
    for (const [x, y, z, s] of [[1.1, 9, 0.2, 0.9], [-1, 9.3, -0.3, 1], [0.1, 9.9, 0.4, 0.9], [-0.5, 8.4, 0.9, 0.75], [0.5, 8.3, -0.9, 0.75]]) {
      spira(fig, stam[2], [x, y, z], 0.13, 0x8a7a62, 0.4);
      for (let i = 0; i < 9; i++) { const v = i * 2.4; klump(fig, [x + 0.62 * s * sin(v) * (0.5 + (i % 3) / 3), y + s * (0.12 * i - 0.45), z + 0.62 * s * cos(v) * (0.5 + (i % 3) / 3)], 0.4 * s, GRON[(i + Math.round(y)) % 4], { platt: 0.8, knol: 0.8, fro: i + x, fint: 1 }); }
      yield;
    }
    yield* fardig(ut, fig, 1.3 / 19.2);
  },

  // Fisket i Argungu: den runda kalebassen som håller fiskaren flytande, handnätet mellan två böjda spröt, och en stor flodfisk
  *'gourd-net-and-fish'(ut) {
    const fig = new THREE.Group(), K = 0xc09345;
    const g = mjuka([[0.02, 0], [0.16, 0.01], [0.32, 0.09], [0.4, 0.24], [0.39, 0.38], [0.31, 0.51], [0.2, 0.58], [0.13, 0.6], [0.125, 0.58], [0.11, 0.5], [0.02, 0.45]], 60);
    rund(fig, g, (i, j) => { const a = j / 48 * 2 * PI; return [i > 50 ? 0x4b331b : K, 0.86 + 0.26 * brus(sin(a) * 2 + 3, g[i][1] * 4, cos(a) * 2)]; }, [-0.5, 0, 0.12]);
    yield;
    const P = s => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [0.05 + s * 0.52 * sin(t * PI / 2) ** 0.9, 0.06 + 1.18 * t - 0.12 * t * t, -0.3 + 0.1 * sin(t * PI)]; }), [A, B] = [P(-1), P(1)];
    for (const p of [A, B]) tub(fig, p.map((q, i) => [...q, 0.024 - 0.012 * i / 12]), TRA);
    spira(fig, [0.05, 0, -0.3], [0.05, 0.16, -0.3], 0.03, LINA, 1);
    const nt = (i, j) => { const u = j / 14, a = A[i], b = B[i]; return [blanda(a[0], b[0], u), blanda(a[1], b[1], u) - 0.2 * sin(u * PI) * (i / 12) ** 1.5, a[2] - 0.24 * sin(u * PI) * sin(i / 12 * PI * 0.8)]; }, par = [];
    for (let i = 1; i <= 12; i++) for (let j = 0; j < 14; j++) par.push([nt(i, j), nt(i, j + 1)]);
    for (let i = 0; i < 12; i++) for (let j = 0; j <= 14; j++) par.push([nt(i, j), nt(i + 1, j)]);
    linor(fig, par); tub(fig, Array.from({ length: 15 }, (_, j) => [...nt(12, j), 0.008]), 0x8a734c);
    yield;
    const F = Array.from({ length: 33 }, (_, i) => { // fisken, på sidan i förgrunden
      const t = i / 32, h = t < 0.8 ? 0.165 * sin(PI * min(1, t / 0.8 * 0.93 + 0.05)) ** 0.75 : 0.055 + (t - 0.8) * 0.75, d = t < 0.8 ? h * 0.5 : 0.012, rygg = 0.03 * sin(PI * t);
      return Array.from({ length: 25 }, (_, j) => { const a = j / 24 * 2 * PI; return [-0.12 + 0.85 * t, 0.175 + rygg + h * sin(a), 0.36 + d * cos(a)]; });
    });
    nat(fig, F, (i, j) => [i > 25 ? 0x6d6a5c : [0xa7a391, 0x8f8c7b][(i + j) % 2], 0.8 + 0.3 * (1 + -sin(j / 24 * 2 * PI)) / 2]);
    for (const [x0, x1, s] of [[0.1, 0.36, 1], [0.38, 0.5, 1], [0.32, 0.46, -1]]) nat(fig, [0, 1].map(k => Array.from({ length: 7 }, (_, i) => [blanda(x0, x1, i / 6) + k * 0.04, 0.2 + s * (0.13 + k * 0.075 * sin(PI * (i + 1) / 8)), 0.36])), () => [0x6d6a5c]);
    klump(fig, [-0.045, 0.21, 0.4], 0.017, 0x23211d, { knol: 0 });
    yield* fardig(ut, fig, 1.2 / 1.6);
  },

  // Barnens brev till Christkind: en bunt kuvert med snöre, det översta med frimärke och rund stämpel, och stämpeln med träskaft bredvid
  *'letters-and-postmark'(ut) {
    const fig = new THREE.Group(), PAPPER = [0xe0d6bd, 0xd2c6a8, 0xb9c4c6, 0xdccab0, 0xc9b79a, 0xe4dcc8];
    for (let i = 0; i < 9; i++) { const m = balk(fig, [1.14, 0.034, 0.8], PAPPER[i % 6], [0.02 * (brus(i, 1, 1) - 0.5), 0.02 + i * 0.041, 0.03 * (brus(i, 5, 2) - 0.5)]); m.rotation.y = 0.12 * (brus(i * 3.1, 2, 7) - 0.5); if (i % 3 === 2) yield; }
    const y = 0.392, topp = new THREE.Group(); topp.position.y = y; fig.add(topp);
    balk(topp, [1.14, 0.03, 0.8], 0xe6ddc8, [0, 0, 0]);
    balk(topp, [0.2, 0.008, 0.25], 0xf0eadb, [0.41, 0.018, -0.22]); balk(topp, [0.165, 0.01, 0.215], 0x8a3a36, [0.41, 0.019, -0.22]); // frimärket, utan bild
    for (const r of [0.135, 0.09]) { const t = del(topp, new THREE.TorusGeometry(r, 0.006, 6, 48), 0x3a3936); t.rotation.x = PI / 2; t.position.set(0.27, 0.022, -0.2); }
    balk(topp, [0.17, 0.006, 0.014], 0x3a3936, [0.27, 0.021, -0.2]);
    for (const [z, b] of [[0.06, 0.5], [0.15, 0.42], [0.24, 0.3]]) for (let i = 0; i < 9; i++) balk(topp, [b / 9 * (0.55 + 0.4 * brus(i, z * 20, 3)), 0.005, 0.02], 0x4c5668, [-0.2 + i * b / 9, 0.017, z]); // adressen, bara streck
    yield;
    for (const x of [-0.4]) { for (const z of [-0.41, 0.41]) ror(fig, [x, 0, z], [x, y + 0.02, z], 0.009, 0x8b3b32, 1); ror(fig, [x, y + 0.02, -0.41], [x, y + 0.02, 0.41], 0.009, 0x8b3b32, 1); }
    for (const s of [-1, 1]) tub(fig, [[-0.4, y + 0.025, 0.05, 0.009], [-0.4 + s * 0.09, y + 0.08, 0.02, 0.01], [-0.4 + s * 0.15, y + 0.04, 0.06, 0.01], [-0.4 + s * 0.07, y + 0.025, 0.08, 0.009], [-0.4, y + 0.025, 0.05, 0.009]], 0x8b3b32);
    svarv(fig, [[0.001, 0], [0.13, 0], [0.13, 0.07], [0.1, 0.09], [0.045, 0.1], [0.04, 0.16], [0.06, 0.2], [0.075, 0.3], [0.07, 0.4], [0.04, 0.46], [0.001, 0.47]], TRA, [0.76, 0.02, 0.24]); // stämpeln
    svarv(fig, [[0.001, 0], [0.128, 0], [0.134, 0.01], [0.134, 0.05], [0.12, 0.055]], JARN, [0.76, 0, 0.24]);
    yield* fardig(ut, fig, 1.2 / 1.5);
  },

  // Krampusmasken av snidat trä, med bockhorn och päls, på ett ställ av trä, och med bjällran och björkriset intill. Ett föremål, ingen person
  *'horned-wooden-mask'(ut) {
    const fig = new THREE.Group(), S = 0.62, HY = 0.72, PALS = 0x3b3029, g2 = (x, y, a, b) => Math.exp(-((x / a) ** 2) - (y / b) ** 2);
    const djup = (x, y) => { // masken: panna, ögonbryn, hålor, krokig näsa, kindben, öppen mun och spetsig haka
      const ax = abs(x), form = Math.sqrt(max(0, 1 - (x / (0.33 - 0.09 * max(0, -y / 0.42))) ** 2 * 0.92));
      return 0.3 * form * (1 - 0.35 * (abs(y) / 0.45) ** 2.4) + 0.07 * g2(ax - 0.12, y - 0.13, 0.1, 0.035) - 0.09 * g2(ax - 0.125, y - 0.06, 0.055, 0.04) + 0.15 * g2(x, y + 0.03 + 0.02, 0.045, 0.1) + 0.05 * g2(ax - 0.17, y + 0.04, 0.06, 0.05) - 0.13 * g2(x, y + 0.235, 0.12, 0.05) + 0.09 * g2(x, y + 0.38, 0.06, 0.06) + 0.012 * sin(y * 95) * g2(x, y - 0.24, 0.2, 0.07);
    };
    const M = Array.from({ length: 49 }, (_, i) => Array.from({ length: 41 }, (_, j) => { const y = -0.44 + 0.86 * i / 48, b = (0.325 - 0.09 * max(0, -y / 0.42)) * Math.sqrt(max(0.02, 1 - (abs(y) / 0.455) ** 4)), x = (j / 20 - 1) * b; return [x, HY + y, djup(x, y)]; }));
    nat(fig, M, (i, j) => { const x = M[i][j][0], y = M[i][j][1] - HY, ax = abs(x); if (g2(ax - 0.125, y - 0.055, 0.045, 0.028) > 0.45) return [0x15120f]; if (g2(x, y + 0.235, 0.115, 0.042) > 0.42) return [0x2a1512]; return [0x7a4a30, 0.84 + 0.28 * brus(x * 9, y * 26, 2) + 0.15 * g2(x, y + 0.03, 0.05, 0.1)]; });
    yield;
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const x = (i - 3.5) * 0.024, k = del(fig, new THREE.ConeGeometry(0.011, i === 1 || i === 6 ? 0.07 : 0.035, 7), 0xcabd98); k.position.set(x, HY - 0.235 + s * 0.043 - s * (i === 1 || i === 6 ? 0.012 : 0), djup(x, -0.235) + 0.055); if (s > 0) k.rotation.x = PI; }
    for (const s of [-1, 1]) { // hornen med ringar
      const p = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [s * (0.13 + 0.34 * t ** 1.5), HY + 0.34 + 0.62 * t - 0.1 * t * t, 0.1 - 0.42 * t * t, 0.058 * (1 - t) ** 0.8 + 0.006]; }); tub(fig, p, 0x8d7a5c);
      for (let i = 1; i < 12; i++) { const q = p[i], n = p[i + 1], v = new THREE.Vector3(n[0] - q[0], n[1] - q[1], n[2] - q[2]).normalize(), t = del(fig, new THREE.TorusGeometry(q[3] * 0.98, q[3] * 0.16, 6, 16), 0x6f5e45); t.position.set(q[0], q[1], q[2]); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v); }
      const ora = del(fig, new THREE.ConeGeometry(0.05, 0.2, 10), 0x6a402b); ora.scale.z = 0.45; ora.position.set(s * 0.36, HY + 0.13, 0.06); ora.rotation.z = -s * 1.1;
    }
    yield;
    for (let i = 0; i < 190; i++) { // pälsen runt masken, i tovor
      const a = i / 190 * 2 * PI, l = brus(i * 1.7, 2, 4), r = 0.9 + 0.12 * brus(i, 3, 9), x = 0.34 * r * sin(a), y = HY + 0.03 + 0.43 * r * cos(a), langd = 0.16 + 0.17 * l + (cos(a) < -0.2 ? 0.1 : 0), ut2 = 0.09 + 0.07 * l;
      spira(fig, [x, y, 0.03 - 0.1 * l], [x + ut2 * sin(a) + 0.03 * (l - 0.5), y + (cos(a) > 0.55 ? 0.05 : -langd), -0.02 + 0.05 * brus(i, 7, 1)], 0.022, i % 3 ? PALS : 0x4d4037, 0.12);
      if (i % 50 === 49) yield;
    }
    ror(fig, [0, 0.03, -0.12], [0, HY + 0.2, -0.08], 0.03, TRA, 1); balk(fig, [S * 0.8, 0.045, 0.34], TRA, [0, 0.022, -0.05]);
    for (let i = 0; i < 26; i++) { const u = brus(i, 1, 6) - 0.5, w = brus(i, 9, 2) - 0.5; spira(fig, [0.5 + 0.03 * u, 0.02, 0.18 + 0.03 * w], [0.54 + 0.26 * u, 0.62 + 0.14 * brus(i, 4, 4), 0.12 + 0.2 * w], 0.009, i % 2 ? 0x5b4030 : 0x765640, 0.35); } // riset
    for (const h of [0.1, 0.13, 0.16]) { const t = del(fig, new THREE.TorusGeometry(0.036, 0.009, 6, 20), LINA); t.rotation.x = PI / 2; t.position.set(0.505, h, 0.175); }
    svarv(fig, [[0.001, 0.17], [0.05, 0.17], [0.075, 0.14], [0.085, 0.07], [0.105, 0], [0.095, 0], [0.075, 0.07], [0.001, 0.13]], MASSING, [-0.44, 0.015, 0.2]); klump(fig, [-0.44, 0.03, 0.2], 0.025, JARN, { knol: 0 });
    tub(fig, [[-0.48, 0.18, 0.2, 0.01], [-0.47, 0.25, 0.2, 0.011], [-0.41, 0.25, 0.2, 0.011], [-0.4, 0.18, 0.2, 0.01]], TRA);
    yield* fardig(ut, fig, 1.3 / 1.6);
  },

  // Grytan vid Nauryz 1988, efter fotot från firandet: svart gjutjärn med utvikt kant, öron och tre ben, soppa med kött, och en slev
  *'feast-cauldron'(ut) {
    const fig = new THREE.Group(), profil = tata([[0.02, 0.2], [0.26, 0.23], [0.43, 0.34], [0.51, 0.5], [0.53, 0.66], [0.52, 0.8], [0.56, 0.88], [0.61, 0.92], [0.6, 0.94], [0.54, 0.91], [0.49, 0.82]], 0.04);
    rund(fig, profil, (i, j) => [0x35332f, 0.85 + 0.3 * brus(j * 0.3, i * 0.6, 2)]);
    const list = del(fig, new THREE.TorusGeometry(0.531, 0.012, 8, 56), 0x35332f); list.rotation.x = PI / 2; list.position.y = 0.62;
    for (const s of [-1, 1]) tub(fig, [[s * 0.55, 0.84, -0.09, 0.024], [s * 0.7, 0.86, -0.07, 0.026], [s * 0.72, 0.86, 0.07, 0.026], [s * 0.55, 0.84, 0.09, 0.024]], 0x35332f);
    for (let i = 0; i < 3; i++) { const a = PI / 2 + i * 2 * PI / 3; spira(fig, [cos(a) * 0.4, 0, sin(a) * 0.4], [cos(a) * 0.33, 0.32, sin(a) * 0.33], 0.045, 0x35332f, 1.1); }
    yield;
    const Y = 0.84, G = Array.from({ length: 13 }, (_, i) => Array.from({ length: 49 }, (_, j) => { const t = 1 - i / 12, a = j / 48 * 2 * PI, x = 0.51 * t * sin(a), z = 0.51 * t * cos(a); return [x, Y + 0.02 * (brus(x * 9, 1, z * 9) - 0.5), z]; }));
    nat(fig, G, (i, j) => [0xc9bb98, 0.9 + 0.2 * brus(G[i][j][0] * 12, 3, G[i][j][2] * 12)]);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + 0.29 * brus(i, 2, 5); klump(fig, [r * cos(a), Y + 0.015, r * sin(a)], 0.07 + 0.03 * brus(i, 8, 1), i % 3 ? 0x8a5a43 : 0xb9a07a, { platt: 0.55, knol: 0.5, fro: i }); }
    yield;
    tub(fig, [[0.12, Y, 0.12, 0.013], [0.2, 1.02, 0.08, 0.014], [0.34, 1.3, 0.0, 0.016], [0.4, 1.42, -0.03, 0.02]], LJUSTRA); klump(fig, [0.11, Y + 0.01, 0.125], 0.07, LJUSTRA, { platt: 0.5, knol: 0 });
    for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.2 + 0.1 * brus(i, 1, 1), m = ror(fig, [cos(a) * (r + 0.24), 0.04, sin(a) * (r + 0.24)], [cos(a) * r * 0.3, 0.06 + 0.02 * (i % 3), sin(a) * r * 0.3], 0.032, i % 2 ? 0x4a3728 : 0x2c2622, 0.85); m.renderOrder = 0; } // veden
    yield* fardig(ut, fig, 1.25 / 1.45);
  },

  // Seollal: skål med rissoppan tteokguk, tunna skivor riskaka, strimlat ägg och salladslök, och sked och pinnar av mässing
  *'rice-cake-soup'(ut) {
    const fig = new THREE.Group(), profil = tata([[0.02, 0.02], [0.27, 0.02], [0.28, 0], [0.32, 0], [0.32, 0.06], [0.45, 0.15], [0.55, 0.32], [0.58, 0.52], [0.575, 0.6], [0.55, 0.6], [0.54, 0.5], [0.5, 0.42]], 0.03), Y = 0.5;
    rund(fig, profil, (i, j) => [profil[i][1] > 0.3 && profil[i][1] < 0.34 ? 0xa9a493 : 0xddd8ca, 0.95 + 0.08 * brus(j * 0.2, i, 1)]);
    const vatska = del(fig, new THREE.CylinderGeometry(0.545, 0.545, 0.01, 48), 0xcdbf95); vatska.position.y = Y;
    yield;
    for (let i = 0; i < 26; i++) { // skivorna är skurna på snedden
      const a = i * 2.4, r = 0.44 * Math.sqrt((i + 0.6) / 27), m = del(fig, new THREE.CylinderGeometry(0.075, 0.075, 0.016, 22), 0xf0ebdc); m.scale.z = 1.5; m.position.set(r * cos(a), Y + 0.012 + 0.01 * (i % 3), r * sin(a)); m.rotation.set(0.12 * (brus(i, 1, 1) - 0.5), a * 1.7, 0.2 * (brus(i, 2, 2) - 0.5), 'YXZ');
    }
    yield;
    for (let i = 0; i < 22; i++) { const u = brus(i, 5, 3) - 0.5, w = brus(i, 6, 8) - 0.5, m = balk(fig, [0.17, 0.009, 0.014], i % 2 ? 0xdcb452 : 0xe9e2cd, [u * 0.3, Y + 0.045 + 0.02 * brus(i, 1, 9), w * 0.22]); m.rotation.y = i * 0.9; }
    for (let i = 0; i < 14; i++) { const a = i * 2.1, r = 0.12 + 0.2 * brus(i, 3, 3), m = del(fig, new THREE.TorusGeometry(0.017, 0.007, 6, 12), 0x6f8a4a); m.rotation.x = PI / 2; m.position.set(r * cos(a), Y + 0.052, r * sin(a)); }
    yield;
    const L = 1.18; // skeden 21,8 cm och pinnarna 21,2 cm, i samma skala
    tub(fig, [[0.78, 0.035, 0.18 - L * 0.42, 0.014], [0.78, 0.03, 0.1, 0.014], [0.78, 0.025, 0.24, 0.016]], MASSING, 1.6);
    const blad = svarv(fig, [[0.001, 0], [0.09, 0.006], [0.125, 0.025], [0.118, 0.027], [0.08, 0.013], [0.001, 0.008]], MASSING, [0.78, 0.005, 0.36]); blad.scale.z = 1.25;
    for (const x of [0.96, 1.02]) balk(fig, [0.026, 0.014, 1.15], MASSING, [x, 0.012, 0.06]);
    yield* fardig(ut, fig, 1.25 / 1.65);
  },

  // Asen, minnesaltare av smitt järn från Ouidah: stång, stor kon och ovanpå den en plan scen med utklippta järnfigurer. Silhuetter utan ansikten.
  // Stången är förkortad från cirka 125 till 45 cm, annars syns scenen inte på globen
  *'iron-ancestor-altar'(ut) {
    const fig = new THREE.Group(), J = 0x4a433d, J2 = 0x5a4a3e;
    spira(fig, [0, 80, 0], [0, 125, 0], 1.5, J, 0.9);
    for (const y of [98]) svarv(fig, [[1.2, 0], [2.6, 1.5], [2.6, 2.5], [1.2, 4]], J, [0, y, 0]);
    rund(fig, tata([[1.3, 118], [2.2, 122], [19.4, 149], [20.3, 150], [20.3, 151.4], [0.02, 151.4]], 2.4), (i, j) => [i % 6 === 5 ? J2 : J, 0.9 + 0.22 * brus(j * 0.4, i * 0.4, 1)]);
    yield;
    for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; spira(fig, [sin(a) * 2.4, 122, cos(a) * 2.4], [sin(a) * 19.7, 149.4, cos(a) * 19.7], 0.35, J2, 1); if (i % 2) continue; spira(fig, [sin(a) * 19.8, 150, cos(a) * 19.8], [sin(a) * 19.8, 145, cos(a) * 19.8], 0.25, J, 1); svarv(fig, [[0.1, 3.4], [0.8, 3], [1.5, 0], [0.1, 0.6]], J2, [sin(a) * 19.8, 141.8, cos(a) * 19.8]); }
    yield;
    const klipp = (punkter, x, z, vrid = 0, farg = J) => { const s = new THREE.Shape(); punkter.forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](a, b)); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 1 }); geo.translate(0, 0, -0.35); const m = del(fig, geo, farg); m.position.set(x, 151.4, z); m.rotation.y = vrid; };
    const huvud = (x, y, z, r) => { const m = del(fig, new THREE.SphereGeometry(r, 16, 12), J); m.position.set(x, 151.4 + y, z); m.scale.z = 0.7; };
    klipp([[-3.6, 0], [3.2, 0], [3.2, 8.5], [2.4, 8.5], [2.4, 6], [-3.6, 6]], 0, -1, 0, J2); // pallen
    klipp([[-3.4, 0], [-1.6, 0], [-1.6, 5.6], [2.2, 6.2], [2.6, 14], [1.2, 16.8], [-0.4, 16.6], [-1, 13], [-4.6, 11.6], [-4.4, 10.4], [-0.9, 11], [-0.6, 8.6], [-3.4, 7.8]], 0, 0.4); huvud(0.5, 19, 0.4, 2.1);
    spira(fig, [-4.5, 151.6, 0.4], [-4.5, 171, 0.4], 0.4, J2, 0.8); // staven
    for (const [x, z, h, v] of [[-11.5, 1.5, 15, 0.4], [9.2, 2, 14, -0.4], [13.4, -2.5, 12, -0.6]]) { const k = h / 15; klipp([[-3, 0], [3, 0], [1.6, 8], [2.7, 7], [3.4, 7.6], [1.6, 11.6], [-1.6, 11.6], [-3.4, 7.6], [-2.7, 7], [-1.6, 8]].map(p => p.map(q => q * k)), x, z, v); huvud(x, 13.4 * k, z, 1.75 * k); }
    klipp([[0, 0], [0.8, 0], [1, 2.6], [5, 2.6], [5.2, 0], [6, 0], [6.2, 4], [7.6, 6.2], [9, 6.2], [9, 7.2], [7.2, 7.8], [6, 5.8], [0.8, 5.8], [-0.8, 7.4], [-1.2, 6.8], [0, 5]], -7, 11, 0.1, J2); // ett djur
    yield* fardig(ut, fig, 1.36 / 94);
  },

  // Ofrenda, de dödas altare, efter Unescos foto: trappsteg med mörk duk, ringblommor längs sidorna, ljus, frukt och bröd, och en tom ram
  *'marigold-altar'(ut) {
    const fig = new THREE.Group(), DUK = 0x4a3a5e, STEG = 6, GULT = [0xd9a02c, 0xe0b23c, 0xc98324];
    const niva = i => ({ b: 1.15 - i * 0.15, y: 0.17 * (i + 1), z: 0.2 - i * 0.13 });
    for (let i = 0; i < STEG; i++) {
      const { b, y, z } = niva(i); balk(fig, [b, y, 0.15], DUK, [0, y / 2, z]);
      for (let k = 0; k < 11 - i; k++) { const x = (k - (10 - i) / 2) * b / (11 - i), m = balk(fig, [0.035, 0.035, 0.006], 0xb8ab98, [x, y - 0.075, z + 0.077]); m.rotation.z = PI / 4; } // dukens mönster
      balk(fig, [b, 0.012, 0.004], 0xb8ab98, [0, y - 0.02, z + 0.077]);
    }
    yield;
    const blom = (x, y, z, r, i) => klump(fig, [x, y, z], r, i % 9 === 8 ? 0x8d2f3a : GULT[i % 3], { knol: 0.6, fro: i * 1.3, fint: 1 });
    let n = 0;
    for (let i = 0; i < STEG; i++) { const { b, y, z } = niva(i); for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const u = brus(i * 3 + k, s + 2, 1), w = brus(k, i, 7 + s); blom(s * (b / 2 + 0.05 * (u - 0.2)), y - 0.13 + 0.19 * w, z + 0.06 + 0.06 * (brus(k, 9, i) - 0.5), 0.034 + 0.014 * u, n++); } yield; }
    for (let k = 0; k < 46; k++) { const x = (brus(k, 1, 3) - 0.5) * 0.95, z = 0.36 + 0.13 * brus(k, 4, 4); blom(x, 0.035 + 0.13 * brus(k, 7, 7) * (1 - abs(x) * 1.2), z, 0.04 + 0.012 * brus(k, 2, 2), n++); if (k % 16 === 15) yield; }
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) klump(fig, [s * (0.5 + 0.07 * (k % 2)), 0.06, 0.32 + 0.085 * k], 0.065, k % 2 ? 0x74864e : 0x8b9558, { platt: 0.92, knol: 0.12, fro: k });
    for (const s of [-1, 1]) for (const [x, z, h] of [[0.36, 0.42, 0.4], [0.45, 0.36, 0.5]]) ljus(fig, [s * x, 0, z], 0.017, h);
    yield;
    for (let i = 0; i < STEG - 1; i++) { const { b, y, z } = niva(i), antal = 5 - Math.floor(i / 2); for (let k = 0; k < antal; k++) { const x = (k - (antal - 1) / 2) * b * 0.76 / antal; if (i === 2 && abs(x) < 0.12) continue; if ((k + i) % 2) ljus(fig, [x, y, z + 0.02], 0.016, 0.05); else if (k % 3) klump(fig, [x, y + 0.028, z + 0.02], 0.032, 0xb8622d, { knol: 0.08, fro: k }); else { const m = klump(fig, [x, y + 0.02, z + 0.02], 0.045, 0xa86d38, { platt: 0.55, knol: 0.15, fro: k }); m.rotation.y = k; } } }
    const f = niva(2), y0 = f.y; // ramen för den döda: tom, inget porträtt
    balk(fig, [0.17, 0.21, 0.012], 0xcfc4a8, [0, y0 + 0.115, f.z + 0.03]); for (const s of [-1, 1]) { balk(fig, [0.018, 0.23, 0.026], TRA, [s * 0.09, y0 + 0.115, f.z + 0.032]); balk(fig, [0.198, 0.018, 0.026], TRA, [0, y0 + 0.115 + s * 0.106, f.z + 0.032]); }
    ljus(fig, [0, niva(5).y, niva(5).z], 0.03, 0.09);
    yield* fardig(ut, fig, 1.2 / 1.35);
  },

  // Kessims parasoll vid Sigd: sammetsfärgade våder i rött och blått, guldband och lång gul frans runt kanten
  *'fringed-ceremonial-umbrella'(ut) {
    const fig = new THREE.Group(), GULD = 0xd0a040, VAD = [0x8e2f35, 0x2f3f78], n = 80, R = 0.62, topp = 1.3;
    const pa = (t, j) => { const a = j / n * 2 * PI, u = (j / 10) % 1, h = 1 - 0.045 * sin(PI * u) * t * t; return [R * sin(t * PI / 2 * 0.92) * h * sin(a), topp - 0.36 * (1 - cos(t * PI / 2 * 0.92)), R * sin(t * PI / 2 * 0.92) * h * cos(a)]; };
    const T = Array.from({ length: 23 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => pa(0.03 + 0.97 * i / 22, j)));
    nat(fig, T, (i, j) => [i === 20 || i === 21 || i === 12 || j % 10 === 0 ? GULD : VAD[Math.floor(j / 10) % 2], 0.92 + 0.14 * sin(PI * ((j / 10) % 1))]);
    yield;
    for (let j = 0; j < 160; j++) { const p = pa(1, j / 2), k = 1.01; spira(fig, [p[0] * k, p[1] + 0.006, p[2] * k], [p[0] * 1.02, p[1] - 0.075 - 0.01 * (j % 2), p[2] * 1.02], 0.0075, j % 2 ? GULD : 0xb98a34, 0.8); if (j % 40 === 39) yield; }
    for (let i = 0; i < 8; i++) { const p = pa(1, i * 10), q = pa(0.5, i * 10); ror(fig, [0, 0.98, 0], [q[0], q[1] - 0.012, q[2]], 0.007, JARN, 1); const m = tub(fig, [0.05, 0.35, 0.7, 1].map(t => { const v = pa(t, i * 10); return [v[0], v[1] - 0.01, v[2], 0.007]; }), JARN); m.renderOrder = 0; void p; }
    ror(fig, [0, 0, 0], [0, topp, 0], 0.019, TRA, 1); ror(fig, [0, 0.95, 0], [0, 1.01, 0], 0.032, MASSING, 1);
    svarv(fig, [[0.04, 0], [0.045, 0.02], [0.02, 0.035], [0.028, 0.06], [0.02, 0.085], [0.001, 0.12]], MASSING, [0, topp - 0.005, 0]);
    yield* fardig(ut, fig, 1.36 / 1.42);
  },

  // Bältesplattan av brons från Egtved, här rest på ett enkelt trästöd: rund skiva med spets i mitten och band av spiraler
  *'spiral-belt-plate'(ut) {
    const fig = new THREE.Group(), BRONS = 0x8f7440, MORK = 0x55452a, g = new THREE.Group(); g.position.set(0, 0.64, 0); g.rotation.x = PI / 2 - 0.2; fig.add(g);
    const profil = tata([[0.62, 0], [0.62, 0.022], [0.6, 0.026], [0.3, 0.05], [0.285, 0.062], [0.12, 0.085], [0.1, 0.1], [0.06, 0.13], [0.04, 0.2], [0.032, 0.25], [0.001, 0.26]], 0.0125);
    const hojd = r => { const i = profil.findIndex(p => p[0] <= r); return profil[max(0, i)][1]; };
    rund(g, profil, (i, j) => { const r = profil[i][0], rand = [0.59, 0.56, 0.37, 0.335, 0.28, 0.13].some(k => abs(r - k) < 0.007); return [rand ? MORK : BRONS, 0.88 + 0.26 * brus(j * 0.14, i * 0.25, 3)]; }, [0, 0, 0], 96);
    yield;
    for (const [R, antal, q] of [[0.465, 19, 0.062], [0.205, 10, 0.05]]) for (let k = 0; k < antal; k++) { // spiralerna, sammanbundna i en rad
      const a = k / antal * 2 * PI, p = Array.from({ length: 41 }, (_, i) => { const t = i / 40, v = a + t * 5 * PI, r = q * (0.12 + 0.88 * t), x = R * sin(a) + r * sin(v), z = R * cos(a) + r * cos(v); return [x, hojd(hypot(x, z)) + 0.002, z, 0.0042]; });
      nat(g, [-1, 1].map(s => p.map(([x, y, z], i) => { const q = p[min(40, i + 1)], o = p[max(0, i - 1)], dx = q[0] - o[0], dz = q[2] - o[2], d = hypot(dx, dz); return [x + s * 0.0045 * dz / d, y + 0.0015, z - s * 0.0045 * dx / d]; })), () => [MORK]); if (k % 5 === 4) yield;
    }
    for (const s of [-1, 1]) { spira(fig, [s * 0.3, 0, 0.2], [s * 0.2, 0.62, -0.09], 0.02, TRA, 0.9); ror(fig, [s * 0.3, 0.02, 0.24], [s * 0.3, 0.02, -0.3], 0.02, TRA, 1); }
    ror(fig, [-0.32, 0.05, 0.1], [0.32, 0.05, 0.1], 0.018, TRA, 1); ror(fig, [-0.22, 0.6, -0.09], [0.22, 0.6, -0.09], 0.018, TRA, 1);
    yield* fardig(ut, fig, 1.2 / 1.27);
  },

  // Teceremonin i Kitano: järnkittel med bronslock på ett lågt eldfat, svart rakuskål och bambuvisp
  *'tea-kettle-and-bowl'(ut) {
    const fig = new THREE.Group(), ROST = 0x5b4337, BRONS = 0x3b322a, BAMBU = 0xc0a468;
    rund(fig, tata([[0.02, 0], [0.4, 0], [0.42, 0.03], [0.47, 0.14], [0.47, 0.2], [0.43, 0.2], [0.42, 0.16], [0.02, 0.15]], 0.03), (i, j) => [0x6a5c4c, 0.9 + 0.2 * brus(j * 0.2, i, 5)], [-0.2, 0, -0.08]);
    klump(fig, [-0.2, 0.15, -0.08], 0.36, 0xa9a297, { platt: 0.12, knol: 0.2 });
    yield;
    rund(fig, tata([[0.02, 0], [0.18, 0.01], [0.3, 0.08], [0.385, 0.2], [0.4, 0.29], [0.38, 0.37], [0.3, 0.44], [0.25, 0.455], [0.24, 0.475], [0.21, 0.475]], 0.025), (i, j) => [ROST, 0.88 + 0.26 * brus(j * 0.5, i * 0.8, 2)], [-0.2, 0.17, -0.08], 64);
    svarv(fig, [[0.235, 0], [0.235, 0.012], [0.12, 0.034], [0.03, 0.04], [0.018, 0.06], [0.055, 0.075], [0.05, 0.092], [0.001, 0.1]], BRONS, [-0.2, 0.64, -0.08]);
    yield;
    for (const s of [-1, 1]) { const m = del(fig, new THREE.TorusGeometry(0.036, 0.013, 8, 20), ROST); m.rotation.y = PI / 2; m.position.set(-0.2 + s * 0.375, 0.57, -0.08); }
    rund(fig, tata([[0.02, 0], [0.085, 0], [0.09, 0.02], [0.14, 0.035], [0.18, 0.09], [0.19, 0.16], [0.185, 0.235], [0.176, 0.246], [0.168, 0.236], [0.165, 0.13], [0.1, 0.06], [0.02, 0.05]], 0.018), (i, j) => [0x2b2a29, 0.82 + 0.45 * brus(j * 0.6, i * 0.9, 7)], [0.42, 0, 0.26], 60);
    const te = del(fig, new THREE.CylinderGeometry(0.155, 0.155, 0.008, 32), 0x7d9150); te.position.set(0.42, 0.115, 0.26);
    yield;
    ror(fig, [0.1, 0, 0.5], [0.1, 0.07, 0.5], 0.026, BAMBU, 1); for (const y of [0.002, 0.066]) ror(fig, [0.1, y, 0.5], [0.1, y + 0.01, 0.5], 0.029, 0x4a3a2c, 1);
    for (let k = 0; k < 28; k++) { const a = k / 28 * 2 * PI, r = k % 2 ? 0.045 : 0.028; tub(fig, [[0.1 + 0.02 * sin(a), 0.07, 0.5 + 0.02 * cos(a), 0.003], [0.1 + r * sin(a), 0.12, 0.5 + r * cos(a), 0.0025], [0.1 + r * 0.8 * sin(a), 0.17, 0.5 + r * 0.8 * cos(a), 0.002]], BAMBU); }
    yield* fardig(ut, fig, 1.2 / 1.3);
  },

  // Gelede: snidad hjälmmask av trä, buren uppe på huvudet. Mörk välvd form, ögon med hål, öron och en rund skiva på hjässan
  *'gelede-helmet-mask'(ut) {
    const fig = new THREE.Group(), SVART = 0x474139, NOTT = 0x51463b, OGA = 0x8f7a5e, N = 96, M = 50, H = 0.74;
    const yta = (x, h, ut = 0) => { const k = Math.sqrt(max(0, 1 - (h / H) ** 2)) ** 0.8, q = min(0.98, abs(x) / (0.47 * k)); return [x, h, (0.54 + ut) * k * Math.sqrt(1 - q * q)]; }; // en punkt på framsidan
    const rader = Array.from({ length: M + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => {
      const t = i / M * PI / 2, a = -PI + j / N * 2 * PI, h = H * sin(t), k = cos(t) ** 0.8, x = 0.47 * k * sin(a), har = 0.018 / (1 + Math.exp(-(h - (cos(a) > 0 ? 0.52 - 0.7 * x * x : 0.1)) * 90)), kant = 0.03 * Math.exp(-(((h - 0.02) / 0.035) ** 2));
      return [x + (har + kant) * sin(a), h, 0.54 * k * cos(a) + (har + kant) * cos(a)];
    }));
    nat(fig, rader, (i, j) => { const p = rader[i][j], n = brus(p[0] * 9 + 3, p[1] * 9, p[2] * 9); return [SVART, 0.82 + 0.34 * n]; });
    yield;
    const drag = (P, farg, bred = 1) => tub(fig, P.map(([x, h, ut, r]) => [...yta(x, h, ut), r]), farg, bred);
    drag([[0, 0.4, -0.012, 0.02], [0, 0.36, 0.015, 0.034], [0, 0.31, 0.05, 0.045], [0, 0.275, 0.045, 0.042], [0, 0.255, 0, 0.02]], NOTT, 1.1); // näsan
    for (const s of [-1, 1]) klump(fig, yta(s * 0.042, 0.285, 0.015), 0.036, NOTT, { knol: 0.05, platt: 0.8 });
    drag([[-0.125, 0.18, -0.01, 0.006], [-0.06, 0.2, 0.01, 0.022], [0, 0.194, 0.02, 0.024], [0.06, 0.2, 0.01, 0.022], [0.125, 0.18, -0.01, 0.006]], NOTT); // läpparna
    drag([[-0.12, 0.172, -0.01, 0.006], [-0.05, 0.148, 0.01, 0.024], [0, 0.144, 0.015, 0.027], [0.05, 0.148, 0.01, 0.024], [0.12, 0.172, -0.01, 0.006]], NOTT);
    yield;
    for (const s of [-1, 1]) { // ögat är en låg mandelform i ytan, med lock över och under och ett litet hål
      const bage = (d, ut, r) => [0.075, 0.13, 0.19, 0.25, 0.3].map((x, i) => [s * x, 0.355 + d * sin(PI * i / 4) + 0.008 * i / 4, ut, i % 4 ? r : r * 0.5]);
      nat(fig, Array.from({ length: 7 }, (_, i) => Array.from({ length: 21 }, (_, j) => { const t = j / 20, x = s * (0.078 + 0.22 * t); return yta(x, 0.355 + 0.008 * t + (s * (i / 3 - 1)) * 0.03 * sin(PI * t), 0.008); })), (i, j) => [OGA, 0.9 + 0.18 * brus(j, i, 3)]);
      drag(bage(0.033, 0.006, 0.013), SVART); drag(bage(-0.03, 0.006, 0.009), SVART); drag(bage(0.075, -0.002, 0.012), SVART);
      const hal = del(fig, new THREE.SphereGeometry(0.012, 12, 8), 0x14110e); hal.position.set(...yta(s * 0.18, 0.358, 0.008));
      yield;
      balk(fig, [0.1, 0.28, 0.06], SVART, [s * 0.47, 0.29, 0]); balk(fig, [0.05, 0.05, 0.16], SVART, [s * 0.5, 0.41, 0]); balk(fig, [0.05, 0.05, 0.14], SVART, [s * 0.5, 0.17, 0]); klump(fig, [s * 0.485, 0.26, 0.06], 0.034, SVART, { knol: 0.1 });
    }
    yield;
    svarv(fig, [[0.13, 0], [0.13, 0.05], [0.115, 0.062], [0.001, 0.066]], NOTT, [0, 0.72, 0.06]);
    yield* fardig(ut, fig, 1.15 / 1.2);
  },

  // Kimjang: stor kruka (onggi) med lock, ett fat med kål och en skål med chilikryddning
  *'kimchi-jar'(ut) {
    const fig = new THREE.Group(), BRUN = 0x4b3228;
    const jar = tata([[0.02, 0], [0.21, 0], [0.23, 0.02], [0.33, 0.22], [0.4, 0.46], [0.41, 0.58], [0.38, 0.72], [0.31, 0.81], [0.3, 0.84]], 0.022);
    rund(fig, jar, (i, j) => { const h = jar[i][1], rand = [0.68, 0.72, 0.76].some(k => abs(h - k) < 0.009); return [h < 0.03 ? 0x7a5a44 : BRUN, rand ? 0.62 : 0.92 + 0.2 * brus(j * 0.07, i * 0.5, 4)]; }, [-0.2, 0, -0.12], 64);
    svarv(fig, [[0.36, 0], [0.375, 0.02], [0.37, 0.05], [0.33, 0.085], [0.2, 0.12], [0.05, 0.135], [0.03, 0.15], [0.042, 0.175], [0.03, 0.195], [0.001, 0.2]], BRUN, [-0.2, 0.83, -0.12]);
    yield;
    rund(fig, tata([[0.02, 0], [0.24, 0], [0.33, 0.1], [0.345, 0.12], [0.325, 0.12], [0.23, 0.02], [0.02, 0.02]], 0.02), (i, j) => [0x9a7448, (i + (j >> 1)) % 2 ? 0.82 : 1.05], [0.4, 0, 0.16]);
    yield;
    for (const [x, y, z, v] of [[0.28, 0.12, 0.2, 0.2], [0.52, 0.12, 0.19, -0.4], [0.4, 0.13, 0.01, 1.4], [0.4, 0.25, 0.15, 0.5]]) { // kluven kål: blad utanpå blad
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = v; fig.add(g);
      for (let k = 0; k < 5; k++) { const q = 1 - k * 0.15, R = Array.from({ length: 13 }, (_, i) => Array.from({ length: 13 }, (_, j) => { const t = i / 12, a = (j / 12 - 0.5) * PI * 1.25, b = 0.115 * q * sin(PI * (0.14 + 0.76 * t)) ** 0.6 * (1 + (t > 0.45 ? 0.16 * t * sin(j * 2.6 + k) : 0)); return [b * sin(a), b * cos(a) * 0.9 - 0.02, (t - 0.45) * 0.3 * (1 - k * 0.06)]; })); const m = nat(g, R, (i, j) => [i > 4 + (j % 3) ? (k ? 0xc9cf80 : 0x93a85c) : 0xe6e6d0, 0.95 + 0.08 * (j % 2)]); m.rotation.z = (k % 2 ? 1 : -1) * 0.12 * k; }
      klump(g, [0, 0, -0.02], 0.07, 0xd9dc9c, { platt: 0.7 }); yield;
    }
    rund(fig, tata([[0.02, 0], [0.1, 0], [0.16, 0.09], [0.165, 0.1], [0.15, 0.1], [0.02, 0.07]], 0.02), () => [0xb9b7ae], [0.02, 0, 0.46]);
    klump(fig, [0.02, 0.085, 0.46], 0.14, 0xa2392a, { platt: 0.35, knol: 0.35, fint: 3 });
    yield* fardig(ut, fig, 1.2 / 1.24);
  },

  // Nsima: högt timglasformat mortelkar av trä med stöt, en vid flätad korg med majs och ett par majskolvar
  *'maize-mortar'(ut) {
    const fig = new THREE.Group(), kar = tata([[0.02, 0], [0.2, 0], [0.2, 0.06], [0.155, 0.13], [0.15, 0.17], [0.21, 0.26], [0.235, 0.46], [0.24, 0.58], [0.225, 0.59], [0.21, 0.57], [0.17, 0.42], [0.02, 0.38]], 0.025);
    rund(fig, kar, (i, j) => [0xa98458, (i > kar.length - 12 ? 0.75 : 0.95) * (0.8 + 0.35 * brus(j * 0.9, i * 0.12, 3))], [-0.2, 0, -0.1], 64);
    klump(fig, [-0.2, 0.42, -0.1], 0.17, 0xe9e2cf, { platt: 0.3, knol: 0.2 });
    yield;
    tub(fig, [[-0.21, 0.42, -0.1, 0.05], [-0.18, 0.62, -0.1, 0.038], [-0.14, 0.86, -0.1, 0.03], [-0.1, 1.1, -0.1, 0.038], [-0.075, 1.27, -0.1, 0.046], [-0.07, 1.31, -0.1, 0.012]], 0xb08a5c);
    yield;
    const korg = tata([[0.02, 0], [0.24, 0.005], [0.33, 0.05], [0.35, 0.085], [0.34, 0.095], [0.32, 0.06], [0.02, 0.03]], 0.018);
    rund(fig, korg, (i, j) => [korg[i][0] > 0.33 ? 0x5e5260 : 0xb8965e, (i + (j >> 1)) % 2 ? 0.84 : 1.04], [0.32, 0, 0.24], 72);
    yield;
    for (let k = 0; k < 230; k++) { const r = 0.29 * Math.sqrt((k + 0.5) / 230), a = k * 2.39996, m = del(fig, new THREE.IcosahedronGeometry(0.0185, 0), k % 9 ? 0xe8dfc6 : 0xd9bd72, {}); m.scale.set(1, 0.6, 0.8); m.rotation.y = k; m.position.set(0.32 + r * sin(a), 0.052 + 0.03 * (1 - r / 0.29) + 0.012 * brus(k, 1, 1), 0.24 + r * cos(a)); if (k % 60 === 59) yield; }
    for (const [x, z, v] of [[-0.22, 0.42, 0.4], [-0.38, 0.3, 1.1]]) { // majskolvarna
      const g = new THREE.Group(); g.position.set(x, 0.045, z); g.rotation.y = v; fig.add(g);
      nat(g, Array.from({ length: 21 }, (_, i) => Array.from({ length: 25 }, (_, j) => { const t = i / 20, a = j / 24 * 2 * PI, r = 0.044 * sin(PI * (0.1 + 0.86 * t)) ** 0.45 * (1 + 0.05 * ((i + j) % 2)); return [(t - 0.5) * 0.27, r * cos(a), r * sin(a)]; })), (i, j) => [0xeadfbe, (i + j) % 2 ? 0.88 : 1.02]);
      for (const s of [-1, 0, 1]) tub(g, [[-0.12, -0.015, s * 0.015, 0.02], [-0.18, -0.02, s * 0.04, 0.03], [-0.25, -0.03, s * 0.075, 0.006]], 0xb9b37c, 1.2);
      yield;
    }
    yield* fardig(ut, fig, 1.35 / 1.31);
  },

  // Demera: det höga spetsiga bålet av störar och risknippen klätt i grönt gräs, med gula blommor och ett kors i toppen. Inte tänt
  *'demera-pyre'(ut) {
    const fig = new THREE.Group(), GRAS = [0x6d7a42, 0x7f8449, 0x59683a, 0x8f8a52], r0 = h => 0.36 * (1 - h / 1.22) ** 0.82 + 0.018;
    const kon = Array.from({ length: 25 }, (_, i) => [r0(i / 24 * 1.2) * 0.9, i / 24 * 1.2]);
    rund(fig, kon, (i, j) => [0x55603a, 0.8 + 0.4 * brus(j * 0.6, i * 0.5, 2)]);
    yield;
    for (let k = 0; k < 420; k++) { // knippena hänger utanpå varandra som ett tak
      const h = 1.16 * (1 - Math.sqrt(1 - (k + 0.5) / 420)), a = k * 2.39996, l = 0.13 + 0.07 * brus(k, 3, 1), y1 = max(0.004, h - l * 0.6), r1 = r0(y1) + 0.022 + 0.025 * brus(k, 1, 6), r2 = r0(min(1.19, h + l * 0.4)) * 0.93;
      spira(fig, [r1 * sin(a), y1, r1 * cos(a)], [r2 * sin(a + 0.08), min(1.2, h + l * 0.4), r2 * cos(a + 0.08)], 0.015, GRAS[k % 4], 0.35); if (k % 70 === 69) yield;
    }
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + 0.1; ror(fig, [0.4 * sin(a), 0, 0.4 * cos(a)], [0.1 * sin(a), 0.86, 0.1 * cos(a)], 0.009, LJUSTRA, 0.7); }
    yield;
    for (let k = 0; k < 90; k++) { const h = 0.04 + 1.06 * (k / 90) ** 1.3, a = k * 2.39996 + 0.7, r = r0(h) + 0.03; klump(fig, [r * sin(a), h, r * cos(a)], 0.015, k % 5 ? 0xd9ae38 : 0xe5c659, { fint: 0, platt: 0.7 }); }
    klump(fig, [0, 1.2, 0], 0.045, 0xd9ae38, { knol: 0.4 });
    ror(fig, [0, 1.2, 0], [0, 1.36, 0], 0.009, MASSING, 1); ror(fig, [-0.045, 1.31, 0], [0.045, 1.31, 0], 0.009, MASSING, 1);
    yield* fardig(ut, fig, 1.38 / 1.36);
  },

  // Soup joumou: skål på fat med gul pumpasoppa, bitar av grönsaker, kött och makaroner, sked, en bulle och en giraumonpumpa
  *'pumpkin-soup'(ut) {
    const fig = new THREE.Group(), VIT = 0xe4e0d4;
    rund(fig, tata([[0.02, 0], [0.2, 0], [0.38, 0.035], [0.385, 0.045], [0.2, 0.018], [0.02, 0.018]], 0.03), () => [VIT], [0.3, 0, 0.12], 64);
    rund(fig, tata([[0.02, 0.018], [0.13, 0.018], [0.14, 0.03], [0.24, 0.09], [0.28, 0.17], [0.285, 0.2], [0.27, 0.2], [0.25, 0.13]], 0.025), () => [VIT], [0.3, 0, 0.12], 64);
    const s = del(fig, new THREE.CylinderGeometry(0.265, 0.265, 0.008, 48), 0xcf922f); s.position.set(0.3, 0.17, 0.12);
    yield;
    for (let k = 0; k < 40; k++) { // morot, kål, kött och potatis
      const r = 0.235 * Math.sqrt((k + 0.5) / 40), a = k * 2.39996, m = k % 4 === 3 ? klump(fig, [0, 0, 0], 0.034, 0x6d4630, { platt: 0.7, fro: k, fint: 1 }) : balk(fig, [0.05, 0.018, 0.034], [0xd0702c, 0x7e9550, 0xe6cf8a][k % 4], [0, 0, 0]); m.rotation.set(0.2, k * 1.3, 0.15); m.position.set(0.3 + r * sin(a), 0.178, 0.12 + r * cos(a));
    }
    yield;
    for (let k = 0; k < 9; k++) { const m = del(fig, new THREE.TorusGeometry(0.03, 0.0095, 7, 14, PI * 1.1), 0xe8cf8e), a = k * 2.2; m.rotation.set(-PI / 2, 0, k); m.position.set(0.3 + 0.16 * sin(a) * (0.4 + 0.6 * brus(k, 2, 2)), 0.19, 0.12 + 0.17 * cos(a)); }
    const R = Array.from({ length: 33 }, (_, i) => Array.from({ length: 97 }, (_, j) => { const t = i / 32 * PI, a = j / 96 * 2 * PI, faror = 1 - 0.1 * (1 - abs(sin(a * 5))) ** 2 * sin(t), k = sin(t) ** 0.85; return [-0.36 + 0.33 * k * faror * sin(a), 0.235 + 0.235 * cos(t) * (1 - 0.3 * (1 - k) ** 3) , -0.2 + 0.33 * k * faror * cos(a)]; }));
    nat(fig, R, (i, j) => [abs(sin((j + 0.5) / 96 * 10 * PI)) < 0.45 ? 0xb99a58 : 0x7f8146, 0.9 + 0.16 * brus(j * 0.3, i * 0.3, 1)]);
    yield;
    tub(fig, [[-0.36, 0.42, -0.2, 0.05], [-0.355, 0.5, -0.2, 0.026], [-0.33, 0.56, -0.19, 0.024], [-0.29, 0.6, -0.18, 0.028], [-0.28, 0.605, -0.178, 0.008]], 0x8d7a4c);
    const br = klump(fig, [-0.24, 0.055, 0.36], 0.095, 0xb98145, { platt: 0.62, knol: 0.08, fint: 3 }); br.scale.x = 1.6; br.rotation.y = 0.4;
    yield;
    tub(fig, [[0.76, 0.014, -0.12, 0.013], [0.76, 0.022, 0.06, 0.008], [0.76, 0.014, 0.2, 0.01]], SILVER, 1.5);
    const blad = svarv(fig, [[0.001, 0], [0.03, 0.004], [0.046, 0.016], [0.042, 0.018], [0.001, 0.006]], SILVER, [0.76, 0.002, 0.255]); blad.scale.z = 1.5;
    yield* fardig(ut, fig, 1.25 / 1.5);
  },

  // Newgrange, i meter: 85 m bred och 12 m hög hög med gräs, vägg av vit kvarts med mörka rullstenar framtill, kantstenar runt om, ingång med ljusöppning och ristad sten
  *'quartz-passage-mound'(ut) {
    const fig = new THREE.Group(), N = 144, fram = a => max(0, min(1, (cos(a) - 0.15) / 0.35)), rand = a => 42.5 - 2.5 * max(0, cos(a)) ** 6; // rand: framsidan är lite plattare
    const vagg = a => 1.2 + 3.1 * fram(a), rader = [];
    for (let i = 0; i <= 5; i++) rader.push(Array.from({ length: N + 1 }, (_, j) => { const a = j / N * 2 * PI, r = rand(a) - 0.12 * i * fram(a) - (1 - fram(a)) * i * 0.5; return [r * sin(a), vagg(a) * i / 5, r * cos(a)]; }));
    nat(fig, rader, (i, j) => { const f = fram((j + 0.5) / N * 2 * PI), sten = brus(j * 7.3, i * 5.1, 2); return f > 0.4 ? [sten > 0.7 ? 0x5d5a55 : 0xe2ded3, 0.92 + 0.12 * brus(j * 3.1, i * 9.7, 4)] : [0x6f7d45, 0.9 + 0.15 * sten]; });
    yield;
    nat(fig, Array.from({ length: 19 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => { const a = j / N * 2 * PI, t = i / 18, r = (rand(a) - 0.6 * fram(a) - (1 - fram(a)) * 2.5) * (1 - t); return [r * sin(a), vagg(a) + (12 - vagg(a)) * sin(t * PI / 2) ** 1.15 + min(1, t * 9) * 0.25 * brus(r * sin(a) * 0.2, r * cos(a) * 0.2, 1), r * cos(a)]; })),
      (i, j) => [0x74834a, 0.86 + 0.24 * brus(i * 0.9, j * 0.35, 3)]);
    yield;
    for (let k = 0; k < 97; k++) { // kantstenarna, med en lucka vid ingången
      const a = (k + 0.5) / 97 * 2 * PI, d = Math.atan2(sin(a), cos(a)); if (abs(d) < 0.05) continue;
      const m = klump(fig, [(rand(a) + 0.7) * sin(a), 0.55, (rand(a) + 0.7) * cos(a)], 1.25, k % 3 ? 0x8b8578 : 0x7b766b, { platt: 0.72, knol: 0.3, fro: k, fint: 1 }); m.rotation.y = a; m.scale.z = 0.55;
      if (k % 16 === 0) yield;
    }
    for (const x of [-1.05, 1.05]) balk(fig, [0.7, 2.1, 2.4], 0x7d776b, [x, 1.05, 40.2]);
    balk(fig, [3.4, 0.5, 2.6], 0x8a8476, [0, 2.3, 40.3]); balk(fig, [1.4, 2.1, 0.3], 0x14110e, [0, 1.05, 40.6]);
    for (const x of [-0.75, 0.75]) balk(fig, [0.35, 0.8, 1.8], 0x7d776b, [x, 2.95, 40.4]);
    balk(fig, [2.4, 0.4, 2.2], 0x8a8476, [0, 3.55, 40.5]); balk(fig, [1.2, 0.8, 0.3], 0x14110e, [0, 2.95, 40.7]);
    yield;
    const s = klump(fig, [0, 0.6, 44], 1.55, 0x968f80, { platt: 0.42, knol: 0.12, fro: 5, fint: 3 }); s.scale.z = 0.5;
    for (const [x, y, v] of [[-0.75, 0.72, 1], [-0.28, 0.5, 1], [-0.3, 0.92, -1], [0.55, 0.7, -1]]) tub(fig, Array.from({ length: 30 }, (_, i) => { const a = i / 29 * 5 * PI, r = 0.03 + 0.2 * i / 29; return [x + v * r * cos(a), y + r * sin(a), 44.72 - 0.16 * abs(x), 0.022]; }), 0x4f4a42);
    yield;
    yield* fardig(ut, fig, 1.38 / 87);
  },

  // Hvalsey kyrka som ny, i meter: 16 × 8, 1,5 m tjocka murar av granit med vit puts av krossade skal, raka överliggare, ett valvfönster i östra gaveln och torvtak
  *'whitewashed-turf-church'(ut) {
    const fig = new THREE.Group(), L = 8, W = 4, H = 4.6, NOCK = 9.4, MORK = 0x17130f, GRANIT = 0x8d877c;
    const puts = (i, j) => [brus(i * 1.7, j * 1.9, 6) > 0.76 ? 0xb9b3a4 : 0xddd8ca, 0.93 + 0.1 * brus(i * 0.8, j * 0.8, 2)];
    for (const z of [-1, 1]) nat(fig, Array.from({ length: 49 }, (_, i) => Array.from({ length: 13 }, (_, j) => [(i / 24 - 1) * L, j / 12 * H, z * (W - 0.12 * j / 12 + 0.05 * brus(i, j, z))])), puts);
    yield;
    for (const x of [-1, 1]) nat(fig, Array.from({ length: 25 }, (_, i) => Array.from({ length: 25 }, (_, j) => { const v = i / 12 - 1, topp = H + (NOCK - H - 0.25) * (1 - abs(v)); return [x * (L + 0.05 * brus(i, j, x)), j / 24 * topp, v * (W - 0.1)]; })), puts);
    yield;
    for (const z of [-1, 1]) { // torvtaket: tjockt och ojämnt
      const p = (i, j, d) => { const t = j / 16; return [(i / 24 - 1) * (L + 0.35), H - 0.35 + (NOCK - H + 0.35) * t + d * (0.55 + 0.22 * brus(i * 0.9, j * 0.9, z + 3)), z * (W + 0.5) * (1 - t)]; };
      nat(fig, Array.from({ length: 49 }, (_, i) => Array.from({ length: 17 }, (_, j) => p(i, j, 1))), (i, j) => [brus(i, j, 5) > 0.7 ? 0x8a8447 : 0x6c7a40, 0.85 + 0.25 * brus(i * 2, j * 2, 1)]);
      nat(fig, Array.from({ length: 49 }, (_, i) => [p(i, 0, 1), p(i, 0, 0)]), () => [0x5a4630]);
      for (const i of [0, 48]) nat(fig, Array.from({ length: 17 }, (_, j) => [p(i, j, 1), p(i, j, 0)]), () => [0x5a4630]);
      yield;
    }
    const oppning = (x, y, b, h) => { balk(fig, [b, h, 0.2], MORK, [x, y + h / 2, W + 0.02]); balk(fig, [b + 0.7, 0.38, 0.3], GRANIT, [x, y + h + 0.17, W + 0.04]); for (const k of [-1, 1]) balk(fig, [0.24, h, 0.26], GRANIT, [x + k * (b / 2 + 0.1), y + h / 2, W + 0.03]); };
    oppning(-4.6, 0, 1.1, 2.1); oppning(3.4, 0, 0.95, 2); oppning(-0.6, 1.9, 0.5, 1.1);
    yield;
    const form = new THREE.Shape(); form.moveTo(-0.55, 0); form.lineTo(0.55, 0); form.lineTo(0.55, 1.5); form.absarc(0, 1.5, 0.55, 0, PI); form.lineTo(-0.55, 0);
    const f = del(fig, new THREE.ExtrudeGeometry(form, { depth: 0.2, bevelEnabled: false, curveSegments: 16 }), MORK); f.rotation.y = PI / 2; f.position.set(L - 0.05, 2.1, 0);
    for (let k = 0; k < 9; k++) { const a = (k + 0.5) / 9 * PI, m = balk(fig, [0.32, 0.36, 0.24], k % 2 ? GRANIT : 0x9b9588, [0, 0, 0]); m.rotation.x = -(PI / 2 - a) ; m.position.set(L + 0.08, 3.6 + 0.73 * sin(a), 0.73 * cos(a)); }
    for (const z of [-1, 1]) balk(fig, [0.32, 1.5, 0.28], GRANIT, [L + 0.08, 2.85, z * 0.7]);
    balk(fig, [0.36, 0.24, 1.9], GRANIT, [L + 0.1, 1.98, 0]);
    yield;
    for (let k = 0; k < 40; k++) { const u = k / 20, sida = k % 2 ? 1 : -1, x = (Math.floor(k / 2) / 19 * 2 - 1) * L; if (sida > 0 && (abs(x + 4.6) < 0.9 || abs(x - 3.4) < 0.9)) continue; const m = klump(fig, [x, 0.12, sida * (W + 0.1)], 0.42 + 0.12 * brus(u * 9, 1, 1), GRANIT, { platt: 0.7, fro: k, fint: 1 }); m.scale.z = 0.6; }
    yield;
    yield* fardig(ut, fig, 1.38 / 17);
  },

  // Luciakrona med elektriskt ljus, som vid Stockholms Dagblads luciatävling 1928. Bara det elektriska ljuset är belagt: ringen av bärris, de röda bären och de sju ljusen är valda
  *'electric-candle-crown'(ut) {
    const fig = new THREE.Group(), R = 0.5, H = 0.09;
    for (const y of [0.03, 0.15]) { const t = del(fig, new THREE.TorusGeometry(R, 0.016, 8, 64), 0x9a8a5a); t.rotation.x = PI / 2; t.position.y = y; }
    yield;
    for (let k = 0; k < 620; k++) { // bladen ligger tätt runt ringen
      const a = k * 2.39996, v = k * 1.7, r = R + 0.062 * cos(v), m = del(fig, new THREE.SphereGeometry(0.052, 5, 3), [0x3f5a2c, 0x4d6b33, 0x34492a][k % 3]);
      m.scale.set(0.55, 0.22, 1); m.rotation.set(sin(k) * 0.9, a + PI / 2 + 0.7 * sin(k * 1.3), cos(k * 1.9) * 0.9); m.position.set(r * sin(a), H + 0.075 * sin(v), r * cos(a));
      if (k % 60 === 0) yield;
    }
    for (let k = 0; k < 42; k++) { const a = k * 1.77, r = R + (k % 2 ? 0.07 : -0.01); const m = del(fig, new THREE.SphereGeometry(0.022, 10, 8), 0xa92a22); m.position.set(r * sin(a), H + (k % 2 ? 0.02 : 0.07) + 0.025 * sin(k * 3.1), r * cos(a)); }
    yield;
    for (let k = 0; k < 7; k++) {
      const a = (k + 0.5) / 7 * 2 * PI, x = R * sin(a), z = R * cos(a);
      svarv(fig, [[0.001, 0], [0.062, 0], [0.07, 0.025], [0.045, 0.03], [0.04, 0.07], [0.001, 0.07]], MASSING, [x, 0.17, z], false);
      svarv(fig, [[0.001, 0], [0.034, 0], [0.034, 0.36], [0.026, 0.37], [0.001, 0.37]], 0xe9e3d2, [x, 0.2, z]);
      svarv(fig, [[0.02, 0], [0.02, 0.025], [0.034, 0.055], [0.036, 0.085], [0.022, 0.13], [0.001, 0.155]], 0xf2d58a, [x, 0.565, z]);
      yield;
    }
    yield* fardig(ut, fig, 1.25 / 1.25);
  },

  // Ceebu jën efter Unescos beskrivning: brutet ris med fisk, morot, aubergine, vitkål, kassava, okra, tomat och chili på ett stort gemensamt fat
  *'fish-and-rice-platter'(ut) {
    const fig = new THREE.Group(), EMALJ = 0xdcd8cc;
    rund(fig, tata([[0.02, 0], [0.42, 0], [0.46, 0.03], [0.62, 0.13], [0.7, 0.16], [0.705, 0.172], [0.61, 0.15], [0.45, 0.05], [0.02, 0.05]], 0.04), i => [i === 0 ? 0x2f4a6b : EMALJ], [0, 0, 0], 80);
    const hojd = (x, z) => 0.15 + 0.1 * (1 - (x * x + z * z) / 0.36);
    nat(fig, Array.from({ length: 19 }, (_, i) => Array.from({ length: 81 }, (_, j) => { const r = 0.6 * i / 18, a = j / 80 * 2 * PI, x = r * sin(a), z = r * cos(a); return [x, hojd(x, z) + 0.012 * brus(x * 30, z * 30, 1), z]; })), (i, j) => [0xb8703a, 0.85 + 0.35 * brus(i * 3.3, j * 2.9, 2)]);
    yield;
    for (let k = 0; k < 420; k++) { const r = 0.585 * Math.sqrt((k + 0.5) / 420), a = k * 2.39996, x = r * sin(a), z = r * cos(a), m = del(fig, new THREE.SphereGeometry(0.011, 5, 3), k % 3 ? 0xc98448 : 0xdba063); m.scale.set(1.6, 0.8, 0.8); m.rotation.y = k * 1.1; m.position.set(x, hojd(x, z) + 0.01, z); if (k % 100 === 0) yield; }
    for (const [x, z, v] of [[-0.12, 0.05, 0.3], [0.14, -0.06, -0.5]]) { // två fiskskivor med skinn och ben i mitten
      const g = new THREE.Group(); fig.add(g); g.position.set(x, hojd(x, z) + 0.02, z); g.rotation.set(0.2, v, 0.08); g.scale.set(1.15, 0.6, 1);
      const s = svarv(g, [[0.001, 0], [0.128, 0], [0.135, 0.012], [0.135, 0.055], [0.126, 0.066], [0.001, 0.068]], 0xa58f72, [0, 0, 0]); s.scale.z = 0.78;
      const kott = svarv(g, [[0.001, 0.066], [0.12, 0.066], [0.1, 0.076], [0.001, 0.078]], 0xe0c39c, [0, 0, 0]); kott.scale.z = 0.76;
      const ben = svarv(g, [[0.001, 0.077], [0.02, 0.077], [0.018, 0.088], [0.001, 0.088]], 0xe8dfc8, [0, 0, 0]); ben.scale.z = 0.8;
      for (const k of [-1, 1]) tub(g, [[k * 0.02, 0.079, 0, 0.003], [k * 0.07, 0.08, 0.01, 0.0025], [k * 0.11, 0.076, 0.015, 0.001]], 0xa87a55);
      yield;
    }
    const lagg = (x, z, m, v, lyft = 0.02) => { m.position.set(x, hojd(x, z) + lyft, z); m.rotation.y = v; return m; };
    const lang = (x, z, l, r, farg, v, spets = 0.35) => { const g = new THREE.Group(); fig.add(g); tub(g, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [(t - 0.5) * l, 0.02 * sin(t * PI), 0, r * (1 - (1 - spets) * t) * (i === 0 || i === 8 ? 0.4 : 1)]; }), farg); return lagg(x, z, g, v, r * 0.8); };
    for (const [x, z, v] of [[-0.36, -0.12, 0.8], [-0.3, -0.24, 0.5], [0.3, 0.26, -0.7]]) lang(x, z, 0.26, 0.036, 0xc9682b, v);
    for (const [x, z, v] of [[0.38, 0.06, 1.4], [-0.36, 0.2, -0.9]]) lang(x, z, 0.24, 0.056, 0x43304a, v, 0.8);
    for (const [x, z, v] of [[0.08, 0.3, 0.2], [0.0, 0.35, 0.4], [-0.08, 0.31, 0.1]]) lang(x, z, 0.15, 0.021, 0x61783a, v, 0.3);
    yield;
    for (const [x, z, v] of [[0.02, -0.34, 0.2], [0.17, -0.33, 0.9]]) lang(x, z, 0.2, 0.045, 0xe5d9ae, v, 0.9);
    const kal = klump(fig, [0, 0, 0], 0.13, 0xb5c088, { platt: 0.62, knol: 0.35, fro: 8, fint: 3 }); lagg(-0.17, -0.36, kal, 0.3, 0.03);
    for (const [x, z] of [[0.34, -0.2], [-0.42, 0.04]]) lagg(x, z, klump(fig, [0, 0, 0], 0.062, 0xb03a26, { platt: 0.8, knol: 0.06, fro: 3, fint: 3 }), 0, 0.03);
    lang(-0.05, 0.2, 0.13, 0.02, 0xb8341f, 0.5, 0.2);
    yield;
    yield* fardig(ut, fig, 1.35 / 1.41);
  },

  // Huvudbyggnaden i Naikū, i meter: 10,9 × 5,5, golv på stolpar, veranda runt om, trappa till en enda dörr, stråtak med tio tvärstockar, platta gavelspröt och två fristående stolpar
  *'raised-thatched-shrine'(ut) {
    const fig = new THREE.Group(), CYP = 0xc2a06a, MORKT = 0x9d7d4e, STRA = 0x8f7748, GULD = 0xb79a4c, B = 10.9, D = 5.5, G = 2.2, V = 3.4, NOCK = 9.2;
    for (let i = 0; i < 4; i++) for (const z of [-D / 2, 0, D / 2]) ror(fig, [-B / 2 + i * B / 3, 0, z], [-B / 2 + i * B / 3, G + (z ? V : 0.1), z], 0.26, CYP);
    yield;
    balk(fig, [B + 2.6, 0.22, D + 2.6], CYP, [0, G, 0]);
    for (let i = 0; i < 16; i++) for (const z of [-1, 1]) ror(fig, [(i / 15 - 0.5) * (B + 2.3), 0, z * (D / 2 + 1.1)], [(i / 15 - 0.5) * (B + 2.3), G, z * (D / 2 + 1.1)], 0.09, MORKT);
    yield;
    for (const [w, d, x, z] of [[B, 0.14, 0, -D / 2], [0.14, D, -B / 2, 0], [0.14, D, B / 2, 0], [B, 0.14, 0, D / 2]]) for (let k = 0; k < 8; k++) balk(fig, [w - 0.02 * (k % 2), V / 8 - 0.03, d], k % 2 ? CYP : 0xb8965f, [x, G + 0.2 + (k + 0.5) * V / 8, z]);
    yield;
    for (const x of [-0.62, 0.62]) balk(fig, [1.16, 2.5, 0.12], 0xcdae78, [x, G + 1.45, D / 2 + 0.12]);
    for (const x of [-1.35, 1.35]) balk(fig, [0.2, 2.8, 0.24], MORKT, [x, G + 1.55, D / 2 + 0.14]);
    balk(fig, [2.9, 0.2, 0.24], MORKT, [0, G + 2.95, D / 2 + 0.14]);
    for (const y of [0.55, 0.95]) { for (const z of [-1, 1]) for (const [a, b] of z > 0 ? [[-1, -0.24], [0.24, 1]] : [[-1, 1]]) ror(fig, [a * (B / 2 + 1.15), G + y, z * (D / 2 + 1.15)], [b * (B / 2 + 1.15), G + y, z * (D / 2 + 1.15)], 0.06, CYP); for (const x of [-1, 1]) ror(fig, [x * (B / 2 + 1.15), G + y, -D / 2 - 1.15], [x * (B / 2 + 1.15), G + y, D / 2 + 1.15], 0.06, CYP); }
    yield;
    for (let k = 0; k < 9; k++) balk(fig, [2.7, 0.14, 0.42], k % 2 ? CYP : 0xb8965f, [0, (k + 0.5) * G / 9, D / 2 + 4.6 - k * 0.38]);
    for (const x of [-1.45, 1.45]) ror(fig, [x, 0.1, D / 2 + 4.8], [x, G, D / 2 + 1.2], 0.12, MORKT);
    yield;
    const L = B / 2 + 1.7, y0 = G + V - 0.5, ut2 = D / 2 + 1.7, tj = 0.62; // stråtaket: svagt välvt, med tjock kant
    for (const z of [-1, 1]) {
      const p = (u, t, inre) => [u * L, y0 + (NOCK - y0) * t + 0.35 * sin(t * PI) - (inre ? tj : 0), z * ut2 * (1 - t)];
      nat(fig, Array.from({ length: 41 }, (_, i) => Array.from({ length: 21 }, (_, j) => p(i / 20 - 1, j / 20))), (i, j) => [STRA, 0.82 + 0.26 * brus(i * 2.3, j * 0.5, z)]);
      nat(fig, Array.from({ length: 21 }, (_, i) => Array.from({ length: 11 }, (_, j) => p(i / 10 - 1, j / 10, true))), () => [0x6d5a37]);
      nat(fig, Array.from({ length: 41 }, (_, i) => [p(i / 20 - 1, 0), p(i / 20 - 1, 0, true)]), i => [i % 2 ? 0x9b8353 : 0x87703f]);
      for (const u of [-1, 1]) nat(fig, Array.from({ length: 21 }, (_, j) => [p(u, j / 20), p(u, j / 20, true)]), j => [j % 2 ? 0x9b8353 : 0x87703f]);
      yield;
    }
    for (const x of [-1, 1]) { // gavlarna, de fristående stolparna och spröten som är platta upptill
      nat(fig, Array.from({ length: 9 }, (_, i) => { const v = i / 4 - 1; return [[x * B / 2, G + V, v * D / 2], [x * B / 2, G + V + (NOCK - G - V - 0.7) * (1 - abs(v)), v * D / 2]]; }), () => [CYP]);
      ror(fig, [x * (B / 2 + 0.95), 0, 0], [x * (B / 2 + 0.95), NOCK - 0.5, 0], 0.32, CYP);
      for (const z of [-1, 1]) { const m = balk(fig, [0.16, 9.8, 0.36], 0xcdae78, [0, 0, 0]), lut = Math.atan2(ut2, NOCK - y0); m.rotation.x = z * -lut; m.position.set(x * (L + 0.1) + z * 0.09, y0 + 4.9 * cos(lut) - 0.1, z * (ut2 - 4.9 * sin(lut))); balk(fig, [0.2, 0.14, 0.5], GULD, [x * (L + 0.1) + z * 0.09, y0 + 9.8 * cos(lut) - 0.1, z * (ut2 - 9.8 * sin(lut))]); }
    }
    yield;
    balk(fig, [2 * L - 0.2, 0.34, 1], MORKT, [0, NOCK + 0.1, 0]);
    for (let k = 0; k < 10; k++) { const x = (k - 4.5) * 1.18; ror(fig, [x, NOCK + 0.52, -1.1], [x, NOCK + 0.52, 1.1], 0.27, 0xcdae78); for (const z of [-1, 1]) ror(fig, [x, NOCK + 0.52, z * 1.1], [x, NOCK + 0.52, z * 1.16], 0.28, GULD); }
    yield;
    yield* fardig(ut, fig, 1.4 / 15.4);
  },
};
