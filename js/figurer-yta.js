// Ytor till 3D-figurerna (#4904, #4906): sten, trä, metall, papper och tegel med struktur, så att figurerna inte ser ut som leksaker.
// Allt ritas i kod. Ytan är en höjdkarta (ljust = högt, mörkt = ristat) som belyses från vänster ovanifrån, som ljuset i js/globe.js,
// så att prägling, ristning och fogar syns som relief. Bilderna sparas per namn och ritas bara en gång.
import { THREE } from './globe.js';

const klara = new Map(), P = 8; // P: brusets period, så att en yta kan upprepas utan skarv
const slump = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const mjuk = t => t * t * (3 - 2 * t);
function brus(x, y, s, p = P) {
  const i = Math.floor(x), j = Math.floor(y), u = mjuk(x - i), v = mjuk(y - j), h = (a, b) => slump(((a % p) + p) % p, ((b % p) + p) % p, s);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}
/** Brus i tre dimensioner, −1 till 1, för ojämna stenar. */
export const brus3 = (x, y, z, s = 0) => brus(x + z * 0.7, y - z * 0.6, s, 97) + brus(z + y * 0.4, x + 5, s + 3, 97) - 1;

/**
 * farg: grundfärgen. rita(ctx, N): höjden, på mellangrå botten. mala(ctx, N): färg ovanpå grundfärgen (bläck, patina). djup: reliefens
 * styrka, korn: ytans grovhet, flack: ojämn färg, adring: ådring längs x (trä). glans: 0 matt, 60 metall.
 */
export function yta(namn, { farg, rita, mala, djup = 1, korn = 0.5, flack = 0.16, adring = 0, glans = 0, N = 256, sidor = THREE.FrontSide }) {
  let bild = klara.get(namn);
  if (!bild) {
    const duk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c.getContext('2d', { willReadFrequently: true }); };
    const h = duk(), f = duk();
    h.fillStyle = '#808080'; h.fillRect(0, 0, N, N); h.lineCap = h.lineJoin = 'round'; rita?.(h, N);
    f.fillStyle = farg; f.fillRect(0, 0, N, N); f.lineCap = f.lineJoin = 'round'; mala?.(f, N);
    const hd = h.getImageData(0, 0, N, N).data, ut = f.getImageData(0, 0, N, N), hojd = new Float32Array(N * N), w = i => (i + N) % N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N * P, v = y / N * P;
      hojd[y * N + x] = (hd[(y * N + x) * 4] - 128) / 128 + korn * 0.16 * (brus(u * 4, v * 4, 1, P * 4) + brus(u * 12, v * 12, 2, P * 12) - 1)
        + adring * 0.3 * (brus(u, v * 10, 5, P * 10) - 0.5);
    }
    const at = (x, y) => hojd[w(y) * N + w(x)];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4, u = x / N * P, v = y / N * P;
      const lut = (at(x + 1, y) - at(x - 1, y) + at(x, y + 1) - at(x, y - 1)) + 0.5 * (at(x + 2, y) - at(x - 2, y) + at(x, y + 2) - at(x, y - 2));
      const ljus = Math.max(0.3, Math.min(1.7, 1 + djup * 0.42 * lut + djup * 0.24 * Math.min(0, at(x, y)) + flack * 0.7 * (0.8 * brus(u, v, 7) + 0.7 * brus(u * 3, v * 3, 8, P * 3) + 0.5 * brus(u * 9, v * 9, 9, P * 9) - 1)));
      for (let k = 0; k < 3; k++) ut.data[i + k] = Math.min(255, ut.data[i + k] * ljus);
    }
    f.putImageData(ut, 0, 0);
    bild = new THREE.CanvasTexture(f.canvas);
    bild.colorSpace = THREE.SRGBColorSpace; bild.wrapS = bild.wrapT = THREE.RepeatWrapping; bild.anisotropy = 4;
    klara.set(namn, bild);
  }
  return new THREE.MeshPhongMaterial({ map: bild, shininess: glans, specular: glans ? 0x6a6358 : 0x000000, side: sidor });
}

/** Rader av murblock eller tegel som fogar, till rita. */
export const mur = (rader, block) => (c, N) => {
  c.strokeStyle = '#303030'; c.lineWidth = Math.max(1, N / 170);
  for (let r = 0; r < rader; r++) {
    const y = r * N / rader; c.beginPath(); c.moveTo(0, y); c.lineTo(N, y);
    for (let b = 0; b < block; b++) { const x = (b + (r % 2) / 2) * N / block; c.moveTo(x, y); c.lineTo(x, y + N / rader); }
    c.stroke();
  }
};
/** Takpannor som lodräta ribbor med tvärfogar, till rita. */
export const pannor = (n = 16, rader = 6) => (c, N) => {
  for (let i = 0; i < n; i++) { const g = c.createLinearGradient(i * N / n, 0, (i + 1) * N / n, 0); g.addColorStop(0, '#585858'); g.addColorStop(0.5, '#b4b4b4'); g.addColorStop(1, '#585858'); c.fillStyle = g; c.fillRect(i * N / n, 0, N / n + 1, N); }
  c.strokeStyle = 'rgba(40,40,40,.6)'; c.lineWidth = N / 200; for (let r = 0; r < rader; r++) { c.beginPath(); c.moveTo(0, r * N / rader); c.lineTo(N, r * N / rader); c.stroke(); }
};
