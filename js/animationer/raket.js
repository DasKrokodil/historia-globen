// Animationen raket (#4739): en kort raketflykt sedd från sidan, som en skiss på kartan vid händelsens plats. Källan ger flykttiden, höjden,
// avståndet, väglängden och raketens längd (raderna i track). Skissen håller måtten sinsemellan, men flykten är för liten för att synas på en
// jordglob, så hela skissen är kraftigt förstorad och raketen (en 3D-figur, #4904) ritad fyra gånger så stor. Bågens form mellan måtten och riktningen är illustration.
// Flykten spelas i verklig tid. Uppåt i skissen är norrut på kartan; därför har den en egen mörk botten med ram.
import { THREE } from '../globe.js';
import { t as text } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { kl, mjuk, bage } from './bana.js';
import { skiss } from './skiss.js';
import { figur } from '../figurer-rymd-och-teknik.js';

const [SEK, HOJD, AVSTAND, VAG, LANGD] = [0, 1, 2, 3, 4]; // kolumnerna i track
/** Motorn tänds vid TAND och raketen lyfter vid LYFT (millisekunder); landningen är LYFT plus källans flykttid. */
export const TAND = 8600, LYFT = 11900;
const RAKET = 4; // raketen ritas så här många gånger större än resten av skissen
const [VANSTER, HOGER, UPP, NER] = [66, 9, 25, 11]; // skissens kanter från startplatsen, i meter
const BREDD = VANSTER + HOGER, SKISS = 0.42; // skissens bredd i klotradier
const LOKAL = LANG === 'en' ? 'en-GB' : LANG;

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri }) {
  const slut = post.track.rows.at(-1), T = slut[SEK] * 1000, NERE = LYFT + T;
  const b = bage({ hojd: slut[HOJD], avstand: slut[AVSTAND], vag: slut[VAG] }), langd = slut[LANGD] * RAKET;
  const e = data.byId[post.event], [lon, lat] = e.location.coordinates;
  const tal = (v, d) => v.toLocaleString(LOKAL, { minimumFractionDigits: d, maximumFractionDigits: d });
  const dag = new Intl.DateTimeFormat(LOKAL, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${e.edtf}T00:00Z`));

  // Flykten går åt vänster från platsen, som ligger i skissens nollpunkt
  const s = skiss({ globe, grupp, farg, etikett, smal, fri, plats: [lon, lat], kanter: { vanster: VANSTER, hoger: HOGER, upp: UPP, ner: NER }, bredd: SKISS });
  const { plan, yta, ruta, skylt } = s;
  yta(ruta(-VANSTER + 3, -0.5, HOGER - 3, 0), '--parchment', 10, 0.75); // marken

  // Måtten: höjden vid bågens topp och avståndet under marken
  const matt = (...delar) => { const g = new THREE.Group(); plan.add(g); for (const d of delar) yta(ruta(...d), '--brass-light', 11, 0.9, g); return g; };
  const xt = -b.topp.x, av = -slut[AVSTAND];
  const hojd = matt([xt - 0.15, 0, xt + 0.15, slut[HOJD]], [xt - 1, slut[HOJD] - 0.15, xt + 1, slut[HOJD] + 0.15]);
  const avstand = matt([av, -2.65, 0, -2.35], [av - 0.15, -3.5, av + 0.15, -1.5], [-0.15, -3.5, 0.15, -1.5]);

  const spar = s.band(Array.from({ length: 161 }, (_, i) => { const p = b.at(i / 160); return [-p.x, p.y]; }), '--lamp', 12);

  // Raketen: motorn överst, tankarna underst och två rör emellan. Längden är 1, y = 0 är botten
  const raket = new THREE.Group(); raket.scale.setScalar(langd); plan.add(raket);
  const kropp = figur('goddard-rocket', { ordning: 14 }), stallning = figur('goddard-frame', { ordning: 13 });
  kropp.rotation.y = stallning.rotation.y = 0.5; stallning.scale.setScalar(langd);
  raket.add(kropp); plan.add(stallning);
  // Lågan: tre mjuka, genomskinliga lager från munstycket som smalnar av ovanför skyddskonen
  const eld = [[0.03, 0.45, '--lamp', 0.35], [0.021, 0.54, '--lamp', 0.6], [0.011, 0.63, '--parchment', 0.95]].map(([r, spets, ton, styrka], i) => {
    const f = new THREE.Shape(); f.moveTo(-0.012, 0.775); f.bezierCurveTo(-r, 0.74, -r, 0.69, 0, spets); f.bezierCurveTo(r, 0.69, r, 0.74, 0.012, 0.775);
    return { m: yta(new THREE.ShapeGeometry(f, 24), ton, 15 + i, 1, raket), styrka };
  });

  const orten = skylt(HOGER, UPP, text(e.place).split(',')[0], smal() ? '' : dag, -8, 20), rubrik = skylt(-VANSTER, UPP, ui('animation.sketch'), '', 8, 20), motor = skylt(0, langd * 0.85, ui('animation.engine'), '', -14, 0);
  const hojdskylt = skylt(xt, slut[HOJD] / 2, `${tal(slut[HOJD], 1)} m`, '', 8, 0), avstandsskylt = skylt(av / 2, -2.5, `${tal(slut[AVSTAND], 0)} m`, '', 0, 16, true);
  orten.tand(true);

  return {
    egenKlocka: true,
    rita(ms) {
      const inne = mjuk(1000, 2000, ms), f = kl((ms - LYFT) / T), u = f ** 1.5; // långsamt först, sedan fortare
      s.tona(inne); spar.fram(u);
      // Efter nedslaget tonas raketen bort, eftersom källorna inte säger hur den låg, och står åter i ställningen: slutbilden ska visa vad som flög
      const borta = mjuk(NERE + 300, NERE + 800, ms), ater = mjuk(NERE + 900, NERE + 1500, ms), v = ater > 0 ? 0 : u;
      const p = b.at(v), a = b.at(v - 0.01), c = b.at(v + 0.01), vinkel = Math.atan2(c.x - a.x, c.y - a.y); // från lodrätt, åt vänster
      raket.rotation.z = vinkel;
      raket.position.set(-p.x + Math.sin(vinkel) * langd * v, p.y - Math.cos(vinkel) * langd * v, 0); // står på marken vid starten, slår ner med nosen
      kropp.tona(inne * (ater > 0 ? ater : 1 - borta)); stallning.tona(inne);
      for (const { m, styrka } of eld) m.material.opacity = styrka * inne * mjuk(TAND, TAND + 600, ms) * (1 - mjuk(NERE - 200, NERE, ms));
      hojd.visible = ms >= NERE + 700;
      for (const l of [orten, rubrik, avstandsskylt]) l.visa(inne > 0.5); // avståndet syns från början, så att skissen inte läses som en färd över landet
      motor.visa(ms >= 4800 && ms < TAND); hojdskylt.visa(hojd.visible);
      return ms < LYFT ? dag : `${tal(f * slut[SEK], 1)} s`;
    },
    kamera: s.kamera,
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
