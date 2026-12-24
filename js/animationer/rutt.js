// Animationen rutt (#4739): en eller flera figurer följer var sin väg över globen, och linjen ritas efter hand bakom dem. Lägen och tider kommer
// ur track (data/animationer/), och hur fort tiden går ur hour i postens steps. Mellan två kända lägen går figuren i jämn fart längs
// storcirkeln. Används för Atlantkabeln 1858, Lindbergh 1927, Columbus 1492, Vasco da Gama 1498 och Magellan–Elcano 1519–1522; en ny rutt behöver bara en post och en fil med lägen.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, formatDate, formatDecimal } from '../model.js';
import { ui } from '../i18n.js';
import { mjuk, timmeVid, tidForTimme, ruttVid, ruttLangd, bitarUtanDatumlinje, kameraVid } from './bana.js';

const [FIGUR, TIMME, LAT, LON, SIGNAL] = [0, 1, 2, 3, 4]; // kolumnerna i track.rows, samma ordning som track.columns
const HOJD = R * 1.006, MARGINAL = 1.5, MINST = 0.34; // kamerans bild: marginal runt det som är ritat, och minsta utsnitt (radianer)

/** Figurernas siluetter i en ruta från -1 till 1, med fören åt höger: skeppen från sidan, planet uppifrån (det vrids åt färdriktningen). */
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
  walker: [ // en gående med stav: huvudet, kroppen, benen och staven
    Array.from({ length: 16 }, (_, i) => [0.02 + 0.13 * Math.cos(i * Math.PI / 8), 0.6 + 0.13 * Math.sin(i * Math.PI / 8)]),
    [[-0.17, 0.4], [0.14, 0.42], [0.18, -0.12], [-0.2, -0.12]],
    [[-0.2, -0.1], [0, -0.1], [-0.24, -0.72], [-0.4, -0.72]], [[0, -0.1], [0.18, -0.1], [0.32, -0.72], [0.16, -0.72]],
    [[0.12, 0.3], [0.44, 0.1], [0.44, 0], [0.12, 0.18]], [[0.42, 0.42], [0.48, 0.42], [0.54, -0.72], [0.48, -0.72]],
  ],
  plane: [
    [[0.66, 0.05], [0.72, 0], [0.66, -0.05], [0.4, -0.12], [-0.72, -0.05], [-0.72, 0.05], [0.4, 0.12]], // kroppen
    [[0.14, 0.86], [0.38, 0.86], [0.38, -0.86], [0.14, -0.86]], // vingen
    [[-0.72, 0.28], [-0.54, 0.28], [-0.5, -0.28], [-0.72, -0.28]], // stjärten
  ],
};
const VRIDS = new Set(['plane']);

export function skapa({ globe, grupp, post, farg, etikett, smal }) {
  const { rows, figures, places = [], start, frame, camera } = post.track, slut = post.duration, sist = Math.max(...rows.map(r => r[TIMME]));
  // Med frame visas ett litet område stilla: där räknas måtten vid klotets yta, och linjen byggs om när kameran flyger in så att den är lika tjock på skärmen
  const pixel = () => (frame ? 1 / globe.pxPerR() : globe._pxWorld());
  const ram = frame && { type: 'Polygon', coordinates: [[[frame[0], frame[1]], [frame[2], frame[1]], [frame[2], frame[3]], [frame[0], frame[3]], [frame[0], frame[1]]]] };
  const farger = { linje: farg('--lamp'), tyst: farg('--parchment-dim') };
  const material = (color, mer) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, ...mer });

  const rutter = figures.map((sort, nr) => {
    const rader = rows.filter(r => r[FIGUR] === nr), langd = ruttLangd(rader);
    const framme = rader.findLast((r, i) => i && (r[LAT] !== rader[i - 1][LAT] || r[LON] !== rader[i - 1][LON]))[TIMME];
    const antal = Math.max(160, Math.ceil(langd * 64)); // högst cirka 100 km mellan punkterna, så att en lång linje följer kusten
    const punkter = Array.from({ length: antal + 1 }, (_, i) => ruttVid(rader, null, langd * i / antal));
    const kurva = new THREE.CatmullRomCurve3(punkter.map(p => latLonToVec3(p.lat, p.lon, frame ? R * 1.0004 : HOJD)));
    const linje = new THREE.Mesh(new THREE.TubeGeometry(kurva, antal * 2, 0.0026, 6), material(farger.linje.clone(), { opacity: 0.95, depthTest: !frame }));
    linje.renderOrder = 3;
    const kant = frame && new THREE.Mesh(linje.geometry, material(farg('--night'), { opacity: 0.6, depthTest: false })); // mörk kant mot landet
    if (kant) { kant.renderOrder = 2.5; grupp.add(kant); }
    // Figuren är en rund bricka med en siluett, lagd mot klotet med norr uppåt. Den är förstorad och lika stor på skärmen i alla zoomlägen
    const bricka = new THREE.Group();
    const siluett = new THREE.ShapeGeometry(SILUETTER[sort].map(d => new THREE.Shape(d.map(([x, y]) => new THREE.Vector2(x, y)))));
    const delar = [[new THREE.CircleGeometry(1.12, 40), '--brass-light'], [new THREE.CircleGeometry(1, 40), '--night'], [siluett, '--parchment']]
      .map(([geo, f], i) => { const m = new THREE.Mesh(geo, material(farg(f), { side: THREE.DoubleSide, depthTest: true })); m.renderOrder = 6 + i + nr * 3; m.position.z = i * 0.02; bricka.add(m); return m; });
    grupp.add(linje, bricka);
    const kvar = rader.at(-1)[TIMME] > framme; // figuren har gått vidare när berättelsen fortsätter efter målet
    return { rader, langd, antal, kurva, linje, kant, px: 0, bricka, delar, vrids: VRIDS.has(sort), borta: kvar ? tidForTimme(post.steps, framme) : Infinity };
  });
  const skyltar = places.map(p => {
    const r = rows[p.row], vast = ((smal() && p.sideSmall) || p.side) === 'west';
    return { ms: tidForTimme(post.steps, r[TIMME]), sen: p.reveal === 'reached', lage: latLonToVec3(r[LAT], r[LON], R), rutt: rutter[r[FIGUR]], lapp: etikett([r[LON], r[LAT]], text(p.name), null, { dx: vast ? -12 : 12, dy: p.dy ?? -18, overst: !!frame }) };
  });

  const punkt = p => latLonToVec3(p.lat, p.lon).normalize();
  /** De två ändarna av det som är ritat: två figurer, eller startplatsen och den enda figuren. */
  const andar = timme => {
    const lagen = rutter.map(r => punkt(ruttVid(r.rader, timme)));
    return lagen.length > 1 ? lagen : [punkt(ruttVid(rutter[0].rader, 0)), lagen[0]];
  };

  return {
    egenKlocka: true, langKlocka: !start,
    rita(ms) {
      const timme = timmeVid(post.steps, ms), px = pixel(), radie = 17 * px;
      for (const r of rutter) {
        const lage = ruttVid(r.rader, timme);
        if (frame && Math.abs(px / r.px - 1) > 0.06) {
          for (const [m, bredd] of [[r.linje, 1.7], [r.kant, 3.2]]) { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(r.kurva, r.antal * 2, bredd * px, 6); }
          r.px = px;
        }
        for (const m of [r.linje, r.kant]) m?.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * lage.langd / r.langd / 36) * 36);
        // Linjen bleknar när förbindelsen gör det (kolumnen signal: 1 fungerar, 0 tyst)
        r.linje.material.color.copy(farger.tyst).lerp(farger.linje, lage.rad[SIGNAL] ?? 1);
        // Figurer som startar på samma plats ritas intill varandra, så att båda syns
        const ritad = rutter.length > 1 ? ruttVid(r.rader, null, Math.max(lage.langd, 19 * px / R)) : lage;
        const p = latLonToVec3(ritad.lat, ritad.lon, frame ? R * 1.001 : R * 1.012), upp = p.clone().normalize();
        const ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
        r.mitt = upp.clone().multiplyScalar(R);
        r.bricka.matrixAutoUpdate = false;
        r.bricka.matrix.makeBasis(ost, norr, upp).scale(new THREE.Vector3(radie, radie, radie)).setPosition(p);
        if (r.vrids) {
          const kurs = punkt(ruttVid(r.rader, null, Math.min(r.langd, ritad.langd + 0.01))).sub(punkt(ruttVid(r.rader, null, Math.max(0, ritad.langd - 0.01))));
          r.delar[2].rotation.z = Math.atan2(kurs.dot(norr), kurs.dot(ost));
        } else r.delar[2].scale.x = ritad.ostut ? 1 : -1;
        const syns = r.borta === Infinity ? 1 : 1 - mjuk(r.borta + 600, r.borta + 1500, ms);
        r.bricka.visible = syns > 0;
        for (const d of r.delar) d.material.opacity = syns;
      }
      for (const s of skyltar) {
        if (s.sen) s.lapp.visa(ms >= s.ms); // skylten kommer när figuren är framme, så att den inte hamnar bakom panelerna innan dess
        s.lapp.tack(rutter.some(r => r.bricka.visible && r.mitt.distanceTo(s.lage) < 20 * px));
        s.lapp.tand(ms >= s.ms && (ruttVid(s.rutt.rader, timme).rad[SIGNAL] ?? 1) > 0);
      }
      if (!start) return ui('animation.elapsed', { time: formatDecimal(timme >= sist ? sist : Math.floor(timme)) });
      return formatDate(new Date(Date.parse(start) + timme * 3600e3).toISOString().slice(0, 10));
    },
    /** De synliga figurernas lägen på klotet, för proven. */
    figurer: () => rutter.filter(r => r.bricka.visible).map(r => new THREE.Vector3().setFromMatrixPosition(r.bricka.matrix)),
    /** Kameran visar det som är ritat hittills och backar när linjen växer. En lång rutt med stora svängar har egna lägen i camera. */
    kamera(ms) {
      if (frame) return { ram, ruta: { west: frame[0], south: frame[1], east: frame[2], north: frame[3] } };
      if (camera) {
        const k = kameraVid(camera, timmeVid(post.steps, ms));
        return { ...k, zoom: smal() ? Math.max(0.8, k.zoom * 0.8) : k.zoom };
      }
      const [a, b] = andar(timmeVid(post.steps, ms)), mitt = a.clone().add(b).normalize(), bredd = Math.max(MINST, a.angleTo(b)) * MARGINAL;
      // Den fria bredden: hela i smal skärm, annars mellan spelarens ruta och faktarutan (cirka 410 px på var sida)
      const { aspect, fov } = globe.camera, fri = smal() ? 0.95 : Math.max(0.35, 1 - 820 / globe.canvas.clientWidth);
      const nara = 2 * Math.tan(fov * Math.PI / 360) * Math.min(aspect * fri, 1.2);
      const zoom = Math.max(0.8, Math.min(3.2, globe.baseDist / (R + bredd / nara)));
      return { lat: Math.asin(mitt.y) * 180 / Math.PI, lon: lonAv(mitt), zoom };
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
