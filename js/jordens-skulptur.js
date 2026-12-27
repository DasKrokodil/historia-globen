// Skulpterar en djurkropp ur kedjor av rundade segment (#4709): kedjorna smälter ihop till en sammanhängande yta (mjuk union av
// avståndsfunktioner), som görs om till trianglar (surface nets) med normaler, skuggning i vecken och färg per punkt. Ren matematik:
// inget three.js, inget DOM och inga fakta. Används av js/jordens-figurer.js.

const klamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mjuk = (a, b, v) => { const t = klamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const bland = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function slump(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Jämnt brus 0–1. */
export function brus(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h);
  const m = (a, b, t) => a + (b - a) * t;
  return m(m(m(slump(i, j, k), slump(i + 1, j, k), u), m(slump(i, j + 1, k), slump(i + 1, j + 1, k), u), v),
    m(m(slump(i, j, k + 1), slump(i + 1, j, k + 1), u), m(slump(i, j + 1, k + 1), slump(i + 1, j + 1, k + 1), u), v), w);
}

/** Catmull-Rom genom punkterna [x, y, z, radie, bredd delat med höjd], med n delar per led. */
function kurva(p, n) {
  if (p.length < 3) return p;
  const ut = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      ut.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
    }
  }
  return [...ut, p[p.length - 1]];
}

/** En kedja: punkter [x, y, z, radie, bredd], k: hur mjukt den växer ihop med resten, del: namn som färgläggningen får. */
export function kedja(punkter, { k = 0.02, del = 'kropp', n = 4 } = {}) {
  const p = kurva(punkter.map(q => [q[0], q[1], q[2], q[3], q[4] ?? 1]), n);
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const q of p) {
    q[3] = Math.max(q[3], 0.002);
    for (let a = 0; a < 3; a++) { const r = q[3] * (a ? 1 : Math.max(1, q[4])); lo[a] = Math.min(lo[a], q[a] - r); hi[a] = Math.max(hi[a], q[a] + r); }
  }
  return { p, k, del, lo, hi };
}

function avstandKedja(c, x, y, z) {
  if (c.avstand) return c.avstand(x, y, z); // egen form i stället för en kedja (js/figurer-skulpt.js)
  const { p } = c;
  let min = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i], b = p[i + 1], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
    const t = klamp(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz || 1));
    const w = a[4] + (b[4] - a[4]) * t, dx = (x - a[0] - bx * t) / w, dy = y - a[1] - by * t, dz = z - a[2] - bz * t;
    const d = (Math.sqrt(dx * dx + dy * dy + dz * dz) - a[3] - (b[3] - a[3]) * t) * Math.min(1, w);
    if (d < min) min = d;
  }
  return min;
}

/** Kroppens avståndsfunktion: negativ inuti, noll på ytan. del(x, y, z) säger vilken kedja som är närmast. */
export function kropp(kedjor) {
  const f = (x, y, z) => {
    let d = 1e3;
    for (const c of kedjor) {
      const bx = Math.max(c.lo[0] - x, 0, x - c.hi[0]), by = Math.max(c.lo[1] - y, 0, y - c.hi[1]), bz = Math.max(c.lo[2] - z, 0, z - c.hi[2]);
      if (d < 1e3 && bx * bx + by * by + bz * bz > (Math.max(0, d) + c.k) ** 2) continue;
      const e = avstandKedja(c, x, y, z), h = Math.max(c.k - Math.abs(d - e), 0) / c.k;
      d = Math.min(d, e) - h * h * c.k * 0.25;
    }
    return d;
  };
  f.del = (x, y, z) => { let m = Infinity, n = ''; for (const c of kedjor) { const e = avstandKedja(c, x, y, z); if (e < m) { m = e; n = c.del; } } return n; };
  f.lo = [0, 1, 2].map(a => Math.min(...kedjor.map(c => c.lo[a])) - 0.015);
  f.hi = [0, 1, 2].map(a => Math.max(...kedjor.map(c => c.hi[a])) + 0.015);
  // Samma funktion med bara de kedjor som kan påverka punkter där avståndet är högst r från (x, y, z) räknat. Ger samma yta, snabbare.
  f.nara = (x, y, z, r) => {
    const nara = kedjor.filter(c => Math.hypot(Math.max(c.lo[0] - x, 0, x - c.hi[0]), Math.max(c.lo[1] - y, 0, y - c.hi[1]), Math.max(c.lo[2] - z, 0, z - c.hi[2])) <= r + c.k);
    return nara.length && nara.length < kedjor.length ? kropp(nara) : f;
  };
  return f;
}

/** Var ytan ligger på strålen från p (inuti) i riktningen v. */
export function traff(f, [x, y, z], [vx, vy, vz], langst = 0.3) {
  let a = 0, b = langst;
  for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(x + vx * m, y + vy * m, z + vz * m) < 0) a = m; else b = m; }
  return [x + vx * a, y + vy * a, z + vz * a];
}

/**
 * Ytan som trianglar. farg({ x, y, z, nx, ny, nz, del }) ger [r, g, b] i sRGB 0–1; skrovlig: höjden på hudens knottror.
 * En generator, så att arbetet kan delas upp mellan bildrutorna; den slutar med { pos, norm, farg, index }, färgen i linjär rymd med skuggan i vecken inräknad.
 */
export function* skulptera(f, farg, { steg = 0.006, skrovlig = 0.0012, korn = 95 } = {}) {
  const N = [0, 1, 2].map(a => Math.ceil((f.hi[a] - f.lo[a]) / steg) + 1), [X, Y, Z] = N;
  const v = new Float32Array(X * Y * Z).fill(1), at = (i, j, k) => (k * Y + j) * X + i, B = 6, halv = B * steg * 0.87;
  for (let k = 0; k < Z; k += B) for (let j = 0; j < Y; j += B, yield) for (let i = 0; i < X; i += B) {
    const d = f(f.lo[0] + (i + B / 2) * steg, f.lo[1] + (j + B / 2) * steg, f.lo[2] + (k + B / 2) * steg);
    if (Math.abs(d) > halv * 1.6 + 0.012) { // blocket når inte ytan
      if (d < 0) for (let c = k; c < Math.min(Z, k + B); c++) for (let b = j; b < Math.min(Y, j + B); b++) for (let a = i; a < Math.min(X, i + B); a++) v[at(a, b, c)] = -1;
      continue;
    }
    const fn = f.nara(f.lo[0] + (i + B / 2) * steg, f.lo[1] + (j + B / 2) * steg, f.lo[2] + (k + B / 2) * steg, Math.max(0, d) + 2.4 * halv);
    for (let c = k; c < Math.min(Z, k + B); c++) for (let b = j; b < Math.min(Y, j + B); b++) for (let a = i; a < Math.min(X, i + B); a++) v[at(a, b, c)] = fn(f.lo[0] + a * steg, f.lo[1] + b * steg, f.lo[2] + c * steg);
  }
  yield;
  const pos = [], index = [], nr = new Int32Array(X * Y * Z).fill(-1);
  const kanter = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < Z - 1; k++, yield) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    const h = [0, 1, 2, 3, 4, 5, 6, 7].map(c => v[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]);
    const neg = h.filter(d => d < 0).length;
    if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of kanter) if ((h[a] < 0) !== (h[b] < 0)) {
      const t = h[a] / (h[a] - h[b]);
      x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++;
    }
    nr[at(i, j, k)] = pos.length / 3;
    pos.push(f.lo[0] + (i + x / n) * steg, f.lo[1] + (j + y / n) * steg, f.lo[2] + (k + z / n) * steg);
  }
  const ruta = (a, b, c, d, vand) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (vand) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  for (let k = 1; k < Z - 1; k++, yield) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const s = v[at(i, j, k)] < 0;
    if (s !== v[at(i + 1, j, k)] < 0) ruta(nr[at(i, j - 1, k - 1)], nr[at(i, j, k - 1)], nr[at(i, j, k)], nr[at(i, j - 1, k)], !s);
    if (s !== v[at(i, j + 1, k)] < 0) ruta(nr[at(i - 1, j, k - 1)], nr[at(i - 1, j, k)], nr[at(i, j, k)], nr[at(i, j, k - 1)], !s);
    if (s !== v[at(i, j, k + 1)] < 0) ruta(nr[at(i - 1, j - 1, k)], nr[at(i, j - 1, k)], nr[at(i, j, k)], nr[at(i - 1, j, k)], !s);
  }
  const norm = [], ut = [], e = 0.003, C = 0.06, celler = new Map();
  let fn = f;
  const cell = (x, y, z) => { // kedjorna nära punkten, delade av alla punkter i samma lilla kub
    const q = [x, y, z].map(w => Math.floor(w / C)), n = q.join();
    if (!celler.has(n)) celler.set(n, f.nara(...q.map(w => (w + 0.5) * C), 0.25));
    return celler.get(n);
  };
  const g = (x, y, z) => fn(x, y, z) - skrovlig * (brus(x * korn, y * korn, z * korn) + 1.6 * brus(x * korn * 0.4, y * korn * 0.4, z * korn * 0.4));
  for (let i = 0; i < pos.length; i += 3) {
    if (i % 600 === 0) yield;
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    fn = cell(x, y, z);
    let nx = g(x + e, y, z) - g(x - e, y, z), ny = g(x, y + e, z) - g(x, y - e, z), nz = g(x, y, z + e) - g(x, y, z - e);
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    norm.push(nx, ny, nz);
    let skugga = 0;
    for (const [h, w] of [[0.015, 0.4], [0.04, 0.35], [0.09, 0.25]]) skugga += w * klamp((h - fn(x + nx * h, y + ny * h, z + nz * h)) / h);
    const ljus = 1.3 * (1 - 0.7 * skugga) * (0.74 + 0.26 * mjuk(-0.9, 0.7, ny)); // vecken och undersidan får mindre ljus
    for (const c of farg({ x, y, z, nx, ny, nz, del: fn.del(x, y, z) })) ut.push(klamp(c) ** 2.2 * ljus);
  }
  return { pos, norm, farg: ut, index };
}
