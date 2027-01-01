// 3D-figurer (#5654): omgång 11 av utökningen, föremål, skatter, gravar och konstverk som saknar bild. Regler som i js/figurer-utokning-4.js:
// +y upp, +z fram, marken i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Inga människor
// eller kroppar: gravar visas som byggnad och föremål utan kvarlevor, och figurer på föremålen är utelämnade. Det som är valt utan källa sägs i
// händelsens figureNote. Källa och val per figur: docs/beslut/2027-01-01-figurer-omgang-11.md. Materialen och skuggorna kommer ur
// js/figurer-murverk.js.
import { Bygge, PUTS, KVADER, TRA, PLAT, BERG, MARMOR, MORK } from './figurer-murverk.js';
import { skal, sten, kolonn } from './figurer-byggdelar.js';
import { brus3 } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2;
const blanda = (a, b, t) => a + (b - a) * t;
const GULD = 0xc59a45, LJUSGULD = 0xdab766, SKUGGGULD = 0x8a6a2c, SVART = 0x2a2622, BRONS = 0x7d6138;

/** Tal mellan 0 och 1 ur ett heltal, samma varje gång. */
const slump = k => { const s = Math.sin(k * 12.9898 + 4.1414) * 43758.5453; return s - Math.floor(s); };
/** Båda sidor av en tunn fyrhörning, så att den syns från båda håll. */
function blad(b, p, q, r, s, farg, yta = PUTS, baksida = farg) { b.fyr(p, q, r, s, farg, yta); b.fyr(s, r, q, p, baksida, yta); }
/** Ett smalt streck i planet z, vänt framåt: inristningar, tecken och linjer. */
function streck(b, x1, y1, x2, y2, w, z, farg, yta = PUTS) {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l * w / 2, ny = (x2 - x1) / l * w / 2;
  b.fyr([x1 - nx, y1 - ny, z], [x2 - nx, y2 - ny, z], [x2 + nx, y2 + ny, z], [x1 + nx, y1 + ny, z], farg, yta);
}
/** Ett påhittat skrivtecken: n streck inom en ruta på s, med mitten i (x, y). Liknar skrift men säger ingenting. */
function tecken(b, x, y, z, s, fro, farg, n = 2) {
  for (let k = 0; k < n; k++) {
    const q = i => slump(fro * 17 + k * 5 + i) - 0.5, x1 = x + q(1) * s * 0.8, y1 = y + q(2) * s, lodratt = (k + (fro % 2)) % 2;
    streck(b, x1, y1, x1 + (lodratt ? q(3) * s * 0.25 : q(3) * s), y1 + (lodratt ? q(4) * s : q(4) * s * 0.25), s * 0.13, z, farg);
  }
}
/** Rundad form: en ellipsoid med mitten i (x, y, z). */
function ellips(b, x, y, z, rx, ry, rz, farg, yta = PUTS, nu = 20, nv = 12) {
  skal(b, (u, v) => { const a = u * TV, e = (v - 0.5) * PI; return [x + Math.cos(e) * Math.sin(a) * rx, y + Math.sin(e) * ry, z + Math.cos(e) * Math.cos(a) * rz]; }, nu, nv, farg, yta);
}
/** Flack mark under föremål som ligger ute: en ojämn skiva med grästuvor. */
function mark(b, rx, rz, farg, tuvor = 0, tuvfarg = 0x77803f) {
  b.prisma(Array.from({ length: 22 }, (_, k) => { const a = k / 22 * TV, r = 0.92 + 0.14 * slump(k * 3 + 1); return [Math.sin(a) * rx * r, Math.cos(a) * rz * r]; }), 0.008, 0, farg, BERG);
  b.fritt(() => {
    for (let k = 0; k < tuvor; k++) {
      const a = slump(k * 7 + 2) * TV, r = Math.sqrt(slump(k * 7 + 3)) * 0.88, x = Math.sin(a) * rx * r, z = Math.cos(a) * rz * r;
      for (let s = 0; s < 3; s++) { const dx = (s - 1) * 0.008, h = 0.018 + 0.02 * slump(k * 11 + s); blad(b, [x + dx - 0.004, 0.006, z], [x + dx + 0.004, 0.006, z], [x + dx * 2.2 + 0.001, h, z], [x + dx * 2.2 - 0.001, h, z], tuvfarg); }
    }
  });
}

/** Konisk klocka med linsformat tvärsnitt och bågformad mynning, upphängd med överkanten i y. knoppar: fyra grupper om nio. */
function klocka(b, x, y, z, h, r, vrid, farg, knoppar) {
  const P = (u, v) => {
    const a = u * TV, s = Math.sin(a), c = Math.cos(a), k = v > 0.9 ? 1 - ((v - 0.9) / 0.1) ** 2 * 0.86 : 1, q = r * (1 - 0.24 * v) * k, fot = h * 0.16 * (1 - Math.abs(s) ** 1.6);
    return [s * q, fot + (h - fot) * v, c * Math.sqrt(Math.abs(c)) * q * 0.66];
  };
  b.i(x, y - h, z, vrid, () => {
    skal(b, P, 20, 8, farg, PLAT);
    blad(b, [-r * 0.82, h * 0.03, 0], [r * 0.82, h * 0.03, 0], [r * 0.74, h * 0.28, 0], [-r * 0.74, h * 0.28, 0], MORK);
    for (const [v, ut] of [[0.38, 1.02], [0.94, 1.08]]) for (let k = 0; k < 20; k++) {
      const p = P(k / 20, v), q = P((k + 1) / 20, v), s = m => [m[0] * ut, m[1], m[2] * ut];
      b.fyr(s(p), s(q), [q[0] * ut, q[1] + h * 0.03, q[2] * ut], [p[0] * ut, p[1] + h * 0.03, p[2] * ut], 0x9a8250, PLAT);
    }
    for (const s of [-1, 1]) b.stang([s * r * 0.22, h * 0.97, 0], [s * r * 0.14, h * 1.12, 0], r * 0.09, farg, PLAT, 5);
    b.stang([-r * 0.17, h * 1.11, 0], [r * 0.17, h * 1.11, 0], r * 0.09, farg, PLAT, 5);
    if (!knoppar) return;
    for (const fram of [0, 0.5]) for (const sida of [-1, 1]) for (let rad = 0; rad < 3; rad++) for (let kol = 0; kol < 3; kol++) {
      const u = (fram + sida * (0.035 + kol * 0.042) + 1) % 1, v = 0.48 + rad * 0.14, p = P(u, v), d = r * 0.075;
      const ut = [p[0] * 1.24, p[1], p[2] * 1.24 + Math.sign(p[2]) * d * 0.5], h4 = [[p[0] - d, p[1], p[2]], [p[0], p[1] - d, p[2]], [p[0] + d, p[1], p[2]], [p[0], p[1] + d, p[2]]];
      if (fram) h4.reverse();
      for (let k = 0; k < 4; k++) b.tri(h4[k], h4[(k + 1) % 4], ut, 0xa88e58, PLAT);
    }
  });
}

/** Ett horn längs en båge i x-y-planet (tre punkter), från mynningen till spetsen. Ger läge och riktning för ornamenten. */
function hornbage(A, B, C, z, r0, r1) {
  const vid = t0 => {
    const t = Math.max(0, Math.min(1, t0)), u = 1 - t, p = [u * u * A[0] + 2 * u * t * B[0] + t * t * C[0], u * u * A[1] + 2 * u * t * B[1] + t * t * C[1]];
    const d = [2 * u * (B[0] - A[0]) + 2 * t * (C[0] - B[0]), 2 * u * (B[1] - A[1]) + 2 * t * (C[1] - B[1])], l = Math.hypot(...d);
    return { p, T: [d[0] / l, d[1] / l], r: blanda(r0, r1, t ** 0.85) };
  };
  const punkt = (t, a, ut = 1) => { const { p, T, r } = vid(t), c = Math.cos(a) * r * ut; return [p[0] - T[1] * c, p[1] + T[0] * c, z + Math.sin(a) * r * ut]; };
  return { vid, punkt };
}

export const utokning11 = {
  // Lyra från kungagravarna i Ur: en resonanslåda som liknar en tjurkropp, med ett tjurhuvud av guld framtill, ögon, hår och skägg i lapis
  // lazuli, inläggningar av snäcka i jordbeck under huvudet och elva strängar. Vilken av lyrorna, måtten och mönstren är valt
  'bull-headed-lyre'(fig) {
    const b = new Bygge(), TRAFARG = 0x86492c, BECK = 0x241f1c, SNACKA = 0xded3ba, LAPIS = 0x2b4578, ROD = 0x9a4630;
    b.skiva([[-0.42, 0.02], [-0.36, 0], [0.3, 0], [0.38, 0.05], [0.38, 0.28], [0.29, 0.28], [0.23, 0.2], [-0.3, 0.2], [-0.34, 0.27], [-0.42, 0.27]], 0.11, -0.055, TRAFARG, TRA);
    for (const [s, v] of [[1, 0], [-1, PI]]) b.i(0, 0, s * 0.0562, v, () => {
      // Bården av mosaik längs lådans kanter
      for (let k = 0; k < 30; k++) { const x = -0.33 + k * 0.022; for (const y of [0.019, 0.178]) { b.tri([s * x - 0.01, y, 0.001], [s * x, y - 0.012, 0.001], [s * x + 0.01, y, 0.001], k % 2 ? SNACKA : LAPIS); b.tri([s * x + 0.01, y, 0.001], [s * x, y + 0.012, 0.001], [s * x - 0.01, y, 0.001], k % 2 ? ROD : SNACKA); } }
      streck(b, -0.34 * s, 0.035, 0.34 * s, 0.035, 0.005, 0.002, BECK); streck(b, -0.33 * s, 0.162, 0.23 * s, 0.162, 0.005, 0.002, BECK);
    });
    // Armarna och oket, i band av guld, mörkt och snäcka
    const band = (p, q, r, n) => { for (let k = 0; k < n; k++) { const P = t => [blanda(p[0], q[0], t), blanda(p[1], q[1], t), 0]; b.stang(P(k / n), P((k + 1) / n), r, [GULD, BECK, SNACKA, LAPIS, GULD, ROD][k % 6], PUTS, 8); } };
    band([-0.385, 0.26], [-0.445, 0.9], 0.019, 24); band([0.33, 0.27], [0.445, 0.97], 0.019, 24);
    b.stang([-0.5, 0.88, 0], [0.49, 0.945, 0], 0.017, 0x5f4030, TRA, 10);
    b.lada(0.22, 0.022, 0.05, -0.04, 0.2, 0, SNACKA, PUTS, 0.004);
    b.fritt(() => {
      for (let k = 0; k < 11; k++) {
        const x = -0.33 + k * 0.062, y = 0.88 + (x + 0.5) * 0.0657;
        b.stang([-0.13 + k * 0.02, 0.22, 0], [x, y, 0], 0.0022, 0xd8cfae, PUTS, 4);
        b.stang([x - 0.012, y - 0.022, 0], [x + 0.012, y + 0.024, 0], 0.0065, 0xb9a172, TRA, 5); // stämpinne
      }
    });
    // Tjurhuvudet: skalle, mule, horn, öron, ögon och skäggets lockar
    ellips(b, 0.442, 0.225, 0, 0.058, 0.072, 0.056, GULD, PLAT, 24, 16);
    ellips(b, 0.5, 0.185, 0, 0.058, 0.04, 0.038, LJUSGULD, PLAT, 20, 12);
    for (const s of [-1, 1]) {
      const H = [[0.44, 0.275, s * 0.035], [0.445, 0.3, s * 0.085], [0.45, 0.36, s * 0.112], [0.456, 0.43, s * 0.105], [0.462, 0.49, s * 0.082]];
      for (let k = 0; k < 4; k++) b.stang(H[k], H[k + 1], 0.02 - k * 0.0043, k === 3 ? SVART : LJUSGULD, PLAT, 8);
      ellips(b, 0.432, 0.255, s * 0.082, 0.014, 0.018, 0.035, GULD, PLAT, 12, 8);
      ellips(b, 0.492, 0.247, s * 0.033, 0.01, 0.011, 0.01, LAPIS, PUTS, 10, 8);
      ellips(b, 0.55, 0.188, s * 0.016, 0.006, 0.007, 0.007, SKUGGGULD, PUTS, 8, 6);
    }
    for (let k = 0; k < 7; k++) ellips(b, 0.47 - Math.abs(k - 3) * 0.006, 0.288, (k - 3) * 0.014, 0.012, 0.011, 0.01, LAPIS, PUTS, 8, 6);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) ellips(b, 0.49 - i * 0.008 - Math.abs(k - 3) * 0.006, 0.148 - i * 0.019 + Math.abs(k - 3) * 0.004, (k - 3) * 0.015, 0.009, 0.014, 0.0085, (i + k) % 5 ? LAPIS : 0x3a588c, PUTS, 8, 6);
    // Framstycket under huvudet: snäcka i jordbeck (utan bilderna)
    b.lada(0.012, 0.19, 0.108, 0.383, 0.03, 0, BECK, PUTS, 0.002);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) {
      const y = 0.058 + i * 0.042, z = (k - 1) * 0.033;
      blad(b, [0.391, y - 0.015, z], [0.391, y, z - 0.012], [0.391, y + 0.015, z], [0.391, y, z + 0.012], (i + k) % 2 ? SNACKA : ROD);
    }
    b.klar(fig, -0.55);
  },

  // Gravkammaren i Unas pyramid: väggar av kalksten med lodräta kolumner av text i blått (även i västgaveln), väggen vid sarkofagen av vit
  // alabaster med målade dörrar som på en palatsfasad, ett gavelformat blått tak med guldstjärnor och en sarkofag av mörk gråvacka vid västväggen. Skuren så att
  // man ser in. Ingen kvarleva visas; mått och tecken är valda
  'star-ceiling-burial-chamber'(fig) {
    const b = new Bygge(), KALK = 0xcfc3a4, ALAB = 0xe6e0cf, BLA = 0x2e4a6e, TEXT = 0x35608a, VACKA = 0x465047;
    const DORR = [0x5d7a55, 0xb5893f, 0x9a4a35];
    b.lada(1.2, 0.035, 0.57, 0, 0, -0.025, 0xbcae8c, KVADER);
    b.lada(1.2, 0.42, 0.07, 0, 0.03, -0.275, KALK, KVADER);
    b.lada(0.055, 0.42, 0.49, -0.572, 0.03, 0, KALK, KVADER);
    b.lada(0.065, 0.085, 0.49, 0.567, 0.03, 0, KALK, KVADER);
    b.lada(1.2, 0.03, 0.04, 0, 0.03, 0.24, KALK, KVADER);
    // Takets bakre fall, blått på undersidan, och västgaveln
    const A = [-0.6, 0.45, -0.31], B = [0.6, 0.45, -0.31], C = [0.6, 0.7, -0.03], D = [-0.6, 0.7, -0.03], upp = p => [p[0], p[1] + 0.06, p[2]];
    b.fyr(A, B, C, D, BLA, PUTS);
    b.fyr(upp(D), upp(C), upp(B), upp(A), KALK, KVADER);
    b.fyr(D, C, upp(C), upp(D), KALK, KVADER); b.fyr(A, D, upp(D), upp(A), KALK, KVADER); b.fyr(B, upp(B), upp(C), C, KALK, KVADER);
    b.i(-0.6, 0, 0, PI / 2, () => {
      b.skiva([[-0.245, 0.45], [0.31, 0.45], [0.31, 0.47], [0.03, 0.72]], 0.055, 0, KALK, KVADER);
      // Skyddsformlerna i västgaveln
      for (let k = 0; k < 19; k++) {
        const x = -0.2 + k * 0.026, topp = 0.665 - Math.abs(x - 0.03) * 0.86;
        for (let i = 0; 0.472 + i * 0.019 < topp; i++) tecken(b, x, 0.472 + i * 0.019, 0.057, 0.015, k * 43 + i + 2, TEXT);
      }
    });
    const stjarna = (c, u, v, r) => {
      const p = k => { const a = k / 10 * TV + PI / 2, q = k % 2 ? r * 0.4 : r; return c.map((m, i) => m + u[i] * Math.cos(a) * q + v[i] * Math.sin(a) * q); };
      for (let k = 0; k < 10; k++) b.tri(c, p(k), p(k + 1), LJUSGULD);
    };
    const v = [0, 0.666, 0.746];
    for (let i = 0; i < 7; i++) for (let k = 0; k < 24; k++) {
      const t = 0.08 + i * 0.139, x = -0.565 + k * 0.048 + (i % 2) * 0.022;
      if (x < 0.585) stjarna([x, 0.45 + 0.25 * t - 0.0045, -0.31 + 0.28 * t + 0.004], [1, 0, 0], v, 0.014);
    }
    // Bakväggen: textkolumner i blått
    for (let k = 0; k < 31; k++) {
      const x = -0.255 + k * 0.026;
      streck(b, x - 0.013, 0.07, x - 0.013, 0.43, 0.0022, -0.2385, TEXT);
      for (let i = 0; i < 17; i++) tecken(b, x, 0.085 + i * 0.02, -0.238, 0.015, k * 31 + i, TEXT);
    }
    streck(b, -0.27, 0.435, 0.535, 0.435, 0.006, -0.238, TEXT);
    // Alabastern med målade dörrar, på bakväggens västra del och på västväggen
    const dorrar = (bredd, n) => {
      blad(b, [-bredd / 2, 0.035, 0], [bredd / 2, 0.035, 0], [bredd / 2, 0.445, 0], [-bredd / 2, 0.445, 0], ALAB, MARMOR);
      for (let k = 0; k < n; k++) {
        const x = -bredd / 2 + (k + 0.5) * bredd / n, w = bredd / n * 0.72;
        for (let i = 0; i < 9; i++) streck(b, x - w / 2, 0.08 + i * 0.036, x + w / 2, 0.08 + i * 0.036, 0.016, 0.0015, DORR[(i + k) % 3]);
        for (const s of [-1, -0.34, 0.34, 1]) streck(b, x + s * w / 2, 0.055, x + s * w / 2, 0.41, Math.abs(s) === 1 ? 0.007 : 0.0035, 0.003, SVART);
        streck(b, x - w / 2, 0.41, x + w / 2, 0.41, 0.012, 0.0035, DORR[1]);
        streck(b, x - w * 0.17, 0.058, x + w * 0.17, 0.25, 0.004, 0.0038, SVART);
      }
    };
    b.i(-0.405, 0, -0.237, 0, () => dorrar(0.27, 2));
    b.i(-0.541, 0, -0.005, PI / 2, () => dorrar(0.46, 3));
    // Sarkofagen vid västväggen, med locket på
    b.lada(0.17, 0.125, 0.34, -0.4, 0.035, -0.02, VACKA, MARMOR, 0.006);
    b.lada(0.19, 0.028, 0.36, -0.4, 0.162, -0.02, 0x525c52, MARMOR, 0.008);
    b.lada(0.14, 0.018, 0.31, -0.4, 0.19, -0.02, VACKA, MARMOR, 0.008);
    b.klar(fig, -0.4);
  },

  // Medracen: en stor runda av huggen sten med sextio inbyggda doriska halvkolonner runt den lodräta sockeln, en hålkälslist i egyptisk stil och
  // ovanpå en kon byggd i trappsteg med platt topp. Antalet steg och de fallna blocken runt om är valda
  'columned-tumulus'(fig) {
    const b = new Bygge(), STEN = 0xc2a671, LJUS = 0xcdb481, MORKARE = 0xae9260;
    b.svarv([[0.538, 0], [0.538, 0.205]], 0, 0, 0, 0x8c744b, KVADER, { n: 90, plan: false });
    b.runt(60, () => kolonn(b, 0, 0.012, 0.548, 0.19, 0.0175, 0xdcc794, 'dorisk', 8, KVADER));
    b.svarv([[0.575, 0], [0.575, 0.014], [0.552, 0.014]], 0, 0, 0, MORKARE, KVADER, { n: 90, plan: false });
    b.svarv([[0.545, 0.2], [0.57, 0.205], [0.572, 0.218], [0.578, 0.235], [0.595, 0.25], [0.607, 0.256], [0.607, 0.27], [0.545, 0.27]], 0, 0, 0, [LJUS, LJUS, LJUS, LJUS, LJUS, STEN, MORKARE], PUTS, { n: 90, plan: false });
    const steg = [[0.548, 0.27]], farger = [], N = 13;
    for (let k = 0; k < N; k++) {
      const r = blanda(0.548, 0.13, k / N), q = blanda(0.548, 0.13, (k + 1) / N), y = 0.27 + k * 0.0205;
      steg.push([r - 0.006, y + 0.0205], [q, y + 0.0205]); farger.push(k % 3 ? STEN : MORKARE, LJUS);
    }
    steg.push([0, 0.27 + N * 0.0205]);
    b.svarv(steg, 0, 0, 0, farger, KVADER, { n: 90, plan: false });
    for (let k = 0; k < 24; k++) {
      const a = slump(k * 5 + 1) * TV, r = 0.65 + 0.09 * slump(k * 5 + 2), s = 0.03 + 0.035 * slump(k * 5 + 3);
      sten(b, s * 1.5, s * 0.8, s, Math.sin(a) * r, 0, Math.cos(a) * r, k % 2 ? STEN : MORKARE, { vrid: a + slump(k) * 2, fro: k + 2, kant: 0.25, ojamn: 0.1, nu: 10, nv: 5 });
    }
    b.klar(fig, 0.5);
  },

  // Krukslätten: kärl huggna ur berg, mest sandsten, en till tre meter höga, i en klunga på en flack höjd, med runda stenskivor liggande bredvid.
  // Antalet, formerna, kanterna, färgerna och gräset är valda
  'stone-jar-field'(fig) {
    const b = new Bygge(), SAND = [0x8f8778, 0x7f7a6c, 0x9a9080, 0x77705f];
    mark(b, 0.68, 0.46, 0x9c8a55, 130, 0x8a8244);
    const kruka = (x, z, h, r, { lutar = [0, 0], fro = 1, lapp = 1.06 } = {}) => {
      const P = [[0.74, 0], [0.86, 0.04], [1, 0.34], [0.97, 0.66], [0.86, 0.88], [lapp * 0.86, 0.94], [lapp * 0.84, 1], [0.66, 1], [0.6, 0.94], [0.55, 0.7], [0, 0.62]];
      b.i(x, 0.002, z, [lutar[0], fro, lutar[1]], () => skal(b, (u, v) => {
        const a = u * TV, f = Math.min(P.length - 1.000001, v * (P.length - 1)), i = Math.floor(f), t = f - i, s = Math.sin(a), c = Math.cos(a);
        const q = r * blanda(P[i][0], P[i + 1][0], t), y = h * blanda(P[i][1], P[i + 1][1], t), o = 1 + 0.16 * (brus3(s * 2.4 + fro, y * 11, c * 2.4) - 0.5) + 0.06 * (brus3(s * 9, y * 40, c * 9 + fro) - 0.5);
        return [s * q * o, y, c * q * o];
      }, 30, 30, p => SAND[(fro + (brus3(p[0] * 14, p[1] * 14, p[2] * 14) > 0.56 ? 1 : 0)) % 4], BERG));
    };
    kruka(-0.03, -0.02, 0.43, 0.14, { fro: 2 });
    kruka(-0.31, 0.1, 0.27, 0.105, { lutar: [0.05, -0.09], fro: 5, lapp: 1.14 });
    kruka(0.29, 0.07, 0.31, 0.125, { lutar: [-0.04, 0.06], fro: 7 });
    kruka(0.22, -0.23, 0.21, 0.085, { fro: 4 });
    kruka(-0.24, -0.22, 0.34, 0.108, { lutar: [0, 0.04], fro: 9, lapp: 1.12 });
    kruka(0.5, -0.09, 0.17, 0.075, { lutar: [0.12, 0.05], fro: 3 });
    kruka(-0.5, -0.06, 0.21, 0.08, { fro: 6 });
    kruka(0.04, 0.24, 0.15, 0.068, { lutar: [-0.08, -0.1], fro: 8 });
    // Stenskivorna med en platt sida
    for (const [x, z, r, v, lut] of [[-0.44, 0.22, 0.09, 0.4, 0], [0.43, 0.22, 0.075, 2, 0.14], [-0.14, 0.31, 0.045, 1, 0]]) b.i(x, 0.006, z, [lut, v, 0], () => b.svarv([[r * 0.94, 0], [r, 0.014], [r * 0.82, 0.032], [r * 0.4, 0.04], [0, 0.042]], 0, 0, 0, 0x8a8272, BERG, { n: 22, plan: false }));
    b.klar(fig, 0.5);
  },

  // Duenos-kärlet: tre små runda kärl av mörk bucchero, ihopsatta med tre korta cylindriska stag, med en inskrift ristad i ett varv och ett halvt
  // runt dem. Proportionerna, mynningarna och tecknen är valda; tecknen är inte den riktiga texten
  'joined-triple-vase'(fig) {
    const b = new Bygge(), LERA = 0x453227, RIST = 0xbda47c;
    const M = [[-0.22, -0.12], [0.22, -0.12], [0, 0.261]];
    const profil = [[0.082, 0], [0.088, 0.024], [0.075, 0.032], [0.135, 0.07], [0.17, 0.14], [0.168, 0.2], [0.132, 0.265], [0.088, 0.298], [0.084, 0.318], [0.12, 0.338], [0.124, 0.356], [0.108, 0.366], [0.083, 0.352], [0.074, 0.318], [0.07, 0.296], [0, 0.29]];
    const radie = y => { const k = profil.findIndex((p, i) => i > 2 && p[1] >= y); const [a, c] = [profil[k - 1], profil[k]]; return blanda(a[0], c[0], (y - a[1]) / (c[1] - a[1])); };
    M.forEach(([x, z], i) => {
      b.svarv(profil, x, 0, z, profil.map((_, k) => (k > 12 ? 0x251b15 : k % 7 === 3 ? 0x4e3a2d : LERA)), PUTS, { n: 48, plan: false });
      const [u, w] = M[(i + 1) % 3];
      b.stang([x, 0.15, z], [u, 0.15, w], 0.036, LERA, PUTS, 14);
    });
    // Inskriften löper runt utsidan av de tre kärlen, högre på första varvet och lägre på det halva
    M.forEach(([x, z], i) => {
      const a0 = Math.atan2(x, z - 0.007);
      for (const [rad, y0] of [[0, 0.215], [1, 0.115]]) {
        if (rad && i < 1) continue;
        for (let k = 0; k < 21; k++) {
          const a = a0 - 1.9 + k * 0.19, y = y0 - (k + i * 24) * 0.0004;
          b.i(x, 0, z, a, () => tecken(b, 0, y, radie(y) + 0.004, 0.036, i * 97 + rad * 41 + k, 0xd9c69c, 4));
        }
      }
    });
    b.klar(fig, 0.5);
  },

  // Klockspelet ur markis Yis grav: 65 bronsklockor på ett ställ i två plan i rät vinkel, två par grova träbalkar och ovanför dem tre mindre med
  // de högsta klockorna, linsformade klockor med bågformad mynning och 36 knoppar på de stora. Stöden är i originalet sex bronsfigurer med svärd;
  // här står raka stolpar i stället. Hur klockorna fördelar sig på raderna, måtten och färgerna är valda
  'bronze-bell-rack'(fig) {
    const b = new Bygge(), LACK = 0x5c2a1f, BRONSE = 0x5f6650, BRONSE2 = 0x6d6444;
    const BAK = -0.2, V = -0.52, H = 0.64;
    const balk = (y, t) => {
      b.lada(H - V + 0.06, t, t, (H + V) / 2, y, BAK, LACK, TRA, 0.006);
      b.lada(t, t, 0.62, V, y, BAK + 0.29, LACK, TRA, 0.006);
      for (const [x, z] of [[H + 0.035, BAK], [V - 0.03, BAK], [V, BAK + 0.6]]) b.lada(t * 1.5, t * 1.4, t * 1.5, x, y - t * 0.2, z, BRONS, PLAT, 0.012);
      for (let k = 0; k < 20; k++) streck(b, V + 0.06 + k * 0.055, y + t * 0.3, V + 0.085 + k * 0.055, y + t * 0.7, t * 0.18, BAK + t / 2 + 0.001, 0xb0603a);
    };
    balk(0.36, 0.05); balk(0.64, 0.045);
    for (const [x, z] of [[V, BAK], [H, BAK], [V, BAK + 0.56]]) {
      b.svarv([[0.06, 0], [0.065, 0.015], [0.035, 0.05], [0.022, 0.07], [0.02, 0.36]], x, 0, z, BRONS, PLAT, { n: 16, plan: false });
      b.stam(0.02, 0.017, 0.24, x, 0.41, z, BRONS, PLAT, 12);
      for (const y of [0.16, 0.5]) b.stam(0.028, 0.028, 0.02, x, y, z, 0x9a8250, PLAT, 12);
    }
    for (const x of [0.02, 0.12]) { b.stam(0.012, 0.01, 0.6, x, 0, BAK - 0.035, BRONS, PLAT, 8); b.stam(0.028, 0.02, 0.02, x, 0, BAK - 0.035, BRONS, PLAT, 10); }
    // Nedersta raden: 13 stora klockor, 8 på långsidan och 5 på kortsidan
    for (let k = 0; k < 8; k++) klocka(b, V + 0.105 + k * 0.137, 0.335, BAK, 0.25 - k * 0.012, 0.064 - k * 0.0026, 0, k % 3 ? BRONSE : BRONSE2, true);
    for (let k = 0; k < 5; k++) klocka(b, V, 0.335, BAK + 0.11 + k * 0.105, 0.2 + k * 0.012, 0.047 + k * 0.002, PI / 2, k % 2 ? BRONSE : BRONSE2, true);
    // Mellersta raden: 33 klockor, 22 och 11
    for (let k = 0; k < 22; k++) klocka(b, V + 0.065 + k * 0.05, 0.616, BAK, 0.145 - k * 0.0026, 0.026 - k * 0.0003, 0, k % 3 ? BRONSE2 : BRONSE, false);
    for (let k = 0; k < 11; k++) klocka(b, V, 0.616, BAK + 0.07 + k * 0.048, 0.11 + k * 0.003, 0.022 + k * 0.0003, PI / 2, k % 2 ? BRONSE2 : BRONSE, false);
    // Överst: tre mindre balkar med 19 små klockor (6, 6 och 7)
    for (const [x0, x1] of [[V + 0.09, 0.0], [0.12, H - 0.06]]) {
      b.lada(x1 - x0 + 0.04, 0.026, 0.028, (x0 + x1) / 2, 0.8, BAK, LACK, TRA, 0.004);
      for (const x of [x0, x1]) b.stam(0.008, 0.008, 0.12, x, 0.684, BAK, BRONS, PLAT, 8);
      for (let k = 0; k < 6; k++) klocka(b, x0 + 0.04 + k * (x1 - x0 - 0.08) / 5, 0.786, BAK, 0.075 - k * 0.003, 0.021, 0, BRONSE, false);
    }
    b.lada(0.028, 0.026, 0.44, V, 0.8, BAK + 0.29, LACK, TRA, 0.004);
    for (const z of [0.09, 0.47]) b.stam(0.008, 0.008, 0.12, V, 0.684, BAK + z, BRONS, PLAT, 8);
    for (let k = 0; k < 7; k++) klocka(b, V, 0.786, BAK + 0.13 + k * 0.054, 0.062 + k * 0.002, 0.02, PI / 2, BRONSE2, false);
    b.klar(fig, 0.4);
  },

  // Guldmask med ögon och tänder av platina, som den i museet MuNa i Quito. Källan säger bara vad den är gjord av; ansiktets form, öronen,
  // tunnheten, mått och stödet bakom är valda
  'gold-mask-platinum-eyes'(fig) {
    const b = new Bygge(), PLATINA = 0xcfd0ca, M = 1.25;
    const bredd = v => { const K = [[0, 0.1], [0.08, 0.17], [0.25, 0.235], [0.5, 0.285], [0.75, 0.29], [0.9, 0.255], [0.96, 0.215], [1, 0.15]], k = K.findIndex((p, i) => i && p[0] >= v), [a, c] = [K[k - 1], K[k]]; return blanda(a[1], c[1], (v - a[0]) / (c[0] - a[0])); };
    const klock = (t, s) => Math.exp(-((t / s) ** 2));
    const djup = (x, v) => {
      const s = Math.max(-1, Math.min(1, x / bredd(v) * Math.sin(M))), a = Math.asin(s);
      let z = 0.15 * (0.86 + 0.14 * Math.sin(PI * Math.min(1, v * 1.15))) * Math.cos(a) - 0.04;
      z += 0.075 * klock(x, 0.022 + 0.05 * Math.max(0, 0.52 - v)) * (v > 0.37 && v < 0.68 ? Math.min(1, (v - 0.37) / 0.05) * (1 - 0.72 * Math.max(0, (v - 0.43) / 0.25)) : 0);
      z += 0.026 * klock(v - 0.665, 0.028) * klock(Math.abs(x) - 0.095, 0.085);
      z -= 0.018 * klock(v - 0.585, 0.045) * klock(Math.abs(x) - 0.1, 0.055);
      z += 0.022 * klock(v - 0.29, 0.02) * klock(x, 0.085) + 0.022 * klock(v - 0.175, 0.022) * klock(x, 0.075) - 0.02 * klock(v - 0.232, 0.018) * klock(x, 0.09);
      return z;
    };
    const Y = v => 0.04 + v * 0.66;
    const yta = back => (u, v) => { const a = ((back ? 1 - u : u) * 2 - 1) * M, x = Math.sin(a) / Math.sin(M) * bredd(v); return [x, Y(v) - 0.05 * v ** 5 * (a / M) ** 2, djup(x, v) - (back ? 0.014 : 0)]; };
    skal(b, yta(false), 64, 72, p => (brus3(p[0] * 9, p[1] * 9, p[2] * 9) > 0.62 ? 0xd2ae5c : GULD), PUTS, false);
    skal(b, yta(true), 40, 40, SKUGGGULD, PUTS, false);
    // Ögonen och tänderna av platina, med en smal kant av guld kring ögonen
    const pa = (x, y, ut = 0.006) => [x, y, djup(x, (y - 0.04) / 0.66) + ut];
    for (const s of [-1, 1]) {
      const cx = s * 0.102, cy = Y(0.585), kant = (k, rx, ry, ut) => { const a = k / 24 * TV, x = cx + Math.cos(a) * rx; return pa(x, cy + Math.sin(a) * ry * (1 - 0.25 * Math.abs(Math.cos(a))), ut); };
      for (let k = 0; k < 24; k++) {
        b.fyr(kant(k, 0.062, 0.031, 0.004), kant(k + 1, 0.062, 0.031, 0.004), kant(k + 1, 0.052, 0.024, 0.011), kant(k, 0.052, 0.024, 0.011), LJUSGULD, PLAT);
        b.tri(pa(cx, cy, 0.017), kant(k, 0.053, 0.025, 0.01), kant(k + 1, 0.053, 0.025, 0.01), PLATINA, PLAT);
      }
    }
    for (let k = 0; k < 8; k++) {
      const x = -0.056 + k * 0.016;
      for (const [y0, y1] of [[Y(0.234), Y(0.256)], [Y(0.212), Y(0.232)]]) b.fyr(pa(x - 0.0068, y0, 0.01), pa(x + 0.0068, y0, 0.01), pa(x + 0.0068, y1, 0.01), pa(x - 0.0068, y1, 0.01), PLATINA, PLAT);
    }
    // Näsborrar, öron och stödet bakom
    for (const s of [-1, 1]) {
      ellips(b, s * 0.022, Y(0.38), djup(s * 0.022, 0.38) - 0.002, 0.011, 0.007, 0.009, SKUGGGULD, PLAT, 8, 6);
      ellips(b, s * 0.3, Y(0.52), -0.035, 0.032, 0.075, 0.016, GULD, PLAT, 16, 10);
      ellips(b, s * 0.303, Y(0.52), -0.022, 0.015, 0.042, 0.01, SKUGGGULD, PLAT, 12, 8);
    }
    b.lada(0.22, 0.018, 0.16, 0, 0, 0.04, 0x2f2a25, TRA, 0.004);
    b.stang([0, 0.016, 0.035], [0, 0.4, 0.09], 0.014, 0x2f2a25, TRA, 8);
    b.klar(fig, 0.3);
  },

  // Guldhornen från Gallehus: två krökta horn av guld med ringar, det längre i många delar och det kortare tjockare med en runinskrift vid
  // mynningen. Originalen smältes ner, så formen bygger på teckningar och kopior; krökningen är osäker. Människofigurerna är utelämnade, bara
  // stjärnor, ormar och fiskar visas. Stöden är valda
  'golden-horns'(fig) {
    const b = new Bygge(), HORN = 0xb98d3c, ORN = 0xdcb964, RUNA = 0x5f4416, STOD = 0x2f2a25;
    const ornament = (H, t, a, sort, s) => {
      const F = (du, dv, ut = 1.05) => { const { r } = H.vid(t); return H.punkt(t + du, a - dv / r, ut); };
      if (sort === 0) for (let k = 0; k < 4; k++) { // fyruddig stjärna
        const q = v => F(Math.cos(v) * s * 0.3, Math.sin(v) * s * 0.3), v = k * PI / 2, topp = F(Math.cos(v) * s * 1.2, Math.sin(v) * s * 1.2), mitt = F(0, 0, 1.12);
        b.tri(mitt, topp, q(v + PI / 4), ORN, PLAT); b.tri(mitt, q(v - PI / 4), topp, ORN, PLAT);
      }
      else if (sort === 1) for (let k = 0; k < 7; k++) { // orm: en slingrande ås
        const f = i => [(i / 7 - 0.5) * s * 3, Math.sin(i / 7 * TV * 1.3) * s * 0.7], [p, q] = [f(k), f(k + 1)];
        b.stang(F(p[0], p[1], 1.06), F(q[0], q[1], 1.06), 0.0048, ORN, PLAT, 5);
      } else {
        const p = [F(-s, 0, 1.06), F(0, s * 0.55, 1.08), F(s * 0.8, 0, 1.06), F(0, -s * 0.55, 1.08)];
        b.tri(p[0], p[2], p[1], ORN, PLAT); b.tri(p[0], p[3], p[2], ORN, PLAT); b.tri(p[2], F(s * 1.35, -s * 0.5, 1.06), F(s * 1.35, s * 0.5, 1.06), ORN, PLAT);
      }
    };
    const horn = (H, delar, runor, fro) => {
      skal(b, (u, v) => H.punkt(v, u * TV), 32, 70, p => (brus3(p[0] * 12, p[1] * 12, p[2] * 12) > 0.57 ? 0xc79b48 : HORN), PLAT);
      for (let k = 0; k <= delar.length; k++) {
        const t = k ? delar[k - 1] : 0.004;
        for (const [d, ut, br] of [[0, 1.1, 0.007], [-0.012, 1.045, 0.004], [0.012, 1.045, 0.004]]) {
          const t0 = Math.max(0, t + d - br), t1 = Math.max(t0 + br, Math.min(1, t + d + br));
          skal(b, (u, v) => H.punkt(blanda(t0, t1, v), u * TV, 1 + (ut - 1) * (v === 0 || v === 1 ? 0.2 : 1)), 24, 3, ORN, PLAT);
        }
      }
      // Mynningen, mörk inuti
      const { p, r } = H.vid(0);
      for (let k = 0; k < 32; k++) b.tri([p[0], p[1], H.punkt(0, 0)[2]], H.punkt(0, (k + 1) / 32 * TV, 0.94), H.punkt(0, k / 32 * TV, 0.94), 0x3a2c14);
      // Ornament i de smyckade delarna och runor vid mynningen
      let fran = 0;
      delar.forEach((till, i) => {
        const mitt = (fran + till) / 2, langd = till - fran; fran = till;
        if (runor && i === 0) {
          for (let k = 0; k < 15; k++) {
            const a = 0.35 + k * 0.165, F = (du, da) => H.punkt(mitt + du, a + da, 1.035), w = 0.028;
            b.fyr(F(-0.019, -w), F(-0.019, w), F(0.019, w), F(0.019, -w), RUNA, PUTS);
            const s = k % 3 - 1;
            b.fyr(F(s * 0.012 - 0.004, w), F(s * 0.012 + 0.004, 0.085), F(s * 0.012 + 0.012, 0.085), F(s * 0.012 + 0.004, w), RUNA, PUTS);
          }
          return;
        }
        if (i >= 7) return; // det längre hornets släta delar
        const { r: R } = H.vid(mitt);
        for (let k = 0; k < 5; k++) ornament(H, mitt + (slump(fro + i * 13 + k) - 0.5) * langd * 0.35, 0.2 + k * 0.66, (k + i + fro) % 3, Math.min(langd * 0.24, R * 0.33));
      });
    };
    const langt = hornbage([-0.55, 0.52], [-0.02, 0.27], [0.56, 0.62], -0.1, 0.082, 0.022);
    horn(langt, [0.08, 0.17, 0.26, 0.35, 0.44, 0.52, 0.6, 0.66, 0.72, 0.78, 0.84, 0.9, 0.96], false, 3);
    const kort = hornbage([-0.5, 0.25], [-0.12, -0.01], [0.3, 0.24], 0.12, 0.092, 0.032);
    horn(kort, [0.11, 0.28, 0.45, 0.62, 0.78, 0.93], true, 8);
    for (const [H, ts, z] of [[langt, [0.22, 0.74], -0.1], [kort, [0.2, 0.76], 0.12]]) for (const t of ts) {
      const { p, r } = H.vid(t), topp = p[1] - r * 0.92;
      b.lada(0.11, 0.016, 0.09, p[0], 0, z, STOD, TRA, 0.003);
      b.stang([p[0], 0.012, z], [p[0], topp, z], 0.011, STOD, TRA, 8);
      b.lada(0.045, 0.012, 0.07, p[0], topp - 0.008, z, STOD, TRA, 0.002);
    }
    b.klar(fig, 0.25);
  },

  // Praktsvärdet från Snartemo: ett järnsvärd med fäste av ädelmetall och förgyllda pressade bleck med germanska djurslingor, och ett bältesspänne
  // bredvid. Bladets form, måtten, slingorna och stödet är valda; djurslingorna är förenklade till flätverk
  'gilt-hilt-sword'(fig) {
    const b = new Bygge(), JARN = [0x6a6258, 0x756a5c, 0x5d5750], LADER = 0x5b3d26;
    const parla = (x, y, z, r, farg = LJUSGULD) => ellips(b, x, y, z, r, r, r * 0.8, farg, PLAT, 7, 5);
    const slinga = (x0, x1, y, h, z, fro) => { // två band som flätas
      for (const s of [-1, 1]) for (let k = 0; k < 18; k++) {
        const f = i => [blanda(x0, x1, i / 18), y + s * Math.sin(i / 18 * TV * 2 + fro) * h];
        const [p, q] = [f(k), f(k + 1)]; b.stang([p[0], p[1], z], [q[0], q[1], z], 0.0032, s > 0 ? LJUSGULD : SKUGGGULD, PLAT, 4);
      }
    };
    b.i(-0.38, 0, 0, [0, 0, -0.8], () => {
      // Bladet, med en ås mitt på och en spets nedåt
      const snitt = y => (y < 0.13 ? 0.038 * y / 0.13 : 0.038), tvar = y => { const w = snitt(y), t = Math.min(0.009, w * 0.3); return [[-w, y, 0], [0, y, t], [w, y, 0], [0, y, -t]]; };
      for (let i = 0; i < 44; i++) {
        const A = tvar(i * 0.0198), B = tvar((i + 1) * 0.0198);
        for (let k = 0; k < 4; k++) b.fyr(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k], JARN[Math.floor(slump(i * 5 + k) * 3)], PLAT);
      }
      // Den nedre hjalten, greppet, den övre hjalten och knoppen
      b.lada(0.17, 0.03, 0.042, 0, 0.87, 0, GULD, PLAT, 0.009);
      b.lada(0.155, 0.009, 0.046, 0, 0.9, 0, SKUGGGULD, PLAT, 0.002);
      b.svarv([[0.027, 0], [0.024, 0.02], [0.022, 0.065], [0.025, 0.11], [0.029, 0.132]], 0, 0.908, 0, [SKUGGGULD, GULD, GULD, SKUGGGULD], PLAT, { n: 24, plan: false, skala: [1.15, 0.8] });
      for (const y of [0.928, 0.972, 1.018]) {
        b.svarv([[0.03, 0], [0.032, 0.006], [0.03, 0.012]], 0, y - 0.006, 0, LJUSGULD, PLAT, { n: 24, plan: false, skala: [1.15, 0.8] });
        for (let k = -2; k <= 2; k++) parla(k * 0.012, y, 0.027 - Math.abs(k) * 0.002, 0.0048);
      }
      for (const y of [0.95, 0.995]) slinga(-0.022, 0.022, y, 0.01, 0.024, y * 40);
      b.lada(0.125, 0.026, 0.04, 0, 1.04, 0, GULD, PLAT, 0.008);
      b.skiva([[-0.055, 1.066], [0.055, 1.066], [0.03, 1.105], [0, 1.118], [-0.03, 1.105]], 0.03, -0.015, GULD, PLAT);
      slinga(-0.065, 0.065, 0.885, 0.008, 0.024, 1); slinga(-0.048, 0.048, 1.053, 0.007, 0.023, 2); slinga(-0.032, 0.032, 1.082, 0.009, 0.018, 3);
      for (let k = -6; k <= 6; k++) { parla(k * 0.012, 0.871, 0.022, 0.0042, GULD); parla(k * 0.0125, 0.901, 0.022, 0.0036, SKUGGGULD); }
    });
    // Bältesspännet med rem, framför
    b.lada(0.34, 0.012, 0.05, 0.16, 0, 0.17, LADER, TRA, 0.003);
    b.lada(0.08, 0.012, 0.072, 0.04, 0.01, 0.17, GULD, PLAT, 0.004);
    for (const x of [0.017, 0.04, 0.063]) for (const z of [0.148, 0.192]) parla(x, 0.024, z, 0.007);
    for (let k = 0; k < 20; k++) {
      const p = i => { const a = i / 20 * TV; return [-0.025 + Math.cos(a) * 0.045, 0.02, 0.17 + Math.sin(a) * 0.055]; };
      b.stang(p(k), p(k + 1), 0.011, GULD, PLAT, 7);
    }
    b.stang([0.02, 0.03, 0.17], [-0.072, 0.03, 0.17], 0.0065, LJUSGULD, PLAT, 6);
    // Stödet bakom
    b.lada(0.12, 0.016, 0.1, 0.06, 0, -0.07, 0x2f2a25, TRA, 0.003);
    b.stang([0.06, 0.012, -0.07], [0.06, 0.42, -0.028], 0.011, 0x2f2a25, TRA, 8);
    b.klar(fig, 0.2);
  },

  // Stenkloten i Diquís: klot av sten, mest gabbro och några av kalksten eller sandsten, från några centimeter till över två meter, släta och
  // ställda i en rad. Källan säger att de troligen stod i linjer på väg fram till hövdingarnas hus. Antalet, storlekarna och marken är valda
  'stone-sphere-row'(fig) {
    const b = new Bygge();
    mark(b, 0.7, 0.44, 0x707548, 160, 0x62793a);
    [[-0.55, 0.23, 0.05, 0x6d6860], [-0.43, 0.185, 0.085, 0x767067], [-0.22, 0.105, 0.13, 0xb0a488], [0.07, -0.01, 0.2, 0x6f6a62], [0.36, -0.12, 0.125, 0x7d766a], [0.52, -0.2, 0.08, 0x6a655d], [0.635, -0.245, 0.035, 0xa89c80]].forEach(([x, z, r, farg], i) => {
      skal(b, (u, v) => {
        const a = u * TV, e = (v - 0.5) * PI, q = [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)], o = r * (1 + 0.018 * (brus3(q[0] * 3 + i, q[1] * 3, q[2] * 3) - 0.5));
        return [x + q[0] * o, r * 0.97 + q[1] * o, z + q[2] * o];
      }, 40, 22, farg, MARMOR);
    });
    b.klar(fig, -0.15);
  },

  // Orkhonstelen: en hög stenhäll med text på alla sidor, fornturkisk runskrift och kinesiska, ställd på en huggen sköldpadda, med en stenbock
  // och en slingrande drake huggna på Bilge kagans sten. Proportionerna följer Kül Tigins häll (3,3 × 1,3 m). Sköldpaddans form, tecknen,
  // krönet och var bilderna sitter är valda
  'turtle-borne-stele'(fig) {
    const b = new Bygge(), HALL = 0xa9a294, SKALD = 0x8b8372, RIST = 0x514b42;
    // Sköldpaddan: skal med plattor, huvud, fötter och svans
    const platta = p => { const u = p[0] * 11, w = p[2] * 11 + (Math.floor(u) % 2) * 0.5, f = t => Math.abs(t - Math.round(t)); return f(u) < 0.08 || f(w) < 0.08 ? 0x655e50 : SKALD; };
    skal(b, (u, v) => { const a = u * TV, e = v * PI / 2, c = Math.cos(e) ** 0.8; return [Math.sin(a) * c * 0.33, 0.055 + Math.sin(e) * 0.125, Math.cos(a) * c * 0.27]; }, 48, 16, platta, BERG);
    b.svarv([[0.3, 0.02], [0.345, 0.045], [0.345, 0.062], [0.32, 0.07]], 0, 0, 0, SKALD, BERG, { n: 40, plan: false, skala: [1, 0.82] });
    b.svarv([[0.27, 0], [0.31, 0.028]], 0, 0, 0, 0x7a7263, BERG, { n: 40, plan: false, skala: [1, 0.8] });
    ellips(b, 0, 0.085, 0.285, 0.07, 0.055, 0.075, SKALD, BERG);
    ellips(b, 0, 0.115, 0.355, 0.062, 0.05, 0.068, SKALD, BERG);
    for (const s of [-1, 1]) {
      ellips(b, s * 0.042, 0.132, 0.395, 0.012, 0.011, 0.012, RIST, PUTS, 10, 8);
      for (const z of [-0.2, 0.2]) {
        sten(b, 0.13, 0.065, 0.11, s * 0.27, 0, z, SKALD, { vrid: s * Math.sign(z) * 0.7, fro: s * 3 + z * 10, kant: 0.6, ojamn: 0.05 });
        for (let k = -1; k <= 1; k++) ellips(b, s * 0.31 + k * 0.027, 0.014, z + Math.sign(z) * 0.045, 0.012, 0.012, 0.018, SKALD, BERG, 8, 6);
      }
    }
    streck(b, -0.04, 0.095, 0.04, 0.095, 0.006, 0.424, RIST);
    ellips(b, 0, 0.05, -0.3, 0.025, 0.022, 0.06, SKALD, BERG, 10, 8);
    b.lada(0.44, 0.045, 0.17, 0, 0.16, 0, SKALD, BERG, 0.01);
    // Hällen, smalare upptill, med rundat krön
    b.skiva([[-0.19, 0.2], [0.19, 0.2], [0.172, 0.98], [0.15, 1.07], [0.095, 1.125], [0, 1.15], [-0.095, 1.125], [-0.15, 1.07], [-0.172, 0.98]], 0.11, -0.055, HALL, MARMOR);
    // Slingrande drake i krönet
    for (const s of [-1, 1]) {
      const f = i => { const t = i / 26; return [s * (0.135 * (1 - t) + 0.01) * Math.cos(t * PI * 0.6) + s * 0.028 * Math.sin(t * TV * 2), 0.975 + t * 0.135 + 0.018 * Math.sin(t * TV * 2.4), 0.058]; };
      for (let k = 0; k < 26; k++) b.stang(f(k), f(k + 1), 0.013 - k * 0.0003, 0x948c7d, BERG, 6);
      ellips(b, f(26)[0] + s * 0.012, f(26)[1], 0.06, 0.022, 0.016, 0.014, 0x948c7d, BERG, 10, 8);
    }
    // Stenbocken, kaganens tecken
    const L = (x1, y1, x2, y2, w = 0.009) => streck(b, x1, y1, x2, y2, w, 0.0565, RIST);
    L(-0.04, 0.91, 0.035, 0.91, 0.024); for (const x of [-0.035, -0.015, 0.015, 0.032]) L(x, 0.905, x + 0.003, 0.865);
    L(0.032, 0.912, 0.052, 0.94, 0.016); L(0.052, 0.945, 0.07, 0.932, 0.012); L(-0.04, 0.915, -0.055, 0.935);
    for (let k = 0; k < 8; k++) { const p = i => [0.055 - 0.075 * Math.sin(i / 8 * PI * 0.75), 0.948 + 0.035 * Math.sin(i / 8 * PI * 0.9)]; L(...p(k), ...p(k + 1), 0.008 - k * 0.0006); }
    // Texten: lodräta kolumner med runor framtill, kinesiska tecken på baksidan och fler rader på smalsidorna
    for (let k = 0; k < 12; k++) {
      const x = -0.143 + k * 0.026;
      streck(b, x - 0.013, 0.235, x - 0.013, 0.84, 0.0016, 0.0562, RIST);
      for (let i = 0; i < 30; i++) tecken(b, x, 0.245 + i * 0.02, 0.0565, 0.015, k * 37 + i + 5, RIST);
    }
    b.i(0, 0, 0, PI, () => { for (let k = 0; k < 10; k++) for (let i = 0; i < 22; i++) tecken(b, -0.135 + k * 0.03, 0.27 + i * 0.031, 0.0565, 0.02, k * 53 + i, RIST, 4); });
    for (const s of [-1, 1]) b.i(0, 0, 0, s * PI / 2, () => {
      for (let i = 0; i < 38; i++) { const y = 0.245 + i * 0.019, w = 0.19 - Math.max(0, y - 0.2) * 0.023; for (const x of [-0.028, 0, 0.028]) tecken(b, x, y, w + 0.0012, 0.015, i * 11 + s * 3 + x * 900, RIST); }
    });
    b.klar(fig, -0.4);
  },

  // Bakhshalimanuskriptet: blad av björknäver, trasiga i kanterna, med text i sharadaskrift och punkten som tecken för noll. Hur många blad som
  // ligger framme, formerna, ordningen och stödet är valda; tecknen är inte den riktiga texten
  'birch-bark-leaves'(fig) {
    const b = new Bygge(), NAVER = [0xb48a5c, 0xa97f52, 0xbd946a, 0xa37648], BLACK = 0x2f2218, FLACK = 0x7c5835;
    const lov = (w, h, fro, nolla) => {
      const K = [], n = 13, o = (k, s) => (slump(fro * 31 + k * 3 + s) - 0.5);
      for (let k = 0; k <= n; k++) K.push([-w / 2 + k / n * w + o(k, 1) * w * 0.03, -h / 2 + o(k, 2) * h * 0.13]);
      for (let k = 1; k < 6; k++) K.push([w / 2 + o(k, 3) * w * 0.1, -h / 2 + k / 6 * h]);
      for (let k = n; k >= 0; k--) K.push([-w / 2 + k / n * w + o(k, 4) * w * 0.03, h / 2 + o(k, 5) * h * 0.15]);
      for (let k = 5; k > 0; k--) K.push([-w / 2 + o(k, 6) * w * 0.12, -h / 2 + k / 6 * h]);
      b.skiva(K, 0.006, 0, NAVER[fro % 4], PUTS);
      for (let k = 0; k < 26; k++) { const x = o(k, 7) * w * 0.86, y = o(k, 8) * h * 0.82, l = 0.012 + 0.03 * slump(fro + k); streck(b, x - l / 2, y, x + l / 2, y, 0.0028, 0.0066, FLACK); }
      const rader = Math.max(3, Math.floor(h * 0.72 / 0.028));
      for (let i = 0; i < rader; i++) {
        const y = h * 0.34 - i * 0.028, m = Math.floor(w * 0.82 / 0.019);
        for (let k = 0; k < m; k++) {
          if (slump(fro * 7 + i * 19 + k) < 0.12) continue;
          const x = -w * 0.41 + k * 0.019;
          streck(b, x - 0.007, y + 0.0075, x + 0.007, y + 0.0075, 0.0032, 0.0072, BLACK);
          tecken(b, x, y, 0.0072, 0.013, fro * 101 + i * 23 + k, BLACK, 2);
        }
      }
      // Punkten för noll
      if (nolla) for (const [x, y] of nolla) { const p = k => [x + Math.cos(k / 12 * TV) * 0.011, y + Math.sin(k / 12 * TV) * 0.011, 0.008]; for (let k = 0; k < 12; k++) b.tri([x, y, 0.008], p(k), p(k + 1), 0x1c140e); }
    };
    // Ett blad rest mot ett stöd, de andra utlagda framför
    b.i(0.02, 0.245, -0.14, [-0.17, 0, 0], () => lov(0.62, 0.36, 2, [[0.19, -0.15], [-0.08, -0.15], [0.06, 0.154]]));
    b.lada(0.3, 0.016, 0.12, 0.02, 0, -0.2, 0x2f2a25, TRA, 0.003);
    b.stang([0.02, 0.012, -0.22], [0.02, 0.32, -0.176], 0.012, 0x2f2a25, TRA, 8);
    b.lada(0.34, 0.022, 0.03, 0.02, 0.05, -0.118, 0x2f2a25, TRA, 0.003);
    for (const s of [-1, 1]) b.stang([0.02 + s * 0.14, 0, -0.118], [0.02 + s * 0.14, 0.055, -0.118], 0.01, 0x2f2a25, TRA, 7);
    for (const [x, y, z, v, w, h, fro] of [[-0.35, 0, 0.1, 0.22, 0.38, 0.22, 1], [-0.02, 0.005, 0.17, -0.06, 0.4, 0.2, 3], [0.33, 0.002, 0.09, -0.3, 0.36, 0.23, 4], [0.39, 0.012, 0.22, 0.2, 0.22, 0.14, 7], [-0.42, 0.012, 0.27, -0.25, 0.18, 0.13, 9]]) {
      b.i(x, y, z, v, () => b.i(0, 0, 0, [-PI / 2, 0, 0], () => lov(w, h, fro, fro === 3 ? [[0.12, -0.075]] : null)));
    }
    b.klar(fig, 0.3);
  },

  // Laguna-kopparplattan: en tunn platta av koppar, ungefär 20 × 30 cm, med omkring tio rader kawiskrift präglade direkt i metallen.
  // Bucklorna, kanten, färgen och stödet är valda; tecknen är inte den riktiga texten
  'embossed-copper-plate'(fig) {
    const b = new Bygge(), W = 0.9, H = 0.6, BOTT = 0.07, RIST = 0x251a12;
    const Z = (x, y) => 0.016 * Math.exp(-(((x + 0.09 + y * 0.12) / 0.03) ** 2)) + 0.014 * (brus3(x * 4.2, y * 4.2, 1) - 0.5) + 0.004 * (brus3(x * 17, y * 17, 3) - 0.5);
    const yta = back => (u, v) => {
      const s = back ? 1 - u : u, x = (s - 0.5) * W * (1 + 0.022 * (brus3(v * 7, s * 2, 5) - 0.5)), y = (v - 0.5) * H * (1 + 0.07 * (brus3(s * 9, v * 2, 7) - 0.5));
      return [x, BOTT + H / 2 + y, Z(x, y) - (back ? 0.011 : 0)];
    };
    const koppar = p => { const t = brus3(p[0] * 7, p[1] * 7, 2); return t > 0.62 ? 0x8a6244 : t < 0.38 ? 0x654c3a : 0x775640; };
    skal(b, yta(false), 60, 40, koppar, PUTS, false);
    skal(b, yta(true), 30, 20, 0x4e3a2c, PUTS, false);
    // Kanten runt om
    const rand = (t, back) => { const [u, v] = t < 1 ? [t, 0] : t < 2 ? [1, t - 1] : t < 3 ? [3 - t, 1] : [0, 4 - t]; return yta(back)(back ? 1 - u : u, v); };
    for (let k = 0; k < 160; k++) { const a = k / 40, c = (k + 1) / 40; b.fyr(rand(a, true), rand(c, true), rand(c, false), rand(a, false), 0x8c6444, PLAT); }
    // Tio rader skrift, varje tecken en liten krok
    const pa = (x, y) => [x, BOTT + H / 2 + y, Z(x, y) + 0.0045];
    for (let i = 0; i < 10; i++) for (let k = 0; k < 30; k++) {
      const x = -0.41 + k * 0.0282 + (slump(i * 5 + k) - 0.5) * 0.004, y = 0.237 - i * 0.0525, fro = i * 61 + k;
      if (slump(fro + 3) < 0.07) continue;
      const a0 = slump(fro) * TV, sv = 3.6 + slump(fro + 1) * 2.4;
      for (let j = 0; j < 5; j++) {
        const p = m => { const a = a0 + m / 5 * sv, r = 0.011 * (1 - 0.35 * m / 5); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
        const [x1, y1] = p(j), [x2, y2] = p(j + 1), l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l * 0.0019, ny = (x2 - x1) / l * 0.0019;
        b.fyr(pa(x1 - nx, y1 - ny), pa(x2 - nx, y2 - ny), pa(x2 + nx, y2 + ny), pa(x1 + nx, y1 + ny), RIST, PUTS);
      }
    }
    // Stödet
    for (const x of [-0.27, 0.27]) {
      b.lada(0.08, 0.016, 0.16, x, 0, -0.03, 0x2f2a25, TRA, 0.003);
      b.stang([x, 0.012, -0.06], [x, 0.34, -0.022], 0.012, 0x2f2a25, TRA, 8);
      b.lada(0.035, 0.016, 0.06, x, BOTT - 0.032, 0, 0x2f2a25, TRA, 0.002);
      b.stang([x, 0.012, 0.012], [x, BOTT - 0.02, 0.012], 0.009, 0x2f2a25, TRA, 7);
    }
    b.klar(fig, 0.3);
  },

  // Koreanska stjärnkartan: en svart stenskiva, 122,5 cm bred, 211 cm hög och 12 cm tjock, med en rund karta kring himlens pol med 1 467
  // stjärnor i 264 stjärnbilder, ekliptikan, ekvatorn och en gradskala i 365 delar. Var stjärnorna sitter, linjerna och texten nertill är valda
  'carved-star-map-slab'(fig) {
    const b = new Bygge(), STEN = 0x2b2a29, LINJE = 0x969184, STJARNA = 0xd5cfbd;
    const W = 0.69, H = 1.19, D = 0.068, z = D / 2 + 0.0012, CY = 0.75, R = 0.29;
    b.lada(W, H, D, 0, 0, 0, STEN, MARMOR, 0.008);
    const ring = (r, w, cx = 0, cy = CY, n = 120) => { for (let k = 0; k < n; k++) { const p = i => [cx + Math.cos(i / n * TV) * r, cy + Math.sin(i / n * TV) * r]; streck(b, ...p(k), ...p(k + 1), w, z, LINJE); } };
    ring(R, 0.0035); ring(R + 0.022, 0.0035); ring(0.085, 0.002, 0, CY, 60);
    ring(0.17, 0.003); ring(0.17, 0.003, 0.048, CY + 0.024); // ekvatorn och ekliptikan
    for (let k = 0; k < 365; k++) { const a = k / 365 * TV, c = Math.cos(a), s = Math.sin(a), r0 = R + (k % 5 ? 0.01 : 0.002); streck(b, c * r0, CY + s * r0, c * (R + 0.021), CY + s * (R + 0.021), 0.0017, z, LINJE); }
    // 264 stjärnbilder med sammanlagt 1 467 stjärnor: de första 147 har sex, resten fem
    let nr = 0;
    for (let k = 0; k < 264; k++) {
      const r = (R - 0.018) * Math.sqrt((k + 0.5) / 264), a = k * 2.39996;
      let p = [Math.cos(a) * r, CY + Math.sin(a) * r];
      for (let i = 0; i < (k < 147 ? 6 : 5); i++) {
        const s = 0.0022 + 0.0016 * slump(++nr);
        b.fyr([p[0] - s, p[1], z + 0.0006], [p[0], p[1] - s, z + 0.0006], [p[0] + s, p[1], z + 0.0006], [p[0], p[1] + s, z + 0.0006], STJARNA);
        if (i === (k < 147 ? 5 : 4)) break;
        const v = slump(nr * 3 + 1) * TV;
        let q = [p[0] + Math.cos(v) * 0.012, p[1] + Math.sin(v) * 0.012];
        if (Math.hypot(q[0], q[1] - CY) > R - 0.008) q = [p[0] - Math.cos(v) * 0.012, p[1] - Math.sin(v) * 0.012];
        streck(b, ...p, ...q, 0.0011, z, LINJE);
        p = q;
      }
    }
    // Överskrift och textrader
    for (let k = 0; k < 10; k++) tecken(b, -0.252 + k * 0.056, 1.128, z, 0.036, k + 71, STJARNA, 5);
    for (let k = 0; k < 34; k++) for (let i = 0; i < 17; i++) tecken(b, -0.297 + k * 0.018, 0.055 + i * 0.0185, z, 0.012, k * 29 + i, LINJE);
    streck(b, -0.31, 0.385, 0.31, 0.385, 0.004, z, LINJE); streck(b, -0.31, 1.095, 0.31, 1.095, 0.004, z, LINJE);
    b.klar(fig, 0.3);
  },
};
