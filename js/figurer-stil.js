// Gemensam stil för de stilla 3D-figurerna (#4906), så att ingen ser ut som en leksak: dämpade färger, jämna ytor med avfasade kanter, inga
// konturlinjer, ingen bottenplatta som inte finns på förlagan, och lite mörkare mot marken. Gäller automatiskt varje figur som är byggd med
// kantiga delar (stenDel i js/figurer-delar.js). Figurer med egna skulpterade ytor lämnas orörda.
import { THREE } from './globe.js';
import { dampa } from './figurer-skulpt.js';
import { bland, brus, mjuk } from './jordens-skulptur.js';

const KANT = 0x3b2813; // konturlinjernas färg i stenDel
/** Figurer där första delen hör till förlagan (terrass, podium, ram, vatten i en anläggning), eller där inget står utan den. */
export const MED_GRUND = new Set(['stupa', 'white-dome', 'golden-stupa', 'opera-shells', 'temple-of-heaven', 'five-roof-temple', 'mountain-terraces',
  'printing-press', 'telephone', 'steam-engine', 'simple-microscope', 'irrigation-channels', 'coil-magnet', 'glowing-tubes', 'stepped-reservoir',
  'floating-gardens', 'split-river-islet', 'ether-inhaler', 'pendulum-fax', 'phonautograph-funnel', 'tiered-water-clock', 'thermometer', 'open-book-lectern', 'numeral-book-page',
  'eye-pinhole-ray', 'home-computer', 'sphinx', 'monolith', 'poseidon', 'dragon-urn', 'ionic-great-temple', 'stepped-mausoleum', 'alhambra-court', 'graphite-pile', 'sextant-arc',
  'sundial-gnomon', 'torch-statue', 'king-statue', 'steam-train', 'gundestrup-cauldron', 'crater-lake', 'amphitheatre', 'plank-road']);
/** Farkoster i rymden: även stolpen de satt på tas bort, så att de hänger fritt ovanför sin skugga. */
export const FRITT = new Set(['satellite', 'pencil-satellite', 'vostok-sphere', 'drum-comsat', 'top-satellite', 'stage-satellite', 'antenna-ball', 'salyut-station', 'octagon-satellite',
  'polyhedron-satellite', 'mir-core', 'space-telescope', 'zarya-module', 'shenzhou-craft', 'cube-satellite', 'faceted-satellite', 'skylab-station', 'tiangong-station', 'planet-orb']);

/** Figurer vars plana ytor är kännetecknet: där blir bara kanterna av, ytorna jämnas inte ut. */
const PLANA_YTOR = new Set(['polyhedron-satellite', 'faceted-satellite']);

const langd = m => Math.hypot(...m);
const lika = (a, b) => { const p = a.attributes.position.array, q = b.attributes.position.array; return p.length === q.length && p.every((v, i) => Math.abs(v - q[i]) < 1e-6); };

/** Låda med avfasade kanter. */
function avfasad(b, h, d) {
  const f = Math.min(0.014, Math.min(b, h, d) * 0.16), pos = [];
  const horn = (sx, sy, sz, i) => [sx * (b / 2 - (i === 0 ? 0 : f)), sy * (h / 2 - (i === 1 ? 0 : f)), sz * (d / 2 - (i === 2 ? 0 : f))];
  const tri = (p, q, r) => { // rätt håll: normalen ut från mitten
    const n = [0, 1, 2].map(i => (q[(i + 1) % 3] - p[(i + 1) % 3]) * (r[(i + 2) % 3] - p[(i + 2) % 3]) - (q[(i + 2) % 3] - p[(i + 2) % 3]) * (r[(i + 1) % 3] - p[(i + 1) % 3]));
    if (n[0] * (p[0] + q[0] + r[0]) + n[1] * (p[1] + q[1] + r[1]) + n[2] * (p[2] + q[2] + r[2]) < 0) pos.push(...p, ...r, ...q); else pos.push(...p, ...q, ...r);
  };
  const fyr = (p, q, r, s) => { tri(p, q, r); tri(p, r, s); }, T = [-1, 1];
  for (const i of [0, 1, 2]) for (const s of T) { // sidorna
    const h2 = (u, v) => { const t = []; t[i] = s; t[(i + 1) % 3] = u; t[(i + 2) % 3] = v; return horn(...t, i); };
    fyr(h2(-1, -1), h2(1, -1), h2(1, 1), h2(-1, 1));
  }
  for (const i of [0, 1, 2]) for (const u of T) for (const v of T) { // de tolv kanterna
    const e = (w, sida) => { const t = []; t[i] = w; t[(i + 1) % 3] = u; t[(i + 2) % 3] = v; return horn(...t, sida); };
    fyr(e(-1, (i + 1) % 3), e(1, (i + 1) % 3), e(1, (i + 2) % 3), e(-1, (i + 2) % 3));
  }
  for (const x of T) for (const y of T) for (const z of T) tri(horn(x, y, z, 0), horn(x, y, z, 1), horn(x, y, z, 2));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
}

/** Samma form med fler sidor, om den är rund (minst nio sidor) och oförändrad sedan den skapades. En åttakantig form är menad så. */
function finare(g) {
  const p = g.parameters;
  if (!p) return g;
  let ny = null, original = null;
  if (g.type === 'BoxGeometry') { original = new THREE.BoxGeometry(p.width, p.height, p.depth); ny = () => avfasad(p.width, p.height, p.depth); }
  else if ((g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') && p.radialSegments >= 9 && p.radialSegments < 26) {
    const rt = p.radiusTop ?? 0, rb = p.radiusBottom ?? p.radius, bygg = n => new THREE.CylinderGeometry(rt, rb, p.height, n, p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength);
    original = bygg(p.radialSegments); ny = () => bygg(28);
  } else if (g.type === 'SphereGeometry' && p.widthSegments >= 9 && p.widthSegments < 24) {
    const bygg = (a, b) => new THREE.SphereGeometry(p.radius, a, b, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
    original = bygg(p.widthSegments, p.heightSegments); ny = () => bygg(26, Math.max(12, p.heightSegments));
  } else if (g.type === 'TorusGeometry' && p.tubularSegments >= 9 && p.tubularSegments < 36) {
    const bygg = (a, b) => new THREE.TorusGeometry(p.radius, p.tube, a, b, p.arc);
    original = bygg(p.radialSegments, p.tubularSegments); ny = () => bygg(Math.max(8, p.radialSegments), 40);
  } else if (g.type === 'LatheGeometry' && p.segments >= 9 && p.segments < 26) {
    const bygg = n => new THREE.LatheGeometry(p.points, n, p.phiStart, p.phiLength);
    original = bygg(p.segments); ny = () => bygg(28);
  }
  return ny && lika(g, original) ? ny() : g;
}

/** Normaler som är mjuka över flacka vinklar (under cirka 42 grader) och skarpa över hörn. */
function mjukaNormaler(g, grans = 0.74) {
  const p = g.attributes.position, n = p.count, yta = [], horn = new Map(), ut = new Float32Array(n * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const nyckel = i => `${Math.round(p.getX(i) * 5e3)},${Math.round(p.getY(i) * 5e3)},${Math.round(p.getZ(i) * 5e3)}`;
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a);
    const v = b.clone().cross(c), l = v.length();
    yta.push([v.x, v.y, v.z, l]);
    if (l > 1e-10) for (let j = 0; j < 3; j++) { const k = nyckel(i + j); if (!horn.has(k)) horn.set(k, []); horn.get(k).push(i / 3); }
  }
  for (let i = 0; i < n; i++) {
    const f = yta[Math.floor(i / 3)], s = [0, 0, 0];
    for (const j of horn.get(nyckel(i)) ?? []) { const q = yta[j]; if (f[0] * q[0] + f[1] * q[1] + f[2] * q[2] > grans * f[3] * q[3]) { s[0] += q[0]; s[1] += q[1]; s[2] += q[2]; } }
    const l = langd(s) || 1;
    ut.set([s[0] / l, s[1] / l, s[2] / l], i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(ut, 3));
}

/** Dämpad färg: alla dras mot samma varma gråton, och de klaraste (rött, blått, grönt, gult) ännu mer. */
export function lugnFarg(rgb) {
  const [r, g, b] = dampa(rgb), hog = Math.max(r, g, b), mattnad = hog ? (hog - Math.min(r, g, b)) / hog : 0, l = 0.3 * r + 0.59 * g + 0.11 * b;
  return mattnad > 0.42 ? bland([r, g, b], [l * 1.03, l, l * 0.93], 1 - 0.42 / mattnad) : [r, g, b];
}

/** Ger en figur av kantiga delar den gemensamma stilen. En figur med egna skulpterade ytor ändras inte. */
export function gemensamStil(fig, form) {
  const kantig = m => m.isMesh && m.material.flatShading, linjer = [], ytor = [];
  let gammal = false;
  fig.traverse(o => { if (o.isLineSegments && o.parent.isMesh && o.material.color?.getHex() === KANT) linjer.push(o); if (kantig(o)) gammal = true; });
  if (!gammal) return false;
  for (const l of linjer) { l.geometry.dispose(); l.material.dispose(); l.removeFromParent(); }
  const kasta = o => o.traverse(d => { d.geometry?.dispose(); d.material?.dispose(); }) ?? o.removeFromParent();
  if (arPlatta(fig.children[0], fig) && !MED_GRUND.has(form)) kasta(fig.children[0]);
  if (FRITT.has(form)) for (const s of fig.children.filter(arStolpe)) kasta(s);
  fig.updateMatrixWorld(true);
  const in1 = fig.matrixWorld.clone().invert(), lada = new THREE.Box3().setFromObject(fig).applyMatrix4(in1);
  if (!FRITT.has(form)) for (const c of fig.children) c.position.y -= lada.min.y; // det som stod på plattan ställs på marken
  fig.updateMatrixWorld(true);
  const golv = FRITT.has(form) ? -1 : 0, v = new THREE.Vector3(), c = new THREE.Color(), t = [];
  fig.traverse(o => { if (o.isMesh && o.material.color && !o.material.map && !o.material.vertexColors) ytor.push(o); });
  for (const o of ytor) {
    const plan = PLANA_YTOR.has(form), fin = plan ? o.geometry : finare(o.geometry), g = fin.index ? fin.toNonIndexed() : fin.clone(), m = in1.clone().multiply(o.matrixWorld);
    mjukaNormaler(g, plan ? 0.99 : undefined);
    const p = g.attributes.position, farg = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { // lite ojämn ton, och mörkare mot marken
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      farg.fill((0.95 + 0.1 * brus(v.x * 9, v.y * 9, v.z * 9)) * (0.74 + 0.26 * mjuk(0, 0.3, v.y - golv)), i * 3, i * 3 + 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(farg, 3));
    o.geometry.dispose();
    o.geometry = g;
    o.material.color.getRGB(c, THREE.SRGBColorSpace);
    o.material.color.setRGB(...lugnFarg([c.r, c.g, c.b]), THREE.SRGBColorSpace);
    if (o.material.emissive) { // det som lyser får glöda svagt, inte som neon
      o.material.emissive.getRGB(c, THREE.SRGBColorSpace);
      const e = lugnFarg([c.r, c.g, c.b]), topp = Math.max(...e) * o.material.emissiveIntensity;
      o.material.emissive.setRGB(...e, THREE.SRGBColorSpace);
      if (topp > 0.42) o.material.emissiveIntensity *= 0.42 / topp;
    }
    o.material.flatShading = false;
    o.material.vertexColors = true;
    o.material.needsUpdate = true;
  }
  return true;
}

/** En låg platta under hela figuren, inte en del av den. */
function arPlatta(o, fig) {
  if (!o?.isMesh || !/^(Box|Cylinder)Geometry$/.test(o.geometry.type) || fig.children.length < 2) return false;
  const b = new THREE.Box3().setFromObject(o), h = b.max.y - b.min.y;
  return Math.abs(b.min.y) < 0.02 && h < 0.125 && Math.min(b.max.x - b.min.x, b.max.z - b.min.z) > h * 2.2;
}
/** En smal lodrät stolpe från marken. */
function arStolpe(o) {
  if (!o.isMesh || o.geometry.type !== 'CylinderGeometry') return false;
  const b = new THREE.Box3().setFromObject(o);
  return b.min.y < 0.12 && b.max.x - b.min.x < 0.12 && b.max.z - b.min.z < 0.12;
}
