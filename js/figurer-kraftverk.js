// Kärnkraftverket i Tjernobyl som 3D-figur (#4904): provläget 3D-figurer och animationen nedfall. Förenklat efter händelsens eget flygfoto
// (IAEA Imagebank): block 3 och block 4 på var sin sida om en randig skorsten i en fackverksställning, och en lång låg turbinhall längs framsidan.
// Fotot är svartvitt, så färgerna är valda här. En illustration, ingen skalmodell. Inga människor. Reglerna för en figur står i js/figurer-delar.js.
import { THREE } from './globe.js';
import { stenDel, lada, stolpe } from './figurer-delar.js';

const VAGG = 0xd8d2c4, TAK = 0x5d5a55, MORK = 0x2b2622, MARK = 0x8d8478, BLOCK = 0.52; // BLOCK: blockens avstånd från skorstenen

/** Kraftverket. userData.hel är taket och de övre väggarna på block 4, userData.trasig det som är kvar när de är borta (dolt från början). */
export function karnkraftverk(fig) {
  const del = (b, h, d, farg, x, y, z, kant = true, i = fig) => stenDel(i, lada(b, h, d), farg, x, y, z, kant);
  del(1.9, 0.03, 0.96, MARK, 0, 0.015, 0);
  // Turbinhallen: lång och låg, med ett band av fönster
  del(1.72, 0.2, 0.28, VAGG, 0, 0.13, 0.28);
  del(1.74, 0.025, 0.3, TAK, 0, 0.24, 0.28);
  del(1.66, 0.045, 0.01, MORK, 0, 0.15, 0.422, false);
  // Reaktorblocken, med en högre sal över reaktorn
  for (const x of [-BLOCK, BLOCK]) {
    del(0.62, 0.38, 0.4, VAGG, x, 0.22, -0.07);
    for (const y of [0.29, 0.35]) del(0.54, 0.022, 0.01, MORK, x, y, 0.134, false);
  }
  const sal = i => { del(0.4, 0.2, 0.32, VAGG, 0, 0.1, 0, true, i); del(0.42, 0.025, 0.34, TAK, 0, 0.21, 0, true, i); };
  const block3 = new THREE.Group(), hel = new THREE.Group(), trasig = new THREE.Group();
  block3.position.set(-BLOCK, 0.41, -0.09); hel.position.set(BLOCK, 0.41, -0.09); trasig.position.copy(hel.position);
  sal(block3); sal(hel);
  // Block 4 efteråt: ett mörkt hål, resterna av väggarna och bråte
  del(0.36, 0.012, 0.28, MORK, 0, 0.007, 0, false, trasig);
  for (const [b, h, d, x, z, v] of [[0.09, 0.15, 0.025, -0.16, -0.15, 0.1], [0.12, 0.08, 0.025, 0.02, -0.15, -0.14], [0.06, 0.12, 0.025, 0.17, -0.15, 0.2], [0.025, 0.1, 0.12, -0.2, -0.07, 0.12], [0.025, 0.06, 0.1, 0.2, 0.03, -0.2], [0.13, 0.055, 0.025, -0.12, 0.15, 0.1], [0.08, 0.035, 0.025, 0.12, 0.15, -0.2]])
    del(b, h, d, VAGG, x, h / 2, z, true, trasig).rotation.z = v;
  for (const [x, z, v] of [[-0.1, 0.02, 0.5], [0.05, -0.06, -0.7], [0.13, 0.07, 0.3], [-0.03, 0.1, -0.35]]) del(0.17, 0.014, 0.018, TAK, x, 0.035, z, false, trasig).rotation.set(0.2, v, v * 0.6);
  trasig.visible = false;
  fig.add(block3, hel, trasig);
  // Mellandelen och skorstenen: breda ljusa och mörka band, och ställningen runt den
  del(0.42, 0.42, 0.34, VAGG, 0, 0.24, -0.09);
  del(0.44, 0.025, 0.36, TAK, 0, 0.46, -0.09);
  const FOT = 0.47, HOJD = 0.78, BAND = 8, Z = -0.09;
  for (let i = 0; i < BAND; i++) stenDel(fig, stolpe(0.05, 0.05, HOJD / BAND, 14), i % 2 ? 0x8a2f25 : 0xf1ece0, 0, FOT + (i + 0.5) * HOJD / BAND, Z, false);
  const bredd = u => 0.13 - 0.055 * u, horn = (k, u) => { const v = (k + 0.5) * Math.PI / 2, r = bredd(u) * Math.SQRT2 * 0.8; return new THREE.Vector3(Math.cos(v) * r, FOT + u * HOJD * 0.86, Z + Math.sin(v) * r); };
  const linjer = [], N = 5;
  for (let k = 0; k < 4; k++) for (let j = 0; j < N; j++) linjer.push(horn(k, j / N), horn(k, (j + 1) / N), horn(k, j / N), horn(k + 1, (j + 1) / N), horn(k, (j + 1) / N), horn(k + 1, (j + 1) / N));
  fig.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linjer), new THREE.LineBasicMaterial({ color: 0x3b2813 })));
  // Benen är också smala stolpar, så att ställningen syns på en liten skärm
  for (let k = 0; k < 4; k++) { const a = horn(k, 0), b = horn(k, 1), m = stenDel(fig, stolpe(0.007, 0.009, a.distanceTo(b), 5), MORK, 0, 0, 0, false); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
  Object.assign(fig.userData, { hel, trasig });
}
