// Animationen meteor (#4739): en kropp på väg ner genom atmosfären och tryckvågen efteråt. Tid, plats och höjd kommer ur raderna i track; mellan
// två rader dras en jämn linje. Banan ligger på sin riktiga plats och höjd över kartan, men kroppen, skenet och spåret är förstorade.
// Tryckvågen: arrivals i track är sekunder efter skenet, den kortaste uppmätta (platsen anges inte i
// källan, här antas den ligga under skenet) och tidigast och senast i staden. Mellan de tiderna växer ringen jämnt. Skenet tonar mjukt upp och ner, inget blinkar.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { ui } from '../i18n.js';
import { kl, mjuk, radVid, vinkel } from './bana.js';
import { kurva } from './kropp.js';
import { rokspar, meteor3d } from '../figurer-himmel.js';
import { luftexplosion } from './luftexplosion.js';

const [SEK, LON, LAT, KM, FORSTA, TIDIGAST, SENAST] = [0, 1, 2, 3, 5, 6, 7], JORDRADIE = 6371; // kolumnerna i track
/** Nedfarten mellan START och NERE. Tryckvågen: tiden går från VAG till MARK tills den hörs på marken, och till SLUT tills den har passerat staden (millisekunder). */
export const START = 3400, NERE = 10000, VAG = 10600, MARK = 12200, SLUT = 17000;

export function skapa(allt) {
  if (allt.post.track.burst) return luftexplosion(allt); // ingen mätte den: en beräknad bana med spann (Tunguska 1908)
  const { globe, grupp, post, data, farg, etikett, smal } = allt;
  const rader = post.track.rows, sista = rader.length - 1, sluttid = rader[sista][SEK];
  const punkt = r => latLonToVec3(r[LAT], r[LON], R * (1 + r[KM] / JORDRADIE));
  const bana = kurva(rader.map(punkt));
  /** Raden (decimaltal) vid sekunden s. */
  const radFor = s => { const i = Math.max(0, rader.findLastIndex(r => r[SEK] <= s)); return i >= sista ? sista : i + (s - rader[i][SEK]) / (rader[i + 1][SEK] - rader[i][SEK]); };
  const sken = rader.find(r => r[FORSTA] > 0), [forst, tidigast, senast] = [sken[FORSTA], sken[TIDIGAST], sken[SENAST]];
  const e = data.byId[post.event], stad = e.location.coordinates, at = [sken[LON], sken[LAT]];
  const avstand = vinkel(at, stad); // från punkten under skenet till staden, radianer

  // En mörk kant under spåret och ringen, så att de syns mot det ljusa landet
  const rok = rokspar({ kurva: bana, farg: farg('--parchment'), radie: 0.0011, styrka: 1 }), kant = rokspar({ kurva: bana, farg: farg('--night'), radie: 0.0024, styrka: 0.75 });
  kant.renderOrder = 2; rok.renderOrder = 3;
  const meteor = meteor3d({ radie: 0.0025, langd: 0.015, bitar: 9 });
  grupp.add(kant, rok, meteor);
  // Tryckvågen: en ring på marken runt punkten under skenet
  const upp = latLonToVec3(at[1], at[0], 1), ring = new THREE.Group();
  for (const [inne, ute, namn, ordning] of [[0.86, 1.05, '--night', 2], [0.91, 1, '--lamp', 3]]) {
    const b = new THREE.Mesh(new THREE.RingGeometry(inne, ute, 96), new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, opacity: 0.92, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
    b.renderOrder = ordning; ring.add(b);
  }
  ring.position.copy(upp).multiplyScalar(R * 1.001); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), upp);
  grupp.add(ring);

  const minut = s => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
  const km = r => `${Math.round(r[KM])} km`, lappar = [
    [rader[0], { dx: -4, dy: 32 }], [sken, { dx: -8, dy: smal() ? 62 : 74 }], [rader[sista], { dx: -12, dy: -18 }],
  ].map(([r, o]) => ({ s: r[SEK], etikett: etikett([r[LON], r[LAT]], km(r), '', { ...o, ungefar: false }) }));
  const stadslapp = etikett(stad, text(e.place).split(',')[0], `+${minut(tidigast)}–${minut(senast)}`, { dx: 10, dy: -14, ungefar: false });

  return {
    rita(ms) {
      const s = kl((ms - START) / (NERE - START)) * sluttid, f = radFor(s), r = radVid(rader, f), p = bana.vid(f);
      const bak = bana.vid(Math.max(0, f - 0.05)).sub(bana.vid(Math.min(sista, f + 0.05))).normalize();
      meteor.dela(kl((s - sken[SEK]) / 2.4)); meteor.sista(1 - mjuk(19.5, 17.5, r[KM]));
      meteor.flytta(p, bak, mjuk(START - 400, START, ms) * (1 - mjuk(NERE - 300, NERE + 500, ms)), ms / 900);
      meteor.blossa(1 + 1.1 * mjuk(sken[SEK] - 4, sken[SEK], s) * (1 - mjuk(sken[SEK], sken[SEK] + 3, s)));
      rok.fram(ms <= START ? 0 : f / sista); kant.fram(ms <= START ? 0 : f / sista);
      for (const l of lappar) { const natt = ms > START && s >= l.s - 1e-6; l.etikett.visa(natt); l.etikett.tand(natt); } // skylten syns först när meteoren är där
      // Tiden efter skenet, från nedfarten till att vågen har passerat staden
      const efter = ms < MARK ? kl((ms - VAG) / (MARK - VAG)) * forst : forst + kl((ms - MARK) / (SLUT - MARK)) * (senast - forst), mitt = (tidigast + senast) / 2;
      const radie = Math.max(0, avstand * (efter - forst) / (mitt - forst));
      ring.visible = radie > 0; ring.scale.setScalar(Math.max(1e-6, Math.tan(radie)));
      stadslapp.tand(efter >= tidigast);
      if (ms < VAG) return `${Math.round(s)} s · ${Math.round(r[KM])} km`;
      return ui('animation.after', { time: `+${minut(efter)}` });
    },
    /** Först ser man var på jorden det är, sedan går kameran ner till banan. */
    kamera(ms) {
      const nara = mjuk(600, START, ms), tBrott = START + (NERE - START) * sken[SEK] / sluttid, brott = mjuk(tBrott - 1900, tBrott - 400, ms) * (1 - mjuk(tBrott + 900, tBrott + 2600, ms)); // närmare när den bryts sönder
      const mitt = [(rader[0][LON] + rader[sista][LON]) / 2, (rader[0][LAT] + stad[1]) / 2].map((v, i) => v + (at[i] - v) * 0.7 * brott);
      // Kamerans avstånd från jordens mitt: så nära det går utan att den kommer in i skenet runt klotet (1,12 radier)
      const lang = globe.baseDist / 1.3, avst = lang + ((smal() ? 1.21 : 1.165) - lang) * nara - (smal() ? 0.07 : 0.045) * brott;
      const under = Math.asin(-globe.camera.position.y / R) * 180 / Math.PI * nara; // kameran sitter lite under klotets mitt
      const upp = smal() ? 0 : 0.6; // banan ligger ovanför rutan
      return { lat: mitt[1] + under - upp * nara, lon: mitt[0], zoom: globe.baseDist / avst, max: 9, utanMarkorer: nara > 0.4, axel: true }; // axel: platsen ligger mitt i kamerans bild, så lyftet räknas därifrån och inte från klotets mitt (#5497)
    },
    egenKlocka: true,
    platt(ctx, W, H, u) {
      const xy = ([lon, lat]) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H];
      ctx.beginPath(); rader.forEach((r, i) => ctx[i ? 'lineTo' : 'moveTo'](...xy([r[LON], r[LAT]])));
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 6 * u; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 3 * u; ctx.stroke();
      for (const [r, f] of [[4.5, 'rgba(12,24,44,0.9)'], [3, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(...xy(stad), r * u, 0, Math.PI * 2); ctx.fillStyle = f; ctx.fill(); }
    },
  };
}
