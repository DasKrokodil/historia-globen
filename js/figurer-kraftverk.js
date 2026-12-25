// Kärnkraftverket i Tjernobyl som 3D-figur (#4904): provläget 3D-figurer och animationen nedfall. Efter händelsens eget flygfoto (IAEA Imagebank): block 3
// och 4 med flera nivåer, reaktorhallarna, den smala skorstenen med breda band i en ljus fackverksbur, den långa låga turbinhallen med platt tak och
// trapptornet vid block 4. Turbinhallen ligger i söder, närmast betraktaren, och då är block 4 till vänster (GRS-121, figur 1-3 och 3-1). Fotot är svartvitt, så färgerna är valda här. En illustration, ingen skalmodell. Inga människor.
import { THREE } from './globe.js';
import { hus, markskugga, malad, yta, slumpfro } from './figurer-ytor.js';

const BLOCK = 0.5, HALL = 0.47; // blockens avstånd från skorstenen och reaktorhallens golv

/** En oregelbunden skärva betong eller plåt: en låda med rubbade hörn. */
export function skarva(b, h, d, r) {
  const g = new THREE.BoxGeometry(b, h, d).toNonIndexed(), p = g.attributes.position, rubb = {};
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i) > 0}${p.getY(i) > 0}${p.getZ(i) > 0}`, q = rubb[k] ??= [r() - 0.5, r() - 0.5, r() - 0.5]; p.setXYZ(i, p.getX(i) + q[0] * b * 0.7, p.getY(i) + q[1] * h * 0.7, p.getZ(i) + q[2] * d * 0.7); }
  g.computeVertexNormals();
  return g;
}
const linjer = (fig, punkter, farg, opacity = 1) => { const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(punkter), new THREE.LineBasicMaterial({ color: farg, transparent: opacity < 1, opacity })); fig.add(l); return l; };

/** Kraftverket. userData.hel är taket och de övre väggarna på block 4, userData.trasig det som är kvar när de är borta (dolt från början). */
export function karnkraftverk(fig, { mark = true } = {}) {
  const r = slumpfro(7), hel = new THREE.Group(), trasig = new THREE.Group(), slat = (farg, extra) => new THREE.MeshLambertMaterial({ color: farg, emissive: 0x15130f, flatShading: true, ...extra });
  if (mark) markskugga(fig, 2.9, 1.42, { z: 0.14, mark: '139,126,101', styrka: 0.6 });
  // Turbinhallen: lång och låg, med platt tak
  hus(fig, 2.15, 0.19, 0.3, 0, 0, 0.31, { fonster: [[0.72, 0.2], [0.34, 0.12]], fro: 21, tak: 78 });
  hus(fig, 2.02, 0.026, 0.11, 0, 0.19, 0.31, { ton: 120, fro: 23, tak: 104 }); // takets ljusinsläpp
  // Mellanbyggnaden mellan hallen och blocken
  hus(fig, 1.72, 0.28, 0.13, 0, 0, 0.1, { fonster: [[0.9, 0.08], [0.62, 0.08]], fro: 25, tak: 92 });
  // Blocken i nivåer: en bred nederdel, en smalare överdel och reaktorhallen högst upp
  for (const x of [-BLOCK, BLOCK]) {
    const f = x < 0 ? 31 : 41, ut = Math.sign(x);
    hus(fig, 0.6, 0.3, 0.42, x, 0, -0.17, { fonster: [[0.88, 0.06], [0.68, 0.06], [0.48, 0.06]], fro: f, tak: 96 });
    // Överdelen. På block 4 hör den främre halvan till det som rasar
    const over = (i, djup, dx, y, z) => hus(i, 0.46, 0.17, djup, dx, y, z, { ton: 176, fonster: [[0.72, 0.1]], fro: f + 2, tak: 88 });
    if (x > 0) over(fig, 0.33, x - ut * 0.03, 0.3, -0.16); else { over(hel, 0.33, -0.01, -0.17, 0.01); over(trasig, 0.2, -0.01, -0.17, -0.055); }
    if (x < 0) hus(fig, 0.09, 0.4, 0.13, x + ut * 0.32, 0, -0.035, { ton: 196, fonster: [[0.86, 0.04], [0.66, 0.04], [0.46, 0.04], [0.26, 0.04]], fro: f + 4, tak: 110 }); // trapptornet
    hus(fig, 0.1, 0.035, 0.08, x + ut * 0.13, 0.47, -0.27, { ton: 150, fro: f + 6 });
  }
  const hallen = (i, f) => { hus(i, 0.3, 0.19, 0.27, 0, 0, 0, { ton: 194, fonster: [[0.9, 0.07]], fro: f, tak: 82 }); hus(i, 0.07, 0.03, 0.05, 0.05, 0.19, 0.02, { ton: 140, fro: f + 1 }); };
  const block3 = new THREE.Group(); block3.position.set(BLOCK - 0.04, HALL, -0.17); hel.position.set(-BLOCK + 0.04, HALL, -0.17); trasig.position.copy(hel.position);
  hallen(block3, 51); hallen(hel, 55);
  // Block 4 efteråt: ett sotigt hål, väggrester med ojämn överkant, böjda balkar och bråte som har rasat ut
  const sot = yta(128, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, w * 0.12, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(10,9,8,1)'); q.addColorStop(0.55, 'rgba(22,20,17,0.9)'); q.addColorStop(1, 'rgba(30,27,22,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  malad(trasig, new THREE.PlaneGeometry(0.42, 0.2), sot, 0, 0.004, -0.055, { transparent: true, depthWrite: false }).rotation.x = -Math.PI / 2;
  const rest = (langd, x, z, vrid, topp, i = trasig) => { // en vägg med trasig överkant
    const s = new THREE.Shape(); s.moveTo(-langd / 2, 0); const N = 9; for (let i = 0; i <= N; i++) s.lineTo(-langd / 2 + langd * i / N, topp * (0.25 + 0.75 * r()) * (i === 0 || i === N ? 1 : 0.75)); s.lineTo(langd / 2, 0);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), slat(0x9d9788, { side: THREE.DoubleSide })); m.position.set(x, 0, z); m.rotation.y = vrid; i.add(m);
  };
  rest(0.3, 0, -0.14, 0, 0.15); rest(0.19, -0.15, -0.05, Math.PI / 2, 0.13); rest(0.19, 0.15, -0.05, Math.PI / 2, 0.08);
  const sockel = new THREE.Group(); sockel.position.set(-0.01, -0.17, 0); trasig.add(sockel); // den främre halvan av överdelen: bara väggrester kvar
  rest(0.44, 0, 0.165, 0, 0.13, sockel); rest(0.12, -0.22, 0.11, Math.PI / 2, 0.15, sockel); rest(0.12, 0.21, 0.11, Math.PI / 2, 0.11, sockel);
  // Hål i turbinhallens tak och på mellanbyggnaden, med takbalkarna kvar
  const hal = (b, d, y, z, fro) => malad(trasig, new THREE.PlaneGeometry(b, d), yta(256, 96, (g, w, h, q) => { for (let i = 0; i < 34; i++) { const s = 7 + 15 * q(); g.fillStyle = `rgba(${q() > 0.4 ? '12,11,10' : '34,30,26'},0.94)`; g.beginPath(); g.ellipse(w * (0.12 + 0.76 * q()), h * (0.2 + 0.6 * q()), s * (1 + q()), s * 0.8, q() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(128,120,104,0.9)'; g.lineWidth = 2; for (let x = 14; x < w; x += 25) { g.beginPath(); g.moveTo(x, h * 0.12); g.lineTo(x + 7 * (q() - 0.5), h * 0.88); g.stroke(); } g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.5); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.8, 'rgba(0,0,0,0.95)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); }, fro), 0, y - HALL, z + 0.17, { transparent: true, depthWrite: false }).rotation.x = -Math.PI / 2;
  hal(0.44, 0.09, 0.1925, 0.208, 81); hal(0.4, 0.1, 0.2185, 0.31, 83); hal(0.42, 0.11, 0.2825, 0.1, 85);
  const bit = slat(0x857f71), bit2 = slat(0x57524a);
  for (let i = 0; i < 110; i++) {
    const v = r() * Math.PI * 2, u = 0.05 + 0.2 * Math.sqrt(r()), s = 0.012 + 0.03 * r() * r(), utanfor = i > 44, m = new THREE.Mesh(skarva(s * 1.6, s * 0.7, s, r), i % 3 ? bit : bit2);
    const fram = i % 3, zz = fram ? 0.06 + 0.1 * r() : 0.2 + 0.11 * r(); // på raset i block 4, eller nere på mellanbyggnaden
    if (utanfor) m.position.set((r() - 0.5) * 0.42, fram ? -0.165 + (0.16 - zz) * 1.2 * r() : -0.185, zz); else m.position.set(Math.cos(v) * u * 0.8, 0.008 + 0.02 * r(), -0.055 + Math.sin(v) * u * 0.4); m.rotation.set(r() * 3, r() * 3, r() * 3); trasig.add(m);
  }
  const balk = []; for (let i = 0; i < 30; i++) { const x = (r() - 0.5) * 0.3, z = -0.12 + r() * 0.26, a = new THREE.Vector3(x, z > 0.05 ? -0.15 : 0.01, z), b = new THREE.Vector3(x + (r() - 0.5) * 0.16, a.y + 0.03 + 0.12 * r(), z + (r() - 0.5) * 0.14); balk.push(a, b, b, new THREE.Vector3(b.x + (r() - 0.5) * 0.08, b.y - 0.03 * r(), b.z + 0.05 * (r() - 0.5))); }
  linjer(trasig, balk, 0x4a4238);
  trasig.visible = false;
  fig.add(block3, hel, trasig);
  // Mellandelen och skorstenen: smal, med breda ljusa och mörka band, i en avsmalnande bur av ljusa stänger
  hus(fig, 0.4, 0.44, 0.33, 0, 0, -0.17, { ton: 170, fonster: [[0.8, 0.05]], fro: 61, tak: 80 });
  hus(fig, 0.24, 0.05, 0.22, 0, 0.44, -0.17, { ton: 150, fro: 63, tak: 74 });
  const FOT = 0.49, HOJD = 0.86, Z = -0.17;
  const band = yta(64, 512, (g, w, h, q) => {
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#6d4a42' : '#cfcabc'; g.fillRect(0, i * h / 9, w, h / 9 + 1); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(48,42,36,${0.05 + 0.1 * q()})`; g.fillRect(q() * w, q() * h, 1 + q() * 2, 14 + 50 * q()); }
    const s = g.createLinearGradient(0, 0, 0, h * 0.12); s.addColorStop(0, 'rgba(20,18,16,0.7)'); s.addColorStop(1, 'rgba(20,18,16,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h * 0.12);
  }, 71);
  malad(fig, new THREE.CylinderGeometry(0.036, 0.04, HOJD, 24, 1, true), band, 0, FOT + HOJD / 2, Z);
  const mynning = new THREE.Mesh(new THREE.CircleGeometry(0.036, 24).rotateX(-Math.PI / 2), slat(0x1c1a17)); mynning.position.set(0, FOT + HOJD - 0.004, Z); fig.add(mynning);
  const N = 9, K = 8, radie = u => 0.052 + 0.055 * (1 - u) ** 2.2, horn = (k, j) => { const v = k * Math.PI * 2 / K, u = j / N; return new THREE.Vector3(Math.cos(v) * radie(u), FOT + u * HOJD * 0.93, Z + Math.sin(v) * radie(u)); }, bur = [], stang = new THREE.MeshLambertMaterial({ color: 0xb9b4a6, emissive: 0x24211b });
  for (let k = 0; k < K; k++) for (let j = 0; j < N; j++) {
    bur.push(horn(k, j + 1), horn(k + 1, j + 1), horn(k, j), horn(k + 1, j + 1));
    if (k % 2) continue;
    const a = horn(k, j), b = horn(k, j + 1), m = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, a.distanceTo(b), 5), stang); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); fig.add(m);
  }
  linjer(fig, bur, 0xa39d8e, 0.75);
  fig.userData = { hel, trasig };
}
