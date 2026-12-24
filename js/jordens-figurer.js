// 3D-figurerna i turen Dinosaurernas tid (#4709, bara ?prova=jorden): en enkel dinosaurie på fyndplatsen i det steg som visas.
// Formerna är egna och förenklade efter bilderna i images/jordens/: illustrationer, inga rekonstruktioner, och de är inte skalenliga
// mot varandra (en figur är alltid lika lång på skärmen). Turfilen väljer form och plats (steps[].figures); inga fakta står här.
// Figuren reser sig och vrider sig till profil en gång. Lugnt läge och prefers-reduced-motion: den står direkt.
import { THREE, R, latLonToVec3 } from './globe.js';

const RISE_MS = 1600;
const ANDEL = 0.62;            // figurens längd som andel av klotets radie på skärmen
const MIN_PX = 60, MAX_PX = 190;
const PROFIL = 1.15;           // vridningen (radianer) från "nosen mot betraktaren" till nästan profil
const UP = new THREE.Vector3(0, 1, 0);

/** En kropp som en böjd slang med varierande tjocklek. punkter: [z, y, radie] från svans till nos; platt: bredd delat med höjd. */
function kropp(punkter, platt = 0.8, varv = 12) {
  const linje = new THREE.CatmullRomCurve3(punkter.map(([z, y]) => new THREE.Vector3(0, y, z)));
  const radie = new THREE.CatmullRomCurve3(punkter.map(([, , r], i) => new THREE.Vector3(i, r, 0)));
  const n = punkter.length * 5, pos = [], index = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = linje.getPoint(u), t = linje.getTangent(u), r = Math.max(0.004, radie.getPoint(u).y);
    for (let j = 0; j < varv; j++) {
      const v = (j / varv) * Math.PI * 2, c = Math.cos(v) * r;
      pos.push(Math.sin(v) * r * platt, p.y + c * t.z, p.z - c * t.y);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < varv; j++) {
    const a = i * varv + j, b = i * varv + (j + 1) % varv;
    index.push(a, a + varv, b, b, a + varv, b + varv);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function verktyg(fig) {
  const lagg = (geo, farg, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: farg, emissive: farg, emissiveIntensity: 0.22, side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    fig.add(m);
    return m;
  };
  /** En rak del mellan två punkter [x, y, z], avsmalnande. */
  const ben = (a, b, ra, rb, farg) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
    const m = lagg(new THREE.CylinderGeometry(rb, ra, d.length(), 8), farg);
    m.position.copy(va).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    return m;
  };
  return {
    lagg, ben,
    /** Två ben, ett på var sida: höft, knä och fot i sidled z; foten når marken (y = 0). */
    par: (x, hoft, kna, fot, r, farg) => {
      for (const s of [-1, 1]) {
        const dz = s * 0.025;
        ben([s * x, hoft[1], hoft[0]], [s * x, kna[1], kna[0] + dz], r, r * 0.7, farg);
        ben([s * x, kna[1], kna[0] + dz], [s * x, 0.015, fot + dz], r * 0.7, r * 0.5, farg);
        lagg(new THREE.BoxGeometry(r * 1.5, 0.025, r * 2.4), farg, s * x, 0.0125, fot + dz + r * 0.7);
      }
    },
    /** Små armar som inte når marken. */
    armar: (x, axel, hand, r, farg) => {
      for (const s of [-1, 1]) ben([s * x, axel[1], axel[0]], [s * x, hand[1], hand[0]], r, r * 0.5, farg);
    },
    ogon: (x, y, z, r = 0.009) => { for (const s of [-1, 1]) lagg(new THREE.SphereGeometry(r, 8, 6), 0x15100a, s * x, y, z); },
    /** En platt form i sidvyn: punkter [z, y]; tjocklek i x. */
    skiva: (punkter, tjocklek, farg, x = 0, rotX = 0) => {
      const f = new THREE.Shape(punkter.map(([z, y]) => new THREE.Vector2(-z, y)));
      const geo = new THREE.ExtrudeGeometry(f, { depth: tjocklek, bevelEnabled: false });
      geo.translate(0, 0, -tjocklek / 2);
      geo.rotateY(Math.PI / 2);
      const m = lagg(geo, farg, x);
      m.rotation.z = rotX;
      return m;
    },
    /** Fjädrar: en tunn, plan form sedd uppifrån, punkter [x, z] på ena sidan. sida 0: speglad i mitten; -1 eller 1: bara den sidan. */
    fjadrar: (punkter, farg, plats, vrid, sida = 0) => {
      const halva = s => punkter.map(([x, z]) => new THREE.Vector2(s * x, z));
      const geo = new THREE.ShapeGeometry(new THREE.Shape(sida ? halva(sida) : [...halva(1), ...halva(-1).reverse()]));
      geo.rotateX(Math.PI / 2);
      const m = lagg(geo, farg, ...plats);
      m.rotation.set(vrid[0], vrid[1], (sida || 1) * vrid[2]);
      return m;
    },
  };
}

/** Rovdjur på två ben: samma grund, egna mått. */
function tvabent(v, farg, { rygg, hoft, kna, fot, benR, benX, arm, hand, armR, oga }) {
  v.lagg(kropp(rygg), farg);
  v.par(benX, hoft, kna, fot, benR, farg);
  v.armar(benX * 0.9, arm, hand, armR, farg);
  v.ogon(...oga);
}

/** Formerna: +y är upp, +z är nosen, fötterna står i y = 0 och längden är ungefär 1. */
export const FORMER = {
  herrerasaurus: v => tvabent(v, 0x9c8358, {
    rygg: [[-0.5, 0.36, 0.006], [-0.25, 0.33, 0.025], [0, 0.33, 0.07], [0.17, 0.36, 0.065], [0.27, 0.45, 0.038], [0.34, 0.51, 0.04], [0.42, 0.5, 0.032], [0.5, 0.48, 0.014]],
    hoft: [0, 0.32], kna: [0.06, 0.18], fot: 0, benR: 0.042, benX: 0.055, arm: [0.17, 0.33], hand: [0.24, 0.2], armR: 0.016, oga: [0.03, 0.525, 0.38],
  }),
  plateosaurus: v => tvabent(v, 0x7f8a5a, {
    rygg: [[-0.5, 0.2, 0.006], [-0.28, 0.27, 0.03], [-0.03, 0.31, 0.1], [0.13, 0.35, 0.08], [0.24, 0.46, 0.036], [0.31, 0.59, 0.026], [0.37, 0.65, 0.028], [0.45, 0.63, 0.014]],
    hoft: [-0.05, 0.3], kna: [0.01, 0.16], fot: -0.05, benR: 0.052, benX: 0.065, arm: [0.13, 0.31], hand: [0.2, 0.15], armR: 0.022, oga: [0.02, 0.665, 0.385],
  }),
  mamenchisaurus: v => {
    const f = 0x7a7f86;
    v.lagg(kropp([[-0.5, 0.2, 0.004], [-0.33, 0.22, 0.02], [-0.15, 0.27, 0.075], [-0.03, 0.27, 0.085], [0.07, 0.33, 0.045], [0.2, 0.5, 0.024], [0.34, 0.69, 0.018], [0.41, 0.76, 0.022], [0.46, 0.75, 0.011]]), f);
    v.par(0.05, [-0.13, 0.25], [-0.12, 0.13], -0.13, 0.03, f);
    v.par(0.05, [0.02, 0.26], [0.01, 0.13], 0.02, 0.027, f);
    v.ogon(0.016, 0.77, 0.42, 0.006);
  },
  stegosaurus: v => {
    const f = 0x8a6a45, p = 0xb5592f;
    v.lagg(kropp([[-0.5, 0.24, 0.008], [-0.3, 0.27, 0.04], [-0.08, 0.31, 0.12], [0.1, 0.25, 0.11], [0.25, 0.17, 0.05], [0.35, 0.15, 0.036], [0.44, 0.12, 0.014]], 0.72), f);
    v.par(0.065, [-0.1, 0.28], [-0.05, 0.15], -0.1, 0.046, f);
    v.par(0.06, [0.13, 0.2], [0.12, 0.1], 0.13, 0.036, f);
    // Plattorna i två rader, växelvis; taggarna längst ut på svansen
    for (const [i, [z, y, h]] of [[0.29, 0.2, 0.05], [0.2, 0.28, 0.08], [0.11, 0.35, 0.11], [0.01, 0.41, 0.15], [-0.09, 0.42, 0.16], [-0.19, 0.38, 0.12], [-0.28, 0.32, 0.09], [-0.36, 0.28, 0.06]].entries()) {
      const s = i % 2 ? 1 : -1;
      v.skiva([[z - h * 0.32, y - 0.03], [z - h * 0.48, y + h * 0.5], [z, y + h], [z + h * 0.48, y + h * 0.5], [z + h * 0.32, y - 0.03]], 0.014, p, s * 0.022, -s * 0.12);
    }
    for (const z of [-0.47, -0.42]) for (const s of [-1, 1]) v.ben([0, 0.25, z], [s * 0.08, 0.34, z - 0.05], 0.011, 0.002, 0xe2d3ae);
    v.ogon(0.026, 0.165, 0.375);
  },
  archaeopteryx: v => {
    const f = 0x2f4763, vinge = 0xc9a45c;
    v.lagg(kropp([[-0.12, 0.27, 0.02], [0, 0.28, 0.06], [0.12, 0.33, 0.055], [0.2, 0.43, 0.034], [0.27, 0.47, 0.036], [0.35, 0.45, 0.01]]), f);
    v.fjadrar([[0, -0.08], [0.03, -0.1], [0.055, -0.4], [0.03, -0.47], [0, -0.49]], vinge, [0, 0.285, 0], [-0.1, 0, 0]); // stjärten
    v.fjadrar([[0, -0.08], [0.012, -0.1], [0.012, -0.47], [0, -0.48]], f, [0, 0.29, 0], [-0.1, 0, 0]);
    for (const s of [-1, 1]) {                                                                                             // vingarna, lyfta
      v.fjadrar([[0, 0.09], [0.2, 0.14], [0.43, 0.04], [0.4, -0.07], [0.3, -0.13], [0.16, -0.16], [0, -0.1]], vinge, [s * 0.03, 0.33, 0.08], [0, 0, 0.55], s);
      v.ben([s * 0.03, 0.335, 0.155], [s * 0.2, 0.445, 0.215], 0.018, 0.01, f);
      v.ben([s * 0.2, 0.445, 0.215], [s * 0.38, 0.555, 0.135], 0.01, 0.004, f);
    }
    v.par(0.03, [0, 0.26], [0.05, 0.14], 0.01, 0.016, f);
    v.ogon(0.028, 0.485, 0.285);
  },
  psittacosaurus: v => {
    tvabent(v, 0x7c7a4c, {
      rygg: [[-0.5, 0.2, 0.006], [-0.27, 0.24, 0.032], [-0.03, 0.29, 0.1], [0.14, 0.34, 0.08], [0.25, 0.41, 0.055], [0.33, 0.44, 0.072], [0.41, 0.41, 0.045], [0.45, 0.38, 0.018]],
      hoft: [-0.03, 0.27], kna: [0.05, 0.15], fot: -0.02, benR: 0.046, benX: 0.062, arm: [0.15, 0.3], hand: [0.22, 0.16], armR: 0.018, oga: [0.055, 0.465, 0.35],
    });
    for (let i = 0; i < 12; i++) v.ben([0, 0.25, -0.14 - i * 0.02], [0, 0.42 - i * 0.004, -0.24 - i * 0.022], 0.004, 0.002, 0xa3b25c); // borsten på svansen
  },
  muttaburrasaurus: v => {
    const f = 0xb39a5e;
    v.lagg(kropp([[-0.5, 0.17, 0.006], [-0.28, 0.25, 0.04], [-0.04, 0.31, 0.11], [0.13, 0.32, 0.09], [0.26, 0.39, 0.045], [0.35, 0.44, 0.045], [0.42, 0.45, 0.042], [0.49, 0.4, 0.024]]), f);
    v.lagg(new THREE.SphereGeometry(0.034, 10, 8), 0xc87a45, 0, 0.475, 0.445); // knölen på nosen
    v.par(0.07, [-0.04, 0.29], [0.02, 0.15], -0.05, 0.052, f);
    v.par(0.055, [0.15, 0.28], [0.15, 0.14], 0.19, 0.026, f);
    v.ogon(0.034, 0.465, 0.375);
  },
  spinosaurus: v => {
    const f = 0x6f7a63;
    tvabent(v, f, {
      rygg: [[-0.5, 0.25, 0.01], [-0.27, 0.27, 0.035], [-0.03, 0.28, 0.08], [0.14, 0.3, 0.07], [0.25, 0.38, 0.036], [0.32, 0.41, 0.036], [0.41, 0.39, 0.022], [0.51, 0.37, 0.014]],
      hoft: [-0.02, 0.26], kna: [0.05, 0.14], fot: -0.02, benR: 0.04, benX: 0.055, arm: [0.15, 0.27], hand: [0.22, 0.13], armR: 0.018, oga: [0.028, 0.43, 0.335],
    });
    v.skiva([[-0.18, 0.28], [-0.13, 0.44], [-0.04, 0.55], [0.05, 0.56], [0.13, 0.47], [0.19, 0.34]], 0.016, 0xb5592f); // seglet
  },
  velociraptor: v => {
    const f = 0x3e3a38, fj = 0xb98a4e;
    tvabent(v, f, {
      rygg: [[-0.5, 0.41, 0.006], [-0.25, 0.34, 0.02], [0, 0.32, 0.065], [0.15, 0.36, 0.058], [0.24, 0.47, 0.03], [0.31, 0.54, 0.036], [0.39, 0.52, 0.022], [0.46, 0.51, 0.01]],
      hoft: [0, 0.31], kna: [0.07, 0.18], fot: 0, benR: 0.034, benX: 0.045, arm: [0.16, 0.34], hand: [0.24, 0.25], armR: 0.015, oga: [0.03, 0.555, 0.33],
    });
    for (const s of [-1, 1]) v.skiva([[0.245, 0.245], [0.165, 0.345], [0.1, 0.31], [0.075, 0.23], [0.13, 0.2]], 0.01, fj, s * 0.052); // fjädrar på armarna
    v.fjadrar([[0, -0.3], [0.03, -0.36], [0.05, -0.47], [0.02, -0.53], [0, -0.54]], fj, [0, 0.27, 0], [0.27, 0, 0]);              // och på svansen
  },
  tyrannosaurus: v => {
    tvabent(v, 0x7a5a3c, {
      rygg: [[-0.5, 0.36, 0.008], [-0.27, 0.34, 0.045], [-0.02, 0.34, 0.1], [0.14, 0.38, 0.09], [0.24, 0.46, 0.06], [0.32, 0.51, 0.07], [0.41, 0.5, 0.055], [0.49, 0.47, 0.034]],
      hoft: [-0.01, 0.32], kna: [0.07, 0.18], fot: -0.01, benR: 0.058, benX: 0.07, arm: [0.17, 0.33], hand: [0.23, 0.27], armR: 0.012, oga: [0.054, 0.545, 0.355],
    });
    const kaft = v.lagg(kropp([[0.27, 0.43, 0.02], [0.36, 0.41, 0.028], [0.46, 0.385, 0.018]], 1.1), 0x6a4c32); // underkäken
    kaft.position.y = -0.012;
  },
  triceratops: v => {
    const f = 0x7d7460, horn = 0xe8dcc0;
    v.lagg(kropp([[-0.5, 0.15, 0.008], [-0.3, 0.23, 0.05], [-0.08, 0.28, 0.13], [0.1, 0.27, 0.12], [0.22, 0.25, 0.085], [0.33, 0.21, 0.066], [0.43, 0.15, 0.022]], 0.82), f);
    const krage = v.lagg(new THREE.CylinderGeometry(0.17, 0.15, 0.022, 18), 0xa0744a, 0, 0.33, 0.2);
    krage.rotation.x = Math.PI / 2 - 0.45;
    for (const s of [-1, 1]) v.ben([s * 0.045, 0.27, 0.31], [s * 0.085, 0.42, 0.46], 0.019, 0.002, horn);
    v.ben([0, 0.21, 0.4], [0, 0.28, 0.44], 0.014, 0.002, horn);
    v.par(0.085, [-0.12, 0.25], [-0.08, 0.13], -0.12, 0.05, f);
    v.par(0.08, [0.12, 0.22], [0.12, 0.11], 0.13, 0.042, f);
    v.ogon(0.056, 0.235, 0.335);
  },
};

/** En färdig figur ur en form. */
export function byggFigur(form) {
  const fig = new THREE.Group();
  FORMER[form](verktyg(fig));
  return fig;
}

/**
 * Figurerna på klotet. visa(figures, vanta) byter till ett stegs figurer [{ form, lat, lon }]; vanta är tiden i ms tills de reser sig
 * (medan kartan rör sig dit). visa([]) tar bort dem.
 */
export function createJordensFigurer(globe, lugn) {
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  let nu = [], t0 = 0;
  const andel = () => (lugn() ? 1 : Math.max(0, Math.min(1, (performance.now() - t0) / RISE_MS)));

  function visa(figures, vanta = 0) {
    for (const { fig } of nu) { fig.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); fig.removeFromParent(); }
    nu = (figures ?? []).filter(f => FORMER[f.form]).map(f => {
      const fig = byggFigur(f.form);
      grupp.add(fig);
      return { fig, form: f.form, pos: latLonToVec3(f.lat, f.lon, R * 1.004) };
    });
    t0 = performance.now() + (lugn() ? 0 : vanta);
    globe.invalidate();
  }

  globe.onFrame(() => {
    if (!nu.length) { globe.canvas.dataset.dinosaurier = ''; return; }
    const tan = Math.tan(globe.camera.fov * Math.PI / 360), hojd = globe.canvas.clientHeight || 1;
    const px = 2 * tan * Math.max(0.3, globe.camera.position.z - R) / hojd;           // en pixel vid klotets yta
    const radie = R * hojd / (2 * tan * globe.camera.position.z);                     // klotets radie i pixlar
    const langd = px * Math.max(MIN_PX, Math.min(MAX_PX, ANDEL * radie)) * (nu.length > 1 ? 0.72 : 1);
    const k = 1 - (1 - andel()) ** 3;
    const skarmUpp = UP.clone().applyQuaternion(globe.group.getWorldQuaternion(new THREE.Quaternion()).invert());
    const syns = [];
    for (const { fig, form, pos } of nu) {
      fig.visible = k > 0 && globe.project(pos).facing > 0.05;
      if (!fig.visible) continue;
      // Samma lutning som de stilla figurerna (js/figurer.js): mellan ytans normal och skärmens uppåt, så att den ses lite uppifrån
      const normal = pos.clone().normalize();
      const upp = normal.clone().multiplyScalar(0.4).add(skarmUpp.clone().multiplyScalar(0.92)).normalize();
      const fram = normal.clone().addScaledVector(upp, -normal.dot(upp));
      if (fram.lengthSq() < 1e-9) fram.set(1, 0, 0).addScaledVector(upp, -upp.x);
      fram.normalize();
      fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram));
      fig.rotateY(PROFIL * k);
      fig.position.copy(pos).addScaledVector(normal, langd * 0.3); // hela figuren framför klotets yta
      fig.scale.setScalar(langd * Math.max(0.02, k));
      syns.push(form);
    }
    globe.canvas.dataset.dinosaurier = syns.join(' '); // för webbläsarprovet
  }, () => nu.length > 0 && andel() < 1);
  return { visa };
}
