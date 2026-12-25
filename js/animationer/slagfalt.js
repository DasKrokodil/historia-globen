// Animationen slagfalt (#4925): ett slag med skulpterade 3D-trupper på ett uppslag som ligger på klotet, ritat i tidsålderns bildteknik
// (js/animationer/tidsstil.js). Filen i data/animationer/ är av samma sort som strid.js läser (sidor, terräng, trupper och rörelser i skissens egna
// enheter, norr uppåt) och har dessutom style, ground och figure per trupp. Lägen och antal är schematiska. Ingen skadas i bild: en trupp som
// viker vänder om och bleknar, och ingen faller. Skeppen och trupperna är typer, aldrig namngivna personer. Allt är en ren funktion av ms.
import { THREE, R } from '../globe.js';
import { t as text } from '../model.js';
import { ui } from '../i18n.js';
import { kl, mjuk, stegVid, truppVid, skottVid } from './bana.js';
import { luta, naraKamera } from './narbild.js';
import { STILAR, stila, blad, rok, natt, fana } from './tidsstil.js';
import { moln, slumpfro } from '../figurer-ytor.js';
import { truppform, FIGURER, ting } from '../figurer-trupper.js';

const BREDD = 0.085, LYFT = 0.075, VIDD = 2.3; // en enhet i klotradier, scenens höjd över klotet och markens bredd i enheter
const [TRUPP, ART, FRAN, TILL, X, Y] = [0, 1, 2, 3, 4, 5], GA = 0, SKJUT = 1, VIK = 2, UT = 3;

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri, friKarta }) {
  const T = post.track, stil = T.style, S = STILAR[stil], [vanster, botten, hoger, topp] = T.frame, E = VIDD / (hoger - vanster), DJUP = (topp - botten) * E;
  const [lon, lat] = data.byId[post.event].location.coordinates, scen = new THREE.Group(), upp = luta(scen, lat, lon);
  scen.scale.setScalar(BREDD); scen.position.copy(upp).multiplyScalar(R + LYFT); grupp.add(scen);
  const mx = (vanster + hoger) / 2, my = (botten + topp) / 2, hav = T.ground === 'sea', blek = S.mark[T.ground] ?? S.papper;

  // ---------- Marken: kullarna (hill: mitt, radie och höjd i skissens enheter) är riktig höjd, resten är målat ----------
  const kullar = T.terrain.filter(t => t.kind === 'hill');
  const hojd = (x, y) => kullar.reduce((h, k) => { const [a, b] = k.points[0], u = Math.hypot((x - a) / k.size[0], (y - b) / k.size[1]); return Math.max(h, u < 1 ? k.height * (0.5 + 0.5 * Math.cos(u * Math.PI)) : 0); }, 0) * E;
  const laga = (x, y, h = 0) => new THREE.Vector3((x - mx) * E, hojd(x, y) + h, -(y - my) * E);
  const KANT = 0.075, W = 2048, px = W / (VIDD + 2 * KANT), H = Math.round((DJUP + 2 * KANT) * px), kant = Math.round(KANT * px);
  const xy = ([x, y]) => [kant + (x - vanster) * E * px, kant + (topp - y) * E * px];
  const duk = blad(stil, { W, H, kant, underlag: T.ground, xy, enhet: E * px, terrang: T.terrain });
  const markgeo = new THREE.PlaneGeometry(VIDD + 2 * KANT, DJUP + 2 * KANT, 96, 64).rotateX(-Math.PI / 2), mp = markgeo.attributes.position;
  for (let i = 0; i < mp.count; i++) mp.setY(i, hojd(mp.getX(i) / E + mx, -mp.getZ(i) / E + my));
  markgeo.computeVertexNormals(); markgeo.addEventListener('dispose', () => duk.dispose());
  const mark = new THREE.Mesh(markgeo, stila(new THREE.MeshLambertMaterial({ map: duk, transparent: true }), stil, { mark: true })); mark.renderOrder = 1; scen.add(mark);

  // ---------- Trupperna: en form per sort och sida, många kopior ----------
  const glest = smal() ? 0.62 : 1, STORLEK = (smal() ? 1.28 : 1) * (T.scale ?? 1);
  const FANA = smal() ? 0.15 : 0.115, fanor = [0, 1].map(i => { const map = new THREE.CanvasTexture(fana(stil, i, 96)); map.colorSpace = THREE.SRGBColorSpace; markgeo.addEventListener('dispose', () => map.dispose()); return new THREE.SpriteMaterial({ map, transparent: true, depthTest: false }); });
  const enheter = T.units.map((u, nr) => {
    const F = FIGURER[u.figure], [bred, djup] = u.size, n = Math.max(1, Math.round(bred * glest)), rader = djup > 1 ? Math.max(1, Math.round(djup * glest)) : 1, r = slumpfro(nr + 3);
    const gap = (u.gap ?? F.gap) / glest, st = F.hojd * STORLEK * E, antal = n * rader, flytande = F.flyter || (F.hojd > 9 && !F.rider), form = steg => truppform(u.figure, S.sidor[u.side], steg).clone(), geo = form(flytande ? 0.024 : smal() ? 0.046 : 0.036);
    const gang = new THREE.InstancedBufferAttribute(new Float32Array(antal * 4), 4); gang.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aGang', gang);
    const ton = hav && !F.flyter ? S.mark.grass : blek; // den som bleknar på land får markens färg, inte havets
    const grov = flytande ? geo : form(0.05); grov.setAttribute('aGang', gang); // konturen syns bara i kanten och klarar en grövre form
    const ytor = [new THREE.InstancedMesh(geo, stila(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), stil, { gang: true, blek: ton }), antal)];
    if (S.linje[1] && !F.utanLinje) ytor.push(new THREE.InstancedMesh(grov, stila(new THREE.MeshBasicMaterial({ color: S.linje[0], side: THREE.BackSide }), stil, { gang: true, blek: ton, kontur: S.linje[1] * 1.4 * (F.linje ?? 1) }), antal));
    ytor.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 3 - i; scen.add(m); });
    const plats = Array.from({ length: antal }, (_, k) => ({ p: ((k % n) - (n - 1) / 2) * gap + (r() - 0.5) * gap * (F.oreda ?? 0.24), q: ((rader - 1) / 2 - Math.floor(k / n)) * gap * (F.djup ?? 1.1) + (r() - 0.5) * gap * (F.oreda ?? 0.24), v: (r() - 0.5) * 0.16, s: 0.95 + 0.1 * r(), fas: r() * 1.6, r: r() }));
    const f = new THREE.Sprite(fanor[u.side]); f.renderOrder = 7; f.center.set(0.14, 0); f.scale.set(FANA * 0.9, FANA, 1); scen.add(f); // sidans fana över varje trupp
    return { u, nr, F, ytor, gang, plats, st, bredd: n * gap, fana: f };
  });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SK = new THREE.Vector3(), UPP = new THREE.Vector3(0, 1, 0), LUT = new THREE.Quaternion(), HOGER = new THREE.Vector3(0, 0, 1);
  const syns = (u, ms) => (u.show ? mjuk(u.show[0], u.show[0] + 600, ms) * (1 - mjuk(u.show[1] - 600, u.show[1], ms)) : 1);
  const vid = (e, ms) => truppVid(T.rows, e.nr, e.u, ms);
  function ritaTrupp(e, ms) {
    const nu = vid(e, ms), forr = vid(e, ms - 90), fart = Math.hypot(nu.x - forr.x, nu.y - forr.y) / 0.09, viker = T.rows.some(r => r[TRUPP] === e.nr && r[ART] >= VIK && ms >= r[FRAN]);
    const flytt = T.rows.filter(r => r[TRUPP] === e.nr && r[ART] === VIK).at(-1); // den som flyr försvinner helt, den som slås ut lämnar en blek form
    const syn = syns(e.u, ms) * (1 - (T.rows.some(r => r[TRUPP] === e.nr && r[ART] === UT) ? 0.86 : 0.58) * nu.los) * (flytt ? 1 - mjuk(flytt[TILL] - 600, flytt[TILL] + 900, ms) : 1), a = nu.riktning * Math.PI / 180, vaxt = 1 + 0.3 * nu.los;
    const skjuter = T.rows.some(r => r[TRUPP] === e.nr && r[ART] === SKJUT && ms >= r[FRAN] && ms < r[TILL]);
    e.plats.forEach((s, i) => {
      const p = s.p * vaxt + nu.los * Math.sin(i * 5) * 1.1, q = s.q * vaxt + nu.los * Math.cos(i * 3) * 1.1, x = nu.x + Math.cos(a) * p + Math.sin(a) * q, y = nu.y - Math.sin(a) * p + Math.cos(a) * q;
      const inne = x > vanster + 1 && x < hoger - 1 && y > botten + 1 && y < topp - 1; // ingen går utanför bladet
      P.copy(laga(x, y)); Q.setFromAxisAngle(UPP, Math.PI - a + s.v * (viker ? 2.4 : 1));
      if (e.F.flyter) { P.y += 0.004 * Math.sin(ms / 700 + s.fas * 4); LUT.setFromAxisAngle(HOGER, 0.035 * Math.sin(ms / 820 + s.fas * 5)); Q.multiply(LUT); }
      if (e.F.flyger) P.y += e.F.flyger * E;
      M.compose(P, Q, SK.setScalar(inne ? e.st / e.F.matt * s.s : 1e-5)); for (const m of e.ytor) m.setMatrixAt(i, M);
      const steg = e.F.flyter || e.F.stilla ? 0 : kl(fart / 5);
      e.gang.setXYZW(i, ms / (e.F.rider ? 92 : 112) + s.fas * 2 + i, steg * (e.F.rider ? 0.85 : 0.75) + (skjuter ? 0.03 : 0), kl(syn + (s.r - 0.5) * 0.24 * nu.los), e.F.rider ? 1 : 0);
    });
    for (const m of e.ytor) { m.instanceMatrix.needsUpdate = true; m.visible = syn > 0.02; }
    e.fana.visible = syn > 0.45 && nu.x > vanster + 1 && nu.x < hoger - 1 && nu.y > botten + 1 && nu.y < topp - 1; e.fana.position.copy(laga(nu.x, nu.y, e.st * 1.02));
    if (e.lapp) { const [a0, a1] = e.u.named; e.lapp.visa(ms >= a0 && ms < a1 && e.fana.visible); e.lapp.flytta(varld(laga(nu.x, nu.y, e.st * 1.02 + FANA))); }
    e.gang.needsUpdate = true;
  }

  // ---------- Föremål på marken: träd, tält, palissader, murar ----------
  for (const t of T.terrain.filter(q => q.kind === 'prop')) {
    const B = ting(t.prop, S.sidor), geo = B.geo, m = new THREE.InstancedMesh(geo, stila(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), stil, {}), t.points.length);
    t.points.forEach(([x, y, v = 0, s = 1], i) => m.setMatrixAt(i, M.compose(laga(x, y), Q.setFromAxisAngle(UPP, -v * Math.PI / 180), SK.setScalar(B.hojd * s * E / B.matt))));
    m.frustumCulled = false; m.renderOrder = 3; scen.add(m);
    if (S.linje[1]) { // konturen: samma form, något större, sedd från baksidan
      const k = new THREE.Mesh(), o = new THREE.InstancedMesh(geo.clone(), stila(new THREE.MeshBasicMaterial({ color: S.linje[0], side: THREE.BackSide }), stil, { gang: true, kontur: S.linje[1] * 1.4 * B.matt / 1.4 }), t.points.length);
      o.geometry.setAttribute('aGang', new THREE.InstancedBufferAttribute(new Float32Array(t.points.flatMap(() => [0, 0, 1, 0])), 4)); o.instanceMatrix.copy(m.instanceMatrix); o.frustumCulled = false; o.renderOrder = 2; scen.add(o); k.geometry.dispose();
    }
  }

  // ---------- Skotten: pilar i båge, eller rök vid mynningarna. Inget träffar någon i bild ----------
  const skottrader = T.rows.filter(r => r[ART] === SKJUT).map(r => ({ r, e: enheter[r[TRUPP]] })), pilrader = skottrader.filter(s => s.e.F.skott === 'arrow' || s.e.F.skott === 'spear');
  const PILAR = 160, pil = new THREE.InstancedMesh(ting('arrow', S.sidor).geo, new THREE.MeshBasicMaterial({ color: S.linje[0] }), PILAR); pil.frustumCulled = false; pil.renderOrder = 4; if (pilrader.length) scen.add(pil); else pil.geometry.dispose();
  const Z = new THREE.Vector3(0, 0, 1), V = new THREE.Vector3();
  function ritaPilar(ms) {
    let k = 0;
    for (const { r, e } of pilrader) {
      const nu = vid(e, ms), a = nu.riktning * Math.PI / 180, spjut = e.F.skott === 'spear', antal = Math.min(spjut ? 7 : 14, e.plats.length), flykt = spjut ? 700 : 950, bage = (spjut ? 3 : 9) * E;
      for (const { i, u } of skottVid(r[FRAN], r[TILL], ms, antal, spjut ? 1500 : 1150, flykt)) {
        if (k >= PILAR) break;
        const sid = ((i + 0.5) / antal - 0.5) * e.bredd * 0.95, f = [nu.x + Math.cos(a) * sid, nu.y - Math.sin(a) * sid], till = [r[X] + Math.cos(a) * sid * 0.9, r[Y] - Math.sin(a) * sid * 0.9];
        const A = laga(...f, e.st * 0.75), B = laga(...till, 0.01), L = A.distanceTo(B); P.copy(A).lerp(B, u); P.y += bage * 4 * u * (1 - u) * Math.min(1, L / 0.5);
        V.copy(B).sub(A); V.y += bage * 4 * (1 - 2 * u); V.normalize();
        pil.setMatrixAt(k++, M.compose(P, Q.setFromUnitVectors(Z, V), SK.setScalar((spjut ? 0.075 : 0.05) * STORLEK * mjuk(0, 0.06, u) * (1 - mjuk(0.93, 1, u)) + 1e-5)));
      }
    }
    pil.count = k; pil.instanceMatrix.needsUpdate = true;
  }
  const roktextur = [1, 2, 3].map(f => rok(stil, f)); markgeo.addEventListener('dispose', () => roktextur.forEach(t => t.dispose()));
  /** Rökpuffar: från skyttar som skjuter (muskot, gevär, kanon), och damm efter ryttare och fordon. */
  const puffar = [];
  for (const { r, e } of skottrader.filter(s => /^(musket|rifle|cannon|gun)$/.test(s.e.F.skott))) {
    const stor = e.F.skott === 'cannon' || e.F.skott === 'gun', n = Math.min(stor ? 8 : 12, Math.max(3, Math.round(e.plats.length * 0.6))), varje = stor ? 1700 : 1250, slump = slumpfro(r[FRAN] + e.nr);
    for (let t0 = r[FRAN]; t0 < r[TILL] - 200; t0 += varje) for (let i = 0; i < n && puffar.length < (smal() ? 60 : 130); i++) puffar.push({ t0: t0 + slump() * varje * 0.55, e, i: Math.floor(slump() * e.plats.length), stor, s: slump(), m: moln(scen, roktextur[i % 3], 6) });
  }
  // Rök ur skorstenar, och ur gräs som brinner (terrängen smoke: punkter och show, från och till)
  const plymer = [...enheter.filter(e => e.F.rokare).flatMap(e => e.plats.map((s, i) => ({ e, s, n: 5, i }))), ...T.terrain.filter(t => t.kind === 'smoke').flatMap(t => t.points.map((p, i) => ({ p, t, n: 6, i: i + 40 })))]
    .map(p => ({ ...p, m: Array.from({ length: p.n }, (_, k) => moln(scen, roktextur[k % 3], 5)) }));
  for (const p of plymer) if (p.t) for (const m of p.m) m.material.color.set(0xa3927a); // gräsrök är gråbrun och låg
  function ritaPlymer(ms) {
    for (const p of plymer) p.m.forEach((m, k) => {
      const tid = 3600, u = ((ms / tid + k / p.n + p.i * 0.37) % 1 + 1) % 1; let x, y, h, styrka, st;
      if (p.e) { const nu = vid(p.e, ms), a = nu.riktning * Math.PI / 180, sk = p.e.st / p.e.F.matt; x = nu.x + Math.cos(a) * p.s.p + Math.sin(a) * p.s.q; y = nu.y - Math.sin(a) * p.s.p + Math.cos(a) * p.s.q; h = p.e.F.rokare[1] * sk; styrka = 0.75 * (1 - nu.los); st = 0.026 + 0.05 * u; } else { [x, y] = p.p; h = 0.01; styrka = 0.85 * mjuk(p.t.show[0], p.t.show[0] + 1200, ms) * (1 - mjuk(p.t.show[1] - 1200, p.t.show[1], ms)); st = 0.05 + 0.12 * u; }
      m.visible = styrka > 0.02; m.position.copy(laga(x + u * (p.e ? 3.4 : 8), y + u * 1.1, h + u * (p.e ? 0.09 : 0.06))); m.scale.setScalar(st * STORLEK); m.material.rotation = k * 1.7 + u; m.material.opacity = styrka * mjuk(0, 0.12, u) * (1 - mjuk(0.45, 1, u));
    });
  }
  function ritaRok(ms) {
    for (const p of puffar) {
      const u = (ms - p.t0) / (p.stor ? 3000 : 2200); p.m.visible = u > 0 && u < 1;
      if (!p.m.visible) continue;
      const nu = vid(p.e, p.t0), a = nu.riktning * Math.PI / 180, s = p.e.plats[p.i], fram = p.e.F.hojd * (p.stor ? 0.9 : 0.5), x = nu.x + Math.cos(a) * s.p + Math.sin(a) * (s.q + fram), y = nu.y - Math.sin(a) * s.p + Math.cos(a) * (s.q + fram);
      const st = e => e * STORLEK * (p.stor ? 1.5 : 1);
      p.m.position.copy(laga(x + u * 2.4, y + u * 0.8, p.e.st * (p.e.F.mynning ?? 0.72) + u * 0.05)); p.m.scale.setScalar(st(0.035 + 0.1 * Math.sqrt(u) * (0.7 + 0.6 * p.s))); p.m.material.rotation = p.s * 6; p.m.material.opacity = 0.92 * mjuk(0, 0.05, u) * (1 - mjuk(0.35, 1, u));
    }
  }

  // Uppslaget vänds mot kameran, som på en bred skärm står vid sidan av det (rutan ligger till vänster)
  const rakt = scen.quaternion.clone(), LODRAT = new THREE.Vector3(0, 1, 0), rutan = { skala: BREDD, bredd: smal() ? 2.36 : 2.8, hojd: smal() ? 1.75 : 1.85, over: LYFT, bas: 0.02, norrut: 0 };
  const vand = () => { const k = naraKamera({ globe, lat, lon, smal, fri }, rutan, { lat, lon, zoom: 2 }, 1), v = (lon - k.lon) * Math.PI / 180, avst = globe.baseDist / k.zoom - (R + LYFT); scen.quaternion.setFromAxisAngle(LODRAT, -(v + 0.35 * Math.atan(Math.sin(v) * Math.cos(lat * Math.PI / 180) * (R + LYFT) / avst))).multiply(rakt); };
  vand();
  // ---------- Namnen: sidorna och högst några platser. På mobil bara sidorna ----------
  const norr = etikett([lon, lat], ui('animation.schematic'), null, { dx: 0, dy: 0, mitt: true, ungefar: false }), skyltar = [norr];
  norr.tack(true); norr.flytta(laga(vanster + (hoger - vanster) * 0.12, botten - 3.5).multiplyScalar(BREDD).applyQuaternion(scen.quaternion).add(scen.position));
  const varld = v => v.multiplyScalar(BREDD).applyQuaternion(scen.quaternion).add(scen.position);
  const skylt = (x, y, h, namn, dx = 0, dy = -8, mitt = true, marke = null) => { const l = etikett([lon, lat], namn, null, { dx, dy, mitt, ungefar: false, marke }); l.tack(true); l.flytta(varld(laga(x, y, h))); return l; };
  const tecken = i => { const c = fana(stil, i, 40); c.className = 'animation-fana'; return c; };
  T.sides.forEach((s, i) => skyltar.push(skylt(...s.at, 0.02, text(s.name), 0, -8, true, tecken(i))));
  for (const e of enheter) if (e.u.name) e.lapp = skylt(0, 0, 0, text(e.u.name), 0, -6); // ett fartyg som texten handlar om får sitt namn medan den visas (named)
  for (const t of T.terrain) if (t.name && !(t.wide && smal())) skyltar.push( skylt(...(t.at ?? t.points[0]).slice(0, 2), t.kind === 'hill' ? 0.03 : 0.01, text(t.name), 0, t.dy ?? 0));

  const rita = ms => { natt.value = T.night ? mjuk(T.night[0], T.night[0] + 1400, ms) * (1 - mjuk(T.night[1] - 1400, T.night[1], ms)) : 0; for (const e of enheter) ritaTrupp(e, ms); if (pilrader.length) ritaPilar(ms); ritaRok(ms); ritaPlymer(ms); };
  return {
    rita(ms) {
      rita(ms);
      for (const l of skyltar) l.visa(ms > 2000);
      return text(stegVid(T.times, ms).text);
    },
    bild() { const m = globe.project(scen.position); globe.canvas.dataset.animationsfigur = `${Math.round(m.x)},${Math.round(m.y)}`; }, // var uppslaget ligger, för proven
    slut() { natt.value = 0; delete globe.canvas.dataset.animationsfigur; },
    kamera: ms => naraKamera({ globe, lat, lon, smal, fri }, rutan, { lat, lon, zoom: smal() ? 1.5 : 2, utanMarkorer: true }, mjuk(400, 2300, ms)),
    egenKlocka: true, langKlocka: true, utanSken: true, utanKort: true, narbild: true, kortRuta: true,
    /** Platt karta: uppslaget rakt ovanifrån med trupperna som tecken i sidornas färger, och en linje till platsen. */
    platt(ctx, WW, HH, u) {
      const f = friKarta({ wide: VIDD, high: DJUP }), py = (90 - lat) / 180 * HH; let ppx = (lon + 180) / 360 * WW;
      if (f) {
        const sx = f.px * WW, sy = f.py * HH, e = Math.min(400 / VIDD, (f.width / f.px - 16) / VIDD, (f.height / f.py - 16) / DJUP), m = [(f.left + f.width / 2) * WW, (f.top + f.height / 2) * HH];
        ppx += Math.round((m[0] - ppx) / WW) * WW;
        if (e > 0) for (const varv of [-WW, 0, WW]) {
          ctx.save(); ctx.translate(varv, 0); ctx.strokeStyle = farg('--brass').getStyle(); ctx.lineWidth = 1.5 * sx; ctx.beginPath(); ctx.moveTo(...m); ctx.lineTo(ppx, py); ctx.stroke();
          ctx.translate(...m); ctx.scale(e * sx, e * sy); ctx.drawImage(duk.image, -VIDD / 2 - KANT, -DJUP / 2 - KANT, VIDD + 2 * KANT, DJUP + 2 * KANT);
          ctx.beginPath(); ctx.rect(-VIDD / 2, -DJUP / 2, VIDD, DJUP); ctx.clip(); // skepp som har lämnat skissen ritas inte på kartan
          for (const q of enheter) { const nu = vid(q, post.duration), a = nu.riktning * Math.PI / 180, r = 0.021 * (q.F.hojd > 9 ? 2 : 1); if (syns(q.u, post.duration) < 0.5) continue; ctx.globalAlpha = 1 - 0.55 * nu.los;
            for (const s of q.plats) { const x = nu.x + Math.cos(a) * s.p + Math.sin(a) * s.q, y = nu.y - Math.sin(a) * s.p + Math.cos(a) * s.q; ctx.save(); ctx.translate((x - mx) * E, -(y - my) * E); ctx.rotate(a); ctx.beginPath(); if (q.u.side) ctx.rect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6); else { ctx.moveTo(0, -r * 1.4); ctx.lineTo(r, r); ctx.lineTo(-r, r); ctx.closePath(); } ctx.fillStyle = S.sidor[q.u.side]; ctx.fill(); ctx.strokeStyle = S.linje[0]; ctx.lineWidth = 0.005; ctx.stroke(); ctx.restore(); } }
          ctx.globalAlpha = 1; ctx.restore();
          // Teckenförklaringen: sidornas namn med fanan, i bladets överkant
          ctx.save(); ctx.translate(m[0] + varv, m[1]); ctx.scale(sx, sy); ctx.font = '13px "Instrument Sans", sans-serif'; ctx.textBaseline = 'middle';
          const namn = T.sides.map(s => text(s.name)), b = namn.map(n => ctx.measureText(n).width + 34); let x0 = -(b[0] + b[1] + 8) / 2; const y0 = -DJUP / 2 * e + 18;
          namn.forEach((n, i) => { ctx.fillStyle = 'rgba(12,20,34,0.9)'; ctx.fillRect(x0, y0 - 12, b[i], 24); ctx.beginPath(); if (i) ctx.rect(x0 + 8, y0 - 5, 10, 10); else { ctx.moveTo(x0 + 13, y0 - 6); ctx.lineTo(x0 + 19, y0 + 5); ctx.lineTo(x0 + 7, y0 + 5); ctx.closePath(); } ctx.fillStyle = S.sidor[i]; ctx.fill(); ctx.strokeStyle = '#f3ead6'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#f3ead6'; ctx.fillText(n, x0 + 26, y0 + 1); x0 += b[i] + 8; });
          ctx.restore();
        }
      }
      for (const varv of [-WW, 0, WW]) for (const [r, c] of [[6, 'rgba(12,24,44,0.85)'], [4, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(ppx + varv, py, r * u, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
    },
  };
}
