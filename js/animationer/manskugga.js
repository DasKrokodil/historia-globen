// Animationen månskuggan (#4739): månens kärnskugga över jorden under en solförmörkelse. Skuggans mittpunkt varje minut, solens höjd och
// riktning och bandets bredd kommer ur track i data/moments.json (NASA:s bantabell); mellan två minuter dras en rät linje. Skuggans form
// räknas ur samma tal. Den ljusa ringen runt skuggan är tillagd för att den ska synas. Halvskuggan ritas inte.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { kl, mjuk, radVid, narmast, klockslag } from './bana.js';

const DEG = Math.PI / 180, JORDRADIE = 6371;
const [MIN, LAT, LON, HOJD, AZIMUT, BREDD] = [0, 1, 2, 3, 4, 5]; // kolumnerna i track.rows, samma ordning som track.columns
/** Skuggan rör sig mellan de här tiderna (millisekunder); före och efter tonar den in och ut. */
export const START = 800, STOPP = 9400;
/** Tiden i animationen då skuggan är vid rad i av antal. */
export const tidForRad = (i, antal) => START + (STOPP - START) * i / (antal - 1);

export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const rader = post.track.rows, sista = rader.length - 1;
  const plats = r => latLonToVec3(r[LAT], r[LON]).normalize();
  const vid = f => radVid(rader, f, [AZIMUT]);
  /** Riktningen till solen från raden r. */
  const sol = r => {
    const upp = plats(r), ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost), h = r[HOJD] * DEG, a = r[AZIMUT] * DEG;
    return norr.multiplyScalar(Math.cos(h) * Math.cos(a)).addScaledVector(ost, Math.cos(h) * Math.sin(a)).addScaledVector(upp, Math.sin(h)).normalize();
  };
  /** Skuggans radie tvärs solstrålen (klotradier), så att dess utbredning tvärs färden blir bandets bredd. */
  const radie = (f, r, s) => {
    const p = plats(r), fart = plats(vid(Math.min(sista, f + 0.5))).sub(plats(vid(Math.max(0, f - 0.5)))).normalize();
    const tvars = p.clone().cross(fart).normalize(), langs = s.clone().addScaledVector(p, -s.dot(p)).normalize(), c = tvars.dot(langs);
    return r[BREDD] / 2 / JORDRADIE / Math.sqrt(1 - c * c + c * c / Math.sin(Math.max(2, r[HOJD]) * DEG) ** 2);
  };

  // Skuggan: varje punkt på klotet som ligger inom kärnskuggans rör blir mörk
  const skal = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 128, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { p0: { value: new THREE.Vector3() }, sol: { value: new THREE.Vector3() }, r: { value: 0 }, px: { value: 0 }, a: { value: 0 }, natt: { value: farg('--night') }, kant: { value: farg('--brass-light') } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 p0, sol, natt, kant; uniform float r, px, a; varying vec3 p;
      void main(){ vec3 q = normalize(p), v = q - p0; float d = length(v - sol * dot(v, sol)); if (dot(q, sol) < -0.02 || dot(q, p0) < 0.5) discard;
        float inne = 1.0 - smoothstep(r - px, r + px * 0.5, d), ring = 1.0 - smoothstep(px * 0.8, px * 1.8, abs(d - r - px * 1.6));
        gl_FragColor = vec4(mix(natt, kant, ring * (1.0 - inne)), a * max(inne * 0.94, ring * 0.95));
        #include <colorspace_fragment>
      }`,
  }));
  skal.renderOrder = 4;
  // Spåret bakom skuggan, längs bandets mittlinje
  const kurva = new THREE.CatmullRomCurve3(rader.filter((_, i) => i % 3 === 0 || i === sista).map(r => plats(r).multiplyScalar(R * 1.004)));
  const spar = new THREE.Mesh(new THREE.TubeGeometry(kurva, 300, 0.0022, 5), new THREE.MeshBasicMaterial({ color: farg('--lamp'), transparent: true, opacity: 0.85, depthWrite: false }));
  spar.renderOrder = 3;
  grupp.add(skal, spar);
  const langder = [0];
  for (let i = 1; i <= sista; i++) langder.push(langder[i - 1] + plats(rader[i]).distanceTo(plats(rader[i - 1])));

  const platser = post.steps.filter(s => s.event).map((s, i) => {
    const e = data.byId[s.event], at = e.location.coordinates, rad = narmast(rader, at, [LON, LAT]);
    return { at, rad, etikett: etikett(at, text(e.place).split(',')[0], klockslag(rader[rad][MIN]), { dx: -12, dy: smal() && !i ? 34 : -22 }) };
  });

  return {
    rita(ms) {
      const f = kl((ms - START) / (STOPP - START)) * sista, i = Math.min(sista - 1, Math.floor(f)), r = vid(f), s = sol(r), u = skal.material.uniforms;
      u.p0.value.copy(plats(r)); u.sol.value.copy(s); u.r.value = radie(f, r, s); u.px.value = globe._pxWorld() * 1.1;
      u.a.value = mjuk(200, START, ms) * (1 - mjuk(STOPP, STOPP + 800, ms));
      const andel = (langder[i] + (langder[i + 1] - langder[i]) * (f - i)) / langder[sista];
      spar.geometry.setDrawRange(0, Math.floor(spar.geometry.index.count * andel / 30) * 30);
      for (const p of platser) p.etikett.tand(f >= p.rad);
      return klockslag(rader[0][MIN] + f);
    },
    /** Kameran följer skuggan inzoomad och slutar med hela bandet i bild. */
    kamera(ms) {
      const nara = mjuk(0, 1200, ms) * (1 - mjuk(9000, 10400, ms)), f = mjuk(START, STOPP, ms);
      return { lat: -4 - 2 * nara, lon: -17 + (76 * f - 43) * nara * 0.62, zoom: 1.05 + 0.7 * nara };
    },
    /** Slutbilden i Platt karta: mittlinjen och en ring vid varje plats. */
    platt(ctx, W, H, u) {
      const x = lon => (lon + 180) / 360 * W, y = lat => (90 - lat) / 180 * H;
      ctx.beginPath();
      rader.forEach((r, i) => ctx[i ? 'lineTo' : 'moveTo'](x(r[LON]), y(r[LAT])));
      ctx.strokeStyle = 'rgba(255,226,140,0.9)'; ctx.lineWidth = 2 * u; ctx.stroke();
      for (const p of platser) {
        ctx.beginPath(); ctx.arc(x(p.at[0]), y(p.at[1]), 13 * u, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 5 * u; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2.5 * u; ctx.stroke();
      }
    },
  };
}
