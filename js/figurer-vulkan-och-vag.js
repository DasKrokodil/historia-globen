// Provlägena 3D-figurer och Animationer (#4904): vulkaner som får utbrott. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0,
// bredden ungefär 1. Illustrationer, inga rekonstruktioner och inte skalenliga. Vad varje form bygger på och vad som är tillagt står i
// docs/beslut/2026-12-25-figurer-vulkaner-4904.md. Inga människor, inget som blinkar.
// Varje form ställer in fig.userData.rorelse(utbrott, efter, ms): utbrott 0–1 är hur långt askmolnet har stigit, efter 0–1 hur mycket av vulkanen
// som har rasat, och ms driver molnets lugna vridning. Allt är en ren funktion av talen. Som stilla figur står den mitt i utbrottet.
import { THREE } from './globe.js';
import { blanda, brus, brus3, del, kl, mark, mix, mjuk, moln, rutnat, skal, snitt, vatten, vulkan, yta } from './figurer-terrang.js';

/** Händelsens figur (fältet figure) och formen som visas i dess animation (js/animationer/figur.js). Askan vid Don står som jordlager på sin plats, men animationen börjar vid vulkanen. */
export const RORLIGA = new Map([...['krakatoa', 'thera', 'tambora', 'hunga-tonga', 'vesuvius', 'samalas', 'pinatubo'].map(n => [`eruption-${n}`, `eruption-${n}`]), ['ash-layer', 'eruption-campi-flegrei'],
  ...['quake-subsidence', 'tsunami-seabed', 'tsunami-seawall', 'undersea-slide', 'ruined-church', 'ghost-forest', 'ship-on-roof'].map(n => [n, n])]);

export function vulkanOchVag() {
  const SKOG = 0x626a50, TORR = 0x857a5c, BERG = 0x6f6152, ASKA = 0x4b443e, GRAASKA = 0x9b958b, GLOD = 0xa85a34, KLIPPA = 0x8d7963;
  const klar = (fig, rorelse) => { fig.userData.rorelse = rorelse; rorelse(1, 0, 0); };
  /** Bergets färger: skog nederst, sedan berg och aska mot toppen. */
  const bergton = (c, x, z, y, { skog = 0.1, topp = 0.4, lag = SKOG, hog = ASKA } = {}) => { const b = brus3(x * 9 + 3, z * 9, 1) - 0.5; return blanda(c, lag, [TORR, mjuk(skog * 0.4, skog, y + b * 0.14)], [BERG, mjuk(skog, skog + 0.12, y + b * 0.16)], [hog, mjuk(topp * 0.5, topp, y + b * 0.18)], [0x2f2a26, 0.5 * kl(0.5 - brus3(x * 22, z * 22, 5))]); };
  const pelare = (r, y0, topp, bredd, tjock = 0.27) => [[r, y0], [r * 1.7, mix(y0, topp, 0.3)], [r * 2.4, mix(y0, topp, 0.6)], [r * 3.6, topp - tjock * 0.78], [bredd * 0.8, topp - tjock * 0.42], [bredd, topp - tjock * 0.05], [bredd * 0.72, topp + tjock * 0.38], [bredd * 0.3, topp + tjock * 0.58], [0.001, topp + tjock * 0.62]];
  const MORKT = { ljus: 0x8b837a, mork: 0x3b3632 }, GRATT = { ljus: 0xb5aea4, mork: 0x5d5750 }, LJUST = { ljus: 0xbdb7ab, mork: 0x6b655d };

  const topp = (x, mitt, bredd) => Math.exp(-(((x - mitt) / bredd) ** 2));
  /** Ett träd. Barrträd har grenvarv som hänger, rund = lövträd. dor = kronan faller och en grå stam med grenstumpar blir kvar. */
  function trad(fig, x, z, h, { bred = 0.3, rund = false, dor = false, fro = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = fro; fig.add(g);
    const stam = del(g, skal(8, 6, (s, t) => { const a = t * Math.PI * 2, r = h * 0.03 * (1 - 0.85 * s) * (1 + 0.5 * mjuk(0.12, 0, s)); return [Math.sin(a) * r + 0.012 * h * Math.sin(s * 5 + fro), s * h * (rund ? 0.6 : 0.97), Math.cos(a) * r]; }), yta(0x6a5544, { grov: 40 }));
    const krona = del(g, skal(rund ? 16 : 26, rund ? 18 : 14, (s, t) => { const a = t * Math.PI * 2, b = brus3(Math.sin(a) * 2.2 + fro, Math.cos(a) * 2.2 + 9, s * (rund ? 4 : 6)), varv = 1 - ((s * 7) % 1); const r = rund ? h * bred * Math.sin(Math.PI * Math.min(0.999, s * 0.97 + 0.03)) ** 0.7 * (0.35 + 1.25 * b) : h * bred * 0.62 * (1 - s) ** 0.85 * (0.5 + 0.5 * varv) * (0.55 + 0.9 * b); return [Math.sin(a) * r, h * (rund ? 0.12 + 0.88 * s : 0.16 + 0.86 * s) - (rund ? 0 : r * 0.35), Math.cos(a) * r]; }), yta(rund ? 0x5a6347 : 0x3e4f38, { grov: 60 }));
    if (!dor) return g;
    const stump = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, y = h * (0.35 + 0.06 * i), l = h * (0.11 - 0.008 * i); const m = del(g, new THREE.CylinderGeometry(0.0012, 0.003, l, 4), stam.material, Math.sin(a) * l * 0.45, y, Math.cos(a) * l * 0.45); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a), 0.25, Math.cos(a)).normalize()); return m; });
    const bark = new THREE.Color(0x6a5544), gra = new THREE.Color(0xb9b3a8), gron = krona.material.color.clone(), brun = new THREE.Color(0x7d6a4c);
    g.userData.do = d => { stam.material.color.copy(bark).lerp(gra, d); krona.material.color.copy(gron).lerp(brun, kl(d * 1.6)); krona.visible = d < 0.97; krona.scale.set(1 - 0.8 * d, 1, 1 - 0.8 * d); for (const m of stump) m.visible = d > 0.3; };
    return g;
  }
  const DUNKEL = new THREE.MeshLambertMaterial({ color: 0x35302b });
  /** Ett trähus i en våning med sadeltak, takutsprång och fönster. */
  function hus(fig, x, y, z, vrid, { b = 0.11, d = 0.08, h = 0.05, nock = 0.036, vagg = 0x97866c, tak = 0x64534c, skorsten = true } = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = vrid; fig.add(g);
    const gavel = new THREE.Shape([[-d / 2, -0.03], [d / 2, -0.03], [d / 2, h], [0, h + nock], [-d / 2, h]].map(([a, c]) => new THREE.Vector2(a, c)));
    del(g, new THREE.ExtrudeGeometry(gavel, { depth: b, bevelEnabled: false }), yta(vagg, { skift: 0.009, grov: 40 }), -b / 2, 0, 0).rotation.y = Math.PI / 2;
    const fall = nock / (d / 2), ut = d / 2 + 0.014; del(g, skal(1, 2, (s, t) => [(s - 0.5) * (b + 0.024), h + nock + 0.004 - Math.abs(2 * t - 1) * ut * fall, (2 * t - 1) * ut]), yta(tak, { grov: 50 }));
    if (skorsten) del(g, new THREE.BoxGeometry(0.011, 0.032, 0.011), yta(0x7d5a49), b * 0.25, h + nock, 0.01);
    for (let k = 0, n = Math.round(b / 0.032); k < n; k++) for (const s of [-1, 1]) { const dorr = k === n >> 1; del(g, new THREE.BoxGeometry(0.013, dorr ? 0.033 : 0.017, 0.003), DUNKEL, (k + 0.5) / n * b - b / 2, dorr ? 0.017 : h * 0.62, s * (d / 2 + 0.001)); }
    return g;
  }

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
    // Valdivia 1960: marken sjönk vid jordbävningen, och låga områden vid floden blev våtmark. Husen står kvar, i vatten
    'quake-subsidence'(fig) {
      const alv = (x, z) => x - 0.12 * Math.sin(z * 5) - 0.02, land = new THREE.Group(), NER = 0.052; fig.add(land);
      const h = (x, z) => { const d = Math.abs(alv(x, z)); return 0.115 + 0.018 * (brus3(x * 6, z * 6, 2) - 0.5) + 0.16 * mjuk(0.3, 0.6, x) - 0.1 * (1 - mjuk(0.05, 0.12, d)); };
      const jord = mark(fig, { lagen: [0, 1], kant: 0.55, hojd: (x, z, n) => h(x, z) - NER * n, ton: (c, x, z, y, n) => { const b = brus3(x * 12, z * 12, 7), d = Math.abs(alv(x, z)); blanda(c, 0x737757, [0x8b8459, 1.4 * (b - 0.35)], [0x6d5b45, 1 - mjuk(0.05, 0.1, d)], [0x5f654e, 0.7 * n * (1 - mjuk(0.2, 0.4, x))]); } });
      const alla = [hus(land, -0.33, 0, 0.1, 0.5), hus(land, -0.24, 0, -0.15, -0.3, { b: 0.15, d: 0.09, h: 0.055, vagg: 0x857a66 }), hus(land, -0.13, 0, 0.27, 0.9, { b: 0.08, d: 0.065, h: 0.042, skorsten: false }), hus(land, -0.38, 0, -0.03, 0.2, { b: 0.07, d: 0.06, h: 0.038, vagg: 0x7f6f5a, skorsten: false }), hus(land, 0.4, 0, -0.02, 0.2)];
      alla.forEach(o => { o.userData.y = h(o.position.x, o.position.z); });
      for (const [x, z, k] of [[-0.45, -0.1, 0.8], [-0.4, -0.19, 0.6], [-0.22, 0.03, 0.55], [0.28, 0.23, 0.9], [0.35, 0.21, 0.65], [0.39, 0.15, 0.8], [0.25, -0.27, 0.85], [0.31, -0.23, 0.6], [0.47, 0.06, 0.7]]) { const t = trad(land, x, z, 0.17 * k, { bred: 0.42, rund: true, fro: x * 40 }); t.userData.y = h(x, z); alla.push(t); }
      const v = vatten(fig, { yta: (x, z, n, t) => 0.072 + 0.0025 * Math.sin(x * 26 + t) * Math.sin(z * 19 - t), botten: (x, z, n) => h(x, z) - NER * n });
      klar(fig, (u, efter, ms) => { const n = mjuk(0.15, 0.85, u); jord(n); alla.forEach(o => { o.position.y = o.userData.y - NER * n; }); v(n, Math.round(ms / 70) * 0.08); });
    },
    // Indiska oceanen 2004: havsbottnen reser sig vid förkastningen, vattnet ovanför lyfts och två vågor går åt var sitt håll. Havsytan är genomskinlig
    'tsunami-seabed'(fig) {
      const FOG = -0.12, golv = (x, l) => 0.15 + 0.012 * brus3(x * 8, 3) + (0.03 + 0.1 * l) * mjuk(FOG, FOG + 0.06, x) * (1 - 0.35 * mjuk(0.1, 0.55, x)) - 0.035 * topp(x, FOG - 0.02, 0.05);
      const rita = snitt(fig, { botten: (x, l) => golv(x, l), yta: (x, z, l, u, e, t) => { const bort = 0.62 * kl((u - 0.3) / 0.7) + 0.4 * e, a = 0.13 * mjuk(0.05, 0.3, u) * (1 - e) / (1 + topp(bort, 0, 0.1)), q = x - 0.03 + 0.2 * z * z; return 0.42 + a * (1 - mjuk(0.34, 0.5, Math.abs(x))) * (topp(q, -bort, 0.1) + topp(q, bort, 0.1)) + 0.004 * Math.sin(x * 26 + t) * Math.sin(z * 21 - t); },
        berg: (c, x, y, djup, l) => { // plattan som glider in under, och kilen ovanför som reser sig
          const under = 0.135 - 0.2 * Math.max(0, x - FOG) - y, b = brus3(x * 20, y * 40, 2), lag = brus(3, (djup + 0.02 * brus3(x * 5, 2)) * 60, 1);
          if (under > 0) blanda(c, 0x57524c, [0x3f3b37, 1.4 * (b - 0.35)], [0x7c7568, x < FOG ? 1 - mjuk(0.01, 0.03, djup) : 0]); else blanda(c, 0x9a8a6b, [0x77684f, lag], [0xb3a486, 1 - mjuk(0.004, 0.02, djup)]);
          if (x > FOG) c.lerp(new THREE.Color(0x2b2622), 0.85 * topp(under, 0, 0.006));
        } });
      klar(fig, (u, efter, ms) => rita(mjuk(0.05, 0.35, u), u, efter, Math.round(ms / 70) * 0.09));
    },
    // Tōhoku 2011: vågen går över en havsmur. En förenklad mur och tomma hus, inte en bestämd plats
    'tsunami-seawall'(fig) {
      const strand = (x, z) => -0.02 + 0.16 * mjuk(-0.34, 0.1, x + 0.03 * Math.sin(z * 6)) + 0.012 * brus3(x * 9, z * 9, 2) + 0.1 * mjuk(0.38, 0.6, x);
      const mur = (x, z) => 0.31 * (1 - mjuk(0.34, 0.5, Math.abs(z))) * mjuk(-0.075, -0.015, x) * (1 - mjuk(0.015, 0.075, x)), h = (x, z) => Math.max(strand(x, z), mur(x, z));
      const land = mark(fig, { rader: 64, varv: 128, kant: 0.6, hojd: h, ton: (c, x, z) => { if (mur(x, z) > strand(x, z)) blanda(c, 0x9a968c, [0x77736a, 1.3 * (brus3(x * 20, z * 12, 4) - 0.4)], [0x5f5b54, Math.abs((z * 9 + 50) % 1 - 0.5) > 0.47 ? 0.6 : 0]); else blanda(c, 0xa39a80, [0x707653, mjuk(0.08, 0.16, x)], [0x8b8459, x > 0.1 ? 1.2 * (brus3(x * 12, z * 12, 7) - 0.4) : 0]); } });
      land();
      for (const [x, z, v, b, d, vagg] of [[0.2, 0.2, 0.1, 0.12, 0.085, 0xa39a86], [0.22, -0.05, 1.5, 0.1, 0.075, 0x8d7f69], [0.38, 0.09, 0.2, 0.14, 0.09, 0xb0a792], [0.24, -0.27, -0.1, 0.11, 0.08, 0x9c917c], [0.4, -0.14, 1.45, 0.1, 0.08, 0x938670]]) hus(fig, x, strand(x, z), z, v, { b, d, h: 0.05, nock: 0.03, vagg, tak: 0x555a5e, skorsten: false }); // låga hus med grå tegeltak
      const v = vatten(fig, { rader: 48, varv: 96, valv: 0.05, kant: 0.72, botten: h, yta: (x, z, a, o, t) => {
        const n = 0.02 * (brus3(z * 7 + t * 0.3, x * 7 - t * 0.5, 3) - 0.5), ute = 0.03 + 0.32 * a * (0.72 + 0.28 * mjuk(-0.5, -0.03, x)) + n * (0.3 + a);
        if (x < 0) return ute;
        const front = 0.62 * o + 0.05 * (brus3(z * 8, 5, 1) - 0.5); return o < 0.01 ? 0 : Math.max(mix(ute, 0, mjuk(0, 0.13, x)), (strand(x, z) + 0.075 * o + n) * (1 - mjuk(front - 0.05, front, x)));
      }, skum: (x, z, a, o, t) => { const b = brus3(x * 16 - t, z * 16, t * 0.4); return kl(1.6 * b - 0.35) * (topp(x, 0.05, 0.09) * o * a + 0.7 * o * topp(x, 0.6 * o, 0.09) + 0.35 * a * topp(x, -0.08, 0.06)); } });
      klar(fig, (u, efter, ms) => v(mjuk(0.1, 0.7, u) * (1 - efter), mjuk(0.55, 1, u) * (1 - 0.85 * efter), Math.round(ms / 70) * 0.08));
    },
    // Storegga: kanten av kontinentalsockeln brister och massorna glider ned mot djuphavet. Vattnet sjunker först över ärret och reser sig sedan
    'undersea-slide'(fig) {
      const slutt = x => 0.13 + 0.25 * (1 - mjuk(-0.24, 0.3, x)) + 0.012 * brus3(x * 9, 2), klump = (x, g) => { const m = mix(-0.08, 0.3, g); return mix(0.1, 0.062, g) * topp(x, m, mix(0.13, 0.2, g)) * mix(1, 0.65 + 0.7 * brus3((x - m) * 16, 4), mjuk(0, 0.3, g)); };
      const kvar = x => slutt(x) - 0.1 * topp(x, -0.08, 0.13) - 0.02 * mjuk(-0.3, -0.25, x) * (1 - mjuk(0.05, 0.2, x)); // ärret under massorna
      const rita = snitt(fig, { botten: (x, g) => kvar(x) + klump(x, g), yta: (x, z, g, u, e, t) => { const sank = topp(u, 0.45, 0.25) * (1 - e), ut = mjuk(0.15, 0.7, u) * (1 - e), res = mjuk(0.5, 1, u) * (1 - e), q = x + 0.2 * z * z; return 0.52 + (1 - mjuk(0.38, 0.52, Math.abs(x))) * -0.07 * sank * topp(q, -0.2, 0.15) + (1 - mjuk(0.38, 0.52, Math.abs(x))) * 0.095 * (ut * topp(q, 0.12 + 0.18 * u, 0.1) + 0.7 * res * topp(q, -0.4, 0.09)) + 0.004 * Math.sin(x * 26 + t) * Math.sin(z * 21 - t); }, // vågen utåt börjar medan havet sjunker vid kusten
        berg: (c, x, y, djup, g) => { const los = klump(x, g) - djup, lag = brus(3, (slutt(x) - y + 0.015 * brus3(x * 5, 2)) * 55, 1), b = brus3((x - 0.38 * g) * 26, (y + 0.1 * g) * 26, 5); blanda(c, 0x7a6d58, [0x5b5041, lag]); if (los > 0) blanda(c, 0xb8a988, [0x857657, 1.8 * (b - 0.38)], [0x3a322a, topp(los, 0, 0.005)]); } });
      klar(fig, (u, efter, ms) => rita(mjuk(0.1, 1, u), u, efter, Math.round(ms / 70) * 0.09));
    },
    // Lissabon 1755: karmelitkyrkan. Taket över mittskeppet rasade och byggdes aldrig upp igen. Källorna skiljer sig om bågarna stod kvar eller byggdes efter skalvet
    'ruined-church'(fig) {
      const VAGG = yta(0xbfae8c, { skift: 0.026 }), LIST = yta(0xcfc1a2, { skift: 0.05 });
      const B = 0.17, L0 = -0.36, L1 = 0.4, HV = 0.4; // mittskeppets halva bredd, längd och vägghöjd
      const spets = (b, h) => { const f = new THREE.Shape(), k = h * 0.56; f.moveTo(-b, 0); f.lineTo(-b, k); f.bezierCurveTo(-b, k + (h - k) * 0.62, -b * 0.5, h * 0.94, 0, h); f.bezierCurveTo(b * 0.5, h * 0.94, b, k + (h - k) * 0.62, b, k); f.lineTo(b, 0); return f; };
      const djup = (f, d) => new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 10 });
      mark(fig, { kant: 0.62, hojd: (x, z) => 0.012 * brus3(x * 9, z * 9, 1), ton: (c, x, z) => { blanda(c, 0x8d8069, [0x6f6552, 1.3 * (brus3(x * 14, z * 14, 3) - 0.4)]); } })();
      // Fasaden med portal, rosfönster och strävpelare
      const fasad = new THREE.Shape([[-0.27, 0], [0.27, 0], [0.27, 0.3], [0.19, 0.36], [0.19, 0.46], [0, 0.6], [-0.19, 0.46], [-0.19, 0.36], [-0.27, 0.3]].map(([a, b]) => new THREE.Vector2(a, b)));
      const ros = new THREE.Path(); ros.absarc(0, 0.41, 0.045, 0, Math.PI * 2); fasad.holes.push(spets(0.06, 0.24), ros);
      del(fig, djup(fasad, 0.035), VAGG, L1, 0, 0).rotation.y = Math.PI / 2;
      for (const k of [0, 1]) { const b = spets(0.078 - 0.012 * k, 0.27 - 0.018 * k); b.holes.push(spets(0.066 - 0.012 * k, 0.25 - 0.018 * k)); del(fig, djup(b, 0.02), LIST, L1 + 0.035 - 0.012 * k, 0, 0).rotation.y = Math.PI / 2; }
      for (const z of [-0.265, -0.185, 0.185, 0.265]) del(fig, new THREE.BoxGeometry(0.035, Math.abs(z) > 0.2 ? 0.28 : 0.42, 0.028), LIST, L1 + 0.045, Math.abs(z) > 0.2 ? 0.14 : 0.21, z);
      // Sidoskeppens ytterväggar med strävpelare, pelarraderna med spetsbågar emellan, och koret i öster
      const n = 5, steg = (L1 - L0) / n;
      for (const s of [-1, 1]) {
        const v = new THREE.Shape([[L0, 0], [L1, 0], [L1, 0.24], [L0, 0.25]].map(([a, b]) => new THREE.Vector2(a, b)));
        for (let i = 0; i < n; i++) { const f = spets(0.018, 0.13), h = new THREE.Path(f.getPoints(8).map(p => new THREE.Vector2(p.x + L0 + steg * (i + 0.5), p.y + 0.08))); v.holes.push(h); del(fig, new THREE.BoxGeometry(0.022, 0.21, 0.03), LIST, L0 + steg * i, 0.105, s * 0.285); }
        del(fig, djup(v, 0.018), VAGG, 0, 0, s * 0.265 - 0.009);
        const rad = new THREE.Shape([[L0, 0], [L1, 0], [L1, HV], [L0, HV]].map(([a, b]) => new THREE.Vector2(a, b)));
        for (let i = 0; i < n; i++) rad.holes.push(new THREE.Path(spets(steg / 2 - 0.013, 0.3).getPoints(8).map(p => new THREE.Vector2(p.x + L0 + steg * (i + 0.5), p.y + 0.001))));
        del(fig, djup(rad, 0.02), VAGG, 0, 0, s * B - 0.01);
      }
      const kor = new THREE.CylinderGeometry(B + 0.01, B + 0.01, 0.42, 7, 1, true, Math.PI, Math.PI); del(fig, kor, VAGG, L0, 0.21, 0);
      for (let i = 1; i < 6; i++) { const v = Math.PI + (i + 0.5) / 7 * Math.PI, m = del(fig, djup(spets(0.018, 0.22), 0.004), new THREE.MeshLambertMaterial({ color: 0x4a4035 }), L0 + Math.sin(v) * (B + 0.001), 0.13, Math.cos(v) * (B + 0.001)); m.rotation.y = v; }
      for (let i = 1; i < n; i++) { const b = spets(B + 0.008, 0.515); b.holes.push(spets(B - 0.012, 0.49)); del(fig, djup(b, 0.016), LIST, L0 + steg * i - 0.008, 0, 0).rotation.y = Math.PI / 2; }
      // Taket: en yta som brister i stycken och faller, och bråten som blir kvar i skeppet
      const NX = 66, NZ = 31, nat = rutnat(fig, NZ, NX), farg = new THREE.Color(); let forra = null;
      const tak = n => {
        if (n === forra) return; forra = n;
        for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
          const x = L0 + (L1 - L0 + 0.015) * i / (NX - 1), z = (2 * j / (NZ - 1) - 1) * (B + 0.028), t = Math.abs(z) / (B + 0.028), hel = mix(0.572, 0.405, t), b = brus3(x * 9, z * 9, 2), y = Math.max(0.02, hel - kl(n * 1.5 - 0.5 * b) ** 2 * (hel - 0.03));
          blanda(farg, 0x7f5d4c, [0x67503f, 1.2 * (brus3(x * 30, z * 8, 5) - 0.35)], [0xa99b80, 0.8 * n]);
          nat.pos.set([x, y, z], (j * NX + i) * 3); nat.col.set([farg.r, farg.g, farg.b, n === 0 ? 1 : mjuk(-0.04, 0.04, b - 0.95 * n + 0.1)], (j * NX + i) * 4);
        }
        nat.klar();
      };
      del(fig, skal(14, 4, (s, t) => { const v = Math.PI * (1 + s), q = (B + 0.02) * (1 - t); return [L0 + Math.sin(v) * q, 0.415 + 0.09 * t, Math.cos(v) * q]; }), yta(0x7f5d4c, { grov: 40 })); // korets tak
      const brate = mark(fig, { lagen: [0, 1], r: 0.45, rader: 40, kant: 0.99, hojd: (x, z, n) => { const inne = mjuk(B - 0.01, 0.09, Math.abs(z)) * mjuk(0.4, 0.3, Math.abs(x - 0.02)); return n * inne * (0.02 + 0.13 * brus3(x * 15, z * 15, 6) ** 1.5); }, ton: (c, x, z, y, n) => { const b = brus3(x * 34, z * 34, 9); blanda(c, 0xa99b80, [0x8a5a45, b > 0.56 ? 0.8 : 0], [0x5d5342, 1.6 * (0.45 - b)]); return mjuk(0.012, 0.03, y); } });
      klar(fig, u => { tak(mjuk(0.35, 0.95, u) * 1.15); brate(mjuk(0.6, 0.95, u)); });
    },
    // Kaskadiazonen 1700: kustskogen sjönk ned i tidvattnet och dog. De döda, grå stammarna står kvar som en spökskog
    'ghost-forest'(fig) {
      const NER = 0.09, h = (x, z) => 0.13 * mjuk(-0.52, -0.3, x + 0.06 * Math.sin(z * 7)) + 0.03 * mjuk(-0.3, 0.25, x) + 0.02 * brus3(x * 8, z * 8, 2) + 0.17 * mjuk(0.24, 0.55, x);
      const jord = mark(fig, { lagen: [0, 1], kant: 0.55, hojd: (x, z, n) => h(x, z) - NER * n, ton: (c, x, z, y, n) => { const b = brus3(x * 12, z * 12, 7); blanda(c, 0x626848, [0x77704e, 1.4 * (b - 0.35)], [0x8c8166, 1 - mjuk(0.02, 0.09, h(x, z))], [0x5b5444, 0.75 * n * (1 - mjuk(0.2, 0.35, x))]); } });
      const alla = []; for (let i = 0; i < 34; i++) { const a = i * 2.39996, d = 0.5 * Math.sqrt((i + 0.6) / 34), x = Math.sin(a) * d + 0.07 * (brus3(i * 3.1, 2) - 0.5), z = Math.cos(a) * d + 0.07 * (brus3(i * 5.7, 8) - 0.5); if (x < -0.3) continue; const t = trad(fig, x, z, 0.3 + 0.13 * ((i * 0.77) % 1), { dor: x < 0.25, fro: i, bred: 0.22 + 0.16 * ((i * 0.43) % 1) }); t.userData.y = h(x, z); alla.push(t); }
      const v = vatten(fig, { yta: (x, z, n, t) => 0.092 + 0.0025 * Math.sin(x * 26 + t) * Math.sin(z * 19 - t), botten: (x, z, n) => h(x, z) - NER * n });
      klar(fig, (u, efter, ms) => { const n = mjuk(0.15, 0.55, u), dod = mjuk(0.6, 0.95, u); jord(n); alla.forEach(t => { t.position.y = t.userData.y - NER * n; t.userData.do?.(dod); }); v(n, Math.round(ms / 70) * 0.08); });
    },
    // Alexandria 365: havet drar sig tillbaka och återvänder, och ett stort fartyg blir stående på ett hustak, som Ammianus Marcellinus skriver
    'ship-on-roof'(fig) {
      const h = (x, z) => -0.03 + 0.15 * mjuk(-0.45, 0.06, x + 0.04 * Math.sin(z * 6)) + 0.012 * brus3(x * 9, z * 9, 2);
      mark(fig, { hojd: h, ton: (c, x, z, y) => { blanda(c, 0xa39572, [0xb5a988, 1.3 * (brus3(x * 12, z * 12, 7) - 0.4)], [0x7b715c, 1 - mjuk(0.03, 0.1, y)]); } })();
      const PUTS = [yta(0xc7b795), yta(0xb7a37f), yta(0xcdc0a5)], MORK = new THREE.MeshLambertMaterial({ color: 0x3a3027 }), Y = 0.11;
      [[0.2, 0.06, 0.3, 0.19, 0.24], [0.43, 0.1, 0.15, 0.13, 0.2], [0.2, -0.2, 0.2, 0.14, 0.2], [0.39, -0.17, 0.15, 0.21, 0.17]].forEach(([x, z, b, hojd, d], i) => { // putsade hus med platt tak och låg bröstning
        const P = PUTS[i % 3]; del(fig, new THREE.BoxGeometry(b, hojd, d), P, x, Y + hojd / 2, z);
        for (const s of [-1, 1]) { del(fig, new THREE.BoxGeometry(b, 0.018, 0.012), P, x, Y + hojd + 0.008, z + s * (d / 2 - 0.006)); del(fig, new THREE.BoxGeometry(0.012, 0.018, d), P, x + s * (b / 2 - 0.006), Y + hojd + 0.008, z); }
        for (let k = 0; k < Math.round(b / 0.07); k++) del(fig, new THREE.BoxGeometry(0.014, 0.026, 0.004), MORK, x - b / 2 + 0.04 + k * 0.07, Y + hojd * 0.7, z + d / 2 + 0.001);
        del(fig, new THREE.BoxGeometry(0.03, 0.065, 0.004), MORK, x + 0.02, Y + 0.032, z + d / 2 + 0.001);
      });
      // Skrovet: rundat, med plankor, hög svängd akter, mast med hoprullat segel och två styråror
      const skepp = new THREE.Group(), TRA = yta(0x6d4e35, { skift: 0.016 }), LIST = yta(0x54402e), DUK = yta(0xc9bfa6); fig.add(skepp);
      const L = 0.235, bredd = s => 0.056 * Math.max(0, 1 - Math.abs(2 * s - 1) ** 2.6) ** 0.7, rel = s => 0.075 + 0.05 * (2 * s - 1) ** 2 + 0.045 * mjuk(0.25, 0, s), kol = s => 0.055 * Math.abs(2 * s - 1) ** 3.2;
      del(skepp, skal(28, 14, (s, t) => { const a = (t - 0.5) * Math.PI, w = bredd(s) + 0.002, y = kol(s) + (rel(s) - kol(s)) * (1 - Math.cos(a) ** 0.8); return [(s - 0.5) * 2 * L, y, Math.sin(a) * w]; }), TRA);
      del(skepp, skal(20, 2, (s, t) => [(s - 0.5) * 1.86 * L, rel(s * 0.93 + 0.035) - 0.022, (t - 0.5) * 1.9 * bredd(s * 0.93 + 0.035)]), LIST);
      const ror = (punkter, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter.map(p => new THREE.Vector3(...p))), 20, r, 6);
      del(skepp, ror([[-L, 0.165, 0], [-L - 0.015, 0.2, 0], [-L + 0.005, 0.23, 0], [-L + 0.035, 0.225, 0]], 0.006), LIST);
      del(skepp, ror([[L - 0.005, 0.11, 0], [L + 0.012, 0.145, 0]], 0.006), LIST);
      del(skepp, ror([[0.02, 0.05, 0], [0.02, 0.2, 0], [0.02, 0.38, 0]], 0.0055), LIST);
      del(skepp, ror([[0.024, 0.34, -0.15], [0.026, 0.348, 0], [0.024, 0.34, 0.15]], 0.004), LIST);
      del(skepp, skal(24, 8, (s, t) => { const a = t * Math.PI * 2, r = 0.011 * (0.55 + 0.45 * Math.abs(Math.sin(s * 22))) * (1 - 0.4 * Math.abs(2 * s - 1)); return [0.028 + Math.cos(a) * r, 0.333 + 0.008 * (1 - (2 * s - 1) ** 2) + Math.sin(a) * r, (s - 0.5) * 0.28]; }), DUK);
      for (const z of [-1, 1]) del(skepp, ror([[-L + 0.06, 0.14, z * 0.045], [-L + 0.02, 0.07, z * 0.055], [-L - 0.005, 0.02, z * 0.055]], 0.005), LIST);
      for (const x of [L - 0.02, -L + 0.03]) del(skepp, ror([[0.02, 0.37, 0], [(x + 0.02) / 2, 0.235, 0], [x, 0.12, 0]], 0.0014), LIST);
      const v = vatten(fig, { rader: 44, valv: 0.06, kant: 0.7, botten: h, yta: (x, z, y, t) => y + 0.02 * (brus3(x * 7 - t * 0.5, z * 7, t * 0.2) - 0.5), skum: (x, z, y, t) => { const d = y - h(x, z); return kl(1.6 * brus3(x * 16 - t, z * 16, 2) - 0.4) * (1 - mjuk(0.01, 0.07, d)) + 0.5 * mjuk(0.15, 0.3, y) * mjuk(0.55, 0.7, brus3(x * 12 - t, z * 12, 4)); } });
      klar(fig, (u, efter, ms) => {
        const ut = mjuk(0.05, 0.3, u) * (1 - mjuk(0.4, 0.55, u)), in_ = mjuk(0.45, 0.75, u) * (1 - Math.max(mjuk(0.86, 1, u), efter)), niva = 0.05 - 0.055 * ut + 0.3 * in_;
        v(niva, Math.round(ms / 70) * 0.08);
        const resa = mjuk(0.55, 0.82, u); // vattnet bär fartyget in över taket och lämnar det där
        skepp.position.set(-0.27 + 0.47 * resa, resa > 0.95 ? Y + 0.2 : Math.max(niva - 0.03, h(-0.27, 0.08) - 0.005), 0.08 - 0.02 * resa);
        skepp.rotation.set(0.12 * ut, 0.12, -0.05 * ut + 0.07 * mjuk(0.82, 0.95, u));
      });
    },
  };
}
