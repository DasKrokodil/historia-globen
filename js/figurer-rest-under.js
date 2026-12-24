// Provläget 3D-figurer (#4695): antikens underverk och andra kända byggnader. Samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1. Mycket förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function restUnder({ stenDel, lada, stolpe, halvklot }) {
  const STEN = 0xcfc4ac, SOCKEL = 0x8d8478, SAND = 0xd9bd82, VITT = 0xf6f3ea;
  const MORKT = 0x3b2813, GULD = 0xe6b73c, BRONS = 0xa8743a, ROSA = 0xc9825f, GRONT = 0x6d8850, VATTEN = 0x2f7fb8;
  const bas = (fig, b = 1, d = 0.6, farg = SOCKEL, h = 0.06) => stenDel(fig, lada(b, h, d), farg, 0, h / 2, 0);
  const box = (fig, b, h, d, farg, x, y, z, kant = true) => stenDel(fig, lada(b, h, d), farg, x, y, z, kant);
  const cyl = (fig, rt, rb, h, farg, x, y, z, n = 12, kant = true) => stenDel(fig, stolpe(rt, rb, h, n), farg, x, y, z, kant);
  const kon = (fig, r, h, farg, x, y, z, n = 8, kant = true) => stenDel(fig, new THREE.ConeGeometry(r, h, n), farg, x, y, z, kant);
  const klot = (fig, r, farg, x, y, z) => stenDel(fig, new THREE.SphereGeometry(r, 12, 8), farg, x, y, z, false);
  /** En platt form i x–y-planet med djupet d, centrerad i z. */
  const platt = (fig, punkter, d, farg, x = 0, y = 0, z = 0, kant = true) => {
    const s = new THREE.Shape(); punkter.forEach(([px, py], i) => s[i ? 'lineTo' : 'moveTo'](px, py));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, x, y, z, kant);
  };
  /** En stång mellan två punkter. */
  const ror = (fig, a, b, r, farg) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = cyl(fig, r, r, d.length(), farg, 0, 0, 0, 7, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  /** Tak på en fyrkantig byggnad: (stympad) pyramid med sidan b nedtill och t upptill. */
  const pyramid = (fig, b, t, h, farg, y, z = 0) => { cyl(fig, t * Math.SQRT1_2, b * Math.SQRT1_2, h, farg, 0, y, z, 4).rotation.y = Math.PI / 4; };

  return {
    // Kinesiska muren: slingrande mur över kullar med fyrkantiga vakttorn
    'great-wall-towers'(fig) {
      bas(fig, 1.15, 0.7, GRONT, 0.04);
      const p = [[-0.5, 0.18, 0.12], [-0.17, 0.3, -0.14], [0.17, 0.2, 0.12], [0.5, 0.36, -0.12]];
      for (const [x, y, z] of p) kon(fig, 0.13, y - 0.07, 0x7c9860, x, 0.04 + (y - 0.07) / 2, z, 9, false);
      for (let i = 0; i < p.length - 1; i++) {
        const [ax, ay, az] = p[i], [bx, by, bz] = p[i + 1], n = 6;
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n, h = ay + (by - ay) * t;
          const m = box(fig, Math.hypot(bx - ax, bz - az) / n + 0.02, h, 0.09, STEN, ax + (bx - ax) * t, h / 2, az + (bz - az) * t, false);
          m.rotation.y = -Math.atan2(bz - az, bx - ax);
          box(fig, 0.03, 0.035, 0.11, SAND, m.position.x, h + 0.017, m.position.z, false).rotation.y = m.rotation.y;
        }
      }
      for (const [x, y, z] of p) {
        box(fig, 0.16, y + 0.14, 0.16, 0xb9ae96, x, (y + 0.14) / 2, z);
        for (const dx of [-0.06, 0.06]) for (const dz of [-0.06, 0.06]) box(fig, 0.045, 0.045, 0.045, STEN, x + dx, y + 0.16, z + dz, false);
        box(fig, 0.04, 0.06, 0.01, MORKT, x, y + 0.06, z + 0.083, false);
      }
    },
    // Petra: fasad uthuggen i röd klippa, pelare nedtill, delad gavel och rund paviljong med urna upptill
    'petra-facade'(fig) {
      bas(fig, 1.1, 0.55, SAND, 0.04);
      box(fig, 1.05, 1.3, 0.16, 0xa9603f, 0, 0.69, -0.14);
      for (const x of [-0.45, 0.45]) box(fig, 0.17, 1.22, 0.3, 0xb46a48, x, 0.65, -0.02);
      for (const x of [-0.29, -0.11, 0.11, 0.29]) cyl(fig, 0.032, 0.036, 0.46, ROSA, x, 0.27, 0.05, 10);
      box(fig, 0.7, 0.08, 0.16, ROSA, 0, 0.54, 0.01);
      platt(fig, [[-0.24, 0], [0.24, 0], [0, 0.13]], 0.1, ROSA, 0, 0.58, 0.02);
      box(fig, 0.13, 0.3, 0.02, MORKT, 0, 0.19, -0.05, false);
      for (const s of [-1, 1]) {
        for (const x of [0.17, 0.31]) cyl(fig, 0.025, 0.028, 0.27, ROSA, s * x, 0.85, 0.02, 8);
        box(fig, 0.2, 0.05, 0.14, ROSA, s * 0.24, 1.01, 0);
        platt(fig, [[0, 0], [s * 0.2, 0], [0, 0.11]], 0.12, ROSA, s * 0.14, 1.035, 0);
      }
      cyl(fig, 0.095, 0.095, 0.3, ROSA, 0, 0.87, 0.02, 12);
      kon(fig, 0.13, 0.12, ROSA, 0, 1.08, 0.02, 12);
      klot(fig, 0.045, ROSA, 0, 1.17, 0.02);
    },
    // Big Ben: smalt klocktorn med urtavlor och spetsigt tak
    'clock-tower-london'(fig) {
      const s = 0xcdb27a, tak = 0x4f5d5a;
      bas(fig, 0.6, 0.6);
      box(fig, 0.27, 0.92, 0.27, s, 0, 0.52, 0);
      for (const x of [-0.135, 0.135]) for (const z of [-0.135, 0.135]) box(fig, 0.035, 0.92, 0.035, 0xb89c64, x, 0.52, z, false);
      for (const x of [-0.055, 0.055]) box(fig, 0.025, 0.72, 0.01, MORKT, x, 0.5, 0.14, false);
      box(fig, 0.34, 0.27, 0.34, s, 0, 1.115, 0);
      for (let k = 0; k < 4; k++) {
        const g = new THREE.Group(); g.rotation.y = k * Math.PI / 2; fig.add(g);
        cyl(g, 0.11, 0.11, 0.012, GULD, 0, 1.115, 0.174, 20, false).rotation.x = Math.PI / 2;
        cyl(g, 0.09, 0.09, 0.012, VITT, 0, 1.115, 0.179, 20, false).rotation.x = Math.PI / 2;
        box(g, 0.012, 0.075, 0.006, MORKT, 0, 1.145, 0.188, false);
        box(g, 0.055, 0.012, 0.006, MORKT, 0.022, 1.115, 0.188, false);
      }
      box(fig, 0.3, 0.1, 0.3, s, 0, 1.3, 0);
      pyramid(fig, 0.34, 0.15, 0.17, tak, 1.435);
      box(fig, 0.13, 0.08, 0.13, GULD, 0, 1.56, 0);
      pyramid(fig, 0.18, 0.005, 0.25, tak, 1.725);
      cyl(fig, 0.005, 0.005, 0.1, GULD, 0, 1.89, 0, 5, false);
    },
    // Empire State Building: avtrappad skyskrapa i art deco med mast
    'art-deco-skyscraper'(fig) {
      bas(fig, 0.85, 0.6);
      let y = 0.06;
      for (const [b, h, d] of [[0.66, 0.2, 0.42], [0.5, 0.14, 0.34], [0.38, 0.92, 0.27], [0.3, 0.16, 0.22], [0.2, 0.12, 0.16]]) {
        box(fig, b, h, d, STEN, 0, y + h / 2, 0);
        for (let i = 1; i < b / 0.07 - 0.5; i++) box(fig, 0.022, h * 0.82, 0.008, 0x56636e, -b / 2 + i * 0.07, y + h / 2, d / 2 + 0.004, false);
        y += h;
      }
      cyl(fig, 0.045, 0.065, 0.14, 0xaeb6bb, 0, y + 0.07, 0, 8);
      kon(fig, 0.045, 0.07, 0xaeb6bb, 0, y + 0.175, 0, 8);
      cyl(fig, 0.006, 0.012, 0.24, 0x9aa0a4, 0, y + 0.32, 0, 5, false);
    },
    // Babylons hängande trädgårdar: terrasser på valv med grönska och rinnande vatten
    'terraced-gardens'(fig) {
      bas(fig, 1.15, 0.9, SAND, 0.04);
      for (let i = 0; i < 4; i++) {
        const b = 1 - i * 0.2, d = 0.72 - i * 0.14, y = 0.04 + i * 0.21, z = -i * 0.05;
        box(fig, b, 0.17, d, 0xc9a06a, 0, y + 0.085, z);
        box(fig, b + 0.04, 0.04, d + 0.04, STEN, 0, y + 0.19, z);
        for (let x = -b / 2 + 0.1; x <= b / 2 - 0.09; x += 0.16) if (Math.abs(x) > 0.07) box(fig, 0.07, 0.11, 0.01, MORKT, x, y + 0.065, z + d / 2 + 0.003, false);
        box(fig, 0.06, 0.21, 0.012, VATTEN, 0, y + 0.105, z + d / 2 + 0.026, false);
        for (let k = 0; k <= 4 - i; k++) {
          const x = -b / 2 + 0.04 + k * (b - 0.08) / (4 - i || 1);
          if (Math.abs(x) > 0.06) klot(fig, 0.055, k % 2 ? GRONT : 0x4f7a3a, x, y + 0.25, z + d / 2 - 0.04);
          klot(fig, 0.04, 0x86a35a, x * 0.96, y + 0.19, z + d / 2 + 0.02).scale.y = 1.7;
        }
      }
      for (const x of [-0.1, 0.1]) { cyl(fig, 0.012, 0.018, 0.14, MORKT, x, 0.95, -0.15, 6, false); klot(fig, 0.075, GRONT, x, 1.05, -0.15); }
    },
    // Artemistemplet: stort tempel med dubbel rad joniska kolonner (voluter) och gavel
    'ionic-great-temple'(fig) {
      for (let i = 0; i < 3; i++) box(fig, 1.2 - i * 0.05, 0.05, 0.86 - i * 0.05, STEN, 0, 0.025 + i * 0.05, 0);
      box(fig, 0.66, 0.5, 0.34, 0xd8cfba, 0, 0.4, 0);
      const platser = [];
      for (let i = 0; i < 8; i++) for (const z of [-0.33, -0.23, 0.23, 0.33]) platser.push([-0.49 + i * 0.14, z]);
      for (const x of [-0.49, 0.49]) for (const z of [-0.08, 0.08]) platser.push([x, z]);
      for (const [x, z] of platser) {
        cyl(fig, 0.024, 0.029, 0.48, VITT, x, 0.39, z, 8, false);
        box(fig, 0.075, 0.022, 0.055, VITT, x, 0.641, z, false);
        for (const dx of [-0.032, 0.032]) cyl(fig, 0.018, 0.018, 0.058, STEN, x + dx, 0.627, z, 8, false).rotation.x = Math.PI / 2;
      }
      box(fig, 1.08, 0.08, 0.76, VITT, 0, 0.69, 0);
      platt(fig, [[-0.55, 0], [0.55, 0], [0, 0.2]], 0.74, STEN, 0, 0.73, 0);
      for (const s of [-1, 1]) ror(fig, [s * 0.56, 0.74, 0.375], [0, 0.945, 0.375], 0.018, 0xa9603f);
      box(fig, 0.14, 0.34, 0.01, MORKT, 0, 0.32, 0.175, false);
    },
    // Zeus i Olympia: sittande gud på tron med spira och en liten segergudinna i handen
    'seated-zeus'(fig) {
      const hud = 0xf1e6cc, tron = 0x6e4a26;
      bas(fig, 0.85, 0.85, SOCKEL, 0.12);
      box(fig, 0.56, 0.36, 0.4, tron, 0, 0.3, -0.12);
      box(fig, 0.56, 0.72, 0.08, tron, 0, 0.84, -0.3);
      for (const x of [-0.28, 0.28]) { klot(fig, 0.045, GULD, x, 1.22, -0.3); box(fig, 0.07, 0.2, 0.34, tron, x, 0.58, -0.11); }
      box(fig, 0.34, 0.15, 0.32, GULD, 0, 0.55, 0.01);
      for (const x of [-0.1, 0.1]) {
        cyl(fig, 0.075, 0.09, 0.4, GULD, x, 0.36, 0.17, 10);
        box(fig, 0.11, 0.05, 0.16, hud, x, 0.145, 0.22);
      }
      cyl(fig, 0.16, 0.13, 0.42, hud, 0, 0.83, -0.12, 10);
      ror(fig, [0.14, 1.0, -0.14], [-0.1, 0.64, 0.02], 0.045, GULD);
      klot(fig, 0.11, hud, 0, 1.17, -0.1);
      klot(fig, 0.085, GULD, 0, 1.1, -0.04);
      cyl(fig, 0.105, 0.105, 0.03, GRONT, 0, 1.24, -0.1, 14, false);
      for (const s of [-1, 1]) {
        ror(fig, [s * 0.15, 0.99, -0.12], [s * 0.27, 0.73, -0.06], 0.045, hud);
        ror(fig, [s * 0.27, 0.73, -0.06], [s * 0.3, 0.73, 0.15], 0.038, hud);
      }
      cyl(fig, 0.014, 0.014, 1.24, GULD, 0.32, 0.74, 0.17, 6, false);
      klot(fig, 0.04, GULD, 0.32, 1.39, 0.17);
      kon(fig, 0.04, 0.14, GULD, -0.3, 0.83, 0.17, 8);
      klot(fig, 0.025, hud, -0.3, 0.92, 0.17);
      for (const s of [-1, 1]) platt(fig, [[0, 0], [s * 0.09, 0.09], [s * 0.02, -0.04]], 0.012, GULD, -0.3, 0.86, 0.15, false);
    },
    // Mausoleet i Halikarnassos: högt podium, kolonnad, trappstegspyramid och fyrspann överst
    'stepped-mausoleum'(fig) {
      bas(fig, 1.05, 0.9);
      box(fig, 0.82, 0.1, 0.68, STEN, 0, 0.11, 0);
      box(fig, 0.7, 0.42, 0.56, VITT, 0, 0.37, 0);
      box(fig, 0.76, 0.06, 0.62, STEN, 0, 0.61, 0);
      box(fig, 0.5, 0.32, 0.36, 0xb7ac96, 0, 0.8, 0);
      for (let i = 0; i < 7; i++) for (const z of [-0.27, 0.27]) cyl(fig, 0.022, 0.026, 0.32, VITT, -0.33 + i * 0.11, 0.8, z, 8, false);
      for (const x of [-0.33, 0.33]) for (const z of [-0.135, 0, 0.135]) cyl(fig, 0.022, 0.026, 0.32, VITT, x, 0.8, z, 8, false);
      box(fig, 0.76, 0.07, 0.62, STEN, 0, 0.995, 0);
      for (let i = 0; i < 7; i++) box(fig, 0.72 - i * 0.08, 0.045, 0.58 - i * 0.068, i % 2 ? STEN : VITT, 0, 1.053 + i * 0.045, 0);
      box(fig, 0.22, 0.06, 0.16, STEN, 0, 1.375, 0);
      box(fig, 0.08, 0.06, 0.08, SAND, 0, 1.45, -0.03);
      for (const x of [-0.075, -0.025, 0.025, 0.075]) {
        box(fig, 0.035, 0.055, 0.09, SAND, x, 1.465, 0.05, false);
        box(fig, 0.028, 0.065, 0.035, SAND, x, 1.51, 0.1, false);
      }
      for (const x of [-0.02, 0.02]) klot(fig, 0.025, SAND, x, 1.525, -0.03);
    },
    // Kolossen på Rhodos: bronsstaty med strålkrona och fackla, stående med båda fötterna på ett och samma fundament
    'harbour-colossus'(fig) {
      cyl(fig, 0.5, 0.52, 0.03, VATTEN, 0, 0.015, 0, 24, false);
      box(fig, 0.46, 0.1, 0.4, SOCKEL, 0, 0.08, 0);
      box(fig, 0.36, 0.2, 0.3, STEN, 0, 0.23, 0);
      for (const s of [-1, 1]) {
        ror(fig, [s * 0.07, 0.35, 0], [s * 0.05, 0.74, 0], 0.046, BRONS);
        box(fig, 0.085, 0.04, 0.14, BRONS, s * 0.07, 0.35, 0.025);
      }
      cyl(fig, 0.1, 0.09, 0.1, 0x8d5f30, 0, 0.77, 0, 10);
      cyl(fig, 0.13, 0.085, 0.34, BRONS, 0, 0.99, 0, 10);
      klot(fig, 0.08, BRONS, 0, 1.26, 0);
      for (let i = -3; i <= 3; i++) ror(fig, [Math.sin(i * 0.4) * 0.07, 1.26 + Math.cos(i * 0.4) * 0.07, 0], [Math.sin(i * 0.4) * 0.17, 1.26 + Math.cos(i * 0.4) * 0.17, 0], 0.01, GULD);
      ror(fig, [0.11, 1.12, 0], [0.22, 1.3, 0], 0.035, BRONS);
      ror(fig, [0.22, 1.3, 0], [0.23, 1.5, 0], 0.03, BRONS);
      kon(fig, 0.045, 0.12, GULD, 0.23, 1.58, 0, 8).rotation.x = Math.PI;
      kon(fig, 0.035, 0.09, 0xe8722a, 0.23, 1.68, 0, 8, false);
      ror(fig, [-0.11, 1.12, 0], [-0.2, 0.93, 0.02], 0.035, BRONS);
      ror(fig, [-0.2, 0.93, 0.02], [-0.19, 0.75, 0.08], 0.03, BRONS);
    },
  };
}
