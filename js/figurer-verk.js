// Provläget 3D-figurer (#4906): andra omgången äldre figurer. Det som var platta symboler, skyltar eller klossar är omgjort till föremål med
// material och struktur. Regler som i figurer-serier-a.js: +y upp, +z fram, basen i y = 0, bredden ungefär 1, ingen sockel, illustrationer och inga
// rekonstruktioner. Skrivtecken är bara streck, aldrig avritade tecken. Kännetecknen och källorna: docs/beslut/2026-12-25-figurer-andra-omgangen.md.
import { THREE } from './globe.js';
import { yta, mur, brus3 } from './figurer-yta.js';
import { brus, kedja } from './jordens-skulptur.js';
import { hex, plagg, skulpt } from './figurer-skulpt.js';

const TVA = THREE.DoubleSide, V = (x, y, z) => new THREE.Vector3(x, y, z), UPP = V(0, 1, 0);
const Y = {
  tra: () => yta('v-tra', { farg: '#6e5238', adring: 1.2, korn: 0.3 }), morktra: () => yta('v-morktra', { farg: '#46372b', adring: 1.1, korn: 0.3 }),
  skinn: () => yta('v-skinn', { farg: '#5b3d2a', korn: 0.9 }), jarn: () => yta('v-jarn', { farg: '#4b4a47', korn: 0.8, flack: 0.3, glans: 25 }),
  stal: () => yta('v-stal', { farg: '#8f9290', korn: 0.3, flack: 0.2, glans: 50 }), massing: () => yta('v-massing', { farg: '#94793f', korn: 0.3, flack: 0.25, glans: 45 }),
  svart: () => yta('v-svart', { farg: '#2a2622', korn: 0.3, flack: 0.2, glans: 30 }), gra: () => yta('v-gra', { farg: '#77766f', korn: 0.25, flack: 0.12, glans: 12 }),
  ler: () => yta('v-ler', { farg: '#9a6a4c', korn: 1.2, flack: 0.35 }), tegel: () => yta('v-tegel', { farg: '#a5835c', rita: mur(24, 11), korn: 0.9, flack: 0.3 }),
  morkt: () => yta('v-morkt', { farg: '#241d17', korn: 0.3 }), papper: () => yta('v-papper', { farg: '#cfc09a', korn: 0.3, flack: 0.16, sidor: TVA }),
  duk: () => yta('v-duk', { farg: '#b9ad92', korn: 0.7, flack: 0.16, sidor: TVA }), mossa: () => yta('v-mossa', { farg: '#5d5f3c', korn: 1.9, flack: 0.45 }),
  puts: () => yta('v-puts', { farg: '#c9bfa9', korn: 0.5, flack: 0.16, sidor: TVA }), gummi: () => yta('v-gummi', { farg: '#35302b', korn: 0.6 }),
};
const glas = (farg = 0xc4cfc6, op = 0.42) => new THREE.MeshPhongMaterial({ color: farg, transparent: true, opacity: op, shininess: 80, specular: 0x8a8a80, side: TVA, depthWrite: false });

const del = (fig, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); fig.add(m); return m; };
const grupp = (fig, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); fig.add(g); return g; };
function box(fig, b, h, d, mat, x, y, z = 0) {
  const geo = new THREE.BoxGeometry(b, h, d), uv = geo.attributes.uv, m = [[d, h], [d, h], [b, d], [b, d], [b, h], [b, h]];
  for (let i = 0; i < uv.count; i++) { const [u, v] = m[i >> 2]; uv.setXY(i, uv.getX(i) * u + x, uv.getY(i) * v + y); }
  return del(fig, geo, mat, x, y, z);
}
const svarv = (fig, profil, mat, x = 0, y = 0, z = 0, n = 32) => del(fig, new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(Math.max(0.0005, r), h)), n), mat, x, y, z);
const mjukprofil = p => new THREE.SplineCurve(p.map(q => new THREE.Vector2(...q))).getPoints(p.length * 5).map(q => [Math.max(0.0005, q.x), q.y]);
const klot = (fig, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = del(fig, new THREE.SphereGeometry(r, 20, 14), mat, x, y, z); m.scale.set(sx, sy, sz); return m; };
/** En stång mellan två punkter. */
function stav(fig, a, b, r, mat, r2 = r, n = 10) {
  const fran = V(...a), d = V(...b).sub(fran), m = del(fig, new THREE.CylinderGeometry(r2, r, d.length(), n), mat);
  m.position.copy(fran).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UPP, d.normalize());
  return m;
}
const ror = (fig, punkter, r, mat, n = 40) => del(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter.map(p => V(...p))), n, r, 8), mat);
/** Ojämn yta: punkterna skjuts med brus som bara beror på läget, så att den inte spricker i hörnen. */
function ojamn(geo, styrka, skala, fro = 0) {
  const p = geo.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = q => styrka * (brus3(v.x * skala + q, v.y * skala, v.z * skala + q, fro) + 0.5 * brus3(v.x * skala * 2.7, v.y * skala * 2.7 + q, v.z * skala * 2.7, fro + 5)); p.setXYZ(i, v.x + n(1), v.y + n(9), v.z + n(17)); }
  geo.computeVertexNormals();
  return geo;
}
/** En oregelbunden skiva ur en kant (radie per vinkel): framsidan har bilden uv 0–1, kanten samma material. */
function skarva(fig, mat, kantmat, radie, d, sx = 1, sy = 1) {
  const n = 64, form = new THREE.Shape(Array.from({ length: n }, (_, i) => { const v = i / n * Math.PI * 2, r = radie(v); return new THREE.Vector2(Math.cos(v) * r * sx, Math.sin(v) * r * sy); }));
  const geo = new THREE.ExtrudeGeometry(form, { depth: d, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), g = grupp(fig);
  geo.translate(0, 0, -d / 2); del(g, geo, kantmat);
  const fram = new THREE.ShapeGeometry(form), p = fram.attributes.position, uv = fram.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i), 0.5 + p.getY(i));
  del(g, fram, mat, 0, 0, d / 2 + 0.017);
  return g;
}
/** Skrivtecken som korta streck i rader: visar att något är skrivet, inte vad. Måtten i andelar av duken. */
function streck(c, x0, y0, b, h, rader, per, tjock = 0.006, fro = 1) {
  const N = c.canvas.width, sl = i => { const v = Math.sin(i * 12.9 + fro * 4.7) * 9301; return v - Math.floor(v); };
  c.lineWidth = tjock * N;
  for (let r = 0; r < rader; r++) for (let i = 0; i < per; i++) {
    const k = r * per + i, cx = (x0 + (i + 0.5) * b / per) * N, cy = (y0 + (r + 0.5) * h / rader) * N, lx = b / per * 0.36 * N, ly = h / rader * 0.32 * N;
    c.beginPath();
    for (let j = 0; j < 2 + (sl(k) > 0.5); j++) { c.moveTo(cx + (sl(k + j * 7) - 0.5) * 2 * lx, cy + (sl(k + j * 11) - 0.5) * 2 * ly); c.lineTo(cx + (sl(k + j * 17 + 3) - 0.5) * 2 * lx, cy + (sl(k + j * 23 + 5) - 0.5) * 2 * ly); }
    c.stroke();
  }
}
const drag = (c, punkter, tjock, farg) => { const N = c.canvas.width; c.strokeStyle = farg; c.lineWidth = tjock * N; c.beginPath(); punkter.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * N, y * N)); c.stroke(); };
const prick = (c, x, y, r, farg) => { const N = c.canvas.width; c.fillStyle = farg; c.beginPath(); c.arc(x * N, y * N, r * N, 0, 7); c.fill(); };

/** Ett uppslaget band: buktande sidor, bokblock och skinnpärmar. mala(c, N, s) ritar vänster (0) och höger (1) sida. */
function uppslag(fig, namn, mala, farg = '#cbbb93') {
  const snitt = yta('v-snitt', { farg: '#b7a681', korn: 0.2, djup: 1.2, rita: (c, N) => { for (let y = 0; y < N; y += 5) { c.fillStyle = y % 10 ? '#a8a8a8' : '#585858'; c.fillRect(0, y, N, 2.5); } } });
  const g = grupp(fig, 0, 0.24, 0); g.rotation.x = 0.62;
  for (const s of [0, 1]) {
    const t = s ? 1 : -1, h = u => { const k = s ? u : 1 - u; return 0.03 + 0.075 * Math.sin(Math.min(1, k * 1.7) * Math.PI / 2) * (1 - 0.35 * k); };
    const blad = new THREE.PlaneGeometry(0.52, 0.72, 24, 1); blad.rotateX(-Math.PI / 2);
    const p = blad.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i) / 0.52 + 0.5)); blad.computeVertexNormals();
    del(g, blad, yta(`${namn}-${s}`, { farg, N: 512, korn: 0.35, flack: 0.3, sidor: TVA, mala: (c, N) => {
      mala(c, N, s);
      const gr = c.createLinearGradient(0, 0, N, 0), a = s ? 0.4 : 0, b = s ? 0 : 0.4; gr.addColorStop(0, `rgba(70,52,30,${a})`); gr.addColorStop(0.16, 'rgba(70,52,30,0)'); gr.addColorStop(0.84, 'rgba(70,52,30,0)'); gr.addColorStop(1, `rgba(70,52,30,${b})`); c.fillStyle = gr; c.fillRect(0, 0, N, N);
    } }), t * 0.265, 0.012, 0);
    const kant = new THREE.Shape([new THREE.Vector2(0.005, 0), ...Array.from({ length: 13 }, (_, i) => new THREE.Vector2(t * (0.005 + i / 12 * 0.52), h(s ? i / 12 : 1 - i / 12) + 0.008)), new THREE.Vector2(t * 0.52, 0)]);
    const geo = new THREE.ExtrudeGeometry(kant, { depth: 0.72, bevelEnabled: false }); geo.translate(0, 0, -0.36); del(g, geo, snitt).material.side = TVA;
    box(g, 0.56, 0.022, 0.77, Y.skinn(), t * 0.285, -0.008);
  }
  box(g, 0.05, 0.03, 0.77, Y.skinn(), 0, -0.015);
  return g;
}
const BLACK = 'rgba(48,36,26,.82)', ROTBLACK = 'rgba(132,48,34,.85)';

/** Kolibrin i ett drag, som linjen på marken: lång näbb, vingar i solfjäder, stjärt. */
const KOLIBRI = [[0.93, 0.47], [0.66, 0.45], [0.63, 0.42], [0.58, 0.42], [0.56, 0.2], [0.53, 0.19], [0.52, 0.4], [0.49, 0.18], [0.46, 0.18], [0.47, 0.4], [0.42, 0.2], [0.39, 0.21], [0.42, 0.42], [0.3, 0.44], [0.13, 0.36], [0.1, 0.39], [0.24, 0.46], [0.08, 0.46], [0.08, 0.5], [0.24, 0.5],
  [0.1, 0.57], [0.13, 0.6], [0.3, 0.52], [0.42, 0.54], [0.39, 0.75], [0.42, 0.76], [0.47, 0.56], [0.46, 0.78], [0.49, 0.78], [0.52, 0.56], [0.53, 0.77], [0.56, 0.76], [0.58, 0.54], [0.63, 0.53], [0.66, 0.5], [0.93, 0.48]];

export const verk = {
  // Musikens platser: ett uppslaget nothäfte. Linjer och notprickar, ingen verklig melodi
  'music-note'(fig) {
    uppslag(fig, 'v-noter', (c, N, s) => {
      for (let r = 0; r < 7; r++) {
        const y = 0.1 + r * 0.122;
        for (let l = 0; l < 5; l++) drag(c, [[0.09, y + l * 0.013], [0.91, y + l * 0.013]], 0.0028, 'rgba(48,36,26,.7)');
        for (let k = 0; k < 13; k++) {
          const u = Math.sin((k + r * 13 + s * 91) * 7.3) * 0.5 + 0.5, x = 0.15 + k * 0.058, ny = y - 0.006 + u * 0.062;
          prick(c, x, ny, 0.0085, BLACK); drag(c, [[x + 0.008, ny], [x + 0.008, ny - 0.038]], 0.0036, BLACK);
          if (k % 4 === 1) drag(c, [[x + 0.008, ny - 0.037], [x + 0.062, ny - 0.037]], 0.007, BLACK);
        }
      }
    });
  },
  // Liber Abaci: handskrift med rader av text, röda begynnelsetecken och små uträkningar i marginalen
  'numeral-book-page'(fig) {
    uppslag(fig, 'v-abaci', (c, N, s) => {
      for (let r = 0; r < 18; r++) { c.strokeStyle = BLACK; streck(c, s ? 0.14 : 0.1, 0.09 + r * 0.046, r % 6 === 5 ? 0.4 : 0.58, 0.034, 1, r % 6 === 5 ? 12 : 18, 0.005, r + s * 20); }
      for (const y of [0.09, 0.37, 0.64]) { c.strokeStyle = ROTBLACK; streck(c, s ? 0.1 : 0.06, y, 0.045, 0.06, 1, 1, 0.011, y * 9 + s); }
      for (const y of [0.14, 0.5]) { c.strokeStyle = ROTBLACK; c.lineWidth = N * 0.004; c.strokeRect(N * 0.77, N * y, N * 0.15, N * 0.25); c.strokeStyle = BLACK; streck(c, 0.78, y + 0.01, 0.13, 0.23, 6, 3, 0.005, y * 31 + s); }
    });
  },
  // Optikens bok: handskrift där en geometrisk figur med cirklar och strålar fyller halva sidan
  'eye-pinhole-ray'(fig) {
    uppslag(fig, 'v-optik', (c, N, s) => {
      const rad = (r, y, x, b, n) => { c.strokeStyle = BLACK; streck(c, x, y, b, 0.034, 1, n, 0.005, r + s * 40); };
      for (let r = 0; r < (s ? 18 : 7); r++) rad(r, 0.09 + r * 0.046, 0.12, 0.76, 24);
      if (s) return;
      c.strokeStyle = ROTBLACK; c.lineWidth = N * 0.006;
      for (const [x, y, r] of [[0.3, 0.68, 0.13], [0.3, 0.68, 0.06], [0.7, 0.68, 0.13], [0.7, 0.68, 0.06]]) { c.beginPath(); c.arc(x * N, y * N, r * N, 0, 7); c.stroke(); }
      for (const x of [0.3, 0.7]) for (const y of [0.55, 0.68, 0.81]) drag(c, [[0.5, 0.46], [x, y], [0.5, 0.92]], 0.004, BLACK);
    }, '#c8b68c');
  },
  // Gwalior: en huggen sten med rader av tecken, och i en av raderna den lilla cirkeln
  'zero-slab'(fig) {
    const sand = yta('v-gwalior', { farg: '#a98f6b', N: 512, korn: 1.1, djup: 1.8, flack: 0.34, rita: (c, N) => {
      c.strokeStyle = '#1c1c1c';
      for (let r = 0; r < 8; r++) { if (r !== 4) { streck(c, 0.12, 0.13 + r * 0.095, 0.76, 0.08, 1, 13, 0.009, r + 3); continue; } streck(c, 0.12, 0.13 + r * 0.095, 0.42, 0.08, 1, 7, 0.009, 9); streck(c, 0.7, 0.13 + r * 0.095, 0.18, 0.08, 1, 3, 0.009, 5); c.lineWidth = N * 0.014; c.beginPath(); c.arc(N * 0.615, N * 0.55, N * 0.034, 0, 7); c.stroke(); }
    } });
    const g = skarva(fig, sand, yta('v-sandkant', { farg: '#9a8160', korn: 1.6, flack: 0.4 }), v => 0.5 / Math.max(Math.abs(Math.cos(v)), Math.abs(Math.sin(v)) * 1.02) * (0.95 + 0.028 * Math.sin(v * 5 + 1) + 0.02 * Math.sin(v * 11)), 0.16, 1, 0.94);
    g.position.y = 0.46; g.rotation.x = -0.1;
  },
  // Runstenen: rundad sten med ett ristat band i slinga och korta tvärstreck i bandet
  runestone(fig) {
    const slinga = [[0.32, 0.93], [0.3, 0.6], [0.31, 0.3], [0.42, 0.14], [0.58, 0.13], [0.69, 0.28], [0.7, 0.6], [0.66, 0.85], [0.54, 0.86], [0.5, 0.66], [0.5, 0.36]];
    const mat = yta('v-runsten', { farg: '#87827a', N: 512, korn: 1.7, djup: 2, flack: 0.42, rita: (c, N) => {
      const k = new THREE.SplineCurve(slinga.map(p => new THREE.Vector2(...p))), p = k.getSpacedPoints(80), t = i => { const d = p[Math.min(80, i + 1)].clone().sub(p[Math.max(0, i - 1)]).normalize(); return [-d.y, d.x]; };
      for (const s of [-1, 1]) drag(c, p.map((q, i) => { const [a, b] = t(i); return [q.x + s * a * 0.042, q.y + s * b * 0.042]; }), 0.009, '#161616');
      for (let i = 2; i < 80; i += 2) { const [a, b] = t(i), q = p[i], l = 0.03; drag(c, [[q.x - a * l, q.y - b * l], [q.x + a * l, q.y + b * l]], 0.007, '#202020'); if (i % 3) drag(c, [[q.x + a * l * 0.5, q.y + b * l * 0.5], [q.x - b * 0.014, q.y + a * 0.014]], 0.006, '#202020'); }
    } });
    const geo = new THREE.SphereGeometry(0.5, 72, 54), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) { // en avlång, tillplattad sten som är bredast nertill
      const y = p.getY(i) * 2, f = Math.sign(p.getZ(i)) * Math.min(0.17, Math.abs(p.getZ(i)) * 0.62), b = p.getX(i) * (0.84 - 0.16 * y);
      p.setXYZ(i, b, Math.max(-0.4, y * 0.55), f);
      uv.setXY(i, 0.5 + b, 0.47 + y * 0.5);
    }
    del(fig, ojamn(geo, 0.022, 3.4, 2), mat, 0, 0.4, 0);
  },
  // Nazca: rödbrun stenöken där stenarna röjts undan så att en ljusare linje syns
  'ground-hummingbird'(fig) {
    const mark = yta('v-nazca', { farg: '#8c6146', N: 512, korn: 2, djup: 1.3, flack: 0.5,
      rita: (c, N) => { for (let i = 0; i < 900; i++) { const v = i * 2.399, x = (Math.sin(i * 91.7) * 0.5 + 0.5) * N, y = (Math.sin(i * 47.3 + v) * 0.5 + 0.5) * N; c.fillStyle = i % 3 ? '#a4a4a4' : '#6a6a6a'; c.fillRect(x, y, 3 + i % 4, 3 + i % 3); } drag(c, KOLIBRI, 0.013, '#4a4a4a'); },
      mala: c => drag(c, [...KOLIBRI], 0.013, 'rgba(206,182,142,.95)') });
    const geo = new THREE.CircleGeometry(0.62, 72, 0), n = 72, ringar = 14, pos = [], uv = [], index = [];
    geo.dispose();
    for (let r = 0; r <= ringar; r++) for (let i = 0; i < n; i++) { // en flack, ojämn mark som tunnas ut mot kanten
      const v = i / n * Math.PI * 2, k = r / ringar, rad = 0.62 * k * (1 + 0.07 * Math.sin(v * 3 + 1) + 0.05 * Math.sin(v * 7)), x = Math.cos(v) * rad, z = Math.sin(v) * rad * 0.86;
      pos.push(x, 0.075 * (1 - k ** 4) + (k < 1 ? 0.012 * brus3(x * 6, 1, z * 6, 3) : 0), z); uv.push(0.5 + x * 0.86, 0.5 - z * 0.86);
      if (r) { const a = (r - 1) * n + i, b = (r - 1) * n + (i + 1) % n; index.push(a, b, a + n, b, b + n, a + n); }
    }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setIndex(index); m.computeVertexNormals();
    const g = grupp(fig, 0, 0.45, 0); g.rotation.x = 0.62; del(g, m, mark).material.side = TVA;
    del(g, ojamn(new THREE.CylinderGeometry(0.6, 0.45, 0.2, 48, 4, true).scale(1, 1, 0.86), 0.025, 5, 1), yta('v-nazcakant', { farg: '#7a5540', korn: 2, flack: 0.45, sidor: TVA }), 0, -0.09, 0);
  },
  // Jiaozi: ett högt, tunt papper med svart tryck, rutor som mynt i rader och en röd stämpel
  'paper-banknote'(fig) {
    const papper = yta('v-sedel', { farg: '#b7a67e', N: 512, korn: 0.6, flack: 0.42, sidor: TVA, mala: (c, N) => {
      c.strokeStyle = BLACK; c.lineWidth = N * 0.012; c.strokeRect(N * 0.08, N * 0.05, N * 0.84, N * 0.9); c.lineWidth = N * 0.004; c.strokeRect(N * 0.105, N * 0.068, N * 0.79, N * 0.864);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const x = (0.19 + i * 0.155) * N, y = (0.14 + r * 0.075) * N; c.lineWidth = N * 0.007; c.beginPath(); c.ellipse(x, y, N * 0.055, N * 0.028, 0, 0, 7); c.stroke(); c.strokeRect(x - N * 0.017, y - N * 0.009, N * 0.034, N * 0.018); }
      drag(c, [[0.105, 0.27], [0.895, 0.27]], 0.005, BLACK); drag(c, [[0.105, 0.6], [0.895, 0.6]], 0.005, BLACK);
      for (let k = 0; k < 6; k++) { c.strokeStyle = BLACK; streck(c, 0.15 + k * 0.12, 0.29, 0.1, 0.29, 7, 1, 0.009, k + 4); }
      for (let i = 0; i < 9; i++) drag(c, [[0.15 + i * 0.08, 0.89], [0.2 + i * 0.075, 0.68 + 0.05 * Math.sin(i * 2)], [0.24 + i * 0.075, 0.87]], 0.006, BLACK);
      c.strokeStyle = 'rgba(146,46,34,.75)'; c.lineWidth = N * 0.014; c.strokeRect(N * 0.36, N * 0.44, N * 0.3, N * 0.17); streck(c, 0.38, 0.455, 0.26, 0.14, 2, 3, 0.012, 8);
    } });
    for (const [x, z, v, l, f] of [[-0.14, -0.13, 0.16, -0.24, 1], [0.05, 0.06, -0.06, -0.3, 2]]) {
      const geo = new THREE.PlaneGeometry(0.54, 1.02, 16, 24), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.cos(p.getX(i) * 5 + f) + 0.05 * (p.getY(i) + 0.2) ** 2 + 0.012 * Math.sin(p.getY(i) * 14 + p.getX(i) * 9 + f));
      geo.computeVertexNormals(); const m = del(fig, geo, papper, x, 0.5, z); m.rotation.set(l, 0, v);
    }
    box(fig, 0.46, 0.2, 0.2, Y.morktra(), 0, 0.1, -0.3);
  },
  // Madabakartan: ett stycke golv med brutna kanter, lagt av små stenar: flod, hav, hus och text
  'mosaic-map'(fig) {
    const R = 46, sl = (i, j) => { const v = Math.sin(i * 12.9 + j * 78.2) * 43758; return v - Math.floor(v); };
    const FARG = { mark: '#b9a27a', ljus: '#c9b78f', vatten: '#4f6a72', djup: '#3d545f', rott: '#8c4b38', morkt: '#453628', gul: '#ae8a4a', gront: '#68704a' };
    const ruta = (x, y) => { // x, y i 0–1
      const flod = 0.66 + 0.05 * Math.sin(y * 9), d = Math.abs(x - flod);
      if ((x - 0.68) ** 2 / 0.018 + (y - 0.7) ** 2 / 0.03 < 1) return Math.abs(y - 0.68) < 0.02 && Math.abs(x - 0.68) < 0.06 ? 'morkt' : sl(x * 99 | 0, y * 99 | 0) > 0.5 ? 'vatten' : 'djup';
      if (y < 0.6 && d < 0.028) return d < 0.012 ? 'vatten' : 'djup';
      if (x + 0.1 * Math.sin(y * 7) < 0.2) return sl(y * 23 | 0, 3) > 0.4 ? 'vatten' : 'djup';
      const o = Math.hypot((x - 0.42) / 1.25, y - 0.46); // staden i mitten: mur, tak och en gata
      if (o < 0.12) return o > 0.1 ? 'morkt' : Math.abs(y - 0.46) < 0.014 ? 'ljus' : ((x * 34 | 0) + (y * 30 | 0)) % 3 ? 'rott' : 'gul';
      for (const [hx, hy] of [[0.33, 0.2], [0.52, 0.17], [0.86, 0.25], [0.34, 0.76], [0.5, 0.86], [0.87, 0.5]]) if (Math.abs(x - hx) < 0.036 && Math.abs(y - hy) < 0.03) return y < hy - 0.006 ? 'rott' : Math.abs(x - hx) < 0.01 ? 'morkt' : 'ljus';
      for (const [tx, ty] of [[0.33, 0.27], [0.52, 0.24], [0.84, 0.33], [0.36, 0.67], [0.84, 0.58]]) if (Math.abs(y - ty) < 0.013 && Math.abs(x - tx) < 0.07) return sl(x * R | 0, ty * 50 | 0) > 0.45 ? 'morkt' : 'mark';
      return Math.sin(x * 21 + y * 8) + Math.sin(y * 17) > 1.35 ? 'gront' : sl(x * 77 | 0, y * 77 | 0) > 0.7 ? 'ljus' : 'mark';
    };
    const alla = f => (c, N) => { const s = N / R; for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) f(c, i, j, s, (i + 0.5) / R, (j + 0.5) / R); };
    const mat = yta('v-madaba', { farg: '#8d7d62', N: 512, korn: 0.6, djup: 1, flack: 0.3, rita: alla((c, i, j, s) => { c.fillStyle = '#b8b8b8'; c.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); }),
      mala: alla((c, i, j, s, x, y) => { if (sl(i, j + 7) < 0.02) return; const t = new THREE.Color(FARG[ruta(x, y)]).multiplyScalar(0.8 + 0.35 * sl(i, j)); c.fillStyle = `#${t.getHexString()}`; c.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); }) });
    const g = skarva(fig, mat, yta('v-bruk', { farg: '#9c8f78', korn: 2, flack: 0.4 }), v => 0.5 * (0.93 + 0.09 * Math.sin(v * 3 + 2) + 0.055 * Math.sin(v * 8 + 1) + 0.03 * Math.sin(v * 17)), 0.07, 1.08, 0.84);
    g.position.y = 0.36; g.rotation.x = -0.62;
  },
  // Webben: en arbetsstation med bildrör, tangentbord och mus, och text med understrukna länkar på skärmen
  'hyperlink-screen'(fig) {
    const h = yta('v-hölje', { farg: '#69665f', korn: 0.25, flack: 0.12, glans: 12 }), skarm = yta('v-webb', { farg: '#b9b8ae', N: 256, korn: 0.05, flack: 0.05, glans: 40, mala: (c, N) => { for (let r = 0; r < 11; r++) { const l = r % 3 === 1; c.strokeStyle = l ? '#3c4a72' : '#45443f'; streck(c, 0.1, 0.1 + r * 0.073, r === 0 ? 0.4 : 0.76, 0.045, 1, r === 0 ? 7 : 15, r === 0 ? 0.016 : 0.009, r); if (l) drag(c, [[0.3, 0.152 + r * 0.073], [0.62, 0.152 + r * 0.073]], 0.007, '#3c4a72'); } } });
    const g = grupp(fig, 0, 0.6, -0.12); g.rotation.x = -0.07;
    box(g, 0.82, 0.68, 0.1, h, 0, 0, 0.16); box(g, 0.74, 0.6, 0.16, h, 0, 0, 0.05); box(g, 0.56, 0.44, 0.24, h, 0, -0.02, -0.14);
    const duk = new THREE.PlaneGeometry(0.68, 0.53, 16, 12), p = duk.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.014 * (1 - (p.getX(i) / 0.34) ** 2) * (1 - (p.getY(i) / 0.265) ** 2)); duk.computeVertexNormals(); del(g, duk, skarm, 0, 0.015, 0.213);
    box(fig, 0.12, 0.2, 0.12, h, 0, 0.17, -0.12); box(fig, 0.5, 0.05, 0.36, h, 0, 0.03, -0.1);
    const t = grupp(fig, -0.06, 0.035, 0.36); t.rotation.x = 0.09; box(t, 0.72, 0.04, 0.24, h, 0, 0, 0);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) box(t, 0.043, 0.02, 0.042, Y.papper(), -0.312 + k * 0.052, 0.028, -0.08 + r * 0.053);
    klot(fig, 0.055, h, 0.4, 0.02, 0.37, 0.8, 0.55, 1.2);
  },
  // Norentisteron: laboratorieglas, en rundkolv i stativ, en flaska och en skål med ljust pulver
  'pill-blister-disc'(fig) {
    const j = Y.jarn(), vit = yta('v-pulver', { farg: '#d2cbb9', korn: 1.4, flack: 0.2 });
    box(fig, 0.36, 0.03, 0.26, j, -0.2, 0.015, -0.12); stav(fig, [-0.32, 0.02, -0.18], [-0.32, 1.02, -0.18], 0.014, Y.stal()); stav(fig, [-0.32, 0.79, -0.18], [-0.12, 0.79, -0.05], 0.012, j);
    const kolv = mjukprofil([[0.0, 0.0], [0.1, 0.02], [0.185, 0.13], [0.16, 0.26], [0.06, 0.35], [0.045, 0.45], [0.045, 0.62], [0.055, 0.63]]);
    svarv(fig, mjukprofil([[0, 0.012], [0.09, 0.028], [0.172, 0.13], [0.166, 0.19], [0, 0.192]]), glas(0xb39a5a, 0.75), -0.1, 0.24, -0.02); svarv(fig, kolv, glas(), -0.1, 0.24, -0.02);
    ror(fig, [[-0.21, 0.79, -0.02], [-0.1, 0.79, 0.045], [0.0, 0.79, -0.02], [-0.1, 0.79, -0.075], [-0.21, 0.79, -0.02]], 0.012, j);
    svarv(fig, mjukprofil([[0, 0.006], [0.12, 0.008], [0.19, 0.05], [0.2, 0.06]]), yta('v-porslin', { farg: '#c9c5b8', korn: 0.1, flack: 0.08, glans: 45, sidor: TVA }), 0.22, 0, 0.24); klot(fig, 0.13, vit, 0.22, 0.035, 0.24, 1, 0.42, 1);
    const f = yta('v-brunglas', { farg: '#5a3a22', korn: 0.05, flack: 0.1, glans: 70 }), et = yta('v-etikett', { farg: '#c7b993', korn: 0.3, mala: c => { c.strokeStyle = BLACK; streck(c, 0.1, 0.2, 0.8, 0.6, 3, 8, 0.02, 4); } });
    svarv(fig, [[0, 0], [0.12, 0], [0.125, 0.02], [0.125, 0.27], [0.1, 0.32], [0.05, 0.35], [0.05, 0.42], [0.0, 0.42]], f, 0.27, 0, -0.17); svarv(fig, [[0, 0], [0.055, 0], [0.055, 0.06], [0, 0.06]], Y.svart(), 0.27, 0.41, -0.17);
    del(fig, new THREE.CylinderGeometry(0.127, 0.127, 0.14, 20, 1, true, -0.8, 1.6), et, 0.27, 0.15, -0.17);
  },
  // Arpanet: ett plåtskåp med panel och lampor (en ombyggd minidator), och en teletyp bredvid. Skåpet har källans mått, färgen är antagen
  'network-nodes'(fig) {
    const p = Y.gra(), panel = yta('v-panel', { farg: '#5b5b55', korn: 0.2, N: 256, rita: (c, N) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { c.fillStyle = '#c8c8c8'; c.fillRect((0.07 + i * 0.063) * N, (0.14 + r * 0.2) * N, N * 0.034, N * 0.09); } }, mala: (c, N) => { for (let i = 0; i < 14; i++) prick(c, 0.087 + i * 0.063, 0.06, 0.012, i % 3 ? '#8b7a4a' : '#8f4a36'); } });
    box(fig, 0.46, 1.14, 0.4, p, -0.16, 0.57, -0.05); box(fig, 0.4, 0.24, 0.02, panel, -0.16, 0.86, 0.15);
    for (const y of [0.24, 0.55]) { box(fig, 0.4, 0.26, 0.012, yta('v-lucka', { farg: '#6c6b64', korn: 0.2, rita: (c, N) => { for (let i = 0; i < 9; i++) { c.fillStyle = '#383838'; c.fillRect(N * 0.12, N * (0.58 + i * 0.035), N * 0.76, N * 0.014); } } }), -0.16, y, 0.151); }
    box(fig, 0.34, 0.34, 0.36, p, 0.34, 0.2, 0.18); box(fig, 0.36, 0.09, 0.42, Y.svart(), 0.34, 0.41, 0.19); box(fig, 0.27, 0.05, 0.04, Y.svart(), 0.34, 0.48, 0.1);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) klot(fig, 0.014, p, 0.24 + k * 0.034, 0.46, 0.25 + r * 0.045, 1, 0.6, 1);
    const blad = new THREE.PlaneGeometry(0.25, 0.3, 1, 10), q = blad.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, -0.5 * (q.getY(i) + 0.15) ** 2); blad.computeVertexNormals(); del(fig, blad, Y.papper(), 0.34, 0.62, 0.09);
  },
  // Kärnklyvningen: ett träbord med utrustningen: paraffinblock, räknerör, batterier, förstärkare, sugflaska och anteckningsbok
  'split-nucleus'(fig) {
    const t = Y.tra(), s = Y.svart(), m = Y.massing();
    box(fig, 1.16, 0.05, 0.56, t, 0, 0.5, 0); for (const x of [-0.52, 0.52]) for (const z of [-0.22, 0.22]) box(fig, 0.055, 0.48, 0.055, t, x, 0.24, z); box(fig, 1.04, 0.08, 0.03, t, 0, 0.44, 0.23);
    svarv(fig, [[0, 0], [0.13, 0], [0.135, 0.02], [0.135, 0.15], [0.12, 0.17], [0, 0.17]], yta('v-paraffin', { farg: '#c6bb9d', korn: 0.5, flack: 0.25, glans: 15 }), 0.14, 0.525, 0.1);
    for (let i = 0; i < 3; i++) { box(fig, 0.13, 0.15, 0.11, s, -0.47 + i * 0.145, 0.6, -0.17); for (const d of [-0.03, 0.03]) klot(fig, 0.013, m, -0.47 + i * 0.145 + d, 0.685, -0.17); }
    svarv(fig, mjukprofil([[0, 0], [0.09, 0.005], [0.085, 0.05], [0.035, 0.17], [0.026, 0.24], [0.032, 0.245]]), glas(0xb7bfb0, 0.6), 0.02, 0.525, -0.17, 24); const bok = box(fig, 0.17, 0.02, 0.13, Y.skinn(), -0.12, 0.535, 0.2); bok.rotation.y = 0.2; const bl = box(fig, 0.155, 0.012, 0.118, Y.papper(), -0.12, 0.55, 0.2); bl.rotation.y = 0.2;
    box(fig, 0.36, 0.24, 0.035, t, 0.33, 0.65, -0.2); for (let i = 0; i < 3; i++) { svarv(fig, mjukprofil([[0, 0], [0.034, 0.01], [0.036, 0.08], [0.02, 0.13], [0, 0.135]]), glas(0xb7b9a8, 0.7), 0.21 + i * 0.11, 0.53, -0.08, 16); svarv(fig, [[0, 0], [0.03, 0], [0.03, 0.03], [0, 0.03]], s, 0.21 + i * 0.11, 0.525, -0.08, 16); }
    for (const x of [-0.36, -0.2]) { const r = stav(fig, [x, 0.59, 0.05], [x, 0.59, 0.2], 0.052, yta('v-koppar', { farg: '#80553a', glans: 35, rita: (c, N) => { for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? '#c0c0c0' : '#404040'; c.fillRect(0, i * N / 26, N, N / 26); } } }), 0.052, 18); r.castShadow = false; }
    box(fig, 0.2, 0.12, 0.16, yta('v-visare', { farg: '#3a332c', korn: 0.2, glans: 25 }), 0.42, 0.585, 0.13); del(fig, new THREE.CircleGeometry(0.045, 20), Y.papper(), 0.42, 0.59, 0.212);
    for (const [a, b] of [[[-0.44, 0.69, -0.17], [-0.36, 0.64, 0.08]], [[-0.15, 0.69, -0.17], [0.14, 0.7, 0.1]], [[0.3, 0.68, -0.07], [0.14, 0.62, 0.1]]]) ror(fig, [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 0.05, (a[2] + b[2]) / 2], b], 0.006, s, 14);
  },
  // Hubble: spegelteleskopet på Mount Wilson, en öppen tub av fackverk i en stor, lutande ram mellan två pirar
  'receding-galaxies'(fig) {
    const s = yta('v-ljusbla', { farg: '#74858a', korn: 0.4, flack: 0.2 }), g = yta('v-gradde', { farg: '#b0a588', korn: 0.4, flack: 0.2 }), b = yta('v-betong', { farg: '#99917f', korn: 1, flack: 0.25 });
    box(fig, 0.34, 0.2, 0.3, b, -0.42, 0.1, 0); box(fig, 0.34, 0.52, 0.3, b, 0.46, 0.26, 0);
    const ram = grupp(fig, 0, 0.48, 0); ram.rotation.z = 0.4; // polaxeln lutar
    for (const z of [-0.25, 0.25]) box(ram, 0.92, 0.09, 0.07, g, 0, 0, z); for (const x of [-0.46, 0.46]) { box(ram, 0.09, 0.11, 0.57, g, x, 0, 0); stav(ram, [x, 0, 0], [x * 1.22, 0, 0], 0.06, s); }
    const tub = grupp(ram, 0, 0.02, 0); tub.rotation.set(0, 0, -0.75);
    stav(tub, [0, 0, -0.25], [0, 0, 0.25], 0.035, s); svarv(tub, [[0, -0.38], [0.19, -0.38], [0.2, -0.36], [0.2, -0.1], [0.185, -0.09]], g, 0, 0, 0, 28).material.side = TVA;
    for (const y of [-0.09, 0.2, 0.62]) { const r = del(tub, new THREE.TorusGeometry(0.19, 0.015, 8, 32), s, 0, y, 0); r.rotation.x = Math.PI / 2; }
    for (let i = 0; i < 8; i++) { const p = (v, y) => [Math.cos(v) * 0.19, y, Math.sin(v) * 0.19], v = i * Math.PI / 4, w = v + Math.PI / 4; stav(tub, p(v, -0.09), p(i % 2 ? v : w, 0.2), 0.009, s); stav(tub, p(i % 2 ? w : v, 0.2), p(v, 0.62), 0.009, s); stav(tub, p(v, -0.09), p(v, 0.62), 0.008, s); }
    stav(tub, [0, 0.52, 0], [0, 0.64, 0], 0.05, s, 0.05, 18);
  },
  // DNA: laboratoriemodellen, stänger av metall i två spiraler kring ett stativ, med tunna plattor emellan
  'double-helix'(fig) {
    const s = Y.stal(), j = Y.jarn(), n = 11, H = 1.12, p = (t, o, r = 0.21) => { const v = t * Math.PI * 2.5 + o; return [Math.cos(v) * r, 0.1 + t * H, Math.sin(v) * r]; };
    svarv(fig, [[0, 0], [0.24, 0], [0.24, 0.02], [0.2, 0.035], [0, 0.035]], j); stav(fig, [0, 0.03, 0], [0, 1.32, 0], 0.013, j);
    for (const o of [0, 2.3]) for (let i = 0; i < n * 2; i++) { const a = p(i / n / 2, o), b = p((i + 1) / n / 2, o); stav(fig, a, b, 0.011, s); klot(fig, 0.019, j, ...a); }
    for (let i = 0; i <= n; i++) { // paren av plattor, på var sin arm från spiralerna in mot stången
      const t = i / n, a = p(t, 0), b = p(t, 2.3), m = [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2];
      for (const q of [a, b]) { stav(fig, q, [(q[0] + m[0]) / 2, q[1], (q[2] + m[2]) / 2], 0.007, s); const pl = del(fig, new THREE.CylinderGeometry(0.066, 0.066, 0.008, 6), s, q[0] * 0.35 + m[0] * 0.65, q[1], q[2] * 0.35 + m[2] * 0.65); pl.rotation.y = i; }
      stav(fig, [0, m[1], 0], m, 0.006, j);
    }
  },
  // Neptunus och Pluto: en mattlyst planet med svaga stråk och skuggsida, ingen bana och inga färggranna ringar
  'planet-orb'(fig) {
    const c = new THREE.SphereGeometry(0.4, 56, 40), p = c.attributes.position, farg = [], ljus = V(-0.55, 0.5, 0.67).normalize(), v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const band = 0.5 + 0.5 * Math.sin(v.y * 13 + 1.6 * brus3(v.x * 2, v.y * 5, v.z * 2, 4)), korn = 1 + 0.16 * brus3(v.x * 7, v.y * 12, v.z * 7, 8), l = 0.1 + 0.95 * Math.max(0, v.dot(ljus)) ** 0.8;
      hex(0x777d7f).forEach((k, a) => farg.push(((k + (hex(0x9d9b92)[a] - k) * band) * korn) ** 2.2 * l));
    }
    c.setAttribute('color', new THREE.Float32BufferAttribute(farg, 3)); c.rotateZ(0.4);
    del(fig, c, new THREE.MeshBasicMaterial({ vertexColors: true }), 0, 0.72, 0); fig.userData.iLuften = true;
  },
  // Sputnik 2: instrumenten överst, klotet med sändarna i ett fackverk och under det den runda kabinen, allt fast på raketsteget. Ingen hund visas
  'dog-capsule'(fig) {
    const al = yta('v-alu', { farg: '#8b8d8a', korn: 0.3, flack: 0.25, glans: 45, rita: (c, N) => { for (let i = 0; i < 6; i++) { c.fillStyle = '#505050'; c.fillRect(0, i * N / 6, N, 2); } for (let i = 0; i < 48; i++) prick(c, (i % 8 + 0.5) / 8, (Math.floor(i / 8) + 0.12) / 6, 0.007, '#d8d8d8'); } }), s = Y.jarn(), p = Y.stal();
    svarv(fig, [[0, 0], [0.43, 0], [0.4, 0.14], [0.385, 0.15], [0.385, 0.18], [0, 0.18]], yta('v-steg', { farg: '#62655d', korn: 0.5, flack: 0.3, glans: 15 }), 0, 0, 0, 40);
    svarv(fig, [[0, 0], [0.2, 0], [0.225, 0.03], [0.225, 0.38], [0.2, 0.42], [0, 0.42]], al, 0, 0.22, 0, 36);
    const f = svarv(fig, [[0, 0], [0.05, 0], [0.055, 0.012], [0.04, 0.02], [0, 0.012]], s, 0, 0.45, 0.222, 20); f.rotation.x = Math.PI / 2;
    klot(fig, 0.165, p, 0, 0.86, 0);
    svarv(fig, [[0, 0], [0.1, 0], [0.1, 0.05], [0.06, 0.07], [0.06, 0.17], [0, 0.17]], al, 0, 1.08, 0, 24); for (let i = 0; i < 3; i++) { const v = i * Math.PI * 2 / 3 + 0.5; stav(fig, [Math.cos(v) * 0.04, 1.19, Math.sin(v) * 0.04], [Math.cos(v) * 0.11, 1.22, Math.sin(v) * 0.11], 0.024, s, 0.02); }
    for (let i = 0; i < 4; i++) { // fackverket: fyra ben och kryss, smalare uppåt
      const q = (k, y) => { const v = Math.PI / 4 + k * Math.PI / 2, r = 0.37 - 0.235 * (y - 0.18) / 0.92; return [Math.cos(v) * r, y, Math.sin(v) * r]; };
      stav(fig, q(i, 0.18), q(i, 1.1), 0.014, s); for (const y of [0.66, 1.08]) stav(fig, q(i, y), q(i + 1, y), 0.009, s); stav(fig, q(i, 0.66), q(i + 1, 1.08), 0.006, s); stav(fig, q(i + 1, 0.18), q(i, 0.66), 0.006, s);
    }
  },
  // Sanxingdui: bred bronsmask med utskjutande ögon, stora öron och en lång, smal mun
  'bronze-mask': fig => skulpt(fig, {
    former: [plagg([[0.04, 0.31, 0.16, 0, 0.02], [0.13, 0.35, 0.2, 0, 0.0], [0.4, 0.355, 0.205, 0, 0], [0.56, 0.35, 0.19, 0, 0], [0.63, 0.32, 0.15, 0, 0]], { k: 0.03, del: 'kropp' }),
      kedja([[-0.24, 0.175, 0.155, 0.012], [-0.14, 0.165, 0.195, 0.014], [0, 0.155, 0.215, 0.014], [0.14, 0.165, 0.195, 0.014], [0.24, 0.175, 0.155, 0.012]], { k: 0.008, del: 'kant' }), kedja([[-0.24, 0.195, 0.16, 0.013], [-0.14, 0.2, 0.2, 0.016], [0, 0.19, 0.22, 0.016], [0.14, 0.2, 0.2, 0.016], [0.24, 0.195, 0.16, 0.013]], { k: 0.008, del: 'kant' }),
      kedja([[0, 0.5, 0.195, 0.02], [0, 0.36, 0.225, 0.028], [0, 0.29, 0.235, 0.038]], { k: 0.035, del: 'kropp' }), kedja([[-0.04, 0.285, 0.215, 0.024], [0.04, 0.285, 0.215, 0.024]], { k: 0.025, del: 'kropp' }),
      ...[-1, 1].flatMap(d => [kedja([[d * 0.03, 0.49, 0.2, 0.014], [d * 0.16, 0.545, 0.18, 0.02], [d * 0.31, 0.53, 0.09, 0.012]], { k: 0.014, del: 'kant' }), kedja([[d * 0.05, 0.385, 0.19, 0.016], [d * 0.17, 0.43, 0.17, 0.045], [d * 0.29, 0.455, 0.1, 0.014]], { k: 0.02, del: 'kropp' }),
        kedja([[d * 0.17, 0.43, 0.16, 0.034], [d * 0.17, 0.425, 0.33, 0.032]], { k: 0.012, del: 'kant' }), kedja([[d * 0.33, 0.28, -0.01, 0.05], [d * 0.42, 0.33, 0.0, 0.052], [d * 0.5, 0.45, 0.0, 0.042], [d * 0.57, 0.6, 0.0, 0.012]], { k: 0.04, del: 'kropp' }), kedja([[d * 0.34, 0.42, -0.01, 0.055], [d * 0.44, 0.44, 0.0, 0.055], [d * 0.53, 0.55, 0.0, 0.02]], { k: 0.04, del: 'kropp' })])],
    farger: { kropp: q => hex(0x56604f).map((v, i) => v * (0.78 + 0.36 * brus(q.x * 16, q.y * 16, q.z * 16)) + [0, 0.045, 0.03][i] * Math.max(0, brus(q.x * 7 + 4, q.y * 7, q.z * 7) * 2 - 0.8)), kant: 0x66664f },
  }),
  // Lydenburg: ihåligt lerhuvud med ringar runt den breda halsen, smala ögon och mun av pålagda lerband
  'terracotta-mask-head': fig => skulpt(fig, {
    former: [kedja([[0, 0.42, 0, 0.27], [0, 0.55, -0.01, 0.285], [0, 0.62, -0.02, 0.265]], { k: 0.06 }), kedja([[0, 0.22, 0, 0.225], [0, 0.3, 0, 0.22]], { k: 0.05 }),
      ...[0.03, 0.09, 0.15, 0.21].map(y => plagg([[y - 0.024, 0.215, 0.215], [y, 0.262, 0.262], [y + 0.024, 0.215, 0.215]], { k: 0.014, del: 'band' })),
      kedja([[0, 0.58, 0.265, 0.018], [0, 0.5, 0.295, 0.028]], { k: 0.025 }), kedja([[-0.085, 0.375, 0.24, 0.016], [0, 0.4, 0.268, 0.02], [0.085, 0.375, 0.24, 0.016]], { k: 0.008, del: 'band' }), kedja([[-0.085, 0.365, 0.24, 0.016], [0, 0.338, 0.262, 0.02], [0.085, 0.365, 0.24, 0.016]], { k: 0.008, del: 'band' }),
      kedja([[-0.23, 0.7, 0.09, 0.014], [0, 0.72, 0.2, 0.016], [0.23, 0.7, 0.09, 0.014]], { k: 0.012, del: 'band' }), kedja([[-0.2, 0.755, 0.05, 0.014], [0, 0.785, 0.14, 0.016], [0.2, 0.755, 0.05, 0.014]], { k: 0.012, del: 'band' }),
      ...[-1, 1].flatMap(d => [kedja([[d * 0.05, 0.54, 0.268, 0.01], [d * 0.12, 0.56, 0.255, 0.016], [d * 0.19, 0.54, 0.21, 0.01]], { k: 0.008, del: 'band' }), kedja([[d * 0.05, 0.526, 0.268, 0.01], [d * 0.12, 0.51, 0.255, 0.016], [d * 0.19, 0.525, 0.21, 0.01]], { k: 0.008, del: 'band' }), kedja([[d * 0.04, 0.62, 0.262, 0.01], [d * 0.13, 0.64, 0.24, 0.012], [d * 0.21, 0.615, 0.175, 0.01]], { k: 0.014, del: 'band' }),
        kedja([[d * 0.275, 0.56, -0.02, 0.026, 0.7], [d * 0.285, 0.49, -0.02, 0.03, 0.7]], { k: 0.025 })])],
    farger: { kropp: q => hex(0x8d5d44).map(v => v * (0.78 + 0.4 * brus(q.x * 14, q.y * 14, q.z * 14))), band: 0x7c4f39 },
  }),
  // Zhang Hengs seismoskop: ett bronskärl med välvt lock, åtta drakar runt om med varsin kula och åtta paddor under som gapar uppåt
  'dragon-urn'(fig) {
    const b = yta('v-urna', { farg: '#6b5b3c', korn: 0.9, djup: 1.2, flack: 0.4, glans: 30, rita: (c, N) => { for (const y of [0.3, 0.36, 0.68, 0.74]) { c.fillStyle = '#d0d0d0'; c.fillRect(0, y * N, N, N * 0.018); } for (let i = 0; i < 20; i++) { c.strokeStyle = '#b8b8b8'; c.lineWidth = N * 0.01; c.beginPath(); c.arc((i + 0.5) * N / 20, N * 0.52, N * 0.02, 0, 5); c.stroke(); } } }), m = Y.massing(), k = yta('v-padda', { farg: '#574d38', korn: 1.4, flack: 0.4, glans: 18 });
    svarv(fig, mjukprofil([[0.2, 0], [0.22, 0.03], [0.18, 0.08], [0.27, 0.22], [0.35, 0.45], [0.33, 0.64], [0.23, 0.78], [0.19, 0.84], [0.2, 0.87], [0.17, 0.93], [0.09, 1.0], [0.03, 1.03], [0.035, 1.07], [0, 1.09]]), b, 0, 0, 0, 48);
    for (let i = 0; i < 8; i++) {
      const g = grupp(fig); g.rotation.y = i * Math.PI / 4 + 0.2;
      ror(g, [[0.0, 0.76, 0.27], [0.0, 0.7, 0.36], [0.0, 0.58, 0.37], [0.0, 0.53, 0.42], [0.0, 0.52, 0.47]], 0.024, m, 24); klot(g, 0.038, m, 0, 0.525, 0.475, 0.9, 0.8, 1.25); klot(g, 0.02, m, 0, 0.535, 0.525, 0.9, 0.6, 1.3); klot(g, 0.018, m, 0, 0.5, 0.515, 0.9, 0.5, 1.2);
      for (const d of [-1, 1]) stav(g, [d * 0.02, 0.55, 0.46], [d * 0.034, 0.605, 0.41], 0.008, m, 0.002, 6);
      klot(g, 0.015, Y.stal(), 0, 0.515, 0.548);
      klot(g, 0.06, k, 0, 0.045, 0.52, 1, 0.75, 1.1); klot(g, 0.04, k, 0, 0.09, 0.545, 1.05, 0.8, 0.9); klot(g, 0.024, Y.morkt(), 0, 0.115, 0.552, 1, 0.45, 0.9); for (const d of [-1, 1]) { klot(g, 0.011, k, d * 0.028, 0.118, 0.52); klot(g, 0.03, k, d * 0.055, 0.022, 0.5, 0.8, 0.7, 1.3); }
    }
  },
  // Sångarbågen: ett välvt skal av brädor som blir lägre bakåt, med trappsteg för kören. Kören själv visas inte
  'song-shell'(fig) {
    const br = yta('v-skal', { farg: '#b5a88e', adring: 0.8, sidor: TVA, rita: (c, N) => { for (let i = 0; i < 14; i++) { c.fillStyle = '#404040'; c.fillRect(0, i * N / 14, N, 2.5); } } }), n = 40, m = 10, pos = [], uv = [], index = [];
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const v = i / n * Math.PI, t = j / m, r = 0.6 - 0.2 * t * t, x = -Math.cos(v) * r; pos.push(x, 0.02 + Math.sin(v) * r * 1.12, 0.32 - 0.62 * t); uv.push(i / n * 2, t); if (j && i) { const a = (j - 1) * (n + 1) + i - 1; index.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(index); geo.computeVertexNormals(); del(fig, geo, br);
    const bak = new THREE.Shape(); for (let i = 0; i <= n; i++) { const v = i / n * Math.PI; bak[i ? 'lineTo' : 'moveTo'](-Math.cos(v) * 0.4, 0.02 + Math.sin(v) * 0.448); } del(fig, new THREE.ShapeGeometry(bak), br, 0, 0, -0.3);
    ror(fig, Array.from({ length: 25 }, (_, i) => { const v = i / 24 * Math.PI; return [-Math.cos(v) * 0.6, 0.02 + Math.sin(v) * 0.672, 0.325]; }), 0.024, Y.puts(), 60);
    for (let i = 0; i < 6; i++) box(fig, 1.08 - i * 0.075, 0.045, 0.1, Y.tra(), 0, 0.0225 + i * 0.045, 0.28 - i * 0.095);
  },
  // Highland Park: bilar i olika skick på ett band i golvhöjd: chassi med hjul, chassi med motor och en med kaross
  'assembly-line'(fig) {
    const s = Y.svart(), j = Y.jarn(), hjul = (g, x, z) => { const h = grupp(g, x, 0.13, z); del(h, new THREE.TorusGeometry(0.1, 0.014, 8, 28), Y.gummi()); for (let i = 0; i < 6; i++) { const v = i * Math.PI / 6; stav(h, [Math.cos(v) * 0.1, Math.sin(v) * 0.1, 0], [-Math.cos(v) * 0.1, -Math.sin(v) * 0.1, 0], 0.0055, Y.tra(), 0.0055, 6); } klot(h, 0.018, j, 0, 0, 0); };
    box(fig, 1.3, 0.03, 0.34, yta('v-band', { farg: '#4e463c', korn: 0.8, rita: (c, N) => { for (let i = 0; i < 12; i++) { c.fillStyle = '#383838'; c.fillRect(i * N / 12, 0, 3, N); } } }), 0, 0.015, 0); for (const z of [-0.19, 0.19]) box(fig, 1.3, 0.04, 0.025, j, 0, 0.02, z);
    [[-0.44, 0], [0, 1], [0.44, 2]].forEach(([x, steg]) => {
      const g = grupp(fig, x, 0, 0); for (const z of [-0.13, 0.13]) { hjul(g, -0.125, z); hjul(g, 0.125, z); box(g, 0.36, 0.022, 0.018, s, 0, 0.165, z * 0.6); } for (const a of [-0.125, 0.125]) stav(g, [a, 0.13, -0.13], [a, 0.13, 0.13], 0.011, j);
      if (steg) { box(g, 0.1, 0.09, 0.09, j, 0.11, 0.215, 0); box(g, 0.016, 0.13, 0.12, Y.massing(), 0.175, 0.23, 0); stav(g, [0.03, 0.2, 0.03], [-0.03, 0.33, 0.03], 0.006, s); }
      if (steg === 2) { box(g, 0.13, 0.1, 0.13, s, 0.1, 0.235, 0); box(g, 0.24, 0.1, 0.2, s, -0.07, 0.225, 0); for (const a of [-0.02, -0.14]) { box(g, 0.075, 0.03, 0.17, Y.skinn(), a, 0.275, 0); box(g, 0.022, 0.1, 0.18, Y.skinn(), a - 0.045, 0.31, 0); } box(g, 0.3, 0.014, 0.21, s, -0.06, 0.47, 0); for (const a of [0.08, -0.2]) for (const z of [-0.095, 0.095]) stav(g, [a, 0.25, z], [a, 0.47, z], 0.005, s); for (const z of [-0.13, 0.13]) { ror(g, [[0.23, 0.17, z], [0.14, 0.255, z], [0.05, 0.185, z], [-0.05, 0.175, z], [-0.12, 0.255, z], [-0.23, 0.2, z]], 0.014, s, 24); } }
    });
  },
  // Bagdad: en port i tegel med djup nisch. Lite är känt om sjukhuset, så porten är bara en allmän tegelport utan utsmyckning
  'hospital-gate'(fig) {
    const t = Y.tegel(), n = 20, val = (b, h, y0 = 0) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1; return [u * b, y0 + h * (1 - Math.abs(u) ** 2.2) ** 0.62]; });
    const yttre = new THREE.Shape([[-0.46, 0], [-0.46, 1.02], [0.46, 1.02], [0.46, 0]].map(p => new THREE.Vector2(...p))), hal = new THREE.Path([new THREE.Vector2(-0.24, 0.001), new THREE.Vector2(-0.24, 0.5), ...val(0.24, 0.3, 0.5).slice(1, -1).map(p => new THREE.Vector2(...p)), new THREE.Vector2(0.24, 0.5), new THREE.Vector2(0.24, 0.001)]);
    yttre.holes.push(hal); const geo = new THREE.ExtrudeGeometry(yttre, { depth: 0.36, bevelEnabled: false }); geo.translate(0, 0, -0.18); del(fig, geo, t);
    box(fig, 0.5, 0.84, 0.05, t, 0, 0.42, -0.14); box(fig, 0.22, 0.46, 0.02, yta('v-dorr', { farg: '#4a3626', adring: 1.2, rita: (c, N) => { c.fillStyle = '#202020'; for (let i = 1; i < 6; i++) c.fillRect(i * N / 6, 0, 3, N); c.fillRect(N / 2 - 3, 0, 6, N); } }), 0, 0.23, -0.108);
    for (const s of [-1, 1]) { box(fig, 0.34, 0.66, 0.24, t, s * 0.62, 0.33, -0.04); box(fig, 0.36, 0.035, 0.26, t, s * 0.62, 0.675, -0.04); } box(fig, 0.98, 0.045, 0.4, t, 0, 1.04, 0);
    ror(fig, [[-0.24, 0.5, 0.185], ...val(0.24, 0.3, 0.5).filter((_, i) => i % 3 === 1).map(([x, y]) => [x, y + 0.01, 0.185]), [0.24, 0.5, 0.185]], 0.016, t, 40);
  },
  // Kodumanal: en öppen smältdegel av lera, den runda stålkakan ur den och ett blad med vattrat mönster
  'crucible-blade'(fig) {
    const l = yta('v-degel', { farg: '#6f5443', korn: 1.7, flack: 0.45 }); l.side = TVA;
    const d = svarv(fig, mjukprofil([[0, 0], [0.12, 0.02], [0.185, 0.14], [0.19, 0.32], [0.165, 0.46], [0.14, 0.46], [0.16, 0.32], [0.15, 0.16], [0, 0.08]]), l, -0.22, 0.0, -0.16); d.rotation.set(0.62, 0, 0.12); d.position.y = 0.1; svarv(d, [[0, 0.3], [0.158, 0.3]], Y.morkt()).material.side = TVA;
    klot(fig, 0.105, Y.jarn(), 0.0, 0.052, 0.24, 1, 0.52, 1);
    const st = yta('v-vattrat', { farg: '#74767a', korn: 0.2, flack: 0.15, glans: 55, N: 512, sidor: TVA, mala: (c, N) => { for (let k = 0; k < 30; k++) drag(c, Array.from({ length: 40 }, (_, i) => [i / 39, k / 30 + 0.022 * Math.sin(i * 0.55 + k * 0.7) + 0.014 * Math.sin(i * 1.3 + k * 1.9)]), 0.006, k % 2 ? 'rgba(196,198,200,.5)' : 'rgba(44,44,48,.45)'); } });
    const s = new THREE.Shape(); s.moveTo(-0.035, 0); s.quadraticCurveTo(-0.075, 0.35, -0.02, 0.62); s.quadraticCurveTo(0.0, 0.74, 0.05, 0.82); s.quadraticCurveTo(0.06, 0.4, 0.05, 0); const g = grupp(fig, 0.32, 0.2, -0.06); g.rotation.set(-0.16, 0, -0.14);
    del(g, new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.007, bevelSegments: 2 }), st); stav(g, [0.005, 0, 0.005], [0.005, -0.2, 0.005], 0.03, Y.morktra(), 0.026); box(g, 0.14, 0.026, 0.045, Y.jarn(), 0.005, 0.0, 0.005);
  },
  // Corlea: breda, kluvna ekplankor tvärs över långsgående slanor, lågt i mossmarken
  'plank-road'(fig) {
    const e = yta('v-ek', { farg: '#5c4938', adring: 1.6, korn: 0.6, flack: 0.35 }), n = 60, ringar = 10, pos = [], uv = [], index = [];
    for (let r = 0; r <= ringar; r++) for (let i = 0; i < n; i++) { const v = i / n * Math.PI * 2, k = r / ringar, rad = 0.72 * k * (1 + 0.06 * Math.sin(v * 3) + 0.05 * Math.sin(v * 5 + 1)), x = Math.cos(v) * rad, z = Math.sin(v) * rad * 0.8, bana = Math.min(1, Math.abs(z) / 0.3); pos.push(x, k === 1 ? 0 : 0.055 * (1 - k ** 5) + 0.035 * bana * (0.6 + brus3(x * 9, 2, z * 9, 6)), z); uv.push(x * 1.6, z * 1.6); if (r) { const a = (r - 1) * n + i, b = (r - 1) * n + (i + 1) % n; index.push(a, a + n, b, b, a + n, b + n); } }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setIndex(index); m.computeVertexNormals(); del(fig, m, Y.mossa()).material.side = TVA;
    for (const z of [-0.13, 0.13]) stav(fig, [-0.68, 0.075, z], [0.68, 0.075, z * 1.05], 0.024, e, 0.02);
    for (let i = 0; i < 12; i++) { const x = -0.61 + i * 0.111, q = Math.sin(i * 5.3), p = del(fig, ojamn(new THREE.BoxGeometry(0.097, 0.026, 0.52 + 0.05 * q, 3, 1, 8), 0.005, 9, i), e, x, 0.112 + 0.007 * q, 0.02 * Math.sin(i * 3.1)); p.rotation.set(0.02 * q, 0.05 * Math.sin(i * 7.7), 0.05 * Math.sin(i * 2.9)); }
    const gr = yta('v-starr', { farg: '#6f6d42', korn: 0.6, sidor: TVA }); for (let i = 0; i < 46; i++) { const v = i * 2.4, x = Math.cos(v) * (0.3 + 0.32 * ((i * 0.37) % 1)), z = (i % 2 ? 1 : -1) * (0.34 + 0.16 * ((i * 0.61) % 1)); stav(fig, [x, 0.03, z], [x + 0.03 * Math.sin(i), 0.12 + 0.09 * ((i * 0.29) % 1), z + 0.03 * Math.cos(i)], 0.007, gr, 0.001, 4); }
  },
  // Rugby-VM: en förgylld pokal med lock, en ananas överst och två svängda handtag
  'trophy-cup'(fig) {
    const g = yta('v-guld', { farg: '#a3854a', korn: 0.25, flack: 0.25, glans: 60, djup: 0.8, rita: (c, N) => { for (let i = 0; i < 14; i++) { c.strokeStyle = '#c4c4c4'; c.lineWidth = N * 0.008; c.beginPath(); c.arc((i + 0.5) * N / 14, N * 0.5, N * 0.028, 0, 5); c.stroke(); } } }); g.side = TVA;
    svarv(fig, mjukprofil([[0.17, 0], [0.175, 0.03], [0.12, 0.06], [0.05, 0.11], [0.04, 0.18], [0.06, 0.21], [0.045, 0.24], [0.11, 0.33], [0.2, 0.47], [0.235, 0.63], [0.225, 0.8], [0.2, 0.86], [0.215, 0.88], [0.17, 0.92], [0.06, 0.98], [0.03, 1.0], [0, 1.0]]), g, 0, 0, 0, 44);
    svarv(fig, mjukprofil([[0, 0], [0.036, 0.02], [0.045, 0.06], [0.03, 0.11], [0, 0.125]]), yta('v-ananas', { farg: '#a3854a', glans: 50, djup: 2, rita: (c, N) => { c.strokeStyle = '#303030'; c.lineWidth = N * 0.02; for (let i = -6; i < 13; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(i * N / 6, 0); c.lineTo(i * N / 6 + s * N * 0.7, N); c.stroke(); } } }), 0, 0.99, 0, 20); for (let i = 0; i < 6; i++) { const v = i * Math.PI / 3; stav(fig, [0, 1.1, 0], [Math.cos(v) * 0.03, 1.16, Math.sin(v) * 0.03], 0.008, g, 0.001, 5); }
    for (const t of [-1, 1]) ror(fig, [[t * 0.2, 0.84, 0], [t * 0.3, 0.92, 0], [t * 0.36, 0.8, 0], [t * 0.3, 0.62, 0], [t * 0.2, 0.52, 0], [t * 0.17, 0.44, 0]], 0.017, g);
  },
  // Nobelpriset: en guldmedalj med relief i ett öppet etui. Porträttet är bara antytt som en siluett utan drag
  'gold-medal'(fig) {
    const kant = yta('v-medaljkant', { farg: '#a4863f', korn: 0.3, glans: 55 }), sk = yta('v-etui', { farg: '#4e2a26', korn: 0.8, glans: 10 }), fram = yta('v-medalj', { farg: '#a88b46', N: 512, korn: 0.3, djup: 1.6, flack: 0.2, glans: 60, rita: (c, N) => {
      c.strokeStyle = '#e8e8e8'; c.lineWidth = N * 0.02; c.beginPath(); c.arc(N / 2, N / 2, N * 0.455, 0, 7); c.stroke();
      c.fillStyle = '#cfcfcf'; c.beginPath(); c.ellipse(N * 0.49, N * 0.43, N * 0.13, N * 0.17, 0.1, 0, 7); c.fill(); c.beginPath(); c.moveTo(N * 0.44, N * 0.55); c.quadraticCurveTo(N * 0.44, N * 0.68, N * 0.27, N * 0.76); c.quadraticCurveTo(N * 0.5, N * 0.86, N * 0.7, N * 0.75); c.quadraticCurveTo(N * 0.58, N * 0.68, N * 0.58, N * 0.54); c.fill();
      c.strokeStyle = '#dcdcdc'; for (let i = 0; i < 26; i++) { const v = Math.PI * (0.8 + i / 26 * 1.4), x = 0.5 + Math.cos(v) * 0.385, y = 0.5 + Math.sin(v) * 0.385; drag(c, [[x - Math.cos(v) * 0.025, y - Math.sin(v) * 0.025], [x + Math.cos(v) * 0.025, y + Math.sin(v) * 0.025]], 0.012, '#dcdcdc'); }
    } });
    box(fig, 0.86, 0.1, 0.74, sk, 0, 0.05, 0.12); box(fig, 0.78, 0.02, 0.66, yta('v-foder', { farg: '#8d8069', korn: 1, flack: 0.15 }), 0, 0.1, 0.12);
    const l = grupp(fig, 0, 0.1, -0.25); l.rotation.x = -0.28; box(l, 0.86, 0.72, 0.07, sk, 0, 0.36, 0); box(l, 0.77, 0.63, 0.02, yta('v-foder', { farg: '#8d8069' }), 0, 0.36, 0.035);
    const g = grupp(fig, 0, 0.36, 0.05); g.rotation.x = -0.42; const c = del(g, new THREE.CylinderGeometry(0.29, 0.29, 0.04, 56), kant); c.rotation.x = Math.PI / 2; del(g, new THREE.CircleGeometry(0.285, 56), fram, 0, 0, 0.0215);
  },
};
