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
  };
}
