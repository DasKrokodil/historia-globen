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
  // Akterskeppet i två våningar med låga välvda tak och rodret
  const hus = (x, y, b, h, d) => {
    del(lada(b, h, d), 0x6b4d33, x, y + h / 2);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) del(lada(b * 0.13, h * 0.45, 0.002), MORKT, x + b * (i - 1.5) * 0.23, y + h * 0.5, s * d / 2); // fönsterluckor
    const tak = del(new THREE.CylinderGeometry(d * 0.75, d * 0.75, b * 1.08, 12, 1, true, -0.8, 1.6), 0x7d6547, x, y + h - d * 0.5);
    tak.rotation.set(0, 0, Math.PI / 2); tak.rotation.order = 'YXZ'; tak.rotation.x = Math.PI / 2; tak.material.side = THREE.DoubleSide;
  };
  hus(-0.385, 0.2, 0.17, 0.055, 0.135);
  hus(-0.43, 0.262, 0.085, 0.045, 0.105);
  del(lada(0.07, 0.16, 0.012), MORKT, -0.5, 0.085);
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
 * En enkel segelbåt för en resa där källorna inte säger vilken sorts fartyg det var (#4901): ett lågt, smalt skrov med högre för och akter och ett
 * enda trekantigt segel på en sned rå. Illustration, ingen rekonstruktion av ett visst fartyg.
 */
export function segelbat(fig) {
  vattenlinje(fig, 1.02, 0.2);
  const BORD = [0x5a4129, 0x6a4d30, 0x76573a, 0x6a4d30], DACK = 0xa98a5e;
  skrov(fig, [[-0.5, 0.05, 0.2, 0.09, 0.45], [-0.38, 0.075, 0.15, 0.03, 0.35], [-0.1, 0.09, 0.115, 0.0, 0.3], [0.2, 0.08, 0.125, 0.0, 0.3], [0.42, 0.045, 0.2, 0.07, 0.4], [0.5, 0.012, 0.3, 0.2, 0.5]], BORD, DACK);
  const del = (geo, farg, x, y, z = 0) => stenDel(fig, geo, farg, x, y, z, false);
  const mast = del(stolpe(0.006, 0.011, 0.42, 8), 0x4a3522, 0.04, 0.33); // kort mast mitt i båten
  mast.rotation.z = 0;
  // Segelrån sluttar uppåt mot fören; seglet hänger under den och bukar sig lite
  const A = [0.36, 0.2], B = [-0.02, 0.92], C = [-0.44, 0.24];
  const rader = Array.from({ length: 13 }, (_, i) => {
    const v = i / 12;
    return Array.from({ length: 9 }, (_, k) => {
      const u = k / 8, x = (A[0] + (C[0] - A[0]) * u) * (1 - v) + B[0] * v, y = (A[1] + (C[1] - A[1]) * u) * (1 - v) + B[1] * v;
      return [x, y, 0.07 * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)) ** 0.7];
    });
  });
  yta(fig, rader, (i, k) => ((i + k) % 6 === 0 ? 0xd9ccac : 0xefe5ca));
  const ra = new THREE.CatmullRomCurve3([new THREE.Vector3(A[0], A[1], 0.004), new THREE.Vector3(B[0], B[1], 0.004)]);
  stenDel(fig, new THREE.TubeGeometry(ra, 6, 0.0075, 5), 0x6a5236, 0, 0, 0, false);
}

/** En rad fönster eller ventiler längs en sida: ljus vägg med mörka rutor, en tunn yta i stället för många delar. */
function fonsterrad(fig, x0, x1, y, h, z, antal, vagg, ruta) {
  const kol = Array.from({ length: antal * 2 }, (_, i) => [i / (antal * 2), (i + 0.98) / (antal * 2)]).flat();
  yta(fig, [[y - h / 2], [y + h / 2]].map(([hojd]) => kol.map(u => [x0 + (x1 - x0) * u, hojd, z])), (_, k) => ((k >> 1) % 2 ? ruta : vagg));
}

/**
 * Titanic i rätt proportioner: 269 m lång, 28 m bred, båtdäcket 18 m och skorstenarna 43 m över vattnet. Mörkt skrov med hög back och akter, vita
 * överbyggnader, livbåtar på båtdäcket, fyra ovala gulbruna skorstenar med svart topp och två master.
 */
export function atlantangare(fig) {
  const VITT = 0xdcd8cc, RUTA = 0x4b545c, GULBRUN = 0xb98a4e, SVART = 0x1b1a1b, DACK = 0x9c8a6c;
  vattenlinje(fig, 1.02, 0.118, 0xb9ced4, 0.5);
  skrov(fig, [[-0.5, 0.02, 0.047, 0.018, 0.3], [-0.47, 0.036, 0.046, 0.002, 0.35], [-0.38, 0.05, 0.041, -0.004, 0.75], [-0.2, 0.052, 0.04, -0.004, 0.95], [0.2, 0.052, 0.04, -0.004, 0.95], [0.36, 0.041, 0.043, -0.004, 0.7], [0.46, 0.017, 0.049, -0.004, 0.4], [0.5, 0.0015, 0.053, -0.004, 0.5]],
    [0x232428, 0x26282c, 0x2a2c31, 0x2d3036, 0x31343a, 0x34373d, 0x8f8b80], DACK, { rund: 7, under: 0.003 });
  const del = (geo, farg, x, y, z = 0, f = fig) => stenDel(f, geo, farg, x, y, z, false);
  // Däcken: kortare ju högre upp, med rundad front och rader av fönster. Taket är trä
  for (const [x0, x1, y, h, d, n] of [[-0.335, 0.28, 0.038, 0.011, 0.094, 60], [-0.302, 0.265, 0.049, 0.01, 0.088, 56], [-0.302, 0.263, 0.059, 0.0085, 0.08, 52]]) {
    const l = x1 - x0, form = new THREE.Shape(); // sett uppifrån
    form.moveTo(-l / 2, -d / 2); form.lineTo(l / 2 - 0.02, -d / 2); form.quadraticCurveTo(l / 2 + 0.006, 0, l / 2 - 0.02, d / 2); form.lineTo(-l / 2, d / 2);
    const geo = new THREE.ExtrudeGeometry(form, { depth: h - 0.0012, bevelEnabled: false, curveSegments: 8 }); geo.rotateX(-Math.PI / 2);
    del(geo, VITT, (x0 + x1) / 2, y);
    const tak = new THREE.ShapeGeometry(form, 8); tak.rotateX(-Math.PI / 2);
    del(tak, DACK, (x0 + x1) / 2, y + h - 0.0009);
    for (const s of [-1, 1]) fonsterrad(fig, x0 + 0.006, x1 - 0.026, y + h * 0.5, h * 0.42, s * (d / 2 + 0.0004), n, VITT, RUTA);
  }
  del(lada(0.024, 0.009, 0.062), VITT, 0.235, 0.072); // bryggan
  for (const [x, b] of [[0.11, 0.06], [-0.01, 0.05], [-0.13, 0.06], [-0.24, 0.05]]) del(lada(b, 0.006, 0.03), VITT, x, 0.0705);
  del(lada(0.055, 0.012, 0.062), VITT, -0.405, 0.046); // däckshuset akterut
  for (const [x, b] of [[0.31, 0.03], [0.37, 0.022], [-0.36, 0.024]]) del(lada(b, 0.004, 0.026), 0x6d6455, x, 0.044); // lastluckorna
  // Livbåtarna: på varje sida fyra förut och fyra akterut
  for (const s of [-1, 1]) for (const x of [0.217, 0.192, 0.167, 0.142, -0.205, -0.23, -0.255, -0.28]) {
    const bat = del(new THREE.SphereGeometry(1, 8, 6), 0xe4e0d4, x, 0.0705, s * 0.0365); bat.scale.set(0.0105, 0.0032, 0.0042);
  }
  for (const x of [0.165, 0.055, -0.055, -0.165]) { // skorstenarna: ovala, lite bakåtlutade
    const s = new THREE.Group(); s.position.set(x, 0.066, 0); s.rotation.z = 0.12; s.scale.z = 0.76; fig.add(s);
    del(stolpe(0.0125, 0.0128, 0.071, 20), GULBRUN, 0, 0.0355, 0, s);
    del(stolpe(0.0127, 0.0127, 0.021, 20), SVART, 0, 0.0828, 0, s);
    del(stolpe(0.0134, 0.0134, 0.002, 20), 0x3a2f24, 0, 0.0935, 0, s);
  }
  const mast = (x, topp) => { const m = del(stolpe(0.0011, 0.0024, topp - 0.04, 8), 0x7a6244, x - (topp - 0.04) * 0.05, (topp + 0.04) / 2); m.rotation.z = 0.1; return [x - (topp - 0.04) * 0.1, topp, 0]; };
  const [a, b] = [mast(0.325, 0.225), mast(-0.315, 0.22)];
  // Stagen från masterna till för, akter och sidor. Mellan topparna: antenntrådarna, förenklade till en
  const stag = new THREE.BufferGeometry(); stag.setAttribute('position', new THREE.Float32BufferAttribute([...a, 0.48, 0.055, 0, ...b, -0.48, 0.05, 0, ...a, ...b, ...a, 0.288, 0.045, 0.038, ...a, 0.288, 0.045, -0.038, ...b, -0.345, 0.042, 0.036, ...b, -0.345, 0.042, -0.036], 3));
  fig.add(new THREE.LineSegments(stag, new THREE.LineBasicMaterial({ color: 0x46525b })));
}

/** Isberget i samma skala (1 = 269 m): 125 m långt och 26 m högt med två toppar. Långsidan mot fartyget ligger åt -z, med närmaste punkten i origo. */
export function isberg(fig) {
  const L = 0.2455, H = 26 / 269, D = 0.15, RINGAR = 12, N = 44;
  const brus = (x, y) => Math.sin(x * 5.1 + y * 3.3) * 0.5 + Math.sin(x * 11.7 - y * 8.1 + 1.3) * 0.3 + Math.sin(x * 23 + y * 19 + 0.4) * 0.2;
  const topp = (u, v, tu, tv, bu, bv) => Math.max(0, 1 - Math.hypot((u - tu) / bu, (v - tv) / bv)) ** 0.85;
  const rader = Array.from({ length: RINGAR + 1 }, (_, r) => Array.from({ length: N + 1 }, (_, i) => {
    const a = i % N / N * Math.PI * 2, q = 1 - (r / RINGAR) ** 1.25, kant = 0.92 + 0.08 * brus(Math.cos(a) * 1.3, Math.sin(a) * 1.3);
    const u = Math.cos(a) * q * kant, v = Math.sin(a) * q * kant;
    // Branta sidor närmast vattnet, en sadel mellan en hög och en låg topp
    const sida = Math.min(1, (1 - q) * 5), h = sida * (0.2 + 0.72 * topp(u, v, 0.28, 0.1, 0.62, 0.95) + 0.5 * topp(u, v, -0.45, -0.05, 0.42, 0.8)) * (1 + 0.16 * brus(u * 2, v * 2));
    return [u * L, h, v * D / 2 + D / 2 * 1.02];
  }));
  const hogst = Math.max(...rader.flat().map(p => p[1])), blek = new THREE.Color(0xf1f6f6), bla = new THREE.Color(0x8fb4c4);
  for (const p of rader.flat()) p[1] *= H / hogst;
  const is = yta(fig, rader, (r, i) => blek.clone().lerp(bla, Math.max(0, 0.75 - rader[r][i][1] / H * 1.5) + 0.12 * brus(i * 0.9, r * 1.7)), true);
  is.material.emissive.set(0x24343c);
  const skum = new THREE.Group(); skum.position.z = D / 2 * 1.02; fig.add(skum); vattenlinje(skum, L * 1.86, D, 0x9cc0cc, 0.45);
}

/** Formerna i provläget 3D-figurer (händelsens fält figure). */
export const skepp = {
  'sailboat'(fig) { segelbat(fig); },
  'treasure-junk'(fig) {
    const skrovet = new THREE.Group();
    skrovet.scale.setScalar(1.25);
    skattskepp(skrovet);
    fig.add(skrovet);
  },
  'ocean-liner'(fig) { // höjden är överdriven, så att fartyget syns i den lilla figuren
    const fartyg = new THREE.Group();
    fartyg.scale.set(1.35, 2.2, 1.7);
    atlantangare(fartyg);
    fig.add(fartyg);
  },
};
