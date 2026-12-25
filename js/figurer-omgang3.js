// Provläget 3D-figurer (#4906): tredje omgången äldre figurer, med de heliga och känsliga motiven och de synliga felen först. Regler som i
// js/figurer-verk.js: +y upp, +z fram, marken i y = 0, bredden ungefär 1, ingen sockel, illustrationer och inga rekonstruktioner. Skrivtecken är
// bara streck. Kännetecknen, källorna och det som är antaget: docs/beslut/2026-12-25-figurer-tredje-omgangen.md.
import { THREE } from './globe.js';
import { yta, brus3 } from './figurer-yta.js';
import { brus, kedja } from './jordens-skulptur.js';
import { hex, plagg, skulpt } from './figurer-skulpt.js';
import { anlete } from './figurer-gestalt.js';
import { Bygge, PUTS, KVADER, TEGEL, PLAT, BERG, MARMOR, PANNOR } from './figurer-murverk.js';

export const TVA = THREE.DoubleSide, V = (x, y, z) => new THREE.Vector3(x, y, z), UPP = V(0, 1, 0), TV = Math.PI * 2;
export const del = (fig, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); fig.add(m); return m; };
export const grupp = (fig, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); fig.add(g); return g; };
export function stav(fig, a, b, r, mat, n = 8) {
  const fran = V(...a), d = V(...b).sub(fran), m = del(fig, new THREE.CylinderGeometry(r, r, d.length(), n), mat);
  m.position.copy(fran).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UPP, d.normalize());
  return m;
}
export const ror = (fig, punkter, r, mat, n = 40) => del(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter.map(p => V(...p))), n, r, 7), mat);
/** Skjuter punkterna med brus som bara beror på läget, så att ytan blir ojämn utan att spricka. */
export function ojamn(geo, styrka, skala, fro = 0) {
  const p = geo.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = q => styrka * brus3(v.x * skala + q, v.y * skala, v.z * skala + q, fro); p.setXYZ(i, v.x + n(1), v.y + n(4), v.z + n(9)); }
  geo.computeVertexNormals();
  return geo;
}
/** Skiva ur en kontur med en bild på framsidan. ram: [x0, y0, bredd, höjd] i konturens mått är hela bilden. */
export function tavla(fig, kontur, fram, kant, d, [x0, y0, b, h], fas = 0.012) {
  const s = new THREE.Shape(kontur.map(q => new THREE.Vector2(...q))), g = grupp(fig);
  del(g, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: fas, bevelThickness: fas, bevelSegments: 2 }).translate(0, 0, -d / 2), kant);
  const f = new THREE.ShapeGeometry(s), p = f.attributes.position, uv = f.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / b, (p.getY(i) - y0) / h);
  del(g, f, fram, 0, 0, d / 2 + fas + 0.001);
  return g;
}

/** Solstenens relief: ringarna inifrån och ut. Allt i andelar av bilden, med mitten i (0,5, 0,5). */
function solsten(c, N) {
  const M = N / 2, R = N / 2, L = '#d2d2d2', D = '#303030', P = (r, v) => [M + Math.sin(v) * r * R, M - Math.cos(v) * r * R];
  const ring = (r, w, f) => { c.strokeStyle = f; c.lineWidth = w * R; c.beginPath(); c.arc(M, M, r * R, 0, 7); c.stroke(); };
  const form = (pt, f, s = D, w = 0.008) => { c.beginPath(); pt.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } c.strokeStyle = s; c.lineWidth = w * R; c.stroke(); };
  const oval = (x, y, a, b, f, s = null, v = 0) => { c.beginPath(); c.ellipse(M + x * R, M + y * R, a * R, b * R, v, 0, 7); c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = 0.008 * R; c.stroke(); } };
  const cell = (r0, r1, v0, v1) => [P(r0, v0), P(r1, v0), P(r1, (v0 + v1) / 2), P(r1, v1), P(r0, v1)];
  // Ytterst: två eldormar av fyrkantiga led, svansarna upptill och huvudena nedtill
  ring(0.885, 0.2, '#969696'); ring(0.985, 0.014, D); ring(0.785, 0.014, D);
  for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const v = s * (0.2 + k * 0.232), w = s * (0.2 + (k + 0.86) * 0.232); form(cell(0.81, 0.95, v, w), L); form(cell(0.84, 0.92, v + (w - v) * 0.22, v + (w - v) * 0.78), '#747474'); }
  form([P(0.96, -0.13), P(0.96, 0.13), P(0.8, 0.15), P(0.8, -0.15)], L); for (let k = 0; k < 6; k++) oval(-0.05 + (k % 3) * 0.05, -0.92 + (k > 2 ? 0.07 : 0), 0.017, 0.017, '#606060');
  for (const s of [-1, 1]) { form([P(0.98, s * (Math.PI - 0.36)), P(0.8, s * (Math.PI - 0.38)), P(0.77, s * (Math.PI - 0.12)), P(0.84, s * (Math.PI - 0.02)), P(0.98, s * (Math.PI - 0.05))], '#dedede'); const q = P(0.88, s * (Math.PI - 0.2)); oval((q[0] - M) / R, (q[1] - M) / R, 0.03, 0.03, D); }
  // Fjäder- och punktringarna
  ring(0.71, 0.13, '#8c8c8c'); for (let k = 0; k < 48; k++) { const [x, y] = P(0.735, (k + 0.5) * TV / 48); oval((x - M) / R, (y - M) / R, 0.026, 0.026, '#c4c4c4', '#484848'); }
  ring(0.665, 0.012, D); ring(0.6, 0.11, '#9c9c9c');
  for (let k = 0; k < 40; k++) { const v = (k + 0.5) * TV / 40; form(cell(0.555, 0.645, v - 0.066, v + 0.066), '#b6b6b6', '#4c4c4c', 0.006); for (const [a, b] of [[0, 0], [-0.034, -0.026], [0.034, -0.026], [-0.034, 0.026], [0.034, 0.026]]) { const [x, y] = P(0.6 + b, v + a); oval((x - M) / R, (y - M) / R, 0.0085, 0.0085, '#525252'); } }
  // Åtta vinklar över ringarna
  for (let k = 0; k < 8; k++) { const v = k * TV / 8, l = k % 2 ? 0.7 : 0.77; form([P(0.54, v - 0.17), P(l, v), P(0.54, v + 0.17), P(0.54, v + 0.1), P(l - 0.08, v), P(0.54, v - 0.1)], '#e4e4e4'); }
  // Tjugo dagtecken: rutor med streck i, inga avritade tecken
  ring(0.465, 0.15, '#a0a0a0'); ring(0.54, 0.012, D); ring(0.39, 0.012, D);
  for (let k = 0; k < 20; k++) { const v = k * TV / 20; form(cell(0.402, 0.528, v + 0.02, v + 0.294), '#bebebe', D, 0.007); const [x, y] = P(0.465, v + 0.157), a = (x - M) / R, b = (y - M) / R; oval(a, b, 0.036, 0.028, '#e2e2e2', '#404040', v); oval(a + 0.008 * Math.sin(k * 5), b, 0.01, 0.008, '#404040'); c.beginPath(); c.moveTo(...P(0.42, v + 0.09)); c.lineTo(...P(0.43, v + 0.22)); c.stroke(); }
  // De fyra tidigare solarna och händerna med klor
  for (const [sx, sy] of [[1, -1], [-1, -1], [-1, 1], [1, 1]]) { const x = sx * 0.225, y = sy * 0.2; form([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [M + (x + a * 0.1) * R, M + (y + b * 0.09) * R]), '#c6c6c6', D, 0.012); oval(x, y, 0.062, 0.05, '#e6e6e6', '#404040'); oval(x + sx * 0.02, y - 0.012, 0.013, 0.013, D); c.beginPath(); c.moveTo(M + (x - 0.05) * R, M + (y + 0.022) * R); c.lineTo(M + (x + 0.04) * R, M + (y + 0.026) * R); c.stroke(); for (let k = 0; k < 4; k++) oval(x - 0.072 + k * 0.048, y + sy * 0.072, 0.009, 0.009, '#5a5a5a'); }
  for (const s of [-1, 1]) { oval(s * 0.275, 0, 0.075, 0.07, '#d4d4d4', D); for (let k = 0; k < 4; k++) oval(s * (0.245 + k * 0.02), -0.036 + k * 0.024, 0.03, 0.009, '#efefef', '#484848', s * 0.2); }
  // Ansiktet: en rund skiva med djupt liggande ögon, bred näsa, öronsmycken och stenkniven som tunga
  oval(0, 0, 0.19, 0.19, '#8a8a8a', D); const g = c.createRadialGradient(M, M, 0, M, M, 0.165 * R); g.addColorStop(0, '#f0f0f0'); g.addColorStop(0.7, '#cfcfcf'); g.addColorStop(1, '#8e8e8e'); c.beginPath(); c.ellipse(M, M, 0.135 * R, 0.16 * R, 0, 0, 7); c.fillStyle = g; c.fill();
  for (let k = 0; k < 9; k++) { const x = -0.112 + k * 0.028; oval(x, -0.125 + 1.6 * x * x, 0.012, 0.024, '#c0c0c0', '#505050'); }
  for (const s of [-1, 1]) { oval(s * 0.055, -0.032, 0.036, 0.021, '#6a6a6a'); oval(s * 0.055, -0.028, 0.025, 0.013, '#c8c8c8'); oval(s * 0.158, 0.02, 0.026, 0.032, '#d8d8d8', '#444'); oval(s * 0.158, 0.02, 0.01, 0.012, '#555'); }
  form([[-0.013, -0.045], [0.013, -0.045], [0.034, 0.04], [-0.034, 0.04]].map(([a, b]) => [M + a * R, M + b * R]), '#ffffff', '#8c8c8c', 0.006);
  oval(0, 0.078, 0.062, 0.022, '#4c4c4c'); form([[-0.022, 0.075], [0.022, 0.075], [0.024, 0.13], [0, 0.185], [-0.024, 0.13]].map(([a, b]) => [M + a * R, M + b * R]), '#f2f2f2');
}

/** Vägg som lutar inåt runt om, som ett rätblock med smalare topp: b × d vid foten. */
const lutande = (b, w, d, h, x, y, z, farg, typ = PUTS, smal = 0.9) => b.svarv([[Math.SQRT1_2 * w, 0], [Math.SQRT1_2 * w * smal, h], [0, h]], x, y, z, farg, typ, { n: 4, skala: [1, d / w] });

export const omgang3 = {
  // Stora Buddhan i Tōdai-ji: sittande brons på en tron av lotusblad, små lockar över hela huvudet, långa öron och en stor gyllene gloria med
  // sexton små gestalter. Glorian är nästan dubbelt så bred som statyn är hög
  *'seated-great-buddha'(fig) {
    const GLORIA = yta('o3-gloria', { farg: '#a5853f', N: 512, korn: 0.5, flack: 0.3, glans: 40, rita: (c, N) => {
      const M = N / 2; c.strokeStyle = '#454545'; c.lineWidth = N * 0.006;
      for (const r of [0.31, 0.33, 0.47, 0.49]) { c.beginPath(); c.arc(M, M, r * N, 0, 7); c.stroke(); }
      c.strokeStyle = '#b8b8b8'; for (let i = 0; i < 72; i++) { const v = i * TV / 72; c.beginPath(); c.moveTo(M + Math.cos(v) * N * 0.17, M + Math.sin(v) * N * 0.17); c.lineTo(M + Math.cos(v) * N * 0.3, M + Math.sin(v) * N * 0.3); c.stroke(); }
      c.strokeStyle = '#5c5c5c'; for (let i = 0; i < 32; i++) { const v = i * TV / 32; c.beginPath(); c.arc(M + Math.cos(v) * N * 0.4, M + Math.sin(v) * N * 0.4, N * 0.026, 0, 5); c.stroke(); }
    } });
    const g = grupp(fig, 0, 0.66, -0.2), skiva = del(g, new THREE.CylinderGeometry(0.5, 0.5, 0.025, 64), [yta('o3-gloriakant', { farg: '#8f7337', glans: 30 }), GLORIA, GLORIA]); skiva.rotation.x = Math.PI / 2;
    const guld = yta('o3-guldgestalt', { farg: '#b3924a', korn: 0.6, flack: 0.3, glans: 40 });
    for (let i = 0; i < 16; i++) { // de sexton gestalterna, bara antydda: sittande, utan drag
      const v = (i + 0.5) * TV / 16, x = Math.sin(v) * 0.4, y = Math.cos(v) * 0.4; if (y < -0.3) continue; // nederst skymda av tronen
      for (const [r, dy, sx, sy] of [[0.032, -0.022, 1.15, 0.5], [0.022, 0.004, 0.95, 1.15], [0.013, 0.038, 1, 1.15]]) del(g, new THREE.SphereGeometry(r, 10, 8), guld, x, y + dy, 0.022).scale.set(sx, sy, 0.7);
    }
    const blad = (n, r, y, l, lut, fas) => Array.from({ length: n }, (_, i) => { const v = (i + fas) * TV / n, s = Math.sin(v), c = Math.cos(v); return kedja([[s * r, y, c * r * 0.8, 0.042], [s * (r + lut * 0.6), y + l * 0.55, c * (r + lut * 0.6) * 0.8, 0.046], [s * (r + lut), y + l, c * (r + lut) * 0.8, 0.014]], { k: 0.012, del: 'blad' }); });
    const B = [0.315, 0.225];
    const FARG = { ...Object.fromEntries([['hud', 0x6e6145], ['drakt', 0x62573f], ['tron', 0x594e39], ['blad', 0x6b5e42], ['bryn', 0x6a5d42], ['oga', 0x5f5439], ['lock', 0x574c34], ['lapp', 0x66593e]].map(([n, h]) => [n, q => { const p = Math.max(0, brus(q.x * 9, q.y * 9, q.z * 9 + 3) * 1.8 - 0.85); return hex(h).map((v, i) => v * (0.82 + 0.32 * brus(q.x * 22, q.y * 22, q.z * 22)) + [-0.03, 0.035, 0.03][i] * p); }])), har: 0x3f3a30 };
    yield* skulpt(fig, {
      steg: 0.0088,
      former: [
        plagg([[0, 0.36, 0.29], [0.035, 0.36, 0.29], [0.06, 0.32, 0.26], [0.16, 0.34, 0.27]], { k: 0.012, del: 'tron' }), ...blad(18, 0.33, 0.075, 0.115, 0.055, 0), ...blad(18, 0.315, 0.045, 0.08, 0.075, 0.5),
        // korslagda ben under dräkten, bålen och skuldrorna
        plagg([[0.15, B[0], B[1], 0, 0.02], [0.2, 0.32, 0.225, 0, 0.025], [0.25, 0.25, 0.17, 0, 0], [0.29, 0.17, 0.12, 0, -0.03]], { k: 0.05, veck: { n: 15, djup: 0.009 }, del: 'drakt' }),
        ...[-1, 1].map(d => kedja([[d * 0.12, 0.23, -0.02, 0.085], [d * 0.27, 0.215, 0.09, 0.07], [d * 0.1, 0.205, 0.2, 0.05], [-d * 0.06, 0.205, 0.2, 0.035]], { k: 0.04, del: 'drakt' })),
        plagg([[0.25, 0.15, 0.115, 0, -0.03], [0.36, 0.155, 0.11, 0, -0.03], [0.48, 0.175, 0.105, 0, -0.035], [0.54, 0.15, 0.08, 0, -0.04], [0.57, 0.07, 0.055, 0, -0.035]], { k: 0.045, veck: { n: 11, djup: 0.003 }, del: 'drakt' }),
        // höger arm lyft med handflatan framåt, vänster hand vilar på knät med handflatan uppåt
        kedja([[-0.165, 0.5, -0.04, 0.056], [-0.225, 0.37, 0.0, 0.054], [-0.17, 0.375, 0.11, 0.04]], { k: 0.035, del: 'drakt' }), kedja([[-0.17, 0.375, 0.11, 0.026], [-0.155, 0.43, 0.15, 0.026]], { k: 0.012, del: 'hud' }),
        ...[-1.5, -0.5, 0.5, 1.5].map(t => kedja([[-0.155 + t * 0.013, 0.435, 0.152, 0.011], [-0.155 + t * 0.014, 0.49, 0.156, 0.0085]], { k: 0.004, del: 'hud' })), kedja([[-0.135, 0.42, 0.155, 0.011], [-0.118, 0.45, 0.17, 0.008]], { k: 0.005, del: 'hud' }),
        kedja([[0.165, 0.5, -0.04, 0.056], [0.235, 0.36, 0.0, 0.054], [0.2, 0.29, 0.11, 0.042]], { k: 0.035, del: 'drakt' }), kedja([[0.195, 0.285, 0.13, 0.027], [0.175, 0.28, 0.19, 0.025]], { k: 0.012, del: 'hud' }),
        ...[-1.5, -0.5, 0.5, 1.5].map(t => kedja([[0.175 + t * 0.013, 0.284, 0.2, 0.011], [0.17 + t * 0.013, 0.292, 0.25, 0.0085]], { k: 0.004, del: 'hud' })),
        // dräktens veck snett över bröstet från vänster skuldra
        ...[0, 1, 2, 3].map(i => kedja([[0.115 - i * 0.012, 0.555 - i * 0.004, -0.012 + i * 0.008, 0.012], [0.05 - i * 0.034, 0.47 - i * 0.026, 0.072 + i * 0.003, 0.0105], [-0.05 - i * 0.03, 0.39 - i * 0.028, 0.078 - i * 0.004, 0.0105], [-0.13 - i * 0.012, 0.335 - i * 0.022, 0.035, 0.01]], { k: 0.012, del: 'drakt' })),
      ],
      farger: FARG,
    });
    // huvudet för sig, med finare yta än kroppen
    yield* skulpt(fig, {
      steg: 0.0048,
      former: [
        kedja([[0, 0.55, -0.035, 0.055], [0, 0.62, -0.02, 0.052]], { k: 0.02, del: 'hud' }),
        ...anlete([0, 0.71, -0.01], 0.098, { bred: 1, lang: 1.02, nasa: 0.82, oga: 0.95, lapp: 0.72, oron: false, del: 'hud' }),
        kedja([[-0.022, 0.6575, 0.066, 0.004], [0, 0.6555, 0.0765, 0.0055], [0.022, 0.6575, 0.066, 0.004]], { k: 0.006, del: 'lapp' }), // slutna läppar
        ...[-1, 1].map(d => kedja([[d * 0.016, 0.7165, 0.063, 0.004], [d * 0.034, 0.7135, 0.0665, 0.0075], [d * 0.053, 0.7165, 0.053, 0.004]], { k: 0.006, del: 'hud' })), // sänkta ögonlock
        ...[-1, 1].map(d => kedja([[d * 0.094, 0.735, -0.02, 0.013], [d * 0.1, 0.69, -0.018, 0.012], [d * 0.092, 0.635, -0.01, 0.012]], { k: 0.012, del: 'hud' })), // långa öron
        kedja([[0, 0.775, -0.03, 0.091], [0, 0.79, -0.035, 0.085]], { k: 0.012, del: 'har' }), kedja([[0, 0.87, -0.035, 0.045], [0, 0.885, -0.035, 0.036]], { k: 0.02, del: 'har' }),
      ],
      farger: FARG,
      foremal: b => { // lockarna i rader runt hjässan och kronan
        const lock = new THREE.IcosahedronGeometry(0.0085, 1), rad = (cy, cz, R, y0, y1, n) => { for (let r = 0; r < n; r++) { const t = y0 + (y1 - y0) * r / (n - 1), c = Math.cos(t), m = Math.max(1, Math.round(TV * R * c / 0.0165)); for (let i = 0; i < m; i++) { const v = (i + (r % 2) / 2) * TV / m; if (t < -0.16 && Math.cos(v) > -0.1 - t * 0.2) continue; b.lagg(lock, 0x474135, { pos: [Math.sin(v) * R * c, cy + Math.sin(t) * R, cz + Math.cos(v) * R * c] }); } } };
        rad(0.783, -0.032, 0.091, -0.75, 1.5, 14); rad(0.882, -0.035, 0.039, 0.0, 1.5, 5);
      },
    });
  },

  // Solstenen: en rund relief i basalt, 3,6 meter bred och nästan en meter tjock, med ansiktet i mitten, de fyra tidigare solarna, tjugo dagtecken och två eldormar
  'aztec-sun-disc'(fig) {
    const sten = yta('o3-solsten', { farg: '#8b8173', N: 1024, korn: 0.8, djup: 2.1, flack: 0.32, rita: solsten }), kant = yta('o3-solkant', { farg: '#70675b', korn: 1.7, flack: 0.42 });
    const n = 72, kontur = Array.from({ length: n }, (_, i) => { const v = i / n * TV, r = 0.5 + 0.004 * Math.sin(v * 7) + 0.003 * Math.sin(v * 17); return [Math.cos(v) * r, Math.sin(v) * r]; });
    const g = tavla(fig, kontur, sten, kant, 0.05, [-0.505, -0.505, 1.01, 1.01], 0.01); g.position.set(0, 0.555, 0.09); g.rotation.x = -0.05;
    // det grovt huggna blocket bakom skivan
    const block = ojamn(new THREE.CylinderGeometry(0.535, 0.5, 0.2, 40, 6), 0.03, 5, 3); block.rotateX(Math.PI / 2); del(fig, block, kant, 0, 0.545, -0.055);
  },

  // Sjigiridolen: en hög planka av lärk med rektangulärt tvärsnitt, ett snidat huvud, fler ansikten nedåt kroppen och sicksacklinjer. Mörk och sprucken av torven
  'larch-idol'(fig) {
    const X0 = -0.14, B = 0.28, H = 1.42, rita = (c, N) => {
      c.setTransform(N / B, 0, 0, -N / H, -X0 / B * N, N); // ritas i figurens mått, så att linjerna är lika tjocka åt båda håll
      const linje = (pt, w, f = '#1e1e1e') => { c.strokeStyle = f; c.lineWidth = w * 0.42; c.beginPath(); pt.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.stroke(); };
      const o = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
      for (let i = 0; i < 26; i++) { const x = X0 + B * ((i * 0.618) % 1), y = (i * 0.377) % 1 * H; linje([[x, y], [x + 0.004, y + 0.12], [x - 0.003, y + 0.12 + 0.16 * ((i * 0.23) % 1)]], 0.006 + 0.004 * (i % 3), '#3c3c3c'); } // torksprickor
      const ansikte = (y, s) => { for (const d of [-1, 1]) { o(d * 0.034 * s, y + 0.012 * s, 0.021 * s, 0.011 * s, '#383838'); linje([[d * 0.01 * s, y + 0.036 * s], [d * 0.062 * s, y + 0.03 * s]], 0.022, '#c4c4c4'); } o(0, y - 0.062 * s, 0.025 * s, 0.011 * s, '#262626'); };
      const zick = (y, n, a) => linje(Array.from({ length: n + 1 }, (_, i) => [-0.096 + 0.192 * i / n, y + (i % 2 ? a : -a)]), 0.024);
      ansikte(1.265, 1.15); for (const y of [0.88, 0.52, 0.2]) ansikte(y, 0.8);
      for (let i = 0; i < 4; i++) linje([[-0.085, 1.075 - i * 0.026], [0.085, 1.07 - i * 0.026]], 0.02); // vågräta linjer över bröstet
      zick(0.755, 8, 0.02); zick(0.71, 8, 0.02); zick(0.655, 8, 0.02); for (const s of [-1, 1]) linje(Array.from({ length: 7 }, (_, i) => [(i % 2 ? 0.05 : -0.05) * s, 0.42 - i * 0.026]), 0.022); zick(0.1, 6, 0.018); zick(0.06, 6, 0.018); c.setTransform(1, 0, 0, 1, 0, 0);
    };
    const tra = yta('o3-lark', { farg: '#5d4a36', N: 1024, korn: 0.5, djup: 1.9, flack: 0.42, rita }), sida = yta('o3-larksida', { farg: '#54422f', korn: 0.7, adring: 1.3, flack: 0.4 });
    const h = [[0.1, 0], [0.112, 0.18], [0.106, 0.5], [0.113, 0.8], [0.108, 1.06], [0.094, 1.105], [0.06, 1.13], [0.064, 1.155], [0.086, 1.2], [0.096, 1.27], [0.086, 1.34], [0.052, 1.39], [0.018, 1.41]];
    const g = tavla(fig, [...h, ...h.slice().reverse().map(([x, y]) => [-x * 0.97, y - 0.004 * (y > 0)])], tra, sida, 0.085, [X0, 0, B, H], 0.01);
    for (const [y, s] of [[1.257, 1.25], [0.875, 0.8], [0.515, 0.8], [0.195, 0.8]]) { const n = new THREE.CylinderGeometry(0.011 * s, 0.016 * s, 0.07 * s, 4); n.rotateY(Math.PI / 4); del(g, n, sida, 0, y, 0.054).scale.z = 1.3; } // näsorna är rektangulära
    g.rotation.x = -0.03;
  },

  // Rymdteleskopet Hubble: en tub i veckad isolering, bredare baktill där instrumenten sitter, öppen lucka framtill, två solpaneler och två antenner
  'space-telescope'(fig) {
    fig.userData.iLuften = true;
    const veck = (c, N) => { for (let i = 0; i < 260; i++) { const s = q => { const v = Math.sin(i * 12.9 + q * 78.2) * 43758.5; return v - Math.floor(v); }; c.strokeStyle = s(1) > 0.5 ? '#a6a6a6' : '#5e5e5e'; c.lineWidth = N * 0.004; const x = s(2) * N, y = s(3) * N; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (s(4) - 0.5) * N * 0.16, y + (s(5) - 0.5) * N * 0.1); c.stroke(); } c.strokeStyle = '#3c3c3c'; c.lineWidth = N * 0.008; for (const y of [0.02, 0.35, 0.68]) { c.beginPath(); c.moveTo(0, y * N); c.lineTo(N, y * N); c.stroke(); } for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(k * N / 6, 0); c.lineTo(k * N / 6, N); c.stroke(); } };
    const folie = yta('o3-folie', { farg: '#aeb0ae', N: 512, korn: 0.2, djup: 1.2, flack: 0.22, glans: 60, rita: veck, sidor: TVA }), stal = yta('o3-hstal', { farg: '#7d7f7e', korn: 0.3, glans: 45 }), svart = yta('o3-hsvart', { farg: '#25221f', korn: 0.3, sidor: TVA });
    const cell = yta('o3-hcell', { farg: '#6c5531', N: 256, korn: 0.2, flack: 0.2, glans: 35, sidor: TVA, rita: (c, N) => { c.strokeStyle = '#303030'; for (let i = 0; i <= 20; i++) { c.lineWidth = N * (i % 4 ? 0.005 : 0.014); c.beginPath(); c.moveTo(0, i * N / 20); c.lineTo(N, i * N / 20); c.stroke(); } for (let i = 0; i <= 8; i++) { c.lineWidth = N * 0.006; c.beginPath(); c.moveTo(i * N / 8, 0); c.lineTo(i * N / 8, N); c.stroke(); } } });
    const g = grupp(fig, 0, 0.74, 0); g.rotation.set(0.25, 0.35, -0.95);
    const tub = (r0, r1, h, y, mat, oppen = false) => del(g, new THREE.CylinderGeometry(r1, r0, h, 40, 1, oppen), mat, 0, y, 0);
    tub(0.165, 0.165, 0.3, -0.33, folie); tub(0.165, 0.13, 0.03, -0.165, stal); tub(0.13, 0.13, 0.62, 0.16, folie, true); tub(0.122, 0.122, 0.5, 0.215, svart, true); del(g, new THREE.CircleGeometry(0.122, 32).rotateX(-Math.PI / 2), svart, 0, 0.1, 0);
    for (const [r, y] of [[0.167, -0.475], [0.168, -0.33], [0.167, -0.185], [0.132, -0.02], [0.132, 0.2], [0.133, 0.468]]) del(g, new THREE.TorusGeometry(r, 0.005, 6, 48).rotateX(Math.PI / 2), stal, 0, y, 0);
    tub(0.13, 0.165, 0.03, -0.495, stal); for (let k = 0; k < 8; k++) { const v = k * TV / 8; stav(g, [Math.sin(v) * 0.17, -0.45, Math.cos(v) * 0.17], [Math.sin(v) * 0.17, -0.21, Math.cos(v) * 0.17], 0.0035, stal, 6); }
    const lucka = grupp(g, 0, 0.47, -0.13); lucka.rotation.x = -1.15; del(lucka, new THREE.CylinderGeometry(0.13, 0.13, 0.012, 36), folie, 0, 0, 0.13);
    for (const s of [-1, 1]) {
      stav(g, [s * 0.125, 0.04, 0], [s * 0.42, 0.04, 0], 0.011, stal);
      for (const t of [-1, 1]) { del(g, new THREE.PlaneGeometry(0.15, 0.33), cell, s * 0.33, 0.04 + t * 0.19, 0.004); stav(g, [s * 0.255, 0.04 + t * 0.355, 0.004], [s * 0.405, 0.04 + t * 0.355, 0.004], 0.008, stal); for (const q of [0.255, 0.405]) stav(g, [s * q, 0.04, 0.004], [s * q, 0.04 + t * 0.355, 0.004], 0.0045, stal, 6); }
      stav(g, [0, -0.12, s * 0.12], [0, -0.03, s * 0.24], 0.007, stal); const skal = del(g, new THREE.SphereGeometry(0.06, 20, 8, 0, TV, 0, 0.95), folie, 0, 0.005, s * 0.265); skal.rotation.x = s * (Math.PI / 2 + 0.5); skal.scale.y = 0.6; // antennerna sitter fast i sina armar
    }
  },

  // Porjus: det gamla kraftverkets höga tegelbyggnad nedanför en lång damm av sprängsten. Maskinsalen ligger i berget och syns inte
  'hydro-dam'(fig) {
    const damm = new Bygge(), TEG = 0x8f5a45, STEN = 0x8d8a82, LJ = 0xb9b09f, TAK = 0x55575a, F = { form: 'rund', farg: LJ, karm: 0.004, post: 1, tvar: 3, ruta: 0x3f4648, ut: 0.004 };
    damm.i(0, 0, -0.2, -Math.PI / 2, () => damm.skiva([[-0.2, 0], [0.16, 0], [0.035, 0.19], [-0.035, 0.19]], 1.16, -0.58, 0x8a867c, BERG));
    const f = (i, q) => { const v = Math.sin(i * 12.9 + q * 78.2) * 43758.5; return v - Math.floor(v); };
    for (let i = 0; i < 420; i++) { const t = f(i, 1), r = 0.013 + 0.014 * f(i, 4); damm.i((f(i, 2) - 0.5) * 1.12, 0.186 * (1 - t), -0.165 + 0.125 * t, [f(i, 3) * 6, f(i, 5) * 6, 0], () => damm.geo(new THREE.IcosahedronGeometry(r, 0), [0x8a857a, 0x787369, 0x9a9588][i % 3], BERG)); } // sprängsten i slänten
    damm.par(s => damm.svarv([[0.17, 0], [0.15, 0.09], [0.1, 0.19], [0.04, 0.235], [0, 0.24]], s * 0.6, 0, -0.29, 0x74705f, BERG, { n: 18, skala: [0.75, 1.35] })); // dalsidorna
    damm.lada(1.16, 0.012, 0.07, 0, 0.187, -0.2, 0xa39d90, KVADER); damm.rad(14, 1.1, x => damm.lada(0.008, 0.028, 0.008, x, 0.199, -0.17, 0x5c5952, PUTS, 0.001)); damm.fritt(() => damm.lada(1.1, 0.004, 0.005, 0, 0.223, -0.17, 0x5c5952, PUTS, 0));
    damm.i(-0.05, 0, 0.16, 0, () => { // byggnaden
      damm.lada(0.66, 0.05, 0.24, 0, 0, 0, STEN, KVADER); damm.lada(0.64, 0.3, 0.22, 0, 0.05, 0, TEG, TEGEL); damm.lada(0.665, 0.014, 0.245, 0, 0.35, 0, LJ, PUTS); damm.svangtak(0.67, 0.25, 0.11, 0.5, 0, 0.366, 0, TAK, PLAT, { svang: 0.03, lyft: 0 });
      damm.par(s => damm.i(0, 0, 0, s > 0 ? 0 : Math.PI, () => { damm.i(0, 0, 0.1105, 0, () => { damm.rad(7, 0.54, x => { damm.fonster(x, 0.09, 0.045, 0.17, F); damm.fonster(x, 0.288, 0.036, 0.036, { ...F, form: 'rak', tvar: 0 }); }); damm.rad(8, 0.62, x => damm.lada(0.014, 0.298, 0.012, x, 0.051, 0.002, TEG, TEGEL, 0.001)); }); }));
      damm.par(s => damm.i(s * 0.3205, 0, 0, s * Math.PI / 2, () => damm.rad(2, 0.09, x => damm.fonster(x, 0.09, 0.045, 0.17, F))));
      damm.i(0.39, 0, 0.0, 0, () => { damm.lada(0.17, 0.04, 0.19, 0, 0, 0, STEN, KVADER); damm.lada(0.16, 0.17, 0.18, 0, 0.04, 0, TEG, TEGEL); damm.lada(0.175, 0.012, 0.195, 0, 0.21, 0, LJ); damm.svangtak(0.18, 0.2, 0.06, 0.06, 0, 0.222, 0, TAK, PLAT, { svang: 0.03, lyft: 0 }); damm.i(0, 0, 0.0905, 0, () => { damm.fonster(0, 0.0, 0.05, 0.09, { ...F, tvar: 0, ruta: 0x4d3f33 }); damm.rad(2, 0.1, x => damm.fonster(x, 0.13, 0.03, 0.05, { ...F, form: 'rak', tvar: 1 })); }); });
    });
    damm.klar(fig);
    const vatten = yta('o3-vatten', { farg: '#5a6f76', korn: 0.8, djup: 0.9, flack: 0.25, glans: 45, rita: (c, N) => { for (let i = 0; i < 46; i++) { const y = (i * 0.618 % 1) * N, x = (i * 0.377 % 1) * N; c.strokeStyle = i % 2 ? '#989898' : '#686868'; c.lineWidth = N * 0.008; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + N * 0.09, y - N * 0.012, x + N * 0.2, y); c.stroke(); } } });
    del(fig, new THREE.BoxGeometry(1.14, 0.15, 0.2), vatten, 0, 0.075, -0.37); // magasinet bakom dammen
  },

  // Potalapalatset: vita och röda huskroppar med väggar som lutar inåt, långa rader av fönster upptill, platta tak i olika höjd, förgyllda tak på det
  // röda palatset i mitten och trappor uppför berget
  'white-hill-palace'(fig) {
    const b = new Bygge(), VIT = 0xd0c8b8, ROD = 0x7d3e34, BRYN = 0x5b342c, GULD = 0xb0914f, KLIPPA = 0x83725c;
    b.svarv([[0.66, 0], [0.6, 0.07], [0.52, 0.16], [0.44, 0.24], [0.4, 0.3], [0, 0.31]], 0, 0, -0.02, KLIPPA, BERG, { n: 36, skala: [1, 0.72] });
    const hus = (w, d, h, x, y, z, farg, rader, n, smal = 0.93) => {
      lutande(b, w, d, h, x, y, z, farg, PUTS, smal); const tb = w * smal, td = d * smal, lut = Math.atan((d - td) / 2 / h);
      b.lada(tb + 0.008, 0.02, td + 0.008, x, y + h - 0.012, z, BRYN, PUTS, 0.002); b.lada(tb + 0.014, 0.006, td + 0.014, x, y + h + 0.008, z, 0xc7bda9, PUTS, 0.001);
      b.i(x, y, z + d / 2 + 0.0008, [-lut, 0, 0], () => { for (let r = 0; r < rader; r++) b.rad(n, tb * 0.86, q => b.fonster(q, h - 0.05 - r * 0.04, Math.min(0.016, tb / n * 0.5), 0.024, { form: 'rak', farg: farg === VIT ? 0x3a302a : 0xc8bda6, karm: 0.0025, ut: 0.003 })); });
    };
    hus(0.42, 0.24, 0.34, -0.29, 0.12, 0.06, VIT, 3, 9); hus(0.44, 0.24, 0.31, 0.3, 0.12, 0.05, VIT, 3, 9); hus(0.2, 0.2, 0.24, -0.5, 0.08, 0.05, VIT, 2, 4); hus(0.18, 0.2, 0.2, 0.52, 0.08, 0.06, VIT, 2, 4);
    hus(0.36, 0.28, 0.33, 0, 0.1, 0.09, VIT, 0, 1, 0.9); hus(0.33, 0.26, 0.24, 0, 0.36, 0.055, ROD, 4, 8, 0.95); hus(0.2, 0.2, 0.09, 0.31, 0.44, 0.03, VIT, 1, 5); hus(0.16, 0.18, 0.07, -0.33, 0.47, 0.03, 0xb99a56, 1, 4);
    for (const [x, z, w] of [[-0.09, 0.04, 0.1], [0.03, 0.02, 0.12], [0.12, 0.07, 0.08]]) { b.lada(w * 0.7, 0.03, w * 0.55, x, 0.606, z, ROD, PUTS, 0.001); b.svangtak(w * 1.15, w * 0.95, 0.05, w * 0.6, x, 0.636, z, GULD, PANNOR, { svang: 0.2, lyft: 0.012 }); b.spira(x, 0.682, z, 0.03, GULD, 0.004); }
    // trapporna i vinkel uppför berget, med bröstvärn
    const trappa = (x0, y0, x1, y1, z0, z1) => { const n = 16; for (let k = 0; k < n; k++) { const t = k / n; b.lada(Math.abs(x1 - x0) / n + 0.004, 0.02, 0.055, x0 + (x1 - x0) * (t + 0.5 / n), y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, 0xb8ad99, PUTS, 0.001); b.lada(Math.abs(x1 - x0) / n + 0.004, 0.034, 0.008, x0 + (x1 - x0) * (t + 0.5 / n), y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + 0.03, VIT, PUTS, 0.001); b.lada(Math.abs(x1 - x0) / n + 0.004, y0 + (y1 - y0) * t, 0.06, x0 + (x1 - x0) * (t + 0.5 / n), 0, z0 + (z1 - z0) * t, VIT, KVADER, 0); } };
    trappa(0.42, 0.0, 0.04, 0.13, 0.35, 0.385); trappa(-0.46, 0.0, -0.08, 0.13, 0.33, 0.385); trappa(0.05, 0.13, -0.24, 0.215, 0.345, 0.265);
    b.klar(fig);
  },

  // Fiskkrok av turbansnäckans skal: en öppen ring som smalnar till en spets, utan hulling, med ett hack för linan. Linan är två tvinnade trådar med en liten sten som sänke
  'fish-hook'(fig) {
    const parlemor = yta('o3-parlemor', { farg: '#cfc8b6', N: 256, korn: 0.25, djup: 0.8, flack: 0.2, glans: 60, mala: (c, N) => { for (let i = 0; i < 40; i++) { c.strokeStyle = ['rgba(150,175,160,.13)', 'rgba(195,155,145,.12)', 'rgba(150,140,115,.2)', 'rgba(235,228,205,.3)'][i % 4]; c.lineWidth = N * 0.02; c.beginPath(); c.arc(N * 0.2, N * 1.1, N * (0.2 + i * 0.03), 3.6, 6.2); c.stroke(); } }, rita: (c, N) => { c.strokeStyle = '#6c6c6c'; c.lineWidth = N * 0.004; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(N * 0.2, N * 1.1, N * (0.22 + i * 0.04), 3.6, 6.2); c.stroke(); } } });
    const fran = 2.05, till = 2.05 + 4.75, n = 56, R = 0.34, ut = [], inn = []; // ringen: skaftet börjar uppe till vänster, spetsen slutar uppe till höger
    for (let i = 0; i <= n; i++) { const t = i / n, v = fran + (till - fran) * t, w = (0.036 + 0.03 * Math.sin(t * Math.PI)) * (1 - 0.99 * Math.max(0, (t - 0.55) / 0.45) ** 1.5), r = R + 0.012 * Math.sin(v * 3); ut.push([Math.cos(v) * (r + w), Math.sin(v) * (r + w) * 1.08]); inn.push([Math.cos(v) * (r - w), Math.sin(v) * (r - w) * 1.08]); }
    for (const i of [3, 4]) ut[i] = ut[i].map(q => q * 0.94); // hacket
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape([...ut, ...inn.reverse()].map(q => new THREE.Vector2(...q))), { depth: 0.04, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.014, bevelSegments: 4 });
    geo.translate(0, 0, -0.02); const g = grupp(fig, 0, 0.44, 0); g.rotation.set(-0.12, 0, 0.05); del(g, ojamn(geo, 0.006, 7, 2), parlemor);
    const lina = yta('o3-lina', { farg: '#7a6645', korn: 0.9, flack: 0.3 }), v0 = fran + 0.17, fast = [Math.cos(v0) * R, Math.sin(v0) * R * 1.08 + 0.44, 0], bana = new THREE.CatmullRomCurve3([V(...fast), V(fast[0] - 0.07, 0.87, 0.05), V(-0.44, 0.5, 0.12), V(-0.47, 0.12, 0.17), V(-0.38, 0.016, 0.24), V(-0.18, 0.014, 0.3), V(0.02, 0.014, 0.27)]);
    for (const s of [0, Math.PI]) ror(fig, Array.from({ length: 90 }, (_, i) => { const p = bana.getPoint(i / 89), v = i * 1.05 + s; return [p.x + Math.cos(v) * 0.008, Math.max(0.009, p.y + Math.sin(v) * 0.005), p.z + Math.sin(v) * 0.008]; }), 0.007, lina, 260);
    const radie = V(Math.cos(v0), Math.sin(v0) * 1.08, 0).normalize(), langs = V(-radie.y, radie.x, 0); // lindningen ligger runt skaftet
    for (let k = 0; k < 5; k++) { const t = del(g, new THREE.TorusGeometry(0.058, 0.0075, 6, 28), lina, Math.cos(v0) * R + langs.x * (k - 2) * 0.013, Math.sin(v0) * R * 1.08 + langs.y * (k - 2) * 0.013, 0); t.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(radie, V(0, 0, 1).multiplyScalar(-1), langs)); t.scale.y = 0.68; }
    const sten = del(fig, ojamn(new THREE.SphereGeometry(0.062, 20, 14), 0.012, 14, 6), yta('o3-sanke', { farg: '#77736a', korn: 1.3, flack: 0.4 }), 0.07, 0.045, 0.265); sten.scale.set(1.2, 0.75, 0.95); const band = del(fig, new THREE.TorusGeometry(0.056, 0.008, 6, 24), lina, 0.07, 0.045, 0.265); band.rotation.y = Math.PI / 2; band.scale.set(1.05, 0.85, 1);
  },

  // Mausoleet i Halikarnassos: ett högt underrede i vit marmor med relief, trettiosex joniska pelare med statyer emellan, ett trappstegstak och ett fyrspann överst
  'stepped-mausoleum'(fig) {
    const b = new Bygge(), M = 0xcfc7b6, S = 0xbdb4a2, W = 0.6, D = 0.5, st = 0.052;
    for (let k = 0; k < 3; k++) b.lada(0.86 - k * 0.04, 0.018, 0.76 - k * 0.04, 0, k * 0.018, 0, S, KVADER, 0.002);
    lutande(b, 0.7, 0.6, 0.36, 0, 0.054, 0, M, MARMOR, 0.95); b.lada(0.7, 0.014, 0.6, 0, 0.414, 0, S); b.lada(W + 0.05, 0.014, D + 0.05, 0, 0.428, 0, M);
    const gestalt = (x, y, z, h, v = 0) => b.i(x, y, z, v, () => { b.svarv([[h * 0.17, 0], [h * 0.13, h * 0.4], [h * 0.15, h * 0.72], [h * 0.05, h * 0.82], [h * 0.075, h * 0.9], [0, h]], 0, 0, 0, S, PUTS, { n: 8, plan: false, skala: [1, 0.75] }); b.par(s => b.stang([s * h * 0.15, h * 0.7, 0], [s * h * 0.17, h * 0.42, h * 0.07], h * 0.035, S)); });
    b.runt(4, k => { const l = k % 2 ? D : W, d = (k % 2 ? W : D) / 2; b.i(0, 0, d + 0.045, 0, () => { b.lada(l + 0.03, 0.05, 0.006, 0, 0.325, -0.004, S); b.rad(17, l - 0.02, (x, i) => { gestalt(x, 0.328, 0.004, 0.042, i); if (i % 3 === 0) b.stang([x, 0.35, 0.006], [x + 0.022, 0.362, 0.01], 0.002, S); }); }); });
    const pelare = (x, z) => { b.lada(0.036, 0.008, 0.036, x, 0.442, z, M, PUTS, 0.001); b.svarv([[0.0165, 0], [0.0135, 0.008], [0.0125, 0.02], [0.0108, 0.19]], x, 0.45, z, M, PUTS, { n: 10, plan: false }); b.par(s => b.i(x + s * 0.0125, 0.64, z, [Math.PI / 2, 0, 0], () => b.svarv([[0.0075, -0.014], [0.0075, 0.014], [0, 0.014]], 0, 0, 0, S, PUTS, { n: 8, plan: false }))); b.lada(0.036, 0.007, 0.034, x, 0.645, z, M, PUTS, 0.001); };
    for (let k = 0; k < 10; k++) { const x = (k / 9 - 0.5) * W, z = (k / 9 - 0.5) * D; pelare(x, D / 2); pelare(x, -D / 2); if (k && k < 9) { pelare(W / 2, z); pelare(-W / 2, z); } if (k < 9) { const q = (k + 0.5) / 9 - 0.5; gestalt(q * W, 0.442, D / 2 - 0.03, 0.125); gestalt(W / 2 - 0.03, 0.442, q * D, 0.125, Math.PI / 2); gestalt(-W / 2 + 0.03, 0.442, q * D, 0.125, -Math.PI / 2); } }
    b.lada(W - 0.14, 0.21, D - 0.14, 0, 0.442, 0, 0xb3aa98, KVADER); b.lada(W + 0.045, 0.026, D + 0.045, 0, 0.652, 0, M, KVADER); b.lada(W + 0.075, 0.014, D + 0.075, 0, 0.678, 0, S);
    for (let k = 0; k < 24; k++) { const t = k / 24; b.lada((W + 0.03) * (1 - t) + 0.17 * t, 0.0105, (D + 0.03) * (1 - t) + 0.15 * t, 0, 0.692 + k * 0.0105, 0, k % 2 ? M : 0xc6bdab, PUTS, 0.0012); }
    const T = 0.944; b.lada(0.16, 0.03, 0.14, 0, T, 0, M); // fyrspannet: fyra hästar i bredd, en vagn och två gestalter
    for (let k = 0; k < 4; k++) b.i((k - 1.5) * 0.034, T + 0.03, 0.035, 0, () => { b.i(0, 0.05, -0.03, [Math.PI / 2, 0, 0], () => b.svarv([[0, 0], [0.012, 0.006], [0.0145, 0.022], [0.012, 0.045], [0.0145, 0.062], [0.006, 0.074], [0, 0.075]], 0, 0, 0, S, PUTS, { n: 9, plan: false })); b.stang([0, 0.054, 0.036], [0, 0.088, 0.052], 0.0075, S); b.stang([0, 0.09, 0.048], [0, 0.077, 0.073], 0.0055, S); b.par(s => { b.stang([s * 0.007, 0.046, 0.032], [s * 0.007, 0, 0.036 + (k + s) % 2 * 0.012], 0.0032, S); b.stang([s * 0.007, 0.046, -0.022], [s * 0.007, 0, -0.026], 0.0034, S); b.stang([s * 0.003, 0.092, 0.049], [s * 0.004, 0.1, 0.048], 0.0018, S); }); b.stang([0, 0.052, -0.03], [0, 0.02, -0.043], 0.003, S); });
    b.lada(0.07, 0.035, 0.004, 0, T + 0.05, -0.022, S); b.lada(0.07, 0.006, 0.05, 0, T + 0.045, -0.045, S); b.par(s => { b.lada(0.004, 0.03, 0.045, s * 0.035, T + 0.05, -0.045, S); b.i(s * 0.042, T + 0.055, -0.05, [0, 0, Math.PI / 2], () => b.svarv([[0.024, -0.003], [0.024, 0.003], [0, 0.003]], 0, 0, 0, M, PUTS, { n: 16, plan: false })); gestalt(s * 0.017, T + 0.05, -0.045, 0.085); });
    b.klar(fig);
  },

  // Artemistemplet i Efesos, det arkaiska: långt och smalt i marmor, dubbla rader av höga joniska pelare, relief på de nedersta trummorna och ett inre utan tak
  'ionic-great-temple'(fig) {
    const b = new Bygge(), M = 0xcfc6b3, S = 0xb7ad99, TAK = 0x9a6a52, W = 0.4, L = 1.02, NX = 8, NZ = 20, H = 0.235, Y = 0.036;
    for (let k = 0; k < 3; k++) b.lada(L + 0.13 - k * 0.03, 0.012, W + 0.13 - k * 0.03, 0, k * 0.012, 0, k % 2 ? M : S, KVADER, 0.002); // långsidan mot betraktaren
    const pelare = (x, z, relief) => {
      b.lada(0.034, 0.006, 0.034, x, Y, z, S, PUTS, 0.001); b.svarv([[0.0165, 0], [0.018, 0.005], [0.014, 0.011]], x, Y + 0.006, z, M, PUTS, { n: 9, plan: false });
      if (relief) { b.svarv([[0.0155, 0], [0.0155, 0.034], [0.012, 0.036]], x, Y + 0.017, z, 0xa89d88, PUTS, { n: 9, plan: false }); for (let q = 0; q < 5; q++) b.stang([x + Math.sin(q * 1.257) * 0.0155, Y + 0.02, z + Math.cos(q * 1.257) * 0.0155], [x + Math.sin(q * 1.257 + 0.12) * 0.0155, Y + 0.047, z + Math.cos(q * 1.257 + 0.12) * 0.0155], 0.0035, M, PUTS, 5); }
      b.svarv([[0.0126, 0], [0.0102, H - 0.034]], x, Y + 0.017, z, M, PUTS, { n: 9, plan: false });
      b.par(s => b.i(x + s * 0.0125, Y + H - 0.013, z, [Math.PI / 2, 0, 0], () => b.svarv([[0.0075, -0.013], [0.0075, 0.013], [0, 0.013]], 0, 0, 0, M, PUTS, { n: 8, plan: false }))); b.lada(0.036, 0.006, 0.032, x, Y + H - 0.006, z, M, PUTS, 0.001);
    };
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NX; j++) { const kant = Math.min(i, NZ - 1 - i, j, NX - 1 - j); if (kant < 2) pelare((i / (NZ - 1) - 0.5) * L, (j / (NX - 1) - 0.5) * W, i < 2 || i > NZ - 3); }
    const T = Y + H, cb = 0.62, cd = 0.2; // det inre: väggar utan tak
    b.par(s => b.lada(cb, H + 0.02, 0.012, 0, Y, s * cd / 2, S, MARMOR, 0.001)); b.par(s => b.lada(0.012, H + 0.02, cd, s * cb / 2, Y, 0, S, MARMOR, 0.001));
    b.par(s => { b.lada(L + 0.045, 0.03, 0.04, 0, T, s * W / 2, M, KVADER, 0.001); b.lada(0.04, 0.03, W + 0.045, s * L / 2, T, 0, M, KVADER, 0.001); b.lada(L + 0.075, 0.01, 0.06, 0, T + 0.03, s * W / 2, S, PUTS, 0.001); b.rad(60, L + 0.03, x => b.lada(0.007, 0.007, 0.006, x, T + 0.022, s * (W / 2 + 0.024), S, PUTS, 0)); });
    const Z = W / 2 + 0.035, topp = 0.095, y0 = T + 0.04, zi = 0.1, yi = topp * (1 - zi / Z), xi = 0.27, X = L / 2 + 0.04; // taket faller åt långsidorna och är öppet över mitten
    b.par(s => b.i(0, y0, 0, s > 0 ? 0 : Math.PI, () => {
      b.fyr([-X, 0, Z], [X, 0, Z], [X, yi, zi], [-X, yi, zi], TAK, PANNOR); for (const [a, c] of [[-X, -xi], [xi, X]]) b.fyr([a, yi, zi], [c, yi, zi], [c, topp, 0], [a, topp, 0], TAK, PANNOR);
      b.fyr([-X, yi - 0.012, zi], [X, yi - 0.012, zi], [X, -0.01, Z], [-X, -0.01, Z], 0x5a4634); b.fyr([-xi, yi - 0.012, zi], [xi, yi - 0.012, zi], [xi, yi, zi], [-xi, yi, zi], S); b.lada(X * 2, 0.008, 0.01, 0, -0.002, Z - 0.004, M, PUTS, 0.001);
    }));
    b.par(s => b.i(s * (L / 2 + 0.02), y0, 0, s * Math.PI / 2, () => { b.tri([-Z, -0.002, 0], [Z, -0.002, 0], [0, topp - 0.004, 0], M, MARMOR); b.fritt(() => b.par(t => b.stang([t * (Z + 0.004), 0.002, 0.018], [0, topp + 0.004, 0.018], 0.007, S))); }));
    b.par(s => b.i(s * xi, y0, 0, -s * Math.PI / 2, () => b.tri([-zi, yi - 0.012, 0], [zi, yi - 0.012, 0], [0, topp, 0], S)));
    b.klar(fig);
  },
};
