// Provläget 3D-figurer: kända byggnader, upptäckter, sport och kultur. Samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1. Mycket förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function kanda({ stenDel, lada, stolpe, halvklot }) {
  const STEN = 0xcfc4ac, GRA = 0x9b978c, SOCKEL = 0x8d8478, SAND = 0xd9bd82, TEGEL = 0xa9603f, VITT = 0xf6f3ea;
  const TRA = 0x6e4a26, MORKT = 0x3b2813, GULD = 0xe6b73c, TURKOS = 0x2f9a9a, BLA = 0x2457a8, ROTT = 0xa8382a, GRONT = 0x6d8850, VATTEN = 0x2f7fb8;
  const v3 = p => new THREE.Vector3(...p);
  const bas = (fig, b = 1, d = 0.6, farg = SOCKEL, h = 0.06) => stenDel(fig, lada(b, h, d), farg, 0, h / 2, 0);
  const box = (fig, b, h, d, farg, x, y, z, kant = true) => stenDel(fig, lada(b, h, d), farg, x, y, z, kant);
  const cyl = (fig, rt, rb, h, farg, x, y, z, n = 12, kant = true) => stenDel(fig, stolpe(rt, rb, h, n), farg, x, y, z, kant);
  const kon = (fig, r, h, farg, x, y, z, n = 8, kant = true) => stenDel(fig, new THREE.ConeGeometry(r, h, n), farg, x, y, z, kant);
  const kupol = (fig, r, farg, x, y, z, hojd = 1) => { const m = stenDel(fig, halvklot(r), farg, x, y, z, false); m.scale.y = hojd; return m; };
  const klot = (fig, r, farg, x, y, z) => stenDel(fig, new THREE.SphereGeometry(r, 14, 10), farg, x, y, z, false);
  const ring = (fig, R, r, farg, x, y, z, n = 24) => stenDel(fig, new THREE.TorusGeometry(R, r, 6, n), farg, x, y, z, false);
  const ror = (fig, a, b, r, farg) => {
    const fran = v3(a), d = v3(b).sub(fran);
    const m = cyl(fig, r, r, d.length(), farg, 0, 0, 0, 6, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const platt = (fig, punkter, d, farg, x = 0, y = 0, z = 0, kant = true) => {
    const s = new THREE.Shape(); punkter.forEach(([px, py], i) => s[i ? 'lineTo' : 'moveTo'](px, py));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, x, y, z, kant);
  };
  const port = (fig, b, h, farg, x, y, z) => {
    const s = new THREE.Shape(), r = b / 2;
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI); s.lineTo(-r, 0);
    return stenDel(fig, new THREE.ShapeGeometry(s, 6), farg, x, y, z, false);
  };
  const tak = (fig, b, d, h, farg, x, y, z) => platt(fig, [[-b / 2, 0], [b / 2, 0], [0, h]], d, farg, x, y, z);
  /** Kvadratiskt pyramidtak med sidan b. */
  const spets = (fig, b, h, farg, x, y, z) => { kon(fig, b * 0.71, h, farg, x, y + h / 2, z, 4).rotation.y = Math.PI / 4; };
  const hjul = (fig, r, farg, x, y, z) => { cyl(fig, r, r, 0.04, farg, x, y, z, 14).rotation.x = Math.PI / 2; };

  return {
    // Vulkanutbrott: kägla med glödande krater, lavaströmmar och askmoln
    'volcano-eruption'(fig) {
      bas(fig, 1.1, 1.1, GRONT, 0.04);
      cyl(fig, 0.14, 0.52, 0.6, 0x5e5248, 0, 0.34, 0, 14);
      cyl(fig, 0.12, 0.12, 0.02, 0xff7a1a, 0, 0.645, 0, 14, false);
      for (const a of [0.2, 2.3, 4.4]) ror(fig, [Math.sin(a) * 0.14, 0.64, Math.cos(a) * 0.14], [Math.sin(a) * 0.46, 0.13, Math.cos(a) * 0.46], 0.028, 0xe0521c);
      for (const [x, y, r] of [[0, 0.76, 0.09], [0.07, 0.9, 0.13], [-0.09, 0.98, 0.12], [0.05, 1.1, 0.16]]) klot(fig, r, GRA, x, y, 0);
    },
    // Córdobas moské: rader av dubbla bågar i rött och vitt
    'arch-hall'(fig) {
      bas(fig, 1.1, 0.55);
      for (const z of [-0.16, 0.16]) {
        for (let i = 0; i < 5; i++) cyl(fig, 0.028, 0.032, 0.36, STEN, -0.44 + i * 0.22, 0.24, z, 8);
        for (let i = 0; i < 4; i++) for (const [y, r] of [[0.42, 0.11], [0.57, 0.11]]) {
          for (let k = 0; k < 7; k++) {
            const a = (k + 0.5) / 7 * Math.PI;
            box(fig, 0.055, 0.045, 0.06, k % 2 ? VITT : ROTT, -0.33 + i * 0.22 + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, z, false).rotation.z = a + Math.PI / 2;
          }
        }
        box(fig, 0.96, 0.08, 0.07, SAND, 0, 0.71, z);
      }
      box(fig, 0.98, 0.05, 0.42, TEGEL, 0, 0.775, 0);
    },
    // Gotisk katedral: två höga spetsiga västtorn och långhus
    'gothic-twin-spires'(fig) {
      const s = 0x8d877a;
      bas(fig, 0.9, 0.85);
      box(fig, 0.34, 0.42, 0.62, s, 0, 0.27, -0.06);
      tak(fig, 0.34, 0.62, 0.22, 0x55606a, 0, 0.48, -0.06);
      for (const x of [-0.2, 0.2]) {
        box(fig, 0.22, 0.75, 0.22, s, x, 0.435, 0.24);
        spets(fig, 0.2, 0.55, 0x777164, x, 0.81, 0.24);
        for (const y of [0.45, 0.65]) port(fig, 0.06, 0.13, MORKT, x, y, 0.352);
      }
      port(fig, 0.12, 0.2, MORKT, 0, 0.06, 0.253);
    },
    // Karlsbron: stenbro på valv med brotorn
    'bridge-tower'(fig) {
      box(fig, 1.15, 0.03, 0.5, VATTEN, 0, 0.015, 0);
      for (let i = 0; i < 5; i++) box(fig, 0.07, 0.2, 0.24, STEN, -0.44 + i * 0.22, 0.13, 0);
      box(fig, 1.05, 0.08, 0.2, SAND, 0, 0.27, 0);
      box(fig, 0.2, 0.42, 0.24, 0x8a7a62, 0.36, 0.52, 0);
      spets(fig, 0.23, 0.26, 0x3f4650, 0.36, 0.73, 0);
      port(fig, 0.09, 0.15, MORKT, 0.36, 0.31, 0.122);
    },
    // Topkapı: porttorn med spetsiga hattar, kupoler och skorstenar
    'ottoman-palace'(fig) {
      bas(fig, 1.15, 0.65, GRONT);
      box(fig, 0.95, 0.26, 0.4, STEN, 0, 0.19, 0);
      for (const x of [-0.17, 0.17]) { cyl(fig, 0.09, 0.09, 0.45, STEN, x, 0.285, 0.18, 8); kon(fig, 0.11, 0.24, 0x52616b, x, 0.63, 0.18, 8); }
      box(fig, 0.24, 0.34, 0.14, STEN, 0, 0.23, 0.18);
      port(fig, 0.11, 0.2, MORKT, 0, 0.06, 0.252);
      for (const x of [-0.36, 0.36]) kupol(fig, 0.12, 0x6c7d86, x, 0.32, 0);
      for (const x of [-0.27, -0.2, 0.2, 0.27]) cyl(fig, 0.022, 0.022, 0.2, TEGEL, x, 0.42, -0.14, 6);
    },
    // Berlinmuren: betongmur med rundad krön och vakttorn
    'wall-watchtower'(fig) {
      bas(fig, 1.15, 0.6, 0xb7a98a, 0.04);
      for (let i = 0; i < 7; i++) box(fig, 0.14, 0.3, 0.06, i % 2 ? 0xb9b6ae : GRA, -0.45 + i * 0.15, 0.19, 0.08);
      cyl(fig, 0.04, 0.04, 1.05, 0xc9c6be, 0, 0.36, 0.08, 8).rotation.z = Math.PI / 2;
      cyl(fig, 0.07, 0.08, 0.55, GRA, 0.22, 0.315, -0.16, 8);
      box(fig, 0.24, 0.14, 0.22, 0xaaa79e, 0.22, 0.66, -0.16);
      box(fig, 0.25, 0.05, 0.23, MORKT, 0.22, 0.68, -0.16, false);
      box(fig, 0.28, 0.03, 0.26, GRA, 0.22, 0.745, -0.16);
    },
    // Brasília: två smala höghus mellan en kupol och en skål
    'modernist-congress'(fig) {
      bas(fig, 1.2, 0.6, GRONT, 0.04);
      box(fig, 1.05, 0.09, 0.36, VITT, 0, 0.085, 0);
      for (const x of [-0.07, 0.07]) box(fig, 0.1, 0.8, 0.16, 0xdfe6e8, x, 0.53, -0.08);
      box(fig, 0.05, 0.04, 0.1, VITT, 0, 0.62, -0.08);
      kupol(fig, 0.16, VITT, -0.36, 0.13, 0, 0.8);
      stenDel(fig, new THREE.LatheGeometry([[0.04, 0], [0.12, 0.04], [0.2, 0.14]].map(p => new THREE.Vector2(...p)), 16), VITT, 0.36, 0.13, 0, false);
    },
    // Lincoln Memorial: vit tempelbyggnad med pelarrad och attika
    'memorial-temple'(fig) {
      bas(fig, 1.15, 0.75);
      box(fig, 1, 0.06, 0.62, STEN, 0, 0.09, 0);
      box(fig, 0.66, 0.36, 0.3, 0xe3ded0, 0, 0.3, -0.02);
      for (let i = 0; i < 8; i++) for (const z of [-0.23, 0.23]) cyl(fig, 0.03, 0.035, 0.36, VITT, -0.42 + i * 0.12, 0.3, z, 8);
      box(fig, 0.94, 0.08, 0.54, VITT, 0, 0.52, 0);
      box(fig, 0.72, 0.14, 0.36, VITT, 0, 0.63, 0);
    },
    // Ånglok på räls
    'steam-train'(fig) {
      bas(fig, 1.15, 0.45, 0x8a7a62, 0.04);
      for (const z of [-0.11, 0.11]) box(fig, 1.15, 0.025, 0.025, GRA, 0, 0.052, z, false);
      box(fig, 0.82, 0.07, 0.24, MORKT, 0, 0.2, 0);
      cyl(fig, 0.13, 0.13, 0.52, 0x2f3b36, 0.13, 0.36, 0, 14).rotation.z = Math.PI / 2;
      box(fig, 0.27, 0.34, 0.27, ROTT, -0.27, 0.4, 0);
      box(fig, 0.33, 0.035, 0.31, MORKT, -0.27, 0.59, 0);
      cyl(fig, 0.065, 0.04, 0.2, MORKT, 0.3, 0.57, 0, 10);
      kupol(fig, 0.06, GULD, 0.08, 0.48, 0);
      for (const x of [-0.29, -0.02, 0.2, 0.36]) for (const z of [-0.14, 0.14]) hjul(fig, x < -0.1 ? 0.11 : 0.085, ROTT, x, x < -0.1 ? 0.17 : 0.145, z);
      klot(fig, 0.07, VITT, 0.24, 0.73, 0); klot(fig, 0.09, VITT, 0.08, 0.8, 0);
    },
    // Basket: korg med nät, platta och boll
    'basketball-hoop'(fig) {
      bas(fig, 0.6, 0.45, TRA, 0.04);
      cyl(fig, 0.03, 0.03, 0.85, GRA, 0, 0.465, -0.15, 8);
      box(fig, 0.5, 0.33, 0.035, VITT, 0, 0.94, -0.12);
      box(fig, 0.17, 0.12, 0.005, ROTT, 0, 0.89, -0.099, false);
      ring(fig, 0.13, 0.015, 0xe0661c, 0, 0.83, 0.03).rotation.x = Math.PI / 2;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ror(fig, [Math.sin(a) * 0.13, 0.83, 0.03 + Math.cos(a) * 0.13], [Math.sin(a + 0.4) * 0.07, 0.62, 0.03 + Math.cos(a + 0.4) * 0.07], 0.006, VITT); }
      klot(fig, 0.11, 0xd9772b, 0.22, 0.15, 0.1);
      ring(fig, 0.111, 0.005, MORKT, 0.22, 0.15, 0.1);
    },
    // Via Appia: rak stenlagd väg med pinjer
    'roman-road'(fig) {
      bas(fig, 0.95, 1.15, GRONT, 0.04);
      for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) box(fig, 0.125, 0.04, 0.115, (i + k) % 2 ? 0x77736a : GRA, -0.135 + k * 0.135 + (i % 2) * 0.02, 0.06, -0.5 + i * 0.125);
      for (const [x, z] of [[-0.34, -0.3], [0.35, 0.05], [-0.33, 0.33]]) {
        cyl(fig, 0.022, 0.03, 0.34, TRA, x, 0.21, z, 6);
        kupol(fig, 0.15, 0x3f6338, x, 0.37, z, 0.6);
      }
    },
    // Sanxingdui: bronsmask med utstående ögon och stora öron
    'bronze-mask'(fig) {
      const b = 0x4f7d68;
      bas(fig, 0.6, 0.4);
      box(fig, 0.12, 0.14, 0.12, SOCKEL, 0, 0.13, -0.02);
      platt(fig, [[-0.26, 0.55], [-0.2, 0.22], [0, 0.17], [0.2, 0.22], [0.26, 0.55]], 0.16, b);
      for (const s of [-1, 1]) {
        platt(fig, [[s * 0.25, 0.3], [s * 0.52, 0.34], [s * 0.55, 0.6], [s * 0.25, 0.52]], 0.04, b);
        cyl(fig, 0.045, 0.06, 0.2, b, s * 0.11, 0.45, 0.16, 10).rotation.x = Math.PI / 2;
        box(fig, 0.17, 0.025, 0.02, GULD, s * 0.11, 0.53, 0.09, false);
      }
      box(fig, 0.05, 0.14, 0.06, b, 0, 0.36, 0.1);
      box(fig, 0.24, 0.02, 0.02, MORKT, 0, 0.25, 0.085, false);
    },
    // Moské med stor kupol och två smala minareter
    'domed-mosque'(fig) {
      bas(fig, 1.15, 0.75);
      box(fig, 0.66, 0.3, 0.48, STEN, 0, 0.21, 0);
      cyl(fig, 0.2, 0.2, 0.08, STEN, 0, 0.4, 0, 12);
      kupol(fig, 0.21, TURKOS, 0, 0.44, 0, 1.1);
      cyl(fig, 0.004, 0.02, 0.1, GULD, 0, 0.72, 0, 6, false);
      for (const x of [-0.44, 0.44]) { cyl(fig, 0.04, 0.05, 0.74, VITT, x, 0.43, 0.1, 10); cyl(fig, 0.065, 0.065, 0.03, STEN, x, 0.66, 0.1, 10); kon(fig, 0.048, 0.17, TURKOS, x, 0.885, 0.1, 10); }
      for (const x of [-0.2, 0, 0.2]) port(fig, 0.09, x ? 0.16 : 0.22, MORKT, x, 0.06, 0.242);
    },
    // Lerarkitektur i Timbuktu: kägelformad minaret med utstickande trästockar
    'mud-minaret'(fig) {
      const l = 0xb98b57;
      bas(fig, 1.05, 0.7, SAND);
      box(fig, 0.6, 0.26, 0.42, l, 0.15, 0.19, 0);
      for (let i = 0; i < 6; i++) kon(fig, 0.035, 0.12, l, -0.1 + i * 0.1, 0.38, 0.19, 6);
      cyl(fig, 0.07, 0.21, 0.78, l, -0.27, 0.45, 0, 4).rotation.y = Math.PI / 4;
      for (const y of [0.3, 0.46, 0.62]) for (const x of [-0.06, 0.06]) box(fig, 0.02, 0.02, 0.44 - y * 0.35, TRA, -0.27 + x, y, 0, false);
      port(fig, 0.1, 0.17, MORKT, 0.15, 0.06, 0.212);
    },
    // Romersk fyr: högt fyrkantigt torn med lanterna
    'roman-lighthouse'(fig) {
      bas(fig, 0.75, 0.75, GRONT);
      box(fig, 0.4, 0.14, 0.4, STEN, 0, 0.13, 0);
      box(fig, 0.3, 0.75, 0.3, 0xc2b598, 0, 0.575, 0);
      box(fig, 0.36, 0.05, 0.36, STEN, 0, 0.975, 0);
      cyl(fig, 0.1, 0.1, 0.14, GULD, 0, 1.07, 0, 8);
      kupol(fig, 0.12, MORKT, 0, 1.14, 0, 0.7);
      for (const y of [0.35, 0.57, 0.79]) box(fig, 0.05, 0.09, 0.005, MORKT, 0, y, 0.153, false);
    },
    // Koutoubia: högt fyrkantigt minarettorn med liten överdel och förgyllda klot
    'square-minaret'(fig) {
      bas(fig, 0.75, 0.75, SAND);
      box(fig, 0.3, 0.95, 0.3, 0xc48a68, 0, 0.535, 0);
      box(fig, 0.33, 0.07, 0.33, TURKOS, 0, 0.96, 0);
      box(fig, 0.15, 0.2, 0.15, 0xc48a68, 0, 1.11, 0);
      kupol(fig, 0.085, 0xc48a68, 0, 1.21, 0);
      for (const [y, r] of [[1.32, 0.035], [1.38, 0.025], [1.42, 0.017]]) klot(fig, r, GULD, 0, y, 0);
      for (const y of [0.25, 0.5, 0.73]) port(fig, 0.08, 0.14, MORKT, 0, y, 0.152);
    },
    // Stavkyrka: trätak i flera våningar
    'stave-church'(fig) {
      bas(fig, 0.9, 0.7, GRONT);
      box(fig, 0.62, 0.2, 0.42, TRA, 0, 0.16, 0);
      tak(fig, 0.74, 0.46, 0.22, MORKT, 0, 0.26, 0);
      box(fig, 0.3, 0.22, 0.26, TRA, 0, 0.51, 0);
      tak(fig, 0.4, 0.3, 0.2, MORKT, 0, 0.62, 0);
      box(fig, 0.11, 0.14, 0.11, TRA, 0, 0.81, 0);
      spets(fig, 0.14, 0.22, MORKT, 0, 0.88, 0);
      port(fig, 0.1, 0.16, 0x1f150a, 0, 0.06, 0.212);
    },
    // Lärosäte: huvudbyggnad med pelarentré, gavel och kupol
    'university-hall'(fig) {
      bas(fig, 1.15, 0.65, GRONT);
      box(fig, 1, 0.36, 0.34, 0xd9b98c, 0, 0.24, -0.06);
      box(fig, 1.04, 0.05, 0.38, STEN, 0, 0.445, -0.06);
      for (let i = 0; i < 4; i++) cyl(fig, 0.028, 0.032, 0.34, VITT, -0.15 + i * 0.1, 0.23, 0.17, 8);
      box(fig, 0.4, 0.04, 0.14, VITT, 0, 0.42, 0.15);
      tak(fig, 0.4, 0.14, 0.14, VITT, 0, 0.44, 0.15);
      cyl(fig, 0.12, 0.12, 0.09, STEN, 0, 0.515, -0.06, 10);
      kupol(fig, 0.13, 0x5f8a78, 0, 0.56, -0.06);
      for (const x of [-0.39, -0.27, 0.27, 0.39]) for (const y of [0.11, 0.28]) box(fig, 0.055, 0.09, 0.005, MORKT, x, y, 0.113, false);
    },
    // Nedgrävd järnväg: tunnelmynning med tåg på väg ut
    'tunnel-portal'(fig) {
      bas(fig, 1, 0.8, 0x8a7a62, 0.04);
      kupol(fig, 0.45, GRONT, 0, 0.04, -0.12, 1.25).scale.z = 0.5;
      port(fig, 0.5, 0.48, STEN, 0, 0.04, 0.12);
      port(fig, 0.38, 0.4, MORKT, 0, 0.04, 0.125);
      for (const x of [-0.09, 0.09]) box(fig, 0.02, 0.02, 0.36, GRA, x, 0.05, 0.24, false);
      box(fig, 0.24, 0.2, 0.2, GULD, 0, 0.18, 0.23);
      box(fig, 0.18, 0.07, 0.005, MORKT, 0, 0.22, 0.332, false);
    },
    // Opera: fasad med valv, gavel och skulpturklot
    'opera-house'(fig) {
      bas(fig, 1.1, 0.65);
      box(fig, 0.8, 0.42, 0.42, 0xd8a878, 0, 0.27, 0);
      for (let i = 0; i < 5; i++) port(fig, 0.09, 0.17, MORKT, -0.28 + i * 0.14, 0.06, 0.212);
      for (let i = 0; i < 5; i++) port(fig, 0.07, 0.11, MORKT, -0.28 + i * 0.14, 0.3, 0.212);
      box(fig, 0.86, 0.05, 0.47, STEN, 0, 0.505, 0);
      tak(fig, 0.5, 0.44, 0.2, ROTT, 0, 0.53, 0);
      for (const x of [-0.36, 0.36]) klot(fig, 0.05, GULD, x, 0.58, 0.18);
    },
    // Olympisk fackla och de fem ringarna
    'olympic-torch'(fig) {
      bas(fig, 1, 0.45);
      cyl(fig, 0.035, 0.025, 0.5, GRA, 0, 0.31, -0.1, 8);
      cyl(fig, 0.11, 0.04, 0.1, GULD, 0, 0.6, -0.1, 12);
      kon(fig, 0.085, 0.24, 0xff8a1e, 0, 0.77, -0.1, 8, false);
      kon(fig, 0.045, 0.15, 0xffd23a, 0, 0.73, -0.03, 8, false);
      [[-0.27, BLA], [0, 0x1c1c1c], [0.27, ROTT]].forEach(([x, f]) => ring(fig, 0.12, 0.018, f, x, 0.34, 0.08));
      [[-0.135, GULD], [0.135, 0x2e8b45]].forEach(([x, f]) => ring(fig, 0.12, 0.018, f, x, 0.23, 0.1));
    },
    // Tennisracket och boll
    'tennis-racket'(fig) {
      bas(fig, 0.8, 0.45, GRONT, 0.04);
      cyl(fig, 0.035, 0.035, 0.36, MORKT, -0.06, 0.22, 0, 8);
      const huvud = ring(fig, 0.22, 0.025, TRA, -0.06, 0.66, 0); huvud.scale.y = 1.2;
      for (let i = -3; i <= 3; i++) { const t = i * 0.055, l = Math.sqrt(0.22 ** 2 - t * t); ror(fig, [-0.06 + t, 0.66 - l * 1.2, 0], [-0.06 + t, 0.66 + l * 1.2, 0], 0.004, VITT); ror(fig, [-0.06 - l, 0.66 + t * 1.2, 0], [-0.06 + l, 0.66 + t * 1.2, 0], 0.004, VITT); }
      klot(fig, 0.1, 0xd7e23a, 0.27, 0.14, 0.08);
    },
    // Cricket: grind med slagträ och boll
    'cricket-wicket'(fig) {
      bas(fig, 0.9, 0.55, GRONT, 0.04);
      for (const x of [-0.13, 0, 0.13]) cyl(fig, 0.022, 0.022, 0.6, SAND, x, 0.34, -0.08, 8);
      for (const x of [-0.065, 0.065]) box(fig, 0.12, 0.028, 0.03, TRA, x, 0.66, -0.08);
      const trad = new THREE.Group(); trad.position.set(0.3, 0.04, 0.08); trad.rotation.z = 0.3; fig.add(trad);
      box(trad, 0.13, 0.48, 0.045, 0xd8b276, 0, 0.25, 0);
      cyl(trad, 0.025, 0.025, 0.22, MORKT, 0, 0.6, 0, 8);
      klot(fig, 0.065, ROTT, -0.25, 0.105, 0.12);
    },
    // Golf: flagga i hål, klubba och boll
    'golf-flag'(fig) {
      cyl(fig, 0.45, 0.5, 0.07, 0x5f9a48, 0, 0.035, 0, 18);
      cyl(fig, 0.06, 0.06, 0.005, MORKT, -0.06, 0.073, 0, 12, false);
      cyl(fig, 0.014, 0.014, 0.85, VITT, -0.06, 0.5, 0, 6);
      platt(fig, [[0, 0], [0.33, -0.09], [0, -0.2]], 0.015, ROTT, -0.05, 0.92, 0);
      klot(fig, 0.055, VITT, 0.18, 0.125, 0.18);
      ror(fig, [0.3, 0.1, 0.12], [0.42, 0.62, -0.05], 0.014, GRA);
      box(fig, 0.11, 0.05, 0.06, GRA, 0.27, 0.095, 0.13);
    },
    // Längdskidor och stavar i snö
    'ski-pair'(fig) {
      cyl(fig, 0.42, 0.5, 0.08, VITT, 0, 0.04, 0, 16);
      for (const s of [-1, 1]) {
        const g = new THREE.Group(); g.position.set(s * 0.04, 0.08, 0); g.rotation.z = s * 0.28; fig.add(g);
        box(g, 0.075, 0.9, 0.025, ROTT, 0, 0.45, 0);
        kon(g, 0.04, 0.12, ROTT, 0, 0.96, 0, 4);
        box(g, 0.085, 0.05, 0.05, MORKT, 0, 0.42, 0.02);
        ror(fig, [s * 0.34, 0.08, 0.12], [s * 0.24, 0.75, 0.12], 0.012, TRA);
        ring(fig, 0.045, 0.009, MORKT, s * 0.33, 0.14, 0.12, 12).rotation.x = Math.PI / 2;
      }
    },
    // Segrarpokal på sockel
    'trophy-cup'(fig) {
      bas(fig, 0.55, 0.55);
      box(fig, 0.34, 0.14, 0.34, MORKT, 0, 0.13, 0);
      stenDel(fig, new THREE.LatheGeometry([[0.14, 0], [0.05, 0.06], [0.04, 0.2], [0.13, 0.28], [0.22, 0.45], [0.23, 0.6]].map(p => new THREE.Vector2(...p)), 18), GULD, 0, 0.2, 0, false);
      for (const s of [-1, 1]) ring(fig, 0.09, 0.018, GULD, s * 0.25, 0.68, 0, 16);
    },
    // Tävlingsbil från mellankrigstiden
    'vintage-racer'(fig) {
      bas(fig, 1.1, 0.6, 0x55524c, 0.03);
      cyl(fig, 0.11, 0.13, 0.7, BLA, 0.02, 0.23, 0, 12).rotation.z = Math.PI / 2;
      box(fig, 0.05, 0.19, 0.2, GRA, 0.39, 0.23, 0);
      kon(fig, 0.13, 0.22, BLA, -0.44, 0.23, 0, 12).rotation.z = Math.PI / 2;
      klot(fig, 0.065, VITT, -0.12, 0.39, 0);
      for (const x of [-0.26, 0.27]) for (const z of [-0.2, 0.2]) { hjul(fig, 0.12, 0x222222, x, 0.15, z); hjul(fig, 0.045, GRA, x, 0.15, z * 1.08); }
    },
    // Tre roddare i en smal båt
    'rowing-boat'(fig) {
      box(fig, 1.15, 0.03, 0.75, VATTEN, 0, 0.015, 0);
      platt(fig, [[-0.55, 0.14], [-0.35, 0.04], [0.35, 0.04], [0.55, 0.14]], 0.13, TRA);
      for (const [i, x] of [-0.24, 0, 0.24].entries()) {
        cyl(fig, 0.04, 0.05, 0.16, i % 2 ? BLA : 0x1f5a86, x, 0.22, 0, 8); klot(fig, 0.045, 0xd8a77c, x, 0.35, 0);
        const s = i % 2 ? 1 : -1; ror(fig, [x, 0.22, 0], [x - 0.08, 0.05, s * 0.38], 0.01, SAND); box(fig, 0.09, 0.01, 0.045, VITT, x - 0.08, 0.05, s * 0.38);
      }
    },
    // Dykfarkosten Trieste: stor flottör med en kula under
    'bathyscaphe'(fig) {
      bas(fig, 0.9, 0.5, 0x1d3f5e, 0.04);
      const f = cyl(fig, 0.18, 0.18, 0.72, VITT, 0, 0.58, 0, 14); f.rotation.z = Math.PI / 2;
      for (const x of [-0.36, 0.36]) klot(fig, 0.18, VITT, x, 0.58, 0);
      box(fig, 0.14, 0.18, 0.14, ROTT, 0, 0.84, 0);
      cyl(fig, 0.05, 0.05, 0.12, GRA, 0, 0.37, 0, 8);
      klot(fig, 0.15, 0x777c80, 0, 0.22, 0);
      klot(fig, 0.035, MORKT, 0, 0.22, 0.14);
    },
    // Bärraket på startplatta
    'launch-rocket'(fig) {
      bas(fig, 0.75, 0.75, GRA);
      cyl(fig, 0.1, 0.11, 0.8, VITT, 0, 0.51, 0, 14);
      cyl(fig, 0.101, 0.101, 0.07, MORKT, 0, 0.66, 0, 14, false);
      kon(fig, 0.1, 0.25, VITT, 0, 1.035, 0, 14);
      for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.rotation.y = i * Math.PI / 2; fig.add(g); platt(g, [[0.09, 0.12], [0.22, 0.08], [0.09, 0.36]], 0.02, ROTT); }
      box(fig, 0.07, 0.95, 0.07, ROTT, -0.28, 0.535, 0);
      for (const y of [0.4, 0.7, 0.95]) box(fig, 0.18, 0.025, 0.03, ROTT, -0.19, y, 0, false);
    },
    // Planet med ringbana och liten måne
    'planet-orb'(fig) {
      bas(fig, 0.5, 0.5);
      cyl(fig, 0.02, 0.02, 0.3, GRA, 0, 0.21, 0, 8);
      klot(fig, 0.26, 0x3d6fd0, 0, 0.6, 0);
      const bana = ring(fig, 0.44, 0.008, GULD, 0, 0.6, 0, 40); bana.rotation.x = Math.PI / 2 - 0.35; bana.rotation.y = 0.2;
      klot(fig, 0.06, STEN, 0.41, 0.69, 0.14);
    },
    // Nobelmedalj i band
    'gold-medal'(fig) {
      bas(fig, 0.55, 0.35);
      for (const s of [-1, 1]) platt(fig, [[s * 0.22, 1], [s * 0.08, 1], [-s * 0.02, 0.55], [s * 0.08, 0.52]], 0.02, BLA, 0, 0, s * 0.012);
      cyl(fig, 0.25, 0.25, 0.05, GULD, 0, 0.32, 0, 28).rotation.x = Math.PI / 2;
      ring(fig, 0.19, 0.012, 0xb8892a, 0, 0.32, 0.028);
      klot(fig, 0.08, 0xc99a30, 0, 0.32, 0.015);
    },
    // Grammofon med tratt
    'gramophone'(fig) {
      bas(fig, 0.75, 0.65);
      box(fig, 0.5, 0.18, 0.45, TRA, 0, 0.15, 0);
      cyl(fig, 0.19, 0.19, 0.02, 0x171717, 0, 0.25, 0, 24);
      cyl(fig, 0.06, 0.06, 0.006, ROTT, 0, 0.264, 0, 16, false);
      ror(fig, [-0.18, 0.24, -0.16], [-0.14, 0.52, -0.14], 0.025, GULD);
      const t = cyl(fig, 0.28, 0.025, 0.46, GULD, 0.02, 0.66, 0.0, 14); t.rotation.set(0.75, 0, -0.55);
    },
    // Scenmasker (komedi och tragedi)
    'theatre-masks'(fig) {
      bas(fig, 0.85, 0.4);
      for (const [x, y, farg, glad] of [[-0.19, 0.55, VITT, true], [0.2, 0.42, SAND, false]]) {
        cyl(fig, 0.015, 0.015, y - 0.2, TRA, x, (y - 0.2) / 2 + 0.06, 0, 6);
        klot(fig, 0.21, farg, x, y, 0).scale.set(1, 1.2, 0.45);
        for (const s of [-1, 1]) klot(fig, 0.033, MORKT, x + s * 0.075, y + 0.06, 0.092);
        const mun = stenDel(fig, new THREE.TorusGeometry(0.075, 0.014, 6, 12, Math.PI), MORKT, x, y + (glad ? -0.05 : -0.14), 0.095, false);
        if (glad) mun.rotation.z = Math.PI;
      }
    },
    // Sångarbåge: snäckformad scen för sångfester och konserter
    'song-shell'(fig) {
      bas(fig, 1.15, 0.7, GRONT);
      box(fig, 0.9, 0.1, 0.45, SAND, 0, 0.11, 0);
      for (const [R, z, f] of [[0.46, 0.12, VITT], [0.4, -0.02, STEN], [0.33, -0.15, TRA]]) stenDel(fig, new THREE.TorusGeometry(R, 0.035, 8, 24, Math.PI), f, 0, 0.16, z, false);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6 - r; i++) {
        const x = -0.25 + i * 0.1 + r * 0.05, y = 0.16 + r * 0.07, z = 0.08 - r * 0.13;
        cyl(fig, 0.025, 0.04, 0.1, r ? BLA : ROTT, x, y + 0.05, z, 8); klot(fig, 0.03, 0xd8a77c, x, y + 0.13, z);
      }
    },
    // Sambatrumma med fjäderplym
    'carnival-drum'(fig) {
      bas(fig, 0.85, 0.6);
      cyl(fig, 0.24, 0.24, 0.34, ROTT, -0.1, 0.23, 0.05, 20);
      for (const y of [0.07, 0.4]) cyl(fig, 0.255, 0.255, 0.035, GULD, -0.1, y, 0.05, 20);
      cyl(fig, 0.23, 0.23, 0.01, VITT, -0.1, 0.422, 0.05, 20, false);
      [0x2e8b45, GULD, BLA, ROTT, TURKOS].forEach((f, i) => {
        const a = (i - 2) * 0.38, x = 0.24, y = 0.5;
        ror(fig, [0.24, 0.06, -0.12], [x, y, -0.12], 0.012, TRA);
        klot(fig, 0.06, f, x + Math.sin(a) * 0.23, y + Math.cos(a) * 0.23, -0.12).scale.set(0.7, 2.3, 0.3);
        fig.children[fig.children.length - 1].rotation.z = -a;
      });
    },
    // Stor ölsejdel
    'beer-stein'(fig) {
      bas(fig, 0.65, 0.5, TRA);
      cyl(fig, 0.21, 0.23, 0.55, GULD, -0.05, 0.335, 0, 14);
      for (const y of [0.11, 0.56]) cyl(fig, 0.245, 0.245, 0.05, GRA, -0.05, y, 0, 14);
      ring(fig, 0.15, 0.035, GRA, 0.2, 0.34, 0, 18);
      for (const [x, z, r] of [[-0.14, 0.05, 0.11], [0.02, 0.07, 0.12], [-0.02, -0.08, 0.13], [0.07, -0.02, 0.09]]) klot(fig, r, VITT, x, 0.65, z);
    },
    // Château Frontenac: tegelslott med gröna spetstak
    'chateau-hotel'(fig) {
      bas(fig, 1.1, 0.7, GRONT);
      box(fig, 0.85, 0.34, 0.34, TEGEL, 0, 0.23, 0);
      tak(fig, 0.34, 0.85, 0.18, 0x4f8a76, 0, 0.4, 0).rotation.y = Math.PI / 2;
      box(fig, 0.28, 0.72, 0.28, TEGEL, -0.06, 0.42, -0.02);
      spets(fig, 0.34, 0.32, 0x4f8a76, -0.06, 0.78, -0.02);
      for (const x of [-0.43, 0.43]) { cyl(fig, 0.1, 0.1, 0.48, TEGEL, x, 0.3, 0.12, 10); kon(fig, 0.13, 0.24, 0x4f8a76, x, 0.66, 0.12, 10); }
      for (const x of [-0.28, -0.13, 0.02, 0.17, 0.3]) box(fig, 0.05, 0.09, 0.005, MORKT, x, 0.2, 0.173, false);
    },
    // Hjärta med stora kärl
    'heart'(fig) {
      bas(fig, 0.55, 0.45, VITT);
      cyl(fig, 0.015, 0.015, 0.2, GRA, 0, 0.16, 0, 6);
      for (const s of [-1, 1]) klot(fig, 0.19, ROTT, s * 0.11, 0.62, 0);
      const s = kon(fig, 0.283, 0.36, ROTT, 0, 0.4, 0, 18, false); s.rotation.x = Math.PI; s.scale.z = 0.66;
      cyl(fig, 0.055, 0.055, 0.22, ROTT, 0.02, 0.85, 0, 10);
      cyl(fig, 0.04, 0.04, 0.18, BLA, -0.13, 0.82, 0, 10).rotation.z = 0.4;
    },
    // Lång fackverksbro i två plan med tornpyloner
    'truss-bridge'(fig) {
      box(fig, 1.15, 0.03, 0.5, VATTEN, 0, 0.015, 0);
      for (const x of [-0.42, 0.42]) { box(fig, 0.12, 0.3, 0.2, STEN, x, 0.18, 0); for (const z of [-0.08, 0.08]) box(fig, 0.09, 0.22, 0.05, SAND, x, 0.58, z); kupol(fig, 0.05, ROTT, x, 0.69, 0.08); }
      box(fig, 0.07, 0.3, 0.18, STEN, 0, 0.18, 0);
      for (const y of [0.34, 0.48]) box(fig, 1.15, 0.035, 0.16, GRA, 0, y, 0);
      for (const z of [-0.08, 0.08]) for (let i = 0; i < 10; i++) ror(fig, [-0.55 + i * 0.11, i % 2 ? 0.48 : 0.34, z], [-0.44 + i * 0.11, i % 2 ? 0.34 : 0.48, z], 0.009, GRA);
    },
    // Pekskrift och lertavlor i hyllor: ett forntida bibliotek
    'scroll-shelves'(fig) {
      bas(fig, 0.95, 0.45);
      box(fig, 0.8, 0.7, 0.05, TRA, 0, 0.41, -0.12);
      for (const y of [0.08, 0.3, 0.52, 0.76]) box(fig, 0.84, 0.035, 0.26, TRA, 0, y, 0);
      for (const x of [-0.41, 0.41]) box(fig, 0.035, 0.72, 0.26, TRA, x, 0.42, 0);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) cyl(fig, 0.047, 0.047, 0.2, (i + r) % 3 ? 0xe8d8ae : SAND, -0.31 + i * 0.103, 0.145 + r * 0.22, 0.02, 10).rotation.x = Math.PI / 2;
    },
  };
}
