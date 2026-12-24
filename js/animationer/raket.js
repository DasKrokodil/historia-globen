// Animationen raket (#4739): en kort raketflykt sedd från sidan, som en skiss på kartan vid händelsens plats. Källan ger flykttiden, höjden,
// avståndet, väglängden och raketens längd (raderna i track). Skissen håller måtten sinsemellan, men flykten är för liten för att synas på en
// jordglob, så hela skissen är kraftigt förstorad och raketen ritad dubbelt så stor. Bågens form mellan måtten och riktningen är illustration.
// Flykten spelas i verklig tid. Uppåt i skissen är norrut på kartan; därför har den en egen mörk botten med ram.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { kl, mjuk, bage } from './bana.js';

const [SEK, HOJD, AVSTAND, VAG, LANGD] = [0, 1, 2, 3, 4]; // kolumnerna i track
/** Motorn tänds vid TAND och raketen lyfter vid LYFT (millisekunder); landningen är LYFT plus källans flykttid. */
export const TAND = 8600, LYFT = 11900;
const RAKET = 2; // raketen ritas så här många gånger större än resten av skissen
const [VANSTER, HOGER, UPP, NER] = [66, 9, 25, 11]; // skissens kanter från startplatsen, i meter
const BREDD = VANSTER + HOGER, SKISS = 0.42; // skissens bredd i klotradier
const LOKAL = LANG === 'en' ? 'en-GB' : LANG;

export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const slut = post.track.rows.at(-1), T = slut[SEK] * 1000, NERE = LYFT + T;
  const b = bage({ hojd: slut[HOJD], avstand: slut[AVSTAND], vag: slut[VAG] }), langd = slut[LANGD] * RAKET;
  const e = data.byId[post.event], [lon, lat] = e.location.coordinates;
  const m = SKISS * R / BREDD; // en meter i skissen
  const tal = (v, d) => v.toLocaleString(LOKAL, { minimumFractionDigits: d, maximumFractionDigits: d });
  const dag = new Intl.DateTimeFormat(LOKAL, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${e.edtf}T00:00Z`));

  // Skissens plan ligger mot klotet: x åt öster, y åt norr vid skissens mitt, så att den står rakt i bild. Flykten går åt vänster från platsen
  const start = latLonToVec3(lat, lon, 1), UPPAT = new THREE.Vector3(0, 1, 0), [mx, my] = [(HOGER - VANSTER) / 2, (UPP - NER) / 2];
  const axlar = n => { const o = UPPAT.clone().cross(n).normalize(); return [o, n.clone().cross(o)]; };
  let ut = start.clone(), [ost, norr] = axlar(ut);
  for (let i = 0; i < 6; i++) { ut = start.clone().addScaledVector(ost, mx * m / R).addScaledVector(norr, my * m / R).normalize(); [ost, norr] = axlar(ut); }
  /** Den fria bredden: mellan rutan och faktarutan på dator, hela skärmen i mobil. px: skissens bredd, sida: dess mitt från skärmens, i klotradier. */
  const friYta = () => {
    const w = globe.canvas.clientWidth, [v, h] = smal() ? [0, w] : [404, w > 1200 ? w - 420 : w]; // faktarutan är dold upp till 1200 px, som i css/style.css
    const px = Math.min(640, (h - v) * (smal() ? 0.9 : 0.94));
    return { px, sida: ((v + h) / 2 - w / 2) / px * SKISS };
  };
  // Ligger skissen vid sidan av skärmens mitt lutar norr i bilden: vrid tillbaka så att marken blir vågrät
  const lutning = friYta().sida * Math.tan(Math.asin(ut.y));
  ost.applyAxisAngle(ut, -lutning); norr.applyAxisAngle(ut, -lutning);
  const plan = new THREE.Group();
  plan.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ost, norr, ut));
  plan.position.copy(ut).multiplyScalar(R * 1.03).addScaledVector(ost, -mx * m).addScaledVector(norr, -my * m); plan.scale.setScalar(m);
  grupp.add(plan);
  const ytor = []; // { material, full }: tonas in tillsammans
  const yta = (geo, namn, ordning, full = 1, i = plan) => {
    const material = new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
    const del = new THREE.Mesh(geo, material); del.renderOrder = ordning; i.add(del); ytor.push({ material, full });
    return del;
  };
  const ruta = (x0, y0, x1, y1) => new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
  const K = 0.35; // ramens tjocklek
  yta(ruta(-VANSTER - K, -NER - K, HOGER + K, UPP + K), '--brass', 8, 0.9);
  yta(ruta(-VANSTER, -NER, HOGER, UPP), '--night', 9, 1);
  yta(ruta(-VANSTER + 3, -0.5, HOGER - 3, 0), '--parchment', 10, 0.75); // marken

  // Måtten: höjden vid bågens topp och avståndet under marken
  const matt = (...delar) => { const g = new THREE.Group(); plan.add(g); for (const d of delar) yta(ruta(...d), '--brass-light', 11, 0.9, g); return g; };
  const xt = -b.topp.x, av = -slut[AVSTAND];
  const hojd = matt([xt - 0.15, 0, xt + 0.15, slut[HOJD]], [xt - 1, slut[HOJD] - 0.15, xt + 1, slut[HOJD] + 0.15]);
  const avstand = matt([av, -2.65, 0, -2.35], [av - 0.15, -3.5, av + 0.15, -1.5], [-0.15, -3.5, 0.15, -1.5]);

  // Spåret: korta bitar längs bågen, så att det kan visas en bit i taget
  const DELAR = 160, B = 0.42, hornor = [], index = [];
  for (let i = 0; i <= DELAR; i++) {
    const p = b.at(i / DELAR), f = b.at((i - 0.5) / DELAR), n = b.at((i + 0.5) / DELAR), l = Math.hypot(n.x - f.x, n.y - f.y) || 1;
    const [nx, ny] = [-(n.y - f.y) / l * B, (n.x - f.x) / l * B];
    hornor.push(-(p.x + nx), p.y + ny, 0, -(p.x - nx), p.y - ny, 0);
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
  }
  const band = new THREE.BufferGeometry();
  band.setAttribute('position', new THREE.Float32BufferAttribute(hornor, 3)); band.setIndex(index);
  yta(band, '--lamp', 12);

  // Raketen: motorn överst, tankarna underst och två rör emellan. Längden är 1, y = 0 är botten
  const raket = new THREE.Group(); raket.scale.setScalar(langd); plan.add(raket);
  const form = (punkter, namn, ordning) => yta(new THREE.ShapeGeometry(new THREE.Shape(punkter.map(p => new THREE.Vector2(...p)))), namn, ordning, 1, raket);
  form([[-0.075, 0], [0.075, 0], [0.075, 0.3], [0, 0.4], [-0.075, 0.3]], '--parchment', 14);
  for (const x of [-0.07, 0.07]) form([[x - 0.014, 0.28], [x + 0.014, 0.28], [x + 0.014, 0.9], [x - 0.014, 0.9]], '--parchment', 14);
  form([[-0.085, 0.86], [0.085, 0.86], [0.085, 0.95], [0, 1], [-0.085, 0.95]], '--parchment', 14);
  form([[-0.05, 0.72], [0.05, 0.72], [0.025, 0.86], [-0.025, 0.86]], '--brass-light', 14); // munstycket
  const eld = form([[-0.06, 0.73], [0.06, 0.73], [0.11, 0.55], [0, 0.2], [-0.11, 0.55]], '--lamp', 15);

  /** Platsen [lon, lat] på klotet för en punkt i skissen, för skyltarna. */
  const plats = (x, y) => { const v = ut.clone().multiplyScalar(1.03).addScaledVector(ost, (x - mx) * m / R).addScaledVector(norr, (y - my) * m / R).normalize(); return [(Math.atan2(v.z, -v.x) * 180 / Math.PI + 360) % 360 - 180, Math.asin(v.y) * 180 / Math.PI]; };
  const skylt = (x, y, namn, tid, dx, dy, mitt = false) => { const l = etikett(plats(x, y), namn, tid, { dx, dy, mitt, ungefar: false }); l.tack(true); return l; };
  const orten = skylt(HOGER, UPP, text(e.place).split(',')[0], smal() ? '' : dag, -8, 20), skiss = skylt(-VANSTER, UPP, ui('animation.sketch'), '', 8, 20), motor = skylt(0, langd * 0.85, ui('animation.engine'), '', -14, 0);
  const hojdskylt = skylt(xt, slut[HOJD] / 2, `${tal(slut[HOJD], 1)} m`, '', 8, 0), avstandsskylt = skylt(av / 2, -2.5, `${tal(slut[AVSTAND], 0)} m`, '', 0, 16, true);
  orten.tand(true);

  return {
    egenKlocka: true,
    rita(ms) {
      const inne = mjuk(1000, 2000, ms), f = kl((ms - LYFT) / T), u = f ** 1.5; // långsamt först, sedan fortare
      for (const y of ytor) y.material.opacity = y.full * inne;
      band.setDrawRange(0, Math.floor(u * DELAR) * 6);
      // Efter nedslaget tonas raketen bort, eftersom källorna inte säger hur den låg, och står åter svagt vid starten: slutbilden ska visa vad som flög
      const borta = mjuk(NERE + 300, NERE + 800, ms), ater = mjuk(NERE + 900, NERE + 1500, ms), v = ater > 0 ? 0 : u;
      const p = b.at(v), a = b.at(v - 0.01), c = b.at(v + 0.01), vinkel = Math.atan2(c.x - a.x, c.y - a.y); // från lodrätt, åt vänster
      raket.rotation.z = vinkel;
      raket.position.set(-p.x + Math.sin(vinkel) * langd * v, p.y - Math.cos(vinkel) * langd * v, 0); // står på marken vid starten, slår ner med nosen
      for (const d of raket.children) d.material.opacity = inne * (ater > 0 ? 0.65 * ater : 1 - borta);
      eld.material.opacity = inne * mjuk(TAND, TAND + 600, ms) * (1 - mjuk(NERE - 200, NERE, ms));
      hojd.visible = ms >= NERE + 700;
      for (const l of [orten, skiss, avstandsskylt]) l.visa(inne > 0.5); // avståndet syns från början, så att skissen inte läses som en färd över landet
      motor.visa(ms >= 4800 && ms < TAND); hojdskylt.visa(hojd.visible);
      return ms < LYFT ? dag : `${tal(f * slut[SEK], 1)} s`;
    },
    /** Kameran går ner över skissen, så nära att den fyller den fria bredden. */
    kamera() {
      const { px, sida } = friYta(), avst = SKISS * R * globe.canvas.clientHeight / (px * 2 * Math.tan(globe.camera.fov * Math.PI / 360)) + 1.03 * R;
      const [lo, la] = plats(mx - sida * BREDD / SKISS, my);
      return { lat: la, lon: lo, zoom: globe.baseDist / Math.max(1.2 * R, avst), max: 9, utanMarkorer: true };
    },
    /** Platt karta: samma skiss, ritad i havet snett nedanför platsen, så att den inte hamnar under sidhuvudet. */
    platt(ctx, W, H, u) {
      const s = (smal() ? 190 : 250) / BREDD * u, px = (lon + 180) / 360 * W, py = (90 - lat) / 180 * H;
      const x0 = px + VANSTER * s + (smal() ? 14 : 26) * u, y0 = py + UPP * s + (smal() ? 0 : 12) * u, xy = (x, y) => [x0 + x * s, y0 - y * s];
      ctx.strokeStyle = 'rgba(226,190,112,0.9)'; ctx.lineWidth = 1.5 * u;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(...xy(-VANSTER, UPP)); ctx.stroke();
      ctx.fillStyle = 'rgba(12,24,44,0.96)';
      ctx.beginPath(); ctx.rect(...xy(-VANSTER, UPP), BREDD * s, (UPP + NER) * s); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(...xy(-VANSTER + 3, 0)); ctx.lineTo(...xy(HOGER - 3, 0)); ctx.strokeStyle = 'rgba(243,232,207,0.75)'; ctx.stroke();
      ctx.beginPath(); for (let i = 0; i <= 60; i++) { const p = b.at(i / 60); ctx[i ? 'lineTo' : 'moveTo'](...xy(-p.x, p.y)); }
      ctx.strokeStyle = 'rgba(255,226,140,1)'; ctx.lineWidth = 3 * u; ctx.stroke();
      ctx.fillStyle = 'rgba(243,232,207,0.8)'; ctx.fillRect(...xy(-0.08 * langd, langd), 0.16 * langd * s, langd * s); // raketen vid starten, förenklad
      ctx.fillStyle = 'rgba(243,232,207,1)'; ctx.font = `600 ${12 * u}px sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(`${tal(slut[HOJD], 1)} m`, ...xy(xt, 5)); ctx.fillText(`${tal(slut[AVSTAND], 0)} m`, ...xy(av / 2, -5));
    },
  };
}
