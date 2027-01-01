// 3D-figurer (#5654): omgång 8 av utökningen, broar, kanaler, hamnar, fyrar, dammar, akvedukter och vägar som saknar bild. Regler som i
// js/figurer-utokning-4.js: +y upp, +z fram, marken i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga
// rekonstruktioner. Inga människor, djur, båtar eller fordon. Det som är valt utan källa sägs i händelsens figureNote. Källa och val per figur:
// docs/beslut/2027-01-01-figurer-omgang-8.md. Materialen och skuggorna kommer ur js/figurer-murverk.js.
import { THREE } from './globe.js';
import { Bygge, PUTS, KVADER, TEGEL, PANNOR, TRA, PLAT, BERG, GLAS, MORK } from './figurer-murverk.js';
import { sten, valvbage } from './figurer-byggdelar.js';
import { blanda, brus3, mark, mix, mjuk } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2;
const slump = (a, c = 0) => brus3(a * 7.31 + 0.5, c * 3.17 + 0.5);
const VATTEN = 0x4d6d78, GRAS = 0x74794e, JORD = 0x9a7f58, SKOG = [0x4e6138, 0x5c7040, 0x455733, 0x66783f];

/** Ett litet träd: stam och rundad krona. */
function trad(b, x, y, z, h, farg, fro = 1) {
  b.stam(h * 0.05, h * 0.035, h * 0.55, x, y, z, 0x6a5440, TRA, 5);
  sten(b, h * 0.62, h * 0.52, h * 0.62, x, y + h * 0.46, z, farg, { kant: 0.9, ojamn: 0.45, fro, nu: 8, nv: 5, yta: PUTS });
}
/** Ett barrträd: stam och tre koner. */
function gran(b, x, y, z, h, farg) {
  b.stam(h * 0.045, h * 0.035, h * 0.2, x, y, z, 0x5d4a38, TRA, 5);
  for (let k = 0; k < 3; k++) b.svarv([[h * (0.22 - k * 0.045), 0], [0, h * 0.42]], x, y + h * (0.16 + k * 0.22), z, farg, PUTS, { n: 9, plan: false });
}
/** En palm: lutande stam och krona av blad. */
function palm(b, x, y, z, h) {
  b.stang([x, y, z], [x + h * 0.08, y + h, z], h * 0.04, 0x7a6248, TRA, 5);
  b.fritt(() => b.i(x + h * 0.08, y + h, z, 0, () => {
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * TV, r = h * 0.4, ytter = [Math.sin(a) * r, -h * 0.08, Math.cos(a) * r];
      for (const s of [1, -1]) {
        const q = [Math.sin(a + s * 0.35) * r * 0.55, h * 0.06, Math.cos(a + s * 0.35) * r * 0.55];
        if (s > 0) b.tri([0, h * 0.04, 0], ytter, q, 0x607438); else b.tri([0, h * 0.04, 0], q, ytter, 0x6d8042);
      }
    }
  }));
}
/** En mjuk kurva (Catmull-Rom) genom punkterna, med fyra delar per stycke. */
const mjukvag = p => [...p.slice(1).flatMap((c, i) => {
  const a = p[i], z = p[Math.max(0, i - 1)], d = p[Math.min(p.length - 1, i + 2)];
  return [0, 0.25, 0.5, 0.75].map(t => [0, 1].map(k => 0.5 * (2 * a[k] + (c[k] - z[k]) * t + (2 * z[k] - 5 * a[k] + 4 * c[k] - d[k]) * t * t + (3 * a[k] - z[k] - 3 * c[k] + d[k]) * t * t * t)));
}), p[p.length - 1]];
/** Sidriktningen i varje punkt på en väg [x, z]..., med längden 1. */
const sidled = vag => vag.map((p, k) => {
  const a = vag[Math.max(0, k - 1)], c = vag[Math.min(vag.length - 1, k + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
  return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l];
});
/** Avståndet i planet från (x, z) till vägen. */
function avstand(x, z, vag) {
  let bast = 9;
  for (let k = 1; k < vag.length; k++) {
    const [ax, az] = vag[k - 1], dx = vag[k][0] - ax, dz = vag[k][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    bast = Math.min(bast, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return bast;
}
/** Punkterna i ett valv från höger till vänster: rund eller lätt spetsig båge med halva bredden w, anfang i y och höjden h. */
const valv = (x, w, y, h, spets = 0, n = 12) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n * 2 - 1; return [x - t * w, y + h * mix(Math.sqrt(Math.max(0, 1 - t * t)), 1 - Math.abs(t) ** 1.75, spets)]; });
/** Vitt skum ovanpå en vattenfärg, i en rand med mitten på avståndet d från en väg. */
const skum = (x, z, d, bredd) => mjuk(bredd, 0, Math.abs(d)) * mjuk(0.3, 0.62, brus3(x * 60, z * 60, 5));

export const utokning8 = {
  // Cumbemayo: en smal kanal, omsorgsfullt huggen i vulkanisk bergart, som slingrar sig nedför kullarna, bland höga stenpelare (Los Frailones, upp
  // till 18 m). Kanalen är omkring 9 km; ett kort stycke visas. Slingans form, klipphällen och pelarnas antal och form är valda
  'rock-cut-channel'(fig) {
    const h = (x, z) => 0.004 + 0.07 * mjuk(-0.12, -0.6, z) * (0.6 + brus3(x * 3, z * 3, 2)) * mjuk(0.68, 0.5, Math.hypot(x, z)) + 0.006 * brus3(x * 14, z * 14, 1);
    mark(fig, { r: 0.68, rader: 48, varv: 130, kant: 0.74, hojd: h, ton: (c, x, z) => { blanda(c, 0x8e8a55, [0xa79a63, 0.9 * mjuk(0.42, 0.62, brus3(x * 9, z * 9, 3))], [0x6f7344, 0.7 * mjuk(0.52, 0.68, brus3(x * 23, z * 23, 7))], [0x8a8071, mjuk(-0.28, -0.44, z)]); } })();
    const b = new Bygge(), HALL = 0x9d9588, HALLSIDA = 0x7e766b, MORKT = 0x514c45, STIG = 0xae9a72, y0 = 0.012, yh = 0.052, ys = 0.027, w = 0.044;
    const vag = mjukvag([[0.54, -0.2], [0.36, -0.15], [0.22, -0.01], [0.06, 0.02], [-0.03, 0.15], [-0.18, 0.19], [-0.29, 0.31], [-0.44, 0.33], [-0.54, 0.4]]);
    const n = sidled(vag), P = (k, d, y) => [vag[k][0] + n[k][0] * d, y, vag[k][1] + n[k][1] * d];
    const S = Math.sign(n[12][1]) || 1; // hällen ligger bakom kanalen (mot -z), stigen framför
    const bred = k => 0.12 + 0.03 * Math.sin(k * 0.7) + 0.012 * slump(k, 2);
    for (let k = 0; k < vag.length - 1; k++) {
      /** En remsa längs kanalen, från avståndet d0 i höjden y0a till d1 i höjden y1a (negativt avstånd är hällens sida). */
      const remsa = (d0, ya, d1, yb, e0, e1, farg, yta = BERG) => {
        const A = P(k, d0 * S, ya), B = P(k + 1, d0 * S, ya), C = P(k + 1, d1 * S + e1 * S, yb), D = P(k, d1 * S + e0 * S, yb);
        if (S > 0) b.fyr(A, B, C, D, farg, yta); else b.fyr(B, A, D, C, farg, yta);
      };
      remsa(-w / 2, y0, -w / 2, yh, 0, 0, MORKT);                                    // den huggna väggen
      // Hällen: ytterkanten räknas rakt bakåt (mot -z), så att den inte viker sig i kanalens krökar
      const A = P(k, -w / 2 * S, yh), B = P(k + 1, -w / 2 * S, yh), C = [B[0], yh - 0.004, B[2] - bred(k + 1)], D = [A[0], yh - 0.004, A[2] - bred(k)];
      const E = [C[0], 0, C[2] - 0.035], F = [D[0], 0, D[2] - 0.035];
      if (S > 0) { b.fyr(A, B, C, D, HALL, BERG); b.fyr(D, C, E, F, HALLSIDA, BERG); } else { b.fyr(B, A, D, C, HALL, BERG); b.fyr(C, D, F, E, HALLSIDA, BERG); }
      remsa(w / 2, ys, w / 2, y0, 0, 0, HALLSIDA);                                   // kanalens andra sida
      remsa(w / 2 + 0.065, ys - 0.006, w / 2, ys, 0, 0, STIG, PUTS);                 // stigen
      remsa(w / 2 + 0.11, 0, w / 2 + 0.065, ys - 0.006, 0, 0, 0x8e8455, PUTS);
      const V = (i, d) => P(i, d * S, y0 + 0.007);
      if (S > 0) b.fyr(V(k, w / 2), V(k + 1, w / 2), V(k + 1, -w / 2), V(k, -w / 2), 0x456a72, GLAS); else b.fyr(V(k + 1, w / 2), V(k, w / 2), V(k, -w / 2), V(k + 1, -w / 2), 0x456a72, GLAS);
    }
    // Stenpelarna: klungor av höga, smala block bakom kanalen
    const pelare = [[-0.43, -0.32, 0.26], [-0.34, -0.38, 0.4], [-0.25, -0.33, 0.3], [-0.17, -0.41, 0.22], [-0.38, -0.22, 0.17], [0.02, -0.46, 0.34], [0.1, -0.41, 0.46], [0.18, -0.47, 0.28], [0.27, -0.38, 0.19], [-0.5, -0.08, 0.14], [0.42, -0.4, 0.24]];
    pelare.forEach(([x, z, ho], k) => sten(b, ho * 0.3 + 0.02, ho, ho * 0.28 + 0.02, x, h(x, z) - 0.01, z, k % 3 ? 0x8a7f72 : 0x756c61, { kant: 0.38, ojamn: 0.55, fro: k * 3 + 2, smal: 0.4, vrid: k, nu: 10, nv: 8 }));
    for (let k = 0; k < 34; k++) { const x = (slump(k, 3) - 0.5) * 1.9, z = (slump(k, 8) - 0.5) * 1.5; if (Math.hypot(x, z) < 0.6 && avstand(x, z, vag) > 0.14) sten(b, 0.04, 0.025 + 0.02 * slump(k, 1), 0.035, x, h(x, z) - 0.006, z, k % 2 ? 0x8c8468 : 0x9c9157, { fro: k, vrid: k, kant: 0.9, ojamn: 0.5, nu: 7, nv: 4, yta: PUTS }); }
    b.klar(fig, 0.35);
  },

  // Upanodalen: rektangulära jordplattformar (omkring 20 × 10 m, 2–3 m höga) i grupper om tre till sex kring små torg, breda raka vägar mellan dem,
  // åkrar med diken och terrasser, i Anderas fot i Amazonas. Husen på plattformarna ritas inte: den öppnade källan säger inte hur de såg ut.
  // Antalet, lägena och skogen är valda
  'platform-road-city'(fig) {
    const vagar = [[[-0.66, 0.2], [0.66, -0.12]], [[-0.24, -0.62], [0.12, 0.62]], [[0.04, 0.35], [0.6, 0.34]]];
    const akrar = [[-0.42, 0.34, 0.2, 0.16], [0.34, 0.13, 0.22, 0.14], [0.3, -0.38, 0.2, 0.15]];
    const berg = (x, z) => 0.1 * mjuk(-0.3, -0.58, x + z * 0.8) * mjuk(0.68, 0.5, Math.hypot(x, z));
    const h = (x, z) => 0.012 + berg(x, z) - 0.009 * Math.max(...vagar.map(v => mjuk(0.036, 0.022, avstand(x, z, v)))) + 0.003 * brus3(x * 18, z * 18, 2);
    mark(fig, { r: 0.68, rader: 66, varv: 150, kant: 0.76, hojd: h, ton: (c, x, z) => {
      const v = Math.min(...vagar.map(q => avstand(x, z, q))), akt = Math.max(0, ...akrar.map(([ax, az, bx, bz]) => mjuk(0.012, 0, Math.max(Math.abs(x - ax) - bx / 2, Math.abs(z - az) - bz / 2))));
      blanda(c, 0x6c7a43, [0x556539, mjuk(0.44, 0.64, brus3(x * 11, z * 11, 3))], [0x8c8a4c, akt], [0x4e6054, akt * mjuk(0.55, 0.95, Math.abs(Math.sin((x + z * 0.15) * 140)))], [0xb58f60, mjuk(0.036, 0.024, v)], [0x6f6a43, mjuk(0.012, 0, Math.abs(v - 0.039))]);
    } })();
    const b = new Bygge(), PL = 0xc2a46c, SID = 0x8a6a46;
    /** En plattform: en låg avplanad jordkropp med sluttande sidor. */
    const plattform = (x, z, v, s = 1) => b.i(x, h(x, z) - 0.004, z, v, () => {
      const X = 0.06 * s, Z = 0.03 * s, ho = 0.024, k = 0.016, golv = [[-X - k, 0, Z + k], [X + k, 0, Z + k], [X + k, 0, -Z - k], [-X - k, 0, -Z - k]], tak = [[-X, ho, Z], [X, ho, Z], [X, ho, -Z], [-X, ho, -Z]];
      for (let i = 0; i < 4; i++) b.fyr(golv[i], golv[(i + 1) % 4], tak[(i + 1) % 4], tak[i], SID, PUTS);
      b.fyr(tak[0], tak[1], tak[2], tak[3], PL, PUTS);
    });
    // Grupper om tre till sex plattformar kring ett torg
    for (const [cx, cz, v, n] of [[-0.3, -0.07, 0.25, 4], [0.22, -0.2, -0.22, 6], [-0.16, 0.32, 1.35, 3], [0.38, 0.49, 0, 3], [-0.5, 0.16, 1.4, 3], [0.06, -0.44, 1.2, 4]]) {
      b.i(cx, h(cx, cz) + 0.002, cz, v, () => b.lada(0.08, 0.005, 0.08, 0, 0, 0, 0xab8b5e, PUTS, 0.001));
      const c = Math.cos(v), s = Math.sin(v), platser = [[0, -0.092, 0], [0.105, 0, PI / 2], [-0.105, 0, PI / 2], [0, 0.092, 0], [0.165, -0.09, 0], [-0.165, 0.09, 0]];
      for (const [px, pz, pv] of platser.slice(0, n)) plattform(cx + px * c + pz * s, cz - px * s + pz * c, v + pv, n > 4 && Math.abs(px) > 0.15 ? 0.8 : 1);
    }
    // Skogen runt om, tätare och högre i ytterkanten
    for (let k = 0; k < 120; k++) {
      const a = k * 2.399, r = 0.4 + 0.22 * slump(k, 2), x = Math.sin(a) * r * 1.02, z = Math.cos(a) * r, fri = Math.min(...vagar.map(q => avstand(x, z, q))) > 0.07 && akrar.every(([ax, az, bx, bz]) => Math.abs(x - ax) > bx / 2 + 0.04 || Math.abs(z - az) > bz / 2 + 0.04);
      if (!fri || (Math.abs(x - 0.22) < 0.2 && Math.abs(z + 0.2) < 0.15) || (Math.abs(x + 0.3) < 0.17 && Math.abs(z + 0.07) < 0.14)) continue;
      trad(b, x, h(x, z) - 0.006, z, (z < -0.1 ? 0.14 : 0.085) + 0.07 * slump(k, 6), SKOG[k % 4], k);
    }
    b.klar(fig, 0.3);
  },

  // Lingqu: i floden Xiang delar en stensatt ö, formad som en plogbill med spetsen mot strömmen (omkring 90 × 23 m, 6 m hög), vattnet. Från dess
  // bakkant går två sneda överfallsdammar i formen av tecknet 人 (den större omkring 380 m, den mindre 120 m, 95 grader emellan), lagda med
  // stenar som fjäll. Södra kanalen leder vatten till Li, norra kanalen går i slingor bredvid Xiang. Strändernas form, träden och proportionerna
  // är valda; dammarna visas kortare än de är
  'ploughshare-weir'(fig) {
    const Z0 = 0.0, v = 47.5 * PI / 180, stor = [[0, Z0], [Math.sin(v) * 0.43, Z0 + Math.cos(v) * 0.43]], liten = [[0, Z0], [-Math.sin(v) * 0.16, Z0 + Math.cos(v) * 0.16]];
    const norr = [[0.2, -0.2], [0.42, -0.02], [0.35, 0.16], [0.5, 0.28], [0.42, 0.44], [0.52, 0.62]], soder = [[-0.16, -0.08], [-0.3, 0.06], [-0.44, 0.08], [-0.52, 0.2], [-0.7, 0.24]];
    const alv = [[0.02, -0.75], [0.0, -0.3], [0.02, 0.05], [0.08, 0.35], [0.12, 0.75]];
    const vattnet = (x, z) => Math.max(mjuk(0.25, 0.22, avstand(x, z, alv) + 0.03 * (brus3(x * 6, z * 6, 4) - 0.5)), mjuk(0.048, 0.032, avstand(x, z, norr)), mjuk(0.046, 0.03, avstand(x, z, soder)));
    mark(fig, { r: 0.7, rader: 66, varv: 150, kant: 0.76, hojd: (x, z) => 0.005 + 0.038 * (1 - vattnet(x, z)) * (0.8 + 0.5 * brus3(x * 7, z * 7, 1)), ton: (c, x, z) => {
      const vt = vattnet(x, z), nedan = Math.max(...[stor, liten].map(q => skum(x, z, avstand(x, z - 0.05, q), 0.045)));
      blanda(c, GRAS, [0x5f6d40, mjuk(0.42, 0.66, brus3(x * 12, z * 12, 3))], [0x8b7c58, mjuk(0.05, 0.4, vt)], [VATTEN, mjuk(0.35, 0.7, vt)], [0x6f9296, 0.6 * vt * mjuk(0.52, 0.72, brus3(x * 24, z * 9, 2))], [0xdfe6e0, vt * nedan]);
    } })();
    const b = new Bygge(), STEN = 0xa59c88, LJ = 0xb9b09a, MO = 0x8d8574, H = 0.062;
    // Plogbillen: spetsen mot strömmen, bred bak
    const plan = [[0, -0.42], [0.032, -0.31], [0.052, -0.14], [0.054, -0.01], [0, Z0 + 0.012], [-0.054, -0.01], [-0.052, -0.14], [-0.032, -0.31]];
    b.prisma(plan.slice().reverse(), H, 0, STEN, KVADER);
    b.prisma(plan.map(([x, z]) => [x * 0.72, z * 0.94 - 0.012]).reverse(), 0.008, H, 0x8f8b6e, PUTS);
    // Dammarna: hög insida, sluttande utsida och rader av stående stenar
    for (const [damm, s, nr] of [[stor, -1, 24], [liten, 1, 9]]) {
      const [[ax, az], [bx, bz]] = damm, l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, nx = -uz * -s, nz = ux * -s; // n pekar nedströms
      const P = (t, d, y) => [ax + ux * t * l + nx * d, y, az + uz * t * l + nz * d], q = [P(0, -0.018, 0.005), P(0, -0.012, 0.05), P(0, 0.012, 0.05), P(0, 0.07, 0.006)], r = [P(1, -0.018, 0.005), P(1, -0.012, 0.05), P(1, 0.012, 0.05), P(1, 0.07, 0.006)];
      for (let k = 0; k < 3; k++) { const yta = [q[k], r[k], r[k + 1], q[k + 1]]; if (s < 0) b.fyr(yta[3], yta[2], yta[1], yta[0], k === 1 ? LJ : STEN, KVADER); else b.fyr(yta[0], yta[1], yta[2], yta[3], k === 1 ? LJ : STEN, KVADER); }
      if (s < 0) { b.fyr(r[0], r[1], r[2], r[3], MO, KVADER); } else { b.fyr(r[3], r[2], r[1], r[0], MO, KVADER); }
      const vrid = Math.atan2(-uz, ux);
      for (let rad = 0; rad < 3; rad++) for (let k = 0; k < nr; k++) {
        const t = (k + (rad % 2 ? 0.75 : 0.25)) / nr, d = 0.022 + rad * 0.017, [x, , z] = P(t, d, 0);
        sten(b, l / nr * 0.72, 0.014, 0.017, x, 0.05 - (d - 0.012) / 0.058 * 0.044 - 0.004, z, (k + rad) % 3 ? STEN : LJ, { vrid: vrid + 0.25, fro: k + rad * 31, kant: 0.5, nu: 7, nv: 4 });
      }
    }
    // Träd på stränderna
    for (let k = 0; k < 90; k++) {
      const a = k * 2.399, r = 0.3 + 0.3 * slump(k, 4), x = Math.sin(a) * r * 1.05, z = Math.cos(a) * r;
      if (vattnet(x, z) < 0.02 && avstand(x, z, norr) > 0.085 && avstand(x, z, soder) > 0.08 && avstand(x, z, alv) > 0.31) trad(b, x, 0.03, z, 0.09 + 0.08 * slump(k, 7), SKOG[k % 4], k);
    }
    b.klar(fig, 0.35);
  },

  // Band-e Kaisar i Shushtar: en tjock överfallsdamm med slingrande grund tvärs över Karun, ovanpå en väg på spetsbågar mellan tjocka pelare med
  // spetsiga strömbrytare och högt sittande genomlopp. Figuren visar dagens rester (bågarna byggdes om under islamisk tid). Hur många bågar som
  // står och var, bankarna och buskarna är valda
  'arched-weir-bridge'(fig) {
    const bana = x => 0.06 * Math.sin(x * 4.4 + 0.6) + 0.025 * Math.sin(x * 11);
    const strand = (x, z) => mjuk(0.46, 0.56, Math.abs(x) + 0.05 * (brus3(x * 5, z * 5, 2) - 0.5) + 0.04 * Math.sin(z * 6));
    mark(fig, { r: 0.7, rader: 54, varv: 140, kant: 0.76, hojd: (x, z) => 0.004 + 0.05 * strand(x, z) * (0.6 + brus3(x * 8, z * 8, 1)), ton: (c, x, z) => {
      const s = strand(x, z), d = z - bana(x);
      blanda(c, 0x55747a, [0x6c8a8c, 0.6 * mjuk(0.52, 0.72, brus3(x * 22, z * 9, 4))], [0xdbe3de, mjuk(0.02, 0.05, d) * mjuk(0.11, 0.06, d) * mjuk(0.38, 0.66, brus3(x * 55, z * 55, 6))], [0xb59a6c, mjuk(0.05, 0.35, s)], [0x7c7a4a, mjuk(0.6, 0.95, s) * mjuk(0.42, 0.62, brus3(x * 14, z * 14, 8))]);
    } })();
    const b = new Bygge(), SAND = 0xbb9a63, LJ = 0xcdb079, MO = 0x9a7e52, TEG = 0xb08650, ya = 0.115, spann = 0.062, pw = 0.052, bay = spann * 2 + pw, D = 0.1;
    // Dammen: en låg, tjock mur längs den slingrande grunden
    for (let k = 0; k < 34; k++) {
      const x0 = -0.56 + k * 1.12 / 34, x1 = x0 + 1.12 / 34, z0 = bana(x0), z1 = bana(x1);
      b.i((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), () => b.lada(Math.hypot(x1 - x0, z1 - z0) * 1.15, 0.042 + 0.006 * slump(k, 1), D * 1.05, 0, 0, 0, k % 3 ? SAND : MO, KVADER, 0.008));
    }
    /** En pelare med spetsig strömbrytare uppströms (-z) och ett högt genomlopp. */
    const pelare = (x, ho, trasig = 0) => b.i(x, 0.04, bana(x), 0, () => {
      b.prisma([[-pw / 2, D / 2], [pw / 2, D / 2], [pw / 2, -D / 2], [0, -D * 0.92], [-pw / 2, -D / 2]], Math.min(ho, ya * 0.62), 0, SAND, KVADER);
      if (ho > ya * 0.62) b.lada(pw, ho - ya * 0.62, D, 0, ya * 0.62, 0, trasig % 2 ? MO : LJ, KVADER, 0.003);
      if (ho > ya * 0.8) b.par(s => b.i(0, 0, s * (D / 2 + 0.001), s > 0 ? 0 : PI, () => b.fonster(0, ya * 0.62, pw * 0.42, ya * 0.3, { form: 'spets', farg: LJ, karm: 0.004, ruta: 0x4a3c2c })));
      if (trasig) for (let q = 0; q < 3; q++) sten(b, pw * 0.5, 0.025, D * 0.35, (q - 1) * pw * 0.26, ho - 0.008, (slump(q, trasig) - 0.5) * D * 0.5, q % 2 ? MO : SAND, { fro: q + trasig * 7, kant: 0.45, ojamn: 0.4, nu: 8, nv: 4 });
    });
    // Fyra hela valv till höger, som de står i dag; vägen ovanpå
    const x1 = 0.02;
    for (let k = 0; k <= 4; k++) pelare(x1 + k * bay - 0.01, ya + 0.02);
    for (let k = 0; k < 4; k++) {
      const x = x1 + (k + 0.5) * bay - 0.01, z = bana(x), topp = ya + spann * 1.22 + 0.02, hal = valv(x, spann, ya, spann * 1.18, 0.55);
      b.skiva([[x - bay / 2, ya], ...hal.slice().reverse(), [x + bay / 2, ya], [x + bay / 2, topp - (k === 3 ? 0.025 : 0)], [x - bay / 2, topp]].map(([a, c]) => [a, c + 0.04]), D * 0.86, z - D * 0.43, k % 2 ? SAND : LJ, TEGEL);
      b.lada(bay, 0.008, D * 0.94, x, topp + 0.038 - (k === 3 ? 0.025 : 0), z, TEG, KVADER, 0.002);
    }
    // Trasiga pelare och rester i mitten och till vänster
    pelare(-0.11, ya * 0.9, 1); pelare(-0.24, ya * 0.55, 2); pelare(-0.4, ya * 1.25, 3); pelare(-0.48, ya * 0.75, 4);
    for (let k = 0; k < 26; k++) { const x = -0.5 + slump(k, 2) * 0.55, z = bana(x) + (k % 2 ? 1 : -1) * (0.06 + 0.07 * slump(k, 5)); sten(b, 0.03 + 0.02 * slump(k, 3), 0.022, 0.03, x, 0, z, k % 3 ? SAND : MO, { fro: k * 5, vrid: k, kant: 0.5, ojamn: 0.4, nu: 8, nv: 4 }); }
    for (let k = 0; k < 40; k++) { const x = (k % 2 ? 1 : -1) * (0.53 + 0.1 * slump(k, 7)), z = (slump(k, 9) - 0.5) * 1.2; if (Math.hypot(x, z) < 0.66) sten(b, 0.045, 0.03 + 0.03 * slump(k, 1), 0.045, x, 0.03, z, k % 3 ? 0x67713e : 0x838049, { fro: k, kant: 0.9, ojamn: 0.55, nu: 8, nv: 5, yta: PUTS }); }
    b.klar(fig, 0.3);
  },

  // Ara Metua på Rarotonga: en vulkanö med skogklädda, djupt skurna berg (högst 658 m), en smal kustslätt, lagun och rev, och en gammal väg lagd med
  // stora stenplattor runt större delen av ön. Öns kontur och bergens form är förenklade, plattorna mycket större än i verkligheten och var vägen
  // har en lucka valt. Marae längs vägen ritas inte
  'island-ring-road'(fig) {
    const kont = a => 1 + 0.07 * Math.sin(a * 2 + 1) + 0.05 * Math.sin(a * 3 - 0.5) + 0.04 * (brus3(Math.sin(a) * 3, Math.cos(a) * 3, 2) - 0.5);
    const rel = (x, z) => { const a = Math.atan2(x, z); return Math.hypot(x / 0.5, z / 0.35) / kont(a); };
    const topp = [[-0.02, -0.02, 0.27, 0.075], [0.13, -0.07, 0.18, 0.06], [-0.17, 0.02, 0.2, 0.08], [0.08, 0.08, 0.16, 0.07], [-0.07, -0.11, 0.13, 0.06], [0.22, 0.03, 0.11, 0.07], [-0.28, -0.03, 0.09, 0.07], [0.02, 0.04, 0.22, 0.03]];
    const h = (x, z) => {
      const r = rel(x, z);
      if (r >= 1) return 0.004;
      const dal = 1 - 0.34 * mjuk(0.34, 0.08, Math.abs(brus3(x * 10, z * 10, 5) - 0.5));
      return 0.012 + mjuk(1, 0.93, r) * 0.006 + mjuk(0.76, 0.5, r) * Math.max(...topp.map(([px, pz, ho, w]) => ho * Math.exp(-(((x - px) ** 2 + (z - pz) ** 2) / (w * w * 1.3) ))), 0.035) * dal;
    };
    mark(fig, { r: 0.7, rader: 86, varv: 170, kant: 0.78, hojd: h, ton: (c, x, z, y) => {
      const r = rel(x, z);
      blanda(c, 0x2f5970, [0x4d9a9a, mjuk(1.34, 1.24, r)], [0x79b6ac, 0.8 * mjuk(1.24, 1.06, r)], [0xe4e8dd, mjuk(0.05, 0.015, Math.abs(r - 1.28)) * mjuk(0.25, 0.6, brus3(x * 40, z * 40, 3))], [0xd9c99c, mjuk(1.04, 0.99, r)], [0x7d8a4a, mjuk(0.96, 0.9, r)], [0x3f5a32, mjuk(0.75, 0.6, r)], [0x58733d, mjuk(0.75, 0.6, r) * mjuk(0.42, 0.66, brus3(x * 22, z * 22, 6))], [0x76735c, mjuk(0.17, 0.25, y)]);
    } })();
    const b = new Bygge(), PL = 0xbcb4a0, MO = 0xa39a86;
    const vid = a => { const k = kont(a) * 0.8; return [Math.sin(a) * 0.5 * k, Math.cos(a) * 0.35 * k]; };
    for (let k = 0; k < 76; k++) {
      const a = k / 76 * TV + 0.9;
      if (k > 65) continue; // luckan: vägen går inte ett helt varv
      const [x, z] = vid(a), [x1, z1] = vid(a + 0.03), l = Math.hypot(x1 - x, z1 - z);
      b.i(x, h(x, z) - 0.004, z, Math.atan2(-(z1 - z), x1 - x), () => b.lada(l * 1.35, 0.012, 0.035 + 0.006 * slump(k, 3), 0, 0, 0, k % 3 ? PL : MO, KVADER, 0.0025));
    }
    for (let k = 0; k < 64; k++) { const a = k / 64 * TV, q = kont(a) * (k % 3 ? 0.915 : 0.66), x = Math.sin(a) * 0.5 * q, z = Math.cos(a) * 0.35 * q; if (k % 3) palm(b, x, h(x, z) - 0.004, z, 0.04 + 0.03 * slump(k, 4)); else trad(b, x, h(x, z) - 0.008, z, 0.055, SKOG[k % 4], k); }
    b.klar(fig, 0.5);
  },

  // ʻAlekoko: en flodkrök i Hulēʻia avstängd med en jordvall, omkring 800 m lång, klädd med tätt passade stenar på flodsidan; första stycket är
  // bar jord. Bakom vallen fiskdammen, runt om gröna höjder och berg (efter foto). Krökens form, bergens form och växterna är valda
  'walled-fishpond'(fig) {
    const vall = Array.from({ length: 37 }, (_, k) => { const t = k / 36, a = -PI / 2 + t * PI; return [Math.sin(a) * 0.42, -0.08 + Math.cos(a) * 0.3]; });
    const flod = [[-0.75, -0.02], [-0.5, 0.05], [-0.38, 0.22], [-0.18, 0.33], [0.08, 0.35], [0.32, 0.24], [0.46, 0.06], [0.75, -0.06]];
    const damm = (x, z) => mjuk(1.03, 0.93, Math.hypot(x / 0.42, (z + 0.08) / 0.3) + 0.06 * (brus3(x * 7, z * 7, 2) - 0.5)) * mjuk(-0.33, -0.27, z);
    const berg = (x, z) => mjuk(-0.3, -0.5, z) * mjuk(0.69, 0.48, Math.hypot(x, z)) * (0.09 + 0.24 * Math.max(0, brus3(x * 4 + 1, z * 2, 7) - 0.25) + 0.08 * Math.exp(-(((x + 0.28) / 0.14) ** 2)));
    const vatt = (x, z) => Math.max(mjuk(0.09, 0.07, avstand(x, z, flod)), damm(x, z));
    const h = (x, z) => vatt(x, z) > 0.4 ? 0.005 : 0.018 + 0.012 * brus3(x * 9, z * 9, 1) + berg(x, z);
    mark(fig, { r: 0.7, rader: 70, varv: 150, kant: 0.78, hojd: h, ton: (c, x, z, y) => {
      blanda(c, 0x5d7a3c, [0x46612f, mjuk(0.42, 0.64, brus3(x * 16, z * 16, 3))], [0x6f8a48, 0.7 * mjuk(0.55, 0.7, brus3(x * 31, z * 31, 9))], [0x9a5a3a, mjuk(0.66, 0.75, brus3(x * 8, z * 8, 12)) * mjuk(0.05, 0.1, y)], [0x77704c, damm(x, z)], [0x587c80, mjuk(0.09, 0.075, avstand(x, z, flod))]);
    } })();
    const b = new Bygge(), JORDVALL = 0x8e6c4a, TOPP = 0x77744a, STEN = [0x6f685e, 0x7f776a, 0x625c53];
    const n = sidled(vall), P = (k, d, y) => [vall[k][0] + n[k][0] * d, y, vall[k][1] + n[k][1] * d];
    // Sidan med +d ligger mot floden (utåt från dammen)
    const ut = Math.sign(n[18][0] * vall[18][0] + n[18][1] * (vall[18][1] + 0.08)) || 1, yt = 0.052;
    for (let k = 0; k < 36; k++) {
      const q = d => [P(k, d * ut, 0), P(k + 1, d * ut, 0)], upp = d => [P(k, d * ut, yt), P(k + 1, d * ut, yt)];
      const [A, B] = q(0.034), [C, D] = upp(0.016), [E, F] = upp(-0.016), [G, H] = q(-0.038);
      const sida = (a, c, d, e, farg, yta) => (ut > 0 ? b.fyr(a, e, d, c, farg, yta) : b.fyr(a, c, d, e, farg, yta));
      sida(A, B, D, C, JORDVALL, PUTS); sida(C, D, F, E, TOPP, PUTS); sida(E, F, H, G, JORDVALL, PUTS);
      if (k < 7) continue; // första stycket är bar jord
      for (let rad = 0; rad < 3; rad++) for (let q2 = 0; q2 < 2; q2++) {
        const t = (q2 + (rad % 2 ? 0.75 : 0.25)) / 2, d = (0.035 - rad * 0.0065) * ut, x = mix(vall[k][0] + n[k][0] * d, vall[k + 1][0] + n[k + 1][0] * d, t), z = mix(vall[k][1] + n[k][1] * d, vall[k + 1][1] + n[k + 1][1] * d, t);
        sten(b, 0.022, 0.018, 0.015, x, rad * 0.0155 - 0.001, z, STEN[(k + rad + q2) % 3], { vrid: Math.atan2(-(vall[k + 1][1] - vall[k][1]), vall[k + 1][0] - vall[k][0]), fro: k * 7 + rad * 3 + q2, kant: 0.4, nu: 7, nv: 4 });
      }
    }
    for (let k = 0; k < 130; k++) {
      const a = k * 2.399, r = 0.2 + 0.44 * slump(k, 2), x = Math.sin(a) * r * 1.05, z = Math.cos(a) * r;
      if (vatt(x, z) > 0.01 || avstand(x, z, vall) < 0.07 || avstand(x, z, flod) < 0.11) continue;
      sten(b, 0.05, 0.035 + 0.035 * slump(k, 6), 0.05, x, h(x, z) - 0.012, z, SKOG[k % 4], { fro: k, kant: 0.9, ojamn: 0.55, nu: 8, nv: 5, yta: PUTS });
    }
    b.klar(fig, 0.3);
  },

  // Akvedukten i Skopje: 55 bågar av sten och tegel, omkring 386 m lång och 16,5 m hög. Nio stora bågar med små genomgångar över pelarna visas
  // (efter foto); pelarnas bredd, färgerna och marken är valda
  'pierced-arcade'(fig) {
    mark(fig, { r: 0.7, rader: 34, varv: 120, kant: 0.74, hojd: (x, z) => 0.004 + 0.008 * brus3(x * 9, z * 9, 1), ton: (c, x, z) => { blanda(c, 0x9b8a52, [0x7b7a45, 0.9 * mjuk(0.42, 0.62, brus3(x * 9, z * 9, 3))], [0xb6a064, 0.6 * mjuk(0.55, 0.7, brus3(x * 27, z * 27, 7))]); } })();
    const b = new Bygge(), STEN = 0xa79473, TEG = 0xa9673f, LJ = 0xbda986, n = 9, bay = 0.132, w = 0.049, ya = 0.125, H = 0.255, L = n * bay + 0.08, D = 0.07;
    const xs = Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * bay), p = [[-L / 2, 0]];
    for (const x of xs) p.push([x - w, 0], ...valv(x, w, ya, w * 1.08, 0.12).reverse(), [x + w, 0]);
    p.push([L / 2, 0], [L / 2, H - 0.045], [L / 2 - 0.05, H], [-L / 2 + 0.05, H], [-L / 2, H - 0.045]);
    const sma = xs.slice(1).map(x => x - bay / 2), hal = sma.map(x => [[x - 0.014, 0.168], [x + 0.014, 0.168], ...valv(x, 0.014, 0.2, 0.016, 0.15, 8)]);
    b.skiva(p, D, -D / 2, STEN, KVADER, hal);
    for (const x of xs) valvbage(b, x, ya, w - 0.0004, w + 0.017, 0, D + 0.006, 13, k => (k % 2 ? TEG : 0xb9754a), { del: 1, yta: TEGEL });
    for (const x of sma) valvbage(b, x, 0.2, 0.0136, 0.022, 0, D + 0.006, 5, () => TEG, { yta: TEGEL });
    for (let k = 0; k <= n; k++) { const x = (k - n / 2) * bay, bredd = bay - 2 * w; b.lada(bredd + 0.008, 0.012, D + 0.012, x, ya - 0.01, 0, LJ, PUTS, 0.002); b.lada(bredd + 0.014, 0.045, D + 0.018, x, 0, 0, STEN, KVADER, 0.003); }
    b.lada(L - 0.09, 0.014, D + 0.012, 0, H - 0.004, 0, TEG, TEGEL, 0.002);
    b.lada(L - 0.11, 0.012, D * 0.7, 0, H + 0.009, 0, LJ, KVADER, 0.002);
    for (let k = 0; k < 46; k++) { const x = (slump(k, 2) - 0.5) * 1.9, z = (k % 2 ? 1 : -1) * (0.07 + 0.34 * slump(k, 5)); if (Math.hypot(x, z) < 0.64) sten(b, 0.04, 0.02 + 0.035 * slump(k, 3), 0.035, x, 0, z, k % 4 ? 0x8d8a4b : 0x6b6f3f, { fro: k, vrid: k, kant: 0.9, ojamn: 0.6, nu: 7, nv: 4, yta: PUTS }); }
    b.klar(fig, 0.35);
  },

  // Mehmed Paša Sokolović-bron över Drina: 179,5 m lång, elva murade valv med 11–15 m spännvidd, en ramp i rät vinkel med fyra valv på vänstra
  // stranden. Pelarnas spetsiga strömbrytare, terrassen och stenen mitt på bron är efter foto; höjd, bredd och bankar är valda
  'eleven-arch-bridge'(fig) {
    const strand = (x, z) => Math.max(mjuk(0.6, 0.66, x + 0.03 * Math.sin(z * 7)), mjuk(-0.57, -0.63, x + 0.03 * Math.sin(z * 5)));
    mark(fig, { r: 0.72, rader: 46, varv: 140, kant: 0.76, hojd: (x, z) => 0.004 + 0.035 * strand(x, z), ton: (c, x, z) => { blanda(c, 0x4f8173, [0x6a9a88, 0.6 * mjuk(0.5, 0.72, brus3(x * 20, z * 8, 4))], [0x457468, 0.5 * mjuk(0.55, 0.7, brus3(x * 7 + 4, z * 7, 9))], [0x8c8568, mjuk(0.03, 0.4, strand(x, z))], [0x727a4a, mjuk(0.6, 0.95, strand(x, z))]); } })();
    const b = new Bygge(), STEN = 0xc6bca4, LJ = 0xd6cdb6, MO = 0xab9f86, D = 0.074, ya = 0.04, H = 0.15, pw = 0.024;
    const halva = [0.037, 0.039, 0.042, 0.045, 0.047, 0.05, 0.047, 0.045, 0.042, 0.039, 0.037], L = halva.reduce((s, w) => s + 2 * w + pw, pw);
    let x = -L / 2 + pw; const xs = halva.map(w => { const c = x + w; x += 2 * w + pw; return c; });
    const p = [[-L / 2, 0]];
    xs.forEach((c, k) => p.push([c - halva[k], 0], ...valv(c, halva[k], ya, halva[k] * 1.5, 0.45).reverse(), [c + halva[k], 0]));
    p.push([L / 2, 0], [L / 2, H], [-L / 2, H]);
    b.skiva(p, D, -D / 2, STEN, KVADER);
    xs.forEach((c, k) => valvbage(b, c, ya, halva[k] - 0.002, halva[k] + 0.007, 0, D + 0.005, 11, q => (q % 2 ? LJ : STEN), { del: 1 }));
    // Pelarna med spetsiga strömbrytare på båda sidor
    for (let k = 0; k <= 11; k++) {
      const c = k ? xs[k - 1] + halva[k - 1] + pw / 2 : -L / 2 + pw / 2;
      b.par(s => { const plan = [[-pw / 2, s * D / 2], [pw / 2, s * D / 2], [0, s * (D / 2 + 0.033)]]; b.prisma((s > 0 ? plan.slice().reverse() : plan).map(([a, d]) => [a + c, d]), 0.075, 0, MO, KVADER); b.i(c, 0.075, s * D / 2, s > 0 ? 0 : PI, () => { b.tri([-pw / 2, 0, 0], [pw / 2, 0, 0], [0, 0.03, 0], LJ, KVADER); b.tri([-pw / 2, 0, 0], [0, 0.03, 0], [0, 0, 0.033], LJ, KVADER); b.tri([0, 0, 0.033], [0, 0.03, 0], [pw / 2, 0, 0], LJ, KVADER); }); });
    }
    // Bröstvärnen, med terrass och sten mitt på bron
    b.par(s => b.lada(L, 0.022, 0.01, 0, H, s * (D / 2 - 0.005), LJ, KVADER, 0.002));
    const mitt = xs[4] + halva[4] + pw / 2;
    b.lada(0.08, 0.016, 0.046, mitt, H - 0.012, D / 2 + 0.02, STEN, KVADER, 0.003);
    b.lada(0.08, 0.022, 0.01, mitt, H + 0.004, D / 2 + 0.04, LJ, KVADER, 0.002);
    b.lada(0.022, 0.082, 0.016, mitt, H, -D / 2 + 0.004, LJ, KVADER, 0.003);
    b.lada(0.032, 0.01, 0.022, mitt, H + 0.08, -D / 2 + 0.004, MO, PUTS, 0.003);
    // Rampen i rät vinkel på vänstra stranden, fyra valv, sjunkande mot marken
    const R = 0.34, rw = 0.027, y = u => H - (H - 0.03) * u / R, q = [[0, 0]];
    for (let k = 0; k < 4; k++) { const c = 0.05 + k * 0.066, w = rw * (1 - k * 0.14), ho = y(c) - 0.032 - w; q.push([c - w, 0], ...valv(c, w, Math.max(0.005, ho), w, 0.4, 8).reverse(), [c + w, 0]); }
    q.push([R, 0], [R, y(R)], [0, H]);
    b.i(-L / 2 + D / 2, 0, D / 2, -PI / 2, () => { b.skiva(q, D * 0.9, -D * 0.45, STEN, KVADER); b.par(s => b.i(R / 2, (H + y(R)) / 2, s * D * 0.41, [0, 0, -Math.atan2(H - y(R), R)], () => b.lada(Math.hypot(R, H - y(R)), 0.02, 0.009, 0, 0, 0, LJ, KVADER, 0.002))); });
    for (let k = 0; k < 34; k++) { const sx = (k % 2 ? 1 : -1) * (0.66 + 0.04 * slump(k, 2)), z = (slump(k, 5) - 0.5) * 0.9; if (Math.hypot(sx, z) < 0.71 && !(sx < 0 && Math.abs(z - 0.2) < 0.22)) trad(b, sx, 0.02, z, 0.08 + 0.06 * slump(k, 3), SKOG[k % 4], k); }
    b.klar(fig, 0.4);
  },

  // Lyab-i Hauz i Buchara: en rektangulär damm (46 × 36 m, längst i öst–väst) med kanter som trappor av gulaktiga kalkstensblock, gamla träd, i väster
  // härbärget (khanaqah) med kupol och i öster madrasan med portal och torn, i norr Kukeldash-madrasan. Byggnaderna är mycket förenklade: mått,
  // portaler, nischer och kakelband är valda. Den moderna statyn och figurerna på portalen ritas inte
  'stepped-pool'(fig) {
    const b = new Bygge(), KALK = 0xcdb987, LJ = 0xd9c89a, TEG = 0xc39c6d, MTEG = 0xa9815a, BLA = 0x3f7f8c, X = 0.24, Z = 0.188, yg = 0.07;
    mark(fig, { r: 0.74, rader: 30, varv: 120, kant: 0.76, hojd: (x, z) => (Math.abs(x) < X + 0.1 && Math.abs(z) < Z + 0.1 ? 0.002 : 0.005 + 0.004 * brus3(x * 10, z * 10, 1)), ton: (c, x, z) => { blanda(c, 0xb9a47c, [0xa69069, mjuk(0.45, 0.65, brus3(x * 12, z * 12, 3))]); } })();
    // Torget runt dammen och trapporna ner till vattnet
    for (const s of [-1, 1]) { b.lada(2 * X + 0.17, yg, 0.085, 0, 0, s * (Z + 0.042), KALK, KVADER, 0.003); b.lada(0.085, yg, 2 * Z, s * (X + 0.042), 0, 0, KALK, KVADER, 0.003); }
    for (let k = 0; k < 4; k++) {
      const ix = X - k * 0.016, iz = Z - k * 0.016, ho = yg - (k + 1) * 0.013;
      for (const s of [-1, 1]) { b.lada(2 * ix, ho, 0.016, 0, 0, s * (iz - 0.008), k % 2 ? LJ : KALK, KVADER, 0.002); b.lada(0.016, ho, 2 * iz - 0.032, s * (ix - 0.008), 0, 0, k % 2 ? LJ : KALK, KVADER, 0.002); }
    }
    b.lada(2 * (X - 0.064), 0.012, 2 * (Z - 0.064), 0, 0, 0, 0x44707a, GLAS, 0);
    /** Portal: en hög ram med en spetsig nisch, framsidan mot +z. */
    const portal = (bredd, hojd, z) => b.i(0, 0, z, 0, () => {
      b.lada(bredd, hojd, 0.04, 0, 0, 0, TEG, TEGEL, 0.003);
      b.i(0, 0, 0.0205, 0, () => { b.fonster(0, 0.004, bredd * 0.62, hojd * 0.82, { form: 'spets', farg: BLA, karm: 0.009, ut: 0.007, ruta: 0x8a6c50 }); b.fonster(0, 0.004, bredd * 0.24, hojd * 0.3, { form: 'spets', farg: LJ, karm: 0.004, ut: 0.012 }); });
      b.lada(bredd + 0.008, 0.012, 0.048, 0, hojd, 0, LJ, PUTS, 0.002);
    });
    /** Flygel med två rader nischer. */
    const flygel = (bredd, hojd, x) => b.i(x, 0, 0, 0, () => {
      b.lada(bredd, hojd, 0.09, 0, 0, 0, MTEG, TEGEL, 0.003);
      const m = Math.max(1, Math.round(bredd / 0.05));
      for (let r = 0; r < 2; r++) for (let k = 0; k < m; k++) b.i(0, 0, 0.0455, 0, () => b.fonster((k - (m - 1) / 2) * bredd / m, 0.008 + r * hojd * 0.46, bredd / m * 0.6, hojd * 0.38, { form: 'spets', farg: LJ, karm: 0.004 }));
      b.lada(bredd + 0.008, 0.01, 0.098, 0, hojd, 0, LJ, PUTS, 0.002);
    });
    // Väster: härbärget med kupol
    b.i(-X - 0.17, 0, 0.01, PI / 2, () => {
      b.lada(0.22, 0.14, 0.16, 0, 0, -0.04, TEG, TEGEL, 0.004); portal(0.14, 0.18, 0.045);
      b.par(s => { flygel(0.07, 0.11, s * 0.105); b.stam(0.016, 0.014, 0.15, s * 0.145, 0, 0.04, TEG, TEGEL, 10); });
      b.stam(0.062, 0.062, 0.045, 0, 0.14, -0.045, MTEG, TEGEL, 20); b.kupol(0.064, 0, 0.183, -0.045, 0xb7a07a, KVADER, { h: 0.9 }); b.spira(0, 0.238, -0.045, 0.035, 0xc9a24d);
    });
    // Öster: madrasan med portal och hörntorn
    b.i(X + 0.17, 0, 0.01, -PI / 2, () => {
      portal(0.15, 0.2, 0.04); b.par(s => { flygel(0.1, 0.12, s * 0.125); b.stam(0.02, 0.016, 0.17, s * 0.19, 0, 0.035, TEG, TEGEL, 12); b.kupol(0.019, s * 0.19, 0.17, 0.035, BLA, PLAT, { n: 12 }); });
    });
    // Norr: Kukeldash-madrasan, längre bak
    b.i(0, 0, -Z - 0.19, 0, () => { portal(0.13, 0.17, 0.035); b.par(s => { flygel(0.18, 0.11, s * 0.155); b.stam(0.022, 0.018, 0.13, s * 0.255, 0, 0.03, TEG, TEGEL, 12); }); });
    // De gamla träden kring dammen
    for (const [x, z, ho] of [[-0.24, 0.27, 0.16], [-0.09, 0.3, 0.12], [0.13, 0.29, 0.17], [0.28, 0.25, 0.13], [-0.34, 0.24, 0.12], [0.36, 0.3, 0.1], [-0.17, -0.25, 0.14], [0.19, -0.25, 0.13], [0.07, 0.38, 0.11], [-0.3, -0.27, 0.12], [0.34, -0.24, 0.12]]) {
      b.stam(ho * 0.085, ho * 0.06, ho * 0.5, x, 0.004, z, 0x6a5440, TRA, 7);
      for (let k = 0; k < 3; k++) sten(b, ho * 0.62, ho * 0.46, ho * 0.62, x + Math.sin(k * 2.2 + x * 9) * ho * 0.2, ho * (0.42 + k * 0.1), z + Math.cos(k * 2.2 + x * 9) * ho * 0.2, SKOG[(k + 1) % 4], { fro: x * 31 + k, kant: 0.9, ojamn: 0.45, nu: 9, nv: 5, yta: PUTS });
    }
    b.klar(fig, 0.45);
  },

  // U Bein-bron över sjön Taungthaman: omkring 1,2 km gångbro av teak på 1 086 stolpar (en del utbytta mot betong), böjd på mitten, med fyra
  // paviljonger av trä med jämna mellanrum. Figuren har långt färre stolpar; paviljongernas form (efter foto), höjd och stränder är valda
  'teak-post-bridge'(fig) {
    const bana = x => 0.17 * Math.max(0, 1 - (x / 0.4) ** 2) - 0.08, strand = (x, z) => mjuk(0.54, 0.62, Math.abs(x) + 0.05 * (brus3(x * 6, z * 6, 2) - 0.5));
    mark(fig, { r: 0.74, rader: 46, varv: 140, kant: 0.76, hojd: (x, z) => 0.004 + 0.028 * strand(x, z), ton: (c, x, z) => { blanda(c, 0x6f8a8c, [0x90a6a4, 0.7 * mjuk(0.5, 0.72, brus3(x * 14, z * 14, 4))], [0x5d7a74, 0.5 * mjuk(0.55, 0.7, brus3(x * 6 + 4, z * 6, 9))], [0x8a7d55, mjuk(0.03, 0.4, strand(x, z))], [0x66763f, mjuk(0.6, 0.95, strand(x, z))]); } })();
    const b = new Bygge(), TEAK = 0x6e4c32, MTEAK = 0x573a26, LJ = 0x8a6542, BTG = 0x9d9a90, yd = 0.105, n = 44, L = 1.22;
    for (let k = 0; k <= n; k++) {
      const x = (k / n - 0.5) * L, z = bana(x), v = Math.atan2(-(bana(x + 0.01) - bana(x - 0.01)), 0.02);
      const betong = k % 11 === 6;
      b.i(x, 0, z, v, () => {
        for (const s of [-1, 1]) b.stang([0, 0, s * 0.021], [0, yd, s * 0.017], betong ? 0.0062 : 0.0055, betong ? BTG : k % 3 ? TEAK : MTEAK, betong ? PUTS : TRA, 5);
        b.stang([0, yd * 0.7, -0.025], [0, yd * 0.7, 0.025], 0.0035, MTEAK, TRA, 4);
        b.lada(0.009, 0.009, 0.05, 0, yd - 0.005, 0, MTEAK, TRA, 0.001);
      });
      if (k < n) { const x1 = ((k + 1) / n - 0.5) * L, z1 = bana(x1); b.i((x + x1) / 2, yd + 0.004, (z + z1) / 2, Math.atan2(-(z1 - z), x1 - x), () => b.lada(Math.hypot(x1 - x, z1 - z) * 1.04, 0.009, 0.046, 0, 0, 0, k % 2 ? LJ : TEAK, TRA, 0.001)); }
    }
    // Fyra paviljonger med tak i två våningar
    for (const x of [-0.38, -0.13, 0.13, 0.38]) {
      const z = bana(x);
      b.i(x, yd + 0.012, z, Math.atan2(-(bana(x + 0.01) - bana(x - 0.01)), 0.02), () => {
        b.lada(0.082, 0.01, 0.082, 0, -0.006, 0, MTEAK, TRA, 0.001);
        for (const s of [-1, 1]) for (const t of [-1, 1]) { b.stang([s * 0.034, 0, t * 0.034], [s * 0.034, 0.06, t * 0.034], 0.0045, TEAK, TRA, 5); b.stang([s * 0.034, -yd - 0.012, t * 0.034], [s * 0.034, 0, t * 0.034], 0.0055, MTEAK, TRA, 5); }
        b.svangtak(0.11, 0.11, 0.036, 0.04, 0, 0.056, 0, 0x8a4b33, PANNOR, { lyft: 0.012, n: 5 });
        b.lada(0.04, 0.022, 0.032, 0, 0.082, 0, LJ, TRA, 0.002);
        b.svangtak(0.068, 0.064, 0.032, 0.02, 0, 0.1, 0, 0x8a4b33, PANNOR, { lyft: 0.01, n: 4 });
      });
    }
    for (let k = 0; k < 44; k++) { const x = (k % 2 ? 1 : -1) * (0.62 + 0.08 * slump(k, 2)), z = (slump(k, 5) - 0.5) * 0.9; if (Math.hypot(x, z) < 0.71 && Math.abs(z - bana(x)) > 0.07) trad(b, x, 0.015, z, 0.07 + 0.07 * slump(k, 3), SKOG[k % 4], k); }
    b.klar(fig, 0.3);
  },

  // Akvedukten i Håverud: ett 33,5 m långt tråg av nitad plåt, fritt hängande på två murade fästen, som leder kanalen över en ravin med forsen under,
  // med en sluss ovanför och tre nedanför. Landsvägs- och järnvägsbron är yngre och ritas inte. Trågets profil och nitraderna, slussarnas form,
  // bergen och granarna är valda
  'iron-trough-aqueduct'(fig) {
    const b = new Bygge(), PLAT1 = 0x3f4a48, KANT = 0x59645f, STEN = 0x9a938a, MO = 0x7d766d, TRAE = 0x584433, yk = 0.2;
    const fors = (x, z) => 0.17 + 0.04 * Math.sin(z * 7) - Math.abs(x - 0.03 * Math.sin(z * 6));
    const bank = (x, z) => mjuk(0.02, -0.05, fors(x, z)) * mjuk(0.7, 0.55, Math.hypot(x, z));
    mark(fig, { r: 0.7, rader: 60, varv: 140, kant: 0.76, hojd: (x, z) => 0.004 + bank(x, z) * (0.1 + 0.07 * brus3(x * 8, z * 8, 2) + 0.03 * brus3(x * 21, z * 21, 5)), ton: (c, x, z, y) => {
      const s = bank(x, z);
      blanda(c, 0x49656a, [0xe2e8e4, mjuk(0.4, 0.66, brus3(x * 42, z * 17, 3)) * mjuk(0.45, 0.05, Math.abs(z - 0.08))], [0x81786c, mjuk(0.02, 0.35, s)], [0x5f6d3f, mjuk(0.72, 0.95, s) * mjuk(0.38, 0.58, brus3(x * 13, z * 13, 6))]);
    } })();
    // Fästena på var sin sida av ravinen
    for (const s of [-1, 1]) { b.lada(0.09, yk - 0.03, 0.17, s * 0.215, 0, 0, STEN, KVADER, 0.006); b.lada(0.1, 0.02, 0.18, s * 0.215, yk - 0.032, 0, MO, KVADER, 0.003); }
    // Tråget: botten, två höga sidor med stående förstärkningar och nitar, och vattnet i
    const l = 0.46, y = yk - 0.012;
    b.lada(l, 0.012, 0.11, 0, y, 0, PLAT1, PLAT, 0.001);
    for (const s of [-1, 1]) {
      b.lada(l, 0.066, 0.008, 0, y, s * 0.055, PLAT1, PLAT, 0.001);
      b.lada(l + 0.006, 0.008, 0.016, 0, y + 0.064, s * 0.055, KANT, PLAT, 0.001);
      b.lada(l + 0.006, 0.008, 0.016, 0, y - 0.002, s * 0.055, KANT, PLAT, 0.001);
      for (let k = 0; k <= 8; k++) b.lada(0.008, 0.066, 0.006, (k / 8 - 0.5) * (l - 0.008), y, s * 0.062, KANT, PLAT, 0.001);
      for (let k = 0; k < 40; k++) for (const h2 of [0.012, 0.056]) b.lada(0.0035, 0.0035, 0.003, (k / 39 - 0.5) * (l - 0.02), y + h2, s * 0.0605, 0x8a918c, PLAT, 0);
    }
    b.lada(l, 0.006, 0.1, 0, y + 0.04, 0, 0x47707a, GLAS, 0);
    /** Ett stycke stensatt kanal längs x från x0 till x1 med vattenytan i y1. */
    const kanal = (x0, x1, y1) => {
      const m = (x0 + x1) / 2, w = x1 - x0;
      b.lada(w, Math.max(0.012, y1 - 0.016), 0.11, m, 0, 0, MO, KVADER, 0.001);
      for (const s of [-1, 1]) b.lada(w, y1 + 0.028, 0.03, m, 0, s * 0.07, STEN, KVADER, 0.004);
      b.lada(w, 0.006, 0.11, m, y1 - 0.016, 0, 0x47707a, GLAS, 0);
    };
    /** Slussport: två plankdörrar i vinkel, med bommar. */
    const port = (x, y1) => { for (const s of [-1, 1]) b.i(x, 0, s * 0.028, s * 0.35, () => { b.lada(0.016, y1 + 0.03, 0.062, 0, 0, 0, TRAE, TRA, 0.002); b.stang([0, y1 + 0.032, 0], [-0.04, y1 + 0.036, s * 0.07], 0.006, 0x6e563f, TRA, 5); }); };
    // Ovanför: en sluss vid utloppet. Nedanför: tre slussar i trappa
    kanal(0.26, 0.4, 0.23); port(0.4, 0.23); kanal(0.4, 0.62, 0.262); port(0.5, 0.262);
    kanal(-0.36, -0.26, 0.23); port(-0.36, 0.23); kanal(-0.46, -0.36, 0.175); port(-0.46, 0.175); kanal(-0.56, -0.46, 0.12); port(-0.56, 0.12); kanal(-0.66, -0.56, 0.07);
    for (let k = 0; k < 90; k++) {
      const a = k * 2.399, r = 0.24 + 0.4 * slump(k, 2), x = Math.sin(a) * r * 1.06, z = Math.cos(a) * r;
      if (bank(x, z) < 0.8 || Math.abs(z) < 0.15 || (z > 0 && z < 0.34 && k % 3)) continue;
      gran(b, x, 0.085, z, 0.11 + 0.1 * slump(k, 3), k % 3 ? 0x3f5636 : 0x4d6640);
    }
    for (let k = 0; k < 30; k++) { const x = (k % 2 ? 1 : -1) * (0.17 + 0.02 * slump(k, 4)), z = (slump(k, 8) - 0.5) * 1.1; if (Math.abs(z) > 0.1 && Math.hypot(x, z) < 0.6) sten(b, 0.07, 0.04 + 0.06 * slump(k, 6), 0.08, x, 0, z, k % 2 ? 0x7f776b : 0x6c655b, { fro: k, vrid: k, ojamn: 0.4, nu: 9, nv: 5 }); }
    b.klar(fig, 0.35);
  },

  // Fyren vid Kap Spartel: ett fyrkantigt torn på klippan vid havet. Utseendet efter foto av dagens fyr: ljust torn, tegelfärgat krön med räcke, vit
  // lanternin med kupol och ett lågt hus vid foten. Mått, fönster och klippans form är valda; källorna ger inga mått som används
  'square-lighthouse'(fig) {
    const b = new Bygge(), PUTSV = 0xe0d6bd, LJ = 0xece4cf, TEG = 0xa8583c, VIT = 0xe8e6de, h0 = 0.17;
    const land = (x, z) => mjuk(0.06, -0.04, x * 0.45 + z - 0.24 + 0.08 * (brus3(x * 6, z * 6, 2) - 0.5)) * mjuk(0.68, 0.46, Math.hypot(x, z));
    mark(fig, { r: 0.7, rader: 60, varv: 140, kant: 0.76, hojd: (x, z) => 0.004 + h0 * mjuk(0.05, 0.75, land(x, z)) * (1 + 0.1 * (brus3(x * 13, z * 13, 4) - 0.5) * (1 - land(x, z)) * 4), ton: (c, x, z, y) => {
      const s = land(x, z);
      blanda(c, 0x2f6078, [0x4a7f90, 0.6 * mjuk(0.5, 0.72, brus3(x * 18, z * 18, 4))], [0xdfe6e4, mjuk(0.001, 0.008, s) * mjuk(0.016, 0.007, y) * mjuk(0.42, 0.66, brus3(x * 34, z * 34, 2))], [0x8a775a, mjuk(0.012, 0.03, y)], [0x6f604e, mjuk(0.02, 0.06, y) * mjuk(0.16, 0.1, y) * mjuk(0.4, 0.6, brus3(x * 26, z * 26, 9))], [0x9b8c68, mjuk(0.7, 0.9, s)], [0x74763f, mjuk(0.9, 1, s) * mjuk(0.4, 0.6, brus3(x * 14, z * 14, 6))]);
    } })();
    const y = h0 - 0.012;
    // Det låga huset vid tornets fot
    b.i(0.02, y, -0.1, 0, () => {
      b.lada(0.4, 0.13, 0.17, 0, 0, 0, PUTSV, PUTS, 0.004); b.lada(0.42, 0.012, 0.19, 0, 0.128, 0, LJ, PUTS, 0.002); b.lada(0.38, 0.01, 0.15, 0, 0.14, 0, 0xbcae90, PUTS, 0.002);
      b.i(0, 0, 0.0855, 0, () => { for (let k = 0; k < 6; k++) { const x = (k - 2.5) * 0.062; b.fonster(x, 0.07, 0.022, 0.036, { form: 'rak', farg: LJ, karm: 0.004 }); b.fonster(x, k === 2 ? 0 : 0.014, 0.022, k === 2 ? 0.05 : 0.036, { form: 'rak', farg: LJ, karm: 0.004 }); } });
    });
    // Tornet: fyrkantigt, med hörnkedjor, krön på konsoler och lanternin
    b.i(-0.07, y, -0.06, 0, () => {
      const W = 0.13, H = 0.42;
      b.lada(W, H, W, 0, 0, 0, PUTSV, PUTS, 0.004);
      for (const s of [-1, 1]) for (const t of [-1, 1]) for (let k = 0; k < 14; k++) b.lada(k % 2 ? 0.02 : 0.028, 0.016, k % 2 ? 0.028 : 0.02, s * (W / 2 - 0.008), 0.15 + k * 0.019, t * (W / 2 - 0.008), LJ, KVADER, 0.001);
      b.runt(4, () => { b.i(0, 0, W / 2 + 0.0008, 0, () => { b.fonster(0, 0.22, 0.022, 0.042, { farg: LJ, karm: 0.005 }); b.fonster(0, 0.33, 0.022, 0.042, { farg: LJ, karm: 0.005 }); }); for (let k = 0; k < 5; k++) b.lada(0.014, 0.028, 0.018, (k - 2) * 0.028, H - 0.004, W / 2 + 0.006, TEG, TEGEL, 0.001); });
      b.lada(W + 0.042, 0.03, W + 0.042, 0, H + 0.022, 0, TEG, TEGEL, 0.003);
      b.lada(W + 0.05, 0.008, W + 0.05, 0, H + 0.05, 0, LJ, PUTS, 0.002);
      b.fritt(() => b.runt(4, () => { const r = (W + 0.04) / 2; b.stang([-r, H + 0.09, r], [r, H + 0.09, r], 0.003, 0x6f6a60, PLAT, 4); for (let k = 0; k < 6; k++) b.stang([-r + k * r * 2 / 6, H + 0.056, r], [-r + k * r * 2 / 6, H + 0.09, r], 0.0025, 0x6f6a60, PLAT, 4); }));
      b.stam(0.044, 0.044, 0.035, 0, H + 0.056, 0, VIT, PUTS, 16);
      b.svarv([[0.04, 0], [0.04, 0.05]], 0, H + 0.09, 0, 0x9fc3c9, GLAS, { n: 8, plan: false });
      for (let k = 0; k < 8; k++) { const a = k / 8 * TV; b.stang([Math.sin(a) * 0.041, H + 0.09, Math.cos(a) * 0.041], [Math.sin(a) * 0.041, H + 0.14, Math.cos(a) * 0.041], 0.003, VIT, PLAT, 4); }
      b.stam(0.049, 0.049, 0.008, 0, H + 0.14, 0, VIT, PUTS, 16); b.kupol(0.045, 0, H + 0.146, 0, VIT, PLAT, { h: 0.8, n: 16 }); b.spira(0, H + 0.18, 0, 0.05, 0x77736a);
    });
    for (let k = 0; k < 60; k++) { const x = (slump(k, 2) - 0.5) * 1.6, z = -0.5 + slump(k, 5) * 0.8; if (land(x, z) > 0.95 && (Math.abs(x) > 0.26 || z < -0.25 || z > 0.04)) sten(b, 0.06, 0.03 + 0.03 * slump(k, 3), 0.055, x, h0 - 0.022, z, k % 4 ? 0x5f6c39 : 0x7a7a46, { fro: k, vrid: k, kant: 0.9, ojamn: 0.55, nu: 8, nv: 5, yta: PUTS }); }
    for (let k = 0; k < 22; k++) { const x = -0.55 + k * 0.052, z = 0.24 - x * 0.45 + 0.02 * Math.sin(k * 2); if (Math.hypot(x, z) < 0.6) sten(b, 0.08, 0.05 + 0.08 * slump(k, 6), 0.07, x, 0, z - 0.01, k % 2 ? 0x87735a : 0x6f604e, { fro: k, vrid: k, ojamn: 0.45, nu: 9, nv: 5 }); }
    b.klar(fig, 0.45);
  },

  // Grand Coulee: en rak gravitationsdamm av betong (1 592 m lång, 168 m hög) med ett 500 m långt överfall med trumluckor och ett kraftverk på var
  // sida vid foten, som de två första. Den tredje kraftstationen (1974) ritas inte. Höjden är överdriven; dalsidornas form, luckornas antal och
  // kraftverkens form är valda
  'gorge-spillway-dam'(fig) {
    const dal = x => mjuk(0.46, 0.62, Math.abs(x));
    const h = (x, z) => 0.004 + mjuk(0.69, 0.5, Math.hypot(x, z)) * (dal(x) * (0.17 + 0.09 * brus3(x * 6, z * 6, 2) + 0.03 * brus3(x * 19, z * 19, 5)) + (z < -0.04 ? 0.14 * (1 - dal(x)) : 0));
    mark(fig, { r: 0.72, rader: 72, varv: 150, kant: 0.77, hojd: h, ton: (c, x, z) => {
      const d = dal(x);
      blanda(c, z < -0.02 ? 0x3f6578 : 0x52757a, [0xe6ebe8, mjuk(0.02, 0.05, z) * mjuk(0.26, 0.08, z) * mjuk(0.24, 0.17, Math.abs(x)) * mjuk(0.25, 0.65, brus3(x * 48, z * 22, 3))], [0x8d7355, mjuk(0.03, 0.4, d)], [0xa38d66, mjuk(0.35, 0.6, brus3(x * 12, z * 12, 7)) * mjuk(0.3, 0.8, d)], [0x767245, mjuk(0.8, 1, d) * mjuk(0.5, 0.66, brus3(x * 22, z * 22, 9))]);
    } })();
    const b = new Bygge(), BTG = 0xbdb9ac, LJ = 0xcdc9bd, MO = 0x9d998d, H = 0.185, L = 1.02, overfall = 0.32;
    /** Ett dammstycke: lodrät uppströmssida, sluttande nedströmssida. */
    const stycke = (x0, x1, y1, fot, farg) => {
      const A = [x0, 0, -0.04], B = [x1, 0, -0.04], C = [x1, y1, -0.04], D = [x0, y1, -0.04], E = [x0, 0, fot], F = [x1, 0, fot], G = [x1, y1, 0.012], I = [x0, y1, 0.012];
      b.fyr(B, A, D, C, farg, PUTS); b.fyr(E, F, G, I, farg, PUTS); b.fyr(D, I, G, C, LJ, PUTS); b.fyr(A, E, I, D, MO, PUTS); b.fyr(F, B, C, G, MO, PUTS);
    };
    stycke(-L / 2, -overfall / 2, H, 0.13, BTG);
    stycke(overfall / 2, L / 2, H, 0.13, BTG);
    stycke(-overfall / 2, overfall / 2, H - 0.035, 0.13, 0xb2b3aa);
    // Vattnet över överfallet
    for (let k = 0; k < 11; k++) {
      const x0 = -overfall / 2 + k * overfall / 11 + 0.004, x1 = x0 + overfall / 11 - 0.008;
      b.fyr([x0, 0.006, 0.134], [x1, 0.006, 0.134], [x1, H - 0.034, 0.015], [x0, H - 0.034, 0.015], k % 2 ? 0xe9eeec : 0xc9dadb, PUTS);
    }
    // Pelarna mellan luckorna och vägbanan på krönet
    for (let k = 0; k <= 11; k++) b.lada(0.008, 0.046, 0.056, -overfall / 2 + k * overfall / 11, H - 0.036, -0.012, LJ, PUTS, 0.001);
    b.lada(L, 0.01, 0.05, 0, H + 0.008, -0.014, LJ, PUTS, 0.002);
    for (let k = 0; k <= 60; k++) b.lada(0.004, 0.012, 0.004, (k / 60 - 0.5) * L, H + 0.018, 0.009, MO, PUTS, 0);
    b.par(s => b.lada(0.045, 0.07, 0.07, s * (overfall / 2 + 0.018), H - 0.02, -0.012, BTG, PUTS, 0.004));
    for (let k = 1; k < 20; k++) { const x = (k / 20 - 0.5) * L; if (Math.abs(x) > overfall / 2 + 0.04) b.fyr([x - 0.002, 0.004, 0.132], [x + 0.002, 0.004, 0.132], [x + 0.002, H - 0.002, 0.0135], [x - 0.002, H - 0.002, 0.0135], MO, PUTS); }
    // Två kraftverk vid foten, ett på var sida om överfallet
    b.par(s => b.i(s * 0.31, 0, 0.165, 0, () => {
      b.lada(0.23, 0.062, 0.075, 0, 0, 0, 0xc4bba6, PUTS, 0.004); b.lada(0.235, 0.008, 0.08, 0, 0.062, 0, MO, PUTS, 0.002);
      b.i(0, 0, 0.038, 0, () => b.rad(9, 0.19, x => b.fonster(x, 0.012, 0.013, 0.038, { form: 'rak', farg: LJ, karm: 0.003 })));
      for (let k = 0; k < 9; k++) b.stang([(k - 4) * 0.024, 0.07, -0.01], [(k - 4) * 0.024, 0.1, -0.08], 0.005, MO, PLAT, 5);
    }));
    for (let k = 0; k < 70; k++) { const x = (k % 2 ? 1 : -1) * (0.52 + 0.13 * slump(k, 2)), z = (slump(k, 5) - 0.5) * 1.05; if (Math.hypot(x, z) < 0.62) sten(b, 0.08, 0.04 + 0.06 * slump(k, 6), 0.09, x, h(x, z) - 0.05, z, k % 3 ? 0x8a7054 : 0x9c845f, { fro: k, vrid: k, ojamn: 0.4, nu: 8, nv: 5 }); }
    b.klar(fig, 0.3);
  },

  // Matadibron: en hängbro av stål över Kongofloden där den är som smalast, 722 m lång med 520 m huvudspann. Tornens form (två ben med tvärbalkar),
  // fackverksdäcket och den grå färgen efter foto; höjder, antalet hängare och kullarna är valda
  'gorge-suspension-bridge'(fig) {
    const alv = z => 0.04 * Math.sin(z * 5), bank = (x, z) => mjuk(0.24, 0.42, Math.abs(x - alv(z)));
    const h = (x, z) => 0.004 + mjuk(0.7, 0.52, Math.hypot(x, z)) * bank(x, z) * (0.06 + 0.17 * Math.max(0, brus3(x * 4, z * 4, 3) - 0.2) + 0.1 * mjuk(-0.14, -0.5, z));
    mark(fig, { r: 0.72, rader: 66, varv: 150, kant: 0.77, hojd: h, ton: (c, x, z) => {
      const s = bank(x, z);
      blanda(c, 0x7c6448, [0x8f785a, 0.7 * mjuk(0.5, 0.72, brus3(x * 20, z * 7, 4))], [0x7f7256, mjuk(0.02, 0.2, s)], [0x62773a, mjuk(0.25, 0.6, s)], [0x7f8e44, mjuk(0.45, 0.65, brus3(x * 10, z * 10, 6)) * s], [0x4a5f30, mjuk(0.55, 0.7, brus3(x * 24, z * 24, 8)) * s]);
    } })();
    const b = new Bygge(), STAL = 0x9ea3a4, MSTAL = 0x7d8385, BTG = 0xaaa596, yd = 0.15, yt = 0.44, xt = 0.41, xe = 0.62, D = 0.044;
    // Tornen: två ben på var sin sida om däcket, med tvärbalkar
    b.par(s => {
      b.lada(0.075, h(s * xt, 0) + 0.035, 0.13, s * xt, 0, 0, BTG, KVADER, 0.005);
      for (const t of [-1, 1]) b.stang([s * xt, h(s * xt, 0) + 0.02, t * 0.05], [s * xt, yt, t * 0.039], 0.011, STAL, PLAT, 6);
      for (const y of [yt - 0.018, yt - 0.075, yd - 0.04]) b.lada(0.018, 0.02, 0.086, s * xt, y, 0, MSTAL, PLAT, 0.002);
      b.lada(0.07, yd - 0.025, 0.09, s * xe, 0, 0, BTG, KVADER, 0.005); // brofästet
    });
    // Däcket som fackverk
    const N = 46;
    for (const t of [-1, 1]) {
      b.stang([-xe, yd, t * D], [xe, yd, t * D], 0.0045, MSTAL, PLAT, 4);
      b.stang([-xe, yd - 0.036, t * D], [xe, yd - 0.036, t * D], 0.0045, MSTAL, PLAT, 4);
      for (let k = 0; k < N; k++) {
        const a = -xe + k * 2 * xe / N, c = a + 2 * xe / N;
        b.stang([a, yd - 0.036, t * D], [a, yd, t * D], 0.0026, STAL, PLAT, 4);
        b.stang([a, k % 2 ? yd : yd - 0.036, t * D], [c, k % 2 ? yd - 0.036 : yd, t * D], 0.0026, STAL, PLAT, 4);
      }
    }
    b.lada(2 * xe, 0.008, D * 2.05, 0, yd - 0.001, 0, 0x5c5b57, PUTS, 0.001);
    // Bärkablarna och hängarna
    const bag = x => Math.abs(x) <= xt ? yd + 0.035 + (yt - yd - 0.035) * (x / xt) ** 2 : yt - (yt - yd + 0.02) * (Math.abs(x) - xt) / (xe - xt);
    b.fritt(() => {
      for (const t of [-1, 1]) {
        for (let k = 0; k < 44; k++) { const a = -xe + k * 2 * xe / 44, c = a + 2 * xe / 44; const z = t * 0.039; b.stang([a, bag(a), z], [c, bag(c), z], 0.0036, MSTAL, PLAT, 5); }
        for (let k = 1; k < 30; k++) { const x = -xt + k * 2 * xt / 30; b.stang([x, yd, t * 0.039], [x, bag(x), t * 0.039], 0.0015, STAL, PLAT, 4); }
      }
    });
    for (let k = 0; k < 110; k++) { const a = k * 2.399, r = 0.33 + 0.31 * slump(k, 2), x = Math.sin(a) * r * 1.04, z = Math.cos(a) * r; if (bank(x, z) > 0.8 && (Math.abs(z) > 0.11 || Math.abs(x) > 0.66)) sten(b, 0.05, 0.02 + 0.035 * slump(k, 6), 0.05, x, h(x, z) - 0.014, z, SKOG[k % 4], { fro: k, kant: 0.9, ojamn: 0.55, nu: 7, nv: 4, yta: PUTS }); }
    b.klar(fig, 0.35);
  },
};
