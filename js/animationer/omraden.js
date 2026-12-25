// Animationen områden (#4739): en långsam spridning som ungefärliga områden, tolkad ur språk, fynd och arvsmassa. Varje rad i track är ett område som
// tonar in under det spann källan anger. Kanten är mjuk och ytan har glesa snedstreck, som antagna områden i js/layers/spread.js: det är ingen gräns,
// och inget dras mellan områdena, eftersom vägen inte är känd. Havet lämnas fritt. Klockan räknar i hela århundraden.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { stillByggnad } from '../figurer-minnen.js';
import { ui } from '../i18n.js';
import { t as text, yearParts } from '../model.js';
import { mjuk, arVid } from './bana.js';

const FLEST = 10, TAT = 0.8, JORDRADIE = 6371; // så många områden ryms i skuggningen, hur täta de är i mitten, och km

export function skapa({ globe, grupp, post, farg, etikett, smal }) {
  const tr = post.track, [LAT, LON, KM, FRAN, TILL] = ['lat', 'lon', 'km', 'from', 'to'].map(k => tr.columns.indexOf(k));
  const omraden = tr.rows.map(r => ({ at: [r[LON], r[LAT]], radie: r[KM] / JORDRADIE, fran: r[FRAN], till: r[TILL] }));
  const styrka = (o, ar) => mjuk(o.fran, Math.max(o.till, o.fran + 100), ar);

  // Land som en liten bild (1 grad är 8 bildpunkter): områdena ritas bara där
  const karta = document.createElement('canvas'), kc = karta.getContext('2d'), land = globe.baseLand();
  karta.width = 2880; karta.height = 1440;
  kc.scale(karta.width / land.width, karta.height / land.height);
  kc.fillStyle = '#fff'; kc.fill(new Path2D(land.path));
  const landbild = new THREE.CanvasTexture(karta);
  const plats = Array.from({ length: FLEST }, (_, i) => (omraden[i] ? new THREE.Vector4(...latLonToVec3(omraden[i].at[1], omraden[i].at[0], 1).normalize().toArray(), omraden[i].radie) : new THREE.Vector4(0, 1, 0, 0)));
  const skal = new THREE.Mesh(new THREE.SphereGeometry(R * 1.003, 128, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { land: { value: landbild }, plats: { value: plats }, styrka: { value: new Float32Array(FLEST) }, ton: { value: farg('--shelf-ink') } },
    vertexShader: 'varying vec3 p; varying vec2 k; void main(){ p = position; k = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D land; uniform vec4 plats[${FLEST}]; uniform float styrka[${FLEST}]; uniform vec3 ton; varying vec3 p; varying vec2 k;
      void main(){ if (texture2D(land, k).a < 0.5) discard;
        vec3 q = normalize(p); float a = 0.0;
        for (int i = 0; i < ${FLEST}; i++) { float r = plats[i].w * (0.55 + 0.45 * styrka[i]); if (styrka[i] > 0.0) a = max(a, styrka[i] * (1.0 - smoothstep(0.45 * r, r, acos(clamp(dot(q, plats[i].xyz), -1.0, 1.0))))); }
        if (a < 0.01) discard;
        float streck = smoothstep(0.55, 0.75, abs(fract((k.x * 2.0 + k.y) * 100.0) * 2.0 - 1.0));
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
    return { o, kvar: p.keep, etikett: etikett(o.at, text(p.name), lag || smal() && !p.keep && omraden.some(x => x !== o && x.fran === o.fran) ? '' : text(p.time), { dx: ((smal() && p.sideSmall) || p.side) === 'west' ? -12 : 12, dy: lag ? 0 : (smal() ? p.dySmall : null) ?? p.dy ?? -14, ungefar: false }) };
  });
  const slutar = tr.years.at(-1)[1];
  const arhundrade = ar => { const fore = ar <= 0; const n = Math.round((fore ? 1 - ar : ar) / 100) * 100; return n < 1 ? null : yearParts(fore ? 1 - n : n).join('\u00a0'); };
  let senast = '';
  const kamera = () => { const [, lat, lon, zoom] = tr.camera[0]; return { lat, lon, zoom: zoom * (smal() ? (lag ? 0.6 : 0.74) : 1), utanMarkorer: true }; }; // andra händelsers märken hör inte till berättelsen
  const figur = tr.figure && stillByggnad({ globe, grupp, form: tr.figure.form, at: [tr.figure.at[1], tr.figure.at[0]], kamera, smal }); // en stilla figur (#4904)
  return {
    egenKlocka: true, langKlocka: true, utanSken: true, utanKort: true, // kontinenten behöver bredden
    rita(ms) {
      const ar = arVid(tr.years, ms);
      figur?.(ar >= (tr.figure.from ?? -Infinity));
      omraden.forEach((o, i) => { skal.material.uniforms.styrka.value[i] = styrka(o, ar); });
      // Skyltarna visas när språket har nått dit. På smal skärm ryms bara de senaste, och i slutet den första och den sista
      const senaste = Math.max(...skyltar.filter(p => ar >= p.o.fran).map(p => p.o.fran));
      for (const p of skyltar) { const nadd = ar >= p.o.fran; p.etikett.tand(nadd); p.etikett.visa(nadd && (!smal() || (ar >= slutar ? p.kvar : p.o.fran === senaste))); }
      senast = arhundrade(ar) ?? senast; // år 0 finns inte
      return text(tr.clock).replace('{time}', senast);
    },
    kamera,
    figurer: figur ? () => (figur.synlig() ? figur.punkter() : []) : undefined,
    figurText: figur && ui(`animation.figure.${tr.figure.form}`),
    platser: tr.places.map(p => `${text(p.name)} ${text(p.time)}`).join(', '), // för skärmläsare och Platt karta, där skyltarna inte syns
    platt(ctx, W, H, u) {
      const ton = farg('--shelf-ink').getStyle().match(/\d+/g).slice(0, 3).join(','), xy = ([lo, la]) => [(lo + 180) / 360 * W, (90 - la) / 180 * H];
      ctx.save(); ctx.scale(W / land.width, H / land.height); ctx.clip(new Path2D(land.path)); ctx.scale(land.width / W, land.height / H);
      for (const o of omraden) {
        const [x, y] = xy(o.at), r = o.radie / Math.PI * H, g = ctx.createRadialGradient(x, y, r * 0.45, x, y, r);
        g.addColorStop(0, `rgba(${ton},${TAT})`); g.addColorStop(1, `rgba(${ton},0)`);
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      ctx.restore();
      for (const p of skyltar) for (const [r, fyll] of [[5, 'rgba(12,24,44,0.85)'], [3.5, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(...xy(p.o.at), r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill(); }
    },
  };
}
