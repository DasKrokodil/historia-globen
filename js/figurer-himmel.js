// 3D-figurer för himlens händelser (#4904). Två delar: former till provläget ?prova=figurer (himmel, samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1) och rörliga figurer till scenerna i js/animationer/ (komet3d, meteor3d, skog3d). Allt är illustrationer, inte
// skalenliga. Dragen med källa: två svansar, en rak och blåaktig av gas och en bred, böjd och ljus av stoft (NASA Space Place, What Is a Comet?), Halleys
// avlånga kärna (NASA, 1P/Halley: cirka 15 × 8 km), två huvudbitar efter sönderfallet över Tjeljabinsk (Wikipedia, Chelyabinsk meteor), träden vid
// Tunguska fällda i strålform (Wikipedia, Tunguska event) med nakna stammar stående i mitten (NASA 2023). Stenarnas form är påhittad.
import { THREE } from './globe.js';
import { mjukYta } from './animationer/kropp.js';

const KARNA = 0x5a4c42, STOFT = 0xf6ecd2, GAS = 0x9cc8ff, ELD = 0xff8a3c, HET = 0xffe3a0, GRON = 0x3d4d36, NATT = 0x0b1526;
const UPP = new THREE.Vector3(0, 1, 0), NER = new THREE.Vector3(0, -1, 0);
const mjuk = t => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };

/** Mjukt brus mellan 0 och 1 i rummet: samma punkt ger alltid samma tal. */
const tal = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
function brus(x, y, z) {
  const [i, j, k] = [x, y, z].map(Math.floor), [a, b, c] = [x - i, y - j, z - k].map(mjuk), blanda = (p, q, u) => p + (q - p) * u;
  const rad = (dj, dk) => blanda(tal(i, j + dj, k + dk), tal(i + 1, j + dj, k + dk), a);
  return blanda(blanda(rad(0, 0), rad(1, 0), b), blanda(rad(0, 1), rad(1, 1), b), c);
}
/** En sten med radien r, med stora bulor, gropar och skrovlig yta. skala drar ut den; samma fro ger alltid samma sten. */
export function sten(r, { skala = [1, 1, 1], fro = 1, detalj = 9 } = {}) {
  const geo = new THREE.IcosahedronGeometry(1, detalj), p = geo.attributes.position, q = fro * 7.3;
  const gropar = Array.from({ length: 7 }, (_, i) => new THREE.Vector3(tal(fro, i, 1) - 0.5, tal(fro, i, 2) - 0.5, tal(fro, i, 3) - 0.5).normalize());
  const n = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    n.fromBufferAttribute(p, i).normalize();
    let k = 0.66 + 0.42 * brus(n.x * 1.6 + q, n.y * 1.6 + q, n.z * 1.6 + q) + 0.2 * brus(n.x * 4 + q, n.y * 4, n.z * 4 + q) + 0.08 * brus(n.x * 11, n.y * 11 + q, n.z * 11);
    gropar.forEach((g, j) => { const d = n.angleTo(g) / (0.3 + 0.05 * j); if (d < 1) k -= 0.09 * (1 - d * d); });
    p.setXYZ(i, n.x * k * r * skala[0], n.y * k * r * skala[1], n.z * k * r * skala[2]);
  }
  geo.computeVertexNormals();
  return geo;
}
/** En grans krona, 1 hög: smal, med grenvarv som skjuter ut under varandra. */
const gran = () => new THREE.LatheGeometry([[0, 0.14], [0.17, 0.16], [0.08, 0.34], [0.14, 0.33], [0.06, 0.52], [0.105, 0.51], [0.04, 0.7], [0.07, 0.69], [0, 1.04]].map(([x, y]) => new THREE.Vector2(x, y)), 9);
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

/** Meteorens spår längs banan k: mjuka kanter, smalt och svagt i början och starkare framåt. fram(andel) visar det till och med andelen 0-1, styrka(v) tonar det. */
export function rokspar({ kurva, farg, radie, styrka, delar = 240 }) {
  const geo = new THREE.TubeGeometry(kurva, delar, radie, 14), p = geo.attributes.position, uv = geo.attributes.uv, mitt = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= delar; i++) {
    kurva.getPointAt(i / delar, mitt);
    for (let j = 0; j <= 14; j++) { const n = i * 15 + j; v.fromBufferAttribute(p, n).sub(mitt).multiplyScalar(0.35 + 0.65 * mjuk(i / delar / 0.6)).add(mitt); p.setXYZ(n, v.x, v.y, v.z); uv.setY(n, i / delar); }
  }
  const m = new THREE.Mesh(geo, mjukYta(farg, {}, `min(1.0, pow(mot, 1.1) * 1.25) * smoothstep(0.0, 0.06, l) * (0.35 + 0.65 * smoothstep(0.0, 0.5, l)) * ${styrka.toFixed(2)}`)), per = geo.index.count / delar;
  m.fram = andel => geo.setDrawRange(0, Math.floor(delar * Math.max(0, Math.min(1, andel))) * per);
  m.styrka = a => { m.material.uniforms.a.value = a; };
  return m;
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
  eld.add(svans({ langd, r0: radie * 1.35, r1: radie * 0.5, farg: ELD, styrka: 1, intona: 0.14 }), svans({ langd: langd * 0.6, r0: radie * 1.05, r1: radie * 0.2, farg: HET, styrka: 1, intona: 0.14 }));
  const stora = bitar ? [0, 1].map(i => new THREE.Mesh(sten(radie * (i ? 0.62 : 0.74), { skala: [1, 1.15, 0.9], fro: 9 + i }), matt(KARNA, HETT))) : [];
  const sma = Array.from({ length: bitar }, (_, i) => new THREE.Mesh(sten(radie * (0.2 + 0.16 * ((i * 0.618) % 1)), { fro: 20 + i, detalj: 3 }), matt(KARNA, 0x5a220a)));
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
  const stammar = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.045, 1, 7).translate(0, 0.5, 0), matt(0xb8a582, 0x2c2418), antal), kronor = new THREE.InstancedMesh(gran(), matt(0xffffff), antal);
  for (const m of [stammar, kronor]) { m.renderOrder = 5; m.frustumCulled = false; g.add(m); }
  const lutad = mitt.clone().multiplyScalar(0.8).addScaledVector(norr, 0.6).normalize(); // träden lutar mot skärmens överkant, så att de syns från sidan
  const trad = Array.from({ length: antal }, (_, i) => {
    const d = Math.sqrt((i + 0.5) / antal), v = i * Math.PI * (3 - Math.sqrt(5)), ut = ost.clone().multiplyScalar(Math.cos(v)).addScaledVector(norr, Math.sin(v));
    const h = hojd * (0.6 + 0.3 * ((i * 0.618) % 1)); // topparna ska sluta vid cirkelns kant
    return { d, fot: mitt.clone().addScaledVector(ut, d * (radie - h * 1.02)).normalize().multiplyScalar(R * 1.0007), mal: ut.clone().addScaledVector(mitt, 0.1).normalize(), h, star: d < 0.26 };
  });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), gron = new THREE.Color(GRON), brand = new THREE.Color(0xb39d74), F = new THREE.Color();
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

/** En mörk skiva med mjuk kant. */
const mjukSkiva = (styrka, ordning) => {
  const m = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(1, 0)], 40), mjukYta(new THREE.Color(NATT), {}, `smoothstep(0.0, 0.85, 1.0 - l) * ${styrka.toFixed(2)}`));
  m.material.side = THREE.DoubleSide; m.renderOrder = ordning;
  return m;
};
/** Natthimlen bakom det som lyser, så att det syns mot det ljusa landet. */
const natthimmel = (fig, x, y, bredd, hojd, styrka = 0.9) => { const m = mjukSkiva(styrka, 4); m.rotation.x = Math.PI / 2; m.scale.set(bredd, 1, hojd); m.position.set(x, y, -0.12); fig.add(m); };
/** Skuggan på marken, så att det som ligger där inte ser ut att sväva. */
const markskugga = (fig, r, styrka) => { const m = mjukSkiva(styrka, 3); m.scale.set(r, 1, r); m.position.y = 0.01; fig.add(m); };

/** En del i en byggd figur med mattad yta. rund: mjuka övergångar i stället för plana ytor. */
function bit(fig, geo, farg, x = 0, y = 0, z = 0, rund = false) {
  const mat = matt(farg, 0x1a1610); mat.flatShading = !rund;
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); fig.add(m);
  return m;
}
/** Tonar alla delar i en byggd figur. */
const tona = (fig, syns) => { fig.visible = syns > 0.01; fig.traverse(o => { if (o.material?.uniforms) o.material.uniforms.a.value = syns; else if (o.material) o.material.opacity = syns; }); };

const STAL = 0x5d6467, TRA = 0x74583a, DUK = 0x9b937d, KALK = 0xcfc8b6, SPEGEL = 0xb9c9d1, MORK = 0x26231f, STEN = 0x9d8f76;
/** En duk med veck som hänger mellan stolpar: bredd längs x, hojd längs y, häng i mitten. */
const duk = (bredd, hojd, hang = 0, fro = 1) => {
  const geo = new THREE.PlaneGeometry(bredd, hojd, 18, 10), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / bredd + 0.5, v = p.getY(i) / hojd + 0.5; p.setZ(i, 0.022 * (brus(u * 6 + fro, v * 1.5, fro) - 0.5) - hang * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)); }
  geo.computeVertexNormals();
  return geo;
};
const tyg = (fig, geo, farg, x, y, z) => { const m = bit(fig, geo, farg, x, y, z, true); m.material.side = THREE.DoubleSide; return m; };
/** Murverk: skift av ojämna stenar inom bredd × hojd × djup, med foten vid (x, 0, z). */
const mur = (fig, bredd, hojd, djup, farg, x, z, s = 0.075, vrid = 0) => {
  const rader = Math.max(1, Math.round(hojd / s)), antal = Math.max(1, Math.round(bredd / (s * 1.7))), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = vrid; fig.add(g);
  bit(g, new THREE.BoxGeometry(bredd * 0.94, hojd * 0.96, djup * 0.9), new THREE.Color(farg).multiplyScalar(0.6), 0, hojd * 0.48, 0);
  for (let r = 0; r < rader; r++) for (let k = 0; k < antal; k++) for (const sida of [-1, 1]) {
    const b = bredd / antal, ton = 0.82 + 0.3 * tal(r, k, sida + 2);
    bit(g, new THREE.BoxGeometry(b * (0.86 + 0.1 * tal(k, r, 3)), hojd / rader * 0.88, djup * 0.5), new THREE.Color(farg).multiplyScalar(ton), Math.max(-bredd / 2 + b / 2, Math.min(bredd / 2 - b / 2, (k + (r % 2 ? 0.75 : 0.25) - antal / 2) * b)), hojd * (r + 0.5) / rader, sida * djup * 0.27);
  }
};
/** Ett rör längs z, från z0 till z1, med skarvar och en lins i änden. n: antalet sidor (4 ger ett fyrkantigt trärör som står på kant, som i Sobral). */
const langs = (fig, r, n, farg, x, y, z0, z1, lut = 0) => {
  const g = new THREE.Group(), l = z1 - z0; g.position.set(x, y, (z0 + z1) / 2); g.rotation.x = Math.PI / 2 + lut; fig.add(g);
  bit(g, new THREE.CylinderGeometry(r, r * 0.96, l, n), farg, 0, 0, 0, n > 8);
  for (const u of [-0.46, -0.1, 0.25, 0.47]) bit(g, new THREE.CylinderGeometry(r * 1.07, r * 1.07, l * 0.035, n), new THREE.Color(farg).multiplyScalar(0.72), 0, l * u, 0, n > 8);
  bit(g, new THREE.CylinderGeometry(r * 0.78, r * 0.78, 0.02, 24), MORK, 0, l / 2 + 0.004, 0, true); bit(g, new THREE.SphereGeometry(r * 0.64, 20, 10).scale(1, 0.12, 1), 0x4f6470, 0, l / 2 + 0.012, 0, true);
};
/** En bock av trä under röret. */
const bock = (fig, x, z, h, b) => { for (const s of [-1, 1]) { const m = bit(fig, new THREE.BoxGeometry(0.028, h * 1.06, 0.028), TRA, x + s * b * 0.5, h / 2, z); m.rotation.z = s * 0.2; } bit(fig, new THREE.BoxGeometry(b * 1.1, 0.026, 0.04), TRA, x, h * 0.97, z); bit(fig, new THREE.BoxGeometry(b * 1.05, 0.02, 0.022), TRA, x, h * 0.35, z); };
/** Ett V-format trästöd som röret vilar i. y: rörets mitt, r: dess radie. */
const vstod = (fig, x, y, z, r) => { for (const s of [-1, 1]) bit(fig, new THREE.BoxGeometry(r * 0.95, 0.022, 0.05), TRA, x + s * r * 0.72, y - r * 0.8, z).rotation.z = s * 0.72; bit(fig, new THREE.BoxGeometry(r * 1.9, 0.024, 0.055), TRA, x, y - r * 1.32, z); };
/** En packlåda av brädor. */
const packlada = (fig, x, z, b, h, d) => {
  for (let i = 0; i < 4; i++) bit(fig, new THREE.BoxGeometry(b, h / 4 * 0.93, d), new THREE.Color(0x85694a).multiplyScalar(0.85 + 0.25 * tal(i, z * 10, 4)), x, h * (i + 0.5) / 4, z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bit(fig, new THREE.BoxGeometry(0.026, h, 0.012), 0x6d5439, x + sx * (b / 2 - 0.014), h / 2, z + sz * (d / 2 + 0.005));
};
/** Coelostaten: en rund spegel i en gaffel på en murad pelare. Spegeln är vänd mot röret och uppåt, så att den kastar in solens ljus; framifrån syns mest den mörka baksidan. */
const coelostat = (fig, r, x, z, hojd, farg) => {
  mur(fig, r * 2.1, hojd, r * 1.7, farg, x, z, 0.055);
  bit(fig, new THREE.CylinderGeometry(r * 0.42, r * 0.55, r * 0.3, 18), MORK, x, hojd + r * 0.15, z, true);
  for (const s of [-1, 1]) bit(fig, new THREE.BoxGeometry(r * 0.12, r * 1.25, r * 0.26), 0x4b4a45, x + s * r * 1.08, hojd + r * 0.75, z);
  const g = new THREE.Group(); g.position.set(x, hojd + r * 1.25, z); g.rotation.x = Math.PI / 2 + 0.4; fig.add(g); // y är spegelns baksida
  bit(g, new THREE.CylinderGeometry(r, r, r * 0.22, 32), 0x3d3c39, 0, 0, 0, true); bit(g, new THREE.CylinderGeometry(r * 0.5, r * 0.62, r * 0.14, 24), 0x55534d, 0, r * 0.16, 0, true);
  for (let i = 0; i < 6; i++) bit(g, new THREE.CylinderGeometry(r * 0.06, r * 0.06, r * 0.1, 8), 0x8b8676, Math.cos(i * 1.047) * r * 0.78, r * 0.14, Math.sin(i * 1.047) * r * 0.78, true);
  bit(g, new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.012, 32), SPEGEL, 0, -r * 0.12, 0, true);
};
/** Instrumenten vid förmörkelsen 1919, efter händelsernas fält figure. Del för del ur Dyson, Eddington och Davidson 1920 och fotot från Sobral. */
export const INSTRUMENT = {
  // Sobral: ett runt stålrör och ett fyrkantigt trärör på kant, var sin spegel på murad pelare, och ett skjul av trä och duk
  'eclipse-instruments'(fig) {
    markskugga(fig, 0.75, 0.5);
    for (const x of [-0.34, 0.34]) for (const z of [-0.66, -0.36, -0.06]) bit(fig, new THREE.CylinderGeometry(0.012, 0.015, 0.44, 7), TRA, x, 0.22, z, true);
    tyg(fig, duk(0.68, 0.43, 0, 1), DUK, 0, 0.215, -0.66);
    for (const s of [-1, 1]) {
      tyg(fig, duk(0.6, 0.43, 0, 2 + s), DUK, s * 0.34, 0.215, -0.36).rotation.y = Math.PI / 2;
      const tak = tyg(fig, duk(0.68, 0.42, 0.02, 5 + s), 0xaaa28b, s * 0.185, 0.525, -0.36); tak.rotation.set(-Math.PI / 2, 0, 0); tak.geometry.rotateZ(Math.PI / 2); tak.rotation.y = s * 0.47;
    }
    const gavel = new THREE.Shape([[-0.35, 0], [0.35, 0], [0, 0.185]].map(p => new THREE.Vector2(...p))); tyg(fig, new THREE.ShapeGeometry(gavel), 0x8a836e, 0, 0.43, -0.66);
    bit(fig, new THREE.BoxGeometry(0.7, 0.022, 0.022), TRA, 0, 0.435, -0.06); bit(fig, new THREE.CylinderGeometry(0.01, 0.01, 0.68, 7).rotateX(Math.PI / 2), TRA, 0, 0.615, -0.36);
    langs(fig, 0.095, 28, STAL, -0.14, 0.3, -0.45, 0.2); langs(fig, 0.095, 4, 0x7d6040, 0.15, 0.3, -0.5, 0.22);
    for (const z of [-0.36, 0.06]) { mur(fig, 0.2, 0.17, 0.1, KALK, -0.14, z, 0.05); vstod(fig, -0.14, 0.3, z, 0.095); } // stålröret ligger i trästöd på murade pelare, träröret på bockar
    for (const z of [-0.4, 0.1]) bock(fig, 0.15, z, 0.21, 0.17);
    coelostat(fig, 0.13, -0.17, 0.47, 0.17, KALK); coelostat(fig, 0.085, 0.15, 0.47, 0.2, KALK);
  },
  // Príncipe: ett liggande stålrör som pekar lite nedåt, en spegel på stenpelare, en duk mot solen och en låg mur
  'eclipse-telescope'(fig) {
    markskugga(fig, 0.75, 0.5);
    mur(fig, 0.95, 0.19, 0.07, STEN, 0, -0.52, 0.06); mur(fig, 0.72, 0.19, 0.07, STEN, -0.47, -0.17, 0.06, Math.PI / 2);
    for (const z of [-0.32, 0.08]) { const y = 0.34 - (z + 0.11) * 0.06; packlada(fig, 0.02, z, 0.26, y - 0.155, 0.14); vstod(fig, 0.02, y, z, 0.11); } // trästöd ovanpå packlådor
    langs(fig, 0.11, 28, STAL, 0.02, 0.34, -0.42, 0.2, 0.06);
    for (const z of [-0.36, 0.1]) for (const x of [-0.24, 0.28]) bit(fig, new THREE.CylinderGeometry(0.009, 0.013, 0.6, 7), TRA, x, 0.3, z, true);
    const tak = tyg(fig, duk(0.54, 0.48, 0.05, 3), 0xb5ad97, 0.02, 0.595, -0.13); tak.rotation.x = -Math.PI / 2;
    coelostat(fig, 0.14, 0.02, 0.46, 0.17, STEN);
  },
};
/** Solen och månen vid en total förmörkelse. Koronan syns bara när solen är täckt. */
export function sol3d() {
  const g = new THREE.Group(), r = 0.2;
  const korona = new THREE.Mesh(new THREE.SphereGeometry(r * 2.3, 32, 24), mjukYta(new THREE.Color(0xfff6e0), {}, 'pow(mot, 2.4) * 1.0'));
  const sol = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffd873, transparent: true })), mane = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 1.05, 4), matt(0x22252b, 0x07080a)); // en rund måne: kanten ska täcka solen
  [korona, sol, mane].forEach((m, i) => { m.renderOrder = 8 + i; m.material.depthTest = false; g.add(m); });
  /** v: månens läge i solens bredd (0 = mitt för solen). total: hur stark koronan är, 0-1. */
  g.rita = (v, syns = 1, total = 0) => { mane.position.set(v * r * 2, v * r * 0.3, 0); korona.material.uniforms.a.value = syns * total; sol.material.opacity = syns; mane.material.opacity = syns * (1 - mjuk((Math.abs(v) - 0.85) / 0.35)); /* vid sidan av solen syns inte månen */ g.visible = syns > 0.01; };
  g.rita(1.2);
  return g;
}
/** Instrumenten med sol och måne ovanför, vid platsen [lon, lat] som enhetsvektor. stall(px, bredd): px är en bildpunkt i klotradier. sida: hur många bredder från platsen instrumenten står, [öster, norr]. */
export function formorkelse3d(form, plats, R, sida = [0.72, 0]) {
  const g = new THREE.Group(), fig = new THREE.Group(), himmel = sol3d(), ost = UPP.clone().cross(plats).normalize(), norr = plats.clone().cross(ost);
  INSTRUMENT[form](fig); g.add(fig, himmel);
  fig.traverse(o => { if (o.isMesh) o.renderOrder = o.material.uniforms ? 5 : 6; });
  const upp = plats.clone().multiplyScalar(0.5).addScaledVector(norr, 0.87).normalize(), fram = plats.clone().addScaledVector(upp, -plats.dot(upp)).normalize();
  fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram)); fig.rotateY(0.45);
  himmel.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ost, norr, plats));
  g.stall = (px, bredd) => {
    g.scale.setScalar(px * bredd); g.position.copy(plats).multiplyScalar(R * 1.004).addScaledVector(ost, px * bredd * sida[0]).addScaledVector(norr, px * bredd * sida[1]);
    himmel.position.copy(norr).multiplyScalar(1.08);
  };
  g.visa = (v, syns, total) => { himmel.rita(v, syns, total); tona(fig, syns); };
  return g;
}

/** Ett stjärnfall som är stort nog att se som ett eldklot: en ljuskärna utan synlig sten, med lysande spår. */
export function stjarna3d({ radie, langd }) {
  const g = new THREE.Group(), klot = new THREE.Mesh(new THREE.SphereGeometry(radie * 1.25, 24, 18), mjukYta(new THREE.Color(0xfffaf0), {}, 'min(1.0, pow(mot, 0.8) * 1.5)'));
  const sken = new THREE.Mesh(new THREE.SphereGeometry(radie * 2.6, 24, 18), mjukYta(new THREE.Color(HET), {}, 'pow(mot, 2.6) * 0.6')), spar = svans({ langd, r0: radie * 0.9, r1: radie * 0.15, farg: HET, styrka: 1, runt: 16, delar: 16 });
  [spar, sken, klot].forEach((m, i) => { m.renderOrder = 5 + i; g.add(m); });
  g.flytta = (punkt, bak, styrka) => {
    g.visible = styrka > 0.01; g.position.copy(punkt); spar.quaternion.setFromUnitVectors(NER, bak);
    klot.material.uniforms.a.value = sken.material.uniforms.a.value = spar.material.uniforms.a.value = styrka;
  };
  return g;
}

/** En smal visare av trä i en ojämn sten, hojd skissenheter hög och rakt uppåt längs +y. */
export function visare3d(hojd) {
  const g = new THREE.Group();
  bit(g, sten(2.3, { skala: [1, 0.5, 0.9], fro: 4 }), STEN, 0, 0.1, 0); bit(g, new THREE.CylinderGeometry(0.16, 0.4, hojd, 12), TRA, 0, hojd / 2, 0, true);
  g.traverse(o => { if (o.isMesh) o.renderOrder = 16; });
  g.tona = syns => tona(g, syns);
  return g;
}
/** En brunn murad av ojämna stenar, sedd snett uppifrån. lys(v) tänder vattnet i botten, när solen står rakt över den. */
export function brunn3d() {
  const g = new THREE.Group(), lutad = new THREE.Group(); lutad.rotation.x = 0.75; g.add(lutad);
  const botten = bit(lutad, new THREE.CylinderGeometry(2.25, 2.25, 2.4, 28, 1, true), 0x5b4f3d, 0, 1.2, 0, true); botten.material.side = THREE.DoubleSide;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) {
    const v = (i + (r % 2) / 2) * Math.PI * 2 / 15, m = bit(lutad, sten(0.66, { skala: [1, 0.62, 0.8], fro: r * 15 + i, detalj: 3 }), new THREE.Color(STEN).multiplyScalar(0.8 + 0.35 * tal(r, i, 5)), Math.cos(v) * 2.65, 0.35 + r * 0.68, Math.sin(v) * 2.65); m.rotation.y = -v + Math.PI / 2;
  }
  const vatten = new THREE.Mesh(new THREE.CircleGeometry(2.15, 32), new THREE.MeshBasicMaterial({ transparent: true })); vatten.position.y = 1.7; vatten.rotation.x = -Math.PI / 2; lutad.add(vatten);
  g.traverse(o => { if (o.isMesh) o.renderOrder = 16; });
  const skugga = new THREE.Color(0x1d2c38), ljus = new THREE.Color(0xf3d08a);
  g.tona = syns => tona(g, syns); g.lys = v => vatten.material.color.copy(skugga).lerp(ljus, v);
  g.lys(0);
  return g;
}

/** En komet så som den syns på natthimlen: ett ljust huvud med en bred, böjd stoftsvans och en smal, rak gassvans. Gas och stoft döljer kärnan. */
const kometPaHimlen = (fig, lut, boj) => {
  natthimmel(fig, 0, 0.66, 0.85, 1);
  const k = new THREE.Group(); k.position.set(0.22, 0.2, 0); k.rotation.z = Math.PI + lut; fig.add(k);
  k.add(svans({ langd: 1.15, r0: 0.05, r1: 0.05, farg: GAS, styrka: 2.4 }), svans({ langd: 1.05, r0: 0.07, r1: 0.2, boj, farg: STOFT, styrka: 2.2 }));
  for (const [r, a] of [[0.2, 'pow(mot, 2.4) * 0.8'], [0.085, 'min(1.0, pow(mot, 0.7) * 1.5)']]) k.add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mjukYta(new THREE.Color(0xfff6df), {}, a)));
  k.children.forEach((d, i) => { d.renderOrder = 5 + i; });
};

/** Formerna i provläget ?prova=figurer. Det som hör till himlen har ingen fot: det syns i luften ovanför platsen. */
export function himmel() {
  return {
    'eclipse-instruments'(fig) { INSTRUMENT['eclipse-instruments'](fig); },
    'eclipse-telescope'(fig) { INSTRUMENT['eclipse-telescope'](fig); },
    // Leoniderna 1833: eldklot med spår som alla kommer från en och samma punkt på natthimlen
    'falling-stars'(fig) {
      natthimmel(fig, 0, 0.66, 0.95, 0.95);
      const mitt = new THREE.Vector3(0, 1.02, 0);
      for (const [x, y, r] of [[-0.55, 0.62, 0.042], [-0.3, 0.24, 0.05], [0.1, 0.14, 0.055], [0.5, 0.42, 0.046], [0.42, 0.95, 0.032], [-0.42, 1.12, 0.03], [0.2, 0.55, 0.026], [-0.14, 0.62, 0.026]]) {
        const d = stjarna3d({ radie: r, langd: 0.75 * Math.hypot(x, y - mitt.y) }), p = new THREE.Vector3(x, y, 0); d.flytta(p, mitt.clone().sub(p).normalize(), 1); fig.add(d);
      }
    },
    // Eratosthenes: ett solur med en skål i sten och en visare, som Kleomedes beskriver det. Visarens spets är i höjd med skålens kant
    'bowl-sundial'(fig) {
      markskugga(fig, 0.7, 0.55);
      const block = new THREE.BoxGeometry(0.84, 0.44, 0.74, 44, 10, 40), p = block.attributes.position, ton = []; // huggen sten med ojämna ytor och nötta hörn, och skålen huggen direkt i ovansidan
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.05 * (brus(x * 6, y * 6 + 5, z * 6) - 0.5) + 0.018 * (brus(x * 21, y * 21, z * 21 + 3) - 0.5), k = 1 - 0.1 * Math.max(0, Math.hypot(x / 0.42, z / 0.37) - 1);
        const djup = y > 0.219 ? Math.sqrt(Math.max(0, 0.095 - x * x - z * z)) * 0.95 : 0;
        p.setXYZ(i, x * k * (1 + n), y - djup + (djup ? n * 0.3 : n), z * k * (1 + n));
        const v = (0.72 + 0.5 * brus(x * 9 + 2, y * 9, z * 9)) * (1 - 0.9 * djup) * (0.86 + 0.14 * Math.min(1, (y + 0.22) / 0.2)); ton.push(v, v, v * 0.97);
      }
      block.setAttribute('color', new THREE.Float32BufferAttribute(ton, 3)); block.computeVertexNormals(); bit(fig, block, 0xb3a486, 0, 0.22, 0).material.vertexColors = true;
      bit(fig, new THREE.CylinderGeometry(0.008, 0.016, 0.31, 10), 0x4a4136, 0, 0.29, 0, true);
    },
    // Halleys komet 1066 och Tebbutts komet 1861
    'hairy-star'(fig) { kometPaHimlen(fig, 0.6, -0.28); },
    'two-tailed-comet'(fig) { kometPaHimlen(fig, 0.42, -0.38); },
    // Meteoren över Tjeljabinsk: en het sten med eld bakom sig, just när den bryts sönder
    'meteor-fireball'(fig) {
      const m = meteor3d({ radie: 0.15, langd: 1.15, bitar: 9 }); fig.add(m);
      m.dela(0.3); m.flytta(new THREE.Vector3(-0.2, 0.28, 0), new THREE.Vector3(0.6, 0.8, 0).normalize(), 1, 0.5);
    },
    // Tunguska: kala stockar i strålform på marken, med stammar som står kvar i mitten
    'felled-forest'(fig) {
      markskugga(fig, 0.72, 0.6);
      const stock = (fot, till, r, ton) => {
        const d = till.clone().sub(fot), l = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.3, r, l, 7).translate(0, l / 2, 0), matt(new THREE.Color(0x8f8067).multiplyScalar(ton), 0x1c1710));
        m.position.copy(fot); m.quaternion.setFromUnitVectors(UPP, d.normalize()); fig.add(m);
        for (let i = 0; i < 5; i++) { // avbrutna grenar
          const g = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.08, r * 0.2, r * 3.4, 5).translate(0, r * 1.7, 0), m.material); g.position.y = l * (0.4 + i * 0.11); g.rotation.set(0.9, i * 2.4, 0, 'YXZ'); m.add(g);
        }
      };
      for (let i = 0; i < 34; i++) {
        const v = i * 2.39996 + (tal(i, 1, 1) - 0.5) * 0.3, r0 = 0.17 + 0.3 * Math.sqrt(i / 34), l = 0.24 + 0.14 * tal(i, 2, 1), c = Math.cos(v), s = Math.sin(v), snett = (tal(i, 3, 1) - 0.5) * 0.12;
        stock(new THREE.Vector3(c * r0, 0.025, s * r0), new THREE.Vector3(c * (r0 + l) - s * snett, 0.03 + 0.05 * tal(i, 4, 1), s * (r0 + l) + c * snett), 0.02, 0.75 + 0.5 * tal(i, 5, 1));
      }
      [[0, 0], [-0.1, 0.07], [0.11, 0.04], [0.03, -0.11], [-0.07, -0.08]].forEach(([x, z], i) => stock(new THREE.Vector3(x, 0, z), new THREE.Vector3(x * 1.2 + 0.02, 0.5 + 0.18 * tal(i, 6, 1), z * 1.2), 0.022, 0.8 + 0.1 * i));
    },
  };
}
