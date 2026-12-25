// Animationen flygningar (#4964): några korta flygningar samma dag, i en förstorad skiss på kartan vid händelsens plats. Varje rad i track är en
// flygning: klockslag, sekunder i luften, längd och största höjd i meter (0 = källan anger ingen höjd). Varje flygning har sin egen bana, under varandra
// och i samma skala, och alla spelas FORT gånger så fort som i verkligheten, så att både längderna och tiderna går att jämföra.
// Planet (en 3D-figur) är ritat STOR gånger så stort. Kurvans form är illustration. Uppåt i skissen är norrut på kartan; därför har den egen mörk botten.
import { t as text } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { fordon } from '../figurer-fordon.js';
import { figur } from '../figurer-rymd-och-teknik.js';
import { klockslag, kl, mjuk } from './bana.js';
import { skiss } from './skiss.js';

const [MINUT, SEK, LANGD, HOJD] = [0, 1, 2, 3]; // kolumnerna i track
/** När varje flygning börjar, i millisekunder från start, och hur många gånger fortare än i verkligheten de går. */
export const START = [4500, 7800, 9600, 11600], FORT = 10;
const STOR = 5, PLAN = 12.3 / 1.35 * STOR; // figuren är 1,35 bred och planet 12,3 meter mellan vingspetsarna
const BANA = 44, [VANSTER, HOGER, UPP, NER] = [34, 36, 58, 14]; // meter mellan banorna, och skissens kanter
const LOKAL = LANG === 'en' ? 'en-GB' : LANG;

/** Höjden (0-1) när andelen u av flygningen har gått: upp, en eller flera vågor och ner. */
export const kurva = (u, langd) => Math.min(mjuk(0, 0.2, u), 1 - mjuk(0.86, 1, u)) * (0.7 - 0.3 * Math.cos(2 * Math.PI * u * Math.max(1, Math.round(langd / 45))));

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri }) {
  const { rows, places } = post.track, langst = Math.max(...rows.map(r => r[LANGD])), y = i => -BANA * i, slut = i => START[i] + rows[i][SEK] * 1000 / FORT;
  const e = data.byId[post.event], [lon, lat] = e.location.coordinates, hojd = r => r[HOJD] || rows.find(x => x[HOJD])[HOJD];
  const dag = new Intl.DateTimeFormat(LOKAL, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${e.edtf}T00:00Z`));
  const matt = r => `${r[LANGD] === langst ? '' : '≈\u00a0'}${Math.round(r[LANGD])}\u00a0m, ${r[SEK]}\u00a0s`;
  const namn = (r, i) => `${text(places[i].name)}${smal() ? ':' : `, ${klockslag(r[MINUT])}:`} ${matt(r)}`; // klockslaget får inte plats i mobil
  const kant = { vanster: VANSTER, hoger: langst + HOGER, upp: UPP, ner: BANA * (rows.length - 1) + NER }, bredd = kant.vanster + kant.hoger;
  const s = skiss({ globe, grupp, farg, etikett, smal, fri, plats: [lon, lat], kanter: kant, bredd: 0.5, kort: false, storst: 780, exakt: true });
  if (!smal()) s.plan.rotateZ(0.009); // vid sidan av mitten lutar skissen en halv grad i perspektivet
  s.yta(s.ruta(-0.5, y(rows.length - 1) - 4, 0.5, 4), '--parchment', 10, 0.6); // startlinjen
  const plan = figur('biplane', { ordning: 14, bygg: g => { for (const _ of fordon.biplane(g)); } });
  plan.traverse(o => { if (o.isLineSegments) o.material.color.set(0x8f8468); else o.material?.emissive.set(0x4a4436); }); // skissens botten är mörk: ljusa upp duken och linorna
  plan.scale.setScalar(PLAN); s.plan.add(plan);
  const banor = rows.map((r, i) => {
    s.yta(s.ruta(-VANSTER + 6, y(i) - 0.7, langst + HOGER - 6, y(i)), '--parchment', 10, 0.4); // marken
    const punkter = Array.from({ length: 121 }, (_, k) => [r[LANGD] * k / 120, y(i) + hojd(r) * kurva(k / 120, r[LANGD])]);
    const sist = i === rows.length - 1;
    return {
      spar: s.band(punkter, '--lamp', 12, 0.8), stopp: s.yta(s.ruta(r[LANGD] - 0.5, y(i) - 4, r[LANGD] + 0.5, y(i) + 4), '--brass-light', 11),
      skylt: sist ? s.skylt(r[LANGD] - 30, y(i) + 17, namn(r, i), '', -4, 0) : s.skylt(r[LANGD] + 26, y(i) + 8, namn(r, i), '', 4, 0),
    };
  });
  const orten = s.skylt(kant.hoger, UPP - 10, text(e.place).split(',')[0], '', -8, 0), rubrik = s.skylt(-VANSTER, UPP - 10, ui('animation.sketch'), '', 8, 0);

  return {
    egenKlocka: true, utanKort: true,
    rita(ms) {
      const inne = mjuk(1000, 2000, ms), i = Math.max(0, START.findLastIndex(t => ms >= t)), r = rows[i], u = kl((ms - START[i]) / (slut(i) - START[i]));
      s.tona(inne);
      // Planet flyger, står kvar en kort stund och ställs sedan vid starten av nästa bana
      const bort = i < rows.length - 1 ? mjuk(START[i + 1] - 500, START[i + 1] - 300, ms) : 0, nasta = bort === 1, hit = nasta ? i + 1 : i, v = nasta ? 0 : u;
      const lut = (kurva(Math.min(1, v + 0.01), r[LANGD]) - kurva(Math.max(0, v - 0.01), r[LANGD])) * hojd(r) / (0.02 * r[LANGD]);
      plan.position.set(rows[hit][LANGD] * v, y(hit) + hojd(rows[hit]) * kurva(v, rows[hit][LANGD]), 0);
      plan.rotation.set(0.18, -0.5, v > 0 && v < 1 ? Math.atan(lut) : 0);
      plan.tona(inne * (nasta ? mjuk(START[i + 1] - 300, START[i + 1] - 100, ms) : 1 - bort));
      banor.forEach((b, k) => {
        b.spar.fram(k < i ? 1 : k === i ? u : 0); b.stopp.visible = ms >= slut(k);
        b.skylt.visa(ms >= slut(k) + 100);
      });
      orten.visa(inne > 0.5); rubrik.visa(inne > 0.5);
      return ms < START[0] ? dag : `${(u * r[SEK]).toLocaleString(LOKAL, { maximumFractionDigits: 0 })}\u00a0s`;
    },
    kamera: s.kamera,
    platser: rows.map((r, i) => `${text(places[i].name)} ${klockslag(r[MINUT])}: ${matt(r)}`).join('; '),
    /** Platt karta: samma skiss, ritad i havet snett nedanför platsen. */
    platt(ctx, W, H, u) {
      const k = (smal() ? 190 : 250) / bredd * u, px = (lon + 180) / 360 * W, py = (90 - lat) / 180 * H;
      const x0 = px + (smal() ? 14 : 26) * u + VANSTER * k, y0 = py + 12 * u + UPP * k, xy = (x, h) => [x0 + x * k, y0 - h * k];
      const linje = (ton, bred, ...p) => { ctx.beginPath(); p.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](...q)); ctx.strokeStyle = ton; ctx.lineWidth = bred * u; ctx.stroke(); };
      linje('rgba(226,190,112,0.9)', 1.5, [px, py], xy(-VANSTER, UPP));
      ctx.fillStyle = 'rgba(12,24,44,0.96)'; ctx.beginPath(); ctx.rect(...xy(-VANSTER, UPP), bredd * k, (kant.upp + kant.ner) * k); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(243,232,207,1)'; ctx.font = `600 ${11 * u}px sans-serif`; ctx.textAlign = 'left';
      rows.forEach((r, i) => {
        linje('rgba(243,232,207,0.4)', 1, xy(-VANSTER + 6, y(i)), xy(kant.hoger - 6, y(i))); linje('rgba(255,226,140,1)', 3, xy(0, y(i)), xy(r[LANGD], y(i)));
        ctx.fillText(`${text(places[i].name)} ${matt(r)}`, ...xy(0, y(i) + 9));
      });
    },
  };
}
