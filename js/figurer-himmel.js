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
