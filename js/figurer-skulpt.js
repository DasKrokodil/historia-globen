// Människor och hästar i provläget 3D-figurer, skulpterade i kod (#4906): kroppen och kläderna är en sammanhängande yta med veck och
// skugga i vecken (samma matematik som dinosaurierna, js/jordens-skulptur.js), och hårda föremål (sköld, vapen) är egna tunna former.
// Bara byggdelar: vad en figur har på sig och varför står i js/figurer-krigare.js. +y är upp, +z fram, sulorna i y = 0, figurens högra
// sida är -x. En stående människa är 1,4 hög.
import { THREE } from './globe.js';
import { kedja, kropp, skulptera, bland, brus, mjuk } from './jordens-skulptur.js';

export const hex = h => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
/** Kroppens ton på huvud, händer och bara ben: en och samma stenton för alla figurer. Den är ingen hudfärg. */
export const STEN = 0x989590;

/** Alla färger dras mot en gemensam varm gråton, så att figurerna hör ihop och läses som typer. */
export const dampa = ([r, g, b]) => { const l = 0.3 * r + 0.59 * g + 0.11 * b; return bland([r, g, b], [l * 1.04, l * 0.985, l * 0.9], 0.36); };

/** En form i eget läge: avståndet räknas i formens koordinater. halv är halva måttet på lådan runt formen. */
function iLage(avstand, halv, mitt, { pos = [0, 0, 0], rot = [0, 0, 0], ordning = 'XYZ' }, resten) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot, ordning)), new THREE.Vector3(1, 1, 1));
  const e = m.clone().invert().elements, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], v = new THREE.Vector3();
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
    v.set(mitt[0] + a * halv[0], mitt[1] + b * halv[1], mitt[2] + c * halv[2]).applyMatrix4(m).toArray().forEach((q, i) => { lo[i] = Math.min(lo[i], q); hi[i] = Math.max(hi[i], q); });
  }
  return { ...resten, lo, hi, avstand: (x, y, z) => avstand(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]) };
}

/**
 * Plagg, hjälm eller hatt: ovala tvärsnitt [y, halv bredd, halvt djup, mitt x, mitt z] nedifrån och upp, raka i ändarna.
 * veck: { n, djup, fas } är lodräta veck som växer nedåt från översta snittet (eller från höjden fran). ring: { hojd, djup } är liggande band.
 */
export function plagg(snitt, { veck = null, ring = null, k = 0.008, del = 'tyg', ...lage } = {}) {
  const s = snitt.map(q => [q[0], q[1], q[2], q[3] ?? 0, q[4] ?? 0]), y0 = s[0][0], y1 = s[s.length - 1][0], topp = veck?.fran ?? y1;
  const avstand = (x, y, z) => {
    const yy = Math.max(y0, Math.min(y1, y));
    let i = 0; while (i < s.length - 2 && yy > s[i + 1][0]) i++;
    const a = s[i], b = s[i + 1], t = (yy - a[0]) / (b[0] - a[0] || 1), m = j => a[j] + (b[j] - a[j]) * t;
    let rx = m(1), rz = m(2);
    const dx = x - m(3), dz = z - m(4);
    if (veck && yy < topp) {
      const v = Math.atan2(dx / rx, dz / rz), w = Math.min(1, (topp - yy) / (topp - y0));
      const u = veck.djup * w * (Math.sin(v * veck.n + (veck.fas ?? 0) + Math.sin(v * 2 + yy * 5) * 0.9) + 0.45 * Math.sin(v * (veck.n * 2 - 3) + yy * 9));
      rx += u; rz += u;
    }
    if (ring) { const u = ((yy - y0) / ring.hojd) % 1; rx += ring.djup * (1 - u); rz += ring.djup * (1 - u); } // varje band skjuter ut nertill
    const sida = (Math.hypot(dx / rx, dz / rz) - 1) * Math.min(rx, rz) * 0.85, lock = Math.max(y0 - y, y - y1);
    return Math.hypot(Math.max(sida, 0), Math.max(lock, 0)) + Math.min(Math.max(sida, lock), 0);
  };
  const ut = (veck?.djup ?? 0) * 1.5 + (ring?.djup ?? 0);
  const lo = [Math.min(...s.map(q => q[3] - q[1])) - ut, y0, Math.min(...s.map(q => q[4] - q[2])) - ut];
  const hi = [Math.max(...s.map(q => q[3] + q[1])) + ut, y1, Math.max(...s.map(q => q[4] + q[2])) + ut];
  return iLage(avstand, lo.map((l, i) => (hi[i] - l) / 2), lo.map((l, i) => (hi[i] + l) / 2), lage, { k, del });
}

/** Platta med rundade kanter: halva måtten [x, y, z] och kantens radie. */
export function platta([a, b, c], { r = 0.008, k = 0.004, del = 'platta', ...lage } = {}) {
  const avstand = (x, y, z) => {
    const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, s = Math.abs(z) - c + r;
    return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
  };
  return iLage(avstand, [a, b, c], [0, 0, 0], lage, { k, del });
}

/** Ledernas läge i en lugn hållning med tyngden på höger ben. Ett läge kan bytas ut: { hand: [höger, vänster], bage: […] }. */
export function hallning(o = {}) {
  return {
    hoft: [[-0.066, 0.74, 0], [0.07, 0.735, 0.005]], kna: [[-0.08, 0.41, 0.012], [0.108, 0.42, 0.062]],
    vrist: [[-0.086, 0.065, -0.015], [0.132, 0.065, 0.012]], ta: [[-0.115, 0.024, 0.125], [0.195, 0.024, 0.14]],
    axel: [[-0.142, 1.125, 0], [0.146, 1.118, 0]], bage: [[-0.2, 0.9, -0.02], [0.205, 0.89, -0.01]], hand: [[-0.22, 0.72, 0.12], [0.22, 0.71, 0.1]], ...o,
  };
}
const mitt = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Kroppen utan kläder. delar ger ytans namn per kroppsdel (färgen): huvud, bal, overarm, underarm, hand, lar, vad, fot. tjock: plaggets tjocklek på armar och ben. */
export function manniska(h, { delar = {}, tjock = {}, huvud = true } = {}) {
  const d = n => delar[n] ?? 'kropp', t = n => tjock[n] ?? 0, ut = [
    kedja([[0, 0.75, 0, 0.076, 1.4], [0, 0.88, 0.004, 0.068, 1.4], [0, 1.02, 0.008, 0.08, 1.5], [0, 1.11, 0, 0.066, 1.95]], { k: 0.03, del: d('bal') }),
  ];
  for (const i of [0, 1]) {
    const { hoft, kna, vrist, ta, axel, bage, hand } = Object.fromEntries(Object.entries(h).map(([n, v]) => [n, v[i]]));
    const vad = mitt(kna, vrist, 0.32), a = 0.01;
    ut.push(
      kedja([[...hoft, 0.068 + t('lar')], [...mitt(hoft, kna, 0.5), 0.061 + t('lar')], [...kna, 0.044 + t('lar')]], { k: 0.02, del: d('lar') }),
      kedja([[...kna, 0.043 + t('vad')], [vad[0], vad[1], vad[2] - a, 0.047 + t('vad')], [...vrist, 0.028 + t('vad')]], { k: 0.012, del: d('vad') }),
      kedja([[...vrist, 0.031 + t('fot')], [...mitt(vrist, ta, 0.55).map((v, j) => (j === 1 ? 0.034 : v)), 0.032 + t('fot')], [...ta, 0.022 + t('fot')]], { k: 0.012, del: d('fot') }),
      kedja([[...axel, 0.043 + t('overarm') * 0.8], [...mitt(axel, bage, 0.5), 0.037 + t('overarm')], [...bage, 0.03 + t('overarm')]], { k: 0.025, del: d('overarm') }),
      kedja([[...bage, 0.03 + t('underarm')], [...mitt(bage, hand, 0.35), 0.032 + t('underarm')], [...mitt(bage, hand, 0.86), 0.023 + t('underarm') * 1.2]], { k: 0.01, del: d('underarm') }),
      kedja([[...mitt(bage, hand, 0.92), 0.022], [...hand, 0.029], [hand[0], hand[1] - 0.012, hand[2] + 0.014, 0.024]], { k: 0.01, del: d('hand') }),
    );
  }
  if (huvud) ut.push(
    kedja([[0, 1.14, -0.008, 0.044, 1.1], [0, 1.24, 0.004, 0.038]], { k: 0.025, del: d('huvud') }),
    kedja([[0, 1.272, 0.012, 0.054, 0.94], [0, 1.325, -0.004, 0.067, 0.9]], { k: 0.015, del: d('huvud') }),
    kedja([[0, 1.243, 0.034, 0.029, 1.25], [0, 1.29, 0.042, 0.03, 1.1]], { k: 0.03, del: d('huvud') }), // hakan och ansiktets plan, inga drag
  );
  return ut;
}

/** Hårda föremål i ett enda nät med färg per punkt. */
export class Foremal {
  pos = []; norm = []; farg = [];
  /** geo i läget { pos, rot, skala }; farg är ett hexvärde eller en funktion (x, y, z i formens koordinater) → hexvärde. */
  lagg(geo, farg, { pos = [0, 0, 0], rot = [0, 0, 0], skala = [1, 1, 1] } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, c = new THREE.Color(), v = new THREE.Vector3();
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...skala)), nm = new THREE.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.setRGB(...dampa(hex(typeof farg === 'function' ? farg(v.x, v.y, v.z) : farg)), THREE.SRGBColorSpace);
      this.farg.push(c.r, c.g, c.b);
      this.pos.push(...v.applyMatrix4(m).toArray());
      this.norm.push(...v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray());
    }
    return this;
  }
  /** Rund stav mellan två punkter. */
  stav(a, b, r, farg, r2 = r) {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran), l = d.length();
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    return this.lagg(new THREE.CylinderGeometry(r2, r, l, 8), farg, { pos: fran.addScaledVector(d, 0.5).toArray(), rot: [e.x, e.y, e.z] });
  }
  /** Tunn form ur en kontur [x, y], med tjockleken t och slipad egg om vass anges. */
  blad(punkter, t, farg, lage = {}, vass = 0) {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(punkter.map(([x, y]) => new THREE.Vector2(x, y))), vass ? { depth: t * 0.3, bevelThickness: t * 0.35, bevelSize: vass, bevelOffset: -vass, bevelSegments: 1 } : { depth: t, bevelEnabled: false });
    g.translate(0, 0, vass ? -t * 0.15 : -t / 2);
    return this.lagg(g, farg, lage);
  }
  geometri() {
    const g = new THREE.BufferGeometry();
    for (const [namn, v] of [['position', this.pos], ['normal', this.norm], ['color', this.farg]]) g.setAttribute(namn, new THREE.Float32BufferAttribute(v, 3));
    return g;
  }
}

/**
 * Bygger figuren i små steg (en generator, så att kartan inte hackar). former: kedjor, plagg och plattor; farger: ytans namn → hexvärde
 * eller funktion({ x, y, z, nx, ny, nz, n }) → [r, g, b]; foremal: funktion som fyller ett Foremal. fig.userData.steg: grövre nät för trupper (js/figurer-trupper.js).
 * fri: en kroppsdel i egna koordinater, utan mörkare ton mot marken (js/figurer-arter.js).
 */
export function* skulpt(fig, { former, farger, foremal = null, steg = fig.userData.steg ?? 0.0105, fri = false }) {
  const f = kropp(former), slitet = hex(0x3a3128);
  f.lo = f.lo.map(v => v - 0.015); f.hi = f.hi.map(v => v + 0.015); // mjuka övergångar buktar ut lite utanför formernas egna lådor
  const m = yield* skulptera(f, q => {
    const n = brus(q.x * 26, q.y * 26, q.z * 26), c = farger[q.del] ?? STEN, bas = dampa(typeof c === 'function' ? c({ ...q, n }) : hex(c));
    return bland(bas, slitet, 0.1 * mjuk(0.45, 0.95, n) * (fri ? 0.4 : 1) + (fri ? 0 : 0.22 * (1 - mjuk(0, 0.35, q.y)))); // lite slitet, och mörkare nertill mot marken
  }, { steg, skrovlig: 0.0007, korn: 120 });
  const yta = new THREE.BufferGeometry();
  yta.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3));
  yta.setAttribute('normal', new THREE.Float32BufferAttribute(m.norm, 3));
  yta.setAttribute('color', new THREE.Float32BufferAttribute(m.farg, 3));
  yta.setIndex(m.index);
  const mat = extra => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, ...extra });
  fig.add(new THREE.Mesh(yta, mat()));
  if (foremal) { const b = new Foremal(); foremal(b); fig.add(new THREE.Mesh(b.geometri(), mat({ roughness: 0.6, side: THREE.DoubleSide }))); }
}
