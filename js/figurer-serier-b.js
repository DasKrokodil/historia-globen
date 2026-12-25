// Provläget 3D-figurer (#4904): formerna till seriernas och samtidighetens animationer, andra halvan. Samma regler som i figurer.js: +y upp,
// +z fram, basen i y = 0, bredden ungefär 1. Illustrationer, inga rekonstruktioner och inga människofigurer. De ska inte se ut som leksaker
// (DasKrokodil 2026-12-25): dämpade färger, ingen sockel och inga konturlinjer, och det fina (handstil, stämpelmönster, tegel) är målat på ytan
// med canvas. Vad varje form bygger på står i docs/beslut/2026-12-25-figurer-serier-b-4904.md.
import { THREE } from './globe.js';
import { stenDel, lada, stolpe } from './figurer-delar.js';

const TRA = 0x5b4632, MORKT = 0x2e251c, JARN = 0x4a4742;
/** Bilden som ytan målas med: ritas en gång och delas av alla figurer med samma namn. */
const ytor = new Map();
function yta(namn, b, h, rita) {
  if (!ytor.has(namn)) {
    const duk = document.createElement('canvas'); duk.width = b; duk.height = h;
    let fro = 7; // samma slump varje gång, så att figuren alltid ser likadan ut
    rita(duk.getContext('2d'), b, h, () => (fro = fro * 16807 % 2147483647) / 2147483647);
    const bild = new THREE.CanvasTexture(duk);
    bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 4;
    ytor.set(namn, bild);
  }
  return ytor.get(namn);
}
/** En mjukt skuggad del utan kantlinjer. bild: målas på ytan i stället för färgen. */
function mjukDel(fig, geo, farg, x = 0, y = 0, z = 0, bild = null) {
  const m = stenDel(fig, geo, bild ? 0xffffff : farg, x, y, z, false);
  m.material.flatShading = false; m.material.emissive.set(0x0d0b08);
  if (bild) m.material.map = bild;
  return m;
}
/** Fläckar och fibrer, så att ytan inte blir helt jämn. */
const aldra = (g, b, h, slump, antal, farger, storst = 6) => {
  for (let i = 0; i < antal; i++) { g.fillStyle = farger[i % farger.length]; const r = 1 + slump() * storst; g.beginPath(); g.ellipse(slump() * b, slump() * h, r * 1.8, r * 0.7, slump() * 3, 0, 7); g.fill(); }
};
/** En rad handstil: en tunn vågig linje med ord och mellanrum. */
const handstil = (g, x0, x1, y, hojd, slump, farg = '#3a2c20') => {
  g.strokeStyle = farg; g.lineWidth = Math.max(1, hojd * 0.16); g.lineJoin = 'round'; g.beginPath();
  for (let x = x0; x < x1;) {
    const ord = Math.min(x1, x + hojd * (2 + slump() * 4)); g.moveTo(x, y);
    while (x < ord) { x += hojd * 0.3; g.lineTo(x, y - (slump() < 0.18 ? hojd * 1.1 : hojd * 0.55 * slump())); x += hojd * 0.22; g.lineTo(x, y + (slump() < 0.1 ? hojd * 0.5 : 0)); }
    x += hojd * 0.6;
  }
  g.stroke();
};
/** Ett rör mellan två punkter. */
const ror = (fig, a, b, r, farg, r2 = r) => {
  const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran), m = mjukDel(fig, stolpe(r2, r, d.length(), 10), farg);
  m.position.copy(fran).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
};
/** En flaggstång rakt ner i marken, med en duk som hänger i veck och sjunker mot den fria kanten. */
function flagga(fig, bild) {
  const b = 0.92, h = 0.6;
  ror(fig, [-0.36, 0, 0], [-0.36, 1.5, 0], 0.019, 0x8a8478, 0.011);
  ror(fig, [-0.335, 0.3, 0.012], [-0.35, 1.47, 0.012], 0.004, 0xb5a98f); // linan
  mjukDel(fig, stolpe(0.012, 0.02, 0.025, 10), JARN, -0.36, 1.51, 0);
  const geo = new THREE.PlaneGeometry(b, h, 48, 16), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), u = Math.max(0, x / b + 0.5); // u: 0 vid stången, 1 ytterst
    p.setXYZ(i, x * (1 - 0.05 * u) + b / 2, y - 0.13 * u ** 1.6 + 0.02 * u * Math.sin(u * 9), 0.12 * u ** 0.7 * Math.sin(u * 8.5 - y * 2.6) + 0.025 * u * Math.sin(u * 19 + y * 5));
  }
  geo.computeVertexNormals();
  mjukDel(fig, geo, 0, -0.345, 1.15, 0, bild).material.side = THREE.DoubleSide;
}
/** Tygets väv och svaga smuts, ovanpå flaggans fält. */
const vav = (g, b, h, slump) => {
  g.globalAlpha = 0.05; g.fillStyle = '#000'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, b, 1);
  g.globalAlpha = 0.04; aldra(g, b, h, slump, 90, ['#000', '#fff'], 22); g.globalAlpha = 1;
  g.fillStyle = 'rgba(235,225,200,.55)'; g.fillRect(0, 0, b * 0.018, h); // kanalen vid stången
};
const flaggaGhana = () => yta('ghana', 768, 512, (g, b, h, slump) => {
  for (const [i, f] of ['#a02c30', '#cfa040', '#2d6148'].entries()) { g.fillStyle = f; g.fillRect(0, i * h / 3, b, h / 3 + 1); }
  g.fillStyle = '#17130f'; g.beginPath();
  for (let i = 0; i < 10; i++) { const v = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.382 : 1) * h / 6; g.lineTo(b / 2 + Math.cos(v) * r, h / 2 + h * 0.016 + Math.sin(v) * r); }
  g.fill(); vav(g, b, h, slump);
});
const flaggaBrasilien = () => yta('brasilien', 768, 512, (g, b, h, slump) => {
  const mx = b / 2, my = h / 2, skold = s => { g.beginPath(); g.moveTo(mx - 62 * s, my - 58 * s); g.lineTo(mx + 62 * s, my - 58 * s); g.lineTo(mx + 62 * s, my + 18 * s); g.quadraticCurveTo(mx + 56 * s, my + 66 * s, mx, my + 88 * s); g.quadraticCurveTo(mx - 56 * s, my + 66 * s, mx - 62 * s, my + 18 * s); g.closePath(); };
  g.fillStyle = '#2c6349'; g.fillRect(0, 0, b, h);
  g.fillStyle = '#cba543'; g.beginPath(); g.moveTo(b * 0.04, my); g.lineTo(mx, h * 0.04); g.lineTo(b * 0.96, my); g.lineTo(mx, h * 0.96); g.fill();
  skold(1.25); g.fillStyle = '#34507f'; g.fill(); skold(0.98); g.fillStyle = '#2c6349'; g.fill(); // skölden med blå bård
  g.strokeStyle = '#8a3330'; g.lineWidth = 13; g.beginPath(); g.moveTo(mx, my - 44); g.lineTo(mx, my + 66); g.moveTo(mx - 48, my + 6); g.lineTo(mx + 48, my + 6); g.stroke(); // Kristusordens kors
  g.strokeStyle = '#d3b04f'; g.lineWidth = 5; // armillarsfären
  for (const [rx, ry, v] of [[36, 36, 0], [36, 12, 0.35], [12, 36, 0.35], [36, 13, -0.6]]) { g.beginPath(); g.ellipse(mx, my + 6, rx, ry, v, 0, 7); g.stroke(); }
  g.fillStyle = '#e4dcc4'; for (let i = 0; i < 19; i++) { const v = i / 19 * Math.PI * 2; g.beginPath(); g.arc(mx + Math.cos(v) * 69, my + 6 + Math.sin(v) * (Math.sin(v) > 0 ? 88 : 70), 3.6, 0, 7); g.fill(); } // de nitton stjärnorna
  g.fillStyle = '#9b7429'; g.fillRect(mx - 46, my - 92, 92, 14); // kronan
  g.strokeStyle = '#9b7429'; g.lineWidth = 8;
  for (const k of [-1, -0.35, 0.35, 1]) { g.beginPath(); g.moveTo(mx + k * 42, my - 90); g.quadraticCurveTo(mx + k * 58, my - 134, mx, my - 140); g.stroke(); }
  g.beginPath(); g.arc(mx, my - 146, 8, 0, 7); g.fill();
  vav(g, b, h, slump);
});
const papper = (g, b, h, slump) => { g.fillStyle = '#d8c9a4'; g.fillRect(0, 0, b, h); g.globalAlpha = 0.07; aldra(g, b, h, slump, 160, ['#7a5a30', '#fff5dc'], 26); g.globalAlpha = 1; };
const lagblad = () => yta('lag', 512, 704, (g, b, h, slump) => {
  papper(g, b, h, slump);
  g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 3; g.strokeRect(26, 26, b - 52, h - 52);
  handstil(g, 130, b - 130, 100, 30, slump, '#2b2018');
  for (const [y, x1] of [[165, 450], [197, 450], [229, 300], [290, 450], [322, 380], [383, 450], [415, 450], [447, 330]]) handstil(g, 62, x1, y, 15, slump);
  g.strokeStyle = '#231a14'; g.lineWidth = 5; g.beginPath(); g.moveTo(190, 560); // underskriften
  g.bezierCurveTo(230, 480, 250, 500, 232, 570); g.bezierCurveTo(260, 520, 290, 530, 292, 562); g.bezierCurveTo(320, 520, 330, 590, 360, 548); g.bezierCurveTo(390, 520, 400, 570, 440, 540); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(180, 596); g.quadraticCurveTo(320, 570, 450, 588); g.stroke();
});
const namnlista = () => yta('namn', 512, 1024, (g, b, h, slump) => {
  papper(g, b, h, slump);
  g.strokeStyle = 'rgba(80,60,40,.35)'; g.lineWidth = 2;
  for (const x of [270]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 30; y < h; y += 34) {
    g.strokeStyle = 'rgba(80,60,40,.22)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(20, y + 6); g.lineTo(b - 20, y + 6); g.stroke();
    const farg = ['#33281e', '#2b3550', '#4a3626'][Math.floor(slump() * 3)];
    handstil(g, 34, 130 + slump() * 110, y, 15, slump, farg); handstil(g, 288, 360 + slump() * 110, y, 14, slump, farg);
  }
  g.fillStyle = 'rgba(110,80,45,.4)'; for (const y of [250, 520, 790]) g.fillRect(0, y, b, 5); // skarvarna mellan arken
});
const rullgavel = () => yta('gavel', 256, 256, (g, b, h) => {
  g.fillStyle = '#b9a67d'; g.fillRect(0, 0, b, h); g.strokeStyle = 'rgba(70,50,30,.55)'; g.lineWidth = 1.6; g.beginPath();
  for (let v = 0; v < 90; v += 0.1) g.lineTo(b / 2 + Math.cos(v) * v * 1.42, h / 2 + Math.sin(v) * v * 1.42);
  g.stroke(); g.fillStyle = '#2a2018'; g.beginPath(); g.arc(b / 2, h / 2, 9, 0, 7); g.fill();
});
const lerkarl = () => yta('lapita', 2048, 512, (g, b, h, slump) => { // v = höjden: 0 nederst
  g.fillStyle = '#80503c'; g.fillRect(0, 0, b, h);
  g.globalAlpha = 0.13; aldra(g, b, h, slump, 420, ['#2e1a12', '#b8765a', '#5a2c1e'], 34); g.globalAlpha = 1;
  const Y = y => h * (1 - y / 0.9), prick = 'rgba(222,205,172,.85)';
  g.strokeStyle = g.fillStyle = prick; g.lineWidth = 3.4; g.setLineDash([4.5, 3.5]); // tandstämpelns rad av små avtryck, fyllda med ljus kalk
  const linje = p => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };
  for (const y of [0.5, 0.515, 0.575, 0.7, 0.76, 0.775]) linje([[0, Y(y)], [b, Y(y)]]);
  const n = 22, s = b / n;
  for (let i = 0; i < n; i++) {
    const x = i * s;
    for (const k of [0, 9]) linje([[x + k, Y(0.585) - k * 0.2], [x + s / 2, Y(0.69) + k], [x + s - k, Y(0.585) - k * 0.2]]);
    g.beginPath(); g.arc(x, Y(0.665), 9, 0, 7); g.stroke();
    for (let k = 0; k < 4; k++) linje([[x + k * s / 4, Y(0.52)], [x + (k + 0.5) * s / 4, Y(0.57)]]);
    linje([[x, Y(0.71)], [x + s / 2, Y(0.75)], [x + s, Y(0.71)]]);
  }
  g.setLineDash([]);
});
const tegel = () => yta('tegel', 256, 128, (g, b, h, slump) => {
  for (let x = 0; x < b; x += 16) for (let y = 0; y < h; y += 16) { const l = 34 + slump() * 9; g.fillStyle = `hsl(${14 + slump() * 8} 34% ${l}%)`; g.fillRect(x, y, 16, 16); g.fillStyle = 'rgba(30,15,8,.4)'; g.fillRect(x, y, 4, 16); g.fillRect(x, y + 14, 16, 2); }
});
const puts = () => yta('puts', 512, 128, (g, b, h, slump) => { // yttermurarna: vittrad puts och små fönster
  g.fillStyle = '#c9b892'; g.fillRect(0, 0, b, h); g.globalAlpha = 0.1; aldra(g, b, h, slump, 130, ['#6e5636', '#f5e8c8'], 16); g.globalAlpha = 1;
  g.fillStyle = '#b3a079'; g.fillRect(0, h - 20, b, 20);
  for (let i = 0; i < 6; i++) { const x = 34 + i * 82; g.fillStyle = '#a8946c'; g.fillRect(x - 5, 28, 34, 48); g.fillStyle = '#2f261c'; g.fillRect(x, 33, 24, 38); }
});
const balgbild = () => yta('balg', 128, 128, (g, b, h, slump) => { g.fillStyle = '#3b1c1a'; g.fillRect(0, 0, b, h); g.strokeStyle = '#7a6a48'; g.lineWidth = 3; g.strokeRect(7, 7, b - 14, h - 14); g.globalAlpha = 0.15; aldra(g, b, h, slump, 40, ['#000', '#8a5a50'], 9); g.globalAlpha = 1; });
const lackbild = () => yta('lack', 256, 256, (g, b, h, slump) => { // jakaranda med ådring och genombrutet mönster
  g.fillStyle = '#33211a'; g.fillRect(0, 0, b, h); g.lineWidth = 1.5;
  for (let i = 0; i < 44; i++) { g.strokeStyle = i % 2 ? 'rgba(15,8,5,.5)' : 'rgba(110,70,45,.35)'; const y = slump() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 10 * slump(), 170, y - 12 * slump(), b, y + 6); g.stroke(); }
  g.strokeStyle = 'rgba(190,165,110,.75)'; g.lineWidth = 3; g.strokeRect(12, 12, b - 24, h - 24);
});
const sandsten = () => yta('sandsten', 512, 128, (g, b, h, slump) => { // galleriernas pelarrader i vittrad sandsten
  g.fillStyle = '#b5a98f'; g.fillRect(0, 0, b, h); g.fillStyle = '#2f2a22'; g.fillRect(0, h * 0.2, b, h * 0.6);
  for (let x = 0; x < b; x += 24) { g.fillStyle = '#bdb198'; g.fillRect(x, h * 0.18, 11, h * 0.64); g.fillStyle = 'rgba(30,25,18,.35)'; g.fillRect(x + 8, h * 0.18, 3, h * 0.64); }
  g.globalAlpha = 0.14; aldra(g, b, h, slump, 160, ['#3c3a2c', '#c9bfa2', '#5d5a45'], 14); g.globalAlpha = 1;
});
const tornsten = () => yta('tornsten', 256, 256, (g, b, h, slump) => { // skift av sandsten, mörkare i fogarna
  g.fillStyle = '#b2a68c'; g.fillRect(0, 0, b, h);
  for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(35,30,20,.5)'; g.fillRect(0, y, b, 4); for (let x = (y / 16 % 2) * 12; x < b; x += 24) g.fillRect(x, y, 2, 16); }
  g.globalAlpha = 0.16; aldra(g, b, h, slump, 150, ['#35352a', '#c4b999'], 12); g.globalAlpha = 1;
});
const murtegel = () => yta('murtegel', 512, 256, (g, b, h, slump) => { // bränt tegel i förband
  g.fillStyle = '#8c7a5f'; g.fillRect(0, 0, b, h);
  for (let y = 0; y < h; y += 16) for (let x = -(y / 16 % 2) * 16; x < b; x += 32) { g.fillStyle = `hsl(${17 + slump() * 9} ${30 + slump() * 9}% ${36 + slump() * 13}%)`; g.fillRect(x + 1.5, y + 1.5, 29, 13); }
  g.globalAlpha = 0.1; aldra(g, b, h, slump, 120, ['#3a2a1c', '#e6d2ac'], 22); g.globalAlpha = 1;
});
const valnot = () => yta('valnot', 256, 256, (g, b, h, slump) => {
  g.fillStyle = '#7d5a3a'; g.fillRect(0, 0, b, h); g.lineWidth = 1.6;
  for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? 'rgba(40,24,14,.4)' : 'rgba(160,115,75,.3)'; const y = slump() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 14 * slump(), 170, y - 14 * slump(), b, y + 6); g.stroke(); }
});
const kalksten = () => yta('kalksten', 512, 512, (g, b, h, slump) => { // slät vit beklädnad i låga skift
  g.fillStyle = '#d6cbb0'; g.fillRect(0, 0, b, h);
  for (let y = 0; y < h; y += 13) { g.fillStyle = `rgba(${slump() > 0.5 ? '120,100,70' : '250,244,228'},${(0.04 + slump() * 0.09).toFixed(3)})`; g.fillRect(0, y, b, 12); g.fillStyle = 'rgba(90,72,46,.28)'; g.fillRect(0, y, b, 1.4); for (let x = slump() * 30; x < b; x += 22 + slump() * 16) g.fillRect(x, y, 1.1, 13); }
  g.globalAlpha = 0.06; aldra(g, b, h, slump, 150, ['#7a6238', '#ffffff'], 26); g.globalAlpha = 1;
});
const sarsen = () => yta('sarsen', 256, 256, (g, b, h, slump) => { // vittrad grå sandsten med lavar
  g.fillStyle = '#9b978a'; g.fillRect(0, 0, b, h); g.globalAlpha = 0.2; aldra(g, b, h, slump, 260, ['#5f5d53', '#c3bfb0', '#7d7f66'], 13); g.globalAlpha = 1;
});
const granitmur = () => { const y = yta('granitmur', 512, 256, (g, b, h, slump) => { // låga block av granit, lagda utan bruk
  g.fillStyle = '#4b4438'; g.fillRect(0, 0, b, h);
  for (let y0 = 0; y0 < h; y0 += 10) for (let x = -(y0 / 10 % 2) * 11; x < b; x += 22) { g.fillStyle = `hsl(${32 + slump() * 10} ${9 + slump() * 9}% ${44 + slump() * 17}%)`; g.fillRect(x + 0.8, y0 + 0.8, 20.4, 8.4); }
  g.globalAlpha = 0.12; aldra(g, b, h, slump, 90, ['#2f2b22', '#d8cfb8'], 18); g.globalAlpha = 1;
}); y.wrapS = y.wrapT = THREE.RepeatWrapping; return y; };
const tuff = () => yta('tuff', 256, 512, (g, b, h, slump) => { // sammanpressad vulkanaska, porös och fläckig
  g.fillStyle = '#857a67'; g.fillRect(0, 0, b, h); g.globalAlpha = 0.17; aldra(g, b, h, slump, 420, ['#4d463a', '#aba089', '#6b6552'], 9);
  for (let i = 0; i < 26; i++) { g.fillStyle = '#4a4338'; g.fillRect(slump() * b, slump() * h, 1.5, 30 + slump() * 80); } g.globalAlpha = 1;
});
/** En sten som inte är en låda: hörnen är rundade och ytan ojämn, olika för varje fro. */
const block = (b, h, d, fro, smalnar = 0.1) => {
  const geo = new THREE.BoxGeometry(b, h, d, 3, 5, 2), p = geo.attributes.position, brus = (x, y, z) => { const v = Math.sin(x * 91.7 + y * 57.3 + z * 133.1 + fro * 7.7) * 4375.5; return v - Math.floor(v) - 0.5; };
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], [nx, ny, nz] = [Math.abs(x) / b * 2, Math.abs(y) / h * 2, Math.abs(z) / d * 2], rund = 1 - 0.07 * (nx * nz + ny * (nx + nz) * 0.5), k = rund * (1 - smalnar * (y / h + 0.5)), q = a => Math.round(a * 1e4) / 1e4;
    p.setXYZ(i, x * k + brus(q(x), q(y), q(z)) * b * 0.09, y * (1 - 0.03 * nx) + brus(q(y), q(z), q(x)) * h * 0.02, z * k + brus(q(z), q(x), q(y)) * d * 0.12);
  }
  geo.computeVertexNormals(); return geo;
};
/** En form av tvärsnitt på höjden: [y, halva bredden, djupet framåt, djupet bakåt, z, hur kantig den är (2 = oval)]. */
const snitt = (rader, n = 28) => {
  const punkter = [], uv = [], index = [], kurvor = [1, 2, 3, 4, 5].map(k => new THREE.SplineCurve(rader.map(r => new THREE.Vector2(r[0], r[k])))), m = (rader.length - 1) * 4, sista = rader.length - 1;
  for (let j = 0; j <= m; j++) {
    const [w, fr, ba, zc, e] = kurvor.map(k => k.getPoint(j / m).y), y = kurvor[0].getPoint(j / m).x;
    for (let i = 0; i <= n; i++) { const v = i / n * Math.PI * 2, s = Math.sin(v), c = Math.cos(v), pot = a => Math.sign(a) * Math.abs(a) ** (2 / e); punkter.push(pot(s) * w, y, zc + pot(c) * (c > 0 ? fr : ba)); uv.push(i / n, j / m); }
  }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; index.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
  for (const [j, y] of [[m, rader[sista][0]]]) { punkter.push(0, y, rader[sista][4]); uv.push(0.5, 1); const topp = punkter.length / 3 - 1; for (let i = 0; i < n; i++) index.push(j * (n + 1) + i, j * (n + 1) + i + 1, topp); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(punkter, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(index); geo.computeVertexNormals(); return geo;
};

export function serierB() {
  return {
    // En klostergård, fyra längor runt en öppen gård med valvgångar: universitetet i Lima började i ett dominikankloster
    'cloister-court'(fig) {
      const Y = 0.66, I = 0.37, H = 0.27, T = 0.13; // halva yttermåttet, halva gården, murens och takets höjd
      mjukDel(fig, lada(2 * I + 0.1, 0.012, 2 * I + 0.1), 0x7f7a5c, 0, 0.006, 0); // gården
      for (const [b, d] of [[0.07, 2 * I], [2 * I, 0.07]]) mjukDel(fig, lada(b, 0.014, d), 0xb8a988, 0, 0.008, 0); // gångarna i kors
      const valv = new THREE.Shape(), n = 5, steg = 2 * I / n, r = steg * 0.34;
      valv.moveTo(-I, 0); valv.lineTo(I, 0); valv.lineTo(I, H); valv.lineTo(-I, H);
      for (let i = 0; i < n; i++) {
        const x = -I + steg * (i + 0.5), hal = new THREE.Path();
        hal.moveTo(x - r, 0.012); hal.lineTo(x - r, 0.13); hal.absarc(x, 0.13, r, Math.PI, 0, true); hal.lineTo(x + r, 0.012); valv.holes.push(hal);
      }
      const valvgeo = new THREE.ExtrudeGeometry(valv, { depth: 0.03, bevelEnabled: false, curveSegments: 10 });
      const tak = (a, b, c, d) => { // en takyta med hörnen a, b (takfoten) och c, d (nocken)
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.88, 1, 0, 0, 0.88, 1, 0.12, 1], 2)); g.computeVertexNormals(); return g;
      };
      for (let s = 0; s < 4; s++) {
        const l = new THREE.Group(); l.rotation.y = s * Math.PI / 2; fig.add(l);
        mjukDel(l, new THREE.PlaneGeometry(2 * Y, H), 0, 0, H / 2, Y, puts());
        mjukDel(l, valvgeo.clone(), 0xc4b48f, 0, 0, -I - 0.03);
        mjukDel(l, new THREE.PlaneGeometry(2 * I + 0.24, H), 0x5d4f3b, 0, H / 2, -I - 0.12); // den skuggade gången innanför bågarna
        const u = Y + 0.035, m = (Y + I) / 2, i = I - 0.02;
        for (const g of [tak([-u, H - 0.01, u], [u, H - 0.01, u], [m, H + T, m], [-m, H + T, m]), tak([i, H - 0.01, i], [-i, H - 0.01, i], [-m, H + T, m], [m, H + T, m])]) mjukDel(l, g, 0, 0, 0, 0, tegel()).material.side = THREE.DoubleSide;
      }
      valvgeo.dispose();
    },
    // Ghanas flagga på stång: rött, guld och grönt med en svart stjärna, antagen vid självständigheten
    'ghana-flag'(fig) { flagga(fig, flaggaGhana()); },
    // Lagen från 1888: ett handskrivet blad med två korta stycken (lagen har två paragrafer) och en underskrift, på en skrivpulpet
    'signed-law'(fig) {
      const pulpet = new THREE.Group(); pulpet.rotation.x = -0.5; pulpet.position.set(0, 0.02, 0.2); fig.add(pulpet);
      mjukDel(pulpet, lada(0.86, 1.08, 0.035), TRA, 0, 0.54, -0.03);
      mjukDel(pulpet, lada(0.86, 0.035, 0.07), TRA, 0, 0.018, 0.015); // listen som bladet står på
      for (const x of [-0.36, 0.36]) ror(fig, [x, 0, -0.46], [x, 0.76, -0.24], 0.018, MORKT);
      const geo = new THREE.PlaneGeometry(0.72, 0.99, 16, 24), p = geo.attributes.position; // bladet, lite krullat i hörnen
      for (let i = 0; i < p.count; i++) { const u = Math.abs(p.getX(i)) / 0.36, v = Math.abs(p.getY(i)) / 0.495; p.setZ(i, 0.05 * (u * v) ** 4 + 0.006 * Math.sin(p.getY(i) * 9)); }
      geo.computeVertexNormals();
      mjukDel(pulpet, geo, 0, 0, 0.54, 0.008, lagblad()).material.side = THREE.DoubleSide;
      ror(pulpet, [0.08, 0.055, 0.04], [0.4, 0.075, 0.045], 0.009, 0x9b7f45, 0.006); // pennan ligger på listen
    },
    // Brasiliens flagga från september 1822: grön duk med gul romb och vapnet enligt dekretet, utan kvistarna
    'brazil-1822-flag'(fig) { flagga(fig, flaggaBrasilien()); },
    // Namninsamlingen från 1893: hopfogade ark i en enda lång rulle, delvis utrullad
    'petition-roll'(fig) {
      const r = 0.25, z = -0.28, b = 0.72;
      const rulle = mjukDel(fig, stolpe(r, r, b, 40), 0xc9b98f, 0, r, z); rulle.rotation.z = Math.PI / 2;
      for (const s of [-1, 1]) mjukDel(fig, new THREE.CircleGeometry(r * 0.995, 36), 0, s * (b / 2 + 0.003), r, z, rullgavel()).rotation.y = s * Math.PI / 2;
      // Papperet går över rullens framsida och ut på marken, där det ligger lite buckligt
      const kurva = new THREE.CatmullRomCurve3([[0, r], [0.13, r * 0.86], [0.217, r * 0.5], [0.252, 0], [0.262, -0.12], [0.33, -0.205], [0.47, -0.243], [0.62, -0.222], [0.78, -0.24], [0.95, -0.21]].map(([dz, dy]) => new THREE.Vector3(0, r + dy + 0.004, z + dz)));
      const geo = new THREE.PlaneGeometry(b, 1, 6, 60), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const q = kurva.getPointAt(0.5 - p.getY(i)); p.setXYZ(i, p.getX(i), q.y + (q.z > 0.15 ? 0.012 * Math.sin(p.getX(i) * 9 + q.z * 6) + 0.012 : 0), q.z); }
      geo.computeVertexNormals();
      mjukDel(fig, geo, 0, 0, 0, 0, namnlista()).material.side = THREE.DoubleSide;
    },
    // Lapitakeramik: handbyggt kärl med skarp skuldra och band av tandstämplade mönster runt halsen
    'lapita-pot'(fig) {
      const V = (x, y) => new THREE.Vector2(x, y), buk = new THREE.SplineCurve([V(0, 0), V(0.17, 0.015), V(0.35, 0.13), V(0.46, 0.3), V(0.5, 0.44)]), hals = new THREE.SplineCurve([V(0.5, 0.45), V(0.42, 0.55), V(0.375, 0.67), V(0.385, 0.78), V(0.45, 0.89), V(0.425, 0.9), V(0.35, 0.78), V(0.33, 0.6)]);
      const profil = [...buk.getSpacedPoints(16), ...hals.getSpacedPoints(30)], inre = 16 + 1 + 21; // därefter insidan
      const geo = new THREE.LatheGeometry(profil, 56), p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const v = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i), ojamn = 1 + 0.012 * Math.sin(v * 3 + y * 7) + 0.008 * Math.sin(v * 5 - y * 11); // drejskiva användes inte: kärlet är inte helt runt
        uv.setY(i, i % profil.length > inre ? 0.25 : y / 0.9);
        p.setX(i, p.getX(i) * ojamn); p.setZ(i, p.getZ(i) * ojamn);
      }
      geo.computeVertexNormals();
      mjukDel(fig, geo, 0, 0, 0, 0, lerkarl()).material.side = THREE.DoubleSide;
    },
    // Bandoneon: två fyrkantiga lådor med knappar och en lång bälg i en båge emellan
    bandoneon(fig) {
      const n = 27, spann = 1.1, Rb = 0.72, bas = Math.cos(spann / 2 + 0.15), plats = v => [Math.sin(v) * Rb, 0.3 + (Math.cos(v) - bas) * Rb];
      for (let i = 0; i < n; i++) { // bälgens veck
        const v = (i / (n - 1) - 0.5) * spann, s = i % 2 ? 0.39 : 0.445, [x, y] = plats(v);
        mjukDel(fig, lada(0.02, s, s), 0, x, y, 0, balgbild()).rotation.z = -v;
      }
      for (const s of [-1, 1]) {
        const v = s * (spann / 2 + 0.13), [x, y] = plats(v), del = new THREE.Group();
        del.position.set(x, y, 0); del.rotation.z = -v; fig.add(del);
        mjukDel(del, lada(0.15, 0.47, 0.47), 0, 0, 0, 0, lackbild());
        for (const a of [-1, 1]) for (const c of [-1, 1]) mjukDel(del, lada(0.154, 0.035, 0.035), 0x8d8264, 0, a * 0.22, c * 0.22); // beslagen i hörnen
        mjukDel(del, lada(0.02, 0.05, 0.46), MORKT, s * 0.085, -0.19, 0); // handremmen
        for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) mjukDel(del, stolpe(0.0125, 0.0125, 0.022, 10), 0xcfc4a6, s * 0.084, -0.08 + r * 0.055 + 0.012 * Math.cos((k - 3) * 0.6), -0.165 + k * 0.055 + (r % 2) * 0.014).rotation.z = Math.PI / 2;
      }
    },
    // Angkor Wat: gallerier i tre nivåer och fem torn som lotusknoppar, det högsta i mitten
    'temple-towers'(fig) {
      const STEN = 0xaa9e85, TAK = 0x91876f;
      const galleri = (b, d, y, h, t) => { // en rektangel av pelargångar med välvda stentak runt en gård
        mjukDel(fig, lada(b, y || 0.02, d), 0, 0, (y || 0.02) / 2, 0, tornsten());
        const valv = new THREE.Shape(); valv.moveTo(-t * 0.62, 0); valv.quadraticCurveTo(-t * 0.5, t * 0.6, 0, t * 0.78); valv.quadraticCurveTo(t * 0.5, t * 0.6, t * 0.62, 0);
        for (let s = 0; s < 4; s++) {
          const l = new THREE.Group(), langd = s % 2 ? d : b, ut = (s % 2 ? b : d) / 2 - t / 2; l.rotation.y = s * Math.PI / 2; fig.add(l);
          mjukDel(l, lada(langd, h, t), 0, 0, y + h / 2, ut, sandsten());
          mjukDel(l, new THREE.ExtrudeGeometry(valv, { depth: langd, bevelEnabled: false, curveSegments: 6 }), TAK, -langd / 2, y + h, ut).rotation.y = Math.PI / 2;
        }
      };
      const torn = (x, z, y, h, r) => { // tornets sidor har språng, och skiften smalnar av mot en spets
        const n = 9, profil = [new THREE.Vector2(r, 0), new THREE.Vector2(r, h * 0.26)];
        for (let i = 0; i < n; i++) { const a = i / n, br = q => r * 1.06 * Math.cos(q ** 1.5 * Math.PI / 2) ** 0.72 + 0.004; profil.push(new THREE.Vector2(br(a), h * (0.26 + 0.7 * a)), new THREE.Vector2(br(a) * 0.93, h * (0.26 + 0.7 * (a + 0.72 / n)))); }
        profil.push(new THREE.Vector2(0.006, h * 0.97), new THREE.Vector2(0, h));
        const geo = new THREE.LatheGeometry(profil, 24), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const k = [1.1, 0.98, 0.98, 1.06, 0.98, 0.98][Math.floor(i / profil.length) % 6]; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
        geo.computeVertexNormals(); mjukDel(fig, geo, 0, x, y, z, tornsten());
        for (let s = 0; s < 4; s++) { const v = s * Math.PI / 2; mjukDel(fig, lada(r * 0.7, h * 0.2, r * 0.5), STEN, x + Math.sin(v) * r, y + h * 0.1, z + Math.cos(v) * r).rotation.y = v; }
      };
      galleri(1.2, 1.04, 0, 0.07, 0.07); galleri(0.8, 0.7, 0.13, 0.065, 0.06); galleri(0.5, 0.48, 0.28, 0.06, 0.055);
      for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { torn(x * 0.215, z * 0.205, 0.28, 0.32, 0.062); torn(x * 0.37, z * 0.32, 0.13, 0.17, 0.045); }
      torn(0, 0, 0.28, 0.56, 0.088);
      for (const [y0, y1, z0, z1, b] of [[0, 0.13, 0.44, 0.35, 0.1], [0.13, 0.28, 0.32, 0.24, 0.09]]) for (let i = 0; i < 6; i++) { const y = y0 + (y1 - y0) * (i + 1) / 6; mjukDel(fig, lada(b, y - y0, (z0 - z1) / 6), STEN, 0, (y + y0) / 2, z0 + (z1 - z0) * (i + 0.5) / 6); } // de branta trapporna
      mjukDel(fig, lada(0.09, 0.025, 0.22), STEN, 0, 0.0125, 0.62); // vägen in
    },
    // Mohenjo-daro: ett tegelhus med innergård vid en gata med täckt avlopp och en rund brunn
    'well-and-drain'(fig) {
      const mur = (b, h, d, x, z) => { // tegel i samma storlek på alla väggar
        const g = lada(b, h, d), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
        for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i)) / 0.62 + 0.5, (Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) : p.getY(i) + h / 2) / 0.36);
        const m = mjukDel(fig, g, 0, x, h / 2, z, murtegel()); return m;
      };
      murtegel().wrapS = murtegel().wrapT = THREE.RepeatWrapping;
      const T = 0.045;
      for (const [b, h, d, x, z] of [[0.86, 0.36, T, -0.1, -0.5], [T, 0.24, 0.6, -0.51, -0.2], [T, 0.36, 0.6, 0.31, -0.2], [0.5, 0.24, T, -0.28, 0.08], [0.36, 0.36, T, 0.15, 0.08], [T, 0.32, 0.56, 0.03, -0.21], [0.5, 0.58, 0.28, -0.28, -0.383]]) mur(b, h, d, x, z);
      mjukDel(fig, lada(0.02, 0.19, 0.12), 0x2d231a, -0.526, 0.095, -0.08); mjukDel(fig, lada(0.055, 0.02, 0.18), TRA, -0.52, 0.2, -0.08); // dörren mot sidogränden
      mjukDel(fig, lada(0.34, 0.025, 0.63), 0x9c8a68, 0.18, 0.37, -0.21); mjukDel(fig, lada(0.54, 0.025, 0.32), 0x9c8a68, -0.28, 0.59, -0.383); // platta tak, två våningar bakom den öppna gården
      for (const x of [-0.4, -0.18]) mjukDel(fig, lada(0.06, 0.09, 0.01), 0x2d231a, x, 0.45, -0.242); // gluggar mot gården
      for (let i = 0; i < 6; i++) ror(fig, [0.345, 0.34, -0.45 + i * 0.09], [0.365, 0.34, -0.45 + i * 0.09], 0.012, TRA);
      const brunn = new THREE.LatheGeometry([[0.215, 0], [0.215, 0.2], [0.15, 0.2], [0.15, 0.02]].map(([r, y]) => new THREE.Vector2(r, y)), 32), uv = brunn.attributes.uv, p = brunn.attributes.position;
      for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i) * 2, p.getY(i) / 0.36 + (i % 4 > 1 ? 0.1 : 0));
      mjukDel(fig, brunn, 0, 0.3, 0, 0.42, murtegel()).material.side = THREE.DoubleSide;
      mjukDel(fig, stolpe(0.15, 0.15, 0.01, 24), 0x2f4a50, 0.3, 0.1, 0.42);
      for (const z of [0.19, 0.3]) mur(0.55, 0.028, 0.03, -0.25, z); // avloppet längs gatan, med några täckstenar avlyfta
      mjukDel(fig, lada(0.55, 0.012, 0.08), 0x3b352a, -0.25, 0.006, 0.245);
      for (const [i, x] of [-0.47, -0.36, -0.25, -0.04].entries()) mjukDel(fig, lada(0.1, 0.022, 0.16), i % 2 ? 0x94866c : 0x877a62, x, 0.039, 0.245).rotation.y = (i % 3 - 1) * 0.05;
    },
    // Jordbrukets början: några ax av emmervete med smala småax i två rader och långa borst
    'grain-ear'(fig) {
      const HALM = 0x6f6a35, AX = 0x9a7230, BORST = 0x8a6a30;
      for (const [x, z, h, lut, vrid] of [[0, 0, 0.72, 0.07, 0.2], [-0.08, -0.05, 0.6, -0.17, 1.1], [0.08, 0.05, 0.52, 0.2, -0.5], [-0.05, 0.1, 0.38, -0.12, 0.6]]) {
        const P = t => [x + lut * t ** 2.4, h * t, z + 0.03 * Math.sin(t * 3)];
        for (let i = 0; i < 6; i++) ror(fig, P(i / 6), P((i + 1) / 6), 0.015, HALM, 0.013);
        const ax = new THREE.Group(); ax.position.set(...P(1)); ax.rotation.set(0, 0, -Math.atan(lut * 2.4 / h)); ax.scale.setScalar(1.6); fig.add(ax);
        const inre = new THREE.Group(); inre.rotation.y = vrid; ax.add(inre);
        for (let i = 0; i < 11; i++) {
          const s = i % 2 ? 1 : -1, y = i * 0.027, w = 1 - Math.max(0, i - 7) * 0.12;
          const korn = mjukDel(inre, new THREE.SphereGeometry(0.024, 10, 8), i % 3 ? AX : 0x7f5c26, s * 0.017, y, 0); korn.scale.set(0.72 * w, 1.75, 0.95 * w); korn.rotation.z = -s * 0.24;
          for (const k of [-1, 1]) ror(inre, [s * 0.026, y + 0.03, k * 0.008], [s * (0.075 + 0.004 * i), y + 0.27, k * 0.045], 0.0062, BORST, 0.002);
        }
      }
      for (const [x, z, v, l] of [[0, 0, 0.3, 0.4], [-0.08, -0.04, 2.7, 0.36], [0.08, 0.04, -0.5, 0.32], [-0.05, 0.1, 3.6, 0.26]]) { // smala blad som böjer sig ner
        const geo = new THREE.PlaneGeometry(1, 0.055, 14, 1), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const t = p.getX(i) + 0.5; p.setXYZ(i, t * l * 0.8, 0.14 + l * (1.1 * t - 1.35 * t * t), p.getY(i) * (1 - t ** 3)); }
        geo.computeVertexNormals(); const blad = mjukDel(fig, geo, 0x5f6a36, x, 0, z); blad.rotation.y = v; blad.material.side = THREE.DoubleSide;
      }
    },
    // Lumières cinématographe: en liten trälåda med filmkassett på toppen, objektiv och vev, på stativ
    cinematographe(fig) {
      const MASSING = 0xa88b4c, Y = 0.48;
      for (const v of [0.5, 2.6, 4.7]) { ror(fig, [Math.sin(v) * 0.05, Y - 0.03, Math.cos(v) * 0.05], [Math.sin(v) * 0.34, 0, Math.cos(v) * 0.34], 0.013, TRA, 0.019); mjukDel(fig, stolpe(0.022, 0.022, 0.05, 10), JARN, Math.sin(v) * 0.2, 0.24, Math.cos(v) * 0.2); }
      mjukDel(fig, stolpe(0.13, 0.13, 0.03, 24), TRA, 0, Y - 0.015, 0);
      mjukDel(fig, lada(0.42, 0.42, 0.28), 0, 0, Y + 0.21, 0, valnot());
      for (const y of [Y + 0.012, Y + 0.408]) mjukDel(fig, lada(0.432, 0.018, 0.292), 0x4d3422, 0, y, 0);
      mjukDel(fig, lada(0.17, 0.19, 0.13), 0, -0.05, Y + 0.515, 0, valnot()); mjukDel(fig, lada(0.18, 0.014, 0.14), 0x4d3422, -0.05, Y + 0.615, 0); // filmkassetten
      mjukDel(fig, lada(0.15, 0.17, 0.008), MASSING, -0.05, Y + 0.24, 0.143);
      const obj = mjukDel(fig, new THREE.LatheGeometry([[0.05, 0], [0.05, 0.06], [0.042, 0.065], [0.042, 0.12], [0.052, 0.125], [0.052, 0.15], [0.038, 0.15], [0.034, 0.12]].map(([r, y]) => new THREE.Vector2(r, y)), 28), MASSING, -0.05, Y + 0.24, 0.146); obj.rotation.x = Math.PI / 2; obj.material.side = THREE.DoubleSide;
      mjukDel(fig, new THREE.CircleGeometry(0.036, 20), 0x1f2a30, -0.05, Y + 0.24, 0.27);
      for (const y of [0.1, 0.32]) mjukDel(fig, lada(0.006, 0.035, 0.07), MASSING, 0.213, Y + y, -0.08); // gångjärnen
      ror(fig, [-0.06, Y + 0.17, -0.14], [-0.06, Y + 0.17, -0.2], 0.012, MASSING); ror(fig, [-0.06, Y + 0.17, -0.19], [-0.29, Y + 0.13, -0.19], 0.009, JARN); ror(fig, [-0.29, Y + 0.13, -0.18], [-0.29, Y + 0.13, -0.27], 0.016, MORKT); // veven på baksidan
    },
    // Cheopspyramiden som ny: slät vit kalksten över alla fyra sidorna
    pyramid(fig) {
      const h = 0.637, geo = new THREE.BufferGeometry(), p = [], uv = [], horn = [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]]; // 146,6 m hög mot 230,3 m bred
      for (let s = 0; s < 4; s++) { const [a, b] = [horn[s], horn[(s + 1) % 4]]; p.push(a[0], 0, a[1], b[0], 0, b[1], 0, h, 0); uv.push(0, 0, 1, 0, 0.5, 1); }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
      mjukDel(fig, geo, 0, 0, 0, 0, kalksten());
    },
    // Stonehenge: en ring av resta stenar med överliggare och fem högre stenportar i en hästsko
    'stone-circle'(fig) {
      const n = 20, r = 0.46, h = 0.2;
      for (let i = 0; i < n; i++) {
        const v = i / n * Math.PI * 2, m = v + Math.PI / n;
        mjukDel(fig, block(0.085, h, 0.048, i), 0, Math.sin(v) * r, h / 2, Math.cos(v) * r, sarsen()).rotation.y = v;
        mjukDel(fig, block(0.152, 0.038, 0.05, i + 40, 0), 0, Math.sin(m) * r * 0.99, h + 0.017, Math.cos(m) * r * 0.99, sarsen()).rotation.y = m;
      }
      for (const [i, [v, hojd]] of [[Math.PI, 0.4], [Math.PI * 0.7, 0.35], [Math.PI * 1.3, 0.35], [Math.PI * 0.4, 0.31], [Math.PI * 1.6, 0.31]].entries()) { // öppen åt ett håll, högst längst in
        const port = new THREE.Group(); port.position.set(Math.sin(v) * 0.24, 0, Math.cos(v) * 0.24); port.rotation.y = v; fig.add(port);
        for (const s of [-1, 1]) mjukDel(port, block(0.09, hojd, 0.058, i * 2 + s + 80), 0, s * 0.062, hojd / 2, 0, sarsen());
        mjukDel(port, block(0.23, 0.048, 0.062, i + 90, 0), 0, 0, hojd + 0.022, 0, sarsen());
      }
    },
    // Stora Zimbabwe: det koniska tornet innanför den höga ringmuren, av granit utan bruk
    'conical-tower'(fig) {
      const svarv = (profil, fran, langd, varv, x = 0, z = 0) => {
        const geo = new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 48, fran, langd), uv = geo.attributes.uv, p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i) * varv, p.getY(i) / 0.42 + (i % profil.length > 1 ? 0.13 : 0));
        mjukDel(fig, geo, 0, x, 0, z, granitmur()).material.side = THREE.DoubleSide;
      };
      svarv([[0.2, 0], [0.185, 0.2], [0.15, 0.42], [0.112, 0.6], [0.1, 0.64], [0, 0.645]], 0, Math.PI * 2, 2, -0.06, 0.02);
      const [fran, langd] = [Math.PI * 0.42, Math.PI * 1.42]; // muren är öppen framåt, så att tornet syns
      svarv([[0.54, 0], [0.52, 0.31], [0.43, 0.31], [0.42, 0]], fran, langd, 4);
      for (const v of [fran, fran + langd]) { const a = mjukDel(fig, lada(0.105, 0.31, 0.012), 0x857b68, Math.sin(v) * 0.476, 0.155, Math.cos(v) * 0.476); a.rotation.y = v - Math.PI / 2; }
    },
    // Moai: huvudet är tre åttondelar av höjden, med tung panna, lång näsa, smala läppar, avlånga öron och armarna tätt mot kroppen
    moai(fig) {
      const del = (rader, n) => mjukDel(fig, snitt(rader, n), 0, 0, 0, 0, tuff());
      del([[0, 0.23, 0.15, 0.13, 0, 3], [0.2, 0.245, 0.165, 0.13, 0, 2.7], [0.45, 0.25, 0.145, 0.13, 0, 2.6], [0.62, 0.235, 0.115, 0.125, -0.005, 2.6], [0.7, 0.15, 0.1, 0.115, 0, 2.4], [0.74, 0.13, 0.125, 0.115, 0.01, 2.6]]); // bålen
      del([[0.7, 0.11, 0.12, 0.1, 0.02, 2.6], [0.73, 0.132, 0.165, 0.11, 0.02, 2.8], [0.8, 0.142, 0.15, 0.12, 0.02, 3], [0.9, 0.14, 0.125, 0.125, 0.015, 3.2], [0.99, 0.142, 0.122, 0.13, 0.01, 3.2], [1.05, 0.148, 0.158, 0.13, 0.005, 3.4], [1.09, 0.143, 0.145, 0.125, 0, 3], [1.17, 0.125, 0.105, 0.11, -0.01, 2.8], [1.19, 0.08, 0.07, 0.08, -0.015, 2.4]]); // huvudet
      const nasa = snitt([[0.855, 0.05, 0.05, 0.05, 0.155, 2.4], [0.88, 0.056, 0.06, 0.05, 0.155, 2.4], [0.93, 0.036, 0.05, 0.05, 0.145, 2.6], [1.0, 0.027, 0.034, 0.05, 0.14, 2.6], [1.05, 0.03, 0.02, 0.05, 0.14, 2.4]], 16); mjukDel(fig, nasa, 0, 0, 0, 0, tuff());
      for (const y of [0.818, 0.796]) mjukDel(fig, new THREE.SphereGeometry(1, 16, 8), 0x7a705e, 0, y, 0.163).scale.set(0.07, 0.011, 0.022); // läpparna
      mjukDel(fig, lada(0.12, 0.005, 0.02), 0x40392e, 0, 0.807, 0.172);
      for (const s of [-1, 1]) {
        const oga = mjukDel(fig, new THREE.SphereGeometry(1, 14, 10), 0x3b342a, s * 0.072, 1.0, 0.128); oga.scale.set(0.042, 0.021, 0.02);
        mjukDel(fig, snitt([[0.83, 0.016, 0.022, 0.022, 0, 2.6], [0.88, 0.02, 0.028, 0.028, 0, 2.6], [1.0, 0.018, 0.034, 0.03, 0, 2.6], [1.05, 0.01, 0.02, 0.02, 0, 2.4]], 12), 0, s * 0.15, 0, 0, tuff()); // öronen
        ror(fig, [s * 0.235, 0.6, 0.01], [s * 0.25, 0.26, 0.04], 0.034, 0x81765f, 0.03); ror(fig, [s * 0.25, 0.27, 0.04], [s * 0.06, 0.16, 0.162], 0.026, 0x81765f, 0.014); // armarna och de långa händerna
      }
    },
    // Grammofon från 1910-talet: trälåda med skivtallrik, tonarm, vev och en utsvängd tratt
    gramophone(fig) {
      const MASSING = 0x94804f;
      mjukDel(fig, lada(0.62, 0.17, 0.54), 0, 0, 0.115, 0, valnot());
      for (const [b, h, y] of [[0.68, 0.03, 0.015], [0.65, 0.018, 0.038], [0.66, 0.022, 0.209]]) mjukDel(fig, lada(b, h, b - 0.08), 0x573b26, 0, y, 0);
      mjukDel(fig, stolpe(0.215, 0.215, 0.012, 40), JARN, 0, 0.228, 0.02); mjukDel(fig, stolpe(0.205, 0.205, 0.008, 40), 0x1d1a18, 0, 0.238, 0.02); mjukDel(fig, stolpe(0.07, 0.07, 0.002, 28), 0x6f2f27, 0, 0.243, 0.02); mjukDel(fig, stolpe(0.006, 0.006, 0.02, 8), 0xb5aa90, 0, 0.25, 0.02);
      ror(fig, [0.3, 0.1, 0.05], [0.4, 0.1, 0.05], 0.01, JARN); ror(fig, [0.395, 0.1, 0.05], [0.395, 0.03, 0.14], 0.009, JARN); ror(fig, [0.385, 0.03, 0.14], [0.45, 0.03, 0.14], 0.015, MORKT); // veven
      const arm = new THREE.CatmullRomCurve3([[0.07, 0.262, 0.1], [0.0, 0.29, -0.06], [-0.1, 0.31, -0.2], [-0.13, 0.36, -0.27], [-0.13, 0.5, -0.29], [-0.11, 0.6, -0.25]].map(q => new THREE.Vector3(...q)));
      mjukDel(fig, new THREE.TubeGeometry(arm, 40, 0.017, 10), MASSING); const dosa = mjukDel(fig, stolpe(0.036, 0.036, 0.016, 20), 0xa49a80, 0.075, 0.272, 0.115); dosa.rotation.set(1.2, 0, 0.3);
      const profil = [0, 0.15, 0.3, 0.45, 0.6, 0.72, 0.82, 0.9, 0.96, 1].map(q => new THREE.Vector2(0.022 + 0.055 * q + 0.24 * q ** 5, q * 0.6)), geo = new THREE.LatheGeometry(profil, 48), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const v = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + 0.035 * (p.getY(i) / 0.6) ** 3 * Math.abs(Math.sin(v * 4)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } // tratten är falsad i åtta blad
      geo.computeVertexNormals();
      const tratt = new THREE.Group(); tratt.position.set(-0.115, 0.585, -0.26); tratt.rotation.set(0.95, 0, -0.35); fig.add(tratt);
      mjukDel(tratt, geo, 0x4b2c22).material.side = THREE.FrontSide; mjukDel(tratt, geo.clone(), 0x9c8450).material.side = THREE.BackSide;
    },
  };
}
