// Provläget 3D-figurer (#4695): figurer för händelser som saknade en. Samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1. Mycket förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function restSaknade({ stenDel, lada, stolpe, halvklot }) {
  const STEN = 0xcfc4ac, GRA = 0x9b978c, SOCKEL = 0x8d8478, SAND = 0xd9bd82, TEGEL = 0xa9603f, VITT = 0xf6f3ea;
  const TRA = 0x6e4a26, MORKT = 0x3b2813, GULD = 0xe6b73c, BLA = 0x2457a8, ROTT = 0xa8382a, GRONT = 0x6d8850, VATTEN = 0x2f7fb8;
  const SVART = 0x26242a, STAL = 0xc3cbd2;
  const v3 = p => new THREE.Vector3(...p);
  const bas = (fig, b = 1, d = 0.6, farg = SOCKEL, h = 0.06) => stenDel(fig, lada(b, h, d), farg, 0, h / 2, 0);
  const box = (fig, b, h, d, farg, x, y, z, kant = true) => stenDel(fig, lada(b, h, d), farg, x, y, z, kant);
  const cyl = (fig, rt, rb, h, farg, x, y, z, n = 12, kant = true) => stenDel(fig, stolpe(rt, rb, h, n), farg, x, y, z, kant);
  const kon = (fig, r, h, farg, x, y, z, n = 8, kant = true) => stenDel(fig, new THREE.ConeGeometry(r, h, n), farg, x, y, z, kant);
  const kupol = (fig, r, farg, x, y, z, hojd = 1) => { const m = stenDel(fig, halvklot(r), farg, x, y, z, false); m.scale.y = hojd; return m; };
  const ring = (fig, r, tjock, farg, x, y, z) => stenDel(fig, new THREE.TorusGeometry(r, tjock, 6, 28), farg, x, y, z, false);
  /** En profil [radie, höjd] svarvad runt y-axeln. */
  const svarv = (fig, profil, farg, x = 0, y = 0, z = 0, n = 16) => stenDel(fig, new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), n), farg, x, y, z, false);
  const ror = (fig, a, b, r, farg) => {
    const fran = v3(a), d = v3(b).sub(fran);
    const m = cyl(fig, r, r, d.length(), farg, 0, 0, 0, 6, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const bage = (fig, punkter, r, farg, n = 32) => stenDel(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter.map(v3)), n, r, 6), farg, 0, 0, 0, false);
  /** En platt form i x–y-planet med djupet d, centrerad i z. */
  const platt = (fig, punkter, d, farg, x = 0, y = 0, z = 0, kant = true) => {
    const s = new THREE.Shape(); punkter.forEach(([px, py], i) => s[i ? 'lineTo' : 'moveTo'](px, py));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, x, y, z, kant);
  };
  /** En mörk valvöppning på en fasad. */
  const port = (fig, b, h, farg, x, y, z) => {
    const s = new THREE.Shape(), r = b / 2;
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI); s.lineTo(-r, 0);
    return stenDel(fig, new THREE.ShapeGeometry(s, 6), farg, x, y, z, false);
  };
  const grupp = (fig, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); fig.add(g); return g; };
  /** Hjul med axeln längs z: däck, några ekrar och nav. */
  const hjul = (fig, r, x, y, z, farg = SVART, tjock = r * 0.11, ekrar = 4, eker = STAL) => {
    ring(fig, r, tjock, farg, x, y, z);
    for (let i = 0; i < ekrar; i++) { const a = i / ekrar * Math.PI, dx = Math.cos(a) * r, dy = Math.sin(a) * r; ror(fig, [x - dx, y - dy, z], [x + dx, y + dy, z], 0.007, eker); }
    cyl(fig, r * 0.14, r * 0.14, tjock * 2.4, eker, x, y, z, 8, false).rotation.x = Math.PI / 2;
  };

  return {
    // Tidig tv: träskåp med rundad bildskärm, rattar och antenn
    'crt-television'(fig) {
      for (const x of [-0.34, 0.34]) for (const z of [-0.18, 0.18]) cyl(fig, 0.03, 0.018, 0.14, MORKT, x, 0.07, z, 8, false);
      box(fig, 0.92, 0.64, 0.5, TRA, 0, 0.46, 0);
      box(fig, 0.6, 0.5, 0.03, SVART, -0.11, 0.47, 0.255);
      const skarm = stenDel(fig, new THREE.SphereGeometry(0.24, 16, 10), 0x9fb8b4, -0.11, 0.47, 0.255, false); skarm.scale.set(1.12, 0.9, 0.22);
      for (const y of [0.64, 0.51]) cyl(fig, 0.045, 0.045, 0.04, GULD, 0.33, y, 0.265, 12).rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) box(fig, 0.18, 0.018, 0.012, MORKT, 0.33, 0.24 + i * 0.045, 0.255, false);
      kupol(fig, 0.07, SVART, 0, 0.78, 0);
      for (const s of [-1, 1]) ror(fig, [0, 0.82, 0], [s * 0.3, 1.12, 0], 0.008, STAL);
    },
    // Glasögon: två runda linser i en båge med skalmar
    spectacles(fig) {
      bas(fig, 0.7, 0.45);
      box(fig, 0.12, 0.2, 0.12, TRA, 0, 0.16, 0);
      for (const s of [-1, 1]) {
        ring(fig, 0.21, 0.028, GULD, s * 0.27, 0.45, 0.1);
        stenDel(fig, new THREE.CircleGeometry(0.2, 24), 0xbfe0e8, s * 0.27, 0.45, 0.1, false).material.side = THREE.DoubleSide;
        bage(fig, [[s * 0.48, 0.47, 0.1], [s * 0.52, 0.48, -0.15], [s * 0.5, 0.45, -0.38], [s * 0.48, 0.32, -0.46]], 0.016, GULD, 16);
      }
      bage(fig, [[-0.08, 0.49, 0.1], [0, 0.57, 0.1], [0.08, 0.49, 0.1]], 0.022, GULD, 12);
    },
    // Tidig cykel: stort framhjul och litet bakhjul (höghjuling)
    'early-bicycle'(fig) {
      hjul(fig, 0.4, 0.17, 0.43, 0, SVART, 0.028, 8);
      hjul(fig, 0.14, -0.4, 0.165, 0, SVART, 0.024, 3);
      bage(fig, [[0.15, 0.92, 0], [-0.08, 0.84, 0], [-0.27, 0.6, 0], [-0.39, 0.34, 0]], 0.024, SVART, 20);
      for (const z of [-0.055, 0.055]) { ror(fig, [-0.4, 0.165, z], [-0.38, 0.36, z * 0.4], 0.012, SVART); ror(fig, [0.17, 0.43, z], [0.17, 0.83, z], 0.016, SVART); }
      ror(fig, [0.17, 0.81, 0], [0.15, 0.99, 0], 0.022, SVART);
      ror(fig, [0.14, 0.99, -0.17], [0.14, 0.99, 0.17], 0.016, TRA);
      box(fig, 0.14, 0.045, 0.08, TRA, -0.04, 0.9, 0);
      for (const s of [-1, 1]) { ror(fig, [0.17, 0.43, s * 0.06], [0.17 + s * 0.11, 0.43, s * 0.09], 0.012, STAL); box(fig, 0.08, 0.025, 0.06, SVART, 0.17 + s * 0.11, 0.43, s * 0.11, false); }
    },
    // Hjulångare: skrov med stort skovelhjul på sidan och hög skorsten
    'paddle-steamer'(fig) {
      box(fig, 1.3, 0.04, 0.55, VATTEN, 0, 0.02, 0, false);
      platt(fig, [[-0.5, 0], [0.44, 0], [0.6, 0.18], [-0.55, 0.18]], 0.26, TRA, 0, 0.05, 0);
      box(fig, 0.42, 0.11, 0.2, VITT, -0.22, 0.285, 0);
      cyl(fig, 0.055, 0.06, 0.45, SVART, 0.16, 0.45, -0.02, 12);
      cyl(fig, 0.065, 0.065, 0.04, ROTT, 0.16, 0.65, -0.02, 12);
      for (const [x, s] of [[0.2, 0], [0.27, 0.06], [0.38, 0.11]]) stenDel(fig, new THREE.SphereGeometry(0.045 + s * 0.4, 8, 6), 0xbdbbb4, x, 0.74 + s, -0.02, false);
      for (const x of [-0.42, 0.42]) cyl(fig, 0.01, 0.012, 0.6, MORKT, x, 0.52, 0, 6, false);
      const g = grupp(fig, 0, 0.23, 0.17);
      hjul(g, 0.19, 0, 0, 0, MORKT, 0.015, 6, MORKT);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(g, 0.075, 0.03, 0.07, ROTT, Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0).rotation.z = a; }
      platt(fig, Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * Math.PI) * 0.25, Math.sin(i / 8 * Math.PI) * 0.25]), 0.02, VITT, 0, 0.26, 0.225);
    },
    // Löpande band: band med bilkarosser i olika skeden och en arbetare
    'assembly-line'(fig) {
      bas(fig, 1.35, 0.6);
      box(fig, 1.3, 0.06, 0.24, SVART, 0, 0.21, 0);
      for (let i = 0; i < 9; i++) cyl(fig, 0.035, 0.035, 0.27, STAL, -0.6 + i * 0.15, 0.175, 0, 10).rotation.x = Math.PI / 2;
      for (const x of [-0.55, 0, 0.55]) box(fig, 0.04, 0.12, 0.2, GRA, x, 0.12, 0);
      [-0.42, 0.02, 0.46].forEach((x, i) => {
        box(fig, 0.3, 0.04, 0.16, SVART, x, 0.31, 0);
        for (const dx of [-0.11, 0.11]) for (const z of [-0.095, 0.095]) hjul(fig, 0.045, x + dx, 0.29, z, MORKT, 0.014, 2);
        if (i > 0) box(fig, 0.11, 0.08, 0.15, 0x2f4a3a, x + 0.08, 0.37, 0);
        if (i > 1) { platt(fig, [[-0.14, 0], [0.04, 0], [0.04, 0.17], [-0.12, 0.17]], 0.16, 0x2f4a3a, x, 0.33, 0); box(fig, 0.08, 0.07, 0.165, 0xbfe0e8, x - 0.05, 0.44, 0, false); }
      });
      box(fig, 0.11, 0.3, 0.09, BLA, -0.2, 0.21, -0.22);
      stenDel(fig, new THREE.SphereGeometry(0.043, 10, 8), 0x989590, -0.2, 0.41, -0.22, false);
      ror(fig, [-0.2, 0.33, -0.2], [-0.07, 0.36, -0.07], 0.02, BLA);
      for (const x of [-0.63, 0.63]) box(fig, 0.035, 0.7, 0.035, GRA, x, 0.41, -0.25);
      box(fig, 1.3, 0.05, 0.05, GRA, 0, 0.76, -0.25);
    },
    // Traktor: stora bakhjul, små framhjul, motorhuv, avgasrör och förarsäte
    'farm-tractor'(fig) {
      const rod = 0xb8382a;
      for (const z of [-0.23, 0.23]) { hjul(fig, 0.27, -0.25, 0.32, z, SVART, 0.055, 4, GULD); hjul(fig, 0.14, 0.34, 0.175, z * 0.8, SVART, 0.035, 3, GULD); }
      ror(fig, [-0.25, 0.32, -0.23], [-0.25, 0.32, 0.23], 0.03, SVART);
      ror(fig, [0.34, 0.175, -0.18], [0.34, 0.175, 0.18], 0.022, SVART);
      box(fig, 0.5, 0.2, 0.2, rod, 0.22, 0.38, 0);
      box(fig, 0.34, 0.14, 0.24, rod, -0.17, 0.34, 0);
      box(fig, 0.02, 0.16, 0.17, SVART, 0.48, 0.38, 0, false);
      cyl(fig, 0.02, 0.02, 0.3, SVART, 0.28, 0.63, 0.04, 8);
      for (const z of [-0.23, 0.23]) bage(fig, [[0.06, 0.45, z], [-0.1, 0.63, z], [-0.33, 0.65, z], [-0.55, 0.45, z]], 0.035, rod, 16);
      box(fig, 0.11, 0.04, 0.13, SVART, -0.34, 0.5, 0);
      box(fig, 0.035, 0.13, 0.13, SVART, -0.4, 0.57, 0);
      ror(fig, [-0.02, 0.4, 0], [-0.13, 0.64, 0], 0.012, SVART);
      ring(fig, 0.07, 0.012, SVART, -0.13, 0.64, 0).rotation.set(Math.PI / 2, 0.45, 0, 'YXZ');
    },
    // Symaskin: svart maskin med guldränder, handhjul och nål över ett träbord
    'sewing-machine'(fig) {
      box(fig, 1.05, 0.08, 0.45, TRA, 0, 0.3, 0);
      for (const x of [-0.45, 0.45]) for (const z of [-0.17, 0.17]) box(fig, 0.045, 0.26, 0.045, SVART, x, 0.13, z);
      box(fig, 0.75, 0.06, 0.2, SVART, 0, 0.37, 0);
      platt(fig, [[0.17, 0], [0.33, 0], [0.33, 0.3], [0.27, 0.39], [-0.22, 0.39], [-0.22, 0.4], [-0.36, 0.4], [-0.36, 0.17], [-0.22, 0.17], [-0.22, 0.25], [0.15, 0.25], [0.19, 0.18]], 0.13, SVART, 0, 0.4, 0);
      box(fig, 0.34, 0.025, 0.01, GULD, -0.02, 0.72, 0.07, false);
      const g = grupp(fig, 0.37, 0.69, 0); g.rotation.y = Math.PI / 2;
      hjul(g, 0.12, 0, 0, 0, SVART, 0.025, 3);
      ror(fig, [-0.3, 0.57, 0], [-0.3, 0.4, 0], 0.01, STAL);
      box(fig, 0.09, 0.012, 0.09, STAL, -0.3, 0.41, 0, false);
      cyl(fig, 0.035, 0.035, 0.09, ROTT, 0.04, 0.835, 0, 10);
      platt(fig, [[-0.52, 0], [-0.2, 0], [-0.24, 0.02], [-0.5, 0.02]], 0.3, 0xd8c8e0, 0, 0.34, 0.08);
    },
    // Kylskåp: vitt skåp med rundade hörn, frysfack överst och handtag
    refrigerator(fig) {
      bas(fig, 0.75, 0.55);
      for (const x of [-0.22, 0.22]) for (const z of [-0.14, 0.14]) cyl(fig, 0.03, 0.025, 0.08, SVART, x, 0.1, z, 8, false);
      platt(fig, [[-0.3, 0], [0.3, 0], [0.3, 1.02], [0.27, 1.09], [0.2, 1.12], [-0.2, 1.12], [-0.27, 1.09], [-0.3, 1.02]], 0.42, VITT, 0, 0.14, 0);
      box(fig, 0.54, 0.68, 0.035, 0xeceae2, 0, 0.53, 0.22);
      box(fig, 0.54, 0.28, 0.035, 0xeceae2, 0, 1.04, 0.22);
      for (const [y, h] of [[0.68, 0.22], [1.0, 0.14]]) box(fig, 0.03, h, 0.035, STAL, 0.2, y, 0.255);
      box(fig, 0.13, 0.035, 0.01, GULD, -0.08, 0.8, 0.242, false);
    },
    // Hemdator: skärm på en låda med tangentbord framför
    'home-computer'(fig) {
      const beige = 0xd9cfb4;
      box(fig, 0.78, 0.14, 0.45, beige, 0, 0.07, -0.16);
      for (const x of [0.1, 0.27]) box(fig, 0.14, 0.022, 0.012, SVART, x, 0.08, 0.07, false);
      box(fig, 0.62, 0.5, 0.36, beige, 0, 0.39, -0.19);
      box(fig, 0.5, 0.37, 0.02, SVART, 0, 0.41, -0.005);
      for (let i = 0; i < 4; i++) box(fig, [0.3, 0.2, 0.36, 0.1][i], 0.028, 0.008, 0x6fe08a, -0.2 + [0.3, 0.2, 0.36, 0.1][i] / 2, 0.53 - i * 0.07, 0.009, false);
      box(fig, 0.82, 0.07, 0.27, beige, 0, 0.035, 0.27);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) box(fig, 0.052, 0.025, 0.05, 0x5a5348, -0.33 + i * 0.066, 0.082, 0.19 + r * 0.063, false);
      box(fig, 0.32, 0.025, 0.035, 0x5a5348, 0, 0.082, 0.378, false);
    },
    // Väderkvarn: avsmalnande torn med hätta och fyra vingar
    windmill(fig) {
      bas(fig, 0.85, 0.75, GRONT);
      cyl(fig, 0.2, 0.3, 0.72, STEN, 0, 0.42, 0, 10);
      kon(fig, 0.25, 0.24, TEGEL, 0, 0.9, 0, 10);
      port(fig, 0.13, 0.21, MORKT, 0, 0.06, 0.3);
      const g = grupp(fig, 0, 0.82, 0.32); g.rotation.z = 0.35;
      ror(fig, [0, 0.82, 0.16], [0, 0.82, 0.34], 0.035, MORKT);
      for (let k = 0; k < 4; k++) {
        const v = grupp(g); v.rotation.z = k * Math.PI / 2;
        ror(v, [0, 0, 0], [0, 0.56, 0], 0.016, MORKT);
        box(v, 0.13, 0.4, 0.015, VITT, 0.075, 0.34, 0);
        for (let i = 0; i < 4; i++) box(v, 0.14, 0.012, 0.022, TRA, 0.075, 0.19 + i * 0.1, 0, false);
      }
    },
    // Pantheon: låg kupol med öppning i toppen över en rund byggnad, med pelarportik och gavel
    'pantheon-rotunda'(fig) {
      const s = 0xc9ab85;
      bas(fig, 1.05, 1.1);
      cyl(fig, 0.44, 0.44, 0.4, s, 0, 0.26, -0.1, 24);
      cyl(fig, 0.46, 0.46, 0.035, STEN, 0, 0.47, -0.1, 24, false);
      for (const [r, y] of [[0.42, 0.49], [0.38, 0.52]]) cyl(fig, r - 0.02, r, 0.04, STEN, 0, y, -0.1, 24, false);
      kupol(fig, 0.36, GRA, 0, 0.53, -0.1, 0.72);
      cyl(fig, 0.075, 0.085, 0.025, SVART, 0, 0.79, -0.1, 16, false);
      for (let i = 0; i < 6; i++) cyl(fig, 0.028, 0.032, 0.34, VITT, -0.27 + i * 0.108, 0.23, 0.47, 10);
      box(fig, 0.64, 0.07, 0.24, STEN, 0, 0.435, 0.38);
      platt(fig, [[-0.32, 0], [0.32, 0], [0, 0.16]], 0.24, STEN, 0, 0.47, 0.38);
      port(fig, 0.14, 0.26, MORKT, 0, 0.06, 0.345);
    },
    // Alhambra: Lejongården med arkader på smala pelare och en fontän buren av lejon
    'alhambra-court'(fig) {
      const s = 0xd9a878, t = 0xa8503a;
      bas(fig, 1.2, 0.9, SAND);
      const arkad = (g, n, b) => {
        for (let i = 0; i <= n; i++) cyl(g, 0.016, 0.019, 0.3, VITT, -b / 2 + i * b / n, 0.21, 0, 8, false);
        const steg = b / n;
        for (let i = 0; i < n; i++) {
          const x = -b / 2 + (i + 0.5) * steg;
          bage(g, [[x - steg / 2, 0.36, 0], [x - steg * 0.3, 0.43, 0], [x, 0.46, 0], [x + steg * 0.3, 0.43, 0], [x + steg / 2, 0.36, 0]], 0.014, VITT, 12);
        }
        box(g, b + 0.06, 0.13, 0.07, s, 0, 0.525, 0);
        box(g, b + 0.1, 0.05, 0.13, t, 0, 0.615, 0);
      };
      arkad(grupp(fig, 0, 0, -0.36), 6, 1.02);
      for (const x of [-0.53, 0.53]) { const g = grupp(fig, x, 0, -0.02); g.rotation.y = Math.PI / 2; arkad(g, 4, 0.66); }
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2, x = Math.sin(a) * 0.15, z = 0.06 + Math.cos(a) * 0.15;
        box(fig, 0.055, 0.09, 0.09, STEN, x, 0.105, z).rotation.y = a;
        box(fig, 0.06, 0.065, 0.055, STEN, x * 1.25, 0.17, 0.06 + (z - 0.06) * 1.25).rotation.y = a;
      }
      cyl(fig, 0.21, 0.17, 0.07, VITT, 0, 0.185, 0.06, 12);
      cyl(fig, 0.19, 0.19, 0.01, VATTEN, 0, 0.225, 0.06, 12, false);
      cyl(fig, 0.02, 0.03, 0.11, VITT, 0, 0.27, 0.06, 8, false);
      box(fig, 0.05, 0.012, 0.22, VATTEN, 0, 0.067, 0.33, false);
    },
    // Himmelens tempel: rund sal med tre blå tak över en trappad vit terrass
    'temple-of-heaven'(fig) {
      [0.62, 0.52, 0.42].forEach((r, i) => cyl(fig, r, r, 0.07, VITT, 0, 0.035 + i * 0.07, 0, 24));
      box(fig, 0.16, 0.2, 0.1, STEN, 0, 0.09, 0.56);
      let y = 0.21;
      for (const [r, tak, h] of [[0.27, 0.4, 0.17], [0.21, 0.32, 0.11], [0.16, 0.25, 0.1]]) {
        cyl(fig, r, r, h, ROTT, 0, y + h / 2, 0, 20);
        cyl(fig, r + 0.01, r + 0.01, 0.025, GULD, 0, y + h - 0.012, 0, 20, false);
        y += h;
        cyl(fig, r * 0.65, tak, 0.11, BLA, 0, y + 0.055, 0, 24);
        y += 0.11;
      }
      kon(fig, 0.11, 0.1, BLA, 0, y + 0.05, 0, 20, false);
      stenDel(fig, new THREE.SphereGeometry(0.04, 10, 8), GULD, 0, y + 0.12, 0, false);
      port(fig, 0.1, 0.14, MORKT, 0, 0.21, 0.272);
    },
    // Vasilijkatedralen: högt tälttorn omgivet av lökkupoler i olika färger
    'onion-dome-cathedral'(fig) {
      bas(fig, 1.15, 0.85);
      box(fig, 0.9, 0.22, 0.6, TEGEL, 0, 0.17, 0);
      for (let i = 0; i < 6; i++) port(fig, 0.08, 0.14, MORKT, -0.35 + i * 0.14, 0.09, 0.302);
      const lok = (x, z, h, r, farg, rand) => {
        cyl(fig, r * 0.7, r * 0.75, h, TEGEL, x, 0.28 + h / 2, z, 8);
        const y = 0.28 + h, profil = [[r * 0.65, 0], [r, r * 0.45], [r * 0.95, r * 0.9], [r * 0.55, r * 1.4], [r * 0.15, r * 1.75], [0.004, r * 2.1]];
        cyl(fig, r * 0.82, r * 0.82, 0.03, VITT, x, y, z, 12, false);
        svarv(fig, profil, farg, x, y, z, 14);
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; bage(fig, profil.slice(0, 5).map(([rr, yy], k) => [x + Math.sin(a + k * 0.3) * rr, y + yy, z + Math.cos(a + k * 0.3) * rr]), r * 0.07, rand, 10); }
        ror(fig, [x, y + r * 2.05, z], [x, y + r * 2.5, z], 0.006, GULD);
      };
      cyl(fig, 0.15, 0.17, 0.42, TEGEL, 0, 0.49, 0, 8);
      cyl(fig, 0.17, 0.17, 0.035, VITT, 0, 0.71, 0, 8, false);
      kon(fig, 0.15, 0.42, 0xb9774a, 0, 0.93, 0, 8);
      svarv(fig, [[0.035, 0], [0.065, 0.045], [0.05, 0.095], [0.004, 0.15]], GULD, 0, 1.12, 0, 10);
      lok(-0.36, 0.06, 0.34, 0.11, GRONT, GULD);
      lok(0.36, 0.06, 0.34, 0.11, BLA, VITT);
      lok(-0.19, 0.22, 0.2, 0.1, ROTT, GRONT);
      lok(0.19, 0.22, 0.2, 0.1, GULD, GRONT);
      lok(-0.22, -0.2, 0.46, 0.09, BLA, ROTT);
      lok(0.22, -0.2, 0.46, 0.09, 0x2f7a55, VITT);
    },
    // Basilika med spiror: långskepp med rosettfönster och två höga torn med spetsiga spiror
    'spired-basilica'(fig) {
      const s = 0xd9c9a4, tak = 0x4f6274;
      bas(fig, 0.9, 0.85);
      platt(fig, [[-0.22, 0], [0.22, 0], [0.22, 0.4], [0, 0.62], [-0.22, 0.4]], 0.62, s, 0, 0.06, -0.06);
      for (const k of [-1, 1]) {
        const t = box(fig, 0.33, 0.025, 0.63, tak, k * 0.11, 0.575, -0.065); t.rotation.z = -k * Math.atan2(0.22, 0.22);
        box(fig, 0.14, 0.24, 0.55, s, k * 0.28, 0.18, -0.08);
        const x = k * 0.27;
        box(fig, 0.18, 0.72, 0.18, s, x, 0.42, 0.24);
        kon(fig, 0.12, 0.48, tak, x, 1.02, 0.24, 8);
        ror(fig, [x, 1.24, 0.24], [x, 1.34, 0.24], 0.006, GULD);
        ror(fig, [x - 0.025, 1.31, 0.24], [x + 0.025, 1.31, 0.24], 0.006, GULD);
        for (const y of [0.3, 0.58]) port(fig, 0.06, 0.17, MORKT, x, y, 0.333);
        for (const dx of [-0.07, 0.07]) kon(fig, 0.025, 0.11, s, x + dx, 0.835, 0.31, 4, false);
      }
      port(fig, 0.16, 0.25, MORKT, 0, 0.06, 0.252);
      stenDel(fig, new THREE.CircleGeometry(0.075, 16), BLA, 0, 0.42, 0.252, false);
      ring(fig, 0.078, 0.012, VITT, 0, 0.42, 0.253);
    },
    // Golden Gate: röd hängbro med två höga pyloner och bärkablar
    'red-suspension-bridge'(fig) {
      const rod = 0xc0452c;
      box(fig, 1.4, 0.04, 0.5, VATTEN, 0, 0.02, 0, false);
      box(fig, 1.4, 0.04, 0.17, rod, 0, 0.3, 0);
      for (const x of [-0.33, 0.33]) {
        box(fig, 0.13, 0.08, 0.26, STEN, x, 0.08, 0);
        for (const z of [-0.095, 0.095]) box(fig, 0.045, 0.82, 0.035, rod, x, 0.51, z);
        for (const y of [0.45, 0.62, 0.77, 0.89]) box(fig, 0.035, 0.035, 0.19, rod, x, y, 0);
      }
      for (const z of [-0.095, 0.095]) {
        const hojd = x => Math.abs(x) <= 0.33 ? 0.36 + 0.55 * (x / 0.33) ** 2 : 0.32 + 0.59 * ((0.7 - Math.abs(x)) / 0.37) ** 2;
        bage(fig, Array.from({ length: 29 }, (_, i) => { const x = -0.7 + i * 0.05; return [x, hojd(x), z]; }), 0.012, rod, 64);
        for (let i = 1; i < 28; i++) { const x = -0.7 + i * 0.05; if (hojd(x) > 0.34) ror(fig, [x, 0.3, z], [x, hojd(x), z], 0.004, rod); }
      }
    },
    // Skylab: cylinderformad station med en stor solpanel åt ena sidan och fyra i kors på teleskopet
    'skylab-station'(fig) {
      const panel = 0x27457a;
      cyl(fig, 0.035, 0.05, 0.3, SOCKEL, 0, 0.15, 0, 8);
      const g = grupp(fig, 0, 0.58, 0); g.rotation.y = 0.35;
      cyl(g, 0.17, 0.17, 0.52, 0xe4e2da, -0.12, 0, 0, 16).rotation.z = Math.PI / 2;
      cyl(g, 0.172, 0.172, 0.2, GULD, -0.02, 0, 0, 16, false).rotation.z = Math.PI / 2;
      cyl(g, 0.1, 0.17, 0.1, STAL, 0.19, 0, 0, 16).rotation.z = -Math.PI / 2;
      cyl(g, 0.085, 0.085, 0.2, VITT, 0.34, 0, 0, 12).rotation.z = Math.PI / 2;
      box(g, 0.03, 0.03, 0.2, STAL, -0.18, 0, 0.25);
      box(g, 0.26, 0.02, 0.5, panel, -0.18, 0, 0.58);
      for (let i = 1; i < 6; i++) box(g, 0.265, 0.025, 0.008, STAL, -0.18, 0, 0.33 + i * 0.083, false);
      ror(g, [0.29, 0.08, 0], [0.29, 0.3, 0], 0.018, STAL);
      const k = grupp(g, 0.29, 0.34, 0);
      cyl(k, 0.075, 0.075, 0.15, STAL, 0, 0, 0, 8);
      for (let i = 0; i < 4; i++) {
        const a = grupp(k); a.rotation.y = i * Math.PI / 2 + Math.PI / 4;
        box(a, 0.36, 0.015, 0.09, panel, 0.25, 0.04, 0);
        for (let j = 1; j < 4; j++) box(a, 0.007, 0.02, 0.095, STAL, 0.07 + j * 0.09, 0.04, 0, false);
      }
    },
    // Tiangong: T-formad station av tre moduler med långa solpaneler
    'tiangong-station'(fig) {
      const panel = 0x27457a, vit = 0xe4e2da;
      cyl(fig, 0.035, 0.05, 0.4, SOCKEL, 0, 0.2, 0, 8);
      const g = grupp(fig, 0, 0.55, 0); g.rotation.set(0.5, 0.3, 0);
      stenDel(g, new THREE.SphereGeometry(0.095, 14, 10), STAL, 0, 0, 0, false);
      cyl(g, 0.085, 0.085, 0.4, vit, 0, 0, 0.27, 14).rotation.x = Math.PI / 2;
      cyl(g, 0.055, 0.055, 0.09, STAL, 0, 0, 0.51, 10).rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) {
        cyl(g, 0.082, 0.082, 0.38, vit, s * 0.27, 0, 0, 14).rotation.z = Math.PI / 2;
        ror(g, [s * 0.45, 0, 0], [s * 0.54, 0, 0], 0.022, STAL);
        for (const dz of [-1, 1]) {
          box(g, 0.14, 0.012, 0.34, panel, s * 0.55, 0, dz * 0.2);
          for (let i = 1; i < 4; i++) box(g, 0.145, 0.018, 0.007, STAL, s * 0.55, 0, dz * (0.03 + i * 0.085), false);
        }
        ror(g, [0, 0, 0.42], [s * 0.1, 0, 0.42], 0.012, STAL);
        box(g, 0.22, 0.01, 0.1, panel, s * 0.21, 0, 0.42);
      }
      cyl(g, 0.06, 0.06, 0.15, vit, 0, 0, -0.14, 12).rotation.x = Math.PI / 2;
    },
  };
}
