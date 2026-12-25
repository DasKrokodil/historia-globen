// Provlägena 3D-figurer och Animationer (#4904): vulkaner som får utbrott. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0,
// bredden ungefär 1. Illustrationer, inga rekonstruktioner och inte skalenliga. Vad varje form bygger på och vad som är tillagt står i
// docs/beslut/2026-12-25-figurer-vulkaner-4904.md. Inga människor, inget som blinkar.
// Varje form ställer in fig.userData.rorelse(utbrott, efter, ms): utbrott 0–1 är hur långt askmolnet har stigit, efter 0–1 hur mycket av vulkanen
// som har rasat, och ms driver molnets lugna vridning. Allt är en ren funktion av talen. Som stilla figur står den mitt i utbrottet.
import { THREE } from './globe.js';
import { blanda, brus3, kl, mark, mix, mjuk, moln, vulkan } from './figurer-terrang.js';

/** Händelsens figur (fältet figure) och formen som visas i dess animation (js/animationer/figur.js). Askan vid Don står som jordlager på sin plats, men animationen börjar vid vulkanen. */
export const RORLIGA = new Map([...['krakatoa', 'thera', 'tambora', 'hunga-tonga', 'vesuvius', 'samalas', 'pinatubo'].map(n => [`eruption-${n}`, `eruption-${n}`]), ['ash-layer', 'eruption-campi-flegrei']]);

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
    // Vesuvius 79: ett brett berg med en öppen kaldera i toppen (hur det såg ut före är osäkert), och ett moln som en pinje: en hög stam som grenar ut sig. Sedan rasar delar av molnet nedför sidorna
    'eruption-vesuvius'(fig) {
      const berg = (x, z) => { const d = Math.hypot(x, z), h = vulkan(x, z, { r: 0.64, h: 0.6, krater: 0.001, djup: 0, brant: 1.55, fro: 31 }), v = Math.abs(Math.atan2(x, -z)), kant = 0.29 + 0.1 * (1 - mjuk(0.9, 1.7, v)) + 0.03 * (brus3(x * 12, z * 12, 4) - 0.5); return h > kant ? mix(0.24, kant, mjuk(0.13, 0.19, d)) : h; }; // kalderans högre kant i norr
      const land = mark(fig, { hojd: berg, ton: (c, x, z, y) => { bergton(c, x, z, y, { skog: 0.18, topp: 0.55 }); if (Math.hypot(x, z) < 0.05) c.lerp(new THREE.Color(GLOD), 0.8); } });
      const strom = mark(fig, { kant: 0.96, hojd: (x, z, e, m) => berg(x, z) + 0.012 + 0.05 * Math.sqrt(Math.abs(2 * brus3(x * 11, z * 11, m) - 1)), ton: (c, x, z, y, e, m) => { const d = Math.hypot(x, z), front = 0.13 + 0.42 * e * (0.7 + 0.6 * brus3(x / (d + 0.01) * 2 + 4, z / (d + 0.01) * 2 + 4, 6)); blanda(c, 0x6b645c, [0xb0a89c, 1.6 * Math.sqrt(Math.abs(2 * brus3(x * 11, z * 11, m) - 1)) - 0.2]); return 0.95 * mjuk(0, 0.15, e) * (1 - mjuk(front - 0.05, front, d)); } });
      const rok = moln(fig, { profil: [[0.04, 0.22], [0.05, 0.5], [0.065, 0.78], [0.13, 0.92], [0.27, 1.0], [0.38, 1.1], [0.42, 1.2], [0.3, 1.31], [0.12, 1.36], [0.001, 1.37]], ...GRATT });
      fig.userData.efterVid = 2775; // det första raset kom kl. 18.45, knappt sex timmar in (data/animationer/vesuvius-79.json)
      klar(fig, (u, efter, ms) => { land(); strom(efter, efter ? Math.round(ms / 100) * 0.02 : 0); rok(u, ms, 0.22); });
    },
    // Samalas 1257: det högre av två berg intill varandra. Efteråt är Samalas borta, med en vid kaldera i stället, och Rinjani står kvar i öster
    'eruption-samalas'(fig) {
      const land = mark(fig, { lagen: [0, 0.5, 1], hojd: (x, z, e) => {
        const samalas = vulkan(x, z, { x: -0.13, r: 0.5, h: 0.72, krater: 0.05, djup: 0.03, brant: 1.7, fro: 41 }), rinjani = vulkan(x, z, { x: 0.27, z: 0.02, r: 0.36, h: 0.56, krater: 0.03, djup: 0.02, fro: 12 }), d = Math.hypot(x + 0.13, (z - 0.01) * 1.15), kant = 0.27 + 0.05 * (brus3(x * 8, z * 8, 9) - 0.5);
        return Math.max(mix(samalas, samalas > kant ? mix(0.1, kant, mjuk(0.17, 0.215, d)) : samalas, e), rinjani * mix(1, mjuk(0.17, 0.23, d), e));
      }, ton: (c, x, z, y, e) => { bergton(c, x, z, y, { skog: 0.2, topp: 0.6 }); const d = Math.hypot(x + 0.13, z); c.lerp(new THREE.Color(GRAASKA), 0.6 * e * mjuk(0.02, 0.2, y + 0.1 * (0.3 - d))); if (d < 0.045) c.lerp(new THREE.Color(GLOD), 0.8 * (1 - e)); } });
      const rok = moln(fig, { x: -0.13, profil: pelare(0.036, 0.5, 1.24, 0.42), ...LJUST });
      klar(fig, (u, efter, ms) => { land(efter); rok(u, ms, mix(0.5, 0.09, efter)); });
    },
    // Pinatubo 1991: ett grönt berg vars topp rasar ihop till en kaldera medan heta strömmar fyller dalarna med aska, så att sidorna blir grå
    'eruption-pinatubo'(fig) {
      const fore = (x, z) => vulkan(x, z, { r: 0.64, h: 0.55, krater: 0.065, djup: 0.04, brant: 1.45, fro: 52, ravin: 0.32 });
      const land = mark(fig, { lagen: [0, 0.5, 1], hojd: (x, z, e) => { const h = fore(x, z), jamn = vulkan(x, z, { r: 0.64, h: 0.5, krater: 0.001, djup: 0, brant: 1.5, fro: 52, ravin: 0.06 }), kant = 0.33 + 0.04 * (brus3(x * 8, z * 8, 3) - 0.5), fyllt = Math.max(h, jamn * 0.88); return mix(h, fyllt > kant ? mix(0.2, kant, mjuk(0.1, 0.15, Math.hypot(x, z))) : fyllt, e); },
        ton: (c, x, z, y, e) => { bergton(c, x, z, y, { skog: 0.34, topp: 0.8 }); const d = Math.hypot(x, z), dal = mjuk(0.02, -0.03, fore(x, z) - 0.85 * vulkan(x, z, { r: 0.64, h: 0.5, krater: 0.001, djup: 0, brant: 1.5, fro: 52, ravin: 0 })); c.lerp(new THREE.Color(0xaaa49a), 0.92 * mjuk(d - 0.12, d + 0.02, e * 0.75) * mix(0.72, 1, dal)); } });
      const rok = moln(fig, { profil: pelare(0.05, 0.38, 1.12, 0.48, 0.3), ...LJUST });
      klar(fig, (u, efter, ms) => { land(efter); rok(u, ms, mix(0.38, 0.19, efter)); });
    },
    // Campi Flegrei för cirka 40 000 år sedan: vi har ingen källa för hur området såg ut före, så marken är låg och jämn. Efteråt har den sjunkit till en vid, avlång kaldera
    'eruption-campi-flegrei'(fig) {
      const land = mark(fig, { lagen: [0, 0.5, 1], hojd: (x, z, e) => { const b = brus3(x * 5 + 7, z * 5, 6), d = Math.hypot(x / 0.4, z / 0.31) + 0.16 * (brus3(x * 7, z * 7, 1) - 0.5), ut = 1 - mjuk(0.36, 0.6, Math.hypot(x, z)); return (0.1 + 0.07 * b) * ut * mix(1, mix(0.18, 1.1, mjuk(0.84, 1.02, d)), e); },
        ton: (c, x, z, y, e) => { const d = Math.hypot(x / 0.4, z / 0.31); bergton(c, x, z, y, { skog: 0.2, topp: 0.6 }); c.lerp(new THREE.Color(GRAASKA), 0.85 * e * (1 - mjuk(0.9, 1.6, d))); if (Math.hypot(x, z) < 0.05) c.lerp(new THREE.Color(GLOD), 0.6 * (1 - e)); } });
      const rok = moln(fig, { profil: pelare(0.07, 0.12, 1.08, 0.5, 0.3), ...GRATT });
      klar(fig, (u, efter, ms) => { land(efter); rok(u, ms, mix(0.12, 0.01, efter)); });
    },
    // Askan vid Don: jordlager i en utgrävd vägg, med vulkanaskan som ett ljust lager och bitar av slagen sten under det. Står stilla
    'ash-layer'(fig) {
      const NX = 90, NY = 60, geo = new THREE.PlaneGeometry(1.1, 0.72, NX, NY), p = geo.attributes.position, col = new Float32Array(p.count * 4), c = new THREE.Color(), LAGER = [[0.24, 0x5a4a39], [0.34, 0x6d5a45], [0.43, 0xcfc9bb], [0.58, 0x7a6750], [0.67, 0x4a3d30], [1, 0x66704c]];
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i) + 0.36, d = y + 0.05 * (brus3(x * 3, 1, 1) - 0.5) + 0.018 * (brus3(x * 14, y * 14, 2) - 0.5), lag = LAGER.find(l => d < l[0]) ?? LAGER.at(-1), b = brus3(x * 26, y * 34, 4), ov = 0.7 - 0.05 * brus3(x * 6, 3, 3);
        blanda(c, lag[1], [0x2f261d, 0.55 * kl(0.55 - b)], [0xe6dfd0, 0.35 * kl(b - 0.55)]); col.set([c.r, c.g, c.b, 1 - mjuk(0.4, 0.53, Math.abs(x) + 0.12 * (brus3(y * 7, x * 3, 8) - 0.5))], i * 4);
        p.setXYZ(i, x, Math.min(y, ov), 0.09 * (brus3(x * 7, y * 7, 5) - 0.5) + 0.05 * (b - 0.5) - 0.16 * y);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.computeVertexNormals();
      fig.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide })));
      for (const [x, y, v] of [[-0.26, 0.2, 0.4], [-0.02, 0.13, -0.5], [0.24, 0.22, 1.1], [0.1, 0.27, 2]]) { const g = new THREE.IcosahedronGeometry(0.034, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = 0.75 + 0.5 * brus3(q.getX(i) * 60 + x * 40, q.getY(i) * 60, 3); q.setXYZ(i, q.getX(i) * k * 0.7, q.getY(i) * k * 1.45, q.getZ(i) * 0.35); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x8f8a80, flatShading: true })); m.position.set(x, y, 0.045 - 0.16 * y); m.rotation.z = v; fig.add(m); }
    },
  };
}
