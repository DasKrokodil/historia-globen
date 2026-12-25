// Motorn för en kropp i bana (#4739): en kropp med svans som rör sig längs en kurva ovanför klotet, och spåret bakom den. Delas av scenerna
// för kometer och meteorer. Var kroppen är och åt vilket håll svansen pekar bestämmer scenen ur källans rader; glöden och svansens längd är illustration.
import { THREE } from '../globe.js';

/** Kurvan genom punkterna, där f = i ger exakt punkt i (raderna i track) och däremellan en mjuk linje. */
export function kurva(punkter) {
  const k = new THREE.CatmullRomCurve3(punkter), n = punkter.length - 1;
  k.getUtoTmapping = u => u; // rören och punkterna följer raderna, inte kurvans längd
  k.vid = f => k.getPoint(Math.max(0, Math.min(1, f / n)));
  return k;
}

/** Ett rör längs kurvan; fram(andel) visar det till och med andelen 0–1 av raderna. */
export function spar(k, { color, radie = 0.0025, opacity = 0.85, delar = 240 }) {
  const m = new THREE.Mesh(new THREE.TubeGeometry(k, delar, radie, 5), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  m.renderOrder = 3;
  const per = m.geometry.index.count / delar;
  m.fram = andel => m.geometry.setDrawRange(0, Math.floor(delar * Math.max(0, Math.min(1, andel))) * per);
  return m;
}

export const mjukYta = (color, uniforms, alfa) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.FrontSide,
  uniforms: { farg: { value: color }, a: { value: 1 }, ...uniforms },
  vertexShader: 'varying vec3 n, v; varying float l; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); l = uv.y; gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform vec3 farg; uniform float a; varying vec3 n, v; varying float l;
    void main(){ float mot = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(farg, a * (${alfa}));
      #include <colorspace_fragment>
    }`,
});

/** Kroppen med sin svans. flytta(punkt, bort, styrka): var den är, enhetsvektorn som svansen pekar längs och hur stark den syns (0–1). */
export function kropp({ karna, glod, svans, radie = 0.016, langd = 0.42, bredd = 0.075 }) {
  const g = new THREE.Group();
  const kula = new THREE.Mesh(new THREE.SphereGeometry(radie, 24, 16), new THREE.MeshBasicMaterial({ color: karna, transparent: true }));
  const sken = new THREE.Mesh(new THREE.SphereGeometry(radie * 2.8, 32, 24), mjukYta(glod, {}, 'pow(mot, 3.0) * 0.75'));
  // Konens spets ligger i kroppen (uv.y = 1) och den vida änden (uv.y = 0) bleknar bort
  const kon = new THREE.Mesh(new THREE.CylinderGeometry(radie * 0.8, bredd, langd, 40, 24, true).translate(0, -langd / 2, 0), mjukYta(svans, {}, 'pow(mot, 1.6) * l * l * 0.85'));
  kon.renderOrder = 5; sken.renderOrder = 6; kula.renderOrder = 7;
  g.add(kon, sken, kula);
  const ner = new THREE.Vector3(0, -1, 0);
  g.flytta = (punkt, bort, styrka = 1) => {
    g.position.copy(punkt);
    kon.quaternion.setFromUnitVectors(ner, bort);
    kula.material.opacity = styrka; sken.material.uniforms.a.value = kon.material.uniforms.a.value = styrka;
  };
  return g;
}
