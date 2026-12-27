// Figurer till försöket Midway i 3D (#4904): störtbombplan, torpedplan och jaktplan, och hangarfartyg. Formen följer typernas grunddrag och mått i de öppnade
// källorna: lågvingade enmotoriga plan (vingbredd och längd), störtbombplanets hålade dykbromsar och två i besättningen, torpedplanets långa välvda huv
// (här två ombord som i Hornets plan vid Midway, mittplatsen tom), och fartyg med smalt skrov, däck som skjuter ut, torn vid ena sidan och skorstenar om styrbord. Illustrationer,
// inga skalmodeller; färger och slitage är valda här. Ytorna målas i en canvas en gång per form och delas av alla kopior. Inga ansikten.
import { THREE } from './globe.js';
import { yta } from './figurer-ytor.js';

const STJARNA = 0, RUND = 1, plat = map => new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.2 });
const matt = (farg, extra) => new THREE.MeshLambertMaterial({ color: farg, emissive: 0x14130f, ...extra });
const lagg = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
/** Ett rutnät av punkter som blir en slät yta: punkt(u, v) ger [x, y, z]. */
function nat(nu, nv, punkt, uv = (u, v) => [u, v]) {
  const pos = [], uvs = [], index = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...punkt(i / nu, j / nv)); uvs.push(...uv(i / nu, j / nv)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; index.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(index); g.computeVertexNormals();
  return g;
}
const mjukt = (lista, v) => { // jämn kurva genom punkterna [v, a, b, c ...]
  let i = 1; while (i < lista.length - 1 && lista[i][0] < v) i++;
  const [a, b] = [lista[i - 1], lista[i]], u = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))), s = u * u * (3 - 2 * u) * 0.5 + u * 0.5;
  return a.map((q, k) => k ? q + (b[k] - q) * s : v);
};
const rgb = f => `${f >> 16},${f >> 8 & 255},${f & 255}`;
const slitage = (g, w, h, r, n) => { for (let i = 0; i < n; i++) { g.fillStyle = r() > 0.6 ? `rgba(235,232,220,${0.05 + 0.1 * r()})` : `rgba(30,28,24,${0.03 + 0.08 * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 7, 1 + r() * 3); } };
function marke(g, sort, x, y, s) {
  g.save(); g.translate(x, y); g.globalAlpha = 0.9;
  g.fillStyle = sort === RUND ? '#8f3a2e' : '#2c3f57'; g.beginPath(); g.arc(0, 0, s, 0, Math.PI * 2); g.fill();
  if (sort === STJARNA) { g.fillStyle = '#d9d6ca'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? s * 0.382 : s; g.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } g.fill(); }
  g.restore();
}

/** Ett enmotorigt plan: nosen mot +z, vingbredden 1. langd: kroppens längd, huv: [fram, bak] i z, folk: besättningens z (sist en skytt som sitter baklänges om skytt), last: 'bomb' eller 'torped'. */
function flygplan(fig, { langd, over, under, sort, huv, folk, skytt, last, broms, motor = over, tjock = 1, fro }) {
  const nos = langd * 0.4, stjart = nos - langd, z = v => stjart + langd * v;
  // Kroppen: tvärsnitt längs v (0 stjärten, 1 nosen): halva bredden, höjden uppåt och nedåt
  const SNITT = [[0, 0.004, 0.012, 0.006], [0.12, 0.016, 0.03, 0.02], [0.35, 0.036, 0.046, 0.044], [0.6, 0.05, 0.056, 0.058], [0.8, 0.056, 0.058, 0.06], [0.93, 0.058, 0.058, 0.058], [0.985, 0.052, 0.052, 0.052], [1, 0.043, 0.043, 0.043]].map(([v, b, u, n]) => [v, b * tjock, u * tjock, n * tjock]);
  const skal = yta(256, 512, (g, w, h, r) => { // u runt kroppen från undersidan, v längs den
    for (let x = 0; x < w; x++) { const q = Math.abs(x / w - 0.5) * 2, k = Math.max(0, Math.min(1, (q - 0.5) / 0.14)), f = [16, 8, 0].map(s => Math.round((over >> s & 255) * (1 - k) + (under >> s & 255) * k)); g.fillStyle = `rgb(${f})`; g.fillRect(x, 0, 1.5, h); }
    if (motor !== over) { g.fillStyle = `rgb(${rgb(motor)})`; g.fillRect(0, 0, w, h * 0.17); }
    g.strokeStyle = 'rgba(28,30,32,0.34)'; g.lineWidth = 1.2;
    for (const y of [0.17, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88]) { g.beginPath(); g.moveTo(0, y * h); g.lineTo(w, y * h); g.stroke(); }
    for (const x of [0.2, 0.36, 0.64, 0.8]) { g.beginPath(); g.moveTo(x * w, h * 0.17); g.lineTo(x * w, h); g.stroke(); }
    for (const x of [0.24, 0.76]) { const s = g.createLinearGradient(0, h * 0.17, 0, h * 0.5); s.addColorStop(0, 'rgba(24,22,20,0.6)'); s.addColorStop(1, 'rgba(24,22,20,0)'); g.fillStyle = s; g.fillRect((x - 0.03) * w, h * 0.17, w * 0.06, h * 0.33); } // avgassot
    for (const x of [0.3, 0.7]) { g.save(); g.translate(x * w, h * 0.68); g.scale(1, 1.25); marke(g, sort, 0, 0, w * 0.075); g.restore(); }
    slitage(g, w, h, r, 420);
  }, fro);
  lagg(fig, nat(26, 34, (u, v) => { const [, b, up, ne] = mjukt(SNITT, v), a = u * Math.PI * 2, c = -Math.cos(a); return [-Math.sin(a) * b, c * (c > 0 ? up : ne), z(v)]; }), plat(skal));
  // Motorn: mörk öppning, cylindrar och nav
  const nosr = 0.043 * tjock;
  lagg(fig, new THREE.CircleGeometry(nosr, 24), matt(0x16171a), 0, 0, nos - 0.004);
  const cyl = new THREE.CylinderGeometry(nosr * 0.17, nosr * 0.17, nosr * 0.62, 6), metall = matt(0x5a5a56);
  for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9, c = lagg(fig, cyl, metall, Math.sin(a) * nosr * 0.58, Math.cos(a) * nosr * 0.58, nos - 0.002); c.rotation.z = -a; }
  lagg(fig, new THREE.SphereGeometry(nosr * 0.3, 12, 8), matt(0x3d3d3a), 0, 0, nos + 0.006).scale.z = 1.5;
  // Vingarna: profil som är tjockast framtill, avsmalnande och rundad spets, lite uppåt. Målad efter vingens plan, så att märket blir runt
  const ROT = 0.235, SPETS = 0.12, FRAM = nos - langd * 0.27, korda = s => (ROT + (SPETS - ROT) * s) * Math.sqrt(Math.max(0.0025, 1 - Math.max(0, (s - 0.82) / 0.18) ** 2.4)), fram = s => FRAM - 0.05 * s - 0.5 * (ROT + (SPETS - ROT) * s - korda(s));
  const vingyta = uppe => yta(1024, 512, (g, w, h, r) => { // x: 0 vid kroppen, y: 0 vid framkanten, 0.25 enheter djup
    const px = s => s * w, py = c => c / 0.25 * h;
    g.fillStyle = `rgb(${rgb(uppe ? over : under)})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,250' : '20,24,28'},${0.02 + 0.035 * r()})`; g.fillRect(r() * w, r() * h, 60 + r() * 150, 40 + r() * 110); }
    g.strokeStyle = 'rgba(26,28,30,0.36)'; g.lineWidth = 1.5;
    for (const s of [0.08, 0.2, 0.33, 0.46, 0.72, 0.86]) { g.beginPath(); g.moveTo(px(s), 0); g.lineTo(px(s), h); g.stroke(); }
    const kant = (s, del) => [px(s), py(FRAM - fram(s) + korda(s) * del)];
    for (const del of [0.3, 0.72]) { g.lineWidth = del > 0.5 ? 2.6 : 1.3; g.beginPath(); g.moveTo(...kant(0, del)); g.lineTo(...kant(0.95, del)); g.stroke(); }
    if (broms) for (let s = 0.03; s < 0.56; s += 0.017) for (let d = 0.77; d < 0.98; d += 0.075) { const [x, y] = kant(s, d); g.fillStyle = 'rgba(18,19,20,0.75)'; g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); } // de hålade dykbromsarna
    if (uppe) { const s = g.createLinearGradient(0, 0, px(0.16), 0); s.addColorStop(0, 'rgba(24,23,20,0.42)'); s.addColorStop(1, 'rgba(24,23,20,0)'); g.fillStyle = s; g.fillRect(0, 0, px(0.16), h); }
    const [mx, my] = kant(0.66, 0.5); g.save(); g.translate(mx, my); g.scale(1, (h / 0.25) / (w / 0.5)); marke(g, sort, 0, 0, 0.052 / 0.5 * w); g.restore();
    slitage(g, w, h, r, 700);
  }, fro + (uppe ? 1 : 2));
  const rygg = plat(vingyta(true)), buk = plat(vingyta(false)); rygg.side = buk.side = THREE.DoubleSide;
  for (const x of [-1, 1]) for (const uppe of [1, -1]) {
    lagg(fig, nat(18, 12, (s, c) => {
      const q = c ** 1.5, k = korda(s), tj = k * 0.13 * (1 - 0.35 * s) * (2.9 * Math.sqrt(q) - 1.9 * q - 1.0 * q ** 3) * 0.5; // droppform
      return [x * (0.02 + 0.48 * s), -0.034 * tjock + uppe * Math.max(0, tj) * (uppe > 0 ? 1.15 : 0.7) + 0.05 * s, fram(s) - q * k];
    }, (s, c) => [s, 1 - (FRAM - fram(s) + c ** 1.5 * korda(s)) / 0.25]), uppe > 0 ? rygg : buk);
  }
  // Stjärten: två stabilisatorer och en rundad fena med rodrets skarv
  const slat = yta(128, 128, (g, w, h, r) => { g.fillStyle = `rgb(${rgb(over)})`; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(26,28,30,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * 0.42); g.lineTo(w, h * 0.42); g.stroke(); g.lineWidth = 1; for (const x of [0.3, 0.6]) { g.beginPath(); g.moveTo(x * w, 0); g.lineTo(x * w, h); g.stroke(); } slitage(g, w, h, r, 160); }, fro + 3), stj = plat(slat); stj.side = THREE.DoubleSide;
  const blad = (spann, rot, spets, vand) => nat(10, 8, (s, c) => { const k = (rot + (spets - rot) * s) * Math.sqrt(Math.max(0.02, 1 - Math.max(0, (s - 0.6) / 0.4) ** 2.2)), tj = 0.006 * Math.sin(Math.PI * Math.min(1, c * 1.15 + 0.02)) * (1 - 0.6 * s); return vand(s * spann, tj, stjart + 0.012 + rot - s * (rot - spets) * 0.75 - c * k); });
  for (const x of [-1, 1]) for (const u of [1, -1]) lagg(fig, blad(0.165, 0.115, 0.07, (s, t, zz) => [x * s, 0.018 + u * t, zz + 0.01]), stj);
  for (const u of [1, -1]) lagg(fig, blad(0.135, 0.13, 0.06, (s, t, zz) => [u * t, 0.012 + s, zz - 0.012]), stj);
  // Besättningen: axlar i flygjacka och huvud med läderhuva och glasögon, delvis dold av huven. Inga ansikten
  const HOJD = 0.05 * tjock, grupp = new THREE.Group(); grupp.name = 'besattning'; fig.add(grupp);
  const [hf, hb] = huv, hm = (hf + hb) / 2, hl = hf - hb;
  const golv = lagg(fig, new THREE.PlaneGeometry(0.058, hl * 0.9).rotateX(-Math.PI / 2), matt(0x1f2120), 0, HOJD + 0.0085, hm); golv.renderOrder = 1;
  const jacka = matt(0x5d4c38), lader = matt(0x46372a), glasogon = matt(0x20262b, { emissive: 0x2a3338 });
  folk.forEach((fz, i) => {
    const p = new THREE.Group(), bak = skytt && i === folk.length - 1; p.position.set(0, HOJD, fz); p.rotation.y = bak ? Math.PI : 0; grupp.add(p);
    const a = lagg(p, new THREE.SphereGeometry(0.02, 14, 10), jacka, 0, 0.01, 0); a.scale.set(1.25, 0.95, 0.8);
    lagg(p, new THREE.CylinderGeometry(0.0065, 0.0085, 0.012, 10), lader, 0, 0.028, 0.001);
    const hu = lagg(p, new THREE.SphereGeometry(0.0145, 16, 12), lader, 0, 0.043, 0.001); hu.scale.set(0.88, 1.08, 1);
    lagg(p, new THREE.TorusGeometry(0.0137, 0.0022, 6, 18).rotateX(Math.PI / 2 - 0.25), glasogon, 0, 0.0465, 0.0012);
    if (bak) for (const s of [-1, 1]) { const k = lagg(p, new THREE.CylinderGeometry(0.0018, 0.0018, 0.062, 6), glasogon, s * 0.004, 0.034, 0.042); k.rotation.x = Math.PI / 2 - 0.12; }
  });
  // Huven: välvt glas med tunna bågar
  const valv = (u, v) => { const a = (u - 0.5) * Math.PI, ut = Math.sin(Math.PI * Math.min(1, Math.min(v, 1 - v) * 3.2) / 2) ** 0.7; return [Math.sin(a) * 0.035, HOJD - 0.004 + Math.cos(a) * 0.066 * ut, hb + hl * v]; };
  const glas = lagg(fig, nat(12, 16, valv), new THREE.MeshPhongMaterial({ color: 0xb9cdd3, transparent: true, opacity: 0.2, shininess: 90, specular: 0xffffff, side: THREE.DoubleSide, depthWrite: false })); glas.renderOrder = 3;
  const bage = matt(over); for (let k = 1, n = Math.max(3, Math.round(hl / 0.055)); k < n; k++) lagg(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => new THREE.Vector3(...valv(i / 10, k / n)))), 14, 0.0016, 5), bage);
  for (const u of [0.24, 0.5, 0.76]) lagg(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new THREE.Vector3(...valv(u, 0.03 + 0.94 * i / 12)))), 18, 0.0014, 5), bage);
  // Propellern i rörelse: en svag skiva med suddiga blad
  const snurr = yta(128, 128, (g, w, h) => { g.translate(w / 2, h / 2); for (let i = 0; i < 3; i++) for (let k = 0; k < 14; k++) { g.save(); g.rotate(i * Math.PI * 2 / 3 + k * 0.055); g.fillStyle = `rgba(52,50,46,${0.05 * (1 - k / 14)})`; g.beginPath(); g.ellipse(0, -w * 0.25, w * 0.035, w * 0.23, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = 'rgba(200,200,190,0.10)'; g.beginPath(); g.arc(0, 0, w * 0.48, 0, 7); g.fill(); });
  const prop = lagg(fig, new THREE.CircleGeometry(0.128, 28), new THREE.MeshBasicMaterial({ map: snurr, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 0, 0, nos + 0.012); prop.name = 'propeller'; prop.renderOrder = 2;
  if (last) { const b = lagg(fig, new THREE.CapsuleGeometry(last === 'bomb' ? 0.017 : 0.0155, last === 'bomb' ? 0.06 : 0.33, 6, 14).rotateX(Math.PI / 2), matt(last === 'bomb' ? 0x3e4238 : 0x5c6266), 0, -0.058 * tjock - 0.02, last === 'bomb' ? FRAM - 0.1 : 0.03); b.name = 'last'; }

}
export const stortbombplan = fig => flygplan(fig, { langd: 0.8, over: 0x66788a, under: 0xa9afae, sort: STJARNA, huv: [0.15, -0.16], folk: [0.085, -0.07], skytt: true, last: 'bomb', broms: true, fro: 11 });
export const torpedplan = fig => flygplan(fig, { langd: 0.7, over: 0x667787, under: 0xa7adac, sort: STJARNA, huv: [0.12, -0.23], folk: [0.065, -0.155], skytt: true, last: 'torped', tjock: 1.05, fro: 23 });
export const jaktplan = fig => flygplan(fig, { langd: 0.755, over: 0x9d9e8c, under: 0xa5a594, sort: RUND, huv: [0.09, -0.13], folk: [0.0], motor: 0x34363a, tjock: 0.92, fro: 37 });

/** Ett hangarfartyg: fören mot +z, längden 1, vattenlinjen i y = 0. sida 0 USA och 1 Japan, torn: 1 om styrbord och -1 om babord. Skorstenarna sitter om styrbord. */
export function hangarfartyg(fig, sida = 0, torn = 1) {
  const STYR = -1, x = STYR * torn, D = 0.074, ton = sida ? 0x74787a : 0x67727b, tra = sida ? [108, 99, 82] : [78, 88, 96];
  const platar = (w, h, fro, mork = 0) => yta(w, h, (g, W, H, r) => {
    g.fillStyle = `rgb(${rgb(ton)})`; g.fillRect(0, 0, W, H);
    for (let i = 0; i < W / 9; i++) { g.fillStyle = `rgba(${r() > 0.72 ? '112,74,48' : '28,30,32'},${0.04 + 0.13 * r()})`; g.fillRect(r() * W, r() * H * 0.7, 1 + 2 * r(), H * (0.1 + 0.5 * r())); }
    g.strokeStyle = 'rgba(24,26,28,0.3)'; for (let y = H / 5; y < H; y += H / 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    if (mork) for (let i = 0; i < W / 22; i++) if (r() > 0.25) { g.fillStyle = 'rgba(16,18,20,0.75)'; g.fillRect(i * 22 + 4, H * 0.12, 13, H * 0.2); } // öppningar i sidan under däcket
    const s = g.createLinearGradient(0, H * 0.7, 0, H); s.addColorStop(0, 'rgba(18,20,22,0)'); s.addColorStop(1, 'rgba(18,20,22,0.7)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
  }, fro), gra = plat(platar(128, 128, 3 + sida)), skrov = plat(platar(1024, 128, 9 + sida, 1)); skrov.side = THREE.DoubleSide;
  // Skrovet: smalt i vattnet, bredare upptill och med skarp för
  const halv = v => 0.043 * Math.min(1, (v / 0.12 + 0.35)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.62) / 0.38) ** 2));
  for (const s of [-1, 1]) lagg(fig, nat(40, 6, (v, h) => [s * (halv(v) * (0.72 + 0.28 * h) + 0.0015), D * h * 0.96, -0.475 + 0.95 * v + 0.022 * h * v ** 6]), skrov);
  lagg(fig, nat(6, 4, (u, h) => [(u - 0.5) * 2 * halv(0) * (0.72 + 0.28 * h), D * h * 0.96, -0.475]), skrov);
  // Däcket: plankor eller målad yta, mittlinje, hissar, bromsvajrar och hjulspår
  const dack = yta(256, 1536, (g, w, h, r) => {
    for (let y = 0; y < h; y += 5) { const v = (r() - 0.5) * 30; g.fillStyle = `rgb(${tra.map(q => Math.round(q + v))})`; g.fillRect(0, y, w, 5); }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(24,22,20,${0.03 + 0.07 * r()})`; g.fillRect(w * (0.25 + 0.5 * r()), r() * h, 2 + r() * 4, 40 + r() * 170); }
    g.strokeStyle = 'rgba(20,20,20,0.55)'; g.lineWidth = 2.5; for (const [y, a, b] of [[0.24, 0.3, 0.4], [0.5, 0.34, 0.4], [0.78, 0.34, 0.36]]) { g.fillStyle = 'rgba(20,20,20,0.14)'; g.fillRect(a * w, y * h - 45, b * w, 90); g.strokeRect(a * w, y * h - 45, b * w, 90); }
    g.lineWidth = 1; for (let y = 0.6; y < 0.95; y += 0.035) { g.beginPath(); g.moveTo(w * 0.06, y * h); g.lineTo(w * 0.94, y * h); g.stroke(); }
    g.fillStyle = 'rgba(222,217,202,0.72)'; for (let y = 0.05; y < 0.95; y += 0.036) g.fillRect(w * 0.488, y * h, w * 0.024, h * 0.022);
    g.strokeStyle = 'rgba(222,217,202,0.45)'; g.lineWidth = 3; g.strokeRect(w * 0.05, h * 0.012, w * 0.9, h * 0.976);
  }, 13 + sida);
  const db = v => 0.062 * (v > 0.86 ? 1 - 0.32 * ((v - 0.86) / 0.14) ** 1.6 : v < 0.06 ? 0.9 + 0.1 * v / 0.06 : 1);
  lagg(fig, nat(2, 40, (u, v) => [(u - 0.5) * 2 * db(v), D + 0.008, -0.49 + 0.98 * v]), plat(dack)).material.side = THREE.DoubleSide;
  const under = matt(0x2b2f32, { side: THREE.DoubleSide });
  lagg(fig, nat(2, 40, (u, v) => [(u - 0.5) * 2 * db(v), D, -0.49 + 0.98 * v]), under);
  for (const s of [-1, 1]) lagg(fig, nat(40, 1, (v, h) => [s * db(v), D + 0.008 * h, -0.49 + 0.98 * v]), gra).material.side = THREE.DoubleSide;
  for (const e of [-0.49, 0.49]) lagg(fig, nat(2, 1, (u, h) => [(u - 0.5) * 2 * db(e < 0 ? 0 : 1), D + 0.008 * h, e]), gra);
  // Stöttor under däckets ändar, plattformar med luftvärn längs sidorna
  const stotta = new THREE.CylinderGeometry(0.002, 0.002, 0.045, 5); for (const s of [-1, 1]) for (const zz of [-0.483, 0.468]) lagg(fig, stotta, gra, s * 0.03, D - 0.022, zz);
  const hylla = new THREE.CylinderGeometry(0.013, 0.008, 0.012, 12, 1), ror = new THREE.CylinderGeometry(0.0013, 0.0016, 0.026, 5);
  for (const s of [-1, 1]) for (const zz of [-0.33, -0.22, 0.24, 0.33]) { lagg(fig, hylla, gra, s * 0.064, D - 0.012, zz); for (const k of [-1, 1]) { const q = lagg(fig, ror, under, s * 0.071, D + 0.003, zz + k * 0.003); q.rotation.z = -s * 0.9; } }
  // Tornet: rundade nivåer med brygga och fönsterband, mast och på de amerikanska en stor skorsten i tornet
  const rund = (b, l, h) => { const s = new THREE.Shape(), q = Math.min(b, l) * 0.48; s.absellipse(0, l / 2 - q, b / 2, q, 0, Math.PI); s.absellipse(0, -l / 2 + q, b / 2, q, Math.PI, Math.PI * 2); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2); };
  const TX = x * (sida ? 0.058 : 0.053), TZ = sida ? 0.17 : 0.07, bas = D + 0.008, slat = matt(ton), fonster = matt(0x1b1f22);
  const niva = sida ? [[0.02, 0.05, 0.022, 0, 0], [0.024, 0.04, 0.014, 0.022, 0.003], [0.017, 0.026, 0.012, 0.036, 0.004]] : [[0.02, 0.15, 0.024, 0, 0], [0.024, 0.055, 0.016, 0.024, 0.045], [0.018, 0.032, 0.014, 0.04, 0.048]];
  for (const [b, l, h, y, dz] of niva) { lagg(fig, rund(b, l, h), slat, TX, bas + y, TZ + dz); lagg(fig, rund(b * 1.03, l * 1.02, h * 0.2), fonster, TX, bas + y + h * 0.62, TZ + dz); lagg(fig, rund(b * 1.14, l * 1.08, 0.0014), slat, TX, bas + y + h, TZ + dz); }
  const topp = bas + (sida ? 0.048 : 0.054), mz = TZ + (sida ? -0.008 : 0.032), mast = (h, y, zz, q = 0.0013) => lagg(fig, new THREE.CylinderGeometry(q * 0.6, q, h, 6), under, TX, y + h / 2, zz);
  mast(sida ? 0.05 : 0.062, topp, mz); lagg(fig, new THREE.CylinderGeometry(0.0007, 0.0007, 0.022, 4).rotateZ(Math.PI / 2), under, TX, topp + 0.036, mz);
  if (sida) for (const dz of [0, -0.045]) { const s = lagg(fig, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(STYR * 0.036, D - 0.008, 0), new THREE.Vector3(STYR * 0.085, D - 0.002, -0.004), new THREE.Vector3(STYR * 0.092, D - 0.034, -0.012)), 12, 0.0115, 12), slat, 0, 0, 0.02 + dz); s.scale.z = 1.3; } // skorstenarna böjda utåt och nedåt
  else { lagg(fig, rund(0.017, 0.062, 0.046), gra, TX, bas + 0.024, TZ - 0.02); lagg(fig, rund(0.0185, 0.064, 0.005), fonster, TX, bas + 0.068, TZ - 0.02); }
}

/** Provläget 3D-figurer: störtbombplanet i luften i en flack sväng, så att vingarna och besättningen syns. */
export function stortbombplanIFlykt(fig) {
  const p = new THREE.Group(); p.position.y = 0.42; p.rotation.set(0.16, 0.5, -0.22, 'YXZ'); fig.add(p);
  stortbombplan(p);
}
