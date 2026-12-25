// 3D-figurer för de stilla minnena (#4904): en stilla byggnad eller ett föremål, dämpat och utan dekor. Aldrig människor, rök, eld eller rörelse.
// Samma former används av scenen minne (js/animationer/minne.js) och av provläget 3D-figurer (js/figurer.js), som läser händelsens
// fält figure (scenen läser först platsernas figure i spåret). Samma mått som i figurer.js: +y upp, +z fram, basen i y = 0. Förenklade illustrationer, inga rekonstruktioner.
import { THREE, R, latLonToVec3 } from './globe.js';
import { stenDel, lada, stolpe } from './figurer-delar.js';

/** En yta med svag struktur, ritad en gång: rita(ctx, storlek) och hur många gånger den upprepas per enhet. Slumpen är alltid densamma. */
const ytor = {};
function yta(namn, grund, upprepa, rita) {
  if (ytor[namn]) return ytor[namn];
  const n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), ctx = c.getContext('2d');
  let fro = 7;
  const slump = () => (fro = fro * 16807 % 2147483647) / 2147483647;
  ctx.fillStyle = grund; ctx.fillRect(0, 0, n, n);
  rita(ctx, n, slump);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(upprepa, upprepa); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (ytor[namn] = t);
}
const flackar = (ctx, n, slump, antal, farger, r) => {
  for (let i = 0; i < antal; i++) {
    ctx.fillStyle = farger[i % farger.length];
    ctx.beginPath(); ctx.ellipse(slump() * n, slump() * n, r * (0.4 + slump()), r * (0.3 + slump() * 0.6), slump() * 3, 0, Math.PI * 2); ctx.fill();
  }
};
// Vittrad tegelmur: svaga mörka och ljusa fläckar. Tak: rader av tegel längs huset.
const mur = () => yta('mur', '#6b564a', 1.3, (ctx, n, slump) => {
  flackar(ctx, n, slump, 90, ['rgba(44,34,30,0.13)', 'rgba(158,138,120,0.09)', 'rgba(96,62,50,0.14)'], 16);
});
const tegeltak = () => yta('tak', '#5a4a42', 5, (ctx, n, slump) => {
  flackar(ctx, n, slump, 60, ['rgba(32,27,25,0.1)', 'rgba(140,120,106,0.07)'], 22);
  ctx.fillStyle = 'rgba(20,15,13,0.42)';
  for (let x = 0; x < n; x += 32) ctx.fillRect(x, 0, 7, n);
});
const skugga = () => yta('skugga', 'rgba(0,0,0,0)', 1, (ctx, n) => {
  for (let i = 0; i < 24; i++) { const k = i / 24 * n * 0.46; ctx.fillStyle = 'rgba(12,9,7,0.045)'; ctx.fillRect(k * 0.35, k, n - k * 0.7, n - 2 * k); }
});
const rundskugga = () => yta('rundskugga', 'rgba(0,0,0,0)', 1, (ctx, n) => {
  const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  for (const [v, a] of [[0, 0.62], [0.45, 0.5], [0.75, 0.2], [1, 0]]) g.addColorStop(v, `rgba(12,9,7,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, n, n);
});
/** Skuggan på marken: utan den ser figuren ut att sväva. rund: mjuk och oval, för allt utom långa raka hus. */
function markskugga(fig, b, d, x = 0, z = 0, rund = true) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: (rund ? rundskugga : skugga)(), transparent: true, depthWrite: false }));
  m.position.set(x, 0.002, z);
  m.userData.skugga = true;
  fig.add(m);
}
// Betong: gjutna element med fina porer
const betong = () => korn('betong', '#a39f94', 1, 3);
const MORKT = 0x1c1917, KARM = 0xa39a8c;

/** En del utan konturlinjer: ytan och ljuset ger formen. */
function del(fig, geo, struktur, x = 0, y = 0, z = 0) {
  const m = stenDel(fig, geo, 0xffffff, x, y, z, false);
  m.material.map = struktur; m.material.emissive.set(0x0c0907);
  return m;
}
/** En del i en enda dämpad färg, också den utan konturlinjer. */
const sten = (fig, geo, farg, x, y, z) => stenDel(fig, geo, farg, x, y, z, false);
/** Ett fönster med ljus karm och spröjs, på framsidan z. */
function fonster(fig, x, y, z, b, h, rutor = 2) {
  stenDel(fig, lada(b, h, 0.004), KARM, x, y, z, false);
  for (let i = 0; i < rutor; i++) stenDel(fig, lada(b / rutor * 0.72, h * 0.8, 0.004), MORKT, x + (i + 0.5 - rutor / 2) * b / rutor * 0.92, y, z + 0.002, false);
}
/** En vägg från x0 till x1 med höjden h och djupet d. port: { x, b, h }, en öppen valvport rakt igenom. */
function vagg(x0, x1, h, d, port) {
  const s = new THREE.Shape();
  s.moveTo(x0, 0);
  if (port) {
    const { x, b, h: ph } = port, r = b / 2, valv = r * 0.45; // låg valvbåge
    s.lineTo(x - r, 0); s.lineTo(x - r, ph - valv); s.quadraticCurveTo(x, ph + valv, x + r, ph - valv); s.lineTo(x + r, 0);
  }
  s.lineTo(x1, 0); s.lineTo(x1, h); s.lineTo(x0, h); s.lineTo(x0, 0);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -d / 2);
}
/** Ett sadeltak längs x, med lite takfot. */
function sadeltak(b, h, d) {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h);
  return new THREE.ExtrudeGeometry(s, { depth: b, bevelEnabled: false }).translate(0, 0, -b / 2).rotateY(Math.PI / 2);
}
/** Ett valmat tak med takfot: alla fyra sidor lutar. */
function valmtak(b, h, d) {
  const x = b / 2, z = d / 2, n = Math.max(0, x - z * 0.9), a = [-x, 0, z], e = [x, 0, z], f = [x, 0, -z], g = [-x, 0, -z], v = [-n, h, 0], o = [n, h, 0], plats = [], uv = [];
  for (const [t, langs] of [[[a, e, o], 0], [[a, o, v], 0], [[f, g, v], 0], [[f, v, o], 0], [[e, f, o], 2], [[g, a, v], 2]]) for (const p of t) { plats.push(...p); uv.push(p[langs], p[1] * 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(plats, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  return geo;
}
/** Sänker formen så att den lägsta punkten står på marken (y = 0): ingen fot, ingen platta (#4906). */
function paMarken(fig) {
  const botten = new THREE.Box3().setFromObject(fig).min.y;
  for (const del of fig.children) del.position.y -= botten;
}

// Naturliga ytor i stället för enfärgade klossar (#4906): fina korn och svaga fläckar, och på väggar (vader: antal regnspår) också mörkare nertill
const korn = (namn, grund, upprepa = 1, vader = 0) => yta(namn, grund, upprepa, (ctx, n, slump) => {
  for (let i = 0; i < 18; i++) { // stora svaga skiftningar med mjuk kant
    const x = slump() * n, y = slump() * n, r = 30 + slump() * 60, f = i % 2 ? '40,34,26' : '255,248,232';
    for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { // också över kanten, så att skarven inte syns när ytan upprepas
      const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, `rgba(${f},0.1)`); g.addColorStop(1, `rgba(${f},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, n, n);
    }
  }
  for (let i = 0; i < 5200; i++) { ctx.fillStyle = i % 2 ? 'rgba(30,25,20,0.13)' : 'rgba(255,250,238,0.11)'; ctx.fillRect(slump() * n, slump() * n, 1.5, 1.5); }
  if (!vader) return;
  for (let i = 0; i < vader; i++) { ctx.fillStyle = 'rgba(46,38,30,0.045)'; ctx.fillRect(slump() * n, 0, 2 + slump() * 5, n * (0.2 + slump() * 0.6)); }
  const mork = ctx.createLinearGradient(0, n * 0.72, 0, n); mork.addColorStop(0, 'rgba(38,30,22,0)'); mork.addColorStop(1, 'rgba(38,30,22,0.3)');
  ctx.fillStyle = mork; ctx.fillRect(0, 0, n, n);
});
/** En rundad del utan kanter: ytan är slät, inte facetterad. struktur är en yta eller en färg. */
function slat(fig, geo, struktur, x = 0, y = 0, z = 0) {
  const farg = typeof struktur === 'number', m = stenDel(fig, geo, farg ? struktur : 0xffffff, x, y, z, false);
  m.material.flatShading = false; m.material.side = THREE.DoubleSide; m.material.emissive.set(0x0c0907);
  if (!farg) m.material.map = struktur;
  return m;
}
const kurva = (punkter, n = 40) => new THREE.SplineCurve(punkter.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(n);
/** Ett tunt rep, en rå eller en åra mellan två eller flera punkter. */
const lina = (fig, punkter, r, farg) => slat(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter.map(p => new THREE.Vector3(...p))), 12, r, 6), farg);
/** En yta spänd över rader av punkter: skrov och segel. rader[i][j] = [x, y, z]. */
function spand(rader) {
  const geo = new THREE.BufferGeometry(), m = rader[0].length, n = rader.length, plats = [], uv = [], hor = [];
  rader.forEach((rad, i) => rad.forEach((p, j) => { plats.push(...p); uv.push(i / (n - 1), j / (m - 1)); }));
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; hor.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(plats, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(hor); geo.computeVertexNormals();
  return geo;
}
/** En murskiva med ojämnt krön och öppna fönsterhål: kron är punkter från vänster till höger, hal är [x, y, b, h]. */
function murskiva(kron, hal, d) {
  const s = new THREE.Shape(); s.moveTo(kron[0][0], 0);
  for (const [x, y] of kron) s.lineTo(x, y);
  s.lineTo(kron.at(-1)[0], 0);
  for (const [x, y, b, h] of hal) { const p = new THREE.Path(); p.moveTo(x - b / 2, y); p.lineTo(x + b / 2, y); p.lineTo(x + b / 2, y + h * 0.85); p.quadraticCurveTo(x, y + h * 1.12, x - b / 2, y + h * 0.85); p.lineTo(x - b / 2, y); s.holes.push(p); }
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}
/** En låda med lätt rundade kanter. */
function rundad(b, h, d, r) {
  const s = new THREE.Shape(), x = b / 2 - r, y = d / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  return new THREE.ExtrudeGeometry(s, { depth: h - r, bevelEnabled: true, bevelThickness: r / 2, bevelSize: r / 2, bevelOffset: -r / 2, bevelSegments: 3, curveSegments: 6 }).rotateX(-Math.PI / 2).translate(0, r / 2, 0);
}

export const MINNEN = {
  // Grindbyggnaden i Auschwitz-Birkenau sedd inifrån lägret, som på Stanisław Muchas foto efter befrielsen 1945: ett torn med valvport och fönsterband,
  // och två långa låga längor, den högra med en mindre port. Proportionerna är avlästa ur fotot; längorna är kortade (fotot visar inte hela), och det som står på
  // tornets tak, skorstenarna, spåren och allt i förgrunden är utelämnat.
  'camp-gatehouse'(fig) {
    const djup = 0.17, vh = 0.112, fram = djup / 2 + 0.001;
    markskugga(fig, 1.8, 0.46, 0.02, 0.02, false);
    del(fig, vagg(-0.8, -0.08, vh, djup), mur());
    del(fig, vagg(0.08, 0.8, vh, djup, { x: 0.41, b: 0.1, h: 0.088 }), mur());
    for (const x of [-0.445, 0.445]) del(fig, sadeltak(0.74, 0.082, djup + 0.045), tegeltak(), x, vh - 0.004);
    for (const x of [-0.74, -0.65, -0.55, -0.45, -0.35, -0.26, -0.16, 0.14, 0.21, 0.29, 0.54, 0.63, 0.73]) fonster(fig, x, 0.066, fram, 0.03, 0.042);
    del(fig, vagg(-0.08, 0.08, 0.3, 0.2, { x: 0, b: 0.108, h: 0.125 }), mur());
    fonster(fig, 0, 0.262, 0.101, 0.134, 0.034, 5); // fönsterbandet högst upp i tornet
    for (const s of [-1, 1]) stenDel(fig, lada(0.004, 0.03, 0.15), MORKT, s * 0.0805, 0.262, 0, false);
    del(fig, new THREE.ConeGeometry(0.15, 0.088, 4).rotateY(Math.PI / 4).scale(0.9, 1, 1.06), tegeltak(), 0, 0.343, 0);
  },
  // Berlinmuren: fyra L-formade betongelement med ett rör överst, 3,6 m höga och 1,2 m breda, som från mitten av 1970-talet. Inget klotter, ingen öppning
  'concrete-wall'(fig) {
    markskugga(fig, 1.3, 0.5, 0.02, 0.1);
    stenDel(fig, lada(1.04, 0.74, 0.05), 0x4a463f, 0, 0.37, 0, false); // det mörka i fogarna
    for (let i = 0; i < 4; i++) {
      const x = -0.405 + i * 0.27;
      del(fig, lada(0.258, 0.76, 0.09), betong(), x, 0.38, 0);
      del(fig, lada(0.258, 0.05, 0.3), betong(), x, 0.025, 0.12); // elementets fot
    }
    del(fig, stolpe(0.052, 0.052, 1.08, 14), betong(), 0, 0.775, 0).rotation.z = Math.PI / 2;
  },
  // En valurna av plåt med springa i locket och en valsedel på väg ner, utan text och partier. Ingen bestämd urna
  'ballot-box'(fig) {
    const PLAT = korn('urna', '#6d716b', 1.4), LOCK = korn('lock', '#5d615c', 1.4);
    slat(fig, rundad(0.62, 0.62, 0.5, 0.03), PLAT);
    slat(fig, rundad(0.65, 0.075, 0.53, 0.03), LOCK, 0, 0.6, 0);
    slat(fig, lada(0.4, 0.006, 0.026), MORKT, 0, 0.681, 0);
    slat(fig, lada(0.05, 0.085, 0.012), 0x8d8a80, 0, 0.6, 0.27); // haspen
    slat(fig, new THREE.TorusGeometry(0.018, 0.005, 6, 14), 0x4a4a46, 0, 0.565, 0.279);
    const sedel = yta('sedel', '#e6e0d0', 1, (ctx, n) => {
      for (let i = 0; i < 9; i++) { const y = 22 + i * 25; ctx.fillStyle = 'rgba(60,56,50,0.55)'; ctx.fillRect(24, y, 60 + i * 37 % 70, 4); ctx.strokeStyle = 'rgba(60,56,50,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(202, y - 7, 26, 17); ctx.fillStyle = 'rgba(60,56,50,0.22)'; ctx.fillRect(16, y + 15, 224, 1); }
    });
    slat(fig, spand([...Array(9)].map((_, i) => [0, 1, 2, 3, 4, 5, 6].map(j => { const v = j / 6; return [-0.15 + i * 0.0375, 0.66 + v * 0.36, 0.05 * v * v + 0.012 * Math.sin(i / 8 * Math.PI) * v]; }))), sedel); // pappret böjer sig lite
    paMarken(fig);
    markskugga(fig, 0.95, 0.78, 0.04, 0.02);
  },
  // Den tvåuddade nålen som användes vid smittkoppsvaccinationerna, lutad mot en flaska vaccin. Nålen är förstorad mot flaskan
  'bifurcated-needle'(fig) {
    const flaska = new THREE.Group(); flaska.position.set(0.16, 0, 0); fig.add(flaska);
    const profil = kurva([[0.002, 0.012], [0.15, 0.006], [0.185, 0.03], [0.19, 0.12], [0.19, 0.46], [0.178, 0.54], [0.115, 0.6], [0.09, 0.64], [0.09, 0.7]], 60);
    const glas = slat(flaska, new THREE.LatheGeometry(profil, 40), 0xa8947a);
    glas.material = new THREE.MeshPhongMaterial({ color: 0x9a7d55, emissive: 0x1a120a, specular: 0x5c5850, shininess: 40, transparent: true, opacity: 0.86, side: THREE.DoubleSide });
    slat(flaska, stolpe(0.17, 0.165, 0.2, 32), 0xcfc6b0, 0, 0.115, 0); // vaccinet
    const etikett = yta('etikett', '#d9d2c0', 1, (ctx, n) => { ctx.fillStyle = 'rgba(70,62,52,0.5)'; for (let i = 0; i < 6; i++) for (const x of [10, 138]) ctx.fillRect(x, 40 + i * 32, 60 + i * 41 % 50, 7); });
    slat(flaska, new THREE.CylinderGeometry(0.1925, 0.1925, 0.23, 40, 1, true), etikett, 0, 0.32, 0);
    slat(flaska, stolpe(0.1, 0.1, 0.075, 32), 0x8e9190, 0, 0.72, 0); // aluminiumkapsylen
    slat(flaska, stolpe(0.062, 0.062, 0.016, 28), 0x4a4542, 0, 0.765, 0); // gummiproppen
    const nal = new THREE.Group(); nal.position.set(-0.4, 0.02, 0.14); nal.rotation.set(-0.06, 0, -0.42); fig.add(nal);
    const stal = (geo, x, y) => { const m = slat(nal, geo, 0xa9afb1, x, y, 0); m.material = new THREE.MeshPhongMaterial({ color: 0xa3a9ac, emissive: 0x121314, specular: 0xffffff, shininess: 60 }); return m; };
    stal(stolpe(0.02, 0.02, 0.92, 16), 0, 0.46);
    stal(stolpe(0.036, 0.02, 0.09, 16), 0, 0.965).scale.z = 0.5; // plattas ut före klykan
    for (const s of [-1, 1]) stal(stolpe(0.003, 0.014, 0.12, 10), s * 0.021, 1.065);
    paMarken(fig);
    markskugga(fig, 1.05, 0.6, 0.02, 0.03);
  },
  // Hiroshima: ruinen av industrihallen som den står bevarad: tomma fönsterhål, avbrutna murar och kupolens stålskelett. Ingen eld och ingen rök
  'dome-ruin'(fig) {
    const PUTS = korn('ruinputs', '#a3978a', 1.6), TEGEL = korn('ruintegel', '#93867a', 1.6), JARN = 0x57504a;
    const hal = (x0, n, b, rader) => rader.flatMap(y => [...Array(n)].map((_, i) => [x0 + i * b, y, 0.052, 0.095]));
    // Framsidans och baksidans murar, med ojämna krön
    slat(fig, murskiva([[-0.62, 0.21], [-0.6, 0.27], [-0.55, 0.26], [-0.52, 0.31], [-0.44, 0.33], [-0.42, 0.4], [-0.35, 0.39], [-0.31, 0.44], [-0.24, 0.43], [-0.19, 0.47]], [...hal(-0.55, 4, 0.1, [0.06]), ...hal(-0.45, 3, 0.1, [0.21])], 0.045), PUTS, 0, 0, 0.13);
    slat(fig, murskiva([[0.19, 0.49], [0.25, 0.47], [0.28, 0.5], [0.34, 0.42], [0.4, 0.43], [0.43, 0.34], [0.5, 0.31], [0.53, 0.24], [0.6, 0.25], [0.62, 0.19]], [...hal(0.25, 4, 0.1, [0.06]), ...hal(0.25, 3, 0.1, [0.21])], 0.045), TEGEL, 0, 0, 0.13);
    slat(fig, murskiva([[-0.62, 0.3], [-0.5, 0.36], [-0.44, 0.31], [-0.3, 0.5], [-0.1, 0.46], [0.1, 0.52], [0.28, 0.4], [0.38, 0.45], [0.5, 0.29], [0.62, 0.33]], hal(-0.5, 11, 0.1, [0.06, 0.21]), 0.045), TEGEL, 0, 0, -0.17);
    for (const [x, h] of [[-0.6, 0.2], [0.6, 0.17]]) slat(fig, murskiva([[-0.13, h + 0.07], [-0.03, h + 0.02], [0.02, h + 0.05], [0.13, h]], [[0, 0.06, 0.055, 0.095]], 0.045).rotateY(Math.PI / 2), x < 0 ? PUTS : TEGEL, x, 0, -0.02);
    // Mittdelen under kupolen: oval och fem våningar hög, med fönster i varje våning. Kupolens spant är bara stål
    const mitt = new THREE.Group(); mitt.position.z = -0.01; mitt.scale.z = 0.82; fig.add(mitt);
    slat(mitt, new THREE.CylinderGeometry(0.187, 0.195, 0.72, 48, 1, true), korn('trapphus', '#a3988a', 1, 24), 0, 0.36, 0);
    for (let vaning = 0; vaning < 5; vaning++) for (let k = -3; k <= 3; k++) { const v = k * 0.4, y = 0.035 + vaning * 0.138, r = 0.1945 - y * 0.011; slat(mitt, rundad(0.04, 0.08, 0.006, 0.0028), 0x2b2621, Math.sin(v) * r, y, Math.cos(v) * r).rotation.y = v; }
    for (const y of [0.29, 0.565, 0.72]) slat(mitt, new THREE.TorusGeometry(0.1965 - y * 0.009, 0.006, 6, 48), 0x8b8174, 0, y, 0).rotation.x = Math.PI / 2; // listerna
    for (let k = 0; k < 9; k++) slat(mitt, new THREE.TorusGeometry(0.18, 0.0042, 5, 28, Math.PI), JARN, 0, 0.725, 0).rotation.y = k * Math.PI / 9; // spanten
    for (const v of [0.02, 0.35, 0.68, 1, 1.28]) slat(mitt, new THREE.TorusGeometry(0.18 * Math.cos(v), 0.0036, 5, 36), JARN, 0, 0.725 + 0.18 * Math.sin(v), 0).rotation.x = Math.PI / 2;
    paMarken(fig);
    markskugga(fig, 1.5, 0.6, 0.04, 0);
  },
  // Nagasaki: den trekantiga svarta stenpelaren som märker ut platsen under explosionen
  'black-pillar'(fig) {
    del(fig, stolpe(0.15, 0.15, 1.08, 3), korn('svartsten', '#303236', 1, 1), 0, 0.54, 0);
    paMarken(fig);
    markskugga(fig, 0.5, 0.42, 0.03, 0.01);
  },
  // World Trade Center före den 11 september 2001: två hela, lika breda torn, antenn bara på det norra
  'square-towers'(fig) {
    // Fasaden: täta pelare med smala fönster emellan, som på håll blir en ljus grå yta
    const FASAD = yta('fasad', '#a9aeb0', 1, (ctx, n) => {
      for (let x = 0; x < n; x += 8) { ctx.fillStyle = 'rgba(52,60,68,0.62)'; ctx.fillRect(x + 2, 0, 3, n); }
      for (let y = 0; y < n; y += 4) { ctx.fillStyle = 'rgba(190,196,198,0.18)'; ctx.fillRect(0, y, n, 1); }
      const ljus = ctx.createLinearGradient(0, 0, 0, n); ljus.addColorStop(0, 'rgba(226,230,230,0.2)'); ljus.addColorStop(1, 'rgba(40,46,54,0.28)'); ctx.fillStyle = ljus; ctx.fillRect(0, 0, n, n);
    });
    for (const [x, z, h] of [[-0.17, -0.1, 1.2], [0.17, 0.1, 1.195]]) {
      del(fig, lada(0.18, h, 0.18), FASAD, x, h / 2, z);
      sten(fig, lada(0.183, 0.014, 0.183), 0x9a9fa1, x, h - 0.004, z);
      sten(fig, lada(0.15, 0.004, 0.15), 0x5f6467, x, h + 0.004, z);
    }
    slat(fig, stolpe(0.002, 0.007, 0.29, 10), 0x6b7074, -0.17, 1.34, -0.1);
    paMarken(fig);
    markskugga(fig, 0.8, 0.6, 0.05, 0.02);
  },
  // Phnom Penh: ett av skolhusen som blev fängelset S-21, tre våningar med öppna korridorer. Ingen taggtråd, inga fångar
  'school-block'(fig) {
    const PUTS = korn('skolputs', '#bdb5a2', 1, 24), VAGG = korn('skolvagg', '#7f776a', 1), n = 10, b = 1.36, dela = b / n, vh = 0.19;
    del(fig, lada(b, vh * 3, 0.24), VAGG, 0, vh * 1.5, -0.06);
    for (let v = 0; v <= 3; v++) del(fig, lada(v === 3 ? b + 0.07 : b + 0.02, 0.018, v === 3 ? 0.43 : 0.37), PUTS, 0, v * vh + 0.009, v === 3 ? 0.01 : 0.005); // bjälklagen och takets utsprång
    for (let v = 0; v < 3; v++) {
      if (v) del(fig, lada(b, 0.055, 0.012), PUTS, 0, v * vh + 0.045, 0.178); // korridorens räcke
      for (let i = 0; i <= n; i++) del(fig, lada(0.018, vh, 0.022), PUTS, -b / 2 + i * dela, (v + 0.5) * vh, 0.176);
      for (let i = 0; i < n; i++) { // varannan dörr, varannan ett fönster med luckor
        const x = -b / 2 + (i + 0.5) * dela, dorr = i % 2 === 0;
        sten(fig, lada(dorr ? 0.048 : 0.08, dorr ? 0.125 : 0.075, 0.004), 0x2c2722, x, v * vh + (dorr ? 0.081 : 0.105), 0.0615);
        if (!dorr) for (const s of [-1, 1]) sten(fig, lada(0.018, 0.075, 0.006), 0x6a675c, x + s * 0.05, v * vh + 0.105, 0.064);
      }
    }
    for (const s of [-1, 1]) del(fig, lada(0.016, vh * 3, 0.36), PUTS, s * (b / 2 + 0.002), vh * 1.5, 0);
    paMarken(fig);
    markskugga(fig, 1.68, 0.62, 0.04, 0.02);
  },
  // Ouidah: det portugisiska fortet, som det är restaurerat: en låg vitkalkad mur med ett torn i varje hörn, ett entréhus i två våningar med rak port och tegeltak,
  // och ett bostadshus med valmat tak på gården. Tornens runda form är fritt vald, källorna säger bara att de står i hörnen
  'corner-tower-fort'(fig) {
    const KALK = korn('fortkalk', '#aea698', 1, 24), SOCKEL = 0x3d3833, LUCKA = 0x4f3b2d, TAK = yta('forttak', '#5f5148', 9, (ctx, n, slump) => {
      for (let y = 0; y < n; y += 32) for (let x = 0; x < n; x += 32) { ctx.fillStyle = `rgba(${slump() > 0.5 ? '28,22,18' : '150,130,114'},${0.05 + slump() * 0.1})`; ctx.fillRect(x, y, 32, 32); ctx.fillStyle = 'rgba(24,18,14,0.3)'; ctx.fillRect(x, y, 6, 32); }
    }), a = 0.62, d = 0.46;
    for (const s of [-1, 1]) { del(fig, lada(2 * a, 0.13, 0.04), KALK, 0, 0.065, s * d); del(fig, lada(0.04, 0.13, 2 * d), KALK, s * a, 0.065, 0); }
    sten(fig, lada(2 * a, 0.02, 0.044), SOCKEL, 0, 0.01, d);
    for (const x of [-a, a]) for (const z of [-d, d]) { slat(fig, stolpe(0.074, 0.08, 0.165, 40), KALK, x, 0.0825, z); slat(fig, stolpe(0.0805, 0.081, 0.02, 40), SOCKEL, x, 0.01, z); }
    /** Ett vitkalkat hus i två våningar. fonsterN fönster med bruna luckor per våning, utom där porten är. */
    const hus = (b, djup, x, z, fonsterN, port) => {
      const h = 0.25, fram = z + djup / 2;
      del(fig, lada(b, h, djup), KALK, x, h / 2, z);
      sten(fig, lada(b + 0.004, 0.022, djup + 0.004), SOCKEL, x, 0.011, z);
      del(fig, valmtak(b + 0.06, 0.075, djup + 0.06), TAK, x, h, z);
      for (let i = 0; i < fonsterN; i++) for (const y of [0.075, 0.195]) {
        const fx = x - b / 2 + (i + 0.5) * b / fonsterN;
        if (!(port && y < 0.1 && Math.abs(fx - x) < 0.08)) sten(fig, lada(0.032, 0.055, 0.004), LUCKA, fx, y, fram + 0.001);
      }
      if (port) sten(fig, lada(0.088, 0.115, 0.005), 0x292420, x, 0.0575, fram + 0.003); // den raka porten
    };
    hus(0.62, 0.17, 0, d - 0.055, 5, true); hus(0.5, 0.26, -0.16, -0.16, 5, false);
    paMarken(fig);
    markskugga(fig, 1.6, 1.25, 0.03, 0.02);
  },
  // Digerdöden: en galär, lång och låg, med en rad av åror och ett latinsegel. Ingen ombord
  'galley'(fig) {
    const TRA = yta('bordlaggning', '#5d4630', 1, (ctx, n, slump) => {
      for (let y = 0; y < n; y += 26) { ctx.fillStyle = `rgba(${slump() > 0.5 ? '20,12,6' : '176,144,104'},${0.04 + slump() * 0.1})`; ctx.fillRect(0, y, n, 26); ctx.fillStyle = 'rgba(18,11,6,0.5)'; ctx.fillRect(0, y, n, 2); }
    }), MAST = 0x3f3022, SEGEL = yta('segelduk', '#cdc2a6', 1, (ctx, n, slump) => {
      flackar(ctx, n, slump, 24, ['rgba(80,66,44,0.05)', 'rgba(255,250,236,0.07)'], 40);
      ctx.fillStyle = 'rgba(92,78,54,0.34)'; for (let x = 0; x < n; x += 21) ctx.fillRect(x, 0, 1.6, n);
    });
    // Skrovet: smalt, med språng i linjerna, spetsig för och uppdragen akter
    const N = 28, halv = t => 0.088 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.13 + t * 0.87)), 0.62), rel = t => 0.13 + 0.13 * Math.pow(1 - t, 5) + 0.05 * Math.pow(t, 6), kol = t => 0.07 * Math.pow(1 - t, 6) + 0.075 * Math.pow(t, 9), xt = t => -0.72 + 1.4 * t;
    slat(fig, spand([...Array(N + 1)].map((_, i) => { const t = i / N; return [...Array(13)].map((__, j) => { const v = (j / 12 - 0.5) * Math.PI; return [xt(t), rel(t) - (rel(t) - kol(t)) * Math.pow(Math.cos(v), 0.7), Math.sin(v) * halv(t)]; }); })), TRA);
    slat(fig, spand([...Array(N + 1)].map((_, i) => { const t = i / N; return [-1, 0, 1].map(s => [xt(t), rel(t) - 0.016, s * halv(t) * 0.96]); })), korn('dack', '#8a7455', 3));
    for (const s of [-1, 1]) {
      lina(fig, [0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map(t => [xt(t), rel(t), s * halv(t)]), 0.006, MAST); // relingen
      lina(fig, [[-0.47, 0.142, s * 0.118], [0.42, 0.142, s * 0.118]], 0.005, MAST); // utriggaren som årorna vilar på
      for (let i = 0; i < 22; i++) { const x = -0.44 + i * 0.04; lina(fig, [[x, 0.15, s * 0.1], [x - 0.02, 0.085, s * 0.2], [x - 0.04, 0.01, s * 0.32]], 0.0026, 0x8a7350); }
    }
    lina(fig, [[0.64, 0.17, 0], [0.76, 0.185, 0], [0.88, 0.205, 0]], 0.007, MAST); // sporren
    lina(fig, [[0.02, 0.1, 0], [0.02, 0.72, 0]], 0.009, MAST);
    lina(fig, [[0.42, 0.1, 0], [0.45, 0.46, 0]], 0.007, MAST); // den mindre förmasten, med hopbundet segel
    lina(fig, [[0.63, 0.27, 0.02], [0.45, 0.42, 0.02], [0.27, 0.6, 0.02]], 0.011, 0xa99d82);
    const A = [0.36, 0.29, 0.03], B = [-0.46, 1.0, 0.03], C = [-0.43, 0.33, 0.1]; // latinseglet: rån från för till akter, och skothornet
    lina(fig, [A, [-0.05, 0.645, 0.03], B], 0.007, MAST);
    slat(fig, spand([...Array(17)].map((_, i) => { const u = i / 16; return [...Array(11)].map((__, j) => { const w = j / 10, buk = Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, w * 0.85)); return [0, 1, 2].map(k => A[k] + (B[k] - A[k]) * u + (C[k] - B[k]) * u * w + (k === 2 ? 0.1 * buk : 0)); }); })), SEGEL);
    for (const [p, q] of [[[0.02, 0.7, 0], [-0.34, 0.16, 0.07]], [[0.02, 0.7, 0], [0.38, 0.15, -0.06]], [C, [-0.58, 0.2, 0.05]]]) lina(fig, [p, q], 0.0018, 0x4b3b2a); // riggen
    paMarken(fig);
    markskugga(fig, 1.75, 0.8, 0.02, 0.02);
  },
  // Spanska sjukan: ett förenklat influensavirus, en rundad kropp tätt täckt av två sorters taggar
  'flu-virus'(fig) {
    const mitt = new THREE.Vector3(0, 0.56, 0), n = 190, upp = new THREE.Vector3(0, 1, 0), m4 = new THREE.Matrix4(), ett = new THREE.Vector3(1, 1, 1);
    slat(fig, new THREE.SphereGeometry(0.37, 48, 32), korn('hinna', '#77807a', 3), 0, 0.56, 0);
    const sorter = [[], []];
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), v = i * 2.39996 + Math.sin(i * 12.9) * 0.05;
      sorter[i % 5 === 2 ? 1 : 0].push(new THREE.Vector3(Math.cos(v) * r, y, Math.sin(v) * r)); // ungefär var femte tagg är den andra sorten, med bred topp
    }
    const profiler = [[[0.007, 0], [0.008, 0.04], [0.016, 0.07], [0.019, 0.1], [0.013, 0.122], [0.001, 0.128]], [[0.005, 0], [0.005, 0.07], [0.022, 0.082], [0.026, 0.098], [0.018, 0.112], [0.001, 0.115]]];
    sorter.forEach((riktningar, k) => {
      const mat = new THREE.MeshLambertMaterial({ color: [0x59686a, 0x9a8259][k], emissive: 0x0c0907 }), taggar = new THREE.InstancedMesh(new THREE.LatheGeometry(kurva(profiler[k], 12), 9), mat, riktningar.length);
      riktningar.forEach((ut, i) => taggar.setMatrixAt(i, m4.compose(mitt.clone().addScaledVector(ut, 0.365), new THREE.Quaternion().setFromUnitVectors(upp, ut), ett)));
      taggar.computeBoundingSphere(); fig.add(taggar);
    });
    paMarken(fig);
    markskugga(fig, 0.95, 0.6, 0.03, 0.02);
  },
  // Bantuexpansionen: lerkärl av urewetyp med avfasad mynning, streckad hals, band på buken och grop i bottnen
  'dimple-pot'(fig) {
    // Bränd lera: ojämn färg, mörkare fläckar från elden
    const LERA = korn('lera', '#85604a', 2), RIST = 0x55392a;
    slat(fig, new THREE.LatheGeometry([...kurva([[0.01, 0.1], [0.1, 0.055], [0.27, 0.14], [0.4, 0.34], [0.415, 0.5], [0.33, 0.66], [0.255, 0.75], [0.25, 0.8], [0.3, 0.9]], 56), ...[[0.33, 0.95], [0.325, 0.985], [0.3, 0.99], [0.255, 0.93], [0.21, 0.8]].map(p => new THREE.Vector2(...p))], 64), LERA);
    for (const [r, y] of [[0.4145, 0.43], [0.4175, 0.465], [0.4145, 0.5], [0.404, 0.535]]) slat(fig, new THREE.TorusGeometry(r, 0.0045, 5, 64), RIST, 0, y, 0).rotation.x = Math.PI / 2; // ristade band
    for (let i = 0; i < 44; i++) { const v = i / 44 * Math.PI * 2; slat(fig, lada(0.006, 0.085, 0.006), RIST, Math.sin(v) * 0.257, 0.79, Math.cos(v) * 0.257).rotation.set(0, v, 0.45, 'YXZ'); }
    paMarken(fig);
    markskugga(fig, 1.05, 0.75, 0.04, 0.02);
  },
};

const BREDD = { 'camp-gatehouse': 240, 'corner-tower-fort': 130, 'dome-ruin': 145, galley: 105, 'flu-virus': 95, 'dimple-pot': 75 }, HOJD = 110, HOJD_LAG = 60, LUFT = 15; // figurens största bredd (annars 176, med skuggan) och höjd på skärmen, höjden på en låg mobil, och avståndet från punkten upp till den, px
const SMAL = { 'camp-gatehouse': 158 / 214, galley: 0.5 }; // så mycket mindre är figuren på smal skärm (annars 120 / 176)
/**
 * Figuren i ett stilla minne, vid platsen at ([lon, lat]), eller dx pixlar bredvid den när den annars skulle täcka en annan plats. Ger funktionen som ställer den (med punkter()), eller null om formen inte finns här. Den är lika stor på
 * skärmen i varje fönster och vänd mot platsen dit scenens kamera ska, inte mot klotets läge just nu, så att den aldrig rör sig.
 */
export function stillByggnad({ globe, grupp, form, at, dx = 0, kamera, smal }) {
  if (!MINNEN[form]) return null;
  const hus = new THREE.Group();
  MINNEN[form](hus);
  grupp.add(hus);
  const { min, max } = new THREE.Box3().setFromObject(hus), topp = max.y, bredd = BREDD[form] ?? 176;
  const stall = (synlig = true) => {
    hus.visible = synlig;
    if (!synlig) return;
    const { lat, lon } = kamera(), k = smal() ? SMAL[form] ?? 120 / 176 : 1, storlek = Math.min(bredd / (max.x - min.x), (smal() && globe.canvas.clientHeight < 720 ? HOJD_LAG : HOJD) / topp), px = 2 * Math.tan(globe.camera.fov * Math.PI / 360) * (globe.camera.position.z - R) / (globe.canvas.clientHeight || 1);
    const mot = latLonToVec3(lat, lon).normalize(), skarmUpp = new THREE.Vector3(0, 1, 0).addScaledVector(mot, -mot.y).normalize();
    const upp = mot.clone().multiplyScalar(0.3).add(skarmUpp).normalize(), fram = mot.clone().addScaledVector(upp, -mot.dot(upp)).normalize();
    hus.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram));
    hus.rotateY(0.22); // också gaveln syns, så att det läses som en byggnad
    hus.position.copy(latLonToVec3(at[1], at[0], R * 1.004)).addScaledVector(skarmUpp, LUFT * px).addScaledVector(skarmUpp.clone().cross(mot), dx * k * px);
    // Närmare kameran längs siktlinjen: samma plats och storlek på skärmen, men fri från klotets buktning när platsen ligger långt från bildens mitt
    const oga = mot.clone().multiplyScalar(globe.camera.position.z), narmare = 1 - bredd * k * px / oga.distanceTo(hus.position);
    hus.position.lerpVectors(oga, hus.position, narmare);
    hus.scale.setScalar(storlek * k * px * narmare);
    hus.updateMatrix();
  };
  stall.synlig = () => hus.visible;
  /** Tornets topp och byggnadens fot på klotet, för proven. */
  stall.punkter = () => [topp, 0].map(y => new THREE.Vector3(0, y, 0).applyMatrix4(hus.matrix));
  return stall;
}
