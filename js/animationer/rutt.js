// Animationen rutt (#4739): en eller flera figurer följer var sin väg över globen, och linjen ritas efter hand bakom dem. Lägen och tider kommer
// ur track (data/animationer/), och hur fort tiden går ur hour i postens steps. Mellan två kända lägen går figuren i jämn fart längs
// storcirkeln. Används för Atlantkabeln 1858, Lindbergh 1927, Columbus 1492, Vasco da Gama 1498, Magellan–Elcano 1519–1522, järnvägen över USA 1869 och Stillahavskabeln 1902; en ny rutt behöver bara en post och en fil med lägen.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, formatDate, formatDecimal } from '../model.js';
import { ui, LANG } from '../i18n.js';
import { mjuk, timmeVid, tidForTimme, ruttVid, ruttLangd, bitarUtanDatumlinje, kameraVid } from './bana.js';

const [FIGUR, TIMME, LAT, LON, SIGNAL] = [0, 1, 2, 3, 4]; // kolumnerna i track.rows, samma ordning som track.columns
const HOJD = R * 1.006, MARGINAL = 1.5, MINST = 0.34; // kamerans bild: marginal runt det som är ritat, och minsta utsnitt (radianer)

/** Figurernas siluetter i en ruta från -1 till 1, med fören åt höger: skeppen och tåget från sidan, planet uppifrån (det vrids åt färdriktningen). */
const SILUETTER = {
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
const VRIDS = new Set(['plane']);

export function skapa({ globe, grupp, post, farg, etikett, smal }) {
  const { rows, figures, places = [], start, camera } = post.track, slut = post.duration, sist = Math.max(...rows.map(r => r[TIMME]));
  const mal = rows.filter((r, i) => r[FIGUR] !== rows[i + 1]?.[FIGUR]), mots = mal.length > 1 && mal.every(r => r[LAT] === mal[0][LAT] && r[LON] === mal[0][LON]); // figurer som möts
  const farger = { linje: farg('--lamp'), tyst: farg('--parchment-dim') };
  const material = (color, mer) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, ...mer });

  const rutter = figures.map((sort, nr) => {
    const rader = rows.filter(r => r[FIGUR] === nr), langd = ruttLangd(rader);
    const framme = rader.findLast((r, i) => i && (r[LAT] !== rader[i - 1][LAT] || r[LON] !== rader[i - 1][LON]))[TIMME];
    const antal = Math.max(160, Math.ceil(langd * 64)); // högst cirka 100 km mellan punkterna, så att en lång linje följer kusten
    const punkter = Array.from({ length: antal + 1 }, (_, i) => ruttVid(rader, null, langd * i / antal));
    const kurva = new THREE.CatmullRomCurve3(punkter.map(p => latLonToVec3(p.lat, p.lon, HOJD)));
    const linje = new THREE.Mesh(new THREE.TubeGeometry(kurva, antal * 2, 0.0026, 6), material(farger.linje.clone(), { opacity: 0.95 }));
    linje.renderOrder = 3;
    // Figuren är en rund bricka med en siluett, lagd mot klotet med norr uppåt. Den är förstorad och lika stor på skärmen i alla zoomlägen
    const bricka = new THREE.Group();
    const siluett = new THREE.ShapeGeometry(SILUETTER[sort].map(d => new THREE.Shape(d.map(([x, y]) => new THREE.Vector2(x, y)))));
    const delar = [[new THREE.CircleGeometry(1.12, 40), '--brass-light'], [new THREE.CircleGeometry(1, 40), '--night'], [siluett, '--parchment']]
      .map(([geo, f], i) => { const m = new THREE.Mesh(geo, material(farg(f), { side: THREE.DoubleSide, depthTest: true })); m.renderOrder = 6 + i + nr * 3; m.position.z = i * 0.02; bricka.add(m); return m; });
    grupp.add(linje, bricka);
    const kvar = rader.at(-1)[TIMME] > framme; // figuren har gått vidare när berättelsen fortsätter efter målet
    return { rader, langd, antal, linje, bricka, delar, vrids: VRIDS.has(sort), borta: kvar ? tidForTimme(post.steps, framme) : Infinity,
      ivag: tidForTimme(post.steps, rader.findLast((r, i) => rader.slice(0, i + 1).every(x => x[LAT] === rader[0][LAT] && x[LON] === rader[0][LON]))[TIMME]) };
  });
  const skyltar = places.map(p => {
    const r = rows[p.row], vast = ((smal() && p.sideSmall) || p.side) === 'west';
    return { ms: tidForTimme(post.steps, r[TIMME]), sen: p.reveal === 'reached', lage: latLonToVec3(r[LAT], r[LON], R), rutt: rutter[r[FIGUR]], lapp: etikett([r[LON], r[LAT]], text(p.name), null, { dx: vast ? -12 : 12, dy: p.dy ?? -18 }) };
  });

  // Över mer än tre år visar klockan bara månaden: dagarna mellan två kända datum står inte i källorna
  const manad = sist > 3 * 8766 && new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { month: 'long', year: 'numeric', timeZone: 'UTC' });

  const punkt = p => latLonToVec3(p.lat, p.lon).normalize();
  /** De två ändarna av det som är ritat: två figurer (startplatserna om de ska mötas, så att kameran står still), eller startplatsen och den enda figuren. */
  const andar = timme => {
    const lagen = rutter.map(r => punkt(ruttVid(r.rader, mots ? 0 : timme)));
    return lagen.length > 1 ? lagen : [punkt(ruttVid(rutter[0].rader, 0)), lagen[0]];
  };

  return {
    egenKlocka: true, langKlocka: !start,
    rita(ms) {
      const timme = timmeVid(post.steps, ms), px = globe._pxWorld(), radie = (mots ? 14 : 17) * px, gap = (mots ? 15.5 : 19) * px / R; // gap: brickornas avstånd till en gemensam start eller ett gemensamt mål
      for (const r of rutter) {
        const lage = ruttVid(r.rader, timme);
        r.linje.geometry.setDrawRange(0, Math.floor(r.linje.geometry.index.count * lage.langd / r.langd / 36) * 36);
        // Linjen bleknar när förbindelsen gör det (kolumnen signal: 1 fungerar, 0 tyst)
        r.linje.material.color.copy(farger.tyst).lerp(farger.linje, lage.rad[SIGNAL] ?? 1);
        // Figurer som startar på samma plats ritas intill varandra, så att båda syns, och likaså när de möts
        const ritad = rutter.length > 1 ? ruttVid(r.rader, null, mots ? Math.min(lage.langd, r.langd - gap) : Math.max(lage.langd, gap)) : lage;
        const p = latLonToVec3(ritad.lat, ritad.lon, R * 1.012), upp = p.clone().normalize();
        const ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
        r.mitt = upp.clone().multiplyScalar(R);
        r.bricka.matrixAutoUpdate = false;
        r.bricka.matrix.makeBasis(ost, norr, upp).scale(new THREE.Vector3(radie, radie, radie)).setPosition(p);
        if (r.vrids) {
          const kurs = punkt(ruttVid(r.rader, null, Math.min(r.langd, ritad.langd + 0.01))).sub(punkt(ruttVid(r.rader, null, Math.max(0, ritad.langd - 0.01))));
          r.delar[2].rotation.z = Math.atan2(kurs.dot(norr), kurs.dot(ost));
        } else r.delar[2].scale.x = ritad.ostut ? 1 : -1;
        const syns = (r.borta === Infinity ? 1 : 1 - mjuk(r.borta + 600, r.borta + 1500, ms)) * (mots ? mjuk(r.ivag - 3200, r.ivag - 2400, ms) : 1); // figurer som möts syns först strax innan de ger sig av
        r.bricka.visible = syns > 0;
        for (const d of r.delar) d.material.opacity = syns;
      }
      for (const s of skyltar) {
        if (s.sen) s.lapp.visa(ms >= s.ms); // skylten kommer när figuren är framme, så att den inte hamnar bakom panelerna innan dess
        s.lapp.tack(rutter.some(r => r.bricka.visible && r.mitt.distanceTo(s.lage) < 20 * px));
        s.lapp.tand(ms >= s.ms && (ruttVid(s.rutt.rader, timme).rad[SIGNAL] ?? 1) > 0);
      }
      if (!start) return ui('animation.elapsed', { time: formatDecimal(timme >= sist ? sist : Math.floor(timme)) });
      if (manad) return manad.format(Date.parse(start) + timme * 3600e3);
      return formatDate(new Date(Date.parse(start) + timme * 3600e3).toISOString().slice(0, 10));
    },
    /** De synliga figurernas lägen på klotet, för proven. */
    figurer: () => rutter.filter(r => r.bricka.visible).map(r => new THREE.Vector3().setFromMatrixPosition(r.bricka.matrix)),
    /** Kameran visar det som är ritat hittills och backar när linjen växer. En lång rutt med stora svängar har egna lägen i camera. */
    kamera(ms) {
      if (camera) {
        const k = kameraVid(camera, timmeVid(post.steps, ms));
        return { ...k, zoom: smal() ? Math.max(0.8, k.zoom * 0.8) : k.zoom, utanMarkorer: mots };
      }
      const [a, b] = andar(timmeVid(post.steps, ms)), mitt = a.clone().add(b).normalize(), bredd = Math.max(MINST, a.angleTo(b)) * MARGINAL;
      // Den fria bredden: hela i smal skärm, annars mellan spelarens ruta och faktarutan (cirka 410 px på var sida)
      const { aspect, fov } = globe.camera, fri = smal() ? 0.95 : Math.max(0.35, 1 - 820 / globe.canvas.clientWidth);
      const nara = 2 * Math.tan(fov * Math.PI / 360) * Math.min(aspect * fri, 1.2);
      const zoom = Math.max(0.8, Math.min(3.2, globe.baseDist / (R + bredd / nara)));
      return { lat: Math.asin(mitt.y) * 180 / Math.PI, lon: lonAv(mitt), zoom, utanMarkorer: mots }; // händelsernas märken mitt på banan ser ut som stationer
    },
    /** Slutbilden i Platt karta: linjerna, streckade om förbindelsen är tyst, och en ring vid varje plats. */
    platt(ctx, W, H, u) {
      const x = lon => (lon + 180) / 360 * W, y = lat => (90 - lat) / 180 * H, timme = timmeVid(post.steps, slut);
      for (const r of rutter) {
        const tyst = r.rader.at(-1)[SIGNAL] === 0, hit = ruttVid(r.rader, timme).langd;
        ctx.setLineDash(tyst ? [7 * u, 5 * u] : []);
        ctx.beginPath();
        for (const bit of bitarUtanDatumlinje(Array.from({ length: r.antal + 1 }, (_, i) => ruttVid(r.rader, null, hit * i / r.antal)))) bit.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](x(p.lon), y(p.lat)));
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
