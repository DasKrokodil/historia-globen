// Meteoren över Tjeljabinsk 15 februari 2013. Läget, höjden och fartvektorn när den var ljusast kommer ur NASA/JPL:s Fireball Data API
// (källan jpl-fireball-2013, öppnad 2026-12-24 med vel-comp=true): 54,8 N, 61,1 O, 23,3 km, v = (12,80; -13,30; -2,40) km/s i ett
// jordfast system (z mot nordpolen, x mot nollmeridianen, y mot 90 grader öst). Banan är en rät linje bakåt längs vektorn med
// samma fart. Tiden är verklig (en sekund är en sekund); längder och höjder är ritade 20 gånger för stora.
import { starta, THREE, R, latLonToVec3, farg, mjuk, kl, sken, slump, JORDRADIE } from './skiss.js';
const LJUSAST = [61.1, 54.8], HOJD = 23.3, V = [12.8, -13.3, -2.4], SKALA = 20, IN = 1, FLYG = 5, T0 = IN + FLYG;
const E = SKALA / JORDRADIE, ekv = (x, y, z) => new THREE.Vector3(x, z, -y); // jordfast system till klotets (latLonToVec3)
starta({
  id: 'tjeljabinskmeteoren-2013', dag: '15 FEBRUARI 2013', langd: 11,
  not: 'Läget, höjden 23,3 km och farten 18,6 km/s gäller ögonblicket när meteoren var ljusast enligt NASA/JPL. Den ryska vetenskapsakademien har senare beräknat höjden till 29,7 km.',
  vy(s) { s.kamera(24, s.smal() ? 65 : 66, s.smal() ? 2 : 2.2, { punkt: LJUSAST, y: s.smal() ? 0.55 : 0.5 }); },
  async bygg(s) {
    const mark = latLonToVec3(LJUSAST[1], LJUSAST[0], R), upp = mark.clone().normalize(), v = ekv(...V), fart = v.length(), bort = v.clone().normalize().negate();
    const topp = mark.clone().addScaledVector(upp, HOJD * E), lage = kvar => topp.clone().addScaledVector(bort, kvar * fart * E); // kvar: sekunder kvar till ljusast
    const vit = farg('--parchment'), lampa = farg('--lamp');
    // Spåret: ett smalt band av rök som blir kvar, och ett sken närmast stenen
    const N = 60, rok = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: vit, emissive: 0x3a3426, transparent: true, depthWrite: false }), N); rok.frustumCulled = false; rok.renderOrder = 4; s.grupp.add(rok);
    const svans = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1, 1, 20, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: lampa }, a: { value: 0 } }, vertexShader: 'varying float y; void main(){ y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 c; uniform float a; varying float y; void main(){ gl_FragColor = vec4(c, a * pow(1.0 - y, 1.8));\n#include <colorspace_fragment>\n}' }));
    svans.renderOrder = 5; svans.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bort); s.grupp.add(svans);
    const sten = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xfff6dc })); sten.renderOrder = 7; const glod = sken(lampa), ljus = sken(farg('--parchment')); s.grupp.add(sten, glod, ljus);
    // Lodlinjen visar var på marken det hände
    const lod = new THREE.Line(new THREE.BufferGeometry().setFromPoints([mark, topp]), new THREE.LineDashedMaterial({ color: vit, dashSize: 0.006, gapSize: 0.005, transparent: true, depthWrite: false })); lod.computeLineDistances(); lod.renderOrder = 4; s.grupp.add(lod);
    const stad = s.etikett(s.h.at, '<b>Tjeljabinsk</b>', { dx: 12, dy: 36 }), hojdE = s.etikett(LJUSAST, '', { hojd: HOJD * E, dx: -14, dy: -26 }); hojdE.prick.material.visible = hojdE.kant.material.visible = false;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sk = new THREE.Vector3(), ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
    return t => {
      const vila = s.lage === 'vila' && t === 0, kvar = Math.max(0, T0 - t), efter = t - T0, flyger = t >= IN && efter < 0, p = lage(Math.min(FLYG, kvar));
      const okar = kl((t - IN) / FLYG);
      sten.visible = svans.visible = flyger; glod.visible = flyger;
      sten.position.copy(p); sten.scale.setScalar((2 + 2 * okar) * s.px); glod.position.copy(p); glod.scale.setScalar((26 + 60 * okar) * s.px); glod.material.opacity = 0.9 * mjuk(IN, IN + 0.5, t);
      svans.position.copy(p); svans.scale.set((2 + 3 * okar) * s.px, 0.16 * mjuk(0, 0.5, okar) + 1e-4, (2 + 3 * okar) * s.px); svans.material.uniforms.a.value = 0.9 * mjuk(IN, IN + 0.5, t);
      // En enda glimt som växer under 0,8 s och tonar i 2,4 s: inget blinkar
      const gl = efter > -0.8 ? mjuk(-0.8, 0, efter) * (1 - mjuk(0.1, 2.4, efter)) : 0;
      ljus.visible = gl > 0; ljus.position.copy(topp); ljus.scale.setScalar(230 * s.px); ljus.material.opacity = 0.92 * gl;
      rok.visible = !vila && t > IN;
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1) * FLYG, fodd = T0 - k, alder = Math.max(0, t - fodd), finns = alder > 0 ? 1 : 0, vid = (1.1 + 1.6 * mjuk(0, 4, alder)) * (1 - 0.75 * k / FLYG) * (0.7 + 0.6 * slump(i)) * (k < 0.5 ? 1.5 : 1);
        const w = lage(k).addScaledVector(norr, (slump(i + 9) - 0.5) * vid * s.px).addScaledVector(upp, (slump(i + 40) - 0.5) * vid * s.px);
        rok.setMatrixAt(i, m4.compose(w, q, sk.setScalar(finns * vid * 1.7 * s.px + 1e-7)));
      }
      rok.instanceMatrix.needsUpdate = true; rok.material.opacity = 0.72;
      lod.material.opacity = 0.8 * mjuk(0.3, 1.5, efter); stad.tand(efter > 0.8); hojdE.syns = efter > 0.6; hojdE.text('<span>23,3 km</span>&nbsp; upp'); hojdE.tand(true);
      s.sag({ tid: vila || t < IN ? '03.20 UTC' : efter < 0 ? `${kvar.toFixed(1).replace('.', ',')} s kvar` : '03.20.26 UTC',
        rad: efter > 2 ? 'Tryckvågen krossade fönster: 1 491 personer skadades och omkring 7 200 byggnader skadades.' : efter > 0 ? 'Meteoren är som ljusast, söder om staden.' : 'De sista fem sekunderna, i verklig tid. Farten är 18,6 km i sekunden.',
        illu: 'Riktning, lutning och fart kommer från NASA/JPL. Längder och höjder är ritade 20 gånger för stora.' });
    };
  },
});
