// Provläget 3D-figurer och serierna i ?prova=animationer (#4904): föremålen och byggnaderna i serierna om buddhismen, mynten, tryckkonsten, skriften, observatorierna, fotbollen, olympiska spelen och vaccinen.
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
  form(c, [[0.24, 0.5], [0.3, 0.43], [0.52, 0.45], [0.6, 0.4], [0.68, 0.27], [0.76, 0.27], [0.83, 0.38], [0.79, 0.42], [0.72, 0.38], [0.68, 0.5], [0.62, 0.6], [0.4, 0.6], [0.28, 0.62]], H);
  for (const b of [[[0.29, 0.56], [0.2, 0.66], [0.24, 0.78]], [[0.35, 0.57], [0.36, 0.68], [0.31, 0.79]], [[0.6, 0.56], [0.7, 0.64], [0.66, 0.74]], [[0.57, 0.57], [0.6, 0.7], [0.56, 0.79]], [[0.25, 0.5], [0.16, 0.52], [0.13, 0.64]]]) linje(c, b, 0.032, H);
  form(c, [[0.42, 0.48], [0.4, 0.3], [0.47, 0.25], [0.53, 0.32], [0.52, 0.48]], '#fff'); rund(c, 0.47, 0.2, 0.048, '#fff'); linje(c, [[0.47, 0.45], [0.51, 0.58], [0.48, 0.66]], 0.035, '#fff'); linje(c, [[0.5, 0.33], [0.6, 0.38]], 0.025, '#fff');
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
  /** Jämnar ut en svarvad profil. */
  const mjukprofil = p => new THREE.SplineCurve(p.map(q => new THREE.Vector2(...q))).getPoints(p.length * 5).map(q => [Math.max(0.0005, q.x), q.y]);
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
    // Zhouriket: gjutet spadmynt i brons med raka axlar och ihåligt skaft. Två ligger på marken bakom
    'spade-coin'(fig) {
      const b = Y.brons(), kontur = [[-0.19, 0], [-0.09, 0.1], [0, 0.12], [0.09, 0.1], [0.19, 0], [0.18, 0.52], [-0.18, 0.52]];
      const spade = (x, y, z, rx, rz, s) => { const g = grupp(fig, x, y, z); g.rotation.set(rx, 0, rz); g.scale.setScalar(s); platt(g, kontur, 0.06, b, 0, 0, 0, 0.018); cyl(g, 0.055, 0.07, 0.3, b, 0, 0.66, 0, 8); cyl(g, 0.04, 0.04, 0.01, Y.morkt(), 0, 0.815, 0, 8); for (const [dx, h] of [[0, 0.34], [-0.09, 0.3], [0.09, 0.3]]) box(g, 0.012, h, 0.012, b, dx, 0.3, 0.035); };
      spade(-0.34, 0.035, 0.08, -1.5, 0.7, 0.85); spade(0.36, 0.035, 0.05, -1.5, -0.6, 0.85); spade(0, 0.02, -0.08, -0.22, 0.03, 1.1);
    },
    // Qin: Ban Liang, rund bronspeng med fyrkantigt hål. Tecknen är bara antydda med korta streck
    'square-hole-coin'(fig) {
      const b = Y.brons(), slant = (x, y, z, rx, rz, r) => {
        const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2);
        const h = new THREE.Path(), q = r * 0.3; h.moveTo(-q, -q); h.lineTo(-q, q); h.lineTo(q, q); h.lineTo(q, -q); h.closePath(); s.holes.push(h);
        const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 20 }); geo.translate(0, 0, -0.025);
        const g = grupp(fig, x, y, z); g.rotation.set(rx, 0, rz); del(g, geo, b);
        // Upphöjd kant runt hålet och ytterkanten, och två grupper av streck där tecknen står
        for (const [x, y, bb, hh] of [[0, 1, 2.4, 0.2], [0, -1, 2.4, 0.2], [1, 0, 0.2, 2.4], [-1, 0, 0.2, 2.4]]) box(g, bb * q, hh * q, 0.03, b, x * q * 1.1, y * q * 1.1, 0.04);
        del(g, new THREE.TorusGeometry(r * 0.94, r * 0.045, 6, 40), b, 0, 0, 0.032);
        for (const sida of [-1, 1]) for (const [dx, dy, bb, hh] of [[0, 0.3, 0.3, 0.07], [0.02, 0.16, 0.22, 0.07], [0, 0.02, 0.34, 0.07], [-0.08, -0.16, 0.07, 0.22], [0.08, -0.18, 0.07, 0.2], [0, -0.33, 0.26, 0.07]]) box(g, bb * r, hh * r, 0.04, b, sida * r * 0.64 + dx * r, dy * r, 0.04);
      };
      slant(0.36, 0.035, -0.1, -Math.PI / 2, 0.4, 0.3); slant(-0.38, 0.035, -0.02, -Math.PI / 2, -0.7, 0.27); slant(-0.02, 0.41, 0, -0.25, 0.05, 0.42);
    },
    // Indien: stansmärkta silverbitar, klippta till oregelbunden form, med några små stämplar (inga avritade symboler)
    'punched-silver'(fig) {
      const stamplar = (c, N, fro) => {
        for (const [i, [x, y]] of [[0.34, 0.34], [0.64, 0.36], [0.4, 0.66], [0.68, 0.64], [0.52, 0.5]].entries()) {
          const t = (i + fro) % 4; c.fillStyle = '#585858'; c.beginPath(); c.arc(x * N, y * N, 0.11 * N, 0, 7); c.fill();
          if (t === 0) { rund(c, x, y, 0.03, '#f0f0f0'); for (let k = 0; k < 8; k++) linje(c, [[x + Math.cos(k * 0.785) * 0.045, y + Math.sin(k * 0.785) * 0.045], [x + Math.cos(k * 0.785) * 0.085, y + Math.sin(k * 0.785) * 0.085]], 0.018, '#eee'); }
          else if (t === 1) for (let k = 0; k < 3; k++) rund(c, x + Math.cos(k * 2.09) * 0.045, y + Math.sin(k * 2.09) * 0.045, 0.028, '#eee');
          else if (t === 2) { linje(c, [[x - 0.06, y], [x + 0.06, y]], 0.022, '#eee'); linje(c, [[x, y - 0.06], [x, y + 0.06]], 0.022, '#eee'); }
          else linje(c, [[x - 0.05, y + 0.04], [x, y - 0.06], [x + 0.05, y + 0.04], [x - 0.05, y + 0.04]], 0.018, '#eee');
        }
      };
      const bit = (x, y, z, rx, rz, r, fro) => {
        const pkt = Array.from({ length: 9 }, (_, i) => { const v = (i + 0.35 * Math.sin(i * 5.3 + fro)) / 9 * 6.283 + fro, q = r * (0.86 + 0.26 * Math.abs(Math.sin(i * 2.3 + fro * 2))); return [Math.cos(v) * q, Math.sin(v) * q]; });
        const g = grupp(fig, x, y, z); g.rotation.set(rx, 0, rz); platt(g, pkt, 0.07, yta('stansat-kant', { farg: '#9e9c95', korn: 0.9, flack: 0.34, glans: 35 }), 0, 0, 0, 0.012);
        del(g, new THREE.CircleGeometry(r * 0.72, 24), yta(`stansat-${fro}`, { farg: '#a3a199', rita: (c, N) => { c.fillStyle = '#7c7c7c'; c.fillRect(0, 0, N, N); stamplar(c, N, fro); }, djup: 1.8, korn: 0.5, flack: 0.28, glans: 35 }), 0, 0, 0.037);
      };
      bit(0.34, 0.04, -0.12, -Math.PI / 2, 0.5, 0.26, 2); bit(-0.38, 0.04, -0.05, -Math.PI / 2, -0.9, 0.23, 3); bit(0.14, 0.04, -0.34, -Math.PI / 2, 2, 0.2, 1); bit(-0.04, 0.36, 0.02, -0.28, 0.1, 0.38, 0);
    },
    // Damaskus: dinar med bara skrift, som streck: en omskrift runt några korta rader
    'text-dinar'(fig) {
      mynthog(fig, 'dinar', '#a88c4f', { ojamn: 0.01, tjock: 0.06, djup: 1.7, rita: c => {
        omskrift(c, 0.42, 30, 0.012); ring(c, 0.365, 0.009, '#eee'); ring(c, 0.47, 0.009, '#eee'); c.strokeStyle = '#f4f4f4'; streck(c, 0.28, 0.32, 0.44, 0.36, 3, 5, 0.022, 13);
      } });
    },
    // Kilwa: kopparmynt med rader av skrift, som streck, och utan årtal
    'script-copper-coin'(fig) {
      mynthog(fig, 'kilwa', '#80573f', { ojamn: 0.04, tjock: 0.1, djup: 1.8, glans: 20, rita: c => { parlrand(c, 36, 0.43); c.strokeStyle = '#f0f0f0'; streck(c, 0.2, 0.24, 0.6, 0.52, 3, 5, 0.028, 21); } });
    },
    // Mexico City: silvermynt med två pelare, som den första serien
    'column-silver-coin'(fig) {
      mynthog(fig, 'mexico', '#a5a49e', { ojamn: 0.03, tjock: 0.07, djup: 1.8, rita: c => {
        omskrift(c, 0.43, 30, 0.011); ring(c, 0.375, 0.009, '#eee');
        for (const x of [0.36, 0.64]) { linje(c, [[x, 0.3], [x, 0.7]], 0.065, '#f4f4f4'); linje(c, [[x - 0.06, 0.3], [x + 0.06, 0.3]], 0.032, '#fff'); linje(c, [[x - 0.07, 0.71], [x + 0.07, 0.71]], 0.036, '#fff'); rund(c, x, 0.25, 0.03, '#fff'); }
        c.strokeStyle = '#eee'; streck(c, 0.43, 0.44, 0.14, 0.12, 1, 2, 0.018, 5);
      } });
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

    // Maragha: murkvadrant av koppar, en båge på en fjärdedels cirkel fäst på en stenmur, med gradstreck och en siktarm
    'wall-quadrant'(fig) {
      const k = yta('koppar', { farg: '#8a5a3e', korn: 0.7, flack: 0.34, glans: 30, mala: patina }), mur1 = yta('kvadrantmur', { farg: '#a48a68', rita: mur(9, 5), korn: 1, flack: 0.3 });
      box(fig, 1.08, 1.0, 0.2, mur1, 0, 0.5, -0.1); box(fig, 1.14, 0.05, 0.26, Y.sandsten(), 0, 1.02, -0.1); box(fig, 1.16, 0.06, 0.3, Y.sandsten(), 0, 0.03, -0.1);
      const g = grupp(fig, -0.43, 0.93, 0.02), b = new THREE.Shape(); b.absarc(0, 0, 0.84, 0, -Math.PI / 2, true); b.absarc(0, 0, 0.72, -Math.PI / 2, 0, false);
      const geo = new THREE.ExtrudeGeometry(b, { depth: 0.025, bevelEnabled: false, curveSegments: 40 }); del(g, geo, k); box(g, 0.045, 0.84, 0.03, k, 0, -0.42, 0.012); box(g, 0.84, 0.045, 0.03, k, 0.42, 0, 0.012);
      for (let i = 0; i <= 45; i++) { const v = -i / 45 * Math.PI / 2, l = i % 5 ? 0.028 : 0.06, r = 0.83 - l / 2, s = box(g, l, 0.005, 0.004, Y.morkt(), Math.cos(v) * r, Math.sin(v) * r, 0.027); s.rotation.z = v; }
      const arm = grupp(g, 0, 0, 0.045); arm.rotation.z = -0.82; box(arm, 0.92, 0.03, 0.014, Y.brons(), 0.42, 0); for (const x of [0.2, 0.8]) box(arm, 0.02, 0.05, 0.05, Y.brons(), x, 0, 0.025); const n = cyl(g, 0.03, 0.03, 0.07, Y.brons(), 0, 0, 0.04); n.rotation.x = Math.PI / 2;
    },
    // Gaocheng: avsmalnande torn av sten och tegel, två små hus överst, en vågrät stång mellan dem och en lång stenskala på marken
    'gnomon-tower'(fig) {
      const t = yta('grategel', { farg: '#857a6c', rita: mur(30, 11), korn: 0.9, flack: 0.3 }), s = grupp(fig, 0, 0, -0.2);
      const kropp = new THREE.CylinderGeometry(0.47, 0.66, 0.66, 4, 1); kropp.rotateY(Math.PI / 4); const u = kropp.toNonIndexed(); u.computeVertexNormals(); const uv = u.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 4); del(s, u, t, 0, 0.33, 0);
      box(s, 0.13, 0.66, 0.1, Y.morkt(), 0, 0.34, 0.375).rotation.x = -0.2; box(s, 0.7, 0.05, 0.7, t, 0, 0.68);                                   // spåret i norra sidan
      for (const x of [-1, 1]) { box(s, 0.22, 0.17, 0.3, yta('rodvagg', { farg: '#7d4a39', korn: 0.6 }), x * 0.2, 0.79, 0.12); skiva(s, 0.08, 0.1, Y.morkt(), x * 0.2, 0.78, 0.272); tak(s, 0.33, 0.42, 0.12, Y.tak(), x * 0.2, 0.87, 0.12, 0.35, 0.5); }
      const st = cyl(s, 0.013, 0.013, 0.2, Y.brons(), 0, 0.8, 0.24, 10); st.rotation.z = Math.PI / 2;
      const skala = yta('skala', { farg: '#8f897c', korn: 0.7, rita: (c, N) => { c.fillStyle = '#404040'; for (const x of [0.33, 0.6]) c.fillRect(x * N, 0, N * 0.05, N); for (let i = 0; i < 9; i++) c.fillRect(0, i * N / 9, N, 3); } });
      del(fig, new THREE.BoxGeometry(0.12, 0.05, 0.78), skala, 0, 0.025, 0.58);
    },
    // Jaipur: det stora soluret, en lutande mur med trappa och en liten paviljong överst, mellan två böjda skalor
    'giant-sundial'(fig) {
      const s = yta('jaipur', { farg: '#b98a62', korn: 0.7, flack: 0.26 }), v = yta('jaipurljus', { farg: '#cdbb98', korn: 0.5, flack: 0.2 }), m = Y.morkt();
      platt(fig, [[-0.66, 0], [0.46, 0], [0.46, 0.92], [0.34, 0.92]], 0.16, s, 0, 0, 0, 0.006);
      for (const z of [-1, 1]) { const k = box(fig, 1.36, 0.022, 0.028, v, -0.16, 0.465, z * 0.068); k.rotation.z = 0.744; }
      for (let i = 0; i < 24; i++) box(fig, 0.044, 0.03, 0.1, v, -0.62 + i * 0.0405, 0.035 + i * 0.0374, 0);
      for (const [x, h] of [[-0.24, 0.17], [-0.06, 0.26], [0.12, 0.34], [0.32, 0.46]]) for (const z of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(-0.05, 0); f.lineTo(0.05, 0); f.lineTo(0.05, h - 0.05); f.quadraticCurveTo(0.045, h - 0.01, 0, h); f.quadraticCurveTo(-0.045, h - 0.01, -0.05, h - 0.05); const o = del(fig, new THREE.ShapeGeometry(f), m, x, 0.02, z * 0.0815); if (z < 0) o.rotation.y = Math.PI; }
      for (const x of [0.345, 0.455]) for (const z of [-0.055, 0.055]) cyl(fig, 0.009, 0.01, 0.13, v, x, 0.98, z, 8); box(fig, 0.17, 0.018, 0.17, v, 0.4, 1.05); svarv(fig, [[0.072, 0], [0.074, 0.03], [0.055, 0.07], [0.02, 0.09], [0.003, 0.13]], v, 0.4, 1.058, 0, 18); // paviljongen
      for (const z of [-1, 1]) { // skalan böjer upp på var sida, i rät vinkel mot den lutande kanten
        const f = new THREE.Shape(); f.absarc(0, 0, 0.46, -Math.PI / 2, -0.12, false); f.absarc(0, 0, 0.40, -0.12, -Math.PI / 2, true);
        const g = grupp(fig, -0.02, 0.5, z * 0.07); g.rotation.set(0, z > 0 ? -Math.PI / 2 : Math.PI / 2, 0); const geo = new THREE.ExtrudeGeometry(f, { depth: 0.17, bevelEnabled: false, curveSegments: 24 }); geo.translate(0, 0, -0.085); del(g, geo, v);
        for (let i = 0; i < 4; i++) { const a = -1.25 + i * 0.32, h = 0.5 - 0.45 * Math.sin(-a); if (h > 0.05) box(fig, 0.13, h, 0.05, s, -0.02, h / 2, z * (0.07 + Math.cos(a) * 0.45)); }
      }
    },
    // Kap: observatoriets huvudbyggnad från 1828, i grekisk stil med pelare och gavel
    'temple-observatory'(fig) {
      const v = yta('kapvagg', { farg: '#cfc8b8', korn: 0.4, flack: 0.16, mala: (c, N) => { c.fillStyle = '#4b5256'; for (const x of [0.08, 0.25, 0.68, 0.85]) c.fillRect(x * N, N * 0.24, N * 0.065, N * 0.42); c.fillStyle = 'rgba(90,82,68,.5)'; c.fillRect(0, N * 0.1, N, N * 0.02); } }), p = Y.puts();
      del(fig, new THREE.BoxGeometry(1.2, 0.36, 0.4), v, 0, 0.21, -0.1); box(fig, 1.24, 0.04, 0.44, Y.gra(), 0, 0.02, -0.1); box(fig, 1.25, 0.03, 0.45, p, 0, 0.4, -0.1); tak(fig, 1.2, 0.4, 0.07, Y.tak(), 0, 0.415, -0.1, 0.6, 0);
      for (let i = 0; i < 3; i++) box(fig, 0.56 + (2 - i) * 0.04, 0.02, 0.24 + (2 - i) * 0.05, Y.gra(), 0, 0.01 + i * 0.02, 0.2);
      for (let i = 0; i < 4; i++) { const x = -0.21 + i * 0.14; svarv(fig, [[0.034, 0], [0.034, 0.012], [0.03, 0.018], [0.029, 0.1], [0.024, 0.29], [0.034, 0.3], [0.036, 0.315]], p, x, 0.06, 0.28, 18); }
      box(fig, 0.12, 0.24, 0.01, Y.morktra(), 0, 0.18, 0.104); box(fig, 0.54, 0.045, 0.24, p, 0, 0.397, 0.2); platt(fig, [[-0.3, 0], [0.3, 0], [0, 0.12]], 0.27, p, 0, 0.42, 0.2, 0.008); platt(fig, [[-0.22, 0.02], [0.22, 0.02], [0, 0.095]], 0.02, yta('gavel', { farg: '#b5ad9c' }), 0, 0.42, 0.336, 0.004);
    },
    // Kodaikanal: kikare på pelare som fotograferar solen, och en glasplåt med solens skiva och fläckar lutad bredvid
    'sun-camera'(fig) {
      const j = yta('svartlack', { farg: '#3a3d3e', korn: 0.5, glans: 30 }), m = yta('massing', { farg: '#97804f', korn: 0.3, flack: 0.2, glans: 50 });
      svarv(fig, [[0.13, 0], [0.13, 0.03], [0.075, 0.07], [0.062, 0.36], [0.085, 0.4], [0.085, 0.44]], j, -0.26, 0, 0, 24); const b = cyl(fig, 0.05, 0.05, 0.2, j, -0.26, 0.5, 0, 18); b.rotation.x = Math.PI / 2;
      const g = grupp(fig, -0.26, 0.58, 0.06); g.rotation.z = -0.8; cyl(g, 0.066, 0.066, 0.66, m, 0, 0.1, 0, 28); cyl(g, 0.082, 0.082, 0.1, j, 0, 0.45, 0, 28); const l = cyl(g, 0.064, 0.064, 0.012, yta('lins', { farg: '#5d727c', glans: 80, korn: 0 }), 0, 0.502, 0, 28); l.renderOrder = 1;
      for (const y of [-0.18, 0.2]) cyl(g, 0.072, 0.072, 0.025, j, 0, y, 0, 28); box(g, 0.17, 0.2, 0.17, Y.tra(), 0, -0.32); box(g, 0.19, 0.03, 0.19, m, 0, -0.22); const s = cyl(g, 0.016, 0.016, 0.34, m, 0.1, 0.06, 0, 14); s.scale.set(1, 1, 1);
      const hjul = del(fig, new THREE.TorusGeometry(0.11, 0.01, 8, 30), m, -0.26, 0.5, -0.11); hjul.scale.z = 1; // hjulet som vrider kikaren
      const p = grupp(fig, 0.34, 0, 0.1); p.rotation.x = -0.28; box(p, 0.52, 0.52, 0.02, j, 0, 0.27); skiva(p, 0.48, 0.48, yta('solplat', { farg: '#26282a', N: 512, korn: 0.2, flack: 0.1, glans: 20, mala: (c, N) => {
        const h = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N * 0.38); h.addColorStop(0, '#d9d2c0'); h.addColorStop(0.8, '#c4bba6'); h.addColorStop(1, '#8b8372'); c.fillStyle = h; c.beginPath(); c.arc(N / 2, N / 2, N * 0.38, 0, 7); c.fill();
        for (const [x, y, r] of [[0.4, 0.4, 0.022], [0.44, 0.39, 0.012], [0.6, 0.62, 0.018], [0.63, 0.6, 0.009], [0.36, 0.6, 0.009]]) { rund(c, x, y, r * 1.8, 'rgba(110,100,84,.8)'); rund(c, x, y, r, '#2e2a26'); } } }), 0, 0.27, 0.012);
    },
    // H.E.S.S.: stor skål av många små runda speglar i en stålställning, med kameran på armar framför
    'mirror-telescope'(fig) {
      const j = yta('stal', { farg: '#7b8184', korn: 0.5, glans: 30 }), ror = (g, a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = del(g, new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), j); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); };
      const spar = del(fig, new THREE.TorusGeometry(0.46, 0.012, 8, 48), Y.gra(), 0, 0.012, 0); spar.rotation.x = Math.PI / 2; // spåret som ställningen vrids på
      for (const s of [-1, 1]) { ror(fig, [s * 0.46, 0.6, 0], [s * 0.4, 0.03, 0.26], 0.016); ror(fig, [s * 0.46, 0.6, 0], [s * 0.4, 0.03, -0.26], 0.016); ror(fig, [s * 0.4, 0.03, -0.26], [s * 0.4, 0.03, 0.26], 0.018); ror(fig, [s * 0.44, 0.32, -0.12], [s * 0.44, 0.32, 0.12], 0.01); }
      for (const z of [-0.26, 0.26]) ror(fig, [-0.4, 0.03, z], [0.4, 0.03, z], 0.018); ror(fig, [-0.4, 0.03, -0.26], [0.4, 0.03, 0.26], 0.012); ror(fig, [-0.46, 0.6, 0], [0.46, 0.6, 0], 0.012);
      const g = grupp(fig, 0, 0.62, 0); g.rotation.x = -0.5; const sp = yta('spegel', { farg: '#8fa0a8', korn: 0.1, flack: 0.5, glans: 90 }), d = 0.062, z = r => r * r * 0.42 - 0.02;
      for (let q = -7; q <= 7; q++) for (let r = -7; r <= 7; r++) { const x = (q + r / 2) * d, y = r * d * 0.866, a = Math.hypot(x, y); if (a > 0.42 || a < 0.03) continue; const m = del(g, new THREE.CylinderGeometry(0.029, 0.029, 0.012, 14), sp, x, y, z(a)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-x * 0.84, -y * 0.84, 1).normalize()); }
      for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4, w = v + Math.PI / 4; ror(g, [Math.cos(v) * 0.43, Math.sin(v) * 0.43, z(0.43) - 0.02], [0, 0, -0.14], 0.009); ror(g, [Math.cos(v) * 0.43, Math.sin(v) * 0.43, z(0.43) - 0.02], [Math.cos(w) * 0.43, Math.sin(w) * 0.43, z(0.43) - 0.02], 0.01); }
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ror(g, [x * 0.29, y * 0.29, 0.05], [x * 0.06, y * 0.06, 0.62], 0.009); box(g, 0.14, 0.14, 0.13, yta('kamera', { farg: '#3b3f42', korn: 0.4 }), 0, 0, 0.64);
    },

    // Copa América: silverpokalen från 1916, utan träsockeln, som är från efter 1979
    'silver-trophy'(fig) {
      const s = yta('silver', { farg: '#9b9b97', korn: 0.3, flack: 0.3, glans: 70 }), rand = yta('silverband', { farg: '#9b9b97', glans: 60, djup: 1.2, rita: (c, N) => { for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#d0d0d0' : '#4c4c4c'; c.beginPath(); c.ellipse((i + 0.5) * N / 24, N / 2, N / 60, N * 0.36, 0, 0, 7); c.fill(); } } });
      svarv(fig, mjukprofil([[0.2, 0], [0.2, 0.025], [0.15, 0.05], [0.06, 0.11], [0.045, 0.2], [0.07, 0.23], [0.045, 0.26], [0.1, 0.33], [0.21, 0.45], [0.25, 0.6], [0.23, 0.76], [0.16, 0.86], [0.15, 0.92], [0.21, 0.99], [0.2, 1.0], [0.135, 0.92]]), s, 0, 0, 0, 40).material.side = TVA;
      cyl(fig, 0.252, 0.246, 0.07, rand, 0, 0.6, 0, 40);
      for (const t of [-1, 1]) del(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.18, 0.88], [0.31, 0.94], [0.37, 0.8], [0.31, 0.62], [0.22, 0.5]].map(([x, y]) => new THREE.Vector3(t * x, y, 0))), 30, 0.016, 10), s);
    },
    // Asiatiska mästerskapet: den första pokalen var en skål på rund fot
    'bowl-trophy'(fig) {
      const s = yta('silver', { farg: '#9b9b97', korn: 0.3, flack: 0.3, glans: 70 });
      svarv(fig, [[0.27, 0], [0.27, 0.02], [0.25, 0.03], [0.24, 0.17], [0.25, 0.185], [0.21, 0.2]], yta('svarttra', { farg: '#2f2823', adring: 0.6, glans: 25 }), 0, 0, 0, 40); for (const v of [-0.75, 0, 0.75]) { const l = del(fig, new THREE.CylinderGeometry(0.249, 0.253, 0.07, 10, 1, true, v - 0.18, 0.36), s, 0, 0.1, 0); l.material = s; }
      svarv(fig, [[0.13, 0], [0.12, 0.02], [0.05, 0.06], [0.045, 0.1], [0.09, 0.135], [0.24, 0.2], [0.36, 0.33], [0.41, 0.48], [0.425, 0.485], [0.42, 0.5], [0.4, 0.49], [0.34, 0.34], [0.22, 0.22], [0.001, 0.17]], s, 0, 0.2, 0, 48).material.side = TVA;
    },
    // Afrikanska mästerskapet 1980–2000: cylinder med ringar, trekantiga handtag och fyrkantig fot. Kartan på cylindern är utelämnad
    'cylinder-trophy'(fig) {
      const g = yta('pokalguld', { farg: '#a38a52', korn: 0.3, flack: 0.24, glans: 55 }), r = yta('pokalringar', { farg: '#a38a52', glans: 55, djup: 1.4, korn: 0.3, flack: 0.24, rita: (c, N) => { c.strokeStyle = '#f0f0f0'; c.lineWidth = N / 70; for (let k = 0; k < 4; k++) for (const [x, y] of [[-0.045, 0.2], [0, 0.2], [0.045, 0.2], [-0.0225, 0.26], [0.0225, 0.26]]) { c.beginPath(); c.ellipse(((k + 0.5) / 4 + x) * N, y * N, N * 0.019, N * 0.034, 0, 0, 7); c.stroke(); } c.fillStyle = '#d8d8d8'; for (const y of [0.05, 0.36, 0.93]) c.fillRect(0, y * N, N, N / 60); } });
      box(fig, 0.5, 0.13, 0.5, Y.morktra(), 0, 0.065); box(fig, 0.4, 0.05, 0.4, g, 0, 0.155); del(fig, new THREE.CylinderGeometry(0.18, 0.18, 0.72, 40), r, 0, 0.54, 0); svarv(fig, [[0.18, 0], [0.195, 0.015], [0.195, 0.03], [0.17, 0.035], [0.16, 0.01]], g, 0, 0.9, 0, 40);
      for (const s of [-1, 1]) { const f = new THREE.Shape([[0, 0], [0.23, 0.44], [0, 0.44]].map(q => new THREE.Vector2(...q))), h = new THREE.Path([[0.02, 0.12], [0.02, 0.405], [0.165, 0.405]].map(q => new THREE.Vector2(...q))); f.holes.push(h); const geo = new THREE.ExtrudeGeometry(f, { depth: 0.026, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); geo.translate(0, 0, -0.013); const m = del(fig, geo, g, s * 0.172, 0.38, 0); if (s < 0) m.rotation.y = Math.PI; }
    },
    // Fotbollsmål med nät och en boll. 1957 är bollen brunt läder, för fälten i svart och vitt är yngre
    'football-goal'(fig, e) {
      const gammal = e?.id === 'forsta-afrikanska-mastarskapet-i-fotboll', v = yta('stolpvit', { farg: '#c9c6bc', korn: 0.3, flack: 0.16, glans: 15 }), n = new THREE.LineBasicMaterial({ color: 0x77766d }), p = [];
      const B = 0.62, H = 0.44, D = 0.26, T = 0.12, L = (a, b) => p.push(...a, ...b);
      for (const s of [-1, 1]) cyl(fig, 0.019, 0.019, H, v, s * B, H / 2, 0, 14); const r = cyl(fig, 0.019, 0.019, B * 2 + 0.038, v, 0, H, 0, 12); r.rotation.z = Math.PI / 2;
      const bak = (y) => -(T + (D - T) * (1 - y / H)) - 0.02 * Math.sin(y / H * Math.PI); // nätet hänger lite
      for (let i = 0; i <= 30; i++) { const x = -B + i * B * 2 / 30; L([x, H, 0], [x, H, bak(H)]); for (let k = 0; k < 8; k++) L([x, H * k / 8, bak(H * k / 8)], [x, H * (k + 1) / 8, bak(H * (k + 1) / 8)]); }
      for (let k = 0; k <= 10; k++) { const y = H * k / 10; L([-B, y, bak(y)], [B, y, bak(y)]); for (const s of [-1, 1]) L([s * B, y, 0], [s * B, y, bak(y)]); } for (const s of [-1, 1]) for (let q = 1; q < 5; q++) L([s * B, 0, -D * q / 5], [s * B, H, -T * q / 5]);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); fig.add(new THREE.LineSegments(geo, n));
      const R = 0.07, boll = new THREE.SphereGeometry(R, 40, 28), f = (1 + Math.sqrt(5)) / 2, h = [[0, 1, f], [0, -1, f], [0, 1, -f], [0, -1, -f], [1, f, 0], [-1, f, 0], [1, -f, 0], [-1, -f, 0], [f, 0, 1], [-f, 0, 1], [f, 0, -1], [-f, 0, -1]].map(q => new THREE.Vector3(...q).normalize());
      const farger = [], c = new THREE.Vector3(), pos = boll.attributes.position; for (let i = 0; i < pos.count; i++) { c.fromBufferAttribute(pos, i).normalize(); const a = Math.max(...h.map(q => q.dot(c))), t = gammal ? (Math.abs(Math.sin(Math.atan2(c.x, c.z) * 4)) < 0.12 ? 0.28 : 1) : a > 0.94 ? 0.1 : 1; farger.push(...(gammal ? [0.42 * t, 0.26 * t, 0.15 * t] : [0.7 * t, 0.69 * t, 0.65 * t])); }
      boll.setAttribute('color', new THREE.Float32BufferAttribute(farger, 3)); const m = del(fig, boll, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 18, specular: 0x333333 }), 0.2, R, 0.2); m.rotation.set(0.5, 0.4, 0);
    },

    // Olympia: löparbana av packad lera mellan gräsvallar, startlinjer av sten, domarnas plats på södra (främre) vallen och den välvda gången i väster
    'ancient-stadium'(fig) {
      const g = grupp(fig, 0, 0.02, 0); g.rotation.x = 0.3; g.position.y = 0.16; const gras = yta('gras', { farg: '#7d7c5a', korn: 1, flack: 0.3 }), lera = yta('lera', { farg: '#b39a72', korn: 0.8, flack: 0.24 }), s = Y.sandsten();
      const mark = new THREE.PlaneGeometry(1.4, 0.92, 60, 40); mark.rotateX(-Math.PI / 2); const p = mark.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.7, z = p.getZ(i) / 0.46, m = Math.max(Math.abs(x), Math.abs(z)), k = m ? m / Math.pow(Math.abs(x) ** 3 + Math.abs(z) ** 3, 1 / 3) : 1, w = 1 + 0.05 * brus3(x * 2, 5, z * 2) * m; p.setX(i, x * k * 0.74 * w); p.setZ(i, z * k * 0.49 * w); } // marken är en yta med vallar runt banan
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.max(0, Math.abs(x) - 0.55) / 0.15, n = Math.max(0, -z - 0.13) / 0.33, f = Math.max(0, z - 0.19) / 0.27, kant = Math.min(1, (1 - Math.pow(Math.abs(x / 0.74) ** 3 + Math.abs(z / 0.49) ** 3, 1 / 3)) * 5); p.setY(i, Math.max(0, kant) * (0.2 * Math.sqrt(n) + 0.09 * Math.sqrt(f) + 0.09 * Math.sqrt(a) + 0.006 * brus3(x * 9, 0, z * 9))); }
      mark.computeVertexNormals(); const m = del(g, mark, gras); m.material.side = TVA;
      const bana = skiva(g, 1.1, 0.3, lera, 0, 0.006, 0.03); bana.rotation.x = -Math.PI / 2; for (const x of [-0.46, 0.46]) { box(g, 0.022, 0.012, 0.3, s, x, 0.01, 0.03); }
      for (const x of [0.02, 0.1, 0.18]) box(g, 0.07, 0.035, 0.05, s, x, 0.105, 0.36);                                    // domarnas plats
      for (const z of [-0.07, 0.13]) for (let i = 0; i < 4; i++) box(g, 0.16, 0.034, 0.055, s, -0.63, 0.017 + i * 0.036, z); for (let i = 0; i < 9; i++) { const v = (i + 0.5) / 9 * Math.PI, b = box(g, 0.16, 0.05, 0.05, s, -0.63, 0.145 + Math.sin(v) * 0.1, 0.03 + Math.cos(v) * 0.1); b.rotation.x = -v; } // valvet
    },
    // Aten 1896: segrarens silvermedalj och olivkvist, som ligger på marken. Medaljens motiv är utelämnat
    'medal-branch'(fig) {
      const m = mynt(fig, 'medalj', '#9b9a94', 0.29, { rita: c => { ring(c, 0.45, 0.016, '#f0f0f0'); ring(c, 0.36, 0.01, '#e0e0e0'); for (let i = 0; i < 22; i++) { const v = i / 22 * 6.283, N = c.canvas.width; c.save(); c.translate((0.5 + Math.cos(v) * 0.405) * N, (0.5 + Math.sin(v) * 0.405) * N); c.rotate(v + 1.1); c.fillStyle = '#ddd'; c.beginPath(); c.ellipse(0, 0, 0.008 * N, 0.03 * N, 0, 0, 7); c.fill(); c.restore(); } }, ojamn: 0.004, tjock: 0.05 }); m.position.set(-0.24, 0.28, 0); m.rotation.x = -0.35;
      const bark = yta('bark', { farg: '#5f523c', korn: 1, adring: 1 }), b1 = yta('olivblad', { farg: '#66714c', korn: 0.4, flack: 0.3, sidor: TVA }), b2 = yta('olivbladljus', { farg: '#87906c', korn: 0.4, flack: 0.3, sidor: TVA });
      const k = new THREE.CatmullRomCurve3([[-0.5, 0.03, 0.34], [-0.15, 0.06, 0.32], [0.2, 0.12, 0.2], [0.45, 0.3, 0.04], [0.52, 0.52, -0.06]].map(q => new THREE.Vector3(...q))); del(fig, new THREE.TubeGeometry(k, 40, 0.011, 8), bark);
      const bladgeo = new THREE.SphereGeometry(1, 10, 8); for (let i = 0; i < 30; i++) { const t = 0.1 + i / 30 * 0.9, q = k.getPoint(t), v = i * 2.4, r = new THREE.Vector3(Math.cos(v) * 0.7, 0.55 + Math.sin(v) * 0.35, Math.sin(v) * 0.7).add(k.getTangent(t).multiplyScalar(0.9)).normalize(), m1 = del(fig, bladgeo, i % 3 ? b1 : b2); m1.scale.set(0.02, 0.085, 0.006); m1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), r); m1.position.copy(q).addScaledVector(r, 0.08); }
      for (const [t, x, z] of [[0.45, 0.03, 0.05], [0.7, -0.03, 0.05], [0.82, 0.04, 0.03]]) { const q = k.getPoint(t); klot(fig, 0.026, yta('oliv', { farg: '#3d412c', korn: 0.2, glans: 30 }), q.x + x, q.y - 0.02, q.z + z, 0.85, 1.2, 0.85); }
    },
    // Antwerpen 1920: flaggan med fem ringar, som vajar från en stång
    'ring-flag'(fig) {
      svarv(fig, [[0.018, 0], [0.012, 1.3], [0.02, 1.31], [0.022, 1.33], [0.002, 1.35]], Y.tra(), -0.5, 0, 0, 14); const lina = cyl(fig, 0.003, 0.003, 1.2, Y.papper(), -0.475, 0.7, 0.012, 6); lina.renderOrder = 0;
      const duk = yta('ringduk', { farg: '#cdc8ba', N: 512, korn: 0.3, flack: 0.12, sidor: TVA, mala: (c, N) => { c.lineWidth = 0.022 * N; for (const [x, y, f] of [[0.28, 0.42, '#2f5f8a'], [0.5, 0.42, '#26241f'], [0.72, 0.42, '#97382f'], [0.39, 0.58, '#b98f35'], [0.61, 0.58, '#3f7350']]) { c.strokeStyle = f; c.beginPath(); c.ellipse(x * N, y * N, 0.092 * N, 0.092 * 1.5 * N, 0, 0, 7); c.stroke(); } } });
      const geo = new THREE.PlaneGeometry(0.96, 0.64, 40, 20), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.96 + 0.5, v = p.getY(i) / 0.64 + 0.5; p.setXYZ(i, p.getX(i) * 0.97, p.getY(i) - 0.07 * u * u - 0.015 * Math.sin(u * 9 + v), 0.075 * Math.sin(u * 8.5 - v * 1.3) * Math.min(1, u * 2.5)); } geo.computeVertexNormals(); del(fig, geo, duk, 0.0, 0.95, 0);
    },
    // Den olympiska elden: en smal fackla av metall med handtag av trä och en låga
    'relay-torch'(fig) {
      const m = yta('fackelmetall', { farg: '#8d8a82', korn: 0.4, flack: 0.26, glans: 55 }), g = grupp(fig, -0.12, 0.02, 0); g.rotation.z = -0.2;
      svarv(g, [[0.001, 0], [0.03, 0.005], [0.034, 0.03], [0.036, 0.36], [0.045, 0.38]], Y.tra(), 0, 0, 0, 24); svarv(g, [[0.045, 0], [0.05, 0.02], [0.044, 0.05], [0.06, 0.36], [0.085, 0.5], [0.09, 0.52], [0.08, 0.52], [0.06, 0.44]], m, 0, 0.37, 0, 32).material.side = TVA; for (let i = 0; i < 10; i++) { const v = i * 0.6283; klot(g, 0.008, Y.morkt(), Math.cos(v) * 0.07, 0.79, Math.sin(v) * 0.07); }
      const eld = (farg, o, r, h, d) => { const geo = new THREE.LatheGeometry(mjukprofil([[0.001, 0], [0.7, 0.08], [1, 0.24], [0.8, 0.46], [0.42, 0.72], [0.14, 0.9], [0.001, 1]]).map(([a, b]) => new THREE.Vector2(Math.max(0.0005, a * r), b * h)), 28), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setX(i, p.getX(i) + d * Math.sin(y * 4.2) * y); p.setZ(i, p.getZ(i) * 0.8); } const e = del(fig, geo, new THREE.MeshBasicMaterial({ color: farg, transparent: true, opacity: o, depthWrite: false }), 0.052, 0.86, 0); return e; };
      eld(0xb5561f, 0.6, 0.095, 0.4, 0.05); eld(0xd98a35, 0.75, 0.066, 0.28, 0.04); eld(0xf0cf86, 0.85, 0.036, 0.16, 0.02);
    },

    // Haffkines vaccin: brun medicinflaska med kork och etikett utan läsbar text
    'vaccine-bottle'(fig) {
      const glas = yta('brunglas', { farg: '#5a3b22', korn: 0.1, flack: 0.3, glans: 90 }), kork = yta('kork', { farg: '#a5825a', korn: 1.4, flack: 0.4 }), lapp = yta('lapp', { farg: '#cbbd98', korn: 0.3, flack: 0.24, sidor: TVA, mala: (c, N) => { c.strokeStyle = 'rgba(52,40,28,.8)'; c.lineWidth = 4; c.strokeRect(N * 0.05, N * 0.08, N * 0.9, N * 0.84); streck(c, 0.12, 0.2, 0.76, 0.62, 4, 9, 0.012, 71); } });
      const flaska = (x, z, k, etikett) => { const g = grupp(fig, x, 0, z); g.scale.setScalar(k); svarv(g, [[0.001, 0.01], [0.2, 0], [0.22, 0.02], [0.22, 0.52], [0.205, 0.59], [0.15, 0.65], [0.085, 0.69], [0.075, 0.72], [0.075, 0.82], [0.1, 0.83], [0.1, 0.87], [0.07, 0.875]], glas, 0, 0, 0, 40); svarv(g, [[0.066, 0], [0.074, 0.09], [0.06, 0.1], [0.001, 0.1]], kork, 0, 0.86, 0, 24); if (etikett) del(g, new THREE.CylinderGeometry(0.2225, 0.2225, 0.3, 30, 1, true, -1.05, 2.1), lapp, 0, 0.3, 0); };
      flaska(-0.16, 0.05, 1, true); flaska(0.28, -0.1, 0.72, true); flaska(0.3, 0.24, 0.5, false);
    },
    // Injektionsspruta av glas med metalldelar, liggande, och en liten flaska med vaccin
    'glass-syringe'(fig) {
      const m = yta('sprutmetall', { farg: '#8f9190', korn: 0.3, flack: 0.24, glans: 70 }), glas = o => new THREE.MeshPhongMaterial({ color: 0x9fb4b5, transparent: true, opacity: o, shininess: 110, specular: 0xaaaaaa, depthWrite: false, side: TVA }), g = grupp(fig, 0.02, 0.1, 0.16); g.rotation.set(0, 0.12, 1.42);
      cyl(g, 0.062, 0.062, 0.3, yta('serum', { farg: '#a89c78', korn: 0, flack: 0.05 }), 0, -0.12, 0, 24); const ror = del(g, new THREE.CylinderGeometry(0.075, 0.075, 0.5, 32, 1, true), glas(0.42), 0, -0.02, 0); ror.renderOrder = 2;
      for (const y of [-0.28, 0.24]) svarv(g, [[0.001, -0.02], [0.082, -0.02], [0.086, 0], [0.082, 0.025], [0.001, 0.025]], m, 0, y, 0, 28); svarv(g, [[0.045, 0], [0.03, -0.04], [0.016, -0.07], [0.006, -0.08], [0.005, -0.32]], m, 0, -0.29, 0, 16); cyl(g, 0.064, 0.064, 0.04, Y.morkt(), 0, 0.05, 0, 24); cyl(g, 0.014, 0.014, 0.4, m, 0, 0.26, 0, 14); svarv(g, [[0.001, 0], [0.07, 0], [0.075, 0.015], [0.07, 0.03], [0.001, 0.03]], m, 0, 0.45, 0, 24); box(g, 0.26, 0.02, 0.07, m, 0, 0.255);
      for (let i = 0; i < 9; i++) { const s = del(g, new THREE.TorusGeometry(0.0765, 0.0016, 5, 20, 1.4), Y.morkt(), 0, -0.22 + i * 0.05, 0); s.rotation.x = Math.PI / 2; }
      svarv(fig, [[0.001, 0.005], [0.11, 0], [0.12, 0.015], [0.12, 0.28], [0.1, 0.33], [0.055, 0.36], [0.055, 0.42]], glas(0.5), 0.1, 0, -0.2, 32).renderOrder = 2; cyl(fig, 0.112, 0.112, 0.2, yta('serum', { farg: '#a89c78', korn: 0, flack: 0.05 }), 0.1, 0.11, -0.2, 28); svarv(fig, [[0.064, 0], [0.066, 0.05], [0.001, 0.055]], m, 0.1, 0.4, -0.2, 24);
    },

    // Ulugh Beg: meridianbågen visad frilagd ovan mark, två parallella räcken av marmor som stiger brant mellan tegelväggar
    'meridian-sextant'(fig) {
      const t = yta('samarkand', { farg: '#a98a62', rita: mur(24, 10), korn: 0.9, flack: 0.3 }), m = yta('marmor', { farg: '#bdb6a6', korn: 0.4, flack: 0.24, glans: 30, rita: (c, N) => { c.fillStyle = '#484848'; for (let i = 0; i < 8; i++) c.fillRect(i * N / 8, 0, N / 60, N); } });
      const R1 = 1.16, y0 = v => 0.05 + R1 * (1 - Math.cos(v)), x0 = v => -0.56 + R1 * Math.sin(v), v1 = 1.28; // bågen: lodrät tangent uppåt höger
      const vagg = (z, d, mat, hojd) => { const s = new THREE.Shape(); s.moveTo(-0.6, 0); s.lineTo(x0(v1) + 0.08, 0); s.lineTo(x0(v1) + 0.08, y0(v1) + hojd); for (let i = 24; i >= 0; i--) s.lineTo(x0(v1 * i / 24), y0(v1 * i / 24) + hojd); s.lineTo(-0.6, 0.05 + hojd); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, z - d / 2); return del(fig, g, mat); };
      vagg(0, 0.4, t, 0); for (const z of [-0.23, 0.23]) vagg(z, 0.07, t, z < 0 ? 0.1 : 0.02);
      for (const z of [-0.09, 0.09]) { const n = 30, geo = new THREE.BufferGeometry(), p = [], u = [], d = 0.035, h = 0.045; const P = (i, a, b) => { const v = v1 * i / n; return [x0(v) - Math.sin(v) * b, y0(v) + Math.cos(v) * b, z + a]; };
        for (let i = 0; i < n; i++) for (const [a, b, c, e] of [[-d, h, d, h], [d, h, d, 0], [-d, 0, -d, h]]) for (const [q, aa, bb, uu] of [[i, a, b, 0], [i, c, e, 1], [i + 1, a, b, 0], [i, c, e, 1], [i + 1, c, e, 1], [i + 1, a, b, 0]]) { p.push(...P(q, aa, bb)); u.push(q * 0.125 * 2, uu); }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); geo.computeVertexNormals(); del(fig, geo, m).material.side = TVA; }
      for (let i = 0; i < 26; i++) { const v = v1 * (i + 0.5) / 26, b = box(fig, 0.045, 0.02, 0.09, Y.sandsten(), x0(v), y0(v) + 0.008, 0); b.rotation.z = v * 0.5; }
    },
    // Rundetårn: slätt runt torn av tegel med parvisa fönster i lodräta rader mellan strävpelare, utsiktsplattform med galler och ett litet observatorium
    'spiral-tower'(fig) {
      const t = yta('rundetegel', { farg: '#97806a', rita: mur(40, 20), korn: 0.6, flack: 0.24 }), r = 0.3, H = 1.05, f = Y.morkt(), s = yta('rundesten', { farg: '#a39480', korn: 0.6 }), j = yta('jarn', { farg: '#4a4742', korn: 0.8, glans: 25 });
      cyl(fig, r, r * 1.01, H, t, 0, H / 2, 0, 48); cyl(fig, r * 1.05, r * 1.06, 0.05, s, 0, 0.025, 0, 48); svarv(fig, [[r, 0], [r * 1.09, 0.03], [r * 1.09, 0.055], [r * 0.9, 0.06]], s, 0, H - 0.01, 0, 48);
      for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4 + 0.12, g = grupp(fig); g.rotation.y = v; box(g, 0.05, H, 0.02, t, 0, H / 2, r + 0.004); // lodräta murband
        const w = grupp(fig); w.rotation.y = v + Math.PI / 8; for (let k = 0; k < 7; k++) { const y = 0.13 + k * 0.135 + (i % 2) * 0.03; for (const x of [-0.021, 0.021]) { const h = new THREE.Shape(); h.moveTo(-0.016, 0); h.lineTo(0.016, 0); h.lineTo(0.016, 0.05); h.absarc(0, 0.05, 0.016, 0, Math.PI, false); del(w, new THREE.ShapeGeometry(h, 8), f, x, y, r + 0.004); } box(w, 0.09, 0.008, 0.012, s, 0, y - 0.006, r + 0.003); } }
      for (let i = 0; i < 40; i++) { const v = i / 40 * 6.283; cyl(fig, 0.003, 0.003, 0.075, j, Math.cos(v) * r * 1.03, H + 0.085, Math.sin(v) * r * 1.03, 5); } for (const y of [0.06, 0.122]) { const q = del(fig, new THREE.TorusGeometry(r * 1.03, 0.004, 6, 60), j, 0, H + y, 0); q.rotation.x = Math.PI / 2; }
      cyl(fig, 0.11, 0.11, 0.1, s, 0, H + 0.1, 0, 24); klot(fig, 0.112, yta('kupol', { farg: '#5f7068', korn: 0.6, flack: 0.3, glans: 15 }), 0, H + 0.15, 0, 1, 0.8, 1);
    },
    // Sydney: sandstensbyggnad med en kupol på åttkantig bas och ett torn i fyra våningar med tidskula
    'time-ball-observatory'(fig) {
      const s = yta('sydneysten', { farg: '#a98458', rita: mur(12, 7), korn: 0.7, flack: 0.28 }), k = yta('kopparkupol', { farg: '#7f9a86', korn: 0.5, flack: 0.3, rita: (c, N) => { c.fillStyle = '#5c5c5c'; for (let i = 0; i < 16; i++) c.fillRect(i * N / 16, 0, N / 70, N); } }), l = Y.puts(), f = Y.morkt();
      const fonster = (x, y, z, b, h, ry = 0) => { const q = skiva(fig, b, h, f, x, y, z); q.rotation.y = ry; };
      box(fig, 0.72, 0.26, 0.34, s, 0.04, 0.13, 0.06); tak(fig, 0.8, 0.42, 0.13, Y.tak(), 0.04, 0.26, 0.06, 0.45, 0); for (let i = 0; i < 4; i++) fonster(-0.22 + i * 0.17, 0.12, 0.232, 0.065, i % 2 ? 0.2 : 0.13);
      box(fig, 0.3, 0.44, 0.3, s, -0.42, 0.22, 0); box(fig, 0.33, 0.025, 0.33, l, -0.42, 0.44); tak(fig, 0.34, 0.34, 0.09, Y.tak(), -0.42, 0.45, 0, 0.1, 0); for (const y of [0.11, 0.31]) for (const x of [-0.49, -0.35]) fonster(x, y, 0.152, 0.05, 0.11);
      box(fig, 0.19, 0.86, 0.19, s, -0.18, 0.43, -0.14); for (const y of [0.45, 0.64, 0.84]) box(fig, 0.215, 0.018, 0.215, l, -0.18, y, -0.14); for (const y of [0.55, 0.74]) { fonster(-0.18, y, -0.043, 0.045, 0.09); fonster(-0.083, y, -0.14, 0.045, 0.09, Math.PI / 2); } box(fig, 0.24, 0.02, 0.24, l, -0.18, 0.87, -0.14);
      for (const x of [-0.29, -0.07]) for (const z of [-0.25, -0.03]) cyl(fig, 0.004, 0.004, 0.07, Y.puts(), x, 0.91, z, 6); for (const z of [-0.25, -0.03]) box(fig, 0.22, 0.007, 0.007, l, -0.18, 0.945, z); for (const x of [-0.29, -0.07]) box(fig, 0.007, 0.007, 0.22, l, x, 0.945, -0.14);
      cyl(fig, 0.007, 0.009, 0.36, Y.puts(), -0.18, 1.05, -0.14, 8); klot(fig, 0.042, Y.guld(), -0.18, 0.96, -0.14); box(fig, 0.12, 0.006, 0.006, Y.morkt(), -0.18, 1.18, -0.14); box(fig, 0.006, 0.006, 0.12, Y.morkt(), -0.18, 1.18, -0.14);
      cyl(fig, 0.17, 0.18, 0.4, s, 0.5, 0.2, 0, 8); cyl(fig, 0.185, 0.185, 0.03, l, 0.5, 0.405, 0, 8); del(fig, new THREE.SphereGeometry(0.165, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), k, 0.5, 0.42, 0); fonster(0.5, 0.22, 0.172, 0.05, 0.12);
      const sl = del(fig, new THREE.SphereGeometry(0.168, 6, 14, 1.15, 0.28, 0, Math.PI / 2 - 0.1), f, 0.5, 0.42, 0); sl.rotation.y = -0.2;
    },
    // Córdoba: ett observatorium med kupol och kikare i springan. Byggnadens utseende står inte i källan, så formen är allmän
    'domed-observatory'(fig) {
      const p = yta('ljusputs', { farg: '#c8bda6', korn: 0.5, flack: 0.2, mala: (c, N) => { c.fillStyle = 'rgba(96,84,66,.5)'; c.fillRect(0, N * 0.1, N, N * 0.025); c.fillRect(0, N * 0.93, N, N * 0.07); } }), k = yta('platkupol', { farg: '#87898a', korn: 0.4, flack: 0.26, glans: 25, rita: (c, N) => { c.fillStyle = '#5c5c5c'; for (let i = 0; i < 20; i++) c.fillRect(i * N / 20, 0, N / 80, N); } }), f = Y.morkt(), m = yta('massing', { farg: '#97804f', korn: 0.3, flack: 0.2, glans: 50 });
      del(fig, new THREE.CylinderGeometry(0.34, 0.35, 0.42, 40), p, 0, 0.21, 0); svarv(fig, [[0.35, 0], [0.375, 0.02], [0.375, 0.04], [0.33, 0.045]], Y.puts(), 0, 0.41, 0, 40); del(fig, new THREE.SphereGeometry(0.335, 44, 20, 0, Math.PI * 2, 0, Math.PI / 2), k, 0, 0.45, 0);
      for (const s of [-1, 1]) { del(fig, new THREE.BoxGeometry(0.36, 0.27, 0.32), p, s * 0.48, 0.135, 0); box(fig, 0.39, 0.025, 0.35, Y.puts(), s * 0.49, 0.28); for (const x of [-0.08, 0.08]) skiva(fig, 0.06, 0.13, f, s * 0.49 + x, 0.14, 0.162); }
      box(fig, 0.1, 0.22, 0.02, Y.morktra(), 0, 0.11, 0.35); const sp = del(fig, new THREE.SphereGeometry(0.339, 8, 20, 1.38, 0.38, 0.12, 1.3), f, 0, 0.45, 0); sp.renderOrder = 0; const r = cyl(fig, 0.032, 0.026, 0.3, m, 0, 0.7, 0.26, 18); r.rotation.x = 0.78;
    },
    // Glasgow 1872: två stolpar med ett band i stället för ribba, och en brun läderboll
    'tape-goal'(fig) {
      const v = yta('stolptra', { farg: '#6f5a40', adring: 0.9, korn: 0.4 }); for (const s of [-1, 1]) cyl(fig, 0.022, 0.026, 0.62, v, s * 0.55, 0.31, -0.08, 14);
      const band = new THREE.PlaneGeometry(1.1, 0.03, 30, 1), p = band.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.035 * (1 - Math.pow(p.getX(i) / 0.55, 2))); del(fig, band, yta('band', { farg: '#e3dcc8', korn: 0.3, sidor: TVA }), 0, 0.5, -0.06);
      const R = 0.085, b = new THREE.SphereGeometry(R, 48, 36), lader = yta('lader', { farg: '#7a5234', korn: 1, flack: 0.34, glans: 18, djup: 1.4, N: 512, rita: (c, N) => { c.strokeStyle = '#242424'; c.lineWidth = N / 110; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * N / 8, 0); c.lineTo(i * N / 8, N); c.stroke(); } c.strokeStyle = '#d8d8d8'; c.lineWidth = N / 90; for (let k = 0; k < 5; k++) linje(c, [[0.235, 0.42 + k * 0.035], [0.265, 0.42 + k * 0.035]], 0.009, '#efefef'); } });
      const m = del(fig, b, lader, 0.12, R, 0.16); m.rotation.set(0.5, -0.1, 0.35);
    },
    // Montevideo 1930: Estadio Centenario, ovala läktare i tre ringar kring en rektangulär plan, som på händelsens bild, och tornet
    'oval-stadium'(fig) {
      const b = yta('betong', { farg: '#9c9587', korn: 0.8, flack: 0.26 }), l = yta('laktare', { farg: '#8d8576', korn: 1.2, flack: 0.24, djup: 1.2, rita: (c, N) => { for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#4c4c4c' : '#a8a8a8'; c.fillRect(0, i * N / 14, N, N / 14); } } });
      const profil = [[0.33, 0.03], [0.40, 0.08], [0.405, 0.115], [0.475, 0.165], [0.48, 0.2], [0.56, 0.265], [0.575, 0.265], [0.565, 0.0]]; const g = del(fig, new THREE.LatheGeometry(profil.map(q => new THREE.Vector2(...q)), 72), l); g.scale.set(1, 0.6, 0.78); g.material.side = TVA; const uv = g.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 6);
      for (let i = 0; i < 44; i++) { const v = i / 44 * 6.283; box(fig, 0.014, 0.15, 0.02, b, Math.cos(v) * 0.572, 0.075, Math.sin(v) * 0.572 * 0.78).rotation.y = -v; } for (let i = 0; i < 4; i++) { const v = Math.PI / 4 + i * Math.PI / 2; const q = box(fig, 0.27, 0.012, 0.018, b, Math.cos(v) * 0.455, 0.097, Math.sin(v) * 0.455 * 0.78); q.rotation.set(0, -Math.atan2(Math.sin(v) * 0.78, Math.cos(v)), 0.52, 'YXZ'); }
      const plan = skiva(fig, 0.5, 0.33, yta('plan', { farg: '#6f7752', N: 512, korn: 0.8, flack: 0.2, mala: (c, N) => { c.strokeStyle = 'rgba(222,216,198,.9)'; c.lineWidth = 4; c.strokeRect(20, 20, N - 40, N - 40); c.beginPath(); c.moveTo(N / 2, 20); c.lineTo(N / 2, N - 20); c.stroke(); c.beginPath(); c.ellipse(N / 2, N / 2, 44, 66, 0, 0, 7); c.stroke(); for (const x of [20, N - 20 - 80]) c.strokeRect(x, N * 0.24, 80, N * 0.52); } }), 0, 0.034, 0); plan.rotation.x = -Math.PI / 2;
      const m = cyl(fig, 0.4, 0.4, 0.03, yta('stadiongras', { farg: '#7b7a5c', korn: 1, flack: 0.3 }), 0, 0.015, 0, 48); m.scale.z = 0.78;
      box(fig, 0.05, 0.42, 0.045, b, 0, 0.21, -0.475); for (const s of [-1, 1]) box(fig, 0.018, 0.35, 0.08, b, s * 0.032, 0.175, -0.475); cyl(fig, 0.003, 0.004, 0.1, Y.morkt(), 0, 0.47, -0.475, 6);
    },
    // Chamonix 1924: ett par träskidor med uppböjda spetsar och läderbindningar, och två stavar. Skidornas utseende är tecknat
    'skis-and-poles'(fig) {
      const t = yta('skidtra', { farg: '#8a6238', adring: 1, korn: 0.3, glans: 25 }), l = Y.skinn(), j = yta('jarn', { farg: '#4a4742', korn: 0.8, glans: 25 });
      const skida = (x, z, rz, rx) => { const g = grupp(fig, x, 0, z); g.rotation.set(rx, 0, rz); const n = 40, geo = new THREE.BoxGeometry(0.075, 1.28, 0.016, 1, n, 1), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const u = p.getY(i) / 1.28 + 0.5, w = u > 0.9 ? Math.max(0.12, Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.9) / 0.1, 2)))) : 1 - 0.14 * Math.sin(u / 0.9 * Math.PI); p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) + (u > 0.8 ? 3.1 * Math.pow(u - 0.8, 2) : 0) + 0.02 * Math.sin(u * 3)); uv.setXY(i, u * 2, uv.getX(i) * 0.3); } geo.computeVertexNormals(); del(g, geo, t, 0, 0.64, 0);
        box(g, 0.088, 0.075, 0.03, l, 0, 0.6, 0.026); box(g, 0.05, 0.13, 0.012, l, 0, 0.5, 0.022); for (const s of [-1, 1]) box(g, 0.012, 0.09, 0.045, j, s * 0.043, 0.6, 0.03); };
      const stav = (x, z, rz) => { const g = grupp(fig, x, 0, z); g.rotation.set(-0.16, 0, rz); cyl(g, 0.009, 0.011, 1.08, yta('bambu', { farg: '#a48a58', korn: 0.5 }), 0, 0.56, 0, 10); cyl(g, 0.013, 0.013, 0.12, l, 0, 1.06, 0, 10); const r = del(g, new THREE.TorusGeometry(0.06, 0.006, 6, 24), Y.tra(), 0, 0.13, 0); r.rotation.x = Math.PI / 2; for (const a of [0, 1.57]) { const q = box(g, 0.12, 0.006, 0.008, l, 0, 0.13, 0); q.rotation.y = a; } cyl(g, 0.007, 0.002, 0.05, j, 0, 0.0, 0, 8); };
      skida(-0.13, 0.14, -0.13, -0.17); skida(0.13, 0.1, 0.13, -0.17); stav(-0.36, 0.12, -0.06); stav(0.36, 0.1, 0.07);
    },
    // Berkeley: kon Blossom, som mjölkerskan fick kokopporna av. Färgen står inte i källan
    'dairy-cow'(fig) {
      const h = yta('kohud', { farg: '#7a4a30', korn: 0.7, flack: 0.3, N: 512, mala: (c, N) => { const g = c.createLinearGradient(0, N * 0.68, 0, N); g.addColorStop(0, 'rgba(190,172,146,0)'); g.addColorStop(1, 'rgba(190,172,146,0.75)'); c.fillStyle = g; c.fillRect(0, 0, N, N); } }), b = yta('koben', { farg: '#80533a', korn: 0.6, flack: 0.26 }), ljus = yta('koljus', { farg: '#bda58c', korn: 0.5, flack: 0.2 }), horn = Y.elfenben(), klov = Y.morkt();
      const kropp = new THREE.SphereGeometry(1, 48, 36), p = kropp.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.pow(Math.pow(Math.abs(x), 3.2) + Math.pow(Math.hypot(y, z), 3.2), -1 / 3.2), X = x * k, Y1 = y * k, Z = z * k; p.setXYZ(i, X * 0.42, Y1 * (Y1 > 0 ? 0.17 : 0.25 + 0.03 * Math.cos(X * 2.4 - 0.5)) + (Y1 > 0 ? 0.012 * Math.cos(X * 6) : 0), Z * (0.155 + 0.02 * Math.cos(X * 2.4)) * (1 - 0.22 * Math.max(0, Y1))); } kropp.computeVertexNormals(); del(fig, kropp, h, -0.05, 0.56, 0);
      const ror = (pk, r1, r2, mat) => { const kurva = new THREE.CatmullRomCurve3(pk.map(q => new THREE.Vector3(...q))), geo = new THREE.TubeGeometry(kurva, 18, 1, 12), q = geo.attributes.position; for (let i = 0; i <= 18; i++) { const c = kurva.getPointAt(i / 18), r = r1 + (r2 - r1) * i / 18; for (let k = 0; k <= 12; k++) { const n = i * 13 + k; q.setXYZ(n, c.x + (q.getX(n) - c.x) * r, c.y + (q.getY(n) - c.y) * r, c.z + (q.getZ(n) - c.z) * r); } } geo.computeVertexNormals(); return del(fig, geo, mat); };
      ror([[0.24, 0.58, 0], [0.37, 0.65, 0], [0.47, 0.74, 0.01]], 0.165, 0.078, b).scale.z = 0.8;                                                    // halsen
      klot(fig, 0.085, b, 0.5, 0.76, 0.01, 1.05, 0.95, 0.82); ror([[0.5, 0.75, 0.01], [0.58, 0.69, 0.015], [0.65, 0.63, 0.02]], 0.07, 0.046, b); klot(fig, 0.047, ljus, 0.655, 0.625, 0.02, 0.85, 0.9, 1.05); // huvud och mule
      for (const s of [-1, 1]) { klot(fig, 0.01, klov, 0.685, 0.64, 0.02 + s * 0.022); klot(fig, 0.011, klov, 0.55, 0.755, 0.012 + s * 0.062); const o = klot(fig, 0.05, b, 0.465, 0.785, s * 0.105, 0.42, 0.55, 1.15); o.rotation.x = s * 0.35; ror([[0.49, 0.83, s * 0.035], [0.505, 0.865, s * 0.09], [0.545, 0.905, s * 0.1]], 0.017, 0.004, horn); }
      for (const [x, bak] of [[0.24, 0], [-0.37, 1]]) for (const s of [-1, 1]) { const z = s * 0.092, d = s * 0.025; ror(bak ? [[x + 0.02, 0.55, z], [x + 0.02, 0.4, z], [x - 0.045, 0.27, z], [x - 0.02, 0.14, z], [x - 0.015 + d, 0.03, z]] : [[x, 0.5, z], [x - 0.005, 0.37, z], [x + 0.014, 0.25, z], [x - 0.004, 0.14, z], [x + d, 0.03, z]], bak ? 0.1 : 0.078, 0.021, b); svarv(fig, [[0.026, 0.04], [0.034, 0], [0.001, 0]], klov, x + (bak ? -0.015 : 0) + d + 0.006, 0, z, 14); }
      klot(fig, 0.085, ljus, -0.22, 0.375, 0, 1.1, 0.72, 0.95); for (const x of [-0.25, -0.18]) for (const z of [-0.035, 0.035]) cyl(fig, 0.011, 0.008, 0.045, ljus, x, 0.31, z, 8);                                    // juvret
      ror([[-0.46, 0.69, 0], [-0.5, 0.62, 0.01], [-0.505, 0.42, 0.015], [-0.5, 0.3, 0.015]], 0.016, 0.007, b); klot(fig, 0.024, klov, -0.5, 0.26, 0.015, 0.8, 1.9, 0.8);
    },
  };
}
