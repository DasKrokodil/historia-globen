// Bergskedjorna i turen Bergskedjorna reser sig (#4720, bara ?prova=jorden): ett lågt relief som växer fram på klotet medan tiden går.
// Läget (linjen och bredden vid varje kartsteg) och spannet kommer ur data/jordens-bergskedjor.json. Formen är en illustration i kod, inte
// skalenlig: höjden är kraftigt överdriven och kammarna är brus, inte riktiga toppar. Inga fakta står här.
// Lugnt läge och prefers-reduced-motion: reliefet står direkt i den höjd som hör till tiden.
import { THREE, R, latLonToVec3 } from './globe.js';
import { brus, bland, mjuk } from './jordens-skulptur.js';

const U = 210, V = 32;      // rutnätets punkter längs och tvärs över kedjan
const HOJD = 0.065;         // överdriven, som andel av klotets radie
const BREDD = 1.75;          // reliefet är bredare än ytan i datan, så att det syns på en telefon
const LAGST = 0.14;         // höjden när spannet börjar, som andel av den fulla
const NEDNOTT = 0.45;       // höjden i dag för en kedja vars spann är slut för länge sedan
const NOTS_MA = 250;        // så många miljoner år tar nednötningen i illustrationen
const EFTER = 0.0022;       // hur snabbt reliefet följer tiden (per ms)

const hex = h => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const FOT = hex(0xa58f62), SLUTTNING = hex(0x6f5a40), KAM = hex(0x8f7d64), TOPP = hex(0xe4d9c2);

// Färgen (linjär) för varje höjd 0–255: fot, sluttning, kam och ljus topp
const FARG = Array.from({ length: 256 }, (_, i) => {
  const f = i / 255;
  return bland(bland(bland(FOT, SLUTTNING, mjuk(0.04, 0.22, f)), KAM, mjuk(0.3, 0.5, f)), TOPP, mjuk(0.55, 0.78, f)).map(x => x ** 2.2);
});

/** Reliefets höjd (0–1) vid tiden ma: 0 före spannet, växer genom det och nöts sedan långsamt ned. En illustration, ingen mätning. */
export function hojdVid(span, ma) {
  if (ma > span.oldest) return 0;
  const k = Math.min(1, (span.oldest - ma) / (span.oldest - span.youngest));
  if (k < 1) return LAGST + (1 - LAGST) * mjuk(0, 1, k);
  return 1 - (1 - NEDNOTT) * Math.min(1, (span.youngest - ma) / NOTS_MA);
}

/** Linjen vid kartsteget närmast tiden (samma val som kartan: vid lika avstånd det yngre), eller null före det äldsta. */
export function linjeVid(lines, ma) {
  const steg = Object.keys(lines).map(Number).sort((a, b) => a - b);
  if (!steg.length) return null;
  return lines[steg.reduce((b, s) => (Math.abs(s - ma) < Math.abs(b - ma) ? s : b))];
}

/** Terrängens form (0–1) vid u längs och v tvärs (-1–1): en ås som slingrar sig, utlöpare ned mot sidorna och spetsar på krönet. */
export function terrang(u, v, fro = 0) {
  const as = n => 1 - Math.abs(2 * n - 1);
  const kant = mjuk(0, 0.4, 1 - Math.abs(v)) * mjuk(0, 0.16, u) * mjuk(0, 0.16, 1 - u);
  const kron = (brus(u * 11 + fro, 2, 4) - 0.5) * 0.5, d = Math.min(1, Math.abs(v - kron) / 0.95); // avståndet till åsen
  const rygg = (1 - d) ** 1.5 * (0.55 + 0.45 * as(brus(u * 34 + fro, 6, 1)));
  const utlopare = as(brus(u * 30 + fro + v * 1.6, v * 1.3 + 5, 3)) ** 1.6 * (1 - d) ** 0.7 * mjuk(0, 0.25, d);
  const fin = as(brus(u * 80 + fro, v * 9 + 9, 7));
  return Math.min(1, kant * (0.72 * rygg + 0.42 * utlopare + 0.16 * fin * (1 - d) + 0.06));
}

/** En bergskedjas yta. lagg() lägger fötterna längs linjen, res() sätter höjden och färgen. */
class Kedja {
  constructor(item, fro) {
    this.item = item;
    this.form = new Float32Array(U * V);
    this.upp = new Float32Array(U * V * 3);
    this.h = -1;
    this.linje = null;
    const g = this.g = new THREE.BufferGeometry(), index = [];
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
      const n = i * V + j, u = i / (U - 1), v = j / (V - 1) * 2 - 1;
      this.form[n] = terrang(u, v, fro);
      if (i && j) index.push(n, n - V, n - 1, n - 1, n - V, n - V - 1);
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(U * V * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(U * V * 4), 4));
    g.setIndex(index);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, transparent: true, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
  }

  lagg(linje) {
    if (linje === this.linje) return false;
    this.linje = linje;
    const kurva = new THREE.CatmullRomCurve3(linje.map(([lon, lat]) => latLonToVec3(lat, lon, 1)));
    const p = new THREE.Vector3(), t = new THREE.Vector3(), tvars = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < U; i++) {
      const u = i / (U - 1), x = u * (linje.length - 1), a = Math.min(linje.length - 2, Math.floor(x));
      const halv = (linje[a][2] + (linje[a + 1][2] - linje[a][2]) * (x - a)) * Math.PI / 180 * BREDD;
      kurva.getPoint(u, p).normalize();
      kurva.getTangent(u, t);
      tvars.crossVectors(p, t).normalize();
      for (let j = 0; j < V; j++) { q.copy(p).addScaledVector(tvars, (j / (V - 1) * 2 - 1) * halv).normalize(); this.upp.set([q.x, q.y, q.z], (i * V + j) * 3); }
    }
    return true;
  }

  res(h) {
    this.h = h;
    const { position, color } = this.g.attributes;
    for (let n = 0; n < U * V; n++) {
      const f = this.form[n], r = R * (1.002 + HOJD * h * f), e = Math.min(255, Math.round(f * (0.3 + 0.7 * h) * 255));
      for (let a = 0; a < 3; a++) position.array[n * 3 + a] = this.upp[n * 3 + a] * r;
      for (let a = 0; a < 3; a++) color.array[n * 4 + a] = FARG[e][a];
      color.array[n * 4 + 3] = mjuk(0.005, 0.09, f);
    }
    position.needsUpdate = color.needsUpdate = true;
    this.g.computeVertexNormals();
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
    nu = ids.map(id => nu.find(k => k.item.id === id) ?? new Kedja(items.find(i => i.id === id), items.findIndex(i => i.id === id) * 31));
    for (const k of nu) if (!k.mesh.parent) grupp.add(k.mesh);
    sist = performance.now();
    globe.invalidate();
  }

  globe.onFrame(() => {
    const t = performance.now(), del = lugn() ? 1 : 1 - Math.exp(-(t - sist) * EFTER);
    sist = t;
    for (const k of nu) {
      const m = mal(k), fore = Math.max(0, k.h), h = Math.abs(m - fore) < 0.003 ? m : fore + (m - fore) * del;
      const ny = k.lagg(linjeVid(k.item.lines, Math.min(tid(), k.item.span.oldest)));
      if (ny || h !== k.h) k.res(h);
      k.mesh.visible = h > 0;
    }
    globe.canvas.dataset.bergskedjor = nu.filter(k => k.h > 0).map(k => `${k.item.id}:${k.h.toFixed(2)}`).join(' '); // för webbläsarprovet
  }, () => nu.some(k => k.h !== mal(k)));
  return { visa };
}
