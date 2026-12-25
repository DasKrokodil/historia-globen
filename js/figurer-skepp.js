// 3D-figurer av fartyg (#4904): används både av provläget 3D-figurer (js/figurer.js) och av scenen rutt (js/animationer/rutt.js). Regler som i
// figurer-delar.js, men längden är 1 och fören ligger åt +x. Vad varje drag bygger på, och vad som är osäkert, står i
// docs/beslut/2026-12-25-figurer-skepp-4904.md. Illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';
import { stenDel, lada, stolpe } from './figurer-delar.js';

/** En mjukt rundad yta med färg per punkt: punkter i rader (rad 0 … n-1, lika många i varje). */
function yta(fig, rader, farg, flat = false) {
  const lagen = [], farger = [], index = [], m = rader[0].length, c = new THREE.Color();
  rader.forEach((rad, i) => rad.forEach((p, k) => { lagen.push(...p); c.set(farg(i, k)); farger.push(c.r, c.g, c.b); }));
  for (let i = 0; i < rader.length - 1; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k; index.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
  let geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(lagen, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(farger, 3));
  geo.setIndex(index);
  if (flat) geo = geo.toNonIndexed();
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1a1610, side: THREE.DoubleSide, flatShading: flat }));
  fig.add(mesh);
  return mesh;
}
/** Kurvan genom värdena i kol, mjukt mellan snitten. */
const kurva = (snitt, kol) => {
  const c = new THREE.CatmullRomCurve3(snitt.map(r => new THREE.Vector3(r[0], r[kol], 0)), false, 'centripetal');
  return u => c.getPoint(u);
};

/**
 * Ett skrov av tvärsnitt från aktern till fören: [x, halva bredden vid däck, däckets höjd, bottnens höjd, bottnens bredd som andel]. Bordläggningen är
 * mjukt rundad, och band ger färgen för varje bord nerifrån och upp. Däcket ligger lite under relingen.
 */
export function skrov(fig, snitt, band, dack, { rund = 2.6, under = 0.01 } = {}) {
  const N = 48, kurvor = [1, 2, 3, 4].map(k => kurva(snitt, k));
  const vid = i => { const p = kurvor.map(f => f(i / N)); return { x: p[0].x, b: Math.max(0, p[0].y), topp: p[1].y, botten: p[2].y, smal: p[3].y }; };
  const M = band.length;
  // Två punkter per bord, så att skarven mellan borden blir skarp
  const hojder = band.flatMap((_, k) => [k / M, (k + 0.999) / M]);
  const rad = (i, sida) => { const s = vid(i); return hojder.map(t => [s.x, s.botten + (s.topp - s.botten) * t, sida * s.b * (s.smal + (1 - s.smal) * (1 - (1 - t) ** rund))]); };
  for (const sida of [-1, 1]) yta(fig, Array.from({ length: N + 1 }, (_, i) => rad(i, sida)), (i, k) => band[k >> 1]);
  for (const i of [0, N]) { const a = rad(i, -1), b = rad(i, 1); yta(fig, [a, b], (_, k) => band[k >> 1]); } // akterspegeln och stäven
  yta(fig, Array.from({ length: N + 1 }, (_, i) => { const s = vid(i); return [[s.x, s.topp - under, -s.b * 0.98], [s.x, s.topp - under, s.b * 0.98]]; }), () => dack);
}

/** Mötet mellan skrov och yta: en mjuk skugga, eller ett tunt skum, som tonar ut från skrovet, så att skeppet ligger i havet och inte svävar. */
function vattenlinje(fig, langd, bredd, farg = 0x06121c, styrka = 0.55) {
  const N = 48, lagen = [], farger = [], index = [], c = new THREE.Color(farg);
  for (const [k, a] of [[0.9, styrka], [1.04, styrka * 0.55], [1.2, 0]]) for (let i = 0; i <= N; i++) {
    const v = i / N * Math.PI * 2;
    lagen.push(Math.cos(v) * langd / 2 * (1 + (k - 1) * 0.4), 0.002, Math.sin(v) * bredd / 2 * (1 + (k - 1) * 2.2)); farger.push(c.r, c.g, c.b, a);
  }
  for (const r of [0, 1]) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i; index.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(lagen, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(farger, 4)); geo.setIndex(index);
  fig.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
}

/** Skattflottans skepp: sex master men bara tre satta segel, som på bilden från omkring 1420. Mattsegel med spröt, trubbig för, högt akterskepp och balanserat roder. */
export function skattskepp(fig) {
  vattenlinje(fig, 1.02, 0.23);
  const MORKT = 0x3a2a1c, BORD = [0x3b2a1e, 0x4a3424, 0x553c29, 0x4c3525, 0x5d432d, 0x523a28, 0x64482f, 0x6d5036], DACK = 0x9a7d56;
  skrov(fig, [[-0.5, 0.062, 0.265, 0.1, 0.55], [-0.42, 0.083, 0.225, 0.02, 0.35], [-0.2, 0.1, 0.16, -0.01, 0.3], [0.12, 0.1, 0.145, -0.01, 0.3], [0.36, 0.084, 0.18, 0.015, 0.35], [0.47, 0.055, 0.235, 0.1, 0.6]], BORD, DACK);
  const del = (geo, farg, x, y, z = 0) => stenDel(fig, geo, farg, x, y, z, false);
  // Akterskeppet i två våningar med låga välvda tak, backen i fören och rodret
  const hus = (x, y, b, h, d) => {
    del(lada(b, h, d), 0x6b4d33, x, y + h / 2);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) del(lada(b * 0.13, h * 0.45, 0.002), MORKT, x + b * (i - 1.5) * 0.23, y + h * 0.5, s * d / 2); // fönsterluckor
    const tak = del(new THREE.CylinderGeometry(d * 0.75, d * 0.75, b * 1.08, 12, 1, true, -0.8, 1.6), 0x7d6547, x, y + h - d * 0.5);
    tak.rotation.set(0, 0, Math.PI / 2); tak.rotation.order = 'YXZ'; tak.rotation.x = Math.PI / 2; tak.material.side = THREE.DoubleSide;
  };
  hus(-0.385, 0.2, 0.17, 0.055, 0.135);
  hus(-0.43, 0.262, 0.085, 0.045, 0.105);
  del(lada(0.07, 0.16, 0.012), MORKT, -0.515, 0.085);
  const mast = (x, topp, z, l) => { const m = del(stolpe(0.0035, 0.0075, topp - 0.13, 8), 0x4a3522, x + Math.sin(l) * topp / 2, (topp + 0.13) / 2, z); m.rotation.z = -l; };
  // De sex masterna står växelvis åt sidorna; tre av dem har segel
  mast(0.42, 0.47, 0.02, 0.14); mast(-0.33, 0.58, -0.03, -0.03); mast(-0.455, 0.52, 0.03, -0.07);
  for (const [x, topp, b, z, l] of [[0.27, 0.7, 0.21, -0.02, 0.06], [0.05, 0.94, 0.28, 0.02, 0.01], [-0.17, 0.8, 0.23, -0.02, -0.02]]) {
    mast(x, topp + 0.03, z, l);
    const segel = new THREE.Group();
    segel.position.set(x, 0.235, z + 0.012); segel.rotation.set(0, 0.35, -l); fig.add(segel);
    const h = topp - 0.27, V = 7, SPALT = 10;
    // Förliket är nästan rakt, akterliket rundat och bågigt mellan spröten, och överkanten stiger akterut
    const punkt = (u, v) => {
      const bage = 0.016 * Math.abs(Math.sin(Math.PI * v * V)), bak = -b * (0.6 + 0.2 * Math.sin(Math.PI * Math.min(1, v * 0.9) ** 1.1) - 0.26 * v ** 3) - bage, fram = b * (0.34 - 0.1 * v ** 2) + bage * 0.3;
      const X = fram + (bak - fram) * u;
      return [X, h * v * (0.88 + 0.16 * u), b * 0.17 * Math.sin(Math.PI * u ** 0.8) * (0.5 + 0.5 * Math.sin(Math.PI * (0.15 + 0.75 * v)))];
    };
    const rader = Array.from({ length: V * 4 + 1 }, (_, i) => Array.from({ length: SPALT + 1 }, (_, k) => punkt(k / SPALT, i / (V * 4))));
    const NYANS = [0xefe5ca, 0xe8dcbd, 0xf2e9d1, 0xe5d9b9, 0xede2c5, 0xe9ddbf, 0xf3ead3];
    yta(segel, rader, i => (i % 4 === 0 ? 0xc9ba94 : NYANS[Math.min(V - 1, i >> 2)]));
    for (let i = 0; i <= V; i++) { // spröten följer dukens buk
      const c = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, k) => new THREE.Vector3(...punkt(k / 6, i / V))));
      stenDel(segel, new THREE.TubeGeometry(c, 10, i === 0 || i === V ? 0.0045 : 0.0028, 5), 0x6a5236, 0, 0, 0.002, false);
    }
  }
}

/**
 * Titanic i rätt proportioner: 269 m lång, 28 m bred, båtdäcket 18 m och skorstenarna 43 m över vattnet. Mörkt skrov, vita överbyggnader, fyra
 * gulbruna skorstenar med svart topp och två master. Utan kant blir en liten figur ljusare.
 */
export function atlantangare(fig, kant = true) {
  const SKROV = 0x3a3d45, VITT = 0xf4efe2, GULBRUN = 0xd9a55a, SVART = 0x1c1a19, DACK = 0xb98d55;
  // Skummet i vattenlinjen skiljer det mörka skrovet från det mörka havet
  const skum = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0xa9c4cf }));
  skum.rotation.x = -Math.PI / 2; skum.scale.set(0.515, 0.062, 1); skum.position.y = 0.001; fig.add(skum);
  skrov(fig, [[-0.5, 0.022, 0.047, 0.012, 0.5], [-0.46, 0.04, 0.045, 0, 0.7], [-0.36, 0.052, 0.043, 0, 0.95], [0.25, 0.052, 0.043, 0, 0.95], [0.4, 0.036, 0.047, 0, 0.8], [0.5, 0.003, 0.054, 0, 0.6]], SKROV);
  for (const [b, h, d, farg, x, y] of [[0.7, 0.006, 0.1, VITT, -0.03, 0.046], [0.56, 0.014, 0.088, VITT, -0.01, 0.056], [0.5, 0.012, 0.078, VITT, 0, 0.069], [0.12, 0.012, 0.07, VITT, -0.38, 0.054], [0.49, 0.002, 0.07, DACK, 0, 0.076]])
    stenDel(fig, lada(b, h, d), farg, x, y, 0, kant && h > 0.01);
  for (const x of [0.19, 0.065, -0.06, -0.185]) { // skorstenarna lutar lite bakåt
    const s = new THREE.Group(); s.position.set(x, 0.075, 0); s.rotation.z = 0.1; s.scale.z = 0.75; fig.add(s);
    stenDel(s, stolpe(0.014, 0.014, 0.064, 14), GULBRUN, 0, 0.032, 0, false);
    stenDel(s, stolpe(0.0145, 0.0145, 0.02, 14), SVART, 0, 0.074, 0, false);
  }
  for (const [x, h] of [[0.34, 0.16], [-0.36, 0.16]]) stenDel(fig, stolpe(0.002, 0.003, h, 6), 0x6b4a2b, x, 0.045 + h / 2, 0, false).rotation.z = 0.1;
}

/** Isberget i samma skala (1 = 269 m): 125 m långt och 26 m högt med två toppar. Långsidan mot fartyget ligger åt -z, med närmaste punkten i origo. */
export function isberg(fig) {
  const L = 0.232, H = 0.097, D = 0.15, vid = [], index = [], n = 14;
  const hojd = (u, v) => Math.max(0.62 * Math.exp(-(((u + 0.32) / 0.26) ** 2) - (v / 0.55) ** 2), Math.exp(-(((u - 0.3) / 0.3) ** 2) - ((v - 0.1) / 0.5) ** 2)) + 0.2;
  for (const [r, lyft] of [[1, 0], [0.93, 0.3], [0.62, 0.8], [0.3, 1]]) for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, ojamn = 1 + 0.07 * Math.sin(i * 2.4) * (r < 1 ? 1 : 0.5), u = Math.cos(a) * r * ojamn, v = Math.sin(a) * r * ojamn;
    vid.push(u * L, lyft * hojd(u, v) * H * (1 + 0.12 * Math.sin(i * 3.7 + r * 9)), v * D / 2 + D / 2 * 1.04);
  }
  vid.push(0, hojd(0, 0) * H, D / 2 * 1.04);
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; index.push(a, a + n, b, b, a + n, b + n); }
  for (let i = 0; i < n; i++) index.push(3 * n + i, 4 * n, 3 * n + (i + 1) % n);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vid, 3)); geo.setIndex(index);
  const is = new THREE.Mesh(geo.toNonIndexed(), new THREE.MeshLambertMaterial({ color: 0xe6f1f4, emissive: 0x2a3d48, flatShading: true, side: THREE.DoubleSide }));
  is.geometry.computeVertexNormals(); fig.add(is);
  const skum = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x5f93a8 }));
  skum.rotation.x = -Math.PI / 2; skum.scale.set(L * 1.05, D / 2 * 1.06, 1); skum.position.set(0, 0.0005, D / 2 * 1.04); fig.add(skum);
}

/** Formerna i provläget 3D-figurer (händelsens fält figure). */
export const skepp = {
  'treasure-junk'(fig) {
    const skrovet = new THREE.Group();
    skrovet.scale.setScalar(1.25);
    skattskepp(skrovet);
    fig.add(skrovet);
  },
  'ocean-liner'(fig) { // höjden är överdriven, så att fartyget syns i den lilla figuren
    stenDel(fig, stolpe(0.6, 0.62, 0.05, 20), 0x2f7fb8, 0, 0.025, 0).scale.z = 0.5;
    const fartyg = new THREE.Group();
    fartyg.position.y = 0.05; fartyg.scale.set(1.25, 3, 2);
    atlantangare(fartyg, false);
    fig.add(fartyg);
  },
};
