// KASSERAT PROV (#4966): slås aldrig ihop. ?relief=bas ritar dagens relief i grundkartan, ?relief=3d höjer dessutom klotets yta (överdrivet).
const q = new URLSearchParams(location.search);
export const RELIEF = q.get('relief');                      // null | 'bas' | '3d'
const STYRKA = Number(q.get('styrka') ?? 1);                // reliefens täckning i grundkartan
const HOJD = Number(q.get('hojd') ?? 20);                   // överdrift i 3d
const SEG = Number(q.get('seg') ?? 1024);                   // rutor runt ekvatorn i 3d
let bild = null, idag = null;

export function ritaRelief(ctx, W, H, path, land) {
  if (!bild || !RELIEF || (idag && land !== idag.land && land !== idag.globe.detail?.fineLand)) return; // bara dagens karta
  ctx.save(); ctx.globalAlpha = STYRKA; ctx.drawImage(bild, 0, 0, W, H); ctx.restore();
}
export async function startaRelief(globe, land, THREE) {
  if (!RELIEF) return;
  idag = { globe, land };
  const smal = matchMedia('(max-width: 760px)').matches;
  const im = new Image(); im.src = `images/lager/terrang-2026${smal ? '-2048' : ''}.webp`;
  await im.decode(); bild = im;
  const t0 = performance.now();
  globe.drawBase(globe._land); globe.detail?.reset();
  window.__relief = { ritad: performance.now(), ritMs: performance.now() - t0 };
  if (RELIEF === '3d') await hoj(globe, THREE);
}
async function hoj(globe, THREE) {
  const im = new Image(); im.src = 'images/lager/prov-hojd-1024.png'; await im.decode();
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const px = x.getImageData(0, 0, 1024, 512).data, t0 = performance.now();
  const h = (u, v) => { const a = Math.min(1023.999, Math.max(0, u * 1024 - .5)), b = Math.min(510.999, Math.max(0, v * 512 - .5));
    const i = a | 0, j = b | 0, f = a - i, g = b - j, p = (m, n) => px[4 * (n * 1024 + (m % 1024))];
    return ((p(i, j) * (1 - f) + p(i + 1, j) * f) * (1 - g) + (p(i, j + 1) * (1 - f) + p(i + 1, j + 1) * f) * g) / 255 * 6000 / 6371000 * HOJD; };
  for (const [mesh, r] of [[globe.baseMesh, 1], [globe.overlayMesh, 1.002]]) {
    const geo = new THREE.SphereGeometry(1, SEG, SEG / 2), P = geo.attributes.position, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) { const k = r + h(U.getX(i), 1 - U.getY(i)); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); }
    geo.computeVertexNormals(); mesh.geometry.dispose(); mesh.geometry = geo;
  }
  globe.detail.allowed = () => false; globe.detail.reset(); // det skarpa utsnittet är ett slätt klotstycke och skulle ligga under bergen
  window.__relief.hojMs = performance.now() - t0; window.__relief.punkter = 2 * globe.baseMesh.geometry.attributes.position.count;
  globe.invalidate();
}
