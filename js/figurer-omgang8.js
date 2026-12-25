// Provläget 3D-figurer (#4906): åttonde omgången äldre figurer: sport, mat och växter. Regler som i js/figurer-verk.js: +y upp, +z fram,
// marken i y = 0, bredden ungefär 1, illustrationer och inga rekonstruktioner. Kännetecknen, källorna och det som är antaget:
// docs/beslut/2026-12-25-figurer-attonde-omgangen.md.
import { THREE } from './globe.js';
import { yta } from './figurer-yta.js';
import { TVA, V, TV, del, grupp, ojamn } from './figurer-omgang3.js';
import { Samling, tra } from './figurer-omgang4.js';
import { rundskiva } from './figurer-omgang5.js';
import { mjukt, slump } from './figurer-omgang6.js';

const RX = [Math.PI / 2, 0, 0], RZ = [0, 0, Math.PI / 2];
const lader = (namn, farg, o = {}) => yta(namn, { farg, korn: 0.8, flack: 0.4, glans: 22, ...o });

/** Läderboll där sömmarna ritas i ytan: somDist(x, y, z) ger avståndet till närmaste söm på enhetsklotet. */
function boll(fig, namn, R, farg, x, y, z, somDist, bredd = 0.03, rot = [0.3, 0.5, 0.2]) {
  const N = 512, mat = lader(namn, farg, { N, flack: 0.3, djup: 1.2, rita: c => {
    for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) {
      const f = j / N * Math.PI, v = i / N * TV, d = somDist(-Math.cos(v) * Math.sin(f), Math.cos(f), Math.sin(v) * Math.sin(f)) / bredd;
      if (d < 1) { const g = Math.round(20 + 108 * d); c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(i, j, 2, 2); }
    }
  } });
  const m = del(fig, new THREE.SphereGeometry(R, 48, 32), mat, x, y, z); m.rotation.set(...rot); return m;
}

/** Vänder ådringen så att den löper på höjden. */
function langs(m) { const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 0.6, uv.getX(i) * 1.6); return m; }

/** Racketens eller rattens ram: en sluten kontur sveps med rektangulärt tvärsnitt, och strängar spänns inom den. */
function strangar(sam, kontur, steg, r, z) {
  const skar = (k, w) => { const t = []; for (let i = 0; i < kontur.length; i++) { const a = kontur[i], b = kontur[(i + 1) % kontur.length]; if ((a[k] - w) * (b[k] - w) < 0) t.push(a[1 - k] + (b[1 - k] - a[1 - k]) * (w - a[k]) / (b[k] - a[k])); } return t.sort((p, q) => p - q); };
  for (const k of [0, 1]) { const v = kontur.map(p => p[k]), lo = Math.min(...v), hi = Math.max(...v); for (let w = lo + steg * 0.7; w < hi - steg * 0.3; w += steg) { const t = skar(k, w); if (t.length < 2) continue; const a = k ? [t[0], w, z] : [w, t[0], z], b = k ? [t.at(-1), w, z] : [w, t.at(-1), z]; sam.stav(a, b, r, r, 5); } }
}

export const omgang8 = {
  // Basket 1891: en persikokorg med botten, spikad på insidan av balkongräcket, och en fotboll av läder
  'basketball-hoop'(fig) {
    const t = new Samling(); t.lada(1.0, 0.05, 0.2, 0, 0.55, -0.2).lada(1.0, 0.11, 0.03, 0, 0.5, -0.09).lada(1.0, 0.04, 0.05, 0, 0.7, -0.16).lada(1.02, 0.045, 0.07, 0, 1.06, -0.16);
    for (const x of [-0.47, 0.47]) t.lada(0.055, 0.56, 0.055, x, 0.82, -0.16).lada(0.075, 0.03, 0.075, x, 1.1, -0.16); for (let i = 1; i < 10; i++) t.svarv([[0.013, 0.72], [0.018, 0.78], [0.011, 0.84], [0.016, 0.92], [0.011, 0.98], [0.014, 1.04]], [-0.47 + i * 0.094, 0, -0.16], [0, 0, 0], 10);
    for (const x of [-0.42, 0.42]) t.lada(0.07, 0.525, 0.07, x, 0.262, -0.2); t.klar(fig, tra('o8-racke', '#6a4a30'));
    const k = new Samling(), b = new Samling(), g = [0, 0.56, 0.055], R = y => 0.135 + y * 0.17; // korgen smalnar av nedåt
    for (let i = 0; i < 26; i++) { const v = i / 26 * TV, c = Math.cos(v), s = Math.sin(v), l = 0.3, m = new THREE.BoxGeometry(0.031, l, 0.006); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.atan(0.17), Math.PI / 2 - v, 0, 'YXZ')); k.lagg(m, [g[0] + c * R(l / 2), g[1] + l / 2, g[2] + s * R(l / 2)], q); }
    k.svarv([[0, 0.012], [0.137, 0.012], [0.137, 0.022], [0, 0.022]], g); k.klar(fig, yta('o8-spjal', { farg: '#a58a58', korn: 0.6, flack: 0.35, adring: 0.6, sidor: TVA }));
    for (const [y, h] of [[0.02, 0.03], [0.14, 0.026], [0.272, 0.036]]) b.svarv([[R(y) - 0.002, y], [R(y) + 0.009, y], [R(y + h) + 0.009, y + h], [R(y + h) - 0.002, y + h], [R(y) - 0.002, y]], g, [0, 0, 0], 48); b.klar(fig, yta('o8-band', { farg: '#7f6238', korn: 0.6, flack: 0.3, adring: 0.5, sidor: TVA }));
    // Arton remsor läder: sex paneler med tre remsor var
    boll(fig, 'o8-fotboll', 0.125, '#7c5232', 0.12, 0.125, 0.22, (x, y, z) => { const a = [x, y, z], m = a.map(Math.abs), i = m[0] > m[1] && m[0] > m[2] ? 0 : m[1] > m[2] ? 1 : 2, u = m[(i + 1) % 3] / m[i], w = m[(i + 2) % 3] / m[i]; return Math.min(1 - u, 1 - w, Math.abs(u - 0.34)) * 0.75; }, 0.035);
  },

  // Cricket 1877: tre pinnar med två tvärpinnar (27 × 8 tum), slagträ med skarvat handtag och en röd läderboll
  'cricket-wicket'(fig) {
    const p = new Samling(), H = 0.86; for (const x of [-0.1, 0, 0.1]) p.svarv([[0, 0], [0.019, 0], [0.021, 0.02], [0.021, H - 0.03], [0.018, H - 0.004], [0.008, H - 0.008], [0, H - 0.008]], [x - 0.12, 0, 0], [0, 0, 0], 20);
    for (const s of [-1, 1]) p.svarv([[0, -0.055], [0.006, -0.054], [0.007, -0.04], [0.013, -0.034], [0.01, -0.01], [0.013, 0], [0.01, 0.01], [0.013, 0.034], [0.007, 0.04], [0.006, 0.054], [0, 0.055]], [s * 0.052 - 0.12, H + 0.006, 0], [0, 0, Math.PI / 2 + s * 0.02], 14); p.klar(fig, tra('o8-ask', '#a5875a'));
    const g = grupp(fig, 0.4, 0.012, 0.06); g.rotation.set(-0.12, -0.35, 0.27); const W = 0.075, L = 0.66, k = [[-W * 0.8, 0.0], [W * 0.8, 0.0], [W, 0.03], [W, L - 0.07], [W * 0.75, L - 0.025], [0.024, L], [-0.024, L], [-W * 0.75, L - 0.025], [-W, L - 0.07], [-W, 0.03]];
    langs(rundskiva(g, k, tra('o8-pil', '#b39a6c'), 0.05, 0.014)); const as = new Samling(); as.lagg(new THREE.CylinderGeometry(0.06, 0.068, L * 0.86, 3).rotateY(Math.PI).scale(1, 1, 0.55), [0, L * 0.45, -0.03]); as.klar(g, tra('o8-pil', '#b39a6c')); // åsen på baksidan
    const h = new Samling().svarv([[0.021, L - 0.02], [0.021, L + 0.33], [0.018, L + 0.345], [0, L + 0.345]], [0, 0, 0]); for (let i = 0; i < 34; i++) h.ring(0.0212, 0.0035, [0, L + 0.012 + i * 0.0094, 0], RX, 16); h.klar(g, yta('o8-lindning', { farg: '#56402b', korn: 0.6, flack: 0.3 })); // lindat handtag
    const s = new Samling(), B = [0.12, 0.052, 0.3]; boll(fig, 'o8-kricketboll', 0.052, '#6e221c', ...B, (x, y) => Math.abs(y), 0.02, [0, 0, 0]).rotation.set(0.5, 0, 0.5); // röd boll med sex rader stygn runt mitten
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0, 0.5)); for (const y of [-0.27, -0.17, -0.07, 0.07, 0.17, 0.27]) for (let i = 0; i < 40; i++) { const v = i / 40 * TV, c = Math.sqrt(1 - y * y); s.lagg(new THREE.BoxGeometry(0.0045, 0.0022, 0.002), V(Math.cos(v) * c, y, Math.sin(v) * c).multiplyScalar(0.0523).applyQuaternion(q).add(V(...B)).toArray(), q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2 - v, 0)))); } s.klar(fig, yta('o8-stygn', { farg: '#b9a67e', korn: 0.2 }));
  },

  // Cuju: en massiv boll av två hopsydda läderstycken fyllda med hår eller fjädrar. Inget mål: de mål som är kända är flera hundra år yngre
  'cuju-goal'(fig) {
    const R = 0.4, g = grupp(fig, 0, R * 0.97, 0); g.rotation.set(-0.42, 0.3, 0.42);
    const o = ojamn(new THREE.SphereGeometry(R, 72, 48), 0.012, 4, 3), p = o.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / R, f = 1 - 0.05 * Math.exp(-y * y * 700) - 0.012 * Math.exp(-y * y * 30) * (0.5 + 0.5 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 34)); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } o.computeVertexNormals();
    del(g, o, lader('o8-cuju', '#80563a', { korn: 1.2, flack: 0.55, djup: 1.3 }));
    const s = new Samling(); for (let i = 0; i < 34; i++) { const v = i / 34 * TV, w = v + 0.05, P = (a, y) => { const c = Math.sqrt(1 - y * y) * R * 1.004; return [Math.cos(a) * c, y * R, Math.sin(a) * c]; }; s.ror([P(v, -0.085), P((v + w) / 2, 0).map(q => q * 1.0), P(w, 0.085)], 0.0075, 6); } s.klar(g, yta('o8-senor', { farg: '#b49a6a', korn: 0.6, flack: 0.3 })); g.updateMatrix(); for (const m of g.children) m.geometry.applyMatrix4(g.matrix); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); // stygnen; vridningen läggs i geometrin
    const h = new Samling(); for (let i = 0; i < 90; i++) { const a = slump(i) * TV, r = 0.02 + slump(i + 200) * 0.1, l = 0.05 + slump(i + 400) * 0.06, b = slump(i + 600) * TV, x = 0.47 + Math.cos(a) * r, z = 0.24 + Math.sin(a) * r * 0.8, y = 0.012 + 0.05 * (1 - r / 0.12) * slump(i + 800); h.ror([[x, y, z], [x + Math.cos(b) * l * 0.5, y + 0.02, z + Math.sin(b) * l * 0.5], [x + Math.cos(b + 0.9) * l, y * 0.6 + 0.004, z + Math.sin(b + 0.9) * l]], 0.0028, 5); } h.klar(fig, yta('o8-har', { farg: '#4a382a', korn: 0.5, flack: 0.3 })); // lite av fyllningen
  },

  // Golf 1744: träklubba med långt smalt huvud, tävlingens silverklubba, och en vit läderboll fylld med fjädrar vid ett hål utan flagga
  'golf-flag'(fig) {
    const klubba = (x, z, rot, vand, skaft, huvud, grepp, binda) => {
      const g = grupp(fig, x, 0.03, z); g.rotation.set(...rot); g.scale.x = vand; const o = new THREE.SphereGeometry(1, 40, 24), p = o.attributes.position;
      for (let i = 0; i < p.count; i++) { let a = p.getX(i), y = p.getY(i), d = p.getZ(i); const t = (a + 1) / 2, w = 0.55 + 0.45 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62); if (d > 0) d *= 0.45; p.setXYZ(i, a * 0.115 + 0.095, y * 0.027 * w + 0.012 * (1 - t) ** 2, d * 0.044 * w); } o.computeVertexNormals(); del(g, o, huvud);
      const s = new Samling(); s.ror([[0.03, 0.006, 0], [0.004, 0.035, 0], [-0.02, 0.12, 0], [-0.045, 0.24, 0]], 0.0135, 24).stav([-0.044, 0.235, 0], [-0.17, 0.86, 0], 0.0125, 0.011, 14); s.klar(g, skaft); const l = new Samling().stav([-0.166, 0.84, 0], [-0.205, 1.035, 0], 0.0175, 0.0195, 16).lagg(new THREE.SphereGeometry(0.0195, 16, 10), [-0.205, 1.035, 0]); l.klar(g, grepp);
      const b = new Samling(), A = V(-0.014, 0.1, 0), B = V(-0.036, 0.2, 0), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(-0.2, 1, 0).normalize()); for (let i = 0; i < 16; i++) b.lagg(new THREE.TorusGeometry(0.0145, 0.0036, 6, 18), A.clone().lerp(B, i / 15).toArray(), q); b.klar(g, binda); return g;
    };
    const silver = yta('o8-silver', { farg: '#a5a59f', korn: 0.25, flack: 0.3, glans: 110 }); klubba(-0.18, 0.1, [-0.1, 0.2, -0.24], 1, tra('o8-askskaft', '#8d6a42'), tra('o8-hagtorn', '#6c4326'), lader('o8-grepp', '#54382a'), yta('o8-tjartrad', { farg: '#2e2722', korn: 0.5 }));
    const sg = klubba(0.2, -0.06, [-0.1, -0.2, 0.24], -1, silver, silver, silver, silver); const so = new Samling().lagg(new THREE.SphereGeometry(0.04, 28, 18), [-0.19, 0.735, 0.035]).stav([-0.19, 0.77, 0.03], [-0.17, 0.835, 0.012], 0.004, 0.004, 6); so.klar(sg, silver);
    boll(fig, 'o8-fjaderboll', 0.06, '#b9b19a', 0.09, 0.06, 0.2, (x, y, z) => Math.min(Math.abs(Math.abs(y) - 0.42), Math.abs(y) < 0.42 && x > 0 ? Math.abs(z) : 1), 0.04);
    const gr = new Samling().svarv([[0.075, 0.004], [0.08, 0.014], [0.1, 0.012], [0.12, 0]], [-0.33, 0, 0.1], [0, 0, 0], 36); gr.klar(fig, yta('o8-torv', { farg: '#5c5a35', korn: 1.4, flack: 0.5, sidor: TVA })); del(fig, new THREE.CircleGeometry(0.076, 32).rotateX(-Math.PI / 2), yta('o8-hal', { farg: '#1d1813', korn: 0.4 }), -0.33, 0.005, 0.1);
  },

  // Skidor av trä med läderremmar och bambustavar (Vasaloppet 1922). Vid en händelse efter 1930 får de stålkant och vajerbindning
  'ski-pair'(fig, event) {
    const alpin = (event?.year ?? 1922) > 1930, L = 1.28, W = 0.03, tjara = tra('o8-tjartra', alpin ? '#7b5533' : '#68442a'), spets = t => t < 0.86 ? 1 : Math.sqrt(Math.max(0.0, 1 - ((t - 0.86) / 0.14) ** 2.2));
    const rem = new Samling(), st = new Samling(), stal = new Samling();
    for (const s of [-1, 1]) {
      const g = grupp(fig, s * 0.115, 0, 0.05); g.rotation.set(-0.16, 0, s * 0.13); const o = new THREE.BoxGeometry(1, 1, 1, 4, 90, 2), p = o.attributes.position, uv = o.attributes.uv, boj = t => 0.16 * Math.max(0, (t - 0.82) / 0.18) ** 2;
      for (let i = 0; i < p.count; i++) { const t = p.getY(i) + 0.5, b = W * (1 - 0.12 * Math.sin(t * Math.PI)) * spets(t), d = 0.024 * (1 - 0.72 * Math.max(0, (t - 0.55) / 0.45)); uv.setXY(i, t, p.getX(i) * 0.12 + s * 0.3); p.setXYZ(i, p.getX(i) * 2 * b, t * L, p.getZ(i) * d + boj(t)); } o.computeVertexNormals(); del(g, o, tjara);
      const lok = new Samling(); if (alpin) { for (const e of [-1, 1]) lok.lada(0.004, L * 0.84, 0.008, e * W * 0.94, L * 0.43, -0.009); lok.klar(g, yta('o8-stalkant', { farg: '#8f8f8b', korn: 0.3, glans: 80 })); }
      const f = new Samling(), y = L * 0.47; f.ring(0.034, 0.007, [0, y + 0.05, 0.012], [0, 0, 0].map((_, i) => i ? 0 : Math.PI / 2), 24, Math.PI).ring(0.034, 0.007, [0, y + 0.068, 0.012], RX, 24, Math.PI); f.klar(g, lader('o8-rem', '#3f2a1d')); // tåremmarna
      const h = new Samling().ror([[-0.032, y + 0.05, 0.016], [-0.036, y - 0.03, 0.03], [-0.022, y - 0.11, 0.045], [0, y - 0.13, 0.05], [0.022, y - 0.11, 0.045], [0.036, y - 0.03, 0.03], [0.032, y + 0.05, 0.016]], alpin ? 0.0045 : 0.007, 40); h.klar(g, alpin ? yta('o8-vajer', { farg: '#8a8a86', korn: 0.5, glans: 70 }) : lader('o8-rem', '#3f2a1d'));
      const A = V(s * 0.42, 0.0, 0.2), B = V(s * 0.25, 0.745, 0.02), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), B.clone().sub(A).normalize()), at = t => A.clone().lerp(B, t).toArray(); st.stav(at(0.05), at(1), 0.0115, 0.0105, 14); for (let i = 1; i < 6; i++) st.lagg(new THREE.TorusGeometry(0.0112, 0.0028, 6, 16), at(i / 6), q); stal.stav(at(0), at(0.05), 0.002, 0.009, 10); rem.stav(at(0.86), at(1.005), 0.0145, 0.0145, 14); // stavarna: metallspets, lindat grepp
      const tr = new Samling(), R = alpin ? 0.055 : 0.078; tr.lagg(new THREE.TorusGeometry(R, 0.0065, 8, 36), at(0.12), q); for (let i = 0; i < 4; i++) { const v = i / 4 * TV + 0.4, c = V(Math.cos(v) * R, Math.sin(v) * R, 0).applyQuaternion(q).add(V(...at(0.12))).toArray(); tr.stav(at(0.135), c, 0.005, 0.005, 6); } tr.klar(fig, yta('o8-rotting', { farg: '#8d7040', korn: 0.6, flack: 0.3 })); // trugorna
    }
    st.klar(fig, yta('o8-bambu', { farg: '#98814f', korn: 0.5, flack: 0.35, glans: 25 })); rem.klar(fig, lader('o8-stavgrepp', '#4a3527')); stal.klar(fig, yta('o8-spets', { farg: '#77756f', korn: 0.3, glans: 70 }));
  },

  // Tennis: racket av ångböjd ask med tarmsträngar och vita bollar. 1877 är huvudet litet och snett, från 1900-talet symmetriskt
  'tennis-racket'(fig, event) {
    const rak = (event?.year ?? 1877) >= 1900, k = [], n = 72; for (let i = 0; i < n; i++) { const v = i / n * TV, c = Math.cos(v), s = Math.sin(v); k.push(rak ? [c * 0.155, 0.73 + s * 0.215] : [c * 0.138 + 0.052 * s * s * Math.sign(s) + 0.018, 0.74 + s * 0.175 + c * 0.03]); }
    const lad = new Samling(); lad.lada(0.62, 0.3, 0.02, 0, 0.17, -0.1).lada(0.62, 0.3, 0.02, 0, 0.17, -0.32).lada(0.02, 0.3, 0.2, -0.3, 0.17, -0.21).lada(0.02, 0.3, 0.2, 0.3, 0.17, -0.21).lada(0.66, 0.03, 0.27, 0, 0.335, -0.21).lada(0.65, 0.03, 0.26, 0, 0.015, -0.21); const lm = lad.klar(fig, tra('o8-lada', '#5f432c')); lm.scale.set(0.72, 0.6, 0.72); lm.position.z = 0.12; // trälådan setet såldes i
    const g = grupp(fig, 0, 0.02, 0.24); g.rotation.set(-0.66, 0, 0.06); const o = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(k.map(([x, y]) => V(x, y, 0)), true), 120, 0.0135, 8, true); o.scale(1, 1, 1.25); const ask = tra('o8-racketask', '#a07d4d'); del(g, o, ask);
    const u = new Samling(), m = rak ? 0 : 0.012; for (const s of [-1, 1]) u.ror([[k[Math.round(n * (s > 0 ? 0.9 : 0.6))][0], k[Math.round(n * (s > 0 ? 0.9 : 0.6))][1], 0], [m + s * 0.066, 0.555, 0], [s * 0.022, 0.45, 0], [s * 0.012, 0.36, 0], [s * 0.011, 0.2, 0]], 0.0145, 30); u.lagg(new THREE.CylinderGeometry(0.03, 0.033, 0.36, 8), [0, 0.18, 0]); u.klar(g, ask);
    const kil = [[m - 0.052, 0.558], [m, 0.548], [m + 0.052, 0.558], [0.012, 0.455], [-0.012, 0.455]]; rundskiva(g, kil, tra('o8-valnot', '#4c3322'), 0.022, 0.003); const lr = new Samling().svarv([[0.034, 0], [0.037, 0.01], [0.037, 0.035], [0.034, 0.045]], [0, 0, 0], [0, 0, 0], 20); lr.klar(g, lader('o8-racketlader', '#4a3022'));
    const st = new Samling(); strangar(st, k, 0.0215, 0.0022, 0); st.klar(g, yta('o8-tarm', { farg: '#b3a47c', korn: 0.2, glans: 30 }));
    [[0.3, 0.05, 0.3], [0.41, 0.05, 0.2], [0.33, 0.05, 0.42]].forEach((p, i) => boll(fig, 'o8-flanell', 0.05, '#c3bda9', ...p, (x, y, z) => { const v = Math.atan2(z, x); return Math.abs(y - 0.45 * Math.cos(2 * v)); }, 0.035, [i, i * 1.3, 0.4])); // vita bollar klädda i flanell
  },

  // Kakao: en stigbygelflaska med två rör som möts i en båge under en hög smal pip, och kakaofrukter med tio fåror
  'cacao-and-vessel'(fig) {
    const g = grupp(fig, -0.2, 0, -0.06), ler = yta('o8-mayolera', { farg: '#95694a', korn: 0.7, flack: 0.55, glans: 14 }), o = new THREE.SphereGeometry(1, 72, 48), p = o.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), v = Math.atan2(p.getZ(i), p.getX(i)), c = Math.hypot(p.getX(i), p.getZ(i)), r = 0.25 * (1 - 0.13 * (1 - Math.abs(Math.cos(v * 4))) ** 1.6 * c); p.setXYZ(i, Math.cos(v) * c * r, 0.2 + Math.max(-0.2, y * 0.205), Math.sin(v) * c * r); } o.computeVertexNormals(); del(g, o, ler); // flikig kalebass
    const b = new Samling(); for (const s of [-1, 1]) b.lagg(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * 0.13, 0.34, 0], [s * 0.15, 0.45, 0], [s * 0.125, 0.56, 0], [s * 0.06, 0.63, 0], [0, 0.655, 0]].map(q => V(...q))), 36, 0.032, 18)).lagg(new THREE.TorusGeometry(0.034, 0.008, 8, 24).rotateX(Math.PI / 2), [s * 0.134, 0.375, 0]); b.svarv([[0.036, 0.63], [0.032, 0.7], [0.028, 0.82], [0.029, 0.93], [0.033, 0.955], [0.024, 0.955], [0.021, 0.9]], [0, 0, 0], [0, 0, 0], 24); b.klar(g, ler);
    /** Kakaofrukt längs x: fem tydliga och fem svaga fåror, smal bas och utdragen spets. */
    const frukt = (x, z, ry, L, halv) => { const f = new THREE.SphereGeometry(1, 80, 60, halv ? 0 : 0, TV), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const t = q.getY(i), c = Math.hypot(q.getX(i), q.getZ(i)), v = Math.atan2(q.getZ(i), q.getX(i)), k = 1 - 0.1 * (0.5 + 0.5 * Math.cos(v * 5)) ** 3 - 0.05 * (0.5 - 0.5 * Math.cos(v * 5)) ** 3 + 0.012 * Math.sin(t * 40 + v * 9) * Math.sin(v * 23), r = L * 0.29 * c ** 0.82 * (1 + 0.14 * t) * k * (1 - 0.18 * Math.exp(-((t - 0.86) ** 2) / 0.006)); let yy = Math.sin(v) * r; if (halv) yy = Math.min(yy, 0); q.setXYZ(i, -t * L * (t < 0 ? 0.56 : 0.5), yy, Math.cos(v) * r); } f.computeVertexNormals(); return f; };
    const skal = yta('o8-kakaoskal', { farg: '#a9702a', korn: 1.4, flack: 0.55, glans: 20 }), R = 0.44 * 0.29; const a = del(fig, frukt(0, 0, 0, 0.44), skal, 0.3, R * 0.98, -0.12); a.rotation.set(0.5, -0.45, 0); const h = grupp(fig, 0.22, R * 0.98 + 0.025, 0.25); h.rotation.set(0.28, 0.3, 0); del(h, frukt(0, 0, 0, 0.44, true), skal);
    const kant = []; for (let i = 0; i < 48; i++) { const v = i / 48 * TV; kant.push([Math.cos(v) * 0.195 + 0.012, Math.sin(v) * 0.093]); } rundskiva(h, kant, yta('o8-kakaokott', { farg: '#c9b48c', korn: 0.6, flack: 0.3 }), 0.004, 0.003).rotation.x = -Math.PI / 2;
    const m = new Samling(), br = new Samling(); for (let i = 0; i < 24; i++) { const k = i % 8, rad = Math.floor(i / 8) - 1, x = (k - 3.5) * 0.042 + rad * 0.008, w = 1 - ((k - 3.5) / 5) ** 2; m.lagg(new THREE.SphereGeometry(1, 14, 10), [x, 0.012, rad * 0.05 * w], [0, rad * 0.5 + slump(i) * 0.5, 0], [0.027, 0.02, 0.019]); } m.klar(h, yta('o8-fruktmassa', { farg: '#cfc6b0', korn: 0.4, flack: 0.2, glans: 45 })); // fröna i vit fruktmassa
    for (let i = 0; i < 13; i++) br.lagg(new THREE.SphereGeometry(1, 14, 10), [-0.36 + slump(i) * 0.27, 0.012 + (i % 4 === 0 ? 0.017 : 0), 0.22 + slump(i + 40) * 0.1], [slump(i + 5) * 0.4, slump(i + 9) * 3, 0], [0.026, 0.012, 0.016]); br.klar(fig, yta('o8-kakaobona', { farg: '#583421', korn: 0.9, flack: 0.4 }));
  },

  // Shangshan: ett vidmynt bäcken i röd lera med risagnar i, malsten med löpare och risvippor. Inget vitt ris
  'rice-bowl'(fig) {
    const ler = yta('o8-shangshan', { farg: '#8e4632', korn: 1.1, flack: 0.5, glans: 12, sidor: TVA, N: 512, mala: (c, N) => { for (let i = 0; i < 420; i++) { const x = slump(i) * N, y = slump(i + 500) * N, v = slump(i + 900) * TV; c.strokeStyle = i % 3 ? '#a87a52' : '#5d2f22'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(v) * 9, y + Math.sin(v) * 9); c.stroke(); } } });
    const b = grupp(fig, -0.14, 0, -0.1); const o = ojamn(new THREE.LatheGeometry(mjukt([[0, 0.002], [0.17, 0.002], [0.19, 0.012], [0.25, 0.13], [0.32, 0.27], [0.345, 0.3], [0.335, 0.31], [0.305, 0.27], [0.235, 0.14], [0.17, 0.04], [0, 0.035]], 60).map(q => new THREE.Vector2(...q)), 72), 0.006, 6, 2); del(b, o, ler);
    const sten = yta('o8-malsten', { farg: '#857a68', korn: 1.7, flack: 0.4, djup: 1.3 }), m = ojamn(new THREE.SphereGeometry(1, 48, 32), 0.05, 3, 5), p = m.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = p.getY(i); if (y > 0) y = Math.min(y, 0.45 + 0.5 * (x * x)); p.setXYZ(i, x * 0.24, (y + 0.85) * 0.06, z * 0.135); } m.computeVertexNormals(); del(fig, m, sten, 0.27, 0, 0.24).rotation.y = 0.25; // malsten och löpare
    const l = ojamn(new THREE.SphereGeometry(1, 32, 20), 0.05, 4, 9); l.scale(0.05, 0.042, 0.125); del(fig, l, sten, 0.3, 0.128, 0.24).rotation.set(0, 0.35, 0);
    const kv = new Samling(), st = new Samling(), korn = (x, y, z, i, s = 1) => kv.lagg(new THREE.SphereGeometry(1, 8, 6), [x, y, z], [slump(i) * 0.5, slump(i + 70) * TV, slump(i + 30) * 0.5], [0.015 * s, 0.0075 * s, 0.008 * s]);
    for (let i = 0; i < 260; i++) { const a = slump(i) * TV, r = Math.sqrt(slump(i + 300)) * 0.235; korn(-0.14 + Math.cos(a) * r, 0.135 + 0.055 * (1 - (r / 0.235) ** 2) + slump(i + 600) * 0.008, -0.1 + Math.sin(a) * r, i, 1.25); } for (let i = 0; i < 26; i++) korn(0.27 + (slump(i) - 0.5) * 0.3, 0.092, 0.24 + (slump(i + 90) - 0.5) * 0.15, i);
    del(fig, new THREE.CircleGeometry(0.245, 40).rotateX(-Math.PI / 2), yta('o8-riskorn', { farg: '#9b7a45', korn: 1.6, flack: 0.4 }), -0.14, 0.142, -0.1);
    for (let j = 0; j < 4; j++) { const s = V(-0.44 + j * 0.045, 0.014 + j * 0.008, 0.2 + j * 0.05), e = V(0.0 + j * 0.03, 0.02 + j * 0.012, 0.38 + (j % 2) * 0.05), P = t => s.clone().lerp(e, t).add(V(0, 0.03 * Math.sin(t * Math.PI), 0)); st.ror([0, 0.35, 0.7, 1].map(t => P(t).toArray()), 0.0045, 20); for (let k = 0; k < 10; k++) { const t0 = 0.5 + k * 0.05, a = P(Math.min(1, t0)), v = (k % 2 ? 1 : -1) * 0.55, d = V(Math.cos(v) * 0.11, 0.012, Math.sin(v) * 0.11 + 0.02), z = a.clone().add(d); st.stav(a.toArray(), z.toArray(), 0.0018, 0.0014, 5); for (let q = 1; q < 6; q++) { const w = a.clone().addScaledVector(d, q / 5); kv.lagg(new THREE.SphereGeometry(1, 8, 6), [w.x, w.y + 0.004, w.z + (q % 2 ? 0.006 : -0.006)], [0, -v, 0], [0.0145, 0.0072, 0.0075]); } } } // grenade vippor
    kv.klar(fig, yta('o8-riskorn', { farg: '#9b7a45', korn: 1.6, flack: 0.4 })); st.klar(fig, yta('o8-halm', { farg: '#8d8248', korn: 0.5, flack: 0.3 }));
  },

  // Cai Luns papper: formar av vävt tyg spänt i en bamburam, där arket torkar kvar, ett kar med massa, klubba, bark och en bit fisknät
  'paper-sheets'(fig) {
    const bam = yta('o8-bambu', { farg: '#98814f', korn: 0.5, flack: 0.35, glans: 25 }), vav = yta('o8-vav', { farg: '#a08a60', korn: 0.4, flack: 0.2, sidor: TVA, rita: (c, N) => { c.lineWidth = N * 0.012; for (let i = 0; i < 32; i++) { c.strokeStyle = i % 2 ? '#5c5c5c' : '#a6a6a6'; c.beginPath(); c.moveTo(0, i * N / 32); c.lineTo(N, i * N / 32); c.moveTo(i * N / 32, 0); c.lineTo(i * N / 32, N); c.stroke(); } } }), papp = yta('o8-papper', { farg: '#bdb08c', korn: 1.5, flack: 0.4, sidor: TVA, N: 512, mala: (c, N) => { for (let i = 0; i < 300; i++) { const x = slump(i) * N, y = slump(i + 400) * N, v = slump(i + 800) * TV; c.strokeStyle = i % 2 ? 'rgba(110,88,55,0.45)' : 'rgba(222,212,182,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(v) * 14, y + Math.sin(v) * 14, x + Math.cos(v + 0.7) * 26, y + Math.sin(v + 0.7) * 26); c.stroke(); } } });
    const form = (x, y, z, rot, ark) => { const g = grupp(fig, x, y, z); g.rotation.set(...rot); const r = new Samling(), B = 0.21, H = 0.27; for (const s of [-1, 1]) { r.stav([-B - 0.035, s * H, 0], [B + 0.035, s * H, 0], 0.013, 0.012, 12).stav([s * B, -H - 0.035, 0.012], [s * B, H + 0.035, 0.012], 0.013, 0.012, 12); for (const t of [-0.45, 0.1, 0.6]) r.ring(0.013, 0.0026, [s * B, t * H, 0.012], RX, 14).ring(0.013, 0.0026, [t * B, s * H, 0], [0, Math.PI / 2, 0], 14); } r.klar(g, bam);
      const l = new Samling(); for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < 4; i++) l.lagg(new THREE.TorusGeometry(0.021, 0.0032, 5, 16), [a * B, b * H, 0.006], [Math.PI / 2 * (i % 2) + 0.4, 0.7 * (i - 1.5), 0]); l.klar(g, yta('o8-snore', { farg: '#75603c', korn: 0.7 })); del(g, new THREE.PlaneGeometry(B * 2, H * 2), vav, 0, 0, 0.004);
      if (ark) { const k = []; for (let i = 0; i < 80; i++) { const v = i / 80 * TV, c = Math.cos(v), s = Math.sin(v), e = 0.28, j = 1 + 0.02 * Math.sin(i * 2.3) + 0.018 * Math.sin(i * 5.1); k.push([Math.sign(c) * Math.abs(c) ** e * B * 0.87 * j, Math.sign(s) * Math.abs(s) ** e * H * 0.88 * j]); } rundskiva(g, k, papp, 0.003, 0.002, 1.6).position.z = 0.009; } };
    form(-0.27, 0.31, -0.18, [-0.2, 0.14, 0], true); form(0.26, 0.31, -0.24, [-0.2, -0.12, 0], true); const st = new Samling(); for (const x of [-0.45, -0.1, 0.1, 0.44]) st.stav([x, 0, -0.42], [x, 0.4, -0.3], 0.012, 0.011, 10); st.klar(fig, bam); // stöden bakom
    const kar = new Samling().svarv([[0, 0], [0.19, 0], [0.225, 0.05], [0.24, 0.16], [0.25, 0.175], [0.235, 0.18], [0.222, 0.16], [0.21, 0.08]], [-0.12, 0, 0.2], [0, 0, 0], 48); kar.klar(fig, yta('o8-kar', { farg: '#6d5a48', korn: 0.8, flack: 0.45, glans: 14, sidor: TVA })); const mas = ojamn(new THREE.CircleGeometry(0.222, 48).rotateX(-Math.PI / 2), 0.004, 14, 3); del(fig, mas, yta('o8-massa', { farg: '#a99a76', korn: 1.7, flack: 0.45, glans: 50 }), -0.12, 0.145, 0.2);
    const kl = new Samling().svarv([[0, -0.1], [0.04, -0.095], [0.045, -0.02], [0.034, 0.06], [0.017, 0.09], [0.015, 0.25], [0.019, 0.27], [0, 0.275]], [0.3, 0.046, 0.12], [0, 0.35, Math.PI / 2 + 0.02], 20); kl.klar(fig, tra('o8-klubba', '#6d4b30')); const ba = new Samling(); for (let i = 0; i < 7; i++) { const x = 0.2 + i * 0.02, z = 0.27 + (i % 3) * 0.02; ba.ror([[x - 0.02, 0.012 + i * 0.004, z - 0.03], [x + 0.06, 0.028 + i * 0.006, z + 0.01], [x + 0.17, 0.012, z + 0.04 + i * 0.006]], 0.011, 16); } ba.klar(fig, yta('o8-bark', { farg: '#5c4630', korn: 1.3, flack: 0.5 })); // klubban och barken
    const na = new Samling(), P = (u, w) => [0.12 + u * 0.24, 0.008 + 0.02 * Math.abs(Math.sin(u * 5 + w * 4)), 0.38 + w * 0.13]; for (let i = 0; i <= 7; i++) { na.ror([0, 0.25, 0.5, 0.75, 1].map(w => P(i / 7, w)), 0.0032, 14); if (i < 5) na.ror([0, 0.25, 0.5, 0.75, 1].map(u => P(u, i / 4)), 0.0032, 18); } na.klar(fig, yta('o8-snore', { farg: '#75603c', korn: 0.7 }));
  },

  // Sötmalört: buskig planta med fjäderlika blad och mycket små gröngula blomkorgar, bredvid en stor vattenkruka som i provet 1971
  'wormwood-sprig'(fig) {
    const st = new Samling(), bl = new Samling(), fl = new Samling(), grenar = [];
    /** Platt fjäderlikt blad längs riktningen d: flikar som själva är flikiga. */
    const blad = (a, d, l, i) => { const t = d.clone().normalize(), s = V(-t.z, 0.25 * (slump(i) - 0.5), t.x).normalize(), pos = [], tri = (p, q, r) => pos.push(...p.toArray(), ...q.toArray(), ...r.toArray()), P = (u, w) => a.clone().addScaledVector(t, u * l).addScaledVector(s, w * l).add(V(0, -0.35 * u * u * l, 0)); tri(P(0, -0.014), P(0, 0.014), P(1, 0)); for (let k = 0; k < 6; k++) for (const e of [-1, 1]) { const u = 0.16 + k * 0.13, w = 0.36 * Math.sin((u * 0.86 + 0.14) * Math.PI) + 0.05; tri(P(u - 0.022, 0), P(u + 0.03, 0), P(u + 0.14, e * w)); for (const f of [0.4, 0.7]) { tri(P(u + 0.14 * f - 0.02, e * w * f), P(u + 0.14 * f + 0.02, e * w * f), P(u + 0.14 * f + 0.13, e * w * (f + 0.12))); tri(P(u + 0.14 * f - 0.02, e * w * f), P(u + 0.14 * f + 0.02, e * w * f), P(u + 0.14 * f - 0.06, e * w * (f + 0.3))); } }
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.computeVertexNormals(); o.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: pos.length / 3 }, (_, j) => [slump(i) + (j % 3) * 0.02, slump(i + 3)]).flat(), 2)); bl.lagg(o); };
    const X = 0.2, stam = t => V(X + 0.03 * Math.sin(t * 3), t * 1.02, 0.02 * Math.sin(t * 5)); st.ror([0, 0.25, 0.5, 0.75, 1].map(t => stam(t).toArray()), 0.011, 30); for (let i = 0; i < 30; i++) { const t = 0.1 + i / 30 * 0.86, v = i * 2.4 + slump(i) * 0.6, l = 0.33 * (1 - t * 0.62) * (0.8 + slump(i + 50) * 0.4) * Math.min(1, 0.55 + t * 1.6), a = stam(t); grenar.push([a, a.clone().add(V(Math.cos(v) * l * 0.55, l * 0.35, Math.sin(v) * l * 0.55)), a.clone().add(V(Math.cos(v) * l, l * 0.85, Math.sin(v) * l)), t]); }
    let n = 0; for (const [a, b, c, t] of grenar) { st.ror([a, b, c].map(q => q.toArray()), 0.0042, 10); const k = new THREE.QuadraticBezierCurve3(a, b, c); for (const u of [0.25, 0.45, 0.65, 0.85, 1]) { const q = k.getPoint(u), d = k.getTangent(u); n++; if (t < 0.55 || u < 0.5) blad(q, V(d.x + (slump(n) - 0.5) * 1.6, 0.12, d.z + (slump(n + 60) - 0.5) * 1.6), 0.15 * (1 - t * 0.55), n); if (t > 0.42) for (let m = 0; m < 8; m++) { const w = V((slump(n * 7 + m) - 0.5) * 0.09, (slump(n * 5 + m) - 0.35) * 0.07, (slump(n * 3 + m) - 0.5) * 0.09), e = q.clone().add(w); st.stav(q.toArray(), e.toArray(), 0.0013, 0.0011, 4); fl.lagg(new THREE.SphereGeometry(0.0055, 6, 5), e.toArray()); } } }
    st.klar(fig, yta('o8-malortstam', { farg: '#6b5136', korn: 0.6, flack: 0.3 })); bl.klar(fig, yta('o8-malortblad', { farg: '#5d7a38', korn: 0.4, flack: 0.35, sidor: TVA })); fl.klar(fig, yta('o8-malortblom', { farg: '#a39a45', korn: 0.4 })); const j = ojamn(new THREE.SphereGeometry(1, 40, 20, 0, TV, 0, Math.PI / 2), 0.05, 5, 4); j.scale(0.15, 0.03, 0.13); del(fig, j, yta('o8-jord', { farg: '#5b4532', korn: 1.8, flack: 0.5 }), X, 0, 0);
    const kr = new Samling().svarv(mjukt([[0, 0], [0.13, 0], [0.15, 0.02], [0.215, 0.19], [0.235, 0.32], [0.21, 0.42], [0.205, 0.44], [0.225, 0.455], [0.22, 0.475], [0.195, 0.47], [0.19, 0.42], [0.2, 0.36]], 70), [-0.24, 0, 0.06], [0, 0, 0], 56); kr.klar(fig, yta('o8-vattenkruka', { farg: '#5d4432', korn: 0.7, flack: 0.5, glans: 40, sidor: TVA })); del(fig, new THREE.CircleGeometry(0.2, 40).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x4b4a38, shininess: 90, specular: 0x777766 }), -0.24, 0.39, 0.06);
  },

  // En bit av nätet från Antrea: tvinnat videbast med knut i varje maskkors, platta flöten av tallbark med hål i änden, och surrade stenar
  'fishing-net'(fig) {
    const t = new Samling(); t.stav([-0.52, 0.92, -0.08], [0.52, 0.94, -0.08], 0.019, 0.016, 12); for (const s of [-1, 1]) t.stav([s * 0.47, 0, -0.16], [s * 0.45, 0.98, -0.065], 0.02, 0.015, 12).stav([s * 0.45, 0.85, -0.075], [s * 0.505, 0.99, -0.07], 0.012, 0.009, 10).stav([s * 0.43, 0, 0.02], [s * 0.45, 0.7, -0.08], 0.015, 0.012, 10); t.klar(fig, yta('o8-stang', { farg: '#6f573d', korn: 1, flack: 0.45, adring: 0.4 })); // torkställningen
    const NX = 13, NY = 11, P = (i, j) => { const u = i / NX, v = j / NY, f = Math.sin(u * 13) * 0.045 * v + Math.sin(u * 5 + 1) * 0.03 * v, bot = Math.max(0, v - 0.86) / 0.14; return V((u - 0.5) * (0.88 - 0.05 * Math.sin(v * Math.PI)), 0.905 - v * 0.87 + bot * 0.0, -0.06 + f + 0.1 * v * v + 0.06 * bot).toArray(); }, n = new Samling(), k = new Samling();
    for (let j = 0; j < NY; j++) for (let i = 0; i <= NX; i++) { const x = i + (j % 2) * 0.5; if (x > NX) continue; for (const e of [-0.5, 0.5]) if (x + e >= 0 && x + e <= NX) n.stav(P(x, j), P(x + e, j + 1), 0.0034, 0.0034, 5); k.lagg(new THREE.SphereGeometry(0.0085, 7, 5), P(x, j), [0, 0, i], [1.2, 0.8, 1]); }
    for (const j of [0, NY]) { const l = []; for (let i = 0; i <= NX; i++) l.push(P(i, j)); n.ror(l, 0.006, 60); } const bast = yta('o8-bast', { farg: '#7c6340', korn: 0.9, flack: 0.35 });
    const bark = yta('o8-tallbark', { farg: '#7b4e35', korn: 1.9, flack: 0.6, djup: 1.5, adring: 0.5 }); for (let f = 0; f < 5; f++) { const q = P(1.3 + f * 2.6, 0), ko = [], L = 0.27 + slump(f) * 0.05, B = 0.042; for (let i = 0; i < 40; i++) { const v = i / 40 * TV, c = Math.cos(v), s = Math.sin(v); ko.push([Math.sign(c) * Math.abs(c) ** 0.7 * B * (1 + 0.1 * Math.sin(i * 1.9 + f)), -L / 2 + 0.03 + Math.sign(s) * Math.abs(s) ** 0.75 * L / 2 * (1 + 0.03 * Math.sin(i * 2.7 + f))]); } const m = rundskiva(fig, ko, bark, 0.016, 0.006, 2.4); m.position.set(q[0], q[1] - 0.05, q[2] + 0.045); m.rotation.set(-0.05, slump(f + 4) * 0.4 - 0.2, (slump(f + 8) - 0.5) * 0.25); del(fig, new THREE.SphereGeometry(0.009, 10, 8), yta('o8-hal', { farg: '#1d1813', korn: 0.4 }), q[0], q[1] - 0.045, q[2] + 0.058).scale.z = 0.3; n.ror([[q[0], q[1], q[2]], [q[0] + 0.012, q[1] + 0.01, q[2] + 0.05], [q[0], q[1] - 0.045, q[2] + 0.062]], 0.0045, 12); }
    const sten = yta('o8-flodsten', { farg: '#7f7a70', korn: 1.3, flack: 0.45 }); for (let i = 0; i < 9; i++) { const q = P(0.4 + i * 1.52, NY), r = 0.043 + slump(i) * 0.013, o = ojamn(new THREE.SphereGeometry(r, 24, 16), 0.007, 28, i); o.scale(1.15, 0.8, 0.95); const y = r * 0.78, z = q[2] + 0.04 + slump(i + 3) * 0.05; del(fig, o, sten, q[0], y, z).rotation.y = i; for (const v of [0.2, 1.7]) n.lagg(new THREE.TorusGeometry(r * 1.06, 0.0045, 5, 26).scale(1, 0.84, 1), [q[0], y, z], [0, v + i, 0]); n.stav([q[0], y + r * 0.8, z], q, 0.0045, 0.0045, 5); } n.klar(fig, bast); k.klar(fig, bast);
  },
};
