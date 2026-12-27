// Ytan på väsendena i provläget Väsen (#5019): skrovlig hud, päls av riktiga strån, fjädrar, tyg och bark, så att de läses som levande varelser ur en
// gammal sagobok och inte som leksaker (DasKrokodil 2026-12-25). Bara byggdelar; vad varje väsen har för drag står i js/figurer-vasen.js.
import { THREE } from './globe.js';
import { kropp, kedja, skulptera, bland, brus, mjuk } from './jordens-skulptur.js';
import { hex } from './figurer-skulpt.js';

const { abs, sin, cos, max, PI } = Math;
const as = (x, y, z) => 1 - abs(2 * brus(x, y, z) - 1); // skarpa åsar: rynkor och barksprickor
/** Hur mycket ytan höjer sig i varje punkt, per sort. */
const FINT = 0.0098;
/** Nätets täthet på kartan, där en figur är högst 60 px bred. Kortets stora bild byggs med FINT. */
export const KARTSTEG = 0.0165;
const RELIEF = {
  pals: (x, y, z) => 0.012 * brus(x * 34, y * 9, z * 34) + 0.007 * brus(x * 80, y * 16, z * 80),
  har: (x, y, z) => 0.016 * as(x * 30, y * 5, z * 30),
  hud: (x, y, z) => 0.007 * brus(x * 22, y * 22, z * 22) - 0.005 * as(x * 30 + 3, y * 48, z * 30) ** 5,
  slat: (x, y, z) => 0.004 * brus(x * 14, y * 14, z * 14) + 0.0015 * brus(x * 60, y * 60, z * 60),
  vat: (x, y, z) => 0.006 * brus(x * 16, y * 16, z * 16) + 0.003 * brus(x * 60, y * 60, z * 60),
  vart: (x, y, z) => 0.012 * mjuk(0.62, 0.85, brus(x * 38, y * 38, z * 38)) + 0.004 * brus(x * 18, y * 18, z * 18),
  tyg: (x, y, z) => 0.012 * as(x * 11 + y * 2, y * 5, z * 11) + 0.003 * brus(x * 90, y * 90, z * 90),
  stock: (x, y, z) => 0.012 * as(x * 5, y * 45, z * 5) + 0.004 * brus(x * 40, y * 60, z * 40),
  bark: (x, y, z) => 0.022 * as(x * 20, y * 3.2, z * 20) + 0.006 * brus(x * 60, y * 20, z * 60),
  sten: (x, y, z) => 0.03 * brus(x * 8, y * 8, z * 8) + 0.012 * as(x * 17, y * 17, z * 17),
  dun: (x, y, z) => { const v = y * 30, n = Math.floor(v), a = Math.atan2(x, z) * 9 + (n % 2) * PI; return 0.012 * (1 - (v - n)) * (0.55 + 0.45 * abs(cos(a / 2))); },
};
/** Samma form med en skrovlig yta. */
const skrovlig = (form, sort) => {
  const bas = kropp([form]), r = RELIEF[sort], u = 0.03;
  return { ...form, lo: form.lo.map(v => v - u), hi: form.hi.map(v => v + u), avstand: (x, y, z) => { const d = bas(x, y, z); return d > 0.06 || d < -0.05 ? d - 0.008 : d - r(x, y, z); } };
};

/** Strån eller fjädrar som växer ur ytan: tunna blad som följer hårfästet och hänger. */
function stran(ytor, m, spec, grovt) {
  const pos = [], norm = [], farg = [], n = m.pos.length / 3, a = new THREE.Vector3(), nv = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Vector3(), lagg = (p, q, c, k) => { pos.push(p.x, p.y, p.z); norm.push(q.x, q.y, q.z); farg.push(c[0] * k, c[1] * k, c[2] * k); };
  let fro = 7; const slump = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647; };
  for (let i = 0; i < n; i++) {
    const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], sp = spec[ytor[i]];
    if (!sp || slump() > sp.tat || sp.dar?.(x, y, z) === false) continue;
    a.set(x, y, z); nv.set(m.norm[i * 3], m.norm[i * 3 + 1], m.norm[i * 3 + 2]);
    const dit = typeof sp.mot === 'function' ? sp.mot(x, y, z) : sp.mot ?? [0, -1, 0];
    d.set(...dit).addScaledVector(nv, -nv.dot(d) * 0.9).addScaledVector(nv, (sp.res ?? 0.45) * (sp.mot || nv.y < 0.5 ? 1 : 0.35)).add(s.set(slump() - 0.5, slump() - 0.5, slump() - 0.5).multiplyScalar(sp.stok ?? 0.5)).normalize();
    const l = sp.langd * (0.6 + 0.8 * slump()), b = (sp.bredd ?? 0.006) * grovt * (0.7 + 0.6 * slump()), sida = d.clone().cross(nv).normalize().multiplyScalar(b), k0 = 0.62 + 0.3 * slump(), k1 = k0 + 0.35 + 0.35 * slump();
    const c = [m.farg[i * 3], m.farg[i * 3 + 1], m.farg[i * 3 + 2]], rot = a.clone().addScaledVector(nv, -0.004), mitt = rot.clone().addScaledVector(d, l * 0.55), spets = rot.clone().addScaledVector(d, l).addScaledVector(s.set(0, -1, 0), l * (sp.hang ?? 0.25));
    const A = rot.clone().sub(sida), B = rot.clone().add(sida), C = mitt.clone().addScaledVector(sida, -0.8), D = mitt.clone().addScaledVector(sida, 0.8);
    for (const [p, k] of [[A, k0], [B, k0], [C, k1], [B, k0], [D, k1], [C, k1], [C, k1], [D, k1], [spets, k1 * 1.1]]) lagg(p, nv, c, k);
  }
  const g = new THREE.BufferGeometry();
  for (const [namn, v] of [['position', pos], ['normal', norm], ['color', farg]]) g.setAttribute(namn, new THREE.Float32BufferAttribute(v, 3));
  return g;
}

/**
 * Bygger ett väsen i små steg. ytor: delens namn → { farg, farg2, sort }: två toner som blandas i fläckar och sorten av skrovlighet. blot: våt och blank hud.
 * fig.userData.steg: grövre nät för kartan (KARTSTEG). mala: extra färg per punkt. har: strån per del (se stran). foremal: egna geometrier i en lista av [geometri, färg] i figurens mått.
 */
export function* levande(fig, { former, ytor, mala = null, har = {}, blot = false, foremal = [], steg = fig.userData.steg ?? fig.parent?.userData.steg ?? FINT }) {
  const grovt = steg / FINT; // färre men bredare strån på kartans lättare version
  const f = kropp(former.map(c => (ytor[c.del]?.sort ? skrovlig(c, ytor[c.del].sort) : c)));
  f.lo = f.lo.map(v => v - 0.02); f.hi = f.hi.map(v => v + 0.02);
  const m = yield* skulptera(f, q => {
    const y = ytor[q.del] ?? { farg: 0x77706a }, a = hex(y.farg), b = hex(y.farg2 ?? y.farg), n = brus(q.x * 13, q.y * 13, q.z * 13), fint = brus(q.x * 75, q.y * 75, q.z * 75);
    let c = bland(a, b, mjuk(0.25, 0.75, n)).map(v => v * (0.82 + 0.36 * fint));
    c = mala?.(q, c) ?? c;
    const gra = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; c = bland(c, [gra * 1.05, gra, gra * 0.9], 0.3); // dämpat, som i ett gammalt tryck
    return bland(c, [0.13, 0.11, 0.08], 0.28 * (1 - mjuk(0, 0.3, q.y)) + 0.2 * mjuk(0.55, 0.9, brus(q.x * 6 + 9, q.y * 6, q.z * 6))); // jord nertill och smuts i fläckar
  }, { steg, skrovlig: 0.0009, korn: 130 });
  yield;
  const namn = [];
  if (Object.keys(har).length) for (let i = 0; i < m.pos.length; i += 3) { if (i % 3000 === 0) yield; namn.push(f.nara(m.pos[i], m.pos[i + 1], m.pos[i + 2], 0.1).del(m.pos[i], m.pos[i + 1], m.pos[i + 2])); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m.norm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(m.farg, 3)); g.setIndex(m.index);
  const mat = extra => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: blot ? 0.45 : 0.95, metalness: 0, ...extra });
  fig.add(new THREE.Mesh(g, mat()));
  if (namn.length) fig.add(new THREE.Mesh(stran(namn, m, har, grovt), mat({ roughness: 0.9, side: THREE.DoubleSide })));
  for (const [geo, farg] of foremal) {
    const p = geo.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.65 + 0.5 * brus(x * 40, y * 12, z * 40); c.push(...hex(farg).map(v => (v * n) ** 2.2)); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    fig.add(new THREE.Mesh(geo, mat({ roughness: 0.85, side: THREE.DoubleSide })));
  }
  const lagst = new THREE.Box3().setFromObject(fig).min.y;
  for (const o of fig.children) o.geometry.translate(0, -lagst, 0);
}

/** Geometrier för föremål, redan på plats. */
export const stav = (a, b, r, r2 = r) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), 10, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return g.translate(...A.addScaledVector(d, 0.5).toArray()); };
export const svarvad = (profil, [x, y, z], n = 32) => new THREE.LatheGeometry(profil.map(p => new THREE.Vector2(...p)), n).translate(x, y, z);
export const lada = ([b, h, d], [x, y, z], rz = 0, ry = 0) => new THREE.BoxGeometry(b, h, d, 4, 4, 4).rotateZ(rz).rotateY(ry).translate(x, y, z);
/** En liten gran av risiga grenar. */
export const gran = ([x, y, z], h) => [[stav([x, y - 0.05, z], [x, y + h, z], 0.009, 0.002), 0x4a3b2a], ...Array.from({ length: 34 }, (_, i) => { const t = i / 34, v = i * 2.4, l = h * 0.36 * (1 - t) + 0.012, yy = y + h * (0.12 + 0.86 * t); return [stav([x, yy, z], [x + cos(v) * l, yy - l * 0.35, z + sin(v) * l], 0.013 * (1 - t) + 0.004, 0.001), i % 3 ? 0x3c4d32 : 0x2f4030]; })];
/** Former vridna runt en lodrät axel genom [x, z], till exempel ett huvud som ser åt sidan. */
export const vrid = (former, a, [x0, z0] = [0, 0]) => former.map(c => {
  const p = c.p.map(([x, y, z, r, b = 1]) => [x0 + (x - x0) * cos(a) + (z - z0) * sin(a), y, z0 - (x - x0) * sin(a) + (z - z0) * cos(a), r, b]), m = i => p.map(q => [q[i], q[3] * max(1, q[4])]);
  return { ...c, p, lo: [0, 1, 2].map(i => Math.min(...m(i).map(([v, r]) => v - r)) - c.k), hi: [0, 1, 2].map(i => max(...m(i).map(([v, r]) => v + r)) + c.k) };
});
/** Fyra fingrar och en tumme från handens mitt åt hållet v, spridda åt hållet s. grepp böjer dem åt hållet g. */
export const fingrar = ([x, y, z], v, s, g, { l = 0.07, r = 0.0105, grepp = 0.3, del = 'hud' } = {}) => [-1.5, -0.5, 0.5, 1.5, 3].map(i => {
  const tumme = i === 3, sid = (tumme ? 2.1 : i) * r * 1.75, lang = l * (tumme ? 0.7 : 1 - 0.1 * abs(i)), q = t => [x, y, z].map((c, n) => c + v[n] * lang * t * (1 - grepp * t * 0.5) + s[n] * sid * (1 + 0.35 * t) + g[n] * lang * grepp * t * t);
  return kedja([[...q(0.05), r * 1.15], [...q(0.55), r], [...q(1), r * 0.75]], { k: r * 0.6, del });
});
