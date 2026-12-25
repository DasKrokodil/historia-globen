// En 3D-figur i en animation (#4904): lägger händelsens figur (fältet figure, formerna i js/figurer.js) på platsen där det började, ovanpå en scen
// som redan finns. Kameran går först nära så att utbrottet syns, och glider ut innan scenens egen rörelse börjar (play[0] i track). Bara former
// som har en egen rörelse (RORLIGA) visas så. Allt är en ren funktion av ms, så slutbilden, Stoppa och Spela om sköts av uppspelaren som vanligt.
// Visar scenen ett litet område (frame i track) står kameran stilla, och i stället krymper figuren till sin plats.
// Lugn rörelse visar bara slutbilden: då står figuren liten på sin plats, utan inzoomning.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { FORMER, VRIDNING } from '../figurer.js';
import { RORLIGA } from '../figurer-vulkan-och-vag.js';
import { kl, mjuk, vinkel } from './bana.js';

const NARA_PX = 150, NARA_PX_SMAL = 98, LITEN_PX = 46, LITEN_PX_SMAL = 38; // figurens bredd på skärmen, nära och under resten av animationen
const AVSTAND = 1.9, UT = 1800, UPP = 5; // kamerans avstånd från jordens mitt (klotradier) när den är nära, hur länge den glider ut (ms), och hur långt norr om platsen den siktar (grader), så att molnet ryms
const HOJD = 1.35, TRANGT = 130; // figurens höjd mot bredden, med moln, och den fria höjd (px) där slutbilden bara har rum för vulkanens egen skylt

/** Platsen [longitud, latitud] där figuren står: händelsens egen plats, eller vulkanen (första raden) när askan föll någon annanstans. */
export function figurPlats(post, handelse) {
  const { columns, rows } = post.track;
  return post.scene === 'nedfall' ? [rows[0][columns.indexOf('lon')], rows[0][columns.indexOf('lat')]] : handelse.location.coordinates;
}
/** Hur nära kameran är, 1–0, hur långt utbrottet har nått och hur mycket som har rasat, vid ms. start är play[0], och vid är hur långt efter den raset börjar. */
export function figurVid(ms, start, vid = 0) {
  return { nara: 1 - mjuk(start - UT, start, ms), utbrott: kl((ms - 900) / (start - UT - 900)), efter: mjuk(start + vid, start + vid + 3000, ms) };
}

export function medFigur(skapa, args) {
  const { globe, grupp, post, data, smal } = args, handelse = data.byId[post.event], at = figurPlats(post, handelse), start = post.track.play[0], form = RORLIGA.get(handelse.figure);
  const fig = new THREE.Group(), pos = latLonToVec3(at[1], at[0], R * 1.002), normal = pos.clone().normalize(), matt = new THREE.Matrix4(), varld = new THREE.Vector3();
  FORMER[form](fig, handelse, () => globe.invalidate());
  fig.traverse(o => { if (o.material) { o.material.transparent = true; o.renderOrder = 7; } }); // ovanpå scenens slöja eller våg, som annars täcker foten
  let nara = 0, slut = false, dolt = false;
  const marke = globe.markerGroup.children.find(m => m.userData.event?.id === post.event); // händelsens ring skulle sticka fram under figuren
  const fri = () => { const f = args.fri(); return smal() && f ? f[1] - f[0] : Infinity; };
  const stor = () => Math.min(smal() ? NARA_PX_SMAL : NARA_PX, Math.max(LITEN_PX_SMAL, fri() / HOJD));
  // Skyltarna göms när kameran är nära: där skulle de täcka figuren, och de har inget att berätta före play[0]. Platsens egen skylt står bredvid
  // den lilla figuren, utan prick. pa är vad scenen själv vill visa
  const skyltar = [];
  const inre = skapa({ ...args, etikett(plats, namn, tid, val) {
    const egen = vinkel(plats, at) <= 0.003;
    const lapp = args.etikett(plats, namn, tid, egen ? { ...val, dx: (val?.dx < 0 ? -1 : 1) * 28, dy: smal() && `${namn} ${tid}`.length > 28 ? 30 : val?.dy } : val), rad = { lapp, egen, pa: true };
    if (egen) lapp.tack(true); // en lång skylt får inte plats bredvid i mobilen och står under figuren
    skyltar.push(rad);
    return { ...lapp, visa(pa) { rad.pa = pa; visaSkylt(rad); } };
  } });
  const visaSkylt = s => s.lapp.visa(s.pa && nara < 0.05 && (s.egen || !slut || fri() > TRANGT));
  grupp.add(fig);

  return {
    ...inre,
    utanSken: true, // händelsens färgade sken skulle ligga runt vulkanen
    rita(ms) {
      const v = figurVid(ms, start, fig.userData.efterVid);
      nara = v.nara;
      slut = ms >= post.duration;
      fig.userData.rorelse(v.utbrott, v.efter, ms);
      const tid = inre.rita(ms);
      skyltar.forEach(visaSkylt);
      return tid;
    },
    /** Varje bildruta, också när besökaren vrider på slutbilden: figuren står upp på skärmen och är lika stor i alla zoomlägen. */
    folj() {
      if (marke?.visible) { marke.visible = false; dolt = true; }
      const skarmUpp = new THREE.Vector3(0, 1, 0).applyQuaternion(globe.group.getWorldQuaternion(new THREE.Quaternion()).invert());
      const upp = skarmUpp.clone().multiplyScalar(0.9).addScaledVector(normal, 0.45).normalize();
      const fram = normal.clone().addScaledVector(upp, -normal.dot(upp));
      if (fram.lengthSq() < 1e-9) fram.set(1, 0, 0).addScaledVector(upp, -upp.x);
      fram.normalize();
      fig.quaternion.setFromRotationMatrix(matt.makeBasis(upp.clone().cross(fram), upp, fram));
      fig.rotateY(VRIDNING[form] ?? 0.5);
      fig.position.copy(pos);
      const mitt = globe.project(pos);
      globe.canvas.dataset.animationsfigur = `${Math.round(mitt.x)},${Math.round(mitt.y)}`; // var figuren står, för proven
      const px = globe._pxWorld() * fig.getWorldPosition(varld).distanceTo(globe.camera.position) / globe.camera.position.z;
      const liten = smal() ? LITEN_PX_SMAL : LITEN_PX;
      const bredd = px * (liten + (stor() - liten) * nara);
      fig.scale.setScalar(bredd);
      // Lite mot kameran längs synlinjen, så att klotet inte skär av markens bakkant; på skärmen står figuren kvar på platsen
      fig.position.addScaledVector(globe.camera.position.clone().applyQuaternion(globe.group.getWorldQuaternion(new THREE.Quaternion()).invert()).sub(pos).normalize(), bredd * 0.7);
      // I mobilen står figuren lite längre ned medan den är stor, om molnet annars skulle gå in under sidhuvudet
      const f = smal() && nara && args.fri(), y = f && globe.project(pos).y;
      if (f) fig.position.addScaledVector(skarmUpp, -px * nara * Math.max(0, Math.min(f[1] - 24 - y, f[0] + stor() * HOJD - y)));
    },
    /** Animationen stängs eller börjar om: händelsens märke kommer tillbaka. */
    slut() { if (dolt) marke.visible = true; delete globe.canvas.dataset.animationsfigur; },
    kamera(ms) {
      const k = inre.kamera(ms), n = figurVid(ms, start).nara;
      if (k.ram) return k;
      if (!n) return { ...k, foljZoom: true };
      const nara = Math.max(k.zoom, globe.baseDist / AVSTAND); // samma zoomtal betyder olika avstånd på dator och mobil
      return { ...k, lat: k.lat + (at[1] + UPP * stor() / (smal() ? NARA_PX_SMAL : NARA_PX) - k.lat) * n, lon: k.lon + ((at[0] - k.lon + 540) % 360 - 180) * n, zoom: k.zoom * (nara / k.zoom) ** n, max: nara, utanMarkorer: true, foljZoom: true };
    },
  };
}
