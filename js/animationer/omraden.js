// Animationen områden (#4739): en långsam spridning som ungefärliga områden, tolkad ur språk, fynd och arvsmassa. Varje rad i track är ett område som
// tonar in under det spann källan anger. Kanten är mjuk och ytan har glesa snedstreck, som antagna områden i js/layers/spread.js: det är ingen gräns,
// och inget dras mellan områdena, eftersom vägen inte är känd. Havet lämnas fritt. Klockan räknar i hela århundraden, före 10 000 f.Kr. i hela tusental.
// En arts utbredning (#4965) har tre tillval: kolumnerna last och gone (spannet då arten försvinner ur området, som då krymper och tonar bort),
// tone (artens färg) och walk (en figur som går mellan daterade platser; vägen är förenklad). Utan dem är allt som förut.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { stillByggnad } from '../figurer-minnen.js';
import { ui } from '../i18n.js';
import { t as text, yearParts, formatYear } from '../model.js';
import { figur3d } from './figur3d.js';
import { ARTER, byggArt } from '../figurer-arter.js';
import { mjuk, arVid, tidForAr, kameraVid, omradeStyrka, vandringVid, vridningar } from './bana.js';

const FLEST = 20, TAT = 0.8, JORDRADIE = 6371; // så många områden ryms i skuggningen, hur täta de är i mitten, och km

export function skapa({ globe, grupp, post, farg, etikett, smal }) {
  const tr = post.track, [LAT, LON, KM, FRAN, TILL] = ['lat', 'lon', 'km', 'from', 'to'].map(k => tr.columns.indexOf(k)), [SIST, BORTA] = ['last', 'gone'].map(k => tr.columns.indexOf(k));
  const omraden = tr.rows.map(r => ({ at: [r[LON], r[LAT]], radie: r[KM] / JORDRADIE, fran: r[FRAN], till: r[TILL], sist: r[SIST], borta: r[BORTA] }));
  // En art har spann på allt från hundra till tiotusentals år: tonandet räknas därför i tid på skärmen, minst 0,7 sekunder
  const iTid = ar => (ar == null ? ar : tidForAr(tr.years, ar)), tider = omraden.map(o => { const fran = iTid(o.fran), sist = iTid(o.sist); return { fran, till: Math.max(iTid(o.till), fran + 700), sist, borta: sist == null ? sist : Math.max(iTid(o.borta), sist + 700) }; });
  const ton = tr.tone ? new THREE.Color(tr.tone).multiplyScalar(0.22) : farg('--shelf-ink'), art = !!tr.tone, nara = art && tr.camera[0][3] > 2; // nära: öar i stället för en kontinent, som får plats större på smal skärm och behöver tätare streck

  // Land som en liten bild (1 grad är 8 bildpunkter): områdena ritas bara där
  const karta = document.createElement('canvas'), kc = karta.getContext('2d'), land = globe.baseLand();
  karta.width = 2880; karta.height = 1440;
  kc.scale(karta.width / land.width, karta.height / land.height);
  kc.fillStyle = '#fff'; kc.fill(new Path2D(land.path));
  const landbild = new THREE.CanvasTexture(karta);
  const plats = Array.from({ length: FLEST }, (_, i) => (omraden[i] ? new THREE.Vector4(...latLonToVec3(omraden[i].at[1], omraden[i].at[0], 1).normalize().toArray(), omraden[i].radie) : new THREE.Vector4(0, 1, 0, 0)));
  const skal = new THREE.Mesh(new THREE.SphereGeometry(R * 1.003, 128, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { land: { value: landbild }, plats: { value: plats }, styrka: { value: new Float32Array(FLEST) }, ton: { value: ton }, art: { value: art }, tathet: { value: nara ? 300 : 100 } },
    vertexShader: 'varying vec3 p; varying vec2 k; void main(){ p = position; k = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D land; uniform vec4 plats[${FLEST}]; uniform float styrka[${FLEST}]; uniform vec3 ton; uniform bool art; uniform float tathet; varying vec3 p; varying vec2 k;
      void main(){ if (texture2D(land, k).a < 0.5) discard;
        vec3 q = normalize(p); float a = 0.0, fri = 1.0;
        for (int i = 0; i < ${FLEST}; i++) { float r = plats[i].w * (0.55 + 0.45 * styrka[i]); if (styrka[i] > 0.0) { float s = styrka[i] * (1.0 - smoothstep(0.45 * r, r, acos(clamp(dot(q, plats[i].xyz), -1.0, 1.0)))); a = max(a, s); fri *= 1.0 - s; } }
        if (art) a = 1.0 - fri; // en arts områden flyter ihop, så att färgen sprider sig i stället för att stå som fläckar
        if (a < 0.01) discard;
        float streck = smoothstep(0.55, 0.75, abs(fract((k.x * 2.0 + k.y) * tathet) * 2.0 - 1.0));
        gl_FragColor = vec4(ton, a * ${TAT.toFixed(2)} * (0.72 + 0.28 * streck));
        #include <colorspace_fragment>
      }`,
  }));
  skal.renderOrder = 3;
  skal.geometry.addEventListener('dispose', () => landbild.dispose());
  grupp.add(skal);

  // På låg telefon ryms bara namnen, bredvid prickarna, och på smal skärm likaså när två områden nås samtidigt: året står i texten och på klockan
  const lag = smal() && innerHeight < 720;
  const skyltar = tr.places.filter(p => !(p.wide && smal())).map(p => {
    const o = omraden[p.row];
    return { o, kvar: p.keep, etikett: etikett(o.at, text(p.name), lag || smal() && !p.keep && omraden.some((x, i) => x !== o && x.fran === o.fran && (!art || tr.places.some(q => q.row === i))) ? '' : text(p.time), { dx: ((smal() && p.sideSmall) || p.side) === 'west' ? -12 : 12, dy: lag ? 0 : (smal() ? p.dySmall : null) ?? p.dy ?? -14, ungefar: false }) };
  });
  const slutar = tr.years.at(-1)[1];
  const arhundrade = ar => { const fore = ar <= 0; const n = Math.round((fore ? 1 - ar : ar) / 100) * 100; return n < 1 ? null : yearParts(fore ? 1 - n : n).join('\u00a0'); };
  let senast = '', ritad = 0;
  // Artens slutbild: efter klockans sista år visas hela den forna utbredningen svagt, annars vore kartan tom när arten är borta
  const klar = tr.years.at(-1)[0], efter = ms => (art ? mjuk(klar, klar + 900, ms) : 0);
  const sort = tr.walk && ARTER[tr.walk.form], px = sort?.px;
  let vandrare = null, gang = null; // figuren skulpteras i små steg, så att animationen inte hackar, och ställs på plats när den är hel
  if (sort) byggArt(tr.walk.form, fig => { gang = fig.userData.ga; vandrare = figur3d(g => g.add(fig), { globe, grupp, mark: true }); api.rita(ritad); globe.invalidate(); }, () => !!grupp.parent);
  const steg = sort && [tr.walk.points[0][0], ...(tr.walk.gone ?? [])].map(iTid); // när figuren syns och tonar ut
  const lage = ms => vandringVid(tr.walk.points, arVid(tr.years, ms));
  const vrid = sort && vridningar(ms => { // färdriktningen, mot öster och norr
    const a = lage(Math.max(0, ms - 120)), b = lage(ms + 120);
    return [((b.lon - a.lon + 540) % 360 - 180) * Math.cos((a.lat + b.lat) * Math.PI / 360), b.lat - a.lat];
  }, post.duration);
  const kamera = () => { const { lat, lon, zoom } = art ? kameraVid(tr.camera, arVid(tr.years, ritad)) : { lat: tr.camera[0][1], lon: tr.camera[0][2], zoom: tr.camera[0][3] }; return { lat: lat + (nara ? (smal() ? 2.6 : 0) : art && lag ? 7 : 0), lon, zoom: zoom * (smal() ? (lag ? 0.6 : 0.74) * (nara ? 1.25 : 1) : 1), utanMarkorer: true }; }; // andra händelsers märken hör inte till berättelsen
  const figur = tr.figure && stillByggnad({ globe, grupp, form: tr.figure.form, at: [tr.figure.at[1], tr.figure.at[0]], kamera, smal }); // en stilla figur (#4904)
  const api = {
    egenKlocka: true, langKlocka: true, utanSken: true, utanKort: true, // kontinenten behöver bredden
    rita(ms) {
      ritad = ms;
      const ar = arVid(tr.years, ms), kvarglans = 0.75 * efter(ms);
      figur?.(ar >= (tr.figure.from ?? -Infinity));
      omraden.forEach((o, i) => { skal.material.uniforms.styrka.value[i] = Math.max(art ? omradeStyrka(tider[i], ms) : omradeStyrka(o, ar), kvarglans); });
      if (vandrare) {
        const { lat, lon } = lage(ms), v = vrid(ms);
        vandrare.placera(latLonToVec3(lat, lon, R * 1.001), px[smal() ? 1 : 0], v - 0.35 * Math.cos(v));
        const a = lage(Math.max(0, ms - 150)), b = lage(ms + 150), gar = Math.hypot(((b.lon - a.lon + 540) % 360 - 180) * Math.cos(lat * Math.PI / 180), b.lat - a.lat);
        gang?.(ms / 1150 * 2 * Math.PI, mjuk(0.05, 0.6, gar)); // människan går medan platsen ändras och står annars stilla
        vandrare.tona(mjuk(steg[0], steg[0] + 700, ms) * (steg[1] == null ? 1 : 1 - mjuk(steg[1], Math.max(steg[2], steg[1] + 700), ms)));
      }

      // Skyltarna visas när språket har nått dit. På smal skärm ryms bara de senaste, och i slutet den första och den sista
      // En art: när alla skyltar som ska stå kvar är nådda visas just de, så att platsen där de sista dör har sitt namn
      const allaKvar = art && skyltar.some(p => p.kvar) && skyltar.every(p => !p.kvar || ar >= p.o.fran);
      const senaste = Math.max(...skyltar.filter(p => ar >= p.o.fran).map(p => p.o.fran));
      for (const p of skyltar) { const nadd = ar >= p.o.fran, borta = p.o.borta != null && ar >= p.o.borta && !efter(ms); p.etikett.tand(nadd); p.etikett.visa(nadd && !borta && ((!smal() && !(efter(ms) && !p.kvar)) || (ar >= slutar || allaKvar ? p.kvar : p.o.fran === senaste))); }
      senast = (art && ar > 0 ? formatYear(Math.round(ar / 10) * 10) : art && ar <= -10000 ? formatYear(ar < -100000 ? Math.round(ar / 10000) * 10000 : Math.round(ar)) : arhundrade(ar)) ?? senast; // år 0 finns inte
      return text(tr.clock).replace('{time}', senast);
    },
    kamera,
    figurer: sort ? () => (vandrare ? [vandrare.mitt()] : []) : figur ? () => (figur.synlig() ? figur.punkter() : []) : undefined,
    figurText: (sort && ui(`animation.figure.${tr.walk.form}`)) || (figur && ui(`animation.figure.${tr.figure.form}`)),
    bild: sort ? () => vandrare?.bild() : undefined,
    art: !!art, platser: art ? tr.places.map(p => `${text(p.name)}, ${text(p.time)}`).join('; ') : tr.places.map(p => `${text(p.name)} ${text(p.time)}`).join(', '), // för skärmläsare och Platt karta, där skyltarna inte syns
    platt(ctx, W, H, u) {
      const rgb = ton.getStyle().match(/\d+/g).slice(0, 3).join(','), xy = ([lo, la]) => [(lo + 180) / 360 * W, (90 - la) / 180 * H];
      ctx.save(); ctx.scale(W / land.width, H / land.height); ctx.clip(new Path2D(land.path)); ctx.scale(land.width / W, land.height / H);
      for (const o of omraden) {
        const [x, y] = xy(o.at), r = o.radie / Math.PI * H, g = ctx.createRadialGradient(x, y, r * 0.45, x, y, r);
        g.addColorStop(0, `rgba(${rgb},${o.borta != null ? 0.35 : TAT})`); g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      ctx.restore();
      for (const p of skyltar) for (const [r, fyll] of [[5, 'rgba(12,24,44,0.85)'], [3.5, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(...xy(p.o.at), r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill(); }
    },
  };
  return api;
}
