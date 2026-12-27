// Byggnader till provläget 3D-figurer (#4906): ett verktyg som bygger ett hus som ett enda nät, med material i stället för enfärgade klossar.
// Varje yta har ett material (sten, tegel, takpannor, trä, plåt ...) som ritas i shadern ur ytans egna mått, så att fogar och pannor är lika
// stora på hela huset och tonar bort när figuren är liten på kartan. Skuggan i vrår, under takfall och bakom torn räknas ur en höjdkarta
// över huset. Inga bilder hämtas. +y är upp, +z fram, marken i y = 0 och bredden ungefär 1. Vad varje hus bygger på står i
// docs/beslut/2026-12-25-figurer-byggnader-4906.md.
import { THREE } from './globe.js';
import { dampa, hex } from './figurer-skulpt.js';

/** Materialen. Talet är det som shadern läser. */
export const PUTS = 0, KVADER = 1, TEGEL = 2, PANNOR = 3, TRA = 4, PLAT = 5, GLAS = 6, BERG = 7, KAKEL = 8, MARMOR = 9;
export const MORK = 0x241f1b;
const LJUS = new THREE.Vector3(-2, 2, 3).normalize(); // solen i js/globe.js, sedd från kameran
const RUTOR = 224; // höjdkartans sida

const fraga = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const enhet = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

/** Konturen till en öppning med foten i (0, 0): 'rak', 'rund', 'spets' eller 'lok' (spetsig med svängd topp). utat vidgar den, för karmen. */
export function oppning(b, h, form = 'rund', utat = 0) {
  const w = b / 2 + utat, topp = form === 'rak' ? h + utat : h - (form === 'rund' ? b / 2 : b * 0.72), p = [[-w, 0], [w, 0]], n = 7;
  if (form === 'rak') return [...p, [w, topp], [-w, topp]];
  const hojd = (form === 'rund' ? b / 2 : b * 0.72) + utat, sida = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (form === 'rund') sida.push([w * Math.cos(t * Math.PI / 2), topp + hojd * Math.sin(t * Math.PI / 2)]);
    else if (form === 'spets') { const v = t * 1.047; sida.push([w * (2 * Math.cos(v) - 1), topp + hojd * Math.sin(v) / 0.866]); }
    else sida.push([w * (1 - t ** 2.4) * (1 - 0.12 * Math.sin(t * Math.PI)), topp + hojd * (1 - (1 - t) ** 1.7)]);
  }
  sida[n][0] = 0;
  return [...p, ...sida, ...sida.slice(0, n).reverse().map(([x, y]) => [-x, y])];
}

export class Bygge {
  pos = []; norm = []; farg = []; ytm = []; tak = []; // tak: 1 om triangeln räknas in i höjdkartan
  #m = new THREE.Matrix4(); #nm = new THREE.Matrix3(); #skugga = 1; #v = new THREE.Vector3();

  /** Bygger i ett eget läge: flyttat, vridet kring y och skalat. */
  i(x, y, z, vrid, fn, skala = 1) {
    const forra = this.#m.clone(), s = Array.isArray(skala) ? skala : [skala, skala, skala];
    this.#m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(Array.isArray(vrid) ? new THREE.Euler(...vrid) : new THREE.Euler(0, vrid, 0)), new THREE.Vector3(...s)));
    this.#nm.getNormalMatrix(this.#m);
    fn(this);
    this.#m.copy(forra); this.#nm.getNormalMatrix(this.#m);
    return this;
  }
  /** Samma sak runt om: n gånger kring mitten. */
  runt(n, fn, fas = 0) { for (let k = 0; k < n; k++) this.i(0, 0, 0, fas + k / n * Math.PI * 2, () => fn(k)); return this; }
  /** Speglat åt båda sidor: fn får -1 och 1. */
  par(fn) { for (const s of [-1, 1]) fn(s, this); return this; }
  /** Det som hänger fritt (takfall, tunna stänger) kastar ingen skugga rakt ner i höjdkartan. */
  fritt(fn) { const f = this.#skugga; this.#skugga = 0; fn(this); this.#skugga = f; return this; }

  /** En triangel. normaler och matt [u, v] behövs bara för rundade ytor; en plan yta räknar ut dem själv. farg kan vara en lista, en per hörn. */
  tri(a, b, c, farg, yta = PUTS, normaler = null, matt = null) {
    const P = [a, b, c].map(p => this.#v.set(...p).applyMatrix4(this.#m).toArray());
    if (this.#m.determinant() < 0) { P.reverse(); normaler = normaler?.slice().reverse(); matt = matt?.slice().reverse(); if (Array.isArray(farg)) farg = farg.slice().reverse(); } // speglat läge
    const korsad = kryss(fraga(P[1], P[0]), fraga(P[2], P[0]));
    if (Math.hypot(...korsad) < 1e-10) return; // hörn som sammanfaller
    const plan = enhet(korsad);
    const t = Math.abs(plan[1]) > 0.96 ? [1, 0, 0] : enhet([plan[2], 0, -plan[0]]), u = kryss(plan, t), c3 = new THREE.Color();
    P.forEach((p, k) => {
      this.pos.push(...p);
      this.norm.push(...(normaler ? this.#v.set(...normaler[k]).applyMatrix3(this.#nm).normalize().toArray() : plan));
      c3.setRGB(...dampa(hex(Array.isArray(farg) ? farg[k] : farg)), THREE.SRGBColorSpace);
      this.farg.push(c3.r, c3.g, c3.b);
      this.ytm.push(...(matt ? matt[k] : [p[0] * t[0] + p[1] * t[1] + p[2] * t[2], p[0] * u[0] + p[1] * u[1] + p[2] * u[2]]), yta);
    });
    this.tak.push(this.#skugga);
  }
  fyr(a, b, c, d, farg, yta) { this.tri(a, b, c, Array.isArray(farg) ? [farg[0], farg[1], farg[2]] : farg, yta); this.tri(a, c, d, Array.isArray(farg) ? [farg[0], farg[2], farg[3]] : farg, yta); }
  /** En färdig geometri, med plana ytor. */
  geo(g, farg, yta = PUTS) {
    const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, at = k => [p.getX(k), p.getY(k), p.getZ(k)];
    for (let k = 0; k < p.count; k += 3) this.tri(at(k), at(k + 1), at(k + 2), farg, yta);
    return this;
  }

  /** Låda med foten i y och avfasade kanter upptill och i hörnen. */
  lada(b, h, d, x, y, z, farg, yta = PUTS, fas = Math.min(0.006, Math.min(b, h, d) * 0.2)) {
    const X = b / 2, Z = d / 2, f = fas, y1 = y + h, ring = (q, yy) => [[-X + f, Z - q], [X - f, Z - q], [X - q, Z - f], [X - q, -Z + f], [X - f, -Z + q], [-X + f, -Z + q], [-X + q, -Z + f], [-X + q, Z - f]].map(([a, c]) => [x + a, yy, z + c]);
    const R = [ring(0, y), ring(0, y1 - f), ring(f, y1)];
    for (const r of [0, 1]) for (let k = 0; k < 8; k++) { const n = (k + 1) % 8; this.fyr(R[r][k], R[r][n], R[r + 1][n], R[r + 1][k], farg, yta); }
    for (let k = 1; k < 7; k++) this.tri(R[2][0], R[2][k], R[2][k + 1], farg, yta);
    if (y > 0.02) for (let k = 1; k < 7; k++) this.tri(R[0][0], R[0][k + 1], R[0][k], farg, yta);
    return this;
  }
  /** Rak kropp på en grundplan [x, z]..., sedd uppifrån moturs. */
  prisma(plan, h, y, farg, yta = PUTS) {
    const s = new THREE.Shape(plan.map(([x, z]) => new THREE.Vector2(x, -z)));
    return this.geo(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0), farg, yta);
  }
  /** Skiva ur en kontur [x, y]..., rygg i z och tjockleken t framåt. hal är konturer som skärs ut. */
  skiva(kontur, t, z, farg, yta = PUTS, hal = []) {
    const s = new THREE.Shape(kontur.map(([x, y]) => new THREE.Vector2(x, y)));
    for (const h of hal) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    return this.geo(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, z), farg, yta);
  }
  /**
   * Svarvad kropp ur en profil [radie, höjd]... nedifrån och upp. n sidor; upp till åtta sidor ger plana ytor med en sida framåt.
   * fran och varv är vinklar, för en halv kupol eller en absid (0 är rakt fram, +z).
   */
  svarv(profil, x, y, z, farg, yta = PUTS, { n = 28, fran = 0, varv = Math.PI * 2, plan = n <= 8, skala = [1, 1] } = {}) {
    const f0 = fran + (plan && varv > 6.28 ? Math.PI / n : 0), rm = Math.max(...profil.map(p => p[0])), lang = [0];
    const punkt = (r, h, v) => [x + Math.sin(v) * r * skala[0], y + h, z + Math.cos(v) * r * skala[1]];
    const nor = profil.slice(1).map(([r, h], k) => enhet([h - profil[k][1], profil[k][0] - r, 0])); // [utåt, uppåt]
    for (let k = 1; k < profil.length; k++) lang.push(lang[k - 1] + Math.hypot(profil[k][0] - profil[k - 1][0], profil[k][1] - profil[k - 1][1]));
    const mjukt = (k, q) => { const a = nor[k], b = nor[q]; return b && a[0] * b[0] + a[1] * b[1] > 0.72 ? enhet([a[0] + b[0], a[1] + b[1], 0]) : a; };
    const fk = Array.isArray(farg) ? farg : null;
    for (let k = 0; k < nor.length; k++) {
      const [ra, ha] = profil[k], [rb, hb] = profil[k + 1], na = mjukt(k, k - 1), nb = mjukt(k, k + 1), fa = fk ? fk[Math.min(k, fk.length - 1)] : farg;
      for (let s = 0; s < n; s++) {
        const v = f0 + varv * s / n, w = f0 + varv * (s + 1) / n, A = punkt(ra, ha, v), B = punkt(ra, ha, w), C = punkt(rb, hb, w), D = punkt(rb, hb, v);
        if (plan) { if (ra > 1e-5) this.tri(A, B, rb > 1e-5 ? C : D, fa, yta); if (rb > 1e-5) this.tri(A, C, D, fa, yta); continue; }
        const N = (q, a) => [Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]], m = (a, l) => [a * rm, l];
        if (ra > 1e-5) this.tri(A, B, rb > 1e-5 ? C : D, fa, yta, [N(na, v), N(na, w), N(nb, rb > 1e-5 ? w : v)], [m(v, lang[k]), m(w, lang[k]), m(rb > 1e-5 ? w : v, lang[k + 1])]);
        if (rb > 1e-5) this.tri(A, C, D, fa, yta, [N(na, v), N(nb, w), N(nb, v)], [m(v, lang[k]), m(w, lang[k + 1]), m(v, lang[k + 1])]);
      }
    }
    return this;
  }
  /** Rund pelare eller stång. */
  stam(r0, r1, h, x, y, z, farg, yta = PUTS, n = 14) { return this.svarv([[r0, 0], [r1, h], [0, h]], x, y, z, farg, yta, { n, plan: false }); }
  /** Stång mellan två punkter. */
  stang(a, b, r, farg, yta = PUTS, n = 6) {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    return this.i(a[0], a[1], a[2], [e.x, e.y, e.z], () => this.svarv([[r, 0], [r, d.length()]], 0, 0, 0, farg, yta, { n, plan: false }));
  }
  /** Halvklot. lok: spetsig lökkupol med midja, h är höjden mot radien. */
  kupol(r, x, y, z, farg, yta = PLAT, { h = 1, lok = 0, n = 36, fran = 0, varv = Math.PI * 2 } = {}) {
    const p = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16, v = t * Math.PI / 2;
      if (!lok) p.push([r * Math.cos(v), r * h * Math.sin(v)]);
      else p.push([r * (1 + lok * Math.sin(Math.min(1, t / 0.62) * Math.PI)) * (t < 0.3 ? 1 : Math.cos((t - 0.3) / 0.7 * Math.PI / 2) ** (0.72 + 0.5 * t)), r * h * t]);
    }
    p[16][0] = 0;
    return this.svarv(p, x, y, z, farg, yta, { n, fran, varv });
  }
  /** Spira på en topp: kula, stång och eventuell halvmåne utelämnad, bara smala runda led. */
  spira(x, y, z, h, farg, r = h * 0.09) { return this.fritt(() => this.svarv([[r * 0.5, 0], [r, h * 0.1], [r * 0.35, h * 0.24], [r * 0.7, h * 0.36], [r * 0.25, h * 0.48], [0, h]], x, y, z, farg, PLAT, { n: 8, plan: false })); }

  /** Sadeltak med nocken längs x. b längd, d djup med takfot, h höjd. Gavlarna är öppna: lägg en vägg med samma lutning under. */
  sadeltak(b, h, d, x, y, z, farg, yta = PANNOR, t = 0.012) {
    const X = b / 2, Z = d / 2;
    for (const s of [1, -1]) this.i(x, y, z, s > 0 ? 0 : Math.PI, () => {
      this.fyr([-X, 0, Z], [X, 0, Z], [X, h, 0], [-X, h, 0], farg, yta);
      this.fyr([-X, -t, Z], [X, -t, Z], [X, 0, Z], [-X, 0, Z], farg, PUTS);
      for (const q of [-X, X]) { const F = [[q, -t, Z], [q, 0, Z], [q, h, 0], [q, h - t, 0]]; if (q > 0) this.fyr(F[0], F[3], F[2], F[1], farg, PUTS); else this.fyr(F[0], F[1], F[2], F[3], farg, PUTS); }
      this.fyr([-X, h - t, 0], [X, h - t, 0], [X, -t, Z], [-X, -t, Z], farg, PUTS);
    });
    return this;
  }
  /** Gavelhus längs x: väggar med trekantiga gavlar och sadeltak med takfot. */
  gavelhus(b, h, d, th, x, y, z, vagg, vaggyta, tak, takyta = PANNOR, fot = 0.014) {
    this.lada(b, h, d, x, y, z, vagg, vaggyta, 0.002);
    for (const s of [-1, 1]) this.i(x + s * b / 2, y + h, z, s * Math.PI / 2, () => this.tri([-d / 2, 0, 0], [d / 2, 0, 0], [0, th, 0], vagg, vaggyta));
    const l = th / (d / 2) * fot;
    return this.sadeltak(b + fot * 1.6, th + l, d + fot * 2, x, y + h - l + 0.004, z, tak, takyta);
  }
  /**
   * Tak med svängda sidor och fyra fall. b och d är måtten vid takfoten, nock längden på nocken, h höjden, svang hur mycket sidorna sjunker in och
   * lyft hur mycket hörnen reser sig.
   */
  svangtak(b, d, h, nock, x, y, z, farg, yta = PANNOR, { svang = 0.25, lyft = 0.03, n = 12, topp = 1, fot = 0.012 } = {}) {
    const rad = (t, s) => { // t 0 vid foten, 1 vid nocken; s -1..1 längs sidan
      const kv = t * topp, X = (b / 2) * (1 - kv) + nock / 2 * kv, Z = (d / 2) * (1 - kv);
      return { X, Z, y: h * (t - svang * Math.sin(t * Math.PI) * (1 - 0.3 * t)) + lyft * Math.abs(s) ** 5 * (1 - t) ** 2 };
    };
    this.i(x, y, z, 0, () => {
      for (const sida of [0, 1, 2, 3]) {
        const P = (t, s) => { const q = rad(t, s), a = [[s * q.X, q.Z], [q.X, -s * q.Z], [-s * q.X, -q.Z], [-q.X, s * q.Z]][sida]; return [a[0], q.y, a[1]]; };
        for (let r = 0; r < 8; r++) for (let k = 0; k < n; k++) {
          const s0 = -1 + 2 * k / n, s1 = -1 + 2 * (k + 1) / n, A = P(r / 8, s0), B = P(r / 8, s1), C = P((r + 1) / 8, s1), D = P((r + 1) / 8, s0);
          this.fyr(A, B, C, D, farg, yta);
          if (!r) { const ner = p => [p[0], p[1] - fot, p[2]]; this.fyr(ner(A), ner(B), B, A, farg, PUTS); this.fyr(ner(B), ner(A), [A[0] * 0.8, A[1] - fot, A[2] * 0.7], [B[0] * 0.8, B[1] - fot, B[2] * 0.7], MORK, PUTS); }
        }
      }
    });
    return this;
  }

  /** En mörk öppning med karm i planet z = 0, foten i (x, y). Mörkast upptill, så att den läses som djup. post: antal spröjs. */
  fonster(x, y, b, h, { form = 'rund', karm = 0.006, farg = 0xcbbfa8, ruta = 0x3b3631, ut = 0.006, post = 0, tvar = 0, yta = PUTS } = {}) {
    return this.i(x, y, 0, 0, () => {
      const in1 = oppning(b, h, form);
      if (karm) this.skiva(oppning(b, h, form, karm), ut, 0, farg, yta, [in1.slice().reverse()]);
      const s = THREE.ShapeUtils.triangulateShape(in1.map(([a, c]) => new THREE.Vector2(a, c)), []), ton = q => (q[1] > h * 0.55 ? MORK : ruta);
      for (const [a, c, e] of s) { const T = [in1[a], in1[c], in1[e]]; this.tri(...T.map(q => [q[0], q[1], 0.0015]), T.map(ton), GLAS); }
      for (let k = 1; k <= post; k++) this.lada(b * 0.07, h * (form === 'rak' ? 0.98 : 0.8), 0.003, -b / 2 + k * b / (post + 1), 0, 0.003, farg, PUTS, 0);
      for (let k = 1; k <= tvar; k++) this.lada(b, h * 0.035, 0.003, 0, k * h / (tvar + 1) * (form === 'rak' ? 1 : 0.85), 0.003, farg, PUTS, 0);
    });
  }
  /** n fönster jämnt fördelade på bredden b kring x. */
  rad(n, b, fn, x = 0) { for (let k = 0; k < n; k++) fn(x + (n > 1 ? (k / (n - 1) - 0.5) * b : 0), k); return this; }

  /** Lägger huset i figuren som ett nät. vrid är hur figuren är vriden på kartan (VRIDNING i js/figurer.js), så att skuggorna följer solen. */
  klar(fig, vrid = 0.5) {
    const g = new THREE.BufferGeometry(), P = new Float32Array(this.pos);
    for (const [namn, v] of [['position', P], ['normal', this.norm], ['color', this.farg], ['ytm', this.ytm]]) g.setAttribute(namn, new THREE.Float32BufferAttribute(v, 3));
    g.computeBoundingBox();
    const karta = hojdkarta(P, this.tak, g.boundingBox), mat = murverk(karta, vrid), m = new THREE.Mesh(g, mat);
    g.addEventListener('dispose', () => karta.bild.dispose());
    fig.add(m);
    return m;
  }
}

/** Högsta höjden över varje punkt på marken, som en liten bild. */
export function hojdkarta(P, tak, lada) {
  const kant = 0.06, x0 = lada.min.x - kant, z0 = lada.min.z - kant, bx = lada.max.x - lada.min.x + 2 * kant, bz = lada.max.z - lada.min.z + 2 * kant, N = RUTOR, h = new Float32Array(N * N);
  for (let t = 0; t < tak.length; t++) {
    if (!tak[t]) continue;
    const q = [0, 1, 2].map(k => [(P[t * 9 + k * 3] - x0) / bx * N - 0.5, (P[t * 9 + k * 3 + 2] - z0) / bz * N - 0.5, P[t * 9 + k * 3 + 1]]), [a, b, c] = q;
    const yta = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(yta) < 1e-9) continue;
    const i0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))), i1 = Math.min(N - 1, Math.floor(Math.max(a[0], b[0], c[0]))), j0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))), j1 = Math.min(N - 1, Math.floor(Math.max(a[1], b[1], c[1])));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const u = ((i - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (j - a[1])) / yta, v = ((b[0] - a[0]) * (j - a[1]) - (i - a[0]) * (b[1] - a[1])) / yta;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) h[j * N + i] = Math.max(h[j * N + i], a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]));
    }
  }
  const bild = new THREE.DataTexture(Uint16Array.from(h, v => THREE.DataUtils.toHalfFloat(v)), N, N, THREE.RedFormat, THREE.HalfFloatType);
  bild.minFilter = bild.magFilter = THREE.LinearFilter; bild.needsUpdate = true;
  return { bild, hojd: h, N, ram: new THREE.Vector4(x0, z0, bx, bz) };
}

const GLSL = /* glsl */`
uniform sampler2D hojdbild; uniform vec4 hojdram; uniform vec3 sol;
varying vec3 vYtm; varying vec3 vPlats; varying vec3 vUt;
float mvHash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float mvBrus(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(mvHash(i), mvHash(i + vec3(1,0,0)), f.x), mix(mvHash(i + vec3(0,1,0)), mvHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(mvHash(i + vec3(0,0,1)), mvHash(i + vec3(1,0,1)), f.x), mix(mvHash(i + vec3(0,1,1)), mvHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float mvHojd(vec2 p){ return texture2D(hojdbild, (p - hojdram.xy) / hojdram.zw).r; }
float mvFog(vec2 q, vec2 cell, float bred){ vec2 a = min(fract(q), 1.0 - fract(q)) * cell, w = fwidth(q) * cell; return 1.0 - smoothstep(bred, bred + max(w.x, w.y), min(a.x, a.y)); }
float mvSyns(vec2 q){ vec2 w = fwidth(q); return 1.0 - smoothstep(0.22, 0.6, max(w.x, w.y)); }
vec3 murverkFarg(vec3 c){
  float typ = floor(vYtm.z + 0.5), fin = 1.0 - smoothstep(0.004, 0.014, length(fwidth(vPlats))); vec2 q = vYtm.xy; vec3 n = normalize(vUt);
  float stor = mvBrus(vPlats * 7.0), mellan = mvBrus(vPlats * 26.0), korn = mvBrus(vPlats * 170.0), vagg = 1.0 - smoothstep(0.3, 0.8, abs(n.y));
  c *= 0.88 + 0.16 * stor + 0.1 * mellan + 0.12 * (korn - 0.5) * fin;
  c *= 1.0 - 0.13 * vagg * smoothstep(0.55, 0.95, mvBrus(vec3(vPlats.x * 48.0, vPlats.y * 5.0, vPlats.z * 48.0))); // rinnmärken
  if (typ == 1.0 || typ == 2.0) { // kvadersten och tegel
    vec2 cell = typ == 1.0 ? vec2(0.036, 0.0155) : vec2(0.021, 0.0078); float rad = floor(q.y / cell.y);
    vec2 r = vec2(q.x / cell.x + 0.5 * mod(rad, 2.0), q.y / cell.y); float s = mvSyns(r), t = mvHash(vec3(floor(r), 3.0));
    c *= 1.0 + s * ((t - 0.5) * (typ == 1.0 ? 0.2 : 0.3) - (typ == 1.0 ? 0.24 : 0.2) * mvFog(r, cell, 0.0005));
  } else if (typ == 3.0) { // takpannor: ribbor nedför fallet och skarvar
    vec2 r = vec2(q.x / 0.0145, q.y / 0.021); float s = mvSyns(r), v = 0.5 + 0.5 * cos(6.2831 * r.x);
    c *= 1.0 + s * (0.34 * v - 0.3 + 0.16 * (mvHash(vec3(floor(r), 5.0)) - 0.5) - 0.16 * smoothstep(0.75, 1.0, fract(r.y)));
  } else if (typ == 4.0) { // brädor
    vec2 r = vec2(q.x / 0.0165, 0.5); float s = mvSyns(r);
    c *= 1.0 + s * (0.2 * (mvHash(vec3(floor(r.x), 1.0, 7.0)) - 0.5) - 0.42 * mvFog(r, vec2(0.0165, 1.0), 0.0009)) + 0.16 * fin * (mvBrus(vec3(q.x * 260.0, q.y * 16.0, 2.0)) - 0.5);
  } else if (typ == 5.0) { // plåt, bly och koppar: falsar och patina
    vec2 r = vec2(q.x / 0.034, 0.5); c *= 1.0 - 0.24 * mvSyns(r) * mvFog(r, vec2(0.034, 1.0), 0.0012) + 0.2 * (mellan - 0.5);
  } else if (typ == 7.0) { // berg och huggen klippa
    float lager = mvBrus(vec3(vPlats.x * 4.0, vPlats.y * 38.0, vPlats.z * 4.0)); c *= 0.78 + 0.26 * lager + 0.24 * mvBrus(vPlats * 48.0);
  }
  else if (typ == 8.0) { // glaserat kakel: små rutor i ett snett mönster
    vec2 r = vec2(q.x + q.y, q.x - q.y) / 0.017, m = floor(r); float s = mvSyns(r), t = mvHash(vec3(mod(m, 2.0), 1.0));
    c *= 1.0 + s * (0.14 * (mvHash(vec3(m, 9.0)) - 0.5) - 0.3 * mvFog(r, vec2(0.017), 0.0011)); c = mix(c, vec3(0.62, 0.6, 0.54), 0.26 * s * step(2.5, mod(m.x, 4.0)) * step(2.5, mod(m.y, 4.0)) + 0.06 * t);
  }
  else if (typ == 9.0) { // marmorplattor med svaga ådror och tunna fogar
    vec2 cell = vec2(0.06, 0.036), r = q / cell; float s = mvSyns(r);
    c *= 1.0 - 0.1 * s * mvFog(r, cell, 0.0004) + 0.06 * s * (mvHash(vec3(floor(r), 4.0)) - 0.5) - 0.1 * smoothstep(0.62, 0.5, abs(mvBrus(vPlats * 13.0 + 4.0 * mvBrus(vPlats * 9.0)) - 0.5) * 6.0) * fin;
  }
  // Skugga i vrår: hur mycket som reser sig runt punkten
  vec3 p = vPlats + n * 0.017; float skym = 0.0;
  for (int k = 0; k < 8; k++) { float v = 0.3927 + 0.7854 * float(k); vec2 d = vec2(cos(v), sin(v)); float w = max(0.0, 0.4 + dot(d, n.xz));
    skym += w * (0.6 * clamp((mvHojd(p.xz + d * 0.028) - p.y) / 0.045, 0.0, 1.0) + 0.4 * clamp((mvHojd(p.xz + d * 0.09) - p.y) / 0.16, 0.0, 1.0)); }
  c *= 1.0 - 0.5 * min(1.0, skym / 4.2);
  float mot = smoothstep(0.0, 0.25, dot(n, sol)), slag = 0.0; // slagskugga från solen
  if (mot > 0.0) for (int k = 1; k <= 18; k++) { float t = 0.013 * float(k) * (1.0 + 0.07 * float(k)); vec3 s = p + sol * t; slag = max(slag, clamp((mvHojd(s.xz) - s.y - 0.004) / (0.022 + 0.09 * t), 0.0, 1.0)); }
  c *= 1.0 - 0.36 * mot * slag;
  return c * mix(0.76, 1.0, smoothstep(0.0, 0.26, vPlats.y)); // mörkare mot marken
}
`;
function murverk({ bild, ram }, vrid) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x0f0c08 });
  const sol = { value: LJUS.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -vrid) };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { hojdbild: { value: bild }, hojdram: { value: ram }, sol });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ytm; varying vec3 vYtm; varying vec3 vPlats; varying vec3 vUt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvYtm = ytm; vPlats = position; vUt = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = murverkFarg(diffuseColor.rgb);');
  };
  mat.customProgramCacheKey = () => 'murverk';
  return mat;
}
