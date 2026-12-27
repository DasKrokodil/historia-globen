// Provläget 3D-figurer (#4906): femte omgången äldre figurer: verktyg och instrument. Regler som i js/figurer-verk.js: +y upp, +z fram,
// marken i y = 0, bredden ungefär 1, illustrationer och inga rekonstruktioner. Skrivtecken är bara streck. Kännetecknen, källorna och det
// som är antaget: docs/beslut/2026-12-25-figurer-femte-omgangen.md.
import { THREE } from './globe.js';
import { yta } from './figurer-yta.js';
import { TVA, V, TV, del, grupp, ojamn } from './figurer-omgang3.js';
import { Samling, massing, smide, tra } from './figurer-omgang4.js';

export const glas = (op = 0.4, sida = TVA) => new THREE.MeshPhongMaterial({ color: 0xdfe3d6, transparent: true, opacity: op, shininess: 110, specular: 0xb0aea2, side: sida, depthWrite: false });
const stal = () => yta('o5-stal', { farg: '#8a8882', korn: 0.3, flack: 0.25, glans: 45 });
/** Naturlig sten som ett platt föremål lutar mot, så att det syns från sidan. */
export const lutsten = (fig, x, z, [b, h, d], fro) => { const m = del(fig, ojamn(new THREE.IcosahedronGeometry(0.5, 5), 0.15, 2.3, fro), yta('o5-lutsten', { farg: '#7d776b', korn: 1.5, flack: 0.45 }), x, h * 0.42, z); m.scale.set(b, h, d); return m; };
/** Skiva med rundade kanter ur en kontur, med texturen i konturens egna mått. */
export function rundskiva(g, kontur, mat, tjock, fas, skala = 1) {
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(kontur.map(q => new THREE.Vector2(...q))), { depth: tjock, bevelEnabled: true, bevelSize: fas, bevelOffset: -fas, bevelThickness: fas * 0.6, bevelSegments: 5 }).translate(0, 0, -tjock / 2);
  const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * skala + 0.5, p.getY(i) * skala);
  return del(g, geo, mat);
}

export const omgang5 = {
  // Harpunspets från Katanda: en benspets med hullingar, lutad mot en sten
  'barbed-harpoon'(fig) {
    const ben = yta('o5-ben', { farg: '#b59d75', N: 512, korn: 0.6, djup: 1.4, flack: 0.42, glans: 12, rita: (c, N) => {
      for (let i = 0; i < 70; i++) { c.strokeStyle = i % 2 ? '#707070' : '#8e8e8e'; c.lineWidth = N * 0.002; const x = (i * 0.618 % 1) * N, y = (i * 0.377 % 1) * N; c.beginPath(); c.moveTo(x, y); c.lineTo(x + N * 0.006, y + N * 0.16); c.stroke(); }
    } });
    const v = [[-0.045, 0], [-0.062, 0.2], [-0.07, 0.45], [-0.06, 0.7], [-0.035, 0.88], [0.004, 1.0], [0.03, 0.93]]; // hullingarna på ena sidan
    for (let k = 0; k < 5; k++) { const y = 0.9 - k * 0.125, b = 0.052 + k * 0.004; v.push([b * 0.95, y - 0.005], [b + 0.045, y - 0.066], [b + 0.062, y - 0.105], [b + 0.03, y - 0.1], [b * 0.8, y - 0.078]); }
    v.push([0.05, 0.22], [0.042, 0]); const g = grupp(fig, 0.02, 0.012, 0.2); g.rotation.set(-0.42, 0, -0.14);
    rundskiva(g, v.reverse(), ben, 0.034, 0.011, 0.9);
    const skara = new Samling(); for (let k = 0; k < 3; k++) skara.ring(0.052, 0.0045, [-0.004, 0.05 + k * 0.035, 0], [Math.PI / 2, 0, 0], 20); const sk = skara.klar(g, yta('o5-skara', { farg: '#6b573b', korn: 0.6 })); sk.scale.z = 0.55;
    lutsten(fig, 0.03, -0.23, [0.78, 0.5, 0.42], 3);
  },

  // Bumerangen från Wyrie Swamp: böjt trä med tunna kanter, utan målning, lutad mot en sten
  boomerang(fig) {
    const mat = yta('o5-bumerang', { farg: '#5f4128', N: 512, korn: 0.5, djup: 1.3, adring: 0, flack: 0.36, glans: 14, rita: (c, N) => { for (let i = 0; i < 46; i++) { c.strokeStyle = i % 3 ? '#6e6e6e' : '#565656'; c.lineWidth = N * 0.0025; c.beginPath(); for (let x = -0.6; x <= 0.61; x += 0.05) c.lineTo((x * 0.9 + 0.5) * N, N - ((0.64 - 1.05 * x * x / (0.45 + Math.abs(x)) - 0.02 - i * 0.012) * 0.9 + 0.1) * N); c.stroke(); } } });
    const mitt = t => { const x = t * 0.56; return [x + (t > 0 ? 0.02 * t : 0), 0.62 - 0.9 * x * x / (0.24 + Math.abs(x)) * (t > 0 ? 1.0 : 0.86)]; }, a = [], b = [];
    for (let i = 0; i <= 50; i++) { const t = -1 + i / 25, [x, y] = mitt(t), [x1, y1] = mitt(Math.min(1, t + 0.02)), [x0, y0] = mitt(Math.max(-1, t - 0.02)), l = Math.hypot(x1 - x0, y1 - y0), w = 0.075 * (1 - 0.3 * t * t) * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 14)); a.push([x - (y1 - y0) / l * w, y + (x1 - x0) / l * w]); b.push([x + (y1 - y0) / l * w, y - (x1 - x0) / l * w]); }
    const g = grupp(fig, 0, 0.0, 0.18); g.rotation.x = -0.42; const kontur = [...b, ...a.reverse().slice(1, -1)], min = Math.min(...kontur.map(q => q[1]));
    rundskiva(g, kontur.map(([x, y]) => [x, y - min]), mat, 0.012, 0.03, 0.9); lutsten(fig, 0.0, -0.17, [0.9, 0.42, 0.42], 8);
  },

  // Skidan från Kalvträsk: två breda furuskidor med remmar genom hål, och en stav som slutar i en skovel, nedstuckna i snö
  'wooden-skis'(fig) {
    const fur = yta('o5-fur', { farg: '#7b5c3b', N: 512, korn: 0.6, djup: 1.5, flack: 0.38, rita: (c, N) => { for (let i = 0; i < 40; i++) { c.strokeStyle = i % 3 ? '#6c6c6c' : '#505050'; c.lineWidth = N * 0.004; c.beginPath(); c.moveTo(i * N / 40, 0); c.lineTo(i * N / 40 + N * 0.01 * Math.sin(i), N); c.stroke(); } } });
    const sno = new THREE.SphereGeometry(0.5, 56, 24, 0, TV, 0, Math.PI / 2), sp = sno.attributes.position;
    for (let i = 0; i < sp.count; i++) { const v = Math.atan2(sp.getZ(i), sp.getX(i)), h = sp.getY(i) / 0.5, k = 1 + 0.07 * Math.sin(v * 2 + 1) + 0.05 * Math.sin(v * 3); sp.setXYZ(i, sp.getX(i) * k, 0.5 * h * h * (3 - 2 * h) * (1 + 0.12 * Math.sin(v * 2) * (1 - h)), sp.getZ(i) * k); } // drivan planar ut mot marken
    sno.computeVertexNormals();
    del(fig, sno, yta('o5-sno', { farg: '#cfd2d0', korn: 0.5, flack: 0.12, djup: 0.3 }), 0.05, 0, 0).scale.set(1.04, 0.3, 0.78);
    for (const [x, z, rz, h] of [[-0.17, 0.0, 0.1, 1.2], [0.06, 0.03, -0.05, 1.16]]) {
      const g = grupp(fig, x, 0.0, z); g.rotation.set(-0.06, 0.12, rz); const w = 0.064, k = [], n = 24; for (let i = 0; i <= n; i++) k.push([w * (i > 18 ? Math.cos((i - 18) / 6 * Math.PI / 2) ** 0.7 : 1 - 0.1 * (1 - i / 18)), i / n * h]);
      const geo = new THREE.ExtrudeGeometry(new THREE.Shape([...k, ...k.slice(0, -1).reverse().map(([a, b]) => [-a, b])].map(q => new THREE.Vector2(...q))), { depth: 0.014, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 4 }), p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) { uv.setXY(i, p.getX(i) * 3 + 0.5, p.getY(i)); p.setZ(i, p.getZ(i) + 0.55 * Math.max(0, p.getY(i) - h * 0.8) ** 1.6); } geo.computeVertexNormals(); del(g, geo, fur); // spetsen böjer uppåt
      const s = new Samling(), Y = h * 0.52; for (const dy of [-0.035, 0.035]) for (const dx of [-0.03, 0.03]) s.lagg(new THREE.CylinderGeometry(0.0085, 0.0085, 0.004, 10).rotateX(Math.PI / 2), [dx, Y + dy, 0.0205]); s.klar(g, yta('o5-hal', { farg: '#231a13', korn: 0.3 }));
      const r = new Samling(); for (const dy of [-0.035, 0.035]) r.ror([[-0.03, Y + dy, 0.016], [-0.036, Y + dy, 0.05], [0, Y + dy * 0.9, 0.078], [0.036, Y + dy, 0.05], [0.03, Y + dy, 0.016]], 0.0065, 24); r.klar(g, yta('o5-rem', { farg: '#4b3322', korn: 0.7, flack: 0.3 }));
    }
    const st = new Samling(), g = grupp(fig, 0.31, 0.02, 0.02); g.rotation.set(-0.08, 0, -0.16); st.stav([0, 0, 0], [0, 0.72, 0], 0.017, 0.016, 12); const sk = []; for (let i = 0; i <= 16; i++) { const t = i / 16; sk.push([0.016 + 0.042 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) * (t > 0.8 ? Math.sqrt(Math.max(0, 1 - ((t - 0.8) / 0.2) ** 2)) : 1), 0.68 + t * 0.27]); }
    st.klar(g, tra('o5-stav', '#7a5d3e')); rundskiva(g, [...sk, ...sk.slice(0, -1).reverse().map(([a, b]) => [-a, b])], fur, 0.008, 0.007, 2);
  },

  // Leeuwenhoeks mikroskop: en liten metallplatta med en glaspärla till lins, en nål för provet och tre skruvar, lutat mot en bok
  'simple-microscope'(fig) {
    const g = grupp(fig, 0, 0.2, 0.05); g.rotation.set(-0.3, 0, 0); const silver = yta('o5-silver', { farg: '#96897a', N: 512, korn: 0.5, djup: 0.9, flack: 0.34, glans: 55 });
    const w = 0.235, k = [[-w, 0], [w, 0], [w, 0.74]]; for (let i = 1; i < 14; i++) k.push([w * Math.cos(i / 14 * Math.PI), 0.74 + 0.1 * Math.sin(i / 14 * Math.PI)]); k.push([-w, 0.74]);
    for (const z of [-0.011, 0.011]) rundskiva(g, k, silver, 0.012, 0.006, 1).position.z = z; // två tunna plåtar mot varandra
    const s = new Samling(), sk = new Samling(); for (const [x, y] of [[-0.18, 0.06], [0.18, 0.06], [-0.18, 0.7], [0.18, 0.7], [-0.14, 0.42], [0.14, 0.42]]) s.lagg(new THREE.SphereGeometry(0.02, 12, 8), [x, y, 0.024], [0, 0, 0], [1, 1, 0.5]);
    s.lagg(new THREE.TorusGeometry(0.036, 0.014, 10, 28), [0, 0.57, 0.026]); s.klar(g, silver);
    del(g, new THREE.SphereGeometry(0.031, 20, 14), new THREE.MeshPhongMaterial({ color: 0x9fb0ae, shininess: 140, specular: 0xffffff }), 0, 0.57, 0.024); 
    const ganga = (a, b, r) => { const n = Math.round(V(...a).distanceTo(V(...b)) / 0.017), A = V(...a), d = V(...b).sub(A); sk.stav(a, b, r * 0.8, r * 0.8, 12); for (let i = 0; i <= n; i++) sk.lagg(new THREE.TorusGeometry(r * 0.86, r * 0.24, 5, 16), A.clone().addScaledVector(d, i / n).toArray(), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize())); };
    ganga([0.04, -0.17, 0.09], [0.04, 0.3, 0.09], 0.021); sk.lada(0.13, 0.03, 0.1, 0.02, 0.035, 0.06); sk.lada(0.11, 0.075, 0.06, 0.03, 0.325, 0.085); ganga([0.03, 0.345, 0.05], [0.03, 0.345, 0.2], 0.015); // två av skruvarna
    sk.lagg(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 18).scale(1, 1, 0.45), [0.04, -0.175, 0.09]); sk.lagg(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 18).scale(1, 1, 0.45).rotateX(Math.PI / 2), [0.03, 0.345, 0.205]);
    ganga([0.03, 0.36, 0.09], [0.03, 0.42, 0.09], 0.013); sk.stav([0.03, 0.42, 0.09], [0.004, 0.565, 0.074], 0.0085, 0.0025, 8); sk.lagg(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 14), [0.03, 0.395, 0.09]); sk.klar(g, yta('o5-koppar', { farg: '#8d6040', korn: 0.5, flack: 0.32, glans: 45 }));
    const bok = grupp(fig, 0.0, 0.0, -0.27); bok.rotation.y = 0.06; const sidor = new Samling().lada(0.7, 0.13, 0.42, 0.005, 0.085, 0).lada(0.6, 0.11, 0.36, -0.015, 0.235, -0.01), parm = new Samling(); for (const [y, b, d] of [[0.01, 0.72, 0.45], [0.16, 0.72, 0.45], [0.18, 0.62, 0.39], [0.3, 0.62, 0.39]]) parm.lada(b, 0.018, d, 0, y, 0); parm.lada(0.02, 0.15, 0.45, -0.355, 0.085, 0).lada(0.02, 0.13, 0.39, -0.305, 0.24, 0);
    sidor.klar(bok, yta('o5-blad', { farg: '#c3b590', korn: 0.3, rita: (c, N) => { c.strokeStyle = '#5c5c5c'; c.lineWidth = N * 0.006; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(0, i * N / 26); c.lineTo(N, (i + 0.3 * Math.sin(i)) * N / 26); c.stroke(); } } })); parm.klar(bok, yta('o5-parm', { farg: '#583a27', korn: 0.8, flack: 0.4, glans: 14 }));
  },

  // Galileis kikare: ett långt rör av trä klätt med papper, hopsatt av två halvor och surrat med koppartråd, med linserna i var sin hylsa
  telescope(fig) {
    const g = grupp(fig, 0, 0.62, 0); g.rotation.z = 0.36; const X = 0.5, papp = yta('o5-papper', { farg: '#8f7147', N: 512, korn: 0.6, flack: 0.42, djup: 1.2, rita: (c, N) => { c.strokeStyle = '#484848'; c.lineWidth = N * 0.012; for (const x of [0.25, 0.75]) { c.beginPath(); c.moveTo(x * N, 0); c.lineTo(x * N, N); c.stroke(); } for (let i = 0; i < 9; i++) { c.strokeStyle = '#6c6c6c'; c.lineWidth = N * 0.004; c.beginPath(); c.moveTo(0, i * N / 9); c.lineTo(N, i * N / 9 + N * 0.03 * Math.sin(i * 3)); c.stroke(); } } });
    del(g, new THREE.CylinderGeometry(0.036, 0.036, 2 * X, 40, 1).rotateZ(Math.PI / 2), papp);
    const hyl = new Samling(); hyl.svarv([[0.036, -0.002], [0.047, 0], [0.047, 0.095], [0.05, 0.1], [0.05, 0.118], [0.031, 0.118], [0.029, 0.1]], [X - 0.03, 0, 0], [0, 0, -Math.PI / 2], 36); hyl.svarv([[0.036, -0.002], [0.043, 0], [0.043, 0.07], [0.04, 0.076], [0.016, 0.076], [0.014, 0.06]], [-X + 0.03, 0, 0], [0, 0, Math.PI / 2], 36); hyl.klar(g, tra('o5-hylsa', '#5a3f29'));
    del(g, new THREE.CylinderGeometry(0.031, 0.031, 0.006, 28).rotateZ(Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x6f807f, shininess: 130, specular: 0xffffff }), X + 0.075, 0, 0);
    const trad = new Samling(); for (const x of [-0.4, -0.24, 0.1, 0.27, 0.41]) for (let k = 0; k < 4; k++) trad.ring(0.0368, 0.0028, [x + k * 0.0058, 0, 0], [0, Math.PI / 2, 0], 28); trad.klar(g, yta('o5-koppartrad', { farg: '#9a6540', korn: 0.3, glans: 45 }));
    const st = new Samling().svarv([[0, 0.05], [0.04, 0.05], [0.055, 0.075], [0.03, 0.1], [0.022, 0.2], [0.036, 0.27], [0.036, 0.29], [0.02, 0.33], [0.02, 0.48], [0.032, 0.5], [0.032, 0.515], [0, 0.52]], [0, 0, 0], [0, 0, 0], 28); for (let k = 0; k < 3; k++) { const v = k * TV / 3 + 0.5; st.ror([[Math.cos(v) * 0.02, 0.09, Math.sin(v) * 0.02], [Math.cos(v) * 0.13, 0.085, Math.sin(v) * 0.13], [Math.cos(v) * 0.21, 0.018, Math.sin(v) * 0.21], [Math.cos(v) * 0.25, 0.016, Math.sin(v) * 0.25]], 0.016, 20); }
    st.stav([0, 0.5, 0], [0, 0.57, 0], 0.013); st.klar(fig, tra('o5-stativ', '#4f3724')); const kl = new Samling().lagg(new THREE.TorusGeometry(0.044, 0.008, 8, 28, Math.PI * 1.3).rotateZ(-Math.PI * 1.15).rotateY(Math.PI / 2), [0, 0, 0]); kl.klar(g, massing()); // klykan
  },

  // Vattenuret i Seoul 1434: bronskärl och lerkärl i trappsteg, två höga vattencylindrar och en träställning med docka, klocka, trumma och gonggong
  'tiered-water-clock'(fig) {
    const sten = new Samling(); for (const [x, b, h] of [[-0.41, 0.3, 0.46], [-0.17, 0.2, 0.31], [0.0, 0.16, 0.17]]) for (let y = 0; y < h - 0.01; y += 0.15) { const H = Math.min(0.15, h - y); sten.lada(b, H - 0.005, 0.3, x, y + H / 2, 0); } sten.klar(fig, yta('o5-kvader', { farg: '#8f897c', korn: 1.2, flack: 0.36 }));
    const brons = yta('o5-brons', { farg: '#5c5238', korn: 0.6, flack: 0.42, glans: 30, sidor: TVA }), ler = yta('o5-ler', { farg: '#4d3a2c', korn: 0.6, flack: 0.36, glans: 28, sidor: TVA }), vat = yta('o5-vatten', { farg: '#54686c', korn: 0.6, flack: 0.2, glans: 60 });
    const kar = (r, h) => [[0, 0], [r * 0.9, 0], [r * 0.95, h * 0.06], [r * 0.98, h * 0.5], [r, h * 0.94], [r * 1.06, h * 0.95], [r * 1.06, h], [r * 0.92, h], [r * 0.9, h * 0.1]], kruka = (r, h) => [[0, 0], [r * 0.6, 0], [r * 0.86, h * 0.25], [r, h * 0.55], [r * 0.9, h * 0.82], [r * 0.8, h * 0.9], [r * 0.9, h], [r * 0.74, h], [r * 0.7, h * 0.88]];
    const lathe = (p, mat, x, y, z = 0) => del(fig, new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 36), mat, x, y, z), yv = (r, x, y, z = 0) => del(fig, new THREE.CylinderGeometry(r, r, 0.004, 28), vat, x, y, z);
    lathe(kar(0.13, 0.2), brons, -0.41, 0.46); yv(0.118, -0.41, 0.64); lathe(kruka(0.083, 0.13), ler, -0.17, 0.31); yv(0.058, -0.17, 0.425); lathe(kruka(0.073, 0.115), ler, 0.0, 0.17); yv(0.05, 0.0, 0.273);
    const pip = new Samling(); pip.ror([[-0.29, 0.5, 0.02], [-0.23, 0.505, 0.02], [-0.19, 0.49, 0.01], [-0.185, 0.43, 0]], 0.0085, 18).ror([[-0.1, 0.34, 0], [-0.05, 0.345, 0], [-0.015, 0.33, 0], [-0.012, 0.28, 0]], 0.0075, 18).ror([[0.06, 0.2, 0], [0.09, 0.2, 0.02], [0.14, 0.205, 0.08], [0.15, 0.2, 0.1]], 0.007, 16); pip.klar(fig, brons);
    const band = new Samling(); for (const x of [0.15, 0.27]) { lathe([[0, 0], [0.047, 0], [0.047, 0.4], [0.051, 0.402], [0.051, 0.42], [0.04, 0.42], [0.04, 0.1]], brons, x, 0, 0.13); for (const y of [0.02, 0.14, 0.28]) band.ring(0.0475, 0.0045, [x, y, 0.13], [Math.PI / 2, 0, 0], 30); yv(0.039, x, 0.34, 0.13); band.stav([x, 0.3, 0.13], [x, 0.56, 0.13], 0.0055); } band.klar(fig, brons);
    const t = new Samling(); for (const sx of [0.14, 0.54]) for (const z of [-0.17, 0.05]) t.lada(0.026, 0.9, 0.026, sx, 0.45, z); for (const y of [0.03, 0.44, 0.62, 0.88]) { for (const z of [-0.17, 0.05]) t.lada(0.43, 0.026, 0.02, 0.34, y, z); for (const x of [0.14, 0.54]) t.lada(0.02, 0.026, 0.24, x, y, -0.06); } t.lada(0.42, 0.012, 0.23, 0.34, 0.63, -0.06).lada(0.42, 0.012, 0.23, 0.34, 0.45, -0.06); t.klar(fig, tra('o5-stallning', '#5d3a28'));
    const tak = new Samling(); for (const s of [-1, 1]) tak.lada(0.52, 0.016, 0.19, 0.34, 0.93, -0.06 + s * 0.085, [s * 0.42, 0, 0]); tak.klar(fig, yta('o5-tak', { farg: '#4c4a47', korn: 0.6, flack: 0.3, djup: 1.4, rita: (c, N) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#a4a4a4' : '#565656'; c.fillRect(i * N / 16, 0, N / 16, N); } } }));
    const m = new Samling(); m.svarv([[0.045, 0], [0.043, 0.02], [0.036, 0.06], [0.026, 0.085], [0, 0.09]], [0.22, 0.745, 0]).stav([0.22, 0.83, 0], [0.22, 0.88, 0], 0.004); m.lagg(new THREE.CylinderGeometry(0.043, 0.043, 0.012, 28).rotateX(Math.PI / 2), [0.46, 0.79, 0.02]).ring(0.043, 0.006, [0.46, 0.79, 0.02], [0, 0, 0], 30).stav([0.46, 0.83, 0.02], [0.46, 0.88, 0.02], 0.003); m.klar(fig, brons);
    const tr = new Samling().svarv([[0.03, -0.045], [0.044, -0.02], [0.046, 0], [0.044, 0.02], [0.03, 0.045]], [0.34, 0.7, 0], [Math.PI / 2, 0, 0], 26); tr.klar(fig, yta('o5-trumma', { farg: '#7c3a2a', korn: 0.5, flack: 0.3 })); const sk = new Samling(); for (const s of [-1, 1]) sk.lagg(new THREE.CylinderGeometry(0.031, 0.031, 0.004, 24).rotateX(Math.PI / 2), [0.34, 0.7, s * 0.046]); sk.klar(fig, yta('o5-skinn', { farg: '#b7a27a', korn: 0.6 }));
    const d = new Samling().svarv([[0, 0], [0.044, 0], [0.038, 0.05], [0.026, 0.09], [0.013, 0.103], [0.013, 0.108]], [0.33, 0.456, 0], [0, 0, 0], 20).stav([0.31, 0.54, 0.01], [0.29, 0.525, 0.05], 0.009).stav([0.35, 0.54, 0.01], [0.37, 0.525, 0.05], 0.009).lagg(new THREE.SphereGeometry(0.019, 16, 12), [0.33, 0.58, 0]).svarv([[0.019, 0], [0.017, 0.012], [0, 0.02]], [0.33, 0.588, 0], [0, 0, 0], 16); d.klar(fig, tra('o5-docka', '#86623f')); // trädockan utan ansikte
    del(fig, new THREE.BoxGeometry(0.1, 0.036, 0.007), yta('o5-tavla', { farg: '#c3b083', korn: 0.3, mala: (c, N) => { c.strokeStyle = '#4a3420'; c.lineWidth = N * 0.05; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(N * (0.2 + i * 0.2), N * 0.28); c.lineTo(N * (0.2 + i * 0.2), N * 0.72); c.stroke(); } } }), 0.33, 0.525, 0.058);
  },

  // Ibn al-Shatirs solur: en marmorskiva på ungefär två gånger en meter med inristade linjer och en visare parallell med jordaxeln
  'sundial-gnomon'(fig) {
    const rita = (c, N) => { // tre fält med timlinjer och kurvor, ritade i skivans mått så att linjerna blir lika tjocka
      c.setTransform(N / 1.1, 0, 0, N / 0.55, N / 2, 0); c.strokeStyle = '#2e2e2e'; const l = (w, ...p) => { c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); };
      c.lineWidth = 0.006; c.strokeRect(-0.525, 0.025, 1.05, 0.5); c.strokeRect(-0.505, 0.045, 1.01, 0.46);
      const falt = (x, y, s, n) => { for (let i = -n; i <= n; i++) { const v = i / n * 1.12; l(i % 2 ? 0.0026 : 0.0045, [x + Math.sin(v) * 0.09 * s, y + Math.cos(v) * 0.09 * s], [x + Math.tan(v) * 0.24 * s, y + 0.24 * s]); } for (const [d, k] of [[0.115, 0.26], [0.16, 0], [0.235, -0.1]]) { const p = []; for (let i = -20; i <= 20; i++) { const u = i / 20 * 0.42 * s; p.push([x + u, y + d * s + k * u * u / s]); } l(0.0052, ...p); } };
      falt(0, 0.08, 1.35, 12); for (const s of [-1, 1]) { c.lineWidth = 0.004; c.strokeRect(s * 0.4 - 0.085, 0.07, 0.17, 0.14); falt(s * 0.4, 0.068, 0.5, 5); } c.lineWidth = 0.003; for (let i = 0; i < 44; i++) l(0.0028, [-0.49 + i * 0.0228, 0.488], [-0.482 + i * 0.0228, 0.472 + 0.012 * (i % 2)]); c.setTransform(1, 0, 0, 1, 0, 0);
    };
    const marmor = yta('o5-marmor', { farg: '#bdb5a4', N: 1024, korn: 0.35, djup: 1.4, flack: 0.2, glans: 22, rita }), kant = yta('o5-marmorkant', { farg: '#b0a897', korn: 0.8, flack: 0.32 });
    const g = grupp(fig, 0, 0.1, 0); g.rotation.x = 0.0; del(g, new THREE.BoxGeometry(1.1, 0.07, 0.55), [kant, kant, marmor, kant, kant, kant]);
    const under = new Samling(); for (const x of [-0.36, 0.36]) under.lada(0.16, 0.066, 0.42, x, 0.033, 0); under.klar(fig, yta('o5-kvader', { farg: '#8f897c', korn: 1.2, flack: 0.36 }));
    const m = new Samling(), a = 33.5 * Math.PI / 180, z0 = -0.215, L = 0.33, topp = [0, 0.135 + Math.sin(a) * L, z0 + Math.cos(a) * L]; m.stav([0, 0.135, z0], topp, 0.0095, 0.0075, 10); m.stav([0, 0.135, topp[2] - 0.03], [0, topp[1] - 0.02, topp[2] - 0.03], 0.0075); for (const s of [-1, 1]) m.stav([s * 0.4, 0.135, -0.2], [s * 0.4, 0.2, -0.105], 0.0055); m.lagg(new THREE.CylinderGeometry(0.022, 0.026, 0.01, 16), [0, 0.139, topp[2] - 0.03]); m.klar(fig, yta('o5-visare', { farg: '#5a4b30', korn: 0.5, flack: 0.35, glans: 35 }));
  },

  // Den första transistorn 1947: en plasttriangel med guldfolie som en fjäder trycker mot ett block av germanium
  transistor(fig) {
    const st = new Samling(); st.lagg(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 48), [0, 0.0175, 0]).lada(0.07, 0.86, 0.06, -0.33, 0.46, -0.1).lada(0.42, 0.05, 0.06, -0.15, 0.89, -0.1).lada(0.06, 0.05, 0.13, 0.03, 0.89, -0.05); for (const [x, y] of [[-0.33, 0.8], [-0.33, 0.12]]) st.lagg(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 14).rotateX(Math.PI / 2), [x, y, -0.065]); st.klar(fig, stal());
    const kop = new Samling().lada(0.5, 0.035, 0.3, 0.02, 0.055, 0); kop.klar(fig, yta('o5-kopparbas', { farg: '#8c5e42', korn: 0.5, flack: 0.35, glans: 40 }));
    del(fig, ojamn(new THREE.BoxGeometry(0.27, 0.105, 0.19, 10, 5, 8), 0.004, 14, 2), yta('o5-germanium', { farg: '#6d7173', korn: 0.7, flack: 0.35, glans: 60 }), 0.02, 0.125, 0);
    const tri = [[-0.012, 0.0], [0.012, 0.0], [0.25, 0.4], [-0.25, 0.4]], g = grupp(fig, 0.02, 0.181, 0), f = new THREE.ExtrudeGeometry(new THREE.Shape(tri.map(q => new THREE.Vector2(...q))), { depth: 0.09, bevelEnabled: false }).translate(0, 0, -0.045);
    del(g, f, new THREE.MeshPhongMaterial({ color: 0xc9b98e, transparent: true, opacity: 0.72, shininess: 90, specular: 0x9a9484, side: TVA }));
    const guld = new Samling(); for (const s of [-1, 1]) { const l = Math.hypot(0.238, 0.4), v = Math.atan2(0.4, 0.238); guld.lada(l * 0.985, 0.007, 0.094, s * (0.135), 0.2, 0, [0, 0, s * v]); guld.lada(0.075, 0.006, 0.094, s * 0.215, 0.404, 0); } guld.klar(g, yta('o5-guld', { farg: '#c19a45', korn: 0.3, flack: 0.25, glans: 70 }));
    const fj = new Samling(), p = []; for (let i = 0; i <= 120; i++) { const v = i / 120 * TV * 6; p.push([Math.cos(v) * 0.04, 0.405 + i / 120 * 0.285, Math.sin(v) * 0.04]); } fj.ror(p, 0.0085, 240); fj.lagg(new THREE.CylinderGeometry(0.056, 0.056, 0.01, 20), [0, 0.409, 0]); fj.klar(g, stal());
    const tr = new Samling(), kl = new Samling(); for (const s of [-1, 1]) { tr.ror([[0.02 + s * 0.24, 0.59, 0.02], [0.02 + s * 0.31, 0.62, 0.06], [0.02 + s * 0.36, 0.42, 0.13], [0.02 + s * 0.31, 0.12, 0.17], [s * 0.28, 0.05, 0.2]], 0.008, 40); kl.lagg(new THREE.CylinderGeometry(0.026, 0.026, 0.06, 16), [s * 0.28, 0.06, 0.2]); } tr.ror([[0.13, 0.08, 0.13], [0.12, 0.13, 0.2], [0.04, 0.09, 0.27], [0.0, 0.05, 0.29]], 0.008, 24); kl.lagg(new THREE.CylinderGeometry(0.026, 0.026, 0.06, 16), [0, 0.06, 0.29]); tr.klar(fig, yta('o5-koppartrad', { farg: '#9a6540', korn: 0.3, glans: 45 })); kl.klar(fig, massing());
  },

  // Ørsteds försök 1820: en ledning från en voltastapel går över en kompassnål, som vrider sig
  'coil-magnet'(fig) {
    const t = new Samling(); for (const x of [-0.12, 0.5]) { t.stav([x, 0.02, 0], [x, 0.4, 0], 0.016, 0.013, 14); t.svarv([[0, 0], [0.07, 0], [0.07, 0.018], [0.03, 0.032], [0, 0.034]], [x, 0, 0], [0, 0, 0], 28); t.lagg(new THREE.SphereGeometry(0.021, 14, 10), [x, 0.405, 0]); }
    t.svarv([[0, 0], [0.13, 0], [0.13, 0.025], [0, 0.025]], [-0.38, 0, 0], [0, 0, 0], 32).svarv([[0, 0], [0.12, 0], [0.12, 0.02], [0, 0.02]], [-0.38, 0.56, 0], [0, 0, 0], 32); for (let k = 0; k < 3; k++) { const v = k * TV / 3 + 0.4; t.stav([-0.38 + Math.cos(v) * 0.102, 0.02, Math.sin(v) * 0.102], [-0.38 + Math.cos(v) * 0.102, 0.57, Math.sin(v) * 0.102], 0.009, 0.009, 10); }
    t.svarv([[0, 0], [0.165, 0], [0.17, 0.01], [0.17, 0.075], [0.156, 0.075], [0.154, 0.045], [0, 0.045]], [0.19, 0, 0], [0, 0, 0], 48); t.klar(fig, tra('o5-mahogny', '#5c3a26'));
    const cu = new Samling(), zn = new Samling(), klut = new Samling(); for (let i = 0; i < 14; i++) { const y = 0.03 + i * 0.0375; cu.lagg(new THREE.CylinderGeometry(0.08, 0.08, 0.012, 30), [-0.38, y + 0.006, 0]); zn.lagg(new THREE.CylinderGeometry(0.08, 0.08, 0.012, 30), [-0.38, y + 0.018, 0]); klut.lagg(new THREE.CylinderGeometry(0.075, 0.075, 0.0135, 30), [-0.38, y + 0.0307, 0]); }
    cu.ror([[-0.38, 0.55, 0.07], [-0.36, 0.6, 0.12], [-0.25, 0.5, 0.07], [-0.12, 0.415, 0]], 0.0075, 36).stav([-0.12, 0.415, 0], [0.5, 0.415, 0], 0.0085).ror([[0.5, 0.415, 0], [0.57, 0.36, 0.05], [0.56, 0.08, 0.2], [0.35, 0.012, 0.3], [0, 0.012, 0.31], [-0.24, 0.014, 0.2], [-0.31, 0.034, 0.06]], 0.0075, 70); cu.klar(fig, yta('o5-koppartrad', { farg: '#9a6540', korn: 0.3, glans: 45 })); zn.klar(fig, stal()); klut.klar(fig, yta('o5-klut', { farg: '#8b7a5b', korn: 1.2, flack: 0.4 }));
    const ros = yta('o5-ros', { farg: '#c9bc9b', N: 512, korn: 0.3, mala: (c, N) => { c.strokeStyle = '#3f3122'; for (let i = 0; i < 72; i++) { const v = i * TV / 72, r = i % 6 ? 0.44 : 0.4; c.lineWidth = N * (i % 6 ? 0.004 : 0.008); c.beginPath(); c.moveTo(N * (0.5 + Math.cos(v) * r), N * (0.5 + Math.sin(v) * r)); c.lineTo(N * (0.5 + Math.cos(v) * 0.475), N * (0.5 + Math.sin(v) * 0.475)); c.stroke(); } } });
    del(fig, new THREE.CylinderGeometry(0.153, 0.153, 0.003, 48), ros, 0.19, 0.0475, 0); const nal = grupp(fig, 0.19, 0.082, 0), n = new Samling(); nal.rotation.y = 0.42; // nålen vrider sig nästan tvärs mot ledningen
    n.lagg(new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0.142], [0.019, 0], [0, -0.142], [-0.019, 0]].map(q => new THREE.Vector2(...q))), { depth: 0.004, bevelEnabled: true, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 1 }).rotateX(-Math.PI / 2)); n.klar(nal, smide('o5-nal')); const nv = new Samling().svarv([[0, 0], [0.014, 0], [0.009, 0.014], [0, 0.018]], [0.19, 0.084, 0]).stav([0.19, 0.05, 0], [0.19, 0.084, 0], 0.004); nv.klar(fig, massing());
  },

  // Shen Kuos kompass: en magnetiserad nål som hänger i en tråd över en skål med 24 riktningar
  compass(fig) {
    const t = new Samling(); t.lagg(new THREE.CylinderGeometry(0.44, 0.45, 0.035, 56), [0, 0.0175, 0]).ror([[-0.4, 0.03, 0], [-0.405, 0.42, 0], [-0.33, 0.66, 0], [-0.15, 0.78, 0], [0, 0.8, 0], [0.15, 0.78, 0], [0.33, 0.66, 0], [0.405, 0.42, 0], [0.4, 0.03, 0]], 0.012, 60); t.klar(fig, tra('o5-lack', '#5a3526'));
    const ros = yta('o5-rikt', { farg: '#a9a88f', N: 1024, korn: 0.25, glans: 40, flack: 0.16, mala: (c, N) => { const M = N / 2; c.strokeStyle = '#3c3a30'; for (const r of [0.47, 0.37, 0.24]) { c.lineWidth = N * 0.006; c.beginPath(); c.arc(M, M, r * N, 0, 7); c.stroke(); } for (let i = 0; i < 24; i++) { const v = i * TV / 24, w = v + TV / 48, p = (r, a) => [M + Math.cos(a) * r * N, M + Math.sin(a) * r * N]; c.lineWidth = N * 0.005; c.beginPath(); c.moveTo(...p(0.37, v)); c.lineTo(...p(0.47, v)); c.stroke(); c.lineWidth = N * 0.008; c.beginPath(); c.moveTo(...p(0.4, w - 0.05)); c.lineTo(...p(0.44, w - 0.03)); c.moveTo(...p(0.4, w + 0.04)); c.lineTo(...p(0.445, w + 0.01)); c.stroke(); } } });
    del(fig, new THREE.LatheGeometry([[0, 0.036], [0.2, 0.036], [0.31, 0.06], [0.345, 0.115], [0.355, 0.118], [0.35, 0.13], [0.335, 0.122], [0.29, 0.075], [0.27, 0.07]].map(q => new THREE.Vector2(...q)), 60), yta('o5-celadon', { farg: '#7f8a72', korn: 0.3, flack: 0.22, glans: 60, sidor: TVA })); del(fig, new THREE.CylinderGeometry(0.285, 0.285, 0.005, 56), ros, 0, 0.072, 0);
    const n = new Samling(), g = grupp(fig, 0, 0.26, 0); g.rotation.y = 0.75; n.lagg(new THREE.CylinderGeometry(0.002, 0.026, 0.29, 14).rotateZ(Math.PI / 2), [-0.145, 0, 0]).lagg(new THREE.CylinderGeometry(0.026, 0.018, 0.24, 14).rotateZ(Math.PI / 2), [0.12, 0, 0]).lagg(new THREE.SphereGeometry(0.018, 14, 10), [0.24, 0, 0]); n.klar(g, yta('o5-jarnnal', { farg: '#3d3a37', korn: 0.6, flack: 0.35, glans: 40 })); // spetsig i ena änden
    del(fig, new THREE.SphereGeometry(0.034, 16, 12), yta('o5-vax', { farg: '#a98a4c', korn: 0.4, glans: 20 }), 0, 0.268, 0); const l = new Samling().stav([0, 0.27, 0], [0, 0.79, 0], 0.007, 0.007, 6); for (let k = 0; k < 4; k++) l.ring(0.021, 0.0042, [-0.009 + k * 0.006, 0.8, 0], [0, Math.PI / 2, 0], 18); l.klar(fig, yta('o5-trad', { farg: '#c4b48e', korn: 0.4 }));
  },

  // Celsius termometer: ett glasrör med kvicksilver på en träskiva med hundradelad skala, stödd bakifrån
  thermometer(fig) {
    const g = grupp(fig, 0, 0.012, 0.12); g.rotation.x = -0.17; const w = 0.15, H = 1.1, k = [[-w, 0], [w, 0], [w, H - 0.12]]; for (let i = 1; i < 12; i++) k.push([w * Math.cos(i / 12 * Math.PI), H - 0.12 + 0.12 * Math.sin(i / 12 * Math.PI)]); k.push([-w, H - 0.12]); rundskiva(g, k, yta('o5-skiva', { farg: '#694a30', N: 512, korn: 0.5, flack: 0.34, glans: 14, rita: (c, N) => { for (let i = 0; i < 50; i++) { c.strokeStyle = i % 3 ? '#727272' : '#5a5a5a'; c.lineWidth = N * 0.003; c.beginPath(); c.moveTo(i * N / 50, 0); c.quadraticCurveTo(i * N / 50 + N * 0.012 * Math.sin(i), N / 2, i * N / 50, N); c.stroke(); } } }), 0.026, 0.008, 1);
    const sk = yta('o5-skala', { farg: '#cdc09d', N: 1024, korn: 0.25, flack: 0.2, mala: (c, N) => { c.fillStyle = '#3a2d20'; c.fillRect(N * 0.04, N * 0.012, N * 0.92, N * 0.004); c.fillRect(N * 0.04, N * 0.984, N * 0.92, N * 0.004); for (let i = 0; i <= 100; i++) { const y = N * (0.04 + i * 0.0092), l = i % 10 ? (i % 5 ? 0.13 : 0.2) : 0.3; for (const s of [-1, 1]) c.fillRect(s < 0 ? N * (0.38 - l) : N * 0.62, y - N * 0.0012, N * l, N * (i % 10 ? 0.0024 : 0.0046)); } } });
    del(g, new THREE.PlaneGeometry(0.22, 0.74), sk, 0, 0.58, 0.0195);
    const hg = new Samling().stav([0, 0.13, 0.042], [0, 0.62, 0.042], 0.0085, 0.0085, 14).lagg(new THREE.SphereGeometry(0.044, 24, 16), [0, 0.12, 0.05]); hg.klar(g, yta('o5-kvicksilver', { farg: '#a9aaa8', korn: 0.1, flack: 0.15, glans: 110 }));
    const gl = new Samling().stav([0, 0.15, 0.042], [0, 0.985, 0.042], 0.0165, 0.0165, 20).lagg(new THREE.SphereGeometry(0.0165, 16, 10), [0, 0.985, 0.042]).lagg(new THREE.SphereGeometry(0.053, 26, 18), [0, 0.12, 0.05]); gl.klar(g, glas(0.34, THREE.FrontSide));
    const m = new Samling(); for (const y of [0.22, 0.945]) { m.lada(0.09, 0.02, 0.005, 0, y, 0.061); for (const s of [-1, 1]) m.lada(0.02, 0.02, 0.045, s * 0.036, y, 0.04); } m.ring(0.024, 0.006, [0, H + 0.02, 0], [0, 0, 0], 24); m.klar(g, massing());
    const st = new Samling().lagg(new THREE.BoxGeometry(0.08, 0.78, 0.02), [0, 0.37, -0.215], [0.3, 0, 0]); st.klar(fig, tra('o5-stod', '#5a3f29'));
  },
};
