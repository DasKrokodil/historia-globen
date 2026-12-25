// 3D-figurerna till ruttanimationerna (#4904): det som färdas, en form per resa. Delas av provläget 3D-figurer (js/figurer.js) och scenerna i
// js/animationer/. Reglerna som i js/figurer-delar.js, och dessutom: fören (nosen) pekar åt +x, så att en scen kan vända figuren åt färdhållet.
// Vad varje drag bygger på, och vad som är osäkert, står i docs/beslut/2026-12-25-figurer-farder.md. Illustrationer, inte skalenliga.
import { THREE } from './globe.js';
import { stenDel, lada, stolpe } from './figurer-delar.js';

const TRA = 0x6e4a26, LJUSTRA = 0x9a6f3f, MORKT = 0x3b2813, DUK = 0xf4ead0, ROTT = 0xb23b2a;
const UPP = new THREE.Vector3(0, 1, 0);

/** Ett rör mellan två punkter: master, rår och bogspröt. */
function ror(fig, a, b, r, farg = MORKT) {
  const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
  const m = stenDel(fig, stolpe(r, r, d.length(), 6), farg, 0, 0, 0, false);
  m.position.copy(fran).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UPP, d.normalize());
  return m;
}
const dubbel = mesh => { mesh.material.side = THREE.DoubleSide; return mesh; };

/** Ett skrov ur tvärsnitt [x, halva bredden, överkant, underkant], från aktern till fören. */
function skrov(fig, snitt, farg, z = 0) {
  const punkter = [], index = [], per = 5;
  for (const [x, b, topp, botten] of snitt) {
    const h = topp - botten;
    punkter.push(x, topp, z - b, x, botten + h * 0.3, z - b * 0.8, x, botten, z, x, botten + h * 0.3, z + b * 0.8, x, topp, z + b);
  }
  for (let i = 0; i < snitt.length - 1; i++) for (let k = 0; k < per; k++) { // sista varvet är däcket
    const a = i * per + k, b = i * per + (k + 1) % per;
    index.push(a, b, b + per, a, b + per, a + per);
  }
  for (const i of [0, snitt.length - 1]) for (let k = 1; k < per - 1; k++) index.push(i * per, i * per + k, i * per + k + 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(punkter, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return dubbel(stenDel(fig, geo, farg));
}

/** En platt form i skeppets längdriktning (latinsegel, vimplar, spröt), sedd från sidan. */
function platta(fig, punkter, farg, z = 0, t = 0.012, kant = true) {
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(punkter.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: false });
  geo.translate(0, 0, z - t / 2);
  return stenDel(fig, geo, farg, 0, 0, 0, kant);
}

/** Ett råsegel som buktar framåt. Rån är vriden, så att seglet syns också när skeppet ses från sidan. kors: Kristusordens röda kors. */
function rasegel(fig, x, y, b, h, { kors = false, smalare = 0.86 } = {}) {
  const segel = new THREE.Group();
  segel.position.set(x + 0.02, y, 0);
  segel.rotation.y = 0.85;
  fig.add(segel);
  const bukt = b * 0.2;
  const yta = (bredd, hojd, farg, ut, kant) => {
    const geo = new THREE.PlaneGeometry(bredd, hojd, 8, 5), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / (b / 2), v = p.getY(i) / (h / 2);
      p.setXYZ(i, p.getX(i) * (1 - (1 - smalare) * (v + 1) / 2), p.getY(i), bukt * (1 - u * u) * (1 - 0.6 * v * v) + ut);
    }
    geo.computeVertexNormals();
    return dubbel(stenDel(segel, geo, farg, 0, 0, 0, kant));
  };
  yta(b, h, DUK, 0, true);
  if (kors) for (const ut of [-0.008, 0.008]) { yta(b * 0.17, h * 0.72, ROTT, ut, false); yta(b * 0.62, h * 0.2, ROTT, ut, false); }
  ror(segel, [-b * smalare / 2 - 0.02, h / 2, 0], [b * smalare / 2 + 0.02, h / 2, 0], 0.011);
}
/** Ett latinsegel: rån från a (lågt, föröver) till b (högt, akteröver), och seglets hörn c nertill akterut. */
function latinsegel(fig, a, b, c, z = 0.03) {
  platta(fig, [a, b, c], DUK, z);
  ror(fig, [...a, z], [...b, z], 0.012);
}
const vimpel = (fig, x, y, l = 0.2) => platta(fig, [[x, y], [x, y + 0.05], [x - l, y + 0.045], [x - l * 0.75, y + 0.02], [x - l, y - 0.01]], ROTT, 0, 0.01, false);
const mast = (fig, x, topp, r = 0.016) => ror(fig, [x, 0.15, 0], [x, topp, 0], r);
/** Mastkorgen. */
const korg = (fig, x, y) => stenDel(fig, stolpe(0.045, 0.03, 0.045, 10), TRA, x, y, 0, false);

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const FARDER = {
  // Columbus: en karavell med råsegel som Niña efter ombyggnaden på Kanarieöarna. Lågt skrov utan högt förkastell, två råsegel, latinsegel akterut
  'square-caravel'(fig) {
    skrov(fig, [[-0.52, 0.09, 0.36, 0.1], [-0.3, 0.14, 0.27, 0.02], [0.05, 0.155, 0.22, 0], [0.34, 0.11, 0.25, 0.02], [0.55, 0.012, 0.35, 0.16]], TRA);
    stenDel(fig, lada(0.24, 0.09, 0.21), LJUSTRA, -0.39, 0.36, 0);
    mast(fig, 0.29, 0.78); mast(fig, -0.02, 1.0); mast(fig, -0.36, 0.8, 0.013);
    rasegel(fig, 0.29, 0.54, 0.33, 0.34);
    rasegel(fig, -0.02, 0.64, 0.46, 0.5);
    latinsegel(fig, [-0.2, 0.42], [-0.52, 0.86], [-0.6, 0.45]);
    ror(fig, [0.48, 0.3, 0], [0.7, 0.46, 0], 0.012);
    vimpel(fig, -0.02, 0.98);
  },
  // Vasco da Gama: São Gabriel, en karack med tydliga kastell i för och akter, tre master, bogspröt och Kristusordens kors på alla segel
  'castled-carrack'(fig) {
    skrov(fig, [[-0.5, 0.13, 0.36, 0.1], [-0.28, 0.185, 0.28, 0.01], [0.04, 0.2, 0.24, 0], [0.32, 0.17, 0.28, 0.02], [0.5, 0.04, 0.38, 0.14]], TRA);
    stenDel(fig, lada(0.34, 0.12, 0.3), LJUSTRA, -0.35, 0.38, 0);
    stenDel(fig, lada(0.2, 0.1, 0.25), LJUSTRA, -0.43, 0.49, 0);
    stenDel(fig, lada(0.22, 0.13, 0.25), LJUSTRA, 0.41, 0.41, 0);
    mast(fig, 0.36, 1.0); mast(fig, 0, 1.24, 0.02); mast(fig, -0.38, 0.92, 0.013);
    rasegel(fig, 0.36, 0.66, 0.33, 0.28, { kors: true });
    rasegel(fig, 0.36, 0.9, 0.21, 0.15, { kors: true, smalare: 0.7 });
    rasegel(fig, 0, 0.63, 0.5, 0.42, { kors: true });
    rasegel(fig, 0, 1.0, 0.29, 0.21, { kors: true, smalare: 0.7 });
    korg(fig, 0, 0.87); korg(fig, 0.36, 0.815);
    latinsegel(fig, [-0.2, 0.58], [-0.54, 1.0], [-0.64, 0.6]);
    for (const [b, h] of [[0.045, 0.2], [0.16, 0.05]]) stenDel(fig, lada(b, h, 0.026), ROTT, -0.5, 0.72, 0.03, false);
    ror(fig, [0.46, 0.44, 0], [0.74, 0.66, 0], 0.014);
    vimpel(fig, 0, 0.9); // kaptenens röda flagga vid mastkorgen
  },
  // Magellan och Elcano: Victoria efter Ortelius karta över Stilla havet, med ett stort råsegel, litet toppsegel, latinsegel och röda vimplar
  'ortelius-carrack'(fig) {
    skrov(fig, [[-0.54, 0.1, 0.46, 0.17], [-0.3, 0.16, 0.34, 0.02], [0.04, 0.175, 0.24, 0], [0.3, 0.15, 0.27, 0.02], [0.47, 0.05, 0.36, 0.12]], MORKT);
    skrov(fig, [[-0.55, 0.11, 0.5, 0.42], [-0.3, 0.17, 0.4, 0.32], [0.04, 0.185, 0.27, 0.2], [0.3, 0.16, 0.31, 0.24], [0.49, 0.06, 0.4, 0.33]], LJUSTRA);
    for (const z of [-0.12, 0.12]) { // räcket runt akterdäcket
      ror(fig, [-0.62, 0.62, z], [-0.3, 0.53, z], 0.01, LJUSTRA);
      for (const x of [-0.58, -0.44, -0.32]) ror(fig, [x, 0.4, z], [x, 0.61 - (x + 0.58) * 0.28, z], 0.008, LJUSTRA);
    }
    stenDel(fig, lada(0.2, 0.1, 0.2), LJUSTRA, 0.4, 0.42, 0);
    mast(fig, 0.06, 1.22, 0.022); mast(fig, -0.34, 1.04, 0.015);
    rasegel(fig, 0.08, 0.66, 0.6, 0.56, { smalare: 0.8 });
    rasegel(fig, 0.07, 1.08, 0.26, 0.2, { smalare: 0.7 });
    korg(fig, 0.06, 0.96); korg(fig, -0.34, 0.86);
    latinsegel(fig, [-0.14, 0.5], [-0.46, 0.95], [-0.58, 0.68]);
    platta(fig, [[0.46, 0.38], [0.8, 0.5], [0.79, 0.53], [0.46, 0.44]], LJUSTRA, 0, 0.05); // spröten i fören
    vimpel(fig, 0.06, 1.2, 0.13); vimpel(fig, -0.34, 1.0, 0.34); vimpel(fig, -0.34, 0.9, 0.26);
  },
  // Hōkūleʻa efter fotot från hemkomsten 1976: två skrov med höga ljusa stävar, däck emellan, två master och bruna segel som kräftklor
  'hokulea-canoe'(fig) {
    const segelduk = 0xb9804f, ljust = 0xf0e6cc;
    for (const z of [-0.16, 0.16]) {
      skrov(fig, [[-0.6, 0.008, 0.24, 0.13], [-0.46, 0.05, 0.14, 0.03], [0, 0.065, 0.14, 0], [0.44, 0.05, 0.14, 0.03], [0.6, 0.008, 0.22, 0.13]], 0x9a5a2c, z);
      skrov(fig, [[-0.64, 0.01, 0.36, 0.22], [-0.56, 0.02, 0.24, 0.15], [-0.42, 0.055, 0.19, 0.13], [0, 0.07, 0.18, 0.13], [0.42, 0.055, 0.19, 0.13], [0.58, 0.022, 0.24, 0.15], [0.7, 0.012, 0.36, 0.24]], ljust, z);
    }
    for (let i = 0; i < 8; i++) ror(fig, [-0.4 + i * 0.112, 0.2, -0.25], [-0.4 + i * 0.112, 0.2, 0.25], 0.013); // åtta tvärbommar
    stenDel(fig, lada(0.78, 0.025, 0.3), LJUSTRA, -0.02, 0.225, 0);
    for (const z of [-0.17, 0.17]) ror(fig, [-0.42, 0.3, z], [0.34, 0.3, z], 0.009, LJUSTRA);
    stenDel(fig, lada(0.24, 0.07, 0.2), 0x8a3f24, 0.05, 0.27, 0); // det täckta skyddet på däck
    /** Kräftklon: masten i framkanten, bommen i bakkanten och en urringad överkant. */
    const klo = (x, h, b) => {
      const p = (u, v) => new THREE.Vector2(x - u * b, 0.24 + v * h), form = new THREE.Shape();
      form.moveTo(...p(0, 0)); form.lineTo(...p(0, 1)); form.quadraticCurveTo(...p(0.42, 0.68), ...p(1, 0.9)); form.quadraticCurveTo(...p(0.72, 0.26), ...p(0, 0));
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.014, bevelEnabled: false, curveSegments: 10 });
      stenDel(fig, geo, segelduk, 0, 0, 0.015);
      ror(fig, [x, 0.2, 0.02], [x, 0.24 + h, 0.02], 0.014);
      const bom = new THREE.QuadraticBezierCurve3(...[[0, 0], [0.72, 0.26], [1.02, 0.94]].map(([u, v]) => new THREE.Vector3(...p(u, v), 0.022)));
      stenDel(fig, new THREE.TubeGeometry(bom, 12, 0.012, 5), MORKT, 0, 0, 0, false);
    };
    klo(0.25, 0.82, 0.38);
    klo(-0.16, 0.76, 0.35);
    ror(fig, [-0.42, 0.28, 0], [-0.74, 0.04, 0], 0.013, LJUSTRA); // styråran
  },
};
