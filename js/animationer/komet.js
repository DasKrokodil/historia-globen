// Animationen komet (#4739): en komets väg över himlen, kväll efter kväll vid samma klockslag. Raderna i track ger punkten på jorden där
// kometen stod i zenit och punkten där solen gjorde det. Svansen pekar bort från solen, så som riktningen syns på himlen. Kometens höjd över
// klotet, storlek, kärnans form och svansarnas längd är illustration (komet3d i js/figurer-himmel.js). Linjen längs marken går från händelsens plats mot kometen: den visar väderstrecket.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { LANG } from '../i18n.js';
import { kl, mjuk, radVid, kameraKurva, bortFran } from './bana.js';
import { kurva, spar } from './kropp.js';
import { komet3d } from '../figurer-himmel.js';

const [MANAD, DAG, LAT, LON, SOLLAT, SOLLON] = [0, 1, 3, 4, 5, 6]; // kolumnerna i track
const HOJD = 1.24; // klotradier från jordens mitt: bara för att kometen ska synas fri från kartan
/** Kometen rör sig mellan de här tiderna (millisekunder), lika lång tid för varje rad. */
export const START = 1200, STOPP = 18300;
export const tidForRad = (i, antal) => START + (STOPP - START) * i / (antal - 1);

const datum = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', timeZone: 'UTC' });

export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const rader = post.track.rows, sista = rader.length - 1;
  const himmel = kurva(rader.map(r => latLonToVec3(r[LAT], r[LON], R * HOJD)));
  const solar = kurva(rader.map(r => latLonToVec3(r[SOLLAT], r[SOLLON], R)));
  const dag = r => datum.format(new Date(Date.UTC(2000, r[MANAD] - 1, r[DAG])));

  const vag = spar(himmel, { color: farg('--lamp'), radie: smal() ? 0.0055 : 0.0022, opacity: smal() ? 1 : 0.7 });
  const komet = komet3d({ radie: smal() ? 0.03 : 0.024, langd: 0.5, bredd: smal() ? 0.12 : 0.1, avlang: !!post.track.long });
  // Lodlinjen från kometen ner till punkten på jorden som har den i zenit
  const lod = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, R * (HOJD - 1.004), 6), new THREE.MeshBasicMaterial({ color: farg('--brass-light'), transparent: true, opacity: 0.5, depthWrite: false }));
  const UPP = new THREE.Vector3(0, 1, 0);
  grupp.add(vag, lod, komet);
  // En liten kula för varje kväll på kometens väg
  const kvallar = rader.map((_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(smal() ? 0.014 : 0.0065, 12, 8), new THREE.MeshBasicMaterial({ color: farg('--lamp') }));
    m.position.copy(himmel.vid(i)); m.renderOrder = 4; grupp.add(m);
    return m;
  });

  const steg = post.steps.find(s => s.event), e = data.byId[steg?.event ?? post.event], at = e.location.coordinates;
  const forsta = kl((steg.at - START) / (STOPP - START)) * sista; // kvällen då händelsen börjar
  const lapp = etikett(at, text(e.place).split(/ \(|, /)[0], dag(rader[Math.round(forsta)]), { dx: smal() ? 12 : -14, dy: smal() ? -30 : -22, ungefar: false });
  // Riktningen från platsen: prickar längs storcirkeln mot punkten under kometen
  const fran = latLonToVec3(at[1], at[0], 1), PRICKAR = 26;
  /** Punkten andelen u av vägen längs storcirkeln från platsen till enhetsvektorn till. */
  const langs = (till, u) => { const v = fran.angleTo(till); return fran.clone().multiplyScalar(Math.sin((1 - u) * v)).addScaledVector(till, Math.sin(u * v)).divideScalar(Math.sin(v)); };
  const prickar = Array.from({ length: PRICKAR }, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 6), new THREE.MeshBasicMaterial({ color: farg('--parchment'), transparent: true, depthWrite: false }));
    m.renderOrder = 3; grupp.add(m);
    return m;
  });

  /** Kameran utan närbild: följer kometen och drar sig mot platsen, så att båda syns när händelsen börjar. */
  const vanlig = (ms, f) => {
    const n = Math.min(sista - 1, Math.floor(f)), k = mjuk(START, STOPP * 0.55, ms), fasta = post.track.camera; // [rad, latitud, longitud, zoom]: när kometen far över stora delar av himlen
    if (fasta) {
      const [, lat, lon, zoom] = kameraKurva(fasta, f);
      return { lat: smal() ? lat + (radVid(rader, f, [LON])[LAT] - lat) * 0.6 : lat, lon, zoom: zoom * (smal() ? 0.74 : 1) }; // smal skärm: den fria ytan är låg, så kameran går närmare kometen
    }
    const kometLon = rader[n][LON] + (rader[n + 1][LON] - rader[n][LON]) * (f - n);
    return { lat: smal() ? 24 : 16, lon: at[0] + (kometLon - at[0]) * (0.88 - 0.14 * k), zoom: smal() ? 0.68 : 0.92 };
  };

  return {
    rita(ms) {
      const f = kl((ms - START) / (STOPP - START)) * sista, p = himmel.vid(f), under = p.clone().normalize();
      komet.flytta(p, bortFran(under, solar.vid(f).normalize()), mjuk(0, 700, ms), himmel.vid(f - 0.1).sub(himmel.vid(f + 0.1)), ms / 5000);
      lod.position.copy(under).multiplyScalar(R * (HOJD + 1.004) / 2); lod.quaternion.setFromUnitVectors(UPP, under);
      vag.fram(f / sista);
      kvallar.forEach((m, i) => { m.visible = f >= i - 1e-6 && f - i > 0.12; });
      const v = fran.angleTo(under), syns = 1 - mjuk(82, 88, v * 180 / Math.PI); // över horisonten på platsen
      prickar.forEach((m, i) => {
        m.position.copy(langs(under, (i + 1) / (PRICKAR + 1))).multiplyScalar(R * 1.006);
        m.material.opacity = 0.85 * syns; m.visible = syns > 0.01;
      });
      lapp.tand(f >= forsta - 1e-6);
      if (post.track.camera) lapp.visa(!smal() || f < 6); // på en smal skärm hamnar platsen snart bakom rutan
      return dag(rader[Math.floor(f + 1e-6)]);
    },
    egenKlocka: true, // ett datum, inte ett klockslag
    /** Smal skärm: ytan mellan sidhuvudet och rutan är låg, så klotet är mindre och vänt mer mot norr; annars hamnar England bakom sidhuvudet. */
    kamera(ms) {
      const f = kl((ms - START) / (STOPP - START)) * sista, vy = vanlig(ms, f), nara = post.track.close;
      if (!nara) return vy;
      // Närbilden (close i track, millisekunder): in, framme, ut och tillbaka. Kometen och början av svansen hamnar där klotets mitt låg, i den fria ytan
      const v = mjuk(nara[0], nara[1], ms) * (1 - mjuk(nara[2], nara[3], ms)), k = himmel.vid(f), p = k.clone().addScaledVector(bortFran(k.clone().normalize(), solar.vid(f).normalize()), smal() ? 0.05 : 0.09), D = smal() ? 1.5 : 1.1, y0 = globe.camera.position.y, bas = globe.baseDist / vy.zoom;
      const lat = Math.asin(p.y / p.length()) * 180 / Math.PI, lon = Math.atan2(p.z, -p.x) * 180 / Math.PI - 180, upp = y0 * (1 - D / bas);
      const mal = { lat: lat - Math.asin(upp / p.length()) * 180 / Math.PI, lon, zoom: globe.baseDist / (p.length() + D) };
      return { lat: vy.lat + (mal.lat - vy.lat) * v, lon: vy.lon + ((mal.lon - vy.lon + 540) % 360 - 180) * v, zoom: vy.zoom * (mal.zoom / vy.zoom) ** v, max: 9, glid: v > 0.01 };
    },
    /** Slutbilden i Platt karta: vägen, en prick per kväll, svansens riktning och platsen. */
    platt(ctx, W, H, u) {
      const xy = ([lon, lat]) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H], p = rader.map(r => xy([r[LON], r[LAT]]));
      const slut = latLonToVec3(rader[sista][LAT], rader[sista][LON], 1), bort = bortFran(slut, solar.vid(sista).normalize());
      const spets = slut.clone().addScaledVector(bort, 0.32).normalize(), [hx, hy] = p[sista];
      const lonLat = v => [(Math.atan2(v.z, -v.x) * 180 / Math.PI + 360) % 360 - 180, Math.asin(v.y) * 180 / Math.PI];
      const [sx, sy] = xy(lonLat(spets));
      ctx.beginPath(); p.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](...q));
      ctx.strokeStyle = 'rgba(255,226,140,0.8)'; ctx.lineWidth = 1.6 * u; ctx.stroke();
      ctx.fillStyle = 'rgba(255,226,140,1)';
      for (const q of p) { ctx.beginPath(); ctx.arc(...q, 2.6 * u, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(243,232,207,0.9)'; // väderstrecket från platsen, som på klotet
      for (let i = 1; i < 20; i++) { ctx.beginPath(); ctx.arc(...xy(lonLat(langs(slut, i / 20))), 1.5 * u, 0, Math.PI * 2); ctx.fill(); }
      const g = ctx.createLinearGradient(hx, hy, sx, sy);
      g.addColorStop(0, 'rgba(255,246,214,0.95)'); g.addColorStop(1, 'rgba(255,246,214,0)');
      const tx = -(sy - hy), ty = sx - hx, l = Math.hypot(tx, ty) || 1;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(sx + tx / l * 9 * u, sy + ty / l * 9 * u); ctx.lineTo(sx - tx / l * 9 * u, sy - ty / l * 9 * u); ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(hx, hy, 6 * u, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,246,214,1)'; ctx.fill();
      const [x, y] = xy(at);
      ctx.beginPath(); ctx.arc(x, y, 13 * u, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 5 * u; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2.5 * u; ctx.stroke();
    },
  };
}
