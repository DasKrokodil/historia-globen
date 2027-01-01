// 3D-figurer (#5654): omgång 4 av utökningen, byggnader och monument som saknar bild. Regler som i js/figurer-utokning-3.js: +y upp, +z fram,
// marken i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Byggnaderna visas som i den öppnade
// källan: utan människor och gudabilder, och det som är valt eller förlorat sägs i händelsens figureNote. Källa och val per figur:
// docs/beslut/2027-01-01-figurer-omgang-4.md. Materialen och skuggorna kommer ur js/figurer-murverk.js.
import { THREE } from './globe.js';
import { Bygge, PUTS, KVADER, TEGEL, PANNOR, TRA, BERG, MORK } from './figurer-murverk.js';
import { klippa, skal, sten } from './figurer-byggdelar.js';
import { brus3 } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2;
const slump = (a, b = 0) => brus3(a * 7.31 + 0.5, b * 3.17 + 0.5);
const blanda = (a, b, t) => a + (b - a) * t;

/** En yta på en lutande vägg: sidan k av fyra (0 = fram), med halva bredden fot vid marken och topp vid höjden h. Punkten (x, y) förs ut med ut. */
const vagg = (k, fot, topp, h) => (x, y, ut = 0) => {
  const z = blanda(fot, topp, y / h) + ut, a = k * PI / 2, c = Math.cos(a), s = Math.sin(a);
  return [x * c + z * s, y, -x * s + z * c];
};
/** En fylld kontur [x, y]... på en vägg (vagg), lyft ut från ytan. */
function pa(b, P, kontur, ut, farg, yta = PUTS) {
  const t = THREE.ShapeUtils.triangulateShape(kontur.map(([x, y]) => new THREE.Vector2(x, y)), []);
  const medurs = THREE.ShapeUtils.isClockWise(kontur.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [a, c, e] of t) {
    const [p, q, r] = (medurs ? [a, e, c] : [a, c, e]).map(i => P(kontur[i][0], kontur[i][1], ut));
    b.tri(p, q, r, farg, yta);
  }
}
/** Spetsbågig öppning med foten i (x, y), som kontur. */
const spetsbage = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h * 0.66], [x + w * 0.3, y + h * 0.86], [x, y + h], [x - w * 0.3, y + h * 0.86], [x - w / 2, y + h * 0.66]];
const ruta = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];

/** Ett litet träd: stam och rundad krona. */
function trad(b, x, z, h, farg, fro = 1) {
  b.stam(h * 0.05, h * 0.035, h * 0.55, x, 0, z, 0x6a5440, TRA, 6);
  sten(b, h * 0.65, h * 0.5, h * 0.65, x, h * 0.48, z, farg, { kant: 0.9, ojamn: 0.5, fro, nu: 8, nv: 5, yta: PUTS });
}

export const utokning4 = {
  // Samanidernas mausoleum: kubformad tegelbyggnad, 9,4 m i sida, med väggar som lutar inåt, portar med spetsbågar på alla fyra sidor, pelare i
  // hörnen, en rad små bågöppningar under taklisten, en stor kupol (7 m) och fyra små. Mönstret i teglet är förenklat till rutor
  'brick-cube-mausoleum'(fig) {
    const b = new Bygge(), S = 0.085, TEG = 0xc0a67d, LJ = 0xd2bd95, MO = 0xa58c66, SKUGGA = 0x4d3f2e;
    const fot = 9.4 * S / 2, topp = fot * 0.93, H = fot * 1.9;
    b.lada(fot * 2 + 0.07, 0.035, fot * 2 + 0.07, 0, 0, 0, MO, KVADER, 0.006);
    for (let k = 0; k < 4; k++) {
      const P = vagg(k, fot, topp, H);
      b.fyr(P(-fot, 0), P(fot, 0), P(topp, H), P(-topp, H), TEG, TEGEL);
      // Tegelmönstret: rutor i två toner, i band
      for (let r = 0; r < 14; r++) for (let q = 0; q < 14; q++) {
        const x = -0.335 + q * 0.0516, y = 0.06 + r * 0.037;
        if ((r + q) % 2 || (Math.abs(x) < 0.17 && y < 0.5)) continue;
        pa(b, P, [[x - 0.018, y], [x, y - 0.016], [x + 0.018, y], [x, y + 0.016]], 0.002, r % 4 < 2 ? LJ : MO);
      }
      // Porten: rektangulär ram, spetsbåge och djup nisch
      pa(b, P, ruta(0, 0.035, 0.33, 0.47), 0.005, LJ, TEGEL);
      pa(b, P, ruta(0, 0.045, 0.28, 0.43), 0.006, MO);
      pa(b, P, spetsbage(0, 0.035, 0.23, 0.39), 0.008, SKUGGA);
      pa(b, P, spetsbage(0, 0.035, 0.12, 0.23), 0.0095, MORK);
      // Galleriet: små spetsbågar under taklisten
      pa(b, P, ruta(0, H - 0.17, topp * 1.86, 0.135), 0.004, LJ, TEGEL);
      for (let q = 0; q < 10; q++) pa(b, P, spetsbage((q - 4.5) * 0.066, H - 0.155, 0.042, 0.1), 0.0065, q % 2 ? MORK : SKUGGA);
    }
    b.runt(4, () => b.i(0, 0, 0, PI / 4, () => b.svarv([[0.052, 0], [0.047, H * 0.9], [0.056, H * 0.93], [0.05, H]], 0, 0.02, fot * Math.SQRT2 - 0.018, TEG, TEGEL, { n: 14, plan: false })));
    b.lada(topp * 2 + 0.05, 0.035, topp * 2 + 0.05, 0, H, 0, MO, KVADER, 0.008);
    b.lada(topp * 2 + 0.02, 0.02, topp * 2 + 0.02, 0, H + 0.035, 0, LJ, TEGEL, 0.004);
    const y = H + 0.055, R = 7 * S / 2;
    b.svarv([[R * 1.03, 0], [R * 1.03, 0.03], [R, 0.034]], 0, y, 0, TEG, TEGEL, { n: 40, plan: false });
    b.kupol(R, 0, y + 0.034, 0, TEG, TEGEL, { h: 0.88, n: 40 });
    b.stam(0.012, 0.008, 0.04, 0, y + 0.03 + R * 0.88, 0, MO, PUTS, 8);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (topp - 0.04), z = sz * (topp - 0.04);
      b.stam(0.048, 0.046, 0.045, x, y, z, TEG, TEGEL, 12);
      b.kupol(0.046, x, y + 0.045, z, TEG, TEGEL, { h: 1.1, n: 16 });
    }
    b.klar(fig, 0.5);
  },

  // Jungfrutornet i Baku: runt stentorn, 29,5 m högt och 16,5 m i diameter vid foten, med utskjutande band av sten och ett stort, näbbformat
  // stödblock på ena sidan som når ända upp. Bandens antal och det yttre fallet i blocket är förenklade
  'buttressed-round-tower'(fig) {
    const b = new Bygge(), STEN = 0xb59c74, LJ = 0xc7b08a, MO = 0x9c855f, H = 1.25, R = 16.5 / 29.5 * H / 2 * 0.98, Rt = R * 0.9;
    const prof = [[R * 1.06, 0], [R, 0.06]];
    for (let k = 1; k <= 24; k++) {
      const y0 = 0.06 + (H - 0.12) * (k - 1) / 24, y1 = 0.06 + (H - 0.12) * k / 24, r = blanda(R, Rt, k / 24);
      prof.push([blanda(R, Rt, (k - 1) / 24), y0 + 0.002], [r, y1 - 0.018], [r + 0.012, y1 - 0.014], [r + 0.012, y1 - 0.003], [r, y1]);
    }
    prof.push([Rt + 0.015, H - 0.05], [Rt + 0.015, H], [Rt - 0.03, H], [Rt - 0.03, H - 0.02], [0, H - 0.02]);
    b.svarv(prof, 0, 0, 0, STEN, KVADER, { n: 44, plan: false });
    // Stödblocket: en näbb mot +x med insvängda sidor och rundad spets, med samma stenband som tornet och något högre
    const T = H * 1.12, N = 26, plan = [[0.1, -0.2], [0.27, -0.125], [0.4, -0.088], [0.5, -0.082], [0.555, -0.062], [0.578, -0.03], [0.585, 0], [0.578, 0.03], [0.555, 0.062], [0.5, 0.082], [0.4, 0.088], [0.27, 0.125], [0.1, 0.2]];
    const kil = (y, t, ut = 0) => {
      const [x, z] = plan[t], s = 1 - y / T * 0.1;
      return [x * s + ut * (x > 0.52 ? 1 : 0.3), y, z * s + ut * Math.sign(z)];
    };
    for (let k = 0; k < N; k++) {
      const y0 = T * k / N, y1 = T * (k + 1) / N;
      for (let t = 0; t < plan.length - 1; t++) {
        b.fyr(kil(y0, t + 1), kil(y0, t), kil(y1 - 0.018, t), kil(y1 - 0.018, t + 1), STEN, KVADER);
        b.fyr(kil(y1 - 0.018, t + 1), kil(y1 - 0.018, t), kil(y1 - 0.012, t, 0.01), kil(y1 - 0.012, t + 1, 0.01), LJ, PUTS);
        b.fyr(kil(y1 - 0.012, t + 1, 0.01), kil(y1 - 0.012, t, 0.01), kil(y1, t), kil(y1, t + 1), MO, PUTS);
      }
    }
    for (let t = 1; t < plan.length - 1; t++) b.tri(kil(T, 0), kil(T, t + 1), kil(T, t), LJ, KVADER);
    for (const [y, v] of [[0.35, 2.4], [0.6, 2.9], [0.86, 2.2], [1.02, 3.3]]) b.i(0, y, 0, v, () => b.lada(0.028, 0.06, 0.02, 0, 0, blanda(R, Rt, y / H) - 0.004, MORK, PUTS, 0.002));
    b.i(0, 0, 0, 0.75, () => { b.fonster(0, 0.02, 0.09, 0.15, { form: 'rund', farg: LJ, karm: 0.012, ut: 0.014 }); });
    b.klar(fig, -0.65);
  },

  // Shibam: höga hus av lertegel, 5–11 våningar enligt källan, tätt ihop bakom en mur på en låg höjd; övre våningarna ofta vitmenade, få och små
  // fönster nertill. Antalet hus och deras placering är valda
  'mud-tower-houses'(fig) {
    const b = new Bygge(), LER = [0xb99a72, 0xa98963, 0xc4a77e, 0x9f7f5b], VIT = 0xdfd6c2, TRAF = 0x5a4030;
    klippa(b, v => 0.62 * (1 + 0.04 * Math.sin(v * 5)), 0.05, 0xa98f6a, { brant: 0.75, fro: 5, nu: 48, nv: 5, ojamn: 0.03 });
    const hus = (x, z, w, d, vaningar, f, vit) => {
      const vh = 0.05, h = vaningar * vh, smal = 0.93, wt = w * smal, dt = d * smal, y = 0.048;
      const ring = (ww, dd, yy) => [[x - ww / 2, yy, z + dd / 2], [x + ww / 2, yy, z + dd / 2], [x + ww / 2, yy, z - dd / 2], [x - ww / 2, yy, z - dd / 2]];
      const vitFran = vit ? 0.62 : 0.93;
      const A = ring(w, d, y), M = ring(blanda(w, wt, vitFran), blanda(d, dt, vitFran), y + h * vitFran), C = ring(wt, dt, y + h);
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        b.fyr(A[k], A[n], M[n], M[k], f, PUTS);
        b.fyr(M[k], M[n], C[n], C[k], VIT, PUTS);
      }
      b.fyr(C[0], C[1], C[2], C[3], 0xd0c5ad, PUTS);
      b.lada(wt * 1.04, 0.012, dt * 1.04, x, y + h - 0.004, z, VIT, PUTS, 0.003);
      for (let k = 0; k < 4; k++) {
        const br = k % 2 ? d : w, dj = (k % 2 ? w : d) / 2, n = Math.max(2, Math.round(br / 0.046));
        b.i(x, y, z, k * PI / 2, () => {
          for (let v = 1; v < vaningar; v++) for (let q = 0; q < n; q++) {
            if (v < 2 && q % 2) continue;
            const s = 1 - (1 - smal) * (v / vaningar), px = (q - (n - 1) / 2) * br / (n + 0.3) * s, pz = dj * s + 0.0016, yy = v * vh + 0.012;
            const bw = v < 2 ? 0.008 : 0.013, bh = v < 2 ? 0.014 : 0.025;
            b.fyr([px - bw / 2, yy, pz], [px + bw / 2, yy, pz], [px + bw / 2, yy + bh, pz], [px - bw / 2, yy + bh, pz], v >= vaningar * vitFran ? 0x8d7c64 : TRAF, PUTS);
          }
        });
      }
    };
    const plats = [[-0.36, -0.22, 7], [-0.17, -0.25, 9], [0.03, -0.24, 8], [0.24, -0.23, 10], [0.41, -0.14, 6], [-0.42, -0.03, 6], [-0.24, -0.04, 8], [-0.04, -0.05, 11], [0.17, -0.03, 7], [0.36, 0.06, 9], [-0.35, 0.18, 9], [-0.15, 0.16, 6], [0.04, 0.17, 7], [0.22, 0.19, 8], [-0.23, 0.33, 5], [0.08, 0.35, 5], [0.28, 0.33, 6]];
    plats.forEach(([x, z, v], i) => hus(x, z, 0.14 + 0.03 * slump(i, 1), 0.13 + 0.03 * slump(i, 2), v, LER[i % 4], i % 3 !== 1));
    // Muren runt staden
    const m = [[-0.53, -0.3], [-0.25, -0.38], [0.25, -0.37], [0.52, -0.22], [0.53, 0.22], [0.36, 0.44], [-0.28, 0.45], [-0.52, 0.22]];
    m.forEach(([x, z], k) => {
      const [x2, z2] = m[(k + 1) % m.length], l = Math.hypot(x2 - x, z2 - z);
      b.i((x + x2) / 2, 0.035, (z + z2) / 2, Math.atan2(-(z2 - z), x2 - x), () => { b.lada(l + 0.015, 0.065, 0.024, 0, 0, 0, 0xab8c66, PUTS, 0.005); for (let q = 0; q < l / 0.05; q++) b.lada(0.022, 0.014, 0.024, -l / 2 + 0.025 + q * 0.05, 0.065, 0, 0xab8c66, PUTS, 0.004); });
    });
    b.klar(fig, 0.45);
  },

  // Khami: terrasser med stödmurar av torrmurad sten som lutar inåt, dekorerade med schackrutmönster i band; en av dem 6 m hög och 68 m lång. Här
  // fyra terrasser i en båge med en trappa och ett stort stenblock. Hyddorna av lera ritas inte, eftersom ingen källa beskriver dem
  'patterned-terraces'(fig) {
    const b = new Bygge(), STEN = [0xc09a6e, 0xb08a62, 0xc9a67a, 0xa98159], MORKT = 0x4c3d2e, JORD = 0x8c7654, GRAS = 0x7d7a4a;
    const terrass = (R, y, h, rader, mitt, halv, lut, monster) => {
      const radh = h / rader, cz = -0.28, P = (a, r, yy) => [Math.sin(mitt + a) * r, yy, cz + Math.cos(mitt + a) * r * 0.78];
      const radie = yy => R - lut * (yy - y) / h;
      const N = Math.round(R * halv * 2 / 0.036);
      for (let r = 0; r < rader; r++) {
        const y0 = y + r * radh, y1 = y0 + radh, sk = (r % 2) * 0.5;
        const rut = monster.includes(r);
        for (let q = 0; q < N; q++) {
          const a0 = -halv + (q + sk) * 2 * halv / N, a1 = Math.min(halv, a0 + 2 * halv / N);
          if (a0 >= halv) continue;
          const f = STEN[Math.floor(slump(q + R * 40, r) * 9) % 4], ut = 0.004 * slump(q * 3, r * 5 + R);
          const hal = rut && (q + r) % 2 === 0;
          const r0 = radie(y0) + ut - (hal ? 0.018 : 0), r1 = radie(y1) + ut - (hal ? 0.018 : 0), g = (a1 - a0) * 0.07;
          b.fyr(P(a0 + g, r0, y0 + radh * 0.08), P(a1 - g, r0, y0 + radh * 0.08), P(a1 - g, r1, y1 - radh * 0.04), P(a0 + g, r1, y1 - radh * 0.04), hal ? MORKT : f, KVADER);
        }
      }
      // Fogarna bakom stenarna och marken ovanpå terrassen
      const M = 40;
      for (let k = 0; k < M; k++) {
        const a = -halv + k * 2 * halv / M, c = a + 2 * halv / M;
        b.fyr(P(a, radie(y) - 0.02, y), P(c, radie(y) - 0.02, y), P(c, radie(y + h) - 0.02, y + h), P(a, radie(y + h) - 0.02, y + h), MORKT, PUTS);
        b.tri([0, y + h, cz], P(a, radie(y + h) + 0.003, y + h), P(c, radie(y + h) + 0.003, y + h), k % 3 ? JORD : GRAS, PUTS);
      }
      // Gavlarna i bågens ändar
      for (const s of [-1, 1]) {
        const a = s * halv, F = [[0, y, cz], P(a, radie(y) - 0.005, y), P(a, radie(y + h) - 0.005, y + h), [0, y + h, cz]];
        if (s > 0) b.fyr(F[0], F[1], F[2], F[3], 0x9b7c58, KVADER); else b.fyr(F[1], F[0], F[3], F[2], 0x9b7c58, KVADER);
      }
    };
    terrass(0.72, 0, 0.13, 7, 0, 1.08, 0.03, [3, 4, 5]);
    terrass(0.6, 0.13, 0.11, 6, -0.04, 1.02, 0.026, [2, 3]);
    terrass(0.47, 0.24, 0.1, 5, 0.03, 0.98, 0.024, [2, 3]);
    terrass(0.33, 0.34, 0.085, 4, -0.02, 0.92, 0.02, [1, 2]);
    // Trappan upp genom terrasserna och ett stort stenblock
    for (let k = 0; k < 16; k++) b.lada(0.085, 0.027, 0.05, -0.31, k * 0.025, 0.2 - k * 0.021, k % 2 ? 0x9d8564 : 0xae9672, KVADER, 0.004);
    sten(b, 0.24, 0.2, 0.2, 0.47, 0.06, -0.03, 0xb1a189, { fro: 7, kant: 0.9, ojamn: 0.16, nu: 18, nv: 10 });
    sten(b, 0.12, 0.11, 0.1, 0.59, 0.0, 0.09, 0x9d8f7a, { fro: 2, kant: 0.85, ojamn: 0.2, nu: 12, nv: 7 });
    b.klar(fig, 0.4);
  },

  // Loropéni: en nästan kvadratisk mur av lateritsten, omkring 105 m i sida, 6 m hög och 1,4 m tjock vid foten, med rundade hörn, en skiljevägg
  // omkring 30 m från södra muren och raserade partier. Ingen port är belagd. Murens höjd är överdriven, träden och de inre murarnas lägen valda
  'laterite-enclosure'(fig) {
    const b = new Bygge(), STEN = [0x8a5440, 0x77473a, 0x966248, 0x6a4133, 0xa0704f], JORD = 0xb5895f, S = 1.05 / 105, H = 0.165;
    const h = 52.5 * S, hr = 5 * S;
    const ras = t => { // t 0–1 runt muren: raserade partier
      const d = (a, w) => Math.max(0, 1 - Math.abs(((t - a + 1.5) % 1) - 0.5) / w);
      return Math.max(0.16, 1 - 0.8 * d(0.14, 0.045) - 0.75 * d(0.47, 0.03) - 0.6 * d(0.81, 0.05) - 0.14 * slump(Math.floor(t * 90), 3));
    };
    // Muren som väg runt kvadraten med rundade hörn, moturs från sydost (söder är +z)
    const vag = [];
    const hornpunkter = [[h - hr, h - hr, 0], [h - hr, -h + hr, PI / 2], [-h + hr, -h + hr, PI], [-h + hr, h - hr, -PI / 2]];
    for (const [cx, cz, a] of hornpunkter) for (let k = 0; k <= 5; k++) { const v = a + k / 5 * PI / 2; vag.push([cx + hr * Math.sin(v), cz + hr * Math.cos(v)]); }
    const punkter = [];
    for (let k = 0; k < vag.length; k++) {
      const [a, c] = [vag[k], vag[(k + 1) % vag.length]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 0.022));
      for (let q = 0; q < n; q++) punkter.push([blanda(a[0], c[0], q / n), blanda(a[1], c[1], q / n)]);
    }
    const mur = (p, hojd, tjock, sten3) => {
      const N = p.length - 1;
      for (let i = 0; i < N; i++) {
        const [a, c] = [p[i], p[i + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = (c[1] - a[1]) / l, nz = -(c[0] - a[0]) / l;
        const h0 = hojd(i), h1 = hojd(i + 1), t = tjock / 2, tt = tjock * 0.14;
        const P = (q, ut, y) => [q[0] + nx * ut, y, q[1] + nz * ut];
        for (const s of [1, -1]) {
          const F = [P(a, s * t, 0), P(c, s * t, 0), P(c, s * tt, h1), P(a, s * tt, h0)];
          if (s > 0) F.reverse();
          b.fyr(F[0], F[1], F[2], F[3], STEN[1], BERG);
          for (let r = 0; r < sten3; r++) { // stenarna i ytan
            const u = (r + 0.5) / sten3, q = [blanda(a[0], c[0], slump(i * 3 + r, s)), blanda(a[1], c[1], slump(i * 3 + r, s))];
            const yy = u * Math.min(h0, h1) * 0.88, w = blanda(t, tt, u) + 0.0035;
            sten(b, 0.022, 0.017, 0.012, q[0] + nx * s * w, yy, q[1] + nz * s * w, STEN[(i + r + (s > 0 ? 2 : 0)) % 5], { vrid: Math.atan2(nx, nz), fro: i + r * 9 + s, nu: 6, nv: 3, kant: 0.8, ojamn: 0.25 });
          }
        }
        b.fyr(P(a, tt, h0), P(c, tt, h1), P(c, -tt, h1), P(a, -tt, h0), JORD, PUTS);
        if (Math.abs(h1 - h0) > 0.02) b.tri(P(a, t, 0), P(a, -t, 0), P(a, 0, Math.min(h0, h1)), STEN[3], BERG);
      }
    };
    punkter.push(punkter[0]);
    mur(punkter, i => H * ras((i % (punkter.length - 1)) / (punkter.length - 1)), 0.044, 4);
    // Skiljeväggen 30 m från södra muren (söder = +z), med en öppning i mitten där muren rasat
    const zs = h - 30 * S, linje = (x0, x1, z0, z1, n) => Array.from({ length: n + 1 }, (_, k) => [blanda(x0, x1, k / n), blanda(z0, z1, k / n)]);
    mur(linje(-h, -0.07, zs, zs, 16), i => H * (0.82 - 0.1 * slump(i, 5)), 0.036, 3);
    mur(linje(0.07, h, zs, zs, 16), i => H * (0.82 - 0.1 * slump(i, 6)), 0.036, 3);
    // Låga murar inne i den större och den mindre delen
    for (const [x0, x1, z0, z1, hh] of [[-0.35, -0.35, -0.5, -0.2, 0.45], [-0.35, -0.1, -0.2, -0.2, 0.4], [-0.05, -0.05, -0.52, -0.38, 0.6], [0.18, 0.44, -0.33, -0.33, 0.35], [0.18, 0.18, -0.33, -0.12, 0.4], [-0.47, -0.2, 0.06, 0.06, 0.25], [0.1, 0.38, 0.38, 0.38, 0.45], [0.1, 0.1, 0.28, 0.5, 0.35]]) {
      const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.03);
      mur(linje(x0, x1, z0, z1, n), i => H * hh * (0.7 + 0.5 * slump(i, x0 * 9)), 0.024, 1);
    }
    for (const [x, z, t, f] of [[-0.18, -0.36, 0.34, 0x6f7a47], [0.3, -0.08, 0.28, 0x808452], [-0.3, 0.12, 0.22, 0x6f7a47], [0.33, 0.24, 0.3, 0x717c48], [-0.63, -0.2, 0.3, 0x7b824d], [0.62, 0.26, 0.25, 0x6f7a47]]) trad(b, x, z, t, f, x * 31 + z);
    b.klar(fig, 0.6);
  },

  // Underverkens hus (Beit al-Ajaib): 50 × 50 m, breda verandor i flera våningar på smala pelare av gjutjärn runt huset. Klocktornet byggdes 1897
  // och visas inte, och inte heller fyrtornet som stod framför. Takets räcke, fönstren och porten är förenklade
  'veranda-palace'(fig) {
    const b = new Bygge(), VIT = 0xdcd6c6, LJ = 0xe6e1d2, SKUGGA = 0x8f8878, JARN = 0xcfc9ba, TRAF = 0x6a4a32;
    const W = 1.0, IW = 0.72, h = 0.18, N = 3, H = N * h + 0.03;
    b.lada(W + 0.08, 0.03, W + 0.08, 0, 0, 0, 0xb8ae98, KVADER, 0.006);
    b.lada(IW, H, IW, 0, 0.03, 0, VIT, PUTS, 0.004);
    for (let v = 1; v <= N; v++) {
      const y = 0.03 + v * h;
      b.fritt(() => b.lada(W, 0.014, W, 0, y - 0.014, 0, LJ, PUTS, 0.002));
    }
    b.runt(4, () => {
      // Pelarna, räckena och fönstren på varje sida
      b.fritt(() => {
        for (let k = 0; k <= 10; k++) {
          const x = -W / 2 + 0.012 + k * (W - 0.024) / 10;
          b.stang([x, 0.03, W / 2 - 0.012], [x, 0.03 + N * h - 0.01, W / 2 - 0.012], 0.0062, JARN, PUTS, 8);
          for (let v = 0; v < N; v++) b.lada(0.022, 0.012, 0.016, x, 0.03 + (v + 1) * h - 0.028, W / 2 - 0.012, JARN, PUTS, 0.002);
        }
        for (let v = 1; v < N; v++) {
          const y = 0.03 + v * h;
          b.lada(W, 0.008, 0.01, 0, y + 0.048, W / 2 - 0.01, TRAF, TRA, 0.001);
          for (let q = 0; q < 40; q++) b.lada(0.005, 0.048, 0.005, -W / 2 + 0.018 + q * (W - 0.036) / 39, y, W / 2 - 0.01, TRAF, TRA, 0);
        }
      });
      b.i(0, 0.03, IW / 2 + 0.0006, 0, () => {
        for (let v = 0; v < N; v++) b.rad(7, IW * 0.86, (x, k) => {
          if (!v && k === 3) return;
          b.fonster(x, v * h + 0.018, 0.044, 0.118, { form: 'rund', farg: LJ, karm: 0.006, ruta: 0x5f4f3d, tvar: 2, post: 1 });
        });
        b.fonster(0, 0, 0.1, 0.165, { form: 'rund', farg: 0xa98f6a, karm: 0.016, ut: 0.012, ruta: TRAF, post: 1, yta: TRA });
      });
    });
    // Taket: en låg bröstvärn, ett överbyggt gårdsrum och räcke
    b.lada(IW + 0.06, 0.018, IW + 0.06, 0, 0.03 + H, 0, LJ, PUTS, 0.005);
    b.runt(4, () => b.fritt(() => { const y = 0.03 + N * h; b.lada(W, 0.007, 0.007, 0, y + 0.035, W / 2 - 0.006, SKUGGA, PUTS, 0); for (let q = 0; q < 22; q++) b.lada(0.007, 0.035, 0.007, -W / 2 + 0.01 + q * (W - 0.02) / 21, y, W / 2 - 0.006, SKUGGA, PUTS, 0); }));
    b.lada(0.34, 0.055, 0.34, 0, 0.048 + H, 0, VIT, PUTS, 0.004);
    b.svangtak(0.4, 0.4, 0.09, 0.08, 0, 0.1 + H, 0, 0x9a8a78, PANNOR, { svang: 0, lyft: 0, n: 6 });
    b.klar(fig, 0.5);
  },

  // Strandtemplet i Mamallapuram: två torn med pyramidform i tydliga våningar med utskjutande takfötter, åttkantiga kupoler med spira, och ett lågt
  // Vishnurum mellan dem på en plattform, omkring 15 m i fyrkant; det större tornet är 18 m. Skulpturer, tjurar och gudabilder utelämnas
  'shore-temple'(fig) {
    const b = new Bygge(), STEN = 0xae9370, LJ = 0xc2a985, MO = 0x947a5b, S = 1 / 18;
    b.lada(1.12, 0.035, 0.72, 0, 0, 0, 0x9d8a6b, KVADER, 0.007);
    b.lada(1.04, 0.035, 0.66, 0, 0.035, 0, STEN, KVADER, 0.004);
    b.lada(1.07, 0.014, 0.69, 0, 0.068, 0, LJ, PUTS, 0.004);
    const torn = (x, w, hojd, tiers) => {
      const y0 = 0.082, ch = hojd * 0.24, k = n => w * (1 - 0.68 * (n / tiers) ** 1.05);
      b.lada(w, ch, w, x, y0, 0, STEN, KVADER, 0.003);
      b.i(x, y0, 0, 0, () => b.runt(4, () => b.i(0, 0, w / 2, 0, () => {
        for (let q = 0; q < 4; q++) b.lada(0.016, ch, 0.012, -w / 2 + 0.02 + q * (w - 0.04) / 3, 0, 0, LJ, PUTS, 0.002);
        b.rad(3, w * 0.62, px => b.fonster(px, ch * 0.1, w * 0.1, ch * 0.7, { form: 'rak', farg: MO, karm: 0.006, ut: 0.006, ruta: 0x6e5a44 }));
      })));
      b.lada(w + 0.035, 0.014, w + 0.035, x, y0 + ch, 0, LJ, PUTS, 0.006);
      let y = y0 + ch + 0.014;
      const th = (hojd * 0.62) / tiers;
      for (let n = 0; n < tiers; n++) {
        const ww = k(n), lw = ww * 0.9;
        b.lada(lw, th * 0.72, lw, x, y, 0, STEN, PUTS, 0.002);
        b.lada(ww + 0.02, th * 0.14, ww + 0.02, x, y + th * 0.68, 0, LJ, PUTS, 0.004);
        // Små paviljonger på våningens kant
        b.i(x, y, 0, 0, () => b.runt(4, () => b.i(0, 0, lw / 2 + 0.004, 0, () => {
          const m = Math.max(2, 5 - n);
          b.rad(m, lw * 0.9, px => { b.lada(ww / (m * 1.9), th * 0.45, 0.018, px, 0, 0, LJ, PUTS, 0.002); b.svarv([[ww / (m * 3.4), 0], [ww / (m * 3.8), th * 0.2], [0, th * 0.34]], px, th * 0.45, 0, STEN, PUTS, { n: 8, plan: false }); });
        })));
        y += th;
      }
      const wt = k(tiers);
      b.svarv([[wt * 0.42, 0], [wt * 0.42, hojd * 0.035]], x, y, 0, MO, PUTS, { n: 8 });
      const yk = y + hojd * 0.035;
      b.svarv([[wt * 0.48, 0], [wt * 0.66, hojd * 0.016], [wt * 0.62, hojd * 0.045], [wt * 0.4, hojd * 0.072], [0, hojd * 0.085]], x, yk, 0, LJ, PUTS, { n: 8 });
      b.spira(x, yk + hojd * 0.075, 0, hojd * 0.09, 0x9a8260, hojd * 0.011);
    };
    torn(0.24, 0.43, 18 * S * 0.98, 4);
    torn(-0.32, 0.31, 18 * S * 0.66, 3);
    // Vishnurummet mellan tornen, vars torn saknas
    b.lada(0.2, 0.13, 0.22, -0.065, 0.082, 0, STEN, KVADER, 0.003);
    b.lada(0.23, 0.014, 0.25, -0.065, 0.212, 0, LJ, PUTS, 0.005);
    for (let q = 0; q < 4; q++) b.lada(0.032, 0.026, 0.026, -0.135 + q * 0.047, 0.226, 0.1, LJ, PUTS, 0.008);
    b.i(-0.065, 0.082, 0.111, 0, () => b.fonster(0, 0, 0.05, 0.09, { form: 'rak', farg: MO, karm: 0.008 }));
    // Låg mur runt
    for (const [x, z, w, d] of [[0, 0.46, 1.25, 0.035], [0, -0.46, 1.25, 0.035], [0.62, 0, 0.035, 0.92], [-0.62, 0, 0.035, 0.92]]) {
      b.lada(w, 0.05, d, x, 0, z, STEN, KVADER, 0.006); b.lada(w + 0.008, 0.012, d + 0.008, x, 0.05, z, LJ, PUTS, 0.004);
    }
    b.klar(fig, 0.4);
  },

  // Prambanans Shivatempel: 47 m högt och 34 m brett, på en fyrkantig plattform med trappa i öster, ett utsprång på varje sida och ett tak i
  // avsmalnande våningar krönta av klockformade spetsar (ratna). Dagens tempel är restaurerat (UNESCO). Reliefer och statyer utelämnas
  'stepped-temple-tower'(fig) {
    const b = new Bygge(), STEN = 0x7d766b, LJ = 0x908879, MO = 0x665f56, S = 1.3 / 47, W = 34 * S * 0.8;
    const ratna = (x, y, z, r, h) => b.svarv([[r, 0], [r * 1.12, h * 0.2], [r * 0.95, h * 0.42], [r * 0.45, h * 0.56], [r * 0.2, h * 0.7], [r * 0.32, h * 0.8], [0, h]], x, y, z, LJ, PUTS, { n: 8, plan: false });
    // Plattformen
    for (const [y, w, h] of [[0, W, 0.06], [0.06, W * 0.94, 0.06], [0.12, W * 0.98, 0.02]]) b.lada(w, h, w, 0, y, 0, STEN, KVADER, 0.004);
    b.runt(4, () => { for (let q = 0; q <= 10; q++) ratna(-W * 0.48 + q * W * 0.096, 0.14, W * 0.48, 0.017, 0.055); });
    // Trappan i öster (+z) och de två små portarna
    for (let k = 0; k < 12; k++) b.lada(0.15, 0.012 * (k + 1), 0.022, 0, 0, W / 2 + 0.25 - k * 0.022, LJ, KVADER, 0.002);
    for (const s of [-1, 1]) { b.lada(0.035, 0.08, 0.28, s * 0.095, 0, W / 2 + 0.13, MO, KVADER, 0.004); ratna(s * 0.095, 0.08, W / 2 + 0.26, 0.024, 0.07); }
    let y = 0.14;
    // Kroppen: korsformad, med pilastrar och nischer
    const kropp = (w, h, ut) => {
      b.lada(w, h, w, 0, y, 0, STEN, KVADER, 0.004);
      b.runt(4, () => b.i(0, y, w / 2, 0, () => {
        b.lada(w * 0.46, h * 0.94, ut * 2, 0, 0, 0, STEN, KVADER, 0.003);
        b.lada(w * 0.52, h * 0.07, ut * 2.3, 0, h * 0.9, 0, LJ, PUTS, 0.003);
        for (const px of [-0.44, -0.27, 0.27, 0.44]) b.lada(w * 0.045, h, 0.014, px * w, 0, 0, LJ, PUTS, 0.002);
        b.i(0, h * 0.14, ut + 0.001, 0, () => b.fonster(0, 0, w * 0.17, h * 0.62, { form: 'rund', farg: LJ, karm: 0.008, ut: 0.008 }));
        for (const px of [-0.36, 0.36]) b.i(px * w, h * 0.2, 0.001, 0, () => b.fonster(0, 0, w * 0.085, h * 0.48, { form: 'rund', farg: LJ, karm: 0.006, ruta: 0x4c463f }));
      }));
      b.lada(w * 1.08, 0.018, w * 1.08, 0, y + h - 0.004, 0, LJ, PUTS, 0.005);
      y += h + 0.012;
    };
    kropp(W * 0.6, 0.3, 0.052);
    kropp(W * 0.52, 0.14, 0.032);
    // Taket: avsmalnande våningar, var och en med ratnor längs kanterna och ett utsprång mitt på varje sida
    const vaningar = 5, topp = 1.2;
    const y0 = y;
    for (let n = 0; n < vaningar; n++) {
      const w = W * 0.47 * (1 - n / (vaningar + 0.7)) + 0.03, h = (topp - y0) / vaningar * (1.25 - 0.1 * n);
      b.lada(w * 0.9, h, w * 0.9, 0, y, 0, STEN, PUTS, 0.003);
      b.lada(w, 0.016, w, 0, y + h * 0.4, 0, LJ, PUTS, 0.005);
      b.runt(4, () => {
        const m = Math.max(2, 5 - n);
        for (let q = 0; q <= m; q++) ratna(-w / 2 + q * w / m, y + h * 0.5, w / 2, 0.026 - n * 0.0022, h * 0.85);
        b.lada(w * 0.24, h * 0.62, 0.028, 0, y, w * 0.46, MO, PUTS, 0.004);
        ratna(0, y + h * 0.66, w * 0.52, 0.03 - n * 0.003, h * 0.85);
      });
      y += h * 0.82;
    }
    ratna(0, y, 0, 0.068, 0.15);
    b.klar(fig, 0.45);
  },

  // Kyrkan i Paoay: 110 × 40 m, 24 stora trappstegsformade strävpelare längs sidorna och baksidan, en fasad med pilastrar, lister, trekantigt
  // gavelfält och små spetsar, och ett fristående klocktorn till höger om fasaden. Korall och tegel; inga helgonbilder
  'buttressed-church'(fig) {
    const b = new Bygge(), KORALL = 0xd0c5aa, TEG = 0xb59074, LJ = 0xdbd2bc, MO = 0xa79c84, TAK = 0x8b6b52;
    const W = 0.36, L = 0.94, H = 0.25, gH = 0.17;
    b.i(-0.17, 0, 0, 0, () => {
      b.lada(W, H, L, 0, 0, -0.01, KORALL, KVADER, 0.003);
      // Taket: sadeltak längs kyrkan
      for (const s of [-1, 1]) {
        const F = [[s * W / 2, H, -L / 2 - 0.01], [s * W / 2, H, L / 2 - 0.035], [0, H + gH * 0.8, L / 2 - 0.035], [0, H + gH * 0.8, -L / 2 - 0.01]];
        if (s > 0) F.reverse();
        b.fyr(F[0], F[1], F[2], F[3], TAK, PANNOR);
      }
      b.tri([W / 2, H, -L / 2 - 0.01], [-W / 2, H, -L / 2 - 0.01], [0, H + gH * 0.8, -L / 2 - 0.01], TEG, TEGEL);
      // Gavelfasaden
      const z = L / 2 - 0.035;
      b.skiva([[-W / 2, H], [W / 2, H], [0, H + gH]], 0.035, z, TEG, TEGEL);
      b.lada(W + 0.02, H, 0.035, 0, 0, z + 0.018, KORALL, KVADER, 0.003);
      for (const y of [0.105, H - 0.012, H + 0.062]) b.lada(y > H ? W * 0.64 : W + 0.04, 0.012, 0.018, 0, y, z + 0.035, LJ, PUTS, 0.002);
      for (const x of [-W / 2, -W * 0.28, -W * 0.1, W * 0.1, W * 0.28, W / 2]) {
        const h = H + gH * (1 - Math.abs(x) / (W / 2));
        b.lada(0.018, h, 0.022, x, 0, z + 0.036, LJ, PUTS, 0.002);
        b.spira(x, h, z + 0.036, 0.06, LJ, 0.012);
      }
      for (const s of [-1, 1]) for (let k = 1; k <= 3; k++) {
        const t = k / 4, x = s * W / 2 * (1 - t), y = H + gH * t;
        b.spira(x, y, z + 0.025, 0.042, LJ, 0.008);
      }
      b.lada(0.045, 0.045, 0.028, 0, H + gH - 0.008, z + 0.018, KORALL, KVADER, 0.003);
      b.i(0, 0, z + 0.0455, 0, () => {
        b.fonster(0, 0, 0.07, 0.1, { form: 'rund', farg: LJ, karm: 0.012, ut: 0.012, ruta: 0x5c452f });
        b.fonster(0, 0.14, 0.035, 0.065, { form: 'rund', farg: LJ, karm: 0.007 });
        b.par(s => b.fonster(s * 0.1, 0.14, 0.028, 0.055, { form: 'rund', farg: LJ, karm: 0.006 }));
        b.fonster(0, H + 0.015, 0.024, 0.032, { form: 'rund', farg: LJ, karm: 0.006 });
      });
      // Strävpelarna: trappstegsformade, tio längs varje sida och fyra bakom
      const stravpelare = [[0, 0], [0.105, 0], [0.105, 0.05], [0.08, 0.1], [0.08, 0.125], [0.05, 0.15], [0.05, 0.185], [0.022, 0.21], [0.022, 0.232], [0, 0.25]];
      for (let k = 0; k < 10; k++) for (const s of [-1, 1]) b.i(s * W / 2, 0, -L / 2 + 0.055 + k * 0.087, s > 0 ? 0 : PI, () => {
        b.skiva(stravpelare, 0.028, -0.014, k % 2 ? KORALL : MO, KVADER);
      });
      for (let k = 0; k < 4; k++) b.i(-W / 2 + 0.035 + k * 0.097, 0, -L / 2 - 0.01, PI / 2, () => b.skiva(stravpelare, 0.032, -0.016, MO, KVADER));
      for (let k = 0; k < 8; k++) for (const s of [-1, 1]) b.i(s * (W / 2 + 0.0006), 0.125, -L / 2 + 0.1 + k * 0.11, s * PI / 2, () => b.fonster(0, 0, 0.024, 0.06, { form: 'rund', farg: LJ, karm: 0.005 }));
    });
    // Klocktornet, fristående till höger: tre våningar med öppningar och en liten kupol
    b.i(0.31, 0, 0.33, 0, () => {
      let y = 0;
      for (const [w, h] of [[0.17, 0.19], [0.145, 0.15], [0.12, 0.13]]) {
        b.lada(w, h, w, 0, y, 0, KORALL, KVADER, 0.003);
        b.lada(w + 0.028, 0.017, w + 0.028, 0, y + h - 0.01, 0, LJ, PUTS, 0.005);
        b.runt(4, () => b.i(0, y, w / 2 + 0.001, 0, () => b.fonster(0, h * 0.25, w * 0.27, h * 0.55, { form: 'rund', farg: LJ, karm: 0.007 })));
        b.par(s => b.par(t => b.spira(s * w / 2, y + h, t * w / 2, 0.035, LJ, 0.009)));
        y += h;
      }
      b.svarv([[0.05, 0], [0.052, 0.012], [0.044, 0.03], [0.026, 0.048], [0, 0.058]], 0, y, 0, MO, KVADER, { n: 16, plan: false });
      b.spira(0, y + 0.055, 0, 0.055, LJ, 0.009);
    });
    b.klar(fig, 0.55);
  },

  // Meteora: klippor av sandsten med lodräta räfflor och kloster med röda tegeltak och en liten kyrka med kupol på toppen. Byggnaderna ritas som de
  // ser ut i dag; de har byggts om sedan 1300-talet, och klippornas och husens form är vald efter fotona
  'rock-pillar-monastery'(fig) {
    const b = new Bygge(), BERGF = 0x85807a, MORKBERG = 0x6f6a64, HUS = 0xcdb89a, TAK = 0xa35a3f, GRONT = 0x5f6e3e;
    const pelare = (x, z, r, h, fro, farg) => {
      skal(b, (u, v) => {
        const a = u * TV, t = Math.min(1, v / 0.86), y = h * t, topp = v > 0.86 ? (v - 0.86) / 0.14 : 0;
        const q = (1.18 - 0.3 * t ** 0.7 - 0.1 * t ** 4) * (1 + 0.2 * (brus3(Math.sin(a) * 2.6 + fro, y * 3, Math.cos(a) * 2.6) - 0.5) + 0.12 * (brus3(a * 6 + fro * 3, 0.5, 1) - 0.5) - 0.05 * (Math.sin(y * 34 + fro + a) > 0.7 ? 1 : 0));
        const rr = r * q * (1 - topp);
        return [x + Math.sin(a) * rr, y + topp * 0.015, z + Math.cos(a) * rr];
      }, 56, 30, p => (brus3(p[0] * 22, p[1] * 4, p[2] * 22) > 0.55 ? MORKBERG : farg), BERG);
    };
    pelare(0.02, -0.02, 0.27, 0.8, 3, BERGF);
    pelare(-0.39, 0.05, 0.14, 0.52, 8, 0x8e8880);
    pelare(0.4, -0.12, 0.12, 0.68, 11, 0x7f7a74);
    pelare(0.35, 0.2, 0.085, 0.24, 5, 0x8a847c);
    // Buskar och träd vid foten
    for (let k = 0; k < 34; k++) {
      const a = k * 2.4, rr = 0.24 + 0.3 * slump(k, 4);
      sten(b, 0.1, 0.07 + 0.04 * slump(k, 7), 0.1, Math.sin(a) * rr * 1.2, -0.005, Math.cos(a) * rr * 0.8, k % 3 ? GRONT : 0x707c48, { kant: 0.9, ojamn: 0.6, fro: k, nu: 8, nv: 5, yta: PUTS });
    }
    // Klostret på den stora klippan
    const y = 0.805;
    const hus = (x, z, w, h, d, vrid = 0, fot = y) => b.i(x, fot - 0.01, z, vrid, () => {
      b.gavelhus(w, h, d, d * 0.28, 0, 0, 0, HUS, PUTS, TAK, PANNOR, 0.012);
      b.i(0, 0, d / 2 + 0.001, 0, () => b.rad(Math.max(2, Math.round(w / 0.04)), w * 0.74, px => b.fonster(px, h * 0.35, 0.014, h * 0.36, { form: 'rund', karm: 0.003 })));
    });
    b.lada(0.37, 0.035, 0.3, 0.02, y - 0.04, -0.02, 0xb8a88c, KVADER, 0.008);
    hus(-0.07, 0.07, 0.22, 0.09, 0.1);
    hus(0.13, 0.02, 0.1, 0.12, 0.13, 0.1);
    hus(-0.12, -0.07, 0.1, 0.105, 0.14);
    hus(0.06, -0.11, 0.2, 0.08, 0.08);
    b.lada(0.075, 0.115, 0.075, 0.015, y - 0.01, -0.025, HUS, PUTS, 0.003);
    b.svarv([[0.032, 0], [0.032, 0.035]], 0.015, y + 0.105, -0.025, HUS, PUTS, { n: 8 });
    b.svarv([[0.04, 0], [0.028, 0.018], [0, 0.03]], 0.015, y + 0.14, -0.025, TAK, PANNOR, { n: 8 });
    hus(-0.39, 0.05, 0.11, 0.055, 0.075, 0.4, 0.535);
    b.klar(fig, 0.4);
  },

  // Himeji: borgtornet (46,4 m) på en hög, svängd stenfot, vita putsade väggar, fem tak sedda utifrån med gavlar och fiskliknande figurer (shachi)
  // överst, och ett mindre torn bredvid. Proportionerna och antalet fönster är förenklade efter fotona
  'white-castle-keep'(fig) {
    const b = new Bygge(), VIT = 0xe4e1d7, TAK = 0x72767a, STEN = [0x8a8576, 0x969080, 0x7a766a, 0xa39c8a], SPANT = 0xc9c3b4;
    /** Stenfot med inåtsvängda sidor, byggd av stenar. */
    const fot = (x, z, b0, d0, h, fro) => {
      const w = y => b0 * (1 - 0.2 * (y / h) ** 0.6), d = y => d0 * (1 - 0.2 * (y / h) ** 0.6), M = 6;
      for (let m = 0; m < M; m++) {
        const y0 = h * m / M, y1 = h * (m + 1) / M, c = (y, sx, sz) => [x + sx * w(y) / 2, y, z + sz * d(y) / 2];
        const R = (y) => [c(y, -1, 1), c(y, 1, 1), c(y, 1, -1), c(y, -1, -1)], A = R(y0), B = R(y1);
        for (let k = 0; k < 4; k++) b.fyr(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k], 0x77715f, KVADER);
      }
      for (let r = 0; r < 7; r++) {
        const y = h * r / 7, n = Math.max(4, Math.round(w(y) / 0.055));
        for (let k = 0; k < 4; k++) {
          const br = k % 2 ? d(y) : w(y), dj = (k % 2 ? w(y) : d(y)) / 2, m = k % 2 ? Math.max(3, Math.round(br / 0.055)) : n;
          b.i(x, y, z, k * PI / 2, () => { for (let q = 0; q < m; q++) sten(b, br / m * (0.9 + 0.2 * slump(q, r + k)), h / 7 * 0.94, 0.018, -br / 2 + (q + 0.5) * br / m, 0, dj - 0.005, STEN[Math.floor(slump(q + k * 20, r + fro) * 9) % 4], { fro: q + r * 13 + k * 31 + fro, nu: 8, nv: 4, kant: 0.35, ojamn: 0.22, yta: BERG }); });
        }
      }
      b.fyr([x - w(h) / 2, h, z + d(h) / 2], [x + w(h) / 2, h, z + d(h) / 2], [x + w(h) / 2, h, z - d(h) / 2], [x - w(h) / 2, h, z - d(h) / 2], 0x8a8576, KVADER);
    };
    /** En våning: vit vägg med fönster och ett svängt tak runt om. Returnerar höjden över nästa våning. */
    const vaning = (x, z, y, w, d, h, tak = true) => {
      b.lada(w, h, d, x, y, z, VIT, PUTS, 0.002);
      for (let k = 0; k < 4; k++) {
        const br = k % 2 ? d : w, dj = (k % 2 ? w : d) / 2, n = Math.max(2, Math.round(br / 0.07));
        b.i(x, y, z, k * PI / 2, () => b.i(0, 0, dj + 0.0008, 0, () => b.rad(n, br * 0.82, px => b.fonster(px, h * 0.25, 0.026, h * 0.4, { form: 'rak', farg: SPANT, karm: 0.004, ruta: 0x504a42, post: 2 }))));
      }
      if (tak) b.fritt(() => b.svangtak(w + 0.14, d + 0.14, h * 0.5, w * 0.72, x, y + h - 0.012, z, TAK, PANNOR, { svang: 0.24, lyft: 0.028, topp: 0.55, n: 12, fot: 0.012 }));
      return y + h + (tak ? h * 0.22 : 0);
    };
    /** Gavel på ett tak: en trekant med vit yta och taklister. */
    const gavel = (x, z, y, w, h, vrid) => b.i(x, y, z, vrid, () => {
      b.tri([-w / 2, 0, 0], [w / 2, 0, 0], [0, h, 0], VIT, PUTS);
      for (const s of [-1, 1]) {
        b.fyr(...(s > 0 ? [[w / 2 + 0.016, -0.004, 0.014], [0, h + 0.014, 0.014], [0, h + 0.014, -0.05], [w / 2 + 0.016, -0.004, -0.05]] : [[0, h + 0.014, 0.014], [-w / 2 - 0.016, -0.004, 0.014], [-w / 2 - 0.016, -0.004, -0.05], [0, h + 0.014, -0.05]]), TAK, PANNOR);
        b.stang([s * (w / 2 + 0.01), 0, 0.012], [0, h + 0.01, 0.012], 0.006, SPANT, PUTS, 5);
      }
      b.lada(0.03, h * 0.28, 0.004, 0, h * 0.18, 0, 0x4a443c, PUTS, 0);
    });
    fot(0.1, 0, 0.72, 0.56, 0.24, 2);
    let y = vaning(0.1, 0, 0.24, 0.55, 0.41, 0.125);
    gavel(0.1, 0.245, y - 0.1, 0.2, 0.1, 0);
    y = vaning(0.1, 0, y, 0.47, 0.34, 0.115);
    gavel(-0.08, 0.205, y - 0.095, 0.15, 0.08, 0); gavel(0.28, 0.205, y - 0.095, 0.15, 0.08, 0);
    b.par(s => gavel(0.1 + s * 0.265, 0, y - 0.095, 0.2, 0.1, s * PI / 2));
    y = vaning(0.1, 0, y, 0.38, 0.28, 0.11);
    gavel(0.1, 0.172, y - 0.085, 0.17, 0.085, 0);
    y = vaning(0.1, 0, y, 0.3, 0.22, 0.1);
    b.par(s => gavel(0.1 + s * 0.17, 0, y - 0.075, 0.12, 0.07, s * PI / 2));
    b.lada(0.22, 0.1, 0.16, 0.1, y, 0, VIT, PUTS, 0.002);
    for (let k = 0; k < 2; k++) b.i(0.1, y, 0, k * PI, () => b.i(0, 0, 0.0808, 0, () => b.rad(3, 0.16, px => b.fonster(px, 0.026, 0.028, 0.05, { form: 'lok', farg: SPANT, karm: 0.004, ruta: 0x504a42 }))));
    const yt = y + 0.096;
    b.svangtak(0.34, 0.27, 0.085, 0.14, 0.1, yt, 0, TAK, PANNOR, { svang: 0.28, lyft: 0.028, n: 12, fot: 0.012 });
    b.lada(0.155, 0.014, 0.022, 0.1, yt + 0.082, 0, 0x5d6166, PUTS, 0.004);
    for (const s of [-1, 1]) { // shachi: fisken med uppsvängd stjärt
      b.stang([0.1 + s * 0.06, yt + 0.09, 0], [0.1 + s * 0.072, yt + 0.125, 0], 0.011, 0x5d6166, PUTS, 6);
      b.stang([0.1 + s * 0.072, yt + 0.125, 0], [0.1 + s * 0.06, yt + 0.155, 0], 0.006, 0x5d6166, PUTS, 6);
    }
    // Det mindre tornet och korridoren till det
    fot(-0.44, 0.04, 0.34, 0.3, 0.17, 9);
    b.lada(0.22, 0.09, 0.12, -0.24, 0.17, 0.06, VIT, PUTS, 0.002);
    b.sadeltak(0.24, 0.04, 0.17, -0.24, 0.255, 0.06, TAK, PANNOR);
    let q = vaning(-0.44, 0.04, 0.17, 0.25, 0.21, 0.1);
    q = vaning(-0.44, 0.04, q, 0.2, 0.17, 0.09);
    b.lada(0.14, 0.07, 0.12, -0.44, q, 0.04, VIT, PUTS, 0.002);
    b.svangtak(0.24, 0.2, 0.065, 0.08, -0.44, q + 0.067, 0.04, TAK, PANNOR, { svang: 0.28, lyft: 0.024, n: 10 });
    gavel(-0.44, 0.165, q - 0.06, 0.12, 0.065, 0);
    b.klar(fig, 0.4);
  },

  // Kuélap: en avlång platå på en kalkstensrygg uppe på ett berg, 584 m i nord–syd och 110 m som bredast, bakom murar på 10–20 m av kalksten;
  // två ingångar i öster och en i väster, huvudingången trapetsformad (vilken det är säger källan inte, här en i öster). Inuti hundratals runda
  // husgrunder, Pueblo Alto i nordväst med Torreón norr om, och El Tintero, ett uppochnedvänt konformat torn på 5,5 m, i sydväst. Husens tak
  // beskrivs inte och ritas inte. Bredd och höjd är överdrivna. Norr är -z, öster +x
  'ridge-fortress'(fig) {
    const b = new Bygge(), STEN = [0xb9ac90, 0xa69a80, 0xc6b99c, 0x958a74], JORD = 0x8f8663, GRAS = 0x6f7a48;
    const LZ = 0.66, BX = 0.15, FOT = 0.17, H = 0.18, MARK = FOT + 0.11, N = 120;
    const kant = t => { const a = t * TV, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.7 * BX * (1 + 0.16 * Math.sin(a * 3 + 1)), Math.sign(s) * Math.abs(s) ** 0.8 * LZ]; };
    const portar = [[1, -0.2], [1, 0.24], [-1, 0.02]]; // sida (öst = 1) och läge i nord–syd
    const vidPort = (x, z) => portar.some(([sida, pz]) => Math.sign(x) === sida && Math.abs(z - pz) < 0.032);
    // Bergsryggen under
    klippa(b, v => 1 / Math.hypot(Math.sin(v) / 0.27, Math.cos(v) / 0.76), FOT, 0x77735a, { brant: 0.65, fro: 2, nu: 72, nv: 8, ojamn: 0.07 });
    for (let k = 0; k < N; k++) {
      const A = kant(k / N), B = kant((k + 1) / N), l = Math.hypot(B[0] - A[0], B[1] - A[1]), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
      if (vidPort(mx, mz)) continue;
      const vrid = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), hh = H * (0.92 + 0.14 * slump(k, 2));
      b.i(mx, FOT - 0.008, mz, vrid, () => {
        for (let r = 0; r < 6; r++) {
          const sk = (r % 2) * 0.5, n = Math.max(1, Math.round(l / 0.04));
          for (let q = 0; q < n; q++) b.lada(l / n + 0.003, hh / 6 * 0.93, 0.036 - r * 0.003, -l / 2 + (q + 0.5) * l / n + sk * 0.004, r * hh / 6, 0, STEN[Math.floor(slump(k * 5 + q, r) * 9) % 4], KVADER, 0.004);
        }
      });
    }
    // Ingångarna: smala gångar, trapetsformade (smalare upptill)
    for (const [sida, pz] of portar) {
      const x = sida * BX * (1 + 0.16 * Math.sin(Math.acos(pz / LZ) * 3 + 1) * 0.5);
      for (const s of [-1, 1]) b.fyr(...(s * sida > 0
        ? [[x, FOT, pz + s * 0.04], [x - sida * 0.06, FOT, pz + s * 0.032], [x - sida * 0.06, FOT + H, pz + s * 0.014], [x, FOT + H, pz + s * 0.016]]
        : [[x - sida * 0.06, FOT, pz + s * 0.032], [x, FOT, pz + s * 0.04], [x, FOT + H, pz + s * 0.016], [x - sida * 0.06, FOT + H, pz + s * 0.014]]), 0xa69a80, KVADER);
      b.lada(0.07, 0.012, 0.075, x - sida * 0.025, FOT - 0.006, pz, 0x7b745f, KVADER, 0.002);
    }
    // Marken innanför
    for (let k = 0; k < 64; k++) { const A = kant(k / 64), B = kant((k + 1) / 64); b.tri([0, MARK, 0], [B[0] * 0.94, MARK, B[1] * 0.98], [A[0] * 0.94, MARK, A[1] * 0.98], JORD, PUTS); }
    for (const [x, z] of [[0.08, 0.02], [-0.08, -0.08], [0.06, 0.42], [-0.07, 0.34]]) sten(b, 0.06, 0.008, 0.1, x, MARK, z, GRAS, { kant: 0.9, ojamn: 0.5, fro: x * 30 + z, nu: 10, nv: 4, yta: PUTS });
    // Runda husgrunder
    const ring = (x, z, r, h, y = MARK) => {
      for (let q = 0; q < 14; q++) {
        const a = q / 14 * TV, c = (q + 1) / 14 * TV;
        if (q === 2) continue;
        b.i(x + Math.sin((a + c) / 2) * r, y, z + Math.cos((a + c) / 2) * r, (a + c) / 2, () => b.lada(r * TV / 14 + 0.002, h, 0.009, 0, 0, 0, STEN[q % 4], KVADER, 0.002));
      }
    };
    for (const [x, z, r] of [[0.03, -0.52, 0.03], [-0.04, -0.14, 0.034], [0.06, -0.38, 0.032], [0.05, -0.27, 0.036], [-0.05, -0.04, 0.03], [0.07, -0.1, 0.03], [0.0, 0.05, 0.04], [-0.07, 0.12, 0.03], [0.07, 0.14, 0.035], [-0.01, 0.2, 0.03], [0.05, 0.31, 0.04], [-0.06, 0.26, 0.028], [0.0, 0.41, 0.034], [0.04, 0.52, 0.028], [-0.04, 0.5, 0.024]]) ring(x, z, r, 0.035 + 0.015 * slump(x * 17, z));
    // El Tintero i sydväst: uppochnedvänd kon
    b.svarv([[0.026, 0], [0.052, 0.1], [0.056, 0.11], [0, 0.11]], -0.05, MARK, 0.37, 0xc6b99c, KVADER, { n: 24, plan: false });
    // Pueblo Alto i nordväst, och Torreón norr om den
    b.lada(0.12, 0.07, 0.2, -0.05, MARK, -0.28, 0xa69a80, KVADER, 0.006);
    ring(-0.05, -0.24, 0.028, 0.035, MARK + 0.07);
    ring(-0.05, -0.33, 0.024, 0.03, MARK + 0.07);
    b.lada(0.07, 0.13, 0.07, -0.04, MARK, -0.45, 0x958a74, KVADER, 0.005);
    for (const [x, z, h] of [[0.23, 0.1, 0.1], [0.22, -0.4, 0.08], [-0.24, 0.2, 0.09], [-0.23, -0.12, 0.08], [0.08, 0.72, 0.1], [-0.07, -0.74, 0.09], [0.24, 0.42, 0.07]]) trad(b, x, z, h * 1.4, 0x5e6e3f, x * 20 + z);
    b.klar(fig, -1.15).scale.setScalar(0.84); // den avlånga platån får inte bli mycket längre än de andra figurerna är breda
  },

  // Fortet i Nizwa: ett mycket stort trumformat torn, omkring 30 m högt och 36 m i diameter, med öppningar och bröstvärn runt toppen, två kanoner
  // vid ingången och några på toppen. Borgen bredvid beskrivs bara som ett virrvarr av rum och ritas som en enkel länga
  'drum-fort-tower'(fig) {
    const b = new Bygge(), LER = 0xc7a57b, LJ = 0xd6b98f, MO = 0xab8a63, MORKT = 0x4e3e2c, H = 0.62, R = H * 36 / 30 / 2;
    b.svarv([[R * 1.05, 0], [R, 0.05], [R * 0.97, H - 0.1], [R * 1.0, H - 0.09], [R * 1.0, H - 0.06], [R * 0.98, H - 0.06], [R * 0.98, H], [R * 0.93, H], [R * 0.93, H - 0.035], [0, H - 0.035]], 0, 0, 0, LER, PUTS, { n: 56, plan: false });
    // Tänderna i bröstvärnet och de 24 öppningarna
    for (let k = 0; k < 48; k++) b.i(0, H - 0.005, 0, k / 48 * TV, () => b.lada(0.037, 0.045, 0.03, 0, 0, R * 0.955, k % 2 ? LER : LJ, PUTS, 0.005));
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * TV + PI / 24;
      b.i(0, H - 0.15, 0, a, () => { b.fonster(0, 0, 0.028, 0.055, { form: 'rund', farg: LJ, karm: 0.008, ut: 0.01, ruta: MORKT }); });
      b.i(0, H - 0.15 - 0.22, 0, a + PI / 24, () => { if (k % 2) b.lada(0.014, 0.022, 0.012, 0, 0, R * 0.985, MORKT, PUTS, 0.001); });
    }
    // Ingången mot +z med de två kanonerna
    b.i(0, 0, R * 0.99, 0, () => {
      b.lada(0.14, 0.2, 0.03, 0, 0, 0.0, LJ, PUTS, 0.005);
      b.i(0, 0, 0.017, 0, () => b.fonster(0, 0, 0.065, 0.15, { form: 'spets', farg: MO, karm: 0.01, ut: 0.008, ruta: 0x5a3c24, post: 1, yta: TRA }));
    });
    const kanon = (x, y, z, vrid) => b.i(x, y, z, vrid, () => {
      b.lada(0.05, 0.022, 0.06, 0, 0, 0, 0x5a4432, TRA, 0.003);
      b.stang([0, 0.035, -0.04], [0, 0.04, 0.075], 0.014, 0x3f3b37, PUTS, 10);
      for (const s of [-1, 1]) b.stang([s * 0.026, 0.017, 0.01], [s * 0.034, 0.017, 0.01], 0.017, 0x5a4432, TRA, 10);
    });
    kanon(-0.12, 0, R + 0.07, 0); kanon(0.12, 0, R + 0.07, 0);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.6; kanon(Math.sin(a) * (R - 0.07), H - 0.035, Math.cos(a) * (R - 0.07), a); }
    // Den låga längan bredvid, med bröstvärn
    b.i(-R - 0.14, 0, -0.08, 0, () => {
      b.lada(0.34, 0.28, 0.36, 0, 0, 0, LER, PUTS, 0.006);
      for (let q = 0; q < 7; q++) for (const s of [-1, 1]) { b.lada(0.028, 0.03, 0.022, -0.15 + q * 0.05, 0.28, s * 0.168, LJ, PUTS, 0.004); }
      for (let q = 0; q < 6; q++) b.lada(0.022, 0.03, 0.028, -0.158, 0.28, -0.13 + q * 0.052, LJ, PUTS, 0.004);
      b.i(0, 0, 0.1808, 0, () => b.rad(4, 0.24, px => b.fonster(px, 0.16, 0.026, 0.055, { form: 'spets', farg: LJ, karm: 0.005, ruta: MORKT })));
    });
    b.klar(fig, 0.4);
  },
};
