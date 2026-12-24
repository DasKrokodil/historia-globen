// Provläget 3D-figurer (#4695): uppfinningar, del C. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0,
// bredden ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function uppfinningarC({ stenDel, lada, stolpe, halvklot }) {
  const TRA = 0x6e4a26, MORKT = 0x3b2813, SVART = 0x26221d, MASSING = 0xd6a844, VITT = 0xf6f3ea, STEN = 0xcfc4ac,
    JARN = 0x7d7a74, ROTT = 0xb23b2a, VATTEN = 0x3f7fa6, GRONT = 0x5f8a3f;
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r, kant = false) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 8), farg, 0, 0, 0, kant);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const sockel = (fig, b = 0.8, d = 0.45, farg = 0x8d8478) => stenDel(fig, lada(b, 0.07, d), farg, 0, 0.035, 0);
  /** En skiva vänd framåt. */
  const skiva = (fig, r, t, farg, x, y, z, kant = true) => {
    const m = stenDel(fig, stolpe(r, r, t, 24), farg, x, y, z, kant);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  const ring = (fig, r, t, farg, x, y, z, bage = Math.PI * 2) => stenDel(fig, new THREE.TorusGeometry(r, t, 6, 24, bage), farg, x, y, z, false);

  return {
    // Chinampas: odlingsrutor i vattnet, med träd och grödor
    'floating-gardens'(fig) {
      stenDel(fig, stolpe(0.64, 0.66, 0.05, 16), VATTEN, 0, 0.025, 0);
      for (const [x, z] of [[-0.27, -0.2], [0.27, -0.2], [-0.27, 0.24], [0.27, 0.24]]) {
        stenDel(fig, lada(0.4, 0.1, 0.32), 0x6a4a2c, x, 0.1, z);
        for (const dz of [-0.07, 0.07]) stenDel(fig, lada(0.32, 0.05, 0.07), 0x9fc24a, x, 0.175, z + dz, false);
      }
      for (const [x, z] of [[-0.45, -0.3], [0.45, -0.3], [0.1, -0.3], [-0.45, 0.14]]) {
        ror(fig, [x, 0.1, z], [x, 0.35, z], 0.022, MORKT);
        stenDel(fig, new THREE.ConeGeometry(0.085, 0.42, 7), GRONT, x, 0.54, z);
      }
    },
    // Dujiangyan: en flod som delas kring en spetsig ö
    'split-river-islet'(fig) {
      stenDel(fig, lada(1.15, 0.07, 1.0), VATTEN, 0, 0.035, 0);
      for (const x of [-0.56, 0.56]) stenDel(fig, lada(0.14, 0.2, 1.0), 0x8a9a58, x, 0.1, 0);
      const form = new THREE.Shape(); // spetsen pekar framåt, mot strömmen
      form.moveTo(0, -0.46); form.lineTo(0.24, 0.02); form.lineTo(0.2, 0.5); form.lineTo(-0.2, 0.5); form.lineTo(-0.24, 0.02);
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.2, bevelEnabled: false }); geo.rotateX(Math.PI / 2);
      stenDel(fig, geo, 0xc9a869, 0, 0.24, 0);
      for (const [x, z, h] of [[0, -0.3, 0.42], [-0.08, -0.08, 0.3], [0.09, -0.14, 0.32]]) stenDel(fig, new THREE.ConeGeometry(0.09, h, 7), GRONT, x, 0.24 + h / 2, z);
    },
    // Anjibron: en flack stenbåge med två små valv i vardera änden
    'segmental-arch-bridge'(fig) {
      stenDel(fig, lada(1.3, 0.05, 0.55), VATTEN, 0, 0.025, 0);
      const form = new THREE.Shape();
      form.moveTo(-0.66, 0); form.lineTo(-0.5, 0); form.quadraticCurveTo(0, 0.62, 0.5, 0); form.lineTo(0.66, 0);
      form.lineTo(0.66, 0.42); form.quadraticCurveTo(0, 0.66, -0.66, 0.42);
      for (const s of [-1, 1]) for (const [x, y, r] of [[0.53, 0.25, 0.09], [0.34, 0.37, 0.065]]) {
        const hal = new THREE.Path(); hal.absarc(s * x, y, r, 0, Math.PI * 2); form.holes.push(hal);
      }
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.26, bevelEnabled: false, curveSegments: 10 }); geo.translate(0, 0, -0.13);
      stenDel(fig, geo, STEN, 0, 0.05, 0);
    },
    // Bimaristan: en spetsbågig port med skål och stav framför
    'hospital-gate'(fig) {
      sockel(fig, 1.0, 0.55, STEN);
      const form = new THREE.Shape();
      form.moveTo(-0.45, 0); form.lineTo(0.45, 0); form.lineTo(0.45, 1.1); form.lineTo(-0.45, 1.1);
      const hal = new THREE.Path();
      hal.moveTo(-0.27, 0.01); hal.lineTo(-0.27, 0.6); hal.quadraticCurveTo(-0.24, 0.85, 0, 0.96); hal.quadraticCurveTo(0.24, 0.85, 0.27, 0.6); hal.lineTo(0.27, 0.01);
      form.holes.push(hal);
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.16, bevelEnabled: false, curveSegments: 8 }); geo.translate(0, 0, -0.08);
      stenDel(fig, geo, 0xd8b98c, 0, 0.07, -0.08);
      stenDel(fig, lada(0.96, 0.08, 0.2), 0x2f6f8a, 0, 1.2, -0.08);
      const skal = stenDel(fig, halvklot(0.19), VITT, -0.05, 0.3, 0.12); skal.rotation.x = Math.PI;
      stenDel(fig, stolpe(0.07, 0.11, 0.06, 10), VITT, -0.05, 0.1, 0.12);
      ror(fig, [-0.02, 0.2, 0.12], [0.2, 0.62, 0.12], 0.028, MORKT, 0.04);
    },
    // Universitetet: en uppslagen bok på en pulpet
    'open-book-lectern'(fig) {
      sockel(fig, 0.6, 0.45, TRA);
      stenDel(fig, stolpe(0.07, 0.1, 0.52, 8), TRA, 0, 0.33, 0);
      const bok = new THREE.Group(); bok.position.set(0, 0.74, 0.02); bok.rotation.x = -0.55; fig.add(bok);
      stenDel(bok, lada(1.08, 0.66, 0.05), ROTT, 0, 0, -0.03);
      for (const s of [-1, 1]) {
        const sida = stenDel(bok, lada(0.48, 0.58, 0.07), VITT, s * 0.245, 0, 0.03); sida.rotation.y = -s * 0.18;
        for (let i = 0; i < 5; i++) stenDel(sida, lada(0.34, 0.028, 0.005), MORKT, 0, 0.19 - i * 0.095, 0.039, false);
      }
      stenDel(fig, lada(0.8, 0.06, 0.12), TRA, 0, 0.49, 0.22);
    },
    // Optiken: ljusstråle genom ett hål i en skärm in i ett stort öga
    'eye-pinhole-ray'(fig) {
      sockel(fig, 1.2, 0.35, TRA);
      stenDel(fig, lada(0.08, 0.8, 0.34), MORKT, 0, 0.47, 0);
      skiva(fig, 0.055, 0.1, 0xffe27a, 0, 0.55, 0.14, false);
      ror(fig, [-0.55, 0.82, 0.19], [0, 0.55, 0.19], 0.022, 0xffd23f);
      ror(fig, [0, 0.55, 0.19], [0.34, 0.38, 0.19], 0.022, 0xffd23f);
      stenDel(fig, new THREE.SphereGeometry(0.11, 12, 8), 0xffd23f, -0.55, 0.82, 0.19, false);
      for (const [s, y] of [[1, 0.42], [-1, 0.42]]) ror(fig, [0.14, y, 0.1], [0.39, y + s * 0.19, 0.1], 0.025, MORKT);
      for (const s of [-1, 1]) ror(fig, [0.39, 0.42 + s * 0.19, 0.1], [0.64, 0.42, 0.1], 0.025, MORKT);
      skiva(fig, 0.155, 0.03, VITT, 0.39, 0.42, 0.09, false);
      skiva(fig, 0.085, 0.03, 0x2457a8, 0.37, 0.42, 0.11, false);
      skiva(fig, 0.04, 0.02, SVART, 0.37, 0.42, 0.13, false);
    },
    // Algebran: bokstaven x i en kvadrat
    'x-in-square'(fig) {
      sockel(fig, 0.6, 0.3);
      stenDel(fig, lada(0.95, 0.95, 0.1), 0xe8d5a6, 0, 0.56, 0);
      for (const y of [0.11, 1.01]) stenDel(fig, lada(1.02, 0.07, 0.13), 0x2f6f8a, 0, y, 0);
      for (const x of [-0.475, 0.475]) stenDel(fig, lada(0.07, 0.95, 0.13), 0x2f6f8a, x, 0.56, 0);
      for (const v of [0.72, -0.72]) stenDel(fig, lada(0.14, 0.74, 0.04), ROTT, 0, 0.56, 0.07).rotation.z = v;
    },
    // Arabiska siffrorna: en stor boksida med 1 2 3
    'numeral-book-page'(fig) {
      sockel(fig, 0.9, 0.35, TRA);
      stenDel(fig, lada(1.1, 0.82, 0.07), TRA, 0, 0.5, -0.04);
      stenDel(fig, lada(1.02, 0.74, 0.05), VITT, 0, 0.5, 0.01);
      const streck = (x1, y1, x2, y2) => {
        const dx = x2 - x1, dy = y2 - y1;
        stenDel(fig, lada(Math.hypot(dx, dy) + 0.05, 0.06, 0.03), SVART, (x1 + x2) / 2, (y1 + y2) / 2, 0.05, false).rotation.z = Math.atan2(dy, dx);
      };
      const H = 0.7, M = 0.5, L = 0.3;
      streck(-0.31, L, -0.31, H); streck(-0.4, 0.6, -0.31, H); // 1
      streck(-0.1, H, 0.09, H); streck(0.09, H, 0.09, M + 0.04); streck(0.09, M + 0.04, -0.1, L); streck(-0.1, L, 0.1, L); // 2
      for (const y of [H, M, L]) streck(0.24, y, 0.41, y); // 3
      streck(0.41, L, 0.41, H);
    },
    // Soluret: en skiva med timstreck och snedställd visare
    'sundial-gnomon'(fig) {
      sockel(fig, 0.7, 0.7, STEN);
      stenDel(fig, stolpe(0.22, 0.28, 0.28, 10), STEN, 0, 0.21, 0);
      stenDel(fig, stolpe(0.6, 0.6, 0.09, 28), 0xe4d9bd, 0, 0.39, 0);
      for (let i = 0; i < 9; i++) {
        const v = (i - 4) * 0.4;
        stenDel(fig, lada(0.03, 0.012, 0.16), MORKT, Math.sin(v) * 0.47, 0.44, -Math.cos(v) * 0.47 + 0.02, false).rotation.y = -v;
      }
      const form = new THREE.Shape(); form.moveTo(0, 0); form.lineTo(0.75, 0); form.lineTo(0.75, 0.55);
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.06, bevelEnabled: false }); geo.translate(0, 0, -0.03);
      stenDel(fig, geo, 0x8c6a30, 0, 0.43, 0.4).rotation.y = Math.PI / 2;
    },
    // Självslående vattenuret: kärl i trappsteg med vatten emellan och en klocka överst
    'tiered-water-clock'(fig) {
      sockel(fig, 1.1, 0.4, TRA);
      for (const [x, y] of [[-0.34, 0.83], [-0.05, 0.54], [0.24, 0.25]]) {
        stenDel(fig, lada(0.07, y - 0.1, 0.07), TRA, x, (y - 0.1) / 2 + 0.06, -0.1);
        stenDel(fig, stolpe(0.17, 0.12, 0.21, 12), 0xa9743a, x, y, 0);
        stenDel(fig, stolpe(0.155, 0.155, 0.015, 12), VATTEN, x, y + 0.11, 0, false);
      }
      for (const [x, y] of [[-0.19, 0.76], [0.1, 0.47]]) ror(fig, [x, y, 0.02], [x + 0.06, y - 0.1, 0.02], 0.022, 0x67b7df);
      ror(fig, [0.46, 0.06, -0.08], [0.46, 1.17, -0.08], 0.028, TRA);
      ror(fig, [0.46, 1.17, -0.08], [0.22, 1.17, 0], 0.022, TRA);
      stenDel(fig, halvklot(0.16), MASSING, 0.22, 0.95, 0);
      stenDel(fig, new THREE.SphereGeometry(0.04, 8, 6), MORKT, 0.22, 0.93, 0, false);
    },
    // Mysores raketer: järnrör bundet på en lång stång, snett uppåt
    'iron-rocket-pole'(fig) {
      sockel(fig, 0.7, 0.3, TRA);
      for (const z of [-0.08, 0.08]) ror(fig, [0, 0.06, z * 2], [0, 0.56, 0], 0.025, TRA);
      ror(fig, [-0.62, 0.14, 0], [0.45, 1.05, 0], 0.025, 0xb08a4a);
      ror(fig, [0.06, 0.76, 0.07], [0.5, 1.135, 0.07], 0.095, 0x55524c, 0.095, true);
      ror(fig, [0.5, 1.135, 0.07], [0.64, 1.255, 0.07], 0.095, ROTT, 0.005);
      for (const t of [0.2, 0.38]) ring(fig, 0.11, 0.018, MASSING, t, 0.88 + (t - 0.2) * 0.85, 0.06).rotation.set(0, Math.PI / 2, 0.7, 'ZYX');
      ror(fig, [0.06, 0.76, 0.07], [-0.2, 0.54, 0.07], 0.1, 0xf29a2e, 0.02);
    },
    // Chappes telegraf: stentorn med en vridbar arm och två småarmar
    'semaphore-tower'(fig) {
      stenDel(fig, stolpe(0.22, 0.3, 0.68, 4), STEN, 0, 0.34, 0).rotation.y = Math.PI / 4;
      stenDel(fig, lada(0.38, 0.05, 0.38), TRA, 0, 0.7, 0);
      stenDel(fig, lada(0.09, 0.2, 0.02), SVART, 0, 0.12, 0.2, false);
      ror(fig, [0, 0.7, 0], [0, 1.08, 0], 0.028, MORKT);
      ror(fig, [-0.42, 0.97, 0.04], [0.42, 1.13, 0.04], 0.038, SVART);
      ror(fig, [-0.42, 0.97, 0.05], [-0.48, 1.34, 0.05], 0.038, SVART);
      ror(fig, [0.42, 1.13, 0.05], [0.48, 0.76, 0.05], 0.038, SVART);
    },
    // Celsius: en stor termometer med röd pelare
    thermometer(fig) {
      sockel(fig, 0.6, 0.3, TRA);
      stenDel(fig, lada(0.42, 1.24, 0.07), 0xb98a55, 0, 0.69, -0.05);
      stenDel(fig, stolpe(0.075, 0.075, 0.9, 12), VITT, 0, 0.78, 0.04);
      stenDel(fig, halvklot(0.075), VITT, 0, 1.23, 0.04, false);
      stenDel(fig, new THREE.SphereGeometry(0.15, 16, 12), ROTT, 0, 0.27, 0.06);
      stenDel(fig, lada(0.065, 0.56, 0.02), ROTT, 0, 0.62, 0.115, false);
      for (let i = 0; i < 9; i++) stenDel(fig, lada(i % 2 ? 0.06 : 0.1, 0.022, 0.01), SVART, 0.14, 0.44 + i * 0.09, -0.008, false);
    },
    // Elektriskt gatuljus 1882: båglampa på hög stolpe, gnista mellan två kolstavar
    'arc-lamp-post'(fig) {
      sockel(fig, 0.45, 0.35);
      ror(fig, [-0.22, 0.06, 0], [-0.22, 1.28, 0], 0.035, SVART, 0.025);
      ror(fig, [-0.22, 1.28, 0], [0.18, 1.28, 0], 0.022, SVART);
      ror(fig, [-0.22, 1.06, 0], [0, 1.28, 0], 0.014, SVART);
      stenDel(fig, new THREE.ConeGeometry(0.25, 0.15, 12), SVART, 0.18, 1.19, 0);
      const glas = stenDel(fig, new THREE.SphereGeometry(0.21, 16, 12), 0xcfefff, 0.18, 0.93, 0, false);
      Object.assign(glas.material, { transparent: true, opacity: 0.5, depthWrite: false }); glas.material.emissive.set(0x4a7a9a);
      ror(fig, [0.18, 1.12, 0], [0.18, 0.97, 0], 0.028, SVART);
      ror(fig, [0.18, 0.74, 0], [0.18, 0.89, 0], 0.028, SVART);
      const gnista = stenDel(fig, new THREE.OctahedronGeometry(0.075), 0xffffff, 0.18, 0.93, 0, false);
      gnista.material.emissive.set(0xaaddff);
    },
    // Atlantkabeln: tjock kabel i tvärsnitt under en vågig havsyta
    'sea-cable-section'(fig) {
      sockel(fig, 1.1, 0.55, 0xb09a6a);
      const snett = new THREE.Group(); snett.position.set(0, 0.37, 0); snett.rotation.y = -0.4; fig.add(snett);
      skiva(snett, 0.3, 0.55, 0x3b332b, 0, 0, -0.1);
      skiva(snett, 0.23, 0.02, 0xc9a869, 0, 0, 0.185);
      skiva(snett, 0.15, 0.02, SVART, 0, 0, 0.2);
      for (let i = 0; i < 7; i++) {
        const v = i * Math.PI / 3, r = i < 6 ? 0.075 : 0;
        skiva(snett, 0.036, 0.04, 0xe08a45, Math.cos(v) * r, Math.sin(v) * r, 0.21, false);
      }
      for (const y of [0.9, 1.11]) for (let i = 0; i < 3; i++) ring(fig, 0.19, 0.035, VATTEN, -0.36 + i * 0.36, y - 0.11, -0.05, Math.PI * 0.8).rotation.z = Math.PI * 0.1;
    },
    // Bains fax: en pendel som sveper över ett papper
    'pendulum-fax'(fig) {
      sockel(fig, 1.0, 0.55, TRA);
      for (const x of [-0.45, 0.45]) stenDel(fig, lada(0.08, 1.15, 0.08), TRA, x, 0.63, -0.14);
      stenDel(fig, lada(0.98, 0.09, 0.14), TRA, 0, 1.23, -0.12);
      ror(fig, [0, 1.2, 0], [0.22, 0.38, 0.04], 0.022, JARN);
      skiva(fig, 0.13, 0.09, MASSING, 0.19, 0.49, 0.04);
      ring(fig, 0.82, 0.008, MORKT, 0, 1.2, -0.03, 0.8).rotation.z = -Math.PI / 2 - 0.4;
      stenDel(fig, lada(0.68, 0.04, 0.36), VITT, 0, 0.14, 0.08);
      for (let i = 0; i < 3; i++) stenDel(fig, lada(0.44 - i * 0.08, 0.012, 0.035), SVART, -0.04, 0.166, -0.02 + i * 0.1, false);
    },
    // Fonautografen: en stor tratt med ett stift mot en vals
    'phonautograph-funnel'(fig) {
      sockel(fig, 1.25, 0.45, TRA);
      stenDel(fig, new THREE.CylinderGeometry(0.34, 0.07, 0.6, 18, 1, true), MASSING, -0.3, 0.55, 0).rotation.z = Math.PI / 2 + 0.15;
      stenDel(fig, new THREE.CircleGeometry(0.3, 18), MORKT, -0.53, 0.585, 0, false).rotation.y = -Math.PI / 2;
      ror(fig, [-0.25, 0.06, 0], [-0.25, 0.45, 0], 0.035, TRA);
      ror(fig, [0, 0.51, 0], [0.24, 0.56, 0], 0.012, SVART);
      stenDel(fig, stolpe(0.2, 0.2, 0.48, 20), SVART, 0.42, 0.5, -0.04).rotation.x = Math.PI / 2;
      ring(fig, 0.203, 0.008, VITT, 0.42, 0.5, 0.05);
      ring(fig, 0.203, 0.008, VITT, 0.42, 0.5, -0.1);
      for (const z of [-0.33, 0.25]) stenDel(fig, lada(0.14, 0.46, 0.04), TRA, 0.42, 0.29, z);
      ror(fig, [0.42, 0.5, -0.34], [0.42, 0.5, 0.34], 0.022, JARN);
    },
    // Bessemerkonvertern: päronformat kärl på tappar med lågor ur mynningen
    'bessemer-converter'(fig) {
      sockel(fig, 1.05, 0.5);
      for (const x of [-0.46, 0.46]) stenDel(fig, lada(0.11, 0.52, 0.22), 0x8a4a38, x, 0.31, 0);
      ror(fig, [-0.52, 0.52, 0], [0.52, 0.52, 0], 0.045, JARN);
      const profil = [[0.001, 0.14], [0.22, 0.16], [0.35, 0.34], [0.36, 0.5], [0.28, 0.72], [0.16, 0.9], [0.17, 0.95]];
      stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 18), 0x55524c, 0, 0, 0, false);
      ring(fig, 0.36, 0.03, SVART, 0, 0.5, 0).rotation.x = Math.PI / 2;
      for (const [x, h, farg] of [[0, 0.44, 0xf26b1d], [-0.1, 0.28, 0xffb02e], [0.11, 0.32, 0xffb02e]]) {
        const laga = stenDel(fig, new THREE.ConeGeometry(0.1, h, 8), farg, x, 0.93 + h / 2, x ? 0.04 : 0, false);
        laga.rotation.z = -x * 2; laga.material.emissive.set(0x8a3a00);
      }
    },
    // Porjus: en damm med tre vattenstrålar och vatten bakom
    'hydro-dam'(fig) {
      stenDel(fig, lada(1.2, 0.07, 0.8), VATTEN, 0, 0.035, 0.05);
      stenDel(fig, lada(1.1, 0.62, 0.2), STEN, 0, 0.38, -0.08);
      stenDel(fig, lada(1.1, 0.54, 0.22), VATTEN, 0, 0.34, -0.29, false);
      stenDel(fig, lada(1.18, 0.07, 0.26), 0x8d8478, 0, 0.72, -0.08);
      for (const x of [-0.33, 0, 0.33]) {
        stenDel(fig, lada(0.15, 0.11, 0.02), SVART, x, 0.56, 0.025, false);
        ror(fig, [x, 0.56, 0.04], [x, 0.43, 0.2], 0.06, 0xd8f0fa, 0.07);
        ror(fig, [x, 0.43, 0.2], [x, 0.07, 0.3], 0.07, 0xd8f0fa, 0.095);
      }
      for (const x of [-0.53, 0.53]) stenDel(fig, lada(0.14, 0.9, 0.28), 0xb56a4a, x, 0.45, -0.08);
    },
    // Oljeborrtorn av trä
    'oil-derrick'(fig) {
      sockel(fig, 0.9, 0.8, 0xb08a5a);
      const NIV = [0.07, 0.45, 0.82, 1.2], bredd = y => 0.34 - (y - 0.07) * 0.23;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) ror(fig, [sx * bredd(0.07), 0.07, sz * bredd(0.07)], [sx * bredd(1.2), 1.2, sz * bredd(1.2)], 0.025, TRA);
      for (let i = 0; i < 3; i++) {
        const a = bredd(NIV[i]), b = bredd(NIV[i + 1]);
        for (const s of [-1, 1]) {
          for (const d of [-1, 1]) {
            ror(fig, [d * a, NIV[i], s * a], [-d * b, NIV[i + 1], s * b], 0.012, MORKT);
            ror(fig, [s * a, NIV[i], d * a], [s * b, NIV[i + 1], -d * b], 0.012, MORKT);
          }
        }
      }
      stenDel(fig, lada(0.2, 0.08, 0.2), MORKT, 0, 1.23, 0);
      stenDel(fig, new THREE.ConeGeometry(0.1, 0.22, 8), SVART, 0, 0.18, 0, false);
    },
    // Insulin: en spruta och en ampull
    'syringe-ampoule'(fig) {
      sockel(fig, 1.0, 0.4, 0x6f93a8);
      const s = new THREE.Group(); s.position.set(-0.18, 0.68, 0); s.rotation.z = -0.5; fig.add(s);
      stenDel(s, stolpe(0.11, 0.11, 0.58, 14), VITT, 0, 0, 0);
      stenDel(s, stolpe(0.115, 0.115, 0.28, 14), 0x8fd0ea, 0, -0.13, 0, false);
      stenDel(s, stolpe(0.01, 0.01, 0.25, 6), JARN, 0, -0.45, 0, false);
      stenDel(s, stolpe(0.03, 0.06, 0.07, 8), JARN, 0, -0.32, 0, false);
      stenDel(s, lada(0.32, 0.05, 0.12), JARN, 0, 0.31, 0);
      stenDel(s, stolpe(0.03, 0.03, 0.22, 8), JARN, 0, 0.42, 0);
      stenDel(s, stolpe(0.09, 0.09, 0.05, 12), JARN, 0, 0.55, 0);
      stenDel(fig, stolpe(0.15, 0.15, 0.36, 14), 0xe0b54a, 0.34, 0.25, 0.04);
      stenDel(fig, stolpe(0.152, 0.152, 0.15, 14), VITT, 0.34, 0.24, 0.04, false);
      stenDel(fig, stolpe(0.07, 0.1, 0.09, 12), VITT, 0.34, 0.47, 0.04);
      stenDel(fig, stolpe(0.085, 0.085, 0.07, 12), ROTT, 0.34, 0.55, 0.04);
    },
    // Pacemakern: en dosa med pulskurva och sladd
    'pacemaker-box'(fig) {
      sockel(fig, 0.8, 0.45);
      stenDel(fig, lada(0.95, 0.74, 0.3), 0xd9d4c6, 0, 0.44, 0);
      stenDel(fig, lada(0.8, 0.42, 0.02), 0x14351f, 0, 0.55, 0.155);
      const p = [[-0.37, 0.52], [-0.19, 0.52], [-0.12, 0.6], [-0.06, 0.52], [0.0, 0.72], [0.07, 0.4], [0.13, 0.52], [0.23, 0.59], [0.37, 0.52]];
      for (let i = 1; i < p.length; i++) ror(fig, [...p[i - 1], 0.18], [...p[i], 0.18], 0.018, 0x7dff8a);
      for (const x of [-0.24, 0.05]) skiva(fig, 0.07, 0.06, SVART, x, 0.2, 0.17);
      skiva(fig, 0.045, 0.05, ROTT, 0.3, 0.2, 0.17);
      ror(fig, [0.2, 0.81, 0], [0.2, 0.95, 0], 0.025, ROTT);
      ring(fig, 0.14, 0.022, ROTT, 0.34, 0.95, 0, Math.PI);
      ror(fig, [0.48, 0.95, 0], [0.56, 0.1, 0.05], 0.022, ROTT);
    },
    // P-pillret: rund tablettkarta
    'pill-blister-disc'(fig) {
      sockel(fig, 0.5, 0.3);
      skiva(fig, 0.55, 0.08, 0xf2a7b8, 0, 0.61, 0);
      skiva(fig, 0.2, 0.03, VITT, 0, 0.61, 0.05);
      for (let i = 0; i < 14; i++) {
        const v = i / 14 * Math.PI * 2;
        const p = stenDel(fig, halvklot(0.08), i % 7 ? VITT : 0xf2c232, Math.sin(v) * 0.4, 0.61 + Math.cos(v) * 0.4, 0.04);
        p.rotation.x = Math.PI / 2;
      }
    },
    // Artemisinin: en kvist sommarmalört med fint delade blad och små gula knoppar
    'wormwood-sprig'(fig) {
      stenDel(fig, stolpe(0.24, 0.18, 0.2, 12), 0xb56a4a, 0, 0.1, 0);
      ror(fig, [0, 0.18, 0], [0.03, 1.3, 0], 0.028, 0x4f6b2a, 0.012);
      for (const [y, l] of [[0.38, 0.48], [0.62, 0.4], [0.86, 0.3], [1.06, 0.2]]) for (const s of [-1, 1]) {
        const slut = [s * l, y + l * 0.6 + (s > 0 ? 0.04 : 0), 0.02];
        ror(fig, [0.01, y, 0], slut, 0.016, 0x4f6b2a);
        for (const t of [0.4, 0.65, 0.9]) {
          const x = s * l * t, yy = y + (slut[1] - y) * t;
          stenDel(fig, new THREE.OctahedronGeometry(0.065), 0x7fae4a, x, yy + 0.04, 0.03, false).scale.set(0.7, 1.3, 0.5);
        }
        stenDel(fig, new THREE.SphereGeometry(0.033, 8, 6), 0xf2d032, ...slut, false);
      }
      stenDel(fig, new THREE.SphereGeometry(0.045, 8, 6), 0xf2d032, 0.03, 1.32, 0, false);
    },
    // Chicago Pile-1: staplade svarta grafitblock i förskjutna lager, med stavar
    'graphite-pile'(fig) {
      sockel(fig, 1.15, 0.8, TRA);
      [6, 6, 5, 4, 3, 2].forEach((n, lager) => {
        for (let i = 0; i < n; i++) stenDel(fig, lada(0.16, 0.12, 0.62 - lager * 0.05), (i + lager) % 2 ? 0x2b2a2e : 0x4a484f,
          (i - (n - 1) / 2) * 0.17, 0.13 + lager * 0.125, 0, false).add(new THREE.LineSegments(
          new THREE.EdgesGeometry(lada(0.16, 0.12, 0.62 - lager * 0.05)), new THREE.LineBasicMaterial({ color: 0xb7ad97 })));
      });
      for (const x of [-0.17, 0.17]) ror(fig, [x, 0.6, 0.2], [x, 0.6, 0.55], 0.022, MASSING);
    },
    // Telstar 1: fasetterad kula med solceller och antennbälte
    'faceted-satellite'(fig) {
      sockel(fig, 0.45, 0.3);
      ror(fig, [0, 0.06, 0], [0, 0.3, 0], 0.025, JARN);
      stenDel(fig, new THREE.IcosahedronGeometry(0.46, 1), 0xd9dde2, 0, 0.74, 0);
      for (const [x, y] of [[-0.2, 0.95], [0.16, 0.98], [-0.25, 0.55], [0.22, 0.53]]) stenDel(fig, lada(0.14, 0.11, 0.03), 0x243b6b, x, y, 0.41, false);
      ring(fig, 0.47, 0.045, MASSING, 0, 0.74, 0).rotation.x = Math.PI / 2 + 0.12;
      ror(fig, [0, 1.18, 0], [0, 1.4, 0], 0.014, SVART);
      for (const s of [-1, 1]) ror(fig, [s * 0.4, 0.95, 0], [s * 0.62, 1.12, 0], 0.012, SVART);
    },
    // Webben: en skärm med understrukna länkar
    'hyperlink-screen'(fig) {
      sockel(fig, 0.6, 0.4, 0xb9b4a6);
      stenDel(fig, lada(0.16, 0.2, 0.1), 0xb9b4a6, 0, 0.16, -0.04);
      stenDel(fig, lada(1.15, 0.84, 0.14), 0xd9d4c6, 0, 0.66, -0.02);
      stenDel(fig, lada(1.0, 0.69, 0.02), VITT, 0, 0.66, 0.055);
      stenDel(fig, lada(0.6, 0.065, 0.01), SVART, -0.14, 0.91, 0.072, false);
      for (const [y, b, lank] of [[0.77, 0.82, false], [0.64, 0.56, true], [0.48, 0.82, false], [0.37, 0.4, true]]) {
        stenDel(fig, lada(b, lank ? 0.06 : 0.035, 0.01), lank ? 0x1d4fd0 : 0x8d8478, -0.44 + b / 2, y, 0.072, false);
        if (lank) stenDel(fig, lada(b, 0.022, 0.01), 0x1d4fd0, -0.44 + b / 2, y - 0.058, 0.072, false);
      }
    },
    // Fiberkabeln: en mantel med ett knippe glödande trådar
    'glowing-fiber-bundle'(fig) {
      sockel(fig, 0.6, 0.45);
      ror(fig, [0, 0.06, 0], [0, 0.55, 0], 0.17, 0x2457a8, 0.17, true);
      ror(fig, [0, 0.5, 0], [0, 0.6, 0], 0.185, JARN, 0.185, true);
      const FARG = [0x4fe0ff, 0xff6ad5, 0xffe45c, 0x7dff8a];
      for (let i = 0; i < 11; i++) {
        const v = i * 2.4, r = 0.26 + (i % 3) * 0.13;
        const mitt = [Math.cos(v) * r * 0.4, 0.92, Math.sin(v) * r * 0.4], topp = [Math.cos(v) * r * 1.3, 1.28 - r * 0.45, Math.sin(v) * r * 0.8];
        ror(fig, [Math.cos(v) * 0.08, 0.6, Math.sin(v) * 0.08], mitt, 0.015, FARG[i % 4]).material.emissive.set(FARG[i % 4]).multiplyScalar(0.4);
        ror(fig, mitt, topp, 0.015, FARG[i % 4]).material.emissive.set(FARG[i % 4]).multiplyScalar(0.4);
        const punkt = stenDel(fig, new THREE.SphereGeometry(0.04, 8, 6), FARG[i % 4], ...topp, false);
        punkt.material.emissive.set(FARG[i % 4]).multiplyScalar(0.7);
      }
    },
  };
}
