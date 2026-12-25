// KASSERAT PROV (#4977), slås inte ihop. Samma 3D-figur i två skepnader, "myten" och "källorna", delade av ett reglage; en samling med
// alla missuppfattningar i data/missuppfattningar.json; och ett försök med alla på globen samtidigt. Provets egna ord ligger här och
// inte i data/ui, eftersom provet aldrig ska in i appen. Texterna om myterna kommer ur datafilen.
import { THREE } from './globe.js';
import { FORMER } from './figurer.js';
import { gemensamStil } from './figurer-stil.js';
import { hex, dampa, plagg, hallning, manniska, skulpt } from './figurer-skulpt.js';
import { kedja } from './jordens-skulptur.js';
import { t, loadMisconceptions, loadSources, formatEventTime, formatYear, REVIEW } from './model.js';
import { LANG } from './i18n.js';

const ORD = {
  sv: { titel: 'Myten och källorna', myt: 'Myten: stämmer inte', kalla: 'Det källorna säger', bMyt: 'Myten', bDelat: 'Delat', bKalla: 'Källorna', tror: 'Många tror', sager: 'Det källorna säger', ursprung: 'Varifrån kom myten?', stang: 'Stäng', alla: 'Alla myter', glob: 'Visa på globen', dra: 'Dra mellan myten och källorna', ill: 'Illustration, ingen rekonstruktion', kallor: 'Källor', se: 'Jämför myten och källorna', ingress: 'Sådant många tror om historien, vad källorna säger och var myten kom ifrån.', figur: 'Med figur' },
  de: { titel: 'Mythos und Quellen', myt: 'Mythos: stimmt nicht', kalla: 'Das sagen die Quellen', bMyt: 'Mythos', bDelat: 'Geteilt', bKalla: 'Quellen', tror: 'Viele glauben', sager: 'Was die Quellen sagen', ursprung: 'Woher kam der Mythos?', stang: 'Schließen', alla: 'Alle Mythen', glob: 'Auf dem Globus zeigen', dra: 'Zwischen Mythos und Quellen ziehen', ill: 'Illustration, keine Rekonstruktion', kallor: 'Quellen', se: 'Mythos und Quellen vergleichen', ingress: 'Was viele über die Geschichte glauben, was die Quellen sagen und woher der Mythos kam.', figur: 'Mit Figur' },
};
const o = ORD[LANG] ?? ORD.sv;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const klar = (steg) => { if (steg?.next) while (!steg.next().done); };
const mat = f => new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(...dampa(hex(f)), THREE.SRGBColorSpace), roughness: 0.7 });

function horn(sida) {
  const kurva = new THREE.CatmullRomCurve3([[0.07, 1.36, 0], [0.15, 1.375, 0], [0.215, 1.43, 0.005], [0.235, 1.53, 0.01]].map(([x, y, z]) => new THREE.Vector3(sida * x, y, z)));
  const g = new THREE.TubeGeometry(kurva, 28, 0.03, 12), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i <= 28; i++) { kurva.getPointAt(i / 28, c); for (let j = 0; j <= 12; j++) { const n = i * 13 + j; v.fromBufferAttribute(p, n).sub(c).multiplyScalar(1 - 0.93 * i / 28).add(c); p.setXYZ(n, v.x, v.y, v.z); } }
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat(0xa88f63));
}
/** Man i tvåhörnad hatt, helt i en stenton som en staty: ingen porträttlikhet. */
function hattman(fig) {
  const h = hallning({ bage: [[-0.2, 0.9, -0.02], [0.215, 0.9, 0.0]], hand: [[-0.06, 0.93, 0.125], [0.23, 0.72, 0.08]] });
  klar(skulpt(fig, { former: [...manniska(h, { delar: { bal: 'rock', overarm: 'rock', underarm: 'rock', lar: 'byxa', vad: 'stovel', fot: 'stovel' }, tjock: { overarm: 0.012, underarm: 0.01, vad: 0.014, fot: 0.006, lar: 0.008 } }),
    plagg([[0.42, 0.2, 0.15, 0, -0.03], [0.66, 0.16, 0.125, 0, -0.01], [0.85, 0.13, 0.102], [1.02, 0.148, 0.108], [1.12, 0.148, 0.09], [1.18, 0.07, 0.058]], { veck: { n: 6, djup: 0.01 }, del: 'rock' }),
    kedja([[-0.2, 1.36, 0, 0.012], [-0.1, 1.4, 0, 0.045, 1], [0, 1.43, 0, 0.06, 1], [0.1, 1.4, 0, 0.045, 1], [0.2, 1.36, 0, 0.012]], { k: 0.03, del: 'hatt' })],
  farger: { rock: 0x7d8078, byxa: 0xb9b19b, stovel: 0x4a4540, hatt: 0x3f3d3b } }));
}
/** Mätstock med streck per decimeter; en mässingsring i höjden cm. 1,4 enheter är 168 cm. */
const CM = 1.4 / 168;
function stock(fig, cm) {
  const lagg = (g, f, x, y, z) => { const m = new THREE.Mesh(g, mat(f)); m.position.set(x, y, z); fig.add(m); };
  lagg(new THREE.BoxGeometry(0.035, 190 * CM, 0.02), 0xcfc3a3, 0.42, 95 * CM, 0);
  for (let d = 10; d <= 190; d += 10) lagg(new THREE.BoxGeometry(d % 50 ? 0.05 : 0.085, 0.006, 0.024), 0x2b2118, 0.42, d * CM, 0.001);
  lagg(new THREE.BoxGeometry(0.62, 0.012, 0.03), 0xe0a93a, 0.13, cm * CM, 0);
}
const kopia = g => { const k = g.clone(true); return k; };
/** Myterna som har en figur: { myt, kalla } bygger de två skepnaderna, not är en rad under scenen. */
export const FIGURER = {
  'vikingar-hade-horn-pa-hjalmen'() {
    const kalla = new THREE.Group(); klar(FORMER.viking(kalla)); gemensamStil(kalla, 'viking');
    const myt = kopia(kalla); myt.add(horn(-1), horn(1));
    return { myt, kalla, hojd: 1.62 };
  },
  'pestdoktorns-nabbmask'() {
    const myt = new THREE.Group(), kalla = new THREE.Group(); nabbdoktor(myt); lakare1300(kalla);
    return { par: true, myt, kalla, hojd: 1.62, under: { sv: ['Dräkten är ritad efter en bild från Rom 1656', '1347–1351: ingen mask, örtpåse för näsan'] } };
  },
  'napoleon-var-kort'() {
    const bas = new THREE.Group(); hattman(bas);
    const gor = cm => { const g = new THREE.Group(), f = kopia(bas); f.scale.setScalar(cm / 168); f.position.x = -0.06; g.add(f); stock(g, cm); return g; };
    return { par: true, myt: gor(157.5), kalla: gor(168), hojd: 1.62, under: { sv: ['5 fot 2 tum i engelskt mått: 157 cm', '5 fot 2 tum i franskt mått: 167–168 cm'], de: ['5 Fuß 2 Zoll in englischem Maß: 157 cm', '5 Fuß 2 Zoll in französischem Maß: 167–168 cm'] } };
  },
};

/** Pestdoktorn efter bilden från Rom 1656 (BS Historian): rock till fötterna, lågkullig hatt, huva med runda glasögon och lång nedåtböjd näbb, käpp i vänster hand. Bilden är svartvit: tonen är vald. */
function nabbdoktor(fig) {
  const h = hallning({ bage: [[-0.205, 0.9, -0.01], [0.23, 0.92, 0.03]], hand: [[-0.215, 0.7, 0.09], [0.33, 0.86, 0.19]] });
  klar(skulpt(fig, { former: [...manniska(h, { delar: { bal: 'rock', overarm: 'rock', underarm: 'rock', fot: 'sko', huvud: 'huva' }, tjock: { overarm: 0.022, underarm: 0.03, fot: 0.005 } }),
    plagg([[0.05, 0.27, 0.22, 0, -0.01], [0.5, 0.2, 0.16, 0, -0.005], [0.85, 0.15, 0.115], [1.02, 0.155, 0.112], [1.12, 0.15, 0.092], [1.19, 0.08, 0.075]], { veck: { n: 9, djup: 0.018 }, del: 'rock' }),
    plagg([[1.14, 0.12, 0.1], [1.24, 0.085, 0.085], [1.33, 0.083, 0.092], [1.4, 0.06, 0.068]], { k: 0.02, del: 'huva' }),
    kedja([[0, 1.3, 0.08, 0.036], [0, 1.28, 0.15, 0.028], [0, 1.235, 0.22, 0.018], [0, 1.175, 0.265, 0.007]], { k: 0.012, del: 'nabb' }),
    plagg([[1.372, 0.17, 0.17], [1.386, 0.168, 0.168]], { del: 'hatt' }), plagg([[1.38, 0.085, 0.09], [1.44, 0.08, 0.085], [1.455, 0.06, 0.065]], { del: 'hatt' })],
  farger: { rock: 0x5d574e, huva: 0x6d655a, nabb: 0xa3977f, hatt: 0x3b3732, sko: 0x3a3029 },
  foremal(b) { b.stav([0.37, 0.005, 0.24], [0.325, 1.0, 0.185], 0.009, 0x8a6a42); for (const t of [-1, 1]) { b.lagg(new THREE.SphereGeometry(0.021, 14, 10), 0x9fb4bd, { pos: [t * 0.038, 1.325, 0.083], skala: [1, 1, 0.5] }); b.lagg(new THREE.TorusGeometry(0.022, 0.005, 6, 18), 0x2f2a25, { pos: [t * 0.038, 1.325, 0.087] }); } } }));
}
/** Läkare på 1300-talet, en tolkning: röd och blå dräkt som Chaucers läkare, örtpåse för näsan (Münster), bart ansikte. */
function lakare1300(fig) {
  const h = hallning({ bage: [[-0.23, 0.93, 0.08], [0.21, 0.89, -0.01]], hand: [[-0.075, 1.2, 0.15], [0.23, 0.72, 0.1]] });
  klar(skulpt(fig, { former: [...manniska(h, { delar: { bal: 'rod', overarm: 'bla', underarm: 'rod', fot: 'sko' }, tjock: { overarm: 0.02, underarm: 0.012, fot: 0.005 } }),
    plagg([[0.05, 0.25, 0.2, 0, -0.01], [0.5, 0.185, 0.15], [0.85, 0.135, 0.105], [1.02, 0.15, 0.108], [1.12, 0.148, 0.09], [1.18, 0.07, 0.06]], { veck: { n: 10, djup: 0.017 }, del: 'rod' }),
    plagg([[0.72, 0.185, 0.145, 0, -0.012], [0.95, 0.17, 0.12], [1.1, 0.165, 0.1], [1.2, 0.078, 0.07]], { veck: { n: 8, djup: 0.014, fas: 1 }, del: 'bla' }),
    plagg([[1.335, 0.076, 0.084], [1.385, 0.074, 0.08], [1.415, 0.045, 0.05]], { del: 'mossa' }),
    kedja([[-0.03, 1.225, 0.135, 0.03], [-0.025, 1.262, 0.115, 0.018]], { k: 0.012, del: 'pase' })],
  farger: { rod: 0xa5402f, bla: 0x3f5f8c, mossa: 0x8c3a2c, sko: 0x3a3029, pase: 0xd8c79c } }));
}
/** Utkast bara för provet: skrivet efter historikernas öppnade källor (förstudien #4977), inte källgranskat för appen. */
const UTKAST = [{ id: 'pestdoktorns-nabbmask', events: ['digerdoden'], review: 'draft', sources: [],
  claim: { sv: 'Läkare med näbbmask gick runt under digerdöden.' }, trueClaim: { sv: 'Näbbmasken finns på bild först på 1600-talet, långt efter digerdöden.' },
  truth: { sv: 'Under digerdöden 1347–1351 bar läkare ingen mask. De höll påsar med örter för näsan. De äldsta säkra bilderna av näbbmasken är från Rom 1656. Forskarna är oense om hur mycket den användes, eller om den användes alls.' },
  origin: { sv: 'Källorna säger inte hur masken hamnade i digerdöden. En forskare menar att dagens bild av pestdoktorn är hopsatt av minst tre olika källor från 1600- och 1700-talen.' },
  lankar: [['Universität Münster', 'https://www.uni-muenster.de/Religion-und-Politik/en/aktuelles/schwerpunkte/epidemien/03_Thema_Masken.shtml'], ['BS Historian', 'https://bshistorian.wordpress.com/2020/03/24/mask-of-the-plague-doctor/'], ['Mattie 2023', 'https://api.crossref.org/works/10.1163/26667711-bja10033']] }];

const CSS = `
.mf{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(5,9,13,.72);padding:16px}
.mf[hidden]{display:none}
.mf-ruta{width:min(1040px,100%);max-height:min(720px,100%);display:grid;grid-template-rows:auto minmax(0,1fr);background:var(--night-2);border:1px solid var(--line);border-radius:12px;overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,.6)}
.mf-huvud{display:flex;align-items:center;gap:12px;padding:8px 10px 8px 20px;border-bottom:1px solid var(--line)}
.mf-huvud h2{margin:0;flex:1;font:400 22px/1.15 var(--f-display);color:var(--parchment)}
.mf-huvud button,.mf-fot button,.mf-val button{min-height:44px;padding:0 14px;border:1px solid var(--control-line);border-radius:8px;background:none;color:var(--parchment);font:600 14px/1.2 var(--f-body);cursor:pointer}
.mf button:focus-visible,.mf input:focus-visible,.mf summary:focus-visible{outline:2px solid var(--brass-light);outline-offset:2px}
.mf-kropp{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);min-height:0}
.mf-scen{position:relative;background:var(--night)}
.mf-duk{position:relative;height:min(520px,66vh);touch-action:pan-y;cursor:ew-resize;overflow:hidden}
.mf-duk canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.mf-bak{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 88%,#24465c 0,#13283a 46%,var(--night) 100%)}
.mf-bak.myt{background:repeating-linear-gradient(-52deg,rgba(64,44,20,.17) 0 2px,transparent 2px 11px),radial-gradient(ellipse at 50% 80%,#e3d3ad 0,#cbb68a 70%,#b39b6c 100%)}
.mf-delning{position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;background:var(--brass);pointer-events:none}
.mf-delning::after{content:'';position:absolute;left:50%;bottom:8px;width:44px;height:44px;margin:0 -22px;border-radius:50%;background:var(--night-2);border:2px solid var(--brass);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d6b06a' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 7l-5 5 5 5M15 7l5 5-5 5'/%3E%3C/svg%3E");background-size:26px;background-repeat:no-repeat;background-position:center}
.mf-skylt{position:absolute;top:12px;max-width:calc(50% - 20px);box-sizing:border-box;font:400 19px/1.15 var(--f-display);padding:7px 12px 8px;border-radius:6px;pointer-events:none;transition:opacity .2s}
.mf-skylt.myt{left:14px;background:#3a2a16;color:#f3e6c6;font-style:italic}.mf-skylt.kalla{right:14px;background:var(--night);color:var(--brass-light);border:1px solid var(--brass)}
.mf-under{position:absolute;bottom:10px;max-width:calc(50% - 40px);box-sizing:border-box;font:600 13px/1.35 var(--f-body);margin:0;padding:5px 8px;border-radius:5px;pointer-events:none;transition:opacity .2s}
.mf-under.myt{left:12px;background:#3a2a16;color:#f3e6c6}.mf-under.kalla{right:12px;background:var(--night);color:var(--parchment);text-align:right}
.mf-val{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:10px 12px 6px}
.mf-val input{width:100%;height:44px;margin:0;accent-color:var(--brass);cursor:pointer}
.mf-val button[aria-pressed=true]{background:var(--brass);border-color:var(--brass);color:#1d1408}
.mf-ill{margin:0;padding:0 14px 10px;color:var(--parchment-dim);font:400 13px/1.4 var(--f-body);text-align:center}
.mf-text{overflow-y:auto;padding:20px 24px 18px;color:var(--parchment);font:400 16px/1.55 var(--f-body)}
.mf-plats{margin:0 0 8px;color:var(--parchment-dim);font:400 13px/1.4 var(--f-mono)}
.mf-text h3.mf-ratt{margin:0 0 10px;font:400 27px/1.2 var(--f-display);color:var(--parchment);text-wrap:balance}
.mf-tror{margin:0;padding:9px 12px;border-radius:7px;color:#f3e6c6;background:repeating-linear-gradient(-52deg,rgba(214,176,106,.10) 0 2px,transparent 2px 11px),#3a2a16}.mf-tror span{font-style:italic}
.mf-duk input{position:absolute;left:0;right:0;bottom:6px;width:100%;height:48px;margin:0;opacity:0;pointer-events:none}.mf-duk:has(input:focus-visible) .mf-delning::after{outline:3px solid var(--brass-light);outline-offset:3px}
.mf-delning.fast::after{display:none}
.mf-kort em{font:italic 400 14px/1.4 var(--f-body);color:var(--parchment-dim)}
.mf-text h3{margin:16px 0 4px;font:600 14px/1.3 var(--f-body);color:var(--brass)}
.mf-text h3+p,.mf-text details p{margin:0}.mf-text details{margin-top:14px;border-top:1px solid var(--line)}
.mf-text summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font:600 15px/1.3 var(--f-body)}
.mf-text .src{margin-top:12px;font-size:14px;color:var(--parchment-dim)}.mf-text .src a{color:var(--brass-light)}
.mf-fot{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.mf-lista{overflow-y:auto;padding:16px 20px 22px}
.mf-lista>p{margin:0 0 14px;max-width:62ch;color:var(--parchment);font:400 16px/1.5 var(--f-body)}
.mf-kort{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:12px}
.mf-kort button{width:100%;height:100%;min-height:128px;display:flex;flex-direction:column;justify-content:flex-start;gap:8px;text-align:left;padding:14px;border:1px solid var(--line);border-radius:9px;background:var(--night-3);color:var(--parchment);cursor:pointer}
.mf-kort button:hover{border-color:var(--brass)}
.mf-kort b{font:400 19px/1.22 var(--f-display)}.mf-kort span{font:400 13px/1.4 var(--f-mono);color:var(--parchment-dim)}
.mf-kort .figur button{padding:0;overflow:hidden}.mf-kort .figur img{width:100%;height:190px;object-fit:cover;display:block}
.mf-kort .figur b,.mf-kort .figur span,.mf-kort .figur em{padding:0 14px}.mf-kort .figur em{padding-bottom:14px}
.mf-mini{display:block;width:100%;margin:10px 0 4px;padding:0;border:1px solid var(--card-accent,var(--brass));border-radius:8px;overflow:hidden;background:var(--night-2);color:var(--parchment);cursor:pointer;text-align:left}
.mf-mini img{display:block;width:100%;height:150px;object-fit:cover}.mf-mini span{display:flex;align-items:center;min-height:44px;padding:0 12px;font:600 14px/1.3 var(--f-body)}
@media(max-width:760px){.mf{padding:0}.mf-ruta{height:100%;max-height:none;border:0;border-radius:0}
.mf-kropp{grid-template-columns:minmax(0,1fr);overflow-y:auto;align-content:start}.mf-text{overflow:visible;padding:14px 16px 24px}.mf-duk{height:min(380px,48vh)}
.mf-huvud{padding-left:16px}.mf-huvud h2{font-size:20px}.mf-text h3.mf-ratt{font-size:23px}.mf-skylt{font-size:17px}.mf-under{font-size:12px}.mf-kort{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mf-kort b{font-size:17px}.mf-lista{padding:14px 12px}.mf-kort button{padding:11px}.mf-kort .figur img{height:140px}.mf-kort .figur b,.mf-kort .figur span,.mf-kort .figur em{padding-inline:11px}}
`;

export async function createMissforstand(app) {
  const { data, registry } = app;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  await Promise.all([loadMisconceptions(), loadSources()]);
  const poster = [...data.misconceptions, ...UTKAST], src = data.srcById ?? Object.fromEntries((data.sources ?? []).map(s => [s.id, s]));
  const handelse = m => data.byId[m.events?.[0]];
  const plats = m => { const e = handelse(m); return e ? `${t(e.place)}, ${formatEventTime(e)}` : formatYear(m.year); };

  const rot = document.createElement('div');
  rot.className = 'mf'; rot.hidden = true; rot.setAttribute('role', 'dialog'); rot.setAttribute('aria-modal', 'true'); rot.setAttribute('aria-labelledby', 'mf-titel');
  document.body.append(rot);
  let fokus = null, r3 = null, scen = null;
  const byggda = {};
  const figur = id => (FIGURER[id] ? byggda[id] ??= FIGURER[id]() : null);

  /** Ritar myten till vänster om andel och källorna till höger, med samma kamera, så att figuren delas mitt itu. */
  function rita(canvas, f, andel, vrid, b, h, dpr) {
    const asp = (f.par ? b / 2 : b) / h; if (f.par) andel = 0.5;
    r3 ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r3.setPixelRatio(dpr); r3.setSize(b, h, false); r3.setClearColor(0, 0); r3.setScissorTest(false); r3.clear();
    const kam = new THREE.PerspectiveCamera(24, asp, 0.1, 20), mitt = f.hojd * 0.5, avst = f.hojd * 0.62 / Math.tan(12 * Math.PI / 180) * Math.max(1, (f.par ? 0.62 : 0.86) / asp);
    kam.position.set(0, mitt + 0.25, avst); kam.lookAt(0, mitt - 0.02, 0);
    r3.setScissorTest(true);
    for (const [namn, x, w] of [['myt', 0, b * andel], ['kalla', b * andel, b * (1 - andel)]]) {
      if (w < 1) continue;
      const s = new THREE.Scene();
      s.add(new THREE.HemisphereLight(0xfff4e0, 0x4a4436, 1.5));
      const sol = new THREE.DirectionalLight(0xfff0d6, 2.4); sol.position.set(-1.6, 2.6, 2.4); s.add(sol);
      const kant = new THREE.DirectionalLight(0x9fc4e6, 1.1); kant.position.set(2, 1.4, -1.6); s.add(kant);
      const mark = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 }));
      mark.rotation.x = -Math.PI / 2; mark.scale.set(1.15, 0.6, 1); mark.position.y = 0.002; s.add(mark);
      f[namn].rotation.y = vrid; s.add(f[namn]);
      r3.setScissor(x, 0, w, h); if (f.par) r3.setViewport(namn === 'myt' ? 0 : b / 2, 0, b / 2, h); else r3.setViewport(0, 0, b, h); r3.render(s, kam);
    }
    canvas.width = b * dpr; canvas.height = h * dpr; canvas.getContext('2d').drawImage(r3.domElement, 0, 0);
  }
  /** Stillbild med båda halvorna och deras bakgrunder, till samlingen och faktarutan. */
  function stillbild(id, b = 520, h = 300) {
    const f = figur(id), c = document.createElement('canvas'), ut = document.createElement('canvas');
    rita(c, f, 0.5, -0.35, b, h, 1); ut.width = b; ut.height = h;
    const x = ut.getContext('2d'); x.fillStyle = '#d2be93'; x.fillRect(0, 0, b / 2, h); x.fillStyle = '#17303f'; x.fillRect(b / 2, 0, b / 2, h);
    x.strokeStyle = 'rgba(64,44,20,.2)'; x.lineWidth = 2; x.save(); x.beginPath(); x.rect(0, 0, b / 2, h); x.clip();
    for (let i = -h; i < b; i += 12) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h * 0.8, 0); x.stroke(); } x.restore();
    x.drawImage(c, 0, 0); x.fillStyle = '#d6b06a'; x.fillRect(b / 2 - 1.5, 0, 3, h);
    return ut.toDataURL('image/jpeg', 0.86);
  }

  function visa(html) {
    if (rot.hidden) fokus = document.activeElement;
    rot.innerHTML = `<div class="mf-ruta">${html}</div>`; rot.hidden = false;
    rot.querySelector('.mf-stang').addEventListener('click', stang);
    rot.querySelector('.mf-stang').focus({ preventScroll: true });
  }
  function stang() { rot.hidden = true; rot.innerHTML = ''; scen = null; fokus?.focus?.(); }
  rot.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); stang(); } });
  rot.addEventListener('click', e => { if (e.target === rot) stang(); });
  const huvud = (titel, extra = '') => `<div class="mf-huvud"><h2 id="mf-titel">${esc(titel)}</h2>${extra}<button type="button" class="mf-stang">${esc(o.stang)}</button></div>`;

  function samling() {
    const ordnade = [...poster].sort((a, b) => (handelse(a)?.start ?? a.year) - (handelse(b)?.start ?? b.year));
    visa(`${huvud(o.titel)}<div class="mf-lista"><p>${esc(o.ingress)}</p><ul class="mf-kort">${ordnade.map(m => `<li class="${FIGURER[m.id] ? 'figur' : ''}"><button type="button" data-id="${esc(m.id)}">${FIGURER[m.id] ? `<img alt="" src="${stillbild(m.id)}">` : ''}<span>${esc(plats(m))}</span><b>${esc(t(m.trueClaim))}</b><em>${esc(o.tror)}: ${esc(t(m.claim))}</em></button></li>`).join('')}</ul></div>`);
    rot.querySelector('.mf-kort').addEventListener('click', e => { const b = e.target.closest('button'); if (b) kort(b.dataset.id); });
  }

  function kort(id, andel = 0.5) {
    const m = poster.find(x => x.id === id), f = figur(id), e = handelse(m), under = f?.under?.[LANG] ?? f?.under?.sv;
    const kallor = m.sources.map(s => src[s]).filter(Boolean).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(', ') || (m.lankar ?? []).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(', ');
    visa(`${huvud(o.titel, `<button type="button" class="mf-alla">${esc(o.alla)}</button>`)}<div class="mf-kropp"${f ? '' : ' style="grid-template-columns:1fr"'}>
      ${f ? `<div class="mf-scen"><div class="mf-duk"><div class="mf-bak"></div><div class="mf-bak myt"></div><canvas aria-hidden="true"></canvas><div class="mf-delning${f.par ? ' fast' : ''}"></div>${f.par ? '' : `<input type="range" min="0" max="86" step="1" aria-label="${esc(o.dra)}">`}
        <span class="mf-skylt myt">${esc(o.myt)}</span><span class="mf-skylt kalla">${esc(o.kalla)}</span>${under ? `<p class="mf-under myt">${esc(under[0])}</p><p class="mf-under kalla">${esc(under[1])}</p>` : ''}</div>
        ${f.par ? '' : `<div class="mf-val"><button type="button" data-a="0.86">${esc(o.bMyt)}</button><button type="button" data-a="0.5">${esc(o.bDelat)}</button><button type="button" data-a="0">${esc(o.bKalla)}</button></div>`}<p class="mf-ill">${esc(o.ill)}</p></div>` : ''}
      <div class="mf-text"><p class="mf-plats">${esc(plats(m))}</p><h3 class="mf-ratt">${esc(t(m.trueClaim))}</h3><p class="mf-tror"><b>${esc(o.tror)}:</b> <span>${esc(t(m.claim))}</span></p>
        <h3>${esc(o.sager)}</h3><p>${esc(t(m.young?.truth ?? m.truth))}</p>
        <h3>${esc(o.ursprung)}</h3><p>${esc(t(m.young?.origin ?? m.origin))}</p><p class="src">${esc(o.kallor)}: ${kallor}</p>
        ${e ? `<div class="mf-fot"><button type="button" class="mf-glob">${esc(o.glob)}</button></div>` : ''}</div></div>`);
    rot.querySelector('.mf-alla').addEventListener('click', samling);
    rot.querySelector('.mf-glob')?.addEventListener('click', () => { stang(); app.select(e.id); });
    if (!f) return;
    const duk = rot.querySelector('.mf-duk'), canvas = duk.querySelector('canvas'), reg = rot.querySelector('input'), knappar = [...rot.querySelectorAll('.mf-val button')];
    let vrid = -0.35, vantar = false;
    const uppdatera = () => {
      vantar = false; if (!duk.isConnected) return;
      rita(canvas, f, andel, vrid, duk.clientWidth, duk.clientHeight, Math.min(2, devicePixelRatio));
      duk.querySelector('.mf-bak.myt').style.clipPath = `inset(0 ${100 - andel * 100}% 0 0)`;
      duk.querySelector('.mf-delning').style.left = `${andel * 100}%`;
      for (const [n, syns] of [['myt', andel > 0.42], ['kalla', andel < 0.58]]) duk.querySelectorAll(`.${n}:not(.mf-bak)`).forEach(x => { x.style.opacity = syns ? 1 : 0; });
      if (reg) { reg.value = Math.round(andel * 100); reg.setAttribute('aria-valuetext', `${Math.round(andel * 100)} % ${o.bMyt}`); }
      for (const b of knappar) b.setAttribute('aria-pressed', String(Math.abs(andel - Number(b.dataset.a)) < 0.02));
    };
    const satt = a => { andel = Math.max(0, Math.min(0.86, a)); if (!vantar) { vantar = true; requestAnimationFrame(uppdatera); } };
    reg?.addEventListener('input', () => satt(reg.value / 100));
    knappar.forEach(b => b.addEventListener('click', () => satt(Number(b.dataset.a))));
    if (f.par) { uppdatera(); return; }
    const pek = e => { const b = duk.getBoundingClientRect(); satt((e.clientX - b.left) / b.width); };
    duk.addEventListener('pointerdown', e => { duk.setPointerCapture(e.pointerId); pek(e); });
    duk.addEventListener('pointermove', e => { if (e.buttons && (e.pointerType === 'mouse' || Math.abs(e.movementX) > Math.abs(e.movementY))) pek(e); });
    new ResizeObserver(() => satt(andel)).observe(duk);
    uppdatera(); scen = { satt };
  }

  // Alternativ i faktarutan: en stillbild i rutan "Vanlig missuppfattning" som öppnar jämförelsen
  const ruta = document.getElementById('detail');
  const laggIn = () => ruta.querySelectorAll('.detail-myth:not([data-mf])').forEach(a => {
    a.dataset.mf = '1'; if (!FIGURER[a.dataset.myth]) return;
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'mf-mini', innerHTML: `<img alt="" src="${stillbild(a.dataset.myth, 560, 260)}"><span>${esc(o.se)}</span>` });
    b.addEventListener('click', () => kort(a.dataset.myth)); a.querySelector('h4').after(b);
  });
  new MutationObserver(laggIn).observe(ruta, { childList: true, subtree: true });

  // Alternativ som lager: alla myter på globen, oberoende av året
  let pa = false;
  registry.add({ id: 'prov-missforstand', z: 90, drawOverlay(ctx, W, H) {
    if (!pa) return;
    const k = W / 2048; ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${26 * k}px "IM Fell English", serif`;
    for (const m of poster) {
      const e = handelse(m), c = e?.location?.coordinates ?? m.location?.coordinates; if (!c) continue;
      const x = (c[0] + 180) / 360 * W, y = (90 - c[1]) / 180 * H, sx = 1 / Math.max(0.3, Math.cos(c[1] * Math.PI / 180));
      ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); ctx.beginPath(); ctx.arc(0, 0, 17 * k, 0, 7); ctx.fillStyle = '#3a2a16'; ctx.fill(); ctx.lineWidth = 2.5 * k; ctx.strokeStyle = '#d6b06a'; ctx.stroke(); ctx.fillStyle = '#f3e6c6'; ctx.fillText('?', 0, k); ctx.restore();
    }
    ctx.restore();
  } });
  return { samling, kort, valj: id => app.select(id), satt: a => scen?.satt(a), lager: v => { pa = v; app.refresh(); }, figurer: Object.keys(FIGURER) };
}
