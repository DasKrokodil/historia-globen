// Animationen signal (#4739): ett meddelande från en plats till en annan. Ljuspunkter går gång på gång längs en linje; tre för bokstaven S i morse (Marconi),
// annars en för hela meddelandet (pulses: 1). Linjen är streckad när mottagningen är omstridd. Med received är den hel, och mottagarens skylt tänds när
// meddelandet är framme. reply är millisekunderna då ett svar går tillbaka. Linjen visar från vilken plats till vilken, inte vägen. Inget blinkar.
// Med frame visas ett litet område (Morse, Chappe): kameran flyger dit med regionvyn, som i scenen rutt, och linjen ligger då på marken.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { LANG } from '../i18n.js';
import { figur, harFigur, stall } from '../figurer-rymd-och-teknik.js';
import { omgang4 } from '../figurer-omgang4.js';
import { mjuk, storcirkel, vinkel, signalVid } from './bana.js';

const HOJD = 0.05, STRECK = 0.03, SLUT = [0.41, 0.5, 0.59]; // bågens högsta höjd i klotradier, ett strecks längd i radianer och punkternas plats i slutbilden: mitt på vägen
const UR_OMGANG4 = new Set(['semaphore-tower', 'telegraph-key']); // figurer i js/figurer-omgang4.js som scenen också får visa

export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const tr = post.track, [fran, till] = tr.rows.map(([lat, lon]) => [lon, lat]);
  const { frame, received, reply, pulses = 3 } = tr, slutlagen = pulses === 1 ? [SLUT[1]] : SLUT;
  const punkt = u => { const [lon, lat] = storcirkel(fran, till, u); return latLonToVec3(lat, lon, R * (frame ? 1.0002 : 1.005 + HOJD * Math.sin(Math.PI * u))); };
  // Med frame räknas måtten vid klotets yta, och linjen byggs om när kameran flyger in så att den är lika tjock på skärmen
  const pixel = () => (frame ? 1 / globe.pxPerR() : globe._pxWorld());
  const ram = frame && { type: 'Polygon', coordinates: [[[frame[0], frame[1]], [frame[2], frame[1]], [frame[2], frame[3]], [frame[0], frame[3]], [frame[0], frame[1]]]] };
  const datum = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(tr.start));
  const kurva = new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => punkt(i / 48))), antal = Math.round(vinkel(fran, till) / STRECK);
  const bage = [['--night', 2, 0.55], ['--lamp', 1, 0.75]].map(([namn, tjock, alfa], i) => { // mörk kant under strecken
    const ror = radie => new THREE.TubeGeometry(kurva, 96, radie * tjock, 5);
    const m = new THREE.Mesh(ror(R * (smal() ? 0.0026 : 0.0016)), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: !frame, uniforms: { u: { value: 0 }, farg: { value: farg(namn) }, antal: { value: antal }, hel: { value: received ? 1 : 0 } },
      vertexShader: 'varying float k; void main(){ k = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float u; uniform float antal; uniform float hel; uniform vec3 farg; varying float k; void main(){ if (k > u || (hel < 0.5 && fract(k * antal) > 0.6)) discard; gl_FragColor = vec4(farg, ${alfa});
        #include <colorspace_fragment>
      }`,
    }));
    m.renderOrder = 4 + i / 2; m.ror = ror; grupp.add(m);
    return m;
  });
  const prickar = Array.from({ length: pulses }, () => [['--night', 1.45, 6], ['--lamp', 1, 7]].map(([namn, storlek, ordning]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, depthWrite: false, depthTest: !frame }));
    m.renderOrder = ordning + (frame ? 3 : 0); grupp.add(m);
    return { m, storlek };
  }));
  // 3D-figurerna (#4904): sändaren är händelsens fält figure och mottagaren den som står i receiver
  const figurer = [data.byId[post.event].figure, tr.receiver].map((namn, i) => (UR_OMGANG4.has(namn) ? { fig: figur(namn, { bygg: omgang4[namn] }), at: tr.rows[i], vrid: namn === 'telegraph-key' ? -0.1 : 0.4 } : harFigur(namn) ? { fig: figur(namn), at: tr.rows[i] } : null)).filter(Boolean);
  for (const { fig } of figurer) grupp.add(fig);
  // Skyltarna står under platserna, så att de inte täcker figurerna eller punkterna
  // Utan received tänds mottagaren aldrig: då skulle bilden säga att signalen kom fram
  const skyltar = tr.places.map(s => ({ ms: !s.row ? tr.play[0] : received ? signalVid(tr.play).framme : Infinity, lapp: etikett([tr.rows[s.row][1], tr.rows[s.row][0]], text(s.name), null, { mitt: !s.row || smal(), dy: 24, overst: true }) }));
  const slut = ms => ms >= post.duration - 500; // då tonar slutbildens punkter fram
  /** Punkternas lägen: meddelandet, och svaret åt andra hållet. */
  const lagen = ms => (reply && ms >= reply[0] ? signalVid(reply, ms).lagen.map(u => (u === null ? u : 1 - u)) : signalVid(tr.play, ms).lagen).slice(0, pulses);
  let byggd = 0;

  const scen = {
    egenKlocka: true, utanSken: true, utanKort: true, kortRuta: !!frame,
    platser: tr.places.map(s => text(s.name)).join('; '), // för skärmläsare och Platt karta, där skyltarna inte syns
    rita(ms) {
      for (const m of bage) m.material.uniforms.u.value = ms >= post.duration ? 1 : mjuk(tr.play[0], signalVid(tr.play).framme, ms);
      const px = pixel();
      if (frame && Math.abs(px / byggd - 1) > 0.06) { for (const m of bage) { m.geometry.dispose(); m.geometry = m.ror(1.3 * px); } byggd = px; }
      (slut(ms) ? slutlagen : lagen(ms)).forEach((u, i) => { for (const { m, storlek } of prickar[i]) { m.visible = u !== null; if (u === null) continue; m.material.opacity = slut(ms) ? mjuk(post.duration - 500, post.duration, ms) : Math.min(1, u / 0.06, (1 - u) / 0.06); m.position.copy(punkt(u)); m.scale.setScalar((smal() ? 5 : 6) * storlek * px); } });
      const [, lat, lon] = tr.camera[0], uppat = latLonToVec3(lat + 90, lon).normalize();
      const stor = (frame ? (smal() ? 64 : 104) : smal() ? 52 : 66) * px; // med frame lyfts figuren mot kameran, som står rakt ovanför: annars skär den lutande figuren marken
      for (const { fig, at, vrid } of figurer) stall(fig, latLonToVec3(at[0], at[1], frame ? R + stor * 0.8 : R * 1.004), uppat, stor, vrid);
      for (const { ms: nar, lapp } of skyltar) lapp.tand(ms >= nar);
      return datum;
    },
    kamera() { if (frame) return { ram, ruta: { west: frame[0], south: frame[1], east: frame[2], north: frame[3] } }; const [, lat, lon, zoom] = tr.camera[0]; return { lat, lon, zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true }; },
    platt(ctx, W, H, u) {
      const xy = d => { const [lon, lat] = storcirkel(fran, till, d); return [(lon + 180) / 360 * W, (90 - lat) / 180 * H]; };
      if (!received) ctx.setLineDash([5 * u, 4 * u]);
      ctx.beginPath(); for (let i = 0; i <= 40; i++) ctx[i ? 'lineTo' : 'moveTo'](...xy(i / 40));
      ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 4 * u; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2 * u; ctx.stroke();
      ctx.setLineDash([]);
      for (const d of [0, ...slutlagen, 1]) {
        ctx.beginPath(); ctx.arc(...xy(d), (d % 1 ? 4 : 3) * u, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(12,24,44,0.85)'; ctx.lineWidth = 3 * u; ctx.stroke();
        ctx.fillStyle = 'rgba(255,226,140,1)'; ctx.fill();
      }
    },
  };
  return scen;
}
