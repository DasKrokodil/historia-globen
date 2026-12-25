// Kollisionen i animationen om Titanic (#4904): fartyget och isberget i samma skala, sedda på nära håll medan kameran är inne. Allt är en funktion av
// tiden. Gruppens enhet är fartygets längd (269 m), origo är platsen där skrovet möter isen, kursen före giren är +x och styrbord +z.
import { THREE } from '../globe.js';
import { atlantangare, isberg } from '../figurer-skepp.js';
import { girVid, krockVid, naraVid } from './bana.js';

const MITT = 0.2; // flyttar scenen så att fartyget ligger mitt i bilden
const HOJD = 1.9; // på avstånd är fartyget högre än det var, så att det syns; på nära håll är skalan rätt

/** traff: tidpunkten (ms) då skrovet möter isen, enligt fältet collision i spåret. */
export function kollision(traff) {
  const fartyg = new THREE.Group(), berg = new THREE.Group();
  atlantangare(fartyg); isberg(berg);
  const is = []; berg.traverse(o => { if (o.material) is.push(o.material); });
  const nara = ms => naraVid(ms, traff);
  return {
    nara,
    bygg(fig) { berg.rotation.y = girVid(0).gir; fig.add(fartyg, berg); },
    /** k: hur nära kameran är; 0 hela tiden om besökaren har tagit över klotet. */
    rita(ms, k = nara(ms)) {
      const { x, z, gir, p, syns } = krockVid(ms, traff, k);
      fartyg.position.set(x + MITT * p, 0, z - MITT * 0.4 * p); fartyg.rotation.y = gir; fartyg.scale.y = HOJD + (1 - HOJD) * k;
      berg.position.set(MITT, 0, -MITT * 0.4); berg.visible = syns > 0;
      for (const m of is) { m.transparent = true; m.opacity = syns; }
    },
  };
}
