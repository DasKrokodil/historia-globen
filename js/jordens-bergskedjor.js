// Bergskedjorna i turen Bergskedjorna reser sig (#4720, bara ?prova=jorden): tecknade toppar, som på en gammal karta, som växer medan
// tiden går. Läget (linjen och bredden vid varje kartsteg) och spannet kommer ur data/jordens-bergskedjor.json. Topparna är en
// illustration: de är utspridda med slump och ritade i kod, inga verkliga berg, och höjden är påhittad. Inga fakta står här.
// Topparna är vända mot betraktaren. Där de skulle hamna på varandra på skärmen (långt bort eller vid klotets kant) visas bara de största.
// Lugnt läge och prefers-reduced-motion: bergen står direkt i den höjd som hör till tiden.
import { THREE, R, latLonToVec3 } from './globe.js';
import { mjuk } from './jordens-skulptur.js';

const BREDD = 1.75;         // topparna sprids bredare än ytan i datan, så att de syns på en telefon
const LAGST = 0.14;         // höjden när spannet börjar, som andel av den fulla
const NEDNOTT = 0.45;       // höjden i dag för en kedja vars spann är slut för länge sedan
const NOTS_MA = 250;        // så många miljoner år tar nednötningen i illustrationen
const EFTER = 0.0022;       // hur snabbt höjden följer tiden (per ms)
const TONA = 0.006;         // hur snabbt en topp kommer och går när kedjan glesas (per ms)
const MINST_PX = 27, STORST = 1.75; // små toppar förstoras till den här bredden, men högst så många gånger
const TATT = 0.42, TATT_SLITEN = 0.72; // så nära två toppar får stå på skärmen, som andel av deras bredd (runda kullar behöver mer luft)
const klamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Bergens höjd (0–1) vid tiden ma: 0 före spannet, växer genom det och nöts sedan långsamt ned. En illustration, ingen mätning. */
export function hojdVid(span, ma) {
  if (ma > span.oldest) return 0;
  const k = Math.min(1, (span.oldest - ma) / (span.oldest - span.youngest));
  if (k < 1) return LAGST + (1 - LAGST) * mjuk(0, 1, k);
  return 1 - (1 - NEDNOTT) * Math.min(1, (span.youngest - ma) / NOTS_MA);
}

/** Linjen vid kartsteget närmast tiden (samma val som kartan: vid lika avstånd det yngre), eller null när det inte finns något. */
export function linjeVid(lines, ma) {
  const steg = Object.keys(lines).map(Number).sort((a, b) => a - b);
  if (!steg.length) return null;
  return lines[steg.reduce((b, s) => (Math.abs(s - ma) < Math.abs(b - ma) ? s : b))];
}

/** Ett slumptal 0–1 i taget, samma följd varje gång för samma frö. */
function slumpare(fro) {
  return () => {
    fro = (fro + 0x6d2b79f5) | 0;
    let t = Math.imul(fro ^ (fro >>> 15), 1 | fro);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Topparna i en kedja, utspridda i rader längs linjen: u längs (0–1), v tvärs (-1–1), z storlek, hog och sort. bredd(u): halva bredden, langd: kedjans längd. */
export function spridToppar(langd, bredd, fro) {
  const slump = slumpare(fro), W = bredd(0.5), ut = [], avst = 0.84 * W;
  for (const rad of [0, 0.66, -0.66, 0.33, -0.33]) {
    for (let s = slump() * avst * 0.6; s < langd; s += avst * (0.75 + 0.4 * slump())) {
      const u = s / langd, b = bredd(u), v = klamp(rad + (slump() - 0.5) * 0.24, -1, 1);
      const z = klamp((1 - Math.abs(v) * 0.55) * (0.62 + 0.62 * slump()) * (0.45 + 0.55 * Math.min(1.25, b / W)), 0.28, 1.15);
      if (Math.abs(rad) > 0.2 && b < 0.62 * W) continue; // bara mittraden når ut i ändarna
      if (ut.some(q => Math.hypot((q.u - u) * langd, q.v * bredd(q.u) - v * b) < avst * 0.36 * (q.z + z))) continue;
      ut.push({ u, v, z, hog: 0.78 + 0.44 * slump(), sort: Math.floor(slump() * SORTER) });
    }
  }
  return ut;
}

/** Vilka toppar som visas: de största först, och ingen som står för nära en redan vald. p: [{ x, y, w, syns }] i pixlar; nu: valet förut. */
export function glesa(p, nu = [], narmast = TATT) {
  const valda = [], ut = p.map(() => false);
  for (const i of p.map((_, n) => n).sort((a, b) => p[b].w - p[a].w)) {
    const tatt = nu[i] ? narmast * 0.85 : narmast; // den som redan syns får stå kvar lite tätare, så att inget blinkar
    if (!p[i].syns || valda.some(j => Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y) < tatt * (p[i].w + p[j].w) / 2)) continue;
    ut[i] = true;
    valda.push(i);
  }
  return ut;
}

/* ---- Teckningarna: en ruta per sort, spetsiga unga berg överst och runda nednötta under ---- */

const RUTA = 256, SORTER = 9, MARGINAL = 1.3; // rutan är bredare än berget, för skuggan på marken
const BLACK = '#3b2814';
let ark = null;

function teckningar() {
  if (ark) return ark;
  const c = document.createElement('canvas');
  c.width = RUTA * MARGINAL * SORTER;
  c.height = RUTA * 2;
  const g = c.getContext('2d');
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < SORTER; i++) for (const rund of [false, true]) teckna(g, i, rund);
  ark = new THREE.CanvasTexture(c);
  ark.anisotropy = 4;
  return ark;
}

function teckna(g, i, rund) {
  const slump = slumpare(i * 97 + (rund ? 13 : 0) + 5);
  const X = v => (i * MARGINAL + v) * RUTA, Y = v => (rund ? 2 : 1) * RUTA - 16 - v * RUTA;
  const topp = 0.36 + slump() * 0.24, H = rund ? 0.78 : 0.88, n = 8, taggig = rund ? 0.006 : 0.028;
  const profil = t => (rund ? Math.sqrt(1 - t * t) * (1 - 0.12 * t) : (1 - t) ** 1.18);
  // En sida från toppen till foten; vissa berg har en axel, en lägre spets på vägen ned
  const sida = till => {
    const axel = rund || slump() < 0.45 ? 0 : 0.07 + slump() * 0.09, vid = 0.4 + slump() * 0.25;
    return Array.from({ length: n + 1 }, (_, k) => {
      const t = k / n, inne = k > 0 && k < n;
      return [topp + (till - topp) * t + (inne ? (slump() - 0.5) * taggig * 2 : 0), Math.max(0, H * profil(t) + axel * Math.max(0, 1 - Math.abs(t - vid) / 0.17) + (inne ? (slump() - 0.5) * taggig * 2 : 0))];
    });
  };
  const vanster = sida(0.04), hoger = sida(0.96), lutar = (slump() - 0.4) * 0.22;
  const kam = Array.from({ length: 6 }, (_, k) => [topp + k / 5 * lutar + (k ? (k % 2 ? 0.035 : -0.03) * (rund ? 0.5 : 1) : 0), H * (1 - k / 5) ** (rund ? 0.8 : 1.05)]);
  const linje = (p, borja = true) => p.forEach(([x, y], k) => (borja && !k ? g.moveTo(X(x), Y(y)) : g.lineTo(X(x), Y(y))));
  const yta = (a, b, farg) => { g.beginPath(); linje(a); linje([...b].reverse(), false); g.closePath(); g.fillStyle = farg; g.fill(); };

  // Skuggan på marken, åt höger
  const s = g.createLinearGradient(X(0.7), 0, X(1.26), 0);
  s.addColorStop(0, 'rgba(58,42,24,0.42)');
  s.addColorStop(1, 'rgba(58,42,24,0)');
  g.fillStyle = s;
  g.beginPath(); g.moveTo(X(0.5), Y(0)); g.lineTo(X(0.8), Y(0.24)); g.lineTo(X(1.26), Y(0.05)); g.lineTo(X(0.96), Y(0)); g.fill();

  yta(vanster, hoger, rund ? '#d9c08c' : '#efe0b8');
  yta(kam, hoger, rund ? '#a98757' : '#94713f');
  g.save(); // skuggsidans streck, inom skuggsidan
  g.clip();
  g.strokeStyle = BLACK;
  g.lineWidth = rund ? 7 : 8;
  const streck = 6 + Math.floor(slump() * 3);
  for (let k = 1; k < streck; k++) {
    const t = k / streck, x = topp + (0.96 - topp) * t;
    g.beginPath(); g.moveTo(X(x + 0.02), Y(H * profil(t) + 0.1)); g.quadraticCurveTo(X(x - 0.03), Y(H * (1 - t) * 0.5), X(x - 0.12 + 0.03 * slump()), Y(0)); g.stroke();
  }
  g.restore();
  g.strokeStyle = BLACK;
  g.lineWidth = 7;
  g.beginPath(); linje(kam.slice(0, 5)); g.stroke();
  g.lineWidth = 6;
  for (const t of rund ? [0.5] : [0.3 + slump() * 0.12, 0.6 + slump() * 0.12]) {
    const [x, y] = vanster[Math.round(t * n)];
    g.beginPath(); g.moveTo(X(x + 0.05), Y(y - 0.06)); g.lineTo(X(x + 0.03), Y(Math.max(0.02, y - 0.16 - 0.14 * slump()))); g.stroke();
  }
  g.lineWidth = 13;
  g.beginPath(); linje(vanster); g.stroke();
  g.lineWidth = 15;
  g.beginPath(); linje(hoger); g.stroke();
}

/* ---- Kedjorna på klotet ---- */

const VERTEX = /* glsl */`
  attribute vec2 horn; attribute vec4 info; attribute float syns;
  uniform float skala, hojd, bredd, slit;
  varying vec2 vRuta; varying float vSyns;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    float w = bredd * info.x * skala * mix(0.6, 1.0, syns);
    p.xy += vec2((horn.x * ${MARGINAL} - 0.5) * w, (horn.y * mix(0.36, 0.86, hojd) * info.z - 0.28 * mix(0.4, 1.0, hojd)) * w);
    p.z += w * 0.5; // framför klotets yta
    vRuta = vec2((info.y + horn.x) / ${SORTER}.0, horn.y);
    vSyns = syns;
    gl_Position = projectionMatrix * p;
  }`;
const FRAGMENT = /* glsl */`
  uniform sampler2D karta; uniform float slit;
  varying vec2 vRuta; varying float vSyns;
  void main() {
    vec4 ung = texture2D(karta, vec2(vRuta.x, 0.5 + vRuta.y * 0.5)), sliten = texture2D(karta, vec2(vRuta.x, vRuta.y * 0.5));
    vec4 c = mix(ung, sliten, smoothstep(0.35, 0.65, slit));
    c.a *= vSyns;
    if (c.a < 0.02) discard;
    gl_FragColor = c;
  }`;

class Kedja {
  constructor(item, fro) {
    this.item = item;
    this.h = -1;
    this.linje = null;
    const linje = Object.values(item.lines)[0], halv = linje.map(p => p[2] * Math.PI / 180 * BREDD), sist = linje.length - 1;
    const jamn = halv.map((b, i) => ((halv[i - 1] ?? b) + 2 * b + (halv[i + 1] ?? b)) / 4);
    this.bredd = u => { const x = u * sist, a = Math.min(sist - 1, Math.floor(x)); return (jamn[a] + (jamn[a + 1] - jamn[a]) * (x - a)) * (0.4 + 0.6 * mjuk(0, 0.16, Math.min(u, 1 - u))); };
    this.toppar = spridToppar(this.kurva(linje).getLength(), this.bredd, fro);
    const n = this.toppar.length, g = this.g = new THREE.BufferGeometry(), horn = [], info = [];
    for (const t of this.toppar) for (const h of [[0, 0], [1, 0], [1, 1], [0, 1]]) { horn.push(...h); info.push(t.z, t.sort, t.hog, 0); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3));
    g.setAttribute('horn', new THREE.Float32BufferAttribute(horn, 2));
    g.setAttribute('info', new THREE.Float32BufferAttribute(info, 4));
    g.setAttribute('syns', new THREE.BufferAttribute(new Float32Array(n * 4), 1));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(n * 6), 1));
    this.storlek = this.bredd(0.5) * 1.2;
    this.syns = null; // hur mycket varje topp syns (0–1); null = första gången, då tonas inget
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: VERTEX, fragmentShader: FRAGMENT,
      uniforms: { karta: { value: teckningar() }, skala: { value: 1 }, hojd: { value: 0 }, slit: { value: 0 }, bredd: { value: this.storlek } } }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
  }

  kurva(linje) { return new THREE.CatmullRomCurve3(linje.map(([lon, lat]) => latLonToVec3(lat, lon, 1)), false, 'centripetal'); }

  /** Flyttar topparna till linjen vid ett kartsteg. */
  lagg(linje) {
    if (linje === this.linje) return false;
    this.linje = linje;
    const kurva = this.kurva(linje), p = new THREE.Vector3(), t = new THREE.Vector3(), pos = this.g.attributes.position;
    this.punkter = this.toppar.map(({ u, v }, i) => {
      kurva.getPoint(u, p).normalize();
      t.crossVectors(p, kurva.getTangent(u, t)).normalize();
      const q = p.clone().addScaledVector(t, v * this.bredd(u)).normalize().multiplyScalar(R * 1.004);
      for (let k = 0; k < 4; k++) pos.setXYZ(i * 4 + k, q.x, q.y, q.z);
      return q;
    });
    pos.needsUpdate = true;
    return true;
  }

  res(h, slit) {
    this.h = h;
    this.mesh.material.uniforms.hojd.value = h;
    this.mesh.material.uniforms.slit.value = slit;
  }

  /** Storleken på skärmen, vilka toppar som får plats, och ordningen: de bakre ritas först. del: hur långt toningen går den här bildrutan. */
  ordna(globe, del) {
    const { camera } = globe, hojd = globe.canvas.clientHeight || 1, { uniforms } = this.mesh.material;
    const px = hojd / (2 * Math.tan(camera.fov * Math.PI / 360) * Math.max(0.3, camera.position.z - R));
    const skala = uniforms.skala.value = klamp(MINST_PX / (this.storlek * px), 1, STORST);
    this.mesh.updateWorldMatrix(true, false);
    const lage = this.punkter.map((q, i) => {
      const v = q.clone().applyMatrix4(this.mesh.matrixWorld), mot = camera.position.clone().sub(v).normalize().dot(v.clone().normalize());
      return { x: v.x * px, y: v.y * px, w: this.storlek * this.toppar[i].z * skala * px, syns: mot > 0.1 };
    });
    this.val = glesa(lage, this.val ?? [], TATT + (TATT_SLITEN - TATT) * uniforms.slit.value);
    this.syns = this.val.map((ja, i) => { const m = ja ? 1 : 0, nu = this.syns?.[i] ?? m, n = nu + (m - nu) * del; return Math.abs(m - n) < 0.02 ? m : n; });
    this.tonar = this.syns.some(s => s > 0 && s < 1);
    const { index, attributes: { syns } } = this.g;
    this.syns.forEach((s, i) => { for (let k = 0; k < 4; k++) syns.setX(i * 4 + k, s); });
    lage.map((_, i) => i).sort((a, b) => lage[b].y - lage[a].y).forEach((i, n) => index.array.set([0, 1, 2, 0, 2, 3].map(k => i * 4 + k), n * 6));
    syns.needsUpdate = index.needsUpdate = true;
  }

  slang() { this.mesh.removeFromParent(); this.g.dispose(); this.mesh.material.dispose(); }
}

/** Bergskedjorna på klotet. visa(ids) väljer vilka som får synas; de följer sedan tiden (tid() ger Ma). visa([]) tar bort dem. */
export function createBergskedjor(globe, lugn, items, tid) {
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  let nu = [], sist = 0;
  const mal = k => hojdVid(k.item.span, tid());

  function visa(ids) {
    for (const k of nu) if (!ids.includes(k.item.id)) k.slang();
    nu = ids.map(id => nu.find(k => k.item.id === id) ?? new Kedja(items.find(i => i.id === id), items.findIndex(i => i.id === id) * 31 + 23));
    for (const k of nu) if (!k.mesh.parent) grupp.add(k.mesh);
    sist = performance.now();
    globe.invalidate();
  }

  globe.onFrame(() => {
    const t = performance.now(), folj = fart => (lugn() ? 1 : 1 - Math.exp(-(t - sist) * fart));
    const del = folj(EFTER), tona = folj(TONA);
    sist = t;
    for (const k of nu) {
      const m = mal(k), fore = Math.max(0, k.h), h = Math.abs(m - fore) < 0.003 ? m : fore + (m - fore) * del;
      k.lagg(linjeVid(k.item.lines, Math.min(tid(), k.item.span.oldest)));
      k.res(h, klamp((k.item.span.youngest - tid()) / NOTS_MA));
      k.mesh.visible = h > 0;
      if (h > 0) k.ordna(globe, tona);
    }
    globe.canvas.dataset.bergskedjor = nu.filter(k => k.h > 0).map(k => `${k.item.id}:${k.h.toFixed(2)}`).join(' '); // för webbläsarprovet
  }, () => nu.some(k => k.h !== mal(k) || k.tonar));
  return { visa };
}
