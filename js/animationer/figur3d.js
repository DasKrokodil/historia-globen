// En 3D-figur som rör sig i en animation (#4904): byggs med delarna i js/figurer-delar.js, är lika stor på skärmen i alla zoomlägen och ses från sidan
// och lite uppifrån. mark: figuren går på land och står på marken som de stilla figurerna (js/figurer-mark.js), med lutning och skugga. Figurens regler: +y är upp, fören (eller nosen) ligger åt +x, basen i y = 0 och längden är ungefär 1.
import { THREE } from '../globe.js';
import { MARK, markskugga, stallPaMarken } from '../figurer-mark.js';

export function figur3d(bygg, { globe, grupp, mark = false }) {
  const fig = new THREE.Group();
  bygg(fig);
  const skugga = mark && markskugga(fig, -0.5);
  if (skugga) grupp.add(skugga);
  grupp.add(fig);
  const lagen = new Map(); // materialens egna lägen, så att en tonad figur blir hel igen
  for (const g of [fig, skugga]) if (g) g.traverse(o => { if (o.material) lagen.set(o.material, o.material.transparent); });
  let syns = 1, lage = null;
  return {
    fig,
    /** Figuren ska stå på punkten p (på klotets yta) och vara px pixlar lång på skärmen. lut: hur mycket den ses uppifrån. bild() ritar den där. */
    placera(p, px, vridning, lut = 0.45, framat = 0.6) { lage = { p: p.clone(), px, vridning, lut, framat }; },
    /** Punkten mitt i figuren, i klotets koordinater. */
    mitt: () => fig.position.clone().add(new THREE.Vector3(0, 0.35, 0).applyQuaternion(fig.quaternion).multiplyScalar(fig.scale.x)),
    /** Varje bildruta, också när animationen är slut: figuren står rakt upp i bilden hur besökaren än vrider och zoomar klotet. */
    bild() {
      if (!lage) return;
      const { p, px, vridning, lut, framat } = lage;
      const tillbaka = globe.group.getWorldQuaternion(new THREE.Quaternion()).invert(), { camera } = globe;
      fig.visible = syns > 0 && globe.project(p).facing > (mark ? 0.1 : 0.02); // den som går skulle längre ut se ut att stå utanför klotet
      if (skugga) skugga.visible = fig.visible;
      if (!fig.visible) return;
      const till = globe.group.worldToLocal(camera.position.clone()).sub(p), avstand = till.length(), mot = till.normalize();
      const bild = px * 2 * Math.tan(camera.fov * Math.PI / 360) / (globe.canvas.clientHeight || 1), langd = bild * avstand / (1 + bild * (framat - 0.6)); // framat: figurens längder från punkten mot kameran, utan att den blir större i bilden
      const upprest = new THREE.Vector3(0, 1, 0).applyQuaternion(tillbaka);
      if (skugga) stallPaMarken(fig, skugga, { plats: p.clone().setLength(MARK), mot, skarmUpp: upprest, bredd: langd });
      const marken = skugga && fig.quaternion.clone();
      // Rakt upp i bilden och lutad lite mot betraktaren, så att däcket syns: samma vy var på klotet figuren än är
      const upp = upprest.clone().addScaledVector(mot, mark ? 0.25 : lut).normalize();
      const fram = mot.clone().addScaledVector(upp, -mot.dot(upp)).normalize(), hoger = upp.clone().cross(fram);
      fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(hoger, upp, fram));
      if (skugga) fig.quaternion.slerp(marken, 0.3); // en som går lutar bara lite med marken: vid klotets kant skulle han annars se ut att ligga ner
      fig.rotateY(vridning);
      // Lite närmare kameran längs siktlinjen: annars skär den bortvända änden in i klotet
      if (!skugga) fig.position.copy(p).addScaledVector(mot, langd * framat);
      fig.scale.setScalar(langd);
    },
    /** Högsta punkten mitt i figuren, i klotets koordinater. */
    topp: () => fig.position.clone().add(new THREE.Vector3(0, 1, 0).applyQuaternion(fig.quaternion).multiplyScalar(fig.scale.x)),
    tona(del) {
      if (del === syns) return;
      syns = del;
      for (const [m, genomskinlig] of lagen) { m.transparent = genomskinlig || del < 1; m.opacity = del; m.needsUpdate = true; }
    },
  };
}
