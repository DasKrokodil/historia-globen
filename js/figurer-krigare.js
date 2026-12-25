// Provläget 3D-figurer (#4695): krigartyper, en figur per typ. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0.
// Typer, inte porträtt: samma kropp och samma träfärg på huvud, händer och ben för alla, inga ansikten, vapnen i vila.
// Bara klädsel och utrustning skiljer dem åt. Vad varje drag bygger på, och vad som är utelämnat, står i
// docs/beslut/2026-12-24-figurer-krigartyper.md. Figurerna är illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function krigare({ stenDel, lada, stolpe, halvklot }) {
  const TRA = 0xb08a5c, MORKT = 0x3b2813, SKAFT = 0x6e4a26, JARN = 0x9aa1a6, VITT = 0xf4efe2, MASSING = 0xd0a040, ROTT = 0xa8382a, BLATT = 0x3d5f8c;
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r, kant = false) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 8), farg, 0, 0, 0, kant);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  /** En platt form, sedd framifrån, med tjockleken t. */
  const platta = (fig, punkter, t, farg, x, y, z, kant = true) => {
    const form = new THREE.Shape(punkter.map(([px, py]) => new THREE.Vector2(px, py)));
    const geo = new THREE.ExtrudeGeometry(form, { depth: t, bevelEnabled: false });
    geo.translate(0, 0, -t / 2);
    return stenDel(fig, geo, farg, x, y, z, kant);
  };
  /** Rund sköld vänd framåt, med buckla. */
  const rundSkold = (fig, r, farg, buckla, x, y, z) => {
    stenDel(fig, stolpe(r, r, 0.04, 24), farg, x, y, z).rotation.x = Math.PI / 2;
    stenDel(fig, halvklot(r * 0.28), buckla, x, y, z + 0.02, false).rotation.x = Math.PI / 2;
  };
  /**
   * Pjäsens kropp på en rund fot: ben, bål med kjol (dräktens nedre del), armar och huvud utan ansikte.
   * hoger och vanster är händernas lägen; figurens högra hand är på −x.
   */
  const kropp = (fig, { drakt, kjol = drakt, ben = TRA, fot = TRA, arm = drakt, kjolY = 0.34, kjolR = 0.21, hoger = [-0.33, 0.62, 0.1], vanster = [0.33, 0.62, 0.1] }) => {
    for (const s of [-1, 1]) {
      ror(fig, [s * 0.1, 0.06, 0], [s * 0.09, 0.5, 0], 0.06, ben, 0.075);
      stenDel(fig, lada(0.11, 0.06, 0.2), fot, s * 0.1, 0.09, 0.04, false);
    }
    stenDel(fig, stolpe(0.16, kjolR, 0.6 - kjolY, 12), kjol, 0, (0.6 + kjolY) / 2, 0);
    stenDel(fig, stolpe(0.2, 0.16, 0.38, 12), drakt, 0, 0.78, 0);
    for (const [s, hand] of [[-1, hoger], [1, vanster]]) {
      ror(fig, [s * 0.19, 0.92, 0], hand, 0.065, arm, 0.05);
      stenDel(fig, new THREE.SphereGeometry(0.055, 8, 6), TRA, ...hand, false);
    }
    stenDel(fig, new THREE.SphereGeometry(0.135, 14, 10), TRA, 0, 1.12, 0, false);
    fig.position.y = -0.06; // sulorna i y = 0
  };

  const former = {
    // Viking: rund sköld med järnbuckla, yxa i vila, enkel rund järnhjälm utan horn
    viking(fig) {
      kropp(fig, { drakt: 0x6d7a4a, ben: 0x5a4a3a, fot: MORKT, hoger: [-0.36, 0.66, 0.12], vanster: [0.27, 0.66, 0.14] });
      stenDel(fig, halvklot(0.155), JARN, 0, 1.13, 0);
      stenDel(fig, stolpe(0.162, 0.162, 0.04, 14), 0x6f757a, 0, 1.14, 0, false);
      rundSkold(fig, 0.3, ROTT, JARN, 0.27, 0.64, 0.23);
      ror(fig, [-0.36, 0.06, 0.12], [-0.36, 1.08, 0.12], 0.024, SKAFT);
      platta(fig, [[0, 0.05], [-0.14, 0.13], [-0.18, 0], [-0.14, -0.13], [0, -0.05]], 0.035, JARN, -0.36, 1.0, 0.12);
    },
    // Romersk legionär: stor välvd fyrkantig sköld, bandpansar, hjälm med nackskydd, kastspjut med smalt järn
    legionary(fig) {
      kropp(fig, { drakt: JARN, kjol: ROTT, arm: ROTT, fot: MORKT, hoger: [-0.36, 0.72, 0.1], vanster: [0.2, 0.66, 0.16] });
      for (const y of [0.66, 0.75, 0.84]) stenDel(fig, stolpe(0.2, 0.19, 0.025, 12), 0x5f666b, 0, y, 0, false);
      for (const s of [-1, 1]) stenDel(fig, lada(0.13, 0.05, 0.24), 0xb4bbc0, s * 0.18, 0.96, 0).rotation.z = -s * 0.35;
      stenDel(fig, halvklot(0.155), 0xb4bbc0, 0, 1.13, 0);
      stenDel(fig, lada(0.3, 0.03, 0.13), 0xb4bbc0, 0, 1.06, -0.17).rotation.x = -0.3;
      for (const s of [-1, 1]) stenDel(fig, lada(0.03, 0.13, 0.1), 0xb4bbc0, s * 0.135, 1.07, 0.04, false);
      const skold = new THREE.CylinderGeometry(0.34, 0.34, 0.66, 12, 1, true, -0.72, 1.44);
      stenDel(fig, skold, ROTT, 0.2, 0.5, 0.0).material.side = THREE.DoubleSide;
      stenDel(fig, halvklot(0.075), MASSING, 0.2, 0.5, 0.33, false).rotation.x = Math.PI / 2;
      ror(fig, [-0.36, 0.06, 0.1], [-0.36, 0.98, 0.1], 0.026, SKAFT);
      ror(fig, [-0.36, 0.98, 0.1], [-0.36, 1.42, 0.1], 0.012, JARN);
      stenDel(fig, new THREE.ConeGeometry(0.03, 0.09, 4), JARN, -0.36, 1.46, 0.1, false);
    },
    // Samuraj: hjälm med brett nackskydd i ringar, lamellrustning med axelskydd och kjolflikar, långt spjut
    samurai(fig) {
      kropp(fig, { drakt: 0x46506a, kjol: 0x5a4a3a, arm: 0x46506a, ben: 0x46506a, fot: MORKT, kjolY: 0.3, hoger: [-0.37, 0.74, 0.1], vanster: [0.31, 0.6, 0.1] });
      for (const y of [0.68, 0.77, 0.86]) stenDel(fig, stolpe(0.205, 0.2, 0.022, 12), ROTT, 0, y, 0, false);
      for (let i = 0; i < 6; i++) { // kjolflikarna
        const v = i / 6 * Math.PI * 2, flik = stenDel(fig, lada(0.17, 0.2, 0.03), 0x46506a, Math.sin(v) * 0.21, 0.5, Math.cos(v) * 0.21);
        flik.rotation.y = v;
        stenDel(flik, lada(0.17, 0.025, 0.035), ROTT, 0, -0.05, 0, false);
      }
      for (const s of [-1, 1]) stenDel(fig, lada(0.05, 0.2, 0.2), 0x46506a, s * 0.25, 0.88, 0).rotation.z = s * 0.3;
      stenDel(fig, halvklot(0.16), 0x46506a, 0, 1.15, 0);
      for (const [y, r] of [[1.13, 0.2], [1.08, 0.235]]) // nackskyddet är öppet framtill
        stenDel(fig, new THREE.CylinderGeometry(r - 0.045, r, 0.05, 14, 1, true, Math.PI * 0.3, Math.PI * 1.4), ROTT, 0, y, 0, false).material.side = THREE.DoubleSide;
      stenDel(fig, lada(0.24, 0.02, 0.08), 0x46506a, 0, 1.17, 0.16, false);
      ror(fig, [-0.37, 0.06, 0.1], [-0.37, 1.52, 0.1], 0.02, MORKT);
      stenDel(fig, new THREE.ConeGeometry(0.032, 0.16, 4), JARN, -0.37, 1.6, 0.1, false);
    },
    // Mameluk: ryttare med lans, gul mössa (före 1290 utan turban) och blå rock; rock, lans och schabrak efter en handskrift från 1371
    mamluk(fig) {
      const HAST = 0x4a3a2e;
      const h = new THREE.Group(); h.rotation.y = Math.PI / 2; fig.add(h); // hästen går åt +x
      const bal = stenDel(h, stolpe(0.15, 0.17, 0.62, 12), HAST, 0, 0.48, 0); bal.rotation.x = Math.PI / 2;
      for (const x of [-0.09, 0.09]) for (const z of [-0.25, 0.25]) ror(h, [x, 0, z], [x, 0.42, z], 0.035, HAST, 0.055);
      ror(h, [0, 0.5, 0.27], [0, 0.88, 0.44], 0.12, HAST, 0.075, true);
      ror(h, [0, 0.9, 0.4], [0, 0.76, 0.64], 0.08, HAST, 0.05, true);
      for (const x of [-0.04, 0.04]) stenDel(h, new THREE.ConeGeometry(0.025, 0.09, 5), HAST, x, 0.98, 0.42, false);
      ror(h, [0, 0.55, -0.31], [0, 0.2, -0.42], 0.035, MORKT, 0.045);
      stenDel(h, stolpe(0.178, 0.19, 0.3, 12), MASSING, 0, 0.485, -0.02).rotation.x = Math.PI / 2; // schabraket
      for (const s of [-1, 1]) { ror(h, [s * 0.1, 0.66, 0], [s * 0.21, 0.3, 0.08], 0.075, VITT, 0.055); stenDel(h, lada(0.07, 0.05, 0.16), MORKT, s * 0.21, 0.27, 0.11, false); }
      stenDel(h, stolpe(0.14, 0.19, 0.2, 12), BLATT, 0, 0.7, 0);
      stenDel(h, stolpe(0.17, 0.14, 0.28, 12), BLATT, 0, 0.92, 0);
      stenDel(h, stolpe(0.147, 0.147, 0.035, 12), MASSING, 0, 0.8, 0, false);
      for (const [s, hand] of [[-1, [-0.24, 0.86, 0.16]], [1, [0.12, 0.8, 0.28]]]) { // tygelhanden framåt, lanshanden utåt mot betraktaren
        ror(h, [s * 0.16, 1.02, 0], hand, 0.06, BLATT, 0.045);
        stenDel(h, new THREE.SphereGeometry(0.05, 8, 6), TRA, ...hand, false);
      }
      stenDel(h, new THREE.SphereGeometry(0.12, 14, 10), TRA, 0, 1.17, 0, false);
      stenDel(h, halvklot(0.135), 0xe3bf3c, 0, 1.19, 0);
      ror(h, [-0.24, 0.1, 0.1], [-0.24, 1.6, 0.22], 0.018, SKAFT);
      stenDel(h, new THREE.ConeGeometry(0.032, 0.13, 4), JARN, -0.24, 1.66, 0.225, false);
    },
    // Jaguarkrigare: heltäckande fläckig dräkt med hjälm i form av ett djurhuvud, rund sköld med fjäderfrans, svärd av trä med obsidian
    'jaguar-warrior'(fig) {
      const PALS = 0xe0a040, FLACK = 0x1d150e;
      kropp(fig, { drakt: PALS, ben: PALS, fot: PALS, kjolY: 0.42, kjolR: 0.18, hoger: [-0.36, 0.62, 0.14], vanster: [0.26, 0.68, 0.14] });
      for (const [x, y, z] of [[-0.11, 0.86, 0.165], [0.02, 0.92, 0.18], [-0.04, 0.74, 0.17], [-0.1, 0.56, 0.16], [0.05, 0.6, 0.17], [-0.1, 0.36, 0.07], [0.1, 0.3, 0.065], [-0.1, 0.22, 0.065], [0.1, 0.42, 0.075]])
        stenDel(fig, new THREE.SphereGeometry(0.036, 6, 4), FLACK, x, y, z, false).scale.z = 0.5;
      // Djurhuvudet är en hjälm: överkäken skjuter fram ovanför bärarens huvud
      stenDel(fig, new THREE.SphereGeometry(0.19, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.55), PALS, 0, 1.15, -0.03, false);
      stenDel(fig, stolpe(0.085, 0.13, 0.2, 10), PALS, 0, 1.22, 0.17).rotation.x = Math.PI / 2;
      stenDel(fig, lada(0.18, 0.045, 0.14), PALS, 0, 0.99, 0.14); // underkäken
      stenDel(fig, lada(0.07, 0.035, 0.03), FLACK, 0, 1.26, 0.27, false);
      for (const s of [-1, 1]) {
        stenDel(fig, new THREE.ConeGeometry(0.045, 0.08, 6), PALS, s * 0.12, 1.31, -0.05, false).rotation.z = -s * 0.5;
        stenDel(fig, new THREE.SphereGeometry(0.02, 6, 4), FLACK, s * 0.1, 1.28, 0.12, false);
        stenDel(fig, new THREE.ConeGeometry(0.014, 0.06, 5), VITT, s * 0.06, 1.12, 0.24, false).rotation.x = Math.PI;
        for (const [y, z] of [[1.22, 0], [1.3, 0.03]]) stenDel(fig, new THREE.SphereGeometry(0.024, 6, 4), FLACK, s * (y > 1.25 ? 0.05 : 0.17), y + (y > 1.25 ? 0.03 : 0), z, false).scale.setScalar(0.9);
      }
      rundSkold(fig, 0.23, 0xd9b45a, ROTT, 0.27, 0.7, 0.22);
      for (let i = 0; i < 7; i++) { const x = 0.27 + (i - 3) * 0.06; stenDel(fig, lada(0.05, 0.17, 0.02), i % 2 ? ROTT : MASSING, x, 0.45 + Math.abs(i - 3) * 0.02, 0.22, false); }
      ror(fig, [-0.36, 0.5, 0.14], [-0.36, 0.72, 0.14], 0.025, SKAFT);
      stenDel(fig, lada(0.09, 0.5, 0.03), SKAFT, -0.36, 0.95, 0.14);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) stenDel(fig, lada(0.03, 0.09, 0.015), 0x1d1a22, -0.36 + s * 0.055, 0.77 + i * 0.12, 0.14, false);
    },
    // Zulukrigare: manshög oval sköld av kohud med stång, kort stickspjut med brett blad, fransad dräkt till knäna, bara underarmar
    'zulu-warrior'(fig) {
      const FRANS = 0xe9dfc4;
      kropp(fig, { drakt: FRANS, kjolR: 0.24, kjolY: 0.3, arm: TRA, hoger: [-0.34, 0.62, 0.12], vanster: [0.26, 0.66, 0.12] });
      for (const s of [-1, 1]) stenDel(fig, stolpe(0.085, 0.09, 0.12, 8), VITT, s * 0.095, 0.27, 0, false); // banden under knäna
      for (const [s, hand] of [[-1, [-0.34, 0.62, 0.12]], [1, [0.26, 0.66, 0.12]]]) { // ärmarna slutar ovanför armbågen
        const axel = [s * 0.19, 0.92, 0];
        ror(fig, axel, axel.map((v, i) => v + (hand[i] - v) * 0.45), 0.085, FRANS, 0.08, true);
      }
      for (let i = 0; i < 16; i++) { // fransarna: mörka streck runt liv och kjol
        const v = i / 16 * Math.PI * 2, p = (y, rad) => [Math.sin(v) * rad, y, Math.cos(v) * rad];
        ror(fig, p(0.58, 0.168), p(0.3, 0.243), 0.007, SKAFT);
        ror(fig, p(0.92, 0.196), p(0.64, 0.17), 0.006, SKAFT);
      }
      const skold = stenDel(fig, stolpe(0.5, 0.5, 0.035, 28), VITT, 0.28, 0.66, 0.2);
      skold.rotation.x = Math.PI / 2; skold.scale.set(0.46, 1, 1.12);
      for (const [x, y, r] of [[0.2, 0.88, 0.085], [0.36, 0.72, 0.075], [0.24, 0.48, 0.09], [0.34, 0.34, 0.055]]) stenDel(fig, stolpe(r, r, 0.01, 9), 0x5a3a24, x, y, 0.222, false).rotation.x = Math.PI / 2;
      ror(fig, [0.28, 0.07, 0.17], [0.28, 1.36, 0.17], 0.018, SKAFT);
      ror(fig, [-0.34, 0.36, 0.12], [-0.34, 0.86, 0.12], 0.02, SKAFT);
      platta(fig, [[0, 0.3], [0.05, 0.1], [0.035, 0], [-0.035, 0], [-0.05, 0.1]], 0.02, JARN, -0.34, 0.86, 0.12);
    },
    // Gurkha 1815: vit tunika och byxa, bälte snett över bröstet, khukuri i slida i tygskärpet, musköt med kolven i marken
    gurkha(fig) {
      kropp(fig, { drakt: VITT, ben: 0xe6dfcd, kjolY: 0.28, kjolR: 0.22, hoger: [-0.35, 0.68, 0.12], vanster: [0.27, 0.6, 0.13] });
      const rem = stenDel(fig, lada(0.055, 0.46, 0.02), 0xa0683a, 0, 0.79, 0.195); rem.rotation.z = 0.62;
      stenDel(fig, stolpe(0.18, 0.185, 0.09, 12), ROTT, 0, 0.6, 0);
      stenDel(fig, stolpe(0.16, 0.15, 0.09, 12), 0x27324a, 0, 1.22, 0); // låg mörk huvudbonad
      stenDel(fig, halvklot(0.155), 0x27324a, 0, 1.26, 0, false).scale.y = 0.45;
      // Kniven sitter i sin slida i skärpet; formen visar det böjda bladet
      const kniv = new THREE.Group(); kniv.position.set(0.02, 0.6, 0.21); kniv.rotation.z = -0.35; kniv.scale.setScalar(0.85); fig.add(kniv);
      stenDel(kniv, lada(0.12, 0.045, 0.04), MORKT, -0.13, 0, 0);
      platta(kniv, [[-0.07, 0.025], [0.07, 0.03], [0.27, -0.09], [0.2, -0.12], [0.07, -0.05], [-0.07, -0.025]], 0.035, MORKT, 0, 0, 0.005);
      ror(fig, [-0.36, 0.36, 0.12], [-0.36, 1.36, 0.12], 0.016, 0x5f666b);
      ror(fig, [-0.36, 0.3, 0.115], [-0.36, 1.16, 0.115], 0.026, SKAFT);
      platta(fig, [[-0.03, 0.26], [0.03, 0.26], [0.045, 0], [-0.06, 0]], 0.045, SKAFT, -0.36, 0.07, 0.115);
    },
    // Janitsar: hög filtmössa som faller bakåt, med metallhylsa framtill, lång rock uppfäst över vida byxor, musköt mot axeln
    janissary(fig) {
      kropp(fig, { drakt: ROTT, ben: BLATT, fot: 0xc9a23c, kjolY: 0.3, kjolR: 0.24, hoger: [-0.24, 0.72, 0.17], vanster: [0.32, 0.6, 0.08] });
      for (const s of [-1, 1]) stenDel(fig, stolpe(0.1, 0.09, 0.22, 10), BLATT, s * 0.1, 0.26, 0, false);
      stenDel(fig, stolpe(0.175, 0.18, 0.08, 12), MASSING, 0, 0.6, 0);
      stenDel(fig, lada(0.03, 0.34, 0.02), MASSING, 0, 0.8, 0.19, false);
      stenDel(fig, stolpe(0.15, 0.145, 0.08, 14), MASSING, 0, 1.2, 0);
      stenDel(fig, stolpe(0.13, 0.145, 0.26, 14), VITT, 0, 1.36, 0);
      const flik = stenDel(fig, lada(0.24, 0.52, 0.035), VITT, 0, 1.25, -0.2); flik.rotation.x = 0.16; // filten faller ned över nacken
      stenDel(fig, lada(0.24, 0.035, 0.2), VITT, 0, 1.49, -0.09);
      stenDel(fig, stolpe(0.026, 0.026, 0.24, 8), MASSING, 0, 1.33, 0.15, false);
      ror(fig, [-0.24, 0.66, 0.2], [-0.32, 1.5, -0.22], 0.02, 0x5f666b);
      ror(fig, [-0.24, 0.62, 0.22], [-0.29, 1.16, -0.05], 0.032, SKAFT);
    },
  };
  // Varje form byggs i en egen grupp, så att kropp() kan sätta den på marken
  return Object.fromEntries(Object.entries(former).map(([namn, bygg]) => [namn, fig => { const g = new THREE.Group(); fig.add(g); bygg(g); }]));
}
