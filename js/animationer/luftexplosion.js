// Animationen meteor (#4739) för en luftexplosion som ingen mätte: Tunguska 1908. Banan i track är en beräknad modell och riktningen har ett
// spann, så osäkerheten ritas som en kil på marken. Efter explosionen växer en ring till den yta där skogen föll (ritad som en cirkel
// med samma yta) och vidare till platserna i places. Rutan visar höjd och avstånd i stället för klockslag, eftersom inga tider är uppmätta.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, formatDecimal } from '../model.js';
import { ui } from '../i18n.js';
import { kl, mjuk, radVid, vinkel, flytta } from './bana.js';
import { kurva, spar } from './kropp.js';
import { meteor3d, skog3d } from '../figurer-himmel.js';

const [SEK, LON, LAT, KM] = [0, 1, 2, 3], JORDRADIE = 6371; // kolumnerna i track
/** Nedfarten mellan START och NERE, ringen över skogen till FALLD och ut till den yttersta platsen till SLUT (millisekunder). */
export const START = 3600, NERE = 9000, FALLD = 12600, SLUT = 17000;

export function luftexplosion({ globe, grupp, post, farg, etikett, smal }) {
  const { rows: rader, burst, places } = post.track, sista = rader.length - 1, mal = rader[sista], mitt = [mal[LON], mal[LAT]];
  const bana = kurva(rader.map(r => latLonToVec3(r[LAT], r[LON], R * (1 + r[KM] / JORDRADIE))));
  const rok = spar(bana, { color: farg('--parchment'), radie: 0.0004, opacity: 1 }), kant = spar(bana, { color: farg('--night'), radie: 0.0009, opacity: 0.8 });
  kant.renderOrder = 4; rok.renderOrder = 5;
  const meteor = meteor3d({ radie: 0.0015, langd: 0.011 });
  grupp.add(kant, rok, meteor);

  const yta = (geo, namn, ordning) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); m.renderOrder = ordning; return m; };
  // Kilen: från explosionen åt de håll kroppen kan ha kommit ifrån, lika lång som banans skugga på marken
  const langd = vinkel(mitt, [rader[0][LON], rader[0][LAT]]), [fran, till] = burst.from, N = 24;
  const horn = Array.from({ length: N + 1 }, (_, i) => flytta(mitt, fran + (till - fran) * i / N, langd)).map(([lon, lat]) => latLonToVec3(lat, lon, R * 1.0004)), topp = latLonToVec3(mitt[1], mitt[0], R * 1.0004);
  const kil = yta(new THREE.BufferGeometry().setFromPoints(horn.slice(1).flatMap((h, i) => [topp, horn[i], h])), '--night', 2);
  // Den fällda skogen och ringen, på marken under explosionen
  const upp = latLonToVec3(mitt[1], mitt[0], 1), mark = new THREE.Group(), skog = yta(new THREE.CircleGeometry(1, 96), '--night', 2);
  const ringar = [[0.9, 1.03, '--night', 3], [0.94, 1, '--lamp', 4]].map(([a, b, f, o]) => yta(new THREE.RingGeometry(a, b, 96), f, o));
  mark.add(skog, ...ringar);
  mark.position.copy(upp).multiplyScalar(R * 1.0006); mark.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), upp);
  const trad = skog3d({ mitt: upp, R, radie: burst.radius / JORDRADIE, hojd: 0.002 });
  grupp.add(kil, mark, trad);

  const skyltar = places.map(p => ({ km: vinkel(mitt, [p.point[1], p.point[0]]) * JORDRADIE, p }))
    .map(q => ({ ...q, etikett: etikett([q.p.point[1], q.p.point[0]], text(q.p.name), q.p.time ? text(q.p.time) : `${Math.round(q.km)} km`, { dx: q.p.side === 'west' ? -12 : 12, dy: q.p.dy ?? -14, ungefar: !q.p.time }) }));
  const ytterst = Math.max(...skyltar.map(s => s.km));

  return {
    rita(ms) {
      const f = kl((ms - START) / (NERE - START)) * sista, r = radVid(rader, f), p = bana.vid(f);
      const bak = bana.vid(Math.max(0, f - 0.05)).sub(bana.vid(Math.min(sista, f + 0.05))).normalize();
      meteor.flytta(p, bak, mjuk(START - 400, START, ms) * (1 - mjuk(NERE + 500, NERE + 2200, ms)), ms / 900);
      meteor.blossa(1 + 2.4 * mjuk(NERE - 900, NERE + 500, ms)); // skenet växer och tonar mjukt, inget blinkar
      for (const s of [rok, kant]) s.fram(ms <= START ? 0 : f / sista);
      rok.material.opacity = 1 - 0.65 * mjuk(NERE, FALLD, ms); kant.material.opacity = 0.8 * rok.material.opacity; // spåret tonas ner, så att träden i mitten syns
      kil.material.opacity = 0.28 * mjuk(1800, START, ms) * (1 - 0.25 * mjuk(NERE, FALLD, ms));
      const km = ms < FALLD ? burst.radius * kl((ms - NERE) / (FALLD - NERE)) : burst.radius + (ytterst * 1.25 - burst.radius) * kl((ms - FALLD) / (SLUT - FALLD));
      const skala = d => Math.max(1e-6, Math.tan(d / JORDRADIE));
      skog.scale.setScalar(skala(Math.min(km, burst.radius))); skog.material.opacity = km > 0 ? 0.5 : 0; trad.framme(km / burst.radius, mjuk(1800, START, ms));
      for (const m of ringar) { m.scale.setScalar(skala(km)); m.material.opacity = km > 0 ? 0.92 * (1 - 0.25 * mjuk(SLUT - 900, SLUT + 900, ms)) : 0; }
      for (const s of skyltar) s.etikett.tand(ms >= NERE && km >= s.km - 1e-6);
      if (ms < NERE) return ui('animation.height', { km: formatDecimal(Math.round(r[KM])) });
      return ui('animation.reach', { km: formatDecimal(Math.round(Math.min(km, ytterst))) });
    },
    /** Först ser man var på jorden det är, sedan går kameran ner till banan. */
    kamera(ms) {
      const nara = mjuk(1000, START, ms), lang = globe.baseDist / 1.3, avst = lang + ((smal() ? 1.17 : 1.135) - lang) * nara - (smal() ? 0.055 : 0.022) * mjuk(NERE - 1500, NERE + 1200, ms) * (1 - mjuk(FALLD, SLUT, ms)); // närmare när skogen faller
      const under = Math.asin(-globe.camera.position.y / R) * 180 / Math.PI * nara; // kameran sitter lite under klotets mitt, så klotet vrids tills platsen är mitt i bilden (axel)
      return { lat: mitt[1] - 0.2 + under, lon: mitt[0] + 0.55, zoom: globe.baseDist / avst, max: 11, utanMarkorer: nara > 0.4, axel: true };
    },
    egenKlocka: true, langKlocka: true, utanSken: true,
    platt(ctx, W, H, u) {
      const xy = ([lon, lat]) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H], stig = (punkter, stang) => { ctx.beginPath(); punkter.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...xy(p))); if (stang) ctx.closePath(); };
      stig(rader.map(r => [r[LON], r[LAT]])); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 5 * u; ctx.stroke(); ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2.5 * u; ctx.stroke();
      for (const [r, f] of [[5, 'rgba(12,24,44,0.9)'], [3.5, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(...xy(mitt), r * u, 0, Math.PI * 2); ctx.fillStyle = f; ctx.fill(); }
    },
  };
}
