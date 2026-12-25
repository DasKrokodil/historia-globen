// Animationen rutt (#4739): en eller flera figurer följer var sin väg över globen, och linjen ritas efter hand bakom dem. Lägen och tider kommer
// ur track (data/animationer/), och hur fort tiden går ur hour i postens steps. Mellan två kända lägen går figuren i jämn fart längs
// storcirkeln. En ny rutt behöver bara en post och en fil med lägen; händelserna som använder scenen står i docs/animationer.md.
// För katastrofer: quiet döljer faktarutan, händelsernas märken och deras sken, och gone är timmen då figuren stilla tonas bort.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, formatDate, formatDecimal, formatYear } from '../model.js';
import { ui, LANG } from '../i18n.js';
import { figur3d } from './figur3d.js';
import { skattskepp, atlantangare } from '../figurer-skepp.js';
import { vandraren } from '../figurer-vandrare.js';
import { kollision } from './kollision.js';
import { mjuk, timmeVid, tidForTimme, ruttVid, ruttLangd, bitarUtanDatumlinje, kameraVid, vridningar } from './bana.js';

const [FIGUR, TIMME, LAT, LON, SIGNAL] = [0, 1, 2, 3, 4]; // kolumnerna i track.rows, samma ordning som track.columns
const HOJD = R * 1.006, MARGINAL = 1.5, MINST = 0.34; // kamerans bild: marginal runt det som är ritat, och minsta utsnitt (radianer)

/** Figurernas siluetter i en ruta från -1 till 1, med fören åt höger: skeppen och tåget från sidan, planet uppifrån (det vrids åt färdriktningen). */
const SILUETTER = {
  canoe: [ // Hōkūleʻa från sidan: två skrov med höga stävar och två segel som kräftklor
    [[-0.86, -0.2], [-0.62, -0.38], [0.62, -0.38], [0.86, -0.2], [0.64, -0.6], [-0.64, -0.6]],
    [[-0.7, -0.2], [0.7, -0.2], [0.92, -0.04], [0.74, -0.3], [-0.74, -0.3], [-0.92, -0.04]],
    [[0.42, -0.2], [0.54, 0.3], [0.48, 0.84], [0.32, 0.52], [0.02, 0.4], [0.18, 0.08]],
    [[-0.22, -0.2], [-0.11, 0.26], [-0.16, 0.76], [-0.31, 0.46], [-0.59, 0.35], [-0.44, 0.06]],
  ],
  ship: [
    [[-0.62, -0.18], [0.72, -0.18], [0.52, -0.46], [-0.52, -0.46]], // skrovet
    [[-0.44, -0.12], [-0.39, -0.12], [-0.39, 0.5], [-0.44, 0.5]], [[0.34, -0.12], [0.39, -0.12], [0.39, 0.5], [0.34, 0.5]], // masterna
    [[-0.12, -0.12], [0.1, -0.12], [0.1, 0.24], [-0.12, 0.24]], // skorstenen
    [[-0.36, -0.02], [-0.36, 0.44], [-0.16, 0.06]], [[0.42, -0.04], [0.42, 0.44], [0.7, -0.06]], // seglen
  ],
  caravel: [ // seglen, skrovet med högt akterskepp, och masterna
    [[-0.74, 0.02], [-0.44, 0.02], [-0.38, -0.14], [0.5, -0.14], [0.78, 0.02], [0.52, -0.48], [-0.56, -0.48]],
    [[-0.05, -0.14], [0, -0.14], [0, 0.74], [-0.05, 0.74]], [[0.4, -0.14], [0.45, -0.14], [0.45, 0.56], [0.4, 0.56]], [[-0.5, 0.02], [-0.46, 0.02], [-0.46, 0.5], [-0.5, 0.5]],
    [[-0.2, 0], [0.22, 0], [0.3, 0.3], [0.22, 0.6], [-0.2, 0.6], [-0.12, 0.3]], [[0.32, 0], [0.6, 0], [0.67, 0.22], [0.6, 0.44], [0.32, 0.44], [0.38, 0.22]],
    [[-0.72, 0.08], [-0.28, 0.12], [-0.44, 0.52]],
  ],
  liner: [ // fyra skorstenar och två master, för en stor ångare
    [[-0.82, -0.14], [0.86, -0.14], [0.76, -0.4], [-0.72, -0.4]], [[-0.56, -0.12], [0.5, -0.12], [0.44, 0.04], [-0.5, 0.04]], // skrovet och däcken
    ...[-0.4, -0.16, 0.08, 0.32].map(x => [[x - 0.05, 0.02], [x + 0.05, 0.02], [x + 0.02, 0.36], [x - 0.08, 0.36]]),
    [[-0.67, -0.12], [-0.63, -0.12], [-0.63, 0.46], [-0.67, 0.46]], [[0.63, -0.12], [0.67, -0.12], [0.67, 0.46], [0.63, 0.46]],
  ],
  walker: [ // vandrare med stav och knyte
    [[-0.13, 0.5], [-0.17, 0.62], [-0.11, 0.74], [0.02, 0.78], [0.14, 0.72], [0.18, 0.6], [0.12, 0.5]],
    [[-0.16, 0.44], [0.12, 0.44], [0.24, 0.1], [0.3, -0.34], [-0.32, -0.34], [-0.24, 0.1]],
    [[-0.2, -0.36], [-0.02, -0.36], [-0.26, -0.72], [-0.42, -0.72]], [[0.04, -0.36], [0.22, -0.36], [0.34, -0.72], [0.16, -0.72]],
    [[0.1, 0.36], [0.44, 0.1], [0.4, 0.02], [0.06, 0.2]], [[0.42, 0.56], [0.48, 0.56], [0.56, -0.72], [0.5, -0.72]],
    [[-0.2, 0.42], [-0.44, 0.38], [-0.5, 0.16], [-0.36, 0.04], [-0.24, 0.12]],
  ],
  rider: [
    [[-0.52, -0.2], [0.3, -0.2], [0.44, 0.06], [0.3, 0.14], [-0.46, 0.14]], [[0.18, 0.06], [0.44, 0], [0.62, 0.32], [0.82, 0.22], [0.86, 0.36], [0.62, 0.56], [0.48, 0.52]], // hästen
    [[-0.5, -0.15], [-0.36, -0.15], [-0.44, -0.7], [-0.54, -0.7]], [[-0.34, -0.15], [-0.22, -0.15], [-0.2, -0.7], [-0.3, -0.7]], // bakbenen
    [[0.08, -0.15], [0.2, -0.15], [0.16, -0.7], [0.06, -0.7]], [[0.2, -0.15], [0.36, -0.08], [0.54, -0.6], [0.44, -0.65]], // frambenen
    [[-0.5, 0.1], [-0.46, -0.02], [-0.68, -0.4], [-0.75, -0.34]], // svansen
    [[-0.2, 0.1], [0.08, 0.1], [0.05, 0.52], [-0.14, 0.52]], [[-0.15, 0.62], [-0.05, 0.54], [0.06, 0.62], [0.06, 0.74], [-0.05, 0.82], [-0.15, 0.74]], // ryttaren
  ],
  train: [ // ett ånglok från sidan: pannan, hytten, skorstenen, ångdomen, plogen och hjulen
    [[-0.3, -0.2], [0.6, -0.2], [0.6, 0.16], [-0.3, 0.16]], [[-0.7, -0.2], [-0.3, -0.2], [-0.3, 0.42], [-0.76, 0.42]],
    [[0.38, 0.16], [0.5, 0.16], [0.6, 0.54], [0.28, 0.54]], [[-0.02, 0.16], [0.16, 0.16], [0.16, 0.3], [-0.02, 0.3]],
    [[0.6, -0.2], [0.84, -0.5], [0.52, -0.5], [0.52, -0.2]],
    ...[[-0.48, 0.2], [-0.02, 0.2], [0.34, 0.14]].map(([x, r]) => Array.from({ length: 16 }, (_, i) => [x + r * Math.cos(i * Math.PI / 8), r - 0.54 + r * Math.sin(i * Math.PI / 8)])),
  ],
  plane: [
    [[0.66, 0.05], [0.72, 0], [0.66, -0.05], [0.4, -0.12], [-0.72, -0.05], [-0.72, 0.05], [0.4, 0.12]], // kroppen
    [[0.14, 0.86], [0.38, 0.86], [0.38, -0.86], [0.14, -0.86]], // vingen
    [[-0.72, 0.28], [-0.54, 0.28], [-0.5, -0.28], [-0.72, -0.28]], // stjärten
  ],
};
/** Figurer i 3D (#4904) i stället för en bricka med siluett: figurens namn i track och funktionen som bygger den, med längden på skärmen (px, bred och smal skärm). mark: går på land, är hög i stället för lång (px är höjden) och vänder sig lite mot betraktaren. */
const FIGURER_3D = {
  junk: { bygg: skattskepp, px: [104, 76] },
  walker: { bygg: vandraren, px: [72, 62], mark: true },
  liner: { bygg: atlantangare, px: [96, 80], hog: 0.45 }, // hog: höjden över platsen i figurens längder, annars 0,95
};
const NARA = [430, 270], NARA_AVSTAND = R * 1.32, NARA_VY = Math.PI + 0.9; // en kollision på nära håll: figurens längd på skärmen, och hur den vänds så att styrbords bog syns
const VRIDS = new Set(['plane']), TILL_LANDS = new Set(['walker', 'rider', 'train']);
const STRECK = 0.045; // ett streck och en lucka i en omstridd väg (radianer, cirka 290 km)

export function skapa({ globe, grupp, post, farg, etikett, smal, fri: friYta }) {
  const { rows, figures, places = [], start, frame, startYear, pace, dates, camera, doubt } = post.track, takt = pace?.map(([at, hour]) => ({ at, hour })) ?? post.steps, // hur fort tiden går: egna tider i track, annars stegens hour
    slut = post.duration, sist = Math.max(...rows.map(r => r[TIMME]));
  const manad = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  let narhet = 0, ute = false; // narhet: 1 när kameran är inne vid en kollision. ute: besökaren styr klotet, och kameran går aldrig in
  const { gone, quiet } = post.track, krock = post.track.collision && kollision(post.track.collision); // på nära håll: kameran går in, och ut igen
  const inne = ms => (ute ? 0 : krock.nara(ms));
  const mal = rows.filter((r, i) => r[FIGUR] !== rows[i + 1]?.[FIGUR]), mots = mal.length > 1 && mal.every(r => r[LAT] === mal[0][LAT] && r[LON] === mal[0][LON]); // figurer som möts
  // Med frame visas ett litet område stilla: där räknas måtten vid klotets yta, och linjen byggs om när kameran flyger in så att den är lika tjock på skärmen
  const pixel = () => (frame ? 1 / globe.pxPerR() : globe._pxWorld());
  const ram = frame && { type: 'Polygon', coordinates: [[[frame[0], frame[1]], [frame[2], frame[1]], [frame[2], frame[3]], [frame[0], frame[3]], [frame[0], frame[1]]]] };
  const farger = { linje: farg('--lamp'), tyst: farg('--parchment-dim') };
  const material = (color, mer) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, ...mer });

  // Delar av vägen som forskare tvivlar på (doubt: första och sista raden) ritas streckade. Strecken räknas från närmaste ände, så att en resa
  // fram och tillbaka samma väg får strecken på varandra och inte fyller sina egna luckor
  const spann = (doubt ?? []).map(([a, b]) => [a, b].map(i => ruttLangd(rows.slice(0, i + 1)))), lucka = l => spann.some(([a, b]) => l >= a && l <= b && Math.min(l - a, b - l) % STRECK > STRECK * 0.55);
  const streckad = (geo, antal, langd) => {
    const index = geo.index.array, per = index.length / antal;
    for (let i = 0; i < antal; i++) if (lucka(langd * (i + 0.5) / antal)) index.fill(0, i * per, (i + 1) * per);
    return geo;
  };
  const rutter = figures.map((sort, nr) => {
    const rader = rows.filter(r => r[FIGUR] === nr), langd = ruttLangd(rader);
    const framme = rader.findLast((r, i) => i && (r[LAT] !== rader[i - 1][LAT] || r[LON] !== rader[i - 1][LON]))[TIMME];
    const antal = Math.max(160, Math.ceil(langd * 64)); // högst cirka 100 km mellan punkterna, så att en lång linje följer kusten
    const punkter = Array.from({ length: antal + 1 }, (_, i) => ruttVid(rader, null, langd * i / antal));
    const kurva = new THREE.CatmullRomCurve3(punkter.map(p => latLonToVec3(p.lat, p.lon, frame ? R * 1.0004 : HOJD)));
    const ror = radie => streckad(new THREE.TubeGeometry(kurva, antal * 2, radie, 6), antal * 2, langd);
    const linje = new THREE.Mesh(ror(0.0026), material(farger.linje.clone(), { opacity: 0.95, depthTest: !frame }));
    linje.renderOrder = 3;
    if (TILL_LANDS.has(sort)) { // till lands syns den ljusa linjen dåligt: en mörk kant runt den
      linje.kant = new THREE.Mesh(ror(0.0055), material(farg('--night'), { opacity: 0.6, depthTest: !frame }));
      linje.kant.renderOrder = 2.5; grupp.add(linje.kant);
    }
    // Saltmarschen (frame) behåller brickan: den medeltida vandraren i mantel och huva passar inte där (#4901)
    const tredje = sort === 'walker' && frame ? undefined : FIGURER_3D[sort], kurs = ms => { // färdriktningen, mot öster och norr
      const { langd: l } = ruttVid(rader, timmeVid(takt, ms)), [a, b] = [l - 0.02, l + 0.02].map(x => ruttVid(rader, null, Math.max(0, Math.min(langd, x))));
      return [((b.lon - a.lon + 540) % 360 - 180) * Math.cos((a.lat + b.lat) * Math.PI / 360), b.lat - a.lat];
    };
    const figur = tredje && Object.assign(figur3d(krock ? krock.bygg : tredje.bygg, { globe, grupp, mark: tredje.mark }), { vrid: vridningar(kurs, slut), px: tredje.px, hog: tredje.hog ?? 0.95, mark: tredje.mark });
    // Figuren är en rund bricka med en siluett, lagd mot klotet med norr uppåt. Den är förstorad och lika stor på skärmen i alla zoomlägen
    const bricka = new THREE.Group();
    const siluett = !tredje && new THREE.ShapeGeometry(SILUETTER[sort].map(d => new THREE.Shape(d.map(([x, y]) => new THREE.Vector2(x, y)))));
    const delar = tredje ? [] : [[new THREE.CircleGeometry(1.12, 40), '--brass-light'], [new THREE.CircleGeometry(1, 40), '--night'], [siluett, '--parchment']]
      .map(([geo, f], i) => { const m = new THREE.Mesh(geo, material(farg(f), { side: THREE.DoubleSide, depthTest: true })); m.renderOrder = 6 + i + nr * 3; m.position.z = i * 0.02; bricka.add(m); return m; });
    grupp.add(linje, bricka);
    const kvar = rader.at(-1)[TIMME] > framme; // figuren har gått vidare när berättelsen fortsätter efter målet
    return { rader, langd, antal, ror, px: 0, linje, bricka, figur, delar, vrids: VRIDS.has(sort), borta: gone != null ? tidForTimme(takt, gone) : kvar ? tidForTimme(takt, framme) : Infinity,
      ivag: tidForTimme(takt, rader.findLast((r, i) => rader.slice(0, i + 1).every(x => x[LAT] === rader[0][LAT] && x[LON] === rader[0][LON]))[TIMME]) };
  });
  const skyltar = places.map(p => {
    const r = rows[p.row], vast = ((smal() && p.sideSmall) || p.side) === 'west';
    return { ms: tidForTimme(takt, r[TIMME]), sen: p.reveal === 'reached', lage: latLonToVec3(r[LAT], r[LON], R), rutt: rutter[r[FIGUR]], lapp: etikett([r[LON], r[LAT]], text(p.name), null, { dx: (vast ? -1 : 1) * 24, dy: p.dy ?? -18, overst: !!frame }) };
  });

  const punkt = p => latLonToVec3(p.lat, p.lon).normalize();
  /** Det minsta runda utsnitt som rymmer två figurer, eller hela vägen som en ensam figur har gått hittills: mitten och bredden (radianer). */
  const lat = p => Math.asin(p.y); // i radianer
  const utsnitt = punkter => {
    const mitt = punkter[0].clone().add(punkter.at(-1)).normalize(), langst = () => punkter.reduce((a, p) => (p.dot(mitt) < a.dot(mitt) ? p : a));
    for (let i = 2; i < 200; i++) mitt.lerp(langst(), 1 / i).normalize();
    return { mitt, bredd: 2 * mitt.angleTo(langst()), hojd: 2 * Math.max(...punkter.map(p => Math.abs(lat(p) - lat(mitt)))) };
  };
  const STEG = 120, vag = rutter.length === 1 && Array.from({ length: STEG + 1 }, (_, i) => punkt(ruttVid(rutter[0].rader, null, rutter[0].langd * i / STEG)));
  const vyer = vag && vag.map((_, i) => utsnitt(vag.slice(0, i + 1))); // räknas en gång: kameran glider mellan dem
  const vy = timme => {
    if (!vag) { const [a, b] = rutter.map(r => punkt(ruttVid(r.rader, mots ? 0 : timme))); return { mitt: a.clone().add(b).normalize(), bredd: a.angleTo(b), hojd: Math.abs(lat(a) - lat(b)) }; }
    const x = ruttVid(rutter[0].rader, timme).langd / rutter[0].langd * STEG, i = Math.min(STEG - 1, Math.floor(x)), u = x - i;
    return { mitt: vyer[i].mitt.clone().lerp(vyer[i + 1].mitt, u).normalize(), bredd: vyer[i].bredd + (vyer[i + 1].bredd - vyer[i].bredd) * u, hojd: vyer[i].hojd + (vyer[i + 1].hojd - vyer[i].hojd) * u };
  };

  return {
    egenKlocka: true, kortRuta: true, glesa: true, langKlocka: !start && startYear === undefined, utanSken: !!quiet, utanKort: !!quiet,
    rita(ms) {
      const timme = timmeVid(takt, ms), px = pixel(), radie = (mots ? 14 : 17) * px, gap = (mots ? 15.5 : 19) * px / R; // gap: brickornas avstånd till en gemensam start eller ett gemensamt mål
      for (const r of rutter) {
        const lage = ruttVid(r.rader, timme);
        if (frame && Math.abs(px / r.px - 1) > 0.06) {
          for (const [m, bredd] of [[r.linje, 1.7], [r.linje.kant, 3.2]]) if (m) { m.geometry.dispose(); m.geometry = r.ror(bredd * px); }
          r.px = px;
        }
        r.linje.geometry.setDrawRange(0, Math.floor(r.linje.geometry.index.count * lage.langd / r.langd / 36) * 36);
        r.linje.kant?.geometry.setDrawRange(0, r.linje.geometry.drawRange.count);
        // Linjen bleknar när förbindelsen gör det (kolumnen signal: 1 fungerar, 0 tyst)
        r.linje.material.color.copy(farger.tyst).lerp(farger.linje, lage.rad[SIGNAL] ?? 1);
        // Figurer som startar på samma plats ritas intill varandra, så att båda syns, och likaså när de möts
        const ritad = rutter.length > 1 ? ruttVid(r.rader, null, mots ? Math.min(lage.langd, r.langd - gap) : Math.max(lage.langd, gap)) : lage;
        const p = latLonToVec3(ritad.lat, ritad.lon, R * (frame ? 1.001 : 1.012)), upp = p.clone().normalize();
        const ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
        r.mitt = upp.clone().multiplyScalar(R);
        r.bricka.matrixAutoUpdate = false;
        r.bricka.matrix.makeBasis(ost, norr, upp).scale(new THREE.Vector3(radie, radie, radie)).setPosition(p);
        if (r.vrids) {
          const kurs = punkt(ruttVid(r.rader, null, Math.min(r.langd, ritad.langd + 0.01))).sub(punkt(ruttVid(r.rader, null, Math.max(0, ritad.langd - 0.01))));
          r.delar[2].rotation.z = Math.atan2(kurs.dot(norr), kurs.dot(ost));
        } else if (!r.figur) r.delar[2].scale.x = ritad.ostut ? 1 : -1;
        if (quiet && !r.vrids && !r.figur) { // vågrätt i bilden: nära klotets kant skulle fartyget annars luta, och se ut att sjunka
          const y = v => globe.group.localToWorld(p.clone().addScaledVector(v, radie)).project(globe.camera).y, y0 = globe.group.localToWorld(p.clone()).project(globe.camera).y;
          r.delar[2].rotation.z = Math.atan2(y0 - y(ost), y(norr) - y0);
        }
        const syns = (r.borta === Infinity ? 1 : 1 - mjuk(r.borta + 600, r.borta + 1500, ms)) * (mots ? mjuk(r.ivag - 3200, r.ivag - 2400, ms) : 1); // figurer som möts syns först strax innan de ger sig av
        r.bricka.visible = syns > 0;
        if (r.figur) {
          const k = krock ? inne(ms) : 0, langd = r.figur.px[smal() ? 1 : 0], fri = smal() && friYta?.(), stor = fri ? Math.min(NARA[1], (fri[1] - fri[0]) * 0.95) : NARA[0], v0 = r.figur.vrid(ms), v = r.figur.mark ? v0 - 0.5 * Math.cos(v0) : v0; // den som går vänder sig lite mot betraktaren
          if (krock) { krock.rita(ms, k); narhet = k; r.linje.material.opacity = 0.95 * (1 - mjuk(0.1, 0.5, k)); }
          r.figur.placera(p, langd * (stor / langd) ** k, v + (NARA_VY - v) * k, 0.45 + 0.13 * k, 0.6 + 0.6 * k); r.figur.tona(syns);
        }
        for (const d of r.delar) d.material.opacity = syns;
      }
      // I mobil är klotet litet: medan resan går visas bara namnet på platsen som senast nåddes, prickarna står kvar (#4901). Slutbilden visar alla som får plats
      const senast = smal() && vag && !frame && !quiet && ms < slut ? skyltar.findLast(s => ms >= s.ms) : null;
      for (const s of skyltar) {
        s.lapp.skylt(narhet <= 0.1 && (!senast || s === senast)); // på nära håll finns inga orter i bilden
        if (s.sen) s.lapp.visa(ms >= s.ms); // skylten kommer när figuren är framme, så att den inte hamnar bakom panelerna innan dess
        s.lapp.tack(rutter.some(r => r.bricka.visible && r.mitt.distanceTo(s.lage) < 20 * px));
        s.lapp.tand(ms >= s.ms && (ruttVid(s.rutt.rader, timme).rad[SIGNAL] ?? 1) > 0);
      }
      if (startYear !== undefined) return formatYear(startYear + Math.floor(timme));
      if (!start) return ui('animation.elapsed', { time: formatDecimal(timme >= sist ? sist : Math.floor(timme)) });
      if (dates === 'year') return ui('animation.about', { time: new Date(Date.parse(start) + timme * 3600e3).getUTCFullYear() });
      if (dates === 'month') return manad.format(new Date(Date.parse(start) + timme * 3600e3));
      return formatDate(new Date(Date.parse(start) + timme * 3600e3).toISOString().slice(0, 10));
    },
    /** Besökaren har tagit över klotet innan kameran gick in: fartyget förblir litet, och resten syns i texten. */
    stannaUte() { ute = true; },
    /** 3D-figurerna följer kameran. */
    bild() { for (const r of rutter) r.figur?.bild(); },
    /** Platsen på skärmen för varje synlig figur och rutan den täcker, i pixlar: där får ingen skylt stå. Ett 3D-skepp står på sin plats, en bricka ligger mitt över den. */
    rutor: () => rutter.filter(r => r.bricka.visible).map(r => {
      const p = globe.project(r.mitt), b = r.figur?.px[smal() ? 1 : 0], h = b * r.figur?.hog;
      if (r.figur?.mark) { // lutar efter marken: rutan går från fötterna till huvudet
        const t = globe.project(r.figur.topp()), x = Math.min(p.x, t.x) - b * 0.26, y = Math.min(p.y, t.y);
        return { ...p, bredvid: true, ruta: { x, y, b: Math.abs(p.x - t.x) + b * 0.52, h: Math.abs(p.y - t.y) + 6 } };
      }
      return { ...p, ruta: b ? { x: p.x - b / 2, y: p.y - h, b, h: h + 6 } : { x: p.x - 16, y: p.y - 16, b: 32, h: 32 } };
    }),
    /** De synliga figurernas lägen på klotet, för proven. */
    figurer: () => rutter.filter(r => r.bricka.visible).map(r => r.figur?.mitt() ?? new THREE.Vector3().setFromMatrixPosition(r.bricka.matrix)),
    /** Kameran visar det som är ritat hittills och backar när linjen växer. En lång rutt med stora svängar har egna lägen i camera. */
    kamera(ms) {
      if (frame) return { ram, ruta: { west: frame[0], south: frame[1], east: frame[2], north: frame[3] } };
      if (camera) {
        const k = kameraVid(camera, timmeVid(takt, ms));
        return { ...k, zoom: smal() ? Math.max(0.8, k.zoom * 0.8) : k.zoom, utanMarkorer: mots };
      }
      const v = vy(timmeVid(takt, ms)), { mitt } = v, bredd = Math.max(MINST, v.bredd) * MARGINAL;
      // Den fria bredden: hela i smal skärm, annars mellan spelarens ruta och faktarutan (cirka 410 px på var sida)
      const { aspect, fov } = globe.camera, fri = smal() ? (vag ? 0.85 : 0.95) : Math.max(0.35, 1 - 820 / globe.canvas.clientWidth);
      // I mobil är den fria ytan låg: en väg i nord-sydlig riktning (Hōkūleʻa 1976) ska rymmas mellan sidhuvudet och rutan, med plats för figur och skylt
      const yta = smal() && friYta?.(), langt = yta ? v.hojd * globe.canvas.clientHeight / (2 * Math.tan(fov * Math.PI / 360) * Math.max(50, yta[1] - yta[0] - 80)) : 0;
      const min = langt ? 0.45 : vag ? 0.7 : 0.8; // en resa över en halv jordglob ryms bara om klotet är lite mindre än annars
      const nara = 2 * Math.tan(fov * Math.PI / 360) * Math.min(aspect * fri, 1.2);
      const zoom = Math.max(min, Math.min(3.2, globe.baseDist / (R + Math.max(bredd / nara, langt))));
      if (krock) { // in till platsen, och ut igen. Kameran sitter lite under klotets mitt: klotet vrids så att platsen ligger mitt i bilden (axel)
        const k = inne(ms), m = mitt.clone().lerp(rutter[0].mitt.clone().normalize(), 1 - (1 - k) ** 3).normalize(), under = Math.asin(-globe.camera.position.y / R) * 180 / Math.PI;
        const at = smal() ? 0 : 90 * k / globe.pxPerR() * 180 / Math.PI; // på bred skärm lite åt höger, bort från rutan
        return { lat: Math.asin(m.y) * 180 / Math.PI + under, lon: lonAv(m) - at, zoom: globe.baseDist / (R + (globe.baseDist / zoom - R) ** (1 - k) * (NARA_AVSTAND - R) ** k), min, max: globe.baseDist / NARA_AVSTAND, inne: k, axel: true, utanMarkorer: true };
      }
      // Ett 3D-skepp är högt: i smal skärm vrids klotet så mycket att masterna går fria från sidhuvudet
      const hogt = smal() && rutter.find(r => r.figur), f = hogt && friYta?.();
      let upp = 0;
      if (f) {
        const lp = lat(hogt.mitt.clone().normalize()), lm = Math.asin(mitt.y), fokal = globe.canvas.clientHeight / (2 * Math.tan(fov * Math.PI / 360)), dist = globe.baseDist / zoom;
        const topp = u => fokal * R * Math.sin(lp - lm - u) / (dist - R * Math.cos(lp - lm - u)) + hogt.figur.px[1] * 0.95 + 26; // pixlar över mitten av den fria ytan
        let hog = 0.5;
        for (let i = 0; i < 16; i++) { const u = (upp + hog) / 2; if (topp(u) > (f[1] - f[0]) / 2) upp = u; else hog = u; }
        upp *= 180 / Math.PI;
      }
      return { lat: Math.asin(mitt.y) * 180 / Math.PI + upp, lon: lonAv(mitt), zoom, min, utanMarkorer: !!quiet || mots || rutter.some(r => r.figur) }; // händelsernas märken mitt på en bana ser ut som stationer, och skymmer en 3D-figur
    },
    /** Slutbilden i Platt karta: linjerna, streckade om förbindelsen är tyst, och en ring vid varje plats. */
    platt(ctx, W, H, u) {
      const x = lon => (lon + 180) / 360 * W, y = lat => (90 - lat) / 180 * H, timme = timmeVid(takt, slut);
      for (const r of rutter) {
        const tyst = r.rader.at(-1)[SIGNAL] === 0, hit = ruttVid(r.rader, timme).langd;
        ctx.setLineDash(tyst ? [7 * u, 5 * u] : []);
        ctx.beginPath();
        const { antal } = r, delar = [[]]; // en ny del efter varje lucka i en omstridd väg
        for (let i = 0; i <= antal; i++) { const l = hit * i / antal; if (lucka(l)) { if (delar.at(-1).length) delar.push([]); } else delar.at(-1).push(ruttVid(r.rader, null, l)); }
        for (const del of delar) for (const bit of bitarUtanDatumlinje(del)) bit.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](x(p.lon), y(p.lat)));
        ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 5 * u; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2.5 * u; ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const { row } of places) {
        ctx.beginPath(); ctx.arc(x(rows[row][LON]), y(rows[row][LAT]), 8 * u, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 5 * u; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2.5 * u; ctx.stroke();
      }
    },
  };
}

/** Longituden för en punkt på klotet (omvändningen av latLonToVec3). */
function lonAv(v) {
  const o = latLonToVec3(0, 0).normalize(), n = latLonToVec3(0, 90).normalize();
  return Math.atan2(v.dot(n), v.dot(o)) * 180 / Math.PI;
}
