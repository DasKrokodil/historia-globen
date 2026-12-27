// Animationen sjoslag (#4904): slaget vid Midway på förmiddagen den 4 juni 1942 som fyra
// korta scener på en bit öppet hav, en per steg i data/moments.json: planen startar, torpedplanen anfaller lågt, störtbombplanen letar och dyker. Dis
// drar förbi vid varje scenbyte. Skeppens och planens lägen är tecknade; norr är bort från betraktaren. Ett plan som skjuts ned sjunker mot vattnet i rök
// och försvinner, och då ritas ingen besättning. Inget blinkar. Slutbilden är de tre brinnande fartygen. Allt är en ren funktion av ms.
import { THREE, R } from '../globe.js';
import { t as text } from '../model.js';
import { stortbombplan, torpedplan, jaktplan, hangarfartyg } from '../figurer-sjoslag.js';
import { yta, rokyta, skenyta, moln } from '../figurer-ytor.js';
import { kl, mjuk, stegVid } from './bana.js';
import { luta, naraKamera } from './narbild.js';

const BREDD = 0.085, LYFT = 0.082; // en enhet i klotradier och hur högt över klotet scenens mitt ligger
const mellan = (a, b, u) => a + (b - a) * u;

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri, friKarta }) {
  const [lon, lat] = data.byId[post.event].location.coordinates, [, TORPED, LETA, DYK, SLUT] = post.steps.map(s => s.at);
  const scen = new THREE.Group(), upp = luta(scen, lat, lon);
  scen.scale.setScalar(BREDD); scen.position.copy(upp).multiplyScalar(R + LYFT); grupp.add(scen);
  // Havet: vågor målade i en yta som tonar ut mot klotets hav, utan kant
  const vatten = farg('--map-sea-label').lerp(new THREE.Color(0x16394f), 0.93), havsyta = yta(1024, 1024, (g, w, h, r) => {
    g.fillStyle = vatten.getStyle(); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * h, l = 6 + 26 * r() * r(); g.strokeStyle = r() > 0.55 ? `rgba(168,196,205,${0.04 + 0.1 * r()})` : `rgba(6,20,34,${0.06 + 0.14 * r()})`; g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3 * r(), x + l, y + 2 * (r() - 0.5)); g.stroke(); }
    const s = g.createRadialGradient(w / 2, h * 0.6, w * 0.16, w / 2, h * 0.6, w * 0.4); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = s; g.fillRect(0, 0, w, h);
  }, 5), rokar = [1, 2, 3].map(rokyta), ljusyta = skenyta();
  const svall = yta(128, 512, (g, w, h, r) => { // skummet längs skrovet och i kölvattnet
    for (let i = 0; i < 1500; i++) { const v = r(), kant = r() > 0.35, b = 0.1 + 0.36 * v, x = w / 2 + (r() > 0.5 ? 1 : -1) * w * (kant ? b * (0.85 + 0.2 * r()) : b * r() * 0.6); g.fillStyle = `rgba(214,226,226,${(0.08 + 0.3 * r()) * (1 - v) ** 0.8})`; g.beginPath(); g.ellipse(x, v * h, 1 + 2.6 * r(), 3 + 9 * r(), 0, 0, 7); g.fill(); }
  }, 8);
  const hav = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: havsyta, transparent: true, depthWrite: false })); hav.position.y = -0.002; hav.renderOrder = 1; scen.add(hav);
  hav.geometry.addEventListener('dispose', () => [havsyta, svall, ljusyta, ...rokar].forEach(t => t.dispose()));

  // ---------- Figurerna: varje plan och fartyg byggs en gång och delar ytor med sina kopior ----------
  const mall = bygg => { const g = new THREE.Group(); bygg(g); return () => g.clone(); };
  const stort = mall(stortbombplan), torped = mall(torpedplan), jakt = mall(jaktplan), usa = mall(g => hangarfartyg(g, 0, 1)), japan = [mall(g => hangarfartyg(g, 1, 1)), mall(g => hangarfartyg(g, 1, -1))];
  const akt = () => { const g = new THREE.Group(); scen.add(g); return g; };
  const plan = (g, gor, skala) => { const p = gor(); p.scale.setScalar(skala); p.last = p.getObjectByName('last'); p.folk = p.getObjectByName('besattning'); p.rotation.order = 'YXZ'; g.add(p); return p; };
  /** Ett fartyg med svallvåg: x, z, kurs (radianer, 0 mot betraktaren) och skala. */
  const fartyg = (g, gor, x, z, kurs, skala) => {
    const f = new THREE.Group(); f.position.set(x, 0, z); f.rotation.y = kurs; f.scale.setScalar(skala); f.add(gor()); g.add(f);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.35).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: svall, transparent: true, depthWrite: false })); m.position.set(0, 0.002, -0.17); m.renderOrder = 2; f.add(m); f.svall = m.material;
    /** Glider framåt längs kursen: del 0-1 av scenen, 1 är läget (x, z). */
    f.glid = del => f.position.set(x - Math.sin(kurs) * 0.07 * (1 - del), 0, z - Math.cos(kurs) * 0.07 * (1 - del));
    return f;
  };
  /** Rök som stiger och driver från (x, y, z): tät och sotig längst ned, ljusare och bredare uppåt. */
  const SOT = new THREE.Color(0x24211e), GRA = new THREE.Color(0xa09c95);
  const rok = (g, antal, storlek, hojd) => {
    const m = Array.from({ length: antal }, (_, i) => moln(g, rokar[i % 3]));
    return (x, y, z, sedan, styrka = 1) => m.forEach((o, i) => {
      const tid = sedan - i * 4200 / antal, u = tid < 0 ? 0 : (tid % 4200) / 4200;
      o.visible = tid > 0 && styrka > 0; o.position.set(x + 0.34 * u ** 1.5 * hojd + 0.05 * u * Math.sin(i * 2.4), y + u ** 0.85 * hojd, z + 0.05 * u * Math.cos(i * 1.7));
      o.scale.setScalar(storlek * (0.8 + 3 * u)); o.material.rotation = i * 1.9 + u * (i % 2 ? 0.9 : -0.9); o.material.color.copy(SOT).lerp(GRA, u); o.material.opacity = 0.85 * styrka * mjuk(0, 0.07, u) * (1 - mjuk(0.5, 1, u));
    });
  };

  // 1. Planen startar från ett amerikanskt hangarfartyg
  const start = akt(), bas = fartyg(start, usa, -0.05, 0.05, 1.15, 1.9), startar = [0, 1, 2, 3].map(() => plan(bas, stort, 0.15));
  function ritaStart(ms) {
    bas.glid(kl(ms / TORPED));
    startar.forEach((p, i) => {
      const u = kl((ms - 2300 - i * 950) / 2900), stig = mjuk(0.45, 1, u);
      p.position.set(0.012, 0.098 + 0.33 * stig, mellan(-0.1 - i * 0.115, 0.98, u * u)); p.rotation.set(-0.3 * mjuk(0.35, 0.6, u), 0, 0.18 * stig); // rullar längs däcket och lyfter över fören
      p.visible = u < 1;
      p.scale.setScalar(0.15 * (1 - mjuk(0.88, 1, u)) + 1e-4);
    });
  }

  // 2. Torpedplanen kommer lågt från vänster, och jaktplanen dyker ned mot dem
  const TS = smal() ? 0.4 : 0.34, lag = akt(), mal = fartyg(lag, japan[0], 0.62, -0.2, 2.75, 1.15), tp = [0, 1, 2, 3].map(() => plan(lag, torped, TS)), jp = [0, 1, 2].map(() => plan(lag, jakt, 0.29)), tprok = tp.map(() => rok(lag, 12, 0.05, 0.42));
  // Planen kommer in i full storlek utifrån
  const NED = [0.42, 0.5, 0.56, null]; // när planet träffas, som andel av anfallet; ett kommer undan
  function ritaTorped(ms) {
    const u = kl((ms - TORPED) / (LETA - TORPED)); mal.glid(u);
    tp.forEach((p, i) => {
      const v = NED[i], z0 = 0.62 - i * 0.36, fall = v == null ? 0 : mjuk(v, v + 0.17, u), fart = v == null ? u : Math.min(u, v) + Math.max(0, u - v) * 0.6, bort = v == null ? mjuk(0.62, 0.85, u) : 0;
      const x = mellan((smal() ? -1.45 : -1.3) - (i % 2) * 0.16, 0.85, fart), y = 0.2 + 0.02 * Math.sin(u * 14 + i) - 0.19 * fall + 0.3 * bort;
      p.position.set(x, y, mellan(z0, z0 * 0.55 - 0.05, fart) + 0.55 * bort); p.rotation.set(0.28 * fall - 0.12 * bort, 1.62 - 0.9 * bort, (i % 2 ? 1 : -1) * 0.7 * fall + 0.45 * bort);
      p.scale.setScalar(TS * (1 - mjuk(0.8, 1, fall)) + 1e-4); p.visible = fall < 1; p.folk.visible = fall === 0;
      tprok[i](x - 0.1, y + 0.02, p.position.z, v == null ? 0 : (u - v) * (LETA - TORPED), v == null ? 0 : 1 - mjuk(v + 0.17, v + 0.34, u));
    });
    jp.forEach((p, i) => { const w = kl(u * 1.15 - i * 0.07), ned = mjuk(0.05, 0.42, w); p.position.set(mellan(1.05, -1.0, w), mellan(0.8, 0.46, ned) + 0.2 * mjuk(0.8, 1, w), -0.4 + i * 0.36); p.rotation.set(0.42 * (ned > 0 && ned < 1 ? Math.sin(ned * Math.PI) : 0) - 0.15 * mjuk(0.8, 1, w), -1.5 - 0.1 * i, 0.25 * Math.sin(w * 7 + i)); p.scale.setScalar(0.29 * mjuk(0, 0.06, w) * (1 - mjuk(0.93, 1, w)) + 1e-4); });
  }

  // 3. Störtbombplanen på nära håll, med pilot och skytt. De letar mot sydväst, vänder norrut och ser fartygen långt borta framför sig
  const leta = akt(), nara = [[0.02, 0.5, 0.28, 1.15], [-0.62, 0.62, -0.42, 0.5], [0.66, 0.68, -0.45, 0.5]].map(([x, y, z, s]) => Object.assign(plan(leta, stort, s), { hem: [x, y, z] }));
  const langtBort = [[-0.62, -0.66], [-0.1, -0.78], [0.42, -0.68]].map(([x, z], i) => fartyg(leta, japan[i % 2], x, z, 1.9, 0.3));
  const skyar = Array.from({ length: 12 }, (_, i) => Object.assign(moln(leta, rokar[i % 3], 4), { i }));
  function ritaLeta(ms) {
    const u = kl((ms - LETA) / (DYK - LETA)), svang = mjuk(0.38, 0.62, u);
    nara.forEach((p, i) => { p.position.set(p.hem[0], p.hem[1] + 0.02 * Math.sin(ms / 620 + i * 1.7), p.hem[2]); p.rotation.set(0.05, mellan(-0.75, -2.75, svang), 0.05 * Math.sin(ms / 900 + i) + 0.42 * Math.sin(svang * Math.PI)); });
    langtBort.forEach(f => f.scale.setScalar(0.3 * mjuk(0.56, 0.76, u) + 1e-4));
    // Molnen under planen glider bakåt längs kursen
    const kurs = mellan(-0.75, -2.75, svang), [dx, dz] = [Math.sin(kurs), Math.cos(kurs)];
    skyar.forEach(m => { const v = (u * 1.5 + m.i * 0.37) % 1, b = ((m.i * 0.61) % 1) * 2 - 1, l = 1 - 2 * v; m.position.set(dx * l + dz * b, 0.16 + 0.07 * (m.i % 3), dz * l - dx * b); m.scale.set(0.62, 0.3, 1); m.material.color.set(0xd5d9d8); m.material.opacity = 0.5 * mjuk(0, 0.2, v) * (1 - mjuk(0.75, 1, v)); });
  }

  // 4. Störtbombplanen dyker mot tre hangarfartyg, ett i taget. Ljuset vid träffen växer och avtar mjukt; röken stannar kvar i slutbilden
  const dyk = akt(), MAL = [[-0.6, 0.12, 2.5, 0], [0.12, -0.52, 2.2, 1], [0.58, 0.3, 2.75, 0]], TRAFF = [2300, 3600, 4900];
  const skepp = MAL.map(([x, z, kurs, j]) => fartyg(dyk, japan[j], x, z, kurs, 0.92)), dykare = MAL.flatMap(() => [0, 1].map(() => plan(dyk, stort, 0.3)));
  const bomber = MAL.map(() => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, 0.024, 5, 10), new THREE.MeshLambertMaterial({ color: 0x34372f })); dyk.add(b); return b; }), brand = MAL.map(() => rok(dyk, 20, 0.1, 0.8));
  const sken = MAL.map(() => [0, 1].map(k => moln(dyk, ljusyta, 7, { blending: THREE.AdditiveBlending, depthTest: false, color: k ? 0xffdca6 : 0xc8692c })));
  // Sotet på däcket efter träffen, ojämnt i kanten
  const sotyta = yta(128, 256, (g, w, h, r) => { for (let i = 0; i < 90; i++) { const v = r() * 6.28, u = Math.sqrt(r()), x = w / 2 + Math.cos(v) * u * w * 0.36, y = h / 2 + Math.sin(v) * u * h * 0.36, q = 6 + 20 * r() * (1 - u * 0.6); const c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, 'rgba(14,12,11,0.6)'); c.addColorStop(1, 'rgba(14,12,11,0)'); g.fillStyle = c; g.fillRect(0, 0, w, h); } }, 12);
  const sot = skepp.map(f => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.118, 0.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sotyta, transparent: true, depthWrite: false })); m.position.set(0, 0.0835, 0); m.renderOrder = 3; m.geometry.addEventListener('dispose', () => sotyta.dispose()); f.add(m); return m; });
  function ritaDyk(ms) {
    MAL.forEach(([x, z], i) => {
      const t0 = DYK + TRAFF[i], sedan = ms - t0, sida = x > 0.4 ? -1 : 1;
      for (const k of [0, 1]) {
        const p = dykare[i * 2 + k], v = (sedan - k * 650 + 1500) / 1500, ur = kl((v - 0.72) / 0.9), ned = kl(v / 0.86); // v = 0 överst, 0.72 där bomben släpps och planet planar ut
        p.visible = v > 0 && ur < 1; p.last.visible = v < 0.72;
        p.position.set(x - sida * mellan(0.42, 0.06, ned) + sida * 1.0 * ur * ur, mellan(1.35, 0.4, ned) + 0.12 * ur * ur, z + 0.03 + k * 0.12);
        p.rotation.set(mellan(1.12, -0.12, mjuk(0, 0.5, ur)), sida * Math.PI / 2, 0); p.scale.setScalar(0.3 * mjuk(0, 0.1, v) * (1 - mjuk(0.75, 1, ur)) + 1e-4);
      }
      const f = kl((sedan + 420) / 420); bomber[i].visible = f > 0 && f < 1; bomber[i].position.set(x - sida * 0.119 * (1 - f), mellan(0.53, 0.1, f * f), z + 0.03 * (1 - f)); bomber[i].rotation.z = sida * 0.4 * (1 - f);
      // Ljuset växer och avtar mjukt; sedan ligger en svag glöd kvar under röken
      const ljus = mjuk(-60, 420, sedan) * (1 - mjuk(420, 1700, sedan)), glod = 0.3 * mjuk(300, 1500, sedan);
      skepp[i].glid(1 - 0.8 * (1 - mjuk(DYK, t0 + 2500, ms))); skepp[i].svall.opacity = 1 - 0.8 * mjuk(400, 3800, sedan); sot[i].material.opacity = mjuk(100, 900, sedan); // fartyget tappar fart
      sken[i].forEach((s, k) => { s.position.set(x, 0.1, z); s.scale.setScalar(k ? 0.1 + 0.2 * ljus : 0.24 + 0.4 * ljus); s.material.opacity = Math.min(1, 0.75 * ljus + glod); s.visible = s.material.opacity > 0.01; });
      brand[i](x, 0.1, z, sedan - 150);
    });
  }

  // Diset som drar förbi vid varje scenbyte, så att figurerna aldrig hoppar
  const BYTEN = [TORPED, LETA, DYK], dis = Array.from({ length: 24 }, (_, i) => { const o = moln(scen, rokar[i % 3], 9, { depthTest: false, color: 0x8fa3ac }), v = i * 2.4, r = 1.55 * Math.sqrt((i + 0.5) / 24); o.hem = [Math.cos(v) * r, 0.25 + 0.3 * ((i * 0.37) % 1), Math.sin(v) * r * 0.8]; o.material.rotation = i; o.scale.setScalar(1.8); return o; });
  function ritaDis(ms) { const b = BYTEN.find(q => Math.abs(ms - q) < 750), u = b ? (ms - b) / 750 : 1, tat = 1 - mjuk(0.15, 1, Math.abs(u)); dis.forEach(o => { o.visible = tat > 0.01; o.position.set(o.hem[0] + 0.3 * u, o.hem[1], o.hem[2]); o.material.opacity = 0.85 * tat; }); }

  const akter = [[start, 0, TORPED, ritaStart], [lag, TORPED, LETA, ritaTorped], [leta, LETA, DYK, ritaLeta], [dyk, DYK, Infinity, ritaDyk]];
  const plats = text(post.track.places[0].name), skylt = etikett([lon, lat], plats, null, { ungefar: false }); skylt.tack(true);
  return {
    rita(ms) {
      for (const [g, fran, till, gor] of akter) {
        g.visible = ms >= fran && ms < till;
        if (!g.visible) continue;
        gor(ms);
      }
      ritaDis(ms);
      skylt.visa(ms < 1500);
      return text(stegVid(post.track.times, ms).text);
    },
    kamera: ms => naraKamera({ globe, lat, lon, smal, fri }, { skala: BREDD, bredd: 2.3, hojd: 1.8, over: LYFT, bas: 0.02, norrut: 0 }, { lat, lon, zoom: smal() ? 1.5 : 2, utanMarkorer: true }, mjuk(500, 2300, ms)),
    egenKlocka: true, langKlocka: true, utanSken: true, utanKort: true, narbild: true, kortRuta: true,
    platser: plats,
    bild() { const m = globe.project(scen.position); globe.canvas.dataset.animationsfigur = `${Math.round(m.x)},${Math.round(m.y)}`; }, // var havet ligger, för proven
    slut() { delete globe.canvas.dataset.animationsfigur; },
    /** Platt karta: slutbilden ritad ovanifrån i den fria ytan, tre brinnande fartyg, med en linje till platsen. */
    platt(ctx, W, H, u) {
      const f = friKarta({ wide: 2.3, high: 1.5 }), py = (90 - lat) / 180 * H; let px = (lon + 180) / 360 * W;
      if (f) {
        const sx = f.px * W, sy = f.py * H, e = Math.min(300 / 2.3, (f.width / f.px - 16) / 2.3, (f.height / f.py - 16) / 1.5), [mx, my] = [(f.left + f.width / 2) * W, (f.top + f.height / 2) * H];
        px += Math.round((mx - px) / W) * W;
        if (e > 0) for (const varv of [-W, 0, W]) {
          ctx.save(); ctx.globalAlpha = u; ctx.translate(varv, 0);
          ctx.strokeStyle = farg('--brass').getStyle(); ctx.lineWidth = 1.5 * sx; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(px, py); ctx.stroke();
          ctx.translate(mx, my); ctx.scale(e * sx, e * sy);
          ctx.fillStyle = vatten.getStyle(); ctx.fillRect(-1.15, -0.75, 2.3, 1.5); ctx.lineWidth = 0.012; ctx.strokeRect(-1.15, -0.75, 2.3, 1.5); ctx.beginPath(); ctx.rect(-1.15, -0.75, 2.3, 1.5); ctx.clip();
          for (const [x, z, kurs, j] of MAL) {
            const torn = j ? -1 : 1;
            ctx.save(); ctx.translate(x, z + 0.07); ctx.scale(0.82, 0.82); ctx.save(); ctx.rotate(-kurs);
            for (const k of [-1, 1]) { const v = ctx.createLinearGradient(0, 0.3, 0, -0.75); v.addColorStop(0, 'rgba(205,220,222,0.4)'); v.addColorStop(1, 'rgba(205,220,222,0)'); ctx.strokeStyle = v; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(k * 0.05, 0.36); ctx.lineTo(k * 0.12, -0.75); ctx.stroke(); }
            ctx.fillStyle = 'rgb(112,103,86)'; ctx.strokeStyle = 'rgba(30,30,30,0.7)'; ctx.lineWidth = 0.007; ctx.beginPath(); ctx.moveTo(-0.056, -0.49); ctx.lineTo(-0.062, -0.4); ctx.lineTo(-0.062, 0.35); ctx.quadraticCurveTo(-0.06, 0.44, -0.042, 0.49); ctx.lineTo(0.042, 0.49); ctx.quadraticCurveTo(0.06, 0.44, 0.062, 0.35); ctx.lineTo(0.062, -0.4); ctx.lineTo(0.056, -0.49); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(222,217,202,0.7)'; for (let d = -0.44; d < 0.44; d += 0.055) ctx.fillRect(-0.004, d, 0.008, 0.032);
            ctx.fillStyle = 'rgb(84,88,90)'; ctx.fillRect(torn * -0.07 - 0.013, 0.13, 0.026, 0.07); ctx.restore(); // tornet: styrbord är åt väster när fören pekar nedåt
            for (let k = 0; k < 9; k++) { const q = 0.055 + 0.024 * k, X = 0.062 * k, Y = -0.045 * k, l = 34 + 9 * k, c = ctx.createRadialGradient(X, Y, 0, X, Y, q); c.addColorStop(0, k ? `rgba(${l},${l - 3},${l - 7},${0.85 - 0.075 * k})` : 'rgba(206,112,52,0.95)'); c.addColorStop(1, `rgba(${l},${l - 3},${l - 7},0)`); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X, Y, q, 0, 7); ctx.fill(); }
            ctx.restore();
          }
          ctx.restore();
        }
      }
      for (const varv of [-W, 0, W]) for (const [r, fyll] of [[6, 'rgba(12,24,44,0.85)'], [4, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(px + varv, py, r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill(); }
    },
  };
}
