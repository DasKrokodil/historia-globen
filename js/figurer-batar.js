// De äldre båtarna i provläget 3D-figurer, omritade efter fynden så att de inte ser ut som leksaker (#4906). Byggda i meter med fören åt +x. Samma regler
// som i js/figurer-fordon.js. Källa per drag, och vad som är valt, i docs/beslut/2026-12-25-figurer-fordon-och-foremal.md.
import { THREE } from './globe.js';
import { del, balk, svarv, tub, nat, mjuka, spira, linor } from './figurer-farder.js';
import { fardig, ror } from './figurer-fordon.js';
import { brus } from './jordens-skulptur.js';

const { PI, cos, sin, abs, sign, max, min } = Math, mellan = (a, b, t) => a + (b - a) * t;
const EK = 0x615140, LJUS = 0x7a6548, SPIRA = 0x7a6245, REP = 0xa08a62, SAND = 0xb09c74;

/**
 * Ett öppet skrov med tjocka väggar, ur tvärsnitt [x, halva bredden, relingens höjd, bottens höjd]. q: kantighet (2 är rund botten, 1,5 mer v-formad).
 * bord: antal bordläggningsplankor som syns (0 är en urholkad stock med spår av verktyg). hack: hur ojämn relingen är. Svarar med punkten på utsidan.
 */
function skal(fig, snitt, { tjock, botten = tjock * 1.4, farg, inre = farg, q = 2, bord = 0, hack = 0, z0 = 0, fro = 1, antal = 48 }) {
  const S = mjuka(snitt, antal), M = bord ? bord * 4 : 28;
  const rand = (x, s) => (hack ? hack * max(0, brus(x * 2.1 + fro, s * 3.7, fro * 2.3) - 0.35) : 0);
  const punkt = ([x, b, t, k], u, inne) => { // u från -1 (babords reling) till 1
    const B = max(0.004, inne ? b - tjock : b), T = t - rand(x, sign(u)), K = min(T - 0.01, inne ? k + botten : k), a = abs(u) * PI / 2;
    const steg = bord && !inne ? 1 + 0.018 * (1 - ((abs(u) * bord) % 1)) : 1; // plankorna ligger lite omlott
    return [x, T - (T - K) * cos(a) ** (2 / q), z0 + sign(u) * B * sin(a) ** (2 / q) * steg];
  };
  const ton = (i, j, f) => { const x = S[i][0]; return [f, bord ? (j % 4 === (j < M / 2 ? 0 : 3) ? 0.74 : 0.94 + 0.12 * brus(x * 0.9, j * 5.3, fro)) : 0.84 + 0.3 * brus(x * 1.4, j * 1.9, fro)]; };
  const U = Array.from({ length: M + 1 }, (_, j) => (j / M) * 2 - 1);
  nat(fig, S.map(s => U.map(u => punkt(s, u, false))), (i, j) => ton(i, j, farg));
  nat(fig, S.map(s => U.map(u => punkt(s, u, true))), (i, j) => { const [f, l] = ton(i, j, inre); return [f, l * 0.84]; });
  for (const u of [-1, 1]) nat(fig, S.map(s => [punkt(s, u, false), punkt(s, u, true)]), i => ton(i, 1, inre)); // relingens ovansida
  for (const s of [S[0], S.at(-1)]) nat(fig, [U.map(u => punkt(s, u, false)), U.map(u => punkt(s, u, true))], (i, j) => ton(s === S[0] ? 0 : S.length - 2, j, farg)); // ändarna
  const vid = x => { const i = min(S.length - 1, max(1, S.findIndex(p => p[0] >= x))), f = (x - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return S[i - 1].map((v, k) => mellan(v, S[i][k], f)); };
  return (x, u, inne = false) => punkt(vid(x), u, inne);
}
/** Ett spant längs insidan, vid x, från u0 till u1. */
const spant = (fig, p, x, r, farg, u0 = -0.9, u1 = 0.9) => tub(fig, Array.from({ length: 9 }, (_, i) => [...p(x, mellan(u0, u1, i / 8), true), r]), farg);
/** En låg, ojämn sandbädd: sådant som fyndet låg i. */
function badd(fig, l, b, h, farg, fro = 1) {
  const n = 40, m = 9;
  nat(fig, Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const v = (j / n) * 2 * PI, r = i / m, k = 1 + 0.12 * (brus(cos(v) * 1.7 + fro, sin(v) * 1.7, 3) - 0.5) * 2, x = cos(v) * l * r * k, z = sin(v) * b * r * k; return [x, max(0, h * (1 - r ** 3) * (0.72 + 0.56 * brus(x * 1.1, z * 1.6, fro))), z]; })), (i, j) => [farg, 0.9 + 0.2 * brus(i * 1.3, j * 0.9, fro)]);
}
/** En lerkruka. */
function kruka(fig, [x, y, z], h, farg, luta = 0) { const m = svarv(fig, [[0.001, 0], [0.26, 0], [0.42, 0.3], [0.46, 0.55], [0.36, 0.82], [0.2, 0.9], [0.24, 1], [0.17, 1], [0.15, 0.88], [0.001, 0.8]].map(([a, b]) => [a * h, b * h]), farg, [x, y, z]); m.rotation.set(luta, 0, luta * 0.7); }

/** En grupp som lutar mot betraktaren, så att hålet i stocken syns. fardig ska ha dess parent. */
function lutande(vinkel) { const yttre = new THREE.Group(), g = new THREE.Group(); g.rotation.x = vinkel; yttre.add(g); return g; }

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const batar = {
  // Pessekanoten: 2,98 m lång och 44 cm bred, urholkad ur en tallstam, med trubbiga ändar och spår av verktyg i hålet
  *'dugout-canoe'(ut) {
    const fig = lutande(0.42);
    skal(fig, [[-1.49, 0.15, 0.27, 0.07], [-1.42, 0.2, 0.31, 0.02], [-1, 0.215, 0.32, 0], [0, 0.22, 0.32, 0], [0.95, 0.215, 0.315, 0], [1.38, 0.19, 0.3, 0.03], [1.49, 0.14, 0.26, 0.09]], { tjock: 0.045, botten: 0.07, farg: 0x6b5238, inre: 0x8b7050, hack: 0.13, q: 2.2, antal: 60 });
    yield;
    for (const x of [-1.36, 1.35]) balk(fig, [0.2, 0.17, 0.24], 0x705840, [x, 0.18, 0]); // de massiva ändarna
    for (let i = 0; i < 46; i++) { const x = -1.15 + (i * 0.618 % 1) * 2.3, z = (((i * 0.37) % 1) - 0.5) * 0.2, m = del(fig, new THREE.SphereGeometry(0.035, 8, 5), i % 2 ? 0x6d563b : 0x9a7f5b); m.scale.set(2.1, 0.09, 0.7); m.position.set(x, 0.0745 + z * z * 0.9, z); } // huggspåren
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tub(fig, Array.from({ length: 5 }, (_, k) => [-1.1 + i * 0.6 + k * 0.12, 0.13 + (i % 2) * 0.08 + 0.01 * sin(k * 2 + i), s * (0.2 + (i % 2) * 0.012), 0.005]), 0x3a2c1f); // torrsprickor
    yield* fardig(ut, fig.parent, 1.2 / 2.98);
  },

  // Dufunakanoten: 8,4 m lång, 50 cm bred och 5 cm tjock, med spetsiga ändar. Den låg på en bädd av sand
  *'buried-logboat'(ut) {
    const fig = new THREE.Group(); badd(fig, 4.4, 1.35, 0.34, SAND, 4);
    yield;
    const g = new THREE.Group(); g.position.y = 0.2; g.rotation.x = 0.45; fig.add(g);
    const p = skal(g, [[-4.2, 0.02, 0.5, 0.32], [-3.7, 0.12, 0.46, 0.14], [-2.8, 0.225, 0.42, 0.02], [0, 0.25, 0.4, 0], [2.8, 0.225, 0.42, 0.02], [3.7, 0.12, 0.47, 0.14], [4.2, 0.02, 0.53, 0.34]], { tjock: 0.05, farg: 0x6a4a30, inre: 0x8a6544, hack: 0.17, fro: 3, antal: 80 });
    yield;
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) tub(g, Array.from({ length: 5 }, (_, k) => { const q = p(-3.2 + i * 0.75 + k * 0.13, s * (0.55 + 0.1 * (i % 3))); return [q[0], q[1], q[2] * 1.02, 0.009]; }), 0x36251a);
    for (let i = 0; i < 24; i++) { const v = i * 2.4, m = del(fig, new THREE.IcosahedronGeometry(0.06 + (i % 4) * 0.03, 0), i % 3 ? 0x8f7d5c : 0x7b6a50); m.position.set(cos(v) * (1 + (i % 6) * 0.5), 0.2, sin(v) * (0.6 + (i % 3) * 0.2)); m.rotation.set(i, i * 2, 0); }
    yield* fardig(ut, fig, 1.3 / 8.8);
  },

  // Kanot 1 från La Marmotta: ekstam, 10,43 m lång och 1,15 m bred i aktern, fyra tvärgående förstärkningar och tre T-formade trästycken med hål i ena sidan
  *'outrigger-logboat'(ut) {
    const fig = lutande(0.42);
    const p = skal(fig, [[-5.21, 0.4, 0.5, 0.12], [-4.9, 0.55, 0.62, 0.02], [-3, 0.575, 0.64, 0], [0, 0.53, 0.62, 0], [3, 0.47, 0.62, 0], [4.4, 0.4, 0.68, 0.06], [5, 0.22, 0.78, 0.28], [5.22, 0.06, 0.82, 0.5]], { tjock: 0.06, farg: 0x5c4b3a, inre: 0x7d674e, hack: 0.2, fro: 5, q: 2.6, antal: 80 });
    yield;
    for (const x of [-4.3, -1.3, 1.5, 3.5]) spant(fig, p, x, 0.075, 0x8f775a, -0.72, 0.72);
    balk(fig, [0.35, 0.42, 0.75], 0x8f775a, [-4.95, 0.3, 0]);
    for (const [x, hal] of [[-2.6, 4], [0.2, 3], [2.6, 2]]) { const [, y, z] = p(x, 1); balk(fig, [0.72, 0.07, 0.16], LJUS, [x, y + 0.02, z - 0.03]); balk(fig, [0.55, 0.26, 0.06], LJUS, [x, y + 0.16, z - 0.03]); for (let i = 0; i < hal; i++) { const d = 0.12 * (i - (hal - 1) / 2); ror(fig, [x + d, y + 0.2, z - 0.07], [x + d, y + 0.2, z + 0.01], 0.02, 0x241c15); } }
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) tub(fig, Array.from({ length: 5 }, (_, k) => { const q = p(-4.2 + i * 0.85 + k * 0.16, s * (0.5 + 0.12 * (i % 3))); return [q[0], q[1], q[2] * 1.015, 0.012]; }), 0x2d231b);
    yield* fardig(ut, fig.parent, 1.3 / 10.43);
  },

  // Anawekakanoten: en sex meter lång del av ett skrov med fyra uthuggna spant, en list längs insidan och en havssköldpadda i relief på utsidan
  *'turtle-waka'(ut) {
    const fig = new THREE.Group(), g = new THREE.Group(); g.rotation.x = 0.12; fig.add(g);
    const p = skal(g, [[-3.04, 0.5, 0.86, 0.05], [-2, 0.52, 0.86, 0.01], [0, 0.5, 0.87, 0], [1.6, 0.42, 0.88, 0.06], [2.5, 0.27, 0.9, 0.22], [3.04, 0.08, 0.92, 0.55]], { tjock: 0.055, farg: 0x63543f, inre: 0x7c6a50, hack: 0.2, fro: 8, q: 1.7, antal: 70 });
    yield;
    for (const x of [-2.2, -1, 0.3, 1.5]) spant(g, p, x, 0.05, 0x6e5d46, -0.95, 0.95);
    for (const s of [-1, 1]) tub(g, Array.from({ length: 9 }, (_, i) => { const q = p(-2.2 + i * 0.58, s * 0.66, true); return [q[0], q[1], q[2] * 0.97, 0.032]; }), 0x6e5d46);
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const q = p(-2.8 + i * 0.5, s * 0.93); ror(g, [q[0], q[1], q[2] * 1.03], [q[0], q[1], q[2] * 0.8], 0.028, 0x1c1713); } // hålen för surrningen
    yield;
    const q = p(1.5, 0.7), a = p(1.5, 0.62), b = p(1.5, 0.78), c = p(1.2, 0.7), d = p(1.8, 0.7), t = new THREE.Group(); // sköldpaddan ligger i skrovsidans plan och simmar mot stäven
    const X = new THREE.Vector3(d[0] - c[0], d[1] - c[1], d[2] - c[2]).normalize(), Y = new THREE.Vector3(0, b[1] - a[1], b[2] - a[2]).normalize(), Z = new THREE.Vector3().crossVectors(X, Y).normalize();
    t.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, new THREE.Vector3().crossVectors(Z, X), Z)); t.position.set(...q); g.add(t);
    const del3 = (sx, sy, sz, x, y, v = 0) => { const m = del(t, new THREE.SphereGeometry(1, 18, 12), 0x9a8564); m.scale.set(sx, sy, sz); m.position.set(x, y, 0.01); m.rotation.z = v; };
    del3(0.21, 0.16, 0.05, 0, 0); del3(0.07, 0.05, 0.035, 0.26, 0);
    for (const s of [-1, 1]) { del3(0.17, 0.045, 0.03, 0.12, s * 0.2, s * 2.3); del3(0.09, 0.035, 0.028, -0.2, s * 0.13, s * -2.5 + PI); }
    tub(t, [[-0.19, 0, 0.03, 0.012], [0, 0, 0.065, 0.012], [0.19, 0, 0.03, 0.012]], 0x4a3e34);
    yield* fardig(ut, fig, 1.25 / 6.08);
  },

  // En havsgående polynesisk kanot: två skrov under ett däck, surrade tvärbommar och ett trekantigt segel av flätade mattor
  *'double-hull-canoe'(ut) {
    const fig = new THREE.Group(), snitt = [[-7.6, 0.05, 2, 1.55], [-6.9, 0.22, 1.5, 0.75], [-5, 0.42, 1.22, 0.12], [-1, 0.5, 1.15, 0], [3, 0.47, 1.17, 0.02], [5.6, 0.34, 1.35, 0.25], [7, 0.16, 1.75, 0.95], [7.6, 0.05, 2.1, 1.65]];
    for (const z0 of [-1.35, 1.35]) {
      const p = skal(fig, snitt, { tjock: 0.06, farg: 0x6d5439, inre: 0x7f6547, bord: 4, z0, q: 1.7, fro: z0 + 3, antal: 60 });
      for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const q = p(-5.4 + i * 0.43, s * 0.75); balk(fig, [0.05, 0.16, 0.03], REP, [q[0], q[1], z0 + (q[2] - z0) * 1.03]); } // surrningen i borden
      yield;
    }
    for (let i = 0; i < 9; i++) { const x = -4.4 + i * 1.12; spira(fig, [x, 1.27, -2.15], [x, 1.27, 2.15], 0.075, SPIRA, 1); for (const z of [-1.85, -0.87, 0.87, 1.85]) balk(fig, [0.22, 0.2, 0.1], REP, [x, 1.24, z]); }
    for (let i = 0; i < 9; i++) balk(fig, [8.6, 0.05, 0.19], i % 2 ? 0x8b7450 : 0x7d6847, [-0.1, 1.38, -0.88 + i * 0.22]);
    tub(fig, [[-3.6, 1.4, 0, 0.62], [-2.6, 1.4, 0, 0.66], [-1.7, 1.4, 0, 0.62]], 0x917c55, 1.35); // skyddet av mattor på däck
    yield;
    const fot = [2.6, 1.6, 0], topp = [1.3, 8.6, 0], bak = [-4.6, 6.9, 0.2], n = 18; // seglet hänger mellan två spiror som möts vid foten
    const s = (u, v) => [0, 1, 2].map(k => mellan(fot[k], mellan(topp[k], bak[k], v), u) + (k === 2 ? 0.9 * sin(PI * v) * u * (1.15 - 0.5 * u) : k === 1 ? -0.9 * sin(PI * v) * u ** 4 : 0));
    nat(fig, Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => s(0.02 + 0.98 * i / n, j / n))), (i, j) => [0xa58d62, (i % 3 === 0 ? 0.84 : 1) * ((i + j) % 2 ? 0.95 : 1.03)]);
    for (const v of [0, 1]) spira(fig, s(0, v), s(1.04, v), 0.08, SPIRA, 0.6);
    spira(fig, [1.2, 1.4, 0], [1.75, 6.2, 0], 0.11, SPIRA, 0.7);
    const mt = [1.75, 6.2, 0]; linor(fig, [[mt, [-3.8, 1.35, 1.9]], [mt, [-3.8, 1.35, -1.9]], [mt, [1.2, 1.3, 2.1]], [mt, [1.2, 1.3, -2.1]], [mt, [5, 1.35, 1.35]], [mt, [5, 1.35, -1.35]], [s(0.6, 1), [-4, 1.4, 0.4]]]);
    spira(fig, [-3.9, 1.9, 0.6], [-6.4, 0.5, 0.6], 0.06, SPIRA, 1); const blad = balk(fig, [1.1, 0.42, 0.06], 0x6a5238, [-6.6, 0.42, 0.6]); blad.rotation.z = 0.51; // styråran
    yield* fardig(ut, fig, 1.25 / 15.2);
  },

  // Belitungvraket: ett sytt skepp, cirka 18 m långt och 6,4 m brett, på havsbotten. Botten, spant och kölen syns, och krukor ur lasten
  *'dhow-wreck'(ut) {
    const fig = new THREE.Group(); badd(fig, 10, 5, 0.85, 0x9d9274, 9);
    yield;
    const g = new THREE.Group(); g.position.y = 0.15; g.rotation.set(0.2, 0, 0.03); fig.add(g);
    const p = skal(g, [[-8.2, 0.2, 2.7, 1.1], [-7, 1.25, 2, 0.35], [-4, 2.75, 1.75, 0.02], [0, 3.1, 1.7, 0], [4, 2.6, 1.9, 0.03], [6.8, 1.1, 2.5, 0.4], [8.3, 0.1, 3.3, 1.5]], { tjock: 0.1, farg: 0x655337, inre: 0x786447, bord: 9, hack: 1.7, fro: 6, q: 1.75, antal: 66 });
    yield;
    for (let i = 0; i < 15; i++) spant(g, p, -6.2 + i * 0.9, 0.1, 0x453723, -0.78 + 0.16 * (i % 3), 0.8 - 0.14 * (i % 4));
    balk(g, [15.3, 0.3, 0.15], 0x3f3220, [0, 0.02, 0]); tub(g, [[6.4, 0.1, 0, 0.15], [7.5, 0.6, 0, 0.16], [8.25, 1.6, 0, 0.15], [8.6, 3.5, 0, 0.12]], 0x3f3220); // kölen och stäven
    for (let i = 0; i < 4; i++) spira(g, [-4.5 + i * 2.9, 1.25, -2.4 + (i % 2) * 0.3], [-4.5 + i * 2.9, 1.3, 2.5 - (i % 2) * 1.4], 0.11, 0x4d3e29, 1); // genomgående bjälkar
    yield;
    for (let r = 1; r < 8; r++) for (let i = 0; i < 34; i++) { const x = -6 + i * 0.36; for (const s of [-1, 1]) { if (r > 6) continue; const q = p(x, s * r / 9 * 1.0); if (q[1] > 0.65) balk(g, [0.05, 0.17, 0.04], REP, [q[0], q[1], q[2] * 1.02]); } } // sömmarna
    yield;
    const LERA = [0x7d6a4c, 0x66705a, 0x8a6a48];
    for (let i = 0; i < 26; i++) kruka(g, [-4.6 + (i * 0.618 % 1) * 9, 0.45 + 0.12 * (i % 3), (((i * 0.41) % 1) - 0.5) * 2.6], 0.75 + (i % 3) * 0.15, LERA[i % 3], (i % 5) * 0.35 - 0.6);
    for (const [x, z, l] of [[-3, 4.1, 1.3], [2.5, 4.3, 0.4], [5.6, 3.3, 1.5], [-6.6, 3, 0.2]]) kruka(fig, [x, 0.25, z], 0.95, LERA[abs(Math.round(x)) % 3], l);
    yield* fardig(ut, fig, 1.3 / 20);
  },

  // Osebergskeppet: 21,58 × 5,10 m, klinkbyggt i ek, höga stävar som slutar i spiraler, femton årpar, styråra på styrbord sida och mast utan segel och tåg, som på museet
  *'viking-ship'(ut) {
    const fig = new THREE.Group(), mork = 0x3b2f25;
    const p = skal(fig, [[-9.4, 0.08, 4.9, 1.9], [-8.75, 0.42, 3.5, 1.05], [-7.8, 1.05, 2.4, 0.55], [-6, 1.9, 1.8, 0.12], [-3, 2.42, 1.6, 0], [0, 2.55, 1.58, 0], [3, 2.42, 1.6, 0], [6, 1.9, 1.8, 0.12], [7.8, 1.05, 2.4, 0.55], [8.75, 0.42, 3.5, 1.05], [9.4, 0.08, 4.9, 1.9]], { tjock: 0.06, farg: EK, inre: 0x75624c, bord: 12, q: 1.6, fro: 2, antal: 72 });
    yield;
    tub(fig, [[-6, 0.05], [-3, -0.08], [0, -0.08], [3, -0.08], [6, 0.05]].map(([x, y]) => [x, y, 0, 0.13]), mork); // kölen
    for (const s of [-1, 1]) { // stävarna med sina spiraler
      tub(fig, [[s * 6, 0.05, 0, 0.13], [s * 7.8, 0.5, 0, 0.14], [s * 8.8, 1.05, 0, 0.16], [s * 9.5, 2, 0, 0.17], [s * 9.72, 3.2, 0, 0.16], [s * 9.6, 4.6, 0, 0.14], [s * 9.42, 5.7, 0, 0.12]], mork);
      tub(fig, Array.from({ length: 28 }, (_, i) => { const v = (i / 27) * 4.2 * PI, q = 0.55 * (1 - i / 34); return [s * (8.87 + cos(v) * q), 5.7 + sin(v) * q, 0, 0.115 * (1 - i / 60)]; }), mork);
      for (let i = 0; i < 7; i++) balk(fig, [0.08, 0.16, 0.36], 0x857157, [s * (9.62 - 0.03 * abs(i - 2)), 2.4 + i * 0.36, 0]); // snidade band
    }
    yield;
    for (let i = 0; i < 13; i++) balk(fig, [0.95, 0.05, 2 * abs(p(-6 + i, 0.72, true)[2])], i % 2 ? 0x6f5c45 : 0x64533e, [-6 + i, 0.85 + 0.012 * (i - 6) ** 2, 0]); // däcket
    for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { const q = p(-6.7 + i * 0.95, s * 0.93); ror(fig, [q[0], q[1], q[2] * 1.02], [q[0], q[1], q[2] * 0.96], 0.075, 0x17130f); } // århålen
    yield;
    ror(fig, [0.35, 0.2, 0], [0.35, 9.4, 0], 0.17, LJUS, 0.65); balk(fig, [2.6, 0.3, 0.55], mork, [0.35, 0.95, 0]);
    { const q = p(-7.2, 1); ror(fig, [-7.2, 3, q[2] + 0.1], [-7.75, 0.6, q[2] + 0.1], 0.08, LJUS); const b = balk(fig, [0.55, 1.9, 0.08], 0x5c4c3b, [-7.75, 0.75, q[2] + 0.1]); b.rotation.z = -0.22; } // styråran
    yield* fardig(ut, fig, 1.3 / 21.58);
  },
};
