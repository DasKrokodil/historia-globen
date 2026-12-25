// Mjuka ytor till figurerna i js/figurer-vulkan-och-vag.js (#4904, #4906): mark och vatten som tonar ut i kartan i stället för att stå på en platta,
// och askmoln som en enda bolmande yta i stället för klot. +y är upp, marken ligger i y = 0 och bredden är ungefär 1. Inga konturlinjer.
import { THREE } from './globe.js';

export const kl = x => Math.min(1, Math.max(0, x)), mjuk = (a, b, x) => { const t = kl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
const slump = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
/** Mjukt brus 0–1, samma varje gång. */
export function brus(x, y, z = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = v => v * v * (3 - 2 * v), u = f(x - i), v = f(y - j), w = f(z - k);
  const l = (a, b, c) => mix(slump(a, b, c), slump(a + 1, b, c), u), p = c => mix(l(i, j, c), l(i, j + 1, c), v);
  return mix(p(k), p(k + 1), w);
}
export const brus3 = (x, y, z = 0) => (brus(x, y, z) * 4 + brus(x * 2.1, y * 2.1, z * 2.1 + 7) * 2 + brus(x * 4.3, y * 4.3, z * 4.3 + 13)) / 7;
const as = (...p) => 1 - Math.abs(2 * brus(...p) - 1), knopp = (...p) => Math.abs(2 * brus(...p) - 1); // åsar med vass rygg, och runda knoppar med skarpa veck

const FARG = new Map(), farg = hex => { if (!FARG.has(hex)) FARG.set(hex, new THREE.Color(hex)); return FARG.get(hex); };
/** Blandar färger: [färg, andel 0–1]..., var och en ovanpå den förra. */
export function blanda(ut, bas, ...lager) { ut.copy(farg(bas)); for (const [f, t] of lager) if (t > 0) ut.lerp(farg(f), kl(t)); return ut; }

function nat(fig, rader, varv, sluten, opak) {
  const antal = rader * varv + (sluten ? 1 : 0), geo = new THREE.BufferGeometry(), pos = new Float32Array(antal * 3), col = new Float32Array(antal * 4), index = [];
  for (let r = 0; r < rader - 1; r++) for (let i = 0; i < varv; i++) { const a = r * varv + i, b = r * varv + (i + 1) % varv; index.push(a, a + varv, b, b, a + varv, b + varv); }
  if (sluten) for (let i = 0, r = opak ? (rader - 1) * varv : 0; i < varv; i++) index.push(antal - 1, r + i, r + (i + 1) % varv);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(index);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, alphaTest: 0.02 }));
  m.frustumCulled = false; fig.add(m);
  return { m, pos, col, klar() { geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere(); } };
}

/**
 * En rund bit mark eller vatten som tonar ut mot kanten. hojd(x, z, ...tal) ger höjden, ton(färg, x, z, y, ...tal) sätter färgen och ger hur täckande
 * punkten är (0–1). Allt under y = 0 är osynligt (havet på kartan). Ger en funktion som ritar om ytan när talen har ändrats.
 * lagen = marken beror på ett enda tal: ytan räknas ut en gång vid vart och ett av lägena och blandas emellan, så att den går lätt i en mobil.
 */
export function mark(fig, { r = 0.62, rader = 46, varv = 112, hojd, ton, kant = 0.68, hav = false, lagen = null }) {
  const n = nat(fig, rader, varv, true, false), c = new THREE.Color(), sparat = new Map(); let forra = null;
  fig.userData.tonarUt = true; // ingen skugga under (js/figurer-mark.js)
  const berakna = (...tal) => {
    const satt = (k, x, z, d) => {
      const y = hojd(x, z, ...tal), ut = ton(c, x, z, y, ...tal) ?? 1, a = kl(ut) * (kant >= 0.98 ? 1 : 1 - mjuk(kant, Math.min(1, kant + 0.3), d + 0.22 * (brus3(x * 5 + 40, z * 5, 3) - 0.5))) * (hav ? Math.max(mjuk(0, 0.02, y), 0.5 * mjuk(-0.011, 0, y)) : 1);
      if (hav) c.lerp(farg(0x86a0a0), 1 - mjuk(-0.002, 0.016, y)); // grunt vatten längs stranden
      n.pos.set([x, Math.max(hav ? -0.004 : 0, y), z], k * 3); n.col.set([c.r, c.g, c.b, a], k * 4);
    };
    satt(rader * varv, 0, 0, 0);
    for (let q = 0; q < rader; q++) for (let i = 0; i < varv; i++) { const d = (q + 1) / rader, v = i / varv * Math.PI * 2; satt(q * varv + i, Math.sin(v) * d * r, Math.cos(v) * d * r, d); }
  };
  const lage = t => { if (!sparat.has(t)) { berakna(t); sparat.set(t, [n.pos.slice(), n.col.slice()]); } return sparat.get(t); };
  return (...tal) => {
    const nyckel = tal.map(t => t.toFixed(3)).join(); if (nyckel === forra) return; forra = nyckel;
    if (lagen) {
      const j = Math.max(1, lagen.findIndex(l => l >= Math.min(tal[0], lagen.at(-1)))), [a, b] = [lagen[j - 1], lagen[j]], t = kl((tal[0] - a) / (b - a));
      const [pa, ca] = lage(t === 1 ? b : a), [pb, cb] = lage(t === 0 ? a : b);
      for (let i = 0; i < pa.length; i++) n.pos[i] = pa[i] + (pb[i] - pa[i]) * t;
      for (let i = 0; i < ca.length; i++) n.col[i] = ca[i] + (cb[i] - ca[i]) * t;
    } else berakna(...tal);
    n.klar();
  };
}

/** En vulkan: brant uppåt och flack nedåt, med raviner nedför sidorna och en krater. d är avståndet från mitten. */
export function vulkan(x, z, { x: x0 = 0, z: z0 = 0, r, h, krater = 0.05, djup = 0.05, brant = 1.75, fro = 0, ravin = 0.2 }) {
  const dx = x - x0, dz = z - z0, d = Math.hypot(dx, dz) * (1 + 0.14 * (brus3(x * 5 + fro, z * 5, 2) - 0.5)), t = d / r;
  if (t >= 1) return 0;
  const v = Math.atan2(dx, dz), a = as(Math.cos(v) * 3.4 + fro + 9, Math.sin(v) * 3.4 + 9, t * 1.3) * 0.65 + as(Math.cos(v) * 7.5 + fro, Math.sin(v) * 7.5 + 20, t * 2) * 0.35;
  const y = h * (1 - t) ** brant, kantY = h * (1 - krater / r) ** brant;
  const berg = y * (1 - ravin * (0.6 + 2 * brus(Math.cos(v) * 2.2 + fro, Math.sin(v) * 2.2 + 5, t * 3)) * (1 - a) * mjuk(0, 0.35, t) * (1 - 0.4 * t));
  return d < krater ? kantY - djup * (1 - (d / krater) ** 2) : Math.min(berg, kantY * (1 + 0.05 * a));
}

/**
 * Ett askmoln som en enda yta. profil är [radie, höjd]... nedifrån och upp när molnet är fullvuxet. Ger en funktion (u 0–1, ms, fot), där fot är
 * höjden som pelaren står på (kraterns botten). Först stiger en smal pelare med rund topp, sedan breder molnet ut sig och driver lite åt sidan.
 * bag böjer ut pelaren åt sidan på mitten. Ett tunt dis utanför ytan löser upp konturen.
 */
export function moln(fig, { x = 0, z = 0, profil, ljus, mork, bag = 0, vind = 0.05, varv = 96, rader = 68 }) {
  const n = nat(fig, rader, varv, true, true), c = new THREE.Color(), y0 = profil[0][1], topp = profil.at(-1)[1], stam = profil[0][0];
  const dis = new THREE.Mesh(n.m.geometry, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.BackSide })); // nätets normaler pekar inåt
  dis.material.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position - normal * 0.03;');
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a *= 0.75 * smoothstep(0.05, 0.75, abs(dot(normalize(vNormal), normalize(vViewPosition))));\n#include <opaque_fragment>');
  };
  dis.frustumCulled = false; fig.add(dis);
  const kurva = new THREE.CatmullRomCurve3(profil.map(([a, b]) => new THREE.Vector3(a, b, 0)), false, 'centripetal').getSpacedPoints(rader - 1);
  let forra = null;
  return (u, tid, fot = y0) => {
    n.m.visible = dis.visible = u > 0.02; if (!n.m.visible) return;
    const ms = Math.round(tid / 50) * 50, nyckel = `${u.toFixed(3)},${ms},${fot.toFixed(3)}`; if (nyckel === forra) return; forra = nyckel; // högst 20 bilder i sekunden, som är lugnt nog för rök
    const stig = mjuk(0, 0.72, u), bred = mjuk(0.42, 1, u), P = kurva.map((p, i) => {
      const s = i / (rader - 1), v = Math.max(0, (s - 0.78) / 0.22) * Math.PI / 2, smal = stam * (1 + 1.3 * mjuk(0.05, 0.9, s)) * Math.cos(v), upp = v ? 0.88 + 0.12 * Math.sin(v) : s * 0.88 / 0.78; // den unga pelaren med rund topp
      return [Math.max(0.0001, mix(smal, Math.max(0, p.x), bred)) * mjuk(0, 0.12, u), y0 + mix(upp * (topp - y0), p.y - y0, bred) * Math.max(0.03, stig)];
    });
    let lang = 0;
    P.forEach(([r, y], i) => {
      const f = P[Math.max(0, i - 1)], e = P[Math.min(rader - 1, i + 1)], tr = e[0] - f[0], ty = e[1] - f[1], l = Math.hypot(tr, ty) || 1, nr = ty / l, ny = -tr / l, h = kl((y - y0) / (topp - y0)), sned = vind * h * h + bag * Math.sin(Math.PI * kl(h * 1.35));
      lang += Math.hypot(r - f[0], y - f[1]);
      for (let k = 0; k < varv; k++) {
        const v = k / varv * Math.PI * 2, sn = Math.sin(v), cs = Math.cos(v), w = lang * 6.5 - ms * 0.0014, ro = r * (1 + 0.2 * mjuk(0.08, 0.3, r) * Math.sin(v + 0.8) + 0.12 * mjuk(0.08, 0.3, r) * Math.sin(2 * v + 2)); // inte helt runt
        const a = sn * r * 6.5, d = cs * r * 6.5, b = Math.sqrt(knopp(a + 31, d + 17, w)) * 0.6 + Math.sqrt(knopp(a * 2 + 5, d * 2 + 51, w * 2)) * 0.3 + brus(a * 4 + 9, d * 4 + 3, w * 4) * 0.1; // bolmar i tre storlekar
        const ut = (b - 0.5) * Math.min(0.12, 0.012 + r * 0.8) * mjuk(0, 0.16, i / rader) * mjuk(1, 0.93, i / rader), rr = Math.max(0, ro + ut * nr), j = i * varv + k;
        n.pos.set([x + sned + sn * rr, y + ut * ny + (fot - y0) * (1 - h) ** 6, z + cs * rr], j * 3);
        const s = kl(-0.28 + 1.25 * b + 0.34 * ny + 0.12 * h); blanda(c, mork, [ljus, s]);
        n.col.set([c.r, c.g, c.b, mjuk(0, 0.07, i / rader)], j * 4);
      }
    });
    const sista = P.at(-1); n.pos.set([x + vind, sista[1], z], rader * varv * 3); blanda(c, mork, [ljus, 0.8]); n.col.set([c.r, c.g, c.b, 1], rader * varv * 4);
    n.klar();
  };
}
