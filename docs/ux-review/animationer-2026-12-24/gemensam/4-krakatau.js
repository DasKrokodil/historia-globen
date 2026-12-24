// Krakatau 26–27 augusti 1883. Molnets höjd (27 km den 26 augusti kl. 14), tiden för den tredje explosionen och avståndet där den hördes
// (Rodrigues, 4 800 km) står i händelsens källa, wp-1883-krakatoa (öppnad 2026-12-24). Rodrigues punkt kommer ur sajtens händelse
// rodriguessolitaren-dor-ut. Molnets form och ringens fart är illustrationer. Ingen blixt, inga stenar, ingen krater.
import { starta, THREE, R, latLonToVec3, farg, mjuk, kl, slump, sken, JORDRADIE } from './skiss.js';
const SKALA = 20, HOJD = 27 * SKALA / JORDRADIE, SMALL = 4.2, FRAM = 9;
starta({
  id: 'krakatau-1883', dag: '26–27 AUGUSTI 1883', langd: 11, extraKallor: ['wp-rodrigues'],
  not: 'Källan anger klockan 10.02 för den tredje explosionen och nämner att andra källor säger 9.58.',
  vy(s, t) { const ut = s.lage === 'vila' && t === 0 ? 0 : mjuk(3, 5.4, t), v = s.smal(); s.kamera(-40 + 22 * ut, 105.4 - 20 * ut, (v ? 2 : 2.2) - (v ? 0.9 : 1) * ut, { punkt: s.h.at, y: 0.5 - 0.05 * ut }); },
  async bygg(s) {
    const K = s.h.at, Ro = s.data.handelser['rodriguessolitaren-dor-ut'].at, upp = latLonToVec3(K[1], K[0]).normalize(), maxV = upp.angleTo(latLonToVec3(Ro[1], Ro[0]).normalize());
    const ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost), N = 150;
    const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, w = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { w.fromBufferAttribute(p, i); w.multiplyScalar(0.92 + 0.12 * Math.sin(w.x * 5 + 1) * Math.sin(w.y * 5 + 2) * Math.sin(w.z * 5)); p.setXYZ(i, w.x, w.y, w.z); } g.computeVertexNormals();
    const moln = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ transparent: true }), N); moln.frustumCulled = false; moln.renderOrder = 4; s.grupp.add(moln);
    const mork = farg('--night-3').lerp(farg('--parchment-dim'), 0.25), ljus = farg('--parchment-dim'), glodF = farg('--lamp'), c = new THREE.Color(); for (let i = 0; i < N; i++) moln.setColorAt(i, ljus);
    const glod = sken(glodF); glod.position.copy(upp).multiplyScalar(R * 1.012); s.grupp.add(glod);
    const skal = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 128, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: upp }, v: { value: 0 }, px: { value: 0 }, a: { value: 0 }, f: { value: farg('--parchment') }, m: { value: farg('--night') } },
      vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 k, f, m; uniform float v, px, a; varying vec3 p; void main(){ float d = acos(clamp(dot(normalize(p), k), -1.0, 1.0)), x = abs(d - v);
        float l = 1.0 - smoothstep(px, px * 2.0, x), under = 1.0 - smoothstep(px * 2.0, px * 3.4, x), inne = step(d, v) * 0.07; gl_FragColor = vec4(mix(m, f, max(l, step(under, 0.01))), a * max(max(l * 0.95, under * 0.5), inne));
        #include <colorspace_fragment>
        }` })); skal.renderOrder = 3; s.grupp.add(skal);
    const eK = s.etikett(K, '<b>Krakatau</b>', { dx: 14, dy: 30 }), eR = s.etikett(Ro, '<b>Rodrigues</b>', { dx: 10, dy: 34 });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sk = new THREE.Vector3();
    return t => {
      const vila = s.lage === 'vila' && t === 0, vaxt = vila ? 0 : 1 - (1 - kl(t / 3.2)) ** 2.2, svalna = mjuk(6, 10, t), ring = kl((t - SMALL) / (FRAM - SMALL)), framme = ring >= 1;
      moln.visible = vaxt > 0.01;
      for (let i = 0; i < N; i++) {
        const h = i / (N - 1), topp = mjuk(0.62, 1, h), a = slump(i) * 6.283 + 0.12 * t * (0.4 + slump(i + 7)) * topp, ut = (0.003 + 0.005 * slump(i + 50) + 0.036 * topp * Math.sqrt(slump(i + 90))) * (0.4 + 0.6 * vaxt) * (1 + 0.25 * svalna * topp);
        const hojd = 0.002 + HOJD * 0.9 * h * vaxt, r = (0.0045 + 0.003 * slump(i + 70) + 0.0055 * topp) * (0.3 + 0.7 * vaxt);
        const pos = upp.clone().multiplyScalar(R + hojd).addScaledVector(ost, Math.cos(a) * ut).addScaledVector(norr, Math.sin(a) * ut);
        moln.setMatrixAt(i, m4.compose(pos, q, sk.setScalar(r)));
        c.copy(mork).lerp(ljus, 0.25 + 0.6 * h * (0.6 + 0.4 * slump(i + 3))); c.lerp(glodF, 0.55 * (1 - mjuk(0, 0.3, h)) * mjuk(0, 1, t) * (1 - svalna)); moln.setColorAt(i, c);
      }
      moln.instanceMatrix.needsUpdate = moln.instanceColor.needsUpdate = true; moln.material.opacity = 1 - 0.12 * svalna;
      const gl = Math.max(0.5 * mjuk(0, 1, t) * (1 - svalna), mjuk(SMALL - 0.7, SMALL + 0.2, t) * (1 - mjuk(SMALL + 0.4, SMALL + 2.6, t))); glod.material.opacity = 0.6 * gl; glod.visible = !vila && gl > 0; glod.scale.setScalar(0.11);
      const u = skal.material.uniforms; u.v.value = maxV * ring; u.px.value = s.px * 1.1; u.a.value = ring > 0 ? mjuk(0, 0.08, ring) * (framme ? 0.75 : 1) : 0;
      eK.tand(!vila); eR.tand(framme); eR.syns = t > 4; eR.text(framme ? '<b>Rodrigues</b>&nbsp; <span>4 800 km</span>' : '<b>Rodrigues</b>');
      s.sag({ tid: t < SMALL - 0.7 ? '26 aug kl. 14' : '27 aug kl. 10.02',
        rad: t < SMALL - 0.7 ? 'Askmolnet når 27 km upp.' : framme ? 'Smällen hördes på Rodrigues. Utbrottet och tsunamierna dödade minst 36 417 människor.' : 'Den tredje explosionen: det starkaste ljud som man känner till.',
        illu: 'Ringen är ljudet, inte tsunamin. Dess fart och molnets form är illustrationer; molnets höjd är ritad 20 gånger för stor.' });
    };
  },
});
