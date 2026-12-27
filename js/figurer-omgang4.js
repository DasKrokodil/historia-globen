// Provläget 3D-figurer (#4906): fjärde omgången äldre figurer: skrifter, hjul, urverk, maskiner och andra föremål. Regler som i
// js/figurer-verk.js: +y upp, +z fram, marken i y = 0, bredden ungefär 1, ingen sockel, illustrationer och inga rekonstruktioner. Skrivtecken är
// bara streck. Kännetecknen, källorna och det som är antaget: docs/beslut/2026-12-25-figurer-fjarde-omgangen.md.
import { THREE } from './globe.js';
import { yta } from './figurer-yta.js';
import { brus } from './jordens-skulptur.js';
import { TVA, UPP, V, TV, del, grupp, ojamn, tavla } from './figurer-omgang3.js';
import { Bygge, PUTS, KVADER, TEGEL, PLAT, TRA } from './figurer-murverk.js';

/** Samlar många små delar med samma yta i ett enda nät, så att figuren går fort att rita. */
export class Samling {
  pos = []; norm = []; uv = [];
  lagg(geo, pos = [0, 0, 0], rot = [0, 0, 0], skala = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, v = V(0, 0, 0);
    const q = rot.isQuaternion ? rot : new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
    const m = new THREE.Matrix4().compose(V(...pos), q, V(...skala)), nm = new THREE.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      this.pos.push(...v.fromBufferAttribute(p, i).applyMatrix4(m).toArray());
      this.norm.push(...v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray());
      this.uv.push(u.getX(i), u.getY(i));
    }
    return this;
  }
  lada(b, h, d, x, y, z, rot) { return this.lagg(new THREE.BoxGeometry(b, h, d), [x, y, z], rot); }
  stav(a, b, r, r2 = r, n = 8) {
    const d = V(...b).sub(V(...a)), l = d.length();
    return this.lagg(new THREE.CylinderGeometry(r2, r, l, n), V(...a).addScaledVector(d, 0.5).toArray(), new THREE.Quaternion().setFromUnitVectors(UPP, d.normalize()));
  }
  ring(R, r, pos, rot, n = 40, varv = TV) { return this.lagg(new THREE.TorusGeometry(R, r, 8, n, varv), pos, rot); }
  ror(punkter, r, n = 30) { return this.lagg(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter.map(p => V(...p))), n, r, 7)); }
  svarv(profil, pos, rot, n = 28) { return this.lagg(new THREE.LatheGeometry(profil.map(p => new THREE.Vector2(...p)), n), pos, rot); }
  klar(fig, mat) {
    const g = new THREE.BufferGeometry();
    for (const [namn, v, k] of [['position', this.pos, 3], ['normal', this.norm, 3], ['uv', this.uv, 2]]) g.setAttribute(namn, new THREE.Float32BufferAttribute(v, k));
    return del(fig, g, mat);
  }
}
/** Kugghjul i xy-planet med mitten i origo: tandad ring, ekrar och nav. */
function kugghjul(s, r, n, t, pos, rot, ekrar = 4) {
  const form = new THREE.Shape(), hal = new THREE.Path(), g = grupp(new THREE.Group(), ...pos); g.rotation.set(...rot); const q = g.quaternion;
  for (let k = 0; k < n; k++) for (const [d, rr] of [[0, r * 0.94], [0.3, r * 0.94], [0.42, r], [0.7, r], [0.82, r * 0.94]]) { const v = (k + d) * TV / n; form[k || d ? 'lineTo' : 'moveTo'](Math.cos(v) * rr, Math.sin(v) * rr); }
  hal.absarc(0, 0, r * 0.8, 0, TV, true); form.holes.push(hal);
  s.lagg(new THREE.ExtrudeGeometry(form, { depth: t, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -t / 2), pos, q);
  for (let k = 0; k < ekrar / 2; k++) s.lagg(new THREE.BoxGeometry(r * 1.68, r * 0.09, t * 0.8).rotateZ(k * TV / ekrar), pos, q);
  s.lagg(new THREE.CylinderGeometry(r * 0.13, r * 0.13, t * 2.4, 16).rotateX(Math.PI / 2), pos, q);
}
/** Ekerhjul som rullar längs x, med mitten i pos. */
function ekerhjul(ring, eker, r, tjock, n, [x, y, z], navl) {
  ring.ring(r - tjock, tjock, [x, y, z], [0, 0, 0], 56);
  eker.ring(r - tjock * 2.1, tjock * 0.62, [x, y, z], [0, 0, 0], 56);
  for (let k = 0; k < n; k++) { const v = k * TV / n, s = k % 2 ? 1 : -1; eker.stav([x + Math.cos(v) * 0.018, y + Math.sin(v) * 0.018, z + s * navl * 0.35], [x + Math.cos(v) * (r - tjock * 2), y + Math.sin(v) * (r - tjock * 2), z], 0.0032, 0.0032, 5); }
  eker.stav([x, y, z - navl / 2], [x, y, z + navl / 2], 0.022, 0.022, 14);
}
export const smide = (namn = 'o4-smide') => yta(namn, { farg: '#45403a', korn: 1, flack: 0.4, glans: 18 });
export const massing = () => yta('o4-massing', { farg: '#9a7c42', korn: 0.4, flack: 0.3, glans: 45 });
const jarn = () => yta('o4-jarn', { farg: '#5b5a57', korn: 0.8, flack: 0.35, glans: 28 });
export const tra = (namn, farg) => yta(namn, { farg, korn: 0.6, adring: 1.3, flack: 0.32 });
const rep = () => yta('o4-rep', { farg: '#85714e', korn: 0.8, flack: 0.3, rita: (c, N) => { c.strokeStyle = '#4c4c4c'; c.lineWidth = N * 0.05; for (let i = -2; i < 12; i++) { c.beginPath(); c.moveTo(0, i * N / 8); c.lineTo(N, (i + 1.6) * N / 8); c.stroke(); } } });

export const omgang4 = {
  // Rosettastenen: ett brottstycke av mörkgrå granodiorit med tre band skrift och en rosa åder uppe till vänster
  'rosetta-slab'(fig) {
    const kontur = [[-0.325, 0.02], [-0.29, 0], [0.13, 0], [0.22, 0.035], [0.285, 0.115], [0.325, 0.2], [0.337, 0.42], [0.332, 0.67], [0.3, 0.735], [0.235, 0.775], [0.17, 0.85], [0.085, 0.905], [0.02, 0.975], [-0.05, 1], [-0.13, 0.965], [-0.19, 0.9], [-0.265, 0.865], [-0.32, 0.78], [-0.337, 0.6], [-0.334, 0.3]];
    const rita = (c, N) => {
      const slump = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); }, X = x => (x + 0.34) / 0.68 * N, Y = y => (1 - y) * N;
      c.lineCap = 'butt'; c.strokeStyle = '#3a3a3a';
      const rad = (y, h, x0, x1, w, tecken, i) => { for (let x = x0, k = 0; x < x1; k++) { const b = w * (0.6 + slump(i * 91 + k)); if (x + b < x1) tecken(x, y, b * 0.72, h, slump(i * 37 + k * 3)); x += b; } };
      const drag = (...p) => { c.beginPath(); p.forEach(([x, y], k) => c[k ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.stroke(); };
      c.lineWidth = N * 0.0021;
      for (let i = 0; i < 14; i++) rad(0.925 - i * 0.0155, 0.011, -0.3, 0.3, 0.017, (x, y, b, h, s) => { if (s < 0.35) drag([x, y], [x + b, y], [x + b, y + h], [x, y + h], [x, y]); else if (s < 0.7) drag([x, y + h], [x + b * 0.5, y], [x + b, y + h]); else { drag([x, y + h * 0.3], [x + b, y + h * 0.3]); drag([x + b * 0.4, y], [x + b * 0.4, y + h]); } }, i);
      c.lineWidth = N * 0.0019;
      for (let i = 0; i < 32; i++) rad(0.688 - i * 0.0088, 0.006, -0.315, 0.315, 0.017, (x, y, b, h, s) => drag([x, y + h * s], [x + b * 0.5, y + h * (1 - s)], [x + b, y + h * 0.5]), i + 40);
      c.lineWidth = N * 0.0016;
      for (let i = 0; i < 54; i++) rad(0.392 - i * 0.0068, 0.0045, -0.315, 0.315, 0.0085, (x, y, b, h, s) => { drag([x, y], [x, y + h]); drag([x, y + h * s], [x + b, y + h * (1 - s)]); }, i + 90);
    };
    const mala = (c, N) => { c.strokeStyle = 'rgba(168,120,108,.75)'; c.lineWidth = N * 0.013; c.beginPath(); c.moveTo(0, N * 0.27); c.quadraticCurveTo(N * 0.2, N * 0.17, N * 0.46, 0); c.stroke(); for (let i = 0; i < 1500; i++) { const a = Math.sin(i * 12.9) * 43758.5, b = Math.sin(i * 78.2) * 24634.6; c.fillStyle = i % 3 ? 'rgba(150,148,142,.3)' : 'rgba(25,24,23,.4)'; c.fillRect((a - Math.floor(a)) * N, (b - Math.floor(b)) * N, N * 0.002, N * 0.002); } };
    tavla(fig, kontur, yta('o4-rosetta', { farg: '#5a5854', N: 1024, korn: 0.35, djup: 1.5, flack: 0.2, glans: 12, rita, mala }), yta('o4-rosettakant', { farg: '#4d4b48', korn: 1.6, flack: 0.4 }), 0.22, [-0.34, 0, 0.68, 1], 0.014);
  },

  // Gundestrupkitteln: rund silverskål med sju bevarade ytterplåtar (den åttonde saknas) och fem innerplåtar i drivet arbete
  'gundestrup-cauldron'(fig) {
    const byst = skagg => (c, N) => {
      const o = (x, y, a, b, f, v = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x * N, y * N, a * N, b * N, v, 0, 7); c.fill(); }, kurva = (f, w, ...p) => { c.strokeStyle = f; c.lineWidth = w * N; c.beginPath(); c.moveTo(p[0] * N, p[1] * N); c.quadraticCurveTo(...p.slice(2).map(q => q * N)); c.stroke(); };
      c.strokeStyle = '#d0d0d0'; c.lineWidth = N * 0.022; c.strokeRect(N * 0.03, N * 0.03, N * 0.94, N * 0.94);
      for (const s of [-1, 1]) { o(0.5 + s * 0.31, 0.62, 0.09, 0.055, '#b8b8b8', s * 0.5); o(0.5 + s * 0.38, 0.5, 0.035, 0.035, '#bcbcbc'); for (const d of [-0.03, 0.03]) kurva('#b2b2b2', 0.018, 0.5 + s * (0.31 + d), 0.66, 0.5 + s * (0.3 + d), 0.74, 0.5 + s * (0.34 + d), 0.8); }
      o(0.5, 0.92, 0.27, 0.2, '#b4b4b4'); o(0.5, 0.4, 0.19, 0.27, '#8c8c8c'); o(0.5, 0.42, 0.155, 0.22, '#d8d8d8');
      for (let k = 0; k < 13; k++) { const x = 0.35 + k * 0.025; kurva('#5e5e5e', 0.009, x, 0.24, x, 0.17, 0.5 + (x - 0.5) * 0.7, 0.13); if (skagg) kurva('#5a5a5a', 0.01, 0.38 + k * 0.02, 0.53, 0.38 + k * 0.02, 0.62, 0.42 + k * 0.0135, 0.7); }
      if (!skagg) for (const s of [-1, 1]) for (const d of [0, 0.03]) kurva('#c8c8c8', 0.018, 0.5 + s * (0.16 + d), 0.3, 0.5 + s * (0.23 + d), 0.55, 0.5 + s * (0.17 + d), 0.8);
      for (const s of [-1, 1]) { o(0.5 + s * 0.065, 0.37, 0.036, 0.022, '#6a6a6a'); o(0.5 + s * 0.065, 0.37, 0.02, 0.013, '#efefef'); kurva('#ededed', 0.014, 0.5 + s * 0.02, 0.33, 0.5 + s * 0.07, 0.3, 0.5 + s * 0.12, 0.335); }
      kurva('#f4f4f4', 0.03, 0.5, 0.35, 0.5, 0.42, 0.5, 0.46); kurva('#5c5c5c', 0.012, 0.455, 0.515, 0.5, 0.525, 0.545, 0.515); kurva('#dcdcdc', 0.024, 0.38, 0.76, 0.5, 0.83, 0.62, 0.76);
    };
    const inre = fro => (c, N) => { // en gestalt i mitten och djur omkring, bara som mjuka former
      const o = (x, y, a, b, f, v = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x * N, y * N, a * N, b * N, v, 0, 7); c.fill(); }, l = (f, w, p) => { c.strokeStyle = f; c.lineWidth = w * N; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * N, y * N)); c.stroke(); };
      c.strokeStyle = '#d0d0d0'; c.lineWidth = N * 0.02; c.strokeRect(N * 0.02, N * 0.03, N * 0.96, N * 0.94);
      const djur = (x, y, s, r) => { o(x, y, 0.075, 0.075, '#c4c4c4'); o(x + s * 0.08, y - 0.1, 0.032, 0.06, '#c8c8c8', s * 0.4); for (const d of [-0.055, -0.03, 0.03, 0.055]) l('#bcbcbc', 0.012, [[x + d, y + 0.04], [x + d * 1.15, y + 0.21]]); if (r) l('#c0c0c0', 0.01, [[x + s * 0.08, y - 0.14], [x + s * 0.06, y - 0.27], [x + s * 0.1, y - 0.33]]); };
      if (fro) { djur(0.2, 0.32, 1, 0); djur(0.8, 0.32, -1, 0); djur(0.17, 0.72, 1, 1); djur(0.83, 0.72, -1, 1); o(0.5, 0.36, 0.09, 0.2, '#dcdcdc'); o(0.5, 0.82, 0.13, 0.2, '#b4b4b4'); for (const x of [0.37, 0.63]) { c.strokeStyle = '#c8c8c8'; c.lineWidth = N * 0.014; c.beginPath(); c.ellipse(x * N, 0.6 * N, 0.045 * N, 0.1 * N, 0, 0, 7); c.stroke(); for (const v of [0, 1.05, 2.1]) l('#b8b8b8', 0.008, [[x - Math.cos(v) * 0.04, 0.6 - Math.sin(v) * 0.09], [x + Math.cos(v) * 0.04, 0.6 + Math.sin(v) * 0.09]]); } } else { for (const x of [0.14, 0.72, 0.89]) djur(x, 0.5, x < 0.5 ? 1 : -1, x !== 0.72); o(0.46, 0.55, 0.065, 0.2, '#cccccc'); o(0.46, 0.27, 0.042, 0.1, '#e0e0e0'); for (const s of [-1, 1]) { l('#c8c8c8', 0.026, [[0.46 + s * 0.05, 0.42], [0.46 + s * 0.12, 0.55], [0.46 + s * 0.13, 0.36]]); l('#c4c4c4', 0.034, [[0.46, 0.76], [0.46 + s * 0.12, 0.7], [0.46 + s * 0.04, 0.86]]); l('#d4d4d4', 0.012, [[0.46 + s * 0.03, 0.2], [0.46 + s * 0.06, 0.08]]); l('#d4d4d4', 0.012, [[0.46 + s * 0.05, 0.13], [0.46 + s * 0.1, 0.07]]); } }
      const o1 = [0.485, 0.27]; l('#5e5e5e', 0.008, [[o1[0] - 0.01, 0.45], [o1[0] + 0.03, 0.45]]);
    };
    const silver = (namn, rita, N = 512) => yta(namn, { farg: '#97938a', N: rita ? N : 256, korn: 0.5, djup: 1.5, flack: 0.34, glans: 50, rita, sidor: TVA });
    const slat = silver('o4-silver'), R = 0.5, y0 = 0.25, y1 = 0.575;
    del(fig, new THREE.LatheGeometry([[0, 0.004], [0.09, 0], [0.2, 0.022], [0.33, 0.085], [0.43, 0.17], [0.478, 0.25], [0.484, 0.6], [0.474, 0.6], [0.466, 0.25], [0.41, 0.175], [0.31, 0.1], [0.19, 0.045], [0, 0.03]].map(p => new THREE.Vector2(...p)), 72), slat);
    for (let k = 0; k < 7; k++) del(fig, new THREE.CylinderGeometry(R, R * 0.985, y1 - y0, 14, 1, true, Math.PI + (k + 1) * TV / 8 - 0.37, 0.74), silver(k % 7 < 4 ? 'o4-g-man' : 'o4-g-kvinna', byst(k % 7 < 4)), 0, (y0 + y1) / 2, 0);
    for (let k = 0; k < 5; k++) del(fig, new THREE.CylinderGeometry(0.458, 0.452, y1 - y0 + 0.02, 18, 1, true, k * TV / 5 + 2.5, 1.2), silver(k % 2 ? 'o4-g-inne1' : 'o4-g-inne2', inre(k % 2)), 0, (y0 + y1) / 2, 0);
    const kant = new Samling(); for (const [fran, l] of [[0.4, 1.5], [3.4, 1.1]]) kant.lagg(new THREE.TorusGeometry(0.487, 0.017, 10, 40, l).rotateZ(fran).rotateX(Math.PI / 2), [0, 0.606, 0]); // två bitar av kanten är kvar
    kant.klar(fig, slat);
    const guld = new Samling().svarv([[0, 0.026], [0.05, 0.022], [0.1, 0.01], [0.13, 0]], [0, 0.034, 0]).lagg(new THREE.SphereGeometry(0.05, 18, 12), [0, 0.056, 0], [0, 0.6, 0], [1.3, 0.55, 0.8]).lagg(new THREE.SphereGeometry(0.026, 14, 10), [0.062, 0.075, -0.045]);
    guld.klar(fig, yta('o4-forgyllt', { farg: '#a08a55', korn: 0.6, flack: 0.35, glans: 50 }));
  },

  // Khipu från Wari: en huvudsnodd med många snören, lindade i klara färger upptill och med små knutar nedåt
  'knot-cords'(fig) {
    const n = 34, Y = 0.86, huvud = t => [-0.47 + t * 0.94, Y - 0.035 * Math.sin(t * Math.PI), 0.024], slump = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
    const stall = new Samling(); for (const s of [-1, 1]) { stall.stav([s * 0.53, 0, 0.1], [s * 0.525, 0.93, 0], 0.013, 0.011); stall.stav([s * 0.53, 0, -0.16], [s * 0.525, 0.9, 0], 0.013, 0.011); } stall.stav([-0.57, 0.89, 0], [0.57, 0.89, 0], 0.013, 0.012);
    stall.klar(fig, tra('o4-stang', '#6b5338'));
    const snore = ['#b39a72', '#cdbd9b', '#7c5c3c', '#99805a'].map((f, i) => [new Samling(), yta('o4-snore' + i, { farg: f, korn: 0.8, flack: 0.3, rita: (c, N) => { c.strokeStyle = '#585858'; c.lineWidth = N * 0.05; for (let q = -3; q < 24; q++) { c.beginPath(); c.moveTo(0, q * N / 20); c.lineTo(N, (q + 2) * N / 20); c.stroke(); } } })]);
    const band = ['#a03a2c', '#c08a2e', '#2f5874', '#4f6b3c', '#7a3550'].map((f, i) => [new Samling(), yta('o4-lindat' + i, { farg: f, korn: 0.6, flack: 0.2, rita: (c, N) => { c.strokeStyle = '#5c5c5c'; c.lineWidth = N * 0.02; for (let q = 0; q < 16; q++) { c.beginPath(); c.moveTo(0, q * N / 16); c.lineTo(N, (q + 0.3) * N / 16); c.stroke(); } } })]);
    snore[0][0].ror([[-0.53, 0.885, 0.018], [-0.5, 0.865, 0.02], ...[0, 0.2, 0.4, 0.6, 0.8, 1].map(huvud), [0.5, 0.865, 0.02], [0.53, 0.885, 0.018]], 0.013, 60);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, [x, y, z] = huvud(t), l = 0.42 + 0.34 * slump(i), s = snore[i * 7 % 4][0], sv = (slump(i + 50) - 0.5) * 0.03, lut = (slump(i + 90) - 0.5) * 0.05, p = q => [x + sv * Math.sin(q * 5) + lut * q, y - l * q, z + 0.012 + 0.012 * Math.sin(q * 4 + i)];
      s.ror([0, 0.25, 0.5, 0.75, 1].map(p), 0.0052, 16);
      s.lagg(new THREE.TorusGeometry(0.014, 0.0055, 6, 14), [x, y, z], [0, Math.PI / 2, 0]);
      let q = 0.02; for (let k = 0; k < 2 + i % 3; k++) { const d = 0.05 + 0.05 * slump(i * 5 + k); band[(i * 2 + k * 3) % 5][0].stav(p(q), p(q + d), 0.0088); q += d; }
      for (let g = 0; g < 3; g++) for (let k = 0; k < 1 + Math.floor(slump(i * 11 + g) * 4); k++) s.lagg(new THREE.SphereGeometry(0.0098, 8, 6), p(0.46 + g * 0.19 + k * 0.026), [0, 0, 0.5], [1, 0.8, 1]);
      if (i % 5 === 2) snore[(i + 1) % 4][0].ror([p(0.36), [p(0.4)[0] + 0.012, p(0.42)[1], z + 0.03], [p(0.7)[0] + 0.014, p(0.72)[1], z + 0.028]], 0.004, 12); // ett snöre som sitter på ett annat
    }
    for (const [s, m] of [...snore, ...band]) s.klar(fig, m);
  },

  // Uret i Salisbury: smidd järnram med kilade tappar, två trätrummor, kugghjul, våg och två stenvikter, ingen urtavla
  'iron-clockwork'(fig) {
    const X = 0.45, Z = 0.36, H = 0.87, ram = new Samling(), hjul = new Samling(), kil = new Samling();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      ram.lada(0.036, H, 0.036, sx * X, H / 2, sz * Z); ram.lada(0.058, 0.02, 0.058, sx * X, 0.01, sz * Z); ram.lagg(new THREE.ConeGeometry(0.026, 0.06, 4), [sx * X, H + 0.03, sz * Z], [0, Math.PI / 4, 0]);
      for (const y of [0.12, 0.8]) { ram.lada(0.05, 0.022, 0.016, sx * (X + 0.03), y, sz * Z); kil.lada(0.009, 0.06, 0.022, sx * (X + 0.034), y, sz * Z, [0, 0, 0.12]); ram.lada(0.016, 0.022, 0.05, sx * X, y, sz * (Z + 0.03)); kil.lada(0.022, 0.06, 0.009, sx * X, y, sz * (Z + 0.034), [0.12, 0, 0]); }
    }
    for (const y of [0.12, 0.8]) { for (const s of [-1, 1]) { ram.lada(2 * X, 0.034, 0.018, 0, y, s * Z); ram.lada(0.018, 0.034, 2 * Z, s * X, y, 0); } }
    for (const s of [-1, 1]) ram.lada(2 * X, 0.028, 0.018, 0, 0.46, s * Z);
    for (const x of [-0.05, 0.05]) for (const s of [-1, 1]) ram.lada(0.022, 0.68, 0.016, x, 0.46, s * Z); // stolpar mellan de två verken
    const tr = new Samling(), lina = new Samling(), sten = new Samling();
    for (const s of [-1, 1]) {
      const x = s * 0.235;
      tr.stav([x, 0.46, -0.2], [x, 0.46, 0.16], 0.085, 0.085, 24); kugghjul(hjul, 0.185, 44, 0.02, [x, 0.46, 0.2], [0, 0, 0]);
      hjul.stav([x, 0.46, -Z - 0.05], [x, 0.46, Z + 0.03], 0.013);
      for (let k = 0; k < 11; k++) lina.ring(0.091, 0.009, [x, 0.46, -0.17 + k * 0.03], [0, 0, 0], 24);
      lina.stav([x - s * 0.091, 0.46, 0.04], [x - s * 0.091, 0.16, 0.04], 0.009);
      sten.lagg(ojamn(new THREE.CylinderGeometry(0.062, 0.075, 0.15, 18, 5), 0.006, 16, 3), [x - s * 0.091, 0.075, 0.04]); hjul.ring(0.02, 0.006, [x - s * 0.091, 0.165, 0.04], [0, 0, 0], 16);
      hjul.ring(0.17, 0.011, [s * (X + 0.09), 0.46, 0], [0, Math.PI / 2, 0], 40); // veven, som en ratt i var ände
      for (let k = 0; k < 2; k++) hjul.lagg(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 7).rotateX(k * Math.PI / 2), [s * (X + 0.09), 0.46, 0]);
      hjul.stav([x, 0.46, 0], [s * (X + 0.1), 0.46, 0], 0.012);
    }
    kugghjul(hjul, 0.105, 30, 0.018, [-0.235, 0.71, 0.13], [0, 0, 0]); kugghjul(hjul, 0.12, 36, 0.018, [0.235, 0.7, 0.24], [0, 0, 0]); hjul.stav([0.235, 0.7, -Z], [0.235, 0.7, Z], 0.009); hjul.stav([-0.235, 0.71, -Z], [-0.235, 0.71, Z], 0.009);
    hjul.stav([-0.235, 0.6, 0.27], [-0.235, 1.02, 0.27], 0.01); hjul.lada(0.44, 0.014, 0.02, -0.235, 1.0, 0.27); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) hjul.lada(0.005, 0.012, 0.024, -0.235 + s * (0.09 + k * 0.022), 1.012, 0.27); // vågen
    for (const s of [-1, 1]) { hjul.stav([-0.235 + s * 0.17, 1, 0.27], [-0.235 + s * 0.17, 0.95, 0.27], 0.003); sten.stav([-0.235 + s * 0.17, 0.905, 0.27], [-0.235 + s * 0.17, 0.95, 0.27], 0.02, 0.014, 12); }
    ram.lada(0.02, 0.3, 0.02, -0.235, 0.95, 0.1); ram.lada(0.02, 0.018, 0.18, -0.235, 1.09, 0.18); lina.stav([-0.235, 1.085, 0.27], [-0.235, 1.02, 0.27], 0.004);
    for (const s of [-1, 1]) hjul.lada(0.11, 0.075, 0.006, 0.235 + s * 0.08, 0.98, 0.05, [0.3, 0, 0]); hjul.stav([0.235, 0.98, -0.12], [0.235, 0.98, 0.16], 0.008); ram.lada(0.02, 0.2, 0.02, 0.235, 0.9, -0.1); ram.lada(0.02, 0.2, 0.02, 0.235, 0.9, 0.14); ram.lada(0.018, 0.02, 2 * Z, 0.235, 0.8, 0); ram.lada(0.018, 0.02, 2 * Z, -0.235, 0.8, 0); // luftbromsen
    ram.klar(fig, smide()); hjul.klar(fig, jarn()); kil.klar(fig, jarn()); tr.klar(fig, tra('o4-trumma', '#7a5d3c')); lina.klar(fig, rep()); sten.klar(fig, yta('o4-vikt', { farg: '#8b877c', korn: 1.4, flack: 0.4 }));
  },

  // Benz motorvagn nr 1: tre ekerhjul, öppen rörram, bänk, liggande motor med vågrätt svänghjul baktill och rem till en mellanaxel
  'motor-wagon'(fig) {
    const gummi = new Samling(), stal = new Samling(), ror = new Samling(), tr = new Samling(), lader = new Samling(), gjut = new Samling(), mas = new Samling(), rem = new Samling();
    const bx = -0.25, fx = 0.36, r = 0.235, rf = 0.15, bz = 0.235;
    for (const s of [-1, 1]) ekerhjul(gummi, stal, r, 0.011, 40, [bx, r, s * bz], 0.07);
    ekerhjul(gummi, stal, rf, 0.0095, 28, [fx, rf, 0], 0.05); stal.stav([bx, r, -bz], [bx, r, bz], 0.011);
    for (const s of [-1, 1]) { // ramen av rör
      ror.ror([[-0.47, 0.2, s * 0.12], [-0.25, 0.2, s * 0.135], [-0.02, 0.2, s * 0.13], [0.14, 0.215, s * 0.09], [0.25, 0.33, s * 0.03], [0.33, 0.4, 0]], 0.0115, 40);
      ror.stav([fx, rf, s * 0.03], [fx - 0.022, 0.4, s * 0.02], 0.0075); ror.stav([bx, r, s * 0.14], [bx, 0.2, s * 0.135], 0.012);
      for (let k = 0; k < 4; k++) stal.ring(0.05 + k * 0.004, 0.0035, [bx + 0.08, 0.27 + k * 0.007, s * 0.13], [0, 0, 0], 20, Math.PI); // fjädrar under bänken
    }
    for (const x of [-0.46, -0.02]) ror.stav([x, 0.2, -0.13], [x, 0.2, 0.13], 0.011);
    ror.stav([fx - 0.022, 0.38, 0], [fx - 0.03, 0.47, 0], 0.012); ror.stav([fx - 0.03, 0.4, 0], [0.14, 0.4, 0], 0.006); ror.stav([0.13, 0.215, 0], [0.13, 0.52, 0], 0.009); mas.stav([0.13, 0.52, 0], [0.05, 0.525, 0.03], 0.0075); tr.stav([0.05, 0.525, 0.03], [0.05, 0.57, 0.03], 0.012, 0.01, 12); // styrveven
    ror.stav([0.02, 0.2, 0.17], [-0.03, 0.5, 0.18], 0.0075); tr.stav([-0.03, 0.5, 0.18], [-0.038, 0.55, 0.18], 0.011, 0.011, 12); // bromsspaken
    for (let k = 0; k < 7; k++) tr.lada(0.026, 0.012, 0.25, 0.0 + k * 0.031, 0.221, 0); // golvet av ribbor
    tr.lada(0.2, 0.02, 0.36, -0.12, 0.335, 0); for (let k = 0; k < 4; k++) lader.lagg(new THREE.SphereGeometry(0.1, 16, 12), [-0.12, 0.355, -0.129 + k * 0.086], [0, 0, 0], [0.98, 0.32, 0.45]);
    for (let k = 0; k < 4; k++) lader.lagg(new THREE.SphereGeometry(0.08, 16, 12), [-0.222, 0.465, -0.129 + k * 0.086], [0, 0, 0.12], [0.26, 0.95, 0.56]); for (const s of [-1, 1]) { ror.ror([[-0.21, 0.34, s * 0.175], [-0.235, 0.47, s * 0.18], [-0.2, 0.47, s * 0.185], [-0.06, 0.44, s * 0.185], [-0.03, 0.4, s * 0.18], [-0.035, 0.34, s * 0.175]], 0.0065, 30); }
    ror.stav([-0.245, 0.53, -0.18], [-0.245, 0.53, 0.18], 0.007);
    // motorn: liggande cylinder, vevstång, stående vevaxel, vågrätt svänghjul, förgasare och kylkärl
    gjut.stav([-0.29, 0.255, 0], [-0.4, 0.255, 0], 0.045, 0.045, 22); gjut.stav([-0.285, 0.255, 0], [-0.3, 0.255, 0], 0.056, 0.056, 22); gjut.stav([-0.41, 0.255, 0], [-0.4, 0.255, 0], 0.054, 0.054, 22); stal.stav([-0.4, 0.255, 0], [-0.48, 0.255, 0.02], 0.008);
    stal.stav([-0.48, 0.12, 0], [-0.48, 0.34, 0], 0.013); gjut.ring(0.165, 0.019, [-0.48, 0.165, 0], [Math.PI / 2, 0, 0], 56); for (let k = 0; k < 3; k++) gjut.lagg(new THREE.BoxGeometry(0.32, 0.014, 0.024), [-0.48, 0.165, 0], [0, k * Math.PI / 3, 0]);
    mas.stav([-0.37, 0.3, -0.1], [-0.37, 0.43, -0.1], 0.05, 0.05, 22); mas.svarv([[0.05, 0], [0.03, 0.018], [0.012, 0.022], [0.012, 0.045], [0, 0.045]], [-0.37, 0.43, -0.1]); mas.stav([-0.34, 0.3, 0.09], [-0.34, 0.38, 0.09], 0.036, 0.036, 20); mas.ror([[-0.37, 0.31, -0.06], [-0.35, 0.33, -0.02], [-0.34, 0.3, 0]], 0.007, 14); ror.stav([-0.37, 0.2, -0.1], [-0.37, 0.3, -0.1], 0.01); ror.stav([-0.34, 0.2, 0.09], [-0.34, 0.3, 0.09], 0.009);
    gjut.stav([-0.44, 0.3, 0.105], [-0.44, 0.3, 0.16], 0.05, 0.05, 24); gjut.stav([-0.03, 0.17, 0.105], [-0.03, 0.17, 0.16], 0.075, 0.075, 28); stal.stav([-0.03, 0.17, -0.2], [-0.03, 0.17, 0.2], 0.01); ror.stav([-0.44, 0.2, 0.12], [-0.44, 0.3, 0.12], 0.009);
    for (const s of [-1, 1]) { const d = V(0.41, -0.13, 0).normalize(), nx = -d.y * s, ny = d.x * s, a = [-0.44 + nx * 0.051, 0.3 + ny * 0.051], b = [-0.03 + nx * 0.076, 0.17 + ny * 0.076]; rem.lagg(new THREE.BoxGeometry(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.004, 0.036), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.132], [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]); }
    gummi.klar(fig, yta('o4-gummi', { farg: '#34302b', korn: 0.7, flack: 0.3 })); stal.klar(fig, yta('o4-stal', { farg: '#8a8882', korn: 0.3, flack: 0.25, glans: 45 })); ror.klar(fig, yta('o4-rorlack', { farg: '#2e3531', korn: 0.3, flack: 0.25, glans: 35 }));
    tr.klar(fig, tra('o4-ribba', '#77593a')); lader.klar(fig, yta('o4-lader', { farg: '#4a2f22', korn: 0.8, flack: 0.35, glans: 16 })); gjut.klar(fig, jarn()); mas.klar(fig, massing()); rem.klar(fig, yta('o4-rem', { farg: '#6b4e32', korn: 0.6, flack: 0.3, sidor: TVA }));
  },

  // Watts maskin med separat kondensor: balans på en mur, kolv i kedja, kondensor och luftpump i en kallvattenbalja, pumpstång i andra änden
  'steam-engine'(fig) {
    const b = new Bygge(); b.lada(0.2, 0.62, 0.36, 0, 0, 0, 0x8f5a44, TEGEL); b.lada(0.23, 0.035, 0.39, 0, 0.62, 0, 0xa59c8a, KVADER); b.lada(1.12, 0.02, 0.44, 0, 0, 0, 0x8a8271, KVADER); b.klar(fig);
    const t = new Samling(), j = new Samling(), k = new Samling(), sv = new Samling(), g = grupp(fig, 0, 0.72, 0); g.rotation.z = 0.09;
    t.lada(0.86, 0.075, 0.075, 0, 0, 0); t.lada(0.6, 0.045, 0.06, 0, 0.055, 0); for (const s of [-1, 1]) { // balansen med bågar i ändarna
      const f = new THREE.Shape(); f.absarc(0, 0, 0.475, -0.27, 0.36, false); f.absarc(0, 0, 0.405, 0.3, -0.22, true); t.lagg(new THREE.ExtrudeGeometry(f, { depth: 0.07, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -0.035), [0, 0, 0], [0, s > 0 ? 0 : Math.PI, 0]);
      j.stav([s * 0.43, 0.14, 0], [s * 0.06, 0.1, 0], 0.007); j.lada(0.02, 0.1, 0.085, s * 0.36, 0, 0); j.lada(0.02, 0.1, 0.085, s * 0.2, 0.01, 0);
    }
    j.stav([0, 0, -0.14], [0, 0, 0.14], 0.022, 0.022, 16); t.klar(g, tra('o4-balans', '#6d5236')); j.klar(g, smide());
    const F = new Samling(), J = new Samling(), T = new Samling(); for (const s of [-1, 1]) T.lada(0.1, 0.06, 0.05, 0, 0.68, s * 0.13);
    const x = -0.478, topp = 0.73 - 0.043; // kedja och kolvstång hänger rakt under bågen
    const kedja = (xx, y0, y1) => { for (let i = 0; i < Math.round((y0 - y1) / 0.017); i++) J.lagg(new THREE.TorusGeometry(0.0095, 0.0036, 6, 12), [xx, y0 - i * 0.017, 0], [0, i % 2 * Math.PI / 2, 0], [0.8, 1.15, 1]); };
    kedja(x, 0.8, 0.66); sv.stav([x, 0.67, 0], [x, 0.52, 0], 0.011); kedja(0.478, 0.88, 0.62); F.stav([0.478, 0.63, 0], [0.478, 0.02, 0], 0.017);
    const cyl = new Samling().svarv([[0, 0], [0.125, 0], [0.125, 0.018], [0.103, 0.022], [0.103, 0.248], [0.125, 0.252], [0.125, 0.272], [0.04, 0.278], [0.026, 0.3], [0, 0.3]], [x, 0.26, 0], [0, 0, 0], 40); for (let i = 0; i < 12; i++) { const v = i * TV / 12; cyl.lagg(new THREE.CylinderGeometry(0.0065, 0.0065, 0.012, 6), [x + Math.cos(v) * 0.113, 0.537, Math.sin(v) * 0.113]); } for (const y of [0.34, 0.43]) cyl.ring(0.103, 0.006, [x, y, 0], [Math.PI / 2, 0, 0]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.lada(0.035, 0.25, 0.035, x + sx * 0.11, 0.135, sz * 0.16 - 0.02 * sz); for (const s of [-1, 1]) T.lada(0.3, 0.03, 0.04, x, 0.245, s * 0.12);
    // baljan med kondensorn och luftpumpen
    const bal = new Samling(), bx = -0.235; for (const s of [-1, 1]) { bal.lada(0.24, 0.19, 0.016, bx, 0.115, 0.1 + s * 0.095 + 0.03); bal.lada(0.016, 0.19, 0.2, bx + s * 0.115, 0.115, 0.13); } for (const y of [0.06, 0.17]) for (const s of [-1, 1]) J.lada(0.252, 0.012, 0.004, bx, y, 0.13 + s * 0.105);
    del(fig, new THREE.BoxGeometry(0.22, 0.004, 0.18), yta('o4-kallvatten', { farg: '#52666a', korn: 0.6, flack: 0.25, glans: 55 }), bx, 0.18, 0.13);
    k.stav([bx - 0.05, 0.05, 0.13], [bx - 0.05, 0.27, 0.13], 0.034, 0.034, 22); k.stav([bx + 0.055, 0.05, 0.13], [bx + 0.055, 0.25, 0.13], 0.028, 0.028, 22); k.ror([[x + 0.1, 0.285, 0.03], [x + 0.16, 0.3, 0.09], [bx - 0.05, 0.31, 0.13], [bx - 0.05, 0.26, 0.13]], 0.014, 26); sv.stav([bx + 0.055, 0.25, 0.13], [bx + 0.055, 0.69, 0.06], 0.006);
    k.ror([[x, 0.5, 0.1], [x, 0.5, 0.16], [x - 0.02, 0.42, 0.185], [x - 0.02, 0.02, 0.19]], 0.017, 30); // ångröret
    for (const s of [-1, 1]) { T.lada(0.18, 0.09, 0.022, 0.478, 0.065, s * 0.08); T.lada(0.022, 0.09, 0.14, 0.478 + s * 0.08, 0.065, 0); } del(fig, new THREE.BoxGeometry(0.14, 0.004, 0.14), yta('o4-schakt', { farg: '#1f1b18', korn: 0.3 }), 0.478, 0.045, 0); // schaktet
    T.klar(fig, tra('o4-timmer', '#75593a')); F.klar(fig, tra('o4-pumpstang', '#806443')); bal.klar(fig, tra('o4-balja', '#6f5539')); J.klar(fig, smide()); cyl.klar(fig, jarn()); k.klar(fig, yta('o4-koppar', { farg: '#8a5c40', korn: 0.5, flack: 0.35, glans: 40 })); sv.klar(fig, yta('o4-stal', { farg: '#8a8882', korn: 0.3, flack: 0.25, glans: 45 }));
  },

  // Andrées ballong Örnen: fernissat siden, bärring, liten korg och långa släplinor som når marken
  balloon(fig) {
    const R = 0.42, Y = 1.02, profil = []; for (let i = 0; i <= 26; i++) { const v = -Math.PI / 2 + 0.17 + (Math.PI - 0.17) * i / 26; profil.push(new THREE.Vector2(Math.max(0, Math.cos(v)) * R, Math.sin(v) * R * (v < 0 ? 1.05 : 1))); } profil.unshift(new THREE.Vector2(0.045, -R * 1.05 - 0.06));
    const siden = yta('o4-siden', { farg: '#a8946c', N: 512, korn: 0.3, djup: 1.1, flack: 0.34, glans: 26, rita: (c, N) => {
      c.strokeStyle = '#646464'; c.lineWidth = N * 0.003; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * N / 12, 0); c.lineTo(i * N / 12, N); c.stroke(); } for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, i * N / 14); c.lineTo(N, i * N / 14); c.stroke(); } } });
    siden.map = siden.map.clone(); siden.map.repeat.set(4, 1); siden.map.needsUpdate = true;
    del(fig, new THREE.LatheGeometry(profil, 64), siden, 0, Y, 0);
    const nat = new Samling(), p = (v, h) => { const a = h * Math.PI / 2, r = R * 1.006; return [Math.sin(v) * Math.cos(a) * r, Y + Math.sin(a) * r * (a < 0 ? 1.05 : 1), Math.cos(v) * Math.cos(a) * r]; }, n = 24; // nätet: snedrutor över hela klotet
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const b = []; for (let i = 0; i <= 12; i++) { const h = 0.93 - i * 1.4 / 12; b.push(p((k + s * i * 0.5) * TV / n, h)); } nat.lagg(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b.map(q => V(...q))), 26, 0.0016, 4)); }
    const ring = [0.075, 0.42], runt = (r, y, v) => [Math.sin(v) * r, y, Math.cos(v) * r];
    for (let k = 0; k < n; k++) { const v = k * TV / n; nat.stav(p(v, -0.47), runt(ring[0], ring[1], v), 0.0018, 0.0018, 4); }
    nat.lagg(new THREE.TorusGeometry(0.047, 0.005, 6, 24), [0, Y + R, 0], [Math.PI / 2, 0, 0]);
    for (let k = 0; k < 8; k++) nat.stav(runt(ring[0], ring[1], k * TV / 8), runt(0.068, 0.315, k * TV / 8), 0.0026, 0.0026, 5);
    const slap = new Samling(); for (const [vx, vz, l] of [[1, 0.25, 0.5], [0.9, -0.3, 0.42], [1, 0, 0.56]]) slap.ror([[0.06 * vx, ring[1], 0.06 * vz], [0.1 * vx, 0.3, 0.12 * vz], [0.17 * vx, 0.09, 0.2 * vz], [0.27 * vx, 0.012, 0.32 * vz], [l * 0.8 * vx, 0.007, l * vz], [l * vx, 0.007, l * vz * 1.25 + 0.02]], 0.0058, 50);
    const tr = new Samling().ring(ring[0], 0.0085, [0, ring[1], 0], [Math.PI / 2, 0, 0]); tr.ring(0.069, 0.007, [0, 0.31, 0], [Math.PI / 2, 0, 0]); tr.klar(fig, tra('o4-ring', '#6b5136'));
    del(fig, new THREE.LatheGeometry([[0, 0.195], [0.052, 0.195], [0.06, 0.2], [0.069, 0.305], [0.06, 0.305], [0.05, 0.21], [0, 0.21]].map(q => new THREE.Vector2(...q)), 32), yta('o4-korg', { farg: '#8d6f45', korn: 0.5, djup: 1.4, flack: 0.3, sidor: TVA, rita: (c, N) => { for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) { c.fillStyle = (i + j) % 2 ? '#a8a8a8' : '#5c5c5c'; c.fillRect(i * N / 24, j * N / 14, N / 24 - 1, N / 14 - 1); } } }));
    nat.klar(fig, yta('o4-nat', { farg: '#5e5038', korn: 0.4 })); slap.klar(fig, rep());
  },

  // Hjulet från Ljubljanska barje: två askplankor med fyra slåar i spår, fyrkantigt hål och en ekaxel som satt fast i hjulet
  wheel(fig) {
    const r = 0.33, d = 0.03, g = grupp(fig), t = Math.atan2(r - 0.03, 0.98); g.position.set(0, r * Math.cos(t) + d / 2 * Math.sin(t), 0.42); g.rotation.x = -t; // axelns andra ände vilar på marken
    const ask = yta('o4-ask', { farg: '#6a5139', N: 512, korn: 0.8, djup: 1.7, flack: 0.4, rita: (c, N) => { for (let i = 0; i < 60; i++) { c.strokeStyle = i % 3 ? '#6a6a6a' : '#4c4c4c'; c.lineWidth = N * (0.002 + (i % 4) * 0.001); c.beginPath(); const x = i / 60 * N; c.moveTo(x, 0); c.bezierCurveTo(x + N * 0.02 * Math.sin(i), N * 0.3, x - N * 0.025 * Math.cos(i * 2), N * 0.7, x + N * 0.01, N); c.stroke(); } } }), kant = tra('o4-askkant', '#574230');
    const R = v => r * (1 + 0.012 * Math.sin(v * 3 + 1) + 0.009 * Math.sin(v * 7));
    for (const s of [-1, 1]) { // två plankor med en springa mellan sig
      const f = new THREE.Shape(), x0 = 0.0035; for (let i = 0; i <= 40; i++) { const v = -Math.PI / 2 + 0.012 + (Math.PI - 0.024) * i / 40, x = Math.max(x0, Math.cos(v) * R(s > 0 ? v : Math.PI - v)); f[i ? 'lineTo' : 'moveTo'](s * x, Math.sin(v) * R(s > 0 ? v : Math.PI - v)); }
      for (const [x, y] of [[x0, 0.034], [0.034, 0.034], [0.034, -0.034], [x0, -0.034]]) f.lineTo(s * x, y);
      const geo = new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2 }).translate(0, 0, -d / 2), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 1.4 + 0.5, p.getY(i) * 1.4 + 0.5);
      del(g, geo, [ask, kant]);
    }
    const sl = new Samling(), ek = new Samling(); for (const [y, l] of [[0.2, 0.36], [0.085, 0.5], [-0.085, 0.5], [-0.2, 0.36]]) for (const s of [-1, 1]) sl.lagg(ojamn(new THREE.BoxGeometry(l, 0.036, 0.012, 16, 2, 1), 0.0025, 12, 2), [0.004, y, s * (d / 2 + 0.006)], [0, 0, y * 0.12]);
    ek.lada(0.062, 0.062, 0.1, 0, 0, 0.02); ek.lagg(ojamn(new THREE.CylinderGeometry(0.036, 0.03, 0.92, 14, 14), 0.004, 9, 5), [0, 0, -0.5], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) ek.lada(0.012, 0.05, 0.05, s * 0.034, 0, 0.025, [0, s * 0.12, 0]); // kilarna
    sl.klar(g, tra('o4-sla', '#4f3b29')); ek.klar(g, tra('o4-ekaxel', '#5d4731'));
  },

  // Chappes optiska telegraf: himmelsblå mast med stege, svart bom med två svarta vingar och grå motvikter, ovanpå ett litet torn
  'semaphore-tower'(fig) {
    const b = new Bygge(); b.lada(0.44, 0.42, 0.44, 0, 0, 0, 0xb3a78f, PUTS); b.lada(0.47, 0.03, 0.47, 0, 0, 0, 0x8d8474, KVADER); b.lada(0.475, 0.022, 0.475, 0, 0.41, 0, 0x9c9280, KVADER);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 6; i++) b.lada(i % 2 ? 0.05 : 0.07, 0.056, i % 2 ? 0.07 : 0.05, sx * (0.224 - (i % 2 ? 0.02 : 0.03)), 0.034 + i * 0.062, sz * (0.224 - (i % 2 ? 0.03 : 0.02)), 0x9b917e, PUTS);
    b.svarv([[0.36, 0], [0.05, 0.16], [0, 0.16]], 0, 0.432, 0, 0x5b5550, PLAT, { n: 4 });
    b.i(0, 0, 0.221, 0, () => { b.fonster(0, 0.03, 0.09, 0.19, { form: 'rak', farg: 0x8d8474, tvar: 0 }); b.fonster(0, 0.28, 0.07, 0.08, { form: 'rak', farg: 0x8d8474, post: 1 }); });
    for (const s of [-1, 1]) b.i(s * 0.221, 0, 0, s * Math.PI / 2, () => { b.fonster(-0.1, 0.12, 0.065, 0.1, { form: 'rak', farg: 0x8d8474, post: 1 }); b.lada(0.075, 0.06, 0.09, 0.06, 0.29, 0.045, 0x74593b, TRA); b.stang([0.06, 0.32, 0.06], [0.06, 0.32, 0.14], 0.013, 0x8a6f3c, PLAT, 12); }); // kikarna i trähus
    b.klar(fig);
    const m = new Samling(), sv = new Samling(), gr = new Samling(), li = new Samling(), Y = 1.3, z = 0.045; for (const s of [-1, 1]) m.lada(0.02, 0.86, 0.034, s * 0.038, 0.95, 0); for (let i = 0; i < 17; i++) m.stav([-0.038, 0.58 + i * 0.046, 0], [0.038, 0.58 + i * 0.046, 0], 0.0055); m.lada(0.1, 0.02, 0.04, 0, 1.38, 0);
    const jal = (s, l, h, x, y, v) => { const c = Math.cos(v), q = Math.sin(v), lagg = (bb, hh, dd, a, bb2) => s.lagg(new THREE.BoxGeometry(bb, hh, dd), [x + a * c - bb2 * q, y + a * q + bb2 * c, z], [0, 0, v]); for (const e of [-1, 1]) lagg(l, h * 0.15, 0.014, 0, e * h * 0.43); const n = Math.round(l / 0.022); for (let i = 0; i <= n; i++) s.lagg(new THREE.BoxGeometry(0.004, h * 0.86, 0.017).rotateY(0.7), [x + (i / n - 0.5) * l * c, y + (i / n - 0.5) * l * q, z], [0, 0, v]); lagg(l * 0.99, h * 0.8, 0.002, 0, 0); };
    jal(sv, 0.78, 0.06, 0, Y, 0.0); for (const [s, v] of [[-1, Math.PI / 2], [1, -Math.PI / 4]]) { const x = s * 0.375, l = 0.34; jal(sv, l, 0.05, x + Math.cos(v) * l / 2, Y + Math.sin(v) * l / 2, v); const e = [x - Math.cos(v) * 0.15, Y - Math.sin(v) * 0.15, z]; gr.stav([x, Y, z], e, 0.004); gr.lagg(new THREE.SphereGeometry(0.02, 14, 10), e, [0, 0, 0], [1, 1, 0.8]); sv.stav([x, Y, z - 0.012], [x, Y, z + 0.014], 0.016, 0.016, 14); }
    sv.stav([0, Y, -0.03], [0, Y, 0.062], 0.02, 0.02, 14); for (const s of [-1, 1]) li.stav([s * 0.018, 0.56, 0.028], [s * 0.018, Y, 0.028], 0.0028, 0.0028, 4);
    m.klar(fig, yta('o4-himmelsbla', { farg: '#7f9fb0', korn: 0.6, flack: 0.3 })); sv.klar(fig, yta('o4-svartlack', { farg: '#2b2926', korn: 0.5, flack: 0.3, glans: 14 })); gr.klar(fig, yta('o4-gra', { farg: '#83837f', korn: 0.6, flack: 0.3, glans: 20 })); li.klar(fig, rep());
  },

  // Vails telegrafnyckel 1844: en hävarm av mässing på en träplatta. Lagerbock och axel nära ena änden, två räfflade ställskruvar genom armen mot sina
  // kontakter, en bandfjäder under armen och en rund platta för fingret ytterst
  'telegraph-key'(fig) {
    const g = grupp(fig, 0, 0, 0), tr = new Samling(), ma = new Samling(), mo = new Samling(), Y = 0.335, lut = 0.045, arm = x => Y + (x + 0.3) * lut; g.rotation.y = 0.35;
    tr.lagg(ojamn(new THREE.BoxGeometry(1, 0.125, 0.25, 40, 5, 10), 0.003, 8, 3), [0, 0.0625, 0]);
    const ram = (s, p, d, z) => { const f = new THREE.Shape(p.map(q => new THREE.Vector2(...q))); s.lagg(new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -d / 2), [0, 0, z]); };
    mo.lada(0.17, 0.022, 0.2, -0.335, 0.136, 0); ma.lada(0.24, 0.02, 0.1, -0.13, 0.135, 0);
    for (const z of [-0.055, 0.055]) { // lagerbockens två kinder, rundade upptill
      const k = [[-0.37, 0.145], [-0.23, 0.145], [-0.23, 0.29]]; for (let i = 0; i <= 14; i++) { const v = i / 14 * Math.PI; k.push([-0.3 + Math.cos(v) * 0.07, 0.29 + Math.sin(v) * 0.07]); } ram(mo, k, 0.016, z);
    }
    ma.stav([-0.3, 0.29, -0.085], [-0.3, 0.29, 0.085], 0.024, 0.024, 20); for (const s of [-1, 1]) ma.stav([-0.3, 0.29, s * 0.064], [-0.3, 0.29, s * 0.076], 0.042, 0.042, 24);
    ma.lagg(new THREE.BoxGeometry(0.86, 0.042, 0.05), [0.0, arm(0), 0], [0, 0, lut]); ma.lada(0.07, 0.1, 0.07, -0.3, 0.3, 0);
    for (const [x, r] of [[-0.43, 0.043], [-0.15, 0.046]]) ma.stav([x, arm(x) - 0.024, 0], [x, arm(x) + 0.024, 0], r, r, 28);
    ma.stav([0.45, arm(0.45) - 0.02, 0], [0.45, arm(0.45) + 0.02, 0], 0.066, 0.066, 36); ma.stav([0.45, arm(0.45) + 0.019, 0], [0.45, arm(0.45) + 0.024, 0], 0.02, 0.018, 20);
    const skruv = (x, topp, r, h) => { // gängad skruv med räfflat huvud, låsmutter och kontakt
      mo.stav([x, 0.19, 0], [x, topp, 0], 0.012, 0.012, 14); for (let y = 0.24; y < topp - 0.01; y += 0.011) mo.ring(0.0125, 0.003, [x, y, 0], [Math.PI / 2, 0, 0], 14);
      mo.stav([x, 0.145, 0], [x, 0.21, 0], 0.032, 0.03, 24); ma.stav([x, arm(x) + 0.026, 0], [x, arm(x) + 0.045, 0], 0.026, 0.026, 24);
      ma.svarv([[0, 0], [r * 0.5, 0], [r * 0.95, h * 0.2], [r, h * 0.35], [r, h * 0.85], [r * 0.93, h], [0, h]], [x, topp, 0], [0, 0, 0], 40);
      for (let k = 0; k < 40; k++) { const v = k * TV / 40; ma.lagg(new THREE.BoxGeometry(0.004, h * 0.5, r * 0.06), [x + Math.sin(v) * r, topp + h * 0.6, Math.cos(v) * r], [0, v, 0]); }
    };
    skruv(-0.43, 0.42, 0.042, 0.03); skruv(-0.15, 0.435, 0.066, 0.036);
    ma.svarv([[0, 0], [0.012, 0], [0.012, 0.03], [0.035, 0.036], [0.035, 0.06], [0, 0.064]], [-0.045, 0.145, 0], [0, 0, 0], 28); // klämman för ledningen
    // Fjädern: ett band från plattan upp mot armens undersida
    const bana = new THREE.CatmullRomCurve3([[0.36, 0.131], [0.22, 0.133], [0.12, 0.16], [0.03, 0.24], [-0.03, 0.315]].map(([x, y]) => V(x, y, 0))), P = bana.getPoints(30), N = P.map((q, i) => { const e = P[Math.min(30, i + 1)], f = P[Math.max(0, i - 1)]; return Math.atan2(e.y - f.y, e.x - f.x); });
    P.slice(1).forEach((q, i) => mo.lagg(new THREE.BoxGeometry(q.distanceTo(P[i]) * 1.15, 0.008, 0.05 + 0.03 * Math.max(0, 1 - i / 14)), [(q.x + P[i].x) / 2, (q.y + P[i].y) / 2, 0], [0, 0, N[i + 1]]));
    for (const x of [0.27, 0.34]) ma.stav([x, 0.134, 0], [x, 0.142, 0], 0.018, 0.015, 20); for (const z of [-0.085, 0.085]) ma.stav([-0.4, 0.146, z], [-0.4, 0.152, z], 0.013, 0.011, 16);
    tr.klar(g, tra('o4-nyckeltra', '#6a3d28')); ma.klar(g, yta('o4-nyckelmassing', { farg: '#8a7147', korn: 0.4, flack: 0.35, glans: 40 })); mo.klar(g, yta('o4-nyckelmork', { farg: '#5c4d36', korn: 0.5, flack: 0.35, glans: 32 }));
  },

  // Edisons lampa 1879: lufttom glaskolv med en förkolnad bomullstråd mellan platinatrådar, på en träfot utan skruvsockel
  'light-bulb'(fig) {
    const tr = new Samling().svarv([[0, 0], [0.25, 0], [0.262, 0.02], [0.262, 0.045], [0.235, 0.065], [0.2, 0.072], [0.12, 0.085], [0.085, 0.12], [0.078, 0.19], [0.09, 0.215], [0.08, 0.232], [0, 0.232]], [0, 0, 0], [0, 0, 0], 48); tr.klar(fig, tra('o4-fot', '#5a3d28'));
    const m = new Samling(); for (const s of [-1, 1]) { m.stav([s * 0.165, 0.066, 0.06], [s * 0.165, 0.125, 0.06], 0.02, 0.02, 16); m.stav([s * 0.165, 0.125, 0.06], [s * 0.165, 0.143, 0.06], 0.028, 0.028, 16); m.ror([[s * 0.165, 0.1, 0.06], [s * 0.12, 0.11, 0.055], [s * 0.088, 0.17, 0.03], [s * 0.03, 0.235, 0.012]], 0.0055, 24); } m.klar(fig, massing());
    const glas = (op, sida) => new THREE.MeshPhongMaterial({ color: 0xdfe3d6, transparent: true, opacity: op, shininess: 110, specular: 0xb0aea2, side: sida, depthWrite: false });
    const inne = new Samling().svarv([[0.05, 0.225], [0.036, 0.3], [0.02, 0.37], [0.03, 0.4], [0.03, 0.425], [0, 0.43]], [0, 0, 0], [0, 0, 0], 24); inne.klar(fig, glas(0.5, TVA));
    const pl = new Samling(), kol = new Samling(); for (const s of [-1, 1]) { pl.ror([[s * 0.012, 0.24, 0], [s * 0.014, 0.42, 0], [s * 0.04, 0.47, 0], [s * 0.05, 0.52, 0]], 0.0042, 20); pl.lada(0.014, 0.034, 0.014, s * 0.05, 0.525, 0); }
    kol.ror([[-0.05, 0.53, 0], [-0.078, 0.63, 0], [-0.062, 0.74, 0], [0, 0.79, 0], [0.062, 0.74, 0], [0.078, 0.63, 0], [0.05, 0.53, 0]], 0.012, 60); pl.klar(fig, yta('o4-platina', { farg: '#a5a29a', korn: 0.2, glans: 60 }));
    const glod = yta('o4-glod', { farg: '#c98a3e', korn: 0.6 }); glod.emissive = new THREE.Color(0xb8641c); kol.klar(fig, glod);
    const profil = [[0.058, 0.222], [0.062, 0.29], [0.09, 0.36], [0.17, 0.45], [0.232, 0.56], [0.25, 0.66], [0.232, 0.77], [0.17, 0.865], [0.085, 0.92], [0.028, 0.942], [0.014, 0.965], [0.007, 0.995], [0, 1]], kurva = new THREE.SplineCurve(profil.map(p => new THREE.Vector2(...p))).getPoints(60).map(p => new THREE.Vector2(Math.max(0, p.x), p.y));
    for (const [sida, op] of [[THREE.BackSide, 0.5], [THREE.FrontSide, 0.26]]) { const g = del(fig, new THREE.LatheGeometry(kurva, 56), glas(op, sida)); g.renderOrder = sida === THREE.BackSide ? 1 : 2; }
  },
};
