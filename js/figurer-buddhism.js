// 3D-figurer (#5701): platserna i serien Buddhismens väg. Samma regler som i js/figurer-utokning-4.js: +y upp, +z fram, marken i y = 0,
// bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Bara föremål, träd och byggnadsform: inga människor
// och inga gudabilder, eftersom platserna är heliga i en levande religion. Inskrifternas tecken är streck, inte text. Norr är -z, öster +x.
// Källa och val per figur: docs/beslut/2027-01-01-figurer-buddhism-5701.md.
import { THREE } from './globe.js';
import { Bygge, PUTS, KVADER, TEGEL, PANNOR, TRA, BERG, MORK } from './figurer-murverk.js';
import { brus3 } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2;
const slump = (a, b = 0) => brus3(a * 7.31 + 0.5, b * 3.17 + 0.5);
const blanda = (a, b, t) => a + (b - a) * t;

/** Ett tunt löv, synligt från båda håll: hjärtformat med lång utdragen spets, som bodhiträdets. p är fästet, längs spetsens riktning, tvars bredden. */
function lov(b, p, langs, tvars, l, farg) {
  const K = [[0, 0], [0.34, -0.1], [0.5, 0.18], [0.36, 0.44], [0.06, 0.7], [0, 1], [-0.06, 0.7], [-0.36, 0.44], [-0.5, 0.18], [-0.34, -0.1]];
  const P = K.map(([x, y]) => [0, 1, 2].map(i => p[i] + tvars[i] * x * l * 0.9 + langs[i] * y * l)), mitt = [0, 1, 2].map(i => p[i] + langs[i] * 0.24 * l);
  for (let k = 0; k < K.length; k++) {
    const a = P[k], c = P[(k + 1) % K.length];
    b.tri(mitt, a, c, farg, PUTS); b.tri(mitt, c, a, farg, PUTS);
  }
}
const enhet = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
const kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const buddhism = {
  // Ashokas pelare i Lumbini som den står i dag: en slät, rund pelare av polerad sandsten i ett stycke, utan fot, som smalnar svagt uppåt, omkring
  // 6 m hög. Toppen är avbruten och täckt med ett lock; hästen överst är borta. Inskriften har fem rader. Tjockleken är vald
  'broken-ashoka-pillar'(fig) {
    const b = new Bygge(), STEN = 0xc2987f, BROTT = 0xa47d66, LOCK = 0x8d857a, RAD = 0x5b4033;
    const H = 1.4, R = 0.095, RT = 0.082, N = 48, r = y => blanda(R, RT, y / H);
    const topp = k => H - 0.02 - 0.075 * slump(k % N, 3) - 0.04 * Math.max(0, Math.sin(k / N * TV + 0.9));
    const P = (k, y, ut = 0) => { const v = k / N * TV; return [Math.sin(v) * (r(y) + ut), y, Math.cos(v) * (r(y) + ut)]; };
    const n = k => [Math.sin(k / N * TV), (R - RT) / H, Math.cos(k / N * TV)];
    for (let k = 0; k < N; k++) {
      for (let q = 0; q < 14; q++) {
        const yy = (j, i) => topp(i) * j / 14, A = P(k, yy(q, k)), B = P(k + 1, yy(q, k + 1)), C = P(k + 1, yy(q + 1, k + 1)), D = P(k, yy(q + 1, k));
        const m = [[k / N * R * TV, A[1]], [(k + 1) / N * R * TV, B[1]], [(k + 1) / N * R * TV, C[1]], [k / N * R * TV, D[1]]];
        b.tri(A, B, C, STEN, PUTS, [n(k), n(k + 1), n(k + 1)], [m[0], m[1], m[2]]);
        b.tri(A, C, D, STEN, PUTS, [n(k), n(k + 1), n(k)], [m[0], m[2], m[3]]);
      }
      b.tri([0, H - 0.09, 0], P(k, topp(k)), P(k + 1, topp(k + 1)), BROTT, BERG);
    }
    b.stam(RT * 1.06, RT * 1.04, 0.022, 0, H - 0.028, 0, LOCK, PUTS, 32);
    b.stam(RT * 1.04, 0.004, 0.018, 0, H - 0.006, 0, LOCK, PUTS, 32);
    // Fem rader i ögonhöjd, vända framåt: korta streck av olika slag
    for (let rad = 0; rad < 5; rad++) {
      const y = 0.44 - rad * 0.036;
      for (let q = 0; q < 19; q++) {
        const v = -1.08 + q * 0.12, h = 0.012 + 0.012 * slump(q, rad), w = 0.0035 + 0.003 * slump(q + 31, rad);
        b.i(0, y, 0, v, () => {
          b.lada(w, h, 0.002, (slump(q, rad + 7) - 0.5) * 0.004, 0, r(y) + 0.0006, RAD, PUTS, 0);
          if (slump(q, rad + 13) > 0.45) b.lada(0.008, 0.003, 0.002, 0.003, h * slump(q, rad + 17), r(y) + 0.0006, RAD, PUTS, 0);
        });
      }
    }
    b.klar(fig, 0.5);
  },

  // Khao Rang-inskriften (K.505): en smal sandsten, 26 cm bred, 152 cm hög och 11,5 cm tjock, med 31 rader på en sida. Konturen (rundad, svagt
  // spetsig topp) och lotusblomman överst är efter avtrycket i Thailands nationalbiblioteks digitala arkiv
  'lotus-topped-slab'(fig) {
    const b = new Bygge(), STEN = 0xb3a086, MO = 0x9a886f, RAD = 0x524535, LOTUS = 0x5c4d3a;
    const H = 1.4, W = H * 26 / 152, T = H * 11.5 / 152, X = W / 2;
    const kontur = [[-X * 0.84, 0], [X * 0.8, 0], [X * 0.93, H * 0.08], [X, H * 0.3], [X * 0.99, H * 0.85], [X * 0.93, H * 0.9], [X * 0.74, H * 0.945],
      [X * 0.4, H * 0.974], [X * 0.13, H * 0.985], [0, H], [-X * 0.15, H * 0.984], [-X * 0.46, H * 0.97], [-X * 0.78, H * 0.94], [-X * 0.95, H * 0.895], [-X, H * 0.83], [-X * 0.98, H * 0.3], [-X * 0.92, H * 0.07]];
    b.skiva(kontur, T, -T / 2, STEN, BERG);
    const z = T / 2 + 0.0012;
    const streck = (x0, y0, x1, y1, t, farg) => {
      const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * t / 2, ny = (x1 - x0) / l * t / 2;
      b.fyr([x0 - nx, y0 - ny, z], [x1 - nx, y1 - ny, z], [x1 + nx, y1 + ny, z], [x0 + nx, y0 + ny, z], farg, PUTS);
    };
    // Lotusblomman: en mittknopp, kronblad i en båge och två blad längst ut
    const blad = (cx, cy, vinkel, l, w) => {
      const P = s => { const u = s / 12 * TV, a = (1 - Math.cos(u)) / 2, q = Math.sin(u) * w / 2, c = Math.cos(vinkel), d = Math.sin(vinkel); return [cx + c * l * a - d * q, cy + d * l * a + c * q]; };
      for (let s = 0; s < 12; s++) streck(...P(s), ...P(s + 1), 0.0045, LOTUS);
    };
    const ly = H * 0.898;
    for (const [v, l, w] of [[PI / 2, 0.1, 0.048], [PI / 2 + 0.55, 0.095, 0.036], [PI / 2 - 0.55, 0.095, 0.036], [PI / 2 + 1.12, 0.09, 0.03], [PI / 2 - 1.12, 0.09, 0.03], [PI - 0.08, 0.095, 0.03], [0.08, 0.095, 0.03]]) blad(0, ly, v, l, w);
    for (let s = 0; s < 14; s++) { const a = s / 14 * TV, c = (s + 1) / 14 * TV; streck(Math.cos(a) * 0.022, ly + Math.sin(a) * 0.013, Math.cos(c) * 0.022, ly + Math.sin(c) * 0.013, 0.004, LOTUS); }
    for (let s = 0; s < 11; s++) { const a = 0.35 + s / 10 * (PI - 0.7); streck(Math.cos(a) * X * 0.62, ly + 0.012 + Math.sin(a) * 0.085, Math.cos(a) * X * 0.72, ly + 0.012 + Math.sin(a) * 0.105, 0.004, LOTUS); }
    // 31 rader: först två på sanskrit, sedan 29 på khmer
    for (let rad = 0; rad < 31; rad++) {
      const y = H * 0.855 - rad * H * 0.0265 - (rad > 1 ? 0.006 : 0), nott = rad > 27 ? 0.45 : 1;
      let x = -X * 0.86;
      for (let q = 0; x < X * 0.8; q++) {
        const w = 0.009 + 0.009 * slump(q, rad), h = 0.011 + 0.009 * slump(q + 50, rad);
        if (slump(q + 9, rad + 40) < nott) {
          streck(x, y, x + w * 0.3, y + h, 0.0032, RAD);
          streck(x + w * 0.3, y + h * blanda(0.5, 1, slump(q, rad + 3)), x + w, y + h * slump(q, rad + 5), 0.003, RAD);
        }
        x += w + 0.005;
      }
    }
    // Skador: flagor längst ner
    for (const [x, y, rx, ry] of [[-0.035, 0.1, 0.05, 0.035], [0.02, 0.075, 0.04, 0.022], [0.05, 0.16, 0.02, 0.012]]) {
      for (let s = 0; s < 10; s++) { const a = s / 10 * TV, c = (s + 1) / 10 * TV, k = t => 1 + 0.4 * (slump(t % 10, x * 90) - 0.5); b.tri([x, y, z + 0.001], [x + Math.cos(a) * rx * k(s), y + Math.sin(a) * ry * k(s), z + 0.001], [x + Math.cos(c) * rx * k(s + 1), y + Math.sin(c) * ry * k(s + 1), z + 0.001], MO, BERG); }
    }
    b.klar(fig, 0.4);
  },

  // Anuradhapura: ett ungt bodhiträd (Ficus religiosa), som enligt traditionen planterades där: slät grå stam, grenar och hjärtformade löv med
  // lång utdragen spets. Hur trädet såg ut då är okänt. Löven är överdrivet stora, så att formen syns
  'young-bodhi-tree'(fig) {
    const b = new Bygge(), BARK = 0x8f877a, GRONT = [0x6c8743, 0x7d974d, 0x5b763a, 0x8aa257];
    b.svarv([[0.075, 0], [0.052, 0.07], [0.043, 0.25], [0.036, 0.45], [0, 0.46]], 0, 0, 0, BARK, TRA, { n: 14, plan: false });
    const grenar = [[[0, 0.4, 0], [-0.24, 0.72, 0.08]], [[0, 0.42, 0], [0.26, 0.7, -0.04]], [[0, 0.45, 0], [0.04, 0.9, -0.05]], [[0, 0.36, 0], [0.2, 0.52, 0.2]], [[0, 0.38, 0], [-0.18, 0.56, -0.2]], [[0.04, 0.72, -0.04], [-0.14, 1.02, 0.06]], [[0.03, 0.66, -0.03], [0.17, 0.98, 0.1]]];
    for (const [a, c] of grenar) {
      const mitt = a.map((q, i) => blanda(q, c[i], 0.55) + (i === 1 ? -0.02 : 0));
      b.stang(a, mitt, 0.022, BARK, TRA, 8); b.stang(mitt, c, 0.012, BARK, TRA, 8);
    }
    const klungor = [[-0.28, 0.76, 0.09, 0.17], [0.31, 0.74, -0.04, 0.17], [0.03, 0.97, -0.05, 0.2], [0.23, 0.55, 0.22, 0.14], [-0.21, 0.6, -0.22, 0.15], [-0.17, 1.03, 0.07, 0.17], [0.19, 1.0, 0.1, 0.17], [0, 0.76, 0.12, 0.17], [-0.05, 0.84, -0.18, 0.15], [0.1, 1.15, -0.02, 0.13]];
    b.fritt(() => klungor.forEach(([cx, cy, cz, R], i) => {
      for (let k = 0; k < 46; k++) {
        const v = slump(k, i * 5 + 1) * TV * 3, h = slump(k + 17, i * 3 + 2) * 2.6 - 1.3, d = R * (0.35 + slump(k + 5, i + 11));
        const p = [cx + Math.sin(v) * d, cy + h * R * 0.75, cz + Math.cos(v) * d];
        b.stang([cx + Math.sin(v) * d * 0.4, cy + h * R * 0.4, cz + Math.cos(v) * d * 0.4], p, 0.0028, BARK, TRA, 4);
        // Löven hänger, med spetsen nedåt och utåt
        const langs = enhet([Math.sin(v) * 0.5, -1 + 0.7 * slump(k, i + 23), Math.cos(v) * 0.5 + 0.35]);
        const tvars = enhet(kryss(langs, [Math.sin(v + 0.5 * slump(k, i)), 0.25, Math.cos(v + 0.5 * slump(k, i))]));
        lov(b, p, langs, tvars, 0.085 + 0.035 * slump(k + 3, i + 29), GRONT[Math.floor(slump(k, i + 41) * 9) % 4]);
      }
    }));
    b.klar(fig, 0.3);
  },

  // Samye, förenklat efter planen som klostret fortfarande följer: ett huvudtempel i tre våningar i mitten, fyra mindre tempel runt det, fyra
  // chörtener i hörnen (vit, röd, grön och svart) och en rund mur med fyra öppningar mot väderstrecken. Mått, takform och chörtenernas form är
  // valda; våningarnas indiska, kinesiska och tibetanska stil visas inte
  'mandala-monastery'(fig) {
    const b = new Bygge(), VIT = 0xdfd8c6, MUR = 0xcfc4ac, TAK = 0x7d5a45, KANT = 0x8d4a3c, MARK = 0xab9873;
    const R = 0.68;
    for (let k = 0; k < 64; k++) { const a = k / 64 * TV, c = (k + 1) / 64 * TV; b.tri([0, 0.008, 0], [Math.sin(a) * R, 0.008, Math.cos(a) * R], [Math.sin(c) * R, 0.008, Math.cos(c) * R], MARK, PUTS); }
    // Den runda muren, med öppningar i norr, öster, söder och väster
    const N = 96;
    for (let k = 0; k < N; k++) {
      const a = (k + 0.5) / N * TV, avst = Math.abs(((a + PI / 4) % (PI / 2)) - PI / 4);
      if (avst < 0.085) continue;
      b.i(0, 0, 0, a, () => { b.lada(R * TV / N + 0.003, 0.08, 0.03, 0, 0, R, MUR, KVADER, 0.003); b.lada(R * TV / N + 0.003, 0.014, 0.042, 0, 0.08, R, KANT, PUTS, 0.002); });
    }
    b.runt(4, () => b.par(s => b.lada(0.04, 0.125, 0.05, s * 0.072, 0, R, KANT, PUTS, 0.004)));
    /** En våning med fönster runt om och ett lågt valmat tak. */
    const vaning = (x, z, y, w, h, fonster) => {
      b.lada(w, h, w, x, y, z, VIT, PUTS, 0.002);
      b.i(x, y, z, 0, () => b.runt(4, () => b.i(0, 0, w / 2 + 0.0008, 0, () => b.rad(fonster, w * 0.74, px => b.fonster(px, h * 0.22, Math.min(0.03, w * 0.12), h * 0.46, { form: 'rak', farg: KANT, karm: 0.005, ruta: 0x504137 })))));
      b.lada(w * 1.04, 0.022, w * 1.04, x, y + h - 0.022, z, KANT, PUTS, 0.003);
      b.svangtak(w * 1.32, w * 1.32, h * 0.46, w * 0.5, x, y + h, z, TAK, PANNOR, { svang: 0, lyft: 0, n: 6, fot: 0.012 });
      return y + h + h * 0.24;
    };
    // Huvudtemplet i mitten
    b.lada(0.46, 0.035, 0.46, 0, 0.008, 0, 0xb4a68c, KVADER, 0.006);
    let y = vaning(0, 0, 0.043, 0.36, 0.17, 5);
    y = vaning(0, 0, y, 0.25, 0.15, 3);
    y = vaning(0, 0, y, 0.15, 0.13, 2);
    // Fyra mindre tempel mot väderstrecken
    for (const [x, z] of [[0, -0.43], [0.43, 0], [0, 0.43], [-0.43, 0]]) vaning(x, z, 0.008, 0.13, 0.095, 2);
    // Chörtenerna i hörnen: trappad sockel, vasformad kupol, avsmalnande spira och överst måne och sol
    const chorten = (x, z, farg) => {
      [[0.17, 0], [0.14, 0.032], [0.112, 0.064]].forEach(([w, h]) => b.lada(w, 0.032, w, x, 0.008 + h, z, farg, PUTS, 0.004));
      b.svarv([[0.034, 0], [0.056, 0.05], [0.058, 0.075], [0.044, 0.098], [0.018, 0.108]], x, 0.104, z, farg, PUTS, { n: 20, plan: false });
      b.lada(0.042, 0.03, 0.042, x, 0.21, z, farg, PUTS, 0.004);
      b.svarv([[0.024, 0], [0.007, 0.11]], x, 0.24, z, farg, PUTS, { n: 12, plan: false });
      for (let k = 0; k < 5; k++) b.stam(0.027 - k * 0.0038, 0.025 - k * 0.0038, 0.007, x, 0.247 + k * 0.021, z, 0xb8944f, PUTS, 12);
      b.stam(0.026, 0.022, 0.007, x, 0.35, z, 0xb8944f, PUTS, 14);
      b.svarv([[0.002, 0], [0.018, 0.012], [0.022, 0.022], [0.014, 0.018], [0.002, 0.012]], x, 0.36, z, 0xb8944f, PUTS, { n: 14, plan: false });
      b.svarv([[0.002, 0], [0.01, 0.01], [0.002, 0.026]], x, 0.383, z, 0xb8944f, PUTS, { n: 10, plan: false });
    };
    const d = 0.35;
    chorten(d, d, 0xe4ded0); chorten(d, -d, 0xa44e3e); chorten(-d, -d, 0x5f7d57); chorten(-d, d, 0x46403b);
    b.klar(fig, 0.4);
  },

  // Dong Duong, förenklat efter planen i källorna: en avlång mur av tegel, omkring 326 × 155 m, med portar i öster och väster och tre grupper efter
  // varandra längs öst–västlig axel, skilda av murar. I väster huvudtornet med förhall mot öster och mindre torn, i mitten en lång hall med gavlar
  // och många fönster, i öster en hall med två rader om åtta tegelpelare. Dammar i nordost och sydost. Höjder och tornens form är valda
  'walled-temple-axis'(fig) {
    const b = new Bygge(), TEG = 0xae6d50, LJ = 0xc08664, MO = 0x955a43, TAK = 0x8a5140, MARK = 0xab9873, VATTEN = 0x447d99;
    const L = 1.5, D = L * 155 / 326, X = L / 2, Z = D / 2;
    b.fyr([-X, 0.006, Z], [X, 0.006, Z], [X, 0.006, -Z], [-X, 0.006, -Z], MARK, PUTS);
    const mur = (x0, z0, x1, z1, h = 0.07) => {
      const l = Math.hypot(x1 - x0, z1 - z0);
      b.i((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), () => { b.lada(l + 0.02, h, 0.026, 0, 0, 0, TEG, TEGEL, 0.003); b.lada(l + 0.026, 0.012, 0.038, 0, h, 0, MO, PUTS, 0.002); });
    };
    /** En mur tvärs över (x fast) med en port i mitten. */
    const portmur = (x, h) => {
      mur(x, -Z, x, -0.05, h); mur(x, 0.05, x, Z, h);
      for (const s of [-1, 1]) b.lada(0.055, h + 0.065, 0.032, x, 0, s * 0.052, LJ, TEGEL, 0.004);
      b.lada(0.062, 0.02, 0.15, x, h + 0.065, 0, MO, PUTS, 0.004);
    };
    mur(-X, -Z, X, -Z); mur(-X, Z, X, Z);
    portmur(-X, 0.07); portmur(X, 0.07);
    portmur(-0.2, 0.085); portmur(0.24, 0.07);
    /** Ett tegeltorn: fyrkantig sockel och kropp med pilastrar och tre avtagande våningar. */
    const torn = (x, z, w, h) => {
      b.lada(w * 1.25, h * 0.09, w * 1.25, x, 0.006, z, MO, KVADER, 0.006);
      let y = 0.006 + h * 0.09;
      b.lada(w, h * 0.38, w, x, y, z, TEG, TEGEL, 0.003);
      b.i(x, y, z, 0, () => b.runt(4, () => b.i(0, 0, w / 2, 0, () => {
        for (const s of [-0.44, -0.24, 0.24, 0.44]) b.lada(w * 0.08, h * 0.38, w * 0.06, s * w, 0, 0, LJ, TEGEL, 0.002);
        b.fonster(0, 0, w * 0.24, h * 0.27, { form: 'spets', farg: LJ, karm: w * 0.06, ruta: 0x4a332a, ut: w * 0.08 });
      })));
      y += h * 0.38;
      for (let n = 0; n < 3; n++) {
        const ww = w * (0.8 - n * 0.2), vh = h * (0.14 - n * 0.012);
        b.lada(ww * 1.3, h * 0.026, ww * 1.3, x, y, z, MO, PUTS, 0.004);
        b.lada(ww, vh, ww, x, y + h * 0.026, z, TEG, TEGEL, 0.002);
        b.i(x, y + h * 0.026, z, 0, () => b.runt(4, () => b.i(0, 0, ww / 2, 0, () => b.fonster(0, 0, ww * 0.24, vh * 0.72, { form: 'spets', farg: LJ, karm: ww * 0.07, ruta: 0x4a332a, ut: ww * 0.06 }))));
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.stam(ww * 0.07, 0.002, vh * 0.75, x + sx * ww * 0.56, y + h * 0.026, z + sz * ww * 0.56, LJ, PUTS, 6);
        y += h * 0.026 + vh;
      }
      b.svarv([[w * 0.13, 0], [w * 0.16, h * 0.03], [w * 0.07, h * 0.07], [0, h * 0.13]], x, y, z, LJ, PUTS, { n: 10, plan: false });
    };
    // Västra gruppen: huvudtornet, den långa förhallen mot öster och mindre torn i en fyrkant runt om
    torn(-0.52, 0, 0.17, 0.62);
    b.gavelhus(0.15, 0.085, 0.085, 0.05, -0.36, 0.006, 0, TEG, TEGEL, MO, PUTS);
    for (const [x, z] of [[-0.67, -0.24], [-0.52, -0.25], [-0.36, -0.24], [-0.67, 0.24], [-0.52, 0.25], [-0.36, 0.24], [-0.68, 0]]) torn(x, z, 0.062, 0.25);
    // Mittgruppen: en lång hall i öst–väst, med dörrar i gavlarna och fönster längs långsidorna
    b.gavelhus(0.34, 0.085, 0.13, 0.07, 0.02, 0.006, 0, TEG, TEGEL, TAK);
    for (const s of [-1, 1]) {
      b.i(0.02, 0.006, 0, s > 0 ? 0 : PI, () => b.i(0, 0, 0.066, 0, () => b.rad(7, 0.28, px => b.fonster(px, 0.026, 0.018, 0.038, { form: 'rak', farg: LJ, karm: 0.004, ruta: 0x4a332a }))));
      b.i(0.02 + s * 0.171, 0.006, 0, s * PI / 2, () => b.fonster(0, 0, 0.034, 0.062, { form: 'rak', farg: LJ, karm: 0.006, ruta: 0x4a332a }));
    }
    // Östra gruppen: en öppen hall med två rader om åtta fyrkantiga tegelpelare under ett tegeltak
    b.lada(0.38, 0.016, 0.17, 0.49, 0.006, 0, MO, KVADER, 0.003);
    for (let k = 0; k < 8; k++) for (const s of [-1, 1]) b.lada(0.022, 0.1, 0.022, 0.325 + k * 0.047, 0.022, s * 0.056, LJ, TEGEL, 0.002);
    b.par(s => b.lada(0.36, 0.012, 0.018, 0.49, 0.122, s * 0.056, 0x74553c, TRA, 0.002));
    b.fritt(() => b.sadeltak(0.4, 0.07, 0.17, 0.49, 0.134, 0, TAK, PANNOR));
    // Tre dammar inom muren: två i nordost och en i sydost
    for (const [x, z, w, d] of [[0.41, -0.255, 0.14, 0.11], [0.6, -0.255, 0.14, 0.11], [0.57, 0.25, 0.17, 0.12]]) {
      b.fyr([x - w / 2, 0.01, z + d / 2], [x + w / 2, 0.01, z + d / 2], [x + w / 2, 0.01, z - d / 2], [x - w / 2, 0.01, z - d / 2], VATTEN, PUTS);
      for (const s of [-1, 1]) { b.lada(w + 0.014, 0.014, 0.012, x, 0.004, z + s * d / 2, MO, PUTS, 0.002); b.lada(0.012, 0.014, d, x + s * w / 2, 0.004, z, MO, PUTS, 0.002); }
    }
    b.klar(fig, 0.3);
  },
};
