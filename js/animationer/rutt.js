// Animationen rutt (#4739): en eller flera figurer följer var sin väg över globen, och linjen ritas efter hand bakom dem. Lägen och tider kommer
// ur track (data/animationer/), och hur fort tiden går ur hour i postens steps. Mellan två kända lägen går figuren i jämn fart längs
// storcirkeln. En ny rutt behöver bara en post och en fil med lägen; händelserna som använder scenen står i docs/animationer.md.
// För katastrofer: quiet döljer faktarutan, händelsernas märken och deras sken, och gone är timmen då figuren stilla tonas bort.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, formatDate, formatDecimal, formatYear } from '../model.js';
import { ui, LANG } from '../i18n.js';
import { figur3d } from './figur3d.js';
import { skattskepp, atlantangare, segelbat } from '../figurer-skepp.js';
import { FARDER } from '../figurer-farder.js';
import { farkoster } from '../figurer-farkoster.js';
import { vandraren } from '../figurer-vandrare.js';
import { truppform } from '../figurer-trupper.js';
import { kollision } from './kollision.js';
import { plattNamn, ramRunt } from './plattkarta.js';
import { mjuk, timmeVid, tidForTimme, ruttVid, ruttLangd, bitarUtanDatumlinje, kameraVid, vridningar } from './bana.js';

const [FIGUR, TIMME, LAT, LON, SIGNAL] = [0, 1, 2, 3, 4]; // kolumnerna i track.rows, samma ordning som track.columns
const HOJD = R * 1.006, MARGINAL = 1.5, MINST = 0.34; // kamerans bild: marginal runt det som är ritat, och minsta utsnitt (radianer)

/** Figurernas siluetter i en ruta från -1 till 1, sedda från sidan. Bara vandraren på Saltmarschen är kvar; allt annat är i 3D. */
const SILUETTER = {
  walker: [ // vandrare med stav och knyte
    [[-0.13, 0.5], [-0.17, 0.62], [-0.11, 0.74], [0.02, 0.78], [0.14, 0.72], [0.18, 0.6], [0.12, 0.5]],
    [[-0.16, 0.44], [0.12, 0.44], [0.24, 0.1], [0.3, -0.34], [-0.32, -0.34], [-0.24, 0.1]],
    [[-0.2, -0.36], [-0.02, -0.36], [-0.26, -0.72], [-0.42, -0.72]], [[0.04, -0.36], [0.22, -0.36], [0.34, -0.72], [0.16, -0.72]],
    [[0.1, 0.36], [0.44, 0.1], [0.4, 0.02], [0.06, 0.2]], [[0.42, 0.56], [0.48, 0.56], [0.56, -0.72], [0.5, -0.72]],
    [[-0.2, 0.42], [-0.44, 0.38], [-0.5, 0.16], [-0.36, 0.04], [-0.24, 0.12]],
  ],
};
/** En figur ur js/figurer-farder.js, krympt till längden 1 och med mitten på platsen. */
const fard = (namn, bygg = FARDER[namn]) => fig => {
  const hel = new THREE.Group();
  for (const _ of bygg(hel) ?? []); // formerna i js/figurer-farkoster.js är generatorer
  const { min, max } = new THREE.Box3().setFromObject(hel), langd = max.x - min.x;
  hel.scale.setScalar(1 / langd); hel.position.x = -(min.x + max.x) / 2 / langd;
  fig.add(hel);
};
/** En här på väg (#4925): ryttare och fotfolk ur js/figurer-trupper.js i en gles rad med ansiktet mot +x, krympt till längden 1. */
const vinterhar = fig => {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(1.7, 1.65, 1.55) }), hel = new THREE.Group();
  for (const [namn, x, z, h] of [['cuirassier-horse', 0.95, 0.1, 0.95], ['cuirassier-horse', 0.3, -0.4, 0.95], ['pike-foot', -0.35, 0.25, 0.7], ['musketeer-foot', -0.62, -0.25, 0.7], ['musketeer-foot', -0.95, 0.2, 0.7]]) {
    const geo = truppform(namn, '#4c6076', 0.02); geo.computeBoundingBox();
    const m = new THREE.Mesh(geo, mat), langre = namn === 'pike-foot' ? 1.45 : 1;
    m.scale.setScalar(h * langre / (geo.boundingBox.max.y - geo.boundingBox.min.y)); m.position.set(x, -geo.boundingBox.min.y * m.scale.y, z); m.rotation.y = Math.PI / 2; hel.add(m);
  }
  const { min, max } = new THREE.Box3().setFromObject(hel), langd = max.x - min.x;
  hel.scale.setScalar(1 / langd); hel.position.x = -(min.x + max.x) / 2 / langd; fig.add(hel);
};
/** Med frame ritas linjen utan djup: figuren ritas då efter den, så att linjen inte går över skrovet. */
const overst = bygg => fig => { bygg(fig); fig.traverse(o => { if (o.material) { o.material.transparent = true; o.renderOrder = 8; } }); };
/** Figurer i 3D (#4904) i stället för en bricka med siluett: figurens namn i track och funktionen som bygger den, med längden på skärmen (px, bred och smal skärm). mark: går på land, är hög i stället för lång (px är höjden) och vänder sig lite mot betraktaren. */
const FIGURER_3D = {
  junk: { bygg: skattskepp, px: [104, 76] },
  walker: { bygg: vandraren, px: [72, 62], mark: true },
  sailboat: { bygg: segelbat, px: [96, 72], hog: 0.75 }, // vandrarens båt på sjösträckorna (sea i track, #4901)
  liner: { bygg: atlantangare, px: [96, 80], hog: 0.45 }, // hog: höjden över platsen i figurens längder, annars 0,95
  'square-caravel': { bygg: fard('square-caravel'), px: [96, 72], hog: 0.75 },
  'castled-carrack': { bygg: fard('castled-carrack'), px: [96, 72], hog: 0.8 },
  'ortelius-carrack': { bygg: fard('ortelius-carrack'), px: [96, 72], hog: 0.85 },
  'hokulea-canoe': { bygg: fard('hokulea-canoe'), px: [96, 72], hog: 0.8, mest: 0.95 }, // mest: vänds mer in i bilden, för en väg nästan rakt norrut eller söderut
  'agamemnon-cable-ship': { bygg: fard('agamemnon-cable-ship'), px: [92, 66], hog: 0.65 },
  'niagara-cable-frigate': { bygg: fard('niagara-cable-frigate'), px: [92, 66], hog: 0.6 },
  'anglia-cable-steamer': { bygg: fard('anglia-cable-steamer'), px: [88, 62], hog: 0.5 },
  'colonia-cable-steamer': { bygg: fard('colonia-cable-steamer'), px: [88, 62], hog: 0.55 },
  'silver-monoplane': { bygg: fard('silver-monoplane'), px: [66, 54], hog: 0.5, uppifran: true }, // uppifran: ses snett uppifrån, med nosen längs kursen
  'southern-cross-trimotor': { bygg: fard('southern-cross-trimotor'), px: [72, 58], hog: 0.5, uppifran: true },
  'aigle-paddle-yacht': { bygg: fard('aigle-paddle-yacht'), px: [84, 62], hog: 0.55, mest: 0.95 },
  'paddle-steamer': { bygg: fard('paddle-steamer', farkoster['paddle-steamer']), px: [92, 68], hog: 0.4, mest: 0.95 },
  'ancon-steamer': { bygg: fard('ancon-steamer'), px: [84, 62], hog: 0.5 },
  'northumbrian-locomotive': { bygg: fard('northumbrian-locomotive'), px: [76, 60], hog: 0.65 },
  'jupiter-locomotive': { bygg: fard('jupiter-locomotive'), px: [76, 58], hog: 0.4 },
  'up119-locomotive': { bygg: fard('up119-locomotive'), px: [76, 58], hog: 0.4 },
  'envoy-rider': { bygg: fard('envoy-rider'), px: [80, 62], hog: 0.55 },
  'winter-army': { bygg: vinterhar, px: [104, 84], hog: 0.6 },
};
/** Is på vattnet längs vägen (ice i track, km åt var sida): en mjuk ljus yta med sprickor, där landet skärs bort med samma kustkarta som utsnittet. Schematisk. */
function isyta(globe, [v, s, o, n], rader, km) {
  const B = 1280, H = Math.round(B * (n - s) / (o - v) / Math.cos((s + n) * Math.PI / 360)), duk = document.createElement('canvas'); duk.width = B; duk.height = H;
  const ctx = duk.getContext('2d'), x = lon => (lon - v) / (o - v) * B, y = lat => (n - lat) / (n - s) * H, bredd = km / 111.2 / (n - s) * H;
  const karta = new THREE.CanvasTexture(duk), geo = new THREE.BufferGeometry(), N = 24, pos = [], uv = [], index = []; karta.colorSpace = THREE.SRGBColorSpace;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { pos.push(...latLonToVec3(s + (n - s) * j / N, v + (o - v) * i / N, R * 1.0003).toArray()); uv.push(i / N, j / N); if (i < N && j < N) { const a = j * (N + 1) + i; index.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(index); geo.addEventListener('dispose', () => karta.dispose());
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: karta, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); m.renderOrder = 1; m.visible = false;
  globe.detail.loadFineLand().then(land => {
    if (!land) return; // utan kustkartan skulle isen täcka land
    const vag = () => { ctx.beginPath(); rader.forEach((r, i) => ctx[i ? 'lineTo' : 'moveTo'](x(r[LON]), y(r[LAT]))); };
    ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(226,236,240,0.16)';
    for (let i = 0; i < 9; i++) { vag(); ctx.lineWidth = bredd * 2 * (1 - i * 0.07); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-atop'; ctx.strokeStyle = 'rgba(92,124,146,0.5)'; ctx.lineWidth = 1.2; // sprickor, samma varje gång
    for (let i = 0; i < 420; i++) { let a = (i * 0.61803 % 1) * B, b = (i * 0.75488 % 1) * H, w = i * 2.4; ctx.beginPath(); ctx.moveTo(a, b); for (let k = 0; k < 4; k++) { w += Math.sin(i * 7.1 + k * 3.3) * 0.9; a += Math.cos(w) * 13; b += Math.sin(w) * 13; ctx.lineTo(a, b); } ctx.stroke(); }
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
    const kx = B / (o - v) * 360 / land.width, ky = H / (n - s) * 180 / land.height; ctx.setTransform(kx, 0, 0, ky, x(-180), y(90)); ctx.fill(new Path2D(land.path)); ctx.setTransform(1, 0, 0, 1, 0, 0);
    karta.needsUpdate = true; m.visible = true; globe.invalidate();
  });
  return m;
}
const NARA = [430, 270], NARA_AVSTAND = R * 1.32, NARA_VY = Math.PI + 0.9; // en kollision på nära håll: figurens längd på skärmen, och hur den vänds så att styrbords bog syns
const TILL_LANDS = new Set(['walker', 'envoy-rider', 'winter-army', 'northumbrian-locomotive', 'jupiter-locomotive', 'up119-locomotive']);
const STRECK = 0.045; // ett streck och en lucka i en omstridd väg (radianer, cirka 290 km)

export function skapa({ globe, grupp, post, farg, etikett, smal, fri: friYta }) {
  const { rows, figures, places = [], start, frame, startYear, pace, dates, camera, doubt, sea, seaFigure } = post.track, takt = pace?.map(([at, hour]) => ({ at, hour })) ?? post.steps, // hur fort tiden går: egna tider i track, annars stegens hour
    slut = post.duration, sist = Math.max(...rows.map(r => r[TIMME]));
  const manad = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  let narhet = 0, ute = false; // narhet: 1 när kameran är inne vid en kollision. ute: besökaren styr klotet, och kameran går aldrig in
  const { gone, quiet } = post.track, krock = post.track.collision && kollision(post.track.collision); // på nära håll: kameran går in, och ut igen
  const inne = ms => (ute ? 0 : krock.nara(ms));
  const mal = rows.filter((r, i) => r[FIGUR] !== rows[i + 1]?.[FIGUR]), mots = mal.length > 1 && mal.every(r => r[LAT] === mal[0][LAT] && r[LON] === mal[0][LON]); // figurer som möts
  // Med frame visas ett litet område stilla: där räknas måtten vid klotets yta, och linjen byggs om när kameran flyger in så att den är lika tjock på skärmen
  const pixel = () => (frame ? 1 / globe.pxPerR() : globe._pxWorld());
  const ram = frame && { type: 'Polygon', coordinates: [[[frame[0], frame[1]], [frame[2], frame[1]], [frame[2], frame[3]], [frame[0], frame[3]], [frame[0], frame[1]]]] };
  if (frame && post.track.ice) grupp.add(isyta(globe, frame, rows, post.track.ice));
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
    const figur = tredje && Object.assign(figur3d(krock ? krock.bygg : frame ? overst(tredje.bygg) : tredje.bygg, { globe, grupp, mark: tredje.mark }), { vrid: vridningar(kurs, slut, tredje.uppifran ? { mest: Math.PI / 2, hall: 0 } : { mest: tredje.mest }), px: tredje.px, hog: tredje.hog ?? 0.95, mark: tredje.mark, lut: tredje.uppifran ? 1.3 : 0.45 });
    // Sjösträckor (sea: första och sista raden, som doubt) går figuren över i en båt (seaFigure), och tillbaka till fots på land (#4901)
    const batForm = sea && FIGURER_3D[seaFigure], hav = batForm && sea.map(([a, b]) => [a, b].map(i => ruttLangd(rows.slice(0, i + 1))));
    if (figur && batForm) {
      const bat = Object.assign(figur3d(batForm.bygg, { globe, grupp }), { vrid: vridningar(kurs, slut, { mest: batForm.mest }), px: batForm.px, hog: batForm.hog ?? 0.95, mark: false, lut: 0.45 });
      figur.bat = bat; figur.hav = hav;
    }
    // Figuren är en rund bricka med en siluett, lagd mot klotet med norr uppåt. Den är förstorad och lika stor på skärmen i alla zoomlägen
    const bricka = new THREE.Group();
    const siluett = !tredje && new THREE.ShapeGeometry(SILUETTER[sort].map(d => new THREE.Shape(d.map(([x, y]) => new THREE.Vector2(x, y)))));
    const delar = tredje ? [] : [[new THREE.CircleGeometry(1.12, 40), '--brass-light'], [new THREE.CircleGeometry(1, 40), '--night'], [siluett, '--parchment']]
      .map(([geo, f], i) => { const m = new THREE.Mesh(geo, material(farg(f), { side: THREE.DoubleSide, depthTest: true })); m.renderOrder = 6 + i + nr * 3; m.position.z = i * 0.02; bricka.add(m); return m; });
    grupp.add(linje, bricka);
    const kvar = rader.at(-1)[TIMME] > framme; // figuren har gått vidare när berättelsen fortsätter efter målet
    return { rader, langd, antal, ror, px: 0, linje, bricka, figur, delar, borta: gone != null ? tidForTimme(takt, gone) : kvar ? tidForTimme(takt, framme) : Infinity,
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
      const timme = timmeVid(takt, ms), px = pixel(), radie = (mots ? 14 : 17) * px;
      for (const r of rutter) {
        const lage = ruttVid(r.rader, timme);
        const f = r.figur?.bat && r.figur.hav.some(([a, b]) => lage.langd >= a && lage.langd <= b) ? r.figur.bat : r.figur; // båten på sjösträckorna (#4901)
        r.aktiv = f;
        if (f && r === rutter[0]) globe.canvas.dataset.ruttfigur = f === r.figur?.bat ? seaFigure : figures[0]; // vilken figur som syns nu, för proven
        if (frame && Math.abs(px / r.px - 1) > 0.06) {
          for (const [m, bredd] of [[r.linje, 1.7], [r.linje.kant, 3.2]]) if (m) { m.geometry.dispose(); m.geometry = r.ror(bredd * px); }
          r.px = px;
        }
        r.linje.geometry.setDrawRange(0, Math.floor(r.linje.geometry.index.count * lage.langd / r.langd / 36) * 36);
        r.linje.kant?.geometry.setDrawRange(0, r.linje.geometry.drawRange.count);
        // Linjen bleknar när förbindelsen gör det (kolumnen signal: 1 fungerar, 0 tyst)
        r.linje.material.color.copy(farger.tyst).lerp(farger.linje, lage.rad[SIGNAL] ?? 1);
        // Figurer som startar på samma plats ritas intill varandra, så att båda syns, och likaså när de möts: en dryg halv figur från platsen (gap)
        const gap = f ? f.px[smal() ? 1 : 0] * 0.54 / globe.pxPerR() / R : (mots ? 15.5 : 19) * px / R; // 3D-figuren mäts vid klotets yta
        const ritad = rutter.length > 1 ? ruttVid(r.rader, null, mots ? Math.min(lage.langd, r.langd - gap) : Math.max(lage.langd, gap)) : lage;
        const p = latLonToVec3(ritad.lat, ritad.lon, R * (frame ? 1.001 : 1.012)), upp = p.clone().normalize();
        const ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
        r.mitt = upp.clone().multiplyScalar(R);
        r.bricka.matrixAutoUpdate = false;
        r.bricka.matrix.makeBasis(ost, norr, upp).scale(new THREE.Vector3(radie, radie, radie)).setPosition(p);
        if (!r.figur) r.delar[2].scale.x = ritad.ostut ? 1 : -1;
        const syns = (r.borta === Infinity ? 1 : 1 - mjuk(r.borta + 600, r.borta + 1500, ms)) * (mots ? mjuk(r.ivag - 3200, r.ivag - 2400, ms) : 1); // figurer som möts syns först strax innan de ger sig av
        r.bricka.visible = syns > 0;
        if (f) {
          const k = krock ? inne(ms) : 0, langd = f.px[smal() ? 1 : 0], fri = smal() && friYta?.(), stor = fri ? Math.min(NARA[1], (fri[1] - fri[0]) * 0.95) : NARA[0], v0 = f.vrid(ms), v = f.mark ? v0 - 0.5 * Math.cos(v0) : v0; // den som går vänder sig lite mot betraktaren
          if (krock) { krock.rita(ms, k); narhet = k; r.linje.material.opacity = 0.95 * (1 - mjuk(0.1, 0.5, k)); }
          f.placera(p, langd * (stor / langd) ** k, v + (NARA_VY - v) * k, f.lut + 0.13 * k, 0.6 + 0.6 * k); f.tona(syns);
          for (const o of [r.figur, r.figur.bat]) if (o && o !== f) o.tona(0);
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
    bild() { for (const r of rutter) { r.figur?.bild(); r.figur?.bat?.bild(); } },
    /** Platsen på skärmen för varje synlig figur och rutan den täcker, i pixlar: där får ingen skylt stå. Ett 3D-skepp står på sin plats, en bricka ligger mitt över den. */
    rutor: () => rutter.filter(r => r.bricka.visible).map(r => {
      const a = r.aktiv ?? r.figur, p = globe.project(r.mitt), b = a?.px[smal() ? 1 : 0], h = b * a?.hog;
      if (a?.mark) { // lutar efter marken: rutan går från fötterna till huvudet
        const t = globe.project(a.topp()), x = Math.min(p.x, t.x) - b * 0.26, y = Math.min(p.y, t.y);
        return { ...p, bredvid: true, ruta: { x, y, b: Math.abs(p.x - t.x) + b * 0.52, h: Math.abs(p.y - t.y) + 6 } };
      }
      return { ...p, bredvid: !!b, ruta: b ? { x: p.x - b / 2, y: p.y - h, b, h: h + 6 } : { x: p.x - 16, y: p.y - 16, b: 32, h: 32 } };
    }),
    /** De synliga figurernas lägen på klotet, för proven. */
    figurer: () => rutter.filter(r => r.bricka.visible).map(r => (r.aktiv ?? r.figur)?.mitt() ?? new THREE.Vector3().setFromMatrixPosition(r.bricka.matrix)),
    /** Kameran visar det som är ritat hittills och backar när linjen växer. En lång rutt med stora svängar har egna lägen i camera. */
    kamera(ms) {
      if (frame) return { ram, ruta: { west: frame[0], south: frame[1], east: frame[2], north: frame[3] } };
      if (camera) {
        const k = kameraVid(camera, timmeVid(takt, ms));
        return { ...k, zoom: smal() ? Math.max(0.8, k.zoom * 0.8) : k.zoom, utanMarkorer: mots || rutter.some(r => r.figur) };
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
      plattNamn(ctx, W, H, u, places.map(p => ({ lon: rows[p.row][LON], lat: rows[p.row][LAT], namn: text(p.name) }))); // samma namn som på globen (#4951)
    },
    /** Rutan på Platt karta som ska synas: hela resan, inte bara en del av den (#4951). */
    plattRam: () => ramRunt([...rows.map(r => [r[LON], r[LAT]])]),
  };
}

/** Longituden för en punkt på klotet (omvändningen av latLonToVec3). */
function lonAv(v) {
  const o = latLonToVec3(0, 0).normalize(), n = latLonToVec3(0, 90).normalize();
  return Math.atan2(v.dot(n), v.dot(o)) * 180 / Math.PI;
}
