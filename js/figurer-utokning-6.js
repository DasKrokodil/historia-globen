// 3D-figurer (#5654): omgång 6 av utökningen, tempel, stupor, kloster, moskéer och kyrkor som saknar bild. Regler som i js/figurer-utokning-4.js:
// +y upp, +z fram, marken i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Bara byggnader:
// inga människor, gudabilder, statyer eller reliefer med gestalter. Det som är valt eller förlorat sägs i händelsens figureNote. Källa och val per
// figur: docs/beslut/2027-01-01-figurer-omgang-6.md. Materialen och skuggorna kommer ur js/figurer-murverk.js.
import { THREE } from './globe.js';
import { Bygge, PUTS, KVADER, TEGEL, PANNOR, TRA, PLAT, BERG, MORK } from './figurer-murverk.js';
import { sten } from './figurer-byggdelar.js';
import { brus3 } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2;
const slump = (a, b = 0) => brus3(a * 7.31 + 0.5, b * 3.17 + 0.5);
const blanda = (a, b, t) => a + (b - a) * t;
const GULD = 0xc9a04e, VIT = 0xe4dfd0;

/** Ett litet träd: stam och rundad krona. */
function trad(b, x, z, h, farg, fro = 1, y = 0) {
  b.stam(h * 0.05, h * 0.035, h * 0.55, x, y, z, 0x6a5440, TRA, 6);
  sten(b, h * 0.65, h * 0.5, h * 0.65, x, y + h * 0.48, z, farg, { kant: 0.9, ojamn: 0.5, fro, nu: 8, nv: 5, yta: PUTS });
}
/** Trappa som stiger mot -z: framkanten i z, n steg, hela höjden h. */
function trappa(b, bredd, h, djup, n, x, y, z, farg, yta = KVADER) {
  for (let k = 0; k < n; k++) b.lada(bredd, h * (k + 1) / n, djup / n + 0.001, x, y, z - djup * (k + 0.5) / n, farg, yta, 0.001);
}
/** Rad med krenelering (spetsiga, trappstegsformade merloner) längs x, mitt i (x, y, z). */
function merloner(b, langd, h, x, y, z, farg, n) {
  for (let q = 0; q < n; q++) {
    const px = x - langd / 2 + (q + 0.5) * langd / n, w = langd / n * 0.66;
    b.lada(w, h * 0.45, 0.014, px, y, z, farg, PUTS, 0.001);
    b.lada(w * 0.62, h * 0.33, 0.014, px, y + h * 0.45, z, farg, PUTS, 0.001);
    b.lada(w * 0.24, h * 0.22, 0.014, px, y + h * 0.78, z, farg, PUTS, 0.001);
  }
}

export const utokning6 = {
  // Beltemplet i Palmyra: 41 korintiska pelare i en ring runt en lång cella (8 på kortsidorna, 15 på långsidorna med en öppning för ingången),
  // förgyllda bronskapitäl, ingång i västra långsidan, fönster högt i långväggarna, trapptorn i tre hörn och ett plant tak med krenelering.
  // Krämfärgad kalksten. Framsidan (+z) är den västra. Podiet och gårdens golv är förenklade
  'colonnaded-temple'(fig) {
    const b = new Bygge(), STEN = 0xd6c39c, LJ = 0xe3d3ae, MO = 0xb8a47e, H = 0.33, Y = 0.075;
    b.lada(1.38, 0.025, 0.86, 0, 0, 0, 0xbfae89, KVADER, 0.006);
    b.lada(1.24, 0.03, 0.7, 0, 0.025, 0, MO, KVADER, 0.005);
    b.lada(1.19, 0.022, 0.65, 0, 0.053, 0, STEN, KVADER, 0.004);
    const pelare = (x, z) => {
      b.stam(0.019, 0.019, 0.012, x, Y, z, LJ, PUTS, 10);
      b.stam(0.015, 0.0125, H - 0.04, x, Y + 0.012, z, LJ, PUTS, 10);
      b.svarv([[0.012, 0], [0.019, 0.022], [0.021, 0.028], [0, 0.028]], x, Y + H - 0.028, z, GULD, PLAT, { n: 10, plan: false });
    };
    const X = 0.56, Z = 0.29, dx = 2 * X / 14;
    for (let k = 0; k < 15; k++) { pelare(-X + k * dx, -Z); if (k !== 8) pelare(-X + k * dx, Z); }
    for (let k = 1; k < 7; k++) for (const s of [-1, 1]) pelare(s * X, -Z + k * 2 * Z / 7);
    // Bjälklaget över pelarna och taket fram till cellan
    const yt = Y + H;
    for (const s of [-1, 1]) {
      b.lada(2 * X + 0.05, 0.042, 0.06, 0, yt, s * Z, STEN, KVADER, 0.004);
      b.lada(0.06, 0.042, 2 * Z - 0.05, s * X, yt, 0, STEN, KVADER, 0.004);
    }
    b.lada(2 * X + 0.08, 0.016, 2 * Z + 0.08, 0, yt + 0.042, 0, LJ, PUTS, 0.005);
    // Cellan (omkring 39 × 16 m) innanför en dubbel pelargång
    const CX = 0.78, CZ = 0.28, CH = H + 0.06;
    b.lada(CX, CH - 0.02, CZ, 0, Y, 0, STEN, KVADER, 0.003);
    for (const s of [-1, 1]) for (const x of [-0.28, -0.17, 0.17, 0.28]) b.i(x, Y + H * 0.58, s * CZ / 2, s > 0 ? 0 : PI, () => b.fonster(0, 0, 0.032, 0.065, { form: 'rak', farg: LJ, karm: 0.006, ruta: 0x5a4a36 }));
    // Ingångsporten i västra långsidan, snett mot mitten, med trappramp
    const px = -X + 8 * dx;
    b.i(px, Y, CZ / 2, 0, () => {
      b.lada(0.14, 0.25, 0.012, 0, 0, 0.004, LJ, KVADER, 0.003);
      b.lada(0.17, 0.028, 0.026, 0, 0.25, 0.008, LJ, PUTS, 0.004);
      b.fonster(0, 0, 0.075, 0.2, { form: 'rak', farg: MO, karm: 0.012, ut: 0.018, ruta: 0x4a3a28 });
    });
    trappa(b, 0.15, Y - 0.025, 0.11, 5, px, 0.025, 0.46, LJ);
    // Takterrassen med trapptorn i tre hörn och krenelering runt om
    const ty = yt + 0.058;
    for (const [x, z] of [[-0.31, -0.08], [0.31, -0.08], [-0.31, 0.08]]) {
      b.lada(0.11, 0.075, 0.1, x, ty, z, STEN, KVADER, 0.004);
      b.lada(0.125, 0.012, 0.115, x, ty + 0.075, z, LJ, PUTS, 0.004);
      merloner(b, 0.11, 0.028, x, ty + 0.087, z + 0.045, LJ, 4);
    }
    for (const s of [-1, 1]) {
      merloner(b, 2 * X + 0.08, 0.045, 0, ty, s * (Z + 0.028), LJ, 30);
      b.i(s * (X + 0.028), ty, 0, PI / 2, () => merloner(b, 2 * Z + 0.04, 0.045, 0, 0, 0, LJ, 15));
    }
    b.klar(fig, 0.4);
  },

  // Amarāvati-stupan: trumma 49 m i diameter under en stor kupol, dekorerade plattor nertill på kupolen, fyra utskjutande altarplattformar
  // (ayaka) med fem pelare var, och ett stängsel 2,7 m högt med tre runda tvärslåar och överliggare, med ingångar i de fyra väderstrecken och
  // sittande lejon på pelare vid dem. Kupolens topp är okänd och lämnas slät. Stängslets höjd är överdriven; inga reliefer med gestalter
  'great-stupa'(fig) {
    const b = new Bygge(), KALK = 0xd9d0bb, LJ = 0xe6dfcc, MO = 0xb7ab92, TEG = 0xb0876a;
    const R = 0.47, Rr = 0.6, Hd = 0.14;
    b.svarv([[0.66, 0], [0.66, 0.014], [0, 0.014]], 0, 0, 0, 0xbcae90, KVADER, { n: 56, plan: false });
    b.svarv([[R + 0.012, 0], [R + 0.012, 0.025], [R, 0.03], [R, Hd], [R + 0.016, Hd + 0.005], [R + 0.016, Hd + 0.022], [R - 0.01, Hd + 0.03]], 0, 0.012, 0, KALK, KVADER, { n: 56, plan: false });
    const yk = Hd + 0.04;
    b.kupol(R - 0.018, 0, yk, 0, LJ, PUTS, { h: 0.9, n: 56 });
    // Plattorna nertill på kupolen och runt trumman
    for (let k = 0; k < 44; k++) b.i(0, 0, 0, k / 44 * TV + 0.04, () => {
      b.lada(0.048, 0.075, 0.012, 0, 0.045, R + 0.002, k % 2 ? MO : LJ, PUTS, 0.002);
      b.i(0, yk + 0.008, R - 0.024, [-0.13, 0, 0], () => b.lada(0.05, 0.085, 0.01, 0, 0, 0, k % 2 ? LJ : MO, PUTS, 0.002));
    });
    // Ayaka-plattformarna med fem pelare
    for (let v = 0; v < 4; v++) b.i(0, 0, 0, v * PI / 2, () => {
      b.lada(0.25, Hd + 0.012, 0.09, 0, 0.012, R + 0.018, KALK, KVADER, 0.005);
      b.lada(0.27, 0.014, 0.1, 0, Hd + 0.024, R + 0.02, LJ, PUTS, 0.004);
      for (let q = 0; q < 5; q++) {
        const x = (q - 2) * 0.052;
        b.stam(0.012, 0.01, 0.15, x, Hd + 0.036, R + 0.04, LJ, PUTS, 8);
        b.lada(0.028, 0.02, 0.028, x, Hd + 0.186, R + 0.04, LJ, PUTS, 0.004);
      }
    });
    // Stängslet: stolpar, tre runda slåar, överliggare, runda medaljonger, och vid ingångarna går det ut från stupan
    const H = 0.085, stolpe = (x, z) => {
      b.stang([x, 0.01, z], [x, H, z], 0.0105, KALK, PUTS, 8);
      b.svarv([[0.0125, 0], [0.0125, 0.006], [0, 0.006]], x, H - 0.006, z, LJ, PUTS, { n: 8, plan: false });
    };
    const mur = (p, medaljong = true) => {
      const [a, c] = p, l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 0.043)), v = Math.atan2(-(c[1] - a[1]), c[0] - a[0]);
      for (let k = 0; k <= n; k++) stolpe(blanda(a[0], c[0], k / n), blanda(a[1], c[1], k / n));
      for (const y of [0.028, 0.048, 0.068]) b.stang([a[0], y, a[1]], [c[0], y, c[1]], 0.005, MO, PUTS, 6);
      b.stang([a[0], H + 0.006, a[1]], [c[0], H + 0.006, c[1]], 0.01, LJ, PUTS, 8);
      if (medaljong) for (let k = 0; k < n; k++) b.i(blanda(a[0], c[0], (k + 0.5) / n), 0.048, blanda(a[1], c[1], (k + 0.5) / n), v, () => b.i(0, 0, 0, [PI / 2, 0, 0], () => b.svarv([[0.013, -0.008], [0.013, 0.008], [0, 0.009]], 0, 0, 0, MO, PUTS, { n: 10, plan: false })));
    };
    const halv = 0.14;
    for (let v = 0; v < 4; v++) b.i(0, 0, 0, v * PI / 2, () => {
      const pts = Array.from({ length: 11 }, (_, k) => { const a = halv + k / 10 * (PI / 2 - 2 * halv); return [Math.sin(a) * Rr, Math.cos(a) * Rr]; });
      for (let k = 0; k < 10; k++) mur([pts[k], pts[k + 1]]);
      const x = Math.sin(halv) * Rr, z = Math.cos(halv) * Rr;
      for (const s of [-1, 1]) {
        mur([[s * x, z], [s * x, z + 0.1]], false);
        // Lejon på pelare vid ingången
        b.stam(0.013, 0.012, 0.16, s * (x + 0.028), 0.012, z + 0.1, LJ, PUTS, 10);
        b.lada(0.036, 0.012, 0.044, s * (x + 0.028), 0.172, z + 0.1, LJ, PUTS, 0.003);
        b.i(s * (x + 0.028), 0.184, z + 0.1, 0, () => {
          sten(b, 0.028, 0.03, 0.034, 0, 0, -0.003, KALK, { kant: 0.9, ojamn: 0.04, nu: 8, nv: 5, yta: PUTS });
          sten(b, 0.022, 0.024, 0.022, 0, 0.022, 0.011, KALK, { kant: 0.9, ojamn: 0.05, nu: 8, nv: 5, yta: PUTS });
        });
      }
    });
    for (const [x, z] of [[-0.18, 0.72], [0.18, 0.72]]) b.lada(0.028, 0.012, 0.028, x, 0, z, TEG, TEGEL, 0.003);
    b.klar(fig, 0.4);
  },

  // Stora moskén i Samarra: minareten Malwiya, 52 m hög och 33 m bred nertill, en spiralramp som går fem varv motsols upp till en rund avsats
  // med spetsbågiga nischer, på en låg plattform. Bakom står ett stycke av moskéns tegelmur med halvrunda torn. Murbiten och avståndet är valda
  'spiral-minaret'(fig) {
    const b = new Bygge(), STEN = 0xc39a66, LJ = 0xd2ab76, MO = 0xa27d52, SKUGGA = 0x5a4430;
    const N = 5, y0 = 0.1, H = 0.98, r0 = 0.36, r1 = 0.1, S = 40;
    b.lada(0.9, 0.045, 0.9, 0, 0, 0, MO, KVADER, 0.008);
    b.lada(0.82, 0.055, 0.82, 0, 0.045, 0, STEN, TEGEL, 0.006);
    trappa(b, 0.16, 0.1, 0.12, 7, 0, 0, 0.57, LJ);
    const y = t => y0 + H * (t / N), r = t => blanda(r0, r1, t / N);
    const P = (v, rr, yy) => [Math.sin(v) * rr, yy, Math.cos(v) * rr];
    for (let k = 0; k < N * S; k++) {
      const t = k / S, u = (k + 1) / S, v = t * TV, w = u * TV;
      const ner = s => (s < 1 ? y0 : y(s - 1));
      // Ytterväggen under rampen, räcket längs kanten och rampens golv in till nästa varv
      b.fyr(P(v, r(t), ner(t)), P(w, r(u), ner(u)), P(w, r(u) - 0.005, y(u)), P(v, r(t) - 0.005, y(t)), STEN, TEGEL);
      b.fyr(P(v, r(t) - 0.005, y(t)), P(w, r(u) - 0.005, y(u)), P(w, r(u) - 0.01, y(u) + 0.018), P(v, r(t) - 0.01, y(t) + 0.018), LJ, PUTS);
      const ri = s => (s >= N - 1 ? r1 * 0.94 : r(s + 1) - 0.006);
      b.fyr(P(v, r(t) - 0.005, y(t)), P(w, r(u) - 0.005, y(u)), P(w, ri(u), y(u)), P(v, ri(t), y(t)), MO, PUTS);
    }
    const topp = y0 + H * (N - 1) / N;
    b.svarv([[r1 * 0.94, 0], [r1 * 0.94, H / N + 0.16], [r1 * 1.04, H / N + 0.165], [r1 * 1.04, H / N + 0.185], [0, H / N + 0.19]], 0, topp, 0, STEN, TEGEL, { n: 32, plan: false });
    for (let k = 0; k < 8; k++) b.i(0, 0, 0, k / 8 * TV, () => b.i(0, y0 + H + 0.045, r1 * 0.94, 0, () => b.fonster(0, 0, 0.036, 0.08, { form: 'spets', farg: LJ, karm: 0.007, ruta: SKUGGA })));
    // Muren bakom, med halvrunda torn och små fönster
    const z = -0.66, L = 1.36, Hm = 0.22;
    b.lada(L, Hm, 0.05, 0, 0, z, STEN, TEGEL, 0.004);
    b.lada(L + 0.01, 0.018, 0.062, 0, Hm, z, LJ, PUTS, 0.004);
    for (let k = 0; k <= 8; k++) {
      const x = -L / 2 + k * L / 8;
      b.svarv([[0.042, 0], [0.038, Hm + 0.01], [0, Hm + 0.012]], x, 0, z + 0.025, LJ, TEGEL, { n: 16, plan: false, fran: -PI / 2, varv: PI });
    }
    for (let k = 0; k < 8; k++) b.i(-L / 2 + (k + 0.5) * L / 8, 0.12, z + 0.0255, 0, () => b.par(s => b.fonster(s * 0.028, 0, 0.018, 0.05, { form: 'spets', farg: LJ, karm: 0.004, ruta: SKUGGA })));
    for (const s of [-1, 1]) b.lada(0.05, Hm, 0.34, s * (L / 2), 0, z + 0.18, STEN, TEGEL, 0.004);
    b.klar(fig, 0.4);
  },

  // Anandatemplet i Bagan: korsformad plan, en kvadratisk kärna med välvda portikar åt alla fyra håll, vitputsade väggar (12 m), två svängda
  // tak och fyra avsmalnande terrasser, ett förgyllt spetsigt torn med paraplyspira (hti) till omkring 51 m, och små stupor i hörnen och över
  // entréerna. Skulpturer, plattor och buddhor utelämnas. Avsatsernas och portikarnas detaljer är förenklade
  'gilded-spire-temple'(fig) {
    const b = new Bygge(), V = 0xdfd9c9, LJ = 0xece7da, MO = 0x6d6458, TAK = 0x574d42, H = 0.18, S = 0.8;
    const stupa = (x, y, z, r, farg = GULD) => b.svarv([[r, 0], [r, r * 0.8], [r * 1.18, r], [r * 0.9, r * 1.7], [r * 0.35, r * 2.4], [r * 0.42, r * 2.9], [r * 0.14, r * 3.3], [0, r * 4.6]], x, y, z, farg, PLAT, { n: 12, plan: false });
    b.lada(1.42, 0.022, 1.42, 0, 0, 0, 0xbdae90, KVADER, 0.005);
    b.lada(S + 0.06, 0.028, S + 0.06, 0, 0.022, 0, MO, KVADER, 0.005);
    const golv = 0.05;
    b.lada(S * 0.82, H, S * 0.82, 0, golv, 0, V, PUTS, 0.004);
    b.runt(4, () => {
      // Portiken: bred, med välvt tak, spetsig gavel och liten stupa
      b.i(0, golv, 0.5, 0, () => {
        b.lada(0.3, H * 0.86, 0.3, 0, 0, 0, V, PUTS, 0.004);
        b.lada(0.33, 0.014, 0.33, 0, H * 0.86, 0, MO, PUTS, 0.004);
        b.sadeltak(0.31, 0.085, 0.3, 0, H * 0.86 + 0.014, 0, TAK, PANNOR, 0.01);
        b.i(0, 0, 0.1508, 0, () => {
          b.fonster(0, 0, 0.09, 0.14, { form: 'spets', farg: LJ, karm: 0.018, ut: 0.014, ruta: 0x4a3b2a });
          b.par(s => b.fonster(s * 0.108, 0.04, 0.035, 0.07, { form: 'spets', farg: LJ, karm: 0.007 }));
        });
        b.skiva([[-0.085, 0], [0.085, 0], [0.045, 0.05], [0, 0.12], [-0.045, 0.05]], 0.012, 0.152, LJ, PUTS);
        stupa(0, H * 0.86 + 0.1, 0.13, 0.02);
        b.par(s => stupa(s * 0.15, H * 0.86 + 0.014, 0.14, 0.014, LJ));
      });
      // Väggarnas pilastrar och fönster i kärnans sidor
      b.i(0, golv, S * 0.41, 0, () => b.par(s => {
        for (const x of [0.17, 0.235, 0.32]) b.lada(0.014, H, 0.012, s * x, 0, 0.004, LJ, PUTS, 0.002);
        b.fonster(s * 0.203, 0.04, 0.03, 0.075, { form: 'spets', farg: LJ, karm: 0.007 });
        b.fonster(s * 0.277, 0.04, 0.03, 0.075, { form: 'spets', farg: LJ, karm: 0.007 });
      }));
      stupa(S * 0.39, golv + H, S * 0.39, 0.026);
    });
    // Två svängda tak och fyra avsmalnande terrasser
    let y = golv + H;
    b.lada(S * 0.86, 0.016, S * 0.86, 0, y, 0, MO, PUTS, 0.005);
    y += 0.016;
    for (const [w, h] of [[0.74, 0.055], [0.6, 0.05]]) {
      b.svangtak(w, w, h, w * 0.72, 0, y, 0, TAK, PANNOR, { svang: -0.4, lyft: 0, n: 8 });
      y += h;
      b.lada(w * 0.72, 0.035, w * 0.72, 0, y, 0, V, PUTS, 0.004);
      y += 0.035;
    }
    for (let k = 0; k < 4; k++) {
      const w = 0.44 - k * 0.065;
      b.lada(w, 0.034, w, 0, y, 0, V, PUTS, 0.003);
      b.lada(w + 0.025, 0.012, w + 0.025, 0, y + 0.034, 0, MO, PUTS, 0.004);
      b.runt(4, () => { for (let q = 0; q <= 4 - k; q++) stupa(-w / 2 + q * w / (4 - k + 0.001), y + 0.046, w / 2, 0.011, q % 2 ? LJ : GULD); });
      y += 0.046;
    }
    // Tornet: förgylld spetsig kropp med räfflor och hti
    const tornet = [[0.09, 0], [0.096, 0.03], [0.086, 0.09], [0.064, 0.16], [0.045, 0.215], [0.05, 0.228], [0.026, 0.25], [0.016, 0.3]];
    b.svarv(tornet, 0, y, 0, GULD, PLAT, { n: 12, plan: false });
    for (const [r, h] of [[0.101, 0.03], [0.094, 0.075], [0.081, 0.12], [0.065, 0.165]]) b.svarv([[r, 0], [r, 0.007], [r * 0.8, 0.012]], 0, y + h, 0, 0xae8636, PLAT, { n: 12, plan: false });
    stupa(0, y + 0.295, 0, 0.022);
    b.spira(0, y + 0.37, 0, 0.08, GULD, 0.011);
    b.klar(fig, 0.5);
  },

  // Sextio kupolernas moské i Bagerhat: 45 × 31 m, tjocka sluttande tegelmurar, fyra runda torn i hörnen med små kupoler, elva spetsbågiga
  // portar i östra fasaden (här framåt) och sju på kortsidorna, och 77 låga kupoler i sju rader om elva, där mittraden har sju fyrsidiga
  // bengaliska tak. Taklinjen är lätt välvd. Murhöjd och detaljer är förenklade
  'many-domed-mosque'(fig) {
    const b = new Bygge(), TEG = 0xa5603f, LJ = 0xbd7b55, MO = 0x874c34, SKUGGA = 0x4a2d22, W = 1.2, D = 0.82, H = 0.2;
    b.lada(W + 0.16, 0.02, D + 0.16, 0, 0, 0, 0x9c8a66, KVADER, 0.005);
    const yta = x => H + 0.035 * Math.cos(x / (W / 2) * PI / 2);
    b.lada(W, H - 0.02, D, 0, 0.02, 0, TEG, TEGEL, 0.01);
    // Den välvda gesimsen fram och bak
    for (const s of [-1, 1]) {
      const n = 24;
      for (let k = 0; k < n; k++) {
        const a = -W / 2 + k * W / n, c = a + W / n, z = s * (D / 2 + 0.006);
        const F = [[a, H - 0.004, z], [c, H - 0.004, z], [c, yta(c), z], [a, yta(a), z]];
        if (s < 0) F.reverse();
        b.fyr(F[0], F[1], F[2], F[3], TEG, TEGEL);
        b.stang([a, yta(a), z], [c, yta(c), z], 0.009, LJ, PUTS, 6);
        b.stang([a, H - 0.012, z], [c, H - 0.012, z], 0.006, MO, PUTS, 6);
      }
      b.stang([s * (W / 2 + 0.004), H, -D / 2], [s * (W / 2 + 0.004), H, D / 2], 0.009, LJ, PUTS, 6);
    }
    // Portarna: elva i fram- och baksidan, sju på kortsidorna
    for (const s of [-1, 1]) {
      b.i(0, 0.02, s * D / 2, s > 0 ? 0 : PI, () => b.rad(11, W * 0.84, (x, k) => {
        if (s < 0 && k !== 5) return;
        const mitt = s > 0 && k === 5;
        b.fonster(x, 0, mitt ? 0.066 : 0.048, mitt ? 0.15 : 0.125, { form: 'spets', farg: LJ, karm: mitt ? 0.016 : 0.01, ut: 0.012, ruta: SKUGGA });
      }));
      b.i(s * W / 2, 0.02, 0, s * PI / 2, () => b.rad(7, D * 0.74, x => b.fonster(x, 0, 0.046, 0.12, { form: 'spets', farg: LJ, karm: 0.009, ut: 0.012, ruta: SKUGGA })));
    }
    // Hörntornen
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (W / 2 + 0.012), z = sz * (D / 2 + 0.012);
      b.svarv([[0.068, 0], [0.058, H], [0.068, H + 0.008], [0.068, H + 0.022], [0.052, H + 0.028], [0.05, H + 0.1], [0.063, H + 0.108], [0.063, H + 0.122], [0, H + 0.122]], x, 0, z, LJ, TEGEL, { n: 24, plan: false });
      b.kupol(0.05, x, H + 0.122, z, MO, PUTS, { h: 1.05, n: 24 });
      b.spira(x, H + 0.17, z, 0.035, MO, 0.006);
    }
    // 77 kupoler i sju rader om elva, mittraden med fyrsidiga tak
    const dx = W * 0.88 / 10, dz = D * 0.82 / 6;
    for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) {
      const x = (i - 5) * dx, z = (j - 3) * dz, y0 = yta(x) - 0.012;
      b.lada(dx * 0.92, 0.02, dz * 0.92, x, y0 - 0.012, z, TEG, TEGEL, 0.003);
      if (i === 5) b.svangtak(dx * 0.96, dz * 0.9, 0.06, 0.03, x, y0 + 0.008, z, LJ, TEGEL, { svang: -0.25, lyft: 0, n: 4 });
      else b.kupol(0.043, x, y0 + 0.006, z, LJ, PUTS, { h: 0.78, n: 14 });
    }
    b.klar(fig, 0.45);
  },

  // Fredagsmoskén i Malé: murar av huggen korall på en profilerad sockel med snidade band, mörka öppningar, ett tak i tre våningar av korrugerad
  // plåt (från början halmtak), en mur runt gården och en stor rund blå och vit minaret (1675) med bred fot, avsatser och metallband.
  // Gravstenarna och mausoleerna på gården visas inte. Måtten är valda (källan anger inga)
  'coral-stone-mosque'(fig) {
    const b = new Bygge(), KORALL = 0xb9ad93, LJ = 0xcbc0a6, MO = 0x7d735f, PLATE = 0xaeb2b0, BLA = 0x3f6b8c, VITT = 0xe6e3d8;
    b.lada(1.34, 0.014, 0.92, 0, 0, 0, 0xc9bd9c, KVADER, 0.004);
    b.i(-0.2, 0.014, -0.03, 0, () => {
      const W = 0.68, D = 0.5;
      for (const [y, ut, h, f] of [[0, 0.05, 0.022, MO], [0.022, 0.032, 0.014, KORALL], [0.036, 0.018, 0.035, LJ], [0.071, 0.03, 0.012, MO]]) b.lada(W + ut * 2, h, D + ut * 2, 0, y, 0, f, KVADER, 0.006);
      b.lada(W, 0.17, D, 0, 0.083, 0, KORALL, KVADER, 0.003);
      b.lada(W + 0.02, 0.01, D + 0.02, 0, 0.15, 0, LJ, PUTS, 0.003);
      b.runt(4, k => {
        const br = k % 2 ? D : W, dj = (k % 2 ? W : D) / 2;
        b.i(0, 0, dj, 0, () => {
          for (let q = 0; q < br / 0.028 - 1; q++) b.lada(0.014, 0.022, 0.006, -br / 2 + 0.028 + q * 0.028, 0.042, 0.018, MO, PUTS, 0.001);
          b.rad(k % 2 ? 3 : 5, br * 0.74, (x, q) => b.fonster(x, 0.09, k % 2 === 0 && q === 2 ? 0.062 : 0.046, k % 2 === 0 && q === 2 ? 0.14 : 0.085, { form: 'rak', farg: LJ, karm: 0.007, ruta: 0x2e2a25, post: 1, tvar: 1 }));
          for (let q = 0; q < 5; q++) b.lada(0.008, 0.16, 0.006, -br / 2 + 0.008 + q * (br - 0.016) / 4, 0.085, 0.001, LJ, PUTS, 0.001);
        });
      });
      // Tre våningar plåttak ovanför varandra, med en kort vägg mellan dem
      b.svangtak(W + 0.22, D + 0.22, 0.055, W * 0.72, 0, 0.255, 0, PLATE, PLAT, { svang: 0, lyft: 0, n: 10, topp: 0.6 });
      b.lada(W * 0.8, 0.075, D * 0.62, 0, 0.27, 0, MO, TRA, 0.003);
      b.svangtak(W * 0.98, D * 0.95, 0.05, W * 0.5, 0, 0.34, 0, PLATE, PLAT, { svang: 0, lyft: 0, n: 10, topp: 0.7 });
      b.lada(W * 0.56, 0.07, D * 0.36, 0, 0.355, 0, MO, TRA, 0.003);
      b.svangtak(W * 0.72, D * 0.6, 0.085, 0.3, 0, 0.42, 0, PLATE, PLAT, { svang: 0, lyft: 0, n: 10 });
      trappa(b, 0.11, 0.083, 0.07, 4, 0, 0, D / 2 + 0.11, MO);
    });
    // Minareten: bred fot som en skorsten, avsatser i blått och vitt med metallband
    const mx = 0.45, mz = 0.1;
    b.svarv([[0.14, 0], [0.135, 0.03], [0.105, 0.09], [0.1, 0.2], [0.113, 0.21], [0.113, 0.222], [0.088, 0.228]], mx, 0.014, mz, [VITT, VITT, VITT, BLA, BLA, VITT, VITT], PUTS, { n: 24, plan: false });
    let y = 0.242;
    for (const [r, h] of [[0.086, 0.14], [0.066, 0.12], [0.048, 0.085]]) {
      b.svarv([[r, 0], [r * 0.96, h]], mx, y, mz, VITT, PUTS, { n: 24, plan: false });
      for (const q of [0.12, 0.5, 0.86]) b.svarv([[r * 1.04, 0], [r * 1.04, 0.018]], mx, y + q * h, mz, BLA, PUTS, { n: 24, plan: false });
      b.svarv([[r * 0.96, 0], [r * 1.22, 0.008], [r * 1.22, 0.02], [0, 0.022]], mx, y + h, mz, LJ, PUTS, { n: 24, plan: false });
      for (let k = 0; k < 10; k++) b.i(mx, y + h + 0.02, mz, k / 10 * TV, () => b.lada(0.006, 0.026, 0.006, 0, 0, r * 1.14, MO, PLAT, 0));
      b.i(mx, y + h * 0.28, mz, 0, () => b.fonster(0, 0, 0.022, 0.045, { form: 'rund', farg: BLA, karm: 0.004, ut: r + 0.002 }));
      y += h + 0.02;
    }
    b.kupol(0.038, mx, y, mz, BLA, PLAT, { h: 1.3, lok: 0.12, n: 20 });
    b.spira(mx, y + 0.048, mz, 0.04, MO, 0.007);
    // Muren runt gården, med port framåt
    const mur = (w, d, x, z) => { b.lada(w, 0.05, d, x, 0.014, z, LJ, KVADER, 0.004); b.lada(w + 0.006, 0.01, d + 0.006, x, 0.064, z, KORALL, PUTS, 0.002); };
    mur(1.3, 0.022, 0, -0.44);
    mur(0.022, 0.88, -0.65, 0); mur(0.022, 0.88, 0.65, 0);
    mur(0.5, 0.022, -0.4, 0.44); mur(0.6, 0.022, 0.35, 0.44);
    for (const x of [-0.15, 0.05]) { b.lada(0.036, 0.1, 0.036, x, 0.014, 0.44, LJ, KVADER, 0.004); b.spira(x, 0.114, 0.44, 0.03, MO, 0.012); }
    b.klar(fig, 0.5);
  },

  // Wat Xieng Thong i Luang Prabang: simen (huvudbyggnaden) med nio svepande, överlappande takdelar nästan ner till marken, förgyllda småspiror
  // (dok so fa) mitt på nocken, horn vid gavelspetsarna, röda och svarta väggar med gyllene schabloner och en vit plattform med trappa.
  // Trädgårdens småkapell, naga-huvuden och skulpturer utelämnas. Takdelarnas mått är valda efter foto
  'cascading-roof-temple'(fig) {
    const b = new Bygge(), TAK = 0x6b4536, LIST = 0xd8cbaa, SVART = 0x2f2622, ROD = 0x7a2f24, GRON = 0x3f7a55;
    b.lada(0.98, 0.028, 1.24, 0, 0, 0, VIT, PUTS, 0.006);
    b.lada(0.9, 0.028, 1.14, 0, 0.028, 0, 0xd5cfc0, PUTS, 0.006);
    const golv = 0.056;
    trappa(b, 0.28, golv, 0.1, 4, 0, 0, 0.72, VIT, PUTS);
    for (const s of [-1, 1]) {
      b.lada(0.035, 0.09, 0.14, s * 0.165, 0, 0.66, VIT, PUTS, 0.006);
      for (const z of [-0.57, 0.57]) { b.lada(0.028, 0.06, 0.028, s * 0.43, golv, z, VIT, PUTS, 0.004); b.spira(s * 0.43, golv + 0.06, z, 0.06, GRON, 0.014); }
      for (let q = 0; q < 12; q++) b.lada(0.014, 0.038, 0.014, s * 0.43, golv, -0.52 + q * 0.095, VIT, PUTS, 0.002);
    }
    // Väggarna: röda med mörka fält och gyllene dekor
    const W = 0.4, L = 0.82, H = 0.2;
    b.lada(W, H, L, 0, golv, -0.04, ROD, PUTS, 0.004);
    for (const s of [-1, 1]) b.i(s * W / 2, golv, -0.04, s * PI / 2, () => b.rad(5, L * 0.78, x => {
      b.fonster(x, 0.035, 0.05, 0.11, { form: 'rak', farg: GULD, karm: 0.008, ruta: 0x3a2a1c });
      b.lada(0.012, H, 0.008, x + 0.068, 0, 0.002, GULD, PLAT, 0.001);
    }));
    b.i(0, golv, L / 2 - 0.04, 0, () => {
      b.lada(W * 0.98, H, 0.006, 0, 0, 0.002, SVART, PUTS, 0.001);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) if (Math.abs(i - 4) > 1 || j > 3) b.lada(0.014, 0.014, 0.003, (i - 4) * 0.042, 0.018 + j * 0.03, 0.006, GULD, PLAT, 0.003);
      b.fonster(0, 0, 0.09, 0.15, { form: 'spets', farg: GULD, karm: 0.016, ut: 0.012, ruta: 0x571e16 });
      b.par(s => b.fonster(s * 0.14, 0, 0.044, 0.1, { form: 'spets', farg: GULD, karm: 0.009, ut: 0.01, ruta: 0x571e16 }));
    });
    // Förstugans pelare
    for (const x of [-0.17, -0.08, 0.08, 0.17]) { b.stam(0.016, 0.013, H, x, golv, 0.47, SVART, PUTS, 10); b.stam(0.019, 0.019, 0.02, x, golv + H - 0.02, 0.47, GULD, PLAT, 10); b.stam(0.019, 0.019, 0.016, x, golv, 0.47, GULD, PLAT, 10); }
    // Ett svepande sadeltak längs z: brant i nocken, utplanat mot takfoten. z0 bak, z1 fram
    const tak = (z0, z1, X0, X1, ytopp, yfot, gavel) => {
      const N = 10, P = (s, k, z) => { const t = k / N; return [s * blanda(X0, X1, t), yfot + (ytopp - yfot) * (1 - t) ** 1.7, z]; };
      b.fritt(() => {
        for (const s of [-1, 1]) for (let k = 0; k < N; k++) {
          const F = [P(s, k, z0), P(s, k, z1), P(s, k + 1, z1), P(s, k + 1, z0)];
          if (s < 0) F.reverse();
          b.fyr(F[0], F[1], F[2], F[3], TAK, PANNOR);
          b.fyr(F[1], F[0], F[3], F[2], 0x4a2f25, PUTS);
          for (const z of [z0, z1]) b.stang(P(s, k, z), P(s, k + 1, z), 0.0085, LIST, PUTS, 6);
        }
        for (const s of [-1, 1]) {
          b.stang(P(s, N, z0), P(s, N, z1), 0.008, GULD, PLAT, 6);
          for (const z of [z0, z1]) b.stang(P(s, N, z), [s * (X1 + 0.04), yfot + 0.035, z], 0.007, GRON, PLAT, 6);
        }
      });
      b.stang([0, ytopp, z0], [0, ytopp, z1], 0.01, LIST, PUTS, 8);
      // Gavelfältet med gyllene dekor
      if (gavel) {
        const kontur = [];
        for (let k = 0; k <= 7; k++) kontur.push([blanda(X0, X1, k / N), yfot + (ytopp - yfot) * (1 - k / N) ** 1.7 - 0.012]);
        const ymin = kontur[7][1] - 0.01, alla = [...kontur.map(([x, y]) => [-x, y]).reverse(), ...kontur.slice(1)];
        b.skiva([[-kontur[7][0], ymin], [kontur[7][0], ymin], ...alla.slice().reverse()], 0.012, z1 - 0.045, 0x8a6a2a, PUTS);
        for (let j = 0; j < 4; j++) for (let i = -3 + j; i <= 3 - j; i++) sten(b, 0.022, 0.022, 0.008, i * 0.035, ymin + 0.012 + j * 0.04, z1 - 0.028, GULD, { nu: 6, nv: 4, kant: 0.8, ojamn: 0.1, yta: PLAT });
        b.spira(0, ytopp, z1, 0.13, GRON, 0.014);
        for (const s of [-1, 1]) b.spira(s * X0, ytopp - 0.004, z1, 0.06, GULD, 0.009);
      }
    };
    // Tre nivåer i tre delar: den mittersta högst, fram och bak lägre, och under varje en lägre kjol
    for (const [z0, z1, top, gavel] of [[-0.24, 0.24, 0.64, true], [0.13, 0.46, 0.56, true], [0.35, 0.58, 0.47, true]]) tak(z0, z1, 0.004, 0.21 + (top - 0.47) * 0.15, top, golv + H + 0.025, gavel);
    for (const [z0, z1, top] of [[-0.5, -0.13, 0.56], [-0.6, -0.4, 0.47]]) tak(z0, z1, 0.004, 0.21 + (top - 0.47) * 0.15, top, golv + H + 0.025, false);
    for (const [z0, z1] of [[-0.38, 0.35], [-0.55, -0.34], [0.31, 0.52]]) {
      tak(z0, z1, 0.18, 0.33, golv + H + 0.07, golv + H - 0.07, false);
    }
    // Dok so fa: förgyllda småspiror mitt på nocken
    for (let k = -3; k <= 3; k++) b.spira(0, 0.645, k * 0.016, 0.075 - Math.abs(k) * 0.014, GULD, 0.009);
    b.klar(fig, 0.6);
  },

  // Moskén i Tinmel: nästan kvadratisk (43 × 40 m) med tjocka släta tegelmurar, sju ingångar (tre i öster, tre i väster och en i norr), en
  // rektangulär minaret ovanför mihrab mitt i södra muren (framåt), som skjuter ut och ser avhuggen ut, en gård i norr (bakåt) och bönesalen
  // med nio skepp skilda av rader med spetsiga hästskobågar. Taket utelämnas så att bågraderna syns. Höjderna är valda; efter skalvet 2023
  'mountain-mosque'(fig) {
    const b = new Bygge(), TEG = 0xbc8a62, LJ = 0xcc9d73, MO = 0x9b6e4e, SKUGGA = 0x4d3526, W = 1.1, D = 1.02, H = 0.17, T = 0.04;
    b.lada(W + 0.3, 0.025, D + 0.28, 0, 0, 0, 0x9a8462, BERG, 0.01);
    const Y = 0.025;
    b.lada(W - 2 * T, 0.008, D - 2 * T, 0, Y, 0, 0xcbb08b, PUTS, 0.002);
    for (const s of [-1, 1]) {
      // Murarna i öster och väster med tre portar vardera
      b.lada(T, H, D, s * (W / 2 - T / 2), Y, 0, TEG, TEGEL, 0.004);
      b.i(s * W / 2, Y, 0, s * PI / 2, () => { for (const x of [-0.25, 0.06, 0.34]) b.fonster(x, 0, 0.06, 0.115, { form: 'spets', farg: LJ, karm: 0.014, ut: 0.012, ruta: SKUGGA }); });
    }
    b.lada(W - 2 * T, H, T, 0, Y, -D / 2 + T / 2, TEG, TEGEL, 0.004);
    b.i(0, Y, -D / 2, PI, () => b.fonster(0, 0, 0.07, 0.13, { form: 'spets', farg: LJ, karm: 0.016, ut: 0.012, ruta: SKUGGA }));
    b.lada(W - 2 * T, H, T, 0, Y, D / 2 - T / 2, TEG, TEGEL, 0.004);
    for (const [x, z, w, d] of [[0, -D / 2 + T / 2, W, T], [0, D / 2 - T / 2, W, T], [-W / 2 + T / 2, 0, T, D - 2 * T], [W / 2 - T / 2, 0, T, D - 2 * T]]) b.lada(w + 0.01, 0.012, d + 0.01, x, Y + H, z, LJ, PUTS, 0.003);
    // Bågraderna: nio skepp i nord–syd, alltså åtta rader mellan dem, i bönesalen söder om gården
    const b0 = -0.03, b1 = D / 2 - T, n = 5, steg = (b1 - b0) / n;
    const bage = (cx, w, h) => {
      const r = w / 2, kontur = [[cx - r, 0]];
      for (let k = 0; k <= 10; k++) {
        const v = k / 10 * PI, x = -Math.cos(v) * r * 1.12, s = Math.sin(v);
        kontur.push([cx + x * (k > 3 && k < 7 ? 0.9 : 1), h * 0.55 + s * h * 0.42]);
      }
      kontur.push([cx + r, 0]);
      return kontur;
    };
    for (let i = 1; i < 9; i++) {
      const x = -W / 2 + T + i * (W - 2 * T) / 9;
      b.i(x, Y + 0.008, 0, -PI / 2, () => b.skiva([[b0, 0], [b1, 0], [b1, 0.135], [b0, 0.135]], 0.018, -0.009, LJ, PUTS, Array.from({ length: n }, (_, k) => bage(b0 + (k + 0.5) * steg, steg * 0.62, 0.115).map(([a, c]) => [a, c + 0.002]))));
    }
    // Arkaderna runt gården (norr)
    const gard = (z, n2) => b.i(0, Y + 0.008, z, 0, () => b.skiva([[-W / 2 + T, 0], [W / 2 - T, 0], [W / 2 - T, 0.135], [-W / 2 + T, 0.135]], 0.018, -0.009, LJ, PUTS, Array.from({ length: n2 }, (_, k) => bage(-W / 2 + T + (k + 0.5) * (W - 2 * T) / n2, (W - 2 * T) / n2 * 0.6, 0.115).map(([a, c]) => [a, c + 0.002]))));
    gard(b0, 9);
    gard(-D / 2 + T + 0.11, 9);
    // Minareten: rektangulär, skjuter ut ur södra muren, avhuggen
    b.lada(0.29, 0.4, 0.17, 0, Y, D / 2 + 0.01, TEG, TEGEL, 0.005);
    b.lada(0.31, 0.016, 0.19, 0, Y + 0.4, D / 2 + 0.01, LJ, PUTS, 0.004);
    b.lada(0.16, 0.035, 0.1, -0.04, Y + 0.416, D / 2 + 0.01, MO, TEGEL, 0.004);
    b.i(0, Y, D / 2 + 0.096, 0, () => b.par(s => {
      b.fonster(s * 0.07, 0.24, 0.036, 0.075, { form: 'spets', farg: LJ, karm: 0.01, ruta: SKUGGA });
      b.lada(0.012, 0.4, 0.008, s * 0.138, 0, 0.002, LJ, PUTS, 0.002);
    }));
    for (const [x, z, h, f] of [[-0.62, -0.5, 0.2, 0x69713f], [0.65, -0.42, 0.24, 0x747a45], [0.64, 0.48, 0.18, 0x69713f]]) trad(b, x, z, h, f, x * 13 + z, 0.02);
    b.klar(fig, 0.5);
  },

  // Träkyrkan i Bodružal: tre sammanbyggda rum i rad öst–väst med tre torn (högst i väster, där klockorna hänger), spåntäckta tält­tak med
  // små fyrkantiga delar som bär koniska kroppar, lökkupoler och järnkors, väggar av timmer klädda med stående brädor och ett timmerstaket med
  // spåntak runt. Södra sidan är framåt. Klockstapeln från 1800-talet visas inte. Proportionerna är valda
  'three-tower-log-church'(fig) {
    const b = new Bygge(), TRAF = 0x6d4d34, LJ = 0x85603f, SPAN = 0x5b4a3e, JARN = 0x2e2b28;
    b.lada(1.28, 0.012, 0.72, 0, 0, 0, 0x8a8a54, PUTS, 0.004);
    const Y = 0.012;
    const kors = (x, y, z, h) => {
      b.stang([x, y, z], [x, y + h, z], 0.0045, JARN, PUTS, 6);
      b.stang([x - h * 0.28, y + h * 0.68, z], [x + h * 0.28, y + h * 0.68, z], 0.004, JARN, PUTS, 6);
      b.stang([x - h * 0.17, y + h * 0.47, z], [x + h * 0.17, y + h * 0.47, z], 0.0032, JARN, PUTS, 6);
    };
    const krona = (x, y, z, s) => {
      b.lada(0.085 * s, 0.065 * s, 0.085 * s, x, y, z, LJ, TRA, 0.002);
      b.svarv([[0.07 * s, 0], [0.018 * s, 0.075 * s]], x, y + 0.065 * s, z, SPAN, PANNOR, { n: 8 });
      b.svarv([[0.016 * s, 0], [0.038 * s, 0.028 * s], [0.04 * s, 0.045 * s], [0.018 * s, 0.075 * s], [0.004 * s, 0.1 * s]], x, y + 0.135 * s, z, SPAN, PLAT, { n: 16, plan: false });
      kors(x, y + 0.23 * s, z, 0.08 * s);
    };
    const rum = (x, w, d, h) => {
      b.lada(w, h, d, x, Y, 0, TRAF, TRA, 0.003);
      for (let q = 0; q <= w / 0.028; q++) for (const s of [-1, 1]) b.lada(0.007, h, 0.005, x - w / 2 + q * w / Math.round(w / 0.028), Y, s * d / 2, LJ, TRA, 0.001);
      b.lada(w + 0.035, 0.012, d + 0.035, x, Y + h, 0, SPAN, PANNOR, 0.003);
    };
    // Koret i öster (+x)
    rum(0.27, 0.2, 0.22, 0.17);
    b.svangtak(0.26, 0.28, 0.14, 0.04, 0.27, Y + 0.18, 0, SPAN, PANNOR, { svang: 0.1, lyft: 0, n: 8 });
    krona(0.27, Y + 0.3, 0, 0.82);
    // Skeppet, störst, i mitten
    rum(-0.02, 0.36, 0.3, 0.22);
    b.svangtak(0.44, 0.38, 0.19, 0.08, -0.02, Y + 0.23, 0, SPAN, PANNOR, { svang: 0.12, lyft: 0, n: 10 });
    krona(-0.02, Y + 0.4, 0, 1.05);
    // Västtornet: prismaformat och högst, med ljudluckor
    rum(-0.34, 0.25, 0.25, 0.22);
    b.svangtak(0.31, 0.31, 0.06, 0.2, -0.34, Y + 0.23, 0, SPAN, PANNOR, { svang: 0, lyft: 0, n: 6 });
    b.lada(0.17, 0.37, 0.17, -0.34, Y + 0.24, 0, TRAF, TRA, 0.004);
    b.i(-0.34, Y, 0, 0, () => b.runt(4, () => b.i(0, 0, 0.0855, 0, () => {
      for (let q = 0; q <= 5; q++) b.lada(0.006, 0.36, 0.004, -0.082 + q * 0.0328, 0.25, 0, LJ, TRA, 0);
      b.par(s => b.fonster(s * 0.03, 0.5, 0.028, 0.05, { form: 'rund', farg: LJ, karm: 0.006 }));
    })));
    b.lada(0.2, 0.014, 0.2, -0.34, Y + 0.61, 0, SPAN, PANNOR, 0.004);
    krona(-0.34, Y + 0.625, 0, 1.15);
    // Fönster på södra sidan och porten i väster
    for (const [x, d] of [[0.27, 0.22], [-0.08, 0.3], [0.08, 0.3]]) b.i(x, Y, d / 2 + 0.003, 0, () => b.fonster(0, 0.07, 0.042, 0.065, { form: 'rak', farg: 0xd8d0ba, karm: 0.007, post: 1, tvar: 1 }));
    b.i(-0.4655, Y, 0, -PI / 2, () => b.fonster(0, 0, 0.07, 0.13, { form: 'rund', farg: LJ, karm: 0.012, ruta: 0x3b2a1a, yta: TRA }));
    // Timmerstaketet med spåntak
    const staket = (x0, z0, x1, z1) => {
      const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.09);
      for (const y of [0.025, 0.055]) b.stang([x0, y, z0], [x1, y, z1], 0.008, TRAF, TRA, 6);
      for (let k = 0; k <= n; k++) b.lada(0.018, 0.085, 0.018, blanda(x0, x1, k / n), Y, blanda(z0, z1, k / n), TRAF, TRA, 0.002);
      b.i((x0 + x1) / 2, 0.096, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), () => b.sadeltak(l + 0.02, 0.018, 0.04, 0, 0, 0, SPAN, PANNOR, 0.004));
    };
    staket(-0.62, -0.33, 0.62, -0.33); staket(0.62, -0.33, 0.62, 0.33); staket(-0.62, -0.33, -0.62, 0.33); staket(-0.62, 0.33, -0.12, 0.33); staket(0.08, 0.33, 0.62, 0.33);
    trad(b, -0.52, -0.23, 0.24, 0x55663c, 2, Y); trad(b, 0.5, -0.22, 0.28, 0x69713f, 7, Y); trad(b, 0.52, 0.18, 0.18, 0x55663c, 4, Y);
    b.klar(fig, 0.4);
  },

  // Grottklostret Vardzia: en klippvägg av tuffbreccia längs floden Kura, med grottor i våningar: längst i väster (till vänster) upp till 19,
  // sedan klocktornet, en del med 13 våningar, kyrkan (Dormitio, stensatt fasad med två stora bågar) och i öster en del med 8. Klippans form,
  // grottornas lägen och klocktornets utseende är valda
  'cave-monastery-cliff'(fig) {
    const b = new Bygge(), BERGF = 0xb6a283, LJ = 0xc8b595, MO = 0x8f7e64, HAL = 0x33291f, STEN = 0xc2a87e, L = 1.36;
    b.lada(L + 0.06, 0.018, 0.5, 0, 0, 0.14, 0x76824b, PUTS, 0.004);
    b.lada(L + 0.07, 0.006, 0.13, 0, 0.018, 0.3, 0x5f87a0, PLAT, 0.001);
    const hojd = x => 0.55 + 0.38 * Math.max(0, Math.min(1, (-x - 0.2) / 0.25)) + 0.1 * brus3(x * 4 + 2, 0.3) + (x > 0.4 ? -(x - 0.4) * 0.5 : 0);
    const NX = 68, NY = 24;
    const z = (x, y, h) => -0.06 - 0.17 * (y / h) + 0.05 * brus3(x * 7, y * 9 + 1) + 0.022 * brus3(x * 23, y * 27) - (x < -0.66 || x > 0.66 ? 0.1 : 0);
    const P = (i, j) => { const x = -L / 2 + i * L / NX, h = hojd(x), y = j / NY * h; return [x, y, z(x, y, h)]; };
    for (let i = 0; i < NX; i++) {
      for (let j = 0; j < NY; j++) b.fyr(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), j % 5 === 2 ? MO : BERGF, BERG);
      const a = P(i, NY), c = P(i + 1, NY);
      b.fyr(a, c, [c[0], c[1] * 0.88, -0.36], [a[0], a[1] * 0.88, -0.36], 0x8a8b58, BERG);
      b.fyr([a[0], a[1] * 0.88, -0.36], [c[0], c[1] * 0.88, -0.36], [c[0], 0, -0.5], [a[0], 0, -0.5], MO, BERG);
    }
    for (const i of [0, NX]) for (let j = 0; j < NY; j++) {
      const a = P(i, j), c = P(i, j + 1), F = [a, [a[0], a[1], -0.4], [c[0], c[1], -0.4], c];
      if (i === 0) F.reverse();
      b.fyr(F[0], F[1], F[2], F[3], MO, BERG);
    }
    // Grottorna i våningar: x0..x1, antal våningar och höjden på den översta
    const grottor = (x0, x1, n, topp, fro) => {
      const vh = topp / n;
      for (let v = 0; v < n; v++) for (let q = x0 + (v % 2) * 0.018; q < x1; q += 0.052) {
        if (slump(q * 31 + fro, v * 5) < 0.4) continue;
        const x = q + 0.022 * (slump(q * 13, v * 7 + fro) - 0.5), y = 0.05 + v * vh + vh * 0.5 * (slump(v * 11, q * 23) - 0.5);
        const h = hojd(x), zz = z(x, y + vh * 0.3, h) + 0.012, w = 0.015 + 0.028 * slump(v * 3, q * 17) ** 2;
        b.lada(w + 0.014, 0.006, 0.03, x, y - 0.006, zz - 0.004, LJ, PUTS, 0.002);
        b.i(x, y, zz, 0, () => b.fonster(0, 0, w, vh * 0.72, { form: slump(x * 9, v) > 0.5 ? 'rund' : 'rak', farg: LJ, karm: 0.004, ruta: HAL }));
      }
    };
    // Gångar och avsatser tvärs över klippan
    for (const [x0, x1, y] of [[-0.64, -0.38, 0.22], [-0.6, -0.39, 0.52], [-0.25, 0.08, 0.17], [-0.2, 0.06, 0.36], [0.36, 0.63, 0.2]]) for (let x = x0; x < x1; x += 0.03) {
      const zz = z(x, y, hojd(x));
      b.lada(0.033, 0.009, 0.05, x, y + 0.012 * brus3(x * 9, y * 5), zz + 0.008, LJ, BERG, 0.002);
    }
    grottor(-0.65, -0.37, 19, 0.74, 1);
    grottor(-0.22, 0.1, 13, 0.5, 2);
    grottor(0.35, 0.64, 8, 0.34, 3);
    // Klocktornet: litet fyrkantigt stentorn med bågöppning
    b.i(-0.29, 0.28, z(-0.29, 0.28, hojd(-0.29)) + 0.05, 0, () => {
      b.lada(0.1, 0.05, 0.09, 0, -0.05, 0, MO, KVADER, 0.004);
      b.lada(0.095, 0.16, 0.085, 0, 0, 0, STEN, KVADER, 0.004);
      b.lada(0.11, 0.016, 0.1, 0, 0.16, 0, LJ, PUTS, 0.004);
      b.svarv([[0.065, 0], [0, 0.06]], 0, 0.176, 0, MO, KVADER, { n: 4 });
      b.fonster(0, 0, 0.04, 0.09, { form: 'rund', farg: LJ, karm: 0.007, ruta: HAL });
      b.i(0, 0, 0.044, 0, () => b.fonster(0, 0.06, 0.04, 0.08, { form: 'rund', farg: LJ, karm: 0.007, ruta: HAL }));
    });
    // Kyrkan: stensatt fasad med två stora bågar i klippan
    b.i(0.22, 0.14, -0.02, 0, () => {
      b.lada(0.22, 0.14, 0.08, 0, -0.14, -0.04, MO, KVADER, 0.004);
      b.lada(0.23, 0.31, 0.06, 0, 0, -0.04, STEN, KVADER, 0.004);
      b.lada(0.25, 0.018, 0.085, 0, 0.31, -0.035, LJ, PUTS, 0.004);
      for (const x of [-0.052, 0.052]) b.i(x, 0, -0.009, 0, () => b.fonster(0, 0, 0.07, 0.22, { form: 'rund', farg: LJ, karm: 0.014, ut: 0.018, ruta: HAL, yta: KVADER }));
      for (let k = 0; k < 3; k++) b.i((k - 1) * 0.062, 0.245, -0.009, 0, () => b.fonster(0, 0, 0.022, 0.038, { form: 'rund', farg: LJ, karm: 0.005, ruta: HAL }));
      b.lada(0.23, 0.012, 0.045, 0, 0, 0.0, MO, KVADER, 0.002);
      for (let q = 0; q < 9; q++) b.lada(0.004, 0.035, 0.004, -0.11 + q * 0.0275, 0.012, 0.02, 0x4a4540, PLAT, 0);
      b.lada(0.23, 0.005, 0.005, 0, 0.047, 0.02, 0x4a4540, PLAT, 0);
    });
    for (const [x, zz, h] of [[-0.56, 0.17, 0.09], [-0.5, 0.19, 0.06], [0.52, 0.17, 0.1], [0.43, 0.2, 0.07], [0.1, 0.18, 0.06]]) trad(b, x, zz, h, 0x69713f, x * 11, 0.018);
    b.klar(fig, 0.3);
  },

  // La Danta i El Mirador: en triadisk pyramid, en stor mittpyramid och två mindre vända in mot mitten på samma plattform, med trappor upp från
  // torget ovanpå plattformen, omkring 72 m hög från skogsmarken. Ytan har enligt källan haft huggen sten och stora stuckmasker; maskerna, som
  // föreställde gudar, utelämnas. Avsatserna, färgen och skogen är valda och höjden är överdriven mot bredden
  'triadic-pyramid'(fig) {
    const b = new Bygge(), KALK = 0xc9bb9c, LJ = 0xd9ccae, MO = 0xab9c7f;
    b.lada(1.4, 0.012, 1.04, 0, 0, 0, 0x5f6b3c, PUTS, 0.004);
    // En avsatspyramid: bredd fot, höjd, antal avsatser; krymper jämnt och har sluttande sidor
    const pyr = (x, y, z, fot, djup, h, n, topp = 0.4) => {
      for (let k = 0; k < n; k++) {
        const w = fot * blanda(1, topp, k / n), d = djup * blanda(1, topp, k / n), hh = h / n;
        b.prisma([[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]], hh * 0.86, y + k * hh, k % 2 ? KALK : MO, KVADER);
        b.lada(w + 0.012, hh * 0.18, d + 0.012, x, y + (k + 0.82) * hh, z, LJ, PUTS, 0.003);
      }
    };
    pyr(0, 0.012, -0.02, 1.2, 0.86, 0.12, 2, 0.86);
    const y = 0.132;
    // Mittpyramiden längst bak, vänd mot torget (+z)
    pyr(0, y, -0.18, 0.6, 0.48, 0.38, 6, 0.38);
    const trappst = (bredd, h, djup, x, yy, z) => { for (let k = 0; k < 16; k++) b.lada(bredd, h * (k + 1) / 16, djup / 16 + 0.001, x, yy, z - djup * (k + 0.5) / 16, LJ, KVADER, 0.001); };
    trappst(0.17, 0.38, 0.19, 0, y, 0.075);
    b.lada(0.14, 0.07, 0.09, 0, y + 0.38, -0.18, KALK, KVADER, 0.004);
    b.lada(0.16, 0.014, 0.11, 0, y + 0.45, -0.18, LJ, PUTS, 0.004);
    // De två mindre vid torgets sidor, med trapporna in mot mitten
    for (const s of [-1, 1]) {
      pyr(s * 0.4, y, 0.18, 0.28, 0.32, 0.19, 4, 0.45);
      b.i(s * 0.4, y, 0.18, -s * PI / 2, () => {
        trappst(0.1, 0.19, 0.09, 0, 0, 0.17);
        b.lada(0.09, 0.05, 0.07, 0, 0.19, -0.01, KALK, KVADER, 0.003);
      });
    }
    // Stora trappan upp på plattformen
    trappst(0.26, 0.12, 0.13, 0, 0.012, 0.54);
    for (let k = 0; k < 70; k++) {
      const a = k / 70 * TV, x = Math.cos(a) * (0.66 + 0.06 * slump(k, 2)), z = Math.sin(a) * (0.5 + 0.06 * slump(k, 7));
      if (z > 0.4 && Math.abs(x) < 0.22) continue;
      trad(b, x, z - 0.01, 0.075 + 0.055 * slump(k, 5), [0x4d5f36, 0x5f6e3a, 0x42532f][k % 3], k, 0);
    }
    b.klar(fig, 0.5);
  },

  // Synagogan Beracha ve Shalom i Jodensavanne, som den står i dag: en låg tegelsockel med låga murrester, trappor, två höga tegelpelare
  // framför och ett stycke gavelmur med ett vitinfattat fönster, i en glänta i skogen. Hur byggnaden såg ut 1685 är inte belagt
  'synagogue-ruin'(fig) {
    const b = new Bygge(), TEG = 0x96543c, MO = 0x7c432f, LJ = 0xac6a4c, VITT = 0xe2ddcd, GRAS = 0x6f8042;
    b.lada(1.3, 0.012, 1.02, 0, 0, 0, GRAS, PUTS, 0.004);
    const Y = 0.012, W = 0.72, D = 0.5;
    b.i(-0.08, Y, -0.08, 0, () => {
      b.lada(W + 0.07, 0.028, D + 0.07, 0, 0, 0, MO, TEGEL, 0.004);
      b.lada(W, 0.035, D, 0, 0.028, 0, TEG, TEGEL, 0.003);
      b.lada(W - 0.08, 0.004, D - 0.08, 0, 0.063, 0, 0xa08566, PUTS, 0.001);
      const mur = (x0, z0, x1, z1, h, ojamn, fro) => {
        const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 0.05));
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n, hh = h * (1 - ojamn * slump(k + fro, fro));
          b.i(blanda(x0, x1, t), 0.063, blanda(z0, z1, t), Math.atan2(-(z1 - z0), x1 - x0), () => { b.lada(l / n + 0.004, hh, 0.04, 0, 0, 0, TEG, TEGEL, 0.003); b.lada(l / n + 0.008, 0.008, 0.048, 0, hh, 0, LJ, TEGEL, 0.002); });
        }
      };
      const X = W / 2 - 0.02, Z = D / 2 - 0.02;
      mur(-X, -Z, X, -Z, 0.08, 0.35, 1);
      mur(-X, -Z, -X, Z, 0.085, 0.4, 3);
      mur(X, -Z, X, -0.04, 0.09, 0.4, 5);
      mur(-X, Z, -0.14, Z, 0.085, 0.25, 7);
      mur(0.02, Z, 0.14, Z, 0.05, 0.3, 9);
      mur(-0.12, -0.05, -0.12, 0.1, 0.05, 0.5, 11);
      // Gavelstycket med fönstret
      b.skiva([[0.17, 0.063], [0.34, 0.063], [0.34, 0.32], [0.3, 0.34], [0.22, 0.31], [0.19, 0.24], [0.17, 0.235]], 0.045, -Z + 0.35, TEG, TEGEL);
      b.i(0.26, 0.17, -Z + 0.396, 0, () => b.fonster(0, 0, 0.055, 0.095, { form: 'rak', farg: VITT, karm: 0.012, ut: 0.012, ruta: 0x35402a }));
      b.i(0.26, 0.17, -Z + 0.35, PI, () => b.fonster(0, 0, 0.055, 0.095, { form: 'rak', farg: VITT, karm: 0.012, ut: 0.008, ruta: 0x35402a }));
      b.i(0.25, 0.068, -Z + 0.396, 0, () => b.fonster(0, 0, 0.07, 0.065, { form: 'rund', farg: LJ, karm: 0.009, ruta: 0x3a2018 }));
      // Trapporna: på vänster sida och framför
      for (let k = 0; k < 4; k++) b.lada(0.032, 0.063 - k * 0.016, 0.17, -W / 2 - 0.05 - k * 0.032, 0, 0.06, k % 2 ? TEG : LJ, TEGEL, 0.002);
      for (let k = 0; k < 3; k++) b.lada(0.46, 0.046 - k * 0.015, 0.032, 0.06, 0, D / 2 + 0.05 + k * 0.032, k % 2 ? MO : TEG, TEGEL, 0.002);
    });
    // De två tegelpelarna framför
    for (const x of [0.14, 0.44]) {
      b.lada(0.085, 0.025, 0.085, x, Y, 0.36, MO, TEGEL, 0.004);
      b.lada(0.065, 0.29, 0.065, x, Y + 0.025, 0.36, TEG, TEGEL, 0.003);
      b.lada(0.084, 0.018, 0.084, x, Y + 0.315, 0.36, LJ, TEGEL, 0.003);
      b.lada(0.07, 0.016, 0.07, x, Y + 0.333, 0.36, TEG, TEGEL, 0.003);
    }
    for (let k = 0; k < 24; k++) {
      const x = -0.62 + k * 0.054, z = -0.46 + 0.07 * slump(k, 3);
      trad(b, x, z, 0.28 + 0.18 * slump(k, 11), [0x44562f, 0x56693a, 0x3a4a2a][k % 3], k * 2 + 1, Y);
    }
    for (const [x, z, h] of [[-0.6, -0.28, 0.24], [0.6, -0.24, 0.3], [0.62, 0.02, 0.18], [-0.62, -0.06, 0.16]]) trad(b, x, z, h, 0x4d5f34, x * 7, Y);
    b.klar(fig, 0.4);
  },
};
