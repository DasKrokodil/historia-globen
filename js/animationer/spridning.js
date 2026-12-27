// Animationen spridning (#4739, #4964): en sjukdom eller en uppfinning som når plats efter plats. Varje rad i track är en plats, månaden då källan säger att den nåddes och, bara när
// källan anger det, raden den kom ifrån. Skenet runt en plats har ingen kant och visar inte hur långt den nådde. Den streckade bågen går i luften:
// den visar varifrån den kom, inte vägen. Ett föreslaget ursprung är en tom ring. För katastrofer: inga siffror över döda. Inget blinkar. Har platsen time i places visar skylten den texten, för ett spann eller cirka.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { stillByggnad } from '../figurer-minnen.js';
import { t as text } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { figur, harFigur, stall } from '../figurer-rymd-och-teknik.js';
import { pestdoktorn } from '../figurer-pestdoktorn.js';
import { serierA } from '../figurer-serier-a.js';
import { verk } from '../figurer-verk.js';
import { omgang8 } from '../figurer-omgang8.js';
import { mjuk, timmeVid, tidForTimme, storcirkel, vinkel, bitarUtanDatumlinje } from './bana.js';

const TON = 700, LINJE = 900; // millisekunder: så länge tonar en plats fram, och så länge växer bågen dit
const NARA = 0.065; // radianer: så nära får en daterad skylt ersätta skylten för ett föreslaget ursprung
// Figurer i andra figurfiler som scenen också får visa. Papperet flyttas fram, för figuren lutar här och ramarna längst bak hamnar annars i klotet
const UR_ANDRA = { ...pestdoktorn, 'wooden-press': serierA()['wooden-press'], 'hyperlink-screen': verk['hyperlink-screen'], 'paper-sheets': fig => { const g = new THREE.Group(); g.position.set(0, 0.14, 0.42); fig.add(g); omgang8['paper-sheets'](g); } };
const SKEN = 0.06, STRECK = 0.03; // skenets radie och ett strecks längd, i radianer (samma för alla platser)

export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const tr = post.track, k = Object.fromEntries(tr.columns.map((c, i) => [c, i])), [startar, startman] = tr.start.split('-').map(Number);
  const platser = tr.rows.map(r => ({ at: [r[k.lon], r[k.lat]], fran: tr.rows[r[k.from]] && [tr.rows[r[k.from]][k.lon], tr.rows[r[k.from]][k.lat]], forslag: r[k.proposed] === 1,
    ms: tidForTimme(post.steps, r[k.month], 'month'), manad: r[k.month], precision: r[k.precision] }));
  const sprak = LANG === 'en' ? 'en-GB' : LANG, manadsnamn = new Intl.DateTimeFormat(sprak, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const lang = Math.max(...platser.map(p => p.manad)) > 36; // över flera år visar klockan bara året: månaderna däremellan står inte i källorna
  const kortnamn = new Intl.DateTimeFormat(sprak, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const datum = m => new Date(Date.UTC(startar, startman - 1 + Math.floor(m), 1));
  /** Datumet så noga som källan anger det: 9 är ett år och 10 en månad (Wikidatas skala, som i händelserna). */
  const nar = (p, kort) => (p.precision < 10 || (kort && lang) ? String(datum(p.manad).getUTCFullYear()) : (kort ? kortnamn : manadsnamn).format(datum(p.manad)));

  const yta = (geo, uniforms, varying, alfa) => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { u: { value: 0 }, ...uniforms },
      vertexShader: 'varying vec2 k; void main(){ k = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float u; uniform vec3 farg; ${varying} varying vec2 k; void main(){ float a = ${alfa}; if (a < 0.004) discard; gl_FragColor = vec4(farg, a);
        #include <colorspace_fragment>
      }`,
    }));
    grupp.add(m);
    return m;
  };
  const delar = platser.map(p => {
    const mitt = latLonToVec3(p.at[1], p.at[0], R * 1.004), ut = mitt.clone().normalize();
    if (p.forslag) { // en tom ring, lika stor på skärmen i alla zoomlägen
      const ring = new THREE.Group(); // mörk kant utanför och innanför, så att den syns mot landet
      for (const [inre, yttre, namn, ordning] of [[0.62, 1.16, '--night', 6], [0.78, 1, '--lamp', 7]]) {
        const m = new THREE.Mesh(new THREE.RingGeometry(inre, yttre, 40), new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
        m.renderOrder = ordning; ring.add(m);
      }
      ring.position.copy(mitt); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ut);
      grupp.add(ring);
      return { p, ring };
    }
    const sken = yta(new THREE.CircleGeometry(R * SKEN, 48), { farg: { value: farg('--ice-edge') } }, '', 'u * 0.8 * pow(max(0.0, 1.0 - 2.0 * distance(k, vec2(0.5))), 1.4)');
    sken.position.copy(mitt); sken.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ut); sken.renderOrder = 3;
    if (!p.fran) return { p, sken };
    const langd = vinkel(p.fran, p.at);
    const kurva = new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => { const [lo, la] = storcirkel(p.fran, p.at, i / 48); return latLonToVec3(la, lo, R * (1.006 + Math.min(0.12, 0.22 * langd) * Math.sin(Math.PI * i / 48))); }));
    const bage = [['--night', 2, 0.55], ['--lamp', 1, 0.95]].map(([namn, tjock, alfa], i) => { // mörk kant under strecken
      const m = yta(new THREE.TubeGeometry(kurva, 96, R * (smal() ? 0.0036 : 0.0026) * tjock, 5), { farg: { value: farg(namn) }, antal: { value: Math.max(3, Math.round(langd / STRECK)) } },
        'uniform float antal;', `step(k.x, u) * step(0.0001, u) * step(fract(k.x * antal), 0.6) * ${alfa}`);
      m.renderOrder = 4 + i / 2;
      return m;
    });
    return { p, sken, bage };
  });
  // 3D-figuren (#4904), när händelsens fält figure har en: den står stilla vid händelsens plats och tonas fram när texten kommer dit
  const e = data.byId[post.event], fig = Object.hasOwn(UR_ANDRA, e.figure ?? '') ? figur(e.figure, { bygg: UR_ANDRA[e.figure] }) : harFigur(e.figure) ? figur(e.figure) : null, [flon, flat] = e.location.coordinates, figMs = post.steps.find(s => s.event === post.event)?.at ?? 0;
  const figPlats = fig && platser.find(p => vinkel(p.at, [flon, flat]) < 0.01); // platsens skylt står under figuren
  // På smal skärm får skylten för platsen före plats för figurens skylt bara tills nästa steg börjar
  const forre = figPlats && platser[tr.rows[platser.indexOf(figPlats)][k.from]], nasta = post.steps.find(s => s.at > figMs)?.at ?? Infinity;
  if (fig) grupp.add(fig);
  const skyltar = tr.places.map(s => {
    const p = platser[s.row];
    return { p, sen: s.reveal === 'reached', bred: !!s.wide, lapp: etikett(p.at, text(s.name), p.forslag ? null : s.time ? text(s.time) : nar(p, smal()), { dx: (smal() && s.sideSmall ? s.sideSmall : s.side) === 'west' ? -12 : 12, dy: p === figPlats ? 24 : s.dy ?? -14, ungefar: false, overst: true }) };
  });
  const forsta = Math.min(...platser.filter(p => !p.forslag).map(p => p.ms)); // i smal skärm lämnar de föreslagna ursprungen plats när sjukdomen är daterad
  // Platserna utan skylt får bara en prick
  const prickar = platser.flatMap((p, i) => (p.forslag || tr.places.some(s => s.row === i) ? [] : [{ p, lapp: etikett(p.at, '', null, { overst: true }) }]));
  for (const { p, lapp } of [...skyltar, ...prickar]) if (p.forslag) lapp.tack(true);

  /** Kameran glider mellan lägena i track.camera: [månad, latitud, longitud, zoom]. */
  const kamera = ms => {
    const m = timmeVid(post.steps, ms, 'month'), c = tr.camera, i = Math.max(0, c.findLastIndex(r => r[0] <= m)), a = c[i], b = c[i + 1] ?? a, del = b === a ? 0 : mjuk(a[0], b[0], m);
    const lo = a[2] + ((b[2] - a[2] + 540) % 360 - 180) * del, [, la, , zoom] = a.map((x, j) => x + (b[j] - x) * del);
    return { lat: la, lon: lo, zoom: zoom * (smal() ? 0.9 : 1), utanMarkorer: true };
  };
  let ritad = 0; // tiden som visas, så att figuren (#4904) står rakt mot kameran när den glider
  const stilla = tr.figure && stillByggnad({ globe, grupp, form: tr.figure.form, at: [tr.figure.at[1], tr.figure.at[0]], kamera: () => kamera(ritad), smal }), stillaMs = tr.figure?.from === undefined ? 0 : tidForTimme(post.steps, tr.figure.from, 'month');

  return {
    egenKlocka: true, utanSken: true, utanKort: true, kortRuta: !post.tragedy, // katastrofernas bildtext står alltid öppen
    platser: [...tr.places].sort((a, b) => platser[a.row].manad - platser[b.row].manad).map(s => (platser[s.row].forslag ? ui('animation.proposed', { place: text(s.name) }) : `${text(s.name)} ${s.time ? text(s.time) : nar(platser[s.row])}`)).join(', '), // för skärmläsare och Platt karta, där skyltarna inte syns
    rita(ms) {
      ritad = ms;
      stilla?.(ms >= stillaMs);
      for (const { p, sken, bage, ring } of delar) {
        if (ring) { ring.scale.setScalar(8 * globe._pxWorld()); for (const m of ring.children) m.material.opacity = mjuk(p.ms - 1, p.ms + TON, ms); continue; }
        sken.material.uniforms.u.value = mjuk(p.ms, p.ms + TON, ms);
        if (bage) for (const m of bage) m.material.uniforms.u.value = ms >= post.duration ? 1 : mjuk(p.ms - LINJE, p.ms, ms);
      }
      for (const { p, lapp, sen, bred } of skyltar) { lapp.skylt(!(smal() && (bred || (forre && p === forre && ms >= nasta) || (p.forslag && ms > forsta))) && !(p.forslag && skyltar.some(o => !o.p.forslag && ms >= o.p.ms && vinkel(o.p.at, p.at) < NARA))); lapp.visa(!sen || ms >= p.ms); lapp.tand(ms >= p.ms); }
      for (const { p, lapp } of prickar) { lapp.visa(ms >= p.ms); lapp.tand(ms >= p.ms); }
      if (fig) {
        const k = kamera(ms), uppat = latLonToVec3(k.lat + 90, k.lon).normalize();
        stall(fig, latLonToVec3(flat, flon, R * 1.004), uppat, (smal() ? 40 : 54) * globe._pxWorld(), 0.1); fig.tona(mjuk(figMs, figMs + TON, ms));
      }
      const m = timmeVid(post.steps, ms, 'month');
      return lang ? String(datum(m).getUTCFullYear()) : manadsnamn.format(datum(m));
    },
    kamera,
    figurer: stilla ? () => (stilla.synlig() ? stilla.punkter() : []) : undefined,
    figurText: stilla && ui(`animation.figure.${tr.figure.form}`),
    platt(ctx, W, H, u) {
      const x = lo => (lo + 180) / 360 * W, y = la => (90 - la) / 180 * H, [r, g, b] = farg('--ice-edge').getStyle().match(/\d+/g);
      for (const { p, sken } of delar) if (sken) {
        const rad = SKEN / Math.PI * H, f = ctx.createRadialGradient(x(p.at[0]), y(p.at[1]), 0, x(p.at[0]), y(p.at[1]), rad);
        f.addColorStop(0, `rgba(${r},${g},${b},0.8)`); f.addColorStop(0.5, `rgba(${r},${g},${b},0.3)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = f; ctx.fillRect(x(p.at[0]) - rad, y(p.at[1]) - rad, 2 * rad, 2 * rad);
      }
      ctx.setLineDash([5 * u, 4 * u]);
      for (const { p } of delar) if (p.fran) {
        ctx.beginPath();
        for (const bit of bitarUtanDatumlinje(Array.from({ length: 41 }, (_, i) => { const [lon, lat] = storcirkel(p.fran, p.at, i / 40); return { lon, lat }; }))) bit.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](x(q.lon), y(q.lat)));
        ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 4 * u; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2 * u; ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const { p } of delar) {
        ctx.beginPath(); ctx.arc(x(p.at[0]), y(p.at[1]), (p.forslag ? 6 : 4) * u, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(12,24,44,0.85)'; ctx.lineWidth = 4 * u; ctx.stroke();
        if (p.forslag) { ctx.strokeStyle = 'rgba(255,226,140,1)'; ctx.lineWidth = 2 * u; ctx.stroke(); } else { ctx.fillStyle = 'rgba(255,226,140,1)'; ctx.fill(); }
      }
    },
  };
}
