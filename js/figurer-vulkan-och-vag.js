// Provlägena 3D-figurer och Animationer (#4904): vulkaner som får utbrott. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0,
// bredden ungefär 1. Illustrationer, inga rekonstruktioner och inte skalenliga. Vad varje form bygger på och vad som är tillagt står i
// docs/beslut/2026-12-25-figurer-vulkaner-4904.md. Inga människor, inget som blinkar.
// Varje form ställer in fig.userData.rorelse(utbrott, efter, ms): utbrott 0–1 är hur långt askmolnet har stigit, efter 0–1 hur mycket av vulkanen
// som har rasat, och ms driver molnets lugna vridning. Allt är en ren funktion av talen. Som stilla figur står den mitt i utbrottet.
import { THREE } from './globe.js';
import { blanda, brus3, kl, mark, mix, mjuk, moln, vulkan } from './figurer-terrang.js';

/** Händelsens figur (fältet figure) och formen som visas i dess animation (js/animationer/figur.js). Askan vid Don står som jordlager på sin plats, men animationen börjar vid vulkanen. */
export const RORLIGA = new Set(['eruption-krakatoa', 'eruption-thera', 'eruption-tambora', 'eruption-hunga-tonga']);

export function vulkanOchVag() {
  const SKOG = 0x626a50, TORR = 0x857a5c, BERG = 0x6f6152, ASKA = 0x4b443e, GRAASKA = 0x9b958b, GLOD = 0xa85a34, KLIPPA = 0x8d7963;
  const klar = (fig, rorelse) => { fig.userData.rorelse = rorelse; rorelse(1, 0, 0); };
  /** Bergets färger: skog nederst, sedan berg och aska mot toppen. */
  const bergton = (c, x, z, y, { skog = 0.1, topp = 0.4, lag = SKOG, hog = ASKA } = {}) => { const b = brus3(x * 9 + 3, z * 9, 1) - 0.5; return blanda(c, lag, [TORR, mjuk(skog * 0.4, skog, y + b * 0.14)], [BERG, mjuk(skog, skog + 0.12, y + b * 0.16)], [hog, mjuk(topp * 0.5, topp, y + b * 0.18)], [0x2f2a26, 0.5 * kl(0.5 - brus3(x * 22, z * 22, 5))]); };
  const pelare = (r, y0, topp, bredd, tjock = 0.27) => [[r, y0], [r * 1.7, mix(y0, topp, 0.3)], [r * 2.4, mix(y0, topp, 0.6)], [r * 3.6, topp - tjock * 0.78], [bredd * 0.8, topp - tjock * 0.42], [bredd, topp - tjock * 0.05], [bredd * 0.72, topp + tjock * 0.38], [bredd * 0.3, topp + tjock * 0.58], [0.001, topp + tjock * 0.62]];
  const MORKT = { ljus: 0x8b837a, mork: 0x3b3632 }, GRATT = { ljus: 0xb5aea4, mork: 0x5d5750 }, LJUST = { ljus: 0xbdb7ab, mork: 0x6b655d };

  return {
    // Krakatau 1883: en ö med tre vulkankäglor och svart askmoln. Efteråt är bara den södra tredjedelen kvar, med en brant där resten av kägeln fanns
    'eruption-krakatoa'(fig) {
      const sodra = (x, z) => vulkan(x, z, { x: 0.24, z: 0.02, r: 0.34, h: 0.5, krater: 0.03, djup: 0.03, fro: 3 });
      const land = mark(fig, { lagen: [0, 0.5, 1], hav: true, kant: 0.9, hojd: (x, z, e) => {
        const norra = Math.max(vulkan(x, z, { x: -0.31, z: 0.04, r: 0.24, h: 0.2, krater: 0.03, djup: 0.03, fro: 11 }), vulkan(x, z, { x: -0.06, z: 0, r: 0.29, h: 0.31, krater: 0.05, djup: 0.05, fro: 7 }));
        const brant = mjuk(0.19, 0.25, x + 0.05 * (brus3(z * 9, x * 9, 4) - 0.5) + 0.25 * z * z);
        return mix(Math.max(norra, sodra(x, z)), sodra(x, z) * brant - 0.05 * (1 - brant), e) - 0.012;
      }, ton: (c, x, z, y, e) => { bergton(c, x, z, y, { skog: 0.12, topp: 0.42 }); const b = e * (1 - mjuk(0.26, 0.31, x)); c.lerp(blanda(c.clone(), KLIPPA, [BERG, brus3(y * 30, z * 4, 2)]), b); if (Math.hypot(x + 0.06, z) < 0.04) c.lerp(new THREE.Color(GLOD), 0.8 * (1 - e)); } });
      const rok = moln(fig, { x: -0.06, profil: pelare(0.036, 0.2, 1.08, 0.4), ...MORKT });
      klar(fig, (u, efter, ms) => { land(efter); rok(u, ms, mix(0.2, 0, efter)); });
    },
    // Thera: en ö som en nästan sluten ring runt en lagun, öppen mot norr (bakåt), med en ö i mitten. Efteråt är mittön borta och ringen bruten
    'eruption-thera'(fig) {
      const land = mark(fig, { lagen: [0, 0.5, 1], hav: true, kant: 0.96, r: 0.64, hojd: (x, z, e) => {
        const v = Math.atan2(x, z), d = Math.hypot(x, z) + 0.11 * (brus3(x * 4, z * 4, 8) - 0.5) + 0.03 * (brus3(x * 13, z * 13, 4) - 0.5), ut = d - 0.36;
        const vagg = ut < 0 ? mjuk(-0.045, 0, ut) : (1 - kl(ut / 0.21)) ** 1.2; // brant in mot lagunen, flackt utåt
        const oppen = 1 - mjuk(2.62, 2.9, Math.abs(v)), bruten = 1 - e * (1 - mjuk(0.16, 0.3, Math.abs(v + 1.15))) - e * (1 - mjuk(0.1, 0.2, Math.abs(v + 1.95)));
        const ring = 0.2 * (0.72 + 0.6 * brus3(Math.sin(v) * 3 + 5, Math.cos(v) * 3 + 5, 6)) * vagg * oppen * Math.max(0, bruten) * (1 - 0.22 * brus3(x * 16, z * 16, 3));
        return Math.max(ring, vulkan(x, z, { r: 0.2, h: 0.17, krater: 0.045, djup: 0.03, fro: 5 }) * (1 - 1.2 * e), d < 0.36 ? 0.009 : 0) - 0.012; // lagunen är grund
      }, ton: (c, x, z, y, e) => { const d = Math.hypot(x, z), inre = 1 - mjuk(0.36, 0.4, d); blanda(c, 0x8a805f, [TORR, mjuk(0.04, 0.12, y)], [0x9a8a70, mjuk(0.1, 0.2, y)], [brus3(y * 40, x, z) > 0.5 ? 0x7a4f3c : 0x5a4a40, 0.75 * inre], [ASKA, d < 0.21 ? 0.7 : 0], [GRAASKA, 0.7 * e]); if (d < 0.03) c.lerp(new THREE.Color(GLOD), 0.8 * (1 - e)); } });
      const rok = moln(fig, { profil: pelare(0.036, 0.09, 1.08, 0.4), ...GRATT });
      klar(fig, (u, efter, ms) => { land(efter); rok(u, ms, mix(0.09, 0, efter)); });
    },
    // Tambora 1815: ett högt berg där tre pelare steg och gick ihop. Efteråt är toppen, en tredjedel av höjden, borta
    'eruption-tambora'(fig) {
      const land = mark(fig, { lagen: [0, 0.5, 1], hojd: (x, z, e) => {
        const h = vulkan(x, z, { r: 0.64, h: 0.66, krater: 0.065, djup: 0.03, brant: 1.6, fro: 21 }), d = Math.hypot(x, z);
        const kant = 0.42 * (1 + 0.09 * (brus3(x * 8, z * 8, 9) - 0.5));
        return mix(h, h > kant ? Math.min(kant, mix(0.29, kant, mjuk(0.1, 0.14, d))) : h, e);
      }, ton: (c, x, z, y, e) => { bergton(c, x, z, y, { skog: 0.2, topp: 0.6 }); c.lerp(new THREE.Color(GRAASKA), 0.55 * e * mjuk(0.05, 0.3, y)); if (Math.hypot(x, z) < 0.055) c.lerp(new THREE.Color(GLOD), 0.8 * (1 - e)); } });
      const rok = moln(fig, { profil: pelare(0.03, 0.5, 1.2, 0.42), ...MORKT });
      const sido = [[-0.032, 0.02], [0.032, 0.02]].map(([x, z]) => ({ m: moln(fig, { x, z, bag: Math.sign(x) * 0.055, vind: 0, varv: 40, rader: 40, profil: [[0.022, 0.5], [0.032, 0.68], [0.045, 0.86], [0.04, 1], [0.001, 1.04]], ...MORKT }) }));
      klar(fig, (u, efter, ms) => { land(efter); rok(u, ms, mix(0.5, 0.28, efter)); for (const { m } of sido) m(u * (1 - efter), ms); });
    },
    // Hunga Tonga 2022: två smala öar som en låg vulkankägla hade fogat ihop, och ett moln med två paraplyer på olika höjd. Efteråt är käglan borta och öarna mindre
    'eruption-hunga-tonga'(fig) {
      const o = (x, z, x0, z0, v, l, b, h) => { const dx = x - x0, dz = z - z0, a = (dx * Math.cos(v) + dz * Math.sin(v)) / l, t = (dz * Math.cos(v) - dx * Math.sin(v)) / b + 0.35 * a * a; return h * mjuk(1, 0.45, Math.hypot(a, t) + 0.5 * (brus3(x * 9, z * 9, 2) - 0.5)); };
      const land = mark(fig, { lagen: [0, 0.5, 1], hav: true, kant: 0.96, hojd: (x, z, e) => {
        const k = 1 - 0.32 * e;
        return Math.max(o(x, z, -0.27, -0.12, 1.15, 0.3 * k, 0.11 * k, 0.11), o(x, z, 0.2, -0.22, -0.2, 0.3 * k, 0.1 * k, 0.11), vulkan(x, z, { x: 0, z: 0.03, r: 0.29, h: 0.17, krater: 0.06, djup: 0.07, brant: 1.3, fro: 4 }) * (1 - 1.2 * e) - 0.035 * brus3(x * 11, z * 11, 6)) - 0.012;
      }, ton: (c, x, z, y, e) => { const kon = 1 - mjuk(0.2, 0.28, Math.hypot(x, z - 0.03)); blanda(c, 0x6e6a4c, [KLIPPA, 1 - mjuk(0.02, 0.06, y)], [ASKA, 0.85 * kon * (1 - e)], [GRAASKA, 0.6 * e], [0x2f2a26, 0.5 * kl(0.5 - brus3(x * 22, z * 22, 5))]); } });
      const rok = moln(fig, { z: 0.03, profil: [[0.052, 0.05], [0.085, 0.35], [0.13, 0.5], [0.26, 0.58], [0.32, 0.67], [0.2, 0.77], [0.12, 0.78], [0.15, 0.88], [0.34, 0.96], [0.47, 1.05], [0.34, 1.14], [0.14, 1.18], [0.001, 1.19]], ...LJUST });
      klar(fig, (u, efter, ms) => { land(efter); rok(u, ms, mix(0.05, 0, efter)); });
    },
  };
}
