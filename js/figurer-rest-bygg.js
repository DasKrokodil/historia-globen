// Provläget 3D-figurer (#4695): resterande byggnader, anläggningar och föremål. Samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1. Mycket förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function restBygg({ stenDel, lada, stolpe, halvklot }) {
  const STEN = 0xcfc4ac, GRA = 0x9b978c, SOCKEL = 0x8d8478, SAND = 0xd9bd82, LERA = 0xb9774a, TEGEL = 0xa9603f, VITT = 0xf6f3ea;
  const TRA = 0x6e4a26, MORKT = 0x3b2813, GULD = 0xe6b73c, TURKOS = 0x2f9a9a, BLA = 0x2457a8, ROTT = 0xa8382a, GRONT = 0x6d8850, VATTEN = 0x2f7fb8;
  const v3 = p => new THREE.Vector3(...p);
  const bas = (fig, b = 1, d = 0.6, farg = SOCKEL, h = 0.06) => stenDel(fig, lada(b, h, d), farg, 0, h / 2, 0);
  const box = (fig, b, h, d, farg, x, y, z, kant = true) => stenDel(fig, lada(b, h, d), farg, x, y, z, kant);
  const cyl = (fig, rt, rb, h, farg, x, y, z, n = 12, kant = true) => stenDel(fig, stolpe(rt, rb, h, n), farg, x, y, z, kant);
  const kon = (fig, r, h, farg, x, y, z, n = 8, kant = true) => stenDel(fig, new THREE.ConeGeometry(r, h, n), farg, x, y, z, kant);
  const kupol = (fig, r, farg, x, y, z, hojd = 1) => { const m = stenDel(fig, halvklot(r), farg, x, y, z, false); m.scale.y = hojd; return m; };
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
  /** Tak på ett fyrkantigt torn: låg stympad pyramid. */
  const tak = (fig, b, h, farg, y) => { cyl(fig, b * 0.28, b * 0.75, h, farg, 0, y, 0, 4).rotation.y = Math.PI / 4; };

  return {
    // Brihadisvara: högt trappstegstorn över helgedomen med en rund toppsten
    'chola-vimana'(fig) {
      const s = 0xc9a06a;
      bas(fig, 1.05, 0.75, 0xa88a62);
      box(fig, 0.6, 0.3, 0.6, s, 0, 0.21, 0);
      for (let i = 0; i < 9; i++) box(fig, 0.56 - i * 0.042, 0.085, 0.56 - i * 0.042, i % 2 ? 0xb8905c : s, 0, 0.4 + i * 0.085, 0);
      cyl(fig, 0.09, 0.11, 0.07, s, 0, 1.17, 0, 8);
      kupol(fig, 0.15, 0xb8905c, 0, 1.2, 0, 0.9);
      cyl(fig, 0.004, 0.03, 0.13, GULD, 0, 1.39, 0, 6, false);
      port(fig, 0.12, 0.2, MORKT, 0, 0.06, 0.305);
      for (const x of [-0.4, 0.4]) { box(fig, 0.18, 0.16, 0.22, s, x, 0.14, 0.2); tak(grupp(fig, x, 0, 0.2), 0.2, 0.09, 0xb8905c, 0.265); }
    },
    // Brunelleschis kupol: åttakantig röd kupol med vita ribbor på en trumma (lanternan kom senare och visas inte)
    'octagon-dome'(fig) {
      bas(fig, 0.95, 0.95);
      cyl(fig, 0.44, 0.44, 0.36, 0xe4d9be, 0, 0.24, 0, 8);
      for (let i = 0; i < 8; i++) {
        const a = (i + 0.5) / 8 * Math.PI * 2, o = stenDel(fig, new THREE.CircleGeometry(0.065, 12), MORKT, Math.sin(a) * 0.41, 0.26, Math.cos(a) * 0.41, false);
        o.rotation.y = a;
      }
      const profil = [[0.45, 0], [0.43, 0.17], [0.37, 0.33], [0.27, 0.48], [0.13, 0.59]];
      svarv(fig, profil, 0xb85a38, 0, 0.42, 0, 8);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bage(fig, profil.map(([r, y]) => [Math.sin(a) * r, 0.42 + y, Math.cos(a) * r]), 0.022, VITT, 12); }
      cyl(fig, 0.14, 0.15, 0.06, VITT, 0, 1.03, 0, 8);
      cyl(fig, 0.08, 0.08, 0.01, MORKT, 0, 1.065, 0, 8, false);
    },
    // Buranatornet som det byggdes: hög avsmalnande tegelminaret med mönsterband
    'brick-minaret'(fig) {
      bas(fig, 0.75, 0.75, 0xb7a380);
      cyl(fig, 0.23, 0.26, 0.2, TEGEL, 0, 0.16, 0, 8);
      cyl(fig, 0.11, 0.21, 1.15, 0xb8764e, 0, 0.83, 0, 14);
      for (const y of [0.45, 0.72, 0.99, 1.25]) cyl(fig, 0.215 - (y - 0.26) * 0.087, 0.22 - (y - 0.26) * 0.087, 0.07, SAND, 0, y, 0, 14, false);
      cyl(fig, 0.15, 0.12, 0.05, SAND, 0, 1.43, 0, 12);
      cyl(fig, 0.1, 0.1, 0.16, TEGEL, 0, 1.53, 0, 10);
      kupol(fig, 0.11, TEGEL, 0, 1.61, 0);
      port(fig, 0.08, 0.13, MORKT, 0, 0.1, 0.245);
    },
    // Kukulcáns tempel: fyrsidig trappstegspyramid med trappor på alla sidor och ett tempel överst
    'castillo-pyramid'(fig) {
      bas(fig, 1.2, 1.2, GRONT, 0.03);
      for (let i = 0; i < 9; i++) box(fig, 1 - i * 0.07, 0.065, 1 - i * 0.07, i % 2 ? 0xc4b594 : 0xb3a482, 0, 0.0625 + i * 0.065, 0);
      for (let k = 0; k < 4; k++) {
        const g = grupp(fig); g.rotation.y = k * Math.PI / 2;
        const t = platt(g, [[0, 0], [0.58, 0], [0.22, 0.585], [0, 0.585]], 0.18, 0xe0d3b4, 0, 0.03, 0);
        t.rotation.y = -Math.PI / 2;
      }
      box(fig, 0.3, 0.17, 0.3, 0xd8c8a4, 0, 0.7, 0);
      box(fig, 0.35, 0.05, 0.35, 0xb3a482, 0, 0.81, 0);
      port(fig, 0.09, 0.12, MORKT, 0, 0.615, 0.152);
    },
    // Fasil Ghebbi: stenborg med runda hörntorn med kupoler och krenelerade murar
    'gondar-castle'(fig) {
      const s = 0xa89070;
      bas(fig, 1.15, 0.7, GRONT);
      box(fig, 0.7, 0.45, 0.36, s, 0, 0.285, 0);
      for (let i = 0; i < 7; i++) box(fig, 0.055, 0.06, 0.37, s, -0.29 + i * 0.097, 0.54, 0);
      for (const x of [-0.41, 0.41]) for (const z of [-0.18, 0.18]) {
        cyl(fig, 0.11, 0.12, 0.64, 0x9d8566, x, 0.38, z, 12);
        cyl(fig, 0.13, 0.13, 0.05, s, x, 0.71, z, 12);
        kupol(fig, 0.11, 0xbfa883, x, 0.73, z, 1.15);
      }
      box(fig, 0.22, 0.28, 0.2, s, 0.08, 0.66, -0.04);
      for (const x of [-0.21, 0, 0.21]) port(fig, 0.09, 0.17, MORKT, x, x ? 0.19 : 0.06, 0.182);
    },
    // Ġgantija: två tempel av stora stenblock med rundade rum, sida vid sida
    'megalith-temples'(fig) {
      bas(fig, 1.15, 0.95, GRONT, 0.04);
      const block = (x, z, h, v) => { box(fig, 0.11, h, 0.085, h > 0.2 ? 0xc4a87a : 0xb59a6c, x, 0.04 + h / 2, z).rotation.y = v; };
      for (const [cx, s] of [[-0.29, 1.05], [0.26, 0.88]]) {
        for (const [ox, oz, r] of [[0, -0.22, 0.17], [-0.1, 0.02, 0.13], [0.1, 0.02, 0.13], [-0.09, 0.23, 0.11], [0.09, 0.23, 0.11]]) {
          for (let i = 0; i < 9; i++) {
            const a = i / 9 * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r;
            if (Math.abs(ox + x) < 0.07) continue; // mittgången
            if (ox && Math.sign(x) !== Math.sign(ox) && Math.abs(x) > 0.05) continue;
            block(cx + (ox + x) * s, (oz + z) * s, (0.14 + (i % 3) * 0.035 + (oz < 0 ? 0.08 : 0)) * s, a);
          }
        }
        for (const dx of [-0.075, 0.075]) block(cx + dx * s, 0.37 * s, 0.27 * s, 0);
        box(fig, 0.26 * s, 0.05, 0.1, 0xc4a87a, cx, 0.04 + 0.295 * s, 0.37 * s);
      }
    },
    // Gur-e Amir: räfflad turkos kupol på hög trumma över en åttakantig byggnad med portal
    'ribbed-turquoise-dome'(fig) {
      bas(fig, 1, 0.9);
      cyl(fig, 0.42, 0.42, 0.34, SAND, 0, 0.23, 0, 8);
      cyl(fig, 0.27, 0.27, 0.3, 0xd2b47a, 0, 0.55, 0, 16);
      cyl(fig, 0.28, 0.28, 0.08, BLA, 0, 0.62, 0, 16, false);
      const profil = [[0.28, 0], [0.34, 0.1], [0.32, 0.24], [0.23, 0.37], [0.09, 0.45], [0.015, 0.52]];
      svarv(fig, profil, TURKOS, 0, 0.7, 0, 20);
      for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; bage(fig, profil.slice(0, 5).map(([r, y]) => [Math.sin(a) * r, 0.7 + y, Math.cos(a) * r]), 0.017, 0x45b3b0, 10); }
      cyl(fig, 0.008, 0.015, 0.12, GULD, 0, 1.27, 0, 6, false);
      box(fig, 0.36, 0.52, 0.1, SAND, 0, 0.32, 0.4);
      port(fig, 0.2, 0.38, BLA, 0, 0.06, 0.452);
    },
    // Bryggen: rad av höga trähus med spetsiga gavlar mot kajen
    'wharf-gables'(fig) {
      box(fig, 1.2, 0.05, 0.3, VATTEN, 0, 0.025, 0.28);
      box(fig, 1.2, 0.09, 0.45, TRA, 0, 0.045, -0.05);
      [[0xc9972f, 0.46], [ROTT, 0.54], [0xece0c4, 0.48], [0x9c3f2a, 0.56], [0xd9a441, 0.45]].forEach(([farg, h], i) => {
        const x = -0.46 + i * 0.23;
        platt(fig, [[-0.108, 0], [0.108, 0], [0.108, h], [0, h + 0.19], [-0.108, h]], 0.34, farg, x, 0.09, -0.07);
        for (const s of [-1, 1]) ror(fig, [x + s * 0.12, 0.09 + h - 0.015, 0.11], [x, 0.09 + h + 0.2, 0.11], 0.016, MORKT);
        for (let r = 0; r < 3; r++) for (const dx of [-0.045, 0.045]) box(fig, 0.045, 0.06, 0.01, MORKT, x + dx, 0.2 + r * 0.14, 0.105, false);
      });
    },
    // Kalta Minor: bred, kort minaret klädd i kakelband i vitt, grönt och turkost
    'stub-minaret'(fig) {
      bas(fig, 0.85, 0.85, 0xb7a380);
      const farger = [TURKOS, VITT, 0x2f7a55, TURKOS, BLA, VITT, TURKOS, 0x2f7a55, VITT];
      farger.forEach((f, i) => {
        const h = i % 3 === 1 ? 0.06 : 0.12, y = 0.06 + farger.slice(0, i).reduce((a, _, k) => a + (k % 3 === 1 ? 0.06 : 0.12), 0);
        cyl(fig, 0.35 - (y + h) * 0.09, 0.35 - y * 0.09, h, f, 0, y + h / 2, 0, 20, false);
      });
      cyl(fig, 0.26, 0.26, 0.03, TEGEL, 0, 0.975, 0, 20);
    },
    // Kilwas norra bönehall: låg hall av korallsten med pelarrader och platt tak (den stora kupoldelen kom senare)
    'coral-prayer-hall'(fig) {
      const s = 0xd8d0bc;
      bas(fig, 1.15, 0.85, SAND);
      box(fig, 0.9, 0.42, 0.06, s, 0, 0.27, -0.32);
      for (const x of [-0.45, 0.45]) box(fig, 0.06, 0.42, 0.62, s, x, 0.27, -0.03);
      for (const x of [-0.27, -0.09, 0.09, 0.27]) for (const z of [-0.14, 0.06, 0.26]) cyl(fig, 0.028, 0.032, 0.42, 0xb9ae96, x, 0.27, z, 8);
      box(fig, 1, 0.06, 0.4, s, 0, 0.51, -0.16);
      for (const z of [0.06, 0.26]) box(fig, 0.96, 0.04, 0.05, TRA, 0, 0.5, z);
      port(fig, 0.14, 0.28, 0x8d8478, 0, 0.06, -0.288);
    },
    // Kinkaku-ji: förgylld paviljong i tre våningar vid en damm, med en fågel på taket
    'golden-pavilion'(fig) {
      cyl(fig, 0.62, 0.64, 0.04, VATTEN, 0, 0.02, 0, 20, false);
      box(fig, 0.7, 0.08, 0.55, SOCKEL, 0, 0.08, 0);
      box(fig, 0.54, 0.2, 0.42, 0xe9dcc0, 0, 0.22, 0);
      for (const x of [-0.25, -0.08, 0.08, 0.25]) box(fig, 0.025, 0.2, 0.01, TRA, x, 0.22, 0.213, false);
      tak(fig, 0.6, 0.07, 0x4a3a28, 0.355);
      box(fig, 0.46, 0.2, 0.36, GULD, 0, 0.48, 0); tak(fig, 0.54, 0.08, 0x4a3a28, 0.62);
      box(fig, 0.28, 0.17, 0.26, GULD, 0, 0.745, 0); tak(fig, 0.38, 0.13, 0x4a3a28, 0.895);
      cyl(fig, 0.008, 0.012, 0.08, GULD, 0, 1, 0, 6, false);
      platt(fig, [[-0.09, 0.06], [-0.02, 0], [0.04, 0.02], [0.07, 0.11], [0.04, 0.07], [-0.02, 0.06]], 0.025, GULD, 0, 1.03, 0, false);
    },
    // Nuri: smala, branta stenpyramider i sanden med små kapell framför
    'nubian-pyramids'(fig) {
      bas(fig, 1.15, 0.8, SAND);
      for (const [x, z, h] of [[-0.3, -0.16, 0.8], [0.18, -0.2, 0.62], [0.08, 0.14, 0.45], [0.42, 0.12, 0.36], [-0.34, 0.2, 0.34]]) {
        kon(fig, h * 0.36, h, 0xb98f5e, x, 0.06 + h / 2, z, 4).rotation.y = Math.PI / 4;
        box(fig, h * 0.2, h * 0.2, h * 0.14, 0xa87c4e, x, 0.06 + h * 0.1, z + h * 0.29);
      }
    },
    // Leluh: låg pyramid av staplade korallblock med gravkammare i mitten
    'coral-tomb'(fig) {
      bas(fig, 1.15, 0.9, GRONT);
      [[0.9, 0.66], [0.72, 0.5], [0.54, 0.36]].forEach(([b, d], lager) => {
        const y = 0.12 + lager * 0.12;
        box(fig, b - 0.1, 0.11, d - 0.1, 0xb9ae96, 0, y, 0, false);
        const nx = Math.round(b / 0.13), nz = Math.round(d / 0.13);
        for (let i = 0; i < nx; i++) for (const z of [-1, 1]) box(fig, b / nx - 0.012, 0.11, 0.09, (i + lager) % 2 ? 0xe4dcc8 : 0xd0c6ae, -b / 2 + (i + 0.5) * b / nx, y, z * (d / 2 - 0.045));
        for (let i = 1; i < nz - 1; i++) for (const x of [-1, 1]) box(fig, 0.09, 0.11, d / nz - 0.012, 0xd8cfb8, x * (b / 2 - 0.045), y, -d / 2 + (i + 0.5) * d / nz);
      });
      box(fig, 0.22, 0.03, 0.16, MORKT, 0, 0.425, 0, false);
    },
    // Mir-i Arab: hög portal med spetsbåge mellan två blå kupoler
    'twin-dome-madrasa'(fig) {
      bas(fig, 1.2, 0.65);
      box(fig, 1.05, 0.42, 0.4, SAND, 0, 0.27, -0.04);
      for (const x of [-0.34, 0.34]) {
        cyl(fig, 0.14, 0.14, 0.18, 0xd2b47a, x, 0.57, -0.06, 14);
        cyl(fig, 0.145, 0.145, 0.05, BLA, x, 0.61, -0.06, 14, false);
        svarv(fig, [[0.14, 0], [0.18, 0.08], [0.16, 0.18], [0.09, 0.26], [0.008, 0.31]], TURKOS, x, 0.66, -0.06);
        for (const dx of [-0.09, 0.09]) port(fig, 0.11, 0.22, BLA, x + dx, 0.11, 0.163);
      }
      box(fig, 0.42, 0.78, 0.14, SAND, 0, 0.45, 0.19);
      box(fig, 0.34, 0.66, 0.01, BLA, 0, 0.39, 0.262, false);
      platt(fig, [[-0.12, 0], [0.12, 0], [0.12, 0.4], [0.07, 0.5], [0, 0.56], [-0.07, 0.5], [-0.12, 0.4]], 0.01, MORKT, 0, 0.06, 0.272, false);
    },
    // Nyatapola: fem tak över varandra på en trappad sockel med trappa
    'five-roof-temple'(fig) {
      for (let i = 0; i < 4; i++) box(fig, 0.95 - i * 0.12, 0.08, 0.95 - i * 0.12, i % 2 ? 0xb8704e : TEGEL, 0, 0.04 + i * 0.08, 0);
      for (let i = 0; i < 6; i++) box(fig, 0.17, 0.053, 0.06, STEN, 0, 0.027 + i * 0.053, 0.53 - i * 0.043, false);
      let y = 0.32;
      for (let i = 0; i < 5; i++) {
        box(fig, 0.3 - i * 0.04, 0.1, 0.3 - i * 0.04, ROTT, 0, y + 0.05, 0);
        tak(fig, 0.56 - i * 0.075, 0.09, 0x6e3a26, y + 0.135);
        y += 0.175;
      }
      cyl(fig, 0.006, 0.035, 0.15, GULD, 0, y + 0.09, 0, 8, false);
    },
    // Öresundsförbindelsen: snedkabelbro med höga pyloner, konstgjord ö och tunnelmynning
    'strait-link'(fig) {
      box(fig, 1.35, 0.03, 0.55, VATTEN, 0, 0.015, 0, false);
      box(fig, 1.02, 0.045, 0.13, GRA, 0.16, 0.25, 0);
      for (const x of [-0.29, 0.03, 0.55]) box(fig, 0.035, 0.21, 0.09, STEN, x, 0.125, 0);
      for (const x of [0.17, 0.43]) for (const z of [-0.085, 0.085]) {
        box(fig, 0.028, 0.82, 0.028, VITT, x, 0.43, z);
        const s = x < 0.3 ? -1 : 1;
        for (const [d, h] of [[0.1, 0.62], [0.2, 0.72], [0.3, 0.82]]) {
          ror(fig, [x, h, z], [x + s * d, 0.27, z * 0.8], 0.005, VITT);
          if (d < 0.2) ror(fig, [x, h, z], [x - s * 0.12, 0.27, z * 0.8], 0.005, VITT);
        }
      }
      cyl(fig, 0.17, 0.2, 0.09, GRONT, -0.45, 0.055, 0, 10).scale.z = 0.7;
      box(fig, 0.14, 0.11, 0.16, STEN, -0.38, 0.155, 0);
      const m = port(fig, 0.1, 0.085, MORKT, -0.453, 0.105, 0); m.rotation.y = -Math.PI / 2;
    },
    // Petronastornen: två lika höga torn med avsmalnande spetsar och en gångbro
    'twin-towers'(fig) {
      const stal = 0xc3d3dc;
      bas(fig, 0.8, 0.45);
      for (const x of [-0.19, 0.19]) {
        let y = 0.06;
        for (const [r, h] of [[0.13, 0.72], [0.115, 0.22], [0.095, 0.14], [0.07, 0.1], [0.045, 0.08]]) {
          cyl(fig, r, r, h, stal, x, y + h / 2, 0, 8); // åttakantig plan
          cyl(fig, r + 0.012, r + 0.012, 0.015, 0x8fa4b0, x, y + h, 0, 8, false);
          y += h;
        }
        cyl(fig, 0.004, 0.022, 0.24, 0xdfe4e8, x, y + 0.12, 0, 6, false);
      }
      box(fig, 0.14, 0.05, 0.06, GRA, 0, 0.74, 0);
      for (const s of [-1, 1]) ror(fig, [s * 0.08, 0.56, 0], [0, 0.72, 0], 0.01, GRA);
    },
    // Potalapalatset som det började byggas 1645: det vita palatset på Röda berget
    'white-hill-palace'(fig) {
      cyl(fig, 0.48, 0.68, 0.34, 0x8f6a4c, 0, 0.17, 0, 9).scale.z = 0.6;
      platt(fig, [[-0.48, 0], [0.48, 0], [0.45, 0.3], [-0.45, 0.3]], 0.34, VITT, 0, 0.34, 0);
      platt(fig, [[-0.27, 0], [0.27, 0], [0.25, 0.23], [-0.25, 0.23]], 0.29, VITT, 0, 0.64, 0);
      for (const [b, y] of [[0.92, 0.66], [0.52, 0.89]]) box(fig, b, 0.04, b > 0.6 ? 0.36 : 0.31, 0x7a2f26, 0, y, 0);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) box(fig, 0.035, 0.055, 0.01, MORKT, -0.36 + i * 0.09, 0.43 + r * 0.12, 0.172, false);
      for (let i = 0; i < 5; i++) box(fig, 0.035, 0.055, 0.01, MORKT, -0.18 + i * 0.09, 0.76, 0.147, false);
      for (const [a, b] of [[[0.38, 0.02, 0.42], [-0.1, 0.18, 0.34]], [[-0.1, 0.18, 0.34], [0.2, 0.34, 0.22]]]) ror(fig, a, b, 0.025, STEN);
    },
    // Pulemelei: stor flack hög av basaltsten i terrasser med en ramp
    'basalt-platform'(fig) {
      bas(fig, 1.2, 1, GRONT, 0.04);
      for (const [i, [b, d]] of [[1, 0.82], [0.78, 0.62], [0.58, 0.44]].entries()) {
        platt(fig, [[-b / 2, 0], [b / 2, 0], [b / 2 - 0.05, 0.12], [-b / 2 + 0.05, 0.12]], d, i % 2 ? 0x6f6c66 : 0x57544e, 0, 0.04 + i * 0.12, 0);
        for (let k = 0; k < 7; k++) stenDel(fig, new THREE.DodecahedronGeometry(0.035), 0x8a867c, -b / 2 + 0.1 + k * (b - 0.2) / 6, 0.05 + i * 0.12, d / 2, false);
      }
      for (let i = 0; i < 6; i++) box(fig, 0.16, 0.06, 0.06, 0x8a867c, 0, 0.07 + i * 0.06, 0.45 - i * 0.045, false);
    },
    // Si-o-se-pol: lång stenbro med två rader spetsbågar över floden
    'many-arch-bridge'(fig) {
      box(fig, 1.35, 0.04, 0.5, VATTEN, 0, 0.02, 0, false);
      box(fig, 1.3, 0.06, 0.2, 0xb99c70, 0, 0.07, 0);
      box(fig, 1.3, 0.22, 0.14, SAND, 0, 0.21, 0);
      box(fig, 1.3, 0.04, 0.18, 0xb99c70, 0, 0.34, 0);
      box(fig, 1.3, 0.19, 0.08, SAND, 0, 0.455, 0);
      box(fig, 1.3, 0.035, 0.11, 0xb99c70, 0, 0.565, 0);
      for (const z of [1, -1]) {
        for (let i = 0; i < 11; i++) { const m = port(fig, 0.075, 0.15, MORKT, -0.57 + i * 0.114, 0.11, z * 0.072); m.rotation.y = z > 0 ? 0 : Math.PI; }
        for (let i = 0; i < 22; i++) { const m = port(fig, 0.035, 0.11, MORKT, -0.599 + i * 0.057, 0.375, z * 0.042); m.rotation.y = z > 0 ? 0 : Math.PI; }
      }
    },
    // Versailles: lång ljus fasad med två framskjutande flyglar kring en borggård och blå tak
    'royal-chateau'(fig) {
      const s = 0xe6d2a4;
      bas(fig, 1.3, 0.8, GRONT, 0.04);
      box(fig, 0.5, 0.03, 0.42, SAND, 0, 0.055, 0.13, false);
      const flygel = (b, d, x, z, h = 0.24) => {
        box(fig, b, h, d, s, x, 0.04 + h / 2, z);
        box(fig, b + 0.02, 0.07, d + 0.02, 0x4f6274, x, 0.04 + h + 0.035, z);
        for (let i = 0, n = Math.floor(b / 0.07); i < n; i++) port(fig, 0.033, 0.11, MORKT, x - b / 2 + (i + 0.5) * b / n, 0.08, z + d / 2 + 0.002);
      };
      flygel(0.62, 0.18, 0, -0.14, 0.3);
      for (const x of [-0.3, 0.3]) flygel(0.14, 0.36, x, 0.12);
      for (const x of [-0.5, 0.5]) flygel(0.26, 0.2, x, -0.14);
      box(fig, 0.18, 0.09, 0.19, s, 0, 0.455, -0.14);
      cyl(fig, 0.004, 0.02, 0.09, GULD, 0, 0.545, -0.14, 6, false);
    },
    // Djennémoskén: lertegel med tre spetsiga torn, pilastrar och utstickande träpinnar
    'mud-mosque'(fig) {
      const lera = 0xc08a58;
      bas(fig, 1.2, 0.65, 0xa87c4e, 0.1);
      box(fig, 0.98, 0.42, 0.36, lera, 0, 0.31, -0.04);
      for (let i = 0; i < 11; i++) { const x = -0.47 + i * 0.094; box(fig, 0.035, 0.48, 0.035, lera, x, 0.34, 0.15); kon(fig, 0.025, 0.08, lera, x, 0.62, 0.15, 6, false); }
      for (const [x, h] of [[-0.3, 0.68], [0, 0.82], [0.3, 0.68]]) {
        platt(fig, [[-0.085, 0], [0.085, 0], [0.065, h], [-0.065, h]], 0.14, lera, x, 0.1, 0.14);
        for (const dx of [-0.04, 0.04]) kon(fig, 0.03, 0.13, lera, x + dx, 0.1 + h + 0.065, 0.14, 6);
        for (let r = 0; r < 3; r++) for (const dx of [-0.035, 0.035]) ror(fig, [x + dx, 0.1 + h - 0.08 - r * 0.11, 0.2], [x + dx, 0.1 + h - 0.08 - r * 0.11, 0.28], 0.009, MORKT);
      }
    },
    // Sydney Harbour Bridge: stor stålbåge med hängande körbana mellan fyra stentorn
    'harbour-arch'(fig) {
      const stal = 0x6f7680;
      box(fig, 1.4, 0.04, 0.5, VATTEN, 0, 0.02, 0, false);
      box(fig, 1.4, 0.04, 0.2, GRA, 0, 0.32, 0);
      for (const z of [-0.09, 0.09]) {
        const nedre = x => 0.08 + 0.58 * (1 - (x / 0.5) ** 2), ovre = x => 0.36 + 0.42 * (1 - (x / 0.5) ** 2);
        const xs = Array.from({ length: 11 }, (_, i) => -0.5 + i * 0.1);
        for (const f of [nedre, ovre]) bage(fig, xs.map(x => [x, f(x), z]), 0.018, stal);
        xs.forEach((x, i) => {
          ror(fig, [x, nedre(x), z], [x, ovre(x), z], 0.008, stal);
          if (i < 10) ror(fig, [x, nedre(x), z], [xs[i + 1], ovre(xs[i + 1]), z], 0.007, stal);
          if (nedre(x) > 0.36) ror(fig, [x, 0.32, z], [x, nedre(x), z], 0.006, stal);
        });
      }
      for (const x of [-0.57, 0.57]) for (const z of [-0.11, 0.11]) { box(fig, 0.11, 0.48, 0.08, STEN, x, 0.28, z); box(fig, 0.13, 0.035, 0.1, STEN, x, 0.53, z); }
    },
    // Tiwanaku: Solporten, en port ur ett stenblock med en figur i reliefen ovanför öppningen
    'sun-gate'(fig) {
      const s = 0xa89a85;
      bas(fig, 1.15, 0.5, 0xb7a380);
      for (const x of [-0.33, 0.33]) box(fig, 0.3, 0.5, 0.18, s, x, 0.31, 0);
      box(fig, 0.96, 0.34, 0.18, s, 0, 0.73, 0);
      box(fig, 0.16, 0.19, 0.05, 0xc4b594, 0, 0.75, 0.1);
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + i * Math.PI / 8; ror(fig, [Math.sin(a) * 0.08, 0.76 + Math.cos(a) * 0.08, 0.11], [Math.sin(a) * 0.16, 0.76 + Math.cos(a) * 0.14, 0.11], 0.01, 0xc4b594); }
      for (const s2 of [-1, 1]) for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) box(fig, 0.055, 0.055, 0.02, 0x8a7d6a, s2 * (0.21 + k * 0.075), 0.65 + r * 0.085, 0.095, false);
      for (const x of [-0.33, 0.33]) box(fig, 0.1, 0.16, 0.01, 0x6f665a, x, 0.32, 0.093, false);
    },
    // Stora Buddhan i Tōdai-ji: sittande i meditationsställning på lotustron med gloria
    'seated-great-buddha'(fig) {
      const brons = 0x6b5a3a, ljus = 0x86704a;
      bas(fig, 0.95, 0.7);
      cyl(fig, 0.42, 0.34, 0.1, ljus, 0, 0.11, 0, 16);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; kon(fig, 0.065, 0.14, 0xa8884e, Math.sin(a) * 0.39, 0.18, Math.cos(a) * 0.39, 5, false); }
      stenDel(fig, new THREE.SphereGeometry(0.33, 14, 9), brons, 0, 0.27, 0.02, false).scale.set(1.1, 0.34, 0.85);
      cyl(fig, 0.14, 0.23, 0.4, brons, 0, 0.51, -0.04, 12, false);
      for (const s of [-1, 1]) { bage(fig, [[s * 0.15, 0.68, -0.04], [s * 0.27, 0.48, 0.02], [s * 0.22, 0.36, 0.14], [s * 0.06, 0.37, 0.22]], 0.052, brons, 16); }
      stenDel(fig, new THREE.SphereGeometry(0.135, 14, 10), ljus, 0, 0.87, -0.02, false).scale.y = 1.12;
      kupol(fig, 0.135, 0x3d3324, 0, 0.91, -0.03);
      kupol(fig, 0.065, 0x3d3324, 0, 1.02, -0.03);
      for (const s of [-1, 1]) box(fig, 0.03, 0.09, 0.03, ljus, s * 0.135, 0.85, -0.02, false);
      stenDel(fig, new THREE.TorusGeometry(0.35, 0.028, 6, 32), GULD, 0, 0.82, -0.2, false);
    },
    // Tornet i Pisa: runt vitt klocktorn med arkader, lutande
    'leaning-tower'(fig) {
      bas(fig, 0.8, 0.7, GRONT);
      const t = grupp(fig, -0.07, 0.04, 0); t.rotation.z = -0.11;
      cyl(t, 0.2, 0.2, 0.22, VITT, 0, 0.11, 0, 18);
      for (let v = 0; v < 6; v++) {
        const y = 0.22 + v * 0.14;
        cyl(t, 0.155, 0.155, 0.14, 0xd9d0bc, 0, y + 0.07, 0, 16, false);
        cyl(t, 0.21, 0.21, 0.025, VITT, 0, y + 0.012, 0, 18);
        for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; cyl(t, 0.012, 0.012, 0.11, VITT, Math.sin(a) * 0.19, y + 0.08, Math.cos(a) * 0.19, 5, false); }
      }
      cyl(t, 0.21, 0.21, 0.03, VITT, 0, 1.07, 0, 18);
      cyl(t, 0.135, 0.135, 0.15, VITT, 0, 1.16, 0, 14);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, m = port(t, 0.045, 0.09, MORKT, Math.sin(a) * 0.137, 1.11, Math.cos(a) * 0.137); m.rotation.y = a; }
      cyl(t, 0.15, 0.15, 0.025, VITT, 0, 1.248, 0, 14);
    },
    // Panamakanalen: ett lastfartyg i en sluss mellan två hav
    'ship-lock'(fig) {
      box(fig, 1.3, 0.04, 0.5, VATTEN, 0, 0.02, 0, false);
      for (const z of [-0.22, 0.22]) { box(fig, 0.95, 0.17, 0.11, STEN, 0, 0.11, z); box(fig, 0.95, 0.03, 0.14, GRONT, 0, 0.21, z * 1.08); }
      for (const x of [-0.45, 0.45]) for (const s of [-1, 1]) box(fig, 0.035, 0.17, 0.18, TRA, x, 0.11, s * 0.085).rotation.y = -s * Math.sign(x) * 0.45;
      const skrov = platt(fig, [[-0.34, -0.09], [0.22, -0.09], [0.36, 0], [0.22, 0.09], [-0.34, 0.09]], 0.14, 0x2b2b30, 0, 0.11, 0);
      skrov.geometry.rotateX(Math.PI / 2);
      skrov.children.forEach(l => { l.geometry = new THREE.EdgesGeometry(skrov.geometry, 25); });
      box(fig, 0.2, 0.09, 0.13, VITT, -0.13, 0.225, 0);
      cyl(fig, 0.035, 0.035, 0.13, ROTT, -0.15, 0.33, 0, 10);
      for (const x of [-0.27, 0.13]) cyl(fig, 0.008, 0.008, 0.32, MORKT, x, 0.34, 0, 5, false);
    },
    // Inkavägen: stensatt väg som klättrar i trappor över bergen, med en lama som bär last
    'inca-road'(fig) {
      bas(fig, 1.2, 0.8, GRONT);
      kon(fig, 0.3, 0.62, 0x5f7a45, -0.32, 0.37, -0.2, 7);
      kon(fig, 0.24, 0.44, GRONT, 0.36, 0.28, -0.22, 6);
      const vag = new THREE.CatmullRomCurve3([[-0.52, 0.3], [-0.2, 0.16], [0.02, 0.26], [0.24, 0.05], [0.04, -0.18], [0.1, -0.36]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
      for (let i = 0; i < 26; i++) {
        const t = i / 25, p = vag.getPoint(t), d = vag.getTangent(t), h = 0.03 + Math.max(0, t - 0.45) * 0.3;
        box(fig, 0.065, h, 0.14, i % 2 ? STEN : 0xb3a98f, p.x, 0.06 + h / 2, p.z).rotation.y = -Math.atan2(d.z, d.x);
      }
      const l = grupp(fig, -0.24, 0.09, 0.175), ull = 0xe9dcc0;
      for (const x of [-0.06, 0.06]) for (const z of [-0.035, 0.035]) box(l, 0.025, 0.12, 0.025, ull, x, 0.06, z, false);
      box(l, 0.19, 0.09, 0.11, ull, 0, 0.16, 0);
      box(l, 0.045, 0.16, 0.055, ull, 0.09, 0.25, 0);
      box(l, 0.1, 0.055, 0.06, ull, 0.12, 0.34, 0);
      box(l, 0.1, 0.06, 0.14, ROTT, -0.01, 0.23, 0);
    },
    // Nazca: ljus kolibri dragen i den rödbruna marken, på en lutad platta
    'ground-hummingbird'(fig) {
      bas(fig, 0.6, 0.35);
      const g = grupp(fig, 0, 0.45, 0); g.rotation.x = -0.45;
      box(g, 1.2, 0.8, 0.06, 0x9a5a3a, 0, 0, 0);
      const p = [[-0.54, 0.02], [-0.1, 0.03], [-0.03, 0.07], [-0.2, 0.33], [-0.1, 0.32], [-0.05, 0.34], [0.09, 0.08], [0.17, 0.07], [0.4, 0.2], [0.42, 0.13], [0.5, 0.11], [0.43, 0.05], [0.52, 0], [0.43, -0.05], [0.5, -0.11], [0.42, -0.13], [0.4, -0.2], [0.17, -0.07], [0.09, -0.08], [-0.05, -0.34], [-0.1, -0.32], [-0.2, -0.33], [-0.03, -0.07], [-0.1, -0.03], [-0.54, -0.02]];
      p.push(p[0]);
      for (let i = 0; i < p.length - 1; i++) ror(g, [...p[i], 0.035], [...p[i + 1], 0.035], 0.012, 0xf2e3bd);
    },
    // Aztekernas solsten: rund skiva med ett ansikte i mitten, fyra fält och taggar runt om
    'aztec-sun-disc'(fig) {
      const s = 0xa89a85, m = 0x6f665a;
      bas(fig, 0.7, 0.3);
      const g = grupp(fig, 0, 0.6, 0);
      const skiva = (r, d, farg, z) => { cyl(g, r, r, d, farg, 0, 0, z, 32).rotation.x = Math.PI / 2; };
      skiva(0.54, 0.12, s, 0);
      for (const r of [0.48, 0.34]) stenDel(g, new THREE.TorusGeometry(r, 0.018, 6, 40), m, 0, 0, 0.065, false);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; platt(g, [[-0.05, 0.34], [0.05, 0.34], [0, 0.48]], 0.02, 0x8a7d6a, 0, 0, 0.07, false).rotation.z = a; }
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; box(g, 0.03, 0.03, 0.02, m, Math.sin(a) * 0.41, Math.cos(a) * 0.41, 0.065, false); }
      for (const x of [-1, 1]) for (const y of [-1, 1]) box(g, 0.11, 0.11, 0.035, 0xbfb29c, x * 0.14, y * 0.14, 0.075);
      skiva(0.11, 0.06, 0xbfb29c, 0.08);
      for (const x of [-0.035, 0.035]) box(g, 0.035, 0.018, 0.015, MORKT, x, 0.025, 0.115, false);
      box(g, 0.055, 0.02, 0.015, MORKT, 0, -0.035, 0.115, false);
      box(g, 0.03, 0.05, 0.015, 0x8a5a4a, 0, -0.07, 0.115, false);
    },
    // Ambumstenen: liten blank mörk stenfigur, sittande med lång nos och armar runt en rund kropp
    'ambum-figure'(fig) {
      const s = 0x4f4a44, m = 0x3b3732;
      bas(fig, 0.7, 0.5, 0x8d8478, 0.1);
      const klot = (x, y, r, sx, sy, sz) => stenDel(fig, new THREE.SphereGeometry(r, 14, 10), s, x, y, 0, false).scale.set(sx, sy, sz);
      klot(-0.04, 0.38, 0.28, 0.95, 1.05, 0.8);
      bage(fig, [[-0.08, 0.55, 0], [-0.1, 0.8, 0], [0, 0.95, 0]], 0.09, s, 10);
      klot(0.02, 0.96, 0.13, 1.1, 0.9, 0.9);
      bage(fig, [[0.08, 0.96, 0], [0.24, 0.9, 0], [0.33, 0.78, 0]], 0.048, s, 10);
      for (const z of [-0.2, 0.2]) {
        bage(fig, [[-0.14, 0.66, z * 0.6], [0.04, 0.48, z * 1.15], [0.23, 0.34, z * 0.7]], 0.045, m, 14);
        stenDel(fig, new THREE.SphereGeometry(0.022, 8, 6), MORKT, 0.07, 1.01, z * 0.54, false);
      }
      klot(0.03, 0.15, 0.13, 1.5, 0.5, 1.2);
    },
    // Lydenburghuvud: ihåligt huvud av terrakotta med halsringar, reliefögon och bred mun
    'terracotta-mask-head'(fig) {
      const t = 0xb8663f, m = 0x8a4a2c;
      bas(fig, 0.6, 0.5);
      svarv(fig, [[0.3, 0], [0.26, 0.28], [0.33, 0.45], [0.36, 0.72], [0.31, 0.98], [0.18, 1.12], [0.005, 1.17]], t, 0, 0.06, 0, 20);
      for (const [y, r] of [[0.12, 0.3], [0.2, 0.285], [0.28, 0.275], [0.36, 0.295]]) stenDel(fig, new THREE.TorusGeometry(r, 0.018, 6, 28), m, 0, y, 0, false).rotation.x = Math.PI / 2;
      for (const x of [-0.13, 0.13]) {
        stenDel(fig, new THREE.TorusGeometry(0.065, 0.018, 6, 16), m, x, 0.84, 0.34, false).scale.y = 0.5;
        box(fig, 0.07, 0.015, 0.02, MORKT, x, 0.84, 0.345, false);
        box(fig, 0.03, 0.12, 0.03, m, x * 2.35, 0.78, 0.18, false);
      }
      box(fig, 0.055, 0.2, 0.06, t, 0, 0.74, 0.37);
      stenDel(fig, new THREE.TorusGeometry(0.085, 0.025, 6, 20), m, 0, 0.57, 0.335, false).scale.y = 0.45;
      bage(fig, [[0, 0.96, 0.33], [0, 1.15, 0.2], [0, 1.23, 0], [0, 1.15, -0.2]], 0.02, m, 14);
    },
    // San Agustín: bred stenstaty med stort huvud, breda ögon, huggtänder och armarna över magen
    'agustin-guardian'(fig) {
      const s = 0x9a917f, m = 0x6f665a;
      bas(fig, 0.75, 0.5, GRONT);
      for (const x of [-0.13, 0.13]) box(fig, 0.18, 0.18, 0.24, s, x, 0.15, 0);
      box(fig, 0.5, 0.38, 0.24, s, 0, 0.43, 0);
      box(fig, 0.58, 0.46, 0.28, s, 0, 0.85, 0);
      box(fig, 0.66, 0.1, 0.3, 0x877e6c, 0, 1.13, 0);
      for (const x of [-0.14, 0.14]) { box(fig, 0.17, 0.1, 0.03, 0xc4bba6, x, 0.94, 0.145); box(fig, 0.06, 0.06, 0.02, MORKT, x, 0.94, 0.165, false); }
      box(fig, 0.13, 0.14, 0.06, s, 0, 0.84, 0.16);
      box(fig, 0.36, 0.11, 0.03, MORKT, 0, 0.71, 0.145);
      for (const x of [-0.1, 0.1]) kon(fig, 0.03, 0.09, VITT, x, 0.72, 0.17, 4, false).rotation.x = Math.PI;
      for (const x of [-0.04, 0.04]) kon(fig, 0.022, 0.05, VITT, x, 0.69, 0.17, 4, false);
      for (const x of [-1, 1]) { ror(fig, [x * 0.25, 0.58, 0.08], [x * 0.21, 0.38, 0.15], 0.05, m); ror(fig, [x * 0.21, 0.38, 0.15], [x * 0.03, 0.44, 0.16], 0.045, m); }
    },
    // Sjigiridolen: hög smal träplanka med ansikte överst, sicksackmönster och fler ansikten längs kroppen
    'larch-idol'(fig) {
      const t = 0x8a6238;
      bas(fig, 0.55, 0.4, GRONT);
      platt(fig, [[-0.11, 0], [0.11, 0], [0.14, 0.4], [0.13, 1.22], [-0.13, 1.22], [-0.14, 0.4]], 0.08, t, 0, 0.06, 0);
      platt(fig, [[-0.06, 0], [0.06, 0], [0.13, 0.11], [0.12, 0.24], [0.04, 0.31], [-0.04, 0.31], [-0.12, 0.24], [-0.13, 0.11]], 0.11, 0x9c7244, 0, 1.28, 0);
      for (const x of [-0.05, 0.05]) box(fig, 0.05, 0.022, 0.015, MORKT, x, 1.47, 0.06, false);
      box(fig, 0.022, 0.1, 0.02, MORKT, 0, 1.425, 0.06, false);
      stenDel(fig, new THREE.TorusGeometry(0.028, 0.009, 5, 12), MORKT, 0, 1.34, 0.062, false);
      for (const y of [0.3, 0.72, 1.14]) for (const dy of [0, 0.065]) for (let i = 0; i < 4; i++) ror(fig, [-0.12 + i * 0.06, y + dy + (i % 2) * 0.05, 0.045], [-0.06 + i * 0.06, y + dy + ((i + 1) % 2) * 0.05, 0.045], 0.008, MORKT);
      for (const y of [0.56, 0.99]) {
        for (const x of [-0.04, 0.04]) box(fig, 0.035, 0.016, 0.012, MORKT, x, y, 0.043, false);
        box(fig, 0.014, 0.05, 0.012, MORKT, 0, y - 0.03, 0.043, false);
        box(fig, 0.06, 0.015, 0.012, MORKT, 0, y - 0.085, 0.043, false);
      }
    },
  };
}
