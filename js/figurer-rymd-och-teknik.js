// 3D-figurer för animationerna om rymd och teknik (#4904): Goddards raket, rymdfärjan, radiostationen i Poldhu, drakantennen och satelliter i bana.
// Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0 och bredden ungefär 1. Formerna är förenklade illustrationer, inga rekonstruktioner.
// Används på två sätt: rymdOchTeknik ger provläget 3D-figurer (?prova=figurer) sina stilla former, och figur() ger scenerna i js/animationer/
// en figur som går att tona och ställa på klotet. Scenerna hämtar bara den här filen, inte hela provläget.
import { THREE } from './globe.js';

// Dämpade materialfärger, inga rena kulörer: målad plåt, aluminium, stål, isolerskum, solceller, duk och trä
const VITT = 0xe4e2dc, PLAT = 0xc3c8cc, STAL = 0x8f969b, MORKT = 0x2b2c2e, SKUM = 0xa8653a, SOLCELL = 0x2c3647, RODBRUN = 0x6b4034, DUK = 0xd8cdb2, TRA = 0x5f4a36, STEN = 0x8c867c, SKIFFER = 0x55575a;
const UPP = new THREE.Vector3(0, 1, 0);

/** En del utan ritad kontur: jämna ytor får sin form av ljuset. blank ger metallen en matt högdager. */
function del(fig, geo, farg, x = 0, y = 0, z = 0, blank = 0) {
  const mesh = new THREE.Mesh(geo, blank ? new THREE.MeshPhongMaterial({ color: farg, emissive: 0x14120e, specular: new THREE.Color(blank, blank, blank), shininess: 40 }) : new THREE.MeshLambertMaterial({ color: farg, emissive: 0x14120e }));
  mesh.position.set(x, y, z);
  fig.add(mesh);
  return mesh;
}
const lada = (b, h, d) => new THREE.BoxGeometry(b, h, d);
const stolpe = (rTopp, rBas, h, n = 28) => new THREE.CylinderGeometry(rTopp, rBas, h, n);
/** En svarvad form ur en profil [radie, höjd], nerifrån och upp. */
const svarv = (profil, n = 32) => new THREE.LatheGeometry(profil.map(p => new THREE.Vector2(...p)), n);
/** En spetsbåge ovanpå en cylinder: från radien r vid höjden y till spetsen h högre upp. */
const nos = (r, y, h, spets = 0) => Array.from({ length: 11 }, (_, i) => [spets + (r - spets) * Math.sqrt(1 - (i / 10) ** 2) ** 1.25, y + h * i / 10]);
/** Ett rör mellan två punkter, som kan smalna av. */
function ror(fig, a, b, r, farg, slut = r) {
  const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran), m = del(fig, stolpe(slut, r, d.length(), 8), farg);
  m.position.copy(fran).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UPP, d.normalize());
  return m;
}
/** Ett böjt rör genom punkterna. */
const bojt = (fig, punkter, r, farg) => del(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter.map(p => new THREE.Vector3(...p))), 24, r, 6), farg);
/** Tunna trådar och skarvar som linjer mellan punktpar. */
function linjer(fig, par, farg) {
  const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(par.map(p => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color: farg }));
  fig.add(l);
  return l;
}
/** En platt form i x-y-planet med tjocklek d. */
function platt(fig, punkter, d, farg, z = 0) {
  const s = new THREE.Shape(punkter.map(p => new THREE.Vector2(...p))), geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  return del(fig, geo, farg, 0, 0, z);
}

/** Månlandaren i meter, med fotplattorna i y = 0: åttkantigt landningssteg i folie, och ett kantigt uppstigningssteg i matt metall. Benen är infällda i dockat läge. */
function manlandare(g, ben = true) {
  const FOLIE = 0xa07c42, MATT = 0xa9a9a4;
  const steg = del(g, stolpe(2.1, 2.1, 1.65, 8), FOLIE, 0, 2.45, 0, 0.35); steg.rotation.y = Math.PI / 8; steg.material.flatShading = true;
  for (let i = 0; i < 4; i++) { const v = i * Math.PI / 2, m = del(g, lada(1.5, 1.3, 0.06), i % 2 ? 0x3b3833 : 0x8c6c3a, Math.sin(v) * 1.95, 2.45, Math.cos(v) * 1.95); m.rotation.y = v; }
  del(g, svarv([[0.75, 1.0], [0.45, 1.5], [0.25, 1.8]]), MORKT).material.side = THREE.DoubleSide;
  // Uppstigningssteget: en liggande cylinder som kabin, raka sidopartier, luckan överst
  const kabin = del(g, stolpe(1.17, 1.17, 2.2, 20), MATT, 0, 4.65, 0.5); kabin.rotation.x = Math.PI / 2;
  del(g, lada(2.0, 1.9, 1.5), 0x9c9b95, 0, 4.4, -0.7); del(g, lada(3.7, 1.15, 1.1), MATT, 0, 4.15, -0.45); del(g, lada(1.5, 1.35, 0.5), 0x8d8c86, 0, 4.5, -1.7);
  del(g, stolpe(0.42, 0.42, 0.6, 16), STAL, 0, 5.75, -0.2);
  for (const x of [-1, 1]) {
    platt(g, [[x * 0.25, 4.65], [x * 0.92, 5.05], [x * 0.85, 4.5]], 0.05, MORKT, 1.62); // fönstren
    for (const z of [-1.55, 0.75]) { del(g, lada(0.3, 0.3, 0.3), STAL, x * 1.85, 4.75, z); ror(g, [x * 1.2, 4.6, z], [x * 1.85, 4.75, z], 0.05, STAL); for (const d of [-0.32, 0.32]) del(g, stolpe(0.06, 0.13, 0.24, 10), MORKT, x * 1.85, 4.75 + d, z); } // styrmotorerna
  }
  del(g, lada(0.8, 0.8, 0.04), MORKT, 0, 3.95, 1.62);
  del(g, svarv([[0, 0], [0.3, 0.06], [0.36, 0.14]]), VITT, 1.2, 5.8, 0.4).material.side = THREE.DoubleSide; ror(g, [1.1, 5.2, 0.3], [1.2, 5.8, 0.4], 0.04, STAL);
  if (!ben) return;
  for (let i = 0; i < 4; i++) {
    const v = i * Math.PI / 2, p = (r, y, u = 0) => [Math.sin(v) * r + Math.cos(v) * u, y, Math.cos(v) * r - Math.sin(v) * u];
    ror(g, p(2.0, 3.2), p(4.2, 0.2), 0.11, FOLIE, 0.08);
    for (const u of [-1, 1]) { ror(g, p(1.9, 1.7, u * 0.9), p(3.35, 1.35), 0.06, STAL); ror(g, p(2.0, 3.1, u * 0.7), p(2.9, 1.95), 0.05, STAL); }
    del(g, svarv([[0, 0.06], [0.3, 0], [0.47, 0.1]], 20), STAL, ...p(4.2, 0.02)).material.side = THREE.DoubleSide;
  }
}
/** Kommando- och servicemodulen i meter, nosen uppåt: servicemodulens botten i y = 0. */
function csm(g) {
  del(g, svarv([[1.2, -2.7], [0.95, -1.6], [0.35, -0.2], [0.3, 0]]), 0x6d6c69).material.side = THREE.DoubleSide;
  del(g, svarv([[0, 0], [1.95, 0.02], [1.95, 4.5], [1.92, 4.55]]), PLAT, 0, 0, 0, 0.45);
  for (const [a, b] of [[0.25, 1.0], [3.7, 4.3]]) del(g, svarv([[1.965, a], [1.965, b]]), VITT); // de ljusa kylpanelerna
  linjer(g, Array.from({ length: 6 }, (_, i) => { const v = i * Math.PI / 3; return [[Math.sin(v) * 1.97, 0.05, Math.cos(v) * 1.97], [Math.sin(v) * 1.97, 4.45, Math.cos(v) * 1.97]]; }).flat(), 0x6f757a);
  del(g, svarv([[1.95, 4.6], [1.9, 4.8], [0.55, 7.4], [0.42, 7.75], [0, 7.8]]), 0xb9bcbd, 0, 0, 0, 0.6);
  for (let i = 0; i < 4; i++) { const v = i * Math.PI / 2 + 0.6; for (const d of [-0.35, 0.35]) del(g, stolpe(0.07, 0.15, 0.26, 10), MORKT, Math.sin(v) * 2.15, 3.2 + d, Math.cos(v) * 2.15); del(g, lada(0.3, 0.35, 0.3), STAL, Math.sin(v) * 2.08, 3.2, Math.cos(v) * 2.08); }
  ror(g, [1.7, 0.1, 0], [3.1, -0.9, 0], 0.06, STAL);
  for (const [x, z] of [[-0.42, 0], [0.42, 0], [0, -0.42], [0, 0.42]]) del(g, svarv([[0.05, 0], [0.3, 0.09], [0.38, 0.2]], 16), VITT, 3.1 + x, -0.9, z).material.side = THREE.DoubleSide; // riktantennen
}

/** Rymdfärjan på startplattan. tank: tankens färg, mellandel: ringen mellan tankens två kärl. */
function rymdfarja(fig, tank, mellandel) {
  const M = 0.0241; // figurens mått per meter
  const g = new THREE.Group(); g.scale.setScalar(M); fig.add(g);
  del(g, svarv([[0, 9], [2.8, 9.4], [4.2, 11], [4.2, 41], ...nos(4.2, 41, 15, 0.25), [0, 56.4]]), tank, 0, 0, -3.5);
  del(g, svarv([[4.24, 34.1], [4.24, 41]]), mellandel, 0, 0, -3.5);
  for (const x of [-6.35, 6.35]) {
    del(g, svarv([[2.4, 0], [1.9, 3], [1.85, 4], [1.85, 39], [1.1, 43.5], [0.35, 45.2], [0, 45.4]]), VITT, x, 0, -3.5);
    for (const y of [4.2, 13, 22, 31]) del(g, svarv([[1.88, y], [1.88, y + 0.35]]), STAL, x, 0, -3.5);
  }
  const o = new THREE.Group(); o.position.set(0, 5.5, 4.1); g.add(o); // färjan med nosen uppåt och buken mot tanken
  del(o, svarv([[2.4, 2], [2.75, 5], [2.75, 27.5], [2.6, 30], [2.1, 33.2], [1.4, 35.6], [0.6, 36.9], [0, 37.2]]), VITT, 0, 0, 0.2);
  del(o, svarv([[1.48, 35.45], [0.62, 36.95], [0, 37.3]]), 0x4c4a48, 0, 0, 0.2); // nosen av kolfiber
  const vinge = k => [[0, 2], [11.9 + k, 3], [11.9 + k, 7 + k], [5.6 + k, 13.6 + k], [2.6, 28 + k], [0, 28]];
  for (const x of [-1, 1]) {
    platt(o, vinge(0).map(([a, b]) => [a * x, b]), 0.7, VITT, -1.6);
    platt(o, vinge(0.35).map(([a, b]) => [a * x, b]), 0.35, MORKT, -2.1); // den svarta undersidan och framkanten
    del(o, svarv([[0.9, 1.5], [1.5, 3], [1.5, 6.5], [0.7, 9.5], [0, 10]]), VITT, x * 2.1, 0, 2.2); // motorgondolen
    del(o, stolpe(0.75, 1.2, 2.6), MORKT, x * 1.45, 0.9, -0.4);
    platt(o, [[x * 0.25, 31.3], [x * 1.9, 30.6], [x * 1.7, 32], [x * 0.25, 32.9]], 0.3, MORKT, 2.42).rotation.x = -0.02; // fönstren
  }
  del(o, stolpe(0.75, 1.2, 2.6), MORKT, 0, 0.9, 1.9);
  linjer(o, [[[0, 9, 2.97], [0, 27.4, 2.97]], ...[9, 18, 27.4].flatMap(y => [[[-1.7, y, 2.4], [0, y, 2.98]], [[0, y, 2.98], [1.7, y, 2.4]]])].flat(), STAL); // lastrummets dörrar
  const fena = new THREE.Group(); fena.position.z = 0; fena.rotation.y = -Math.PI / 2; o.add(fena);
  platt(fena, [[2.4, 3.2], [10.6, 0.2], [10.6, 3], [2.6, 12]], 0.55, VITT); platt(fena, [[2.6, 2.6], [10.62, -0.4], [10.62, 0.6], [2.6, 3.9]], 0.6, 0x9a9a97);
}

/** Figurerna till scenerna, utan sockel och stativ. */
const FRIA = {
  // Goddards raket 1926 efter NASA:s ritning och fotot från uppskjutningsdagen, med längden 1: motorn överst, tankarna underst under en skyddande kon,
  // och två raka rör emellan som böjer in mot motorn. Rören, tankarna och motorn är ritade grövre än de var, annars syns de inte på en mobil
  'goddard-rocket'(fig) {
    ror(fig, [0, 0, 0], [0, 0.09, 0], 0.006, STAL);
    del(fig, svarv([[0, 0.085], [0.017, 0.09], [0.017, 0.19], [0.009, 0.198], [0.009, 0.208], [0.025, 0.215], [0.025, 0.335], [0, 0.34]]), PLAT, 0, 0, 0, 0.5);
    del(fig, svarv([[0.032, 0.345], [0, 0.41]]), STAL, 0, 0, 0, 0.4).material.side = THREE.DoubleSide;
    for (const x of [-1, 1]) { ror(fig, [x * 0.02, 0.325, 0], [x * 0.056, 0.345, 0], 0.0055, STAL); ror(fig, [x * 0.056, 0.342, 0], [x * 0.056, 0.812, 0], 0.0055, STAL); ror(fig, [x * 0.056, 0.81, 0], [x * 0.018, 0.94, 0], 0.0055, STAL); }
    ror(fig, [-0.056, 0.81, 0], [0.056, 0.81, 0], 0.0045, STAL); ror(fig, [-0.03, 0.94, 0], [0.03, 0.94, 0], 0.007, STAL);
    del(fig, svarv([[0.019, 0.77], [0.008, 0.85], [0.016, 0.855], [0.016, 0.94], [0, 0.945]]), 0x4a4947, 0, 0, 0, 0.3).material.side = THREE.DoubleSide;
    ror(fig, [0, 0.94, 0], [0, 1, 0], 0.004, MORKT);
  },
  // Ställningen som raketen stod i: två bågar av metallrör med raka ben, bredare nertill, och ett tvärrör i höjd med tankarnas topp. Motorn sticker upp ovanför
  'goddard-frame'(fig) {
    const hylsa = [[0.25, 0], [0.25, 0.12], [0.177, 0.345], [0.09, 0.627]]; // halva bredden och höjden
    for (const z of [-1, 1]) {
      for (const x of [-1, 1]) for (let i = 1; i < hylsa.length; i++) { const [a, b] = [hylsa[i - 1], hylsa[i]]; ror(fig, [x * a[0], a[1], z * a[0] * 0.8], [x * b[0], b[1], z * b[0] * 0.8], 0.0085, STAL); }
      ror(fig, [-0.09, 0.627, z * 0.072], [0.09, 0.627, z * 0.072], 0.0085, STAL);
      ror(fig, [-0.177, 0.345, z * 0.1416], [0.177, 0.345, z * 0.1416], 0.007, STAL);
      ror(fig, [z * 0.177, 0.345, -0.1416], [z * 0.177, 0.345, 0.1416], 0.007, STAL);
    }
  },
  // Rymdfärjan på startplattan, i skala efter måtten: tanken 47 m hög och 8,4 m bred, startraketerna 45 m och 3,7 m, färjan 37 m lång och 24 m mellan vingspetsarna
  'shuttle-orange-tank'(fig) { rymdfarja(fig, SKUM, 0x96583a); },
  // STS-1: de två första färdernas tank var målad vit (#4906)
  'shuttle-stack'(fig) { rymdfarja(fig, VITT, 0xd2cfc6); },
  // Poldhu i december 1901: två master med en lina emellan, 48 meter höga och 60 meter isär som Marconi själv anger (Wikipedia säger 61 meter höga), och trådar i solfjäderform ner till stationshuset. De var omkring femtio; tretton är ritade, så att de går att se var för sig
  'fan-antenna'(fig) {
    const topp = 0.8;
    for (const x of [-0.5, 0.5]) {
      ror(fig, [x, 0, 0], [x, topp * 0.55, 0], 0.022, 0x3d3024, 0.017); ror(fig, [x, topp * 0.52, 0.012], [x, topp + 0.05, 0.012], 0.015, 0x3d3024, 0.009);
      linjer(fig, [0.55, 0.98].flatMap(h => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [[x, topp * h, 0], [x + a * 0.16, 0, b * 0.24]])), 0x4a4238);
    }
    const lina = u => [-0.5 + u, topp - 0.05 * Math.sin(Math.PI * u), 0.006]; // linan hänger lite mellan masterna
    bojt(fig, [0, 0.25, 0.5, 0.75, 1].map(lina), 0.005, MORKT);
    linjer(fig, Array.from({ length: 13 }, (_, i) => [lina(0.06 + 0.88 * i / 12), [-0.1 + 0.2 * i / 12, 0.16, 0.006]]).flat(), 0x5d625c);
    del(fig, lada(0.34, 0.1, 0.15), STEN, 0, 0.05, 0);
    const tak = platt(fig, [[-0.09, 0], [0.09, 0], [0, 0.065]], 0.37, SKIFFER); tak.rotation.y = Math.PI / 2; tak.position.y = 0.1;
    for (const x of [-0.12, 0.12]) del(fig, lada(0.024, 0.06, 0.03), STEN, x, 0.16, 0);
    for (const x of [-0.11, -0.04, 0.04, 0.11]) del(fig, lada(0.022, 0.035, 0.004), MORKT, x, 0.055, 0.076);
  },
  // Signal Hill: en drake som håller upp mottagarens antenntråd. Förenklad sexhörning, som Baden-Powells Levitor; proportionerna är inte belagda
  'kite-antenna'(fig) {
    const drake = new THREE.Group(); drake.position.set(0.26, 1.08, 0); drake.rotation.set(-0.5, 0.35, -0.22); drake.scale.setScalar(1.5); fig.add(drake);
    // Duken buktar bakåt mellan spröten
    const horn = [[-0.13, -0.25], [0.13, -0.25], [0.19, 0], [0.13, 0.25], [-0.13, 0.25], [-0.19, 0]], n = 6, punkter = [];
    const vid = (x, y) => [x, y, -0.05 * (1 - (x / 0.19) ** 2) * (1 - (y / 0.3) ** 2)];
    for (let h = 0; h < 6; h++) for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
      const a = horn[h], b = horn[(h + 1) % 6], q = (rr, kk) => vid((a[0] + (b[0] - a[0]) * kk) * rr, (a[1] + (b[1] - a[1]) * kk) * rr), f = [q(r / n, k / n), q((r + 1) / n, k / n), q((r + 1) / n, (k + 1) / n), q(r / n, (k + 1) / n)];
      punkter.push(...f[0], ...f[1], ...f[2], ...f[0], ...f[2], ...f[3]);
    }
    const duk = new THREE.BufferGeometry(); duk.setAttribute('position', new THREE.Float32BufferAttribute(punkter, 3)); duk.computeVertexNormals();
    del(drake, duk, DUK).material.side = THREE.DoubleSide;
    for (const [a, b] of [[[0, -0.27, 0], [0, 0.27, 0]], [[-0.2, 0, 0], [0.2, 0, 0]]]) ror(drake, a, b, 0.0055, TRA);
    linjer(drake, horn.flatMap((h, i) => [[...h, 0], [...horn[(i + 1) % 6], 0]]), TRA);
    bojt(fig, [[0, 0, 0], [0.03, 0.3, 0], [0.1, 0.65, 0], [0.24, 1.0, 0.05]], 0.007, 0x7a5a34);
  },
  // Saturn V i skala: 111 meter hög, 10 meter bred i de två nedre stegen och 6,6 i det tredje. Farkosten sitter i den smala toppen
  rocket(fig) {
    const g = new THREE.Group(); g.scale.setScalar(0.0133); fig.add(g);
    del(g, svarv([[5.05, 0], [5.05, 66.5], [3.3, 72.5], [3.3, 85.5], [1.95, 94], [1.95, 101.5], [0.5, 104.8]]), VITT);
    for (const [r, a, b] of [[5.1, 2, 9.5], [5.1, 24, 29], [5.1, 40.5, 44], [5.1, 62.5, 66.3], [3.35, 82.8, 85.2]]) del(g, svarv([[r, a], [r, b]]), MORKT);
    for (const y of [18, 34, 48, 56, 78]) del(g, svarv([[y > 70 ? 3.34 : 5.08, y], [y > 70 ? 3.34 : 5.08, y + 0.35]]), STAL); // skarvar
    del(g, svarv([[1.99, 95], [1.99, 100.5]]), PLAT, 0, 0, 0, 0.4);
    ror(g, [0, 104.5, 0], [0, 107, 0], 0.28, STAL); ror(g, [0, 107, 0], [0, 111, 0], 0.36, VITT, 0.12);
    for (let i = 0; i < 4; i++) {
      const v = i * Math.PI / 2 + Math.PI / 4, f = new THREE.Group(); f.rotation.y = v; g.add(f);
      platt(f, [[4.6, 0.5], [8.6, -0.6], [8.6, 1.6], [5, 7.5]], 0.5, 0x8f9090);
      del(g, svarv([[1.8, -4.6], [1.3, -2.4], [0.6, 0.2]], 20), 0x55524e, Math.sin(v) * 3.1, 0, Math.cos(v) * 3.1).material.side = THREE.DoubleSide;
    }
    del(g, svarv([[1.8, -4.6], [1.3, -2.4], [0.6, 0.2]], 20), 0x55524e).material.side = THREE.DoubleSide;
    g.position.y = 0.06;
  },
  // I banan runt jorden: raketens tredje steg med farkosten framåt (+x). Månlandaren ligger inne i den koniska delen
  'apollo-parking'(fig) {
    const g = new THREE.Group(); g.rotation.z = -Math.PI / 2; g.scale.setScalar(0.033); g.position.x = -0.55; fig.add(g);
    del(g, svarv([[1, -2.6], [0.75, -1.2], [0.3, 0.2]]), 0x55524e).material.side = THREE.DoubleSide;
    del(g, svarv([[0, 0], [2.6, 0.4], [3.3, 1.6], [3.3, 14.5], [1.98, 23]]), VITT);
    for (const [a, b] of [[1.8, 3.4], [11.6, 14.4]]) del(g, svarv([[3.34, a], [3.34, b]]), MORKT);
    const c = new THREE.Group(); c.position.y = 23; g.add(c);
    del(c, svarv([[1.95, 0], [1.95, 4.55]]), PLAT, 0, 0, 0, 0.45);
    del(c, svarv([[1.95, 4.6], [1.9, 4.8], [0.55, 7.4], [0.42, 7.75], [0, 7.8]]), 0xb9bcbd, 0, 0, 0, 0.6);
  },
  // På väg till månen: månlandaren är dockad framtill (+x), med taket mot kommandomodulen
  'apollo-craft'(fig) {
    FRIA['apollo-csm'](fig);
    const l = new THREE.Group(); l.position.y = 7.6 + 6; l.rotation.x = Math.PI; fig.children[0].add(l);
    manlandare(l, false);
  },
  // Kvar i banan runt månen: kommando- och servicemodulen utan månlandare
  'apollo-csm'(fig) {
    const g = new THREE.Group(); g.rotation.z = -Math.PI / 2; g.scale.setScalar(0.07); g.position.x = -0.38; fig.add(g);
    csm(g);
  },
  // Månlandaren på väg ner och på marken, ungefär 1,7 gånger så stor som i dockat läge
  'lunar-module'(fig) {
    const g = new THREE.Group(); g.scale.setScalar(0.12); g.rotation.y = Math.PI / 5; fig.add(g);
    manlandare(g);
  },
  // Spannmålsfartyg från sen antik tid, med stäven åt +x: rundat, slätt skrov med högt akterskepp, råsegel, ett litet försegel och två styråror. Hur riggen såg ut på 500-talet är osäkert
  'grain-ship'(fig) {
    const L = 0.6, NU = 36, NV = 14, vid = u => 0.17 * (1 - Math.abs(u) ** 2.6) ** 0.75, kol = u => 0.16 * Math.abs(u) ** 5, reling = u => 0.2 + (u < 0 ? 0.2 : 0.13) * Math.abs(u) ** 2.2;
    const p = (u, v) => { const a = v * Math.PI / 2, b = 1 - Math.cos(a); return [u * L * (1 - 0.1 * (1 - b)), kol(u) + (reling(u) - kol(u)) * b ** 0.85, Math.sign(v) * vid(u) * Math.abs(Math.sin(a)) ** 0.8]; };
    const nat = (f, nu, nv, farg) => { // ett nät av punkter blir en jämn yta
      const g = new THREE.BufferGeometry(), pos = [], index = [];
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...f(i / nu, j / nv));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; index.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals();
      const m = del(fig, g, farg); m.material.side = THREE.DoubleSide; return m;
    };
    nat((a, b) => p(a * 2 - 1, b * 2 - 1), NU, NV, TRA);
    nat((a, b) => { const u = (a * 2 - 1) * 0.94; return [u * L, reling(u) - 0.035, (b * 2 - 1) * vid(u) * 0.95]; }, NU, 2, 0x7d654a); // däcket
    for (const v of [0.45, 0.6, 0.75, 0.88]) for (const s of [-1, 1]) linjer(fig, Array.from({ length: NU }, (_, i) => [i, i + 1].map(k => { const q = p(k / NU * 1.96 - 0.98, v * s); q[2] *= 1.012; return q; })).flat(), 0x3f3226); // bordläggningen
    for (const s of [-1, 1]) bojt(fig, Array.from({ length: 9 }, (_, i) => p(i / 4 * 0.98 - 0.98, s)), 0.008, 0x46382a); // relingen
    bojt(fig, [[-0.56, 0.2, 0], [-0.62, 0.42, 0], [-0.64, 0.52, 0], [-0.59, 0.58, 0]], 0.012, 0x46382a); // den uppsvängda akterstäven
    bojt(fig, [[0.54, 0.18, 0], [0.61, 0.33, 0], [0.62, 0.38, 0]], 0.012, 0x46382a);
    del(fig, lada(0.15, 0.075, 0.15), 0x6d573f, -0.36, 0.28, 0); del(fig, lada(0.17, 0.012, 0.17), 0x54432f, -0.36, 0.323, 0);
    ror(fig, [0.03, 0.12, 0], [0.03, 1.06, 0], 0.013, 0x46382a, 0.007); ror(fig, [0.42, 0.24, 0], [0.66, 0.62, 0], 0.009, 0x46382a, 0.005);
    const vrid = 0.6, rikt = [Math.sin(vrid), Math.cos(vrid)]; // rårna är vridna så att seglen syns från sidan
    const segel = (x, topp, b, h, buk) => {
      const q = (a, c) => { const t = a * 2 - 1, bukt = buk * (1 - t * t) * Math.sin(Math.PI * Math.min(1, c * 0.85 + 0.12)), l = t * b / 2 * (1 - 0.06 * c); return [x + l * rikt[0] + bukt * rikt[1], topp - h * c + 0.03 * h * t * t * c, l * rikt[1] - bukt * rikt[0]]; };
      nat(q, 16, 10, DUK);
      ror(fig, [x - b * 0.54 * rikt[0], topp, -b * 0.54 * rikt[1]], [x + b * 0.54 * rikt[0], topp, b * 0.54 * rikt[1]], 0.008, 0x46382a, 0.006);
      linjer(fig, [0.2, 0.4, 0.6, 0.8].flatMap(a => Array.from({ length: 10 }, (_, i) => [q(a, i / 10), q(a, (i + 1) / 10)]).flat()), 0xa8997b); // skotlinorna i duken
      return q;
    };
    const q = segel(0.05, 0.94, 0.66, 0.52, 0.12); segel(0.63, 0.6, 0.24, 0.19, 0.04);
    linjer(fig, [[0.03, 1.04, 0], [0.6, 0.34, 0], [0.03, 1.04, 0], [-0.55, 0.36, 0], ...[-1, 1].flatMap(s => [[0.03, 1.0, 0], [-0.08, 0.2, s * 0.165], [0.03, 1.0, 0], [0.08, 0.2, s * 0.165]]), q(0, 1), [-0.3, 0.24, -0.14], q(1, 1), [-0.2, 0.22, 0.16]], 0x4a3d2e); // stagen och skoten
    for (const z of [-1, 1]) { ror(fig, [-0.42, 0.34, z * 0.13], [-0.56, 0.02, z * 0.2], 0.009, 0x46382a); const blad = del(fig, lada(0.05, 0.16, 0.01), 0x54432f, -0.545, 0.05, z * 0.195); blad.rotation.set(-z * 0.2, 0, -0.41); }
  },
  // Papperet: karet med massa, formen som just har lyfts med ett vått ark på, och en trave färdiga ark. En allmän bild av handgjort papper, ingen avbildning från år 105
  'paper-sheets'(fig) {
    const KAR = 0x6f563c, KANT = 0x54402c, MASSA = 0xcfc6ad, ARK = 0xe3dac2;
    for (const s of [-1, 1]) { del(fig, lada(0.72, 0.3, 0.035), KAR, -0.14, 0.17, s * 0.23); del(fig, lada(0.035, 0.3, 0.46), KAR, -0.14 + s * 0.345, 0.17, 0); }
    for (const s of [-1, 1]) { del(fig, lada(0.77, 0.03, 0.055), KANT, -0.14, 0.33, s * 0.23); del(fig, lada(0.055, 0.03, 0.5), KANT, -0.14 + s * 0.345, 0.33, 0); for (const y of [0.1, 0.2]) linjer(fig, [[-0.5, y, s * 0.249], [0.22, y, s * 0.249]], KANT); }
    for (const x of [-0.44, 0.16]) for (const z of [-0.19, 0.19]) del(fig, lada(0.05, 0.06, 0.05), KANT, x, 0.03, z);
    del(fig, lada(0.66, 0.01, 0.43), MASSA, -0.14, 0.285, 0);
    const form = new THREE.Group(); form.position.set(-0.14, 0.62, 0.02); form.rotation.set(0.62, 0, 0.1); fig.add(form); // formen lutar, så att vattnet rinner av
    for (const s of [-1, 1]) { del(form, lada(0.6, 0.028, 0.028), KANT, 0, 0, s * 0.2); del(form, lada(0.028, 0.028, 0.42), KANT, s * 0.3, 0, 0); }
    del(form, lada(0.575, 0.008, 0.375), 0xa8925f, 0, -0.002, 0); del(form, lada(0.52, 0.007, 0.32), ARK, 0, 0.008, 0);
    linjer(form, Array.from({ length: 27 }, (_, i) => [[-0.26 + i * 0.02, 0.0125, -0.16], [-0.26 + i * 0.02, 0.0125, 0.16]]).flat(), 0xcdc2a4); // spåren efter bambuspjälorna
    for (const s of [-1, 1]) ror(fig, [-0.14 + s * 0.33, 0.33, -0.23], [-0.14 + s * 0.3, 0.74, -0.15], 0.012, KANT); // stöden som håller formen
    for (let i = 0; i < 16; i++) { const m = del(fig, lada(0.3, 0.009, 0.22), i % 3 ? ARK : 0xd3c8ac, 0.48 + Math.sin(i * 5) * 0.006, 0.075 + i * 0.0105, 0.05 + Math.cos(i * 7) * 0.006); m.rotation.y = Math.sin(i * 3) * 0.035; }
    del(fig, lada(0.36, 0.03, 0.28), KAR, 0.48, 0.055, 0.05); for (const x of [0.34, 0.62]) del(fig, lada(0.04, 0.04, 0.26), KANT, x, 0.02, 0.05);
  },
  // Satelliterna i bana flyger åt +x och har mitten i nollpunkten. Namnen är desamma som händelsernas stilla figurer i provläget.
  // Sputnik 1: ett blankt klot, 58 cm brett, med fyra spröt som är 2,4 och 2,9 meter långa
  satellite(fig) {
    del(fig, new THREE.SphereGeometry(0.13, 36, 24), PLAT, 0.4, 0, 0, 0.9);
    const skarv = del(fig, new THREE.TorusGeometry(0.1305, 0.0035, 6, 40), STAL, 0.4, 0, 0); skarv.rotation.y = Math.PI / 2;
    for (const y of [-1, 1]) for (const z of [-1, 1]) {
      const l = y > 0 ? 1.29 : 1.07, v = 0.6, rikt = [-Math.cos(v), y * Math.sin(v) * Math.SQRT1_2, z * Math.sin(v) * Math.SQRT1_2], p = t => [0.4 + rikt[0] * t, rikt[1] * t, rikt[2] * t];
      ror(fig, p(0.12), p(0.19), 0.016, STAL, 0.009); ror(fig, p(0.18), p(0.13 + l), 0.011, PLAT, 0.006);
    }
  },
  // Explorer 1: två meter lång och 15 cm bred. Den tomma raketmotorn sitter kvar baktill, instrumenten framtill, och fyra tunna spröt slänger ut från mitten
  'pencil-satellite'(fig) {
    const g = new THREE.Group(); g.rotation.z = -Math.PI / 2; fig.add(g);
    del(g, svarv([[0.045, -0.66], [0.02, -0.6], [0.02, -0.585], [0.042, -0.57], [0.047, -0.56], [0.047, -0.02]]), VITT).material.side = THREE.DoubleSide;
    for (const [a, b] of [[-0.5, -0.475], [-0.02, 0.05], [0.28, 0.31]]) del(g, svarv([[0.049, a], [0.049, b]]), RODBRUN);
    del(g, svarv([[0.047, 0.05], [0.047, 0.4], ...nos(0.047, 0.4, 0.2, 0.008), [0, 0.602]]), STAL, 0, 0, 0, 0.5);
    for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4, m = del(g, lada(0.012, 0.23, 0.004), VITT, Math.sin(v) * 0.0465, 0.165, Math.cos(v) * 0.0465); m.rotation.y = v; } // vita ränder
    for (const [x, z] of [[1, 0.2], [-1, -0.2], [0.2, -1], [-0.2, 1]]) bojt(g, [[x * 0.045, 0.02, z * 0.045], [x * 0.2, 0.03, z * 0.2], [x * 0.34, -0.03, z * 0.34], [x * 0.43, -0.13, z * 0.43]], 0.005, PLAT);
  },
  // Early Bird: en trumma, 76 x 61 cm, klädd med mörka solceller i rutnät, och en smal antennmast
  'drum-comsat'(fig) {
    const r = 0.36, h = 0.56, y0 = -0.38;
    del(fig, stolpe(r, r, h, 40), SOLCELL, 0, y0 + h / 2, 0, 0.35);
    const rut = [], v = i => i / 40 * Math.PI * 2, p = (i, y) => [Math.sin(v(i)) * r * 1.004, y, Math.cos(v(i)) * r * 1.004];
    for (let i = 0; i < 40; i++) { rut.push(p(i, y0), p(i, y0 + h)); for (let k = 1; k < 9; k++) rut.push(p(i, y0 + h * k / 9), p(i + 1, y0 + h * k / 9)); }
    linjer(fig, rut, 0x46536a);
    for (const y of [y0, y0 + h]) del(fig, svarv([[r * 1.012, y - 0.012], [r * 1.012, y + 0.012]], 40), STAL);
    del(fig, svarv([[r, y0 + h], [0.2, y0 + h + 0.02], [0.1, y0 + h + 0.05], [0.035, y0 + h + 0.07]]), STAL, 0, 0, 0, 0.4).material.side = THREE.DoubleSide;
    ror(fig, [0, y0 + h + 0.05, 0], [0, 0.56, 0], 0.03, VITT, 0.022);
  },
};

/** Provlägets stilla former (händelsens fält figure). De står direkt på marken, utan sockel. */
export function rymdOchTeknik() {
  return {
    'goddard-rocket'(fig) {
      const g = new THREE.Group(); g.scale.setScalar(1.2); fig.add(g);
      FRIA['goddard-frame'](g); FRIA['goddard-rocket'](g);
    },
    'shuttle-orange-tank': FRIA['shuttle-orange-tank'],
    'shuttle-stack': FRIA['shuttle-stack'],
    'fan-antenna': FRIA['fan-antenna'],
    'paper-sheets': FRIA['paper-sheets'],
    'grain-ship': FRIA['grain-ship'],
  };
}

/** Finns det en figur till scenerna med det namnet? */
export const harFigur = namn => Object.hasOwn(FRIA, namn ?? '');

/**
 * En figur till en scen i js/animationer/. tona(0-1) tonar hela figuren. ordning är renderOrder: figuren ritas ovanpå skissens genomskinliga ytor,
 * men döljs som vanligt av klotet. bygg: en form ur en annan figurfil.
 */
export function figur(namn, { ordning = 8, bygg = FRIA[namn] } = {}) {
  const fig = new THREE.Group(), material = [];
  bygg(fig);
  fig.traverse(o => { if (!o.material) return; o.renderOrder = ordning; o.material.transparent = true; material.push(o.material); });
  fig.tona = a => { fig.visible = a > 0.01; for (const m of material) m.opacity = a; };
  return fig;
}

/** Ställer figuren på klotet i punkten, med toppen snett uppåt i bilden så att den ses från sidan. uppat: bildens uppåt i klotets koordinater. */
export function stall(fig, punkt, uppat, storlek, vrid = 0.4) {
  const ut = punkt.clone().normalize(), upp = ut.clone().multiplyScalar(0.45).addScaledVector(uppat, 0.9).normalize();
  const fram = ut.addScaledVector(upp, -ut.dot(upp)).normalize();
  fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram));
  fig.rotateY(vrid);
  fig.position.copy(punkt); fig.scale.setScalar(storlek);
}
