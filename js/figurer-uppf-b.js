// Provläget 3D-figurer (#4695): fler uppfinningar och teknik. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0,
// bredden ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function uppfinningarB({ stenDel, lada, stolpe, halvklot }) {
  const TRA = 0x6e4a26, MORKT = 0x3b2813, SVART = 0x26221d, MASSING = 0xd6a844, VITT = 0xf6f3ea, STEN = 0xcfc4ac, JARN = 0x7d7a74, ROTT = 0xb23b2a,
    LERA = 0xb5653b, BRONS = 0x9a7a38, VATTEN = 0x3f86a8, BLATT = 0x2457a8, SAND = 0xb7a380;
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 8), farg, 0, 0, 0, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const sockel = (fig, b = 0.8, d = 0.45, farg = 0x8d8478) => stenDel(fig, lada(b, 0.07, d), farg, 0, 0.035, 0);
  /** En platt form i x–y-planet med tjocklek d, centrerad i z. */
  const skiva = (fig, punkter, d, farg, z = 0) => {
    const form = new THREE.Shape(punkter.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(form, { depth: d, bevelEnabled: false });
    geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, 0, 0, z);
  };
  const svarv = (fig, profil, farg, y = 0, n = 18) =>
    stenDel(fig, new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), n), farg, 0, y, 0, false);
  const ring = (fig, r, t, farg, x, y, z, liggande = false, bage = Math.PI * 2) => {
    const m = stenDel(fig, new THREE.TorusGeometry(r, t, 5, 24, bage), farg, x, y, z, false);
    if (liggande) m.rotation.x = Math.PI / 2;
    return m;
  };

  return {
    // Tamhästen: hästhuvud och hals i profil
    'horse-head'(fig) {
      sockel(fig, 0.75, 0.35);
      skiva(fig, [[-0.34, 0.07], [0.16, 0.07], [0.1, 0.45], [0.16, 0.74], [0.44, 0.6], [0.54, 0.72], [0.3, 1.06], [0.14, 1.13], [0.12, 1.34], [0.0, 1.14], [-0.18, 1.0], [-0.32, 0.6]], 0.2, 0x8a5a2e);
      skiva(fig, [[-0.34, 0.2], [-0.45, 0.62], [-0.3, 1.02], [0.04, 1.18], [-0.18, 0.95], [-0.29, 0.6]], 0.23, SVART);
      for (const z of [-0.11, 0.11]) stenDel(fig, lada(0.06, 0.05, 0.02), SVART, 0.19, 0.96, z, false);
    },
    // Lama och alpacka: ullig kropp, lång hals och raka öron
    llama(fig) {
      stenDel(fig, lada(0.62, 0.34, 0.34), 0xe8dcc0, -0.12, 0.52, 0);
      for (const x of [-0.36, 0.1]) for (const z of [-0.11, 0.11]) stenDel(fig, lada(0.08, 0.36, 0.08), 0xc9ad84, x, 0.18, z);
      ror(fig, [0.1, 0.55, 0], [0.28, 1.1, 0], 0.11, 0xe8dcc0, 0.09);
      stenDel(fig, lada(0.28, 0.17, 0.19), 0xe8dcc0, 0.35, 1.13, 0);
      stenDel(fig, lada(0.08, 0.09, 0.14), MORKT, 0.51, 1.1, 0);
      for (const z of [-0.07, 0.07]) stenDel(fig, new THREE.ConeGeometry(0.045, 0.2, 5), 0x8a6a42, 0.27, 1.29, z);
      stenDel(fig, lada(0.1, 0.16, 0.14), 0xe8dcc0, -0.46, 0.62, 0).rotation.z = 0.5;
    },
    // Qanaten: genomskuren mark med rad av schakthål och en svagt lutande vattentunnel
    'shaft-tunnel'(fig) {
      skiva(fig, [[-0.6, 0], [0.6, 0], [0.6, 0.5], [-0.6, 0.86]], 0.22, 0xc59a62);
      ror(fig, [-0.6, 0.27, 0.12], [0.6, 0.12, 0.12], 0.065, VATTEN);
      for (const x of [-0.42, -0.12, 0.18, 0.45]) {
        const topp = 0.68 - x * 0.3, botten = 0.195 - x * 0.125;
        stenDel(fig, lada(0.06, topp - botten, 0.02), SVART, x, (topp + botten) / 2, 0.115, false);
        ring(fig, 0.09, 0.04, SAND, x, topp, 0, true);
      }
    },
    // Bronsgjutning: två halvor av en gjutform med en yxas fördjupning
    'casting-mold'(fig) {
      sockel(fig, 1.1, 0.45);
      for (const s of [-1, 1]) {
        const g = new THREE.Group(); g.position.set(s * 0.27, 0.07, 0); g.rotation.y = -s * 0.35; fig.add(g);
        stenDel(g, lada(0.42, 0.85, 0.16), 0xa89070, 0, 0.425, 0);
        skiva(g, [[-0.14, 0.16], [0.14, 0.16], [0.07, 0.36], [0.06, 0.7], [-0.06, 0.7], [-0.07, 0.36]], 0.03, BRONS, 0.085);
        stenDel(g, lada(0.05, 0.16, 0.02), SVART, 0, 0.77, 0.085, false);
      }
    },
    // Wootzstål: smältdegel med lock och en vattrad klinga
    'crucible-blade'(fig) {
      sockel(fig, 1.0, 0.45);
      const d = new THREE.Group(); d.position.x = -0.22; fig.add(d);
      svarv(d, [[0, 0], [0.14, 0], [0.23, 0.18], [0.22, 0.44], [0.2, 0.48]], LERA, 0.07);
      stenDel(d, halvklot(0.21), 0x8a4a2c, 0, 0.55, 0);
      stenDel(d, stolpe(0.04, 0.05, 0.08, 8), 0x8a4a2c, 0, 0.78, 0);
      skiva(fig, [[0.2, 0.34], [0.32, 0.34], [0.38, 0.9], [0.48, 1.3], [0.24, 1.0]], 0.05, 0xc3cbd2);
      for (let i = 0; i < 5; i++) stenDel(fig, lada(0.1, 0.022, 0.06), 0x55524c, 0.29 + i * 0.012, 0.46 + i * 0.13, 0, false).rotation.z = i % 2 ? 0.4 : -0.4;
      stenDel(fig, lada(0.24, 0.06, 0.09), MASSING, 0.26, 0.32, 0);
      stenDel(fig, lada(0.07, 0.24, 0.07), MORKT, 0.26, 0.18, 0);
    },
    // Alfabetet: krukskärva med tre stora tecken (alef, bet, gimel, förenklade)
    'letter-shard'(fig) {
      sockel(fig, 0.9, 0.35);
      skiva(fig, [[-0.55, 0.14], [-0.2, 0.06], [0.45, 0.1], [0.58, 0.55], [0.4, 0.9], [0.05, 0.82], [-0.3, 0.95], [-0.52, 0.7]], 0.1, 0xd8a56a);
      const streck = (a, b) => ror(fig, [a[0], a[1], 0.065], [b[0], b[1], 0.065], 0.025, SVART);
      streck([-0.42, 0.52], [-0.16, 0.7]); streck([-0.42, 0.52], [-0.16, 0.36]); streck([-0.29, 0.75], [-0.29, 0.3]);
      streck([-0.04, 0.3], [-0.04, 0.7]); streck([-0.04, 0.7], [0.13, 0.61]); streck([0.13, 0.61], [-0.04, 0.5]);
      streck([0.24, 0.3], [0.33, 0.7]); streck([0.33, 0.7], [0.47, 0.54]);
    },
    // Khipu: ett huvudsnöre med hängande, knutna snören
    'knot-cords'(fig) {
      for (const x of [-0.56, 0.56]) stenDel(fig, stolpe(0.028, 0.035, 1.08, 6), TRA, x, 0.54, 0);
      ror(fig, [-0.58, 1.04, 0], [0.58, 1.04, 0], 0.04, 0xd8b98c);
      [[0.78, 0xd8b98c], [0.62, ROTT], [0.86, 0x8a5f32], [0.55, VITT], [0.72, BLATT], [0.66, 0xd8b98c]].forEach(([l, farg], i) => {
        const x = -0.42 + i * 0.168;
        ror(fig, [x, 1.04, 0], [x, 1.04 - l, 0], 0.018, farg);
        for (const t of i % 2 ? [0.45, 0.8] : [0.3, 0.62, 0.95]) stenDel(fig, new THREE.SphereGeometry(0.043, 8, 6), farg, x, 1.04 - l * t, 0, false);
      });
    },
    // Kalendern: hjul delat i tolv fält
    'calendar-wheel'(fig) {
      sockel(fig, 0.6, 0.3, STEN);
      for (let i = 0; i < 12; i++) {
        const geo = new THREE.CylinderGeometry(0.52, 0.52, 0.09, 3, 1, false, i * Math.PI / 6, Math.PI / 6);
        geo.rotateX(Math.PI / 2);
        stenDel(fig, geo, [0x2457a8, 0xf2e3b8, 0x3f86a8, 0xd9bd82][i % 4], 0, 0.62, 0, false);
      }
      for (let i = 0; i < 6; i++) stenDel(fig, lada(1.04, 0.018, 0.1), MORKT, 0, 0.62, 0, false).rotation.z = i * Math.PI / 6;
      ring(fig, 0.52, 0.035, MASSING, 0, 0.62, 0.04);
      stenDel(fig, new THREE.SphereGeometry(0.09, 10, 8), MASSING, 0, 0.62, 0.06, false);
    },
    // Vinframställningen: hög lerkruka och en druvklase
    'wine-jar'(fig) {
      sockel(fig, 1.0, 0.45);
      const k = new THREE.Group(); k.position.x = -0.17; fig.add(k);
      svarv(k, [[0, 0], [0.13, 0], [0.28, 0.35], [0.3, 0.65], [0.2, 0.9], [0.11, 1.0], [0.11, 1.1], [0.16, 1.17]], LERA, 0.07);
      for (const [x, y] of [[-0.11, 0.55], [0, 0.55], [0.11, 0.55], [-0.055, 0.45], [0.055, 0.45], [0, 0.35], [-0.055, 0.64], [0.055, 0.64], [0, 0.25]])
        stenDel(fig, new THREE.SphereGeometry(0.07, 9, 7), 0x6b2a6e, 0.34 + x, y - 0.08, 0.14, false);
      ror(fig, [0.34, 0.56, 0.14], [0.36, 0.72, 0.14], 0.018, MORKT);
      stenDel(fig, lada(0.2, 0.12, 0.03), 0x5f7a45, 0.43, 0.68, 0.14).rotation.z = 0.4;
    },
    // Akvedukten: två våningar valvbågar med ränna överst
    'arched-aqueduct'(fig) {
      const rad = (y, h, n, steg, r, ben) => {
        const b = n * steg / 2 + 0.03;
        const form = new THREE.Shape(); form.moveTo(-b, 0);
        for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * steg; form.lineTo(x - r, 0); form.lineTo(x - r, ben); form.absarc(x, ben, r, Math.PI, 0, true); form.lineTo(x + r, 0); }
        form.lineTo(b, 0); form.lineTo(b, h); form.lineTo(-b, h);
        const geo = new THREE.ExtrudeGeometry(form, { depth: 0.18, bevelEnabled: false, curveSegments: 8 }); geo.translate(0, 0, -0.09);
        stenDel(fig, geo, 0xd2ab78, 0, y, 0);
      };
      rad(0, 0.56, 3, 0.4, 0.14, 0.3);
      rad(0.56, 0.36, 5, 0.24, 0.08, 0.16);
      stenDel(fig, lada(1.3, 0.07, 0.24), STEN, 0, 0.955, 0);
    },
    // Vattenkvarnen: skovelhjul i en stenränna
    'water-mill-wheel'(fig) {
      for (const z of [-0.17, 0.17]) stenDel(fig, lada(1.25, 0.22, 0.07), STEN, 0, 0.11, z);
      stenDel(fig, lada(1.25, 0.08, 0.27), VATTEN, 0, 0.07, 0, false);
      for (const z of [-0.09, 0.09]) ring(fig, 0.45, 0.035, TRA, 0, 0.6, z);
      for (let i = 0; i < 4; i++) stenDel(fig, lada(0.9, 0.05, 0.05), MORKT, 0, 0.6, 0, false).rotation.z = i * Math.PI / 4;
      for (let i = 0; i < 10; i++) { const v = i * Math.PI / 5; stenDel(fig, lada(0.16, 0.05, 0.24), 0x8a5f32, Math.cos(v) * 0.48, 0.6 + Math.sin(v) * 0.48, 0).rotation.z = v; }
      ror(fig, [0, 0.6, -0.22], [0, 0.6, 0.22], 0.07, JARN);
    },
    // Porslinet: smäcker vit vas med blå ränder
    'porcelain-vase'(fig) {
      sockel(fig, 0.6, 0.6, TRA);
      const profil = [[0, 0], [0.17, 0], [0.2, 0.1], [0.34, 0.45], [0.3, 0.68], [0.1, 0.88], [0.085, 1.05], [0.17, 1.22]];
      svarv(fig, profil, VITT, 0.07, 22);
      for (const [y, r, t] of [[0.15, 0.225, 0.025], [0.4, 0.33, 0.05], [0.55, 0.325, 0.05], [0.87, 0.115, 0.022], [1.22, 0.17, 0.018]]) ring(fig, r, t, BLATT, 0, 0.07 + y, 0, true);
    },
    // Zhang Hengs seismoskop: bronsurna med drakhuvuden och paddor runt om
    'dragon-urn'(fig) {
      svarv(fig, [[0, 0.1], [0.2, 0.12], [0.34, 0.4], [0.33, 0.65], [0.22, 0.88], [0.1, 0.96]], BRONS);
      stenDel(fig, stolpe(0.2, 0.26, 0.12, 14), BRONS, 0, 0.06, 0);
      stenDel(fig, new THREE.SphereGeometry(0.09, 10, 8), MASSING, 0, 1.02, 0, false);
      for (let i = 0; i < 8; i++) {
        const g = new THREE.Group(); g.rotation.y = i * Math.PI / 4; fig.add(g);
        ror(g, [0, 0.68, 0.3], [0, 0.54, 0.47], 0.055, MASSING, 0.035);
        stenDel(g, new THREE.SphereGeometry(0.035, 7, 5), MORKT, 0, 0.5, 0.47, false);
        stenDel(g, lada(0.13, 0.09, 0.13), 0x6f7d4e, 0, 0.045, 0.48);
      }
    },
    // Lösa metalltyper: tre fyrkantiga stilar med upphöjda tecken
    'movable-type'(fig) {
      sockel(fig, 1.15, 0.5, TRA);
      [[-0.37, 0.52, 0.2], [0, 0.72, 0], [0.37, 0.6, -0.2]].forEach(([x, h, v], i) => {
        const g = new THREE.Group(); g.position.set(x, 0.07, 0); g.rotation.y = v; fig.add(g);
        stenDel(g, lada(0.3, h, 0.3), BRONS, 0, h / 2, 0);
        for (const [dx, dy, b, hh] of [[[0, 0.07, 0.2, 0.04], [0, -0.01, 0.04, 0.17], [0, -0.08, 0.18, 0.04]], [[-0.07, 0, 0.04, 0.2], [0.07, 0, 0.04, 0.2], [0, 0.03, 0.14, 0.04]], [[0, 0.08, 0.2, 0.04], [0, -0.08, 0.2, 0.04], [0.06, 0, 0.04, 0.16]]][i])
          stenDel(g, lada(b, hh, 0.04), SVART, dx, h - 0.17 + dy, 0.16, false);
      });
    },
    // Telegrafen: telegrafnyckel på träplatta
    'telegraph-key'(fig) {
      stenDel(fig, lada(1.2, 0.14, 0.5), TRA, 0, 0.07, 0);
      for (const z of [-0.13, 0.13]) stenDel(fig, lada(0.12, 0.3, 0.05), MASSING, -0.05, 0.29, z);
      ror(fig, [-0.05, 0.38, -0.17], [-0.05, 0.38, 0.17], 0.03, JARN);
      ror(fig, [-0.48, 0.34, 0], [0.4, 0.48, 0], 0.045, MASSING);
      stenDel(fig, stolpe(0.045, 0.045, 0.12, 8), JARN, 0.4, 0.55, 0);
      stenDel(fig, stolpe(0.15, 0.17, 0.11, 14), SVART, 0.4, 0.66, 0);
      stenDel(fig, stolpe(0.07, 0.08, 0.14, 10), MASSING, 0.3, 0.21, 0);
      for (const x of [-0.45, 0.52]) stenDel(fig, stolpe(0.06, 0.06, 0.16, 10), MASSING, x, 0.2, 0);
    },
    // Listers antiseptik: sprayflaska med slang och bälgboll
    'spray-bottle'(fig) {
      sockel(fig, 1.1, 0.4);
      svarv(fig, [[0, 0], [0.2, 0], [0.22, 0.45], [0.09, 0.6], [0.09, 0.68]], 0x9fc7b4, 0.07);
      stenDel(fig, stolpe(0.11, 0.11, 0.1, 12), MASSING, 0, 0.8, 0);
      ror(fig, [0, 0.82, 0], [0.34, 1.02, 0], 0.035, JARN, 0.018);
      for (const [x, y, r] of [[0.43, 1.07, 0.035], [0.53, 1.18, 0.05], [0.56, 0.99, 0.045]]) stenDel(fig, new THREE.SphereGeometry(r, 7, 5), VITT, x, y, 0, false);
      ror(fig, [0, 0.82, 0], [-0.33, 0.66, 0], 0.025, ROTT);
      ror(fig, [-0.33, 0.66, 0], [-0.4, 0.34, 0], 0.025, ROTT);
      stenDel(fig, new THREE.SphereGeometry(0.17, 12, 9), ROTT, -0.41, 0.24, 0, false);
    },
    // Radioaktiviteten: glödande provrör i ställ
    'glowing-tubes'(fig) {
      stenDel(fig, lada(1.0, 0.09, 0.3), TRA, 0, 0.045, 0);
      for (const x of [-0.46, 0.46]) stenDel(fig, lada(0.07, 0.56, 0.24), TRA, x, 0.36, 0);
      stenDel(fig, lada(0.99, 0.06, 0.07), TRA, 0, 0.62, -0.11);
      for (const [x, y] of [[-0.26, 0], [0, 0.1], [0.26, 0]]) {
        const lys = stenDel(fig, stolpe(0.09, 0.09, 0.62, 12), 0x8cf2c4, x, 0.5 + y, 0, false);
        lys.material.emissive.set(0x2fae7a);
        stenDel(fig, halvklot(0.09), 0x8cf2c4, x, 0.19 + y, 0, false).rotation.x = Math.PI;
        stenDel(fig, stolpe(0.092, 0.092, 0.24, 12), 0xdcebf0, x, 0.93 + y, 0, false);
        ring(fig, 0.095, 0.018, JARN, x, 1.05 + y, 0, true);
      }
    },
    // DNA: dubbelspiral med tvärpinnar
    'double-helix'(fig) {
      sockel(fig, 0.6, 0.6);
      const p = (i, fas) => { const v = i * Math.PI / 6 + fas; return [Math.cos(v) * 0.3, 0.14 + i * 0.063, Math.sin(v) * 0.3]; };
      for (let i = 0; i < 19; i++) {
        if (i < 18) { ror(fig, p(i, 0), p(i + 1, 0), 0.05, BLATT); ror(fig, p(i, Math.PI), p(i + 1, Math.PI), 0.05, ROTT); }
        if (i % 2) ror(fig, p(i, 0), p(i, Math.PI), 0.022, VITT);
      }
    },
    // Kärnklyvningen: en kärna av kulor som delas i två, med en neutron emellan
    'split-nucleus'(fig) {
      sockel(fig, 0.5, 0.3);
      ror(fig, [0, 0.07, 0], [0, 0.34, 0], 0.025, JARN);
      for (const s of [-1, 1]) {
        const g = new THREE.Group(); g.position.set(s * 0.34, 0.72, 0); g.rotation.z = -s * 0.25; fig.add(g);
        [[0, 0, 0.06], [0, 0.15, 0], [0, -0.15, 0], [-s * 0.02, 0.08, 0.12], [-s * 0.02, -0.08, 0.12], [s * 0.14, 0.05, 0], [s * 0.11, -0.12, 0.02], [s * 0.09, 0.16, 0.02]]
          .forEach(([x, y, z], i) => stenDel(g, new THREE.SphereGeometry(0.11, 9, 7), i % 2 ? ROTT : 0xd9a12f, x, y, z, false));
      }
      for (const [x, y] of [[0, 0.72], [-0.07, 1.16], [0.09, 0.4]]) stenDel(fig, new THREE.SphereGeometry(0.055, 8, 6), VITT, x, y, 0, false);
    },
    // Fibertekniken: tjockt tvinnat rep i en ögla med knut
    'rope-loop'(fig) {
      const bana = [[-0.55, 0.08], [-0.2, 0.14], [0.14, 0.42], [0.36, 0.78], [0.2, 1.12], [-0.14, 1.14], [-0.34, 0.82], [-0.16, 0.44], [0.2, 0.14], [0.55, 0.08]];
      const kurva = new THREE.CatmullRomCurve3(bana.map(([x, y], i) => new THREE.Vector3(x, y, i < 5 ? -0.05 : 0.05)));
      stenDel(fig, new THREE.TubeGeometry(kurva, 60, 0.075, 8), 0xc9a262, 0, 0, 0, false);
      const tvinn = [];
      for (let i = 0; i <= 420; i++) {
        const t = i / 420, v = t * Math.PI * 36, mitt = kurva.getPointAt(t), rikt = kurva.getTangentAt(t);
        const a = new THREE.Vector3(0, 0, 1).cross(rikt).normalize(), b = rikt.clone().cross(a);
        tvinn.push(mitt.addScaledVector(a, Math.cos(v) * 0.072).addScaledVector(b, Math.sin(v) * 0.072));
      }
      stenDel(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tvinn), 420, 0.018, 4), 0x7a5526, 0, 0, 0, false);
      ring(fig, 0.11, 0.06, 0xb08848, 0.02, 0.29, 0);
    },
    // Harpunen: benspets med hullingar på ett skaft
    'barbed-harpoon'(fig) {
      sockel(fig, 0.6, 0.3);
      ror(fig, [0, 0.07, 0], [0, 0.45, 0], 0.045, TRA);
      skiva(fig, [[-0.06, 0.4], [0.06, 0.4], [0.07, 0.56], [0.25, 0.46], [0.08, 0.72], [0.08, 0.8], [0.27, 0.7], [0.08, 0.98], [0.07, 1.06], [0.24, 0.98], [0.06, 1.2], [0, 1.38], [-0.08, 1.12], [-0.08, 0.6]], 0.08, 0xefe4c8);
      for (const y of [0.4, 0.46]) ring(fig, 0.065, 0.022, MORKT, 0, y, 0, true);
    },
    // Indigofärgningen: blå randig tygbit på en stång
    'indigo-cloth'(fig) {
      for (const x of [-0.56, 0.56]) stenDel(fig, stolpe(0.03, 0.04, 1.1, 8), TRA, x, 0.55, 0);
      ror(fig, [-0.6, 1.08, 0], [0.6, 1.08, 0], 0.04, TRA);
      stenDel(fig, lada(0.86, 0.84, 0.035), 0x2b4f8f, 0, 0.66, 0);
      for (const x of [-0.27, -0.09, 0.2]) stenDel(fig, lada(0.07, 0.845, 0.045), 0x10204a, x, 0.66, 0, false);
      for (const x of [0.02, 0.31]) stenDel(fig, lada(0.035, 0.845, 0.045), 0xbcd0e8, x, 0.66, 0, false);
      for (let i = 0; i < 12; i++) stenDel(fig, lada(0.022, 0.09, 0.02), 0x2b4f8f, -0.4 + i * 0.073, 0.195, 0, false);
    },
    // Ölbryggningen: träkar fullt med skum
    'foaming-vat'(fig) {
      stenDel(fig, stolpe(0.45, 0.37, 0.68, 16), TRA, 0, 0.34, 0);
      for (const [y, r] of [[0.14, 0.39], [0.52, 0.435]]) ring(fig, r, 0.025, SVART, 0, y, 0, true);
      stenDel(fig, stolpe(0.43, 0.43, 0.04, 16), 0xd99a2b, 0, 0.69, 0, false);
      for (const [x, y, z, r] of [[0, 0.76, 0, 0.23], [-0.25, 0.72, 0.08, 0.16], [0.24, 0.73, -0.06, 0.18], [0.12, 0.72, 0.23, 0.14], [-0.1, 0.74, -0.22, 0.15], [0.05, 0.96, 0.02, 0.13], [0.4, 0.62, 0.18, 0.09], [0.43, 0.46, 0.2, 0.06]])
        stenDel(fig, new THREE.SphereGeometry(r, 10, 8), 0xfff6dc, x, y, z, false);
    },
    // Saltutvinningen: hög av vita saltblock
    'salt-cubes'(fig) {
      stenDel(fig, stolpe(0.62, 0.66, 0.05, 10), 0x6f665a, 0, 0.025, 0);
      [[-0.32, 0.2, 0.08, 0.3, 0.2], [0.03, 0.21, 0.13, 0.32, -0.15], [0.36, 0.19, 0, 0.28, 0.4], [-0.15, 0.2, -0.22, 0.3, -0.3], [0.2, 0.2, -0.22, 0.3, 0.1],
        [-0.17, 0.49, 0, 0.27, 0.5], [0.17, 0.5, -0.02, 0.29, 0.15], [0.02, 0.76, -0.02, 0.24, -0.4]].forEach(([x, y, z, s, v], i) =>
        { stenDel(fig, lada(s, s, s), i % 3 ? 0xf8f6f1 : 0xe6e1ea, x, y, z).rotation.y = v; });
    },
    // Stridsvagnen: låg korg på två ekerhjul med tistel
    'spoked-chariot'(fig) {
      for (const z of [-0.3, 0.3]) {
        ring(fig, 0.36, 0.045, TRA, -0.15, 0.4, z);
        for (let i = 0; i < 4; i++) stenDel(fig, lada(0.7, 0.035, 0.035), MORKT, -0.15, 0.4, z, false).rotation.z = i * Math.PI / 4;
      }
      ror(fig, [-0.15, 0.4, -0.36], [-0.15, 0.4, 0.36], 0.035, MORKT);
      stenDel(fig, lada(0.46, 0.06, 0.44), TRA, -0.15, 0.46, 0);
      for (const z of [-0.21, 0.21]) stenDel(fig, lada(0.46, 0.2, 0.035), 0x8a5f32, -0.15, 0.58, z);
      stenDel(fig, lada(0.04, 0.34, 0.44), ROTT, 0.08, 0.66, 0);
      ror(fig, [0, 0.45, 0], [0.62, 0.55, 0], 0.028, TRA);
      ror(fig, [0.62, 0.55, -0.25], [0.62, 0.55, 0.25], 0.028, TRA);
    },
    // Vägbygget: plankväg som smalnar av bakåt
    'plank-road'(fig) {
      stenDel(fig, lada(1.1, 0.06, 1.15), 0x5f7a45, 0, 0.03, 0);
      for (let i = 0; i < 7; i++) {
        const t = i / 6, z = 0.48 - i * 0.16;
        stenDel(fig, lada(0.95 - t * 0.55, 0.07, 0.125), i % 2 ? 0x9a6f3e : 0xb58a52, 0, 0.13 + t * 0.42, z);
        if (i % 2 === 0) for (const s of [-1, 1]) stenDel(fig, stolpe(0.02, 0.025, 0.08 + t * 0.42, 6), MORKT, s * (0.42 - t * 0.25), 0.08 + t * 0.21, z, false);
      }
    },
    // Dholaviras vattenmagasin: trappad bassäng, öppen framåt så att trappstegen syns
    'stepped-reservoir'(fig) {
      stenDel(fig, lada(1.1, 0.08, 0.9), 0xa88a62, 0, 0.04, 0);
      stenDel(fig, lada(0.55, 0.05, 0.45), VATTEN, 0, 0.105, 0.05, false);
      for (let i = 0; i < 3; i++) {
        const y = 0.08 + (i + 1) * 0.065, h = (i + 1) * 0.13, b = 0.34 + i * 0.1;
        for (const s of [-1, 1]) stenDel(fig, lada(0.1, h, 0.9), i % 2 ? SAND : STEN, s * b, y, 0);
        stenDel(fig, lada(b * 2 - 0.1, h, 0.09), i % 2 ? SAND : STEN, 0, y, -0.2 - i * 0.1);
        stenDel(fig, lada(b * 2 - 0.1, (3 - i) * 0.04, 0.08), STEN, 0, 0.08 + (3 - i) * 0.02, 0.3 + i * 0.07);
      }
    },
    // Mohenjo-daro: rund tegelbrunn bredvid en täckt avloppsränna
    'well-and-drain'(fig) {
      stenDel(fig, lada(1.15, 0.06, 0.8), SAND, 0, 0.03, 0);
      const brunn = svarv(fig, [[0.27, 0], [0.27, 0.48], [0.17, 0.48], [0.17, 0.1]], LERA, 0.06);
      brunn.position.x = -0.26; brunn.material.side = THREE.DoubleSide;
      stenDel(fig, stolpe(0.17, 0.17, 0.02, 18), VATTEN, -0.26, 0.45, 0, false);
      for (const y of [0.18, 0.3, 0.42]) ring(fig, 0.273, 0.009, MORKT, -0.26, y, 0, true);
      ring(fig, 0.22, 0.05, 0x8a4a2c, -0.26, 0.54, 0, true);
      for (const x of [0.17, 0.43]) stenDel(fig, lada(0.07, 0.2, 0.8), LERA, x, 0.16, 0);
      stenDel(fig, lada(0.19, 0.03, 0.8), VATTEN, 0.3, 0.085, 0, false);
      for (const z of [-0.27, -0.07]) stenDel(fig, lada(0.38, 0.06, 0.18), STEN, 0.3, 0.29, z);
    },
  };
}
