// 3D-figurer för himlens händelser (#4904). Två delar: former till provläget ?prova=figurer (himmel, samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1) och rörliga figurer till scenerna i js/animationer/ (komet3d, meteor3d, skog3d). Allt är illustrationer, inte
// skalenliga. Dragen med källa: två svansar, en rak och blåaktig av gas och en bred, böjd och ljus av stoft (NASA Space Place, What Is a Comet?), Halleys
// avlånga kärna (NASA, 1P/Halley: cirka 15 × 8 km), två huvudbitar efter sönderfallet över Tjeljabinsk (Wikipedia, Chelyabinsk meteor), träden vid
// Tunguska fällda i strålform (Wikipedia, Tunguska event) med nakna stammar stående i mitten (NASA 2023). Stenarnas form är påhittad.
import { THREE } from './globe.js';
import { mjukYta } from './animationer/kropp.js';

const KARNA = 0x5a4c42, STOFT = 0xf6ecd2, GAS = 0x9cc8ff, ELD = 0xff8a3c, HET = 0xffe3a0, GRON = 0x3f5a34, BRAND = 0x9a7748, STAM = 0x6b4a2c, MARK = 0x8d8478;
const UPP = new THREE.Vector3(0, 1, 0), NER = new THREE.Vector3(0, -1, 0);
const mjuk = t => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };

/** En kantig sten med radien r. skala drar ut den; samma fro ger alltid samma sten. */
export function sten(r, { skala = [1, 1, 1], fro = 1, detalj = 1 } = {}) {
  const geo = new THREE.IcosahedronGeometry(1, detalj), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], v = Math.sin(Math.round(x * 50) * 12.99 + Math.round(y * 50) * 78.23 + Math.round(z * 50) * 37.72 + fro * 11.1) * 43758.55;
    const k = r * (0.8 + 0.34 * (v - Math.floor(v))); // samma hörn får samma tal i alla sina trianglar
    p.setXYZ(i, x * k * skala[0], y * k * skala[1], z * k * skala[2]);
  }
  geo.computeVertexNormals();
  return geo;
}
const matt = (farg, glod = 0x241d12) => new THREE.MeshLambertMaterial({ color: farg, emissive: glod, flatShading: true, transparent: true });

/** En svans längs −y från origo som vidgas från r0 till r1 och böjs åt +x. uv.y är 1 vid kroppen och 0 i änden, där den bleknar bort. intona: tonas in vid kroppen, så att ingen rak kant syns. */
function svans({ langd, r0, r1, boj = 0, farg, styrka, intona = 0, runt = 28, delar = 28 }) {
  const pos = [], uv = [], index = [];
  for (let j = 0; j <= delar; j++) for (let i = 0; i <= runt; i++) {
    const u = j / delar, v = i / runt * Math.PI * 2, r = r0 + (r1 - r0) * u;
    pos.push(boj * u * u + r * Math.cos(v), -langd * u, r * Math.sin(v)); uv.push(i / runt, 1 - u);
    if (j && i) { const a = j * (runt + 1) + i, b = a - runt - 1; index.push(b - 1, b, a - 1, b, a, a - 1); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(index); geo.computeVertexNormals();
  return new THREE.Mesh(geo, mjukYta(new THREE.Color(farg), {}, `pow(mot, 1.5) * l * l * ${styrka.toFixed(2)}${intona ? ` * smoothstep(0.0, ${intona.toFixed(2)}, 1.0 - l)` : ''}`));
}

/** En komet: kantig kärna, ett sken runt den och två svansar. flytta(punkt, bort, styrka, bak, vrid): bort pekar från solen, bak mot kometens väg. */
export function komet3d({ radie, langd, bredd, avlang = false }) {
  const g = new THREE.Group();
  const karna = new THREE.Mesh(sten(radie, { skala: avlang ? [0.8, 1.5, 0.8] : [1, 1.1, 0.95], fro: avlang ? 3 : 7 }), matt(avlang ? 0x3a322c : KARNA, 0x15110d));
  const sken = new THREE.Mesh(new THREE.SphereGeometry(radie * 3.4, 32, 24), mjukYta(new THREE.Color(HET), {}, 'pow(mot, 2.6) * 0.62'));
  const stoft = svans({ langd, r0: radie * 1.5, r1: bredd, boj: langd * 0.5, farg: STOFT, styrka: 0.8, intona: 0.14 }), gas = svans({ langd: langd * 1.2, r0: radie * 0.7, r1: bredd * 0.24, farg: GAS, styrka: 0.95, intona: 0.08 });
  const svansar = new THREE.Group(); svansar.add(stoft, gas);
  [gas, stoft, sken, karna].forEach((d, i) => { d.renderOrder = 5 + i; }); // kärnan sist, så att den syns mot skenet. Halleys är extra mörk (NASA)
  g.add(svansar, karna, sken);
  const M = new THREE.Matrix4();
  g.flytta = (punkt, bort, styrka = 1, bak = null, vrid = 0) => {
    g.position.copy(punkt);
    const y = bort.clone().negate(), x = punkt.clone().cross(y).normalize(); // stoftsvansen böjs längs himlen, inte mot eller från kameran
    if (bak && x.dot(bak) < 0) x.negate();
    svansar.quaternion.setFromRotationMatrix(M.makeBasis(x, y, x.clone().cross(y)));
    karna.rotation.set(0.5, vrid, 0.9);
    karna.material.opacity = styrka;
    for (const d of [sken, stoft, gas]) d.material.uniforms.a.value = styrka;
  };
  return g;
}

/**
 * Ett eldklot: en het sten med eld bakom sig. flytta(punkt, bak, styrka, vrid), blossa(k) gör skenet k gånger större, och dela(u) bryter sönder stenen:
 * u går från 0 (hel) till 1. Två stora bitar fortsätter, sista(v) släcker den ena av dem, och småbitarna blir efter och slocknar.
 */
export function meteor3d({ radie, langd, bitar = 0 }) {
  const g = new THREE.Group(), kropp = new THREE.Group(), HETT = 0x4a1a08;
  const hel = new THREE.Mesh(sten(radie, { skala: [1.1, 1, 0.9], fro: 5 }), matt(KARNA, HETT));
  const sken = new THREE.Mesh(new THREE.SphereGeometry(radie * 2.5, 32, 24), mjukYta(new THREE.Color(HET), {}, 'pow(mot, 2.4) * 0.8'));
  const eld = new THREE.Group();
  eld.add(svans({ langd, r0: radie * 1.35, r1: radie * 0.5, farg: ELD, styrka: 1 }), svans({ langd: langd * 0.6, r0: radie * 1.05, r1: radie * 0.2, farg: HET, styrka: 1 }));
  const stora = bitar ? [0, 1].map(i => new THREE.Mesh(sten(radie * (i ? 0.62 : 0.74), { skala: [1, 1.15, 0.9], fro: 9 + i }), matt(KARNA, HETT))) : [];
  const sma = Array.from({ length: bitar }, (_, i) => new THREE.Mesh(sten(radie * (0.2 + 0.16 * ((i * 0.618) % 1)), { fro: 20 + i, detalj: 0 }), matt(KARNA, 0x5a220a)));
  kropp.add(hel, ...stora, ...sma); g.add(eld, kropp, sken);
  eld.children.forEach((d, i) => { d.renderOrder = 6 + i; }); sken.renderOrder = 8; for (const d of kropp.children) d.renderOrder = 9; // stenen sist, så att den syns mot skenet
  let delad = 0, kvar = 1;
  g.dela = u => { delad = u; };
  g.sista = v => { kvar = v; };
  g.blossa = k => sken.scale.setScalar(k);
  g.flytta = (punkt, bak, styrka = 1, vrid = 0) => {
    g.position.copy(punkt);
    eld.quaternion.setFromUnitVectors(NER, bak);
    kropp.quaternion.copy(eld.quaternion); // småbitarna blir efter längs −y, bakåt
    const isar = mjuk(delad);
    hel.visible = delad <= 0; hel.rotation.set(vrid, vrid * 0.7, 0.4); hel.material.opacity = styrka;
    stora.forEach((d, i) => { const s = i ? -1 : 1; d.visible = delad > 0 && (i === 0 || kvar > 0.01); d.position.set(s * radie * (0.45 + 0.75 * isar), i ? -radie * 1.5 * isar : radie * 0.2, 0); d.rotation.set(vrid * s, vrid, i); d.material.opacity = styrka * (i ? kvar : 1); });
    sma.forEach((d, i) => { const v = i * 2.4, ut = radie * (0.5 + 1.9 * isar * (0.5 + 0.5 * ((i * 0.38) % 1))); d.visible = delad > 0 && delad < 1; d.position.set(Math.cos(v) * ut, -radie * isar * (1 + 5 * ((i * 0.618) % 1)), Math.sin(v) * ut); d.rotation.set(vrid + i, vrid * 2, i); d.material.opacity = styrka * (1 - mjuk((delad - 0.55) / 0.45)); });
    for (const d of [sken, ...eld.children]) d.material.uniforms.a.value = styrka;
  };
  return g;
}

/**
 * En skog runt punkten mitt (enhetsvektor) på klotet med radien R: träden står tills framme(andel) når dem och faller då utåt, i strålform. Närmast mitten
 * blir stammarna stående utan krona. radie är skogens radie och hojd trädens höjd, båda i klotradier.
 */
export function skog3d({ mitt, R, radie, hojd, antal = 48 }) {
  const ost = UPP.clone().cross(mitt).normalize(), norr = mitt.clone().cross(ost), g = new THREE.Group();
  const stammar = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.06, 1, 6).translate(0, 0.5, 0), matt(0xcfa970, 0x3a2c18), antal), kronor = new THREE.InstancedMesh(new THREE.ConeGeometry(0.24, 0.8, 7).translate(0, 0.62, 0), matt(0xffffff), antal);
  for (const m of [stammar, kronor]) { m.renderOrder = 5; m.frustumCulled = false; g.add(m); }
  const lutad = mitt.clone().multiplyScalar(0.8).addScaledVector(norr, 0.6).normalize(); // träden lutar mot skärmens överkant, så att de syns från sidan
  const trad = Array.from({ length: antal }, (_, i) => {
    const d = Math.sqrt((i + 0.5) / antal), v = i * Math.PI * (3 - Math.sqrt(5)), ut = ost.clone().multiplyScalar(Math.cos(v)).addScaledVector(norr, Math.sin(v));
    const h = hojd * (0.6 + 0.3 * ((i * 0.618) % 1)); // topparna ska sluta vid cirkelns kant
    return { d, fot: mitt.clone().addScaledVector(ut, d * (radie - h * 1.02)).normalize().multiplyScalar(R * 1.0007), mal: ut.clone().addScaledVector(mitt, 0.1).normalize(), h, star: d < 0.26 };
  });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), gron = new THREE.Color(GRON), brand = new THREE.Color(0xdcb880), F = new THREE.Color();
  g.framme = (andel, syns = 1) => {
    trad.forEach((t, i) => {
      const fall = mjuk((andel - t.d) / 0.22), rikt = t.star ? lutad : lutad.clone().lerp(t.mal, fall).normalize(), krona = t.star ? 1 - fall : 1 - 0.45 * fall;
      Q.setFromUnitVectors(UPP, rikt);
      stammar.setMatrixAt(i, M.compose(t.fot, Q, S.setScalar(t.h)));
      kronor.setMatrixAt(i, M.compose(t.fot, Q, S.set(t.h * krona, Math.max(1e-4, t.h * (t.star ? krona : 1)), t.h * krona)));
      kronor.setColorAt(i, F.copy(gron).lerp(brand, fall));
    });
    stammar.instanceMatrix.needsUpdate = kronor.instanceMatrix.needsUpdate = kronor.instanceColor.needsUpdate = true;
    stammar.material.opacity = kronor.material.opacity = syns; g.visible = syns > 0.01;
  };
  g.framme(0);
  return g;
}

/** Formerna i provläget ?prova=figurer. */
export function himmel({ stenDel, stolpe }) {
  const ror = (fig, a, b, r, farg, r2 = r) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran), m = stenDel(fig, stolpe(r2, r, d.length(), 8), farg, 0, 0, 0, false);
    m.position.copy(fran).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UPP, d.normalize());
    return m;
  };
  const fot = (fig, till) => { stenDel(fig, stolpe(0.2, 0.25, 0.06, 14), MARK, 0, 0.03, 0); ror(fig, [0, 0.05, 0], till, 0.02, 0x55524d); };
  const trad = (fig, a, b, farg) => { ror(fig, a, b, 0.024, STAM, 0.01); if (farg) ror(fig, a.map((v, i) => v + (b[i] - v) * 0.3), b, 0.1, farg, 0.004); };
  return {
    // Tebbutts komet: kärna i ljust hölje med en bred, böjd stoftsvans och en smal, rak gassvans
    'two-tailed-comet'(fig) {
      fot(fig, [0.26, 0.42, 0]);
      const c = [0.3, 0.5, 0];
      ror(fig, c, [-0.5, 1.12, 0], 0.075, GAS, 0.012);
      let fran = c; // böjd: raka bitar som blir smalare
      [[0.12, 0.82], [-0.02, 1.08], [-0.1, 1.32]].forEach(([x, y], i) => { ror(fig, fran, [x, y, 0], 0.13 - i * 0.035, 0xf0d58c, 0.1 - i * 0.04); fran = [x, y, 0]; });
      stenDel(fig, new THREE.SphereGeometry(0.19, 16, 12), 0xffe9a6, ...c, false);
      stenDel(fig, sten(0.12, { fro: 7 }), KARNA, 0.33, 0.48, 0.13);
    },
    // Meteoren över Tjeljabinsk: en het sten med eld bakom sig och två mindre bitar
    'meteor-fireball'(fig) {
      fot(fig, [-0.16, 0.34, 0]);
      ror(fig, [-0.2, 0.42, 0], [0.5, 1.16, 0], 0.25, ELD, 0.02);
      ror(fig, [-0.2, 0.42, 0.05], [0.24, 0.9, 0.08], 0.2, HET, 0.02);
      stenDel(fig, sten(0.25, { fro: 5 }), KARNA, -0.22, 0.42, 0.04);
      for (const [x, y, r] of [[-0.44, 0.72, 0.085], [0.2, 0.42, 0.07]]) stenDel(fig, sten(r, { fro: r * 100, detalj: 0 }), KARNA, x, y, 0.1);
    },
    // Tunguska: skogen låg fälld i strålform, med nakna stammar stående i mitten
    'felled-forest'(fig) {
      stenDel(fig, stolpe(0.56, 0.6, 0.06, 24), 0x7d8260, 0, 0.03, 0);
      for (const [x, z] of [[0, 0], [-0.1, 0.08], [0.11, 0.05], [0.02, -0.11]]) trad(fig, [x, 0.06, z], [x * 1.15, 0.72 - Math.abs(x) * 1.2, z * 1.15]);
      for (let i = 0; i < 12; i++) { const v = i * Math.PI / 6 + 0.2, [c, s] = [Math.cos(v), Math.sin(v)]; trad(fig, [c * 0.22, 0.09, s * 0.22], [c * 0.62, 0.13, s * 0.62], i % 2 ? GRON : BRAND); }
    },
  };
}
