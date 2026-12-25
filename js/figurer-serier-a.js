// Provläget 3D-figurer och serierna i ?prova=animationer (#4904): föremålen och byggnaderna i serierna om buddhismen, mynten, tryckkonsten och skriften.
// Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden ungefär 1. Ingen sockel: föremålen står, lutar eller ligger på marken.
// Formerna följer händelsernas källor och bilder men är illustrationer, inga rekonstruktioner. Skrivtecken är bara streck, aldrig avritade
// tecken eller påhittad text. Källorna står i docs/beslut/2026-12-25-figurer-i-serierna-4904.md. Ytornas struktur ritas i figurer-yta.js.
import { THREE } from './globe.js';
import { yta, mur, pannor, brus3 } from './figurer-yta.js';

const TVA = THREE.DoubleSide;
// Materialen. Dova färger efter foton av liknande material
const Y = {
  sandsten: () => yta('sandsten', { farg: '#bda27a', korn: 0.7 }), polerad: () => yta('polerad', { farg: '#c2a883', korn: 0.25, glans: 25 }),
  gra: () => yta('gra', { farg: '#8d877a', korn: 1 }), block: () => yta('block', { farg: '#9a9181', rita: mur(8, 5), korn: 0.9 }),
  klippa: () => yta('klippa', { farg: '#a57f5e', korn: 1.6, flack: 0.34 }), berg: () => yta('berg', { farg: '#75706a', korn: 1.8, flack: 0.36 }),
  tegel: () => yta('tegel', { farg: '#96634a', rita: mur(26, 12), korn: 0.8, flack: 0.3 }), puts: () => yta('puts', { farg: '#d3cab8', korn: 0.5, flack: 0.14 }),
  tra: () => yta('tra', { farg: '#6e5238', adring: 1.2, korn: 0.3 }), morktra: () => yta('morktra', { farg: '#43352a', adring: 1.1, korn: 0.3 }),
  tak: () => yta('tak', { farg: '#5c5f5f', rita: pannor(30, 9) }), grontak: () => yta('grontak', { farg: '#5a6a58', rita: pannor(30, 9), glans: 20 }),
  spantak: () => yta('spantak', { farg: '#5a4632', rita: pannor(24, 11), adring: 0.6, djup: 0.8 }),
  guld: () => yta('guld', { farg: '#9f8450', korn: 0.35, flack: 0.16, glans: 40 }), guldtak: () => yta('guldtak', { farg: '#917443', rita: pannor(26, 7), glans: 25 }),
  brons: () => yta('brons', { farg: '#5d5546', korn: 1.3, flack: 0.4, glans: 25, mala: patina }), morkt: () => yta('morkt', { farg: '#2a231c', korn: 0.4 }),
  papper: () => yta('papper', { farg: '#cfc09a', korn: 0.3, flack: 0.16, sidor: TVA }), skinn: () => yta('skinn', { farg: '#5b3d2a', korn: 0.9 }),
  ben: () => yta('ben', { farg: '#cbb891', korn: 0.6, flack: 0.3 }), elfenben: () => yta('elfenben', { farg: '#cdbd98', korn: 0.3, flack: 0.2 }),
  barr: () => yta('barr', { farg: '#46553a', korn: 1.8, flack: 0.4 }), rott: () => yta('rott', { farg: '#7c3b2e', korn: 0.5 }),
};
/** Ärg i fläckar på brons. */
function patina(c, N) { for (let i = 0; i < 26; i++) { const x = (i * 97) % N, y = (i * 61) % N, r = 10 + (i * 13) % 26, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(84,116,98,.6)'); g.addColorStop(1, 'rgba(84,116,98,0)'); c.fillStyle = g; c.fillRect(0, 0, N, N); } }

/** Skrivtecken som korta streck i rader: visar att något är skrivet, inte vad. */
function streck(c, x0, y0, b, h, rader, per, tjock = 0.013, fro = 1) {
  const N = c.canvas.width, sl = i => { const v = Math.sin(i * 12.9 + fro * 4.7) * 9301; return v - Math.floor(v); };
  c.lineWidth = tjock * N;
  for (let r = 0; r < rader; r++) for (let i = 0; i < per; i++) {
    const k = r * per + i, cx = (x0 + (i + 0.5) * b / per) * N, cy = (y0 + (r + 0.5) * h / rader) * N, lx = b / per * 0.34 * N, ly = h / rader * 0.34 * N;
    c.beginPath();
    for (let j = 0; j < 2 + (sl(k) > 0.5); j++) { c.moveTo(cx + (sl(k + j * 7) - 0.5) * 2 * lx, cy + (sl(k + j * 11) - 0.5) * 2 * ly); c.lineTo(cx + (sl(k + j * 17 + 3) - 0.5) * 2 * lx, cy + (sl(k + j * 23 + 5) - 0.5) * 2 * ly); }
    c.stroke();
  }
}
/** En fylld form ur punkter i 0–1, mjukt rundad. */
function form(c, punkter, farg) {
  const N = c.canvas.width, p = punkter.map(([x, y]) => [x * N, y * N]), mitt = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.fillStyle = farg; c.beginPath(); c.moveTo(...mitt(p.at(-1), p[0])); p.forEach((q, i) => c.quadraticCurveTo(...q, ...mitt(q, p[(i + 1) % p.length]))); c.fill();
}
const linje = (c, punkter, tjock, farg) => { const N = c.canvas.width; c.strokeStyle = farg; c.lineWidth = tjock * N; c.beginPath(); punkter.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * N, y * N)); c.stroke(); };
const rund = (c, x, y, r, farg) => { const N = c.canvas.width; c.fillStyle = farg; c.beginPath(); c.arc(x * N, y * N, r * N, 0, 7); c.fill(); };
/** Ryttare till häst i präglad relief, som siluett. */
function ryttare(c, fana) {
  const H = '#e6e6e6';
  form(c, [[0.23, 0.47], [0.32, 0.43], [0.46, 0.46], [0.56, 0.42], [0.63, 0.32], [0.69, 0.23], [0.73, 0.24], [0.78, 0.31], [0.85, 0.37], [0.84, 0.42], [0.77, 0.41], [0.73, 0.42], [0.7, 0.52], [0.63, 0.61], [0.46, 0.63], [0.34, 0.61], [0.25, 0.6], [0.21, 0.54]], H); // häst i språng
  for (const b of [[[0.23, 0.52], [0.34, 0.54], [0.31, 0.64], [0.24, 0.7], [0.17, 0.79], [0.13, 0.78], [0.18, 0.68]], [[0.29, 0.54], [0.39, 0.56], [0.37, 0.68], [0.31, 0.75], [0.27, 0.83], [0.23, 0.82], [0.27, 0.72]], [[0.59, 0.54], [0.69, 0.5], [0.75, 0.57], [0.83, 0.57], [0.85, 0.64], [0.81, 0.65], [0.79, 0.61], [0.71, 0.62]], [[0.55, 0.56], [0.65, 0.56], [0.67, 0.66], [0.74, 0.69], [0.73, 0.76], [0.69, 0.75], [0.67, 0.72], [0.6, 0.69]], [[0.24, 0.47], [0.18, 0.46], [0.11, 0.54], [0.08, 0.66], [0.13, 0.63], [0.18, 0.54]]]) form(c, b, H);
  form(c, [[0.41, 0.48], [0.4, 0.38], [0.42, 0.28], [0.47, 0.26], [0.52, 0.28], [0.54, 0.36], [0.52, 0.48], [0.47, 0.5]], '#fff'); form(c, [[0.435, 0.2], [0.46, 0.155], [0.5, 0.16], [0.525, 0.2], [0.515, 0.24], [0.48, 0.265], [0.445, 0.245]], '#fff');
  form(c, [[0.44, 0.45], [0.53, 0.45], [0.55, 0.55], [0.51, 0.65], [0.55, 0.69], [0.49, 0.7], [0.47, 0.64], [0.49, 0.55]], '#fff'); form(c, [[0.5, 0.31], [0.55, 0.35], [0.63, 0.35], [0.63, 0.385], [0.54, 0.4], [0.49, 0.36]], '#fff'); linje(c, [[0.62, 0.37], [0.74, 0.39]], 0.008, '#fff');
  if (fana) { linje(c, [[0.6, 0.42], [0.56, 0.1]], 0.014, '#fff'); form(c, [[0.56, 0.1], [0.36, 0.1], [0.28, 0.17], [0.4, 0.19], [0.58, 0.2]], '#ddd'); }
}

export function serierA() {
  const del = (fig, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); fig.add(m); return m; };
  const grupp = (fig, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); fig.add(g); return g; };
  /** Låda där ytans struktur har samma skala på alla sidor. */
  const box = (fig, b, h, d, mat, x, y, z = 0) => {
    const geo = new THREE.BoxGeometry(b, h, d), uv = geo.attributes.uv, m = [[d, h], [d, h], [b, d], [b, d], [b, h], [b, h]];
    for (let i = 0; i < uv.count; i++) { const [u, v] = m[i >> 2]; uv.setXY(i, uv.getX(i) * u + x, uv.getY(i) * v + y); }
    return del(fig, geo, mat, x, y, z);
  };
  const cyl = (fig, rTopp, rBas, h, mat, x, y, z = 0, n = 20) => {
    const geo = new THREE.CylinderGeometry(rTopp, rBas, h, n), uv = geo.attributes.uv; // manteln först, sedan locken
    for (let i = 0; i < (n + 1) * 2; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(rBas * 6)), uv.getY(i) * h);
    return del(fig, geo, mat, x, y, z);
  };
  const svarv = (fig, profil, mat, x = 0, y = 0, z = 0, n = 28) => del(fig, new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), n), mat, x, y, z);
  const klot = (fig, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = del(fig, new THREE.SphereGeometry(r, 16, 12), mat, x, y, z); m.scale.set(sx, sy, sz); return m; };
  const skiva = (fig, b, h, mat, x, y, z) => del(fig, new THREE.PlaneGeometry(b, h), mat, x, y, z);
  /** En platt form i x–y-planet med djupet d och mjuka kanter, centrerad i z. */
  const platt = (fig, punkter, d, mat, x = 0, y = 0, z = 0, fas = 0.02, runt = false) => {
    const p = punkter.map(q => new THREE.Vector2(...q)), s = runt ? new THREE.Shape(new THREE.SplineCurve([...p, p[0]]).getPoints(p.length * 5)) : new THREE.Shape(p);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * fas, bevelEnabled: true, bevelSize: fas, bevelThickness: fas, bevelSegments: 3 });
    geo.translate(0, 0, fas - d / 2);
    return del(fig, geo, mat, x, y, z);
  };
  /** Ojämn sten: ytan skjuts ut och in med brus som bara beror på läget, så att den inte spricker i hörnen. */
  const sten = (fig, geo, mat, styrka, skala, x = 0, y = 0, z = 0, fro = 0) => {
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = q => styrka * (brus3(v.x * skala + q, v.y * skala, v.z * skala + q, fro) + 0.5 * brus3(v.x * skala * 2.7, v.y * skala * 2.7 + q, v.z * skala * 2.7, fro + 5)); p.setXYZ(i, v.x + n(1), v.y + n(20) * 0.6, v.z + n(40)); }
    geo.computeVertexNormals();
    return del(fig, geo, mat, x, y, z);
  };
  /** Fyrsidigt tak med svängt fall. b och d är måtten vid takfoten, h höjden, topp hur stor del av bredden som är kvar överst. */
  const tak = (fig, b, d, h, mat, x, y, z = 0, topp = 0.1, svang = 0.35) => {
    const n = 8, pos = [], uv = [], kant = t => { const k = 1 - (1 - topp) * t; return [b / 2 * k, d / 2 * k, h * (t - svang * t * (1 - t)) ]; };
    for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) {
      const [b0, d0, y0] = kant(i / n), [b1, d1, y1] = kant((i + 1) / n), lyft = i ? 0 : h * 0.14; // hörnen svänger upp lite
      const P = (bb, dd, yy, sid) => [[sid * bb, yy, dd], [dd * 0 + bb, yy, -sid * dd], [-sid * bb, yy, -dd], [-bb, yy, sid * dd]][s];
      const A = P(b0, d0, y0 + lyft, -1), B = P(b0, d0, y0 + lyft, 1), C = P(b1, d1, y1, 1), D = P(b1, d1, y1, -1), M = A.map((v, k) => k === 1 ? y0 : (v + B[k]) / 2), l = s % 2 ? d : b;
      for (const [q, u, v] of [[A, 0, 0], [M, 0.5, 0], [D, 0, 1], [M, 0.5, 0], [C, 1, 1], [D, 0, 1], [M, 0.5, 0], [B, 1, 0], [C, 1, 1]]) { pos.push(...q); uv.push((u - 0.5) * l * (1 - (i + v) / n * (1 - topp)), (i + v) / n * h * 2); }
    }
    const topY = kant(1), geo = new THREE.BufferGeometry();
    pos.push(-topY[0], topY[2], topY[1], topY[0], topY[2], topY[1], topY[0], topY[2], -topY[1], -topY[0], topY[2], topY[1], topY[0], topY[2], -topY[1], -topY[0], topY[2], -topY[1]); uv.push(...Array(12).fill(0));
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
    const m = del(fig, geo, mat, x, y, z); m.material.side = TVA; return m;
  };
  /** Vägg med stolpar och mörka öppningar, som tunna delar framför väggen på två synliga sidor. */
  const oppningar = (fig, b, h, d, y, n, bredd, hojd, mat = Y.morkt()) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5; skiva(fig, bredd, hojd, mat, t * b, y, d / 2 + 0.003); const s = skiva(fig, bredd, hojd, mat, b / 2 + 0.003, y, t * d); s.rotation.y = Math.PI / 2; const v = skiva(fig, bredd, hojd, mat, -b / 2 - 0.003, y, t * d); v.rotation.y = -Math.PI / 2; } };
  /** Ett mynt: tjocklek, ojämn kant och präglad framsida, med mitten i origo och framsidan mot +z. */
  const mynt = (fig, namn, farg, r, { rita, ojamn = 0.02, tjock = 0.09, djup = 1.5, glans = 45, mala } = {}) => {
    const n = 48, kant = i => r * (1 + ojamn * (Math.sin(i / n * 12.57 + 1) + 0.6 * Math.sin(i / n * 31.4 + 2))), s = new THREE.Shape(Array.from({ length: n }, (_, i) => new THREE.Vector2(Math.cos(i / n * Math.PI * 2) * kant(i), Math.sin(i / n * Math.PI * 2) * kant(i))));
    const geo = new THREE.ExtrudeGeometry(s, { depth: tjock - 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 4 }); geo.translate(0, 0, 0.015 - tjock / 2);
    const g = grupp(fig); del(g, geo, yta(`${namn}-kant`, { farg, korn: 0.7, flack: 0.3, glans }));
    const fram = new THREE.CircleGeometry(r * 0.985, 40);
    del(g, fram, yta(namn, { farg, rita: (c, N) => { c.fillStyle = '#707070'; c.fillRect(0, 0, N, N); rita(c, N); }, mala, djup, korn: 0.5, flack: 0.26, glans }), 0, 0, tjock / 2 + 0.002);
    return g;
  };
  /** Mynt som ligger på marken i en liten hög, och ett som lutar mot dem så att framsidan syns. */
  const mynthog = (fig, namn, farg, val) => {
    const kant = yta(`${namn}-kant`, { farg, korn: 0.7, flack: 0.3, glans: 45 }), r = val.r ?? 0.42;
    for (const [x, y, z, l] of [[-0.12, 0.035, -0.34, 0], [0.2, 0.035, -0.3, 0], [0.02, 0.1, -0.33, 0.06], [-0.08, 0.17, -0.36, -0.05]]) cyl(fig, r * 0.62, r * 0.63, 0.06, kant, x, y, z, 32).rotation.z = l;
    const m = mynt(fig, namn, farg, r, val); m.position.set(0, r * 0.95, 0); m.rotation.x = -0.3; return m;
  };
  const parlrand = (c, n = 44, r = 0.46) => { for (let i = 0; i < n; i++) rund(c, 0.5 + Math.cos(i / n * 6.283) * r, 0.5 + Math.sin(i / n * 6.283) * r, 0.011, '#f0f0f0'); };
  /** Omskrift på mynt: jämna korta streck runt kanten, aldrig bokstäver. */
  const omskrift = (c, r = 0.42, n = 26, tjock = 0.014) => { const N = c.canvas.width; c.strokeStyle = '#e4e4e4'; c.lineWidth = tjock * N; for (let i = 0; i < n * 1.5; i++) { if (i % 9 === 8) continue; const v = i / n / 1.5 * 6.283, x = Math.cos(v), y = Math.sin(v); c.beginPath(); c.moveTo((0.5 + x * (r - 0.018)) * N, (0.5 + y * (r - 0.018)) * N); c.lineTo((0.5 + x * (r + 0.018)) * N, (0.5 + y * (r + 0.018)) * N); c.stroke(); } };
  const ring = (c, r, tjock, farg) => { const N = c.canvas.width; c.strokeStyle = farg; c.lineWidth = tjock * N; c.beginPath(); c.arc(N / 2, N / 2, r * N, 0, 7); c.stroke(); };
  /** Blad som buktar: y ges av profil(u) med u 0–1 längs x. */
  const blad = (fig, b, d, profil, mat, x = 0, y = 0, z = 0) => { const geo = new THREE.PlaneGeometry(b, d, 24, 1); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, profil(p.getX(i) / b + 0.5)); geo.computeVertexNormals(); return del(fig, geo, mat, x, y, z); };
  /** Stupa: klockformad kropp, fyrkantig krans och ringar som smalnar av till en spets. */
  const stupa = (fig, r, h, mat, topp, x, y, z) => { svarv(fig, [[r * 1.25, 0], [r * 1.25, h * 0.08], [r * 1.05, h * 0.1], [r * 1.05, h * 0.17], [r * 0.86, h * 0.19], [r, h * 0.3], [r * 0.96, h * 0.42], [r * 0.7, h * 0.52], [r * 0.3, h * 0.56]], mat, x, y, z, 16); box(fig, r * 0.62, h * 0.07, r * 0.62, mat, x, y + h * 0.59, z); svarv(fig, [[r * 0.26, 0], [r * 0.2, h * 0.12], [r * 0.12, h * 0.24], [0.002, h * 0.38]], topp, x, y + h * 0.62, z, 10); };

  return {
    // Asoka: slät, polerad pelare med klockformad lotus, rund platta med hjul och fyra lejon rygg mot rygg (kapitälet från Sarnath)
    'lion-pillar'(fig) {
      const p = yta('pelarsten', { farg: '#a68a66', korn: 0.3, glans: 25 }), man = yta('man', { farg: '#97794f', glans: 20, djup: 0.9, rita: (c, N) => { for (let i = 0; i < 26; i++) for (let k = 0; k < 6; k++) { const x = (i + (k % 2) / 2) * N / 26, y = k * N / 6; c.strokeStyle = i % 2 ? '#dcdcdc' : '#5a5a5a'; c.lineWidth = N / 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + N / 40, y + N / 12, x - N / 90, y + N / 6); c.stroke(); } } });
      const blad = yta('lotus', { farg: '#a58964', glans: 25, djup: 0.6, rita: (c, N) => { for (let i = 0; i < 16; i++) { const g = c.createLinearGradient(i * N / 16, 0, (i + 1) * N / 16, 0); g.addColorStop(0, '#303030'); g.addColorStop(0.5, '#eee'); g.addColorStop(1, '#303030'); c.fillStyle = g; c.fillRect(i * N / 16, 0, N / 16, N); } } });
      cyl(fig, 0.085, 0.115, 0.86, p, 0, 0.43, 0, 32);
      svarv(fig, [[0.09, 0], [0.12, 0.015], [0.175, 0.05], [0.185, 0.1], [0.15, 0.17], [0.115, 0.215], [0.12, 0.235]], blad, 0, 0.85, 0, 36);
      const platta = yta('hjulplatta', { farg: '#a58964', glans: 25, djup: 1.5, rita: (c, N) => { for (let i = 0; i < 4; i++) { const x = (i + 0.5) * N / 4; c.strokeStyle = '#f4f4f4'; c.lineWidth = 7; c.beginPath(); c.ellipse(x, N / 2, N * 0.058, N * 0.36, 0, 0, 7); c.stroke(); c.lineWidth = 2; for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(x, N / 2); c.lineTo(x + Math.cos(k * 0.5236) * N * 0.055, N / 2 + Math.sin(k * 0.5236) * N * 0.34); c.stroke(); } } c.fillStyle = '#eee'; c.fillRect(0, 0, N, 12); c.fillRect(0, N - 12, N, 12); } });
      del(fig, new THREE.CylinderGeometry(0.2, 0.2, 0.105, 36), platta, 0, 1.135, 0);
      for (let i = 0; i < 4; i++) {
        const l = grupp(fig, 0, 1.187, 0); l.rotation.y = i * Math.PI / 2;
        // Sittande lejons framdel: bröstet går ner mellan bringan och benen, manen ligger i lockar, långt nosparti
        klot(l, 0.1, man, 0, 0.215, 0.035, 1.0, 1.55, 1.0); klot(l, 0.085, p, 0, 0.09, 0.07, 1.0, 1.15, 0.85); klot(l, 0.082, man, 0, 0.31, 0.055, 1.12, 1.05, 0.92);
        for (const s of [-1, 1]) { svarv(l, [[0.03, 0], [0.026, 0.04], [0.028, 0.1], [0.036, 0.16], [0.02, 0.2]], p, s * 0.05, 0.004, 0.122, 14); const t = klot(l, 0.032, p, s * 0.05, 0.014, 0.155, 0.95, 0.5, 1.35); t.rotation.x = 0; klot(l, 0.018, p, s * 0.05, 0.382, 0.07, 1, 1, 0.55); }
        klot(l, 0.055, p, 0, 0.325, 0.105, 1, 0.95, 0.95); klot(l, 0.034, p, 0, 0.312, 0.155, 1.0, 0.8, 1.15); klot(l, 0.03, p, 0, 0.284, 0.14, 0.95, 0.55, 1.2); // panna, nos, underkäke
        klot(l, 0.024, Y.skinn(), 0, 0.297, 0.158, 1.05, 0.28, 1.1); klot(l, 0.013, Y.gra(), 0, 0.326, 0.187, 1.25, 0.7, 0.6);
        for (const s of [-1, 1]) klot(l, 0.0085, Y.skinn(), s * 0.026, 0.342, 0.146, 1.2, 0.7, 0.7);
      }
    },
    // Kanishkas stupa: korsformad stensockel, högt trätorn och förgyllda ringar överst (tornet är känt ur resenärers berättelser)
    'tower-stupa'(fig) {
      const b = Y.block(), t = Y.tra();
      box(fig, 1.05, 0.1, 0.46, b, 0, 0.05); box(fig, 0.46, 0.1, 1.05, b, 0, 0.05); box(fig, 0.7, 0.1, 0.7, b, 0, 0.05); box(fig, 0.6, 0.1, 0.6, b, 0, 0.15);
      for (let i = 0; i < 5; i++) {
        const w = 0.44 - i * 0.062, y = 0.2 + i * 0.172;
        box(fig, w, 0.13, w, t, 0, y + 0.065); oppningar(fig, w * 0.96, 0.13, w, y + 0.06, 3, w * 0.17, 0.075);
        for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(fig, 0.011, 0.012, 0.13, Y.morktra(), x * w * 0.5, y + 0.065, z * w * 0.5, 8);
        box(fig, w + 0.07, 0.014, w + 0.07, Y.morktra(), 0, y + 0.124); tak(fig, w + 0.17, w + 0.17, 0.062, Y.spantak(), 0, y + 0.125, 0, 0.62, 0.3);
      }
      cyl(fig, 0.007, 0.014, 0.44, Y.guld(), 0, 1.24, 0, 8);
      for (let i = 0; i < 5; i++) svarv(fig, [[0.012, 0.016], [0.078 - i * 0.012, 0.006], [0.08 - i * 0.012, 0], [0.012, 0.004]], Y.guld(), 0, 1.1 + i * 0.062, 0, 20);
      klot(fig, 0.016, Y.guld(), 0, 1.465, 0);
    },
    // Bamiyan: två höga nischer av olika höjd i en klippvägg, med en stående staty i vardera. Inga ansikten.
    'cliff-niches'(fig) {
      const k = Y.klippa(), geo = new THREE.BoxGeometry(1.4, 1.05, 0.34, 46, 36, 8), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { // nischerna trycks in i framsidan, och krönet görs ojämnt
        let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        if (y > 0.2) y += (y - 0.2) * 0.35 * brus3(x * 3, 0, 1, 2) - (y - 0.2) * 0.12;
        if (y < 0) z += z > 0 ? -y * 0.12 : 0;
        p.setXYZ(i, x, y, z);
      }
      sten(fig, geo, k, 0.022, 7, 0, 0.525, -0.1);
      const kladnad = yta('kladnad', { farg: '#b48f68', djup: 0.8, korn: 0.8, rita: (c, N) => { for (let i = 0; i < 15; i++) { c.strokeStyle = i % 2 ? '#e0e0e0' : '#404040'; c.lineWidth = N / 40; c.beginPath(); c.moveTo(0, i * N / 13 - 20); c.quadraticCurveTo(N / 4, i * N / 13 + 26, N / 2, i * N / 13 - 20); c.quadraticCurveTo(N * 0.75, i * N / 13 + 26, N, i * N / 13 - 20); c.stroke(); } } });
      const inne = yta('nisch', { farg: '#4a3526', korn: 1.2, flack: 0.3 });
      for (const [x, h] of [[-0.34, 0.84], [0.36, 0.58]]) {
        const b = h * 0.4, r = b / 2, f = new THREE.Shape(); // treklöverformad överdel
        f.moveTo(-r, 0); f.lineTo(r, 0); f.lineTo(r * 0.94, h * 0.7); f.quadraticCurveTo(r * 1.02, h * 0.78, r * 0.55, h * 0.82); f.quadraticCurveTo(r * 0.5, h, 0, h); f.quadraticCurveTo(-r * 0.5, h, -r * 0.55, h * 0.82); f.quadraticCurveTo(-r * 1.02, h * 0.78, -r * 0.94, h * 0.7);
        del(fig, new THREE.ShapeGeometry(f, 10), inne, x, 0.01, 0.128);
        const s = grupp(fig, x, 0.01, 0.125); s.scale.set(1, 1, 0.55);
        svarv(s, [[h * 0.1, 0], [h * 0.105, h * 0.05], [h * 0.115, h * 0.3], [h * 0.12, h * 0.5], [h * 0.125, h * 0.62], [h * 0.085, h * 0.7], [h * 0.036, h * 0.72], [h * 0.034, h * 0.76]], kladnad, 0, 0, 0, 22);
        klot(s, h * 0.056, k, 0, h * 0.8, 0, 0.9, 1.15, 1); klot(s, h * 0.026, k, 0, h * 0.87, 0);
      }
      for (const [x, y, r] of [[0.0, 0.26, 0.022], [0.05, 0.47, 0.028], [0.08, 0.2, 0.02], [0.6, 0.3, 0.02], [-0.6, 0.42, 0.024], [0.0, 0.7, 0.024], [0.22, 0.74, 0.02], [0.63, 0.55, 0.018], [-0.61, 0.2, 0.018]]) { const o = klot(fig, r, inne, x, y, 0.1, 0.85, 1.2, 0.6); o.renderOrder = 1; } // grottor
    },
    // Horyu-ji: femvåningspagod där översta våningen är mycket mindre än den nedersta
    'five-storey-pagoda'(fig) {
      const vagg = yta('pagodvagg', { farg: '#cfc4ae', korn: 0.4, mala: (c, N) => { c.fillStyle = '#6b4630'; for (let i = 0; i < 4; i++) c.fillRect(i * N / 3 - N / 26, 0, N / 13, N); c.fillRect(0, 0, N, N / 9); c.fillRect(0, N * 0.72, N, N / 14); c.fillStyle = '#3a2a20'; c.fillRect(N * 0.4, N * 0.14, N * 0.2, N * 0.58); } });
      box(fig, 0.72, 0.05, 0.72, Y.block(), 0, 0.025); box(fig, 0.6, 0.04, 0.6, Y.block(), 0, 0.07); box(fig, 0.14, 0.05, 0.12, Y.gra(), 0, 0.02, 0.4);
      for (let i = 0; i < 5; i++) {
        const w = 0.42 - i * 0.052, y = 0.09 + i * 0.215;
        del(fig, new THREE.BoxGeometry(w, 0.12, w), vagg, 0, y + 0.06, 0);
        box(fig, w + 0.06, 0.018, w + 0.06, Y.tra(), 0, y + 0.127); box(fig, w + 0.14, 0.014, w + 0.14, Y.tra(), 0, y + 0.143); // konsolerna under taket
        tak(fig, w + 0.42, w + 0.42, 0.115, Y.tak(), 0, y + 0.138, 0, 0.36, 0.55);
        if (i) box(fig, w + 0.08, 0.03, w + 0.08, Y.tra(), 0, y + 0.012);
      }
      cyl(fig, 0.007, 0.012, 0.34, Y.brons(), 0, 1.3, 0, 8);
      for (let i = 0; i < 9; i++) svarv(fig, [[0.01, 0.006], [0.036 - i * 0.0015, 0.003], [0.01, 0]], Y.brons(), 0, 1.2 + i * 0.023, 0, 16);
      klot(fig, 0.014, Y.guld(), 0, 1.475, 0);
    },
    // Somapura: korsformat, avtrappat tempel mitt på en fyrkantig gård med rader av celler runt om
    'cross-terrace'(fig) {
      const t = Y.tegel(), cell = Y.morkt();
      for (const s of [-1, 1]) {
        box(fig, 1.24, 0.075, 0.13, t, 0, 0.037, s * 0.56); box(fig, 0.13, 0.075, 1.0, t, s * 0.56, 0.037, 0);
        for (let i = 0; i < 11; i++) { box(fig, 0.05, 0.02, 0.07, cell, -0.5 + i * 0.1, 0.0665, s * 0.56); box(fig, 0.07, 0.02, 0.05, cell, s * 0.56, 0.0665, -0.42 + i * 0.084); }  // cellerna, öppna uppåt
      }
      box(fig, 0.2, 0.13, 0.19, t, 0, 0.065, 0.58);                                                                              // porten
      const m = (l, b, h, y) => { box(fig, l, h, b, t, 0, y + h / 2); box(fig, b, h, l, t, 0, y + h / 2); box(fig, (l + b) * 0.52, h * 0.98, (l + b) * 0.52, t, 0, y + h / 2); };
      m(0.72, 0.24, 0.12, 0); m(0.54, 0.19, 0.12, 0.12); m(0.36, 0.13, 0.11, 0.24);
      for (let i = 0; i < 9; i++) box(fig, 0.1, 0.026, 0.03, t, 0, 0.013 + i * 0.026, 0.47 - i * 0.025);
      sten(fig, new THREE.BoxGeometry(0.17, 0.2, 0.17, 8, 8, 8), t, 0.02, 9, 0, 0.43, 0);                                       // den raserade överdelen
    },
    // Diamantsutran: en till hälften utrullad bokrulle som ligger på marken, med en bild först och text därefter, som streck
    'printed-scroll'(fig) {
      const ark = yta('sutra', { farg: '#cbb98e', N: 512, korn: 0.3, flack: 0.24, sidor: TVA, mala: (c, N) => {
        c.strokeStyle = 'rgba(46,38,28,.85)'; streck(c, 0.03, 0.1, 0.5, 0.8, 9, 10, 0.0055, 3);
        c.lineWidth = 2; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo((0.03 + i * 0.05) * N, 0.08 * N); c.lineTo((0.03 + i * 0.05) * N, 0.92 * N); c.globalAlpha = 0.25; c.stroke(); c.globalAlpha = 1; }
        c.fillStyle = 'rgba(120,104,72,.35)'; c.fillRect(0.57 * N, 0.06 * N, 0.4 * N, 0.88 * N); c.lineWidth = 4; c.strokeRect(0.57 * N, 0.06 * N, 0.4 * N, 0.88 * N);  // bilden, bara antydd
        c.lineWidth = 1.6; for (let i = 0; i < 60; i++) { const x = 0.6 + ((i * 37) % 34) / 100, y = 0.12 + ((i * 53) % 76) / 100; c.beginPath(); c.arc(x * N, y * N, 6 + (i * 7) % 16, i, i + 2.6); c.stroke(); }
        c.lineWidth = 3; c.beginPath(); c.arc(0.77 * N, 0.4 * N, 34, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0.7 * N, 0.72 * N); c.quadraticCurveTo(0.77 * N, 0.4 * N, 0.84 * N, 0.72 * N); c.stroke(); } });
      const g = grupp(fig, 0, 0.2, 0); g.rotation.x = 0.5;
      const buk = u => 0.02 + 0.05 * Math.sin(u * 9) * (1 - u) + 0.03 * Math.pow(2 * u - 1, 4);
      blad(g, 1.1, 0.62, buk, ark);
      for (const [x, r] of [[-0.56, 0.085], [0.56, 0.04]]) { const v = cyl(g, r, r, 0.62, Y.papper(), x, r * 0.7, 0, 24); v.rotation.x = Math.PI / 2; const s = cyl(g, 0.02, 0.02, 0.74, Y.morktra(), x, r * 0.7, 0, 12); s.rotation.x = Math.PI / 2; }
    },
    // Tripitaka Koreana: avlånga träblock med handtag i ändarna, det främsta med skurna tecken som streck
    'print-block'(fig) {
      const snidat = yta('tryckblock', { farg: '#4d3b2b', N: 512, adring: 0.7, djup: 1.5, korn: 0.2, glans: 12, rita: (c, N) => { c.fillStyle = '#4c4c4c'; c.fillRect(0.02 * N, 0.05 * N, 0.96 * N, 0.9 * N); c.strokeStyle = '#f0f0f0'; streck(c, 0.03, 0.07, 0.94, 0.86, 11, 22, 0.006, 5); } });
      const block = (x, y, z, rx, ry, fram) => {
        const g = grupp(fig, x, y, z); g.rotation.set(rx, ry, 0);
        box(g, 1.0, 0.34, 0.05, Y.morktra(), 0, 0.19); for (const s of [-1, 1]) { box(g, 0.06, 0.38, 0.085, Y.tra(), s * 0.52, 0.19); for (const y1 of [0.05, 0.33]) box(g, 0.064, 0.03, 0.09, Y.brons(), s * 0.52, y1); }
        if (fram) skiva(g, 0.96, 0.32, snidat, 0, 0.19, 0.027);
      };
      block(0.05, 0, -0.17, -0.12, 0.04); block(-0.03, 0, -0.06, -0.16, -0.03); block(0, 0, 0.08, -0.3, 0, true);
    },
    // Pha That Luang: förgylld stupa i tre avsatser, spetsig mitt och små stupor runt om (dagens form är från 1900-talet)
    'lotus-spire'(fig) {
      const g = Y.guld(), rand = yta('guldmur', { farg: '#9a7f4c', glans: 35, djup: 1.2, rita: (c, N) => { for (let i = 0; i < 16; i++) { c.fillStyle = '#e8e8e8'; c.beginPath(); c.moveTo(i * N / 16, N); c.lineTo(i * N / 16, N * 0.3); c.quadraticCurveTo((i + 0.5) * N / 16, 0, (i + 1) * N / 16, N * 0.3); c.lineTo((i + 1) * N / 16, N); c.fill(); c.strokeStyle = '#404040'; c.lineWidth = 3; c.stroke(); } } });
      for (const [b, h, y] of [[1.08, 0.09, 0], [0.82, 0.11, 0.09], [0.56, 0.1, 0.2]]) { del(fig, new THREE.BoxGeometry(b, h, b), rand, 0, y + h / 2, 0); box(fig, b + 0.03, 0.016, b + 0.03, g, 0, y + h); }
      for (const s of [-1, 1]) { box(fig, 0.16, 0.14, 0.1, g, s * 0, 0.07, s * 0.55); tak(fig, 0.22, 0.16, 0.08, Y.guldtak(), 0, 0.14, s * 0.55, 0.1, 0.5); box(fig, 0.1, 0.14, 0.16, g, s * 0.55, 0.07); tak(fig, 0.16, 0.22, 0.08, Y.guldtak(), s * 0.55, 0.14, 0, 0.1, 0.5); }
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) for (const [x, z] of [[-0.345 + i * 0.115, s * 0.345], [s * 0.345, -0.345 + i * 0.115]]) svarv(fig, [[0.034, 0], [0.036, 0.03], [0.024, 0.06], [0.014, 0.1], [0.002, 0.2]], g, x, 0.205, z, 8);
      const m = svarv(fig, [[0.24, 0], [0.25, 0.03], [0.2, 0.08], [0.215, 0.15], [0.2, 0.24], [0.13, 0.33], [0.075, 0.42], [0.06, 0.5], [0.075, 0.54], [0.05, 0.6], [0.028, 0.74], [0.012, 0.86], [0.001, 0.98]], g, 0, 0.3, 0, 4); m.rotation.y = Math.PI / 4; m.geometry = m.geometry.toNonIndexed(); m.geometry.computeVertexNormals();
    },
    // Erdene Zuu: mur med en rad vita stupor, och ett tempel med svängt grönt tegeltak innanför
    'stupa-wall'(fig) {
      const trappa = Y.block(), vagg = yta('tempelvagg', { farg: '#80402f', korn: 0.5, mala: (c, N) => { for (let i = 0; i < 6; i++) { c.fillStyle = '#4d2a20'; c.fillRect(i * N / 6, 0, N / 28, N); c.fillStyle = '#2d201a'; c.fillRect((i + 0.3) * N / 6, N * 0.32, N / 11, N * 0.5); } c.fillStyle = '#4b6157'; c.fillRect(0, 0, N, N * 0.14); } });
      box(fig, 0.72, 0.05, 0.42, trappa, 0, 0.025, -0.2);
      del(fig, new THREE.BoxGeometry(0.58, 0.19, 0.3), vagg, 0, 0.145, -0.2); tak(fig, 0.84, 0.54, 0.15, Y.grontak(), 0, 0.23, -0.2, 0.5, 0.55);
      del(fig, new THREE.BoxGeometry(0.36, 0.12, 0.18), vagg, 0, 0.42, -0.2); tak(fig, 0.58, 0.38, 0.17, Y.grontak(), 0, 0.47, -0.2, 0.42, 0.6);
      box(fig, 0.26, 0.02, 0.025, Y.guld(), 0, 0.645, -0.2); for (const s of [-1, 1]) klot(fig, 0.02, Y.guld(), s * 0.13, 0.655, -0.2);
      const v = Y.puts(); box(fig, 1.26, 0.15, 0.07, v, 0, 0.075, 0.27); box(fig, 1.28, 0.02, 0.1, Y.gra(), 0, 0.155, 0.27);
      for (let i = 0; i < 7; i++) stupa(fig, 0.047, 0.27, v, Y.guld(), -0.57 + i * 0.19, 0.16, 0.27);
      for (const s of [-1, 1]) box(fig, 0.07, 0.15, 0.7, v, s * 0.6, 0.075, -0.08);
    },
    // Taktsang: vita hus med gyllene tak på avsatser i en brant klippvägg
    'cliff-monastery'(fig) {
      const geo = new THREE.BoxGeometry(1.15, 1.35, 0.42, 30, 36, 12), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 1.35 + 0.5, x = p.getX(i), smal = (1 - 0.42 * y * y) * (1 + 0.16 * brus3(y * 4, x > 0 ? 3 : 9, 1, 2)) * (1 - 0.35 * Math.pow(Math.abs(p.getZ(i)) / 0.21, 3) * 0.6); p.setX(i, x * smal); if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) + (y < 0.36 ? 0.13 : y < 0.42 ? 0.13 * (0.42 - y) / 0.06 : 0)); if (y > 0.8) p.setY(i, p.getY(i) + (y - 0.8) * 1.2 * brus3(x * 3.2, 1, 0, 4)); }
      sten(fig, geo, Y.berg(), 0.045, 4.2, 0, 0.675, -0.14, 6);
      const hus = yta('klosterhus', { farg: '#d5cdbb', korn: 0.4, mala: (c, N) => { c.fillStyle = '#7a4a34'; c.fillRect(0, 0, N, N * 0.13); c.fillStyle = '#3b2c22'; for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) c.fillRect((i + 0.27) * N / 4, (0.22 + r * 0.36) * N, N / 9, N * 0.2); } });
      for (const [x, y, z, b, h, d] of [[-0.27, 0.46, 0.13, 0.24, 0.2, 0.18], [0.0, 0.47, 0.14, 0.26, 0.3, 0.2], [0.26, 0.46, 0.13, 0.2, 0.19, 0.17], [0.1, 0.84, 0.08, 0.2, 0.15, 0.14], [-0.15, 0.74, 0.08, 0.15, 0.13, 0.13]]) {
        del(fig, new THREE.BoxGeometry(b, h, d), hus, x, y + h / 2, z); tak(fig, b + 0.12, d + 0.1, 0.07, Y.guldtak(), x, y + h - 0.004, z, 0.42, 0.45); box(fig, b * 0.42, 0.035, d * 0.42, Y.rott(), x, y + h + 0.075, z); tak(fig, b * 0.7, d * 0.75, 0.05, Y.guldtak(), x, y + h + 0.088, z, 0.15, 0.45);
      }
      for (let i = 0; i < 9; i++) box(fig, 0.07, 0.02, 0.05, Y.gra(), 0.42 - i * 0.008, 0.3 + i * 0.018, 0.2 - i * 0.008);
      for (let i = 0; i < 34; i++) { const a = Math.sin(i * 12.9) * 0.5 + 0.5, b = Math.sin(i * 7.3 + 1) * 0.5 + 0.5, q = 0.022 + 0.022 * a; sten(fig, new THREE.SphereGeometry(q, 9, 7), Y.barr(), q * 0.35, 30, -0.5 + i * 0.03, 0.02 + b * b * 0.2, 0.3 - b * 0.09, i).scale.y = 1.25; } // skog vid foten
    },

    // Lydien: små klumpar av elektrum, stämplade med ett lejonhuvud på ena sidan
    'lion-stater'(fig) {
      const bild = (c, N) => {
        form(c, [[0.12, 0.3], [0.3, 0.1], [0.55, 0.1], [0.62, 0.28], [0.5, 0.6], [0.5, 0.86], [0.3, 0.9], [0.1, 0.7]], '#a4a4a4');
        for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const v = 1.5 + i / 8 * 3.3, q = 0.2 + r * 0.075, x = 0.47 + Math.cos(v) * q, y = 0.47 + Math.sin(v) * q * 1.02; c.save(); c.translate(x * N, y * N); c.rotate(v); c.fillStyle = (i + r) % 2 ? '#ececec' : '#cfcfcf'; c.beginPath(); c.ellipse(0, 0, 0.05 * N, 0.03 * N, 0, 0, 7); c.fill(); c.restore(); } // tät man
        form(c, [[0.4, 0.3], [0.52, 0.2], [0.66, 0.24], [0.76, 0.33], [0.84, 0.36], [0.85, 0.48], [0.76, 0.5], [0.6, 0.5], [0.42, 0.54]], '#e4e4e4');      // panna och kort, hög nos
        form(c, [[0.42, 0.56], [0.56, 0.66], [0.74, 0.7], [0.8, 0.66], [0.8, 0.78], [0.62, 0.82], [0.42, 0.74]], '#dcdcdc');                             // underkäken
        form(c, [[0.54, 0.52], [0.82, 0.5], [0.78, 0.66], [0.6, 0.63]], '#262626'); linje(c, [[0.75, 0.5], [0.755, 0.575]], 0.03, '#fff'); linje(c, [[0.73, 0.68], [0.735, 0.62]], 0.028, '#fff'); // vidöppet gap
        rund(c, 0.4, 0.27, 0.05, '#f4f4f4'); rund(c, 0.4, 0.27, 0.024, '#484848'); rund(c, 0.62, 0.35, 0.036, '#484848'); rund(c, 0.62, 0.35, 0.02, '#fff'); rund(c, 0.82, 0.4, 0.018, '#383838'); linje(c, [[0.55, 0.29], [0.69, 0.31]], 0.026, '#fff');
      };
      const val = { rita: bild, ojamn: 0.055, tjock: 0.17, djup: 1.9 }, m = mynt(fig, 'lejonstater', '#a58d58', 0.36, val); m.scale.set(1.15, 0.95, 1); m.position.set(-0.05, 0.33, 0.02); m.rotation.x = -0.35;
      for (const [x, z, r, v] of [[0.42, 0.12, 0.17, 0.5], [0.3, -0.25, 0.22, 2], [-0.4, -0.2, 0.2, 4], [-0.02, -0.3, 0.24, 1]]) { const k = mynt(fig, 'lejonstater', '#a58d58', r, val); k.position.set(x, 0.055, z); k.rotation.set(-Math.PI / 2 + 0.05, 0, v); k.scale.set(1.25, 0.85, 0.6); }
    },
    // Olbia: gjutna bronspengar formade som delfiner. En lutar mot de andra så att formen syns
    'dolphin-coin'(fig) {
      const b = Y.brons(), kontur = [[-0.66, 0.26], [-0.6, 0.24], [-0.53, 0.15], [-0.42, 0.16], [-0.26, 0.24], [-0.1, 0.29], [-0.06, 0.36], [-0.01, 0.385], [0.02, 0.3], [0.18, 0.28], [0.32, 0.22], [0.4, 0.165], [0.52, 0.13], [0.56, 0.1], [0.5, 0.085], [0.38, 0.09], [0.22, 0.07], [0.12, 0.06], [0.05, 0.0], [0.01, 0.02], [0.02, 0.075], [-0.14, 0.09], [-0.32, 0.075], [-0.48, 0.07], [-0.56, 0.02], [-0.64, -0.02], [-0.65, 0.02], [-0.59, 0.1]];
      const d = (x, y, z, rx, ry, rz, s) => { const g = grupp(fig, x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s); platt(g, kontur, 0.11, b, 0, 0, 0, 0.032, true); klot(g, 0.016, Y.morkt(), 0.36, 0.17, 0.066); };
      d(0.05, 0.08, -0.32, -1.5, 0.2, 0.2, 0.85); d(-0.15, 0.2, -0.32, -1.4, -0.3, 2.9, 0.8); d(0, 0.02, 0.02, -0.45, 0, 0.06, 1.05);
    },
    // Biatec: silvermynt med ryttare till häst, som enkel siluett
    'rider-coin'(fig) { mynthog(fig, 'biatec', '#a3a29b', { rita: c => { ryttare(c); c.strokeStyle = '#e4e4e4'; streck(c, 0.28, 0.82, 0.44, 0.1, 1, 6, 0.016); }, ojamn: 0.03, djup: 1.7 }); },
    // Aksum: guldmynt med en skiva och månskära överst och ett sädesax på var sida. Kungens huvud är utelämnat
    'grain-coin'(fig) {
      mynthog(fig, 'aksum', '#a68a52', { ojamn: 0.012, djup: 1.7, rita: (c, N) => {
        omskrift(c, 0.44, 30, 0.01); ring(c, 0.385, 0.01, '#f0f0f0');
        for (const s of [-1, 1]) { linje(c, [[0.5 + s * 0.1, 0.8], [0.5 + s * 0.21, 0.6], [0.5 + s * 0.2, 0.3]], 0.014, '#f4f4f4'); for (let i = 0; i < 8; i++) for (const k of [-1, 1]) { c.save(); c.translate((0.5 + s * (0.215 - i * 0.002) + k * 0.025) * N, (0.56 - i * 0.034) * N); c.rotate(k * 0.6); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 0.012 * N, 0.026 * N, 0, 0, 7); c.fill(); c.restore(); } }
        rund(c, 0.5, 0.24, 0.032, '#fff'); c.strokeStyle = '#fff'; c.lineWidth = 0.018 * N; c.beginPath(); c.arc(0.5 * N, 0.24 * N, 0.06 * N, 0.2, 2.94); c.stroke();
      } });
    },
    // Florens: florinen med stadens lilja
    'lily-coin'(fig) {
      mynthog(fig, 'florin', '#a98b4c', { ojamn: 0.012, tjock: 0.06, djup: 1.7, rita: c => {
        omskrift(c, 0.435, 30, 0.01); ring(c, 0.375, 0.008, '#e8e8e8'); parlrand(c, 60, 0.475);
        form(c, [[0.5, 0.14], [0.6, 0.32], [0.55, 0.55], [0.5, 0.58], [0.45, 0.55], [0.4, 0.32]], '#f4f4f4');
        for (const s of [-1, 1]) { const q = p => p.map(([x, y]) => [0.5 + s * x, y]); form(c, q([[0.05, 0.56], [0.08, 0.4], [0.2, 0.28], [0.31, 0.36], [0.29, 0.5], [0.22, 0.52], [0.23, 0.42], [0.16, 0.42], [0.1, 0.56]]), '#ececec'); linje(c, q([[0.05, 0.5], [0.13, 0.36], [0.14, 0.24]]), 0.012, '#fff'); rund(c, 0.5 + s * 0.14, 0.23, 0.02, '#fff'); form(c, q([[0.02, 0.62], [0.12, 0.66], [0.19, 0.76], [0.13, 0.78], [0.05, 0.72]]), '#ececec'); }
        linje(c, [[0.35, 0.6], [0.65, 0.6]], 0.036, '#fff'); form(c, [[0.46, 0.62], [0.54, 0.62], [0.54, 0.76], [0.5, 0.84], [0.46, 0.76]], '#f4f4f4');
      } });
    },
    // Prag: groschens framsida med en krona, utan omskrift att läsa
    'crown-coin'(fig) {
      mynthog(fig, 'groschen', '#9d9c96', { ojamn: 0.02, tjock: 0.06, djup: 1.7, rita: c => {
        omskrift(c, 0.44, 34, 0.009); ring(c, 0.4, 0.008, '#eee'); omskrift(c, 0.35, 26, 0.009); ring(c, 0.31, 0.012, '#f4f4f4');
        form(c, [[0.28, 0.6], [0.5, 0.63], [0.72, 0.6], [0.72, 0.69], [0.5, 0.72], [0.28, 0.69]], '#fff');
        for (const [x, h] of [[0.31, 0.36], [0.5, 0.3], [0.69, 0.36]]) { linje(c, [[x, 0.62], [x, h + 0.08]], 0.03, '#f4f4f4'); rund(c, x, h + 0.02, 0.032, '#fff'); for (const s of [-1, 1]) rund(c, x + s * 0.042, h + 0.065, 0.027, '#f4f4f4'); }
        for (const x of [0.405, 0.595]) { linje(c, [[x, 0.62], [x, 0.5]], 0.02, '#e8e8e8'); rund(c, x, 0.48, 0.024, '#fff'); }
        for (let i = 0; i < 5; i++) rund(c, 0.34 + i * 0.08, 0.66, 0.012, '#404040');
      } });
    },
    // Tughluq: mynt av mässing och koppar med skrift, som streck
    'token-coins'(fig) {
      const skrift = c => { ring(c, 0.43, 0.012, '#eee'); c.strokeStyle = '#f4f4f4'; streck(c, 0.2, 0.2, 0.6, 0.6, 4, 5, 0.024, 9); for (let i = 1; i < 4; i++) linje(c, [[0.24, 0.2 + i * 0.15], [0.76, 0.21 + i * 0.15]], 0.012, '#dcdcdc'); };
      const b = mynt(fig, 'token-koppar', '#75503c', 0.33, { rita: skrift, ojamn: 0.035, tjock: 0.13, glans: 25 }); b.position.set(0.3, 0.3, -0.12); b.rotation.set(-0.42, -0.15, 0.4);
      const a = mynt(fig, 'token-massing', '#8a7750', 0.37, { rita: skrift, ojamn: 0.03, tjock: 0.13, glans: 30 }); a.position.set(-0.17, 0.34, 0.08); a.rotation.set(-0.35, 0.1, -0.1);
      for (const [x, y, z, f] of [[0.02, 0.05, -0.36, '#75503c'], [0.32, 0.05, -0.42, '#8a7750'], [0.12, 0.14, -0.4, '#8a7750']]) cyl(fig, 0.24, 0.25, 0.1, yta(f === '#75503c' ? 'token-koppar-kant' : 'token-massing-kant', { farg: f, korn: 0.7, flack: 0.3, glans: 25 }), x, y, z, 32);
    },
    // Hall 1486: stort silvermynt med riddare och fana. Ett vanligt litet mynt bredvid visar storleken
    'large-silver-coin'(fig) {
      const m = mynt(fig, 'guldiner', '#a5a49e', 0.47, { rita: c => { omskrift(c, 0.445, 34, 0.009); ring(c, 0.405, 0.008, '#eee'); ryttare(c, true); for (let i = 0; i < 12; i++) { const v = 0.35 + i * 0.222; rund(c, 0.5 + Math.cos(v) * 0.36, 0.5 + Math.sin(v) * 0.36, 0.018, '#e0e0e0'); } }, ojamn: 0.008, tjock: 0.08, djup: 1.7 }); m.position.set(-0.1, 0.45, 0); m.rotation.x = -0.28;
      const l = mynt(fig, 'litet-silver', '#98978f', 0.16, { rita: c => { ring(c, 0.4, 0.02, '#eee'); linje(c, [[0.5, 0.2], [0.5, 0.8]], 0.07, '#f4f4f4'); linje(c, [[0.2, 0.5], [0.8, 0.5]], 0.07, '#f4f4f4'); }, ojamn: 0.03, tjock: 0.045 }); l.position.set(0.47, 0.15, 0.14); l.rotation.set(-0.45, -0.2, 0.2);
      for (const [x, y] of [[0, 0.03], [0.12, 0.09]]) cyl(fig, 0.3, 0.3, 0.06, Y.gra(), x, y, -0.36, 32).material = yta('guldiner-kant', { farg: '#a5a49e', korn: 0.7, flack: 0.3, glans: 45 });
    },

    // En uppslagen tryckt bok. Texten är rader av streck
    'printed-book'(fig, e) {
      const rott = e?.id === 'cetinje-oktoih-trycks-1494'; // rött tryck har källa bara för Cetinje
      const sida = s => yta(`boksida-${s}-${rott}`, { farg: '#cdbf9c', N: 512, korn: 0.25, flack: 0.2, sidor: TVA, mala: (c, N) => {
        for (let r = 0; r < 17; r++) { c.strokeStyle = rott && (r === 0 || r === 9) ? 'rgba(132,44,32,.9)' : 'rgba(44,36,28,.85)'; streck(c, 0.13, 0.1 + r * 0.047, r === 16 ? 0.45 : 0.74, 0.036, 1, r === 16 ? 14 : 23, 0.0055, r + s * 20); }
        const g = c.createLinearGradient(0, 0, N, 0), a = s ? 0.4 : 0, b = s ? 0 : 0.4; g.addColorStop(0, `rgba(70,52,30,${a})`); g.addColorStop(0.16, 'rgba(70,52,30,0)'); g.addColorStop(0.84, 'rgba(70,52,30,0)'); g.addColorStop(1, `rgba(70,52,30,${b})`); c.fillStyle = g; c.fillRect(0, 0, N, N); } });
      const snitt = yta('boksnitt', { farg: '#bcad89', korn: 0.2, djup: 1.2, rita: (c, N) => { for (let y = 0; y < N; y += 5) { c.fillStyle = y % 10 ? '#a8a8a8' : '#585858'; c.fillRect(0, y, N, 2.5); } } });
      const g = grupp(fig, 0, 0.24, 0); g.rotation.x = 0.62;
      for (const s of [0, 1]) {
        const t = s ? 1 : -1, h = u => { const k = s ? u : 1 - u; return 0.03 + 0.075 * Math.sin(Math.min(1, k * 1.7) * Math.PI / 2) * (1 - 0.35 * k); }; // sidorna buktar upp från ryggen
        blad(g, 0.52, 0.72, h, sida(s), t * 0.265, 0.012, 0);
        const p = new THREE.Shape([new THREE.Vector2(0.005, 0), ...Array.from({ length: 13 }, (_, i) => new THREE.Vector2(t * (0.005 + i / 12 * 0.52), h(s ? i / 12 : 1 - i / 12) + 0.008)), new THREE.Vector2(t * 0.52, 0)]);
        const geo = new THREE.ExtrudeGeometry(p, { depth: 0.72, bevelEnabled: false }); geo.translate(0, 0, -0.36); del(g, geo, snitt).material.side = TVA;
        box(g, 0.56, 0.022, 0.77, Y.skinn(), t * 0.285, -0.008);
      }
      box(g, 0.05, 0.03, 0.77, Y.skinn(), 0, -0.015);
    },
    // Tidningen i Teheran: ett tryckt blad med ram, lutat mot stenen som litografin trycks från
    'stone-print'(fig) {
      const s = sten(fig, new THREE.BoxGeometry(0.92, 0.66, 0.15, 24, 18, 5), yta('litosten', { farg: '#b3a88f', korn: 0.35, flack: 0.16 }), 0.008, 9, 0.08, 0.33, -0.16); s.rotation.x = -0.12;
      const blad1 = yta('tidning', { farg: '#d3c8ab', N: 512, korn: 0.25, flack: 0.2, sidor: TVA, mala: (c, N) => { c.strokeStyle = 'rgba(40,34,28,.9)'; c.lineWidth = 7; c.strokeRect(0.07 * N, 0.05 * N, 0.86 * N, 0.9 * N); c.lineWidth = 2.5; c.strokeRect(0.09 * N, 0.066 * N, 0.82 * N, 0.868 * N); c.beginPath(); c.arc(0.5 * N, 0.17 * N, 0.075 * N, 0, 7); c.stroke(); for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo((0.5 + Math.cos(i * 0.314) * 0.08) * N, (0.17 + Math.sin(i * 0.314) * 0.08) * N); c.lineTo((0.5 + Math.cos(i * 0.314) * 0.1) * N, (0.17 + Math.sin(i * 0.314) * 0.1) * N); c.stroke(); } streck(c, 0.13, 0.3, 0.74, 0.6, 15, 13, 0.006, 11); } });
      const geo = new THREE.PlaneGeometry(0.62, 0.88, 12, 16), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / 0.88 + 0.5; p.setZ(i, 0.05 * Math.sin(v * 2.6) + 0.03 * Math.pow(Math.max(0, v - 0.75) * 4, 2) + 0.012 * Math.sin(p.getX(i) * 9)); } geo.computeVertexNormals();
      const m = del(fig, geo, blad1, -0.12, 0.43, 0.02); m.rotation.x = -0.2;
    },

    // Abydos: små genomborrade plattor av ben och elfenben med ristade märken, som streck
    'pierced-tags'(fig) {
      const platta = (x, y, z, rx, rz, b, h, fro) => {
        const g = grupp(fig, x, y, z); g.rotation.set(rx, 0, rz); const r = 0.03;
        const s = new THREE.Shape([[-b / 2 + r, 0], [b / 2 - r, 0.005], [b / 2, r], [b / 2 - 0.006, h - r], [b / 2 - r, h], [-b / 2 + r, h - 0.008], [-b / 2, h - r], [-b / 2 + 0.004, r]].map(q => new THREE.Vector2(...q)));
        const hal = new THREE.Path(); hal.absarc(b / 2 - 0.08, h - 0.08, 0.03, 0, Math.PI * 2, true); s.holes.push(hal);
        const geo = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), uv = geo.attributes.uv, q = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / b + 0.5, q.getY(i) / h);
        del(g, geo, yta(`benplatta-${fro}`, { farg: ['#c9b68c', '#d0c3a2', '#bfa87b'][fro], korn: 0.4, flack: 0.34, djup: 1.5, rita: c => { c.strokeStyle = '#141414'; streck(c, 0.1, 0.32, 0.8, 0.56, 2, 3, 0.03, fro * 5 + 2); }, mala: c => { c.strokeStyle = 'rgba(60,42,26,.75)'; streck(c, 0.1, 0.32, 0.8, 0.56, 2, 3, 0.024, fro * 5 + 2); } })); const bak = del(g, new THREE.CircleGeometry(0.034, 18), Y.morkt(), b / 2 - 0.08, h - 0.08, 0.03); bak.renderOrder = 1;
      };
      platta(0.24, 0, -0.16, -0.32, -0.1, 0.5, 0.56, 1); platta(-0.28, 0, -0.06, -0.38, 0.08, 0.48, 0.52, 2); platta(0.06, 0, 0.14, -0.5, -0.03, 0.54, 0.5, 0);
    },
    // Uruk: lertavla med ristade streck i rutor, buktig och nött i kanterna. Kilformen kom senare
    'clay-tablet'(fig) {
      const kilar = yta('kiltavla', { farg: '#a88b68', N: 512, korn: 0.8, flack: 0.28, djup: 1.7, rita: (c, N) => {
        linje(c, [[0.52, 0.05], [0.53, 0.95]], 0.01, '#303030'); for (const y of [0.33, 0.64]) linje(c, [[0.05, y], [0.95, y + 0.01]], 0.01, '#303030');
        const bage = (x, y, rx, ry, a, b) => { c.beginPath(); c.ellipse(x * N, y * N, rx * N, ry * N, 0.2, a, b); c.stroke(); };
        for (let k = 0; k < 6; k++) { // enkla streck och bågar, inga avritade bildtecken
          const x = 0.28 + (k % 2) * 0.47, y = 0.19 + Math.floor(k / 2) * 0.31; c.save(); c.translate(x * N, y * N); c.rotate([0, 2.6, 1.4, 3.9, 0.7, 5.2][k]); c.translate(-x * N, -y * N); c.strokeStyle = '#141414'; c.lineWidth = 0.013 * N;
          bage(x - 0.07, y - 0.02, 0.055, 0.075, 0.4 + k, 4.6 + k); if (k % 3) bage(x + 0.09, y + 0.03, 0.04, 0.06, k, k + 3.4);
          for (let i = 0; i < 3 + k % 2; i++) linje(c, [[x + 0.03 + i * 0.035, y - 0.09], [x + 0.02 + i * 0.04, y - 0.02]], 0.012, '#141414'); linje(c, [[x - 0.13, y + 0.08], [x - 0.02, y + 0.085]], 0.012, '#141414');
          for (let i = 0; i < 1 + k % 3; i++) rund(c, x + 0.02 + i * 0.05, y + 0.095, 0.017, '#101010'); c.restore();
        }
      } });
      const g = grupp(fig, 0, 0, 0.05); g.rotation.x = -0.3;
      const geo = new THREE.SphereGeometry(0.5, 40, 30), p = geo.attributes.position, uv = geo.attributes.uv; // superellipsoid: en kudde med runda hörn
      for (let i = 0; i < p.count; i++) { let [x, y, z] = [p.getX(i) * 2, p.getY(i) * 2, p.getZ(i) * 2]; const k = Math.pow(Math.pow(Math.abs(x), 5) + Math.pow(Math.abs(y), 5) + Math.pow(Math.abs(z), 2.6), -0.2); x *= k; y *= k; z *= k; x += 0.02 * brus3(x * 2, y * 2, z); y += 0.02 * brus3(y * 2, z, x * 2); p.setXYZ(i, x * 0.4, y * 0.52, z * 0.13); uv.setXY(i, x * 0.48 + 0.5, y * 0.48 + 0.5); }
      geo.computeVertexNormals(); del(g, geo, kilar, 0, 0.51, 0);
    },
    // Harappa: fyrkantigt sigill av ljus sten med djuret under en rad tecken, som streck, och en knopp på baksidan
    'stamp-seal'(fig) {
      const bild = yta('indussigill', { farg: '#c4b697', N: 512, korn: 0.45, flack: 0.26, djup: 1.8, rita: (c, N) => {
        c.fillStyle = '#a0a0a0'; c.fillRect(0, 0, N, N); c.fillStyle = '#c0c0c0'; c.fillRect(0.05 * N, 0.05 * N, 0.9 * N, 0.9 * N); const M = '#262626';
        c.strokeStyle = M; streck(c, 0.1, 0.09, 0.8, 0.18, 1, 6, 0.024, 6);
        form(c, [[0.17, 0.52], [0.22, 0.46], [0.3, 0.44], [0.35, 0.37], [0.42, 0.33], [0.48, 0.38], [0.58, 0.43], [0.72, 0.42], [0.81, 0.46], [0.84, 0.56], [0.82, 0.68], [0.74, 0.7], [0.66, 0.66], [0.5, 0.68], [0.4, 0.72], [0.33, 0.68], [0.31, 0.6], [0.24, 0.62], [0.2, 0.6]], M); // kropp med puckel och sänkt huvud
        form(c, [[0.15, 0.5], [0.24, 0.46], [0.28, 0.53], [0.25, 0.62], [0.21, 0.68], [0.16, 0.67], [0.15, 0.58]], M);
        for (const b of [[[0.35, 0.64], [0.44, 0.66], [0.41, 0.78], [0.405, 0.88], [0.36, 0.9], [0.365, 0.78]], [[0.44, 0.64], [0.5, 0.66], [0.48, 0.78], [0.475, 0.87], [0.44, 0.88], [0.445, 0.76]], [[0.65, 0.6], [0.75, 0.64], [0.69, 0.76], [0.69, 0.88], [0.645, 0.89], [0.65, 0.76]], [[0.74, 0.56], [0.85, 0.6], [0.8, 0.74], [0.8, 0.88], [0.755, 0.9], [0.755, 0.76]]]) form(c, b, M);
        c.strokeStyle = M; c.lineWidth = 0.026 * N; c.beginPath(); c.arc(0.2 * N, 0.36 * N, 0.095 * N, 0.5, 2.6); c.stroke(); c.lineWidth = 0.014 * N; c.beginPath(); c.moveTo(0.83 * N, 0.5 * N); c.quadraticCurveTo(0.9 * N, 0.6 * N, 0.87 * N, 0.8 * N); c.stroke();
        rund(c, 0.195, 0.53, 0.009, '#b0b0b0'); c.strokeStyle = '#686868'; c.lineWidth = 0.008 * N; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc((0.3 + i * 0.022) * N, 0.55 * N, 0.09 * N, -0.6, 0.7); c.stroke(); } // hudveck
      } });
      const g = grupp(fig, 0, 0, 0.06); g.rotation.x = -0.32; platt(g, [[-0.38, 0.02], [0.38, 0.02], [0.38, 0.78], [-0.38, 0.78]], 0.16, yta('steatit', { farg: '#bfb091', korn: 0.5, flack: 0.26 }), 0, 0, 0, 0.022);
      skiva(g, 0.79, 0.79, bild, 0, 0.4, 0.082); klot(g, 0.17, Y.elfenben(), 0, 0.4, -0.08, 1, 1, 0.7);
    },
    // Kreta: fyrsidig sigillsten av grön sten med inristade märken, som ligger på marken
    'prism-seal'(fig) {
      const s = yta('prisma', { farg: '#5f6c5c', N: 512, korn: 0.35, flack: 0.36, djup: 1.9, glans: 40, rita: (c, N) => { c.strokeStyle = '#121212'; for (const [x, k] of [[0.16, 0], [0.5, 1], [0.84, 0]]) { c.lineWidth = 0.02 * N; for (const r of k ? [0.3, 0.17] : [0.12]) { c.beginPath(); c.ellipse(x * N, 0.5 * N, r * 0.36 * N, r * N, 0, 0, 7); c.stroke(); } if (!k) for (let i = 0; i < 6; i++) linje(c, [[x + Math.cos(i * 1.05) * 0.055, 0.5 + Math.sin(i * 1.05) * 0.16], [x + Math.cos(i * 1.05) * 0.1, 0.5 + Math.sin(i * 1.05) * 0.32]], 0.016, '#121212'); } for (const x of [0.33, 0.67]) { linje(c, [[x - 0.05, 0.2], [x + 0.05, 0.8]], 0.016, '#121212'); linje(c, [[x + 0.05, 0.2], [x - 0.05, 0.8]], 0.016, '#121212'); } } });
      const g = grupp(fig, 0, 0.24, 0); g.rotation.set(-0.35, 0, 0.03); const geo = new THREE.BoxGeometry(1.08, 0.4, 0.4, 20, 10, 10), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i) / 0.54, p.getY(i) / 0.2, p.getZ(i) / 0.2], k = 1 - 0.1 * x * x, r = Math.max(1, Math.hypot(y, z) / 1.24); p.setXYZ(i, x * 0.54 * (1 - 0.05 * (y * y + z * z) / 2), y * 0.2 * k / r, z * 0.2 * k / r); } // rundade kanter
      geo.computeVertexNormals(); del(g, geo, s); for (const t of [-1, 1]) { const h = cyl(g, 0.035, 0.035, 0.012, Y.morkt(), t * 0.527, 0, 0, 16); h.rotation.z = Math.PI / 2; }
    },
    // Sinai: tecken ristade direkt i en klippa vid gruvorna
    'inscribed-rock'(fig) {
      const r = yta('sinaiklippa', { farg: '#a9835f', korn: 1.5, flack: 0.34 });
      const geo = new THREE.SphereGeometry(0.5, 44, 32), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * 1.15, Math.max(-0.36, y * 0.95), Math.min(0.24, p.getZ(i) * 0.85)); } // planhuggen framsida
      sten(fig, geo, r, 0.04, 4.4, 0, 0.35, -0.02, 8);
      const hall = yta('sinaihall', { farg: '#b28d68', N: 512, korn: 1.1, flack: 0.3, djup: 1.8, rita: c => { c.strokeStyle = '#0e0e0e'; streck(c, 0.18, 0.16, 0.64, 0.68, 4, 5, 0.018, 13); } });
      const f = new THREE.Shape(new THREE.SplineCurve([[-0.32, 0.14], [0, 0.1], [0.32, 0.16], [0.36, 0.42], [0.24, 0.62], [-0.06, 0.67], [-0.3, 0.58], [-0.36, 0.36], [-0.32, 0.14]].map(q => new THREE.Vector2(...q))).getPoints(40)), h = new THREE.ShapeGeometry(f), uv = h.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.76 + 0.5, (uv.getY(i) - 0.08) / 0.62);
      del(fig, h, hall, 0, 0.0, 0.265);
      for (const [x, z, s] of [[-0.5, 0.22, 0.1], [0.52, 0.18, 0.12], [0.36, 0.32, 0.06]]) sten(fig, new THREE.SphereGeometry(s, 14, 10), r, s * 0.2, 9, x, s * 0.6, z, 3);
    },
    // Anyang: skulderblad med ristade tecken, som streck, och sprickor efter elden
    'oracle-bone'(fig) {
      const b = yta('orakelben', { farg: '#c4ad80', N: 512, korn: 0.6, flack: 0.42, djup: 1.5, rita: (c, N) => { c.strokeStyle = '#1c1c1c'; streck(c, 0.3, 0.1, 0.42, 0.5, 7, 4, 0.011, 17); linje(c, [[0.36, 0.7], [0.4, 0.55], [0.38, 0.4], [0.42, 0.3]], 0.005, '#202020'); linje(c, [[0.62, 0.66], [0.57, 0.5], [0.6, 0.34]], 0.005, '#202020'); }, mala: c => { c.strokeStyle = 'rgba(74,46,26,.7)'; streck(c, 0.3, 0.1, 0.42, 0.5, 7, 4, 0.009, 17); for (const [x, y] of [[0.4, 0.55], [0.58, 0.52], [0.5, 0.72]]) rund(c, x, y, 0.022, 'rgba(66,44,28,.6)'); } });
      const g = grupp(fig, 0, 0, 0.1); g.rotation.x = -0.34; const kontur = [[-0.09, 0], [0.08, 0.0], [0.11, 0.08], [0.075, 0.2], [0.12, 0.42], [0.25, 0.72], [0.33, 0.96], [0.2, 1.05], [-0.02, 1.08], [-0.22, 1.04], [-0.3, 0.9], [-0.2, 0.62], [-0.09, 0.34], [-0.08, 0.18], [-0.12, 0.08]];
      const m = platt(g, kontur, 0.055, b, 0, 0, 0, 0.02, true), uv = m.geometry.attributes.uv, q = m.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / 1.1 + 0.5, q.getY(i) / 1.1);
      const as = [[0.02, 0.24, 0.04], [0.1, 0.5, 0.05], [0.2, 0.75, 0.045], [0.26, 0.95, 0.03]].map(v => new THREE.Vector3(...v)); del(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(as), 16, 0.017, 8), Y.ben()); klot(g, 0.095, Y.ben(), 0, 0.045, 0, 1.15, 0.6, 0.75);
    },
    // Cascajal: ett avlångt stenblock med korta rader av tecken, som streck
    'sign-block'(fig) {
      const fram = yta('cascajal', { farg: '#7f8570', N: 512, korn: 0.7, flack: 0.34, djup: 1.7, rita: c => { c.strokeStyle = '#101010'; streck(c, 0.12, 0.05, 0.76, 0.9, 9, 6, 0.013, 21); }, mala: c => { c.strokeStyle = 'rgba(214,206,180,.35)'; streck(c, 0.12, 0.05, 0.76, 0.9, 9, 6, 0.01, 21); } });
      const g = grupp(fig, 0, 0, 0.08); g.rotation.x = -0.3; const geo = new THREE.BoxGeometry(0.62, 1.04, 0.32, 20, 32, 10), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i) / 0.31, p.getY(i) / 0.52, p.getZ(i) / 0.16], k = 1 - 0.07 * Math.pow(Math.abs(y), 6) - 0.06 * Math.pow(Math.abs(z), 6); p.setXYZ(i, x * 0.31 * k, y * 0.52 * (1 - 0.05 * Math.pow(Math.abs(x), 6)) + 0.015 * x, z * 0.16 * (1 - 0.12 * Math.pow(Math.abs(x), 6))); }
      sten(g, geo, yta('cascajalsten', { farg: '#7c826d', korn: 0.9, flack: 0.34 }), 0.008, 6, 0, 0.52, 0, 9); skiva(g, 0.52, 0.93, fram, 0, 0.52, 0.171);
    },
    // Meroë: huggen inskriftshäll, rundad upptill, med rader av streck mellan linjer
    'inscribed-slab'(fig) {
      const fram = yta('meroehall', { farg: '#a8906c', N: 512, korn: 0.8, flack: 0.3, djup: 1.7, rita: c => { for (let r = 0; r < 9; r++) linje(c, [[0.07, 0.24 + r * 0.085], [0.93, 0.24 + r * 0.085]], 0.005, '#303030'); c.strokeStyle = '#101010'; for (let r = 0; r < 8; r++) streck(c, 0.08, 0.25 + r * 0.085, 0.84, 0.066, 1, 13, 0.009, 30 + r); } });
      const g = grupp(fig, 0, 0, 0.08); g.rotation.x = -0.2; const kontur = [[-0.35, -0.02], [0.35, -0.02], [0.35, 0.72]]; for (let i = 1; i < 12; i++) { const v = i / 12 * Math.PI; kontur.push([Math.cos(v) * 0.35, 0.72 + Math.sin(v) * 0.3]); } kontur.push([-0.35, 0.72]);
      const m = platt(g, kontur, 0.15, Y.sandsten(), 0, 0.02, 0, 0.018); m.material = yta('meroesten', { farg: '#9f8864', korn: 1.1, flack: 0.32 });
      const s = new THREE.ShapeGeometry(new THREE.Shape(kontur.map(q => new THREE.Vector2(...q)))), uv = s.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.72 + 0.5, uv.getY(i) / 1.04); del(g, s, fram, 0, 0.02, 0.077);
    },
    // San José Mogote: Monument 3 är en låg häll med två tecken, här som två streckmärken. Mannen på reliefen är utelämnad.
    'threshold-slab'(fig) {
      const g = grupp(fig, 0, 0.17, 0); g.rotation.x = 0.42;
      const geo = new THREE.BoxGeometry(1.08, 0.17, 0.66, 30, 6, 20), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const [x, z] = [p.getX(i) / 0.54, p.getZ(i) / 0.33]; p.setX(i, x * 0.54 * (1 - 0.12 * Math.pow(Math.abs(z), 4))); p.setZ(i, z * 0.33 * (1 - 0.16 * Math.pow(Math.abs(x), 5)) + 0.02 * x); }
      sten(g, geo, yta('mogotesten', { farg: '#9d9078', korn: 1.2, flack: 0.34 }), 0.016, 5, 0, 0, 0, 12);
      const m = skiva(g, 0.5, 0.36, yta('mogotetecken', { farg: '#a3967d', N: 256, korn: 1.1, flack: 0.3, djup: 1.9, rita: (c, N) => { for (const x of [0.28, 0.72]) { c.strokeStyle = '#0c0c0c'; c.lineWidth = 0.035 * N; c.beginPath(); c.ellipse(x * N, 0.5 * N, 0.15 * N, 0.24 * N, 0, 0, 7); c.stroke(); linje(c, [[x, 0.38], [x, 0.62]], 0.035, '#0c0c0c'); linje(c, [[x - 0.06, 0.5], [x + 0.06, 0.5]], 0.03, '#0c0c0c'); } } }), 0, 0.103, 0); m.rotation.x = -Math.PI / 2;
    },

    // Borobudur: grå sten, sex fyrkantiga avsatser med trappor, tre runda och 72 små stupor kring en stor
    'terrace-temple'(fig) {
      const m = yta('andesit', { farg: '#77746c', rita: mur(10, 9), korn: 1, flack: 0.36, djup: 0.9 }), s = Y.gra(); let y = 0;
      for (let i = 0; i < 6; i++) {
        const b = 1.18 - i * 0.105, h = 0.026; box(fig, b, h, b * 0.72, m, 0, y + h / 2); box(fig, b * 0.72, h, b, m, 0, y + h / 2); box(fig, b * 0.88, h, b * 0.88, m, 0, y + h / 2); // brutna hörn
        if (i) for (let k = 0; k < 9; k++) for (const t of [-1, 1]) { const u = (k / 8 - 0.5) * b * 0.68; for (const [x, z] of [[u, t * b * 0.485], [t * b * 0.485, u]]) svarv(fig, [[0.011, 0], [0.009, 0.01], [0.002, 0.021]], s, x, y + h, z, 6); }
        y += h;
      }
      for (const t of [-1, 1]) for (let i = 0; i < 12; i++) { const h = 0.013 * (i + 1), u = 0.6 - i * 0.022; box(fig, 0.075, h, 0.03, s, 0, h / 2, t * u); box(fig, 0.03, h, 0.075, s, t * u, h / 2); }
      [[0.29, 32], [0.215, 24], [0.145, 16]].forEach(([r, n], i) => { cyl(fig, r + 0.025, r + 0.03, 0.02, m, 0, y + 0.01 + i * 0.02, 0, 40); for (let k = 0; k < n; k++) svarv(fig, [[0.017, 0], [0.017, 0.012], [0.01, 0.022], [0.004, 0.025], [0.001, 0.036]], s, Math.cos(k / n * 6.283) * r, y + (i + 1) * 0.02, Math.sin(k / n * 6.283) * r, 7); });
      svarv(fig, [[0.085, 0], [0.085, 0.02], [0.074, 0.03], [0.077, 0.06], [0.054, 0.09], [0.026, 0.1], [0.024, 0.115], [0.012, 0.12], [0.004, 0.16]], s, 0, y + 0.06, 0, 24);
    },
    // Shwezigon: förgylld kon på branta fyrkantiga avsatser, med trappor och små stupor i hörnen
    'gilded-cone-stupa'(fig) {
      const g = Y.guld(), band = yta('guldband', { farg: '#9f8450', glans: 35, djup: 0.9, rita: (c, N) => { for (let i = 0; i < 5; i++) { c.fillStyle = '#d8d8d8'; c.fillRect(0, i * N / 5, N, N / 16); c.fillStyle = '#4a4a4a'; for (let k = 0; k < 14; k++) c.fillRect((k + 0.3) * N / 14, (i + 0.45) * N / 5, N / 32, N / 14); } } }); let y = 0;
      for (let i = 0; i < 5; i++) { const b = 1.12 - i * 0.12, h = 0.082; box(fig, b, h, b * 0.86, band, 0, y + h / 2); box(fig, b * 0.86, h, b, band, 0, y + h / 2); box(fig, b * 0.93 + 0.02, 0.014, b * 0.93 + 0.02, g, 0, y + h); y += h; if (i > 1) for (const sx of [-1, 1]) for (const sz of [-1, 1]) svarv(fig, [[0.04, 0], [0.042, 0.03], [0.026, 0.06], [0.014, 0.085], [0.002, 0.15]], g, sx * b * 0.41, y, sz * b * 0.41, 12); }
      for (const t of [-1, 1]) for (let i = 0; i < 14; i++) { const h = 0.028 * (i + 1), u = 0.6 - i * 0.023; box(fig, 0.1, h, 0.034, g, 0, h / 2, t * u); box(fig, 0.034, h, 0.1, g, t * u, h / 2); }
      cyl(fig, 0.31, 0.33, 0.04, band, 0, y + 0.02, 0, 8); y += 0.04; // åttkantig plattform
      const p = [[0.285, 0], [0.285, 0.025], [0.265, 0.05], [0.245, 0.08], [0.235, 0.1], [0.225, 0.13], [0.215, 0.2], [0.195, 0.25]]; for (let i = 0; i < 8; i++) { const r = 0.18 - i * 0.0185; p.push([r, 0.265 + i * 0.03], [r + 0.004, 0.28 + i * 0.03]); } p.push([0.05, 0.51], [0.04, 0.57], [0.05, 0.6], [0.03, 0.66], [0.012, 0.76], [0.001, 0.86]);
      svarv(fig, p, g, 0, y, 0, 36); for (let i = 0; i < 2; i++) svarv(fig, [[0.02, 0.02], [0.062 - i * 0.02, 0], [0.058 - i * 0.02, -0.012]], g, 0, y + 0.53 + i * 0.12, 0, 20);
    },
    // Jikji: gjutna typer av metall som ligger lösa och en rad som står, med tecken i relief som streck. Lite sneda, som raderna i boken
    'metal-type'(fig) {
      const typ = (x, y, z, rx, ry, rz, n) => { const g = grupp(fig, x, y, z); g.rotation.set(rx, ry, rz); const s = 0.2 + (n % 3) * 0.012; platt(g, [[-s / 2, -s / 2], [s / 2, -s / 2], [s / 2, s / 2], [-s / 2, s / 2]], 0.17, yta('typmetall', { farg: '#7d7263', korn: 0.9, flack: 0.34, glans: 30 }), 0, 0, 0, 0.012); skiva(g, s * 0.98, s * 0.98, yta(`typ-${n % 7}`, { farg: '#85796a', korn: 0.6, flack: 0.3, glans: 35, djup: 1.8, rita: (c, N) => { c.fillStyle = '#4c4c4c'; c.fillRect(0, 0, N, N); c.strokeStyle = '#f4f4f4'; streck(c, 0.12, 0.12, 0.76, 0.76, 3, 2, 0.055, n % 7 + 40); }, mala: (c, N) => { c.fillStyle = 'rgba(28,24,20,.12)'; c.fillRect(0, 0, N, N); } }), 0, 0, 0.087); };
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) typ(-0.36 + i * 0.235 + (r ? 0.015 : 0), 0.12 + r * 0.235, -0.12 - r * 0.075, -0.32, 0.03 * Math.sin(i * 3 + r), 0.05 * Math.sin(i * 5 + r * 2), i + r * 4);
      typ(-0.2, 0.09, 0.24, -1.5, 0, 0.5, 2); typ(0.12, 0.09, 0.3, -1.5, 0, -0.3, 5); typ(0.44, 0.09, 0.16, -1.45, 0, 0.9, 1);
    },
    // Tidig tryckpress av trä: ram, skruv av trä (metallskruvar kom omkring 1550) med lång stång, tryckplatta och en bädd med papper som skjuts in under
    'wooden-press'(fig) {
      const t = Y.tra(), m = Y.morktra(), j = yta('jarn', { farg: '#4a4742', korn: 0.8, glans: 25 });
      for (const s of [-1, 1]) { box(fig, 0.09, 1.2, 0.13, t, s * 0.27, 0.6); box(fig, 0.11, 0.07, 0.62, m, s * 0.27, 0.035, 0); box(fig, 0.05, 0.3, 0.05, t, s * 0.27, 0.16, 0.2).rotation.x = 0.75; }
      box(fig, 0.72, 0.12, 0.16, t, 0, 1.15); box(fig, 0.66, 0.02, 0.2, m, 0, 1.22); box(fig, 0.52, 0.1, 0.12, t, 0, 0.93); box(fig, 0.52, 0.07, 0.12, t, 0, 0.42);                    // tvärbjälkar
      cyl(fig, 0.04, 0.04, 0.32, t, 0, 0.93, 0, 16); for (let i = 0; i < 7; i++) { const r = del(fig, new THREE.TorusGeometry(0.043, 0.007, 6, 18), m, 0, 0.99 + i * 0.016, 0); r.rotation.x = Math.PI / 2 + 0.12; }
      const st = cyl(fig, 0.012, 0.02, 0.56, j, 0.17, 0.83, 0.17, 10); st.rotation.set(Math.PI / 2, 0, -0.8); klot(fig, 0.028, t, 0.37, 0.83, 0.365, 1, 1, 1.6);                       // stången
      box(fig, 0.13, 0.13, 0.12, m, 0, 0.72); box(fig, 0.34, 0.05, 0.26, m, 0, 0.635);                                                                                           // tryckplattan
      for (const s of [-1, 1]) box(fig, 0.035, 0.035, 1.02, m, s * 0.15, 0.475, 0.2); box(fig, 0.05, 0.46, 0.05, t, 0.15, 0.23, 0.66); box(fig, 0.05, 0.46, 0.05, t, -0.15, 0.23, 0.66); box(fig, 0.36, 0.04, 0.05, t, 0, 0.2, 0.66);
      box(fig, 0.38, 0.06, 0.46, t, 0, 0.52, 0.32); box(fig, 0.3, 0.025, 0.38, Y.gra(), 0, 0.555, 0.32);
      const ark = skiva(fig, 0.27, 0.34, yta('pressark', { farg: '#cfc3a4', korn: 0.3, mala: c => { c.strokeStyle = 'rgba(44,36,28,.85)'; streck(c, 0.1, 0.08, 0.8, 0.84, 12, 10, 0.008, 51); } }), 0, 0.571, 0.32); ark.rotation.x = -Math.PI / 2;
      const ram = grupp(fig, 0, 0.56, 0.55); ram.rotation.x = 0.5; for (const s of [-1, 1]) box(ram, 0.022, 0.4, 0.018, m, s * 0.16, 0.2); for (const y of [0.01, 0.39]) box(ram, 0.34, 0.022, 0.018, m, 0, y); skiva(ram, 0.3, 0.37, Y.papper(), 0, 0.2, 0); // ramen som fälls över papperet
    },
    // Ahirams sarkofag från Byblos: kalkstenskista med lock, där inskriften löper längs lockets kant. Relieferna med figurer är utelämnade
    'inscribed-lid'(fig) {
      const k = yta('kalksten', { farg: '#b7a283', korn: 1.3, flack: 0.34 }), rad = (rader, fro, mat) => yta(mat, { farg: '#b29d7e', N: 512, korn: 1, flack: 0.3, djup: 1.8, rita: c => { c.strokeStyle = '#0c0c0c'; streck(c, 0.04, 0.2, 0.92, 0.6, rader, 15, 0.016, fro); } });
      sten(fig, new THREE.BoxGeometry(1.16, 0.4, 0.52, 36, 14, 16), k, 0.01, 6, 0, 0.21, 0, 3); box(fig, 1.2, 0.035, 0.56, k, 0, 0.395); box(fig, 1.2, 0.05, 0.56, k, 0, 0.025);
      const list = yta('replist', { farg: '#ad9879', korn: 0.6, djup: 1.6, rita: (c, N) => { for (let i = -2; i < 22; i++) linje(c, [[i / 20, 0], [i / 20 + 0.06, 1]], 0.014, '#303030'); } }); skiva(fig, 1.16, 0.035, list, 0, 0.35, 0.272);
      const lock = new THREE.BoxGeometry(1.22, 0.2, 0.6, 40, 10, 18), p = lock.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) / 0.2 + 0.5, z = p.getZ(i) / 0.3, x = p.getX(i) / 0.61; p.setY(i, p.getY(i) + 0.012 * u * (1 - z * z) - 0.035 * u * (Math.pow(Math.abs(z), 6) + Math.pow(Math.abs(x), 10))); p.setZ(i, p.getZ(i) * (1 - 0.07 * u * u)); }
      sten(fig, lock, k, 0.011, 6, 0, 0.52, 0, 14); const s = skiva(fig, 1.1, 0.1, rad(1, 61, 'ahiram'), 0, 0.485, 0.313); s.rotation.x = -0.1;
    },
  };
}
