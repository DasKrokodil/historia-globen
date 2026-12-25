// Animationen stjarnfall (#4739): en meteorskur sedd från rymden. Raderna i track ger, minut för minut i världstid, punkten på jorden som har skurens
// utstrålningspunkt (radianten) i zenit och punkten som har solen där. Alla meteorer i en skur kommer från samma håll: strecken är därför
// parallella, och de syns bara där det är natt och radianten står över horisonten. Var strecken ligger, hur långa de är och hur många som ritas är
// illustration; hur tätt de kommer följer peak i track: första, tätaste och sista minuten. Inget blinkar: varje streck glider och tonar ut.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { stjarna3d } from '../figurer-himmel.js';
import { kameraKurva, kl, klockslag, mjuk, radVid, skurtid } from './bana.js';

const [MINUT, LAT, LON, SOLLAT, SOLLON] = [0, 1, 2, 3, 4]; // kolumnerna i track
const ANTAL = 1000, KVAR = 60, FALL = 700, YTA = R * 1.008; // strecken under skuren, de som står kvar i slutbilden, ett strecks tid (ms) och höjden där de slocknar
const GYLLENE = Math.PI * (3 - Math.sqrt(5));

export function skapa({ grupp, post, farg, etikett, smal }) {
  const tr = post.track, rader = tr.rows, sista = rader.length - 1, [START, SLUT] = tr.play, [, mittLat, mittLon] = tr.camera.at(-1);
  const forsta = rader[0][MINUT], steget = rader[1][MINUT] - forsta;
  const vid = minut => radVid(rader, kl((minut - forsta) / steget, 0, sista), [LON, SOLLON]);
  const minutVid = ms => forsta + (rader[sista][MINUT] - forsta) * kl((ms - START) / (SLUT - START));
  const msFor = minut => START + (SLUT - START) * (minut - forsta) / (rader[sista][MINUT] - forsta);
  const riktningar = minut => { const r = vid(minut); return { fran: latLonToVec3(r[LAT], r[LON], 1), sol: latLonToVec3(r[SOLLAT], r[SOLLON], 1) }; };

  // Natten: en mörk hinna där solen står under horisonten, mjuk genom skymningen
  const natt = new THREE.Mesh(new THREE.SphereGeometry(R * 1.003, 96, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { sol: { value: new THREE.Vector3(1, 0, 0) }, farg: { value: farg('--night') } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 sol, farg; varying vec3 p;
      void main(){ gl_FragColor = vec4(farg, 0.68 * (1.0 - smoothstep(-0.2, 0.0, dot(normalize(p), sol))));
        #include <colorspace_fragment>
      }`,
  }));
  natt.renderOrder = 1; grupp.add(natt);

  // Platserna sprids jämnt i en rundel kring kartutsnittet; en plats som är ljus eller har radianten under horisonten hoppas över
  const mitt = latLonToVec3(mittLat, mittLon, 1), ost = new THREE.Vector3(0, 1, 0).cross(mitt).normalize(), norr = mitt.clone().cross(ost), RAND = Math.cos(58 * Math.PI / 180);
  let nr = 0;
  const plats = minut => {
    const { fran, sol } = riktningar(minut);
    for (let forsok = 0; forsok < 60; forsok++) {
      nr++;
      const c = 1 - (1 - RAND) * ((nr * 0.754877666) % 1), s = Math.sqrt(1 - c * c), v = nr * GYLLENE;
      const p = mitt.clone().multiplyScalar(c).addScaledVector(ost, s * Math.cos(v)).addScaledVector(norr, s * Math.sin(v));
      if (p.dot(sol) < -0.17 && p.dot(fran) > 0.12) return { p, fran };
    }
    return null;
  };
  const meteorer = Array.from({ length: ANTAL }, (_, i) => { const minut = skurtid(tr.peak, (i + 0.5) / ANTAL); return { ms: msFor(minut), ...plats(minut) }; }).filter(m => m.p);
  const kvar = Array.from({ length: KVAR }, () => plats(tr.peak[1])).filter(Boolean);

  // Ett streck: smalt baktill och tjockare vid huvudet, med spetsen i origo och svansen längs +y
  const form = new THREE.CylinderGeometry(0.15, 1, 1, 5, 1, true).translate(0, 0.5, 0), UPP = new THREE.Vector3(0, 1, 0), BREDD = smal() ? 0.0042 : 0.0026;
  const streck = (antal, opacity) => {
    const m = new THREE.InstancedMesh(form, new THREE.MeshBasicMaterial({ color: farg('--lamp'), transparent: true, opacity, depthWrite: false }), antal);
    m.renderOrder = 3; m.frustumCulled = false; grupp.add(m);
    return m;
  };
  const faller = streck(meteorer.length, 0.95), star = streck(kvar.length, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const LANGD = i => 0.11 + 0.1 * ((i * 0.618034) % 1);
  /** Streck i i nätet n: huvudet är kvarstående meter från ytan, svansen är lang. */
  const lagg = (n, i, { p, fran }, kvarTill, lang, bredd) => {
    Q.setFromUnitVectors(UPP, fran); P.copy(p).multiplyScalar(YTA).addScaledVector(fran, kvarTill); S.set(bredd, Math.max(1e-6, lang), bredd);
    n.setMatrixAt(i, M.compose(P, Q, S));
  };
  kvar.forEach((m, i) => lagg(star, i, m, 0, LANGD(i), BREDD * 0.8));

  // Olmsted skiljer på streck och stora eldklot med spår: ungefär var femtionde meteor ritas som en 3D-figur som faller långsammare
  const franPlatser = ({ p }) => tr.places.every(q => p.angleTo(latLonToVec3(q.point[0], q.point[1], 1)) > 0.12); // eldkloten ska inte förväxlas med platsernas prickar
  const stora = meteorer.filter(franPlatser).filter((_, i) => i % 50 === 25).map((m, i) => ({ ...m, vrid: i, fig: stjarna3d({ radie: smal() ? 0.021 : 0.017, langd: 0.4 }) })), sista5 = kvar.filter(franPlatser).filter((_, i) => i % 10 === 5).map((m, i) => ({ ...m, vrid: i, fig: stjarna3d({ radie: smal() ? 0.021 : 0.017, langd: 0.4 }) }));
  grupp.add(...stora.map(s => s.fig), ...sista5.map(s => s.fig));
  const lyft = ({ p, fran }, d) => P.copy(p).multiplyScalar(YTA + 0.012).addScaledVector(fran, d);

  const platser = tr.places.map(({ name, point: [lat, lon, minut], side, dy }) => ({ minut, namn: name, lapp: etikett([lon, lat], text(name), '', { dx: side === 'west' ? -12 : 12, dy: dy ?? -14 }) }));

  return {
    rita(ms) {
      const minut = minutVid(ms);
      natt.material.uniforms.sol.value.copy(riktningar(minut).sol);
      meteorer.forEach((m, i) => {
        const u = (ms - m.ms) / FALL, l = LANGD(i);
        if (u <= 0 || u >= 1) lagg(faller, i, m, 0, 0, 1e-6);
        else lagg(faller, i, m, l * 1.4 * (1 - mjuk(0, 0.65, u)), l * mjuk(0, 0.3, u) * (1 - mjuk(0.6, 1, u)), BREDD * (1 - 0.6 * mjuk(0.6, 1, u)));
      });
      faller.instanceMatrix.needsUpdate = true;
      star.material.opacity = 0.75 * mjuk(SLUT - 200, SLUT + 1200, ms); star.visible = ms > SLUT - 200;
      for (const s of stora) { const u = (ms - s.ms) / (FALL * 2.6); s.fig.flytta(lyft(s, 0.42 * (1 - u)), s.fran, u > 0 && u < 1 ? mjuk(0, 0.2, u) * (1 - mjuk(0.75, 1, u)) : 0, s.vrid + ms / 700); }
      for (const s of sista5) s.fig.flytta(lyft(s, 0), s.fran, mjuk(SLUT - 200, SLUT + 1200, ms), s.vrid);
      platser.forEach(p => p.lapp.tand(minut >= p.minut));
      return klockslag(Math.floor(minut / 5) * 5);
    },
    utanSken: true,
    platser: tr.places.map(p => text(p.name)).join(', '),
    /** Kameran glider mellan lägena i track.camera: [minut, latitud, longitud, zoom]. */
    kamera(ms) {
      const [, lat, lon, zoom] = kameraKurva(tr.camera, minutVid(ms));
      return { lat, lon, zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true };
    },
    /** Slutbilden i Platt karta: strecken som punkter med en kort svans mot radianten. */
    platt(ctx, W, H, u) {
      const lonLat = v => [(Math.atan2(v.z, -v.x) * 180 / Math.PI + 360) % 360 - 180, Math.asin(v.y) * 180 / Math.PI];
      const xy = ([lon, lat]) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H];
      ctx.lineCap = 'round';
      for (const [farg, bredd] of [['rgba(12,24,44,0.75)', 3.4], ['rgba(255,226,140,1)', 1.6]]) for (const { p, fran } of kvar) {
        const [x, y] = xy(lonLat(p)), [sx, sy] = xy(lonLat(p.clone().addScaledVector(fran, 0.1).normalize()));
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(sx, sy); ctx.strokeStyle = farg; ctx.lineWidth = bredd * u; ctx.stroke();
      }
    },
  };
}
