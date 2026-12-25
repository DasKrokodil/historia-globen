// Animationen manfard (#4739): från jorden till månen i tre delar. 1) Uppskjutningen och varven runt jorden på klotet: platserna där banan
// börjar och där motorn tänds mot månen kommer ur track, och däremellan räknas banan ur dess lutning och omloppstid. 2) Resan i en skiss där
// jorden, månen och avståndet har samma skala. 3) Månen förstorad, med månkartan ur data/rymd.json och landningsplatsen.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, loadSpace } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { kl, mjuk, storcirkel, underBanan } from './bana.js';
import { kurva, spar, kropp } from './kropp.js';
import { skiss } from './skiss.js';
import { figur, stall } from '../figurer-rymd-och-teknik.js';

const [TIMME, KM, LAT, LON] = [0, 1, 2, 3]; // kolumnerna i track; lat och lon bara för de tre första raderna
/** Millisekunder i animationen och källans timme då. Mellan två rader går tiden jämnt. LYFT: uppskjutning, MOT: motorstoppet på väg mot månen, RESA: resan börjar i skissen, FRAMME: vid månen, NER: landaren på väg ner. */
export const TIDER = { LYFT: 2600, MOT: 7800, RESA: 10400, FRAMME: 13800, NER: 16500, LANDAD: 18200 };
const LUTNING = 32.521, VARV = 88.18; // banan runt jorden, grader och minuter (SP-4029, samma källa som track)
const JORD = 6371, MANE = 1737.4; // medelradier i km
const KANT = { vanster: 37, hoger: 37, upp: 14, ner: 24 }, X0 = -32, X1 = 31, STRECK = 10; // skissen: resan går från X0 till X1 på höjden STRECK
const SKIVA = { x: 19, y: -10, r: 12 };
const LOKAL = LANG === 'en' ? 'en-GB' : LANG;

/** Källans timme vid ms. */
export function timme(ms, rader, landad) {
  const mot = rader[2][TIMME], framme = rader.at(-1)[TIMME], { LYFT, MOT, RESA, FRAMME, LANDAD } = TIDER;
  if (ms < MOT) return kl((ms - LYFT) / (MOT - LYFT)) * mot;
  if (ms < FRAMME) return mot + kl((ms - RESA) / (FRAMME - RESA)) * (framme - mot);
  return framme + kl((ms - FRAMME) / (LANDAD - FRAMME)) * (landad - framme);
}
/** Avståndet från jorden i km vid källans timme: rät linje mellan raderna. */
export function avstand(rader, h) {
  const i = Math.min(rader.length - 2, Math.max(0, rader.findLastIndex(r => r[TIMME] <= h))), [a, b] = [rader[i], rader[i + 1]];
  return a[KM] + (b[KM] - a[KM]) * kl((h - a[TIMME]) / (b[TIMME] - a[TIMME]));
}
/** Platserna [lon, lat, km] under farkosten från uppskjutningen till motorstarten mot månen. */
export function varven(rader, antal = 360) {
  const [a, b, c] = rader, plats = r => [r[LON], r[LAT]], total = (c[TIMME] - b[TIMME]) * 60;
  // Den räknade banan slutar några grader från källans plats, eftersom motorn redan har gått i sex minuter där: skillnaden fördelas jämnt
  const slut = underBanan(plats(b), LUTNING, VARV, total), dLon = (c[LON] - slut[0] + 540) % 360 - 180, dLat = c[LAT] - slut[1];
  return Array.from({ length: antal + 1 }, (_, i) => {
    const h = i / antal * c[TIMME];
    if (h < b[TIMME]) { const u = h / b[TIMME]; return [...storcirkel(plats(a), plats(b), u), b[KM] * (1 - (1 - u) ** 2)]; }
    const t = (h - b[TIMME]) * 60, u = t / total, [lon, lat] = underBanan(plats(b), LUTNING, VARV, t);
    return [(lon + dLon * u + 540) % 360 - 180, lat + dLat * u, b[KM] + (c[KM] - b[KM]) * u ** 8];
  });
}

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri }) {
  const tr = post.track, rader = tr.rows, start = Date.parse(tr.start.replace('Z', ':00Z')), landad = tr.hours;
  const { LYFT, MOT, RESA, FRAMME, NER, LANDAD } = TIDER;
  const e = data.byId[post.event], [lon, lat] = e.location.coordinates;
  const klocka = new Intl.DateTimeFormat(LOKAL, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });

  // ---------- Klotet: uppskjutningen och varven runt jorden, på sin riktiga höjd ----------
  const punkter = varven(rader).map(([lo, la, km]) => latLonToVec3(la, lo, R * (1.004 + km / JORD))), bana = kurva(punkter), n = punkter.length - 1;
  const vag = spar(bana, { color: farg('--lamp'), radie: smal() ? 0.006 : 0.004, opacity: 0.9, delar: 720 });
  const farkost = kropp({ karna: farg('--parchment'), glod: farg('--lamp'), svans: farg('--brass-light'), radie: smal() ? 0.02 : 0.014, langd: 0.12, bredd: 0.02 });
  // 3D-figurerna (#4904): bara farkosterna, inga astronauter och ingen ritad månyta (beslut 2026-12-23)
  const raket = figur('rocket'), iBana = figur('apollo-parking'), farden = figur('apollo-craft', { ordning: 15 }), collins = figur('apollo-csm', { ordning: 15 }), landaren = figur('lunar-module', { ordning: 16 });
  const startplats = latLonToVec3(lat, lon, R * 1.004);
  grupp.add(vag, farkost, raket, iBana);
  const lyftskylt = etikett([lon, lat], text(e.place).split(' (')[0].split(',')[0], '', { dx: -12, dy: -26, ungefar: false });

  // ---------- Skissen ----------
  const mal = rader[2], s = skiss({ globe, grupp, farg, etikett, smal, fri, plats: [mal[LON], mal[LAT]], kanter: KANT, bredd: 0.42 });
  const { plan, yta, ruta } = s, langst = rader.at(-1)[KM] + JORD + MANE; // från jordens mitt till månens
  const skala = (X1 - X0) / langst, x = km => X0 + (JORD + km) * skala;
  const cirkel = (r, cx, cy) => new THREE.CircleGeometry(r, 64).translate(cx, cy, 0);
  yta(ruta(X0, STRECK - 0.06, X1, STRECK + 0.06), '--parchment', 10, 0.45);
  yta(cirkel(JORD * skala, X0, STRECK), '--brass-light', 11);
  yta(cirkel(MANE * skala, X1, STRECK), '--parchment', 11);
  const resa = s.band(Array.from({ length: 201 }, (_, i) => [X0 + JORD * skala + (X1 - X0 - (JORD + MANE) * skala) * i / 200, STRECK]), '--lamp', 12, 0.3);
  // Månen förstorad: linjerna från den lilla månen till den stora, och kartan på en halvklotsform med mitten av framsidan mot betraktaren
  for (const sida of [-1, 1]) s.band([[X1 + sida * MANE * skala, STRECK], [SKIVA.x + sida * SKIVA.r * 0.93, SKIVA.y + SKIVA.r * 0.36]], '--brass-light', 10, 0.1, 0.9);
  yta(cirkel(SKIVA.r + 0.25, SKIVA.x, SKIVA.y), '--brass', 11, 1);
  const mane = new THREE.Mesh(new THREE.SphereGeometry(SKIVA.r, 64, 48).rotateY(-Math.PI / 2).scale(1, 1, 0.02), new THREE.MeshBasicMaterial({ color: farg('--parchment'), transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  mane.position.set(SKIVA.x, SKIVA.y, 0); mane.renderOrder = 12; plan.add(mane);
  let kvar = true;
  mane.material.addEventListener('dispose', () => { kvar = false; mane.material.map?.dispose(); });
  loadSpace().then(({ maps }) => maps.moon && new THREE.TextureLoader().load(maps.moon.file, bild => {
    if (!kvar) { bild.dispose(); return; }
    bild.colorSpace = THREE.SRGBColorSpace; mane.material.map = bild; mane.material.color.set(0xffffff); mane.material.needsUpdate = true; globe.invalidate();
  }));
  /** Punkten i skissen för en plats [lon, lat] på månens framsida, r månradier från mitten. */
  const pa = (lo, la, r = 1) => { const g = Math.PI / 180; return [SKIVA.x + SKIVA.r * r * Math.cos(la * g) * Math.sin(lo * g), SKIVA.y + SKIVA.r * r * Math.sin(la * g)]; };
  const plats = tr.places[0], mal2 = pa(plats.point[1], plats.point[0]);
  // Varven runt månen är förenklade: en ellips där farkosten är skymd bakom månen halva varvet, sedan ner till landningsplatsen
  const RUNT = SKIVA.r * 1.16, ellips = v => [SKIVA.x + RUNT * Math.cos(v), SKIVA.y + RUNT * 0.16 * Math.sin(v)];
  const ringen = s.band(Array.from({ length: 121 }, (_, i) => ellips(-Math.PI * i / 120)), '--lamp', 13, 0.13, 0.8);
  plan.add(farden, collins, landaren);
  landaren.rotation.set(0.2, 0.4, 0);
  const mark = yta(new THREE.RingGeometry(1.1, 1.6, 40).translate(...mal2, 0), '--lamp', 14);

  const FASTE = [SKIVA.x - RUNT - 1, SKIVA.y + 5]; // skylten för havet står bredvid månen, med en linje till ringen
  const visare = s.band([FASTE, [mal2[0] - 1.6, mal2[1] + 0.4]], '--lamp', 14, 0.1);
  // Skyltarna står under linjen: ovanför skulle de hamna under sidhuvudet i mobil och skjutas ner över jorden och månen
  const jord = s.skylt(X0, STRECK, ui('journey.earth'), '', 4, 24, true), luna = s.skylt(X1, STRECK, ui('journey.moon'), '', 0, 24, true);
  const km = `${rader.at(-1)[KM].toLocaleString(LOKAL)} km`;
  const langd = s.skylt((X0 + X1) / 2, STRECK, ui('animation.aboutDistance', { distance: km }), '', 0, 24, true);
  const stor = s.skylt(SKIVA.x - SKIVA.r * 0.8, SKIVA.y - SKIVA.r * 0.75, ui('animation.moonEnlarged'), '', -4, 0);
  const havet = s.skylt(...FASTE, text(plats.name), '', -2, 0);

  const scen = {
    langKlocka: true,
    rita(ms) {
      const h = timme(ms, rader, landad), inne = mjuk(MOT + 1100, RESA - 300, ms), klot = 1 - mjuk(MOT + 500, MOT + 1100, ms), i = kl(h / rader[2][TIMME]) * n;
      // Klotet
      const p = bana.vid(i), bak = bana.vid(Math.max(0, i - 1)).sub(bana.vid(Math.min(n, i + 1))).normalize();
      const upp = 1 - mjuk(LYFT + 600, LYFT + 1300, ms), px = globe._pxWorld(), k = scen.kamera(ms), uppat = latLonToVec3(k.lat + 90, k.lon).normalize();
      farkost.flytta(p, bak, mjuk(LYFT + 200, LYFT + 700, ms) * klot);
      // Raketen står i Florida, lyfter rakt upp i bilden och tonas bort när farkosten i banan tar vid
      stall(raket, startplats, uppat, (smal() ? 44 : 58) * px);
      raket.position.addScaledVector(uppat, 0.3 * mjuk(LYFT, LYFT + 1300, ms)); raket.tona(upp * klot);
      const fram = bak.clone().negate(), ut = p.clone().normalize(), hojd = ut.addScaledVector(fram, -ut.dot(fram)).normalize();
      iBana.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fram, hojd, fram.clone().cross(hojd)));
      iBana.position.copy(p); iBana.scale.setScalar((smal() ? 42 : 54) * px); iBana.tona(mjuk(LYFT + 700, LYFT + 1200, ms) * klot);
      vag.fram(ms <= LYFT ? 0 : i / n); vag.material.opacity = 0.9 * klot; vag.visible = klot > 0;
      lyftskylt.visa(klot > 0.5 && ms < LYFT + 1300); // sedan går farkosten förbi just där lyftskylt.tand(ms >= LYFT);
      // Resan
      s.tona(inne);
      const vid = kl((x(avstand(rader, Math.max(h, rader[2][TIMME]))) - X0 - JORD * skala) / (X1 - X0 - (JORD + MANE) * skala));
      resa.fram(vid);
      mane.material.opacity = inne;
      // Runt månen och ner: två varv med början på framsidan, sedan rakt till platsen från höger kant av ellipsen
      const runt = mjuk(FRAMME, FRAMME + 300, ms), v = -Math.PI * 4 * kl((ms - FRAMME) / (NER - FRAMME)), ner = kl((ms - NER) / (LANDAD - NER));
      const [ex, ey] = ellips(v);
      const q = ner ** 0.8;
      // Farkosten: först längs resan, sedan runt månen med nosen åt färdriktningen, svag på baksidan. Månlandaren skiljs av och går ner, och resten blir kvar i banan
      const stor1 = smal() ? 12 : 10, stor2 = smal() ? 9 : 7;
      if (ms < FRAMME) { farden.position.set(X0 + JORD * skala + vid * (X1 - X0 - (JORD + MANE) * skala), STRECK, 0); farden.scale.setScalar(stor1); } else { farden.position.set(ex, ey, 0); farden.scale.setScalar(stor2); }
      const skild = ms >= NER, syns = inne * (ms < FRAMME ? 1 : 1 - 0.75 * mjuk(0.05, 0.35, Math.sin(v))), vand = ms < FRAMME ? 0 : runt * mjuk(0.3, -0.3, Math.sin(v)) * (1 - mjuk(NER, NER + 400, ms));
      farden.rotation.set(0.25, -0.35 - Math.PI * vand + 0.7 * vand, 0);
      collins.position.copy(farden.position); collins.scale.copy(farden.scale); collins.rotation.copy(farden.rotation);
      farden.tona(skild ? 0 : syns); collins.tona(skild ? syns : 0);
      landaren.position.set(ex + (mal2[0] - ex) * q, ey + (mal2[1] - ey) * q, 0); landaren.scale.setScalar(stor2 * (0.58 + 0.42 * q)); landaren.tona(skild ? inne : 0); // lika stor som den dockade, och växer mot marken
      ringen.material.opacity = 0.8 * inne * runt;
      mark.material.opacity = visare.material.opacity = inne * mjuk(NER, LANDAD, ms);
      for (const l of [jord, luna, langd, stor]) l.visa(inne > 0.9);
      havet.visa(ms >= LANDAD); havet.tand(ms >= LANDAD);
      return klocka.format(new Date(start + h * 3600e3));
    },
    /** Först klotet med Florida och Stilla havet i bild, sedan skissen över platsen där motorn tänds mot månen. */
    kamera(ms) {
      const k = mjuk(MOT + 500, RESA - 500, ms), g = mjuk(LYFT, MOT - 1500, ms), b = s.kamera();
      const a = { lat: 18, lon: lon - 6 - 36 * g, zoom: smal() ? 0.86 : 0.8 };
      const bl = a.lon + ((b.lon - a.lon + 540) % 360 - 180) * k;
      return { lat: a.lat + (b.lat - a.lat) * k, lon: bl, zoom: a.zoom + (b.zoom - a.zoom) * k, max: b.max, utanMarkorer: true, skiss: k > 0 };
    },
    /** Platt karta: varven runt jorden på kartan, och resan i en liten skiss. */
    platt(ctx, W, H, u) {
      const xy = ([lo, la]) => [(lo + 180) / 360 * W, (90 - la) / 180 * H], v = varven(rader);
      ctx.beginPath(); v.forEach((q, i) => ctx[i && Math.abs(q[0] - v[i - 1][0]) < 180 ? 'lineTo' : 'moveTo'](...xy(q)));
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 5 * u; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2.5 * u; ctx.stroke();
      const [sx, sy] = xy(v.at(-1)), ring = (cx, cy, r, f) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = f; ctx.fill(); };
      ring(sx, sy, 5 * u, 'rgba(255,226,140,1)');
      // Skissen i Atlanten: jorden, månen och avståndet i samma skala
      const bredd = (smal() ? 180 : 240) * u, [ax, ay] = xy([lon, lat]), x0 = ax + (smal() ? 69 : 24) * u, y0 = ay - 40 * u, l = bredd - 36 * u, my = y0 + 26 * u, sk = l / langst;
      ctx.fillStyle = 'rgba(12,24,44,0.96)'; ctx.strokeStyle = 'rgba(226,190,112,0.9)'; ctx.lineWidth = 1.5 * u;
      ctx.beginPath(); ctx.rect(x0, y0, bredd, 62 * u); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0 + 18 * u, my); ctx.lineTo(x0 + 18 * u + l, my); ctx.strokeStyle = 'rgba(255,226,140,1)'; ctx.lineWidth = 2 * u; ctx.stroke();
      ring(x0 + 18 * u, my, JORD * sk, 'rgba(226,190,112,1)'); ring(x0 + 18 * u + l, my, MANE * sk, 'rgba(243,232,207,1)');
      ctx.fillStyle = 'rgba(243,232,207,1)'; ctx.font = `600 ${11 * u}px sans-serif`;
      ctx.textAlign = 'left'; ctx.fillText(ui('journey.earth'), x0 + 10 * u, my + 24 * u); ctx.textAlign = 'right'; ctx.fillText(ui('journey.moon'), x0 + bredd - 10 * u, my + 24 * u);
      ctx.textAlign = 'center'; ctx.fillText(km, x0 + bredd / 2, my - 10 * u);
    },
  };
  return scen;
}
