// Månens kärnskugga över Sydamerika, Atlanten och Afrika 29 maj 1919. Läget varje minut kommer ur NASA:s bantabell (skuggan-1919.json);
// mellan två minuter dras en rak linje. Skuggans form räknas ur solens höjd och riktning och bandets bredd i samma tabell.
import { starta, THREE, R, latLonToVec3, farg, mjuk, kl, JORDRADIE } from './skiss.js';
const DEG = Math.PI / 180, UT = [0.8, 9.4];
const { rader } = await fetch(new URL('skuggan-1919.json', import.meta.url)).then(r => r.json());
const vid = f => { const i = Math.min(rader.length - 2, Math.floor(f)), u = f - i; return rader[i].map((v, k) => { let d = rader[i + 1][k] - v; if (k === 4 && Math.abs(d) > 180) d -= 360 * Math.sign(d); return v + d * u; }); };
const plats = r => latLonToVec3(r[1], r[2]).normalize();
/** Riktningen till solen från punkten r, ur höjd och azimut. */
function sol(r) {
  const upp = plats(r), ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost), h = r[3] * DEG, a = r[4] * DEG;
  return norr.multiplyScalar(Math.cos(h) * Math.cos(a)).addScaledVector(ost, Math.cos(h) * Math.sin(a)).addScaledVector(upp, Math.sin(h));
}
/** Skuggans radie tvärs strålen (klotradier), så att skuggans utbredning tvärs färden blir bandets bredd. */
function radie(f) {
  const r = vid(f), p = plats(r), fart = plats(vid(Math.min(196.9, f + 0.5))).sub(plats(vid(Math.max(0, f - 0.5)))).normalize(), s = sol(r);
  const tvars = p.clone().cross(fart).normalize(), langs = s.clone().addScaledVector(p, -s.dot(p)).normalize(), c = tvars.dot(langs);
  return r[5] / 2 / JORDRADIE / Math.sqrt(1 - c * c + c * c / Math.sin(Math.max(2, r[3]) * DEG) ** 2);
}
const minut = at => rader.reduce((b, r, i) => (plats(r).distanceTo(plats([0, at[1], at[0]])) < b[0] ? [plats(r).distanceTo(plats([0, at[1], at[0]])), i] : b), [9, 0])[1];
const kl24 = m => `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(Math.floor(m % 60)).padStart(2, '0')}`;

starta({
  id: 'eddingtons-formorkelse-pa-principe', dag: '29 MAJ 1919', langd: 10.5, extraKallor: ['wp-sobral'],
  not: 'Skuggans läge, minut för minut, och bandets bredd kommer ur NASA:s bantabell (Fred Espenak, NASA/GSFC). Källorna anger inte var på Príncipe observationen gjordes; punkten är ön.',
  vy(s, t) {
    const f = mjuk(0, 1, kl((t - UT[0]) / (UT[1] - UT[0])));
    if (s.lage === 'vila') return s.kamera(-4, -17, s.smal() ? 1 : 1.05);
    const nara = mjuk(0, 1.2, t) * (1 - mjuk(9, 10.4, t)), z = s.smal() ? 1 : 1.05;
    s.kamera(-4 - 2 * nara, -17 + (-44 + 76 * f + 1) * nara * 0.62, z + 0.75 * nara);
  },
  async bygg(s) {
    const { grupp, globe, h, data } = s, sob = data.handelser['formorkelsen-i-sobral-1919'];
    // Bandet, som sajten ritar det i dag (lagerbilden): ritas en gång, inte varje bildruta
    const c = globe.overlayContext(), W = globe.overlayCanvas.width, H = W / 2, k = W / 2048;
    c.beginPath(); h.footprint.coordinates[0].forEach(([lo, la], i) => c[i ? 'lineTo' : 'moveTo']((lo + 180) / 360 * W, (90 - la) / 180 * H)); c.closePath();
    c.fillStyle = s.katfarg + '38'; c.fill(); c.strokeStyle = s.katfarg + 'cc'; c.lineWidth = 1.3 * k; c.stroke(); globe.commitOverlay();
    // Skuggan: varje punkt på klotet som ligger inom kärnskuggans rör blir mörk
    const skal = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 128, 64), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { p0: { value: new THREE.Vector3() }, sol: { value: new THREE.Vector3() }, r: { value: 0 }, px: { value: 0 }, a: { value: 0 }, natt: { value: farg('--night') }, kant: { value: farg('--brass-light') } },
      vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 p0, sol, natt, kant; uniform float r, px, a; varying vec3 p;
        void main(){ vec3 q = normalize(p), v = q - p0; float d = length(v - sol * dot(v, sol)); if (dot(q, sol) < -0.02 || dot(q, p0) < 0.5) discard;
          float inne = 1.0 - smoothstep(r - px, r + px * 0.5, d), ring = 1.0 - smoothstep(px * 0.8, px * 1.8, abs(d - r - px * 1.6));
          gl_FragColor = vec4(mix(natt, kant, ring * (1.0 - inne)), a * max(inne * 0.94, ring * 0.95));
          #include <colorspace_fragment>
        }`,
    }));
    skal.renderOrder = 4; grupp.add(skal);
    // Spåret bakom skuggan längs mittlinjen
    const kurva = new THREE.CatmullRomCurve3(rader.filter((_, i) => i % 3 === 0 || i === 197).map(r => plats(r).multiplyScalar(R * 1.004)));
    const spar = new THREE.Mesh(new THREE.TubeGeometry(kurva, 300, 0.0022, 5), new THREE.MeshBasicMaterial({ color: farg('--lamp'), transparent: true, opacity: 0.85, depthWrite: false })); spar.renderOrder = 3; grupp.add(spar);
    const antal = spar.geometry.index.count, langder = [0]; for (let i = 1; i < rader.length; i++) langder.push(langder[i - 1] + plats(rader[i]).distanceTo(plats(rader[i - 1])));
    const mS = minut(sob.at), mP = minut(h.at), tid = i => kl24(rader[i][0]);
    const eS = s.etikett(sob.at, '', { dx: -12, dy: 34 }), eP = s.etikett(h.at, '', { dx: s.smal() ? -10 : 12, dy: s.smal() ? -22 : 38 });
    return t => {
      const f = kl((t - UT[0]) / (UT[1] - UT[0])) * 197, i = Math.floor(f), u = skal.material.uniforms, r = vid(f), vila = s.lage === 'vila', slut = t >= 10.2;
      u.p0.value.copy(plats(r)); u.sol.value.copy(sol(r)).normalize(); u.r.value = radie(f); u.px.value = s.px * 1.1; u.a.value = vila ? 0 : mjuk(0.2, 0.8, t) * (1 - mjuk(9.4, 10.2, t));
      const g = vila && t === 0 ? 0 : (langder[i] + (langder[Math.min(197, i + 1)] - langder[i]) * (f - i)) / langder[197];
      spar.geometry.setDrawRange(0, Math.floor(g * antal / 30) * 30);
      const s1 = f >= mS && t > 0, p1 = f >= mP && t > 0;
      eS.tand(s1); eP.tand(p1); eS.text(`<b>Sobral</b>${s1 ? `&nbsp; <span>ca ${tid(mS)}</span>` : ''}`); eP.text(`<b>Príncipe</b>${p1 ? `&nbsp; <span>ca ${tid(mP)}</span>` : ''}`);
      s.sag({ tid: slut ? '3 h 17 min' : `${kl24(rader[0][0] + f)} UT`,
        rad: slut ? 'Så länge gick kärnskuggan över jorden. På båda platserna fotograferades stjärnorna intill solen.' : p1 ? 'På Príncipe fotograferar Eddington och Cottingham.' : s1 ? `Efter Sobral korsar skuggan Atlanten.` : 'Månens kärnskugga går in över Sydamerika.',
        illu: 'Skuggans läge är beräknat av NASA. 3 h 17 min visas på 9 sekunder. Halvskuggan ritas inte.' });
    };
  },
});
