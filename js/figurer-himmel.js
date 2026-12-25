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

/** En del i en byggd figur, som stenDel i figurer.js: mattad färg och mörka kanter. */
function bit(fig, geo, farg, x = 0, y = 0, z = 0, kant = true) {
  const m = new THREE.Mesh(geo, matt(farg)); m.position.set(x, y, z); fig.add(m);
  if (kant) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: 0x3b2813, transparent: true })));
  return m;
}
/** Tonar alla delar i en byggd figur. */
const tona = (fig, syns) => { fig.visible = syns > 0.01; fig.traverse(o => { if (o.material && !o.material.uniforms) o.material.opacity = syns; }); };

const TUB = 0x7d868c, TRA = 0x9a6b3c, DUK = 0x4d4a44, VIT = 0xf0eadb, SPEGEL = 0xd5e6ee, MORK = 0x26221d;
/** Ett rör eller en låda längs z, från z0 till z1. n: antalet sidor (4 ger ett fyrkantigt rör som står på kant, som i Sobral). */
const langs = (fig, del, r, n, farg, x, y, z0, z1, lut = 0) => {
  const m = del(fig, new THREE.CylinderGeometry(r, r, z1 - z0, n), farg, x, y, (z0 + z1) / 2); m.rotation.x = Math.PI / 2 + lut;
  const hal = new THREE.Mesh(new THREE.CircleGeometry(r * 0.72, 16), new THREE.MeshBasicMaterial({ color: MORK, transparent: true })); hal.position.set(0, (z1 - z0) / 2 + 0.002, 0); hal.rotation.x = -Math.PI / 2; m.add(hal);
  return m;
};
/** Coelostatens spegel på en pelare: den vrids av ett urverk och kastar solens ljus in i det liggande röret. */
const coelostat = (fig, del, r, x, z, hojd, pelare) => {
  del(fig, new THREE.BoxGeometry(r * 2.3, hojd, r * 1.7), pelare, x, hojd / 2, z);
  const g = new THREE.Group(); g.position.set(x, hojd + r * 1.05, z); g.rotation.x = -0.75; fig.add(g);
  del(g, new THREE.CylinderGeometry(r, r, 0.05, 24), MORK, 0, 0, 0).rotation.x = Math.PI / 2;
  const glas = new THREE.Mesh(new THREE.CircleGeometry(r * 0.84, 24), new THREE.MeshBasicMaterial({ color: SPEGEL, transparent: true })); glas.position.z = 0.03; g.add(glas);
};
/** Instrumenten vid förmörkelsen 1919, efter händelsernas fält figure. Del för del ur Dyson, Eddington och Davidson 1920 och fotot från Sobral. */
export const INSTRUMENT = {
  // Sobral: ett runt stålrör och ett fyrkantigt trärör på kant, var sin spegel på murad pelare, och ett tält av trä och duk
  'eclipse-instruments'(fig, del = bit) {
    del(fig, new THREE.BoxGeometry(0.62, 0.42, 0.55), DUK, 0, 0.21, -0.36);
    const tak = new THREE.Shape([[-0.36, 0], [0.36, 0], [0, 0.2]].map(p => new THREE.Vector2(...p))), prisma = new THREE.ExtrudeGeometry(tak, { depth: 0.6, bevelEnabled: false }).translate(0, 0, -0.3);
    del(fig, prisma, 0x6d685d, 0, 0.42, -0.36);
    for (const x of [-0.3, 0.3]) del(fig, new THREE.BoxGeometry(0.03, 0.42, 0.03), TRA, x, 0.21, -0.07, false);
    del(fig, new THREE.BoxGeometry(0.66, 0.03, 0.03), TRA, 0, 0.42, -0.07, false);
    langs(fig, del, 0.1, 18, TUB, -0.13, 0.27, -0.2, 0.22);
    langs(fig, del, 0.1, 4, TRA, 0.15, 0.27, -0.2, 0.24);
    coelostat(fig, del, 0.13, -0.17, 0.46, 0.17, VIT); coelostat(fig, del, 0.085, 0.15, 0.46, 0.2, VIT);
  },
  // Príncipe: ett liggande stålrör som pekar lite nedåt, en spegel på stenpelare, en duk mot solen och en låg mur
  'eclipse-telescope'(fig, del = bit) {
    del(fig, new THREE.BoxGeometry(0.95, 0.2, 0.05), 0xb9a884, 0, 0.1, -0.5); del(fig, new THREE.BoxGeometry(0.05, 0.2, 0.7), 0xb9a884, -0.45, 0.1, -0.17);
    for (const z of [-0.32, 0.06]) del(fig, new THREE.BoxGeometry(0.2, 0.22, 0.07), TRA, 0.02, 0.11, z);
    langs(fig, del, 0.11, 18, TUB, 0.02, 0.32, -0.42, 0.2, 0.06);
    for (const z of [-0.34, 0.08]) for (const x of [-0.2, 0.24]) del(fig, new THREE.CylinderGeometry(0.012, 0.012, 0.56, 6), TRA, x, 0.28, z, false);
    del(fig, new THREE.BoxGeometry(0.5, 0.015, 0.5), VIT, 0.02, 0.56, -0.13);
    coelostat(fig, del, 0.14, 0.02, 0.44, 0.17, MARK);
  },
};
/** Solen och månen vid en total förmörkelse. rita(v, syns): v är månens läge i solens bredd (0 = mitt för solen), koronan syns bara när solen är täckt. */
export function sol3d() {
  const g = new THREE.Group(), r = 0.2;
  const korona = new THREE.Mesh(new THREE.SphereGeometry(r * 2.3, 32, 24), mjukYta(new THREE.Color(0xfff6e0), {}, 'pow(mot, 3.2) * 0.9'));
  const sol = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffd873, transparent: true })), mane = new THREE.Mesh(sten(r * 1.12, { fro: 2, detalj: 4 }), matt(0x3a3d44, 0x0c0d10));
  mane.scale.setScalar(1); mane.geometry.dispose(); mane.geometry = new THREE.IcosahedronGeometry(r * 1.05, 4); // en rund måne: kanten ska täcka solen
  [korona, sol, mane].forEach((m, i) => { m.renderOrder = 8 + i; m.material.depthTest = false; g.add(m); });
  g.rita = (v, syns = 1) => { mane.position.set(v * r * 2, v * r * 0.3, 0); const tackt = mjuk((0.14 - Math.abs(v)) / 0.12); korona.material.uniforms.a.value = syns * tackt; sol.material.opacity = syns; mane.material.opacity = syns; g.visible = syns > 0.01; };
  g.rita(1.2);
  return g;
}
/** Instrumenten med sol och måne ovanför, vid platsen [lon, lat] som enhetsvektor. stall(px, bredd): px är en bildpunkt i klotradier. */
export function formorkelse3d(form, plats, R) {
  const g = new THREE.Group(), fig = new THREE.Group(), himmel = sol3d(), ost = UPP.clone().cross(plats).normalize(), norr = plats.clone().cross(ost);
  INSTRUMENT[form](fig); g.add(fig, himmel);
  fig.traverse(o => { if (o.isMesh || o.isLineSegments) o.renderOrder = 6; });
  const upp = plats.clone().multiplyScalar(0.5).addScaledVector(norr, 0.87).normalize(), fram = plats.clone().addScaledVector(upp, -plats.dot(upp)).normalize();
  fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram)); fig.rotateY(0.45);
  himmel.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ost, norr, plats));
  g.stall = (px, bredd) => {
    g.scale.setScalar(px * bredd); g.position.copy(plats).multiplyScalar(R * 1.004).addScaledVector(ost, px * bredd * 0.72);
    himmel.position.copy(norr).multiplyScalar(1.08);
  };
  g.visa = (v, syns) => { himmel.rita(v, syns); tona(fig, syns); };
  return g;
}

/** Ett stjärnfall som är stort nog att se som ett eldklot: en ljus sten med lysande spår. */
export function stjarna3d({ radie, langd }) {
  const g = new THREE.Group(), klot = new THREE.Mesh(sten(radie, { fro: 4 }), new THREE.MeshLambertMaterial({ color: 0xfff3cf, emissive: 0x9a7a3a, flatShading: true, transparent: true }));
  const sken = new THREE.Mesh(new THREE.SphereGeometry(radie * 2.6, 24, 18), mjukYta(new THREE.Color(HET), {}, 'pow(mot, 2.6) * 0.6')), spar = svans({ langd, r0: radie * 0.9, r1: radie * 0.15, farg: HET, styrka: 1, runt: 16, delar: 16 });
  [spar, sken, klot].forEach((m, i) => { m.renderOrder = 5 + i; g.add(m); });
  g.flytta = (punkt, bak, styrka, vrid = 0) => {
    g.visible = styrka > 0.01; g.position.copy(punkt); spar.quaternion.setFromUnitVectors(NER, bak); klot.rotation.set(vrid, vrid * 0.6, 0);
    klot.material.opacity = styrka; sken.material.uniforms.a.value = spar.material.uniforms.a.value = styrka;
  };
  return g;
}

/** En visare av trä på en stenplatta, hojd skissenheter hög och rakt uppåt längs +y. */
export function visare3d(hojd) {
  const g = new THREE.Group(), fot = bit(g, new THREE.BoxGeometry(4.4, 1.5, 4.4), 0xcdbb95, 0, 0.3, 0); fot.rotation.set(0.5, 0.6, 0, 'XYZ');
  bit(g, new THREE.CylinderGeometry(0.3, 0.42, hojd, 10), TRA, 0, hojd / 2, 0); bit(g, new THREE.SphereGeometry(0.62, 12, 8), 0xd6a844, 0, hojd - 0.4, 0, false);
  g.traverse(o => { if (o.isMesh || o.isLineSegments) o.renderOrder = 16; });
  g.tona = syns => tona(g, syns);
  return g;
}
/** En murad brunn sedd snett uppifrån. lys(v) tänder vattnet i botten, när solen står rakt över den. */
export function brunn3d() {
  const g = new THREE.Group(), lutad = new THREE.Group(); lutad.rotation.x = 0.75; g.add(lutad);
  const kant = bit(lutad, new THREE.CylinderGeometry(3, 3.2, 2.8, 14, 1, true), 0xc2ae86, 0, 1.4, 0); kant.material.side = THREE.DoubleSide;
  const krans = bit(lutad, new THREE.RingGeometry(2.1, 3.15, 14), 0xdccba4, 0, 2.8, 0); krans.rotation.x = -Math.PI / 2;
  const vatten = new THREE.Mesh(new THREE.CircleGeometry(2.12, 24), new THREE.MeshBasicMaterial({ transparent: true })); vatten.position.y = 2.7; vatten.rotation.x = -Math.PI / 2; lutad.add(vatten);
  g.traverse(o => { if (o.isMesh || o.isLineSegments) o.renderOrder = 16; });
  const skugga = new THREE.Color(0x1d3040), ljus = new THREE.Color(0xffdf8a);
  g.tona = syns => tona(g, syns); g.lys = v => vatten.material.color.copy(skugga).lerp(ljus, v);
  g.lys(0);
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
    'eclipse-instruments'(fig) { INSTRUMENT['eclipse-instruments'](fig, stenDel); },
    'eclipse-telescope'(fig) { INSTRUMENT['eclipse-telescope'](fig, stenDel); },
    // Leoniderna 1833: eldklot med spår som alla kommer från en och samma punkt
    'falling-stars'(fig) {
      stenDel(fig, stolpe(0.42, 0.46, 0.06, 20), 0x1d2b3f, 0, 0.03, 0); ror(fig, [0, 0.05, 0], [0, 1.2, 0], 0.012, 0x55524d);
      for (const [x, y, r] of [[-0.46, 0.62, 0.085], [-0.2, 0.34, 0.075], [0.14, 0.26, 0.08], [0.44, 0.5, 0.09], [0.36, 0.86, 0.06], [-0.36, 0.95, 0.06]]) {
        ror(fig, [x, y, 0.02], [x * 0.18, 1.22 + (y - 1.22) * 0.18, 0], r * 0.62, 0xf0c95a, 0.008); stenDel(fig, sten(r, { fro: 4 }), 0xffefc0, x, y, 0.03, false);
      }
    },
    // Eratosthenes: ett solur med en skål av sten och en visare, som Kleomedes beskriver det
    'bowl-sundial'(fig) {
      stenDel(fig, new THREE.BoxGeometry(0.8, 0.34, 0.8), 0xcdbb95, 0, 0.17, 0);
      const skal = stenDel(fig, new THREE.LatheGeometry([[0.05, 0], [0.24, 0.05], [0.36, 0.17], [0.41, 0.34], [0.35, 0.34], [0.29, 0.19], [0.17, 0.1], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y)), 18), 0xe2d3ae, 0, 0.34, 0); skal.material.side = THREE.DoubleSide;
      ror(fig, [0, 0.42, 0], [0, 0.98, 0], 0.028, STAM, 0.018); ror(fig, [0, 0.44, 0.02], [-0.2, 0.5, 0.08], 0.022, MORK);
    },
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
