// Provläget 3D-figurer (#4695): uppfinningar och teknik. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden
// ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function uppfinningar({ stenDel, lada, stolpe, halvklot }) {
  const TRA = 0x6e4a26, MORKT = 0x3b2813, SVART = 0x26221d, MASSING = 0xd6a844, VITT = 0xf6f3ea, STEN = 0xcfc4ac, JARN = 0x7d7a74, ROTT = 0xb23b2a;
  /** Ett hjul i x–y-planet: ring och ekrar. */
  const hjul = (fig, x, y, z, r, farg = TRA, ekrar = 8) => {
    stenDel(fig, new THREE.TorusGeometry(r, r * 0.13, 6, 20), farg, x, y, z, false);
    for (let i = 0; i < ekrar / 2; i++) stenDel(fig, lada(r * 1.9, r * 0.09, r * 0.09), farg, x, y, z, false).rotation.z = i * Math.PI / (ekrar / 2);
  };
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 10), farg, 0, 0, 0, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const sockel = (fig, b = 0.8, d = 0.45, farg = 0x8d8478) => stenDel(fig, lada(b, 0.07, d), farg, 0, 0.035, 0);
  const flygplan = (fig, kropp, vinge, motorer) => { // högvingat monoplan med en eller tre motorer, på en stolpe
    stenDel(fig, stolpe(0.014, 0.02, 0.28, 6), MORKT, 0, 0.14, 0, false);
    const p = new THREE.Group(); p.position.y = 0.46; p.rotation.set(0.25, 0, -0.1, 'YXZ'); fig.add(p);
    stenDel(p, stolpe(0.11, 0.035, 0.9, 10), kropp, 0, 0, -0.1).rotation.x = Math.PI / 2;
    stenDel(p, lada(1.35, 0.035, 0.24), vinge, 0, 0.13, 0.1);
    for (const x of motorer) {
      stenDel(p, stolpe(0.06, 0.07, 0.14, 10), JARN, x, x ? 0.05 : 0, x ? 0.22 : 0.4).rotation.x = Math.PI / 2;
      stenDel(p, lada(0.03, 0.3, 0.02), MORKT, x, x ? 0.05 : 0, x ? 0.3 : 0.47, false).rotation.z = 0.6;
    }
    stenDel(p, lada(0.5, 0.025, 0.15), vinge, 0, 0.02, -0.52);
    stenDel(p, lada(0.025, 0.24, 0.16), kropp, 0, 0.13, -0.53);
    for (const x of [-0.18, 0.18]) { ror(p, [x * 0.4, -0.05, 0.1], [x, -0.2, 0.12], 0.012, MORKT); stenDel(p, stolpe(0.07, 0.07, 0.04, 12), SVART, x, -0.22, 0.12, false).rotation.z = Math.PI / 2; }
  };

  return {
    // Trähjul med axel
    wheel(fig) {
      stenDel(fig, stolpe(0.4, 0.4, 0.09, 24), TRA, 0, 0.42, 0).rotation.x = Math.PI / 2;
      for (const x of [-0.17, 0.17]) stenDel(fig, lada(0.05, 0.62, 0.02), MORKT, x, 0.42, 0.055, false);
      stenDel(fig, stolpe(0.07, 0.07, 0.62, 8), 0x8a5f32, 0, 0.42, 0).rotation.x = Math.PI / 2;
    },
    // Tryckpress: två stolpar, överbalk, skruv med handtag och pressbord
    'printing-press'(fig) {
      sockel(fig, 0.9, 0.5, TRA);
      for (const x of [-0.34, 0.34]) stenDel(fig, lada(0.11, 0.95, 0.16), TRA, x, 0.54, 0);
      stenDel(fig, lada(0.86, 0.14, 0.2), TRA, 0, 1.06, 0);
      stenDel(fig, stolpe(0.05, 0.05, 0.4, 8), JARN, 0, 0.8, 0);
      stenDel(fig, lada(0.5, 0.035, 0.035), MORKT, 0.06, 0.82, 0.08, false).rotation.y = 0.5;
      stenDel(fig, lada(0.42, 0.09, 0.3), MORKT, 0, 0.55, 0);
      stenDel(fig, lada(0.6, 0.07, 0.42), 0x8a5f32, 0, 0.36, 0.04);
      stenDel(fig, lada(0.34, 0.012, 0.28), VITT, 0, 0.4, 0.08, false);
    },
    // Tidigt linsteleskop: långt smalnande rör på ett stativ
    telescope(fig) {
      for (const [x, z] of [[-0.3, 0.2], [0.3, 0.2], [0, -0.3]]) ror(fig, [0, 0.55, 0], [x, 0, z], 0.022, MORKT);
      ror(fig, [-0.55, 0.42, 0], [0.55, 0.94, 0], 0.05, TRA, 0.09);
      for (const [a, b] of [[0.0, 0.07], [0.46, 0.53], [0.93, 1.0]]) {
        const p = t => [-0.55 + 1.1 * t, 0.42 + 0.52 * t, 0];
        ror(fig, p(a), p(b), 0.06 + 0.04 * a, MASSING, 0.06 + 0.04 * b);
      }
    },
    // Bells tidiga telefon: trälåda med svart tratt framåt, två klockor och en sladd
    telephone(fig) {
      sockel(fig, 0.8, 0.45, TRA);
      stenDel(fig, lada(0.46, 0.62, 0.2), 0x8a5f32, -0.05, 0.38, -0.03);
      ror(fig, [-0.05, 0.4, 0.07], [-0.05, 0.4, 0.34], 0.05, SVART, 0.14);
      for (const x of [-0.17, 0.07]) stenDel(fig, halvklot(0.085), MASSING, x, 0.6, 0.08, false).rotation.x = Math.PI / 2;
      stenDel(fig, new THREE.TorusGeometry(0.17, 0.016, 5, 16, Math.PI), SVART, 0.3, 0.3, 0, false).rotation.z = -Math.PI / 2;
      ror(fig, [0.45, 0.18, 0], [0.45, 0.42, 0], 0.07, SVART, 0.045);
    },
    // Glödlampa
    'light-bulb'(fig) {
      stenDel(fig, stolpe(0.13, 0.13, 0.22, 12), JARN, 0, 0.11, 0);
      for (const y of [0.07, 0.13, 0.19]) stenDel(fig, new THREE.TorusGeometry(0.133, 0.015, 5, 18), 0x55524c, 0, y, 0, false).rotation.x = Math.PI / 2;
      stenDel(fig, stolpe(0.2, 0.12, 0.2, 14), 0xffe9a6, 0, 0.32, 0, false);
      const glas = stenDel(fig, new THREE.SphereGeometry(0.33, 18, 12), 0xffe48a, 0, 0.66, 0, false);
      glas.material.transparent = true; glas.material.opacity = 0.72; glas.material.emissive.set(0x8a6a10); glas.material.depthWrite = false;
      for (const x of [-0.08, 0.08]) ror(fig, [x * 0.5, 0.3, 0], [x, 0.68, 0], 0.008, MORKT);
      ror(fig, [-0.08, 0.68, 0], [0.08, 0.68, 0], 0.016, ROTT);
    },
    // Pappersark som hänger på tork
    'paper-sheets'(fig) {
      for (const x of [-0.55, 0.55]) stenDel(fig, stolpe(0.03, 0.03, 0.85, 8), TRA, x, 0.425, 0);
      stenDel(fig, lada(1.14, 0.04, 0.04), TRA, 0, 0.85, 0);
      for (const [x, h] of [[-0.34, 0.5], [0.02, 0.56], [0.37, 0.46]]) stenDel(fig, lada(0.29, h, 0.015), VITT, x, 0.83 - h / 2, 0);
    },
    // Kompass: rund dosa med röd och vit nål
    compass(fig) {
      stenDel(fig, stolpe(0.5, 0.46, 0.14, 24), TRA, 0, 0.07, 0);
      stenDel(fig, stolpe(0.43, 0.43, 0.02, 24), VITT, 0, 0.15, 0, false);
      for (const [r, farg] of [[0, ROTT], [Math.PI, SVART]]) {
        const spets = stenDel(fig, new THREE.ConeGeometry(0.085, 0.38, 4), farg, Math.sin(r + 0.5) * 0.19, 0.19, Math.cos(r + 0.5) * 0.19, false);
        spets.rotation.set(Math.PI / 2, 0, -(r + 0.5), 'XYZ'); spets.scale.z = 0.35;
      }
      stenDel(fig, halvklot(0.05), MASSING, 0, 0.19, 0, false);
    },
    // Första Shinkansen: vit nos med blått band, två vagnar
    'bullet-train'(fig) {
      for (const z of [-0.12, 0.12]) stenDel(fig, lada(1.4, 0.03, 0.03), JARN, 0, 0.02, z, false);
      for (const [x, b] of [[-0.42, 0.46], [0.1, 0.5]]) {
        stenDel(fig, lada(b, 0.3, 0.3), VITT, x, 0.26, 0);
        stenDel(fig, lada(b + 0.005, 0.075, 0.305), 0x2457a8, x, 0.3, 0, false);
        stenDel(fig, lada(b, 0.06, 0.26), SVART, x, 0.09, 0, false);
      }
      ror(fig, [0.35, 0.25, 0], [0.68, 0.23, 0], 0.17, VITT, 0.05);
      stenDel(fig, halvklot(0.06), 0x2457a8, 0.68, 0.23, 0, false).rotation.z = -Math.PI / 2;
    },
    // Enkel knapptelefon med skärm, som M-Pesa användes på
    'mobile-phone'(fig) {
      sockel(fig, 0.5, 0.3);
      stenDel(fig, lada(0.4, 0.86, 0.12), SVART, 0, 0.5, 0);
      stenDel(fig, lada(0.3, 0.32, 0.01), 0x9fd39a, 0, 0.7, 0.066, false);
      for (let r = 0; r < 4; r++) for (let k = -1; k <= 1; k++) stenDel(fig, lada(0.075, 0.055, 0.01), 0xd8d4ca, k * 0.1, 0.43 - r * 0.085, 0.066, false);
      stenDel(fig, stolpe(0.025, 0.025, 0.14, 8), SVART, 0.13, 1.0, 0);
    },
    // Benz motorvagn: tre hjul, bänk och styrspak
    'motor-wagon'(fig) {
      for (const z of [-0.22, 0.22]) hjul(fig, -0.24, 0.3, z, 0.27, SVART, 12);
      hjul(fig, 0.46, 0.18, 0, 0.16, SVART, 10);
      stenDel(fig, lada(0.62, 0.08, 0.34), ROTT, -0.14, 0.34, 0);
      stenDel(fig, lada(0.22, 0.08, 0.38), MORKT, -0.18, 0.54, 0);
      stenDel(fig, lada(0.05, 0.3, 0.38), MORKT, -0.31, 0.66, 0);
      ror(fig, [0.46, 0.18, 0], [0.24, 0.62, 0], 0.018, JARN);
      ror(fig, [0.24, 0.62, 0], [0.08, 0.68, 0], 0.018, JARN);
    },
    // Watts ångmaskin: vaggande balk, cylinder och svänghjul
    'steam-engine'(fig) {
      sockel(fig, 1.3, 0.4);
      stenDel(fig, lada(0.14, 0.7, 0.14), 0x9c6b4a, 0, 0.42, -0.04);
      ror(fig, [-0.55, 0.9, 0], [0.55, 0.72, 0], 0.045, TRA);
      stenDel(fig, stolpe(0.14, 0.14, 0.38, 14), JARN, -0.45, 0.26, 0);
      ror(fig, [-0.48, 0.4, 0], [-0.5, 0.89, 0], 0.022, MORKT);
      hjul(fig, 0.45, 0.36, 0.08, 0.28, SVART, 8);
      ror(fig, [0.52, 0.72, 0], [0.56, 0.42, 0.08], 0.022, MORKT);
    },
    // Tidig radiomottagare: trälåda med rattar, rör ovanpå och trattformad högtalare
    'radio-set'(fig) {
      stenDel(fig, lada(0.8, 0.34, 0.36), TRA, -0.1, 0.17, 0);
      for (const x of [-0.34, -0.1, 0.14]) stenDel(fig, stolpe(0.075, 0.075, 0.04, 12), SVART, x, 0.17, 0.2, false).rotation.x = Math.PI / 2;
      for (const x of [-0.3, -0.12]) stenDel(fig, stolpe(0.035, 0.045, 0.16, 8), 0xf2d58a, x, 0.42, 0);
      ror(fig, [0.34, 0.34, -0.05], [0.34, 0.66, -0.05], 0.035, SVART);
      ror(fig, [0.34, 0.66, -0.05], [0.42, 0.78, 0.28], 0.04, SVART, 0.22);
    },
    // Marconis radiomaster: två höga master med trådar emellan och ett litet hus
    'radio-masts'(fig) {
      stenDel(fig, stolpe(0.6, 0.68, 0.07, 10), 0x6d8850, 0, 0.035, 0);
      for (const x of [-0.45, 0.45]) {
        ror(fig, [x, 0.06, 0], [x, 1.3, 0], 0.026, SVART);
        for (const s of [-1, 1]) ror(fig, [x, 1.0, 0], [x + s * 0.13, 0.06, 0.15], 0.006, MORKT);
      }
      for (const y of [1.28, 1.16]) ror(fig, [-0.45, y, 0], [0.45, y, 0], 0.01, MORKT);
      for (const x of [-0.24, 0, 0.24]) ror(fig, [x, 1.16, 0], [x * 0.2, 0.3, 0], 0.007, MORKT);
      stenDel(fig, lada(0.34, 0.22, 0.24), STEN, 0, 0.18, 0.04);
      stenDel(fig, new THREE.ConeGeometry(0.25, 0.14, 4), ROTT, 0, 0.36, 0.04).rotation.y = Math.PI / 4;
    },
    // Filmkamera/projektor på stativ: låda med två rullar och objektiv
    'film-projector'(fig) {
      for (const [x, z] of [[-0.24, 0.18], [0.24, 0.18], [0, -0.26]]) ror(fig, [0, 0.42, 0], [x, 0, z], 0.022, MORKT);
      stenDel(fig, lada(0.5, 0.34, 0.26), TRA, 0, 0.58, 0);
      for (const x of [-0.17, 0.19]) { hjul(fig, x, 0.95, 0, 0.17, SVART, 6); stenDel(fig, stolpe(0.045, 0.045, 0.06, 10), MASSING, x, 0.95, 0, false).rotation.x = Math.PI / 2; }
      ror(fig, [0.25, 0.58, 0], [0.48, 0.58, 0], 0.07, MASSING, 0.095);
    },
    // ENIAC: rad av höga skåp med lampor och kablar, i hörn
    'computer-cabinets'(fig) {
      for (const [x, z, v] of [[-0.48, 0.12, 0.6], [-0.18, -0.08, 0], [0.18, -0.08, 0], [0.48, 0.12, -0.6]]) {
        const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = v; fig.add(s);
        stenDel(s, lada(0.32, 0.8, 0.2), 0x4c4f55, 0, 0.4, 0);
        for (let r = 0; r < 4; r++) for (let k = -1; k <= 1; k++) stenDel(s, lada(0.045, 0.045, 0.01), (r + k) % 2 ? 0xf2b632 : VITT, k * 0.085, 0.3 + r * 0.13, 0.108, false);
        ror(s, [-0.08, 0.2, 0.11], [0.08, 0.1, 0.11], 0.012, ROTT);
      }
    },
    // Leeuwenhoeks enlinsmikroskop: liten mässingsplatta med lins, nål och skruv
    'simple-microscope'(fig) {
      sockel(fig, 0.6, 0.35, TRA);
      stenDel(fig, lada(0.4, 0.82, 0.05), MASSING, 0, 0.52, 0);
      stenDel(fig, new THREE.TorusGeometry(0.075, 0.025, 6, 18), MORKT, 0, 0.72, 0.03, false);
      stenDel(fig, halvklot(0.06), 0xbfe3f2, 0, 0.72, 0.03, false).rotation.x = Math.PI / 2;
      ror(fig, [0.04, 0.02, 0.09], [0.01, 0.66, 0.09], 0.018, JARN, 0.004);
      for (let i = 0; i < 5; i++) stenDel(fig, new THREE.TorusGeometry(0.035, 0.012, 5, 10), JARN, 0.04, 0.14 + i * 0.05, 0.09, false).rotation.x = Math.PI / 2;
    },
    // Kokopporna: en fläckig mjölkko (Jenners vaccin kom från kokoppor)
    cow(fig) {
      stenDel(fig, stolpe(0.6, 0.66, 0.05, 10), 0x6d8850, 0, 0.025, 0);
      stenDel(fig, lada(0.74, 0.36, 0.34), VITT, -0.05, 0.54, 0);
      for (const [x, y, b, h] of [[-0.22, 0.6, 0.2, 0.18], [0.12, 0.47, 0.17, 0.14], [0.16, 0.66, 0.12, 0.1]]) stenDel(fig, lada(b, h, 0.35), SVART, x, y, 0, false);
      for (const x of [-0.36, 0.26]) for (const z of [-0.11, 0.11]) stenDel(fig, lada(0.08, 0.34, 0.08), VITT, x, 0.2, z);
      stenDel(fig, lada(0.24, 0.24, 0.22), VITT, 0.44, 0.72, 0);
      stenDel(fig, lada(0.1, 0.11, 0.18), 0xe0a3a0, 0.59, 0.68, 0);
      for (const z of [-0.12, 0.12]) stenDel(fig, new THREE.ConeGeometry(0.028, 0.13, 6), 0xc9b183, 0.42, 0.9, z, false);
      stenDel(fig, halvklot(0.09), 0xe0a3a0, -0.12, 0.37, 0, false).rotation.x = Math.PI;
    },
    // Ulugh Begs sextant: en stor båge av sten mellan två murar
    'sextant-arc'(fig) {
      sockel(fig, 1.2, 0.5, 0xb7a380);
      for (const z of [-0.12, 0.12]) {
        const form = new THREE.Shape(); form.moveTo(-0.5, 0); form.absarc(-0.5, 0.95, 0.95, -Math.PI / 2, 0, false); form.lineTo(0.55, 0.95); form.lineTo(0.55, 0);
        const geo = new THREE.ExtrudeGeometry(form, { depth: 0.07, bevelEnabled: false, curveSegments: 12 }); geo.translate(0, 0, -0.035);
        stenDel(fig, geo, STEN, 0, 0.07, z);
      }
      for (let i = 1; i < 9; i++) { const v = -Math.PI / 2 + i * Math.PI / 18; stenDel(fig, lada(0.03, 0.03, 0.28), MORKT, -0.5 + Math.cos(v) * 0.95, 1.02 + Math.sin(v) * 0.95, 0, false); }
    },
    // Cheomseongdae: flaskformat stentorn i skift med en öppning och fyrkantig topp
    'bottle-tower'(fig) {
      sockel(fig, 0.75, 0.75, STEN);
      const profil = [[0.34, 0], [0.335, 0.18], [0.3, 0.38], [0.23, 0.6], [0.18, 0.76], [0.175, 0.92]];
      stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 18), STEN, 0, 0.07, 0, false);
      for (let i = 1; i < 9; i++) { const y = i * 0.102; const r = y < 0.38 ? 0.34 - y * 0.1 : Math.max(0.18, 0.3 - (y - 0.38) * 0.34); stenDel(fig, new THREE.TorusGeometry(r, 0.008, 4, 24), 0x8a7f66, 0, 0.07 + y, 0, false).rotation.x = Math.PI / 2; }
      stenDel(fig, lada(0.15, 0.15, 0.02), SVART, 0, 0.56, 0.26, false);
      for (const y of [1.01, 1.09]) stenDel(fig, lada(0.46, 0.06, 0.46), 0xb7ad97, 0, y, 0);
    },
    // Su Songs vattenurtorn: smalnande trätorn med tak, stort vattenhjul och en klotformad himmelsmätare överst
    'water-clock-tower'(fig) {
      sockel(fig, 0.9, 0.7, 0xb7a380);
      stenDel(fig, stolpe(0.3, 0.44, 0.72, 4), TRA, 0, 0.43, 0).rotation.y = Math.PI / 4;
      hjul(fig, 0, 0.32, 0.33, 0.2, 0x2f5d78, 12);
      for (const y of [0.53, 0.8]) stenDel(fig, stolpe(0.2, 0.42, 0.07, 4), 0x2f4a3a, 0, y, 0).rotation.y = Math.PI / 4;
      stenDel(fig, lada(0.3, 0.18, 0.3), 0x8a5f32, 0, 0.92, 0);
      for (const rx of [0, Math.PI / 2, Math.PI / 4]) stenDel(fig, new THREE.TorusGeometry(0.15, 0.015, 5, 20), MASSING, 0, 1.18, 0, false).rotation.x = rx;
    },
    // Prags astronomiska ur: gotisk mur med två stora urtavlor
    'astronomical-clock'(fig) {
      sockel(fig, 0.7, 0.3, STEN);
      stenDel(fig, lada(0.6, 1.12, 0.16), STEN, 0, 0.63, -0.02);
      stenDel(fig, new THREE.ConeGeometry(0.42, 0.28, 4), 0x4c4f55, 0, 1.33, -0.02).rotation.y = Math.PI / 4;
      for (const [y, r, farg] of [[0.84, 0.25, 0x2457a8], [0.33, 0.21, 0xe0b54a]]) {
        stenDel(fig, stolpe(r, r, 0.05, 24), farg, 0, y, 0.07, false).rotation.x = Math.PI / 2;
        stenDel(fig, new THREE.TorusGeometry(r, 0.025, 6, 24), MASSING, 0, y, 0.1, false);
      }
      stenDel(fig, new THREE.TorusGeometry(0.11, 0.015, 5, 20), MASSING, 0.05, 0.87, 0.11, false);
      ror(fig, [0, 0.84, 0.12], [0.16, 0.98, 0.12], 0.012, VITT);
    },
    // Rundetårn: brett runt tegeltorn med rader av fönster och räcke överst
    'round-tower'(fig) {
      stenDel(fig, stolpe(0.34, 0.36, 1.0, 20), 0xb56a4a, 0, 0.5, 0, false);
      for (let i = 0; i < 14; i++) { const v = i * 0.9, y = 0.16 + i * 0.056; stenDel(fig, lada(0.075, 0.12, 0.02), SVART, Math.sin(v) * 0.352, y, Math.cos(v) * 0.352, false).rotation.y = v; }
      stenDel(fig, stolpe(0.39, 0.39, 0.05, 20), STEN, 0, 1.02, 0);
      stenDel(fig, new THREE.TorusGeometry(0.36, 0.012, 4, 24), SVART, 0, 1.14, 0, false).rotation.x = Math.PI / 2;
      for (let i = 0; i < 12; i++) stenDel(fig, lada(0.012, 0.11, 0.012), SVART, Math.sin(i * Math.PI / 6) * 0.36, 1.09, Math.cos(i * Math.PI / 6) * 0.36, false);
      stenDel(fig, halvklot(0.14), JARN, 0, 1.04, 0, false);
    },
    // Antikythera: kugghjul av brons
    gears(fig) {
      const kugg = (x, y, z, r, n) => {
        stenDel(fig, new THREE.TorusGeometry(r, r * 0.11, 5, 24), 0x8c7a3e, x, y, z, false);
        for (let i = 0; i < n; i++) { const v = i / n * Math.PI * 2; stenDel(fig, lada(r * 0.13, r * 0.2, 0.05), 0x8c7a3e, x + Math.sin(v) * r * 1.16, y + Math.cos(v) * r * 1.16, z, false).rotation.z = -v; }
        for (let i = 0; i < 2; i++) stenDel(fig, lada(r * 2, r * 0.13, 0.04), 0x6f7d4e, x, y, z, false).rotation.z = i * Math.PI / 2;
      };
      sockel(fig, 0.7, 0.3);
      kugg(-0.12, 0.54, 0, 0.36, 28);
      kugg(0.36, 0.3, 0.05, 0.17, 14);
      kugg(0.32, 0.82, -0.03, 0.12, 11);
    },
    // MeerKAT: tre vita paraboler på pelare
    'dish-array'(fig) {
      stenDel(fig, stolpe(0.62, 0.68, 0.05, 10), 0xb08a5a, 0, 0.025, 0);
      for (const [x, z, s] of [[-0.38, 0.05, 0.8], [0.06, -0.2, 0.7], [0.36, 0.16, 1]]) {
        ror(fig, [x, 0.04, z], [x, 0.4 * s, z], 0.035 * s, VITT);
        const skal = stenDel(fig, new THREE.SphereGeometry(0.34 * s, 18, 6, 0, Math.PI * 2, 0, Math.PI / 3.2), VITT, x, 0.4 * s, z, false);
        skal.material.side = THREE.DoubleSide; skal.rotation.x = Math.PI + 0.7;
        skal.position.add(new THREE.Vector3(0, 0.34 * s, 0).applyEuler(skal.rotation).negate()).y += 0.02;
        ror(fig, [x, 0.4 * s, z], [x, 0.4 * s + 0.2 * s, z + 0.17 * s], 0.008, JARN);
      }
    },
    // SALT: vitt observatorium med silverkupol och smalt torn bredvid
    'observatory-dome'(fig) {
      sockel(fig, 1.0, 0.6, 0xb08a5a);
      stenDel(fig, stolpe(0.34, 0.37, 0.48, 14), VITT, -0.12, 0.31, 0);
      stenDel(fig, halvklot(0.36), 0xcfd6dc, -0.12, 0.55, 0, false);
      stenDel(fig, lada(0.11, 0.3, 0.03), SVART, -0.12, 0.74, 0.3, false).rotation.x = -0.6;
      stenDel(fig, stolpe(0.07, 0.085, 1.0, 10), VITT, 0.4, 0.57, -0.08);
      stenDel(fig, halvklot(0.085), 0xcfd6dc, 0.4, 1.07, -0.08, false);
    },
    // Andrées ballong: stor gasballong med nät och korg
    balloon(fig) {
      stenDel(fig, stolpe(0.55, 0.6, 0.05, 10), VITT, 0, 0.025, 0);
      stenDel(fig, new THREE.SphereGeometry(0.44, 18, 14), 0xd8b98c, 0, 0.98, 0, false);
      for (let i = 0; i < 4; i++) stenDel(fig, new THREE.TorusGeometry(0.443, 0.006, 4, 32), MORKT, 0, 0.98, 0, false).rotation.y = i * Math.PI / 4;
      stenDel(fig, new THREE.ConeGeometry(0.3, 0.3, 14, 1, true), 0xc9a878, 0, 0.53, 0, false).rotation.x = Math.PI;
      stenDel(fig, stolpe(0.13, 0.11, 0.16, 10), TRA, 0, 0.19, 0);
      for (const x of [-0.11, 0.11]) ror(fig, [x, 0.26, 0], [x * 1.9, 0.66, 0], 0.008, MORKT);
    },
    // Spirit of St. Louis: enmotorigt silverfärgat högvingat plan
    monoplane(fig) { flygplan(fig, 0xc3cbd2, 0xc3cbd2, [0]); },
    // Southern Cross: tremotorigt, mörkblå kropp och ljus vinge (fotot är svartvitt, färgerna är en tolkning)
    trimotor(fig) { flygplan(fig, 0x2f4a78, 0xe4dccb, [0, -0.34, 0.34]); },
  };
}
