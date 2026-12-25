// Provläget 3D-figurer (#4904): föremål till de stilla minnena och spridningsanimationerna. Samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1. Förenklade former; illustrationer, inte skalenliga. Inga människor, inga offer, ingen eld eller rök, ingen rörelse.
// Vad varje form bygger på står i docs/beslut/2026-12-25-figurer-stilla-minnen-4904.md.
import { THREE } from './globe.js';

export function minnen({ stenDel, lada, stolpe, halvklot }) {
  const BETONG = 0xbdb9ae, SKUGGA = 0x8f8b82, SOCKEL = 0x8d8478, VITT = 0xf6f3ea, STAL = 0xb9c0c4, MORKT = 0x3b2813;
  return {
    // Berlinmuren: fyra betongelement med rör överst, som muren såg ut 1989. Inget klotter och ingen öppning
    'concrete-wall'(fig) {
      stenDel(fig, lada(1.16, 0.05, 0.56), SKUGGA, 0, 0.025, 0);
      for (let i = 0; i < 4; i++) {
        const x = -0.405 + i * 0.27;
        stenDel(fig, lada(0.26, 0.76, 0.09), BETONG, x, 0.43, 0);
        stenDel(fig, lada(0.26, 0.05, 0.3), BETONG, x, 0.075, 0.12); // elementets fot
      }
      stenDel(fig, stolpe(0.085, 0.085, 1.1, 14), 0xd2cec3, 0, 0.84, 0, false).rotation.z = Math.PI / 2;
    },
    // Valurna: låda med springa i locket och en vikt valsedel på väg ner
    'ballot-box'(fig) {
      stenDel(fig, lada(0.9, 0.06, 0.66), SOCKEL, 0, 0.03, 0);
      stenDel(fig, lada(0.74, 0.56, 0.5), 0x66706c, 0, 0.34, 0);
      stenDel(fig, lada(0.82, 0.08, 0.58), 0x4c5552, 0, 0.66, 0);
      stenDel(fig, lada(0.44, 0.012, 0.07), 0x1d1b18, 0, 0.705, 0, false);
      stenDel(fig, lada(0.36, 0.42, 0.025), VITT, 0, 0.87, 0);
      for (const y of [0.98, 0.88, 0.78]) { // rader på sedeln, utan text och partier
        stenDel(fig, lada(0.17, 0.022, 0.01), SKUGGA, -0.05, y, 0.016, false);
        stenDel(fig, lada(0.05, 0.05, 0.01), MORKT, 0.11, y, 0.016, false);
      }
    },
    // Smittkoppsvaccinet: den tvåuddade nålen bredvid en ampull
    'bifurcated-needle'(fig) {
      stenDel(fig, lada(0.96, 0.06, 0.46), SOCKEL, 0, 0.03, 0);
      const nal = new THREE.Group(); nal.position.set(-0.2, 0.06, 0); nal.rotation.z = 0.12; fig.add(nal);
      stenDel(nal, stolpe(0.05, 0.05, 0.86, 10), STAL, 0, 0.43, 0, false);
      stenDel(nal, stolpe(0.085, 0.05, 0.12, 10), STAL, 0, 0.92, 0, false).scale.z = 0.6; // plattas ut före klykan
      for (const s of [-1, 1]) stenDel(nal, stolpe(0.01, 0.034, 0.2, 8), STAL, s * 0.052, 1.07, 0, false);
      stenDel(fig, stolpe(0.17, 0.17, 0.42, 16), 0xd9c08a, 0.24, 0.27, 0, false);
      stenDel(fig, stolpe(0.174, 0.174, 0.18, 16), VITT, 0.24, 0.25, 0, false);
      stenDel(fig, stolpe(0.08, 0.17, 0.1, 16), 0xd9c08a, 0.24, 0.53, 0, false);
      stenDel(fig, stolpe(0.1, 0.1, 0.09, 16), SKUGGA, 0.24, 0.62, 0, false);
    },
    // Hiroshima: ruinen av industrihallen som den står bevarad, med kupolens stålskelett. Ingen eld och ingen rök
    'dome-ruin'(fig) {
      const VAGG = 0xb3a48c, TEGEL = 0x93735c, STAL2 = 0x5d5650;
      stenDel(fig, lada(1.2, 0.05, 0.6), SKUGGA, 0, 0.025, 0);
      for (const [x, h, b] of [[-0.46, 0.3, 0.2], [-0.27, 0.42, 0.18], [0.27, 0.46, 0.18], [0.46, 0.26, 0.2]]) { // ytterväggarna, olika höga
        stenDel(fig, lada(b, h, 0.3), x < 0 ? VAGG : TEGEL, x, 0.05 + h / 2, 0);
        stenDel(fig, lada(0.08, 0.13, 0.01), MORKT, x, 0.19, 0.153, false);
      }
      stenDel(fig, stolpe(0.2, 0.22, 0.68, 12), VAGG, 0, 0.39, 0.03);
      for (const v of [-0.6, 0, 0.6]) for (const y of [0.22, 0.52]) stenDel(fig, lada(0.07, 0.14, 0.02), MORKT, Math.sin(v) * 0.212, y, 0.03 + Math.cos(v) * 0.212, false).rotation.y = v;
      for (let k = 0; k < 6; k++) stenDel(fig, new THREE.TorusGeometry(0.2, 0.011, 5, 16, Math.PI), STAL2, 0, 0.73, 0.03, false).rotation.y = k * Math.PI / 6; // spanten
      for (const [r, y] of [[0.2, 0.73], [0.165, 0.845], [0.095, 0.906]]) stenDel(fig, new THREE.TorusGeometry(r, 0.01, 5, 20), STAL2, 0, y, 0.03, false).rotation.x = Math.PI / 2;
    },
    // Nagasaki: den trekantiga svarta stenpelaren som märker ut platsen under explosionen
    'black-pillar'(fig) {
      stenDel(fig, stolpe(0.5, 0.5, 0.05, 24), 0xa9a498, 0, 0.025, 0, false);
      stenDel(fig, stolpe(0.34, 0.34, 0.06, 24), 0xc6c0b2, 0, 0.08, 0, false);
      const pelare = stenDel(fig, stolpe(0.17, 0.17, 1.05, 3), 0x2b2c30, 0, 0.635, 0);
      pelare.children[0].material.color.set(0x77787c); // ljus kant, annars syns inte att den är trekantig
    },
    // World Trade Center före den 11 september 2001: två hela, lika breda torn, antenn bara på det norra
    'square-towers'(fig) {
      stenDel(fig, lada(1, 0.05, 0.62), SOCKEL, 0, 0.025, 0);
      for (const [x, z, h] of [[-0.2, -0.1, 1.2], [0.2, 0.1, 1.195]]) {
        stenDel(fig, lada(0.24, h, 0.24), 0xc9cdcf, x, 0.05 + h / 2, z);
        for (let k = -2; k <= 2; k++) { // de smala fönstren mellan pelarna
          stenDel(fig, lada(0.014, h - 0.06, 0.004), 0x7d868c, x + k * 0.044, 0.05 + h / 2, z + 0.122, false);
          stenDel(fig, lada(0.004, h - 0.06, 0.014), 0x7d868c, x - 0.122, 0.05 + h / 2, z + k * 0.044, false);
        }
      }
      stenDel(fig, stolpe(0.006, 0.014, 0.3, 6), 0x6b7074, -0.2, 1.4, -0.1, false);
    },
    // Phnom Penh: ett av skolhusen som blev fängelset S-21, tre våningar med öppna korridorer. Ingen taggtråd, inga fångar
    'school-block'(fig) {
      const PUTS = 0xd8d2c0, KORRIDOR = 0x7a7468;
      stenDel(fig, lada(1.24, 0.04, 0.5), SKUGGA, 0, 0.02, 0);
      stenDel(fig, lada(1.1, 0.72, 0.26), KORRIDOR, 0, 0.4, -0.05);
      for (let v = 0; v <= 3; v++) stenDel(fig, lada(1.14, 0.035, 0.4), PUTS, 0, 0.06 + v * 0.235, 0);
      for (let v = 0; v < 3; v++) {
        if (v) stenDel(fig, lada(1.12, 0.075, 0.02), PUTS, 0, 0.115 + v * 0.235, 0.185, false); // räcket
        for (let i = 0; i < 7; i++) stenDel(fig, lada(0.035, 0.2, 0.035), PUTS, -0.54 + i * 0.18, 0.178 + v * 0.235, 0.18, false);
        for (let i = 0; i < 6; i++) stenDel(fig, lada(0.07, 0.15, 0.01), MORKT, -0.45 + i * 0.18, 0.155 + v * 0.235, 0.083, false);
      }
      for (const x of [-0.56, 0.56]) stenDel(fig, lada(0.03, 0.74, 0.4), PUTS, x, 0.41, 0);
    },
    // Ouidah: det portugisiska fortet, låg fyrkant med ett torn i varje hörn, kyrka och bostadshus, som det är restaurerat
    'corner-tower-fort'(fig) {
      const KALK = 0xe9e2d0, TAK = 0x9a5a42;
      stenDel(fig, lada(1.24, 0.04, 1.06), 0xa88d62, 0, 0.02, 0);
      for (const z of [-0.42, 0.42]) stenDel(fig, lada(0.96, 0.2, 0.06), KALK, 0, 0.14, z);
      for (const x of [-0.5, 0.5]) stenDel(fig, lada(0.06, 0.2, 0.8), KALK, x, 0.14, 0);
      for (const x of [-0.5, 0.5]) for (const z of [-0.42, 0.42]) {
        stenDel(fig, stolpe(0.11, 0.12, 0.36, 12), KALK, x, 0.22, z);
      }
      stenDel(fig, lada(0.16, 0.15, 0.02), MORKT, 0, 0.115, 0.452, false); // porten
      const hus = (b, h, d, x, z) => {
        stenDel(fig, lada(b, h, d), KALK, x, 0.04 + h / 2, z);
        const gavel = new THREE.Shape(); gavel.moveTo(-d / 2 - 0.02, 0); gavel.lineTo(d / 2 + 0.02, 0); gavel.lineTo(0, 0.13);
        const geo = new THREE.ExtrudeGeometry(gavel, { depth: b + 0.04, bevelEnabled: false }); geo.translate(0, 0, -b / 2 - 0.02); geo.rotateY(Math.PI / 2);
        stenDel(fig, geo, TAK, x, 0.04 + h, z);
      };
      hus(0.52, 0.34, 0.26, -0.08, -0.12); hus(0.2, 0.22, 0.24, 0.33, 0.1);
    },
    // Digerdöden: en genuesisk galär, lång och låg, med rad av åror och ett latinsegel. Ingen ombord
    galley(fig) {
      const TRA = 0x6e4a26, SEGEL = 0xf1e3c0;
      const skrov = new THREE.Shape(); // sett uppifrån, fören åt höger
      skrov.moveTo(-0.6, -0.05); skrov.quadraticCurveTo(-0.1, -0.15, 0.4, -0.06); skrov.lineTo(0.62, 0); skrov.lineTo(0.4, 0.06); skrov.quadraticCurveTo(-0.1, 0.15, -0.6, 0.05);
      const geo = new THREE.ExtrudeGeometry(skrov, { depth: 0.13, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
      stenDel(fig, geo, TRA, 0, 0.06, 0);
      stenDel(fig, stolpe(0.008, 0.02, 0.24, 6), MORKT, 0.7, 0.2, 0, false).rotation.z = -1.4; // sporren
      stenDel(fig, lada(0.18, 0.12, 0.15), 0x8a5f32, -0.5, 0.25, 0); // akterkastellet
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) stenDel(fig, stolpe(0.009, 0.009, 0.32, 5), 0xc9a368, -0.33 + i * 0.08, 0.1, s * 0.22, false).rotation.x = -s * 1.05;
      stenDel(fig, stolpe(0.014, 0.02, 0.72, 6), MORKT, 0.06, 0.54, 0, false);
      const duk = new THREE.Shape(); duk.moveTo(0.44, 0.34); duk.lineTo(-0.36, 1.12); duk.quadraticCurveTo(-0.34, 0.62, -0.3, 0.42); duk.quadraticCurveTo(0.08, 0.3, 0.44, 0.34);
      const segel = new THREE.ExtrudeGeometry(duk, { depth: 0.012, bevelEnabled: false });
      stenDel(fig, segel, SEGEL, 0, 0, 0.03);
      stenDel(fig, stolpe(0.012, 0.016, 1.2, 6), MORKT, 0.03, 0.74, 0.03, false).rotation.z = Math.atan2(0.8, 0.78);
    },
    // Spanska sjukan: ett förenklat influensavirus, klot med två sorters taggar
    'flu-virus'(fig) {
      const mitt = new THREE.Vector3(0, 0.56, 0), n = 44;
      const klot = stenDel(fig, new THREE.SphereGeometry(0.36, 20, 14), 0x7f9a94, 0, 0.56, 0, false); klot.material.flatShading = false;
      for (let i = 0; i < n; i++) {
        const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), v = i * 2.39996, ut = new THREE.Vector3(Math.cos(v) * r, y, Math.sin(v) * r);
        const na = i % 5 === 0; // ungefär var femte tagg är den andra sorten, med bred topp
        const tagg = stenDel(fig, na ? stolpe(0.045, 0.014, 0.13, 8) : stolpe(0.026, 0.02, 0.14, 6), na ? 0xc98a3c : 0x4f6d73, 0, 0, 0, false);
        tagg.position.copy(mitt).addScaledVector(ut, 0.42); tagg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ut);
      }
    },
    // Bantuexpansionen: lerkärl av urewetyp med avfasad mynning, streckad hals, band på buken och grop i bottnen
    'dimple-pot'(fig) {
      const LERA = 0xa8683f, STRECK = 0x4a2a18;
      const punkt = profil => profil.map(([r, y]) => new THREE.Vector2(r, y));
      stenDel(fig, stolpe(0.42, 0.44, 0.05, 20), SOCKEL, 0, 0.025, 0, false);
      const karl = stenDel(fig, new THREE.LatheGeometry(punkt([[0.02, 0.1], [0.12, 0.06], [0.3, 0.18], [0.42, 0.4], [0.4, 0.58], [0.27, 0.72], [0.25, 0.8], [0.34, 0.98], [0.3, 1], [0.2, 0.82]]), 28), LERA, 0, 0, 0, false);
      karl.material.side = THREE.DoubleSide; karl.material.flatShading = false;
      for (const [r, y] of [[0.425, 0.42], [0.418, 0.5], [0.4, 0.58]]) stenDel(fig, new THREE.TorusGeometry(r, 0.012, 5, 32), STRECK, 0, y, 0, false).rotation.x = Math.PI / 2;
      for (let i = 0; i < 24; i++) { const v = i / 24 * Math.PI * 2, m = stenDel(fig, lada(0.014, 0.13, 0.012), STRECK, Math.sin(v) * 0.262, 0.765, Math.cos(v) * 0.262, false); m.rotation.set(0, v, 0.5, 'YXZ'); }
    },
  };
}
