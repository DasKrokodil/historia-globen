// 3D-figurer för animationerna om rymd och teknik (#4904): Goddards raket, rymdfärjan, radiostationen i Poldhu, drakantennen och satelliter i bana.
// Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0 och bredden ungefär 1. Formerna är förenklade illustrationer, inga rekonstruktioner.
// Används på två sätt: rymdOchTeknik ger provläget 3D-figurer (?prova=figurer) sina stilla former, och figur() ger scenerna i js/animationer/
// en figur som går att tona och ställa på klotet. Scenerna hämtar bara den här filen, inte hela provläget.
import { THREE } from './globe.js';

const VITT = 0xf6f3ea, SILVER = 0xdfe4e8, GRA = 0x8d8478, STAL = 0x8b949c, MORKT = 0x3b2813, SVART = 0x26221d, ORANGE = 0xc8702c, GULD = 0xd6a844, BLATT = 0x2457a8, TRA = 0x6e4a26, GRONT = 0x6d8850;
const UPP = new THREE.Vector3(0, 1, 0);

/** En del med mörk kant, som stenDel i figurer.js (den filen hämtas bara med provläget 3D-figurer). */
function del(fig, geo, farg, x = 0, y = 0, z = 0, kant = true) {
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: farg, emissive: 0x241d12, flatShading: true }));
  mesh.position.set(x, y, z);
  fig.add(mesh);
  if (kant) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: MORKT })));
  return mesh;
}
const lada = (b, h, d) => new THREE.BoxGeometry(b, h, d);
const stolpe = (rTopp, rBas, h, n = 12) => new THREE.CylinderGeometry(rTopp, rBas, h, n);
/** Ett rör mellan två punkter. */
function ror(fig, a, b, r, farg) {
  const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran), m = del(fig, stolpe(r, r, d.length(), 6), farg, 0, 0, 0, false);
  m.position.copy(fran).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UPP, d.normalize());
  return m;
}
/** Ett klot med mörk kontur, så att det syns både mot land och mot rymden. */
function klot(fig, r, farg, x, y, z) {
  const m = del(fig, new THREE.SphereGeometry(r, 18, 12), farg, x, y, z, false);
  m.material.flatShading = false;
  m.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 18, 12), new THREE.MeshBasicMaterial({ color: MORKT, side: THREE.BackSide })));
  return m;
}
/** En platt form i x-y-planet med tjocklek d. */
function platt(fig, punkter, d, farg, z = 0) {
  const s = new THREE.Shape(punkter.map(p => new THREE.Vector2(...p))), geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  return del(fig, geo, farg, 0, 0, z);
}

/** Figurerna till scenerna, utan sockel och stativ. */
const FRIA = {
  // Goddards raket 1926: motorn överst, tankarna underst med en skyddande kon över, och två rör som bär alltihop. Längden är 1.
  'goddard-rocket'(fig) {
    del(fig, stolpe(0.075, 0.075, 0.17), SILVER, 0, 0.085, 0);
    del(fig, stolpe(0.075, 0.075, 0.13), SILVER, 0, 0.255, 0);
    del(fig, stolpe(0.012, 0.09, 0.1), VITT, 0, 0.37, 0);
    for (const x of [-0.085, 0.085]) { ror(fig, [x, 0.03, 0], [x, 0.93, 0], 0.014, VITT); ror(fig, [x, 0.93, 0], [0, 0.93, 0], 0.014, VITT); }
    del(fig, stolpe(0.028, 0.05, 0.12), GULD, 0, 0.77, 0); // munstycket
    del(fig, stolpe(0.05, 0.05, 0.13), SILVER, 0, 0.895, 0);
    del(fig, stolpe(0.012, 0.05, 0.04), SILVER, 0, 0.98, 0);
  },
  // Ställningen som raketen stod i: en smal pyramid av rör
  'goddard-frame'(fig) {
    const horn = [[-1, -1], [1, -1], [1, 1], [-1, 1]], vid = y => 0.34 - 0.24 * y / 1.12;
    for (const [i, [x, z]] of horn.entries()) {
      const [nx, nz] = horn[(i + 1) % 4], p = (sx, sz, y) => [sx * vid(y), y, sz * vid(y)];
      ror(fig, p(x, z, 0), p(x, z, 1.12), 0.014, GRA);
      for (const y of [0.42, 1.12]) ror(fig, p(x, z, y), p(nx, nz, y), 0.012, GRA);
    }
  },
  // Rymdfärjan med orange bränsletank och två vita startraketer
  'shuttle-orange-tank'(fig) {
    del(fig, stolpe(0.17, 0.17, 0.95, 16), ORANGE, 0, 0.62, -0.1);
    del(fig, stolpe(0.02, 0.17, 0.3, 16), ORANGE, 0, 1.245, -0.1);
    for (const x of [-0.255, 0.255]) {
      del(fig, stolpe(0.075, 0.075, 0.98), VITT, x, 0.57, -0.1);
      del(fig, stolpe(0.01, 0.075, 0.18), VITT, x, 1.15, -0.1);
      del(fig, stolpe(0.07, 0.095, 0.08), SVART, x, 0.04, -0.1);
    }
    del(fig, stolpe(0.105, 0.105, 0.62), VITT, 0, 0.5, 0.17);
    del(fig, stolpe(0.045, 0.105, 0.19), VITT, 0, 0.905, 0.17);
    del(fig, new THREE.SphereGeometry(0.046, 12, 8), SVART, 0, 1.0, 0.17, false);
    del(fig, lada(0.11, 0.05, 0.02), SVART, 0, 0.87, 0.255, false); // fönstren
    platt(fig, [[-0.4, 0.18], [0.4, 0.18], [0.4, 0.27], [0.12, 0.66], [-0.12, 0.66], [-0.4, 0.27]], 0.04, VITT, 0.14);
    const fena = new THREE.Group(); fena.position.z = 0.17; fena.rotation.y = -Math.PI / 2; fig.add(fena);
    platt(fena, [[0.09, 0.2], [0.33, 0.12], [0.33, 0.24], [0.09, 0.46]], 0.03, VITT);
    for (const x of [-0.055, 0.055]) del(fig, stolpe(0.03, 0.055, 0.08, 10), SVART, x, 0.15, 0.17);
  },
  // Poldhu i december 1901: två höga master med en lina emellan, och trådar i solfjäderform ner till stationshuset
  'fan-antenna'(fig) {
    const topp = 1.05, tra = 11;
    for (const x of [-0.56, 0.56]) {
      ror(fig, [x, 0, 0], [x, topp + 0.05, 0], 0.026, TRA);
      for (const z of [-0.22, 0.22]) ror(fig, [x, topp * 0.75, 0], [x * 1.18, 0, z], 0.007, MORKT);
    }
    ror(fig, [-0.56, topp, 0], [0.56, topp, 0], 0.012, MORKT);
    for (let i = 0; i < tra; i++) ror(fig, [-0.46 + 0.92 * i / (tra - 1), topp, 0], [0, 0.26, 0], 0.008, GULD);
    del(fig, lada(0.36, 0.2, 0.24), VITT, 0, 0.1, 0);
    del(fig, stolpe(0.02, 0.26, 0.12, 4), 0xa8432f, 0, 0.26, 0).rotation.y = Math.PI / 4;
  },
  // Signal Hill: en drake som håller upp mottagarens antenntråd. Förenklad sexhörning, som Baden-Powells Levitor; proportionerna är inte belagda
  'kite-antenna'(fig) {
    del(fig, stolpe(0.16, 0.3, 0.1, 9), GRONT, 0, 0.05, 0);
    const drake = new THREE.Group(); drake.position.set(0.2, 1.05, 0); drake.rotation.set(-0.35, 0, -0.3); fig.add(drake);
    platt(drake, [[-0.17, -0.27], [0.17, -0.27], [0.25, 0], [0.17, 0.27], [-0.17, 0.27], [-0.25, 0]], 0.025, VITT);
    for (const [a, b] of [[[0, -0.27, 0.02], [0, 0.27, 0.02]], [[-0.25, 0, 0.02], [0.25, 0, 0.02]]]) ror(drake, a, b, 0.012, TRA);
    const lina = [[0, 0.1], [0.03, 0.38], [0.1, 0.68], [0.2, 1.0]];
    for (let i = 1; i < lina.length; i++) ror(fig, [...lina[i - 1], 0], [...lina[i], 0], 0.012, GULD);
  },
  // Saturn V: vit raket i tre steg med svarta band, fenor och farkosten i den smala toppen
  rocket(fig) {
    for (const [r1, r2, h, y] of [[0.13, 0.13, 0.52, 0.28], [0.13, 0.13, 0.3, 0.69], [0.085, 0.13, 0.07, 0.875], [0.085, 0.085, 0.2, 1.01], [0.05, 0.085, 0.1, 1.16], [0.05, 0.05, 0.08, 1.25], [0.012, 0.05, 0.06, 1.32]]) del(fig, stolpe(r1, r2, h, 16), VITT, 0, y, 0);
    for (const [r, y] of [[0.133, 0.08], [0.133, 0.5], [0.133, 0.8], [0.088, 0.96]]) del(fig, stolpe(r, r, 0.06, 16), SVART, 0, y, 0, false);
    ror(fig, [0, 1.34, 0], [0, 1.47, 0], 0.012, VITT); // räddningstornet
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.rotation.y = i * Math.PI / 2 + Math.PI / 4; fig.add(g); platt(g, [[0.12, 0.02], [0.23, 0.02], [0.12, 0.2]], 0.025, SVART); }
    for (const [x, z] of [[0, 0], [0.07, 0.07], [-0.07, 0.07], [0.07, -0.07], [-0.07, -0.07]]) del(fig, stolpe(0.02, 0.04, 0.05, 8), GRA, x, -0.005, z, false);
  },
  // Apollofarkosten på väg till månen, med mitten i nollpunkten och månlandaren framåt (+x): servicemodul, kommandomodul, månlandare
  'apollo-craft'(fig) {
    const g = new THREE.Group(); g.rotation.z = -Math.PI / 2; fig.add(g);
    del(g, stolpe(0.05, 0.13, 0.17, 14), GRA, 0, -0.53, 0);  // motorns munstycke
    del(g, stolpe(0.17, 0.17, 0.4, 16), SILVER, 0, -0.25, 0);
    del(g, stolpe(0.04, 0.17, 0.2, 16), VITT, 0, 0.05, 0);
    const l = new THREE.Group(); l.position.y = 0.52; l.rotation.x = Math.PI; l.scale.setScalar(0.62); fig.children[0].add(l);
    FRIA['lunar-module'](l, false);
    ror(g, [0.15, -0.42, 0], [0.3, -0.46, 0], 0.012, GRA);
    del(g, stolpe(0.07, 0.02, 0.035, 10), VITT, 0.31, -0.46, 0); // riktantennen
  },
  // Månlandaren: åttkantig undre del klädd i guldfärgad folie, fyra ben och en kantig övre del
  'lunar-module'(fig, ben = true) {
    del(fig, stolpe(0.3, 0.3, 0.22, 8), GULD, 0, 0.33, 0);
    del(fig, stolpe(0.06, 0.12, 0.12, 12), GRA, 0, 0.16, 0, false);
    del(fig, stolpe(0.19, 0.24, 0.22, 8), SILVER, 0, 0.55, 0);
    del(fig, stolpe(0.1, 0.17, 0.1, 8), SILVER, 0, 0.71, 0);
    for (const x of [-0.07, 0.07]) del(fig, lada(0.07, 0.07, 0.02), SVART, x, 0.57, 0.215, false);
    if (!ben) return;
    for (let i = 0; i < 4; i++) {
      const v = i * Math.PI / 2 + Math.PI / 4, p = (r, y) => [Math.sin(v) * r, y, Math.cos(v) * r];
      ror(fig, p(0.28, 0.4), p(0.52, 0.03), 0.02, GULD); ror(fig, p(0.24, 0.24), p(0.45, 0.13), 0.013, GULD);
      del(fig, stolpe(0.07, 0.055, 0.025, 12), GRA, ...p(0.52, 0.015));
    }
  },
  // Spannmålsfartyg från sen antik tid: rundat skrov, råsegel, ett litet försegel och styråror akterut. Hur riggen såg ut på 500-talet är osäkert
  'grain-ship'(fig) {
    const n = 12, skrov = [];
    for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const u = (i / n * 2 - 1) * s; skrov.push([u * 0.58, s * 0.2 * (1 - u ** 4)]); }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(skrov.map(p => new THREE.Vector2(...p))), { depth: 0.24, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.58, y = p.getY(i); p.setXYZ(i, p.getX(i) * (y < 0.1 ? 0.72 : 1), y + 0.17 * u * u, p.getZ(i) * (y < 0.1 ? 0.6 : 1)); }
    geo.computeVertexNormals();
    del(fig, geo, TRA);
    del(fig, lada(0.2, 0.09, 0.2), 0x8a6238, -0.34, 0.32, 0); // akterhytten
    ror(fig, [0.02, 0.2, 0], [0.02, 1.05, 0], 0.02, MORKT); ror(fig, [0.4, 0.3, 0], [0.62, 0.68, 0], 0.014, MORKT);
    const segel = (b, h, x, y, z0) => { const g = new THREE.PlaneGeometry(b, h, 8, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, 0.1 * (1 - (2 * q.getX(i) / b) ** 2)); g.rotateY(Math.PI / 2 - 0.75); g.computeVertexNormals(); const m = del(fig, g, 0xf1e3c0, x, y, z0); m.material.side = THREE.DoubleSide; };
    segel(0.62, 0.5, 0.04, 0.74, 0); segel(0.2, 0.18, 0.6, 0.57, 0);
    for (const z of [-0.2, 0.2]) ror(fig, [-0.36, 0.34, z], [-0.56, 0.0, z * 1.1], 0.016, MORKT);
  },
  // Satelliterna i bana flyger åt +x och har mitten i nollpunkten. Namnen är desamma som händelsernas stilla figurer i provläget.
  // Sputnik 1: blankt klot med fyra långa antenner bakåt
  satellite(fig) {
    klot(fig, 0.25, SILVER, 0.2, 0, 0);
    for (const y of [-1, 1]) for (const z of [-1, 1]) ror(fig, [0.08, y * 0.13, z * 0.13], [-0.75, y * 0.36, z * 0.36], 0.026, VITT);
  },
  // Explorer 1: smal pennformad satellit av blästrat stål med vita ränder och fyra piskantenner
  'pencil-satellite'(fig) {
    const g = new THREE.Group(); g.rotation.z = -Math.PI / 2; fig.add(g);
    del(g, stolpe(0.1, 0.1, 0.9), STAL, 0, 0, 0);
    del(g, stolpe(0.01, 0.1, 0.24), STAL, 0, 0.57, 0);
    for (const y of [-0.32, -0.18, 0.16, 0.3]) del(g, stolpe(0.105, 0.105, 0.06), VITT, 0, y, 0, false);
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ror(g, [x * 0.08, 0, z * 0.08], [x * 0.5, -0.1, z * 0.5], 0.015, GULD);
  },
  // Early Bird: trumma klädd med solceller och en antennmast
  'drum-comsat'(fig) {
    del(fig, stolpe(0.38, 0.38, 0.46, 20), BLATT, 0, -0.1, 0);
    for (const y of [-0.33, -0.1, 0.13]) del(fig, stolpe(0.388, 0.388, 0.035, 20), SILVER, 0, y, 0, false);
    del(fig, stolpe(0.2, 0.3, 0.07, 14), GULD, 0, 0.17, 0);
    ror(fig, [0, 0.2, 0], [0, 0.6, 0], 0.035, VITT);
  },
};

/** Provlägets stilla former (händelsens fält figure), med sockel. */
export function rymdOchTeknik() {
  return {
    'goddard-rocket'(fig) {
      del(fig, stolpe(0.5, 0.55, 0.05, 12), GRONT, 0, 0.025, 0);
      const g = new THREE.Group(); g.position.y = 0.05; g.scale.setScalar(1.2); fig.add(g);
      FRIA['goddard-frame'](g); FRIA['goddard-rocket'](g);
    },
    'shuttle-orange-tank'(fig) {
      del(fig, lada(0.8, 0.07, 0.6), GRA, 0, 0.035, 0);
      const g = new THREE.Group(); g.position.y = 0.07; fig.add(g);
      FRIA['shuttle-orange-tank'](g);
    },
    'fan-antenna'(fig) {
      del(fig, stolpe(0.66, 0.72, 0.06, 12), GRONT, 0, 0.03, 0);
      const g = new THREE.Group(); g.position.y = 0.06; fig.add(g);
      FRIA['fan-antenna'](g);
    },
    'grain-ship'(fig) {
      del(fig, stolpe(0.62, 0.66, 0.05, 20), 0x2f5d78, 0, 0.025, 0).scale.z = 0.6; // vattnet
      const g = new THREE.Group(); g.position.y = 0.02; fig.add(g);
      FRIA['grain-ship'](g);
    },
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
