// En 3D-figur i en animation (#4904): lägger händelsens figur (fältet figure, formerna i js/figurer.js) på platsen där det började, ovanpå en scen
// som redan finns. Kameran går först nära så att utbrottet syns, och glider ut innan scenens egen rörelse börjar (play[0] i track). Bara former
// som har en egen rörelse (RORLIGA) visas så. Allt är en ren funktion av ms, så slutbilden, Stoppa och Spela om sköts av uppspelaren som vanligt.
// Lugn rörelse visar bara slutbilden: då står figuren liten på sin plats, utan inzoomning.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { FORMER, VRIDNING } from '../figurer.js';
import { kl, mjuk, vinkel } from './bana.js';

const NARA_PX = 150, NARA_PX_SMAL = 98, LITEN_PX = 46, LITEN_PX_SMAL = 38; // figurens bredd på skärmen, nära och under resten av animationen
const AVSTAND = 1.9, UT = 1800, UPP = 5; // kamerans avstånd från jordens mitt (klotradier) när den är nära, hur länge den glider ut (ms), och hur långt norr om platsen den siktar (grader), så att molnet ryms

/** Platsen [longitud, latitud] där figuren står: vågens startpunkt, nedfallets första rad eller händelsens egen plats. */
export function figurPlats(post, handelse) {
  const { origin, columns, rows } = post.track;
  if (post.scene === 'nedfall') return [rows[0][columns.indexOf('lon')], rows[0][columns.indexOf('lat')]];
  return origin ? [origin[1], origin[0]] : handelse.location.coordinates;
}
/** Hur nära kameran är, 1–0, hur långt utbrottet har nått och hur mycket som har rasat, vid ms. start är play[0]. */
export function figurVid(ms, start) {
  return { nara: 1 - mjuk(start - UT, start, ms), utbrott: kl((ms - 900) / (start - UT - 900)), efter: mjuk(start, start + 3000, ms) };
}

export function medFigur(skapa, args) {
  const { globe, grupp, post, data, smal } = args, handelse = data.byId[post.event], at = figurPlats(post, handelse), start = post.track.play[0];
  const fig = new THREE.Group(), pos = latLonToVec3(at[1], at[0], R * 1.002), normal = pos.clone().normalize(), matt = new THREE.Matrix4(), varld = new THREE.Vector3();
  FORMER[handelse.figure](fig, handelse, () => globe.invalidate());
  fig.traverse(o => { if (o.material) { o.material.transparent = true; o.renderOrder = 6; } }); // ovanpå scenens slöja eller våg, som annars täcker foten
  let nara = 0;
  // Platsens skylt står bredvid den lilla figuren och göms när kameran är nära, där den skulle täcka figuren. Pricken göms
  let skylt = null;
  const inre = skapa({ ...args, etikett(plats, namn, tid, val) {
    if (vinkel(plats, at) > 0.003) return args.etikett(plats, namn, tid, val);
    skylt = args.etikett(plats, namn, tid, { ...val, dx: (val?.dx < 0 ? -1 : 1) * 28 });
    skylt.tack(true);
    return skylt;
  } });
  grupp.add(fig);

  return {
    ...inre,
    utanSken: true, // händelsens färgade sken skulle ligga runt vulkanen
    rita(ms) {
      const v = figurVid(ms, start);
      nara = v.nara;
      skylt?.visa(nara < 0.05);
      fig.userData.rorelse(v.utbrott, v.efter, ms);
      return inre.rita(ms);
    },
    /** Varje bildruta, också när besökaren vrider på slutbilden: figuren står upp på skärmen och är lika stor i alla zoomlägen. */
    folj() {
      const upp = new THREE.Vector3(0, 1, 0).applyQuaternion(globe.group.getWorldQuaternion(new THREE.Quaternion()).invert()).multiplyScalar(0.9).addScaledVector(normal, 0.45).normalize();
      const fram = normal.clone().addScaledVector(upp, -normal.dot(upp));
      if (fram.lengthSq() < 1e-9) fram.set(1, 0, 0).addScaledVector(upp, -upp.x);
      fram.normalize();
      fig.quaternion.setFromRotationMatrix(matt.makeBasis(upp.clone().cross(fram), upp, fram));
      fig.rotateY(VRIDNING[handelse.figure] ?? 0.5);
      fig.position.copy(pos);
      const px = globe._pxWorld() * fig.getWorldPosition(varld).distanceTo(globe.camera.position) / globe.camera.position.z;
      const [liten, stor] = smal() ? [LITEN_PX_SMAL, NARA_PX_SMAL] : [LITEN_PX, NARA_PX];
      fig.scale.setScalar(px * (liten + (stor - liten) * nara));
    },
    kamera(ms) {
      const k = inre.kamera(ms), n = figurVid(ms, start).nara;
      if (!n || k.ram) return k;
      const nara = Math.max(k.zoom, globe.baseDist / AVSTAND); // samma zoomtal betyder olika avstånd på dator och mobil
      return { ...k, lat: k.lat + (at[1] + UPP - k.lat) * n, lon: k.lon + ((at[0] - k.lon + 540) % 360 - 180) * n, zoom: k.zoom * (nara / k.zoom) ** n, max: nara, utanMarkorer: true };
    },
  };
}
