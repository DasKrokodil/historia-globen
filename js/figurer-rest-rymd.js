// Provläget 3D-figurer (#4695): rymdfarkoster. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden
// ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function restRymd({ stenDel, lada, stolpe, halvklot }) {
  const VITT = 0xf6f3ea, SILVER = 0xc9d0d6, GRA = 0x8d8478, MORKGRA = 0x55524d, SVART = 0x26221d, GULD = 0xd6a844, BLATT = 0x2457a8, ORANGE = 0xc8702c, ROTT = 0xb23b2a, GRONT = 0x6f7f63, HUND = 0xc99560;
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 6), farg, 0, 0, 0, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const klot = (fig, r, farg, x, y, z, kant = false) => stenDel(fig, new THREE.SphereGeometry(r, 14, 10), farg, x, y, z, kant);
  /** Ett stativ och en grupp i höjden y där farkosten byggs kring sin mitt, lutad vz radianer. */
  const stativ = (fig, y, vz = 0) => {
    stenDel(fig, stolpe(0.2, 0.24, 0.05, 14), GRA, 0, 0.025, 0);
    ror(fig, [0, 0.05, 0], [0, y, 0], 0.018, MORKGRA);
    const g = new THREE.Group(); g.position.set(0, y, 0); g.rotation.z = vz; fig.add(g);
    return g;
  };
  /** En liggande cylinder längs x-axeln, r1 åt -x och r2 åt +x. */
  const tunna = (fig, r1, r2, langd, farg, x, n = 14) => {
    const m = stenDel(fig, stolpe(r2, r1, langd, n), farg, x, 0, 0);
    m.rotation.z = -Math.PI / 2;
    return m;
  };
  /** En solpanel med ljusa skarvar, b längs x och h längs y. */
  const panel = (fig, x, y, z, b, h, farg = BLATT) => {
    stenDel(fig, lada(b, h, 0.02), farg, x, y, z);
    const lodrat = h > b, n = 3;
    for (let i = 1; i < n; i++) {
      const s = i / n - 0.5;
      stenDel(fig, lada(lodrat ? b : 0.008, lodrat ? 0.008 : h, 0.026), SILVER, x + (lodrat ? 0 : s * b), y + (lodrat ? s * h : 0), z, false);
    }
  };
  /** En platt form i x–y-planet med tjocklek d. */
  const platt = (fig, punkter, d, farg, z = 0) => {
    const s = new THREE.Shape(); punkter.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, 0, 0, z);
  };

  return {
    // Explorer 1: smal pennformad satellit med fyra piskantenner
    'pencil-satellite'(fig) {
      const g = stativ(fig, 0.7, 0.55);
      stenDel(g, stolpe(0.09, 0.09, 0.8, 12), SILVER, 0, 0, 0);
      stenDel(g, new THREE.ConeGeometry(0.09, 0.22, 12), VITT, 0, 0.51, 0);
      for (const y of [-0.3, -0.18, 0.16, 0.28]) stenDel(g, stolpe(0.093, 0.093, 0.05, 12), SVART, 0, y, 0, false);
      stenDel(g, stolpe(0.06, 0.075, 0.08, 10), MORKGRA, 0, -0.44, 0);
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ror(g, [x * 0.08, 0, z * 0.08], [x * 0.5, -0.12, z * 0.5], 0.01, GULD);
    },
    // Sputnik 2: spetsig konstruktion med klot och hundkabin med fönster
    'dog-capsule'(fig) {
      stenDel(fig, stolpe(0.34, 0.4, 0.09, 14), GRA, 0, 0.045, 0);
      stenDel(fig, stolpe(0.26, 0.26, 0.48, 16), SILVER, 0, 0.33, 0);
      stenDel(fig, new THREE.TorusGeometry(0.135, 0.028, 6, 20), MORKGRA, 0, 0.33, 0.255, false);
      stenDel(fig, new THREE.CircleGeometry(0.13, 20), SVART, 0, 0.33, 0.264, false);
      klot(fig, 0.065, HUND, 0, 0.32, 0.275);
      klot(fig, 0.035, VITT, 0, 0.3, 0.335);
      klot(fig, 0.014, SVART, 0, 0.31, 0.37);
      for (const s of [-1, 1]) stenDel(fig, new THREE.ConeGeometry(0.028, 0.085, 6), HUND, s * 0.048, 0.39, 0.29, false).rotation.z = -s * 0.35;
      klot(fig, 0.19, SILVER, 0, 0.76, 0, true);
      stenDel(fig, stolpe(0.09, 0.12, 0.2, 12), VITT, 0, 1.0, 0);
      stenDel(fig, new THREE.ConeGeometry(0.09, 0.22, 12), SILVER, 0, 1.21, 0);
      for (const s of [-1, 1]) for (const z of [-0.18, 0.18]) ror(fig, [s * 0.24, 0.08, z], [0, 1.1, 0], 0.012, MORKGRA);
      for (const s of [-1, 1]) ror(fig, [s * 0.14, 0.82, 0], [s * 0.5, 0.56, 0], 0.008, GULD);
    },
    // Vostok: klotformad landningskapsel framför en dubbelkonisk utrustningsdel
    'vostok-sphere'(fig) {
      const g = stativ(fig, 0.6, 0.2);
      klot(g, 0.29, SILVER, -0.22, 0, 0, true);
      stenDel(g, new THREE.CircleGeometry(0.07, 14), SVART, -0.22, 0.02, 0.292, false);
      stenDel(g, new THREE.TorusGeometry(0.29, 0.016, 6, 28), SVART, -0.22, 0, 0, false).rotation.y = Math.PI / 2 - 0.5;
      tunna(g, 0.16, 0.27, 0.16, GRONT, 0.13);
      for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4; klot(g, 0.055, GULD, 0.19, Math.cos(v) * 0.25, Math.sin(v) * 0.25); }
      tunna(g, 0.27, 0.09, 0.28, VITT, 0.35);
      tunna(g, 0.07, 0.1, 0.07, MORKGRA, 0.52);
      for (const [y, z] of [[1, 0.3], [-1, 0.3], [0.5, -1], [-0.3, -1]]) ror(g, [-0.3, y * 0.15, z * 0.2], [-0.7, y * 0.38, z * 0.4], 0.007, VITT);
    },
    // Early Bird: trumma klädd med solceller och en antennmast
    'drum-comsat'(fig) {
      const g = stativ(fig, 0.6);
      stenDel(g, stolpe(0.38, 0.38, 0.46, 20), BLATT, 0, 0, 0);
      for (const y of [-0.23, 0, 0.23]) stenDel(g, stolpe(0.388, 0.388, 0.025, 20), SILVER, 0, y, 0, false);
      for (let i = 0; i < 12; i++) { const v = i * Math.PI / 6; ror(g, [Math.sin(v) * 0.385, -0.23, Math.cos(v) * 0.385], [Math.sin(v) * 0.385, 0.23, Math.cos(v) * 0.385], 0.006, SILVER); }
      stenDel(g, stolpe(0.2, 0.3, 0.07, 14), GULD, 0, 0.27, 0);
      ror(g, [0, 0.3, 0], [0, 0.72, 0], 0.025, VITT);
      for (const y of [0.45, 0.54, 0.63]) stenDel(g, stolpe(0.055, 0.055, 0.04, 10), MORKGRA, 0, y, 0, false);
    },
    // Astérix: snurrformad liten satellit, två stympade koner med fyra antenner
    'top-satellite'(fig) {
      const g = stativ(fig, 0.6, 0.15);
      stenDel(g, stolpe(0.38, 0.16, 0.26, 16), VITT, 0, -0.16, 0);
      stenDel(g, stolpe(0.39, 0.39, 0.08, 16), SVART, 0, 0.01, 0);
      stenDel(g, stolpe(0.14, 0.38, 0.28, 16), SILVER, 0, 0.19, 0);
      stenDel(g, halvklot(0.14), GULD, 0, 0.33, 0, false);
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ror(g, [x * 0.3, 0.06, z * 0.3], [x * 0.62, 0.34, z * 0.62], 0.01, MORKGRA);
    },
    // Ohsumi: instrumentkon ovanpå ett klotformat raketsteg med munstycke och spröt
    'stage-satellite'(fig) {
      const g = stativ(fig, 0.55, -0.3);
      klot(g, 0.25, GRA, 0, 0, 0, true);
      stenDel(g, stolpe(0.07, 0.15, 0.18, 12), SVART, 0, -0.3, 0);
      stenDel(g, stolpe(0.19, 0.19, 0.2, 14), SILVER, 0, 0.3, 0);
      stenDel(g, stolpe(0.07, 0.19, 0.3, 14), VITT, 0, 0.55, 0);
      stenDel(g, stolpe(0.193, 0.193, 0.04, 14), ROTT, 0, 0.3, 0, false);
      ror(g, [0, 0.68, 0], [0, 0.88, 0], 0.012, MORKGRA);
      for (const s of [-1, 1]) { ror(g, [s * 0.18, 0.3, 0], [s * 0.55, 0.12, 0], 0.01, GULD); ror(g, [0, 0.3, s * 0.18], [0, 0.12, s * 0.55], 0.01, GULD); }
    },
    // Dong Fang Hong 1: mångkantigt klot med ett bälte och långa piskantenner
    'antenna-ball'(fig) {
      const g = stativ(fig, 0.6);
      stenDel(g, new THREE.IcosahedronGeometry(0.33, 1), SILVER, 0, 0.04, 0);
      stenDel(g, stolpe(0.34, 0.34, 0.07, 18), GULD, 0, 0.02, 0);
      stenDel(g, stolpe(0.2, 0.14, 0.12, 12), MORKGRA, 0, -0.33, 0);
      for (const [x, z] of [[1, 0.3], [-1, -0.3], [-0.3, 1], [0.3, -1]]) ror(g, [x * 0.3, 0.05, z * 0.3], [x * 0.68, 0.62, z * 0.68], 0.009, VITT);
    },
    // Saljut 1: liggande station i trappsteg med små solpaneler i båda ändar
    'salyut-station'(fig) {
      const g = stativ(fig, 0.63, 0.12);
      tunna(g, 0.12, 0.12, 0.24, GRA, -0.45);
      tunna(g, 0.16, 0.16, 0.24, VITT, -0.21);
      tunna(g, 0.16, 0.23, 0.08, SILVER, -0.05);
      tunna(g, 0.23, 0.23, 0.38, VITT, 0.18);
      tunna(g, 0.12, 0.12, 0.2, GRONT, 0.47);
      tunna(g, 0.05, 0.08, 0.07, SVART, 0.6);
      for (const x of [-0.45, 0.47]) for (const s of [-1, 1]) { ror(g, [x, 0, 0], [x, s * 0.2, 0], 0.012, MORKGRA); panel(g, x, s * 0.38, 0, 0.15, 0.36); }
    },
    // Prospero: åttkantig linsformad satellit klädd med solceller, fyra spröt
    'octagon-satellite'(fig) {
      const g = stativ(fig, 0.6, -0.15);
      stenDel(g, stolpe(0.4, 0.4, 0.16, 8), BLATT, 0, 0, 0);
      stenDel(g, stolpe(0.22, 0.4, 0.2, 8), MORKGRA, 0, 0.18, 0);
      stenDel(g, stolpe(0.4, 0.22, 0.2, 8), SILVER, 0, -0.18, 0);
      stenDel(g, stolpe(0.11, 0.11, 0.08, 10), GULD, 0, 0.31, 0);
      for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) ror(g, [x * 0.15, 0.25, z * 0.15], [x * 0.48, 0.58, z * 0.48], 0.01, VITT);
    },
    // Aryabhata: mångsidig kropp med blå solceller på alla sidor
    'polyhedron-satellite'(fig) {
      const g = stativ(fig, 0.6);
      stenDel(g, stolpe(0.42, 0.42, 0.3, 10), BLATT, 0, 0, 0);
      for (const s of [-1, 1]) {
        stenDel(g, stolpe(s > 0 ? 0.24 : 0.42, s > 0 ? 0.42 : 0.24, 0.2, 10), 0x1d3f7d, 0, s * 0.25, 0);
        stenDel(g, stolpe(0.428, 0.428, 0.022, 10), SILVER, 0, s * 0.15, 0, false);
        stenDel(g, stolpe(0.12, 0.12, 0.05, 10), GULD, 0, s * 0.37, 0);
        ror(g, [s * 0.1, 0.39, 0], [s * 0.34, 0.68, 0], 0.01, MORKGRA);
      }
    },
    // STS-1: rymdfärjan på startplattan med vit bränsletank och två hjälpraketer
    'shuttle-stack'(fig) {
      stenDel(fig, lada(0.8, 0.07, 0.6), GRA, 0, 0.035, 0);
      stenDel(fig, stolpe(0.17, 0.17, 1.05, 14), VITT, 0, 0.67, -0.1);
      stenDel(fig, new THREE.ConeGeometry(0.17, 0.3, 14), VITT, 0, 1.345, -0.1);
      for (const x of [-0.25, 0.25]) {
        stenDel(fig, stolpe(0.072, 0.072, 0.98, 10), SILVER, x, 0.6, -0.1);
        stenDel(fig, new THREE.ConeGeometry(0.072, 0.18, 10), SILVER, x, 1.18, -0.1);
        stenDel(fig, stolpe(0.072, 0.09, 0.07, 10), SVART, x, 0.105, -0.1);
      }
      stenDel(fig, stolpe(0.11, 0.11, 0.68, 12), VITT, 0, 0.54, 0.14);
      stenDel(fig, stolpe(0.055, 0.11, 0.17, 12), VITT, 0, 0.965, 0.14);
      klot(fig, 0.057, SVART, 0, 1.05, 0.14);
      platt(fig, [[-0.42, 0.22], [0.42, 0.22], [0.42, 0.32], [0.11, 0.72], [-0.11, 0.72], [-0.42, 0.32]], 0.045, VITT, 0.15);
      stenDel(fig, lada(0.11, 0.05, 0.02), SVART, 0, 0.91, 0.243, false);
      for (const x of [-0.055, 0.055]) stenDel(fig, stolpe(0.035, 0.055, 0.08, 8), SVART, x, 0.16, 0.14);
    },
    // Buran: rymdfärjan ensam, på väg att landa på banan
    'glider-shuttle'(fig) {
      stenDel(fig, lada(1.3, 0.04, 0.5), MORKGRA, 0, 0.02, 0);
      for (const x of [-0.45, -0.15, 0.15, 0.45]) stenDel(fig, lada(0.16, 0.005, 0.03), VITT, x, 0.043, 0, false);
      const g = new THREE.Group(); g.position.set(0, 0.34, 0); g.rotation.z = 0.12; fig.add(g);
      tunna(g, 0.13, 0.13, 0.76, VITT, -0.07);
      tunna(g, 0.13, 0.05, 0.22, VITT, 0.42);
      klot(g, 0.052, SVART, 0.53, 0, 0);
      stenDel(g, lada(0.11, 0.05, 0.19), SVART, 0.33, 0.11, 0);
      const vinge = platt(g, [[-0.47, -0.46], [-0.3, -0.46], [0.22, -0.11], [0.22, 0.11], [-0.3, 0.46], [-0.47, 0.46]], 0.04, SILVER);
      vinge.rotation.x = Math.PI / 2; vinge.position.y = -0.08;
      platt(g, [[-0.46, 0.08], [-0.2, 0.1], [-0.43, 0.46], [-0.54, 0.46]], 0.035, VITT);
      stenDel(g, lada(0.5, 0.025, 0.24), SVART, -0.02, -0.125, 0, false);
      for (const z of [-0.06, 0.06]) stenDel(g, stolpe(0.03, 0.05, 0.08, 8), SVART, -0.49, 0, z).rotation.z = -Math.PI / 2;
      for (const [x, z] of [[0.34, 0], [-0.25, 0.14], [-0.25, -0.14]]) { ror(g, [x, -0.1, z], [x, -0.23, z], 0.012, GRA); klot(g, 0.035, SVART, x, -0.24, z); }
    },
    // Mir: kärnmodulen med kopplingsklot i ena änden och tre solpaneler
    'mir-core'(fig) {
      const g = stativ(fig, 0.55);
      tunna(g, 0.13, 0.13, 0.32, VITT, -0.22);
      tunna(g, 0.13, 0.21, 0.08, SILVER, -0.02);
      tunna(g, 0.21, 0.21, 0.36, VITT, 0.2);
      tunna(g, 0.212, 0.212, 0.05, ORANGE, 0.2);
      klot(g, 0.15, GRA, -0.48, 0, 0, true);
      for (const [y, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ror(g, [-0.48, y * 0.12, z * 0.12], [-0.48, y * 0.2, z * 0.2], 0.05, MORKGRA);
      tunna(g, 0.07, 0.07, 0.07, MORKGRA, -0.64);
      tunna(g, 0.11, 0.08, 0.1, MORKGRA, 0.43);
      ror(g, [0.02, 0.15, 0], [0.02, 0.3, 0], 0.014, MORKGRA);
      panel(g, 0.02, 0.56, 0, 0.19, 0.52);
      for (const s of [-1, 1]) {
        ror(g, [0.02, 0, s * 0.15], [0.02, 0, s * 0.24], 0.014, MORKGRA);
        stenDel(g, lada(0.19, 0.02, 0.44), BLATT, 0.02, 0, s * 0.46);
      }
    },
    // Hubble: silverrör med öppen lucka och två långa solpaneler
    'space-telescope'(fig) {
      const g = stativ(fig, 0.68, 0.35);
      tunna(g, 0.22, 0.22, 0.34, SILVER, -0.24);
      tunna(g, 0.17, 0.17, 0.52, SILVER, 0.19);
      for (const x of [-0.4, -0.07, 0.18, 0.44]) tunna(g, x < 0 ? 0.228 : 0.178, x < 0 ? 0.228 : 0.178, 0.03, GULD, x);
      stenDel(g, new THREE.CircleGeometry(0.155, 18), SVART, 0.452, 0, 0, false).rotation.y = Math.PI / 2;
      const lucka = stenDel(g, stolpe(0.17, 0.17, 0.025, 16), VITT, 0.55, 0.26, 0);
      lucka.rotation.z = -0.9;
      for (const s of [-1, 1]) {
        ror(g, [0.04, s * 0.15, 0], [0.04, s * 0.3, 0], 0.014, MORKGRA);
        panel(g, 0.04, s * 0.5, 0, 0.56, 0.24, 0x8a5a24);
      }
    },
    // Zarya: modul med konisk framände och två långa smala solpaneler
    'zarya-module'(fig) {
      const g = stativ(fig, 0.55);
      tunna(g, 0.19, 0.19, 0.62, VITT, -0.05);
      tunna(g, 0.19, 0.11, 0.14, GRA, 0.33);
      klot(g, 0.12, SILVER, 0.46, 0, 0, true);
      tunna(g, 0.05, 0.07, 0.1, MORKGRA, 0.6);
      tunna(g, 0.12, 0.19, 0.08, GRA, -0.4);
      for (const x of [-0.25, 0.15]) tunna(g, 0.198, 0.198, 0.04, GULD, x);
      for (const s of [-1, 1]) {
        ror(g, [-0.05, s * 0.18, 0], [-0.05, s * 0.27, 0], 0.014, MORKGRA);
        panel(g, -0.05, s * 0.4, 0, 0.82, 0.21);
        for (const x of [-0.3, 0.2]) tunna(g, 0.05, 0.05, 0.2, SILVER, x).position.set(x, s * 0.05, 0.21);
      }
    },
    // Shenzhou: omloppsmodul, klockformad landningskapsel och servicemodul med fyra solpaneler
    'shenzhou-craft'(fig) {
      const g = stativ(fig, 0.72, 0.15);
      tunna(g, 0.15, 0.15, 0.26, SILVER, 0.37);
      tunna(g, 0.07, 0.09, 0.08, MORKGRA, 0.54);
      tunna(g, 0.21, 0.11, 0.26, GRONT, 0.11);
      tunna(g, 0.2, 0.2, 0.38, VITT, -0.21);
      tunna(g, 0.205, 0.205, 0.04, ROTT, -0.09);
      tunna(g, 0.14, 0.09, 0.09, SVART, -0.45);
      for (const s of [-1, 1]) {
        panel(g, -0.22, s * 0.44, 0, 0.24, 0.45);
        panel(g, 0.37, s * 0.33, 0, 0.17, 0.33);
        for (const x of [-0.22, 0.37]) ror(g, [x, s * 0.12, 0], [x, s * 0.23, 0], 0.012, MORKGRA);
      }
    },
    // Omid: liten kubformad satellit med fyra antenner
    'cube-satellite'(fig) {
      const g = stativ(fig, 0.6);
      g.rotation.y = 0.55;
      stenDel(g, lada(0.5, 0.5, 0.5), SILVER, 0, 0, 0);
      for (const s of [-1, 1]) { stenDel(g, lada(0.36, 0.36, 0.015), GULD, 0, 0, s * 0.255); stenDel(g, lada(0.015, 0.36, 0.36), GULD, s * 0.255, 0, 0); }
      for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { ror(g, [x * 0.23, 0.23, z * 0.23], [x * 0.5, 0.62, z * 0.5], 0.01, VITT); klot(g, 0.022, ROTT, x * 0.5, 0.62, z * 0.5); }
    },
  };
}
