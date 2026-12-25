// 3D-figurer för animationerna om rymd och teknik (#4904): Goddards raket, rymdfärjan, radiostationen i Poldhu, drakantennen och satelliter i bana.
// Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0 och bredden ungefär 1. Formerna är förenklade illustrationer, inga rekonstruktioner.
// Används på två sätt: rymdOchTeknik ger provläget 3D-figurer (?prova=figurer) sina stilla former, och figur() ger scenerna i js/animationer/
// en figur som går att tona och ställa på klotet. Scenerna hämtar bara den här filen, inte hela provläget.
import { THREE } from './globe.js';

// Dämpade materialfärger, inga rena kulörer: målad plåt, aluminium, stål, isolerskum, solceller, duk och trä
const VITT = 0xe4e2dc, PLAT = 0xc3c8cc, STAL = 0x8f969b, MORKT = 0x2b2c2e, SKUM = 0xa8653a, MASSING = 0x9a7f4a, SOLCELL = 0x2c3647, RODBRUN = 0x6b4034, DUK = 0xd8cdb2, TRA = 0x5f4a36, STEN = 0x8c867c, SKIFFER = 0x55575a;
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

/** Figurerna till scenerna, utan sockel och stativ. */
const FRIA = {
  // Goddards raket 1926: motorn med sitt långa munstycke överst, de smala tankarna underst med en skyddande kon över, och två tunna rör som bär alltihop
  'goddard-rocket'(fig) {
    del(fig, svarv([[0, 0.02], [0.034, 0.03], [0.036, 0.045], [0.036, 0.2], [0.03, 0.215], [0.03, 0.235], [0.036, 0.25], [0.036, 0.36], [0.028, 0.375]]), PLAT, 0, 0, 0, 0.5);
    del(fig, svarv([[0.075, 0.37], [0.012, 0.44], [0, 0.445]]), STAL, 0, 0, 0, 0.4).material.side = THREE.DoubleSide;
    for (const x of [-1, 1]) bojt(fig, [[x * 0.036, 0.05, 0], [x * 0.08, 0.2, 0], [x * 0.088, 0.5, 0], [x * 0.08, 0.82, 0], [x * 0.02, 0.95, 0]], 0.0075, STAL);
    for (const y of [0.33, 0.7]) ror(fig, [-0.085, y, 0], [0.085, y, 0], 0.005, STAL);
    del(fig, svarv([[0.034, 0.66], [0.014, 0.8], [0.03, 0.83], [0.032, 0.92], [0.02, 0.945], [0.008, 0.97], [0.008, 1], [0, 1]]), MASSING, 0, 0, 0, 0.4).material.side = THREE.DoubleSide;
  },
  // Ställningen som raketen stod i: en smal pyramid av tunna metallrör
  'goddard-frame'(fig) {
    const horn = [[-1, -1], [1, -1], [1, 1], [-1, 1]], vid = y => 0.3 - 0.2 * y / 1.12;
    for (const [i, [x, z]] of horn.entries()) {
      const [nx, nz] = horn[(i + 1) % 4], p = (sx, sz, y) => [sx * vid(y), y, sz * vid(y)];
      ror(fig, p(x, z, 0), p(x, z, 1.12), 0.009, STAL);
      for (const y of [0.42, 0.8, 1.12]) ror(fig, p(x, z, y), p(nx, nz, y), 0.006, STAL);
    }
  },
  // Rymdfärjan på startplattan, i skala efter måtten: tanken 47 m hög och 8,4 m bred, startraketerna 45 m och 3,7 m, färjan 37 m lång och 24 m mellan vingspetsarna
  'shuttle-orange-tank'(fig) {
    const M = 0.0241; // figurens mått per meter
    const g = new THREE.Group(); g.scale.setScalar(M); fig.add(g);
    del(g, svarv([[0, 9], [2.8, 9.4], [4.2, 11], [4.2, 41], ...nos(4.2, 41, 15, 0.25), [0, 56.4]]), SKUM, 0, 0, -3.5);
    del(g, svarv([[4.24, 38.5], [4.24, 41]]), 0x96583a, 0, 0, -3.5);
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
  },
  // Poldhu i december 1901: två 61 meter höga master med en lina emellan, och trådar i solfjäderform ner till stationshuset. De var femtio; varannan är ritad, så att de går att se var för sig
  'fan-antenna'(fig) {
    const topp = 1.05;
    for (const x of [-0.5, 0.5]) {
      ror(fig, [x, 0, 0], [x, topp * 0.55, 0], 0.017, TRA, 0.013); ror(fig, [x, topp * 0.52, 0.012], [x, topp + 0.05, 0.012], 0.011, TRA, 0.006);
      linjer(fig, [0.55, 0.98].flatMap(h => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [[x, topp * h, 0], [x + a * 0.16, 0, b * 0.24]])), 0x4a4238);
    }
    const lina = u => [-0.5 + u, topp - 0.05 * Math.sin(Math.PI * u), 0.006]; // linan hänger lite mellan masterna
    bojt(fig, [0, 0.25, 0.5, 0.75, 1].map(lina), 0.005, MORKT);
    linjer(fig, Array.from({ length: 25 }, (_, i) => [lina(0.06 + 0.88 * i / 24), [-0.1 + 0.2 * i / 24, 0.16, 0.006]]).flat(), 0x6b5a45);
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
  // Satelliterna i bana flyger åt +x och har mitten i nollpunkten. Namnen är desamma som händelsernas stilla figurer i provläget.
  // Sputnik 1: ett blankt klot, 58 cm brett, med fyra spröt som är 2,4 och 2,9 meter långa
  satellite(fig) {
    del(fig, new THREE.SphereGeometry(0.13, 36, 24), PLAT, 0.4, 0, 0, 0.9);
    const skarv = del(fig, new THREE.TorusGeometry(0.1305, 0.0035, 6, 40), STAL, 0.4, 0, 0); skarv.rotation.y = Math.PI / 2;
    for (const y of [-1, 1]) for (const z of [-1, 1]) {
      const l = y > 0 ? 1.29 : 1.07, v = 0.6, rikt = [-Math.cos(v), y * Math.sin(v) * Math.SQRT1_2, z * Math.sin(v) * Math.SQRT1_2], p = t => [0.4 + rikt[0] * t, rikt[1] * t, rikt[2] * t];
      ror(fig, p(0.12), p(0.19), 0.016, STAL, 0.009); ror(fig, p(0.18), p(0.13 + l * 0.8), 0.011, PLAT, 0.006);
    }
  },
  // Explorer 1: två meter lång och 15 cm bred. Den tomma raketmotorn sitter kvar baktill, instrumenten framtill, och fyra tunna spröt slänger ut från mitten
  'pencil-satellite'(fig) {
    const g = new THREE.Group(); g.rotation.z = -Math.PI / 2; fig.add(g);
    del(g, svarv([[0.045, -0.66], [0.02, -0.6], [0.02, -0.585], [0.042, -0.57], [0.047, -0.56], [0.047, -0.02]]), VITT).material.side = THREE.DoubleSide;
    for (const [a, b] of [[-0.5, -0.475], [-0.02, 0.05], [0.28, 0.31]]) del(g, svarv([[0.049, a], [0.049, b]]), RODBRUN);
    del(g, svarv([[0.047, 0.05], [0.047, 0.4], ...nos(0.047, 0.4, 0.2, 0.008), [0, 0.602]]), STAL, 0, 0, 0, 0.5);
    for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4, m = del(g, lada(0.012, 0.23, 0.004), VITT, Math.sin(v) * 0.0465, 0.165, Math.cos(v) * 0.0465); m.rotation.y = v; } // vita ränder
    for (const [x, z] of [[1, 0.2], [-1, -0.2], [0.2, -1], [-0.2, 1]]) bojt(g, [[x * 0.045, 0.02, z * 0.045], [x * 0.2, 0.03, z * 0.2], [x * 0.36, -0.03, z * 0.36], [x * 0.48, -0.14, z * 0.48]], 0.005, MASSING);
  },
  // Early Bird: en trumma, 76 x 61 cm, klädd med mörka solceller i rutnät, och en smal antennmast
  'drum-comsat'(fig) {
    const r = 0.36, h = 0.56, y0 = -0.38;
    del(fig, stolpe(r, r, h, 40), SOLCELL, 0, y0 + h / 2, 0, 0.35);
    const rut = [], v = i => i / 40 * Math.PI * 2, p = (i, y) => [Math.sin(v(i)) * r * 1.004, y, Math.cos(v(i)) * r * 1.004];
    for (let i = 0; i < 40; i++) { rut.push(p(i, y0), p(i, y0 + h)); for (let k = 1; k < 9; k++) rut.push(p(i, y0 + h * k / 9), p(i + 1, y0 + h * k / 9)); }
    linjer(fig, rut, 0x46536a);
    for (const y of [y0, y0 + h / 2, y0 + h]) del(fig, svarv([[r * 1.012, y - 0.012], [r * 1.012, y + 0.012]], 40), STAL);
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
    'fan-antenna': FRIA['fan-antenna'],
  };
}

/** Finns det en figur till scenerna med det namnet? */
export const harFigur = namn => Object.hasOwn(FRIA, namn ?? '');

/**
 * En figur till en scen i js/animationer/. tona(0-1) tonar hela figuren. ordning är renderOrder: figuren ritas ovanpå skissens genomskinliga ytor,
 * men döljs som vanligt av klotet.
 */
export function figur(namn, { ordning = 8 } = {}) {
  const fig = new THREE.Group(), material = [];
  FRIA[namn](fig);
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
