// 3D-figurerna i dinosaurieturerna (#4709, #4732, bara ?prova=jorden): en dinosaurie på fyndplatsen i det steg som visas.
// Formerna är egna, skulpterade i kod (js/jordens-skulptur.js) med bilderna i images/jordens/ som förlaga: illustrationer, inga
// vetenskapliga rekonstruktioner. Färgerna är en tolkning och figurerna är inte skalenliga mot varandra (alla är ungefär lika långa på
// skärmen). Turfilen väljer form och plats (steps[].figures); inga fakta står här.
// Figuren står med fötterna på ytan och lutar som marken gör. Turen vänder klotet så att fyndplatsen ligger en bit ovanför mitten
// (vyLutning), så att djuret ses snett från sidan och inte uppifrån (#4719). Formen "asteroid" är nedslaget (js/jordens-nedslag.js).
// Figuren tonar upp och vrider sig till profil en gång. Lugnt läge och prefers-reduced-motion: den står direkt.
import { THREE, R, latLonToVec3 } from './globe.js';
import { createNedslag } from './jordens-nedslag.js';
import { kedja, kropp, skulptera, traff, brus, bland, mjuk } from './jordens-skulptur.js';

const RISE_MS = 1600;
const ANDEL = 0.8;             // figurens längd som andel av klotets radie på skärmen
const MIN_PX = 80, MAX_PX = 260;
const PROFIL = 1.2;            // vridningen (radianer) från "nosen mot betraktaren" till nästan profil
const LUTNING = 18;            // så många grader söder om fyndplatsen vänds klotet mot betraktaren
const NEDSLAG = 'asteroid';

const hex = h => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const KLO = hex(0x2a2520), HORN = hex(0xb9a888), MUN = hex(0x6b2f2a);

/* ---- Skelettet: kedjor för rygg, ben, armar och tår ---- */

/** Kedja i mittplanet: punkter [z, y, radie, bredd]. */
const mitt = (p, o) => kedja(p.map(([z, y, r, w]) => [0, y, z, r, w]), o);

/** Bakben på fågelvis: höft, knä, hälled och fot [z, y], tre tår med klor. r: lårets radie; s: sidan (-1, 1); x: avstånd från mitten. */
function ben(s, x, hoft, kna, hal, fot, r, { ta = r * 0.95, smal = 0.3 } = {}) {
  const P = ([z, y], ut, rad, w = 1) => [s * (x + ut), y, z, rad, w], m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const tr = Math.max(0.0085, r * 0.17);
  return [
    kedja([P(hoft, -0.012, r, 0.62), P(m(hoft, kna, 0.5), 0.004, r * 0.86, 0.72), P(kna, 0.008, r * 0.52)], { k: 0.03, del: 'ben' }),
    kedja([P(kna, 0.008, r * 0.5), P([m(kna, hal, 0.35)[0] - r * 0.12, m(kna, hal, 0.35)[1]], 0.006, r * 0.5), P(hal, 0.002, r * smal)], { k: 0.015, del: 'ben' }),
    kedja([P(hal, 0.002, r * smal), P([fot[0], fot[1] + tr * 1.5], 0.002, r * smal * 0.92)], { k: 0.012, del: 'fot' }),
    ...[-0.5, 0, 0.5].map(v => kedja([P([fot[0], tr * 1.4], 0.002, tr * 1.25), P([fot[0] + ta * 0.6, tr * 1.15], 0.002 + Math.sin(v) * ta * 0.6, tr), P([fot[0] + ta * (1.12 - Math.abs(v) * 0.3), tr * 0.7], 0.002 + Math.sin(v) * ta * 1.15, tr * 0.5)], { k: 0.006, del: 'fot' })),
  ];
}
/** Pelarben med bred fotdyna: skuldra eller höft, knä, vrist [z, y]. */
function pelare(s, x, over, kna, vrist, r, { smal = 0.5, fram = 0.012 } = {}) {
  const P = ([z, y], ut, rad, w = 1) => [s * (x + ut), y, z, rad, w];
  return [
    kedja([P(over, -0.012, r, 0.65), P([(over[0] + kna[0]) / 2, (over[1] + kna[1]) / 2], 0.002, r * 0.88, 0.75), P(kna, 0.004, r * 0.62)], { k: 0.035, del: 'ben' }),
    kedja([P(kna, 0.004, r * 0.62), P(vrist, 0.002, r * smal), P([vrist[0] + fram, r * 0.3], 0.002, r * (smal + 0.07))], { k: 0.015, del: 'fot' }),
    ...[-0.7, 0, 0.7].map(v => kedja([[s * (x + 0.002) + Math.sin(v) * r * 0.4, r * 0.24, vrist[0] + fram + r * 0.25, r * 0.24, 1], [s * (x + 0.002) + Math.sin(v) * r * 0.55, r * 0.17, vrist[0] + fram + Math.cos(v) * r * 0.62, r * 0.17, 1]], { k: 0.006, del: 'ta' })),
  ];
}
/** Arm med hand: skuldra, armbåge, handled [z, y] och fingrar. */
function arm(s, x, axel, bage, hand, r, { fingrar = 3, langd = r * 2.2 } = {}) {
  const P = ([z, y], ut, rad) => [s * (x + ut), y, z, rad, 1], dz = hand[0] - bage[0], dy = hand[1] - bage[1], l = Math.hypot(dz, dy) || 1;
  const f = Math.max(0.0055, r * 0.3);
  return [
    kedja([P(axel, 0, r), P(bage, 0.012, r * 0.66)], { k: 0.022, del: 'arm' }),
    kedja([P(bage, 0.012, r * 0.66), P(hand, 0.004, r * 0.46)], { k: 0.012, del: 'arm' }),
    ...Array.from({ length: fingrar }, (_, i) => {
      const v = fingrar > 1 ? i / (fingrar - 1) - 0.5 : 0;
      return kedja([P(hand, 0.004, f * 1.2), P([hand[0] + (dz / l) * langd * 0.6 + v * 0.01, hand[1] + (dy / l) * langd * 0.6], 0.004 + v * r * 1.3, f), P([hand[0] + (dz / l) * langd, hand[1] + (dy / l) * langd - 0.004], 0.004 + v * r * 1.7, f * 0.55)], { k: 0.005, del: 'hand' });
    }),
  ];
}
const par = f => [...f(-1), ...f(1)];

/* ---- Huden ---- */

/** Hud: mörkare rygg, ljusare buk, fläckigt brus och ett mönster({ x, y, z, ny, n }) som ger [färg, andel]. */
function hud({ rygg, sida, buk, monster = null, fot = null, extra = null }) {
  const [cr, cs, cb] = [rygg, sida, buk].map(hex), cf = fot == null ? null : hex(fot);
  return q => {
    const n = brus(q.x * 22, q.y * 22, q.z * 22), fin = brus(q.x * 120, q.y * 120, q.z * 120);
    let c = bland(cb, cs, mjuk(-0.75, 0.15, q.ny + (n - 0.5) * 0.5));
    c = bland(c, cr, mjuk(0.1, 0.95, q.ny + (n - 0.5) * 0.6));
    const m = monster?.({ ...q, n });
    if (m) c = bland(c, hex(m[0]), m[1]);
    if (cf && (q.del === 'fot' || q.del === 'ta')) c = bland(c, cf, 0.6);
    if (q.del === 'ta') c = bland(c, HORN, 0.45);
    if (q.del === 'horn') c = bland(HORN, hex(0x5d5140), n * 0.8);
    if (q.del === 'gap') c = MUN;
    c = extra?.(q, c) ?? c;
    return c.map(v => v * (0.8 + 0.22 * fin + 0.16 * n));
  };
}
/** Tvärränder längs kroppen, brutna av brus. */
const rander = (farg, tathet, styrka, fran = -0.2) => q => [farg, styrka * mjuk(0.15, 0.55, Math.sin(q.z * tathet + q.n * 3.2 + q.y * 6)) * mjuk(fran, fran + 0.6, q.ny) * (q.del === 'fot' ? 0 : 1)];
const flackar = (farg, tathet, styrka, grans = 0.62) => q => [farg, styrka * mjuk(grans - 0.02, grans + 0.07, 0.62 * brus(q.x * tathet * 1.7 + 9, q.y * tathet * 1.7, q.z * tathet * 1.7) + 0.38 * brus(q.x * tathet * 4, q.y * tathet * 4 + 5, q.z * tathet * 4)) * mjuk(-0.5, 0.2, q.ny)];

/* ---- Tillbehören: ögon, klor, tänder, plåtar och fjädrar som egna trianglar ---- */

class Bitar {
  constructor() { this.pos = []; this.farg = []; }
  tri(a, b, c, fa, fb = fa, fc = fa) { this.pos.push(...a, ...b, ...c); for (const f of [fa, fb, fc]) this.farg.push(...f.map(v => Math.max(0, Math.min(1, v)) ** 2.2)); }
  /** En yta ur p(u, v) och färg(u, v), u och v 0–1. */
  yta(nu, nv, p, f) {
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a / nu, b / nv]), P = q.map(a => p(...a)), F = q.map(a => f(...a));
      this.tri(P[0], P[1], P[2], F[0], F[1], F[2]); this.tri(P[0], P[2], P[3], F[0], F[2], F[3]);
    }
  }
  /** En smal tagg (tand, klo, borst) från a till b. */
  tagg(a, b, r, f, f2 = f) {
    const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(), u = new THREE.Vector3(0, 1, 0).cross(d);
    if (u.lengthSq() < 0.01) u.set(1, 0, 0);
    u.normalize(); const w = d.clone().cross(u);
    const ring = Array.from({ length: 6 }, (_, i) => { const v = i / 6 * Math.PI * 2; return a.map((q, k) => q + (u.getComponent(k) * Math.cos(v) + w.getComponent(k) * Math.sin(v)) * r); });
    for (let i = 0; i < 6; i++) this.tri(ring[i], ring[(i + 1) % 6], b, f, f, f2);
  }
  /** En fjäder: smalt blad från a i riktningen d (längden ingår), bredden längs w; mörk kant och ljusare mitt på båda sidor. */
  fjader(a, d, w, b, mork, ljus) {
    const A = new THREE.Vector3(...a), D = new THREE.Vector3(...d), W = new THREE.Vector3(...w).normalize(), N = D.clone().cross(W).normalize();
    const P = (t, s, n) => A.clone().addScaledVector(D, t).addScaledVector(W, s * b).addScaledVector(N, n).toArray();
    const blad = (k, n, f, g) => {
      const kant = [[0, 0.25], [0.3, 0.8], [0.7, 1], [0.92, 0.6], [1, 0]].map(([t, s]) => [k < 1 ? 0.06 + t * 0.86 : t, s * k]);
      for (let i = 0; i < 4; i++) {
        const [t0, s0] = kant[i], [t1, s1] = kant[i + 1];
        this.tri(P(t0, -s0, n), P(t1, -s1, n), P(t1, s1, n), f, g, g); this.tri(P(t0, -s0, n), P(t1, s1, n), P(t0, s0, n), f, g, f);
      }
    };
    blad(1, 0, mork, mork);
    if (ljus) { blad(0.62, 0.0025, bland(ljus, mork, 0.45), ljus); blad(0.62, -0.0025, bland(ljus, mork, 0.45), ljus); }
  }
  geometri() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.farg, 3));
    g.computeVertexNormals();
    return g;
  }
}

/** Ögon som sitter i huden vid [z, y]: mörk pupill, färgad iris och en brynkant. */
function ogon(b, f, z, y, r, iris = 0x9a6a24) {
  for (const s of [-1, 1]) {
    const c = traff(f, [0, y, z], [s, 0, 0]), I = hex(iris);
    const p = (u, v) => { const a = u * Math.PI * 2, h = v * Math.PI * 0.5; return [c[0] + s * (Math.cos(h) * r * 0.75 - r * 0.3), c[1] + Math.sin(a) * Math.sin(h) * r, c[2] + Math.cos(a) * Math.sin(h) * r]; };
    b.yta(12, 5, p, (u, v) => (v < 0.35 ? [0.02, 0.02, 0.02] : v < 0.75 ? I : [0.06, 0.05, 0.04]));
    b.tagg([c[0] + s * r * 0.45, c[1] + r * 0.5, c[2] - r * 0.3], [c[0] + s * r * 0.5, c[1] + r * 0.4, c[2] - r * 0.65], r * 0.18, [0.95, 0.95, 0.9]); // ljusglimt
  }
}
/** Klor på tårna till ben() med samma mått. */
function klor(b, s, x, fot, r, ta = r * 0.95) {
  const tr = Math.max(0.0085, r * 0.17);
  for (const v of [-0.5, 0, 0.5]) {
    const cx = s * (x + 0.002 + Math.sin(v) * ta * 1.12), cz = fot[0] + ta * (1.08 - Math.abs(v) * 0.3);
    b.tagg([cx, tr * 0.8, cz], [cx + s * Math.sin(v) * tr * 1.6, tr * 0.1, cz + tr * 2.4], tr * 0.5, KLO);
  }
}
/** Tänder längs en käke: från [z, y] till [z, y], ned eller upp (v). */
function tander(b, f, fran, till, n, h, v) {
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const t = i / (n - 1), z = fran[0] + (till[0] - fran[0]) * t, y = fran[1] + (till[1] - fran[1]) * t;
    if (f(0, y, z) >= 0) continue;
    const c = traff(f, [0, y, z], [s, 0, 0], 0.08), l = h * (0.6 + 0.4 * Math.sin(i * 2.3) ** 2);
    b.tagg([c[0] - s * 0.003, y, z], [c[0] - s * 0.004, y + v * l, z - 0.002], h * 0.28, [0.88, 0.83, 0.7]);
  }
}
/** Ett rygghorn eller en plåt: ett linsformat blad på [x, y, z] med höjden h och bredden w, lutat utåt och bakåt. */
function plat(b, [x, y, z], h, w, lut, bak, f) {
  const form = u => (Math.sin(Math.PI * Math.min(1, u * 0.62 + 0.3)) ** 0.8) * (1 - u ** 5) ** 0.7;
  for (const s of [-1, 1]) b.yta(10, 8, (u, v) => {
    const q = v * 2 - 1, br = form(u) * w * q, tj = s * h * 0.05 * (1 - q * q) * (1 - u * 0.7) + 0.0004 * s;
    return [x + lut * u * h + tj, y + u * h, z + br - bak * u * h];
  }, (u, v) => f(u, v * 2 - 1, z));
}
/** Dun: små fjädrar utspridda över huden, strukna bakåt och nedåt. */
function dun(b, m, antal, langd, valj) {
  const n = m.pos.length / 3;
  for (let i = 0; i < antal; i++) {
    const k = Math.floor(((i * 0.61803398875) % 1) * n) * 3, p = m.pos.slice(k, k + 3), N = m.norm.slice(k, k + 3), c = valj(p, N);
    if (!c) continue;
    const v = [0, -0.35, -1], d = v[0] * N[0] + v[1] * N[1] + v[2] * N[2], T = v.map((q, a) => q - d * N[a]), l = Math.hypot(...T) || 1;
    const D = T.map((q, a) => (q / l * 0.96 + N[a] * 0.22) * langd), W = [D[1] * N[2] - D[2] * N[1], D[2] * N[0] - D[0] * N[2], D[0] * N[1] - D[1] * N[0]];
    b.fjader(p, D, W, langd * 0.2, c, null);
  }
}

/* ---- Formerna: +y är upp, +z är nosen, fötterna står i y = 0 och längden är ungefär 1 ---- */

const FORM = {
  tyrannosaurus: () => {
    const L = [[[0, 0.32], [0.07, 0.195], [-0.005, 0.1], [0.045, 0]], [[-0.01, 0.32], [0.045, 0.19], [-0.065, 0.105], [-0.04, 0]]];
    return {
      kedjor: [
        mitt([[-0.5, 0.375, 0.003], [-0.4, 0.352, 0.013], [-0.28, 0.342, 0.027, 0.8], [-0.16, 0.342, 0.045, 0.75], [-0.04, 0.342, 0.07, 0.72], [0.06, 0.332, 0.083, 0.78], [0.15, 0.345, 0.076, 0.78], [0.21, 0.388, 0.053, 0.8], [0.265, 0.436, 0.043, 0.85]]),
        mitt([[0.262, 0.455, 0.036, 1], [0.305, 0.463, 0.04, 1.02], [0.35, 0.459, 0.034, 0.78], [0.4, 0.45, 0.029, 0.68], [0.44, 0.44, 0.022, 0.72]], { k: 0.012, del: 'huvud' }),
        mitt([[0.275, 0.428, 0.028, 0.95], [0.325, 0.4, 0.02, 0.95], [0.38, 0.381, 0.0145, 0.95], [0.42, 0.374, 0.012, 1]], { k: 0.008, del: 'kake' }),
        ...par(s => ben(s, 0.05, ...L[s < 0 ? 0 : 1], 0.066, { ta: 0.052 })),
        ...par(s => arm(s, 0.05, [0.175, 0.315], [0.165, 0.272], [0.195, 0.255], 0.014, { fingrar: 2, langd: 0.02 })),
      ],
      hud: hud({ rygg: 0x4a3a2c, sida: 0x79624a, buk: 0xb9a988, monster: rander(0x33271d, 62, 0.5), extra: (q, c) => (q.z > 0.31 && ((q.del === 'huvud' && q.ny < -0.72) || (q.del === 'kake' && q.ny > 0.6)) ? MUN : null) }),
      bitar: (b, f) => {
        ogon(b, f, 0.318, 0.476, 0.0085, 0xb07a20);
        for (const [i, s] of [[0, -1], [1, 1]]) klor(b, s, 0.05, L[i][3], 0.066, 0.052);
        tander(b, f, [0.34, 0.433], [0.44, 0.424], 11, 0.018, -1); tander(b, f, [0.345, 0.404], [0.42, 0.382], 9, 0.011, 1);
      },
    };
  },
  herrerasaurus: () => {
    const L = [[[0.01, 0.3], [0.08, 0.2], [0.005, 0.11], [0.05, 0]], [[0, 0.3], [0.05, 0.195], [-0.07, 0.12], [-0.05, 0]]];
    return {
      kedjor: [
        mitt([[-0.5, 0.4, 0.003], [-0.42, 0.36, 0.01], [-0.3, 0.33, 0.019], [-0.16, 0.32, 0.033, 0.8], [-0.02, 0.322, 0.052, 0.75], [0.08, 0.32, 0.057, 0.75], [0.16, 0.34, 0.05, 0.78], [0.215, 0.39, 0.032, 0.85], [0.255, 0.45, 0.026], [0.295, 0.488, 0.024]]),
        mitt([[0.29, 0.497, 0.025, 0.85], [0.33, 0.502, 0.024, 0.75], [0.38, 0.492, 0.017, 0.7], [0.425, 0.481, 0.011, 0.75]], { k: 0.012, del: 'huvud' }),
        mitt([[0.3, 0.478, 0.016, 0.9], [0.36, 0.468, 0.009, 0.95], [0.415, 0.464, 0.006, 1]], { k: 0.008, del: 'kake' }),
        ...par(s => ben(s, 0.036, ...L[s < 0 ? 0 : 1], 0.046, { ta: 0.045 })),
        ...par(s => arm(s, 0.034, [0.18, 0.315], [0.165, 0.25], [0.215, 0.215], 0.016, { langd: 0.036 })),
      ],
      hud: hud({ rygg: 0x8f7038, sida: 0xa99a7c, buk: 0xd6cdb6, monster: q => (q.z > -0.12 && q.z < 0.2 ? rander(0x2e261c, 85, 0.85, 0)(q) : flackar(0x3a3024, 46, 0.8)(q)), fot: 0x9a8e78 }),
      bitar: (b, f) => { ogon(b, f, 0.332, 0.51, 0.0075, 0xa04a1c); for (const [i, s] of [[0, -1], [1, 1]]) klor(b, s, 0.036, L[i][3], 0.046, 0.045); },
    };
  },
  plateosaurus: () => {
    const L = [[[-0.04, 0.27], [0.03, 0.18], [-0.05, 0.095], [-0.005, 0]], [[-0.05, 0.27], [0.005, 0.175], [-0.11, 0.1], [-0.085, 0]]];
    return {
      kedjor: [
        mitt([[-0.5, 0.2, 0.004], [-0.4, 0.21, 0.014], [-0.28, 0.24, 0.03], [-0.15, 0.275, 0.056, 0.8], [-0.03, 0.29, 0.082, 0.8], [0.07, 0.3, 0.078, 0.8], [0.15, 0.34, 0.05, 0.82], [0.21, 0.42, 0.03], [0.26, 0.51, 0.023], [0.31, 0.585, 0.02], [0.35, 0.612, 0.019]]),
        mitt([[0.345, 0.614, 0.02, 0.85], [0.385, 0.61, 0.018, 0.75], [0.425, 0.594, 0.011, 0.75]], { k: 0.012, del: 'huvud' }),
        mitt([[0.355, 0.602, 0.014, 0.8], [0.415, 0.581, 0.007, 0.9]], { k: 0.008, del: 'kake' }),
        ...par(s => ben(s, 0.05, ...L[s < 0 ? 0 : 1], 0.056, { ta: 0.045, smal: 0.36 })),
        ...par(s => arm(s, 0.048, [0.13, 0.28], [0.1, 0.205], [0.15, 0.155], 0.023, { langd: 0.034 })),
      ],
      hud: hud({ rygg: 0x4c4a34, sida: 0x787254, buk: 0xb7ad8a, monster: flackar(0x3b3a26, 30, 0.55, 0.56) }),
      bitar: (b, f) => { ogon(b, f, 0.378, 0.619, 0.007); for (const [i, s] of [[0, -1], [1, 1]]) klor(b, s, 0.05, L[i][3], 0.056, 0.045); },
    };
  },
  mamenchisaurus: () => ({
    kedjor: [
      mitt([[-0.5, 0.165, 0.002], [-0.42, 0.165, 0.008], [-0.32, 0.195, 0.02], [-0.22, 0.24, 0.04, 0.85], [-0.12, 0.262, 0.07, 0.82], [-0.03, 0.262, 0.077, 0.82], [0.04, 0.29, 0.058, 0.82], [0.1, 0.355, 0.034, 0.9], [0.18, 0.46, 0.022], [0.28, 0.585, 0.0165], [0.38, 0.7, 0.0135], [0.42, 0.735, 0.0125]]),
      mitt([[0.415, 0.74, 0.0135, 0.9], [0.44, 0.742, 0.014, 0.85], [0.468, 0.728, 0.0095, 0.85]], { k: 0.008, del: 'huvud' }),
      ...pelare(-1, 0.04, [-0.13, 0.24], [-0.095, 0.14], [-0.11, 0.055], 0.044), ...pelare(1, 0.04, [-0.13, 0.24], [-0.135, 0.14], [-0.165, 0.055], 0.044),
      ...pelare(-1, 0.042, [0.02, 0.25], [0.0, 0.145], [0.005, 0.05], 0.038), ...pelare(1, 0.042, [0.02, 0.25], [0.035, 0.145], [0.055, 0.055], 0.038),
    ],
    hud: hud({ rygg: 0x3f403e, sida: 0x6a6660, buk: 0x9b9384, monster: flackar(0x383836, 26, 0.45, 0.55) }),
    bitar: (b, f) => {
      ogon(b, f, 0.443, 0.747, 0.005, 0x5a4020);
      for (let i = 0; i < 46; i++) { const z = -0.42 + i * 0.0183, c = topp(f, z); if (c) b.tagg(c, [0, c[1] + 0.009, z - 0.005], 0.004, hex(0x4b4842)); } // låga taggar längs ryggen
    },
  }),
  stegosaurus: () => ({
    kedjor: [
      mitt([[-0.47, 0.262, 0.009], [-0.4, 0.262, 0.02], [-0.3, 0.278, 0.037], [-0.2, 0.305, 0.062, 0.8], [-0.1, 0.322, 0.097, 0.72], [0, 0.302, 0.114, 0.74], [0.1, 0.262, 0.094, 0.76], [0.17, 0.222, 0.062, 0.82], [0.24, 0.2, 0.04], [0.32, 0.205, 0.027], [0.365, 0.205, 0.022]]),
      mitt([[0.36, 0.205, 0.0225, 0.85], [0.4, 0.198, 0.021, 0.75], [0.44, 0.182, 0.013, 0.7], [0.46, 0.172, 0.008, 0.8]], { k: 0.01, del: 'huvud' }),
      ...pelare(-1, 0.055, [-0.08, 0.28], [-0.03, 0.18], [-0.065, 0.06], 0.058, { smal: 0.42 }), ...pelare(1, 0.055, [-0.08, 0.28], [-0.065, 0.18], [-0.125, 0.065], 0.058, { smal: 0.42 }),
      ...pelare(-1, 0.052, [0.13, 0.2], [0.1, 0.125], [0.115, 0.045], 0.043), ...pelare(1, 0.052, [0.13, 0.2], [0.125, 0.12], [0.165, 0.045], 0.043),
    ],
    hud: hud({ rygg: 0x4a4038, sida: 0x665a4e, buk: 0x8d7f6c, monster: q => rander(0x7d5a3c, 48, 0.5, 0.1)(q) }),
    bitar: (b, f) => {
      ogon(b, f, 0.398, 0.206, 0.006);
      const kant = hex(0x2b2521), inre = hex(0x8a5635), gra = hex(0x4c443d);
      const f1 = (u, v, z) => { const n = brus(u * 9 + z * 40, v * 5, z * 90); return bland(bland(kant, gra, n), inre, mjuk(0.35, 0.7, n) * mjuk(1, 0.5, Math.abs(v)) * mjuk(1.05, 0.55, u)); };
      [[0.3, 0.032], [0.25, 0.042], [0.195, 0.058], [0.135, 0.078], [0.07, 0.105], [0, 0.135], [-0.075, 0.15], [-0.15, 0.125], [-0.22, 0.095], [-0.28, 0.072], [-0.335, 0.052], [-0.385, 0.036]].forEach(([z, h], i) => {
        const s = i % 2 ? 1 : -1, c = topp(f, z, s * 0.016);
        if (c) plat(b, [c[0], c[1] - h * 0.12, c[2]], h * 1.12, h * 0.42, s * 0.16, 0.22, f1);
      });
      for (const z of [-0.455, -0.415]) for (const s of [-1, 1]) b.tagg([s * 0.006, 0.268, z], [s * 0.075, 0.325, z - 0.075], 0.0085, hex(0x54493c), hex(0xb7a684)); // svanstaggarna
    },
  }),
  triceratops: () => ({
    kedjor: [
      mitt([[-0.5, 0.115, 0.004], [-0.42, 0.155, 0.018], [-0.33, 0.215, 0.04], [-0.23, 0.265, 0.075, 0.85], [-0.11, 0.285, 0.104, 0.84], [0.02, 0.28, 0.112, 0.84], [0.11, 0.268, 0.095, 0.85], [0.18, 0.262, 0.068, 0.9], [0.23, 0.262, 0.055]]),
      mitt([[0.235, 0.268, 0.055, 1], [0.3, 0.255, 0.05, 0.92], [0.36, 0.225, 0.037, 0.72], [0.41, 0.195, 0.026, 0.55], [0.445, 0.168, 0.012, 0.5]], { k: 0.015, del: 'huvud' }),
      mitt([[0.27, 0.215, 0.034, 0.95], [0.34, 0.185, 0.023, 0.8], [0.41, 0.165, 0.011, 0.6]], { k: 0.01, del: 'kake' }),
      ...par(s => [
        kedja([[s * 0.03, 0.285, 0.32, 0.019], [s * 0.044, 0.345, 0.365, 0.014], [s * 0.056, 0.395, 0.43, 0.008], [s * 0.058, 0.41, 0.49, 0.002]], { k: 0.012, del: 'horn' }),
        kedja([[s * 0.045, 0.225, 0.285, 0.022], [s * 0.078, 0.19, 0.27, 0.007]], { k: 0.014, del: 'huvud' }),
      ]),
      mitt([[0.395, 0.215, 0.016], [0.41, 0.245, 0.01], [0.425, 0.268, 0.003]], { k: 0.01, del: 'horn' }),
      ...pelare(-1, 0.07, [-0.15, 0.25], [-0.1, 0.165], [-0.13, 0.06], 0.062), ...pelare(1, 0.07, [-0.15, 0.25], [-0.135, 0.16], [-0.19, 0.065], 0.062),
      ...pelare(-1, 0.072, [0.13, 0.22], [0.1, 0.14], [0.115, 0.05], 0.05), ...pelare(1, 0.072, [0.13, 0.22], [0.14, 0.14], [0.17, 0.05], 0.05),
    ],
    hud: hud({ rygg: 0x4b4437, sida: 0x776b57, buk: 0xa7987b, monster: flackar(0x3d372c, 24, 0.55, 0.55), extra: (q, c) => (q.z > 0.415 && q.del !== 'horn' ? bland(c, HORN, 0.55) : null) }),
    bitar: (b, f) => {
      ogon(b, f, 0.322, 0.262, 0.0075);
      // Kragen: en böjd sköld bakom huvudet, med små uddar runt kanten
      const p = s => (u, v) => {
        const a = (v * 2 - 1) * 1.95, r = 0.03 + u * (0.15 + 0.012 * Math.cos(a) + 0.008 * u * Math.abs(Math.sin(a * 5.5))), djup = 0.045 * u * u - 0.02 * Math.sin(a) ** 2 * u;
        return [Math.sin(a) * r * 1.02, 0.268 + Math.cos(a) * r * 0.86 + s * 0.004, 0.262 - Math.cos(a) * r * 0.5 - djup + s * 0.005 * (1 - u * 0.6)];
      };
      const fk = (u, v) => { const n = brus(u * 7, v * 22, 3), k = Math.abs(Math.sin(v * 20)); return bland(bland(hex(0x5d5040), hex(0x8d6a47), mjuk(0.35, 0.8, u) * (0.4 + 0.6 * k)), hex(0x352c22), 0.5 * n + 0.35 * mjuk(0.88, 1, u)); };
      for (const s of [-1, 1]) b.yta(12, 60, p(s), fk);
      for (let i = 1; i < 14; i++) { const q = p(0)(0.97, i / 14), m = [0, 0.268, 0.262]; b.tagg(q, q.map((c, k) => c + (c - m[k]) * 0.13), 0.011, hex(0x6d5c47), HORN); }
    },
  }),
  psittacosaurus: () => {
    const L = [[[-0.02, 0.255], [0.055, 0.165], [-0.025, 0.09], [0.015, 0]], [[-0.03, 0.255], [0.025, 0.16], [-0.09, 0.095], [-0.065, 0]]];
    return {
      kedjor: [
        mitt([[-0.5, 0.2, 0.003], [-0.4, 0.2, 0.014], [-0.28, 0.222, 0.031], [-0.15, 0.255, 0.056, 0.8], [-0.02, 0.275, 0.08, 0.82], [0.09, 0.285, 0.077, 0.82], [0.17, 0.32, 0.055, 0.85], [0.235, 0.375, 0.038], [0.275, 0.405, 0.036]]),
        mitt([[0.275, 0.415, 0.041, 1.05], [0.325, 0.418, 0.042, 1], [0.365, 0.405, 0.032, 0.75], [0.39, 0.388, 0.018, 0.65]], { k: 0.015, del: 'huvud' }),
        mitt([[0.29, 0.385, 0.026, 1], [0.35, 0.375, 0.02, 0.8], [0.38, 0.37, 0.01, 0.8]], { k: 0.01, del: 'kake' }),
        ...par(s => [kedja([[s * 0.036, 0.4, 0.315, 0.016], [s * 0.066, 0.388, 0.3, 0.006]], { k: 0.012, del: 'huvud' })]), // kindhornen
        ...par(s => ben(s, 0.05, ...L[s < 0 ? 0 : 1], 0.057, { ta: 0.045 })),
        ...par(s => arm(s, 0.046, [0.155, 0.275], [0.135, 0.205], [0.185, 0.17], 0.02, { langd: 0.03 })),
      ],
      hud: hud({ rygg: 0x43482f, sida: 0x6b6b55, buk: 0xa39c85, monster: flackar(0x35402a, 34, 0.65, 0.54), extra: (q, c) => (q.z > 0.375 ? bland(c, hex(0x39352a), 0.7) : null) }),
      bitar: (b, f) => {
        ogon(b, f, 0.33, 0.43, 0.0095, 0x8a5a20);
        for (const [i, s] of [[0, -1], [1, 1]]) klor(b, s, 0.05, L[i][3], 0.057, 0.045);
        for (let i = 0; i < 110; i++) { // borsten på svansen
          const z = -0.15 - (i / 110) * 0.24, c = topp(f, z); if (!c) continue;
          const w = Math.sin(i * 12.9) * 0.5, h = (0.15 + 0.03 * Math.sin(i * 7.3)) * (1 - 0.35 * i / 110), g = bland(hex(0x55602f), hex(0x938f52), (Math.sin(i * 3.7) + 1) / 2);
          const p = t => [w * 0.07 * t * t, c[1] - 0.004 + h * (1.15 * t - 0.3 * t * t), z - h * (0.3 * t + 0.62 * t * t)];
          for (let j = 0; j < 7; j++) for (const [d, e] of [[0, 1], [1, 0]]) { // en böjd borst, smalare mot spetsen
            const t0 = j / 7, t1 = (j + 1) / 7, r0 = 0.0024 * (1 - t0 * 0.85), r1 = 0.0024 * (1 - t1 * 0.85), A = p(t0), B = p(t1), m = (q, k) => [q[0] + k * d, q[1], q[2] + k * e];
            b.tri(m(A, -r0), m(B, -r1), m(B, r1), g); b.tri(m(A, -r0), m(B, r1), m(A, r0), g);
          }
        }
      },
    };
  },
  muttaburrasaurus: () => {
    const L = [[[-0.03, 0.28], [0.045, 0.18], [-0.035, 0.09], [0.01, 0]], [[-0.04, 0.28], [0.015, 0.175], [-0.1, 0.095], [-0.075, 0]]];
    return {
      kedjor: [
        mitt([[-0.5, 0.17, 0.004], [-0.4, 0.185, 0.017], [-0.28, 0.225, 0.036, 0.8], [-0.16, 0.27, 0.062, 0.78], [-0.03, 0.295, 0.09, 0.78], [0.08, 0.295, 0.088, 0.8], [0.17, 0.32, 0.063, 0.82], [0.24, 0.375, 0.042, 0.85], [0.3, 0.42, 0.034, 0.9]]),
        mitt([[0.295, 0.43, 0.033, 0.9], [0.345, 0.432, 0.031, 0.75], [0.4, 0.418, 0.024, 0.68], [0.445, 0.4, 0.017, 0.95]], { k: 0.015, del: 'huvud' }),
        mitt([[0.375, 0.443, 0.018, 0.75], [0.41, 0.45, 0.021, 0.75], [0.432, 0.432, 0.014, 0.8]], { k: 0.022, del: 'huvud' }), // den höga nosen
        mitt([[0.31, 0.405, 0.022, 0.85], [0.38, 0.39, 0.013, 0.8], [0.435, 0.38, 0.008, 1]], { k: 0.009, del: 'kake' }),
        ...par(s => ben(s, 0.055, ...L[s < 0 ? 0 : 1], 0.066, { ta: 0.045, smal: 0.36 })),
        ...pelare(-1, 0.05, [0.15, 0.265], [0.125, 0.155], [0.15, 0.05], 0.032, { smal: 0.52 }), ...pelare(1, 0.05, [0.15, 0.265], [0.155, 0.16], [0.2, 0.055], 0.032, { smal: 0.52 }),
      ],
      hud: hud({ rygg: 0x82703f, sida: 0xa8976b, buk: 0xcfc39c, monster: flackar(0x4c3f28, 30, 0.75, 0.6) }),
      bitar: (b, f) => {
        ogon(b, f, 0.345, 0.443, 0.008);
        for (const [i, s] of [[0, -1], [1, 1]]) klor(b, s, 0.055, L[i][3], 0.066, 0.045);
        for (let i = 0; i < 52; i++) { const z = -0.44 + i * 0.0142, c = topp(f, z); if (c) b.tagg([0, c[1] - 0.002, z], [0, c[1] + 0.011, z - 0.004], 0.006, hex(0x3d3423)); }
      },
    };
  },
  spinosaurus: () => {
    const L = [[[-0.02, 0.255], [0.045, 0.17], [-0.02, 0.085], [0.02, 0]], [[-0.03, 0.255], [0.02, 0.165], [-0.08, 0.09], [-0.055, 0]]];
    return {
      kedjor: [
        mitt([[-0.5, 0.265, 0.004], [-0.4, 0.26, 0.016, 0.6], [-0.28, 0.262, 0.031, 0.6], [-0.16, 0.268, 0.047, 0.7], [-0.03, 0.272, 0.066, 0.78], [0.08, 0.275, 0.069, 0.78], [0.16, 0.305, 0.051, 0.82], [0.215, 0.36, 0.034, 0.9], [0.26, 0.405, 0.029]]),
        mitt([[0.255, 0.417, 0.027, 0.85], [0.3, 0.42, 0.025, 0.75], [0.35, 0.406, 0.016, 0.7], [0.41, 0.389, 0.0125, 0.72], [0.45, 0.377, 0.0125, 0.8]], { k: 0.012, del: 'huvud' }),
        mitt([[0.265, 0.396, 0.02, 0.9], [0.33, 0.37, 0.011, 0.9], [0.4, 0.349, 0.0085, 1], [0.44, 0.343, 0.0095, 1]], { k: 0.007, del: 'kake' }),
        ...par(s => ben(s, 0.044, ...L[s < 0 ? 0 : 1], 0.05, { ta: 0.045, smal: 0.34 })),
        ...par(s => arm(s, 0.043, [0.165, 0.27], [0.145, 0.2], [0.2, 0.165], 0.021, { langd: 0.04 })),
      ],
      hud: hud({ rygg: 0x3f423a, sida: 0x64645a, buk: 0xa09a86, monster: rander(0x2f322c, 52, 0.6), extra: (q, c) => (q.z > 0.29 && ((q.del === 'huvud' && q.ny < -0.75) || (q.del === 'kake' && q.ny > 0.6)) ? MUN : null) }),
      bitar: (b, f) => {
        ogon(b, f, 0.302, 0.43, 0.007, 0xa8902c);
        for (const [i, s] of [[0, -1], [1, 1]]) klor(b, s, 0.044, L[i][3], 0.05, 0.045);
        tander(b, f, [0.32, 0.4], [0.455, 0.37], 13, 0.013, -1); tander(b, f, [0.33, 0.374], [0.44, 0.347], 11, 0.01, 1);
        // Seglet: hud mellan ryggkotornas utskott, som syns som ribbor
        const z0 = -0.2, z1 = 0.17, bas = Array.from({ length: 49 }, (_, i) => topp(f, z0 + (z1 - z0) * i / 48)?.[1] ?? 0.3);
        const p = s => (u, v) => {
          const y0 = bas[Math.round(v * 48)] - 0.012, h = 0.185 * Math.sin(Math.PI * Math.min(1, v * 0.94 + 0.04)) ** 0.62 * (1 + 0.025 * Math.sin(v * 75)), rib = Math.abs(Math.sin(v * Math.PI * 14));
          return [s * (0.0016 + 0.0065 * (1 - u) * (0.4 + 0.6 * rib)), y0 + u * h, z0 + (z1 - z0) * v - 0.03 * u];
        };
        const fs = (u, v) => { const n = brus(v * 26, u * 6, 1), rib = Math.abs(Math.sin(v * Math.PI * 14)); return bland(bland(hex(0x4a4a3e), hex(0x8a5a3c), mjuk(0.15, 0.75, u) * (0.45 + 0.55 * n)), hex(0x2c2b26), 0.55 * (1 - rib) + 0.4 * mjuk(0.86, 1, u)); };
        for (const s of [-1, 1]) b.yta(14, 96, p(s), fs);
      },
    };
  },
  velociraptor: () => {
    const L = [[[0.01, 0.3], [0.085, 0.215], [0.005, 0.125], [0.045, 0]], [[0, 0.3], [0.055, 0.21], [-0.06, 0.13], [-0.045, 0]]];
    const mork = hex(0x2d2926), brun = hex(0x6b5138), ljus = hex(0xbfa57c);
    return {
      kedjor: [
        mitt([[-0.5, 0.41, 0.004], [-0.4, 0.388, 0.009], [-0.28, 0.36, 0.015], [-0.15, 0.335, 0.027], [-0.02, 0.325, 0.05, 0.8], [0.07, 0.325, 0.057, 0.8], [0.145, 0.35, 0.047, 0.82], [0.195, 0.405, 0.03], [0.23, 0.462, 0.025], [0.27, 0.495, 0.025]]),
        mitt([[0.268, 0.502, 0.0255, 0.9], [0.305, 0.503, 0.022, 0.78], [0.35, 0.488, 0.0125, 0.7], [0.4, 0.482, 0.009, 0.75]], { k: 0.012, del: 'huvud' }),
        mitt([[0.28, 0.485, 0.015, 0.9], [0.34, 0.468, 0.0075, 0.9], [0.392, 0.462, 0.0055, 1]], { k: 0.007, del: 'kake' }),
        ...par(s => ben(s, 0.036, ...L[s < 0 ? 0 : 1], 0.044, { ta: 0.04, smal: 0.24 })),
        ...par(s => arm(s, 0.036, [0.165, 0.325], [0.13, 0.265], [0.2, 0.265], 0.015, { langd: 0.035 })),
      ],
      hud: hud({ rygg: 0x2d2926, sida: 0x574433, buk: 0xb49c74, fot: 0x4a4038, monster: rander(0x241f1c, 55, 0.4) }),
      bitar: (b, f, m) => {
        ogon(b, f, 0.303, 0.51, 0.0075, 0xc08a28);
        for (const [i, s] of [[0, -1], [1, 1]]) {
          klor(b, s, 0.036, L[i][3], 0.044, 0.04);
          const [z] = L[i][3]; b.tagg([s * 0.027, 0.02, z + 0.012], [s * 0.022, 0.034, z + 0.036], 0.0055, KLO); // den lyfta klon
          for (let k = 0; k < 13; k++) { // armarnas fjädrar, strukna bakåt
            const t = k / 12, a = [s * (0.052 - t * 0.008), 0.264, 0.205 - t * 0.075], l = 0.07 + 0.055 * Math.sin(t * 2.6);
            b.fjader(a, [s * 0.35 * l, (-0.62 + t * 0.35) * l, (-0.75 - t * 0.2) * l], [0, 1, -0.5], 0.009, mork, k % 3 ? ljus : brun);
          }
        }
        for (let k = 0; k < 26; k++) { const t = k / 25, z = -0.24 - t * 0.255, y = 0.352 + t * 0.057; for (const s of [-1, 1]) b.fjader([s * 0.004, y, z], [s * (0.035 + 0.02 * t), 0.01, -0.05 - 0.02 * t], [1, 0, 0.6 * s], 0.0065, mork, k % 5 < 2 ? null : ljus); }
        dun(b, m, 2600, 0.026, (p, N) => (p[1] < 0.17 || p[2] > 0.325 ? null : bland(bland(ljus, brun, mjuk(-0.7, 0.1, N[1])), mork, mjuk(-0.15, 0.6, N[1] + 0.8 * (brus(p[0] * 40, p[1] * 40, p[2] * 40) - 0.5)))));
      },
    };
  },
  archaeopteryx: () => {
    const L = [[[0, 0.26], [0.05, 0.195], [-0.005, 0.12], [0.025, 0]], [[-0.005, 0.26], [0.03, 0.19], [-0.045, 0.12], [-0.035, 0]]];
    const mork = hex(0x1d2430), bla = hex(0x31435e), sand = hex(0xa58a5c);
    // Vingens ben: skuldra, armbåge, handled och hand; vingen är halvt lyft och utfälld
    const V = s => [[s * 0.035, 0.335, 0.1], [s * 0.115, 0.365, 0.055], [s * 0.2, 0.395, 0.115], [s * 0.275, 0.42, 0.1]];
    return {
      kedjor: [
        mitt([[-0.42, 0.262, 0.004], [-0.28, 0.265, 0.009], [-0.14, 0.27, 0.02], [-0.02, 0.278, 0.046, 0.85], [0.07, 0.3, 0.05, 0.85], [0.13, 0.345, 0.034, 0.9], [0.165, 0.4, 0.025], [0.2, 0.437, 0.025]]),
        mitt([[0.2, 0.443, 0.027, 0.9], [0.235, 0.445, 0.023, 0.85], [0.275, 0.433, 0.011, 0.75], [0.32, 0.424, 0.006, 0.8]], { k: 0.012, del: 'huvud' }),
        mitt([[0.215, 0.427, 0.015, 0.9], [0.265, 0.417, 0.007, 0.9], [0.312, 0.409, 0.0045, 1]], { k: 0.006, del: 'kake' }),
        ...par(s => ben(s, 0.028, ...L[s < 0 ? 0 : 1], 0.034, { ta: 0.04, smal: 0.26 })),
        ...par(s => [kedja(V(s).map((p, i) => [...p, [0.02, 0.013, 0.009, 0.006][i]]), { k: 0.02, del: 'arm' })]),
      ],
      hud: hud({ rygg: 0x1d2430, sida: 0x31435e, buk: 0x5c5a58, fot: 0x4a4a48, extra: (q, c) => (q.z > 0.265 ? bland(c, hex(0x8f8170), 0.8) : null) }),
      bitar: (b, f, m) => {
        ogon(b, f, 0.236, 0.452, 0.0075, 0x4f8f94);
        for (const [i, s] of [[0, -1], [1, 1]]) {
          klor(b, s, 0.028, L[i][3], 0.034, 0.04);
          const v = V(s), langs = t => { const k = Math.min(2, Math.floor(t * 3)), g = t * 3 - k; return v[k].map((q, a) => q + (v[k + 1][a] - q) * g); };
          for (let k = 0; k < 24; k++) { // svingpennorna: från kroppen utåt vrids de från bakåt till utåt
            const t = k / 23, a = langs(0.12 + t * 0.88), l = 0.13 + 0.09 * mjuk(0.2, 0.9, t), r = 0.1 + 1.15 * t ** 1.4;
            b.fjader(a, [s * Math.sin(r) * l * 0.88, (Math.sin(r) * 0.3 - 0.2) * l, -Math.cos(r) * l], [s * Math.cos(r), 0.2, Math.sin(r)], 0.0125, mork, sand);
          }
          for (let rad = 0; rad < 2; rad++) for (let k = 0; k < 22; k++) { // täckfjädrarna ovanpå
            const t = k / 21, a = langs(0.08 + t * 0.92), l = 0.085 - rad * 0.035, r = 0.1 + 1.05 * t ** 1.4;
            for (const u of [0.004 + rad * 0.003, -0.003 - rad * 0.003]) b.fjader([a[0], a[1] + u, a[2]], [s * Math.sin(r) * l * 0.88, (Math.sin(r) * 0.3 - 0.2) * l, -Math.cos(r) * l], [s * Math.cos(r), 0.2, Math.sin(r)], 0.0095, rad ? mork : bla, rad ? null : bland(sand, bla, 0.5));
          }
        }
        for (let k = 0; k < 30; k++) { const t = k / 29, z = -0.13 - t * 0.29; for (const s of [-1, 1]) b.fjader([s * 0.004, 0.267, z], [s * (0.045 - 0.012 * t), 0.004, -0.075 - 0.02 * t], [1, 0, 0.6 * s], 0.0085, mork, sand); } // stjärten
        dun(b, m, 1900, 0.022, (p, N) => (p[1] < 0.17 || p[2] > 0.262 || Math.abs(p[0]) > 0.09 ? null : bland(bland(hex(0x6a6460), bla, mjuk(-0.6, 0.2, N[1])), mork, 0.75 * brus(p[0] * 60, p[1] * 60, p[2] * 60))));
      },
    };
  },
  // De fyra formerna i turerna Fjäderdinosaurierna och Rekordjättarna (#4732)
  yutyrannus: () => {
    const L = [[[0, 0.315], [0.07, 0.195], [-0.005, 0.1], [0.045, 0]], [[-0.01, 0.315], [0.045, 0.19], [-0.065, 0.105], [-0.04, 0]]];
    const mork = hex(0x4a3d30), brun = hex(0x8a7355), ljus = hex(0xd2c3a2);
    return {
      kedjor: [
        mitt([[-0.5, 0.375, 0.004], [-0.4, 0.352, 0.015], [-0.28, 0.34, 0.028, 0.8], [-0.16, 0.335, 0.044, 0.75], [-0.04, 0.335, 0.066, 0.74], [0.06, 0.328, 0.076, 0.78], [0.15, 0.345, 0.068, 0.8], [0.21, 0.392, 0.048, 0.82], [0.262, 0.442, 0.038, 0.88]]),
        mitt([[0.26, 0.457, 0.034, 0.9], [0.305, 0.464, 0.034, 0.82], [0.35, 0.456, 0.028, 0.66], [0.4, 0.445, 0.022, 0.62], [0.435, 0.436, 0.016, 0.7]], { k: 0.012, del: 'huvud' }),
        mitt([[0.275, 0.43, 0.023, 0.85], [0.325, 0.408, 0.015, 0.85], [0.38, 0.392, 0.011, 0.85], [0.42, 0.385, 0.009, 0.95]], { k: 0.008, del: 'kake' }),
        ...par(s => ben(s, 0.047, ...L[s < 0 ? 0 : 1], 0.06, { ta: 0.05 })),
        ...par(s => arm(s, 0.047, [0.175, 0.315], [0.155, 0.25], [0.21, 0.225], 0.019, { fingrar: 3, langd: 0.042 })),
      ],
      hud: hud({ rygg: 0x5a4a3a, sida: 0x8a7355, buk: 0xcbbd9e, fot: 0x4a4038, monster: rander(0x3a2f26, 48, 0.4), extra: (q, c) => (q.z > 0.31 && ((q.del === 'huvud' && q.ny < -0.72) || (q.del === 'kake' && q.ny > 0.6)) ? MUN : null) }),
      bitar: (b, f, m) => {
        ogon(b, f, 0.316, 0.474, 0.0075, 0xb07a20);
        for (const [i, s] of [[0, -1], [1, 1]]) klor(b, s, 0.047, L[i][3], 0.06, 0.05);
        tander(b, f, [0.34, 0.432], [0.432, 0.424], 10, 0.014, -1); tander(b, f, [0.345, 0.41], [0.415, 0.392], 8, 0.009, 1);
        // Trådlika fjädrar över hela kroppen, utom på nosen och fötterna
        dun(b, m, 4200, 0.034, (p, N) => (p[1] < 0.12 || p[2] > 0.315 || (p[2] > 0.15 && p[1] < 0.25) ? null : bland(bland(ljus, brun, mjuk(-0.7, 0.1, N[1])), mork, mjuk(-0.1, 0.8, N[1] + 0.8 * (brus(p[0] * 30, p[1] * 30, p[2] * 30) - 0.5)))));
      },
    };
  },
  giganotosaurus: () => {
    const L = [[[0, 0.31], [0.068, 0.19], [-0.005, 0.1], [0.042, 0]], [[-0.01, 0.31], [0.043, 0.185], [-0.065, 0.105], [-0.04, 0]]];
    return {
      kedjor: [
        mitt([[-0.5, 0.36, 0.003], [-0.4, 0.342, 0.013], [-0.28, 0.335, 0.028, 0.78], [-0.16, 0.338, 0.044, 0.72], [-0.04, 0.338, 0.064, 0.68], [0.06, 0.33, 0.074, 0.72], [0.15, 0.342, 0.064, 0.74], [0.21, 0.38, 0.045, 0.78], [0.26, 0.422, 0.036, 0.82]]),
        mitt([[0.255, 0.44, 0.034, 0.82], [0.305, 0.449, 0.035, 0.7], [0.36, 0.445, 0.029, 0.56], [0.415, 0.434, 0.023, 0.52], [0.455, 0.424, 0.016, 0.6]], { k: 0.012, del: 'huvud' }),
        mitt([[0.27, 0.41, 0.023, 0.8], [0.325, 0.385, 0.015, 0.75], [0.385, 0.368, 0.0115, 0.75], [0.438, 0.362, 0.0105, 0.85]], { k: 0.008, del: 'kake' }),
        ...par(s => ben(s, 0.046, ...L[s < 0 ? 0 : 1], 0.06, { ta: 0.05 })),
        ...par(s => arm(s, 0.045, [0.175, 0.31], [0.16, 0.262], [0.195, 0.242], 0.015, { fingrar: 3, langd: 0.026 })),
      ],
      hud: hud({ rygg: 0x4d4632, sida: 0x86774f, buk: 0xc4b68c, monster: rander(0x2f2a1e, 58, 0.6), extra: (q, c) => (q.z > 0.31 && ((q.del === 'huvud' && q.ny < -0.72) || (q.del === 'kake' && q.ny > 0.6)) ? MUN : null) }),
      bitar: (b, f) => {
        ogon(b, f, 0.318, 0.463, 0.0075, 0xb08a20);
        for (const [i, s] of [[0, -1], [1, 1]]) klor(b, s, 0.046, L[i][3], 0.06, 0.05);
        tander(b, f, [0.335, 0.42], [0.452, 0.41], 14, 0.014, -1); tander(b, f, [0.34, 0.39], [0.435, 0.371], 11, 0.01, 1);
      },
    };
  },
  giraffatitan: () => ({
    kedjor: [
      mitt([[-0.4, 0.2, 0.003], [-0.33, 0.215, 0.012], [-0.25, 0.25, 0.027, 0.9], [-0.16, 0.295, 0.052, 0.82], [-0.06, 0.335, 0.082, 0.78], [0.04, 0.37, 0.085, 0.78], [0.11, 0.42, 0.062, 0.8], [0.16, 0.5, 0.039, 0.86], [0.205, 0.61, 0.027], [0.245, 0.73, 0.02], [0.28, 0.845, 0.016], [0.305, 0.905, 0.0145]]),
      mitt([[0.3, 0.915, 0.015, 0.9], [0.325, 0.924, 0.017, 0.8], [0.345, 0.912, 0.014, 0.8], [0.375, 0.892, 0.01, 1]], { k: 0.008, del: 'huvud' }),
      ...pelare(-1, 0.046, [-0.13, 0.28], [-0.09, 0.16], [-0.11, 0.06], 0.045), ...pelare(1, 0.046, [-0.13, 0.28], [-0.135, 0.16], [-0.17, 0.06], 0.045),
      ...pelare(-1, 0.05, [0.07, 0.35], [0.05, 0.2], [0.055, 0.06], 0.04), ...pelare(1, 0.05, [0.07, 0.35], [0.09, 0.2], [0.115, 0.065], 0.04),
    ],
    hud: hud({ rygg: 0x5a4a34, sida: 0x8c7650, buk: 0xc2b189, monster: flackar(0x43361f, 24, 0.5, 0.55) }),
    bitar: (b, f) => { ogon(b, f, 0.33, 0.927, 0.005, 0x5a4020); },
  }),
  argentinosaurus: () => ({
    kedjor: [
      mitt([[-0.53, 0.14, 0.002], [-0.45, 0.15, 0.009], [-0.36, 0.17, 0.022], [-0.27, 0.205, 0.042, 0.88], [-0.17, 0.23, 0.074, 0.88], [-0.06, 0.232, 0.092, 0.88], [0.03, 0.25, 0.074, 0.86], [0.1, 0.295, 0.048, 0.88], [0.19, 0.355, 0.032], [0.3, 0.415, 0.023], [0.41, 0.465, 0.0175], [0.47, 0.487, 0.0155]]),
      mitt([[0.465, 0.491, 0.0155, 0.9], [0.49, 0.493, 0.0165, 0.82], [0.518, 0.479, 0.011, 0.85]], { k: 0.008, del: 'huvud' }),
      ...pelare(-1, 0.056, [-0.18, 0.2], [-0.145, 0.12], [-0.16, 0.05], 0.05), ...pelare(1, 0.056, [-0.18, 0.2], [-0.18, 0.12], [-0.215, 0.05], 0.05),
      ...pelare(-1, 0.058, [0.01, 0.21], [-0.01, 0.125], [-0.005, 0.048], 0.043), ...pelare(1, 0.058, [0.01, 0.21], [0.025, 0.125], [0.05, 0.05], 0.043),
    ],
    hud: hud({ rygg: 0x4a4744, sida: 0x7a736a, buk: 0xa9a08f, monster: flackar(0x3a3735, 22, 0.45, 0.56) }),
    bitar: (b, f) => { ogon(b, f, 0.492, 0.497, 0.005, 0x5a4020); },
  }),
};
export const FORMER = Object.keys(FORM);

/** Ryggens högsta punkt vid z (och x), eller null utanför kroppen. */
function topp(f, z, x = 0) {
  for (let y = f.hi[1]; y > f.lo[1]; y -= 0.004) if (f(x, y, z) < 0) return [x, y, z];
  return null;
}

/** Bygger en figur ur en form i små steg (en generator): huden, tillbehören och en mjuk skugga på marken. */
function* bygg(form) {
  const { kedjor, hud: farg, bitar } = FORM[form](), f = kropp(kedjor), m = yield* skulptera(f, farg), b = new Bitar(), fig = new THREE.Group();
  const yta = new THREE.BufferGeometry();
  yta.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3));
  yta.setAttribute('normal', new THREE.Float32BufferAttribute(m.norm, 3));
  yta.setAttribute('color', new THREE.Float32BufferAttribute(m.farg, 3));
  yta.setIndex(m.index);
  bitar(b, f, m);
  const hudmaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
  fig.add(new THREE.Mesh(yta, hudmaterial), new THREE.Mesh(b.geometri(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, side: THREE.DoubleSide })));
  return fig;
}

/** En färdig figur på en gång (för prov). */
export function byggFigur(form) {
  const g = bygg(form);
  for (;;) { const { done, value } = g.next(); if (done) return value; }
}

/** Skuggan under djuret: en oval som tonar ut mot kanten och böjer sig med klotet (y skalas med figurens längd mot radien). */
function skugga() {
  const pos = [0, 0, 0], alfa = [0, 0, 0, 0.45], index = [], n = 28, ringar = 5;
  for (let k = 1; k <= ringar; k++) for (let i = 0; i < n; i++) {
    const v = i / n * Math.PI * 2, x = Math.sin(v) * 0.15 * k / ringar, z = Math.cos(v) * 0.34 * k / ringar;
    pos.push(x, -(x * x + z * z) / 2, z); alfa.push(0, 0, 0, 0.45 * (1 - k / ringar));
    const a = 1 + (k - 1) * n + i, b = 1 + (k - 1) * n + (i + 1) % n;
    if (k === 1) index.push(0, a, b); else index.push(a - n, a, b, a - n, b, b - n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(alfa, 4));
  g.setIndex(index);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
}

/**
 * Figurens uppåt på en plats med normalen normal, sedd från mot (enhetsvektorer; skarmUpp är skärmens uppåt). Uppåt är rakt ut från klotet.
 * Bara när man ser platsen nästan rakt uppifrån lutas figuren lite mot skärmens uppåt, så att den inte bara visar ryggen.
 */
export function figurUpp(normal, mot, skarmUpp) {
  const snett = Math.sqrt(Math.max(0, 1 - normal.dot(mot) ** 2)), t = Math.max(0, Math.min(1, (snett - 0.2) / 0.5));
  return normal.clone().addScaledVector(skarmUpp, 0.65 * (1 - t * t * (3 - 2 * t))).normalize();
}

/** Så många grader söder om kamerans plats klotet ska vändas för stegets figurer. */
export const vyLutning = figures => (figures?.some(f => f.form !== NEDSLAG) ? LUTNING : 0);

/**
 * Figurerna på klotet. visa(figures, vanta) byter till ett stegs figurer [{ form, lat, lon }]; vanta är tiden i ms tills de reser sig
 * (medan kartan rör sig dit). visa([]) tar bort dem. Formen "asteroid" spelar upp nedslaget; igen() spelar det en gång till.
 */
export function createJordensFigurer(globe, lugn) {
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  const nedslag = createNedslag(globe);
  let nu = [], t0 = 0, omgang = 0, kratern = null;
  const andel = () => (lugn() ? 1 : Math.max(0, Math.min(1, (performance.now() - t0) / RISE_MS)));

  function visa(figures, vanta = 0) {
    const min = ++omgang; // ett nytt steg avbryter ett bygge som pågår
    for (const { fig, mark } of nu) for (const g of [fig, mark]) { g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); g.removeFromParent(); }
    nu = [];
    nedslag.ta();
    kratern = figures?.find(f => f.form === NEDSLAG) ?? null;
    if (kratern) nedslag.visa(kratern, performance.now() + vanta);
    globe.invalidate();
    const onskade = (figures ?? []).filter(f => FORM[f.form]), klara = [], start = performance.now() + vanta;
    if (!onskade.length) return;
    let g = bygg(onskade[0].form);
    const arbeta = () => { // högst cirka 9 ms per omgång, så att kartan rör sig jämnt under tiden
      if (min !== omgang) return;
      for (const slut = performance.now() + 9; performance.now() < slut;) {
        const { done, value } = g.next();
        if (!done) continue;
        klara.push(value);
        if (klara.length < onskade.length) { g = bygg(onskade[klara.length].form); continue; }
        nu = onskade.map((f, i) => ({ fig: klara[i], mark: skugga(), form: f.form, pos: latLonToVec3(f.lat, f.lon, R * 1.004) }));
        for (const { fig, mark } of nu) { fig.visible = mark.visible = false; grupp.add(fig, mark); }
        t0 = Math.max(start, performance.now());
        globe.invalidate();
        return;
      }
      setTimeout(arbeta);
    };
    arbeta();
  }

  globe.onFrame(() => {
    nedslag.bild(lugn());
    if (!nu.length) { globe.canvas.dataset.dinosaurier = kratern ? NEDSLAG : ''; return; }
    const tan = Math.tan(globe.camera.fov * Math.PI / 360), hojd = globe.canvas.clientHeight || 1;
    const px = 2 * tan * Math.max(0.3, globe.camera.position.z - R) / hojd;           // en pixel vid klotets yta
    const radie = R * hojd / (2 * tan * globe.camera.position.z);                     // klotets radie i pixlar
    const langd = px * Math.max(MIN_PX, Math.min(MAX_PX, ANDEL * radie)) * (nu.length > 1 ? 0.72 : 1);
    const k = 1 - (1 - andel()) ** 3;
    const in1 = globe.group.getWorldQuaternion(new THREE.Quaternion()).invert();
    const skarmUpp = new THREE.Vector3(0, 1, 0).applyQuaternion(in1), kamera = globe.camera.position.clone().applyQuaternion(in1);
    const syns = [];
    for (const { fig, mark, form, pos } of nu) {
      fig.visible = mark.visible = k > 0; // bakom klotet döljs den av klotet självt
      if (!fig.visible) continue;
      const normal = pos.clone().normalize(), mot = kamera.clone().sub(pos).normalize(), upp = figurUpp(normal, mot, skarmUpp);
      const bas = u => { // nosen mot betraktaren, sedd längs marken
        const fram = mot.clone().addScaledVector(u, -mot.dot(u));
        if (fram.lengthSq() < 1e-6) fram.copy(skarmUpp).addScaledVector(u, -skarmUpp.dot(u));
        fram.normalize();
        return new THREE.Matrix4().makeBasis(u.clone().cross(fram), u, fram);
      };
      fig.quaternion.setFromRotationMatrix(bas(upp));
      fig.rotateY(PROFIL * k);
      // Fötterna på ytan: lutas figuren lyfts den bara så mycket att den nedre foten inte hamnar i marken
      fig.position.copy(pos).addScaledVector(normal, langd * 0.05 * Math.sqrt(Math.max(0, 1 - upp.dot(normal) ** 2)));
      fig.scale.setScalar(langd * Math.max(0.02, k));
      mark.quaternion.setFromRotationMatrix(bas(normal));
      mark.rotateY(PROFIL * k);
      mark.position.copy(pos);
      mark.scale.set(langd * k, langd * langd * k / R, langd * k);
      if (globe.project(pos).facing > 0.05) syns.push(form);
    }
    globe.canvas.dataset.dinosaurier = syns.join(' '); // för webbläsarprovet
  }, () => nedslag.rorlig || (nu.length > 0 && andel() < 1));
  return { visa, vyLutning, igen: () => { if (kratern) nedslag.visa(kratern, performance.now()); } };
}
