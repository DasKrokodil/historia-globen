// Figurerna i Myten och källorna (#4977): vad varje figur är och hur två skepnader ritas bredvid varandra eller i samma kropp.
// Vilken missuppfattning som visar vilka figurer står i data/missuppfattningar.json (fältet compare), inte här.
import { THREE } from './globe.js';
import { kedja } from './jordens-skulptur.js';
import { plagg, hallning, manniska, skulpt } from './figurer-skulpt.js';
import { krigare } from './figurer-krigare.js';

const HOJD = 1.62; // figurerna är cirka 1,4 enheter höga; resten är luft och hatt
const mat = f => new THREE.MeshStandardMaterial({ color: f, roughness: 0.8, metalness: 0 });

/** Ett horn: ett böjt rör som smalnar av mot spetsen. */
function horn(sida) {
  const kurva = new THREE.CatmullRomCurve3([[0.07, 1.36, 0], [0.15, 1.375, 0], [0.215, 1.43, 0.005], [0.235, 1.53, 0.01]].map(([x, y, z]) => new THREE.Vector3(sida * x, y, z)));
  const g = new THREE.TubeGeometry(kurva, 28, 0.03, 12), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i <= 28; i++) {
    kurva.getPointAt(i / 28, c);
    for (let j = 0; j <= 12; j++) { const n = i * 13 + j; v.fromBufferAttribute(p, n).sub(c).multiplyScalar(1 - 0.93 * i / 28).add(c); p.setXYZ(n, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat(0xa88f63));
}

/** Man i tvåhörnad hatt, helt i en stenton som en staty: inga ansiktsdrag och ingen porträttlikhet (DasKrokodils ja 2026-12-25). */
function* hattman(fig) {
  const h = hallning({ bage: [[-0.2, 0.9, -0.02], [0.215, 0.9, 0.0]], hand: [[-0.06, 0.93, 0.125], [0.23, 0.72, 0.08]] });
  yield* skulpt(fig, {
    former: [
      ...manniska(h, { delar: { bal: 'rock', overarm: 'rock', underarm: 'rock', lar: 'byxa', vad: 'stovel', fot: 'stovel' }, tjock: { overarm: 0.012, underarm: 0.01, vad: 0.014, fot: 0.006, lar: 0.008 } }),
      plagg([[0.42, 0.2, 0.15, 0, -0.03], [0.66, 0.16, 0.125, 0, -0.01], [0.85, 0.13, 0.102], [1.02, 0.148, 0.108], [1.12, 0.148, 0.09], [1.18, 0.07, 0.058]], { veck: { n: 6, djup: 0.01 }, del: 'rock' }),
      kedja([[-0.2, 1.36, 0, 0.012], [-0.1, 1.4, 0, 0.045, 1], [0, 1.43, 0, 0.06, 1], [0.1, 1.4, 0, 0.045, 1], [0.2, 1.36, 0, 0.012]], { k: 0.03, del: 'hatt' }),
    ],
    farger: { rock: 0x7d8078, byxa: 0xb9b19b, stovel: 0x4a4540, hatt: 0x3f3d3b },
  });
}

/** Figuren i längden cm bredvid en mätstock med streck per decimeter och en mässingsribba i hans höjd. 1,4 enheter är 168 cm. */
const CM = 1.4 / 168;
function* medStock(fig, cm) {
  const man = new THREE.Group();
  yield* hattman(man);
  man.scale.setScalar(cm / 168); man.position.x = -0.06; fig.add(man);
  const lagg = (g, f, x, y, z) => { const m = new THREE.Mesh(g, mat(f)); m.position.set(x, y, z); fig.add(m); };
  lagg(new THREE.BoxGeometry(0.035, 190 * CM, 0.02), 0xcfc3a3, 0.42, 95 * CM, 0);
  for (let d = 10; d <= 190; d += 10) lagg(new THREE.BoxGeometry(d % 50 ? 0.05 : 0.085, 0.006, 0.024), 0x2b2118, 0.42, d * CM, 0.001);
  lagg(new THREE.BoxGeometry(0.62, 0.012, 0.03), 0xe0a93a, 0.13, cm * CM, 0);
}

/** Pestdoktorn efter sticket från Rom 1656: rock till fötterna, hatt, huva med glasögon, näbb och stav. Sticket är svartvitt, så färgerna är valda. */
function* nabbdoktor(fig) {
  const h = hallning({ bage: [[-0.205, 0.9, -0.01], [0.23, 0.92, 0.03]], hand: [[-0.215, 0.7, 0.09], [0.33, 0.86, 0.19]] });
  yield* skulpt(fig, {
    former: [
      ...manniska(h, { delar: { bal: 'rock', overarm: 'rock', underarm: 'rock', fot: 'sko', huvud: 'huva' }, tjock: { overarm: 0.022, underarm: 0.03, fot: 0.005 } }),
      plagg([[0.05, 0.27, 0.22, 0, -0.01], [0.5, 0.2, 0.16, 0, -0.005], [0.85, 0.15, 0.115], [1.02, 0.155, 0.112], [1.12, 0.15, 0.092], [1.19, 0.08, 0.075]], { veck: { n: 9, djup: 0.018 }, del: 'rock' }),
      plagg([[1.14, 0.12, 0.1], [1.24, 0.085, 0.085], [1.33, 0.083, 0.092], [1.4, 0.06, 0.068]], { k: 0.02, del: 'huva' }),
      kedja([[0, 1.3, 0.08, 0.036], [0, 1.28, 0.15, 0.028], [0, 1.235, 0.22, 0.018], [0, 1.175, 0.265, 0.007]], { k: 0.012, del: 'nabb' }),
      plagg([[1.372, 0.17, 0.17], [1.386, 0.168, 0.168]], { del: 'hatt' }),
      plagg([[1.38, 0.085, 0.09], [1.44, 0.08, 0.085], [1.455, 0.06, 0.065]], { del: 'hatt' }),
    ],
    farger: { rock: 0x5d574e, huva: 0x6d655a, nabb: 0xa3977f, hatt: 0x3b3732, sko: 0x3a3029 },
    foremal(b) {
      b.stav([0.37, 0.005, 0.24], [0.325, 1.0, 0.185], 0.009, 0x8a6a42);
      for (const t of [-1, 1]) {
        b.lagg(new THREE.SphereGeometry(0.021, 14, 10), 0x9fb4bd, { pos: [t * 0.038, 1.325, 0.083], skala: [1, 1, 0.5] });
        b.lagg(new THREE.TorusGeometry(0.022, 0.005, 6, 18), 0x2f2a25, { pos: [t * 0.038, 1.325, 0.087] });
      }
    },
  });
}

/** Läkare under digerdöden: örtpåsen för näsan är belagd (Universität Münster). Dräkten i rött och blått är en tolkning efter Chaucers diktade läkare. */
function* lakare(fig) {
  const h = hallning({ bage: [[-0.23, 0.93, 0.08], [0.21, 0.89, -0.01]], hand: [[-0.075, 1.2, 0.15], [0.23, 0.72, 0.1]] });
  yield* skulpt(fig, {
    former: [
      ...manniska(h, { delar: { bal: 'rod', overarm: 'bla', underarm: 'rod', fot: 'sko' }, tjock: { overarm: 0.02, underarm: 0.012, fot: 0.005 } }),
      plagg([[0.05, 0.25, 0.2, 0, -0.01], [0.5, 0.185, 0.15], [0.85, 0.135, 0.105], [1.02, 0.15, 0.108], [1.12, 0.148, 0.09], [1.18, 0.07, 0.06]], { veck: { n: 10, djup: 0.017 }, del: 'rod' }),
      plagg([[0.72, 0.185, 0.145, 0, -0.012], [0.95, 0.17, 0.12], [1.1, 0.165, 0.1], [1.2, 0.078, 0.07]], { veck: { n: 8, djup: 0.014, fas: 1 }, del: 'bla' }),
      plagg([[1.335, 0.076, 0.084], [1.385, 0.074, 0.08], [1.415, 0.045, 0.05]], { del: 'mossa' }),
      kedja([[-0.03, 1.225, 0.135, 0.03], [-0.025, 1.262, 0.115, 0.018]], { k: 0.012, del: 'pase' }),
    ],
    farger: { rod: 0xa5402f, bla: 0x3f5f8c, mossa: 0x8c3a2c, sko: 0x3a3029, pase: 0xd8c79c },
  });
}

/** Namnen som compare.myth.figure och compare.sources.figure får ha (samma lista i schemas/missuppfattning.schema.json). Varje figur byggs i små steg. */
export const MYTFIGURER = {
  viking: fig => krigare().viking(fig),
  * 'viking-horned'(fig) { yield* krigare().viking(fig); fig.add(horn(-1), horn(1)); },
  'hat-man-157': fig => medStock(fig, 157.5),
  'hat-man-168': fig => medStock(fig, 168),
  'beak-doctor': nabbdoktor,
  'herb-doctor': lakare,
};

const byggda = new Map();
/** Figuren som ett löfte. Bygget delas upp mellan bildrutorna, så att sidan inte hackar, och görs en gång per besök. */
export function byggFigur(namn) {
  if (!byggda.has(namn)) byggda.set(namn, (async () => {
    const fig = new THREE.Group(), steg = MYTFIGURER[namn](fig);
    for (let slut = performance.now() + 10; !steg.next().done;) if (performance.now() > slut) { await new Promise(r => setTimeout(r)); slut = performance.now() + 10; }
    return fig;
  })());
  return byggda.get(namn);
}

let r3 = null;
/** Lämnar tillbaka WebGL-ytan: webbläsaren har ett tak för hur många som får finnas, och globen behöver sin. */
export function slappYta() { if (r3) { r3.dispose(); r3.forceContextLoss(); r3 = null; } }

/** Ritar myten till vänster och källorna till höger på canvas. delad: samma kropp skuren vid andel (0–1); annars två hela figurer. lyft: pixlar uppåt, så att fötterna syns ovanför bildtexten. */
export function ritaPar(canvas, { myt, kalla, delad, andel = 0.5, vrid = -0.35, lyft = 0, b, h, dpr = 1 }) {
  if (!delad) andel = 0.5;
  const asp = (delad ? b : b / 2) / h;
  r3 ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r3.setPixelRatio(dpr); r3.setSize(b, h, false); r3.setClearColor(0, 0); r3.setScissorTest(false); r3.clear();
  const kam = new THREE.PerspectiveCamera(24, asp, 0.1, 20), mitt = HOJD * 0.5;
  kam.position.set(0, mitt + 0.25, HOJD * 0.62 / Math.tan(12 * Math.PI / 180) * Math.max(1, (delad ? 0.86 : 0.62) / asp));
  kam.lookAt(0, mitt - 0.02, 0);
  if (lyft) kam.setViewOffset(delad ? b : b / 2, h, 0, lyft, delad ? b : b / 2, h);
  r3.setScissorTest(true);
  for (const [fig, x, w] of [[myt, 0, b * andel], [kalla, b * andel, b * (1 - andel)]]) {
    if (w < 1) continue;
    const s = new THREE.Scene();
    s.add(new THREE.HemisphereLight(0xfff4e0, 0x4a4436, 1.5));
    const sol = new THREE.DirectionalLight(0xfff0d6, 2.4); sol.position.set(-1.6, 2.6, 2.4);
    const kant = new THREE.DirectionalLight(0x9fc4e6, 1.1); kant.position.set(2, 1.4, -1.6);
    const skugga = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 }));
    skugga.rotation.x = -Math.PI / 2; skugga.scale.set(1.15, 0.6, 1); skugga.position.y = 0.002;
    fig.rotation.y = vrid; s.add(sol, kant, skugga, fig);
    r3.setScissor(x, 0, w, h);
    if (delad) r3.setViewport(0, 0, b, h); else r3.setViewport(x, 0, b / 2, h);
    r3.render(s, kam);
    skugga.geometry.dispose(); skugga.material.dispose();
  }
  canvas.width = Math.round(b * dpr); canvas.height = Math.round(h * dpr);
  canvas.getContext('2d').drawImage(r3.domElement, 0, 0);
}
