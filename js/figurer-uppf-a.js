// Provläget 3D-figurer (#4695): uppfinningar, del A. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden
// ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function uppfinningarA({ stenDel, lada, stolpe, halvklot }) {
  const TRA = 0x6e4a26, MORKT = 0x3b2813, SVART = 0x26221d, MASSING = 0xd6a844, VITT = 0xf6f3ea, STEN = 0xcfc4ac, JARN = 0x7d7a74, ROTT = 0xb23b2a, LERA = 0xb9774a, GRONT = 0x5f8a3c, BLATT = 0x2f7fb8;
  const v3 = p => new THREE.Vector3(...p);
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r) => {
    const fran = v3(a), d = v3(b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 8), farg, 0, 0, 0, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  /** En mjuk kurva genom punkterna som ett rör. */
  const bage = (fig, punkter, r, farg) => stenDel(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter.map(v3)), 24, r, 7), farg, 0, 0, 0, false);
  /** En platt form i x–y-planet med tjocklek d. */
  const platt = (punkter, d) => {
    const s = new THREE.Shape(); punkter.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return geo;
  };
  const sockel = (fig, b = 0.8, d = 0.45, farg = 0x8d8478) => stenDel(fig, lada(b, 0.07, d), farg, 0, 0.035, 0);
  const klot = (fig, r, farg, x, y, z, skala = [1, 1, 1], kant = false) => {
    const m = stenDel(fig, new THREE.SphereGeometry(r, 12, 9), farg, x, y, z, kant);
    m.scale.set(...skala);
    return m;
  };

  return {
    // Stenverktyget: droppformad handkil med flisade kanter
    'teardrop-handaxe'(fig) {
      sockel(fig, 0.6, 0.35, 0xb7a380);
      stenDel(fig, platt([[-0.12, 0.08], [0.16, 0.08], [0.34, 0.22], [0.4, 0.44], [0.31, 0.64], [0.24, 0.84], [0.12, 0.99], [0.02, 1.18], [-0.1, 0.98], [-0.24, 0.83], [-0.3, 0.62], [-0.39, 0.42], [-0.31, 0.21]], 0.14), 0x8a8478);
      for (const [x, y, b, h, v, farg] of [[-0.12, 0.45, 0.2, 0.36, 0.3, 0xa7a196], [0.14, 0.55, 0.19, 0.3, -0.4, 0x6f6a60], [0.02, 0.84, 0.13, 0.28, 0.1, 0xa7a196], [0.05, 0.25, 0.26, 0.18, -0.2, 0x9b958a]])
        stenDel(fig, platt([[-b / 2, 0], [0, -h / 2], [b / 2, 0], [0, h / 2]], 0.02), farg, x, y, 0.078, false).rotation.z = v;
    },
    // Jordbruket: ett stort sädesax med borst
    'grain-ear'(fig) {
      const guld = 0xe0b23c;
      sockel(fig, 0.5, 0.3, 0x8a5f32);
      ror(fig, [0, 0.05, 0], [0, 1.02, 0], 0.03, 0xc89b38);
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
        const y = 0.48 + i * 0.13 + (s > 0 ? 0.05 : 0);
        klot(fig, 0.1, guld, s * 0.1, y, 0, [0.75, 1.35, 0.75], true).rotation.z = -s * 0.5;
        ror(fig, [s * 0.14, y + 0.08, 0], [s * 0.3, y + 0.32, 0], 0.009, 0xc89b38);
      }
      klot(fig, 0.09, guld, 0, 1.17, 0, [0.75, 1.4, 0.75], true);
      ror(fig, [0, 1.25, 0], [0, 1.4, 0], 0.009, 0xc89b38);
      for (const s of [-1, 1]) bage(fig, [[0, 0.14, 0], [s * 0.2, 0.34, 0.03], [s * 0.4, 0.3, 0.05]], 0.028, 0x9a9a3a);
    },
    // Keramiken: bukig kruka med sicksackband
    'zigzag-pot'(fig) {
      const profil = [[0, 0], [0.22, 0], [0.4, 0.18], [0.47, 0.4], [0.42, 0.6], [0.26, 0.76], [0.25, 0.86], [0.32, 0.96]];
      stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 20), LERA, 0, 0, 0, false).material.side = THREE.DoubleSide;
      stenDel(fig, new THREE.TorusGeometry(0.32, 0.03, 6, 24), 0x8a4f2c, 0, 0.96, 0, false).rotation.x = Math.PI / 2;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2, r = 0.485;
        const y0 = i % 2 ? 0.52 : 0.32, y1 = i % 2 ? 0.32 : 0.52;
        ror(fig, [Math.sin(a) * r, y0, Math.cos(a) * r], [Math.sin(b) * r, y1, Math.cos(b) * r], 0.025, MORKT);
      }
    },
    // Båten: lång urholkad stam med uppböjda ändar
    'dugout-canoe'(fig) {
      stenDel(fig, stolpe(0.6, 0.64, 0.05, 14), BLATT, 0, 0.025, 0).scale.z = 0.6;
      stenDel(fig, platt([[-0.68, 0.48], [-0.42, 0.3], [0.42, 0.3], [0.68, 0.48], [0.46, 0.08], [-0.46, 0.08]], 0.3), TRA);
      stenDel(fig, lada(0.82, 0.015, 0.2), MORKT, 0, 0.306, 0, false);
      for (const x of [-0.2, 0.2]) stenDel(fig, lada(0.07, 0.05, 0.28), 0x8a5f32, x, 0.31, 0);
      ror(fig, [-0.2, 0.34, 0.08], [0.24, 0.72, 0.08], 0.022, 0x8a5f32);
      klot(fig, 0.09, 0x8a5f32, 0.3, 0.77, 0.08, [1.5, 0.7, 0.3]).rotation.z = 0.71;
    },
    // Skriften: lertavla med tre kilar
    'wedge-tablet'(fig) {
      sockel(fig, 0.8, 0.4, 0xb7a380);
      stenDel(fig, platt([[-0.38, 0.07], [0.38, 0.07], [0.43, 0.2], [0.42, 0.88], [0.32, 1.0], [-0.32, 1.0], [-0.42, 0.88], [-0.43, 0.2]], 0.18), 0xc9996a);
      const kil = (x, y, v) => stenDel(fig, platt([[-0.12, 0.09], [0.12, 0.09], [0.025, -0.03], [0.012, -0.24], [-0.012, -0.24], [-0.025, -0.03]], 0.035), MORKT, x, y, 0.1, false).rotation.z = v;
      kil(-0.19, 0.76, 0); kil(0.15, 0.72, Math.PI / 2); kil(0.02, 0.38, -0.75);
    },
    // Bevattningen: tre blå fåror genom en brun ruta, lutad mot betraktaren
    'irrigation-channels'(fig) {
      sockel(fig, 0.8, 0.5, 0x6e5236);
      const g = new THREE.Group(); g.position.set(0, 0.36, 0); g.rotation.x = 0.55; fig.add(g);
      stenDel(g, lada(1.1, 0.12, 0.82), 0x9a6c3f, 0, 0, 0);
      stenDel(g, lada(1.1, 0.02, 0.1), BLATT, 0, 0.065, -0.33, false);
      for (const x of [-0.32, 0, 0.32]) {
        stenDel(g, lada(0.11, 0.02, 0.68), BLATT, x, 0.07, 0.07, false);
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) stenDel(g, new THREE.ConeGeometry(0.04, 0.12, 5), GRONT, x + s * 0.12, 0.12, -0.14 + i * 0.22, false);
      }
      stenDel(fig, lada(0.14, 0.3, 0.14), 0x6e5236, 0, 0.18, -0.12);
    },
    // Kopparsmältningen: liten schaktugn med orange droppe
    'shaft-furnace'(fig) {
      sockel(fig, 1.0, 0.6, 0xb7a380);
      stenDel(fig, stolpe(0.19, 0.36, 0.82, 10), LERA, -0.06, 0.48, 0);
      stenDel(fig, new THREE.TorusGeometry(0.19, 0.045, 6, 18), 0x8a4f2c, -0.06, 0.89, 0, false).rotation.x = Math.PI / 2;
      stenDel(fig, new THREE.ConeGeometry(0.14, 0.34, 7), 0xf2872a, -0.06, 1.06, 0, false);
      stenDel(fig, halvklot(0.14), SVART, -0.06, 0.07, 0.31, false).scale.z = 0.5;
      const eld = 0xff8a1e;
      klot(fig, 0.11, eld, 0.34, 0.2, 0.25, [1, 1, 1]).material.emissive.set(0x7a3000);
      stenDel(fig, new THREE.ConeGeometry(0.095, 0.2, 10), eld, 0.34, 0.34, 0.25, false).material.emissive.set(0x7a3000);
    },
    // Järnframställningen: städ på en stubbe
    anvil(fig) {
      stenDel(fig, stolpe(0.27, 0.32, 0.34, 10), TRA, 0, 0.17, 0);
      stenDel(fig, lada(0.46, 0.1, 0.3), 0x55524c, 0, 0.39, 0);
      stenDel(fig, lada(0.24, 0.2, 0.2), 0x55524c, 0, 0.54, 0);
      stenDel(fig, lada(0.66, 0.19, 0.3), 0x66635d, 0.07, 0.73, 0);
      stenDel(fig, new THREE.ConeGeometry(0.11, 0.36, 10), 0x66635d, -0.44, 0.75, 0).rotation.z = Math.PI / 2;
      ror(fig, [0.02, 0.86, 0.06], [0.42, 1.18, 0.06], 0.028, 0x8a5f32);
      stenDel(fig, lada(0.14, 0.25, 0.14), SVART, 0.02, 0.87, 0.06).rotation.z = -0.9;
    },
    // Mynten: oval guldklimp (elektrum) med stämpel
    'electrum-coin'(fig) {
      const guld = 0xe3c15a;
      sockel(fig, 0.6, 0.35, 0x8d8478);
      klot(fig, 0.5, guld, 0, 0.6, 0, [1, 1.08, 0.3], true);
      stenDel(fig, new THREE.TorusGeometry(0.29, 0.035, 6, 20), 0x9a7a24, 0, 0.6, 0.14, false);
      // Förenklat lejonhuvud som stämpel: man och nos
      klot(fig, 0.15, 0x9a7a24, -0.03, 0.62, 0.14, [1, 1, 0.45]);
      stenDel(fig, lada(0.15, 0.11, 0.06), 0x9a7a24, 0.11, 0.56, 0.17, false);
      stenDel(fig, new THREE.ConeGeometry(0.05, 0.11, 4), 0x9a7a24, -0.07, 0.8, 0.15, false);
    },
    // Sedlarna: avlång lapp med röd stämpel
    'paper-banknote'(fig) {
      sockel(fig, 0.6, 0.3, TRA);
      stenDel(fig, lada(0.62, 1.22, 0.05), 0xe8d9b0, 0, 0.68, 0);
      for (const x of [-0.25, 0.25]) stenDel(fig, lada(0.025, 1.08, 0.008), SVART, x, 0.68, 0.029, false);
      for (const y of [1.22, 1.06, 0.14]) stenDel(fig, lada(0.52, 0.025, 0.008), SVART, 0, y, 0.029, false);
      for (const x of [-0.12, 0, 0.12]) for (let i = 0; i < 3; i++) stenDel(fig, lada(0.05, 0.075, 0.008), SVART, x, 0.96 - i * 0.11, 0.029, false);
      stenDel(fig, lada(0.34, 0.34, 0.012), ROTT, 0.02, 0.45, 0.033, false).rotation.z = 0.06;
      stenDel(fig, lada(0.18, 0.18, 0.012), 0xe8d9b0, 0.02, 0.45, 0.037, false).rotation.z = 0.06;
      stenDel(fig, lada(0.08, 0.08, 0.012), ROTT, 0.02, 0.45, 0.041, false);
    },
    // Nollan: stor ring på en stenplatta
    'zero-slab'(fig) {
      sockel(fig, 0.95, 0.4, 0x8d8478);
      stenDel(fig, platt([[-0.44, 0.07], [0.44, 0.07], [0.44, 1.02], [0.3, 1.18], [-0.3, 1.18], [-0.44, 1.02]], 0.16), 0xc4a27c);
      stenDel(fig, new THREE.TorusGeometry(0.25, 0.075, 8, 28), MORKT, 0, 0.62, 0.09, false).scale.set(0.9, 1.25, 0.8);
    },
    // Det mekaniska uret: öppet järnverk med två kugghjul och lod
    'iron-clockwork'(fig) {
      for (const x of [-0.44, 0.44]) stenDel(fig, lada(0.08, 1.2, 0.2), SVART, x, 0.6, -0.04);
      for (const y of [0.42, 1.18]) stenDel(fig, lada(0.96, 0.08, 0.2), SVART, 0, y, -0.04);
      for (const [x, y, r, n, farg] of [[-0.12, 0.8, 0.24, 14, 0x9a968e], [0.22, 0.64, 0.13, 9, MASSING]]) {
        stenDel(fig, new THREE.TorusGeometry(r, r * 0.14, 5, 22), farg, x, y, 0.08, false);
        for (let i = 0; i < n; i++) { const v = i / n * Math.PI * 2; stenDel(fig, lada(r * 0.18, r * 0.25, 0.05), farg, x + Math.sin(v) * r * 1.2, y + Math.cos(v) * r * 1.2, 0.08, false).rotation.z = -v; }
        for (let i = 0; i < 2; i++) stenDel(fig, lada(r * 2, r * 0.14, 0.04), farg, x, y, 0.08, false).rotation.z = i * Math.PI / 2;
      }
      for (const [x, y] of [[-0.26, 0.14], [0.24, 0.24]]) {
        ror(fig, [x, y, 0.08], [x, 0.78, 0.08], 0.01, MORKT);
        stenDel(fig, stolpe(0.09, 0.09, 0.2, 10), JARN, x, y, 0.08);
      }
    },
    // Elektromagnetismen: spole av koppartråd kring en järnstav
    'coil-magnet'(fig) {
      sockel(fig, 1.0, 0.45, TRA);
      for (const x of [-0.48, 0.48]) stenDel(fig, lada(0.09, 0.5, 0.2), 0x8a5f32, x, 0.3, 0);
      ror(fig, [-0.66, 0.54, 0], [0.66, 0.54, 0], 0.085, JARN);
      for (let i = 0; i < 7; i++) stenDel(fig, new THREE.TorusGeometry(0.21, 0.043, 7, 20), 0xc8702f, -0.3 + i * 0.1, 0.54, 0, false).rotation.y = Math.PI / 2 - 0.18;
      bage(fig, [[-0.3, 0.33, 0.03], [-0.36, 0.12, 0.18], [-0.24, 0.08, 0.2]], 0.025, 0xc8702f);
      bage(fig, [[0.3, 0.33, 0.03], [0.36, 0.12, 0.18], [0.24, 0.08, 0.2]], 0.025, 0xc8702f);
    },
    // Narkosen: glaskula med slang och mask
    'ether-inhaler'(fig) {
      sockel(fig, 1.0, 0.45, TRA);
      const glas = klot(fig, 0.33, 0xbfe3f2, -0.24, 0.45, 0, [1, 1, 1], false);
      glas.material.transparent = true; glas.material.opacity = 0.65; glas.material.depthWrite = false;
      stenDel(fig, new THREE.TorusGeometry(0.33, 0.012, 5, 28), 0x3d6e86, -0.24, 0.45, 0, false);
      klot(fig, 0.17, 0xd9a23c, -0.24, 0.25, 0, [1.4, 0.7, 1.4]);
      stenDel(fig, stolpe(0.08, 0.09, 0.12, 10), MASSING, -0.24, 0.81, 0);
      bage(fig, [[-0.24, 0.86, 0], [-0.08, 1.08, 0.02], [0.22, 0.98, 0.05], [0.24, 0.55, 0.08], [0.36, 0.34, 0.12]], 0.05, SVART);
      stenDel(fig, stolpe(0.07, 0.2, 0.24, 14), MASSING, 0.42, 0.22, 0.14).rotation.z = 0.35;
    },
    // Penicillinet: odlingsskål lutad mot betraktaren, med mögelfläck och bakteriekolonier
    'petri-dish'(fig) {
      sockel(fig, 0.6, 0.35, TRA);
      const g = new THREE.Group(); g.position.set(0, 0.6, 0); g.rotation.x = 1.15; fig.add(g);
      stenDel(g, stolpe(0.55, 0.55, 0.08, 28), 0xe8c98a, 0, 0, 0);
      stenDel(g, new THREE.TorusGeometry(0.55, 0.035, 6, 32), 0xd6ecf2, 0, 0.055, 0, false).rotation.x = Math.PI / 2;
      stenDel(g, stolpe(0.19, 0.19, 0.03, 11), 0x4f7d5a, -0.14, 0.05, -0.16, false);
      stenDel(g, stolpe(0.11, 0.11, 0.03, 9), VITT, -0.14, 0.065, -0.16, false);
      for (const [x, z] of [[0.3, 0.05], [0.18, 0.3], [-0.12, 0.34], [0.36, -0.2], [-0.37, 0.19], [0.08, 0.14], [0.3, 0.25]]) stenDel(g, stolpe(0.042, 0.042, 0.03, 8), 0xa8742c, x, 0.055, z, false);
      stenDel(fig, lada(0.1, 0.4, 0.08), 0x8a5f32, 0, 0.24, -0.12);
    },
    // Transistorn: liten hatt med tre ben
    transistor(fig) {
      for (const [x, z] of [[-0.19, 0], [0, 0.14], [0.19, 0]]) {
        ror(fig, [x, 0.62, z], [x * 1.9, 0.3, z * 1.5], 0.032, 0xc9ccd0);
        ror(fig, [x * 1.9, 0.3, z * 1.5], [x * 1.9, 0, z * 1.5], 0.032, 0xc9ccd0);
      }
      stenDel(fig, stolpe(0.4, 0.4, 0.07, 20), 0x55585e, 0, 0.64, 0);
      stenDel(fig, stolpe(0.34, 0.34, 0.45, 20), 0x6d737c, 0, 0.9, 0);
      stenDel(fig, lada(0.12, 0.07, 0.14), 0x55585e, 0.42, 0.64, 0);
    },
    // Internet: tre noder förbundna med streck
    'network-nodes'(fig) {
      sockel(fig, 0.9, 0.35);
      const noder = [[-0.45, 0.3, 0], [0.45, 0.36, 0], [0, 1.14, 0]];
      noder.forEach((p, i) => ror(fig, p, noder[(i + 1) % 3], 0.035, MORKT));
      for (const x of [-0.45, 0.45]) ror(fig, [x * 0.7, 0.05, 0], [x, 0.3, 0], 0.025, JARN);
      noder.forEach((p, i) => klot(fig, 0.17, [BLATT, ROTT, MASSING][i], ...p, [1, 1, 1], false));
    },
    // Pil och båge: spänd båge med pil
    'bow-arrow'(fig) {
      sockel(fig, 0.5, 0.3, 0xb7a380);
      ror(fig, [0.05, 0.05, 0], [0.22, 0.66, 0], 0.02, MORKT);
      bage(fig, [[-0.18, 0.08, 0], [0.12, 0.24, 0], [0.3, 0.5, 0], [0.27, 0.69, 0], [0.3, 0.88, 0], [0.12, 1.14, 0], [-0.18, 1.3, 0]], 0.045, TRA);
      for (const y of [0.08, 1.3]) ror(fig, [-0.18, y, 0], [-0.36, 0.69, 0], 0.012, VITT);
      ror(fig, [-0.42, 0.69, 0.02], [0.52, 0.69, 0.02], 0.022, 0x8a5f32);
      stenDel(fig, new THREE.ConeGeometry(0.075, 0.2, 4), SVART, 0.6, 0.69, 0.02).rotation.z = -Math.PI / 2;
      for (const x of [-0.4, -0.3]) for (const s of [-1, 1]) stenDel(fig, lada(0.14, 0.04, 0.012), ROTT, x, 0.69 + s * 0.045, 0.02, false).rotation.z = -s * 0.6;
    },
    // Kastspjutet: tre korslagda träspjut
    'crossed-spears'(fig) {
      sockel(fig, 0.8, 0.4, 0x6d8850);
      for (const [x0, x1, z] of [[-0.45, 0.45, -0.07], [0.45, -0.45, 0], [-0.04, 0.04, 0.08]]) {
        const a = [x0, 0.06, z], b = [x1, 1.25, z], m = [x0 + (x1 - x0) * 0.82, 0.06 + 1.19 * 0.82, z];
        ror(fig, a, m, 0.025, 0x9a6c3f, 0.038);
        ror(fig, m, [b[0] + (x1 - x0) * 0.08, 1.35, z], 0.038, 0xd9b477, 0.002);
      }
      stenDel(fig, new THREE.TorusGeometry(0.075, 0.03, 6, 14), MORKT, 0, 0.66, 0.02, false).rotation.x = Math.PI / 2;
    },
    // Fiskenätet: rutnät i en båge med flöten överst och sänken nertill
    'fishing-net'(fig) {
      sockel(fig, 0.8, 0.35, BLATT);
      const rep = 0x8a6a42, p = (i, j) => [-0.52 + i * 0.173, 0.2 + j * 0.17 - Math.sin(i / 6 * Math.PI) * 0.08, Math.sin(i / 6 * Math.PI) * 0.1];
      for (let j = 0; j <= 5; j++) bage(fig, [0, 1, 2, 3, 4, 5, 6].map(i => p(i, j)), 0.014, rep);
      for (let i = 0; i <= 6; i++) ror(fig, p(i, 0), p(i, 5), 0.014, rep);
      for (let i = 0; i <= 6; i += 2) {
        const [x, y, z] = p(i, 5); klot(fig, 0.085, 0xc98a4b, x, y + 0.03, z, [1.2, 1, 1]);
        const s = p(i, 0); klot(fig, 0.055, 0x6f6c66, s[0], s[1], s[2]);
      }
    },
    // Fiskkroken: J-formad vit krok av snäckskal
    'fish-hook'(fig) {
      sockel(fig, 0.7, 0.35, BLATT);
      bage(fig, [[0.2, 1.14, 0], [0.22, 0.75, 0], [0.22, 0.46, 0], [0.1, 0.22, 0], [-0.12, 0.18, 0], [-0.3, 0.33, 0], [-0.32, 0.6, 0]], 0.09, VITT);
      klot(fig, 0.09, VITT, 0.2, 1.14, 0);
      stenDel(fig, new THREE.ConeGeometry(0.09, 0.24, 8), VITT, -0.322, 0.71, 0, false);
      stenDel(fig, new THREE.ConeGeometry(0.045, 0.19, 5), VITT, -0.22, 0.56, 0, false).rotation.z = -2.45;
      stenDel(fig, new THREE.TorusGeometry(0.105, 0.028, 6, 16), MORKT, 0.2, 1.07, 0, false).rotation.x = Math.PI / 2;
      bage(fig, [[0.2, 1.08, 0.08], [0.34, 1.26, 0.05], [0.52, 1.3, 0]], 0.014, 0x8a6a42);
    },
    // Slipade stenyxan: blank yxegg i klyvt träskaft
    'hafted-axe'(fig) {
      sockel(fig, 0.6, 0.35, 0xb7a380);
      ror(fig, [0.22, 0.06, 0], [0.0, 1.06, 0], 0.055, TRA);
      for (const z of [-0.075, 0.075]) ror(fig, [0.01, 1.0, z * 0.3], [-0.04, 1.26, z], 0.035, TRA);
      const egg = stenDel(fig, platt([[0.25, -0.09], [0.22, 0.09], [-0.18, 0.19], [-0.36, 0.14], [-0.42, 0], [-0.36, -0.16], [-0.18, -0.2]], 0.12), 0x4f6660, -0.07, 1.04, 0);
      egg.material.flatShading = false; egg.material.emissive.set(0x25342f);
      stenDel(fig, platt([[-0.36, 0.14], [-0.42, 0], [-0.36, -0.16], [-0.32, 0]], 0.13), 0xbfd4cc, -0.07, 1.04, 0, false);
      for (const y of [0.9, 1.18]) stenDel(fig, new THREE.TorusGeometry(0.075, 0.025, 6, 14), 0xc9a878, y > 1 ? -0.02 : 0.035, y, 0, false).rotation.x = Math.PI / 2;
    },
    // Bumerangen: vinkelformat blad
    boomerang(fig) {
      sockel(fig, 0.5, 0.3, 0xb08a5a);
      ror(fig, [0, 0.05, -0.04], [0, 0.82, -0.04], 0.022, MORKT);
      const form = new THREE.Shape();
      form.moveTo(-0.66, 0.35); form.quadraticCurveTo(-0.2, 1.22, 0.08, 1.2); form.quadraticCurveTo(0.32, 1.18, 0.66, 0.35);
      form.quadraticCurveTo(0.56, 0.25, 0.46, 0.35); form.quadraticCurveTo(0.16, 0.9, 0.02, 0.89); form.quadraticCurveTo(-0.14, 0.88, -0.46, 0.35); form.quadraticCurveTo(-0.56, 0.25, -0.66, 0.35);
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.09, bevelEnabled: false, curveSegments: 10 }); geo.translate(0, 0, -0.045);
      stenDel(fig, geo, 0x8a4f2c);
      for (const s of [-1, 1]) for (const d of [0, 0.09]) stenDel(fig, lada(0.2, 0.03, 0.01), 0xe8d9b0, s * (0.43 - d * 0.7), 0.55 + d * 1.6, 0.05, false).rotation.z = -s * 0.55;
    },
    // Skidan: två långa spetsiga brädor med uppböjda spetsar, i kors
    'wooden-skis'(fig) {
      stenDel(fig, stolpe(0.55, 0.62, 0.07, 12), VITT, 0, 0.035, 0).scale.z = 0.6;
      for (const [v, z, farg] of [[-0.36, -0.035, TRA], [0.36, 0.035, 0x9a6c3f]]) {
        const g = new THREE.Group(); g.position.set(0, 0.7, z); g.rotation.z = v; fig.add(g);
        stenDel(g, platt([[0, -0.68], [0.075, -0.52], [0.075, 0.42], [0.06, 0.56], [0, 0.72], [-0.06, 0.56], [-0.075, 0.42], [-0.075, -0.52]], 0.05), farg);
        stenDel(g, lada(0.17, 0.11, 0.03), MORKT, 0, -0.06, z > 0 ? 0.035 : -0.035, false);
      }
    },
    // Potatisodlingen: tre knölar med grodd
    potatoes(fig) {
      stenDel(fig, stolpe(0.58, 0.64, 0.07, 12), 0x6e5236, 0, 0.035, 0);
      const knol = 0xc49456;
      klot(fig, 0.3, knol, -0.25, 0.3, 0.06, [1.15, 0.85, 0.9]).rotation.z = 0.2;
      klot(fig, 0.27, 0xb4804a, 0.28, 0.27, 0.08, [1.2, 0.82, 0.9]).rotation.z = -0.25;
      klot(fig, 0.27, 0xd3a766, 0.02, 0.62, -0.08, [1.15, 0.85, 0.9]).rotation.z = 0.35;
      for (const [x, y, z] of [[-0.34, 0.36, 0.31], [-0.14, 0.22, 0.32], [0.36, 0.31, 0.31], [0.1, 0.62, 0.16]]) klot(fig, 0.03, MORKT, x, y, z);
      bage(fig, [[0.02, 0.82, -0.08], [-0.01, 0.98, -0.05], [0.07, 1.1, -0.05]], 0.028, 0xd9d6b0);
      for (const s of [-1, 1]) klot(fig, 0.09, GRONT, 0.07 + s * 0.09, 1.14, -0.05, [1.3, 0.55, 0.7], true).rotation.z = s * 0.5;
    },
    // Majsodlingen: kolv med två blad
    'corn-cob'(fig) {
      sockel(fig, 0.5, 0.3, 0x6e5236);
      stenDel(fig, stolpe(0.04, 0.05, 0.25, 8), 0x7f9a44, 0, 0.18, 0);
      const profil = [[0.08, 0], [0.19, 0.1], [0.22, 0.38], [0.19, 0.68], [0.1, 0.9], [0, 0.98]];
      stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 14), 0xf2c02c, 0, 0.28, 0, false);
      for (let j = 0; j < 7; j++) for (let i = -2; i <= 2; i++) {
        const v = i * 0.48 + (j % 2) * 0.18, r = j > 4 ? 0.19 - (j - 5) * 0.045 : 0.215;
        klot(fig, 0.047, 0xffd84a, Math.sin(v) * r, 0.46 + j * 0.105, Math.cos(v) * r);
      }
      for (const s of [-1, 1]) {
        const form = new THREE.Shape(); form.moveTo(0, 0.14); form.quadraticCurveTo(s * 0.46, 0.34, s * 0.48, 1.0); form.quadraticCurveTo(s * 0.18, 0.66, 0, 0.5);
        const geo = new THREE.ExtrudeGeometry(form, { depth: 0.07, bevelEnabled: false, curveSegments: 10 }); geo.translate(0, 0, -0.035);
        stenDel(fig, geo, s > 0 ? 0x6d9a3c : GRONT, s * 0.03, 0.06, 0.02);
      }
    },
    // Risodlingen: hängande risvippa
    'rice-panicle'(fig) {
      sockel(fig, 0.7, 0.4, BLATT);
      bage(fig, [[-0.3, 0.05, 0], [-0.26, 0.6, 0], [-0.14, 1.05, 0], [0.04, 1.22, 0]], 0.03, 0x8a9a3a);
      bage(fig, [[-0.3, 0.1, 0], [-0.4, 0.5, 0.04], [-0.56, 0.66, 0.08]], 0.035, 0x7f9a44);
      for (const [dx, y1, z] of [[0.22, 0.58, 0.06], [0.42, 0.66, -0.04], [0.56, 0.86, 0.04], [0.06, 0.62, -0.08]]) {
        const kurva = new THREE.CatmullRomCurve3([v3([-0.1, 1.11, 0]), v3([dx * 0.6, 1.24 - (1.1 - y1) * 0.15, z]), v3([dx, y1, z])]);
        stenDel(fig, new THREE.TubeGeometry(kurva, 16, 0.014, 5), 0xc89b38, 0, 0, 0, false);
        for (let i = 3; i <= 7; i++) {
          const p = kurva.getPoint(i / 7);
          klot(fig, 0.055, i % 2 ? 0xf0cd62 : 0xdcb244, p.x + (i % 2 ? 0.03 : -0.03), p.y, p.z, [0.75, 1.4, 0.75]).rotation.z = i % 2 ? 0.3 : -0.3;
        }
      }
    },
  };
}
