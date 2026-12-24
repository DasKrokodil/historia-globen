// Provläget 3D-figurer (#4494, ?prova=figurer): figurer som objekt ovanpå klotet. Kartbilden är oförändrad (beslut 1 och 4).
// (1) små skepp på resor vars etapp har ett källbelagt färdsätt mode "ship" (#2598, #2600), (2) en puls där en etapp slutar,
// (3) knappen Följ skeppet, (4) en pärla som glider längs Samtidigt-bågarna en gång när de tänds. Skeppen är egna enkla former
// byggda i koden, alltså illustrationer och inga rekonstruktioner. Utan provläget hämtas inte ens modulen.
// Läget räknas ur vägen och året (linjelagret), inte ur en egen klocka. Lugn rörelse och prefers-reduced-motion: skeppet står
// stilla, ingen puls och ingen pärla, och kameran hoppar direkt.
// (5) Spela resan (#4679): följer resan, så att tiden räknas i dagar, och ger varje sjöetapp LEG_SECONDS sekunder.
// (6) Det platta skeppstecknet döljs för de skepp som ritas i 3D (inte i Platt karta, där inga 3D-skepp finns).
// (7) Stilla figurer (#4681): händelser med fältet figure (i dag Cheopspyramiden) får en figur i markörens ställe.
import { THREE, R, latLonToVec3 } from './globe.js';
import { CAT, edtfHasDays } from './model.js';
import { ui } from './i18n.js';

const SHIP_PX = 42;        // skeppets längd på skärmen
const MAX_SHIPS = 8, MAX_SHIPS_NARROW = 4;
const PULSE_MS = 1400, BEAD_MS = 1800;
const LEG_SECONDS = 7;     // Spela resan (#4679): så lång tid tar en sjöetapp, oberoende av vald fart
const GAP_SECONDS = 1;     // liggetiden i hamn mellan två etapper
const TILT_DEG = 16;       // följekameran siktar så här långt söder om skeppet, så att det ses lite snett
const RISE_MS = 3000;      // en stilla figur reser sig så länge när dess händelse kommer i bild (#4681)
const KLUSTER_LYFT = 24;   // px: så långt ovanför ett kluster en stilla figur ställs
const FIGUR_ANDEL = 0.12;  // en stilla figurs bredd som andel av klotets radie på skärmen
const narrow = matchMedia('(max-width: 760px)');
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');
const UP = new THREE.Vector3(0, 1, 0);

/** Skeppets delar. +z är fören, +y masterna, längden är 1. */
function byggSkepp(farg) {
  const skepp = new THREE.Group();
  const lambert = (color, extra) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, ...extra });
  const del = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    skepp.add(m);
    return m;
  };
  const skrov = new THREE.Shape();
  skrov.moveTo(-0.16, -0.46); skrov.lineTo(0.16, -0.46); skrov.quadraticCurveTo(0.24, 0.1, 0, 0.54); skrov.quadraticCurveTo(-0.24, 0.1, -0.16, -0.46);
  const geo = new THREE.ExtrudeGeometry(skrov, { depth: 0.16, bevelEnabled: false });
  geo.rotateX(Math.PI / 2); // formens y blir z (framåt) och djupet går nedåt
  del(geo, lambert(0x5a3b1e), 0, 0.16, 0);
  del(new THREE.BoxGeometry(0.3, 0.09, 0.2), lambert(0x6e4a26), 0, 0.2, -0.34); // akterkastellet
  const mastMat = lambert(0x3b2813), segelMat = lambert(0xf1e3c0, { emissive: 0x3a3426 });
  for (const [z, hojd, bredd] of [[0.1, 0.78, 0.5], [-0.24, 0.6, 0.36]]) {
    del(new THREE.CylinderGeometry(0.018, 0.022, hojd, 6), mastMat, 0, 0.16 + hojd / 2, z);
    const segel = new THREE.PlaneGeometry(bredd, hojd * 0.55, 8, 1);
    const p = segel.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.11 * (1 - (2 * p.getX(i) / bredd) ** 2)); // seglet buktar framåt
    segel.computeVertexNormals();
    del(segel, segelMat, 0, 0.16 + hojd * 0.62, z);
  }
  const vimpel = new THREE.BufferGeometry();
  vimpel.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.96, 0.1, 0, 0.87, 0.1, 0, 0.915, -0.18], 3));
  vimpel.computeVertexNormals();
  del(vimpel, lambert(farg));
  // Kölvattnet: två tunna streck bakåt, bara medan uppspelningen går
  const vatten = new THREE.BufferGeometry();
  vatten.setAttribute('position', new THREE.Float32BufferAttribute([-0.1, 0.02, -0.46, -0.34, 0.02, -1.05, -0.06, 0.02, -0.5, 0.1, 0.02, -0.46, 0.34, 0.02, -1.05, 0.06, 0.02, -0.5], 3));
  const kol = del(vatten, new THREE.MeshBasicMaterial({ color: 0xecdfc2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  skepp.userData.kol = kol;
  return skepp;
}

/** Stilla figurer (#4681): händelsens fält figure väljer formen. +y är upp, basen ligger i y = 0 och bredden är 1. */
const STILLA = {
  pyramid: {
    px: 54,      // störst, inzoomat
    minPx: 30,   // minst, utzoomat: ungefär halva storleken, så att den syns bredvid händelsemarkörerna
    bygg() {
      const fig = new THREE.Group();
      const geo = new THREE.ConeGeometry(Math.SQRT1_2, 0.64, 4, 1);
      geo.rotateY(Math.PI / 4);
      geo.translate(0, 0.32, 0);
      fig.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xd9bd82, emissive: 0x2a2112, flatShading: true })));
      // Mörka kanter, så att formen syns mot det pergamentfärgade landet
      fig.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x3b2813 })));
      return fig;
    },
  },
};

function slang(objekt) {
  objekt.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  objekt.removeFromParent();
}

export function createFigurer(app) {
  const { globe, registry, layers, timeline, state, flatMap } = app;
  const linjer = registry.get('routes');
  const handelser = registry.get('events');
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  const lugn = () => layers.calm || reducerad.matches;
  let skepp = [];          // [{ mesh, lat, lon, pos, riktning }]
  let senast = null;       // linjer.active som skeppen byggdes ur
  let klara = new Map();   // ruttens id → antal färdiga sjöetapper, för ankomstpulsen
  let klaraAr = null;
  const pulser = [], parlor = [];
  let foljer = false, foljd = '', bagar = '';

  // ---------- Raden i provmärkningen: Illustration och Följ skeppet ----------
  const rad = document.getElementById('prova-note');
  const info = document.createElement('span');
  info.className = 'prova-figur-info';
  info.textContent = ui('prova.figurer.note');
  const folj = document.createElement('button');
  folj.type = 'button';
  folj.id = 'prova-folj';
  folj.className = 'link-btn';
  folj.textContent = ui('prova.figurer.follow');
  folj.setAttribute('aria-pressed', 'false');
  const resa = document.createElement('button');
  resa.type = 'button';
  resa.id = 'prova-resa';
  resa.className = 'link-btn';
  resa.textContent = ui('prova.figurer.play');
  const pyramidInfo = document.createElement('span');
  pyramidInfo.className = 'prova-figur-info';
  pyramidInfo.textContent = ui('prova.figurer.pyramid');
  info.hidden = folj.hidden = resa.hidden = pyramidInfo.hidden = true;
  rad?.append(info, pyramidInfo, resa, folj);
  const sattFolj = pa => {
    foljer = pa; foljd = '';
    folj.setAttribute('aria-pressed', String(pa));
    globe.invalidate();
  };
  folj.addEventListener('click', () => sattFolj(!foljer));
  resa.addEventListener('click', spelaResan);

  /** Knappen finns när ett skepp syns, resan har dagdatum (annars räknar tidslinjen hela år och skeppet hoppar) och rörelsen inte är lugn. */
  const visaResa = () => { resa.hidden = lugn() || !skepp.length || !edtfHasDays(skepp[0].route.edtf); };

  /** Följ det första skeppets resa och spela den: från början av etappen det året, eller från där tiden står om resan redan följs. */
  async function spelaResan() {
    const route = skepp[0]?.route;
    if (!route) return;
    const foljs = () => state.focus?.type === 'route' && state.focus.id === route.id;
    if (!foljs()) {
      const ar = Math.floor(timeline.year);
      const sjo = route.legs.filter(l => l.mode === 'ship');
      const etapp = sjo.find(l => l.to > ar) ?? sjo[0];
      if (!await app.startFocus(`route:${route.id}`) || !foljs()) return;
      app.playback.startAt(etapp.from);
      timeline.year = etapp.from;
      app.refresh();
    }
    sattFolj(true);
    if (!timeline.playing) timeline.play({ byUser: true });
  }

  /** År per sekund medan en följd resa spelas (tidslinjen frågar), eller null för vald fart. */
  timeline.pace = () => {
    const f = state.focus;
    if (lugn() || f?.type !== 'route' || !f.fine) return null;
    const ar = timeline.year, sjo = f.route.legs.filter(l => l.mode === 'ship' && l.to > l.from);
    const pagar = sjo.filter(l => l.from <= ar && ar < l.to);
    if (pagar.length) return Math.min(...pagar.map(l => (l.to - l.from) / LEG_SECONDS)); // delad flotta: den långsammaste
    const nasta = Math.min(...sjo.filter(l => l.from > ar).map(l => l.from));
    const forra = Math.max(...sjo.filter(l => l.to <= ar).map(l => l.to));
    return Number.isFinite(nasta) && Number.isFinite(forra) && nasta > forra ? (nasta - forra) / GAP_SECONDS : null;
  };
  // Den som själv vrider på klotet tar över kameran
  for (const typ of ['pointerdown', 'keydown']) globe.canvas.addEventListener(typ, () => { if (foljer) sattFolj(false); });

  /** Alla skepp med belagd sjöfärd i linjelagrets nuvarande bild, med färdriktningen ur etappens sista bit. */
  function lasSkepp() {
    const ut = [];
    if (!linjer.enabled) return ut;
    for (const { route, legs, ships } of linjer.active) {
      for (const ship of ships) {
        const [lon, lat, , mode] = ship;
        if (mode !== 'ship') continue;
        const etapp = [...legs].reverse().find(l => l.pts.at(-1)[0] === lon && l.pts.at(-1)[1] === lat);
        if (etapp) ut.push({ tecken: ship, route, lat, lon, fran: etapp.pts.at(-2), farg: CAT[route.category]?.color ?? '#d6b06a' });
      }
    }
    return ut.slice(0, narrow.matches ? MAX_SHIPS_NARROW : MAX_SHIPS);
  }

  // Det platta tecknet döljs bara för skepp som verkligen ritas i 3D (samma urval, samma gräns för antalet)
  linjer.figureShips = () => flatMap?.hidden === false ? null : new Set(lasSkepp().map(s => s.tecken));
  // Platt karta använder samma lagerbild: rita om när den öppnas eller stängs
  const platt = document.getElementById('flat-view');
  if (platt) new MutationObserver(() => app.refresh()).observe(platt, { attributeFilter: ['hidden'] });

  function byggOm() {
    senast = linjer.active;
    const nya = lasSkepp();
    while (skepp.length > nya.length) slang(skepp.pop().mesh);
    skepp = nya.map((n, i) => {
      let mesh = skepp[i]?.mesh;
      if (mesh && skepp[i].farg !== n.farg) { slang(mesh); mesh = null; }
      if (!mesh) grupp.add(mesh = byggSkepp(n.farg));
      const pos = latLonToVec3(n.lat, n.lon, R * 1.006);
      let riktning = pos.clone().sub(latLonToVec3(n.fran[1], n.fran[0], R * 1.006));
      if (riktning.lengthSq() < 1e-12) riktning = skepp[i]?.riktning ?? new THREE.Vector3(1, 0, 0);
      return { ...n, mesh, pos, riktning: riktning.normalize() };
    });
    ankomster();
    info.hidden = folj.hidden = !skepp.length;
    if (!skepp.length && foljer) sattFolj(false);
    visaResa();
    globe.canvas.dataset.figurer = String(skepp.length);
  }

  /** En puls där en sjöetapp just har blivit klar, när tiden går framåt i små steg (inte vid tidshopp). */
  function ankomster() {
    const ar = timeline.year, nu = new Map();
    for (const { route, legs } of linjer.active) {
      const fardiga = legs.filter(l => !l.current && l.leg.mode === 'ship');
      nu.set(route.id, fardiga.length);
      const forut = klara.get(route.id);
      if (forut !== undefined && fardiga.length > forut && klaraAr !== null && ar - klaraAr > 0 && ar - klaraAr <= 2 && !lugn()) {
        const mal = fardiga.reduce((a, b) => (b.leg.to >= a.leg.to ? b : a)).pts.at(-1);
        puls(mal[1], mal[0]);
      }
    }
    klara = nu; klaraAr = ar;
  }

  function puls(lat, lon) {
    if (pulser.length > 4) slang(pulser.shift().mesh);
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 40), new THREE.MeshBasicMaterial({ color: 0xd6b06a, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    mesh.position.copy(latLonToVec3(lat, lon, R * 1.008));
    mesh.lookAt(mesh.position.clone().multiplyScalar(2)); // ringen ligger längs klotets yta (gruppens egna koordinater)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), mesh.position.clone().normalize());
    grupp.add(mesh);
    pulser.push({ mesh, t0: performance.now() });
    globe.invalidate();
  }

  /** En pärla per båge, en gång när nya bågar tänds. */
  function glid(pairs) {
    const sig = JSON.stringify(pairs ?? []);
    if (sig === bagar) return;
    bagar = sig;
    while (parlor.length) slang(parlor.pop().mesh);
    if (lugn()) return;
    for (const [a, b] of pairs ?? []) {
      const va = latLonToVec3(a[0], a[1]).normalize(), vb = latLonToVec3(b[0], b[1]).normalize();
      const vinkel = va.angleTo(vb);
      if (vinkel < 1e-3) continue;
      const axel = va.clone().cross(vb).normalize();
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c9 }));
      mesh.renderOrder = 3;
      grupp.add(mesh);
      parlor.push({ mesh, va, axel, vinkel, t0: performance.now() });
    }
    globe.invalidate();
  }
  const setArcs = globe.setArcs.bind(globe);
  globe.setArcs = pairs => { setArcs(pairs); glid(pairs); };

  /** En pixel på skärmen vid klotets yta, i världsenheter. */
  const pxVidYtan = () => 2 * Math.tan(globe.camera.fov * Math.PI / 360) * Math.max(0.3, globe.camera.position.z - R) / (globe.canvas.clientHeight || 1);

  const stilla = app.data.events.filter(e => STILLA[e.figure]).map(e => ({ e, typ: STILLA[e.figure], mesh: null, t0: 0 }));
  const reser = () => stilla.some(s => s.mesh?.visible && performance.now() - s.t0 < RISE_MS);

  const radiePaSkarmen = () => R * (globe.canvas.clientHeight || 1) / (2 * Math.tan(globe.camera.fov * Math.PI / 360) * globe.camera.position.z);

  /** Figuren syns när händelsens markör syns (samma regel för året och filtren) och står då i markörens ställe. */
  function ritaStilla(px, skarmUpp) {
    const nu = performance.now();
    for (const s of stilla) {
      const markor = handelser.byId.get(s.e.id);
      const syns = !!markor?.userData.active; // också när markören är hopslagen med grannar (kluster)
      // Markören ritas inte men går fortfarande att klicka på, och öppnar samma kort som förut
      if (markor) markor.material.visible = !syns;
      if (!syns) { if (s.mesh) s.mesh.visible = false; continue; }
      if (!s.mesh) grupp.add(s.mesh = s.typ.bygg());
      if (!s.mesh.visible || !s.t0) s.t0 = nu;
      s.mesh.visible = true;
      const normal = s.e._pos.clone().normalize();
      const upp = normal.clone().multiplyScalar(0.45).add(skarmUpp.clone().multiplyScalar(0.9)).normalize();
      const fram = normal.clone().addScaledVector(upp, -normal.dot(upp));
      if (fram.lengthSq() < 1e-9) fram.set(1, 0, 0).addScaledVector(upp, -upp.x);
      fram.normalize();
      const sida = upp.clone().cross(fram);
      s.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sida, upp, fram));
      s.mesh.rotateY(0.5); // två sidor syns, så att den läses som en pyramid
      s.mesh.position.copy(s.e._pos);
      // Hopslagen med grannar: klustrets ring ligger över platsen, så figuren ställs strax ovanför den
      if (!markor.visible) s.mesh.position.addScaledVector(skarmUpp.clone().addScaledVector(normal, -skarmUpp.dot(normal)), px * KLUSTER_LYFT).setLength(s.e._pos.length());
      // Utzoomat krymper figuren med klotet, så att den inte skymmer kartan (DasKrokodil 2026-12-24)
      const bredd = px * Math.max(s.typ.minPx, Math.min(s.typ.px, FIGUR_ANDEL * radiePaSkarmen())), f = lugn() ? 1 : Math.min(1, (nu - s.t0) / RISE_MS);
      s.mesh.scale.set(bredd, bredd * Math.max(0.02, 1 - (1 - f) ** 3), bredd);
      const p = globe.project(s.mesh.position);
      globe.canvas.dataset.stillaPunkt = `${p.x.toFixed(0)},${p.y.toFixed(0)}`; // för webbläsarprovet: var figuren står
      globe.canvas.dataset.stillaBredd = (bredd / px).toFixed(0);
    }
    pyramidInfo.hidden = !stilla.some(s => s.e.figure === 'pyramid' && s.mesh?.visible);
    globe.canvas.dataset.stilla = String(stilla.filter(s => s.mesh?.visible).length);
  }

  function rita(tid) {
    if (senast !== linjer.active || (!linjer.enabled && skepp.length)) byggOm();
    const px = pxVidYtan(), nu = performance.now();
    const gunga = timeline.playing && !lugn();
    // Skärmens uppåt i klotets koordinater: masterna lutas dit, så att skeppet ses snett och inte rakt uppifrån
    const skarmUpp = UP.clone().applyQuaternion(globe.group.getWorldQuaternion(new THREE.Quaternion()).invert());
    for (const [i, s] of skepp.entries()) {
      const normal = s.pos.clone().normalize();
      const upp = normal.clone().multiplyScalar(0.6).add(skarmUpp.clone().multiplyScalar(0.8)).normalize();
      const fram = s.riktning.clone().addScaledVector(upp, -s.riktning.dot(upp));
      if (fram.lengthSq() < 1e-9) fram.copy(normal).addScaledVector(upp, -normal.dot(upp));
      fram.normalize();
      const sida = upp.clone().cross(fram);
      s.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sida, upp, fram));
      if (gunga) s.mesh.rotateZ(0.09 * Math.sin(tid / 420 + i * 2));
      s.mesh.position.copy(s.pos);
      s.mesh.scale.setScalar(px * SHIP_PX);
      s.mesh.userData.kol.visible = gunga;
    }
    ritaStilla(px, skarmUpp);
    for (let i = pulser.length - 1; i >= 0; i--) {
      const p = pulser[i], f = (nu - p.t0) / PULSE_MS;
      if (f >= 1 || lugn()) { slang(p.mesh); pulser.splice(i, 1); continue; }
      p.mesh.scale.setScalar(px * (8 + 30 * f));
      p.mesh.material.opacity = 1 - f;
    }
    for (let i = parlor.length - 1; i >= 0; i--) {
      const p = parlor[i], f = (nu - p.t0) / BEAD_MS;
      if (f >= 1 || lugn()) { slang(p.mesh); parlor.splice(i, 1); continue; }
      const e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      const hojd = R * (1.008 + Math.sin(Math.PI * e) * Math.min(0.16, p.vinkel * 0.1)); // samma höjd som bågen (globe.js)
      p.mesh.position.copy(p.va).applyAxisAngle(p.axel, p.vinkel * e).multiplyScalar(hojd);
      p.mesh.scale.setScalar(px * 4.5);
    }
    globe.canvas.dataset.parlor = String(parlor.length);
    visaResa();
    if (foljer && skepp.length && !globe.regionOpen) {
      const s = skepp[0], nyckel = `${s.lat.toFixed(2)},${s.lon.toFixed(2)}`;
      if (nyckel !== foljd) {
        foljd = nyckel;
        // Under uppspelning flyttas skeppet varje bildruta: kameran sätts direkt, annars hinner flygningen aldrig börja
        globe.flyTo(Math.max(-70, s.lat - TILT_DEG), s.lon, lugn() || timeline.playing ? 1 : 500);
      }
    }
  }
  // Fler bilder behövs så länge något rör sig av sig självt
  globe.onFrame(rita, () => reser() && !lugn() || pulser.length > 0 || parlor.length > 0 || (skepp.length > 0 && timeline.playing && !lugn()));
  globe.invalidate();
}
