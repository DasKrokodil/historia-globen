// Animationen signal (#4739): en radiosignal från en plats till en annan. Tre ljuspunkter, bokstaven S i morse, går gång på gång längs en streckad båge.
// Bågen är streckad för att mottagningen är omstridd, och den går lågt i luften: den visar från vilken plats till vilken, inte hur vågorna gick. Inget blinkar.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { LANG } from '../i18n.js';
import { figur, harFigur, stall } from '../figurer-rymd-och-teknik.js';
import { mjuk, storcirkel, vinkel, signalVid } from './bana.js';

const HOJD = 0.05, STRECK = 0.03, SLUT = [0.41, 0.5, 0.59]; // bågens högsta höjd i klotradier, ett strecks längd i radianer och punkternas plats i slutbilden: mitt på vägen

export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const tr = post.track, [fran, till] = tr.rows.map(([lat, lon]) => [lon, lat]);
  const punkt = u => { const [lon, lat] = storcirkel(fran, till, u); return latLonToVec3(lat, lon, R * (1.005 + HOJD * Math.sin(Math.PI * u))); };
  const datum = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(tr.start));
  const kurva = new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => punkt(i / 48))), antal = Math.round(vinkel(fran, till) / STRECK);
  const bage = [['--night', 2, 0.55], ['--lamp', 1, 0.75]].map(([namn, tjock, alfa], i) => { // mörk kant under strecken
    const m = new THREE.Mesh(new THREE.TubeGeometry(kurva, 96, R * (smal() ? 0.0026 : 0.0016) * tjock, 5), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { u: { value: 0 }, farg: { value: farg(namn) }, antal: { value: antal } },
      vertexShader: 'varying float k; void main(){ k = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float u; uniform float antal; uniform vec3 farg; varying float k; void main(){ if (k > u || fract(k * antal) > 0.6) discard; gl_FragColor = vec4(farg, ${alfa});
        #include <colorspace_fragment>
      }`,
    }));
    m.renderOrder = 4 + i / 2; grupp.add(m);
    return m;
  });
  const prickar = Array.from({ length: 3 }, () => [['--night', 1.45, 6], ['--lamp', 1, 7]].map(([namn, storlek, ordning]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, depthWrite: false }));
    m.renderOrder = ordning; grupp.add(m);
    return { m, storlek };
  }));
  // 3D-figurerna (#4904): sändaren är händelsens fält figure och mottagaren den drake som texten berättar om
  const figurer = [data.byId[post.event].figure, 'kite-antenna'].map((namn, i) => (harFigur(namn) ? { fig: figur(namn), at: tr.rows[i] } : null)).filter(Boolean);
  for (const { fig } of figurer) grupp.add(fig);
  // Skyltarna står under platserna, så att de inte täcker figurerna eller punkterna
  // Mottagaren tänds aldrig: då skulle bilden säga att signalen kom fram
  const skyltar = tr.places.map(s => ({ ms: s.row ? Infinity : tr.play[0], lapp: etikett([tr.rows[s.row][1], tr.rows[s.row][0]], text(s.name), null, { mitt: !s.row || smal(), dy: 24, overst: true }) }));
  const slut = ms => ms >= post.duration - 500; // då tonar slutbildens punkter fram

  const scen = {
    egenKlocka: true, utanSken: true, utanKort: true,
    platser: tr.places.map(s => text(s.name)).join('; '), // för skärmläsare och Platt karta, där skyltarna inte syns
    rita(ms) {
      for (const m of bage) m.material.uniforms.u.value = ms >= post.duration ? 1 : mjuk(tr.play[0], signalVid(tr.play).framme, ms);
      const px = globe._pxWorld();
      (slut(ms) ? SLUT : signalVid(tr.play, ms).lagen).forEach((u, i) => { for (const { m, storlek } of prickar[i]) { m.visible = u !== null; if (u === null) continue; m.material.opacity = slut(ms) ? mjuk(post.duration - 500, post.duration, ms) : Math.min(1, u / 0.06, (1 - u) / 0.06); m.position.copy(punkt(u)); m.scale.setScalar((smal() ? 5 : 6) * storlek * px); } });
      const { lat, lon } = scen.kamera(), uppat = latLonToVec3(lat + 90, lon).normalize();
      for (const { fig, at } of figurer) stall(fig, latLonToVec3(at[0], at[1], R * 1.004), uppat, (smal() ? 40 : 56) * px);
      for (const { ms: nar, lapp } of skyltar) lapp.tand(ms >= nar);
      return datum;
    },
    kamera() { const [, lat, lon, zoom] = tr.camera[0]; return { lat, lon, zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true }; },
    platt(ctx, W, H, u) {
      const xy = d => { const [lon, lat] = storcirkel(fran, till, d); return [(lon + 180) / 360 * W, (90 - lat) / 180 * H]; };
      ctx.setLineDash([5 * u, 4 * u]);
      ctx.beginPath(); for (let i = 0; i <= 40; i++) ctx[i ? 'lineTo' : 'moveTo'](...xy(i / 40));
      ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 4 * u; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2 * u; ctx.stroke();
      ctx.setLineDash([]);
      for (const d of [0, ...SLUT, 1]) {
        ctx.beginPath(); ctx.arc(...xy(d), (d % 1 ? 4 : 3) * u, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(12,24,44,0.85)'; ctx.lineWidth = 3 * u; ctx.stroke();
        ctx.fillStyle = 'rgba(255,226,140,1)'; ctx.fill();
      }
    },
  };
  return scen;
}
