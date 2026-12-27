// Nedslaget i sista steget av turen Dinosaurernas tid (#4719, bara ?prova=jorden): en asteroid kommer in mot kraterns plats, slår ner i en
// ljus explosion med ringar över ytan, och sedan sprider sig damm över klotet. Bilden är en illustration: asteroidens storlek, fart och väg
// och dammets spridning är påhittade och står inte i någon källa. Platsen kommer ur turfilen (steps[].figures, form "asteroid").
// Förloppet spelas en gång och slutar i ett stilla läge. Lugnt läge och prefers-reduced-motion: slutläget direkt.
import { THREE, R, latLonToVec3 } from './globe.js';
import { brus } from './jordens-skulptur.js';

/** Tiderna i förloppet, i sekunder. En enda ljusglimt som tonar mjukt: inget blinkar (WCAG 2.3.1). */
export const TIDER = { nedslag: 2.2, ljus: 0.25, slut: 10 };
const STORLEK = 0.075;                      // asteroidens radie mot klotets
const START = [0.85, 0.55, 0.95];           // varifrån den kommer, från platsen: åt höger, uppåt och mot betraktaren
const MOLN = 70, STENAR = 90;

const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mjuk = (a, b, v) => { const t = kl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const slump = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/**
 * Läget vid tiden t (sekunder): vag (asteroidens väg, 0–1), ljus (glimten, 0–1), front (ringarnas avstånd från platsen i radianer), ring (deras
 * styrka), damm (dammets front i radianer), moln (molnpelarens höjd) och molnljus (hur glödande och tät den är). Ren matematik, för proven.
 */
export function lage(t) {
  const e = t - TIDER.nedslag, rest = TIDER.slut - TIDER.nedslag;
  if (e < 0) return { vag: Math.max(0, t / TIDER.nedslag) ** 1.6, ljus: 0, front: 0, ring: 0, damm: 0, moln: 0, molnljus: 0 };
  return {
    vag: 1,
    ljus: mjuk(0, TIDER.ljus, e) * (1 - mjuk(TIDER.ljus, 2.2, e)),
    front: 1.9 * (1 - (1 - kl(e / 4)) ** 2),
    ring: 1 - mjuk(1.2, 4, e),
    damm: 4.2 * mjuk(0.6, rest, e),
    moln: 1 - (1 - kl(e / 3.2)) ** 3,
    molnljus: 1 - mjuk(3.2, rest - 0.6, e),
  };
}

/** Skalet utanför kartan: kratern, glöden, ringarna och dammet, räknade ur vinkelavståndet till platsen. */
function skal(plats) {
  return new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 128, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { plats: { value: plats }, ljus: { value: 0 }, front: { value: 0 }, ring: { value: 0 }, damm: { value: 0 }, krater: { value: 0 } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 plats; uniform float ljus, front, ring, damm, krater; varying vec3 p;
      float h(vec3 q){ return fract(sin(dot(q, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float n(vec3 q){ vec3 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){
        vec3 q = normalize(p); float a = acos(clamp(dot(q, plats), -1.0, 1.0));
        float b = 0.55 * n(q * 5.0) + 0.3 * n(q * 11.0) + 0.15 * n(q * 25.0);
        // Dammet: en ojämn slöja vars kant rör sig bort från platsen, tätast nära den
        float d = smoothstep(damm, damm - 0.7, a + (b - 0.5) * 0.9) * step(0.001, damm) * mix(0.62, 0.3, smoothstep(0.0, 1.6, a)) * (0.45 + 1.1 * b);
        vec3 f = mix(vec3(0.20, 0.15, 0.12), vec3(0.46, 0.36, 0.27), b); float t = clamp(d, 0.0, 0.8);
        // Kratern: mörk botten, en ljusare kant och en rest av glöd
        float k = krater * smoothstep(0.075, 0.055, a); f = mix(f, vec3(0.10, 0.07, 0.06), k); t = mix(t, 0.92, k);
        float kant = krater * exp(-pow((a - 0.066) / 0.010, 2.0)); f = mix(f, vec3(0.80, 0.52, 0.30), kant); t = max(t, 0.9 * kant);
        float gl = krater * exp(-pow(a / 0.030, 2.0)); f = mix(f, vec3(0.95, 0.45, 0.15), 0.8 * gl);
        // Ringarna: tre fronter efter varandra som bleknar på vägen
        for (int i = 0; i < 3; i++) { float r = front - 0.17 * float(i); if (r > 0.0) {
          float s = ring * (1.0 - 0.28 * float(i)) * exp(-pow((a - r) / (0.018 + 0.02 * r), 2.0)) * 0.75;
          f = mix(f, vec3(1.0, 0.86, 0.62), s); t = max(t, s); } }
        // Ljuset kring nedslaget
        float g = ljus * (exp(-pow(a / 0.16, 2.0)) + 0.4 * exp(-pow(a / 0.45, 2.0))); f = mix(f, vec3(1.0, 0.90, 0.70), clamp(g * 1.3, 0.0, 1.0)); t = max(t, clamp(g, 0.0, 0.95));
        gl_FragColor = vec4(f, t);
      }`,
  }));
}

/** Asteroiden: en knölig sten med gropar, i egen form. */
function sten() {
  const g = new THREE.IcosahedronGeometry(1, 12), p = g.attributes.position, farg = [], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const stor = brus(v.x * 1.6 + 7, v.y * 1.6 + 3, v.z * 1.6 + 5), liten = brus(v.x * 5 + 20, v.y * 5 + 9, v.z * 5 + 14), grop = mjuk(0.62, 0.78, brus(v.x * 3 + 31, v.y * 3 + 4, v.z * 3 + 17));
    v.multiplyScalar(0.72 + 0.5 * stor + 0.12 * liten - 0.16 * grop);
    p.setXYZ(i, v.x * 1.15, v.y * 0.9, v.z);
    const c = 0.2 + 0.2 * liten - 0.1 * grop;
    farg.push(c * 1.08, c * 0.96, c * 0.84);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(farg, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }));
}

/** En bubblig molnboll: många små bulor på en rund form. */
function boll() {
  const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.multiplyScalar(0.72 + 0.5 * brus(v.x * 2.4 + 8, v.y * 2.4 + 5, v.z * 2.4 + 11) + 0.16 * brus(v.x * 6 + 3, v.y * 6 + 17, v.z * 6 + 6));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Ljusspåret bakom asteroiden: en kon som tonar ut bakåt (+y är bakåt, längden 1). */
function spar() {
  const g = new THREE.CylinderGeometry(0.05, 1, 1, 24, 12, true);
  g.translate(0, 0.5, 0);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { styrka: { value: 0 } },
    vertexShader: 'varying float y; void main(){ y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float styrka; varying float y; void main(){ float a = pow(1.0 - y, 2.0) * 0.5 * styrka; gl_FragColor = vec4(mix(vec3(1.0, 0.45, 0.15), vec3(1.0, 0.85, 0.55), pow(1.0 - y, 3.0)), a); }',
  }));
}

/** Nedslaget på klotet. visa({ lat, lon }, start, lugn) lägger till det (start: performance.now() då det börjar); ta() tar bort det. */
export function createNedslag(globe) {
  let nu = null;

  function ta() {
    if (!nu) return;
    nu.grupp.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    nu.grupp.removeFromParent();
    nu = null;
    globe.canvas.dataset.nedslag = '';
    globe.invalidate();
  }

  function visa({ lat, lon }, start) {
    ta();
    const plats = latLonToVec3(lat, lon, 1), grupp = new THREE.Group();
    const yta = skal(plats), sten1 = sten(), svans = spar();
    yta.renderOrder = 2; svans.renderOrder = 4;
    // Molnen och stenarna är kopior av en enda form var, så att allt ritas i två anrop
    const moln = new THREE.InstancedMesh(boll(), new THREE.MeshLambertMaterial({ transparent: true }), MOLN);
    const stenar = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffb066, transparent: true }), STENAR);
    for (let i = 0; i < MOLN; i++) moln.setColorAt(i, new THREE.Color(1, 1, 1));
    moln.renderOrder = 3; stenar.renderOrder = 3;
    moln.frustumCulled = stenar.frustumCulled = false;
    grupp.add(yta, moln, stenar, svans, sten1);
    globe.group.add(grupp);
    // Kratern ligger i ett plan mot klotet: två riktningar längs ytan för molnen och stenarna
    const ost = new THREE.Vector3(0, 1, 0).cross(plats).normalize(), norr = plats.clone().cross(ost);
    nu = { grupp, plats, ost, norr, yta, moln, stenar, svans, sten: sten1, start, fran: null };
    globe.invalidate();
  }

  const GLOD = new THREE.Color(0xe0691e), ROK = new THREE.Color(0x4a3a2f);
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), farg = new THREE.Color();

  function rita(t, lugn) {
    const { plats, ost, norr, yta, moln, stenar, svans, sten: s1 } = nu, l = lage(t), e = t - TIDER.nedslag, u = yta.material.uniforms;
    Object.assign(u.ljus, { value: l.ljus }); u.front.value = l.front; u.ring.value = l.ring; u.damm.value = l.damm; u.krater.value = mjuk(0.3, 1.6, e);
    // Vägen in räknas mot skärmen när förloppet börjar, så att asteroiden alltid kommer in snett uppifrån höger
    if (!nu.fran && t >= 0) {
      const inv = globe.group.getWorldQuaternion(new THREE.Quaternion()).invert();
      nu.fran = new THREE.Vector3(...START).applyQuaternion(inv);
    }
    s1.visible = svans.visible = t >= 0 && l.vag < 1 && !lugn;
    if (s1.visible) {
      const bort = nu.fran.clone().normalize();
      s1.position.copy(plats).multiplyScalar(R).addScaledVector(nu.fran, 1 - l.vag);
      s1.scale.setScalar(R * STORLEK);
      s1.rotation.set(t * 1.3, t * 0.9, 0);
      svans.position.copy(s1.position);
      svans.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bort);
      svans.scale.set(R * STORLEK * 0.95, R * (0.15 + 0.55 * l.vag), R * STORLEK * 0.95);
      svans.material.uniforms.styrka.value = mjuk(0.1, 0.7, l.vag);
    }
    // Molnpelaren: glödande bollar som stiger, breder ut sig upptill och svalnar från gult till brungrått
    moln.visible = l.moln > 0 && l.molnljus > 0;
    if (moln.visible) {
      for (let i = 0; i < MOLN; i++) {
        const h = i / (MOLN - 1), v = slump(i) * Math.PI * 2, topp = mjuk(0.55, 1, h);
        const ut = (0.02 + 0.03 * slump(i + 50) + 0.1 * topp * (0.3 + 0.7 * slump(i + 90))) * l.moln, hojd = 0.01 + 0.23 * h * l.moln * (1 - 0.12 * topp * slump(i + 30));
        const p = plats.clone().multiplyScalar(R * (1 + hojd)).addScaledVector(ost, Math.cos(v) * ut).addScaledVector(norr, Math.sin(v) * ut);
        const r = R * (0.016 + 0.018 * slump(i + 70) + 0.02 * topp) * (0.35 + 0.65 * l.moln);
        moln.setMatrixAt(i, m4.compose(p, q1.setFromAxisAngle(norr, v * 3), new THREE.Vector3(r, r, r)));
        const svalt = mjuk(0.3, 3.4, e + 0.6 * slump(i + 20) - 0.5 * h);
        farg.setRGB(1, 0.8, 0.4).lerp(GLOD, mjuk(0, 0.5, svalt)).lerp(ROK, mjuk(0.4, 1, svalt) * (0.75 + 0.25 * slump(i + 5)));
        moln.setColorAt(i, farg);
      }
      moln.instanceMatrix.needsUpdate = moln.instanceColor.needsUpdate = true;
      moln.material.opacity = l.molnljus;
    }
    // Stenarna: slungas ut i bågar och slocknar
    const b = e / 2.6;
    stenar.visible = b > 0 && b < 1;
    if (stenar.visible) {
      for (let i = 0; i < STENAR; i++) {
        const v = slump(i + 200) * Math.PI * 2, langt = 0.15 + 0.75 * slump(i + 300), a = langt * b, hojd = (0.1 + 0.3 * slump(i + 400)) * 4 * b * (1 - b);
        const p = plats.clone().multiplyScalar(Math.cos(a)).addScaledVector(ost, Math.sin(a) * Math.cos(v)).addScaledVector(norr, Math.sin(a) * Math.sin(v)).multiplyScalar(R * (1.005 + hojd * 0.7));
        const r = R * (0.003 + 0.005 * slump(i + 500)) * (1 - b * 0.6);
        stenar.setMatrixAt(i, m4.compose(p, q0, new THREE.Vector3(r, r, r)));
      }
      stenar.instanceMatrix.needsUpdate = true;
      stenar.material.opacity = 1 - mjuk(0.6, 1, b);
    }
  }

  const tid = () => (performance.now() - nu.start) / 1000;
  return {
    visa, ta,
    get rorlig() { return !!nu && !nu.klar; },
    /** Körs före varje bild. */
    bild(lugn) {
      if (!nu) return;
      const t = lugn ? TIDER.slut : Math.min(TIDER.slut, tid());
      nu.klar = t >= TIDER.slut;
      rita(t, lugn);
      const lagetNu = nu.klar ? 'klart' : t < TIDER.nedslag ? 'pa-vag' : 'nedslag'; // för webbläsarprovet
      if (globe.canvas.dataset.nedslag !== lagetNu) globe.canvas.dataset.nedslag = lagetNu;
    },
  };
}
