// Provläget 3D-figurer (#4695): skulpturer. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden
// ungefär 1. Mycket förenklade, stiliserade symboler som ska kännas igen i litet format; illustrationer, inga kopior.
import { THREE } from './globe.js';

export function skulpturer({ stenDel, lada, stolpe, halvklot }) {
  const MARMOR = 0xf4efe4, SKUGGA = 0xc9c2b2, SOCKEL = 0x8d8478, STEN = 0xcfc4ac, SAND = 0xd9bd82;
  const BRONS = 0x5d6b4a, MORKBRONS = 0x4a3a28, GULD = 0xe0b23c, LERA = 0xb8663f, BLA = 0x2457a8, MORKT = 0x3b2813, SVART = 0x26221d, ROTT = 0xb23b2a;
  /** En rund lem mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r, kant = false) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 8), farg, 0, 0, 0, kant);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  /** En kedja av lemmar genom flera punkter. */
  const kedja = (fig, punkter, r, farg, r2 = r) => punkter.slice(1).forEach((p, i) => ror(fig, punkter[i], p, r, farg, r2));
  const klot = (fig, x, y, z, r, farg, kant = false) => stenDel(fig, new THREE.SphereGeometry(r, 12, 9), farg, x, y, z, kant);
  const kon = (fig, x, y, z, r, h, farg, n = 10, kant = true) => stenDel(fig, new THREE.ConeGeometry(r, h, n), farg, x, y, z, kant);
  const ring = (fig, x, y, z, r, t, farg, bage = Math.PI * 2) => stenDel(fig, new THREE.TorusGeometry(r, t, 6, 22, bage), farg, x, y, z, false);
  const sockel = (fig, b = 0.7, d = 0.45, h = 0.1, farg = SOCKEL) => stenDel(fig, lada(b, h, d), farg, 0, h / 2, 0);
  /** En platt form i x–y-planet med givet djup, centrerad i z. */
  const platta = (fig, punkter, djup, farg, x = 0, y = 0, z = 0) => {
    const s = new THREE.Shape();
    punkter.forEach(([px, py], i) => s[i ? 'lineTo' : 'moveTo'](px, py));
    const geo = new THREE.ExtrudeGeometry(s, { depth: djup, bevelEnabled: false });
    geo.translate(0, 0, -djup / 2);
    return stenDel(fig, geo, farg, x, y, z);
  };
  /** En häst i profil (huvudet mot +x) som stegrar kring bakbenen. */
  const hast = (fig, x, y, farg, stegrar = 0) => {
    const h = new THREE.Group(); h.position.set(x, y, 0); h.rotation.z = stegrar; fig.add(h);
    for (const z of [-0.08, 0.08]) {
      kedja(h, [[-0.02, 0.24, z], [-0.06, 0.12, z], [0, 0, z]], 0.035, farg);
      kedja(h, [[0.34, 0.26, z], [0.46, 0.18 + (z > 0 ? 0.04 : 0), z], [0.42, 0.04 + (z > 0 ? 0.08 : 0), z]], 0.03, farg);
    }
    ror(h, [-0.04, 0.27, 0], [0.34, 0.31, 0], 0.11, farg);
    klot(h, -0.04, 0.27, 0, 0.115, farg); klot(h, 0.34, 0.31, 0, 0.11, farg);
    ror(h, [0.32, 0.34, 0], [0.45, 0.55, 0], 0.085, farg, 0.055);
    ror(h, [0.43, 0.57, 0], [0.57, 0.46, 0], 0.062, farg, 0.038);
    kedja(h, [[-0.1, 0.3, 0], [-0.2, 0.24, 0], [-0.2, 0.08, 0]], 0.035, farg, 0.02);
    return h;
  };

  return {
    // David: naken man i kontrapost, vänster hand mot axeln
    'david-statue'(fig) {
      sockel(fig, 0.5, 0.4, 0.2);
      kedja(fig, [[-0.09, 0.2, 0], [-0.09, 0.45, 0], [-0.08, 0.7, 0]], 0.055, MARMOR, 0.07);
      kedja(fig, [[0.17, 0.2, 0.08], [0.11, 0.44, 0.05], [0.06, 0.7, 0]], 0.05, MARMOR, 0.065);
      ror(fig, [-0.01, 0.68, 0], [-0.03, 1.02, 0], 0.09, MARMOR, 0.14);
      klot(fig, -0.02, 1.2, 0.02, 0.1, MARMOR);
      klot(fig, -0.02, 1.25, -0.02, 0.105, SKUGGA);
      kedja(fig, [[-0.16, 1.0, 0], [-0.24, 0.8, 0], [-0.22, 0.6, 0.02]], 0.04, MARMOR);
      kedja(fig, [[0.12, 1.0, 0], [0.27, 0.86, 0.04], [0.13, 1.05, 0.1]], 0.04, MARMOR);
    },
    // Venus från Milo: utan armar, draperat underliv
    'venus-milo'(fig) {
      sockel(fig, 0.5, 0.4);
      stenDel(fig, stolpe(0.13, 0.25, 0.6, 9), SKUGGA, 0, 0.4, 0);
      ring(fig, 0, 0.7, 0, 0.13, 0.045, SKUGGA).rotation.set(Math.PI / 2 + 0.2, 0.15, 0);
      ror(fig, [0, 0.7, 0], [0.02, 0.85, 0], 0.1, MARMOR);
      ror(fig, [0.02, 0.84, 0], [-0.01, 1.04, 0], 0.1, MARMOR, 0.15);
      ror(fig, [-0.13, 1.01, 0], [-0.23, 0.92, 0], 0.055, MARMOR);
      ror(fig, [0.11, 1.02, 0], [0.17, 0.99, 0], 0.05, MARMOR);
      ror(fig, [-0.01, 1.03, 0], [-0.01, 1.14, 0], 0.045, MARMOR);
      klot(fig, -0.02, 1.2, 0.01, 0.095, MARMOR);
      klot(fig, -0.02, 1.24, -0.07, 0.085, SKUGGA);
    },
    // Nike: huvudlös med stora utslagna vingar, på en skeppsstäv
    nike(fig) {
      stenDel(fig, lada(0.42, 0.18, 0.5), SOCKEL, 0, 0.09, 0);
      kon(fig, 0, 0.09, 0.36, 0.09, 0.26, SOCKEL, 4).rotation.x = Math.PI / 2;
      stenDel(fig, stolpe(0.1, 0.24, 0.55, 8), MARMOR, 0, 0.45, 0.02).rotation.x = 0.1;
      ror(fig, [0, 0.7, 0.04], [0, 1.0, 0.08], 0.09, MARMOR, 0.13, true);
      for (const s of [-1, 1]) platta(fig, [[0, 0.78], [s * 0.12, 1.06], [s * 0.34, 1.24], [s * 0.62, 1.34], [s * 0.54, 1.12], [s * 0.42, 1.0], [s * 0.38, 0.86], [s * 0.2, 0.82], [s * 0.14, 0.68]], 0.05, MARMOR, 0, 0, -0.1);
    },
    // Nefertitis byst: hög blå platt krona, smal hals
    nefertiti(fig) {
      const HY = 0xc88a5c;
      sockel(fig, 0.52, 0.42, 0.14);
      platta(fig, [[-0.34, 0.14], [0.34, 0.14], [0.14, 0.4], [-0.14, 0.4]], 0.26, HY);
      stenDel(fig, lada(0.46, 0.09, 0.28), GULD, 0, 0.24, 0);
      ror(fig, [0, 0.36, -0.02], [0, 0.66, 0.02], 0.085, HY, 0.07);
      klot(fig, 0, 0.74, 0.03, 0.15, HY).scale.set(1, 1.05, 1);
      stenDel(fig, stolpe(0.29, 0.155, 0.46, 14), BLA, 0, 1.07, -0.02).rotation.x = -0.14;
      stenDel(fig, stolpe(0.215, 0.185, 0.07, 14), GULD, 0, 1.01, -0.012, false).rotation.x = -0.14;
      for (const x of [-0.055, 0.055]) stenDel(fig, lada(0.05, 0.02, 0.02), SVART, x, 0.77, 0.175, false);
      stenDel(fig, lada(0.075, 0.02, 0.02), ROTT, 0, 0.67, 0.165, false);
    },
    // Tänkaren: sittande på en sten, hakan i handen
    thinker(fig) {
      sockel(fig, 0.66, 0.5, 0.12);
      stenDel(fig, new THREE.DodecahedronGeometry(0.24), STEN, -0.14, 0.3, 0);
      const f = BRONS;
      for (const z of [-0.11, 0.11]) kedja(fig, [[-0.14, 0.55, z], [0.22, 0.6, z], [0.2, 0.14, z]], 0.07, f);
      ror(fig, [-0.16, 0.55, 0], [0.04, 0.95, 0], 0.12, f, 0.15, true);
      klot(fig, 0.14, 1.1, 0, 0.12, f);
      kedja(fig, [[0.04, 0.93, 0.13], [0.22, 0.64, 0.12], [0.17, 1.0, 0.07]], 0.05, f);
      kedja(fig, [[0.02, 0.93, -0.13], [0.2, 0.66, -0.12], [0.26, 0.62, 0.02]], 0.05, f);
    },
    // Sfinxen: liggande lejonkropp med människohuvud och huvudduk
    sphinx(fig) {
      sockel(fig, 0.6, 1.1, 0.08, 0xc2a468);
      stenDel(fig, lada(0.4, 0.3, 0.66), SAND, 0, 0.23, -0.16);
      klot(fig, 0, 0.25, -0.44, 0.22, SAND);
      for (const x of [-0.14, 0.14]) stenDel(fig, lada(0.11, 0.1, 0.46), SAND, x, 0.13, 0.34);
      stenDel(fig, lada(0.3, 0.34, 0.18), SAND, 0, 0.45, 0.16);
      platta(fig, [[-0.28, 0.5], [0.28, 0.5], [0.17, 0.96], [0, 1.02], [-0.17, 0.96]], 0.14, 0xc9a866, 0, 0, 0.18);
      stenDel(fig, lada(0.21, 0.3, 0.14), SAND, 0, 0.73, 0.29);
      for (const x of [-0.05, 0.05]) stenDel(fig, lada(0.045, 0.025, 0.02), MORKT, x, 0.77, 0.365, false);
    },
    // Tutankhamuns mask: guld med blå ränder på huvudduken
    'pharaoh-mask'(fig) {
      sockel(fig, 0.66, 0.34);
      platta(fig, [[-0.42, 0.14], [-0.2, 0.1], [0.2, 0.1], [0.42, 0.14], [0.3, 0.6], [0.47, 0.82], [0.3, 1.18], [0, 1.3], [-0.3, 1.18], [-0.47, 0.82], [-0.3, 0.6]], 0.16, GULD);
      for (const s of [-1, 1]) {
        for (const [x, y, b] of [[0.29, 0.99, 0.16], [0.33, 0.86, 0.19], [0.32, 0.74, 0.17], [0.26, 0.5, 0.11], [0.27, 0.38, 0.13]]) stenDel(fig, lada(b, 0.05, 0.02), BLA, s * x, y, 0.09, false);
        stenDel(fig, lada(0.09, 0.025, 0.02), SVART, s * 0.075, 0.89, 0.15, false);
      }
      klot(fig, 0, 0.83, 0.05, 0.19, GULD).scale.set(1, 1.2, 0.6);
      stenDel(fig, lada(0.08, 0.02, 0.02), ROTT, 0, 0.73, 0.175, false);
      stenDel(fig, stolpe(0.045, 0.03, 0.22, 8), BLA, 0, 0.52, 0.12);
      ror(fig, [0, 1.1, 0.09], [0, 1.22, 0.15], 0.035, BLA, 0.02);
    },
    // Pietà: sittande kvinna i vid dräkt med en liggande man över knäet
    pieta(fig) {
      sockel(fig, 0.95, 0.5);
      stenDel(fig, stolpe(0.17, 0.42, 0.52, 10), SKUGGA, 0, 0.36, -0.06);
      ror(fig, [0, 0.58, -0.08], [0, 0.92, -0.08], 0.17, SKUGGA, 0.11, true);
      klot(fig, 0.02, 1.04, -0.04, 0.11, MARMOR);
      ring(fig, 0.02, 1.05, -0.06, 0.115, 0.04, SKUGGA, Math.PI * 1.3).rotation.z = -0.5;
      kedja(fig, [[-0.32, 0.72, 0.16], [-0.14, 0.58, 0.18], [0.12, 0.6, 0.2], [0.34, 0.54, 0.22], [0.4, 0.16, 0.24]], 0.07, MARMOR);
      klot(fig, -0.4, 0.74, 0.16, 0.095, MARMOR);
      ror(fig, [-0.16, 0.6, 0.24], [-0.2, 0.24, 0.3], 0.04, MARMOR);
    },
    // Terrakottaarmén: två led med likadana soldater
    'terracotta-army'(fig) {
      sockel(fig, 1.1, 0.7, 0.06, 0x9c8566);
      for (const [z, s] of [[-0.18, 1], [0.2, 0.9]]) for (const x of [-0.36, 0, 0.36]) {
        for (const dx of [-0.055, 0.055]) stenDel(fig, lada(0.07, 0.24 * s, 0.09), LERA, x + dx, 0.06 + 0.12 * s, z);
        stenDel(fig, stolpe(0.1, 0.14, 0.4 * s, 8), LERA, x, 0.06 + 0.43 * s, z);
        stenDel(fig, lada(0.3, 0.07, 0.13), 0x9d5434, x, 0.06 + 0.59 * s, z, false);
        klot(fig, x, 0.06 + 0.76 * s, z, 0.085, 0xc9784e, true);
        klot(fig, x + 0.02, 0.06 + 0.86 * s, z - 0.02, 0.04, MORKT);
      }
    },
    // Laokoongruppen: tre figurer med uppsträckta armar, omslingrade av en orm
    laocoon(fig) {
      sockel(fig, 1.05, 0.5);
      for (const [x, s] of [[0, 1], [-0.37, 0.7], [0.37, 0.72]]) {
        for (const d of [-0.09, 0.09]) ror(fig, [x + d * 1.3 * s, 0.1, 0], [x, 0.1 + 0.46 * s, 0], 0.05 * s, MARMOR);
        ror(fig, [x, 0.1 + 0.44 * s, 0], [x + 0.03, 0.1 + 0.86 * s, 0], 0.08 * s, MARMOR, 0.11 * s);
        klot(fig, x + 0.06 * s, 0.1 + 1.02 * s, 0, 0.09 * s, MARMOR);
      }
      kedja(fig, [[0.1, 0.9, 0], [0.24, 1.08, 0], [0.16, 1.3, 0]], 0.045, MARMOR);
      kedja(fig, [[-0.08, 0.9, 0], [-0.26, 0.86, 0], [-0.34, 1.02, 0]], 0.045, MARMOR);
      const orm = new THREE.CatmullRomCurve3([[-0.5, 0.25, 0.1], [-0.36, 0.45, 0.16], [-0.14, 0.34, 0.15], [0.05, 0.55, 0.16], [0.2, 0.68, 0.1], [0.42, 0.5, 0.14], [0.45, 0.78, 0.1], [0.24, 1.05, 0.08], [0.33, 1.2, 0.08]].map(p => new THREE.Vector3(...p)));
      stenDel(fig, new THREE.TubeGeometry(orm, 40, 0.035, 6), 0x8d8a6a, 0, 0, 0, false);
      klot(fig, 0.34, 1.21, 0.08, 0.055, 0x8d8a6a);
    },
    // Liten kvinnofigurin (Willendorf): runda former och flätat huvud utan ansikte
    'venus-figurine'(fig) {
      const f = 0xc99f6a;
      sockel(fig, 0.5, 0.36);
      for (const x of [-0.09, 0.09]) ror(fig, [x * 0.6, 0.1, 0], [x, 0.45, 0], 0.05, f, 0.12);
      klot(fig, 0, 0.56, 0, 0.23, f, true).scale.set(1.15, 0.9, 0.9);
      klot(fig, 0, 0.77, 0.02, 0.17, f);
      for (const x of [-0.11, 0.11]) klot(fig, x, 0.89, 0.11, 0.12, f);
      for (const x of [-1, 1]) kedja(fig, [[x * 0.16, 0.95, 0], [x * 0.24, 0.8, 0.08], [x * 0.08, 0.93, 0.2]], 0.045, f);
      klot(fig, 0, 1.11, 0.01, 0.16, 0xb0804e);
      for (const y of [1.05, 1.11, 1.17]) ring(fig, 0, y, 0.01, 0.155 - Math.abs(y - 1.11) * 0.5, 0.017, MORKT).rotation.x = Math.PI / 2;
    },
    // Lejonmänniskan: stående gestalt med lejonhuvud, av elfenben
    'lion-man'(fig) {
      const f = 0xdccba0;
      sockel(fig, 0.5, 0.36);
      for (const x of [-0.09, 0.09]) ror(fig, [x * 1.4, 0.1, 0], [x, 0.55, 0], 0.06, f, 0.075, true);
      ror(fig, [0, 0.52, 0], [0, 0.98, 0], 0.11, f, 0.15, true);
      for (const x of [-1, 1]) kedja(fig, [[x * 0.16, 0.95, 0], [x * 0.21, 0.72, 0.02], [x * 0.2, 0.5, 0.05]], 0.045, f);
      klot(fig, 0, 1.12, 0, 0.145, f, true);
      klot(fig, 0, 1.08, 0.13, 0.08, f);
      klot(fig, 0, 1.11, 0.2, 0.028, MORKT);
      for (const x of [-0.1, 0.1]) kon(fig, x, 1.28, 0, 0.055, 0.11, f, 6);
    },
    // Kristusstatyn: utsträckta armar i lång dräkt på en bergstopp
    'christ-redeemer'(fig) {
      const f = 0xf1ede2;
      stenDel(fig, stolpe(0.17, 0.48, 0.34, 7), 0x5f7a45, 0, 0.17, 0);
      stenDel(fig, lada(0.2, 0.14, 0.18), SOCKEL, 0, 0.41, 0);
      stenDel(fig, stolpe(0.085, 0.13, 0.58, 8), f, 0, 0.77, 0);
      stenDel(fig, lada(1.12, 0.1, 0.09), f, 0, 1.03, 0);
      for (const s of [-1, 1]) {
        platta(fig, [[s * 0.08, 1.0], [s * 0.4, 1.0], [s * 0.08, 0.82]], 0.07, f);
        stenDel(fig, lada(0.08, 0.07, 0.06), f, s * 0.6, 1.02, 0, false);
      }
      klot(fig, 0, 1.17, 0, 0.085, f, true);
    },
    // Augustus från Prima Porta: härförare med höjd höger arm och mantel
    'augustus-statue'(fig) {
      sockel(fig, 0.56, 0.42, 0.16);
      ror(fig, [-0.08, 0.16, 0], [-0.08, 0.66, 0], 0.055, MARMOR, 0.07);
      kedja(fig, [[0.17, 0.16, -0.05], [0.12, 0.42, 0.02], [0.07, 0.66, 0]], 0.055, MARMOR);
      stenDel(fig, stolpe(0.13, 0.17, 0.18, 10), ROTT, 0, 0.68, 0);
      ror(fig, [0, 0.75, 0], [0, 1.04, 0], 0.11, SKUGGA, 0.15, true);
      ring(fig, 0.02, 0.75, 0, 0.14, 0.05, ROTT).rotation.x = Math.PI / 2 + 0.25;
      klot(fig, 0, 1.2, 0, 0.1, MARMOR);
      kedja(fig, [[-0.15, 1.0, 0], [-0.33, 1.08, 0.04], [-0.45, 1.32, 0.06]], 0.045, MARMOR);
      kedja(fig, [[0.15, 1.0, 0], [0.2, 0.76, 0.05], [0.34, 0.76, 0.12]], 0.045, MARMOR);
      ror(fig, [0.3, 0.76, 0.12], [0.36, 1.2, 0.06], 0.014, MORKT);
      platta(fig, [[0.12, 0.8], [0.26, 0.74], [0.3, 0.32], [0.17, 0.36]], 0.05, ROTT, 0, 0, 0.03);
    },
    // Diskuskastaren: hopkrupen kropp med diskusen svingad bakåt
    discobolus(fig) {
      sockel(fig, 0.9, 0.45);
      kedja(fig, [[0.12, 0.1, 0], [0.24, 0.38, 0], [0.02, 0.6, 0]], 0.065, MARMOR);
      kedja(fig, [[-0.36, 0.1, -0.06], [-0.16, 0.3, -0.04], [-0.02, 0.6, 0]], 0.055, MARMOR);
      ror(fig, [0, 0.58, 0], [0.22, 0.9, 0], 0.1, MARMOR, 0.14, true);
      klot(fig, 0.34, 1.02, 0.02, 0.1, MARMOR);
      kedja(fig, [[0.18, 0.92, 0], [-0.14, 1.04, 0], [-0.4, 1.18, 0]], 0.048, MARMOR);
      kedja(fig, [[0.24, 0.86, 0.08], [0.36, 0.62, 0.1], [0.24, 0.4, 0.1]], 0.045, MARMOR);
      stenDel(fig, stolpe(0.17, 0.17, 0.05, 18), MORKBRONS, -0.45, 1.21, 0).rotation.x = Math.PI / 2;
    },
    // Donatellos David: smal bronsgosse med bredbrättad hatt och svärd, ett huvud vid fötterna
    'bronze-david'(fig) {
      const f = 0x55533a;
      stenDel(fig, stolpe(0.3, 0.34, 0.14, 14), STEN, 0, 0.07, 0);
      ring(fig, 0, 0.17, 0, 0.23, 0.035, 0x6d7a45).rotation.x = Math.PI / 2;
      klot(fig, 0.12, 0.23, 0.08, 0.1, 0x7a6a48, true);
      ror(fig, [-0.08, 0.17, 0], [-0.06, 0.66, 0], 0.042, f, 0.055);
      kedja(fig, [[0.11, 0.3, 0.1], [0.12, 0.48, 0.07], [0.05, 0.66, 0]], 0.045, f);
      ror(fig, [0, 0.64, 0], [-0.02, 0.98, 0], 0.07, f, 0.11, true);
      klot(fig, -0.02, 1.12, 0, 0.095, f);
      stenDel(fig, stolpe(0.21, 0.23, 0.03, 16), f, -0.02, 1.19, 0);
      stenDel(fig, halvklot(0.1), f, -0.02, 1.2, 0);
      kedja(fig, [[-0.12, 0.94, 0], [-0.24, 0.78, 0.02], [-0.24, 0.63, 0.08]], 0.035, f);
      ror(fig, [-0.24, 0.7, 0.08], [-0.21, 0.17, 0.12], 0.018, SKUGGA);
      kedja(fig, [[0.09, 0.94, 0], [0.22, 0.8, 0], [0.09, 0.7, 0.08]], 0.035, f);
    },
    // Apollo och Daphne: en löpande man och en kvinna vars armar blir lövverk
    'apollo-daphne'(fig) {
      sockel(fig, 0.95, 0.45);
      kedja(fig, [[-0.24, 0.1, 0], [-0.22, 0.56, 0]], 0.055, MARMOR);
      kedja(fig, [[-0.46, 0.36, -0.05], [-0.36, 0.4, 0], [-0.22, 0.56, 0]], 0.045, MARMOR);
      ror(fig, [-0.22, 0.54, 0], [-0.08, 0.88, 0], 0.085, MARMOR, 0.11, true);
      klot(fig, -0.06, 1.02, 0, 0.09, MARMOR);
      ror(fig, [-0.04, 0.82, 0.08], [0.2, 0.7, 0.1], 0.038, MARMOR);
      stenDel(fig, stolpe(0.06, 0.13, 0.4, 7), 0x8a6a42, 0.22, 0.3, 0);
      ror(fig, [0.22, 0.46, 0], [0.24, 0.86, 0], 0.085, MARMOR, 0.1, true);
      klot(fig, 0.21, 0.99, 0.02, 0.085, MARMOR);
      for (const x of [0.08, 0.38]) kedja(fig, [[0.24, 0.84, 0], [x + 0.04, 1.05, 0], [x, 1.22, 0]], 0.035, MARMOR);
      for (const [x, y, r] of [[0.06, 1.27, 0.1], [0.4, 1.26, 0.12], [0.48, 1.12, 0.08], [0.18, 1.33, 0.07]]) stenDel(fig, new THREE.IcosahedronGeometry(r), 0x6d8850, x, y, 0);
    },
    // Den heliga Teresas extas: gyllene strålar över en liggande figur på ett moln och en ängel med pil
    'saint-ecstasy'(fig) {
      sockel(fig, 0.95, 0.45);
      for (let i = -3; i <= 3; i++) ror(fig, [i * 0.03, 1.38, -0.14], [i * 0.15, 0.3 + Math.abs(i) * 0.04, -0.14], 0.018, GULD);
      for (const [x, r] of [[-0.24, 0.17], [0.02, 0.2], [0.28, 0.15]]) klot(fig, x, 0.27, 0, r, SKUGGA);
      platta(fig, [[-0.34, 0.4], [0.36, 0.34], [0.26, 0.58], [0.02, 0.78], [-0.16, 0.6]], 0.2, MARMOR);
      klot(fig, 0.06, 0.88, 0.04, 0.095, MARMOR);
      ror(fig, [-0.26, 0.58, 0.06], [-0.3, 0.94, 0.02], 0.09, MARMOR, 0.07, true);
      klot(fig, -0.29, 1.05, 0.03, 0.075, MARMOR);
      platta(fig, [[-0.33, 0.9], [-0.52, 1.16], [-0.46, 0.82]], 0.03, MARMOR, 0, 0, -0.04);
      ror(fig, [-0.22, 0.88, 0.14], [-0.02, 0.68, 0.14], 0.012, GULD);
    },
    // Ifehuvud: huvud i koppar med krona och knopp
    'ife-head'(fig) {
      const f = 0x9b6a3c;
      sockel(fig, 0.5, 0.4, 0.12);
      stenDel(fig, stolpe(0.15, 0.2, 0.28, 14), f, 0, 0.26, 0);
      klot(fig, 0, 0.65, 0, 0.3, f).scale.set(1, 1.15, 0.95);
      for (const x of [-0.11, 0.11]) stenDel(fig, lada(0.11, 0.04, 0.03), MORKT, x, 0.69, 0.285, false);
      stenDel(fig, lada(0.14, 0.045, 0.03), MORKT, 0, 0.5, 0.27, false);
      stenDel(fig, stolpe(0.23, 0.31, 0.2, 16), 0x6f4a2a, 0, 0.93, 0);
      ring(fig, 0, 0.85, 0, 0.3, 0.025, GULD).rotation.x = Math.PI / 2;
      klot(fig, 0, 1.09, 0.18, 0.065, GULD);
      ror(fig, [0, 1.12, 0.17], [0, 1.34, 0.15], 0.025, f, 0.012);
    },
    // Beninbrons: rektangulär platta i relief med en krigarfigur
    'benin-plaque'(fig) {
      const botten = 0x8a6030, relief = 0xd19a48;
      sockel(fig, 0.6, 0.3);
      stenDel(fig, lada(0.86, 1.12, 0.09), botten, 0, 0.68, 0);
      for (const x of [-0.39, 0.39]) for (let i = 0; i < 6; i++) klot(fig, x, 0.2 + i * 0.19, 0.055, 0.025, relief);
      for (const x of [-0.1, 0.1]) stenDel(fig, lada(0.11, 0.3, 0.07), relief, x, 0.33, 0.07);
      platta(fig, [[-0.2, 0.46], [0.2, 0.46], [0.15, 0.82], [-0.15, 0.82]], 0.09, relief, 0, 0, 0.07);
      klot(fig, 0, 0.92, 0.08, 0.11, relief);
      kon(fig, 0, 1.11, 0.08, 0.13, 0.18, relief, 8);
      for (const x of [-1, 1]) kedja(fig, [[x * 0.15, 0.78, 0.09], [x * 0.3, 0.6, 0.09], [x * 0.26, 0.82, 0.1]], 0.04, relief);
    },
    // Nokterrakotta: stort huvud med stora genomborrade ögon och hög frisyr
    'nok-head'(fig) {
      sockel(fig, 0.5, 0.4, 0.1);
      stenDel(fig, stolpe(0.14, 0.2, 0.24, 12), LERA, 0, 0.22, 0);
      stenDel(fig, stolpe(0.3, 0.2, 0.6, 14), LERA, 0, 0.62, 0);
      for (const x of [-0.11, 0.11]) {
        platta(fig, [[-0.08, 0.02], [0.08, 0.02], [0, -0.06]], 0.04, MORKT, x, 0.71, 0.27);
        stenDel(fig, lada(0.2, 0.035, 0.05), 0xd2845a, x, 0.77, 0.27, false);
      }
      klot(fig, 0, 0.58, 0.27, 0.055, 0xd2845a);
      stenDel(fig, lada(0.18, 0.05, 0.05), 0x7a3f25, 0, 0.44, 0.23, false);
      for (const [x, y, r] of [[-0.19, 1.02, 0.13], [0.19, 1.02, 0.13], [0, 1.14, 0.15]]) klot(fig, x, y, 0, r, 0x8a4a2c, true);
    },
    // Olmekiskt kolossalhuvud: brett stenhuvud med hjälm
    'olmec-head'(fig) {
      const f = 0x87857a;
      sockel(fig, 0.9, 0.6, 0.08, 0x6f665a);
      stenDel(fig, stolpe(0.42, 0.36, 0.7, 10), f, 0, 0.43, 0);
      stenDel(fig, stolpe(0.33, 0.45, 0.3, 10), 0x6f6e66, 0, 0.9, 0);
      stenDel(fig, halvklot(0.33), 0x6f6e66, 0, 1.05, 0).scale.y = 0.6;
      for (const x of [-0.15, 0.15]) {
        stenDel(fig, lada(0.17, 0.055, 0.04), MARMOR, x, 0.59, 0.4, false);
        klot(fig, x, 0.59, 0.42, 0.028, SVART);
      }
      klot(fig, 0, 0.45, 0.41, 0.09, 0x9a988c);
      stenDel(fig, lada(0.32, 0.09, 0.07), 0x55534b, 0, 0.26, 0.37);
      for (const x of [-0.43, 0.43]) stenDel(fig, stolpe(0.085, 0.085, 0.06, 10), 0x9a988c, x, 0.46, 0).rotation.z = Math.PI / 2;
    },
    // Amor och Psyche: en bevingad figur lutad över en liggande
    'cupid-psyche'(fig) {
      sockel(fig, 1.0, 0.45, 0.14);
      kedja(fig, [[0.46, 0.2, 0.05], [0.14, 0.24, 0.05], [-0.1, 0.3, 0.05], [-0.22, 0.54, 0.05]], 0.08, MARMOR);
      klot(fig, -0.2, 0.7, 0.08, 0.1, MARMOR);
      ror(fig, [-0.42, 0.14, -0.06], [-0.2, 0.76, -0.04], 0.07, MARMOR, 0.11, true);
      klot(fig, -0.11, 0.85, 0.02, 0.1, MARMOR);
      kedja(fig, [[-0.2, 0.72, 0.1], [0.02, 0.62, 0.16], [-0.14, 0.46, 0.16]], 0.035, MARMOR);
      kedja(fig, [[-0.24, 0.6, 0.14], [-0.38, 0.84, 0.16], [-0.24, 0.78, 0.14]], 0.035, MARMOR);
      for (const s of [-1, 1]) platta(fig, [[-0.24, 0.72], [-0.24 + s * 0.16, 1.14], [-0.24 + s * 0.42, 1.34], [-0.24 + s * 0.3, 0.98], [-0.24 + s * 0.14, 0.74]], 0.035, SKUGGA, 0, 0, -0.1);
    },
    // Degas dansös: stel kjol, en fot fram, hakan upp och händerna bakom ryggen
    'little-dancer'(fig) {
      const f = MORKBRONS;
      sockel(fig, 0.6, 0.45, 0.1, 0x9c6b4a);
      ror(fig, [-0.08, 0.1, -0.06], [-0.05, 0.62, -0.02], 0.038, f, 0.055);
      ror(fig, [0.16, 0.1, 0.2], [0.05, 0.62, 0], 0.038, f, 0.055);
      stenDel(fig, stolpe(0.13, 0.36, 0.24, 14), 0xe7d9b8, 0, 0.66, 0);
      ror(fig, [0, 0.74, 0], [0, 1.02, -0.02], 0.075, f, 0.1, true);
      klot(fig, 0, 1.19, 0.02, 0.095, f);
      kedja(fig, [[0, 1.18, -0.08], [0, 0.98, -0.15]], 0.035, f, 0.02);
      klot(fig, 0, 1.03, -0.13, 0.035, ROTT);
      for (const s of [-1, 1]) kedja(fig, [[s * 0.09, 0.98, -0.02], [s * 0.19, 0.76, -0.14], [0, 0.66, -0.22]], 0.028, f);
    },
    // Monoliten: hög pelare av hoppressade människokroppar på trappsteg
    monolith(fig) {
      for (const [i, r] of [0.48, 0.37, 0.27].entries()) stenDel(fig, stolpe(r, r, 0.07, 12), 0x8d8478, 0, 0.035 + i * 0.07, 0);
      stenDel(fig, stolpe(0.09, 0.16, 1.12, 10), STEN, 0, 0.77, 0);
      for (let i = 0; i < 24; i++) {
        const v = i * 2.4, y = 0.28 + i * 0.043, r = 0.15 - i * 0.0026;
        ror(fig, [Math.sin(v) * r, y, Math.cos(v) * r], [Math.sin(v + 0.7) * r, y + 0.1, Math.cos(v + 0.7) * r], 0.038, STEN, 0.03);
        klot(fig, Math.sin(v + 0.8) * r, y + 0.125, Math.cos(v + 0.8) * r, 0.034, SKUGGA);
      }
      klot(fig, 0, 1.31, 0, 0.065, STEN);
    },
    // Dansande Shiva: eldring, fyra armar och ett lyft ben
    nataraja(fig) {
      const f = 0xc08a3e;
      sockel(fig, 0.6, 0.34, 0.14, 0x6f4a2a);
      ring(fig, 0, 0.74, 0, 0.55, 0.028, f);
      for (let i = 0; i < 18; i++) {
        const v = i / 18 * Math.PI * 2;
        if (Math.cos(v) > -0.9) kon(fig, Math.sin(v) * 0.6, 0.74 + Math.cos(v) * 0.6, 0, 0.035, 0.11, GULD, 5, false).rotation.z = -v;
      }
      kedja(fig, [[-0.02, 0.14, 0.02], [-0.12, 0.38, 0.02], [0, 0.6, 0.02]], 0.045, f);
      kedja(fig, [[0, 0.6, 0.05], [0.16, 0.5, 0.08], [-0.24, 0.46, 0.1]], 0.045, f);
      ror(fig, [0, 0.58, 0], [0, 0.9, 0], 0.065, f, 0.1, true);
      klot(fig, 0, 1.02, 0, 0.085, f);
      kon(fig, 0, 1.14, 0, 0.075, 0.13, GULD, 8);
      for (const s of [-1, 1]) kedja(fig, [[s * 0.08, 0.86, 0], [s * 0.26, 0.88, 0], [s * 0.42, 1.02, 0]], 0.028, f);
      kedja(fig, [[-0.08, 0.84, 0.05], [-0.18, 0.7, 0.12], [-0.04, 0.78, 0.14]], 0.028, f);
      kedja(fig, [[0.08, 0.82, 0.05], [0.1, 0.72, 0.14], [-0.22, 0.66, 0.14]], 0.028, f);
    },
    // Sankt Göran och draken: ryttare på stegrande häst, drake under
    'saint-george'(fig) {
      sockel(fig, 1.15, 0.45);
      const drake = 0x5f7a45;
      ror(fig, [0.14, 0.2, 0.04], [0.52, 0.18, 0.04], 0.11, drake, 0.08, true);
      kedja(fig, [[0.5, 0.2, 0.04], [0.56, 0.4, 0.06], [0.42, 0.45, 0.1]], 0.055, drake);
      kon(fig, 0.36, 0.45, 0.11, 0.06, 0.16, drake, 6).rotation.z = Math.PI / 2;
      platta(fig, [[0.24, 0.24], [0.56, 0.62], [0.5, 0.26]], 0.03, 0x7d9a55, 0, 0, -0.05);
      kedja(fig, [[0.16, 0.18, 0.06], [-0.14, 0.14, 0.14], [-0.3, 0.22, 0.14]], 0.04, drake, 0.025);
      const h = hast(fig, -0.34, 0.1, 0xe8e0cc, 0.38);
      ror(h, [0.12, 0.38, 0], [0.12, 0.66, 0], 0.085, GULD, 0.1, true);
      klot(h, 0.12, 0.77, 0, 0.085, GULD);
      kon(h, 0.12, 0.88, 0, 0.035, 0.17, ROTT, 6);
      for (const z of [-0.12, 0.12]) kedja(h, [[0.12, 0.4, z], [0.26, 0.32, z], [0.24, 0.16, z]], 0.035, GULD);
      kedja(h, [[0.12, 0.62, 0.08], [0.0, 0.76, 0.12], [-0.02, 0.96, 0.12]], 0.03, GULD);
      ror(h, [-0.02, 0.96, 0.12], [0.26, 1.04, 0.12], 0.018, MARMOR);
    },
    // Gustav III: kunglig staty med utsträckt hand, mantel och roder på en hög sockel
    'king-statue'(fig) {
      sockel(fig, 0.56, 0.44, 0.1, STEN);
      stenDel(fig, stolpe(0.17, 0.2, 0.36, 12), 0xb59c8a, 0, 0.28, 0);
      stenDel(fig, stolpe(0.21, 0.21, 0.05, 12), STEN, 0, 0.485, 0);
      const f = BRONS;
      for (const x of [-0.06, 0.08]) ror(fig, [x, 0.51, x > 0 ? 0.05 : 0], [x * 0.6, 0.86, 0], 0.045, f);
      ror(fig, [0, 0.84, 0], [0, 1.12, 0], 0.085, f, 0.11, true);
      platta(fig, [[-0.1, 1.1], [0.1, 1.1], [0.24, 0.56], [-0.24, 0.56]], 0.05, f, 0, 0, -0.1);
      klot(fig, 0, 1.25, 0, 0.085, f);
      kedja(fig, [[0.1, 1.08, 0], [0.26, 0.98, 0.08], [0.4, 1.04, 0.14]], 0.033, f);
      kedja(fig, [[-0.1, 1.08, 0], [-0.22, 0.92, 0.04], [-0.26, 0.86, 0.08]], 0.033, f);
      ror(fig, [-0.26, 0.9, 0.08], [-0.3, 0.52, 0.12], 0.022, f);
    },
    // Poseidon i Göteborg: stor man med fisk i ena handen och snäcka i den andra, över en fontänskål
    poseidon(fig) {
      stenDel(fig, stolpe(0.52, 0.34, 0.14, 18), STEN, 0, 0.14, 0);
      stenDel(fig, stolpe(0.26, 0.3, 0.07, 14), STEN, 0, 0.035, 0);
      stenDel(fig, stolpe(0.47, 0.47, 0.02, 18), 0x4d86a8, 0, 0.215, 0, false);
      stenDel(fig, stolpe(0.12, 0.15, 0.16, 10), SOCKEL, 0, 0.29, 0);
      const f = 0x4f7a66;
      for (const x of [-0.11, 0.11]) ror(fig, [x * 1.3, 0.37, 0], [x * 0.6, 0.76, 0], 0.052, f, 0.07);
      ror(fig, [0, 0.74, 0], [0, 1.08, 0], 0.09, f, 0.15, true);
      klot(fig, 0, 1.23, 0, 0.09, f);
      kon(fig, 0, 1.14, 0.07, 0.07, 0.14, f, 7, false).rotation.x = Math.PI;
      kedja(fig, [[-0.14, 1.04, 0], [-0.3, 0.9, 0.04], [-0.38, 1.08, 0.08]], 0.045, f);
      klot(fig, -0.4, 1.2, 0.08, 0.11, 0x8fb39a).scale.set(0.8, 1.2, 0.5);
      platta(fig, [[-0.5, 1.28], [-0.4, 1.16], [-0.3, 1.28]], 0.03, 0x8fb39a, 0, 0.03, 0.08);
      kedja(fig, [[0.14, 1.04, 0], [0.32, 0.92, 0.05], [0.4, 1.04, 0.08]], 0.045, f);
      klot(fig, 0.42, 1.1, 0.08, 0.1, 0x8fb39a).scale.set(0.65, 1.6, 0.6);
      platta(fig, [[0, 0], [-0.1, 0.13], [0.1, 0.13]], 0.04, 0x8fb39a, 0.42, 1.22, 0.08);
    },
    // Bältespännarna: två män bröst mot bröst, hopspända vid midjan
    wrestlers(fig) {
      stenDel(fig, stolpe(0.38, 0.42, 0.22, 14), STEN, 0, 0.11, 0);
      const f = 0x6a5a38;
      for (const s of [-1, 1]) {
        ror(fig, [s * 0.32, 0.22, -s * 0.07], [s * 0.12, 0.66, 0], 0.052, f, 0.07);
        kedja(fig, [[s * 0.12, 0.22, s * 0.08], [s * 0.19, 0.46, s * 0.05], [s * 0.11, 0.66, 0]], 0.055, f);
        ror(fig, [s * 0.11, 0.65, 0], [s * 0.17, 1.02, 0], 0.085, f, 0.12, true);
        klot(fig, s * 0.14, 1.17, 0, 0.09, f);
        kedja(fig, [[s * 0.18, 0.98, s * 0.1], [s * 0.02, 0.82, s * 0.18], [-s * 0.12, 0.72, s * 0.09]], 0.04, f);
      }
      ring(fig, 0, 0.68, 0, 0.17, 0.035, GULD).rotation.x = Math.PI / 2;
    },
    // Den lilla sjöjungfrun: sitter på en sten med fiskstjärten åt sidan
    'little-mermaid'(fig) {
      const f = 0x66805f;
      stenDel(fig, new THREE.DodecahedronGeometry(0.34), 0x8d8a82, 0, 0.3, 0).scale.set(1.3, 0.85, 1);
      stenDel(fig, new THREE.DodecahedronGeometry(0.17), 0x77746c, 0.34, 0.11, 0.18);
      kedja(fig, [[-0.08, 0.6, 0], [0.16, 0.66, 0.14], [0.27, 0.52, 0.2]], 0.09, f, 0.07);
      kedja(fig, [[0.27, 0.52, 0.2], [0.4, 0.42, 0.22], [0.5, 0.4, 0.2]], 0.052, f, 0.035);
      platta(fig, [[0, 0], [0.15, 0.17], [0.08, 0], [0.17, -0.12]], 0.04, f, 0.48, 0.42, 0.2);
      ror(fig, [-0.08, 0.6, 0], [-0.15, 0.96, 0], 0.09, f, 0.085, true);
      klot(fig, -0.12, 1.11, 0.03, 0.105, f);
      klot(fig, -0.18, 1.14, -0.03, 0.1, 0x4d6348);
      kedja(fig, [[-0.21, 1.1, -0.04], [-0.27, 0.9, -0.05]], 0.05, 0x4d6348, 0.03);
      ror(fig, [-0.23, 0.93, 0.05], [-0.3, 0.54, 0.14], 0.032, f);
      kedja(fig, [[-0.06, 0.93, 0.07], [0.0, 0.74, 0.16], [0.1, 0.68, 0.22]], 0.032, f);
    },
    // Jason med det gyllene skinnet: hjälm, spjut och skinnet över armen
    jason(fig) {
      sockel(fig, 0.56, 0.42, 0.16);
      ror(fig, [-0.09, 0.16, 0], [-0.07, 0.68, 0], 0.052, MARMOR, 0.07);
      kedja(fig, [[0.14, 0.16, 0.08], [0.1, 0.42, 0.05], [0.06, 0.68, 0]], 0.055, MARMOR);
      ror(fig, [0, 0.66, 0], [0, 1.03, 0], 0.085, MARMOR, 0.13, true);
      klot(fig, 0, 1.18, 0, 0.095, MARMOR);
      stenDel(fig, halvklot(0.11), SKUGGA, 0, 1.2, 0);
      ring(fig, 0, 1.25, -0.01, 0.11, 0.028, ROTT, Math.PI).rotation.y = Math.PI / 2;
      kedja(fig, [[-0.13, 1.0, 0], [-0.3, 0.88, 0], [-0.36, 1.06, 0.04]], 0.04, MARMOR);
      ror(fig, [-0.37, 0.16, 0.04], [-0.37, 1.4, 0.04], 0.018, MORKT);
      kedja(fig, [[0.13, 1.0, 0], [0.22, 0.8, 0.06], [0.38, 0.78, 0.12]], 0.042, MARMOR);
      platta(fig, [[0.24, 0.8], [0.44, 0.82], [0.5, 0.5], [0.42, 0.34], [0.39, 0.5], [0.3, 0.3], [0.24, 0.48]], 0.07, GULD, 0, 0, 0.12);
    },
    // Útlaginn (Den fredlöse): man som går framåtlutad och bär en kropp på ryggen
    outlaw(fig) {
      sockel(fig, 0.8, 0.5, 0.14, 0x6f665a);
      const f = MORKBRONS;
      kedja(fig, [[0.26, 0.14, 0.05], [0.18, 0.38, 0.05], [0, 0.6, 0]], 0.065, f);
      kedja(fig, [[-0.3, 0.14, -0.05], [-0.16, 0.36, -0.05], [0, 0.6, 0]], 0.065, f);
      ror(fig, [0, 0.58, 0], [0.18, 0.94, 0], 0.11, f, 0.14, true);
      klot(fig, 0.3, 1.04, 0.02, 0.1, f);
      kedja(fig, [[-0.02, 1.2, -0.02], [-0.15, 0.98, -0.02], [-0.2, 0.72, -0.02], [-0.32, 0.45, -0.02]], 0.08, 0x6a5a3c, 0.055);
      klot(fig, 0.08, 1.27, -0.02, 0.085, 0x6a5a3c);
      kedja(fig, [[0.16, 0.9, 0.12], [-0.06, 0.66, 0.14], [-0.2, 0.72, 0.08]], 0.042, f);
      kedja(fig, [[0.22, 0.88, 0.14], [0.36, 0.66, 0.16], [0.4, 0.5, 0.16]], 0.042, f);
      ror(fig, [0.46, 0.14, 0.18], [0.36, 0.66, 0.16], 0.016, SVART);
    },
    // Solvagnen: häst framför en stor gyllene solskiva, på sex hjul
    'sun-chariot'(fig) {
      const f = 0x6b5a32;
      for (const x of [-0.42, -0.06, 0.4]) {
        for (const z of [-0.17, 0.17]) ring(fig, x, 0.11, z, 0.09, 0.022, f);
        ror(fig, [x, 0.11, -0.17], [x, 0.11, 0.17], 0.015, f);
      }
      ror(fig, [-0.42, 0.13, 0], [0.4, 0.13, 0], 0.025, f);
      stenDel(fig, stolpe(0.3, 0.3, 0.06, 24), GULD, -0.25, 0.51, 0).rotation.x = Math.PI / 2;
      for (const r of [0.22, 0.12]) ring(fig, -0.25, 0.51, 0.035, r, 0.016, 0x9a6a20);
      ror(fig, [-0.25, 0.13, 0], [-0.25, 0.22, 0], 0.03, f);
      for (const x of [0.14, 0.42]) for (const z of [-0.06, 0.06]) ror(fig, [x, 0.13, z], [x - 0.02, 0.42, z], 0.022, f);
      ror(fig, [0.1, 0.44, 0], [0.4, 0.46, 0], 0.07, f, 0.07, true);
      kedja(fig, [[0.39, 0.48, 0], [0.48, 0.72, 0], [0.6, 0.66, 0]], 0.048, f, 0.038);
      for (const z of [-0.04, 0.04]) kon(fig, 0.47, 0.82, z, 0.022, 0.1, f, 5, false);
    },
    // Gundestrupkitteln: bred silverkittel med reliefplattor runt om
    'gundestrup-cauldron'(fig) {
      const silver = 0xc3c6c4, morkt = 0x8b908e;
      stenDel(fig, stolpe(0.26, 0.3, 0.08, 16), SOCKEL, 0, 0.04, 0);
      stenDel(fig, halvklot(0.46), morkt, 0, 0.45, 0, false).rotation.x = Math.PI;
      stenDel(fig, new THREE.CylinderGeometry(0.5, 0.47, 0.38, 24, 1, true), silver, 0, 0.64, 0).material.side = THREE.DoubleSide;
      ring(fig, 0, 0.84, 0, 0.5, 0.032, silver).rotation.x = Math.PI / 2;
      ring(fig, 0, 0.45, 0, 0.47, 0.022, silver).rotation.x = Math.PI / 2;
      for (let i = 0; i < 7; i++) {
        const v = i / 7 * Math.PI * 2, plats = r => [Math.sin(v) * r, Math.cos(v) * r];
        const [x, z] = plats(0.485), [hx, hz] = plats(0.5);
        stenDel(fig, lada(0.3, 0.29, 0.03), morkt, x, 0.645, z).rotation.y = v;
        klot(fig, hx, 0.69, hz, 0.065, GULD);
        stenDel(fig, lada(0.14, 0.09, 0.03), silver, plats(0.51)[0], 0.56, plats(0.51)[1], false).rotation.y = v;
      }
    },
  };
}
