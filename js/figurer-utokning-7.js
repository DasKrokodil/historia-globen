// 3D-figurer (#5654): omgång 7 av utökningen, borgar, murar, torn, palats och fästningar som saknar bild. Regler som i js/figurer-utokning-4.js:
// +y upp, +z fram, marken i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Byggnaderna visas
// som i den öppnade källan: utan människor och vapen i händer, och det som är valt eller förlorat sägs i händelsens figureNote. Källa och val per
// figur: docs/beslut/2027-01-01-figurer-omgang-7.md. Materialen och skuggorna kommer ur js/figurer-murverk.js.
import { THREE } from './globe.js';
import { Bygge, PUTS, KVADER, TEGEL, PANNOR, TRA, PLAT, BERG, MARMOR, MORK } from './figurer-murverk.js';
import { klippa, sten, kolonn } from './figurer-byggdelar.js';
import { brus3 } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2;
const slump = (a, b = 0) => brus3(a * 7.31 + 0.5, b * 3.17 + 0.5);
const blanda = (a, b, t) => a + (b - a) * t;
const VATTEN = 0x4d6a72, GRAS = 0x7b7c4c, JORD = 0x9a7f58;

/** Ett litet träd: stam och rundad krona. */
function trad(b, x, z, h, farg, fro = 1, y = 0) {
  b.stam(h * 0.05, h * 0.035, h * 0.55, x, y, z, 0x6a5440, TRA, 6);
  sten(b, h * 0.65, h * 0.5, h * 0.65, x, y + h * 0.48, z, farg, { kant: 0.9, ojamn: 0.5, fro, nu: 8, nv: 5, yta: PUTS });
}
/** En palm: lutande stam och krona av blad. */
function palm(b, x, z, h) {
  b.stang([x, 0, z], [x + h * 0.06, h, z], 0.012, 0x7a6248, TRA, 6);
  b.fritt(() => b.i(x + h * 0.06, h, z, 0, () => {
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * TV, r = h * 0.34, s = Math.sin(a), c = Math.cos(a);
      b.tri([0, 0.015, 0], [s * r, -h * 0.07, c * r], [Math.sin(a + 0.35) * r * 0.6, 0.02, Math.cos(a + 0.35) * r * 0.6], 0x5f7238);
      b.tri([0, 0.015, 0], [Math.sin(a - 0.35) * r * 0.6, 0.02, Math.cos(a - 0.35) * r * 0.6], [s * r, -h * 0.07, c * r], 0x6c8040);
    }
  }));
}
/** Kör fn längs en sträcka från (x0, z0) till (x1, z1): fn(längd) i ett läge med mitten i origo och x längs sträckan. */
function strack(b, x0, z0, x1, z1, y, fn) {
  const l = Math.hypot(x1 - x0, z1 - z0);
  b.i((x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), () => fn(l));
}
/** Murstycke mellan två punkter, med tinnar uppe om tinn är sant. */
function mur(b, [x0, z0], [x1, z1], h, t, farg, yta, { y = 0, tinn = 0, tfarg = farg, lopp = 0.012 } = {}) {
  strack(b, x0, z0, x1, z1, y, l => {
    b.lada(l + t * 0.4, h, t, 0, 0, 0, farg, yta, Math.min(lopp, t * 0.2));
    if (tinn) { const n = Math.max(1, Math.round(l / (tinn * 2))); for (let k = 0; k < n; k++) for (const s of [-1, 1]) b.lada(tinn, tinn * 0.9, t * 0.28, -l / 2 + (k + 0.5) * l / n, h, s * t * 0.34, tfarg, yta, 0.003); }
  });
}
/** Runt torn med svag lutning, krön och tinnar. */
function rundtorn(b, x, z, r0, r1, h, farg, yta, { y = 0, tinn = 8, tfarg = farg, n = 24 } = {}) {
  b.svarv([[r0, 0], [r1, h * 0.93], [r1 * 1.08, h * 0.94], [r1 * 1.08, h], [r1 * 0.92, h], [r1 * 0.92, h - 0.01], [0, h - 0.01]], x, y, z, farg, yta, { n, plan: false });
  for (let k = 0; k < tinn; k++) { const a = k / tinn * TV; b.i(x + Math.sin(a) * r1, y + h, z + Math.cos(a) * r1, a, () => b.lada(r1 * 0.36, r1 * 0.24, r1 * 0.16, 0, 0, 0, tfarg, yta, 0.003)); }
}
/** Vatten som en tunn skiva på marken, ovanpå i y = 0.006. */
const vatten = (b, w, d, x, z, y = 0) => b.lada(w, 0.007, d, x, y, z, VATTEN, PUTS, 0.002);

export const utokning7 = {
  // Biskupin: en by på en ö i en sjö, omgiven av en vall av stockar (lådor av ekstockar fyllda med jord) med en palissad ovanpå, en vågbrytare i
  // vattnet, minst 102 hus i rader längs gator täckta med plankor. Portens form, taken och antalet hus som ritas är valda
  'lake-stockade'(fig) {
    const b = new Bygge(), STOCK = 0x8c6f4d, MORKTRA = 0x6a5238, VASS = 0xa89260, TAKV = 0x8a7647;
    vatten(b, 1.36, 1.08, 0, 0);
    const RX = 0.52, RZ = 0.38, n = 60, P = (a, k = 1) => [Math.sin(a) * RX * k, Math.cos(a) * RZ * k];
    b.svarv([[1.04, 0], [1.0, 0.045], [0, 0.045]], 0, 0, 0, JORD, PUTS, { n: 56, plan: false, skala: [RX, RZ] });
    // Vallen: lådor av liggande stockar, med palissaden ovanpå. Öppning i söder (+z)
    const grund = 0.045, vh = 0.085;
    for (let k = 0; k < n; k++) {
      const a0 = k / n * TV, a1 = (k + 1) / n * TV, mitt = (a0 + a1) / 2;
      if (Math.abs(Math.atan2(Math.sin(mitt), Math.cos(mitt))) < 0.14) continue;
      const [x0, z0] = P(a0, 0.98), [x1, z1] = P(a1, 0.98);
      strack(b, x0, z0, x1, z1, grund, l => {
        for (let r = 0; r < 5; r++) {
          b.stang([-l / 2, r * vh / 5 + 0.009, 0.026], [l / 2, r * vh / 5 + 0.009, 0.026], 0.0095, r % 2 ? STOCK : 0x7d6244, TRA, 6);
          b.stang([-l / 2, r * vh / 5 + 0.009, -0.026], [l / 2, r * vh / 5 + 0.009, -0.026], 0.0095, MORKTRA, TRA, 6);
        }
        b.lada(l, vh, 0.04, 0, 0, 0, JORD, PUTS, 0.003);
        b.lada(0.014, vh * 1.05, 0.08, -l / 2, 0, 0, MORKTRA, TRA, 0.002);
        for (let q = 0; q < 3; q++) b.stam(0.0075, 0.005, 0.055 + 0.012 * slump(k, q), -l / 2 + (q + 0.5) * l / 3, vh - 0.004, 0.022, STOCK, TRA, 5);
      });
    }
    // Porten: ett torn med runt halmtak och en plankbro över vattnet
    for (const s of [-1, 1]) b.lada(0.035, 0.17, 0.06, s * 0.065, grund, RZ * 0.98, STOCK, TRA, 0.004);
    b.lada(0.17, 0.035, 0.09, 0, grund + 0.12, RZ * 0.98, MORKTRA, TRA, 0.003);
    for (let q = 0; q < 6; q++) b.stang([-0.07 + q * 0.028, grund + 0.155, RZ * 0.98 + 0.04], [-0.07 + q * 0.028, grund + 0.2, RZ * 0.98 + 0.04], 0.006, STOCK, TRA, 5);
    b.svarv([[0.11, 0], [0.035, 0.075], [0, 0.1]], 0, grund + 0.2, RZ * 0.98, TAKV, TRA, { n: 16, plan: false });
    b.lada(0.075, 0.012, 0.22, 0, 0.028, RZ + 0.1, STOCK, TRA, 0.002);
    for (let q = 0; q < 4; q++) for (const s of [-1, 1]) b.stam(0.006, 0.006, 0.075, s * 0.036, 0, RZ + 0.04 + q * 0.055, MORKTRA, TRA, 5);
    // Husen i rader längs gator med plankor
    for (let r = 0; r < 5; r++) {
      const z = -0.23 + r * 0.115, halv = RX * 0.86 * Math.sqrt(Math.max(0, 1 - (z / (RZ * 0.9)) ** 2));
      b.lada(halv * 2, 0.006, 0.026, 0, grund, z + 0.056, 0x9a8260, TRA, 0.001);
      const m = Math.max(2, Math.floor(halv * 2 / 0.095));
      for (let q = 0; q < m; q++) {
        const x = (q - (m - 1) / 2) * halv * 2 / m;
        b.gavelhus(halv * 2 / m * 0.86, 0.035 + 0.006 * slump(q, r), 0.062, 0.038, x, grund, z, STOCK, TRA, slump(q * 3, r) > 0.5 ? VASS : TAKV, TRA, 0.008);
      }
    }
    // Vågbrytaren: pålar i vattnet utanför vallen
    for (let k = 0; k < 70; k++) {
      const a = k / 70 * TV, [x, z] = P(a, 1.16);
      if (Math.cos(a) > 0.94) continue;
      b.stam(0.009, 0.006, 0.026 + 0.022 * slump(k, 4), x, 0, z, MORKTRA, TRA, 5);
    }
    b.klar(fig, 0.5);
  },

  // Chengtoushan: en rund boplats med vallgrav och mur av packad jord, byggda omkring 4000 f.Kr. Husen inne i ringen, risfälten utanför och
  // murens mått är valda. Portar beskrivs inte i källan och ritas inte
  'moated-ring-wall'(fig) {
    const b = new Bygge(), JORDMUR = 0xa9875a, MORKJORD = 0x8a6b45, HALM = 0xb39b66, STRAV = 0x93754d;
    b.svarv([[0.68, 0], [0.68, 0.016], [0.52, 0.016], [0.5, 0]], 0, 0, 0, VATTEN, PUTS, { n: 64, plan: false }); // vallgraven
    b.svarv([[0.71, 0], [0.7, 0.028], [0.675, 0.024], [0.665, 0]], 0, 0, 0, JORD, PUTS, { n: 64, plan: false });
    // Muren: bred vall av packad jord i lager
    b.svarv([[0.52, 0], [0.49, 0.08], [0.488, 0.084], [0.468, 0.15], [0.43, 0.153], [0.4, 0.084], [0.398, 0.08], [0.37, 0]], 0, 0, 0, [MORKJORD, MORKJORD, JORDMUR, JORDMUR, STRAV, MORKJORD, MORKJORD], PUTS, { n: 72, plan: false });
    b.svarv([[0.385, 0.012], [0, 0.012]], 0, 0, 0, 0xae9468, PUTS, { n: 48, plan: false });
    for (const [x, z, v, s] of [[-0.18, -0.14, 0.2, 1.1], [0.03, -0.2, -0.1, 1], [0.2, -0.1, 0.5, 1.2], [-0.22, 0.06, -0.4, 0.9], [-0.03, 0.02, 0.1, 1.35], [0.18, 0.1, 0.9, 0.95], [-0.1, 0.2, 0.6, 1], [0.08, 0.22, -0.3, 0.85], [-0.28, -0.04, 1.2, 0.8], [0.28, 0.03, -0.9, 0.8]]) {
      b.i(x, 0.012, z, v, () => b.gavelhus(0.09 * s, 0.035 * s, 0.062 * s, 0.045 * s, 0, 0, 0, 0xa98a60, PUTS, HALM, TRA, 0.008));
    }
    // Risfälten utanför vallgraven i sydväst
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const x = -0.74 + i * 0.1 + j * 0.012, z = 0.4 + j * 0.085;
      if (Math.hypot(x, z) < 0.76) continue;
      b.lada(0.088, 0.012, 0.073, x, 0, z, (i + j) % 2 ? 0x7f8a48 : 0x8d9553, PUTS, 0.003);
    }
    for (const [x, z, h] of [[0.5, 0.52, 0.22], [0.7, 0.28, 0.18], [-0.66, -0.38, 0.2], [0.33, -0.68, 0.22], [-0.25, -0.72, 0.18]]) trad(b, x, z, h, 0x6f7a47, x * 31 + z);
    b.klar(fig, 0.5);
  },

  // Sungbos Eredo: ett dike med släta väggar i laterit och en vall på insidan; från dikesbotten till vallens krön kan det vara 20 m, och träd längs
  // kanterna gör diket till en grön tunnel. Ett kort stycke av ringen, på över 160 km, visas. Dikets bredd och träden är valda
  'deep-ditch-bank'(fig) {
    const b = new Bygge(), LAT = 0x9d5a3c, MLAT = 0x7d4430, GOLV = 0x6a4a34, L = 1.15, N = 48;
    // Diket kröker sig; mark på båda sidor och vallen på insidan (-z)
    const kurva = x => -0.08 + 0.2 * (x / L) ** 2 * 4 - 0.1;
    const prof = [[0.5, 0], [0.47, 0.12], [0.1, 0.19], [0.075, 0.17], [0.055, 0.018], [-0.055, 0.018], [-0.08, 0.19], [-0.13, 0.36], [-0.2, 0.37], [-0.46, 0]];
    const farg = [JORD, GRAS, LAT, MLAT, GOLV, MLAT, LAT, GRAS, GRAS];
    for (let i = 0; i < N; i++) {
      const x0 = -L / 2 + i * L / N, x1 = x0 + L / N;
      const P = (x, k) => [x, prof[k][1] * (1 + 0.07 * (brus3(x * 9, k * 3.1) - 0.5)), kurva(x) + prof[k][0] + 0.022 * (brus3(x * 11 + k, k) - 0.5)];
      for (let k = 0; k < prof.length - 1; k++) b.fyr(P(x0, k), P(x1, k), P(x1, k + 1), P(x0, k + 1), farg[k], k >= 2 && k <= 6 ? BERG : PUTS);
    }
    // Snittytorna i ändarna, så att det syns att diket är grävt i marken
    for (const [x, ut] of [[-L / 2, -1], [L / 2, 1]]) {
      const P = prof.map(([z, y], k) => [x, y * (1 + 0.07 * (brus3(x * 9, k * 3.1) - 0.5)), kurva(x) + z + 0.022 * (brus3(x * 11 + k, k) - 0.5)]);
      const kontur = P.map(p => new THREE.Vector2(p[2], p[1]));
      for (const t of THREE.ShapeUtils.triangulateShape(kontur, [])) {
        const [q, r, u] = t.map(i => P[i]), nx = (r[1] - q[1]) * (u[2] - q[2]) - (r[2] - q[2]) * (u[1] - q[1]);
        if (nx * ut > 0) b.tri(q, r, u, 0x8a583a, BERG); else b.tri(q, u, r, 0x8a583a, BERG);
      }
    }
    for (let k = 0; k < 20; k++) {
      const x = -0.52 + (k % 10) * 0.115 + 0.03 * slump(k, 2), fram = k < 10;
      const dz = fram ? 0.12 + 0.24 * slump(k, 5) : -0.18 - 0.2 * slump(k, 6), y = fram ? 0.17 - Math.max(0, dz - 0.12) * 0.25 : 0.34 - Math.max(0, -dz - 0.2) * 1.2;
      if (fram && k % 2) continue; // glesare framför, så att diket syns
      trad(b, x, kurva(x) + dz, fram ? 0.17 : 0.22 + 0.07 * slump(k, 7), k % 3 ? 0x50683a : 0x6a7c3e, k * 3 + 1, Math.max(0, y - 0.02));
    }
    b.klar(fig, 0.9);
  },

  // Krak des Chevaliers: koncentrisk korsfararborg av kalksten på en höjd; en yttre mur på 9 m med runda torn, en inre borg med högre murar och
  // fyrkantiga torn, en brant sluttande stenfot (glacis) med fyra stora runda torn, en vattenfylld grav i öster och huvudingången mellan två torn
  // i öster. Tornens antal, måtten och klippans form är valda. Norr är -z, öster +x
  'concentric-castle'(fig) {
    const b = new Bygge(), KALK = 0xcbbd9a, LJ = 0xd8ccab, MO = 0xb3a480, h0 = 0.14;
    b.i(0, 0, 0, 0, () => {
    klippa(b, v => 0.6 * (1 + 0.07 * Math.sin(v * 3) + 0.04 * Math.sin(v * 7)), h0, 0x9d9170, { brant: 0.45, fro: 11, nu: 64, nv: 7, ojamn: 0.04 });
    const yttre = [[-0.36, -0.42], [0.06, -0.5], [0.38, -0.36], [0.46, -0.05], [0.43, 0.24], [0.2, 0.4], [-0.22, 0.4], [-0.45, 0.14], [-0.47, -0.16]];
    yttre.forEach((p, k) => {
      const q = yttre[(k + 1) % yttre.length];
      mur(b, p, q, 0.11, 0.035, KALK, KVADER, { y: h0, tinn: 0.016, tfarg: LJ });
      rundtorn(b, p[0], p[1], 0.056, 0.05, 0.155, KALK, KVADER, { y: h0, tinn: 9, tfarg: LJ, n: 20 });
    });
    // Ingången i öster mellan två torn
    for (const z of [0.01, 0.14]) rundtorn(b, 0.47, z, 0.05, 0.045, 0.18, MO, KVADER, { y: h0, tinn: 8, tfarg: LJ, n: 18 });
    b.i(0.458, h0, 0.075, PI / 2, () => b.fonster(0, 0.002, 0.045, 0.085, { form: 'spets', farg: LJ, karm: 0.008, ut: 0.012, ruta: MORK }));
    // Den inre borgen: brant stenfot, högre murar och fyrkantiga torn
    const inre = [[-0.25, -0.29], [0.08, -0.33], [0.24, -0.16], [0.25, 0.12], [0.08, 0.24], [-0.2, 0.24], [-0.3, 0.02]], H = 0.23;
    const fot = p => [p[0] * 1.3, p[1] * 1.3];
    inre.forEach((p, k) => {
      const q = inre[(k + 1) % inre.length];
      const P = [fot(p), fot(q)];
      if (k >= 3) b.fyr([P[0][0], h0, P[0][1]], [P[1][0], h0, P[1][1]], [q[0], h0 + 0.13, q[1]], [p[0], h0 + 0.13, p[1]], 0xbfb08c, KVADER); // glacis i söder och väster
      mur(b, p, q, H, 0.045, KALK, KVADER, { y: h0, tinn: 0.018, tfarg: LJ });
      strack(b, p[0], p[1], q[0], q[1], h0, l => b.rad(3, l * 0.6, x => b.lada(0.008, 0.04, 0.05, x, H * 0.6, 0, MORK, PUTS, 0)));
    });
    for (const [x, z] of [[-0.25, -0.29], [0.08, -0.33], [0.24, -0.16], [0.25, 0.12]]) {
      b.lada(0.095, H + 0.07, 0.095, x, h0, z, KALK, KVADER, 0.006);
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.lada(0.025, 0.022, 0.025, x + s * 0.035, h0 + H + 0.07, z + t * 0.035, LJ, KVADER, 0.003);
    }
    // Fyra stora runda torn som reser sig ur stenfoten
    for (const [x, z] of [[0.09, 0.27], [-0.08, 0.28], [-0.22, 0.25], [-0.31, 0.04]]) rundtorn(b, x, z, 0.085, 0.07, H + 0.05, LJ, KVADER, { y: h0, tinn: 10, tfarg: LJ });
    b.lada(0.2, 0.06, 0.16, -0.02, h0 + H - 0.06, -0.05, MO, KVADER, 0.006);
    b.gavelhus(0.17, 0.05, 0.09, 0.04, 0.0, h0 + H, -0.06, KALK, KVADER, 0xa7956e, KVADER, 0.008);
    // Graven i öster, fylld med vatten, och akvedukten dit
    b.lada(0.1, 0.012, 0.36, 0.33, h0, 0.06, VATTEN, PUTS, 0.002);
    for (let k = 0; k < 5; k++) b.lada(0.022, h0 + 0.02 - k * 0.008, 0.03, 0.58 + k * 0.035, 0, -0.06 - k * 0.018, MO, KVADER, 0.003);
    b.stang([0.4, h0 + 0.025, 0.0], [0.74, h0 - 0.005, -0.14], 0.012, KALK, KVADER, 6);
    }, 0.92);
    b.klar(fig, 0.5);
  },

  // Vita tornet i Kamjanets: ett runt torn helt av tegel, 30 m högt, murar omkring 2,5 m tjocka, smala skyttegluggar nertill, spetsiga fönster och
  // nischer överst, lister med tandsnitt under tinnarna, på en kulle. Tornets bredd (omkring 13,6 m, efter foto) och trappan är valda
  'brick-keep-tower'(fig) {
    const b = new Bygge(), TEG = 0xad5f3f, LJ = 0xc07352, MO = 0x8f4b33, VIT = 0xd9cfc0, h0 = 0.09, H = 1.12, R = 0.25;
    klippa(b, v => 0.48 * (1 + 0.03 * Math.sin(v * 4)), h0, 0x76763f, { brant: 0.4, fro: 3, nu: 56, nv: 6, ojamn: 0.02, yta: PUTS });
    const prof = [[R * 1.05, 0], [R, 0.05]];
    for (const y of [0.9, 0.94]) prof.push([R * 0.985, y * H - 0.015], [R * 1.035, y * H - 0.012], [R * 1.035, y * H], [R * 0.985, y * H + 0.003]);
    prof.push([R * 0.985, H - 0.012], [R * 1.04, H - 0.008], [R * 1.04, H], [R * 0.86, H], [R * 0.86, H - 0.02], [0, H - 0.02]);
    b.svarv(prof, 0, h0, 0, TEG, TEGEL, { n: 56, plan: false });
    for (let k = 0; k < 64; k++) { const a = k / 64 * TV; b.i(Math.sin(a) * R * 0.99, h0 + H * 0.915, Math.cos(a) * R * 0.99, a, () => b.lada(0.012, 0.018, 0.016, 0, 0, 0, k % 2 ? MO : LJ, TEGEL, 0.002)); }
    for (let k = 0; k < 11; k++) { const a = k / 11 * TV + 0.2; b.i(Math.sin(a) * R * 0.94, h0 + H, Math.cos(a) * R * 0.94, a, () => b.lada(0.08, 0.07, 0.04, 0, 0, 0, TEG, TEGEL, 0.004)); }
    // Fönster och nischer överst, skyttegluggar nertill
    for (let k = 0; k < 5; k++) b.i(0, h0, 0, k * TV / 5 + 0.35, () => b.i(0, 0, R * 0.975, 0, () => b.fonster(0, H * 0.69, 0.056, 0.12, { form: 'spets', farg: VIT, karm: 0.007, ut: 0.012, ruta: k % 2 ? 0x8d6a55 : MORK })));
    for (const [y, a] of [[0.5, 0.9], [0.34, -0.5], [0.2, 0.15], [0.42, 2.7], [0.27, -2.3], [0.6, -1.7]]) b.i(0, h0, 0, a, () => b.i(0, 0, R * 0.985, 0, () => b.fonster(0, H * y, 0.014, 0.055, { form: 'rak', farg: VIT, karm: 0.003, ut: 0.01, ruta: MORK })));
    b.i(0, h0, 0, 0, () => b.i(0, 0, R * 0.99, 0, () => b.fonster(0, 0.05, 0.065, 0.12, { form: 'rund', farg: VIT, karm: 0.012, ut: 0.018, ruta: 0x5a3c24, yta: TRA })));
    for (let k = 0; k < 6; k++) b.lada(0.13, 0.016 * (6 - k), 0.032, 0, 0, R + 0.07 + k * 0.032, k % 2 ? MO : TEG, TEGEL, 0.003);
    for (const [x, z, t] of [[0.39, 0.17, 0.22], [-0.38, -0.16, 0.18]]) trad(b, x, z, t, 0x5d713a, x * 13, 0.02);
    b.klar(fig, 0.4);
  },

  // Hồdynastins citadell: stora block av kalksten utan bruk, en port mitt på varje sida med tunnvalv, söderporten med tre valv, murar omkring
  // 5–6 m (10 m vid söderporten) och rester av en vallgrav. Här syns söderporten och ett stycke mur åt båda håll; vallgraven framför är förenklad
  'stone-citadel-gate'(fig) {
    const b = new Bygge(), STEN = [0x8f8e85, 0x9c9a8f, 0x7f7f77, 0xa8a598], FOG = 0x65645c, MORKT = 0x2e2a24;
    const H = 0.34, D = 0.22, PW = 0.72;
    /** Kvadrar i rader på framsidan z, mellan x0 och x1 och upp till h; skip hoppar över öppningarna. */
    const kvadrar = (x0, x1, z, h, y, skip, fro) => {
      const rh = h / Math.round(h / 0.056);
      for (let r = 0; r * rh < h - 1e-4; r++) {
        let x = x0 - (r % 2) * 0.045;
        for (let q = 0; x < x1 - 0.004; q++) {
          const w = 0.085 + 0.06 * slump(q + fro, r), a = Math.max(x0, x), c = Math.min(x1, x + w);
          x += w;
          const mx = (a + c) / 2;
          if (c - a < 0.012 || skip(mx, y + r * rh + rh / 2)) continue;
          b.lada(c - a - 0.006, rh - 0.005, 0.02, mx, y + r * rh, z, STEN[Math.floor(slump(q * 3 + fro, r * 5) * 9) % 4], BERG, 0.005);
        }
      }
    };
    const valv = [[-0.22, 0.12, 0.21], [0, 0.14, 0.25], [0.22, 0.12, 0.21]];
    const iValv = (x, y) => valv.some(([vx, w, h]) => Math.abs(x - vx) < w / 2 + 0.03 && y < (h - w / 2) + Math.sqrt(Math.max(0, (w / 2 + 0.03) ** 2 - (x - vx) ** 2)));
    // Portblocket: en skiva med tre rundvalv, kvadrar på framsidan och en skoning i valven
    const kontur = [[-PW / 2, 0], [PW / 2, 0], [PW / 2 - 0.015, H], [-PW / 2 + 0.015, H]];
    const hal = valv.map(([x, w, h]) => { const r = w / 2, q = h - r, p = [[x - r, 0.002]]; for (let k = 0; k <= 10; k++) { const a = PI - k / 10 * PI; p.push([x + Math.cos(a) * r, q + Math.sin(a) * r]); } p.push([x + r, 0.002]); return p; });
    b.skiva(kontur, D, -D / 2, FOG, BERG, hal);
    kvadrar(-PW / 2 + 0.01, PW / 2 - 0.01, D / 2 + 0.004, H, 0, iValv, 1);
    for (const [x, w, h] of valv) {
      const r = w / 2, q = h - r;
      for (let k = 0; k < 9; k++) { const a = PI - (k + 0.5) / 9 * PI; b.i(x + Math.cos(a) * (r + 0.015), q + Math.sin(a) * (r + 0.015), D / 2 + 0.012, [0, 0, a - PI / 2], () => b.lada((r + 0.018) * PI / 9 - 0.004, 0.032, 0.022, 0, -0.016, 0, STEN[(k + 1) % 4], BERG, 0.003)); }
      b.lada(w, h, 0.004, x, 0, -D / 2 + 0.014, MORKT, PUTS, 0);
    }
    b.lada(PW - 0.01, 0.022, D + 0.02, 0, H, 0, STEN[1], KVADER, 0.006);
    // Muren åt båda håll, lägre och lutande inåt, och ett hörn bakåt
    for (const s of [-1, 1]) {
      const x0 = s * PW / 2, x1 = s * 0.68, h = 0.21;
      b.lada(Math.abs(x1 - x0), h, D * 0.72, (x0 + x1) / 2, 0, -0.03, FOG, BERG, 0.006);
      kvadrar(Math.min(x0, x1), Math.max(x0, x1), -0.03 + D * 0.36 + 0.002, h, 0, () => false, 20 + s);
      b.lada(Math.abs(x1 - x0) + 0.01, 0.025, D * 0.75, (x0 + x1) / 2, h, -0.03, 0x6b7442, PUTS, 0.008);
      mur(b, [s * 0.66, -0.06], [s * 0.62, -0.52], 0.19, 0.11, FOG, BERG);
      for (let q = 0; q < 8; q++) for (let r = 0; r < 3; r++) b.lada(0.014, 0.055, 0.048, s * (0.718 - q * 0.005 - 0.002), r * 0.062, -0.09 - q * 0.054, STEN[(q + r) % 4], BERG, 0.005);
    }
    // Resterna av vallgraven och vägen fram till porten
    for (const s of [-1, 1]) vatten(b, 0.48, 0.13, s * 0.42, 0.34);
    b.lada(0.3, 0.012, 0.36, 0, 0, 0.3, 0xa89672, PUTS, 0.002);
    for (const [x, z, t] of [[-0.4, -0.35, 0.18], [0.24, -0.33, 0.15], [-0.1, -0.44, 0.12]]) trad(b, x, z, t, 0x5f743c, x * 9);
    b.klar(fig, 0.5);
  },

  // Matsumoto slott: stenfot, ett huvudtorn som utifrån ser ut att ha fem våningar, svartlackad träpanel och vit puts, mörka svängda tak, ett
  // mindre torn förbundet med en gång, en månskådningsveranda med rött räcke och vallgrav. Fönstren, gavlarna och grundens stenar är förenklade
  'black-castle-keep'(fig) {
    const b = new Bygge(), SVART = 0x2c2b2a, VIT = 0xe2ded2, TAK = 0x4a4e54, STEN = [0x8d897c, 0x9a9486, 0x7c786d, 0xa7a090], ROD = 0xa8432f;
    vatten(b, 1.34, 0.86, 0, 0.06);
    const fot = (x, z, b0, d0, h, fro) => {
      const w = y => b0 * (1 - 0.18 * (y / h) ** 0.6), d = y => d0 * (1 - 0.2 * (y / h) ** 0.6);
      const R = y => [[x - w(y) / 2, y, z + d(y) / 2], [x + w(y) / 2, y, z + d(y) / 2], [x + w(y) / 2, y, z - d(y) / 2], [x - w(y) / 2, y, z - d(y) / 2]];
      for (let m = 0; m < 4; m++) { const A = R(h * m / 4), B = R(h * (m + 1) / 4); for (let k = 0; k < 4; k++) b.fyr(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k], 0x74705f, KVADER); }
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
        const y = h * r / 4, br = k % 2 ? d(y) : w(y), dj = (k % 2 ? w(y) : d(y)) / 2, m = Math.max(3, Math.round(br / 0.06));
        b.i(x, y, z, k * PI / 2, () => { for (let q = 0; q < m; q++) sten(b, br / m * (0.95 + 0.15 * slump(q, r + k)), h / 4 * 0.94, 0.018, -br / 2 + (q + 0.5) * br / m, 0, dj - 0.006, STEN[Math.floor(slump(q + k * 20, r + fro) * 9) % 4], { fro: q + r * 13 + k * 31 + fro, nu: 8, nv: 4, kant: 0.4, ojamn: 0.24, yta: BERG }); });
      }
      const T = R(h);
      b.fyr(T[0], T[1], T[2], T[3], 0x8a8576, KVADER);
    };
    /** En våning: svart panel nertill, vit puts upptill, och ett tak runt om. */
    const vaning = (x, z, y, w, d, h, tak = true) => {
      b.lada(w, h * 0.62, d, x, y, z, SVART, TRA, 0.002);
      b.lada(w * 0.99, h * 0.4, d * 0.99, x, y + h * 0.62, z, VIT, PUTS, 0.002);
      for (let k = 0; k < 4; k++) {
        const br = k % 2 ? d : w, dj = (k % 2 ? w : d) / 2, n = Math.max(2, Math.round(br / 0.065));
        b.i(x, y, z, k * PI / 2, () => b.i(0, 0, dj + 0.0012, 0, () => b.rad(n, br * 0.8, px => b.fonster(px, h * 0.5, 0.018, h * 0.28, { form: 'rak', farg: 0xb9b3a4, karm: 0.003, ut: 0.004, ruta: MORK, post: 1 }))));
      }
      if (tak) b.fritt(() => b.svangtak(w + 0.13, d + 0.13, h * 0.5, w * 0.72, x, y + h - 0.012, z, TAK, PANNOR, { svang: 0.24, lyft: 0.026, topp: 0.55, n: 10, fot: 0.012 }));
      return y + h + (tak ? h * 0.22 : 0);
    };
    const gavel = (x, z, y, w, h, vrid) => b.i(x, y, z, vrid, () => {
      b.tri([-w / 2, 0, 0], [w / 2, 0, 0], [0, h, 0], VIT, PUTS);
      for (const s of [-1, 1]) {
        b.fyr(...(s > 0 ? [[w / 2 + 0.014, -0.004, 0.012], [0, h + 0.012, 0.012], [0, h + 0.012, -0.045], [w / 2 + 0.014, -0.004, -0.045]] : [[0, h + 0.012, 0.012], [-w / 2 - 0.014, -0.004, 0.012], [-w / 2 - 0.014, -0.004, -0.045], [0, h + 0.012, -0.045]]), TAK, PANNOR);
        b.stang([s * (w / 2 + 0.008), 0, 0.01], [0, h + 0.008, 0.01], 0.005, 0x8c8a82, PUTS, 5);
      }
    });
    fot(-0.04, 0, 0.64, 0.5, 0.2, 2);
    let y = vaning(-0.04, 0, 0.2, 0.5, 0.38, 0.12);
    gavel(-0.04, 0.226, y - 0.095, 0.2, 0.095, 0);
    y = vaning(-0.04, 0, y, 0.43, 0.32, 0.11);
    b.par(s => gavel(-0.04 + s * 0.246, 0, y - 0.09, 0.18, 0.095, s * PI / 2));
    y = vaning(-0.04, 0, y, 0.35, 0.26, 0.105);
    gavel(-0.04, 0.162, y - 0.082, 0.16, 0.08, 0);
    y = vaning(-0.04, 0, y, 0.28, 0.21, 0.095);
    y = vaning(-0.04, 0, y, 0.22, 0.17, 0.095, false);
    b.svangtak(0.32, 0.26, 0.085, 0.13, -0.04, y - 0.004, 0, TAK, PANNOR, { svang: 0.28, lyft: 0.028, n: 12, fot: 0.012 });
    b.lada(0.14, 0.014, 0.022, -0.04, y + 0.078, 0, 0x3a3e44, PUTS, 0.004);
    for (const s of [-1, 1]) b.stang([-0.04 + s * 0.06, y + 0.09, 0], [-0.04 + s * 0.072, y + 0.14, 0], 0.008, 0x8a7b52, PLAT, 6);
    // Det mindre tornet i norr med gången, och verandan för månskådning med rött räcke
    fot(-0.46, -0.08, 0.28, 0.28, 0.17, 9);
    let q = vaning(-0.46, -0.08, 0.17, 0.2, 0.19, 0.105);
    q = vaning(-0.46, -0.08, q, 0.15, 0.14, 0.095, false);
    b.svangtak(0.23, 0.21, 0.065, 0.07, -0.46, q - 0.004, -0.08, TAK, PANNOR, { svang: 0.28, lyft: 0.022, n: 10 });
    b.lada(0.16, 0.085, 0.11, -0.31, 0.2, -0.07, SVART, TRA, 0.002);
    b.sadeltak(0.17, 0.04, 0.16, -0.31, 0.282, -0.07, TAK, PANNOR);
    fot(0.33, 0.07, 0.24, 0.3, 0.16, 5);
    b.lada(0.17, 0.085, 0.2, 0.32, 0.16, 0.07, VIT, PUTS, 0.002);
    b.i(0.32, 0.162, 0.07, 0, () => { for (let k = 0; k < 8; k++) { b.lada(0.007, 0.045, 0.007, -0.1 + k * 0.0285, 0, 0.125, ROD, TRA, 0); b.lada(0.007, 0.045, 0.007, 0.105, 0, -0.1 + k * 0.032, ROD, TRA, 0); } b.lada(0.22, 0.01, 0.013, 0.003, 0.045, 0.125, ROD, TRA, 0); b.lada(0.013, 0.01, 0.235, 0.105, 0.045, 0.012, ROD, TRA, 0); b.lada(0.22, 0.01, 0.25, 0.005, -0.008, 0.012, ROD, TRA, 0); });
    b.svangtak(0.28, 0.31, 0.07, 0.09, 0.32, 0.242, 0.07, TAK, PANNOR, { svang: 0.26, lyft: 0.022, n: 10 });
    for (const [x, z, t] of [[0.57, -0.24, 0.2], [-0.59, 0.24, 0.16]]) { b.lada(0.16, 0.03, 0.14, x, 0, z, GRAS, PUTS, 0.01); trad(b, x, z, t, 0x52683a, x * 7, 0.02); }
    b.klar(fig, 0.4);
  },

  // Hwaseong: en mur på 4–6 m av sten och tegel som slingrar sig runt Suwon; söderporten Paldalmun har en paviljong i två våningar av trä på en
  // stenfot och ett halvrunt utanverk av bränt tegel framför. Ett stycke mur med porten och en hörnpaviljong på en höjd; längder och bredd valda
  'pavilion-fortress-wall'(fig) {
    const b = new Bygge(), STEN = 0xaaa290, TEG = 0x8f7b6a, ROTT = 0x8e4433, GRON = 0x4f6e5a, TAK = 0x55585c, LJ = 0xc9c2b0, MARK1 = 0x7d7c4e;
    const paviljong = (x, y, z, w, d, h, vrid = 0) => b.i(x, y, z, vrid, () => {
      b.lada(w + 0.02, 0.012, d + 0.02, 0, 0, 0, LJ, KVADER, 0.002);
      for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) b.stam(0.0085, 0.0085, h, -w / 2 + i * w / 4, 0.01, s * d / 2, ROTT, TRA, 8);
      for (const s of [-1, 1]) b.stam(0.0085, 0.0085, h, s * w / 2, 0.01, 0, ROTT, TRA, 8);
      b.lada(w * 0.72, h * 0.8, d * 0.6, 0, 0.01, 0, ROTT, TRA, 0.002);
      b.lada(w + 0.014, h * 0.22, d + 0.014, 0, h * 0.82, 0, GRON, TRA, 0.002);
    });
    // Muren slingrar sig: murstycken med tinnar (skyddsvärn av sten och tegel)
    const vag = [[-0.72, -0.26], [-0.55, -0.04], [-0.32, 0.06], [-0.17, 0.06]], vag2 = [[0.17, 0.06], [0.34, 0.06], [0.54, -0.07], [0.7, -0.3]];
    for (const v of [vag, vag2]) for (let k = 0; k < v.length - 1; k++) {
      mur(b, v[k], v[k + 1], 0.13, 0.06, STEN, KVADER, { lopp: 0.006 });
      strack(b, ...v[k], ...v[k + 1], 0.13, l => { const n = Math.max(1, Math.round(l / 0.07)); for (let q = 0; q < n; q++) { const x = -l / 2 + (q + 0.5) * l / n; b.lada(l / n - 0.012, 0.05, 0.022, x, 0, 0.019, TEG, TEGEL, 0.004); b.lada(0.008, 0.016, 0.024, x, 0.018, 0.019, MORK, PUTS, 0); } });
    }
    // Porten: stenfot med valv, paviljong i två våningar och svängda tak
    const kontur = [[-0.2, 0], [0.2, 0], [0.19, 0.22], [-0.19, 0.22]], hal = [[-0.065, 0.002]];
    for (let k = 0; k <= 10; k++) { const a = PI - k / 10 * PI; hal.push([Math.cos(a) * 0.065, 0.07 + Math.sin(a) * 0.065]); }
    hal.push([0.065, 0.002]);
    b.skiva(kontur, 0.17, -0.025, STEN, KVADER, [hal]);
    b.lada(0.14, 0.14, 0.01, 0, 0, -0.015, MORK, PUTS, 0);
    paviljong(0, 0.22, 0.06, 0.3, 0.13, 0.095);
    b.fritt(() => b.svangtak(0.43, 0.25, 0.07, 0.26, 0, 0.325, 0.06, TAK, PANNOR, { svang: 0.24, lyft: 0.03, topp: 0.55 }));
    paviljong(0, 0.355, 0.06, 0.24, 0.1, 0.08);
    b.svangtak(0.37, 0.22, 0.09, 0.2, 0, 0.445, 0.06, TAK, PANNOR, { svang: 0.28, lyft: 0.035 });
    b.lada(0.21, 0.016, 0.02, 0, 0.527, 0.06, LJ, PUTS, 0.004);
    // Det halvrunda utanverket framför porten, med öppning åt sidan
    for (let k = 0; k < 14; k++) {
      const a0 = -PI / 2 + k * PI / 14, a1 = a0 + PI / 14, P = a => [Math.sin(a) * 0.27, 0.1 + Math.cos(a) * 0.23];
      if (k === 2 || k === 3) continue;
      mur(b, P(a0), P(a1), 0.12, 0.04, TEG, TEGEL, { tinn: 0.016, tfarg: TEG, lopp: 0.004 });
    }
    // Hörnpaviljongen på en höjd i väster
    klippa(b, () => 0.17, 0.13, MARK1, { brant: 0.5, fro: 8, nu: 32, nv: 5, ojamn: 0.015, x: -0.6, z: -0.28, yta: PUTS });
    b.lada(0.19, 0.06, 0.16, -0.6, 0.13, -0.28, STEN, KVADER, 0.006);
    paviljong(-0.6, 0.19, -0.28, 0.15, 0.12, 0.09, 0.4);
    b.i(-0.6, 0.29, -0.28, 0.4, () => b.svangtak(0.27, 0.23, 0.08, 0.1, 0, 0, 0, TAK, PANNOR, { svang: 0.28, lyft: 0.03 }));
    // Fyrbåken med fem skorstenar längre österut
    b.lada(0.26, 0.07, 0.09, 0.52, 0, -0.33, STEN, KVADER, 0.006);
    for (let k = 0; k < 5; k++) b.stam(0.02, 0.016, 0.09, 0.42 + k * 0.05, 0.07, -0.33, TEG, TEGEL, 10);
    for (const [x, z, t] of [[-0.34, -0.3, 0.17], [0.1, -0.33, 0.2], [0.27, -0.22, 0.14], [-0.15, -0.38, 0.14]]) trad(b, x, z, t, 0x54693c, x * 5);
    b.klar(fig, 0.5);
  },

  // Lalbaghfortet: Pari Bibis grav i mitten, med en falsk åttkantig kupol klädd i mässing, moskén med tre kupoler i väster, en tvåvånings
  // audienssal i öster, en fyrkantig vattentank, kanal med fontäner mellan husen och en befästningsmur med bastioner i söder. Rödaktig och rosa
  // puts efter foton. Småtornen på hörnen, trädgården och avstånden är valda. Söder är +z, väster -x
  'garden-fort-tomb'(fig) {
    const b = new Bygge(), ROD = 0xb5694f, LJ = 0xd9b59c, VIT = 0xe4d8c8, MASS = 0x9c7b44, TAK = 0x6f5448;
    b.lada(1.36, 0.012, 0.76, 0, 0, 0, 0x7c8249, PUTS, 0.002);
    for (const z of [-0.06, 0.06]) b.lada(1.06, 0.006, 0.05, 0, 0.012, z * 1.3, 0xb49878, KVADER, 0.001);
    b.lada(0.86, 0.01, 0.032, 0, 0.012, 0, VATTEN, PUTS, 0.001);
    for (const x of [-0.24, -0.18, 0.18, 0.24]) b.fritt(() => b.stam(0.004, 0.001, 0.035, x, 0.02, 0, 0xcfe0e4, PUTS, 5));
    const fonsterrad = (n, br, dj, y, w, h) => b.i(0, 0, dj, 0, () => b.rad(n, br, px => b.fonster(px, y, w, h, { form: 'lok', farg: LJ, karm: 0.006, ut: 0.008, ruta: 0x4e3329 })));
    const torn = (x, z, h) => { b.svarv([[0.018, 0], [0.016, h], [0.024, h + 0.008], [0.019, h + 0.018]], x, 0.012, z, ROD, PUTS, { n: 8, plan: true }); b.kupol(0.019, x, h + 0.03, z, LJ, PUTS, { h: 1.3, lok: 0.18, n: 10 }); b.spira(x, h + 0.052, z, 0.03, MASS); };
    // Graven: fyrkantig med hörntorn, portnisch på varje sida och mässingskupolen
    b.lada(0.3, 0.018, 0.3, 0, 0.012, 0, VIT, MARMOR, 0.004);
    b.lada(0.24, 0.15, 0.24, 0, 0.03, 0, ROD, PUTS, 0.004);
    b.lada(0.265, 0.014, 0.265, 0, 0.175, 0, LJ, PUTS, 0.004);
    for (let k = 0; k < 4; k++) b.i(0, 0.03, 0, k * PI / 2, () => b.i(0, 0, 0.121, 0, () => { b.fonster(0, 0.005, 0.07, 0.115, { form: 'lok', farg: VIT, karm: 0.012, ut: 0.01, ruta: 0x4e3329 }); b.rad(2, 0.16, px => b.fonster(px, 0.02, 0.032, 0.07, { form: 'lok', farg: LJ, karm: 0.006, ut: 0.007, ruta: 0x5a3b2e })); }));
    for (const s of [-1, 1]) for (const t of [-1, 1]) torn(s * 0.125, t * 0.125, 0.2);
    b.svarv([[0.082, 0], [0.082, 0.035], [0.09, 0.04]], 0, 0.189, 0, VIT, PUTS, { n: 8, plan: true });
    b.kupol(0.088, 0, 0.226, 0, MASS, PLAT, { h: 1.15, lok: 0.12, n: 8 });
    b.spira(0, 0.325, 0, 0.06, 0xb9974e);
    // Moskén i väster med tre kupoler och en tank för tvagning framför
    b.i(-0.46, 0.012, 0, PI / 2, () => {
      b.lada(0.3, 0.012, 0.18, 0, 0, 0, LJ, PUTS, 0.003);
      b.lada(0.28, 0.115, 0.14, 0, 0.012, 0, ROD, PUTS, 0.004);
      b.lada(0.3, 0.012, 0.155, 0, 0.125, 0, LJ, PUTS, 0.003);
      fonsterrad(3, 0.18, 0.0708, 0.016, 0.05, 0.08);
      for (const [x, r] of [[-0.09, 0.036], [0, 0.048], [0.09, 0.036]]) { b.stam(r, r, 0.02, x, 0.135, 0, ROD, PUTS, 14); b.kupol(r, x, 0.155, 0, VIT, PUTS, { h: 1.05, lok: 0.1, n: 18 }); b.spira(x, 0.15 + r * 1.1, 0, 0.032, MASS); }
      for (const s of [-1, 1]) for (const t of [-1, 1]) { b.stam(0.013, 0.012, 0.16, s * 0.14, 0, t * 0.07, LJ, PUTS, 8); b.kupol(0.015, s * 0.14, 0.16, t * 0.07, VIT, PUTS, { h: 1.3, n: 10 }); }
    });
    b.lada(0.08, 0.022, 0.12, -0.33, 0.012, 0, LJ, KVADER, 0.004);
    b.lada(0.06, 0.004, 0.1, -0.33, 0.031, 0, VATTEN, PUTS, 0);
    // Audienssalen i öster, två våningar med låga valv, och vattentanken öster om den
    b.i(0.36, 0.012, 0, -PI / 2, () => {
      b.lada(0.34, 0.12, 0.1, 0, 0, 0, ROD, PUTS, 0.004);
      for (const y of [0.008, 0.062]) fonsterrad(7, 0.28, 0.0508, y, 0.027, 0.045);
      b.lada(0.35, 0.01, 0.115, 0, 0.056, 0, LJ, PUTS, 0.002);
      b.sadeltak(0.18, 0.04, 0.13, 0, 0.12, 0, TAK, PUTS);
      for (const s of [-1, 1]) b.lada(0.07, 0.014, 0.11, s * 0.13, 0.12, 0, LJ, PUTS, 0.003);
    });
    b.lada(0.2, 0.018, 0.2, 0.55, 0.012, -0.02, LJ, KVADER, 0.004);
    b.lada(0.16, 0.004, 0.16, 0.55, 0.028, -0.02, VATTEN, PUTS, 0);
    // Muren i söder med fem bastioner, sydporten och två bastioner i väster
    mur(b, [-0.68, 0.34], [0.3, 0.34], 0.075, 0.035, ROD, PUTS, { y: 0.012, tinn: 0.012, tfarg: LJ });
    mur(b, [0.5, 0.34], [0.68, 0.34], 0.075, 0.035, ROD, PUTS, { y: 0.012, tinn: 0.012, tfarg: LJ });
    mur(b, [-0.68, -0.36], [-0.68, 0.34], 0.07, 0.035, ROD, PUTS, { y: 0.012, tinn: 0.012, tfarg: LJ });
    for (const x of [-0.5, -0.3, -0.1, 0.1, 0.6]) b.svarv([[0.045, 0], [0.043, 0.12], [0.052, 0.128], [0.04, 0.14], [0, 0.14]], x, 0.012, 0.355, ROD, PUTS, { n: 8, plan: true });
    for (const z of [-0.3, 0.34]) b.svarv([[z > 0 ? 0.065 : 0.045, 0], [z > 0 ? 0.062 : 0.043, 0.13], [0, 0.14]], -0.68, 0.012, z, ROD, PUTS, { n: 8, plan: true });
    b.i(0.4, 0.012, 0.34, 0, () => {
      b.lada(0.2, 0.17, 0.07, 0, 0, 0, ROD, PUTS, 0.004);
      b.i(0, 0, 0.0358, 0, () => b.fonster(0, 0.004, 0.08, 0.13, { form: 'lok', farg: LJ, karm: 0.014, ut: 0.01, ruta: MORK }));
      for (const s of [-1, 1]) { b.stam(0.022, 0.02, 0.2, s * 0.1, 0, 0.02, ROD, PUTS, 8); b.kupol(0.022, s * 0.1, 0.2, 0.02, LJ, PUTS, { h: 1.3, lok: 0.18, n: 10 }); }
      b.lada(0.21, 0.014, 0.08, 0, 0.17, 0, LJ, PUTS, 0.003);
    });
    for (const [x, z] of [[-0.2, 0.2], [-0.08, 0.21], [0.08, 0.21], [0.2, 0.2], [-0.2, -0.2], [-0.04, -0.23], [0.14, -0.22], [0.52, 0.22], [-0.5, -0.24]]) sten(b, 0.06, 0.05, 0.06, x, 0.012, z, 0x586b35, { kant: 0.85, ojamn: 0.35, fro: x * 17 + z, nu: 9, nv: 5, yta: PUTS });
    b.klar(fig, 0.5);
  },

  // Chehel Sotoun: en safavidisk paviljong med tjugo smala träpelare vid ingången, som tillsammans med spegelbilden i bassängen blir fyrtio.
  // Bakom en sal med en stor spetsbågig nisch. Takets form, väggarnas färger, trädgårdens träd och bassängens mått är valda
  'columned-pool-pavilion'(fig) {
    const b = new Bygge(), TRAF = 0x8a6140, VAGG = 0xd7c29a, TAKF = 0xa88a62, GULD = 0xb08c4a, MORKT = 0x4a3526, SPEGEL = 0x7e9398;
    b.lada(1.02, 0.03, 0.5, 0, 0, -0.18, 0xbcae92, KVADER, 0.006);
    // Salen bakom, med nisch i mitten och två rader fönster
    b.lada(0.82, 0.3, 0.22, 0, 0.03, -0.31, VAGG, PUTS, 0.006);
    b.lada(0.86, 0.022, 0.25, 0, 0.33, -0.31, TAKF, PUTS, 0.004);
    b.i(0, 0.03, -0.197, 0, () => {
      b.fonster(0, 0.002, 0.2, 0.25, { form: 'spets', farg: GULD, karm: 0.016, ut: 0.014, ruta: 0x9a7248 });
      b.fonster(0, 0.004, 0.09, 0.14, { form: 'spets', farg: VAGG, karm: 0.008, ut: 0.02, ruta: MORKT });
      for (const s of [-1, 1]) for (const [x, y] of [[0.19, 0.02], [0.19, 0.15], [0.32, 0.02], [0.32, 0.15]]) b.fonster(s * x, y, 0.08, 0.105, { form: 'spets', farg: GULD, karm: 0.007, ut: 0.009, ruta: 0x6c4e38 });
    });
    // Förhallen: tjugo smala pelare (tre rader om sex och två vid nischen) och ett platt tak med mönstrad kant
    const pelare = (x, z) => kolonn(b, x, 0.03, z, 0.31, 0.0095, TRAF, 'slat', 10, TRA);
    for (let i = 0; i < 6; i++) for (const z of [0.04, -0.05, -0.14]) pelare(-0.4 + i * 0.16, z);
    for (const s of [-1, 1]) pelare(s * 0.125, -0.185);
    b.lada(0.92, 0.035, 0.3, 0, 0.34, -0.06, TAKF, TRA, 0.004);
    b.lada(0.96, 0.012, 0.33, 0, 0.375, -0.06, GULD, PUTS, 0.003);
    for (let k = 0; k < 30; k++) b.lada(0.018, 0.018, 0.006, -0.44 + k * 0.0303, 0.348, 0.0925, k % 2 ? GULD : MORKT, PUTS, 0.001);
    for (let k = 0; k < 5; k++) b.lada(0.14, 0.004, 0.09, -0.32 + k * 0.16, 0.388, -0.06, k % 2 ? 0x8a7352 : 0x97805c, PUTS, 0);
    b.lada(0.46, 0.075, 0.2, 0, 0.387, -0.25, VAGG, PUTS, 0.006);
    b.lada(0.5, 0.014, 0.23, 0, 0.462, -0.25, TAKF, PUTS, 0.003);
    // Bassängen med spegelbilden av pelarna
    b.lada(0.5, 0.014, 0.52, 0, 0, 0.33, 0xc6b998, KVADER, 0.003);
    b.lada(0.44, 0.006, 0.46, 0, 0.012, 0.33, VATTEN, PUTS, 0.001);
    for (let i = 0; i < 6; i++) for (const [z, l] of [[0.14, 0.16], [0.17, 0.1]]) { const x = (-0.4 + i * 0.16) * 0.5 + (z - 0.15) * 0.15; b.fyr([x - 0.007, 0.0185, z + l], [x + 0.007, 0.0185, z + l], [x + 0.007, 0.0185, z], [x - 0.007, 0.0185, z], SPEGEL, PUTS); }
    for (const s of [-1, 1]) {
      b.lada(0.22, 0.012, 0.52, s * 0.4, 0, 0.33, 0x7b8149, PUTS, 0.002);
      for (let k = 0; k < 4; k++) b.stam(0.028, 0.004, 0.19 + 0.04 * slump(k, s), s * 0.38, 0.01, 0.12 + k * 0.14, 0x47603a, PUTS, 8);
      trad(b, s * 0.55, -0.22, 0.28, 0x55693c, s * 5);
    }
    b.klar(fig, 0.3);
  },

  // Masmakfortet: ett fort av lera och soltorkat tegel i najdisk stil, med koniska torn omkring 18 m höga i hörnen, tjocka murar och en stengrund.
  // Porten i västväggen (här fram) är 3,6 m hög med en liten dörr mitt i; ventilationshål i väggarna. Tinnarna och det inres hus är valda
  'mud-corner-fort'(fig) {
    const b = new Bygge(), LER = 0xc39a66, LJ = 0xd2ac77, MO = 0xab8454, GRUND = 0x9a8a6a, DORR = 0x6a4a2c;
    const H = 0.27, A = 0.38, T = 0.5;
    b.lada(A * 2 + 0.06, 0.035, A * 2 + 0.06, 0, 0, 0, GRUND, BERG, 0.008);
    for (const [p, q] of [[[-A, A], [A, A]], [[A, A], [A, -A]], [[A, -A], [-A, -A]], [[-A, -A], [-A, A]]]) {
      mur(b, p, q, H, 0.06, LER, PUTS, { y: 0.03 });
      strack(b, ...p, ...q, 0.03, l => {
        const n = Math.round(l / 0.052);
        for (let k = 1; k < n; k++) b.i(-l / 2 + k * l / n, H, 0, 0, () => { b.lada(0.03, 0.022, 0.03, 0, 0, 0.016, LER, PUTS, 0.003); b.lada(0.014, 0.016, 0.02, 0, 0.022, 0.016, LER, PUTS, 0.003); });
        for (let k = 0; k < 6; k++) for (const [y, f] of [[0.19, 0], [0.135, 0.5]]) { const x = -l * 0.34 + (k + f) * l * 0.12; b.lada(0.011, 0.014, 0.004, x, y, 0.029, MORK, PUTS, 0); }
      });
    }
    // Fyra koniska torn, högre än muren, med krön och hål
    for (const [x, z, h] of [[-A, A, T + 0.07], [A, A, T], [A, -A, T], [-A, -A, T]]) {
      b.svarv([[0.125, 0], [0.123, 0.045], [0.084, h * 0.84], [0.096, h * 0.86], [0.096, h * 0.94], [0.078, h * 0.94], [0.078, h * 0.92], [0, h * 0.92]], x, 0.012, z, [GRUND, LER, MO, LJ, LER, MO, MO], PUTS, { n: 30, plan: false });
      for (let k = 0; k < 14; k++) { const v = k / 14 * TV; b.i(x + Math.sin(v) * 0.087, 0.012 + h * 0.94, z + Math.cos(v) * 0.087, v, () => { b.lada(0.028, 0.024, 0.018, 0, 0, 0, LJ, PUTS, 0.003); b.lada(0.012, 0.018, 0.016, 0, 0.022, 0, LJ, PUTS, 0.003); }); }
      for (let k = 0; k < 8; k++) { const v = k / 8 * TV + 0.2, r = blanda(0.123, 0.084, 0.66); b.i(x + Math.sin(v) * r * 1.005, 0.012 + h * 0.6 + (k % 2) * 0.05, z + Math.cos(v) * r * 1.005, v, () => b.lada(0.012, 0.016, 0.01, 0, 0, -0.002, MORK, PUTS, 0)); }
    }
    // Porten med palmträsdörren och den lilla dörren mitt i
    b.i(0.02, 0.035, A + 0.032, 0, () => {
      b.lada(0.12, 0.125, 0.008, 0, 0, 0, MO, PUTS, 0.003);
      b.lada(0.075, 0.1, 0.006, 0, 0, 0.005, DORR, TRA, 0.002);
      b.lada(0.028, 0.04, 0.004, 0, 0.012, 0.009, MORK, TRA, 0.002);
      for (const y of [0.02, 0.06, 0.088]) for (const x of [-0.028, 0.028]) b.lada(0.008, 0.008, 0.004, x, y, 0.009, 0x8c7450, PLAT, 0);
    });
    // Innergården: rum runt om och ett hus mot norr
    for (const s of [-1, 1]) b.lada(0.16, 0.17, 0.52, s * 0.24, 0.03, -0.02, LJ, PUTS, 0.006);
    b.lada(0.32, 0.22, 0.18, 0, 0.03, -0.24, LJ, PUTS, 0.006);
    b.lada(0.32, 0.012, 0.18, 0, 0.032, 0.1, 0xb99868, PUTS, 0.002);
    b.stam(0.035, 0.035, 0.035, 0.12, 0.04, 0.16, GRUND, KVADER, 12);
    palm(b, -0.58, 0.28, 0.2); palm(b, 0.58, 0.18, 0.17);
    b.klar(fig, 0.6);
  },

  // Brimstone Hill: en brant vulkanisk kulle med två toppar, 230 m hög, med huvudbyggnaderna högt upp, i huggen mörk sten (basalt) med ljus
  // kalksten kring hörn, dörrar och skyttegluggar. Överst citadellet Fort George, en polygonal befästning. Kullens form, husen och kanonerna valda
  'twin-peak-fort'(fig) {
    const b = new Bygge(), BASALT = 0x55524c, MORKB = 0x45423e, KALK = 0xcfc4a4, TAK = 0x6b5a4c, GRASM = 0x6f7b42, h1 = 0.42, h2 = 0.3;
    b.i(0, 0, 0, 0, () => {
    klippa(b, v => 0.46 * (1 + 0.08 * Math.sin(v * 3 + 1) + 0.04 * Math.sin(v * 8)), h1, 0x687240, { brant: 0.35, fro: 13, nu: 56, nv: 10, ojamn: 0.06, x: -0.16, z: 0.02 });
    klippa(b, v => 0.34 * (1 + 0.08 * Math.sin(v * 4) + 0.04 * Math.sin(v * 9)), h2, 0x66703e, { brant: 0.3, fro: 4, nu: 48, nv: 8, ojamn: 0.05, x: 0.42, z: -0.08 });
    // Citadellet: polygonal mur av basalt med ljusa hörnstenar, skyttegluggar och kanoner
    b.i(-0.14, h1 - 0.015, 0, 0, () => b.i(0.14, 0.015 - h1, 0, 0, () => { // citadellet förstorat kring sin mitt
    const plan = [[-0.36, 0.17], [-0.12, 0.24], [0.09, 0.14], [0.08, -0.13], [-0.14, -0.22], [-0.38, -0.12]];
    plan.forEach((p, k) => {
      const q = plan[(k + 1) % plan.length];
      mur(b, p, q, 0.12, 0.042, BASALT, KVADER, { y: h1 - 0.015 });
      strack(b, ...p, ...q, h1 - 0.015, l => {
        b.lada(l, 0.012, 0.05, 0, 0.118, 0, KALK, KVADER, 0.003);
        const n = Math.max(2, Math.round(l / 0.085));
        for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * l / n; b.lada(0.03, 0.028, 0.046, x, 0.075, 0, KALK, PUTS, 0.002); b.lada(0.018, 0.018, 0.049, x, 0.08, 0, MORK, PUTS, 0); b.stang([x, 0.089, 0.008], [x, 0.089, 0.052], 0.007, 0x2f2d2a, PUTS, 8); }
      });
      b.i(p[0], h1 - 0.015, p[1], Math.atan2(p[0] + 0.14, p[1]), () => b.lada(0.034, 0.135, 0.034, 0, 0, 0, KALK, KVADER, 0.004));
    });
    b.prisma(plan.map(([x, z]) => [x, z]), 0.07, h1 - 0.015, 0x77805a, PUTS);
    b.gavelhus(0.19, 0.06, 0.09, 0.045, -0.15, h1 + 0.05, -0.07, MORKB, KVADER, TAK, PANNOR, 0.008);
    b.lada(0.08, 0.075, 0.11, -0.28, h1 + 0.05, 0.03, BASALT, KVADER, 0.004);
    b.i(-0.15, h1 + 0.05, -0.024, 0, () => b.rad(3, 0.13, x => b.fonster(x, 0.012, 0.022, 0.036, { form: 'rund', farg: KALK, karm: 0.005, ruta: MORK })));
    }), 1.18);
    // En lägre bastion i sluttningen framför och rester av hus på den andra toppen
    const nedre = [[-0.5, 0.2], [-0.36, 0.38], [-0.12, 0.42], [0.06, 0.34]];
    for (let k = 0; k < nedre.length - 1; k++) mur(b, nedre[k], nedre[k + 1], 0.13, 0.05, MORKB, KVADER, { y: 0.1, tinn: 0.018, tfarg: KALK });
    for (const [x, z, w] of [[0.38, -0.08, 0.17], [0.5, 0.03, 0.09]]) {
      for (const [dx, dz, lw, ld, hh] of [[0, -0.045, w, 0.018, 0.075], [0, 0.045, w, 0.018, 0.04], [-w / 2, 0, 0.018, 0.09, 0.06], [w / 2, 0, 0.018, 0.09, 0.085]]) b.lada(lw, hh, ld, x + dx, h2 - 0.015, z + dz, BASALT, KVADER, 0.003);
    }
    // Vägen upp och buskarna på sluttningen
    for (let k = 0; k < 16; k++) { const t = k / 15, x = 0.5 - t * 0.5, z = 0.38 - 0.1 * Math.sin(t * PI); b.lada(0.055, 0.014, 0.045, x, 0.02 + t * 0.17, z - t * 0.04, 0xa09678, PUTS, 0.003); }
    for (let k = 0; k < 18; k++) {
      const a = k / 18 * TV, r = 0.43 + 0.05 * slump(k, 9);
      sten(b, 0.07, 0.06, 0.07, -0.16 + Math.sin(a) * r, 0.01 + 0.04 * slump(k, 2), 0.02 + Math.cos(a) * r, k % 2 ? GRASM : 0x566834, { kant: 0.9, ojamn: 0.4, fro: k, nu: 8, nv: 4, yta: PUTS });
    }
    }, 0.92);
    b.klar(fig, 0.45);
  },

  // Xochicalco: en utjämnad kulle med långa terrasser och stödmurar, trappor, plattformar med stegpyramider och bollplaner på toppen; nederst murar
  // med försvarade ingångar. Terrassernas antal, husen och bollplanens plats är valda. Den befjädrade ormens tempel har en egen figur och ritas enkelt
  'terraced-hill-city'(fig) {
    const b = new Bygge(), STEN = 0xb3a284, MO = 0x978668, LJ = 0xc4b494, GRASM = 0x737b44;
    const terrass = (rx, rz, y, h, fro) => {
      b.svarv([[1.04, 0], [1.0, h], [0.0, h]], 0, y, 0, STEN, KVADER, { n: 40, plan: false, skala: [rx, rz] });
      b.svarv([[0.985, 0], [0.9, 0.003], [0, 0.003]], 0, y + h, 0, fro % 2 ? GRASM : 0x808650, PUTS, { n: 40, plan: false, skala: [rx, rz] });
    };
    // Muren kring den lägre delen med en port
    for (let k = 0; k < 40; k++) {
      const a0 = k / 40 * TV, a1 = (k + 1) / 40 * TV, P = a => [Math.sin(a) * 0.72, Math.cos(a) * 0.55];
      if (k === 0 || k === 39) continue;
      mur(b, P(a0), P(a1), 0.07, 0.03, MO, KVADER, { lopp: 0.004 });
    }
    for (const s of [-1, 1]) b.lada(0.06, 0.11, 0.06, s * 0.12, 0, 0.545, LJ, KVADER, 0.006);
    terrass(0.64, 0.48, 0, 0.055, 1);
    terrass(0.54, 0.4, 0.055, 0.065, 2);
    terrass(0.44, 0.32, 0.12, 0.065, 3);
    const Y = 0.188;
    // Trappan upp genom terrasserna
    for (let k = 0; k < 14; k++) b.lada(0.1, 0.014 * (k + 1), 0.022, 0, 0, 0.53 - k * 0.018, k % 2 ? LJ : STEN, KVADER, 0.002);
    const pyramid = (x, z, w, d, steg, sh, topp = true) => {
      for (let k = 0; k < steg; k++) {
        const s = 1 - k * 0.2, y = Y + k * sh;
        b.lada(w * s, sh * 0.8, d * s, x, y, z, STEN, KVADER, 0.008);
        b.lada(w * s * 1.04, sh * 0.22, d * s * 1.04, x, y + sh * 0.78, z, LJ, PUTS, 0.002);
      }
      const y = Y + steg * sh, s = 1 - steg * 0.2;
      for (let k = 0; k < steg * 3; k++) b.lada(w * 0.24, sh / 3 * (k + 1), d * 0.08, x, Y, z + d / 2 + d * 0.06 - k * d * 0.4 * 0.2 / 3, k % 2 ? LJ : MO, KVADER, 0.001);
      if (topp) {
        b.lada(w * s * 0.8, sh * 1.3, d * s * 0.7, x, y, z - d * 0.04, MO, KVADER, 0.004);
        b.lada(w * s * 0.9, sh * 0.35, d * s * 0.8, x, y + sh * 1.3, z - d * 0.04, LJ, PUTS, 0.004);
        b.i(x, y, z - d * 0.04 + d * s * 0.351, 0, () => b.fonster(0, 0.002, w * s * 0.2, sh, { form: 'rak', farg: LJ, karm: 0.005, ruta: MORK }));
      }
    };
    pyramid(-0.1, -0.1, 0.19, 0.17, 3, 0.04);
    pyramid(0.17, -0.06, 0.13, 0.12, 2, 0.035);
    pyramid(0.02, -0.22, 0.11, 0.09, 2, 0.03, false);
    // En bollplan: två lutande vallar
    for (const s of [-1, 1]) {
      b.prisma([[-0.305, 0.04 + s * 0.032], [-0.145, 0.04 + s * 0.032], [-0.145, 0.04 + s * 0.064], [-0.305, 0.04 + s * 0.064]].sort(() => 0), 0.03, Y, LJ, KVADER);
      b.lada(0.16, 0.012, 0.03, -0.225, Y + 0.03, 0.04 + s * 0.052, MO, KVADER, 0.003);
    }
    b.lada(0.16, 0.004, 0.06, -0.225, Y, 0.04, 0xb59c74, PUTS, 0.001);
    // Raden av runda altare längs vägen, och långa hus (det så kallade palatset)
    for (let k = 0; k < 6; k++) b.stam(0.017, 0.015, 0.022, 0.08 + k * 0.05, Y, 0.12 - k * 0.004, MO, KVADER, 10);
    for (const [x, z, w] of [[0.24, 0.07, 0.14], [-0.28, -0.11, 0.1]]) b.lada(w, 0.035, 0.07, x, Y, z, LJ, PUTS, 0.004);
    for (const [x, z, t] of [[-0.74, -0.2, 0.14], [0.76, 0.1, 0.13], [-0.56, -0.5, 0.16], [0.5, -0.52, 0.12], [-0.78, 0.22, 0.11], [0.62, 0.42, 0.14]]) trad(b, x, z, t, 0x6a7440, x * 11 + z);
    for (let k = 0; k < 16; k++) { const a = k / 16 * TV + 0.3; sten(b, 0.05, 0.035, 0.05, Math.sin(a) * 0.59, 0.045, Math.cos(a) * 0.44, 0x646f38, { kant: 0.9, ojamn: 0.4, fro: k + 2, nu: 7, nv: 4, yta: PUTS }); }
    b.klar(fig, 0.5);
  },

  // El Badi, som det ser ut i dag: en ruin med tjocka murar av stampad jord kring en stor rektangulär gård (135 × 110 m) med en bassäng på
  // 90 × 22 m i mitten och fyra nedsänkta trädgårdar; en rest av den västra paviljongen. Marmorn och kupolerna är borta. Murarnas brott är valda
  'sunken-garden-ruin'(fig) {
    const b = new Bygge(), LER = 0xb98763, MO = 0x9e6f4e, LJ = 0xc99a74, STEN = 0xc2ad92, GRON = 0x52693a, X = 0.62, Z = 0.505;
    // Gården som plattform, så att trädgårdarna kan ligga lägre
    const y0 = 0.05, x = [-X, -0.5, -0.07, 0.07, 0.5, X], z = [-Z, -0.4, -0.13, 0.13, 0.4, Z];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const w = x[i + 1] - x[i], d = z[j + 1] - z[j], cx = (x[i] + x[i + 1]) / 2, cz = (z[j] + z[j + 1]) / 2;
      const tradgard = (i === 1 || i === 3) && (j === 1 || j === 3), bassang = (i >= 1 && i <= 3) && j === 2;
      if (tradgard) { b.lada(w, 0.006, d, cx, 0, cz, 0x8b6a4a, PUTS, 0.001); for (let q = 0; q < 12; q++) sten(b, 0.075, 0.035, 0.05, cx - w / 2 + 0.07 + (q % 4) * (w - 0.14) / 3, 0.006, cz - d / 2 + 0.05 + Math.floor(q / 4) * (d - 0.1) / 2, q % 2 ? GRON : 0x657a40, { kant: 0.85, ojamn: 0.4, fro: q + i * 7 + j, nu: 7, nv: 4, yta: PUTS }); } else if (bassang) { if (i === 1) { b.lada(x[4] - x[1] - 0.05, 0.02, d - 0.03, (x[1] + x[4]) / 2, 0.012, 0, VATTEN, PUTS, 0.001); b.lada(x[4] - x[1], 0.012, d, (x[1] + x[4]) / 2, 0, 0, STEN, KVADER, 0.001); for (const s of [-1, 1]) { b.lada(x[4] - x[1], y0 * 0.8, 0.018, (x[1] + x[4]) / 2, 0, s * (d / 2 - 0.009), STEN, KVADER, 0.002); b.lada(0.018, y0 * 0.8, d, s * (x[4] - 0.009), 0, 0, STEN, KVADER, 0.002); } } } else b.lada(w, y0, d, cx, 0, cz, (i + j) % 2 ? STEN : 0xb7a186, KVADER, 0.002);
    }
    // Ruinmurarna: taggiga krön och hål efter byggställningar
    const ruin = (p, q, h, fro, t = 0.07) => strack(b, ...p, ...q, 0, l => {
      const n = Math.max(1, Math.round(l / 0.07));
      for (let k = 0; k < n; k++) {
        const hk = h * (0.62 + 0.6 * slump(k, fro));
        b.lada(l / n + 0.004, hk, t, -l / 2 + (k + 0.5) * l / n, 0, 0, k % 3 ? LER : LJ, PUTS, 0.005);
        for (const s of [-1, 1]) for (let r = 0; r < 3; r++) if ((k + r) % 2 === 0 && r * 0.045 + 0.08 < hk) b.lada(0.012, 0.012, 0.003, -l / 2 + (k + 0.5) * l / n, 0.065 + r * 0.045, s * t / 2, MORK, PUTS, 0);
      }
    });
    ruin([-X, -Z], [X, -Z], 0.17, 3);
    ruin([-X, -Z], [-X, -0.15], 0.18, 5); ruin([-X, 0.15], [-X, Z], 0.14, 7);
    ruin([X, -Z], [X, -0.14], 0.17, 9); ruin([X, 0.14], [X, Z], 0.12, 11);
    ruin([-X, Z], [-0.18, Z], 0.09, 13, 0.05); ruin([0.18, Z], [X, Z], 0.08, 15, 0.05);
    // Den västra paviljongens rest: en hög port med valv
    b.i(-X, 0, 0, PI / 2, () => {
      const hal = [[-0.052, y0]];
      for (let k = 0; k <= 10; k++) { const a = PI - k / 10 * PI; hal.push([Math.cos(a) * 0.052, 0.15 + Math.sin(a) * 0.058]); }
      hal.push([0.052, y0]);
      b.skiva([[-0.16, 0], [0.16, 0], [0.155, 0.33], [-0.155, 0.33]], 0.09, -0.045, LER, PUTS, [hal]);
      b.lada(0.11, 0.2, 0.008, 0, y0, -0.03, 0x5a3f2e, PUTS, 0);
      for (let k = 0; k < 6; k++) b.lada(0.04, 0.02 + 0.025 * slump(k, 21), 0.09, -0.135 + k * 0.054, 0.328, 0, LER, PUTS, 0.004);
      for (const s of [-1, 1]) for (const px of [0.085, 0.125]) for (let r = 0; r < 5; r++) b.lada(0.012, 0.012, 0.094, s * px, 0.09 + r * 0.048, 0, MORK, PUTS, 0);
    });
    // Den östra paviljongen, bara fundament och pelarstumpar
    for (const pz of [-0.1, -0.034, 0.034, 0.1]) b.stam(0.012, 0.012, 0.05 + 0.04 * slump(pz * 90, 2), X - 0.07, y0, pz, 0xd6cbb6, PUTS, 10);
    palm(b, X - 0.06, -0.38, 0.34); palm(b, -X + 0.12, 0.4, 0.22);
    b.klar(fig, 0.45);
  },
};
