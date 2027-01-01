// 3D-figurer (#5654): omgång 9 av utökningen, skepp, båtar, farkoster och landare som saknar bild. Regler som i js/figurer-utokning-4.js:
// +y upp, +z fram, marken (för båtar vattenytan) i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga
// rekonstruktioner. Skeppens för och farkosternas framsida är åt +x. Inga människor, besättningar eller krigare: krig visas med skeppet.
// Det som är valt utan källa sägs i händelsens figureNote. Källa och val per figur: docs/beslut/2027-01-01-figurer-omgang-9.md.
// Materialen och skuggorna kommer ur js/figurer-murverk.js.
import { THREE } from './globe.js';
import { Bygge, PUTS, TRA, PLAT, BERG, GLAS, MORK } from './figurer-murverk.js';
import { skal, sten } from './figurer-byggdelar.js';

const PI = Math.PI, TV = PI * 2;
const blanda = (a, b, t) => a + (b - a) * t;
const VITT = 0xd9d3c4, SVART = 0x2e2a26, REP = 0x8a7450, DUK = 0xe4d8b8, BRONS = 0x8f6a34, METALL = 0x9a9c98, GULD = 0xc59a45;

/** Båda sidor av en tunn fyrhörning (segel, solpanel, flagga), så att den syns från båda håll. */
function blad(b, p, q, r, s, farg, yta = PUTS, baksida = farg) { b.fyr(p, q, r, s, farg, yta); b.fyr(s, r, q, p, baksida, yta); }
/** Catmull–Rom genom tvärsnitten, jämnt fördelat mellan dem. t 0–1. */
function snittVid(S, t) {
  const f = Math.min(S.length - 1.000001, Math.max(0, t * (S.length - 1))), i = Math.floor(f), u = f - i, at = k => S[Math.max(0, Math.min(S.length - 1, k))];
  return S[0].map((_, j) => { const [a, c, d, e] = [at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j]]; return c + 0.5 * u * (d - a + u * (2 * a - 5 * c + 4 * d - e + u * (3 * (c - d) + e - a))); });
}
/**
 * Ett skrov längs x ur tvärsnitt [x, halva bredden, relingens höjd, kölens höjd], akterifrån. rund: 2 är rund botten, mer än 3 nästan platt.
 * farg(t, x) får t = 0 vid kölen och 1 vid relingen. Däcket ligger dack under relingen. Svarar med en funktion som ger tvärsnittet vid x.
 */
function skrov(b, S, farg, { rund = 2.4, dack = 0.012, dackfarg = 0x9a7d56, yta = TRA, nu = 40, nv = 44 } = {}) {
  const punkt = (u, s) => { // u 0 styrbords reling, 0,5 kölen, 1 babords
    const t = Math.abs(u * 2 - 1), sida = u < 0.5 ? 1 : -1, [x, hb, topp, kol] = s, z = hb * (1 - (1 - t) ** rund) ** (1 / (rund > 3 ? 2.4 : 1.6));
    return [x, kol + (topp - kol) * t ** 1.35, sida * z];
  };
  skal(b, (u, v) => punkt(u, snittVid(S, v)), nu, nv, p => { const s = snittX(p[0]); return farg(Math.max(0, Math.min(1, (p[1] - s[3]) / Math.max(0.001, s[2] - s[3]))), p[0]); }, yta, false);
  function snittX(x) { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (snittVid(S, m)[0] < x) lo = m; else hi = m; } return snittVid(S, lo); }
  // Däcket och ändarnas gavlar
  const N = 30;
  for (let i = 0; i < N; i++) {
    const a = snittVid(S, i / N), c = snittVid(S, (i + 1) / N), y0 = a[2] - dack, y1 = c[2] - dack;
    b.fyr([a[0], y0, -a[1] * 0.93], [a[0], y0, a[1] * 0.93], [c[0], y1, c[1] * 0.93], [c[0], y1, -c[1] * 0.93], dackfarg, TRA);
  }
  for (const [s, ut] of [[S[0], -1], [S.at(-1), 1]]) {
    if (s[1] < 0.004) continue;
    const T = [s[0], s[2], 0], P = Array.from({ length: 17 }, (_, k) => punkt(k / 16, s));
    for (let k = 0; k < 16; k++) if (ut > 0) b.tri(T, P[k], P[k + 1], farg(0.6, s[0]), yta); else b.tri(T, P[k + 1], P[k], farg(0.6, s[0]), yta);
  }
  return snittX;
}
/** En åra: från skrovets sida snett ut och ner till vattnet, med blad. */
function ara(b, x, y, z, ut, dx, farg = REP, r = 0.0042, blad_ = 0.018) {
  const s = Math.sign(z) || 1, slut = [x + dx, 0.008, z + s * ut];
  b.fritt(() => {
    b.stang([x, y, z], slut, r, farg, TRA, 5);
    b.i(slut[0], slut[1], slut[2], Math.atan2(-s * ut, dx), () => b.lada(blad_ * 1.8, 0.004, blad_ * 0.75, 0.006, -0.002, 0, farg, TRA, 0.001));
  });
}
/** Ett buktande segel i planet x = konst, mellan höjderna y0 och y1. */
function segel(b, x, y0, y1, br0, br1, farg, { buk = 0.05, z = 0, n = 10, m = 6, band = null } = {}) {
  const P = (i, j) => { const u = i / n * 2 - 1, t = j / m, br = blanda(br0, br1, t); return [x + buk * (1 - u * u) * Math.sin(PI * (0.15 + 0.7 * (1 - t))), blanda(y0, y1, t), z + u * br / 2]; };
  b.fritt(() => { for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) blad(b, P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1), band && j % 2 ? band : farg, PUTS); });
}
/** Mast med rå (tvärslå) i toppen och, om seglet är satt, segel under. */
function rasegel(b, x, fot, topp, bredd, hojd, farg, { mast = 0.011, satt = true, y = topp - 0.035, band = null } = {}) {
  b.stam(mast, mast * 0.65, topp - fot, x, fot, 0, 0x5b452e, TRA, 7);
  b.stang([x + 0.006, y, -bredd / 2], [x + 0.006, y, bredd / 2], 0.0065, 0x5b452e, TRA, 6);
  if (satt) segel(b, x + 0.012, y - hojd, y - 0.004, bredd * 0.9, bredd * 0.98, farg, { band });
  else b.stang([x + 0.012, y - 0.016, -bredd * 0.46], [x + 0.012, y - 0.016, bredd * 0.46], 0.016, farg, PUTS, 7);
}
/** Stag och vant: tunna linor. */
const lina = (b, p, q, farg = 0x4a3c2a) => b.fritt(() => b.stang(p, q, 0.0022, farg, PUTS, 3));
/** Vattnet närmast skrovet: en mjuk, ojämn fläck som tonar ut i kartan (som vattenlinjen i js/figurer-skepp.js), så att båten inte står på torra landet. */
function vatten(fig, l, br) {
  const N = 56, lagen = [0, 0.004, 0], farger = [], index = [], c = new THREE.Color(0x3f626b), norm = [0, 1, 0];
  farger.push(c.r, c.g, c.b, 0.75);
  [[0.62, 0.62], [0.84, 0.34], [1.04, 0]].forEach(([k, a], r) => {
    for (let i = 0; i < N; i++) {
      const v = i / N * TV, q = k * (1 + 0.07 * Math.sin(v * 5 + r) + 0.04 * Math.sin(v * 11));
      lagen.push(Math.cos(v) * l / 2 * q, 0.004, Math.sin(v) * br / 2 * q); farger.push(c.r, c.g, c.b, a); norm.push(0, 1, 0);
    }
  });
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    index.push(0, 1 + j, 1 + i);
    for (const r of [0, 1]) { const a = 1 + r * N; index.push(a + i, a + j, a + N + i, a + j, a + N + j, a + N + i); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(lagen, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(farger, 4)); g.setIndex(index);
  fig.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
}
/** Rök: några ihopflutna mörka bollar. */
function rok(b, x, y, z, steg) {
  b.fritt(() => { for (let k = 0; k < 6; k++) sten(b, 0.06 + k * 0.022, 0.05 + k * 0.016, 0.06 + k * 0.018, x - k * steg, y + k * 0.028 + 0.012 * Math.sin(k * 3), z + 0.01 * Math.sin(k * 5), k % 2 ? 0x5d5a55 : 0x716d66, { kant: 0.95, ojamn: 0.35, fro: k + 2, nu: 10, nv: 6, yta: PUTS }); });
}
/** Runda fönster längs en sida. */
const ventiler = (b, x0, x1, n, y, z, r = 0.008) => { for (let k = 0; k < n; k++) b.i(blanda(x0, x1, n > 1 ? k / (n - 1) : 0.5), y, z, [PI / 2 * Math.sign(z), 0, 0], () => b.svarv([[r, 0], [r, 0.002], [0, 0.002]], 0, 0, 0, MORK, GLAS, { n: 10, plan: false })); };
/** En låg, ojämn markfläck av grus eller sand under en farkost: en flack skiva med några stenar på. */
function grus(b, r, farg, sten_, n = 22) {
  const N = 40, kant = i => r * (1 + 0.09 * Math.sin(i / N * TV * 3) + 0.06 * Math.sin(i / N * TV * 7 + 1));
  for (let i = 0; i < N; i++) {
    const a = i / N * TV, c = (i + 1) / N * TV, P = (v, q, y) => [Math.sin(v) * q, y, Math.cos(v) * q];
    b.tri([0, 0.014, 0], P(a, kant(i) * 0.7, 0.012), P(c, kant(i + 1) * 0.7, 0.012), farg, BERG);
    b.fyr(P(a, kant(i) * 0.7, 0.012), P(a, kant(i), 0), P(c, kant(i + 1), 0), P(c, kant(i + 1) * 0.7, 0.012), farg, BERG);
  }
  for (let k = 0; k < n; k++) { const a = k * 2.39996, q = r * 0.85 * Math.sqrt((k + 0.5) / n), w = 0.02 + 0.035 * ((k * 7) % 5) / 5; sten(b, w, w * 0.55, w * 0.85, Math.sin(a) * q, 0.004, Math.cos(a) * q, sten_, { fro: k, kant: 0.8, nu: 8, nv: 4 }); }
}

export const utokning9 = {
  // Trirem: omkring 37 m lång, 170 åror i tre rader (62 överst och 54 i var och en av de två andra), den översta raden genom en utbyggnad på sidan,
  // en bronsramm i fören, målade ögon, två styråror. Masten togs ner före strid och ligger därför på däck. Akterns böjda prydnad och färgerna är valda
  'greek-trireme'(fig) {
    const b = new Bygge(), EK = 0x6d4d30, LJUS = 0x93724a, ROD = 0x8a3f2c;
    vatten(fig, 1.46, 0.46);
    const vid = skrov(b, [[-0.6, 0.012, 0.135, 0.06], [-0.52, 0.04, 0.12, 0.018], [-0.3, 0.066, 0.108, 0], [0, 0.07, 0.106, 0], [0.34, 0.064, 0.108, 0], [0.5, 0.038, 0.112, 0.006], [0.575, 0.012, 0.118, 0.012]],
      t => (t > 0.86 ? ROD : t < 0.3 ? 0x3a2a1c : EK), { rund: 2.6 });
    // Rammen av brons vid vattenlinjen: tre tänder
    for (const [y, l] of [[0.046, 0.075], [0.03, 0.095], [0.014, 0.08]]) b.stang([0.54, y, 0], [0.54 + l, y - 0.004, 0], 0.0085, BRONS, PLAT, 6);
    b.lada(0.05, 0.05, 0.03, 0.55, 0.008, 0, BRONS, PLAT, 0.006);
    // Förstäven och aktern, som böjer uppåt och framåt
    b.stang([0.565, 0.1, 0], [0.6, 0.19, 0], 0.011, EK, TRA, 7);
    const akter = [[-0.59, 0.12], [-0.655, 0.17], [-0.68, 0.24], [-0.655, 0.29], [-0.61, 0.3]];
    for (let k = 1; k < akter.length; k++) for (const z of [-0.016, 0, 0.016]) b.stang([akter[k - 1][0], akter[k - 1][1], z * (1 - k * 0.12)], [akter[k][0], akter[k][1], z * (1 - k * 0.18)], 0.0085 - k * 0.001, z ? LJUS : ROD, TRA, 6);
    for (const s of [-1, 1]) {
      // Ögat i fören
      b.i(0.475, 0.082, s * (vid(0.475)[1] + 0.001), [PI / 2 * s, 0, 0], () => { b.svarv([[0.019, 0], [0.019, 0.003], [0, 0.003]], 0, 0, 0, VITT, PUTS, { n: 16, plan: false, skala: [1.3, 0.8] }); b.svarv([[0.008, 0.003], [0.008, 0.005], [0, 0.005]], 0, 0, 0, MORK, PUTS, { n: 10, plan: false }); });
      // Utbyggnaden för den översta raden, och de tre raderna åror
      b.lada(0.88, 0.014, 0.03, -0.03, 0.1, s * 0.083, LJUS, TRA, 0.003);
      for (let k = 0; k < 12; k++) b.stang([-0.46 + k * 0.078, 0.07, s * 0.055], [-0.46 + k * 0.078, 0.102, s * 0.094], 0.003, EK, TRA, 4);
      for (let k = 0; k < 31; k++) ara(b, -0.43 + k * 0.0267, 0.104, s * 0.095, 0.1, -0.032, 0x9a805a, 0.0028, 0.011);
      for (let k = 0; k < 27; k++) ara(b, -0.40 + k * 0.0285, 0.074, s * 0.07, 0.092, -0.028, 0x8a704c, 0.0026, 0.01);
      for (let k = 0; k < 27; k++) ara(b, -0.385 + k * 0.0285, 0.046, s * 0.064, 0.07, -0.024, 0x7a6242, 0.0024, 0.009);
      // Styråran
      ara(b, -0.52, 0.12, s * 0.045, 0.06, -0.075, LJUS, 0.007, 0.03);
    }
    // Däcksbjälkarna och den nedlagda masten med sin rå och hoprullade segel
    for (let k = 0; k < 15; k++) b.lada(0.012, 0.008, 0.118, -0.45 + k * 0.064, 0.096, 0, EK, TRA, 0.002);
    b.stang([-0.4, 0.118, -0.012], [0.36, 0.118, -0.012], 0.011, 0x5b452e, TRA, 7);
    b.stang([-0.24, 0.122, 0.022], [0.2, 0.122, 0.022], 0.016, DUK, PUTS, 8);
    b.klar(fig, -0.5);
  },

  // Femtioårad galär (penteconter): ett däck och en rad med 25 åror på var sida, omkring 30 m lång och 4 m bred, ramm i fören och en mast mitt på
  // skeppet med ett segel. Enligt den grekiska texten om Hanno seglade han med sextio sådana. Beskrivningen gäller grekiska skepp, inte karthagiska
  'fifty-oar-galley'(fig) {
    const b = new Bygge(), EK = 0x77552f, SVARTA = 0x35281c;
    vatten(fig, 1.38, 0.52);
    const vid = skrov(b, [[-0.56, 0.018, 0.175, 0.08], [-0.46, 0.06, 0.13, 0.014], [-0.2, 0.076, 0.105, 0], [0.1, 0.076, 0.103, 0], [0.36, 0.062, 0.11, 0], [0.5, 0.028, 0.13, 0.01], [0.54, 0.008, 0.15, 0.02]],
      t => (t > 0.88 ? 0xb8a070 : t < 0.42 ? SVARTA : EK), { rund: 2.3 });
    for (const [y, l] of [[0.032, 0.1], [0.016, 0.075]]) b.stang([0.49, y, 0], [0.5 + l, y - 0.003, 0], 0.009, BRONS, PLAT, 6);
    b.stang([0.53, 0.14, 0], [0.575, 0.24, 0], 0.012, EK, TRA, 7);
    b.stang([-0.55, 0.16, 0], [-0.62, 0.27, 0], 0.012, EK, TRA, 7); b.stang([-0.62, 0.27, 0], [-0.575, 0.315, 0], 0.008, EK, TRA, 6);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 25; k++) { const x = -0.41 + k * 0.0348; ara(b, x, 0.088, s * (vid(x)[1] - 0.004), 0.13, -0.035, 0x9a805a, 0.0034, 0.014); }
      ara(b, -0.49, 0.13, s * 0.05, 0.065, -0.085, 0x9a805a, 0.0075, 0.034);
      for (let k = 0; k < 11; k++) { const x = -0.36 + k * 0.075; b.stam(0.0035, 0.003, 0.034, x, 0.092, s * (vid(x)[1] - 0.002), SVARTA, TRA, 4); }
      b.stang([-0.38, 0.128, s * 0.075], [0.4, 0.128, s * 0.056], 0.0045, EK, TRA, 5);
    }
    for (let k = 0; k < 9; k++) b.lada(0.028, 0.008, 0.13, -0.36 + k * 0.09, 0.094, 0, EK, TRA, 0.002);
    rasegel(b, 0.02, 0.09, 0.68, 0.48, 0.34, 0xe2d2a6, { band: 0xa2543a, mast: 0.013 });
    lina(b, [0.02, 0.66, 0], [0.545, 0.17, 0]); lina(b, [0.02, 0.66, 0], [-0.55, 0.19, 0]);
    b.klar(fig, -0.45);
  },

  // Urholkad kanot som lucayerna och taínofolket använde: gjord av en enda trädstam, lång som en båt. Enligt Columbus dagbok paddlade man med en åra
  // formad som en bakspade, och stora kanoter tog 40–45 personer. Kanoten visas utan folk, med paddlarna lagda tvärs över. Måtten är valda
  'peel-paddle-dugout'(fig) {
    const b = new Bygge(), STAM = 0x7d5a36, INUTI = 0xa47c4e, MORKT = 0x5a4028;
    vatten(fig, 1.34, 0.56);
    const S = [[-0.6, 0.022, 0.15, 0.075], [-0.52, 0.075, 0.135, 0.028], [-0.28, 0.1, 0.122, 0.006], [0.05, 0.104, 0.12, 0.004], [0.34, 0.095, 0.123, 0.008], [0.52, 0.066, 0.138, 0.03], [0.61, 0.018, 0.165, 0.09]];
    const vid = skrov(b, S, (t, x) => (t > 0.93 ? INUTI : Math.sin(x * 61 + t * 7) > 0.55 ? MORKT : STAM), { rund: 2, dack: 0.075, dackfarg: INUTI });
    // Relingens tjocka kant och insidans väggar
    for (const s of [-1, 1]) {
      for (let i = 0; i < 24; i++) {
        const a = snittVid(S, i / 24), c = snittVid(S, (i + 1) / 24);
        b.stang([a[0], a[2], s * a[1] * 0.97], [c[0], c[2], s * c[1] * 0.97], 0.009, INUTI, TRA, 6);
        const P = [[a[0], a[2] - 0.075, s * a[1] * 0.72], [c[0], c[2] - 0.075, s * c[1] * 0.72], [c[0], c[2], s * c[1] * 0.9], [a[0], a[2], s * a[1] * 0.9]];
        blad(b, ...P, INUTI, TRA);
      }
    }
    // Paddlar med breda, raka blad (som en bakspade), lagda tvärs över relingarna
    for (const [x, v, sida] of [[-0.36, 0.22, 1], [-0.16, -0.14, -1], [0.04, 0.12, 1], [0.24, -0.25, -1], [0.4, 0.18, 1]]) {
      const y = vid(x)[2] + 0.014;
      b.i(x, y, 0, v, () => {
        b.stang([0, 0, -0.15 * sida], [0, 0, 0.14 * sida], 0.0075, 0x9c7a4c, TRA, 6);
        b.lada(0.075, 0.01, 0.11, 0, -0.005, 0.19 * sida, 0xb08c58, TRA, 0.003);
        b.lada(0.04, 0.012, 0.012, 0, -0.006, -0.155 * sida, 0x9c7a4c, TRA, 0.002);
      });
    }
    b.klar(fig, -0.5);
  },

  // Panokseon: koreanskt krigsskepp av furu med U-format skrov, platt köl, ett överbyggt roddardäck med 8–10 åror på var sida, ett brett översta
  // däck, ett torn med tak mitt på där befälhavaren stod och två master. Kanonerna, räckets form, färgerna och seglen är valda
  'panokseon'(fig) {
    const b = new Bygge(), FURU = 0x8d6a42, MORKT = 0x4e3a26, ROD = 0x8e3d2a, MATTA = 0xc9b383;
    vatten(fig, 1.34, 0.72);
    skrov(b, [[-0.52, 0.13, 0.17, 0.012], [-0.42, 0.155, 0.15, 0], [-0.1, 0.16, 0.14, 0], [0.24, 0.155, 0.14, 0], [0.42, 0.135, 0.155, 0.006], [0.52, 0.105, 0.18, 0.02]],
      t => (t > 0.85 ? MORKT : Math.floor(t * 9) % 2 ? FURU : 0x7f5f3b), { rund: 5, nu: 36, nv: 40 });
    for (const s of [-1, 1]) {
      // Roddardäckets öppna sida: stolpar och det översta däckets breda kant
      for (let k = 0; k < 11; k++) b.stam(0.007, 0.007, 0.085, -0.46 + k * 0.092, 0.14, s * 0.17, MORKT, TRA, 5);
      b.lada(0.96, 0.05, 0.012, 0, 0.142, s * 0.125, 0x3a2b1d, TRA, 0.002);
      for (let k = 0; k < 9; k++) ara(b, -0.34 + k * 0.082, 0.17, s * 0.175, 0.14, -0.04, 0xa68a5c, 0.005, 0.02);
      // Bröstvärnet kring översta däcket, med sköldar
      b.lada(1.08, 0.062, 0.016, 0, 0.245, s * 0.19, FURU, TRA, 0.003);
      for (let k = 0; k < 13; k++) b.lada(0.062, 0.05, 0.006, -0.48 + k * 0.08, 0.251, s * 0.201, k % 2 ? ROD : 0x3f5a50, PUTS, 0.002);
      for (const x of [-0.3, -0.06, 0.2, 0.4]) b.stang([x, 0.33, s * 0.15], [x, 0.325, s * 0.235], 0.012, 0x33312d, PLAT, 8); // kanoner
    }
    b.lada(1.06, 0.022, 0.39, 0, 0.225, 0, 0x9c7b4f, TRA, 0.003);
    for (const [x, y] of [[-0.535, 0.17], [0.535, 0.18]]) b.lada(0.028, 0.13, 0.37, x, y, 0, FURU, TRA, 0.004);
    // Tornet mitt på: plattform, räcke och tak
    for (const x of [-0.075, 0.075]) for (const z of [-0.06, 0.06]) b.stam(0.01, 0.009, 0.2, x, 0.247, z, MORKT, TRA, 6);
    b.lada(0.2, 0.018, 0.165, 0, 0.35, 0, FURU, TRA, 0.003);
    for (const s of [-1, 1]) { b.lada(0.2, 0.035, 0.008, 0, 0.368, s * 0.08, ROD, TRA, 0.002); b.lada(0.008, 0.035, 0.165, s * 0.097, 0.368, 0, ROD, TRA, 0.002); }
    b.svangtak(0.27, 0.22, 0.07, 0.1, 0, 0.445, 0, 0x4a4d4c);
    // Två master med mattsegel
    for (const [x, topp, br] of [[0.29, 0.86, 0.34], [-0.31, 0.79, 0.3]]) {
      rasegel(b, x, 0.247, topp, br, (topp - 0.35) * 0.78, MATTA, { band: 0xbca470, mast: 0.013 });
      for (const s of [-1, 1]) lina(b, [x, topp - 0.03, 0], [x - 0.08, 0.3, s * 0.18]);
    }
    b.stang([-0.52, 0.11, 0], [-0.64, 0.03, 0], 0.012, MORKT, TRA, 6); b.lada(0.045, 0.07, 0.014, -0.65, 0.004, 0, MORKT, TRA, 0.003); // rodret
    b.klar(fig, -0.5);
  },

  // Koch: ryskt ishavsskepp med rundat skrov, plankor lagda omlott, ett extra isskydd av plankor längs vattenlinjen, platt däck, en mast med ett
  // råsegel, ett stort roder, ankare och isbåtar på medar. Beskrivningen gäller kocher i allmänhet, inte Dezjnjovs skepp. Isflaken är valda
  'koch'(fig) {
    const b = new Bygge(), LARK = 0x8a6640, TJARA = 0x453424, IS = 0xdfe6e4;
    vatten(fig, 1.36, 0.86);
    const S = [[-0.46, 0.07, 0.25, 0.05], [-0.36, 0.17, 0.215, 0.012], [-0.12, 0.205, 0.19, 0], [0.14, 0.2, 0.19, 0], [0.34, 0.165, 0.215, 0.012], [0.47, 0.07, 0.27, 0.06], [0.51, 0.018, 0.29, 0.11]];
    const vid = skrov(b, S, t => (Math.floor(t * 8) % 2 ? LARK : 0x7a5836), { rund: 2.2, nu: 40 });
    for (const s of [-1, 1]) {
      // Isskyddet: tre plankor utanpå skrovet vid vattenlinjen
      for (const [y, ut] of [[0.028, 0.96], [0.05, 1.005], [0.072, 1.02]]) for (let i = 1; i < 22; i++) {
        const a = snittVid(S, i / 23), c = snittVid(S, (i + 1) / 23);
        b.stang([a[0], y, s * a[1] * ut], [c[0], y, s * c[1] * ut], 0.012, TJARA, TRA, 6);
      }
      for (let i = 0; i < 22; i++) { const a = snittVid(S, i / 22), c = snittVid(S, (i + 1) / 22); b.stang([a[0], a[2] + 0.004, s * a[1]], [c[0], c[2] + 0.004, s * c[1]], 0.01, TJARA, TRA, 6); }
      // Ankaren vid fören
      b.i(0.36, 0.1, s * (vid(0.36)[1] + 0.012), 0, () => {
        b.stang([0, 0, 0], [0, 0.11, 0], 0.006, 0x3a3835, PLAT, 5);
        b.stang([-0.035, 0.022, 0], [0, 0, 0], 0.006, 0x3a3835, PLAT, 5); b.stang([0.035, 0.022, 0], [0, 0, 0], 0.006, 0x3a3835, PLAT, 5);
        b.stang([-0.025, 0.095, 0], [0.025, 0.095, 0], 0.005, TJARA, TRA, 5);
      });
    }
    // Rodret: smal stock upptill och ett stort blad under
    b.stang([-0.48, 0.3, 0], [-0.505, 0.08, 0], 0.012, TJARA, TRA, 6); b.lada(0.075, 0.11, 0.016, -0.525, 0.005, 0, TJARA, TRA, 0.003);
    b.stang([-0.48, 0.3, 0], [-0.36, 0.295, 0], 0.008, LARK, TRA, 5);
    // Däcksluckor och en isbåt på medar
    for (const x of [-0.24, 0.17]) b.lada(0.1, 0.022, 0.1, x, 0.182, 0, TJARA, TRA, 0.004);
    skrov(b, [[0.19, 0.01, 0.255, 0.225], [0.23, 0.035, 0.245, 0.205], [0.3, 0.038, 0.245, 0.205], [0.35, 0.01, 0.26, 0.23]], () => 0xa88a5c, { nu: 16, nv: 12, dack: 0.018, dackfarg: 0x6a5238 });
    for (const s of [-1, 1]) b.stang([0.19, 0.203, s * 0.03], [0.35, 0.203, s * 0.03], 0.005, TJARA, TRA, 5);
    rasegel(b, -0.01, 0.18, 0.84, 0.56, 0.42, 0xd8c9a2, { band: 0xcdbd94, mast: 0.015 });
    lina(b, [-0.01, 0.82, 0], [0.5, 0.29, 0]); lina(b, [-0.01, 0.82, 0], [-0.46, 0.26, 0]);
    for (const s of [-1, 1]) lina(b, [-0.01, 0.78, 0], [-0.07, 0.2, s * 0.19]);
    // Isflak
    for (const [x, z, w, fro] of [[0.55, 0.27, 0.1, 3], [-0.48, 0.32, 0.13, 8], [-0.6, -0.2, 0.08, 5], [0.2, -0.36, 0.11, 11], [0.64, -0.14, 0.05, 2], [-0.34, 0.4, 0.045, 6]]) {
      const plan = Array.from({ length: 7 }, (_, k) => { const v = k / 7 * TV, r = w * (0.7 + 0.5 * Math.abs(Math.sin(fro * 1.7 + k * 2.3))); return [x + Math.sin(v) * r, z + Math.cos(v) * r * 0.7]; });
      b.prisma(plan, 0.022, 0, IS, PUTS);
    }
    b.klar(fig, -0.45);
  },

  // Perrys ångfregatt Susquehanna (efter foto från 1860-talet): svart skrov, hjulhus mitt på sidorna med solfjädersformade spjälor, hög skorsten,
  // tre master och kol­rök. Amerikanska fartygen kallades svarta skeppen. Seglen visas hoprullade
  'black-paddle-frigate'(fig) {
    const b = new Bygge(), SKROV = 0x24221f, JARN = 0x37332e, DACK = 0x9a8462, TRAFARG = 0x4a3c2c;
    vatten(fig, 1.5, 0.52);
    skrov(b, [[-0.6, 0.04, 0.178, 0.065], [-0.54, 0.075, 0.165, 0.016], [-0.3, 0.09, 0.14, 0], [0.1, 0.092, 0.138, 0], [0.42, 0.07, 0.148, 0], [0.55, 0.026, 0.165, 0.008], [0.58, 0.006, 0.175, 0.02]],
      t => (t > 0.9 ? 0x6e655a : t > 0.72 ? JARN : SKROV), { rund: 3, dackfarg: DACK });
    for (const s of [-1, 1]) {
      ventiler(b, -0.46, -0.16, 6, 0.1, s * 0.09, 0.009); ventiler(b, 0.14, 0.4, 5, 0.1, s * 0.089, 0.009);
      // Hjulhuset: halv trumma med spjälor som strålar ut från navet
      const z = s * 0.118, R0 = 0.135, cx = -0.02, cy = 0.075;
      for (let k = 0; k < 16; k++) {
        const a0 = k / 16 * PI, a1 = (k + 1) / 16 * PI, P = (a, r, q) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, q];
        blad(b, P(a0, R0, s * 0.082), P(a1, R0, s * 0.082), P(a1, R0, s * 0.148), P(a0, R0, s * 0.148), JARN, PLAT);
        if (s > 0) b.tri([cx, cy, z + 0.022], P(a0, R0, z + 0.022), P(a1, R0, z + 0.022), 0x2b2824, TRA); else b.tri([cx, cy, z - 0.022], P(a1, R0, z - 0.022), P(a0, R0, z - 0.022), 0x2b2824, TRA);
        if (k > 0 && k < 16) b.stang([cx, cy, s * 0.144], P(a0, R0 * 0.82, s * 0.144), 0.0032, 0x8a8070, TRA, 4);
        b.stang(P(a0, R0, s * 0.146), P(a1, R0, s * 0.146), 0.0075, 0x6a6052, TRA, 5);
      }
      b.i(cx, cy, s * 0.144, [PI / 2 * s, 0, 0], () => b.svarv([[0.026, 0], [0.026, 0.008], [0, 0.008]], 0, 0, 0, 0x8a8070, PLAT, { n: 14, plan: false }));
      // Hjulets skovlar under huset och räcket
      for (let k = 1; k < 5; k++) { const a = PI + k * PI / 5; b.i(cx + Math.cos(a) * 0.1, cy + Math.sin(a) * 0.042, s * 0.115, [0, 0, a], () => b.lada(0.06, 0.008, 0.05, 0, 0, 0, TRAFARG, TRA, 0.001)); }
      b.lada(0.29, 0.02, 0.03, cx, cy - 0.004, s * 0.16, JARN, TRA, 0.003);
      b.stang([-0.54, 0.19, s * 0.068], [0.46, 0.17, s * 0.065], 0.0035, 0x6e655a, TRA, 4);
    }
    // Skorstenen och röken
    b.stam(0.033, 0.033, 0.34, 0.07, 0.13, 0, 0x24221f, PLAT, 16);
    b.stam(0.037, 0.037, 0.014, 0.07, 0.465, 0, 0x4a4640, PLAT, 16);
    rok(b, 0.05, 0.47, 0, 0.065);
    b.lada(0.22, 0.04, 0.1, -0.3, 0.128, 0, 0x7a6e5c, TRA, 0.004);
    // Tre master: fock och stor med två rår, mesan utan
    for (const [x, topp, rar] of [[0.3, 0.86, [[0.56, 0.4], [0.72, 0.3]]], [-0.18, 0.95, [[0.6, 0.44], [0.78, 0.33]]], [-0.46, 0.72, []]]) {
      b.stam(0.011, 0.005, topp - 0.12, x, 0.12, 0, TRAFARG, TRA, 7);
      for (const [y, br] of rar) {
        b.stang([x + 0.006, y, -br / 2], [x + 0.006, y, br / 2], 0.0065, TRAFARG, TRA, 6);
        b.stang([x + 0.012, y - 0.012, -br * 0.4], [x + 0.012, y - 0.012, br * 0.4], 0.009, 0xd6cbb0, PUTS, 6);
      }
      for (const s of [-1, 1]) for (const dx of [-0.05, -0.1]) lina(b, [x, topp * 0.8, 0], [x + dx, 0.15, s * 0.085]);
    }
    lina(b, [0.3, 0.86, 0], [0.76, 0.24, 0]); lina(b, [-0.18, 0.94, 0], [0.3, 0.6, 0]); lina(b, [-0.46, 0.72, 0], [-0.18, 0.5, 0]);
    b.stang([0.55, 0.16, 0], [0.77, 0.245, 0], 0.008, TRAFARG, TRA, 6); // bogsprötet
    b.stang([-0.46, 0.38, 0], [-0.57, 0.5, 0], 0.004, TRAFARG, TRA, 4);
    b.klar(fig, -0.4);
  },

  // Ångfartyget Yavari så som det ligger i Puno i dag (efter foto): svart skrov med grön botten och vit vattenlinje, vitt däckshus med runda
  // fönster, röd skorsten med svart krage och två master. Skrovet förlängdes 1914, så vid sjösättningen 1870 var det kortare än här
  'titicaca-steamer'(fig) {
    const b = new Bygge(), SKROV = 0x232122, GRON = 0x2f5b45, VIT = 0xe6e2d6, ROD = 0xb2492c;
    vatten(fig, 1.36, 0.46);
    const vid = skrov(b, [[-0.56, 0.028, 0.168, 0.06], [-0.5, 0.072, 0.155, 0.014], [-0.3, 0.096, 0.14, 0], [0.18, 0.096, 0.14, 0], [0.42, 0.068, 0.156, 0], [0.54, 0.018, 0.178, 0.006], [0.56, 0.004, 0.18, 0.02]],
      t => (t < 0.18 ? GRON : t < 0.25 ? VIT : SKROV), { rund: 3.2, yta: PLAT, dackfarg: 0x8f8574 });
    // Däckshuset, övre däck och hytten
    b.lada(0.52, 0.075, 0.14, -0.04, 0.128, 0, VIT, PUTS, 0.006);
    for (const s of [-1, 1]) ventiler(b, -0.24, 0.12, 6, 0.168, s * 0.0712, 0.011);
    b.lada(0.54, 0.012, 0.16, -0.04, 0.202, 0, 0x8c8676, TRA, 0.002);
    b.lada(0.15, 0.085, 0.1, 0.1, 0.214, 0, VIT, PUTS, 0.005); b.lada(0.18, 0.01, 0.13, 0.1, 0.299, 0, VIT, PUTS, 0.002);
    for (const s of [-1, 1]) for (const x of [0.065, 0.135]) b.lada(0.032, 0.035, 0.004, x, 0.242, s * 0.051, MORK, GLAS, 0.001);
    b.lada(0.09, 0.055, 0.09, -0.2, 0.214, 0, VIT, PUTS, 0.005);
    // Räcken
    for (const s of [-1, 1]) {
      b.stang([-0.3, 0.256, s * 0.076], [0.22, 0.256, s * 0.076], 0.003, VIT, PUTS, 4);
      for (let k = 0; k < 11; k++) b.stang([-0.3 + k * 0.052, 0.214, s * 0.076], [-0.3 + k * 0.052, 0.256, s * 0.076], 0.0025, VIT, PUTS, 4);
      for (let i = 0; i < 20; i++) { const x0 = -0.52 + i * 0.05, x1 = x0 + 0.05, a = vid(x0), c = vid(x1); if (Math.abs(x0 - -0.04) < 0.26) continue; b.stang([x0, a[2] + 0.032, s * a[1]], [x1, c[2] + 0.032, s * c[1]], 0.0028, VIT, PUTS, 4); b.stang([x0, a[2] - 0.008, s * a[1]], [x0, a[2] + 0.032, s * a[1]], 0.0025, VIT, PUTS, 4); }
    }
    // Skorstenen och ventilationsrören
    b.stam(0.032, 0.032, 0.17, -0.07, 0.21, 0, ROD, PLAT, 16); b.stam(0.0335, 0.0335, 0.042, -0.07, 0.378, 0, SVART, PLAT, 16);
    for (const [x, z] of [[-0.02, 0.05], [-0.12, -0.05], [-0.4, 0.04]]) { b.stang([x, 0.14, z], [x, 0.29, z], 0.012, VIT, PUTS, 8); b.stang([x, 0.29, z], [x + 0.028, 0.305, z], 0.015, VIT, PUTS, 8); }
    // Två master med flagglina
    for (const [x, topp] of [[0.0, 0.66], [0.42, 0.42]]) b.stam(0.007, 0.004, topp - 0.14, x, 0.14, 0, VIT, PUTS, 6);
    b.stang([-0.06, 0.6, 0], [0.06, 0.6, 0], 0.004, VIT, PUTS, 4);
    lina(b, [0.0, 0.65, 0], [0.42, 0.41, 0], 0x8a8578); lina(b, [0.0, 0.65, 0], [-0.5, 0.25, 0], 0x8a8578);
    b.stang([-0.54, 0.15, 0], [-0.62, 0.3, 0], 0.0045, VIT, PUTS, 4); b.fritt(() => blad(b, [-0.62, 0.3, 0], [-0.69, 0.29, 0.012], [-0.69, 0.245, 0.012], [-0.605, 0.26, 0], 0xb5362b));
    b.lada(0.022, 0.06, 0.012, -0.55, 0.004, 0, GRON, PLAT, 0.002); // rodret
    b.klar(fig, -0.45);
  },

  // Dingyuan: kinesiskt pansarskepp, 94 m långt och 18 m brett, med två dubbeltorn för 30,5-centimeterskanoner snett förskjutna framför mitten,
  // ett enkelt torn i för och akter och två skorstenar mitt på. Ljusgrå målning före kriget. Masten, kommandobryggan och rammens form är valda
  'turret-ironclad'(fig) {
    const b = new Bygge(), GRA = 0xa7aaa5, MGRA = 0x7d817d, DACK = 0x9b8d70, ROR = 0x34322f;
    vatten(fig, 1.44, 0.6);
    skrov(b, [[-0.58, 0.045, 0.14, 0.05], [-0.5, 0.09, 0.135, 0.012], [-0.28, 0.114, 0.13, 0], [0.2, 0.116, 0.13, 0], [0.43, 0.085, 0.135, 0], [0.54, 0.032, 0.14, 0], [0.57, 0.008, 0.14, 0.004]],
      t => (t < 0.18 ? 0x5a3b32 : t > 0.9 ? MGRA : GRA), { rund: 4.5, yta: PLAT, dackfarg: DACK });
    b.stang([0.54, 0.022, 0], [0.63, 0.018, 0], 0.014, MGRA, PLAT, 8); // rammen
    b.lada(0.5, 0.05, 0.14, -0.1, 0.125, 0, GRA, PLAT, 0.006);
    // Tornen: trummor med två rör var, det ena åt babord och längre fram
    const torn = (x, z, r, rikt, y = 0.128) => {
      b.svarv([[r, 0], [r, 0.062], [r * 0.82, 0.08], [0, 0.083]], x, y, z, MGRA, PLAT, { n: 18, plan: false });
      b.stang([x + rikt * r * 0.8, y + 0.045, z], [x + rikt * (r + 0.13), y + 0.048, z], 0.0095, ROR, PLAT, 8);
    };
    // Huvudkanonerna: två par utan skydd (skydden togs bort före slaget), snett förskjutna
    for (const [x, z] of [[0.2, 0.052], [0.09, -0.052]]) {
      b.svarv([[0.058, 0], [0.058, 0.045], [0.048, 0.045], [0.048, 0.03], [0, 0.03]], x, 0.128, z, MGRA, PLAT, { n: 18, plan: false });
      for (const dz of [-0.017, 0.017]) {
        b.lada(0.05, 0.026, 0.022, x - 0.008, 0.158, z + dz, ROR, PLAT, 0.004);
        b.stang([x, 0.175, z + dz], [x + 0.19, 0.18, z + dz], 0.0095, ROR, PLAT, 8);
      }
    }
    torn(0.44, 0, 0.032, 1); torn(-0.46, 0, 0.032, -1);
    // Kommandotornet, skorstenarna, bryggan och masten
    b.svarv([[0.032, 0], [0.032, 0.085], [0, 0.085]], -0.01, 0.175, 0, MGRA, PLAT, { n: 12, plan: false });
    b.lada(0.07, 0.01, 0.2, -0.01, 0.262, 0, MGRA, PLAT, 0.002);
    for (const x of [-0.09, -0.185]) { b.stam(0.028, 0.027, 0.2, x, 0.17, 0, GRA, PLAT, 14); b.stam(0.031, 0.031, 0.02, x, 0.37, 0, ROR, PLAT, 14); }
    rok(b, -0.1, 0.39, 0, 0.07);
    b.stam(0.012, 0.006, 0.56, -0.28, 0.13, 0, MGRA, PLAT, 8);
    b.svarv([[0.012, 0], [0.035, 0.012], [0.035, 0.035], [0, 0.035]], -0.28, 0.44, 0, GRA, PLAT, { n: 12, plan: false });
    b.stang([-0.28, 0.55, -0.1], [-0.28, 0.55, 0.1], 0.004, MGRA, PLAT, 5);
    for (const s of [-1, 1]) { lina(b, [-0.28, 0.68, 0], [-0.4, 0.14, s * 0.095]); ventiler(b, -0.38, 0.36, 12, 0.09, s * 0.113, 0.006); }
    // Små båtar på däck
    for (const s of [-1, 1]) skrov(b, [[-0.37, 0.006, 0.2, 0.185], [-0.33, 0.022, 0.198, 0.168], [-0.27, 0.022, 0.198, 0.168], [-0.23, 0.006, 0.205, 0.188]].map(([x, hb, t, k]) => [x + 0.04, hb, t, k]), () => 0xc8c4b6, { nu: 10, nv: 8, dack: 0.006, dackfarg: 0x8f8574 }); // båtarna ligger inte i skrovet
    b.klar(fig, -0.45);
  },

  // Kon-Tiki: nio balsastockar, upp till 14 m långa, surrade med rep, tvärstockar, däck av klyvd bambu, en hytta av flätad bambu med tak av
  // bananblad bakom masten, en A-formad mast av mangrove, 8,8 m, med ett stort segel på en rå och en styråra. Figuren på seglet målas inte
  'balsa-raft'(fig) {
    const b = new Bygge(), BALSA = 0xb99a69, MB = 0xa3835a, BAMBU = 0xc4ac6c, BLAD = 0x8a8247, MANGROVE = 0x6a4c30;
    const M = 0.086; // en meter
    vatten(fig, 1.52, 0.86);
    const R = 0.027;
    for (let k = 0; k < 9; k++) {
      const z = (k - 4) * R * 2.03, l = (14 - Math.abs(k - 4) * 1.15) * M, x0 = -0.52 + Math.abs(k - 4) * 0.012;
      b.stang([x0, 0.028, z], [x0 + l, 0.028, z], R, k % 2 ? BALSA : MB, TRA, 10);
      for (const [x, n] of [[x0, -1], [x0 + l, 1]]) b.i(x, 0.028, z, [0, 0, -n * PI / 2], () => b.svarv([[R, 0], [R * 0.7, 0.012], [0, 0.014]], 0, 0, 0, 0xd0b583, TRA, { n: 10, plan: false }));
    }
    // Tvärstockarna med repsurrningar
    for (let k = 0; k < 10; k++) {
      const x = -0.48 + k * 3 * M * 0.35;
      b.stang([x, 0.062, -2.75 * M], [x, 0.062, 2.75 * M], 0.012, MB, TRA, 7);
      for (let q = -3; q <= 3; q += 2) b.stang([x - 0.015, 0.05, q * R * 2], [x + 0.015, 0.076, q * R * 2], 0.0045, REP, PUTS, 4);
    }
    // Däcket av bambu
    for (let k = 0; k < 17; k++) b.stang([-0.34, 0.08, -0.19 + k * 0.0238], [0.18, 0.08, -0.19 + k * 0.0238], 0.009, k % 3 ? BAMBU : 0xb39b5f, TRA, 5);
    // Hyttan, 4,3 × 2,4 m och 1,2–1,5 m hög, bakom masten
    const hl = 4.3 * M, hb = 2.4 * M;
    for (const s of [-1, 1]) b.lada(hl, 0.1, 0.012, -0.17, 0.087, s * hb / 2, BAMBU, TRA, 0.002);
    b.lada(0.012, 0.1, hb, -0.17 - hl / 2, 0.087, 0, BAMBU, TRA, 0.002);
    for (let k = 0; k <= 8; k++) for (const s of [-1, 1]) b.stam(0.005, 0.005, 0.105, -0.17 - hl / 2 + k * hl / 8, 0.087, s * (hb / 2 + 0.006), MANGROVE, TRA, 5);
    b.sadeltak(hl + 0.06, 0.065, hb + 0.05, -0.17, 0.187, 0, BLAD, TRA);
    // A-masten, rån och seglet
    const mx = 0.115, topp = 8.8 * M, ry = topp - 0.05;
    for (const s of [-1, 1]) b.stang([mx, 0.075, s * 0.15], [mx, topp + 0.02, s * -0.008], 0.014, MANGROVE, TRA, 7);
    for (const t of [0.35, 0.68]) b.stang([mx, 0.075 + t * (topp - 0.075), -0.15 * (1 - t)], [mx, 0.075 + t * (topp - 0.075), 0.15 * (1 - t)], 0.005, REP, PUTS, 5);
    b.stang([mx + 0.014, ry, -2.75 * M], [mx + 0.014, ry, 2.75 * M], 0.01, BAMBU, TRA, 7);
    segel(b, mx + 0.022, ry - 4.6 * M, ry - 0.006, 5.5 * M * 0.92, 5.5 * M * 0.97, DUK, { buk: 0.075 });
    b.fritt(() => blad(b, [mx, topp + 0.02, 0], [mx, topp + 0.12, 0], [mx - 0.1, topp + 0.095, 0.01], [mx - 0.1, topp + 0.045, 0.01], 0x9c4436));
    for (const s of [-1, 1]) { lina(b, [mx, topp, 0], [0.48, 0.065, s * 0.06]); lina(b, [mx, topp, 0], [-0.46, 0.065, s * 0.18]); }
    // Stänkskydd i fören, sticksvärd och den långa styråran i aktern
    for (const s of [-1, 1]) b.i(0.4, 0.075, s * 0.05, -s * 0.35, () => b.lada(0.16, 0.035, 0.012, 0, 0, 0, MB, TRA, 0.002));
    for (const [x, z] of [[0.28, 0.08], [0.31, -0.1], [-0.4, 0.11]]) b.lada(0.052, 0.09, 0.01, x, 0.03, z, 0xb08f5c, TRA, 0.002);
    b.stang([-0.36, 0.19, 0], [-0.36 - 5.8 * M * 0.78, 0.035, 0.04], 0.009, MANGROVE, TRA, 6);
    b.i(-0.36 - 5.8 * M * 0.8, 0.028, 0.042, 0, () => b.lada(0.08, 0.008, 0.055, 0, 0, 0, MANGROVE, TRA, 0.002));
    b.klar(fig, -0.55);
  },

  // De Havilland DH.50: enmotorigt dubbeldäckat passagerarplan med en sluten hytt för fyra mellan vingarna och föraren i en öppen förarplats
  // bakom. Spännvidd 13 m, längd 9 m, radmotor och tvåbladig propeller. Färgerna och hjulställets form är valda
  'cabin-biplane'(fig) {
    const b = new Bygge(), KROPP = 0x8d5a34, VINGE = 0xcfcabd, SPANT = 0x6a5238, MOTOR = 0x77797a;
    const y = 0.25;
    // Kroppen: hög framtill vid hytten, smalare bak. Nosen åt +x
    skal(b, (u, v) => {
      const s = snittVid([[-0.42, 0.012, 0.03, 0.022], [-0.27, 0.034, 0.048, 0.015], [-0.07, 0.056, 0.066, 0.006], [0.07, 0.064, 0.085, 0], [0.2, 0.062, 0.078, 0], [0.24, 0.046, 0.058, 0.002], [0.33, 0.036, 0.046, 0.004]], v);
      const a = u * TV, kant = q => Math.sign(q) * Math.abs(q) ** 0.55;
      return [s[0], y + s[3] + s[2] * kant(Math.sin(a)), -s[1] * kant(Math.cos(a))];
    }, 24, 30, p => (p[0] > 0.235 ? MOTOR : KROPP), PLAT);
    b.i(0.33, y + 0.004, 0, [0, 0, -PI / 2], () => b.svarv([[0.042, 0], [0.036, 0.018], [0, 0.02]], 0, 0, 0, MOTOR, PLAT, { n: 14, plan: false }));
    b.i(0.35, y + 0.004, 0, [0, 0, -PI / 2], () => b.svarv([[0.018, 0], [0.012, 0.028], [0, 0.04]], 0, 0, 0, 0xa8874a, PLAT, { n: 10, plan: false }));
    b.fritt(() => { for (const v of [0.35, 0.35 + PI]) b.i(0.362, y + 0.004, 0, [v, 0, 0], () => b.lada(0.008, 0.145, 0.022, 0, 0.008, 0, 0x5a3b1e, TRA, 0.003)); });
    // Hyttens fönster och förarplatsen bakom
    for (const s of [-1, 1]) for (const x of [0.065, 0.11, 0.155]) b.lada(0.032, 0.038, 0.004, x, y + 0.022, s * 0.062, 0x2d3942, GLAS, 0.001);
    b.lada(0.07, 0.006, 0.062, -0.085, y + 0.07, 0, MORK, PUTS, 0.002);
    b.i(-0.05, y + 0.07, 0, 0, () => b.fritt(() => blad(b, [0, 0, -0.03], [0, 0, 0.03], [-0.012, 0.035, 0.024], [-0.012, 0.035, -0.024], 0x6b7d86, GLAS)));
    // Vingarna (13 m) och stagen mellan dem
    const span = 0.545;
    for (const [vy, x] of [[y - 0.045, 0.055], [y + 0.14, 0.105]]) {
      b.lada(0.14, 0.014, span * 2, x, vy, 0, VINGE, PUTS, 0.006);
      for (const s of [-1, 1]) b.i(x, vy, s * span, 0, () => b.svarv([[0.07, 0], [0.07, 0.014], [0, 0.014]], 0, 0, 0, VINGE, PUTS, { n: 14, plan: false, fran: s > 0 ? -PI / 2 : PI / 2, varv: PI, skala: [1, 0.55] }));
    }
    for (const s of [-1, 1]) {
      for (const z of [0.28, 0.48]) {
        for (const dx of [-0.04, 0.035]) b.stang([0.06 + dx, y - 0.032, s * z], [0.11 + dx, y + 0.14, s * z], 0.0055, SPANT, TRA, 6);
        lina(b, [0.075, y - 0.032, s * (z - 0.2)], [0.09, y + 0.14, s * z]);
      }
      for (const dx of [0.07, 0.16]) b.stang([dx, y + 0.075, s * 0.04], [dx, y + 0.14, s * 0.07], 0.0045, SPANT, TRA, 5);
      // Hjulstället
      for (const x of [0.06, 0.18]) b.stang([x, y - 0.005, s * 0.05], [0.13, 0.07, s * 0.115], 0.0065, SPANT, TRA, 6);
      b.i(0.13, 0.068, s * 0.125, [PI / 2, 0, 0], () => { b.svarv([[0.05, -0.012], [0.068, -0.009], [0.068, 0.009], [0.05, 0.012], [0, 0.012]], 0, 0, 0, 0x2b2825, PUTS, { n: 20, plan: false }); b.svarv([[0.03, -0.016], [0.03, 0.016], [0, 0.016]], 0, 0, 0, 0xb9b2a0, PLAT, { n: 14, plan: false }); });
    }
    b.stang([0.13, 0.068, -0.125], [0.13, 0.068, 0.125], 0.007, SPANT, TRA, 6);
    // Stjärten: stabilisator, fena och sporre
    b.lada(0.095, 0.01, 0.38, -0.39, y + 0.05, 0, VINGE, PUTS, 0.004);
    b.fritt(() => blad(b, [-0.36, y + 0.055, 0], [-0.44, y + 0.055, 0], [-0.45, y + 0.17, 0], [-0.39, y + 0.15, 0], VINGE, PUTS));
    b.stang([-0.38, y + 0.02, 0], [-0.43, 0.005, 0], 0.005, SPANT, TRA, 5);
    b.klar(fig, -0.75);
  },

  // Huygens nedstigning: sondens nedstigningsdel (1,3 m bred) med plattform ovanpå och utskjutande bommar, hängande i fallskärm över Titan.
  // Delen efter foto av ESA:s modell. Den visar sondens sista del av färden, inte uppskjutningen i Florida. Fallskärmens färg och marken är valda
  'probe-under-chute'(fig) {
    const b = new Bygge(), ALU = 0xb7b5ad, MALU = 0x908e87, FOLIE = 0xc9c5b6, y = 0.24;
    grus(b, 0.46, 0x9c7145, 0x7c5230);
    // Sondkroppen: skålformad botten, lutande ribbad sida och plattform
    b.svarv([[0, 0], [0.09, 0.006], [0.16, 0.03], [0.2, 0.062], [0.215, 0.075]], 0, y, 0, MALU, PLAT, { n: 40, plan: false });
    b.svarv([[0.215, 0.075], [0.222, 0.095], [0.18, 0.18], [0, 0.182]], 0, y, 0, ALU, PLAT, { n: 40, plan: false });
    for (let k = 0; k < 24; k++) { const a = k / 24 * TV; b.stang([Math.sin(a) * 0.224, y + 0.095, Math.cos(a) * 0.224], [Math.sin(a) * 0.183, y + 0.178, Math.cos(a) * 0.183], 0.004, MALU, PLAT, 4); }
    b.lada(0.13, 0.045, 0.095, 0.015, y + 0.182, 0.035, FOLIE, PLAT, 0.006);
    for (const [x, z, h] of [[-0.11, 0.02, 0.06], [0.04, -0.11, 0.05], [0.11, 0.09, 0.025], [0.13, 0.06, 0.025]]) b.stam(0.012, 0.008, h, x, y + 0.182, z, 0x2b2927, PLAT, 8);
    for (const a of [1.1, 2.9, 4.5, 5.9]) {
      const s = Math.sin(a), c = Math.cos(a);
      b.stang([s * 0.2, y + 0.085, c * 0.2], [s * 0.34, y + 0.085, c * 0.34], 0.006, ALU, PLAT, 6);
      b.stang([s * 0.34, y + 0.06, c * 0.34], [s * 0.34, y + 0.11, c * 0.34], 0.005, MALU, PLAT, 6);
    }
    // Fallskärmen och linorna
    const CY = 0.93, CR = 0.33, N = 24;
    const P = (k, t) => { const a = k / N * TV, e = t * PI * 0.47, r = CR * Math.sin(e) * (1 + 0.03 * Math.cos(a * 12) * t); return [Math.sin(a) * r, CY + CR * 0.62 * Math.cos(e), Math.cos(a) * r]; };
    b.fritt(() => { for (let k = 0; k < N; k++) for (let j = 0; j < 7; j++) blad(b, P(k, j / 7), P(k, (j + 1) / 7), P(k + 1, (j + 1) / 7), P(k + 1, j / 7), k % 4 < 2 ? 0xd6cfbd : 0xc0673a, PUTS, 0xb3a58c); });
    for (let k = 0; k < N; k += 2) lina(b, P(k, 1), [0, y + 0.43, 0], 0xcfc6ae);
    for (const a of [0.5, 2.6, 4.7]) lina(b, [0, y + 0.43, 0], [Math.sin(a) * 0.14, y + 0.19, Math.cos(a) * 0.14], 0xcfc6ae);
    b.klar(fig, 0.5);
  },

  // New Horizons: trekantig kropp, 0,76 m tjock, i guldfärgad värmeisolering, en 2,1 m stor parabolantenn på ena flata sidan och en cylinderformad
  // radioisotopgenerator som sticker ut från ett hörn. Efter NASA:s modellbild. Stället är till för figuren och fanns inte i rymden
  'triangle-probe'(fig) {
    const b = new Bygge(), FOL = 0xb98f3a, LJ = 0xd5b25c, VIT = 0xe0ddd2, SVARTA = 0x2b2826;
    b.svarv([[0.17, 0], [0.16, 0.022], [0.03, 0.03], [0.018, 0.24], [0, 0.24]], 0, 0, 0, SVARTA, PLAT, { n: 24, plan: false });
    b.i(0, 0.43, 0, [0.42, -0.95, 0.12], () => {
      // Kroppen: trekant sedd uppifrån, spetsen mot generatorn (-x)
      const T = [[-0.27, 0], [0.19, -0.27], [0.19, 0.27]];
      const h = 0.19, ner = p => [p[0], -h / 2, p[1]], upp = p => [p[0], h / 2, p[1]];
      for (let k = 0; k < 3; k++) { const p = T[k], q = T[(k + 1) % 3]; b.fyr(upp(p), upp(q), ner(q), ner(p), FOL, PLAT); }
      b.tri(upp(T[0]), upp(T[2]), upp(T[1]), LJ, PLAT); b.tri(ner(T[0]), ner(T[1]), ner(T[2]), FOL, PLAT);
      // Veck och lådor i isoleringen
      for (const [x, z, w, d, ht] of [[0.11, 0.13, 0.1, 0.08, 0.04], [0.1, -0.15, 0.08, 0.1, 0.03], [-0.07, 0.04, 0.1, 0.07, 0.025]]) b.lada(w, ht, d, x, -h / 2 - ht, z, LJ, PLAT, 0.012);
      b.lada(0.14, 0.1, 0.012, 0.03, -0.05, 0.19, VIT, PUTS, 0.004);
      for (const [x, z, r] of [[0.19, 0.12, 0.05], [0.19, -0.1, 0.035]]) b.i(x, -0.01, z, [0, 0, -PI / 2], () => { b.svarv([[r, 0], [r, 0.03], [r * 0.7, 0.03], [r * 0.7, 0.008], [0, 0.008]], 0, 0, 0, METALL, PLAT, { n: 16, plan: false }); });
      // Små styrraketer vid hörnen, dammräknarens panel på baksidan och stjärnsensorerna
      for (const [x, z] of [[-0.2, -0.04], [-0.2, 0.04], [0.16, -0.24], [0.16, 0.24]]) for (const yy of [-0.06, 0.06]) b.svarv([[0.012, 0], [0.018, 0.022], [0, 0.022]], x, yy - 0.011, z, METALL, PLAT, { n: 10, plan: false });
      b.lada(0.012, 0.11, 0.18, 0.196, -0.055, 0, 0x6b6862, PLAT, 0.003);
      for (const z of [-0.07, 0.07]) b.stang([0.03, -h / 2, z], [0.03, -h / 2 - 0.07, z * 1.3], 0.02, SVARTA, PLAT, 12);
      // Generatorn: mörk cylinder med kylflänsar på ett fäste vid hörnet
      for (const z of [-0.028, 0.028]) for (const yy of [-0.028, 0.028]) b.stang([-0.24, yy * 1.4, z * 1.4], [-0.33, yy, z], 0.007, METALL, PLAT, 5);
      b.stang([-0.33, 0, 0], [-0.62, 0, 0], 0.043, SVARTA, PLAT, 14);
      for (let k = 0; k < 8; k++) b.i(-0.475, 0, 0, [k / 8 * TV, 0, 0], () => b.lada(0.27, 0.045, 0.005, 0, 0.038, 0, 0x4a4744, PLAT, 0.001));
      // Antennen: halsen, skålen, de tre stagen och matarhornet
      b.svarv([[0.12, 0], [0.085, 0.045], [0.095, 0.07]], 0.04, h / 2, 0, FOL, PLAT, { n: 24, plan: false });
      const oy = h / 2 + 0.07, sk = [[0.09, 0], [0.18, 0.022], [0.26, 0.058], [0.315, 0.1]];
      b.svarv(sk, 0.04, oy, 0, FOL, PLAT, { n: 48, plan: false });
      b.svarv(sk.slice().reverse().map(([r, q]) => [r, q + 0.008]).concat([[0, 0.008]]), 0.04, oy, 0, VIT, PUTS, { n: 48, plan: false });
      b.svarv([[0.315, 0.1], [0.315, 0.108]], 0.04, oy, 0, GULD, PLAT, { n: 48, plan: false });
      for (let k = 0; k < 3; k++) { const a = k / 3 * TV + 0.4; b.stang([0.04 + Math.sin(a) * 0.29, oy + 0.095, Math.cos(a) * 0.29], [0.04, oy + 0.27, 0], 0.006, GULD, PLAT, 5); }
      b.svarv([[0.03, 0], [0.03, 0.04], [0, 0.04]], 0.04, oy + 0.255, 0, METALL, PLAT, { n: 14, plan: false });
      b.stam(0.018, 0.022, 0.07, 0.04, oy + 0.008, 0, VIT, PUTS, 10);
    });
    b.klar(fig, 0.5);
  },

  // Chang'e 4: landaren med åttakantig kropp på fyra ben med fotplattor och två solpaneler, och rovern Yutu-2 med sex hjul, två solpaneler och
  // en mast med kameror. Form efter beskrivningen av Chang'e 3, som Chang'e 4 byggde på. Guldfolien, rampen och måtten är valda
  'moon-lander-rover'(fig) {
    const b = new Bygge(), FOL = 0xc09a46, LJ = 0xd6bd72, PANEL = 0x2d3d5c, RAM = 0xb9b6ad, HJUL = 0x77756f;
    grus(b, 0.6, 0x9b968d, 0x77736b, 34);
    const panel = (p, q, r, s) => { blad(b, p, q, r, s, PANEL, GLAS, RAM); for (const [a, c] of [[p, q], [q, r], [r, s], [s, p]]) b.stang(a, c, 0.005, RAM, PLAT, 4); const m = (a, c) => a.map((v, k) => (v + c[k]) / 2); b.stang(m(p, q), m(s, r), 0.003, RAM, PLAT, 4); };
    // Landaren till vänster och bakåt
    b.i(-0.17, 0, -0.08, 0, () => {
      b.svarv([[0.17, 0], [0.19, 0.02], [0.19, 0.16], [0.16, 0.175], [0, 0.175]], 0, 0.17, 0, FOL, PLAT, { n: 8, plan: true });
      b.svarv([[0.05, 0], [0.085, 0.055]], 0, 0.115, 0, 0x55524c, PLAT, { n: 16, plan: false }); // bromsmotorn
      for (const a of [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4]) {
        const s = Math.sin(a), c = Math.cos(a), fot = [s * 0.33, 0.012, c * 0.33];
        b.stang([s * 0.18, 0.31, c * 0.18], fot, 0.011, RAM, PLAT, 7);
        for (const d of [-0.5, 0.5]) b.stang([Math.sin(a + d) * 0.165, 0.185, Math.cos(a + d) * 0.165], [s * 0.292, 0.07, c * 0.292], 0.0065, RAM, PLAT, 5);
        b.svarv([[0.045, 0], [0.028, 0.018], [0, 0.018]], fot[0], 0, fot[2], LJ, PLAT, { n: 14, plan: false });
      }
      for (const s of [-1, 1]) { b.stang([s * 0.18, 0.34, 0], [s * 0.23, 0.355, 0], 0.008, RAM, PLAT, 5); panel([s * 0.23, 0.355, 0.11], [s * 0.41, 0.42, 0.11], [s * 0.41, 0.42, -0.11], [s * 0.23, 0.355, -0.11]); }
      b.lada(0.09, 0.045, 0.08, -0.05, 0.345, -0.03, LJ, PLAT, 0.008);
      b.stam(0.006, 0.006, 0.1, 0.07, 0.345, 0.05, RAM, PLAT, 6); b.lada(0.032, 0.028, 0.032, 0.07, 0.445, 0.05, 0x3a3935, PLAT, 0.004);
      // Rampen mot rovern
      for (const z of [-0.028, 0.028]) b.stang([0.17, 0.185, 0.05 + z], [0.36, 0.01, 0.17 + z], 0.008, RAM, PLAT, 5);
      for (let k = 1; k < 6; k++) b.stang([0.17 + 0.19 * k / 6, 0.185 - 0.175 * k / 6, 0.022 + 0.12 * k / 6], [0.17 + 0.19 * k / 6, 0.185 - 0.175 * k / 6, 0.078 + 0.12 * k / 6], 0.004, RAM, PLAT, 4);
    });
    // Rovern framför till höger: sex hjul, kropp, paneler och mast
    b.i(0.27, 0, 0.2, -0.35, () => {
      for (const s of [-1, 1]) {
        for (const x of [-0.115, 0, 0.115]) b.i(x, 0.048, s * 0.1, [PI / 2, 0, 0], () => { b.svarv([[0.03, -0.022], [0.048, -0.018], [0.048, 0.018], [0.03, 0.022], [0, 0.022]], 0, 0, 0, HJUL, PLAT, { n: 16, plan: false }); b.svarv([[0.016, -0.027], [0.016, 0.027], [0, 0.027]], 0, 0, 0, RAM, PLAT, { n: 10, plan: false }); });
        b.stang([-0.115, 0.055, s * 0.072], [0, 0.095, s * 0.072], 0.007, RAM, PLAT, 5); b.stang([0, 0.095, s * 0.072], [0.115, 0.055, s * 0.072], 0.007, RAM, PLAT, 5);
        panel([-0.12, 0.17, s * 0.075], [0.09, 0.17, s * 0.075], [0.09, 0.2, s * 0.235], [-0.12, 0.2, s * 0.235]);
      }
      b.lada(0.23, 0.075, 0.13, 0, 0.09, 0, FOL, PLAT, 0.012);
      b.stam(0.009, 0.007, 0.2, 0.07, 0.165, 0, RAM, PLAT, 8);
      b.lada(0.035, 0.032, 0.09, 0.07, 0.36, 0, LJ, PLAT, 0.006);
      for (const z of [-0.026, 0.026]) b.i(0.09, 0.376, z, [0, 0, -PI / 2], () => b.svarv([[0.011, 0], [0.011, 0.012], [0, 0.012]], 0, 0, 0, MORK, GLAS, { n: 10, plan: false }));
      b.stang([-0.07, 0.165, 0], [-0.09, 0.28, 0], 0.004, RAM, PLAT, 5);
      b.i(-0.09, 0.28, 0, [0, 0, 0.5], () => b.svarv([[0.005, 0], [0.04, 0.016]], 0, 0, 0, VITT, PUTS, { n: 16, plan: false }));
    });
    b.klar(fig, 0.5);
  },
};
