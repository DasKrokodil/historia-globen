// Provläget 3D-figurer och serierna i ?prova=animationer (#4904): föremålen och byggnaderna i serierna om buddhismen, mynten, tryckkonsten och skriften.
// Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden ungefär 1. Förenklade former efter händelsernas källor och bilder;
// illustrationer, inga rekonstruktioner. Skrivtecken ritas som streck, aldrig som påhittad text. Källorna står i docs/beslut/2026-12-25-figurer-i-serierna-4904.md.
import { THREE } from './globe.js';

export function serierA({ stenDel, lada, stolpe, halvklot }) {
  const SOCKEL = 0x8d8478, SAND = 0xd9bd82, TRA = 0x6e4a26, MORKT = 0x3b2813, SVART = 0x26221d, VITT = 0xf6f3ea, GULD = 0xe6b73c, SILVER = 0xcfd4d8,
    MASSING = 0xc9943a, BRONS = 0x7a7350, PAPPER = 0xeadfbd, ROTT = 0xa8382a, GRONT = 0x5f8a5a, LERA = 0xb5794a, GRA = 0x9b978c;
  const bas = (fig, b = 0.8, d = 0.4, farg = SOCKEL, h = 0.07) => stenDel(fig, lada(b, h, d), farg, 0, h / 2, 0);
  const box = (fig, b, h, d, farg, x, y, z = 0, kant = true) => stenDel(fig, lada(b, h, d), farg, x, y, z, kant);
  const grupp = (fig, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); fig.add(g); return g; };
  /** En platt form i x–y-planet med djupet d, centrerad i z. */
  const platt = (fig, punkter, d, farg, x = 0, y = 0, z = 0, kant = true) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(punkter.map(([px, py]) => new THREE.Vector2(px, py))), { depth: d, bevelEnabled: false });
    geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, x, y, z, kant);
  };
  const svarv = (fig, profil, farg, y = 0, n = 18) => stenDel(fig, new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), n), farg, 0, y, 0, false);
  /** Fyrsidigt tak: b är bredden nertill, topp bredden upptill. */
  const tak = (fig, b, topp, h, farg, x, y, z = 0) => { const m = stenDel(fig, stolpe(topp * Math.SQRT1_2, b * Math.SQRT1_2, h, 4), farg, x, y, z); m.geometry.rotateY(Math.PI / 4); m.children[0].geometry.rotateY(Math.PI / 4); return m; };
  /** Skrivtecken som korta streck i rader: visar att något är skrivet, inte vad. */
  const rader = (fig, x0, y0, b, antal, steg, z, farg = MORKT) => {
    for (let r = 0; r < antal; r++) for (let i = 0; i < 5; i++) box(fig, 0.028 + 0.03 * ((i + r) % 2), steg * 0.5, 0.012, farg, x0 - b / 2 + b * (i + 0.5) / 5, y0 - r * steg, z, false).rotation.z = ((i * 2 + r) % 3 - 1) * 0.5;
  };
  /** Ett stående mynt på en liten fot. Framsidan ligger i z = 0,07. */
  const mynt = (fig, farg, kant) => {
    bas(fig, 0.5, 0.3);
    stenDel(fig, stolpe(0.5, 0.5, 0.1, 32), farg, 0, 0.57, 0).rotation.x = Math.PI / 2;
    stenDel(fig, new THREE.TorusGeometry(0.43, 0.028, 6, 32), kant, 0, 0.57, 0.05, false);
  };

  return {
    // Asoka: slät pelare med klockformad lotus, rund platta med hjul och lejon rygg mot rygg (kapitälet från Sarnath)
    'lion-pillar'(fig) {
      const sten = 0xd8b98c;
      bas(fig, 0.6, 0.6, SOCKEL, 0.08);
      stenDel(fig, stolpe(0.1, 0.13, 0.62, 14), sten, 0, 0.39, 0);
      svarv(fig, [[0.1, 0], [0.21, 0.04], [0.2, 0.12], [0.13, 0.2], [0.13, 0.24]], sten, 0.7);
      stenDel(fig, stolpe(0.25, 0.25, 0.13, 20), sten, 0, 1.0, 0);
      for (let i = 0; i < 4; i++) {
        const g = grupp(fig, 0, 1.065, 0); g.rotation.y = i * Math.PI / 2;
        const hjul = stenDel(g, new THREE.TorusGeometry(0.045, 0.012, 5, 14), MORKT, 0, -0.065, 0.25, false); hjul.scale.z = 0.6;
        box(g, 0.17, 0.3, 0.15, sten, 0, 0.15, 0.1);                                                   // bröst och framben
        for (const x of [-0.055, 0.055]) box(g, 0.055, 0.2, 0.07, sten, x, 0.1, 0.2);
        stenDel(g, new THREE.SphereGeometry(0.125, 10, 8), 0xb98f5c, 0, 0.36, 0.09, false);              // manen
        box(g, 0.12, 0.13, 0.12, sten, 0, 0.36, 0.2);
        box(g, 0.075, 0.03, 0.02, MORKT, 0, 0.325, 0.265, false);
      }
    },
    // Kanishkas stupa: korsformad stensockel, högt trätorn och förgyllda ringar överst (tornet är känt ur resenärers berättelser)
    'tower-stupa'(fig) {
      box(fig, 1.1, 0.12, 0.5, GRA, 0, 0.06); box(fig, 0.5, 0.12, 1.1, GRA, 0, 0.06); box(fig, 0.72, 0.2, 0.72, GRA, 0, 0.1);
      for (let i = 0; i < 5; i++) { const b = 0.52 - i * 0.075, y = 0.2 + i * 0.17; box(fig, b, 0.12, b, TRA, 0, y + 0.06); tak(fig, b + 0.13, b - 0.03, 0.05, 0x8a5f32, 0, y + 0.145); }
      stenDel(fig, stolpe(0.012, 0.018, 0.36, 6), GULD, 0, 1.23, 0, false);
      for (let i = 0; i < 5; i++) stenDel(fig, stolpe(0.095 - i * 0.015, 0.1 - i * 0.015, 0.025, 14), GULD, 0, 1.1 + i * 0.065, 0, false);
    },
    // Bamiyan: två höga nischer av olika höjd i en klippvägg, med en stående staty i vardera. Inga ansikten.
    'cliff-niches'(fig) {
      platt(fig, [[-0.68, 0], [0.68, 0], [0.66, 0.8], [0.4, 1.04], [0.1, 0.94], [-0.3, 1.1], [-0.62, 0.96]], 0.24, 0xc98f62, 0, 0, -0.06);
      for (const [x, h] of [[-0.32, 0.86], [0.34, 0.62]]) {
        const b = h * 0.4, r = b / 2, form = new THREE.Shape();
        form.moveTo(-r, 0); form.lineTo(r, 0); form.lineTo(r, h - r); form.absarc(0, h - r, r, 0, Math.PI); form.lineTo(-r, 0);
        stenDel(fig, new THREE.ShapeGeometry(form, 8), 0x5c3a24, x, 0.03, 0.065, false);
        stenDel(fig, stolpe(h * 0.085, h * 0.11, h * 0.64, 10), 0xe3b98a, x, 0.03 + h * 0.32, 0.1, false);
        stenDel(fig, new THREE.SphereGeometry(h * 0.07, 10, 8), 0xe3b98a, x, 0.03 + h * 0.72, 0.1, false);
      }
      for (const [x, y] of [[0, 0.3], [0.02, 0.52], [0.58, 0.28], [-0.6, 0.36]]) box(fig, 0.05, 0.07, 0.01, 0x5c3a24, x, y, 0.065, false); // grottor
    },
    // Horyu-ji: femvåningspagod där översta våningen är mycket mindre än den nedersta
    'five-storey-pagoda'(fig) {
      box(fig, 0.95, 0.09, 0.95, GRA, 0, 0.045);
      for (let i = 0; i < 5; i++) { const b = 0.5 - i * 0.068, y = 0.09 + i * 0.215; box(fig, b, 0.13, b, 0xb8623f, 0, y + 0.065); tak(fig, b + 0.38, b * 0.75, 0.085, 0x59636a, 0, y + 0.17); }
      stenDel(fig, stolpe(0.012, 0.02, 0.32, 6), MORKT, 0, 1.33, 0, false);
      for (let i = 0; i < 4; i++) stenDel(fig, stolpe(0.045, 0.045, 0.018, 10), MASSING, 0, 1.25 + i * 0.055, 0, false);
    },
    // Somapura: korsformat, avtrappat tempel mitt på en fyrkantig gård med rader av celler runt om
    'cross-terrace'(fig) {
      const tegel = 0xb5653b;
      box(fig, 1.2, 0.04, 1.2, 0x7f9a58, 0, 0.02);
      for (const s of [-1, 1]) { box(fig, 1.2, 0.12, 0.1, tegel, 0, 0.1, s * 0.55); box(fig, 0.1, 0.12, 1.0, tegel, s * 0.55, 0.1, 0); }
      for (const [i, l] of [0.74, 0.56, 0.4].entries()) { const y = 0.04 + i * 0.15; box(fig, l, 0.15, l * 0.42, tegel, 0, y + 0.075); box(fig, l * 0.42, 0.15, l, tegel, 0, y + 0.075); }
      box(fig, 0.19, 0.18, 0.19, 0xc98a5c, 0, 0.58);
    },
    // Diamantsutran: en utrullad bokrulle med en bild först och text därefter, som streck
    'printed-scroll'(fig) {
      bas(fig, 1.2, 0.35, TRA);
      const y = 0.46;
      box(fig, 1.06, 0.6, 0.025, PAPPER, 0, y);
      for (const x of [-0.56, 0.56]) { stenDel(fig, stolpe(x > 0 ? 0.055 : 0.1, x > 0 ? 0.055 : 0.1, 0.62, 14), 0xcdbb8c, x, y, 0); for (const dy of [-0.35, 0.35]) stenDel(fig, stolpe(0.035, 0.035, 0.09, 10), ROTT, x, y + dy, 0, false); }
      box(fig, 0.42, 0.48, 0.01, 0xb9a878, 0.27, y, 0.015, false);                                       // bilden, utan motiv
      box(fig, 0.36, 0.42, 0.01, PAPPER, 0.27, y, 0.02, false);
      stenDel(fig, new THREE.TorusGeometry(0.09, 0.012, 5, 20), MORKT, 0.27, y + 0.06, 0.025, false);
      box(fig, 0.2, 0.08, 0.01, MORKT, 0.27, y - 0.11, 0.025, false);
      for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) box(fig, 0.034, 0.055, 0.008, SVART, -0.4 + i * 0.09, y + 0.2 - k * 0.1, 0.017, false);
    },
    // Tripitaka Koreana: avlånga träblock med handtag i ändarna, det främsta med skurna tecken som streck
    'print-block'(fig) {
      bas(fig, 1.2, 0.5, SOCKEL);
      for (const [z, y] of [[-0.17, 0.3], [-0.05, 0.3]]) box(fig, 1.0, 0.44, 0.06, 0x4a3626, 0.05, y, z);
      const g = grupp(fig, -0.02, 0.32, 0.13); g.rotation.x = -0.2;
      box(g, 1.0, 0.44, 0.07, 0x5f4630, 0, 0, 0);
      for (const s of [-1, 1]) box(g, 0.08, 0.5, 0.1, MORKT, s * 0.53, 0, 0);
      for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) box(g, 0.05, 0.05, 0.02, SAND, -0.42 + i * 0.105, 0.15 - k * 0.1, 0.04, false);
    },
    // Pha That Luang: förgylld stupa i tre avsatser, spetsig mitt och små stupor runt om (dagens form är från 1900-talet)
    'lotus-spire'(fig) {
      for (const [b, h, y] of [[1.14, 0.12, 0.06], [0.84, 0.13, 0.185], [0.54, 0.14, 0.32]]) box(fig, b, h, b, y > 0.3 ? GULD : 0xd7a632, 0, y);
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) for (const [x, z] of [[-0.36 + i * 0.18, s * 0.36], [s * 0.36, -0.36 + i * 0.18]]) stenDel(fig, new THREE.ConeGeometry(0.04, 0.2, 6), GULD, x, 0.35, z, false);
      const m = stenDel(fig, new THREE.LatheGeometry([[0.2, 0], [0.25, 0.1], [0.2, 0.22], [0.09, 0.34], [0.06, 0.5], [0.075, 0.56], [0.03, 0.66], [0.005, 0.86]].map(([r, h]) => new THREE.Vector2(r, h)), 4), GULD, 0, 0.39, 0);
      m.rotation.y = Math.PI / 4;
    },
    // Erdene Zuu: mur med en rad vita stupor, och ett tempel med svängt grönt tegeltak innanför
    'stupa-wall'(fig) {
      box(fig, 1.3, 0.05, 0.8, 0x7f9a58, 0, 0.025);
      box(fig, 0.56, 0.26, 0.3, ROTT, 0, 0.18, -0.15); tak(fig, 0.62, 0.34, 0.12, GRONT, 0, 0.37, -0.15).scale.set(1.15, 1, 0.8);
      box(fig, 0.3, 0.14, 0.18, ROTT, 0, 0.5, -0.15); tak(fig, 0.4, 0.1, 0.13, GRONT, 0, 0.635, -0.15);
      box(fig, 1.3, 0.2, 0.09, VITT, 0, 0.15, 0.3);
      for (let i = 0; i < 6; i++) {
        const x = -0.55 + i * 0.22;
        box(fig, 0.13, 0.08, 0.13, VITT, x, 0.29, 0.3); stenDel(fig, halvklot(0.06), VITT, x, 0.33, 0.3, false).scale.y = 1.4;
        stenDel(fig, new THREE.ConeGeometry(0.02, 0.13, 6), GULD, x, 0.47, 0.3, false);
      }
    },
    // Taktsang: vita hus med gyllene tak på avsatser i en brant klippvägg
    'cliff-monastery'(fig) {
      platt(fig, [[-0.55, 0], [0.6, 0], [0.52, 0.55], [0.58, 0.95], [0.3, 1.32], [-0.1, 1.2], [-0.42, 1.36], [-0.6, 0.8]], 0.3, 0x6f6a60, 0, 0, -0.16);
      platt(fig, [[-0.5, 0], [0.55, 0], [0.5, 0.42], [0.1, 0.5], [-0.3, 0.38]], 0.26, 0x7d776b, 0, 0, 0.08);
      for (const [x, y, b, h] of [[-0.28, 0.38, 0.28, 0.24], [0.02, 0.5, 0.3, 0.3], [0.33, 0.42, 0.24, 0.22], [0.12, 0.84, 0.24, 0.16]]) {
        box(fig, b, h, 0.2, VITT, x, y + h / 2, 0.1); box(fig, b + 0.01, 0.05, 0.205, ROTT, x, y + h - 0.035, 0.1, false);
        tak(fig, b + 0.12, b * 0.35, 0.09, GULD, x, y + h + 0.045, 0.1).scale.z = 0.8;
        for (const dx of [-0.06, 0.06]) box(fig, 0.04, 0.07, 0.01, SVART, x + dx, y + h * 0.42, 0.203, false);
      }
      for (const [x, y] of [[-0.42, 0.05], [0.44, 0.08], [0.2, 0.03]]) stenDel(fig, new THREE.ConeGeometry(0.08, 0.24, 6), 0x4d6b3a, x, y + 0.12, 0.26, false);
    },

    // Olbia: gjuten bronspeng formad som en hoppande delfin
    'dolphin-coin'(fig) {
      bas(fig, 0.55, 0.3);
      stenDel(fig, stolpe(0.018, 0.025, 0.36, 6), MORKT, 0, 0.23, 0, false);
      platt(fig, [[-0.72, 0.34], [-0.6, 0.32], [-0.5, 0.42], [-0.28, 0.62], [-0.08, 0.72], [-0.02, 0.88], [0.09, 0.76], [0.3, 0.68], [0.44, 0.54], [0.5, 0.42], [0.63, 0.35], [0.6, 0.28], [0.44, 0.31], [0.24, 0.43], [0, 0.48], [-0.24, 0.42], [-0.46, 0.27], [-0.56, 0.24], [-0.62, 0.1]], 0.15, BRONS);
      stenDel(fig, new THREE.SphereGeometry(0.028, 8, 6), SVART, 0.4, 0.5, 0.075, false);
    },
    // Biatec: silvermynt med ryttare till häst, som enkel siluett
    'rider-coin'(fig) {
      mynt(fig, SILVER, 0x8a9096);
      const m = 0x6f757b, z = 0.055;
      platt(fig, [[-0.24, 0.52], [-0.22, 0.64], [0.08, 0.64], [0.17, 0.79], [0.29, 0.74], [0.27, 0.67], [0.2, 0.67], [0.14, 0.51]], 0.04, m, 0, 0, z, false);
      for (const [x, v] of [[-0.21, -0.35], [-0.12, 0.3], [0.08, -0.3], [0.15, 0.55]]) box(fig, 0.035, 0.2, 0.035, m, x, 0.44, z, false).rotation.z = v;
      box(fig, 0.07, 0.17, 0.05, m, -0.05, 0.71, z, false); stenDel(fig, new THREE.SphereGeometry(0.045, 8, 6), m, -0.04, 0.83, z, false);
    },
    // Aksum: litet guldmynt med två sädesax och skiva över månskära. Kungens huvud är utelämnat.
    'grain-coin'(fig) {
      mynt(fig, GULD, 0x9a7424);
      const m = 0x8a6418, z = 0.06;
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const v = -0.9 + i * 0.32, k = stenDel(fig, new THREE.SphereGeometry(0.045, 8, 6), m, s * Math.cos(v) * 0.27, 0.57 + Math.sin(v) * 0.29, z, false); k.scale.set(0.6, 1.3, 0.5); k.rotation.z = s * v; }
      stenDel(fig, new THREE.TorusGeometry(0.1, 0.022, 5, 16, Math.PI), m, 0, 0.6, z, false).rotation.z = Math.PI;
      stenDel(fig, new THREE.SphereGeometry(0.055, 10, 8), m, 0, 0.64, z, false).scale.z = 0.5;
    },
    // Florin: guldmynt med stadens lilja
    'lily-coin'(fig) {
      mynt(fig, GULD, 0x9a7424);
      const m = 0x8a5f14, z = 0.06;
      platt(fig, [[0, 0.88], [0.085, 0.72], [0.05, 0.54], [-0.05, 0.54], [-0.085, 0.72]], 0.05, m, 0, 0, z, false);
      for (const s of [-1, 1]) platt(fig, [[0.05, 0.54], [0.13, 0.7], [0.24, 0.74], [0.29, 0.63], [0.23, 0.57], [0.2, 0.65], [0.13, 0.53]].map(([x, y]) => [s * x, y]), 0.05, m, 0, 0, z, false);
      box(fig, 0.3, 0.045, 0.06, m, 0, 0.52, z, false);
      platt(fig, [[0, 0.3], [0.07, 0.4], [0.05, 0.5], [-0.05, 0.5], [-0.07, 0.4]], 0.05, m, 0, 0, z, false);
    },
    // Pragergroschen: silvermynt med en krona
    'crown-coin'(fig) {
      mynt(fig, SILVER, 0x8a9096);
      const m = 0x6f757b, z = 0.06;
      platt(fig, [[-0.22, 0.42], [0.22, 0.42], [0.28, 0.72], [0.12, 0.58], [0, 0.78], [-0.12, 0.58], [-0.28, 0.72]], 0.05, m, 0, 0, z, false);
      box(fig, 0.46, 0.06, 0.07, m, 0, 0.4, z, false);
      for (const [x, y] of [[-0.28, 0.75], [0, 0.81], [0.28, 0.75]]) stenDel(fig, new THREE.SphereGeometry(0.035, 8, 6), m, x, y, z, false);
    },
    // Tughluqs mynt: en liten hög mässings- och kopparmynt med skriften som streck
    'token-coins'(fig) {
      for (let i = 0; i < 4; i++) stenDel(fig, stolpe(0.3, 0.3, 0.075, 20), i % 2 ? 0xb8643a : MASSING, -0.26 + (i % 2) * 0.03, 0.04 + i * 0.078, -0.06);
      const g = grupp(fig, 0.2, 0.42, 0.12); g.rotation.x = -0.22;
      stenDel(g, stolpe(0.4, 0.4, 0.09, 28), MASSING, 0, 0, 0).rotation.x = Math.PI / 2;
      rader(g, 0, 0.17, 0.5, 4, 0.115, 0.05, 0x6b4412);
    },
    // Guldengroschen: stort silvermynt med riddare och fana, bredvid ett litet mynt som jämförelse
    'large-silver-coin'(fig) {
      const g = grupp(fig, -0.12, 0, 0); mynt(g, SILVER, 0x8a9096);
      const m = 0x6f757b, z = 0.055;
      platt(g, [[-0.26, 0.48], [-0.24, 0.62], [0.06, 0.62], [0.14, 0.77], [0.26, 0.72], [0.24, 0.65], [0.17, 0.65], [0.12, 0.48]], 0.04, m, 0, 0, z, false);
      for (const x of [-0.22, -0.13, 0.05, 0.11]) box(g, 0.035, 0.2, 0.035, m, x, 0.41, z, false);
      box(g, 0.09, 0.18, 0.05, m, -0.07, 0.7, z, false); box(g, 0.08, 0.08, 0.05, m, -0.07, 0.83, z, false);
      box(g, 0.018, 0.42, 0.03, m, -0.18, 0.76, z, false); platt(g, [[-0.18, 0.95], [-0.34, 0.9], [-0.18, 0.84]], 0.03, m, 0, 0, z, false);
      stenDel(fig, stolpe(0.17, 0.17, 0.06, 22), 0xb9bfc4, 0.52, 0.18, 0.12).rotation.x = Math.PI / 2;
    },

    // En tryckt bok som ligger uppslagen, med rader i svart och rubriker i rött som streck
    'printed-book'(fig, e) {
      const rubrik = e?.id === 'cetinje-oktoih-trycks-1494' ? ROTT : SVART; // rött tryck har källa bara för Cetinje
      const g = grupp(fig, 0, 0.3, 0); g.rotation.x = 0.75;
      box(g, 1.16, 0.05, 0.76, 0x5a3420, 0, -0.05, 0);
      for (const s of [-1, 1]) {
        const sida = grupp(g, s * 0.27, 0.02, 0); sida.rotation.z = s * 0.1;
        box(sida, 0.53, 0.09, 0.7, PAPPER, 0, 0, 0);
        box(sida, 0.36, 0.01, 0.05, rubrik, 0, 0.048, -0.26, false);
        for (let i = 0; i < 6; i++) box(sida, 0.4 - (i === 5 ? 0.14 : 0), 0.01, 0.03, SVART, i === 5 ? -0.07 : 0, 0.048, -0.16 + i * 0.085, false);
      }
      box(fig, 0.7, 0.16, 0.3, TRA, 0, 0.08, -0.08);
    },
    // Tidningen i Teheran: ett tryckt blad med ram, lutat mot stenen som litografin trycks från
    'stone-print'(fig) {
      bas(fig, 1.05, 0.5, TRA);
      box(fig, 0.86, 0.62, 0.16, 0xc9c2ae, 0.06, 0.38, -0.12);
      const g = grupp(fig, -0.1, 0.5, 0.1); g.rotation.x = -0.18;
      box(g, 0.62, 0.86, 0.02, VITT, 0, 0, 0);
      for (const s of [-1, 1]) { box(g, 0.012, 0.76, 0.01, SVART, s * 0.27, 0, 0.012, false); box(g, 0.55, 0.012, 0.01, SVART, 0, s * 0.38, 0.012, false); }
      box(g, 0.5, 0.012, 0.01, SVART, 0, 0.2, 0.012, false);
      for (let i = 0; i < 7; i++) box(g, 0.44, 0.026, 0.01, SVART, 0, 0.13 - i * 0.075, 0.012, false);
      box(g, 0.16, 0.1, 0.01, MORKT, 0, 0.29, 0.012, false);
    },

    // Abydos: små märken med hål för ett snöre, med enkla tecken (streck, inga riktiga hieroglyfer)
    'pierced-tags'(fig) {
      bas(fig, 1.05, 0.4, SAND);
      const ben = 0xf0e4c4;
      for (const [x, y, z, v] of [[-0.3, 0.36, -0.03, 0.1], [0.3, 0.38, -0.05, -0.12], [0, 0.42, 0.1, 0.02]]) {
        const g = grupp(fig, x, y, z); g.rotation.z = v;
        box(g, 0.46, 0.54, 0.07, ben, 0, 0, 0);
        stenDel(g, stolpe(0.045, 0.045, 0.08, 12), SVART, 0.14, 0.19, 0, false).rotation.x = Math.PI / 2;
        rader(g, 0, 0.05, 0.34, 2, 0.17, 0.04);
      }
    },
    // Harappa: fyrkantigt sigill med ett djur i profil och en rad tecken ovanför, som streck
    'stamp-seal'(fig) {
      bas(fig, 0.7, 0.35);
      box(fig, 0.9, 0.88, 0.16, 0xe0d2b0, 0, 0.51);
      const m = 0x7a6242, z = 0.09;
      rader(fig, 0, 0.8, 0.7, 1, 0.24, z, m);
      platt(fig, [[-0.3, 0.38], [-0.3, 0.58], [0.12, 0.58], [0.2, 0.66], [0.34, 0.58], [0.32, 0.47], [0.18, 0.46], [0.14, 0.36]], 0.04, m, 0, 0, z, false);
      for (const x of [-0.27, -0.17, 0.03, 0.12]) box(fig, 0.055, 0.2, 0.04, m, x, 0.28, z, false);
      box(fig, 0.03, 0.14, 0.04, m, 0.27, 0.68, z, false).rotation.z = -0.5;
    },
    // Kreta: avlångt sigill av grön sten med runda och spetsiga inskurna former
    'prism-seal'(fig) {
      bas(fig, 0.8, 0.35);
      const g = grupp(fig, 0, 0.36, 0), m = 0x1d4a3c; g.rotation.x = 0.1;
      const p = stenDel(g, stolpe(0.27, 0.27, 1.12, 4), 0x3f8068, 0, 0, 0); p.rotation.set(0, 0, Math.PI / 2); p.geometry.rotateY(Math.PI / 4); p.children[0].geometry.rotateY(Math.PI / 4);
      for (const x of [-0.36, 0, 0.34]) stenDel(g, new THREE.TorusGeometry(0.085, 0.022, 5, 18), m, x, 0, 0.195, false);
      for (const x of [-0.36, 0, 0.34]) stenDel(g, new THREE.SphereGeometry(0.035, 8, 6), m, x, 0, 0.195, false);
      for (const x of [-0.18, 0.17]) for (const s of [-1, 1]) box(g, 0.022, 0.24, 0.015, m, x, 0, 0.195, false).rotation.z = s * 0.35;
    },
    // Sinai: ristade streck i en klippa vid en gruvöppning
    'inscribed-rock'(fig) {
      platt(fig, [[-0.62, 0], [0.62, 0], [0.58, 0.46], [0.34, 0.86], [-0.06, 0.96], [-0.44, 0.78], [-0.64, 0.4]], 0.34, 0xc48a5c, 0, 0, -0.05);
      const form = new THREE.Shape(); form.moveTo(-0.15, 0); form.lineTo(0.15, 0); form.lineTo(0.13, 0.36); form.lineTo(-0.1, 0.4); form.lineTo(-0.15, 0);
      stenDel(fig, new THREE.ShapeGeometry(form), 0x2a1c12, 0.36, 0.01, 0.125, false);
      rader(fig, -0.2, 0.68, 0.52, 4, 0.14, 0.125);
    },
    // Anyang: skulderblad av oxe med rader av ristade tecken, som streck
    'oracle-bone'(fig) {
      bas(fig, 0.55, 0.35);
      platt(fig, [[-0.34, 0.1], [0.3, 0.07], [0.38, 0.3], [0.24, 0.62], [0.13, 0.98], [0.2, 1.14], [0.1, 1.24], [-0.1, 1.24], [-0.17, 1.12], [-0.1, 0.96], [-0.2, 0.6], [-0.42, 0.32]], 0.09, 0xefe6cd);
      rader(fig, 0, 0.92, 0.18, 2, 0.12, 0.05); rader(fig, 0.02, 0.66, 0.32, 4, 0.13, 0.05);
    },
    // Cascajal: avlång grönaktig stenplatta med många små inristade tecken, som streck
    'sign-block'(fig) {
      bas(fig, 0.6, 0.4);
      platt(fig, [[-0.33, 0.07], [0.32, 0.07], [0.36, 0.5], [0.33, 1.08], [0.1, 1.16], [-0.28, 1.1], [-0.37, 0.6]], 0.26, 0x7f9482);
      rader(fig, 0, 0.98, 0.54, 7, 0.125, 0.135, 0x26352a);
    },
    // San José Mogote och Meroë: en huggen stenhall med skrivna rader, som streck
    'inscribed-slab'(fig) {
      bas(fig, 0.75, 0.4, 0x7a7266);
      platt(fig, [[-0.36, 0.07], [0.36, 0.07], [0.37, 0.8], [0.24, 1.02], [-0.02, 1.08], [-0.26, 1.0], [-0.38, 0.8]], 0.16, 0xb9a184);
      for (const y of [0.9, 0.72, 0.54, 0.36]) box(fig, 0.62, 0.014, 0.012, 0x6f5a42, 0, y - 0.085, 0.083, false);
      rader(fig, 0, 0.88, 0.56, 4, 0.18, 0.085, 0x3b2813);
    },
    // San José Mogote: Monument 3 är en låg häll med två tecken, här som två streckmärken. Mannen på reliefen är utelämnad.
    'threshold-slab'(fig) {
      bas(fig, 1.2, 0.8, 0x7a7266, 0.05);
      const g = grupp(fig, 0, 0.2, 0); g.rotation.x = 0.35;
      const hall = platt(g, [[-0.52, -0.3], [0.48, -0.33], [0.56, -0.05], [0.5, 0.3], [-0.2, 0.34], [-0.55, 0.24]], 0.18, 0xb9a184); hall.rotation.x = -Math.PI / 2;
      for (const x of [-0.13, 0.13]) {
        const m = stenDel(g, new THREE.TorusGeometry(0.075, 0.016, 5, 16), 0x3b2813, x, 0.095, 0, false); m.rotation.x = Math.PI / 2;
        box(g, 0.03, 0.012, 0.07, 0x3b2813, x, 0.095, 0, false);
      }
    },
  };
}
