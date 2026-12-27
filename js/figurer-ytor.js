// Ytor till 3D-figurerna (#4904), så att de inte ser ut som leksaker: betong med paneler, fönster och slitage, mjuk skugga mot marken och rök med
// ojämna kanter. Allt ritas i en canvas en gång per figur, och samma tal ger samma yta varje gång. Texturen tas bort när ytans geometri gör det.
import { THREE } from './globe.js';

/** Jämna slumptal ur ett frö. */
export function slumpfro(fro) { let s = fro * 9301 + 49297; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }

export function yta(w, h, rita, fro = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  rita(c.getContext('2d'), w, h, slumpfro(fro));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
/** En yta i figuren med egen textur. */
export function malad(fig, geo, textur, x = 0, y = 0, z = 0, extra = {}) {
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: textur, emissive: 0xffffff, emissiveMap: textur, emissiveIntensity: 0.16, ...extra }));
  m.position.set(x, y, z); geo.addEventListener('dispose', () => textur.dispose()); fig.add(m);
  return m;
}
const flack = (g, w, h, r, n, farg, storst) => { for (let i = 0; i < n; i++) { g.fillStyle = farg(r); const s = r() * storst; g.fillRect(r() * w, r() * h, s, s * (0.4 + r())); } };
const grav = (v, a = 1) => `rgba(${v},${v - 3},${v - 10},${a})`;

/** Betongfasad: paneler med fogar, rinnmärken, band av fönster (andelar av höjden) och mörkare nederst. ton: 0-255. */
export function fasad(b, h, { ton = 188, fonster = [], delar = Math.round(b * 26), rader = Math.max(2, Math.round(h * 22)), fro = 3 } = {}) {
  const W = Math.min(1024, Math.max(64, Math.round(b * 560))), H = Math.min(512, Math.max(48, Math.round(h * 560)));
  return yta(W, H, (g, w, hh, r) => {
    g.fillStyle = grav(ton); g.fillRect(0, 0, w, hh);
    for (let i = 0; i < delar; i++) for (let j = 0; j < rader; j++) { g.fillStyle = grav(Math.round(ton + (r() - 0.5) * 26), 0.7); g.fillRect(i * w / delar, j * hh / rader, w / delar, hh / rader); }
    for (let i = 0; i < w / 5; i++) { const x = r() * w, y = r() * hh * 0.6; g.fillStyle = `rgba(70,64,54,${0.03 + 0.09 * r()})`; g.fillRect(x, y, 1 + r() * 2.5, hh * (0.1 + 0.4 * r())); } // rinnmärken
    g.strokeStyle = 'rgba(60,56,48,0.28)'; g.lineWidth = 1;
    for (let i = 1; i < delar; i++) { g.beginPath(); g.moveTo(i * w / delar, 0); g.lineTo(i * w / delar, hh); g.stroke(); }
    for (let j = 1; j < rader; j++) { g.beginPath(); g.moveTo(0, j * hh / rader); g.lineTo(w, j * hh / rader); g.stroke(); }
    for (const [y, hojd] of fonster) {
      const n = Math.max(3, Math.round(w / 15)), y0 = (1 - y) * hh, dh = hojd * hh;
      g.fillStyle = 'rgba(96,92,82,0.9)'; g.fillRect(w * 0.02, y0 - 1, w * 0.96, dh + 2);
      for (let i = 0; i < n; i++) { const v = 34 + r() * 34; g.fillStyle = `rgb(${v},${v + 6},${v + 10})`; g.fillRect(w * 0.02 + (i + 0.08) * w * 0.96 / n, y0, w * 0.96 / n * 0.84, dh); }
    }
    const sk = g.createLinearGradient(0, 0, 0, hh); sk.addColorStop(0, 'rgba(30,28,24,0.2)'); sk.addColorStop(0.06, 'rgba(30,28,24,0)'); sk.addColorStop(0.72, 'rgba(30,28,24,0)'); sk.addColorStop(1, 'rgba(30,28,24,0.42)'); g.fillStyle = sk; g.fillRect(0, 0, w, hh);
  }, fro);
}
/** Tak av papp: mörkt, fläckigt, med skarvar och en ljusare kant. */
export function takyta(b, d, { ton = 84, fro = 5 } = {}) {
  return yta(Math.min(1024, Math.max(64, Math.round(b * 420))), Math.min(1024, Math.max(64, Math.round(d * 420))), (g, w, h, r) => {
    g.fillStyle = grav(ton); g.fillRect(0, 0, w, h);
    flack(g, w, h, r, w * h / 160, q => grav(Math.round(ton + (q() - 0.5) * 34), 0.35), 14);
    g.strokeStyle = 'rgba(28,26,23,0.4)'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.strokeStyle = grav(ton + 58); g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
  }, fro);
}
/** Ett hus med fasader och tak, utan botten. (x, y, z) är mitten av golvet. */
export function hus(fig, b, h, d, x, y, z, val = {}) {
  const fram = new THREE.PlaneGeometry(b, h), sida = new THREE.PlaneGeometry(d, h), A = fasad(b, h, val), B = fasad(d, h, { ...val, delar: undefined, rader: val.rader, fro: (val.fro ?? 3) + 1 });
  malad(fig, fram, A, x, y + h / 2, z + d / 2); malad(fig, fram.clone(), A, x, y + h / 2, z - d / 2).rotation.y = Math.PI;
  malad(fig, sida, B, x + b / 2, y + h / 2, z).rotation.y = Math.PI / 2; malad(fig, sida.clone(), B, x - b / 2, y + h / 2, z).rotation.y = -Math.PI / 2;
  if (!val.utanTak) malad(fig, new THREE.PlaneGeometry(b, d), takyta(b, d, { ton: val.tak, fro: val.fro }), x, y + h, z).rotation.x = -Math.PI / 2;
}
/** Mjuk skugga och trampad mark som tonar ut, i stället för en platta under figuren. */
export function markskugga(fig, b, d, { mark = null, styrka = 0.55, x = 0, z = 0 } = {}) {
  const t = yta(256, 256, (g, w, h, r) => {
    const rund = (farg, a, i) => { const s = g.createRadialGradient(w / 2, h / 2, w * i, w / 2, h / 2, w / 2); s.addColorStop(0, `rgba(${farg},${a})`); s.addColorStop(1, `rgba(${farg},0)`); g.fillStyle = s; g.fillRect(0, 0, w, h); };
    if (mark) { rund(mark, 0.85, 0.24); g.globalCompositeOperation = 'source-atop'; flack(g, w, h, r, 900, q => `rgba(${q() > 0.5 ? '70,62,50' : '190,178,152'},0.16)`, 9); g.globalCompositeOperation = 'source-over'; }
    rund('24,20,15', styrka, 0.2);
  }, 11);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, z); m.geometry.addEventListener('dispose', () => t.dispose()); fig.add(m);
  return m;
}
/** Texturen till ett rökmoln: många mjuka fläckar i en ojämn klunga, ljusare upptill. Används av sprites, som alltid vänder sig mot kameran. */
export const rokyta = (fro = 1) => yta(128, 128, (g, w, h, r) => {
  for (let i = 0; i < 46; i++) {
    const v = r() * Math.PI * 2, u = Math.sqrt(r()) * 0.27 * w, x = w / 2 + Math.cos(v) * u, y = h / 2 + Math.sin(v) * u, s = w * (0.08 + 0.14 * r()), l = Math.round(150 + 90 * (1 - y / h) + 30 * (r() - 0.5));
    const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgba(${l},${l},${l},0.34)`); q.addColorStop(1, `rgba(${l},${l},${l},0)`); g.fillStyle = q; g.fillRect(0, 0, w, h);
  }
}, fro);
/** Mjukt sken från mitten och ut. */
export const skenyta = () => yta(128, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,0.62)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
/** En sprite med texturen; färg, storlek och genomskinlighet sätts av den som ritar. */
export function moln(fig, textur, ordning = 5, extra = {}) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur, transparent: true, opacity: 0, depthWrite: false, ...extra })); s.renderOrder = ordning; fig.add(s); return s; }
