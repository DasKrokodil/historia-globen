// Provläget 3D-figurer (#4695): övriga händelser. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden
// ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function restOvrigt({ stenDel, lada, stolpe, halvklot }) {
  const TRA = 0x6e4a26, LJUSTRA = 0x9a6c3f, MORKT = 0x3b2813, SVART = 0x26221d, MASSING = 0xd6a844, VITT = 0xf6f3ea, STEN = 0xcfc4ac, JARN = 0x7d7a74, ROTT = 0xb23b2a, LERA = 0xb9774a, GRONT = 0x5f8a3c, BLATT = 0x2f7fb8, VASS = 0xc9a75a;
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
  /** En platt form i x–y-planet med djupet d, centrerad kring z. */
  const platta = (fig, punkter, d, farg, z = 0, kant = true) => {
    const s = new THREE.Shape(); punkter.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, 0, 0, z, kant);
  };
  const klot = (fig, r, farg, x, y, z, skala = [1, 1, 1], kant = false) => {
    const m = stenDel(fig, new THREE.SphereGeometry(r, 12, 9), farg, x, y, z, kant);
    m.scale.set(...skala);
    return m;
  };
  const kon = (fig, r, h, farg, x, y, z, n = 8) => stenDel(fig, new THREE.ConeGeometry(r, h, n), farg, x, y, z);
  const ring = (fig, r, t, farg, x, y, z) => stenDel(fig, new THREE.TorusGeometry(r, t, 6, 20), farg, x, y, z, false);
  const vatten = fig => stenDel(fig, stolpe(0.56, 0.6, 0.05, 16), BLATT, 0, 0.025, 0).scale.z = 0.6;
  const sockel = (fig, b = 0.8, d = 0.45, farg = 0x8d8478) => stenDel(fig, lada(b, 0.07, d), farg, 0, 0.035, 0);
  /** Ett skrov i profil med stäv och akter. */
  const skrov = (fig, farg, d = 0.3) => platta(fig, [[-0.55, 0.34], [-0.36, 0.24], [0.34, 0.24], [0.58, 0.4], [0.4, 0.06], [-0.42, 0.06]], d, farg);
  /** Mast med rektangulärt segel vänt framåt. */
  const rasegel = (fig, x, topp, b, h, farg = VITT) => {
    ror(fig, [x, 0.24, 0], [x, topp, 0], 0.018, MORKT);
    stenDel(fig, lada(b, h, 0.025), farg, x, topp - 0.05 - h / 2, 0.035);
    ror(fig, [x - b / 2 - 0.03, topp - 0.05, 0.035], [x + b / 2 + 0.03, topp - 0.05, 0.035], 0.014, MORKT);
  };

  return {
    // Paddeln från Åkermyra: långsmalt blad och skaft, stående i mossen
    'bog-paddle'(fig) {
      sockel(fig, 0.6, 0.35, 0x4d3d25);
      platta(fig, [[0, 0.07], [0.12, 0.18], [0.15, 0.4], [0.1, 0.58], [0.03, 0.68], [-0.03, 0.68], [-0.1, 0.58], [-0.15, 0.4], [-0.12, 0.18]], 0.05, LJUSTRA);
      ror(fig, [0, 0.64, 0], [0, 1.18, 0], 0.033, LJUSTRA);
      klot(fig, 0.055, LJUSTRA, 0, 1.19, 0, [1.3, 0.8, 0.8]);
    },
    // Anaweka-kanoten: skrov med spant och en havssköldpadda på utsidan
    'turtle-waka'(fig) {
      vatten(fig);
      platta(fig, [[-0.62, 0.55], [-0.42, 0.48], [0.42, 0.48], [0.62, 0.55], [0.45, 0.07], [-0.45, 0.07]], 0.22, TRA);
      stenDel(fig, lada(0.94, 0.04, 0.02), MORKT, 0, 0.45, 0.12, false);
      klot(fig, 0.11, 0xd9bd82, 0, 0.27, 0.125, [1, 1.2, 0.25], true);
      klot(fig, 0.04, 0xd9bd82, 0, 0.42, 0.13, [1, 1, 0.3]);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) klot(fig, 0.055, 0xd9bd82, sx * 0.13, 0.27 + sy * 0.09, 0.125, [1.3, 0.55, 0.25]).rotation.z = sx * sy * 0.6;
    },
    // Belitungvraket: arabisk dhow på havsbotten, lutad, med krukor
    'dhow-wreck'(fig) {
      sockel(fig, 1.05, 0.6, 0xc7ae78);
      const g = new THREE.Group(); g.rotation.z = -0.14; g.position.y = 0.08; fig.add(g);
      skrov(g, TRA);
      ror(g, [-0.05, 0.24, 0], [0.04, 0.82, 0], 0.022, MORKT);
      ror(g, [-0.28, 0.55, 0.03], [0.34, 0.9, 0.03], 0.016, MORKT);
      for (const [x, z, f] of [[-0.3, 0.24, 0x7f9a72], [-0.1, 0.25, LERA], [0.3, 0.23, 0x7f9a72]]) {
        klot(fig, 0.08, f, x, 0.15, z, [1, 1.15, 1], true);
        ring(fig, 0.033, 0.012, f, x, 0.245, z).rotation.x = Math.PI / 2;
      }
    },
    // Columbus: karavell med två råsegel och rött kors
    'cross-caravel'(fig) {
      vatten(fig);
      skrov(fig, TRA);
      stenDel(fig, lada(0.2, 0.14, 0.3), LJUSTRA, -0.38, 0.35, 0);
      rasegel(fig, -0.1, 1.08, 0.36, 0.48);
      rasegel(fig, 0.27, 0.84, 0.24, 0.32);
      stenDel(fig, lada(0.05, 0.3, 0.012), ROTT, -0.1, 0.77, 0.055, false);
      stenDel(fig, lada(0.22, 0.05, 0.012), ROTT, -0.1, 0.81, 0.055, false);
      platta(fig, [[-0.1, 1.08], [0.1, 1.13], [-0.1, 1.18]], 0.012, ROTT);
      ror(fig, [-0.1, 1.05, 0], [-0.1, 1.18, 0], 0.008, MORKT);
    },
    // Cooks Endeavour: tre master, bogspröt och flagga
    'three-mast-bark'(fig) {
      vatten(fig);
      skrov(fig, SVART);
      stenDel(fig, lada(0.76, 0.035, 0.31), MASSING, -0.01, 0.2, 0, false);
      for (const [x, topp] of [[-0.3, 0.92], [0.02, 1.14], [0.32, 0.98]]) {
        const h = (topp - 0.4) * 0.38;
        rasegel(fig, x, topp, 0.21, h);
        stenDel(fig, lada(0.25, h, 0.025), VITT, x, topp - 0.09 - 1.5 * h, 0.035);
      }
      ror(fig, [0.45, 0.3, 0], [0.72, 0.5, 0], 0.016, MORKT);
      stenDel(fig, lada(0.16, 0.1, 0.012), ROTT, -0.5, 0.58, 0);
      ror(fig, [-0.52, 0.3, 0], [-0.58, 0.65, 0], 0.009, MORKT);
    },
    // Dufunakanoten: lång, smal stock som ligger i sanden vid en brunn
    'buried-logboat'(fig) {
      sockel(fig, 1.15, 0.6, 0xc7ae78);
      platta(fig, [[-0.62, 0.3], [-0.45, 0.24], [0.45, 0.24], [0.62, 0.3], [0.5, 0.09], [-0.5, 0.09]], 0.2, 0x7a3f25);
      stenDel(fig, lada(0.86, 0.015, 0.11), MORKT, 0, 0.248, 0, false);
      ring(fig, 0.11, 0.045, STEN, 0.38, 0.12, -0.21).rotation.x = Math.PI / 2;
      for (const [x, z] of [[-0.4, 0.2], [-0.1, 0.22], [0.25, 0.2]]) klot(fig, 0.08, 0xd9bd82, x, 0.08, z, [1.4, 0.55, 0.8]);
    },
    // La Marmotta: urholkad ek med tvärslåar och en utriggare
    'outrigger-logboat'(fig) {
      vatten(fig);
      platta(fig, [[-0.57, 0.3], [0.57, 0.3], [0.46, 0.08], [-0.46, 0.08]], 0.2, TRA, -0.1);
      stenDel(fig, lada(0.94, 0.015, 0.12), MORKT, 0, 0.306, -0.1, false);
      ror(fig, [-0.4, 0.13, 0.22], [0.4, 0.13, 0.22], 0.05, LJUSTRA);
      for (const x of [-0.25, 0.25]) bage(fig, [[x, 0.3, -0.1], [x, 0.34, 0.08], [x, 0.15, 0.22]], 0.022, LJUSTRA);
      for (const x of [-0.14, 0.14]) stenDel(fig, lada(0.045, 0.05, 0.18), LJUSTRA, x, 0.31, -0.1);
    },
    // H3 i Kuwait: båt av buntad vass tätad med svart bitumen
    'reed-boat'(fig) {
      vatten(fig);
      stenDel(fig, lada(0.64, 0.1, 0.24), SVART, 0, 0.11, 0);
      for (const [z, y] of [[-0.14, 0.22], [0, 0.17], [0.14, 0.22]]) bage(fig, [[-0.55, 0.62, 0], [-0.4, y + 0.1, z * 0.7], [0, y, z], [0.4, y + 0.1, z * 0.7], [0.55, 0.62, 0]], 0.065, VASS);
      for (const x of [-0.27, 0, 0.27]) stenDel(fig, lada(0.035, 0.14, 0.43), MORKT, x, 0.21, 0, false);
    },
    // Punt: egyptiskt skepp med brett segel och ett myrraträd i kruka
    'punt-ship'(fig) {
      vatten(fig);
      bage(fig, [[-0.58, 0.5, 0], [-0.46, 0.22, 0], [0, 0.14, 0], [0.46, 0.22, 0], [0.58, 0.5, 0]], 0.075, TRA);
      klot(fig, 0.07, GRONT, -0.6, 0.53, 0, [1.2, 0.7, 1]);
      ror(fig, [0, 0.2, -0.02], [0, 1.06, -0.02], 0.02, MORKT);
      stenDel(fig, lada(0.62, 0.36, 0.02), VITT, 0, 0.79, 0.01);
      for (const y of [0.6, 0.98]) ror(fig, [-0.36, y, 0.01], [0.36, y, 0.01], 0.014, MORKT);
      stenDel(fig, stolpe(0.08, 0.055, 0.11, 8), LERA, 0.25, 0.27, 0.05);
      ror(fig, [0.25, 0.3, 0.05], [0.25, 0.44, 0.05], 0.015, MORKT);
      klot(fig, 0.09, GRONT, 0.25, 0.47, 0.05);
    },
    // Polynesierna: dubbelkanot med klosegel
    'double-hull-canoe'(fig) {
      vatten(fig);
      for (const z of [-0.17, 0.17]) platta(fig, [[-0.55, 0.36], [-0.38, 0.22], [0.38, 0.22], [0.55, 0.36], [0.38, 0.07], [-0.38, 0.07]], 0.11, TRA, z);
      stenDel(fig, lada(0.52, 0.035, 0.45), LJUSTRA, 0, 0.245, 0);
      ror(fig, [0.04, 0.26, 0], [0.04, 0.48, 0], 0.02, MORKT);
      platta(fig, [[0.04, 0.32], [-0.34, 1.12], [-0.08, 0.92], [0.06, 0.88], [0.2, 0.94], [0.42, 1.14]], 0.025, 0xd9bd82);
      for (const x of [-0.34, 0.42]) ror(fig, [0.04, 0.3, 0], [x, 1.13, 0], 0.014, MORKT);
    },
    // Zheng He: stort högakterskepp med ribbade röda segel
    'treasure-junk'(fig) {
      vatten(fig);
      platta(fig, [[-0.56, 0.52], [-0.34, 0.46], [-0.3, 0.3], [0.4, 0.3], [0.58, 0.4], [0.42, 0.07], [-0.46, 0.07]], 0.34, TRA);
      for (const [x, topp, b] of [[-0.24, 0.92, 0.22], [0.05, 1.18, 0.3], [0.36, 0.9, 0.2]]) {
        ror(fig, [x, 0.28, 0], [x, topp + 0.05, 0], 0.018, MORKT);
        const h = topp - 0.46;
        platta(fig, [[x - b / 2, 0.44], [x + b / 2, 0.46], [x + b / 2 + 0.02, topp - 0.08], [x - b / 2 + 0.04, topp]], 0.025, ROTT, 0.035);
        for (let i = 1; i < 4; i++) stenDel(fig, lada(b + 0.03, 0.014, 0.012), MASSING, x + 0.01, 0.45 + h * i / 4, 0.055, false);
      }
    },
    // Cuju: läderboll framför två stolpar med ett nät och en rund öppning
    'cuju-goal'(fig) {
      sockel(fig, 1.0, 0.55, 0xb7a380);
      for (const x of [-0.34, 0.34]) {
        ror(fig, [x, 0.06, -0.1], [x, 1.02, -0.1], 0.03, ROTT);
        klot(fig, 0.05, MASSING, x, 1.04, -0.1);
      }
      for (const y of [0.56, 0.98]) ror(fig, [-0.34, y, -0.1], [0.34, y, -0.1], 0.016, ROTT);
      ring(fig, 0.14, 0.024, MASSING, 0, 0.77, -0.1);
      for (const x of [-0.23, 0.23]) ror(fig, [x, 0.56, -0.1], [x, 0.98, -0.1], 0.008, VITT);
      klot(fig, 0.17, LERA, 0, 0.24, 0.12, [1, 1, 1], true);
      for (const v of [0, Math.PI / 2]) ring(fig, 0.172, 0.009, MORKT, 0, 0.24, 0.12).rotation.y = v;
    },
    // Landskampen 1872: snörd läderboll mellan två stolpar
    'laced-football'(fig) {
      sockel(fig, 0.9, 0.5, GRONT);
      for (const x of [-0.4, 0.4]) ror(fig, [x, 0.06, -0.14], [x, 0.9, -0.14], 0.025, VITT);
      ror(fig, [-0.42, 0.78, -0.14], [0.42, 0.78, -0.14], 0.016, VITT);
      klot(fig, 0.28, 0x8a5230, 0, 0.35, 0.05);
      ror(fig, [-0.1, 0.45, 0.31], [0.1, 0.45, 0.31], 0.014, VITT);
      for (const x of [-0.07, 0, 0.07]) ror(fig, [x, 0.405, 0.325], [x, 0.5, 0.305], 0.012, VITT);
    },
    // Tour de France 1903: cykel med bockstyre
    'racing-bicycle'(fig) {
      for (const x of [-0.34, 0.34]) {
        ring(fig, 0.23, 0.025, SVART, x, 0.255, 0);
        for (let i = 0; i < 4; i++) {
          const a = i * Math.PI / 4, c = Math.cos(a) * 0.22, s = Math.sin(a) * 0.22;
          ror(fig, [x - c, 0.255 - s, 0], [x + c, 0.255 + s, 0], 0.006, JARN);
        }
      }
      const bak = [-0.34, 0.255, 0], vev = [-0.04, 0.23, 0], sadel = [-0.14, 0.6, 0], styre = [0.22, 0.62, 0], fram = [0.34, 0.255, 0];
      for (const [a, b] of [[bak, vev], [vev, sadel], [sadel, bak], [sadel, styre], [vev, styre], [styre, fram]]) ror(fig, a, b, 0.018, ROTT);
      klot(fig, 0.06, MORKT, -0.155, 0.65, 0, [1.7, 0.5, 0.8]);
      ror(fig, sadel, [-0.155, 0.65, 0], 0.012, JARN);
      bage(fig, [[0.22, 0.62, 0], [0.21, 0.72, 0], [0.34, 0.72, 0], [0.34, 0.6, 0]], 0.018, SVART);
      ring(fig, 0.065, 0.015, JARN, -0.04, 0.23, 0.02);
    },
    // Fotbolls-VM 1930: pokal på sockel med en boll bredvid
    'cup-and-ball'(fig) {
      sockel(fig, 0.9, 0.45, GRONT);
      stenDel(fig, lada(0.26, 0.2, 0.24), 0x2f5f8f, -0.14, 0.17, 0);
      const profil = [[0, 0.27], [0.1, 0.28], [0.045, 0.4], [0.05, 0.62], [0.13, 0.8], [0.2, 1.02]];
      stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 14), MASSING, -0.14, 0, 0, false).material.side = THREE.DoubleSide;
      for (const s of [-1, 1]) bage(fig, [[-0.14 + s * 0.17, 0.96, 0], [-0.14 + s * 0.28, 0.82, 0], [-0.14 + s * 0.08, 0.7, 0]], 0.018, MASSING);
      klot(fig, 0.16, 0xa4672f, 0.24, 0.23, 0.05, [1, 1, 1], true);
      ring(fig, 0.162, 0.008, MORKT, 0.24, 0.23, 0.05);
    },
    // Everest 1953: snöklädd topp med flagga
    'snow-summit'(fig) {
      kon(fig, 0.55, 0.9, JARN, 0, 0.45, 0, 7);
      kon(fig, 0.25, 0.4, VITT, 0, 0.705, 0, 7).scale.set(1.05, 1.02, 1.05);
      kon(fig, 0.3, 0.45, 0x8d8a84, -0.32, 0.225, 0.12, 6);
      ror(fig, [0, 0.88, 0], [0, 1.22, 0], 0.012, MORKT);
      platta(fig, [[0, 1.06], [0.24, 1.1], [0.2, 1.15], [0.24, 1.2], [0, 1.22]], 0.012, ROTT);
    },
    // Halleys komet 1066: stjärna med bred svans, över ett litet torn
    'hairy-star'(fig) {
      sockel(fig, 0.6, 0.35, GRONT);
      stenDel(fig, lada(0.18, 0.28, 0.18), STEN, -0.22, 0.21, 0);
      kon(fig, 0.15, 0.18, ROTT, -0.22, 0.44, 0, 4).rotation.y = Math.PI / 4;
      ror(fig, [0.02, 0.07, -0.05], [0.14, 0.82, -0.05], 0.012, JARN);
      const c = [0.28, 0.86, 0];
      klot(fig, 0.13, 0xffe38a, ...c);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ror(fig, c, [c[0] + Math.cos(a) * 0.22, c[1] + Math.sin(a) * 0.22, 0], 0.026, MASSING, 0.003);
      }
      for (const [x, y] of [[-0.48, 1.2], [-0.54, 1.02], [-0.5, 0.82]]) ror(fig, c, [x, y, 0], 0.055, 0xf0c95a, 0.006);
    },
    // Zjochovön: sittande slädhund med spetsiga öron och svans
    'sled-dog'(fig) {
      const P = 0x8d8a84;
      sockel(fig, 0.8, 0.45, VITT);
      ror(fig, [-0.14, 0.25, 0], [0.1, 0.55, 0], 0.17, P, 0.13);
      klot(fig, 0.17, P, -0.14, 0.25, 0);
      klot(fig, 0.13, VITT, 0.12, 0.5, 0.01);
      klot(fig, 0.14, P, 0.17, 0.74, 0);
      ror(fig, [0.22, 0.72, 0], [0.42, 0.68, 0], 0.075, VITT, 0.045);
      klot(fig, 0.035, SVART, 0.43, 0.69, 0);
      for (const z of [-0.08, 0.08]) {
        kon(fig, 0.055, 0.15, P, 0.13, 0.9, z, 4);
        ror(fig, [0.14, 0.5, z], [0.17, 0.08, z], 0.045, VITT);
        ror(fig, [-0.14, 0.14, z * 1.6], [0.04, 0.09, z * 1.8], 0.05, P);
        klot(fig, 0.018, SVART, 0.28, 0.77, z * 0.9);
      }
      bage(fig, [[-0.28, 0.2, 0], [-0.44, 0.34, 0], [-0.4, 0.55, 0], [-0.24, 0.56, 0]], 0.055, P);
    },
    // Taghaza: kamel med två saltplattor
    'salt-camel'(fig) {
      const P = 0xc08f52;
      sockel(fig, 1.0, 0.45, 0xd9bd82);
      for (const x of [-0.25, 0.16]) for (const z of [-0.09, 0.09]) ror(fig, [x, 0.07, z], [x, 0.5, z], 0.035, P);
      klot(fig, 0.2, P, -0.04, 0.57, 0, [1.55, 0.85, 0.8]);
      klot(fig, 0.14, P, -0.06, 0.73, 0, [1.1, 1, 0.8]);
      bage(fig, [[0.2, 0.58, 0], [0.38, 0.6, 0], [0.42, 0.82, 0], [0.46, 0.95, 0]], 0.055, P);
      klot(fig, 0.085, P, 0.52, 0.96, 0, [1.5, 0.8, 0.8], true);
      for (const z of [-0.19, 0.19]) {
        stenDel(fig, lada(0.34, 0.3, 0.05), VITT, -0.06, 0.53, z);
        ror(fig, [-0.06, 0.66, z], [-0.06, 0.8, 0], 0.012, MORKT);
      }
    },
    // Santa Ana-La Florida: kakaofrukt och ett kärl med stigbygelpip
    'cacao-and-vessel'(fig) {
      sockel(fig, 0.9, 0.45, 0x6e5236);
      klot(fig, 0.17, 0xc96f2e, -0.24, 0.42, 0, [1, 2.05, 1], true).rotation.z = 0.2;
      for (const z of [-0.12, 0, 0.12]) bage(fig, [[-0.17, 0.09, z * 0.2], [-0.24, 0.42, z + (z ? z * 0.4 : 0.17)], [-0.31, 0.75, z * 0.2]], 0.012, 0x8a4520);
      klot(fig, 0.2, LERA, 0.23, 0.25, 0, [1.1, 0.9, 1], true);
      bage(fig, [[0.12, 0.38, 0], [0.13, 0.58, 0], [0.23, 0.65, 0], [0.33, 0.58, 0], [0.34, 0.38, 0]], 0.032, LERA);
      ror(fig, [0.23, 0.65, 0], [0.23, 0.82, 0], 0.035, LERA);
    },
    // Shangshan: lerskål med ris och två risstrån
    'rice-bowl'(fig) {
      sockel(fig, 0.7, 0.45, 0x8a5f32);
      const profil = [[0, 0.07], [0.19, 0.08], [0.34, 0.24], [0.42, 0.46]];
      stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 18), LERA, 0, 0, 0, false).material.side = THREE.DoubleSide;
      klot(fig, 0.38, VITT, 0, 0.42, 0, [1, 0.35, 1]);
      for (const s of [-1, 1]) {
        bage(fig, [[s * 0.1, 0.46, -0.1], [s * 0.2, 0.9, -0.1], [s * 0.45, 0.94, -0.1]], 0.014, GRONT);
        for (let i = 0; i < 4; i++) klot(fig, 0.038, MASSING, s * (0.26 + i * 0.075), 0.9 - (i % 2) * 0.05, -0.1, [0.8, 1.6, 0.8]);
      }
    },
    // Lewis-pjäserna: sittande kung i valrossbete på en tron
    'walrus-ivory-king'(fig) {
      const BEN = 0xece0c2;
      sockel(fig, 0.6, 0.45, MORKT);
      stenDel(fig, lada(0.5, 0.82, 0.1), BEN, 0, 0.48, -0.16);
      stenDel(fig, stolpe(0.17, 0.23, 0.55, 8), BEN, 0, 0.345, 0);
      klot(fig, 0.17, BEN, 0, 0.77, 0.02, [1, 1.1, 0.9], true);
      stenDel(fig, stolpe(0.17, 0.15, 0.1, 8), 0xd8c79e, 0, 0.96, 0.02);
      for (let i = 0; i < 4; i++) kon(fig, 0.04, 0.11, 0xd8c79e, Math.sin(i * Math.PI / 2) * 0.13, 1.06, 0.02 + Math.cos(i * Math.PI / 2) * 0.13, 4);
      for (const x of [-0.065, 0.065]) klot(fig, 0.035, MORKT, x, 0.81, 0.165);
      stenDel(fig, lada(0.34, 0.045, 0.03), 0x8d8478, 0, 0.45, 0.22);
      for (const s of [-1, 1]) ror(fig, [s * 0.17, 0.62, 0], [s * 0.1, 0.46, 0.22], 0.055, BEN);
    },
    // Madabakartan: mosaikplatta med hav, flod och orter
    'mosaic-map'(fig) {
      sockel(fig, 0.9, 0.4, 0x8d8478);
      stenDel(fig, lada(1.0, 0.85, 0.1), 0xd9bd82, 0, 0.495, 0);
      platta(fig, [[-0.5, 0.92], [-0.3, 0.92], [-0.26, 0.7], [-0.34, 0.45], [-0.5, 0.36]], 0.015, BLATT, 0.056, false);
      platta(fig, [[0.17, 0.13], [0.3, 0.16], [0.34, 0.4], [0.24, 0.48], [0.16, 0.34]], 0.015, BLATT, 0.056, false);
      bage(fig, [[0.24, 0.46, 0.058], [0.18, 0.6, 0.058], [0.28, 0.72, 0.058], [0.2, 0.9, 0.058]], 0.018, BLATT);
      for (const [x, y] of [[-0.1, 0.75], [-0.14, 0.34], [0.01, 0.5], [0.4, 0.66], [-0.02, 0.2], [0.07, 0.83]]) {
        stenDel(fig, lada(0.085, 0.065, 0.03), VITT, x, y, 0.062);
        stenDel(fig, lada(0.095, 0.035, 0.035), ROTT, x, y + 0.045, 0.062, false);
      }
    },
    // Överhogdalsbonaderna: väv på en stång med träd, häst och skepp
    'hanging-tapestry'(fig) {
      sockel(fig, 0.9, 0.35);
      for (const x of [-0.52, 0.52]) ror(fig, [x, 0.06, -0.03], [x, 1.0, -0.03], 0.025, MORKT);
      ror(fig, [-0.55, 0.96, -0.03], [0.55, 0.96, -0.03], 0.022, MORKT);
      stenDel(fig, lada(0.94, 0.66, 0.04), 0xe0d2ac, 0, 0.6, 0);
      for (const y of [0.3, 0.9]) stenDel(fig, lada(0.94, 0.05, 0.012), ROTT, 0, y, 0.027, false);
      ror(fig, [-0.27, 0.36, 0.03], [-0.27, 0.82, 0.03], 0.018, MORKT);
      for (const y of [0.5, 0.62, 0.74]) for (const s of [-1, 1]) ror(fig, [-0.27, y, 0.03], [-0.27 + s * 0.13, y + 0.08, 0.03], 0.012, MORKT);
      platta(fig, [[-0.02, 0.56], [-0.02, 0.69], [0.16, 0.69], [0.22, 0.81], [0.3, 0.76], [0.23, 0.72], [0.2, 0.56], [0.16, 0.56], [0.16, 0.62], [0.03, 0.62], [0.03, 0.56]], 0.012, ROTT, 0.027, false);
      platta(fig, [[0.01, 0.48], [0.09, 0.45], [0.3, 0.45], [0.4, 0.52], [0.31, 0.37], [0.09, 0.37]], 0.012, BLATT, 0.027, false);
    },
    // Ullhårsmammut: puckelrygg, snabel och böjda betar
    'woolly-mammoth'(fig) {
      const P = 0x74462a;
      for (const x of [-0.26, 0.1]) for (const z of [-0.12, 0.12]) ror(fig, [x, 0, z], [x, 0.4, z], 0.075, P, 0.09);
      klot(fig, 0.29, P, -0.08, 0.52, 0, [1.25, 0.95, 0.85], true);
      klot(fig, 0.2, P, 0.08, 0.66, 0);
      klot(fig, 0.19, P, 0.3, 0.68, 0, [1, 1.15, 0.95], true);
      bage(fig, [[0.42, 0.66, 0], [0.53, 0.48, 0], [0.5, 0.24, 0], [0.58, 0.1, 0]], 0.055, P);
      for (const z of [-0.13, 0.13]) {
        bage(fig, [[0.38, 0.54, z * 0.8], [0.52, 0.28, z * 1.3], [0.7, 0.3, z * 1.4], [0.74, 0.52, z * 0.7]], 0.028, 0xf0e6cc);
        klot(fig, 0.09, 0x5d361f, 0.22, 0.68, z * 1.25, [0.8, 1.2, 0.4]);
        klot(fig, 0.022, SVART, 0.42, 0.74, z * 0.95);
      }
    },
    // El'gygytgyn: rund kraterring med en sjö
    'crater-lake'(fig) {
      stenDel(fig, stolpe(0.6, 0.63, 0.05, 18), 0x8a8a6a, 0, 0.025, 0);
      const profil = [[0.56, 0.05], [0.45, 0.24], [0.38, 0.22], [0.3, 0.09]];
      stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 18), 0x8d7d66, 0, 0, 0).material.side = THREE.DoubleSide;
      stenDel(fig, stolpe(0.33, 0.33, 0.03, 18), BLATT, 0, 0.09, 0, false);
      ror(fig, [0.5, 0.95, -0.2], [0.17, 0.52, -0.07], 0.01, 0xf08a2e, 0.075);
      klot(fig, 0.1, 0x4a3a28, 0.14, 0.48, -0.06, [1, 1, 1], true);
    },
    // Rosettastenen: mörk skiva med avbrutet hörn och tre textfält
    'rosetta-slab'(fig) {
      sockel(fig, 0.8, 0.4, STEN);
      platta(fig, [[-0.36, 0.07], [0.37, 0.07], [0.4, 0.8], [0.26, 1.0], [0.18, 1.14], [-0.1, 1.1], [-0.18, 0.92], [-0.38, 0.78]], 0.16, 0x45464a);
      for (const [y, n, h, b] of [[0.92, 3, 0.035, 0.32], [0.62, 4, 0.02, 0.6], [0.32, 4, 0.02, 0.62]]) for (let i = 0; i < n; i++) {
        const delar = h > 0.03 ? 5 : 3;
        for (let j = 0; j < delar; j++) stenDel(fig, lada(b / delar * 0.72, h, 0.012), VITT, (h > 0.03 ? 0.04 : 0) - b / 2 + (j + 0.5) * b / delar, y - i * 0.058, 0.085, false);
      }
    },
    // Thera: vulkanö i havet med askpelare och glöd
    'erupting-island'(fig) {
      vatten(fig);
      stenDel(fig, stolpe(0.13, 0.46, 0.4, 9), 0x6f5a45, 0, 0.24, 0);
      ring(fig, 0.11, 0.03, 0xf0702a, 0, 0.44, 0).rotation.x = Math.PI / 2;
      for (const [x, y, r] of [[0, 0.55, 0.1], [0.04, 0.7, 0.13], [-0.02, 0.88, 0.17], [-0.19, 1.02, 0.15], [0.17, 1.03, 0.17], [0, 1.12, 0.16]]) klot(fig, r, 0x8b8882, x, y, 0);
      for (const [x, y] of [[-0.28, 0.6], [0.26, 0.68], [0.36, 0.45]]) klot(fig, 0.035, 0xf0702a, x, y, 0.08);
    },
    // Mozart: violin med stråke
    violin(fig) {
      const LACK = 0xa4521f;
      sockel(fig, 0.6, 0.3, 0x6e3a4a);
      platta(fig, [[-0.12, 0.08], [0.12, 0.08], [0.24, 0.18], [0.24, 0.31], [0.13, 0.4], [0.13, 0.48], [0.19, 0.55], [0.18, 0.67], [0.08, 0.73], [-0.08, 0.73], [-0.18, 0.67], [-0.19, 0.55], [-0.13, 0.48], [-0.13, 0.4], [-0.24, 0.31], [-0.24, 0.18]], 0.12, LACK);
      stenDel(fig, lada(0.065, 0.62, 0.04), SVART, 0, 0.73, 0.085);
      ring(fig, 0.045, 0.022, LACK, 0, 1.09, 0.07);
      for (const x of [-0.06, 0.06]) klot(fig, 0.022, SVART, x, 1.02, 0.07, [1.8, 1, 1]);
      stenDel(fig, lada(0.1, 0.11, 0.02), SVART, 0, 0.19, 0.07);
      for (const s of [-1, 1]) bage(fig, [[s * 0.1, 0.48, 0.066], [s * 0.07, 0.4, 0.066], [s * 0.11, 0.32, 0.066]], 0.01, SVART);
      for (const x of [-0.018, 0.018]) ror(fig, [x, 0.2, 0.11], [x, 1.02, 0.11], 0.004, VITT);
      ror(fig, [0.3, 0.07, 0.08], [0.42, 1.08, 0.08], 0.014, MORKT);
      ror(fig, [0.34, 0.14, 0.08], [0.45, 1.05, 0.08], 0.008, VITT);
    },
    // Hubbles lag: galaxer som rör sig utåt från en liten blå jord, längre pil längre bort
    'receding-galaxies'(fig) {
      sockel(fig, 0.5, 0.3, SVART);
      ror(fig, [0, 0.07, 0], [0, 0.32, 0], 0.02, JARN);
      klot(fig, 0.11, BLATT, 0, 0.4, 0, [1, 1, 1], true);
      for (const [x, y, langd] of [[-0.24, 0.62, 0.1], [0.34, 0.84, 0.18], [-0.34, 1.02, 0.24]]) {
        ring(fig, 0.085, 0.022, 0xb9a7e0, x, y, 0).rotation.x = 1.05;
        klot(fig, 0.045, 0xfff0b0, x, y, 0);
        const d = v3([x, y - 0.4, 0]).normalize(), a = v3([x, y, 0]).addScaledVector(d, 0.11), b = a.clone().addScaledVector(d, langd);
        ror(fig, a.toArray(), b.toArray(), 0.012, ROTT);
        kon(fig, 0.035, 0.08, ROTT, b.x, b.y, 0).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      }
    },
  };
}
