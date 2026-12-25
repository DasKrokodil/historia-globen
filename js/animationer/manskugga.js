// Animationen månskuggan (#4739): månens kärnskugga över jorden under en solförmörkelse. Skuggans mittpunkt varje minut, solens höjd och
// riktning och bandets bredd kommer ur track (data/animationer/, NASA:s bantabell); mellan två minuter dras en rät linje. Skuggans form
// räknas ur samma tal. Den ljusa ringen runt skuggan är tillagd för att den ska synas. Halvskuggan ritas inte.
// Med frame i track visas bara ett område (Sobral 1919): kameran står still, bandet ritas som en svag yta och skylten visar hur länge skuggan låg över platsen.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { formorkelse3d, INSTRUMENT } from '../figurer-himmel.js';
import { kl, mjuk, radVid, narmast, klockslag, skuggtid } from './bana.js';

const DEG = Math.PI / 180, JORDRADIE = 6371;
const [MIN, LAT, LON, HOJD, AZIMUT, BREDD] = [0, 1, 2, 3, 4, 5]; // kolumnerna i track.rows, samma ordning som track.columns
/** Skuggan rör sig mellan de här tiderna (millisekunder); före och efter tonar den in och ut. */
const HELA = [800, 9400]; // play i track ersätter de här

export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const { rows: rader, frame, play: [START, STOPP] = HELA } = post.track, sista = rader.length - 1, smalt = frame ? 0.3 : 1; // nära blir linjerna tunnare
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
        float inne = 1.0 - smoothstep(r - px, r + px * 0.5, d), ring = 1.0 - smoothstep(px * 1.4, px * 2.4, abs(d - r - px * 2.2)), sken = 0.45 * (1.0 - smoothstep(r, r + px * 16.0, d));
        gl_FragColor = vec4(mix(natt, kant, 1.0 - inne), a * max(max(inne * 0.94, ring), sken));
        #include <colorspace_fragment>
      }`,
  }));
  skal.renderOrder = 4;
  // Spåret bakom skuggan, längs bandets mittlinje
  const kurva = new THREE.CatmullRomCurve3(rader.filter((_, i) => i % 3 === 0 || i === sista).map(r => plats(r).multiplyScalar(R * 1.004)));
  const spar = new THREE.Mesh(new THREE.TubeGeometry(kurva, 300, 0.0022 * smalt, 5), new THREE.MeshBasicMaterial({ color: farg('--lamp'), transparent: true, opacity: 0.85, depthWrite: false }));
  spar.renderOrder = 3;
  // Slutbilden: hela mittlinjen, tydligare än spåret, så att den syns även för den som bara ser slutbilden (lugn rörelse, #4772)
  const bana = new THREE.Mesh(new THREE.TubeGeometry(kurva, 300, 0.0055 * smalt, 8), new THREE.MeshBasicMaterial({ color: farg('--lamp'), transparent: true, opacity: 0, depthWrite: false }));
  bana.renderOrder = 3;
  grupp.add(skal, spar, bana);
  // Nära ligger linjen över land och behöver en mörk kant för att synas
  const kant = new THREE.Mesh(new THREE.TubeGeometry(kurva, 300, 0.0028, 8), new THREE.MeshBasicMaterial({ color: farg('--night'), transparent: true, opacity: 0, depthWrite: false }));
  kant.renderOrder = 2.5;
  if (frame) grupp.add(bandet(), kant);
  const ram = frame && { type: 'Polygon', coordinates: [[[frame[0], frame[1]], [frame[2], frame[1]], [frame[2], frame[3]], [frame[0], frame[3]], [frame[0], frame[1]]]] };
  const langder = [0];
  for (let i = 1; i <= sista; i++) langder.push(langder[i - 1] + plats(rader[i]).distanceTo(plats(rader[i - 1])));

  /** Bandet där förmörkelsen var total: halva bredden på var sida om mittlinjen. */
  function bandet() {
    const pos = [], fargen = [], index = [], ljus = farg('--lamp');
    rader.forEach((r, i) => {
      const p = plats(r), tvars = plats(rader[Math.min(sista, i + 1)]).sub(plats(rader[Math.max(0, i - 1)])).cross(p).normalize();
      for (const sida of [-1, 1]) pos.push(...p.clone().addScaledVector(tvars, sida * r[BREDD] / 2 / JORDRADIE).normalize().multiplyScalar(R * 1.002).toArray());
      for (let k = 0; k < 2; k++) fargen.push(ljus.r, ljus.g, ljus.b, 0.22 * Math.min(1, i / 3, (sista - i) / 3)); // tonar ut: bandet fortsätter utanför bilden
      if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(fargen, 4)); geo.setIndex(index);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.renderOrder = 2;
    return m;
  }

  const platser = post.steps.filter(s => s.event).map((s, i) => {
    const e = data.byId[s.event], at = e.location.coordinates, tid = frame && skuggtid(rader, at), rad = tid ? tid[0] - rader[0][MIN] : narmast(rader, at, [LON, LAT]);
    // Instrumenten på platsen, efter händelsens figure, med solen och månen ovanför
    const fig = INSTRUMENT[e.figure] && formorkelse3d(e.figure, latLonToVec3(at[1], at[0], 1), R, e.figure === 'eclipse-instruments' ? (frame || smal() ? [-0.8, -0.92] : [-0.45, -1.3]) : undefined); // Sobral ligger nära kusten: instrumenten står in över land, och skylten ovanför
    if (fig) grupp.add(fig);
    return { at, rad, fig, mitt: tid ? (tid[0] + tid[1]) / 2 - rader[0][MIN] : rad, halv: tid ? (tid[1] - tid[0]) / 2 : 12, // hela bandet går så fort att solen annars bara skulle vara täckt en tredjedels sekund
      ton: tid ? 0.4 : 7, etikett: etikett(at, text(e.place).split(',')[0], tid ? tid.map(klockslag).join('–') : klockslag(rader[rad][MIN]), { dx: smal() && i ? 0 : -12, mitt: smal() && !!i && !frame, dy: frame || !i ? -56 : 34, overst: !!frame }) };
  });

  return {
    rita(ms) {
      const f = kl((ms - START) / (STOPP - START)) * sista, i = Math.min(sista - 1, Math.floor(f)), r = vid(f), s = sol(r), u = skal.material.uniforms;
      u.p0.value.copy(plats(r)); u.sol.value.copy(s); u.r.value = radie(f, r, s); u.px.value = globe._pxWorld() * 1.1;
      u.a.value = mjuk(200, START, ms) * (1 - mjuk(STOPP, STOPP + 800, ms));
      const andel = (langder[i] + (langder[i + 1] - langder[i]) * (f - i)) / langder[sista];
      spar.geometry.setDrawRange(0, Math.floor(spar.geometry.index.count * andel / 30) * 30);
      bana.material.opacity = 0.9 * mjuk(STOPP, STOPP + 800, ms); bana.visible = kant.visible = bana.material.opacity > 0; kant.material.opacity = bana.material.opacity * 0.8;
      const px = 1 / globe.pxPerR();
      for (const p of platser) {
        p.etikett.tand(f >= p.rad);
        if (!p.fig) continue;
        const t = f - p.mitt, syns = frame ? mjuk(400, 1600, ms) : mjuk(-32, -16, t); // instrumenten syns strax innan skuggan kommer, och står kvar
        p.fig.stall(px, smal() ? 62 : frame ? 78 : 68);
        p.fig.visa(Math.abs(t) <= p.halv ? 0.02 * t / p.halv : Math.sign(t) * (0.02 + (Math.abs(t) - p.halv) / 72), syns, mjuk(p.halv, p.halv - p.ton, Math.abs(t))); // månen glider över solen, långsamt som i verkligheten
      }
      return klockslag(rader[0][MIN] + f);
    },
    /** Kameran följer skuggan inzoomad och slutar med hela bandet i bild. */
    kamera(ms) {
      if (frame) return { ram, ruta: { west: frame[0], south: frame[1], east: frame[2], north: frame[3] } };
      const nara = mjuk(0, 1200, ms) * (1 - mjuk(9000, 10400, ms)), f = mjuk(START, STOPP, ms);
      // Smal skärm: den fria ytan mellan sidhuvudet och rutan är låg, så där följer kameran också skuggans latitud (#4772)
      const lat = smal() ? -4 + (vid(kl((ms - START) / (STOPP - START)) * sista)[LAT] + 4) * 0.85 * nara : -4 - 2 * nara;
      return { lat, lon: (smal() ? -17 : -12.5) + (76 * f - (smal() ? 43 : 49.5)) * nara * 0.62, // bred skärm: instrumenten på Príncipe går fria från faktarutan
        zoom: smal() ? 1.05 + 0.7 * nara : 0.98 + 0.77 * nara };
    },
    /** Slutbilden i Platt karta: mittlinjen och en ring vid varje plats. */
    platt(ctx, W, H, u) {
      const x = lon => (lon + 180) / 360 * W, y = lat => (90 - lat) / 180 * H;
      ctx.beginPath();
      rader.forEach((r, i) => ctx[i ? 'lineTo' : 'moveTo'](x(r[LON]), y(r[LAT])));
      ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 7 * u; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 3.5 * u; ctx.stroke();
      for (const p of platser) {
        ctx.beginPath(); ctx.arc(x(p.at[0]), y(p.at[1]), 13 * u, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 5 * u; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2.5 * u; ctx.stroke();
      }
    },
  };
}
