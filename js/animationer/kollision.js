// Kollisionen i animationen om Titanic (#4904): fartyget och isberget i samma skala, sedda på nära håll medan kameran är inne. Allt är en funktion av
// tiden. Gruppens enhet är fartygets längd (269 m), origo är platsen där skrovet möter isen, kursen före giren är +x och styrbord +z.
import { THREE } from '../globe.js';
import { atlantangare, isberg } from '../figurer-skepp.js';
import { mjuk, girVid } from './bana.js';

const HOJD = 1.9; // på avstånd är fartyget högre än det var, så att det syns; på nära håll är skalan rätt

/** traff: tidpunkten (ms) då skrovet möter isen, enligt fältet collision i spåret. */
export function kollision(traff) {
  const fartyg = new THREE.Group(), berg = new THREE.Group();
  atlantangare(fartyg); isberg(berg);
  const nara = ms => mjuk(traff - 2600, traff - 900, ms) * (1 - mjuk(traff + 2600, traff + 4100, ms));
  return {
    nara,
    bygg(fig) { berg.rotation.y = girVid(0).gir; fig.add(fartyg, berg); },
    rita(ms) {
      const k = nara(ms), { x, z, gir } = girVid((ms - traff) / 1000);
      fartyg.position.set(x * k, 0, z * k); fartyg.rotation.y = gir * k; fartyg.scale.y = HOJD + (1 - HOJD) * k;
      berg.visible = k > 0.02; berg.scale.setScalar(Math.max(0.01, mjuk(0.02, 0.5, k)));
    },
  };
}
