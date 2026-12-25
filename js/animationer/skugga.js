// Animationen skugga (#4739): två städer, solen rakt över den ena och en skugga i den andra, sedda i ett snitt genom jorden. Skuggans vinkel är lika
// stor som vinkeln mellan städerna vid jordens mitt, och därför går avståndet att räkna upp till hela varvet. Raderna i track: platsen, hur stor del
// av cirkeln vinkeln är (50 = en femtiondel) och avståndet från den första platsen. Vinkeln ritas först förstorad (exaggerate) och krymper till sin
// rätta storlek innan sträckorna läggs runt jorden. Jorden, pinnarna och solen är inte i skala. Skissen har en egen mörk botten med ram.
import { THREE } from '../globe.js';
import { t as text, formatYear } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { kl, mjuk, pinnen } from './bana.js';
import { skiss } from './skiss.js';
import { visare3d, brunn3d } from '../figurer-himmel.js';

const [DEL, STRACKA] = [2, 3], RADIE = 22, PINNE = 11, SOL = 38; // kolumnerna i track, och måtten i skissens enheter med jordens mitt i nollpunkten
const KANTER = { vanster: 46, hoger: 46, upp: SOL + 2, ner: RADIE + 2 }, SKISS = 0.6;
/** Millisekunderna då strålarna, skuggan, vinkeln vid jordens mitt, krympningen och varvet börjar, och då varvet är slut. */
export const TIDER = { stralar: 4200, skugga: 8800, mitten: 10800, krymp: 14600, varv: 15800, slut: 18800 };
const LOKAL = LANG === 'en' ? 'en-GB' : LANG, BAGE = 24;

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri }) {
  const { rows, places, exaggerate } = post.track, antal = rows[1][DEL], stracka = rows[1][STRACKA];
  const ratt = 2 * Math.PI / antal, e = data.byId[post.event], [lon, lat] = e.location.coordinates, namn = places.map(p => text(p.name));
  const s = skiss({ globe, grupp, farg, etikett, smal, fri, plats: [lon, lat], kanter: KANTER, bredd: SKISS });
  const tal = v => (LANG === 'es' ? v.toLocaleString(LOKAL).replace('.', '\u00a0') : v.toLocaleString(LOKAL)); // som i texterna: 250 000 på spanska
  const cirkel = (r, fran, till, n, [x, y] = [0, 0]) => Array.from({ length: n + 1 }, (_, i) => { const v = fran + (till - fran) * i / n; return [x - r * Math.sin(v), y + r * Math.cos(v)]; });
  const linje = (namnet, ordning, halv, n = 1) => s.band(Array.from({ length: n + 1 }, (_, i) => [i, 0]), namnet, ordning, halv);

  const tunn = smal() ? 0.22 : 0.14; // strålar och radier: tjockare i mobil, där skissen är mindre

  s.yta(new THREE.CircleGeometry(RADIE, 96), '--ocean', 9.5, 0.75);
  s.band(cirkel(RADIE, 0, 2 * Math.PI, 160), '--parchment-dim', 10, 0.18);
  // Sträckorna runt jorden: en lucka mellan varje, så att de går att räkna
  const bitar = Array.from({ length: antal }, (_, i) => s.band(cirkel(RADIE, (i + 0.1) * ratt, (i + 0.9) * ratt, 6), '--lamp', 13, 0.55));
  const mellan = linje('--lamp', 12, 0.4, BAGE); // sträckan mellan städerna
  const stralar = [linje('--brass-light', 11, tunn), linje('--brass-light', 11, tunn)], stavar = [visare3d(PINNE), visare3d(PINNE)], brunn = brunn3d();
  brunn.position.set(RADIE * Math.sin(0.4), RADIE * Math.cos(0.4) - 0.6, 0.4); brunn.rotation.z = -0.4; s.plan.add(brunn, ...stavar); // brunnen står i Syene, bredvid visaren
  const skuggan = linje('--lamp', 15, 0.85, BAGE), radier = [linje('--brass-light', 11, tunn), linje('--brass-light', 11, tunn)];
  const vinklar = [linje('--lamp', 15, 0.22, BAGE), linje('--lamp', 15, 0.22, BAGE)]; // vid pinnens topp och vid jordens mitt

  const vid = exaggerate * ratt, forst = pinnen(vid, RADIE, PINNE), brak = `1/${antal}`;
  const syene = s.skylt(0, RADIE - 5, namn[0], '', 10, 26), alexandria = s.skylt(...forst.fot, namn[1], '', -20, 48), sist = s.skylt(...pinnen(ratt, RADIE, PINNE).fot, namn[1], '', -14, -12), syeneSist = s.skylt(0, RADIE, namn[0], '', 10, -12); // först den förstorade vinkeln, sist den rätta med skyltarna ovanför varvet
  const solen = s.skylt(0, SOL - 1, namn[2], '', 10, 4), toppen = s.skylt(forst.topp[0], forst.topp[1] - 3, brak, '', -14, -4), mitten = s.skylt(-1, 8, brak, '', 12, 30);
  const arsskylt = ui('animation.about', { time: formatYear(e.start) });
  const synlig = (del, v) => { del.visible = v > 0; del.scale.setScalar(1); del.material.opacity *= v; };

  return {
    egenKlocka: true, langKlocka: true,
    rita(ms) {
      const inne = mjuk(1000, 2000, ms), v = vid + (ratt - vid) * mjuk(TIDER.krymp, TIDER.varv, ms), a = pinnen(v, RADIE, PINNE);
      s.tona(inne);
      const sken = mjuk(TIDER.stralar, TIDER.stralar + 900, ms), ner = 1 - (1 - sken) ** 2, ut = mjuk(TIDER.skugga, TIDER.skugga + 900, ms), mitt = mjuk(TIDER.mitten, TIDER.mitten + 900, ms), varv = kl((ms - TIDER.varv) / (TIDER.slut - TIDER.varv));
      const kvar = 1 - mjuk(TIDER.krymp, TIDER.krymp + 500, ms); // vinkelbågarna släcks när vinkeln krymper: den rätta är för liten för dem
      // Strålarna är parallella: den ena träffar pinnen i den första staden uppifrån, den andra går förbi toppen på den andra och når marken där skuggan slutar
      stralar[0].flytta([[0, SOL], [0, SOL + (RADIE + PINNE - SOL) * ner]]); stralar[1].flytta([[a.topp[0], SOL], [a.topp[0], SOL + (a.skugga[1] - SOL) * ner]]);
      stavar[0].position.set(0, RADIE, 0.4); stavar[1].position.set(...a.fot, 0.4); stavar[1].rotation.z = v;
      for (const d of stavar) d.tona(inne);
      brunn.tona(inne * (1 - mjuk(TIDER.krymp, TIDER.krymp + 500, ms))); brunn.lys(sken);
      const slutet = Math.asin(-a.skugga[0] / RADIE);
      skuggan.flytta(cirkel(RADIE, v, v + (slutet - v) * ut, BAGE));
      radier[0].flytta([[0, RADIE], [0, RADIE * (1 - mitt)]]); radier[1].flytta([a.fot, a.fot.map(x => x * (1 - mitt))]);
      vinklar[0].flytta(cirkel(4.5, Math.PI, Math.PI + v, BAGE, a.topp)); vinklar[1].flytta(cirkel(6, 0, v, BAGE));
      mellan.flytta(cirkel(RADIE, 0, v, BAGE));
      for (const d of stralar) synlig(d, sken);
      synlig(skuggan, ut * kvar); synlig(vinklar[0], ut * kvar);
      for (const d of radier) synlig(d, mitt);
      synlig(vinklar[1], mitt * kvar);
      synlig(mellan, mjuk(TIDER.krymp - 700, TIDER.krymp, ms));
      const lagda = Math.floor(varv * antal);
      bitar.forEach((b, i) => synlig(b, i < lagda ? 1 : 0));
      syene.visa(inne > 0.5 && ms < TIDER.varv); syeneSist.visa(ms >= TIDER.varv); syeneSist.tand(true); alexandria.visa(inne > 0.5 && ms < TIDER.krymp); sist.visa(ms >= TIDER.varv);
      solen.visa(sken > 0.5 && ms < TIDER.varv); toppen.visa(ut > 0.5 && ms < TIDER.krymp); mitten.visa(mitt > 0.5 && ms < TIDER.krymp);
      syene.tand(sken >= 1); alexandria.tand(ut >= 1); sist.tand(true);
      return lagda ? `${lagda} × ${tal(stracka)} = ${tal(lagda * stracka)}` : arsskylt;
    },
    /** Kameran går nära Syene när solen står rakt över, sedan till Alexandria och skuggan, och tillbaka till hela skissen före vinkeln vid jordens mitt. */
    kamera(ms) {
      const k = s.kamera(), nara = mjuk(TIDER.stralar - 600, TIDER.stralar + 700, ms) * (1 - mjuk(TIDER.mitten - 500, TIDER.mitten + 700, ms)), over = mjuk(TIDER.skugga - 900, TIDER.skugga + 300, ms);
      const [lo, la] = s.lonlat(...[1.5, RADIE + 4].map((v, i) => v + (forst.fot[i] + (i ? 4 : smal() ? -2 : 3) - v) * over)), avst = globe.baseDist / k.zoom, mal = 1.03 + (avst - 1.03) * (smal() ? 0.62 : 0.42);
      return { ...k, lat: k.lat + (la - k.lat) * nara, lon: k.lon + (lo - k.lon) * nara, zoom: globe.baseDist / (avst + (mal - avst) * nara) };
    },
    /** Platt karta: samma skiss med hela varvet lagt, till vänster om platsen (faktarutan ligger till höger). */
    platt(ctx, W, H, u) {
      const { vanster, hoger, upp, ner } = KANTER, sk = (smal() ? 260 : 320) / (vanster + hoger) * u, px = (lon + 180) / 360 * W, py = (90 - lat) / 180 * H;
      const x0 = px - 12 * u - hoger * sk, y0 = py + (smal() ? 34 * u : (upp + ner) * sk * 0.3) - ner * sk, xy = ([x, y]) => [x0 + x * sk, y0 - y * sk];
      const streck = (punkter, fargen, bredd) => { ctx.beginPath(); punkter.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...xy(p))); ctx.strokeStyle = fargen; ctx.lineWidth = bredd * u; ctx.stroke(); };
      const [gul, ljus, massing] = ['rgba(255,226,140,1)', 'rgba(243,232,207,0.9)', 'rgba(226,190,112,0.9)'], a = pinnen(ratt, RADIE, PINNE);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 12 * u, py); ctx.strokeStyle = massing; ctx.lineWidth = 1.5 * u; ctx.stroke();
      ctx.beginPath(); ctx.rect(...xy([-vanster, upp]), (vanster + hoger) * sk, (upp + ner) * sk); ctx.fillStyle = 'rgba(12,24,44,0.96)'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x0, y0, RADIE * sk, 0, 2 * Math.PI); ctx.fillStyle = 'rgba(19,50,74,0.9)'; ctx.fill();
      for (let i = 0; i < antal; i++) streck(cirkel(RADIE, (i + 0.1) * ratt, (i + 0.9) * ratt, 4), gul, 3);
      streck([[0, 0], [0, RADIE + PINNE]], ljus, 1.5); streck([[0, 0], a.topp], ljus, 1.5);
      streck([[0, SOL], [0, RADIE + PINNE]], massing, 1.5); streck([[a.topp[0], SOL], a.skugga], massing, 1.5);
      ctx.fillStyle = ljus; ctx.font = `600 ${12 * u}px sans-serif`;
      ctx.textAlign = 'left'; ctx.fillText(namn[0], ...xy([1.5, RADIE + 2.5])); ctx.textAlign = 'right'; ctx.fillText(namn[1], ...xy([a.topp[0] - 1.5, RADIE + 2.5]));
      ctx.textAlign = 'center'; ctx.fillText(`${antal} × ${tal(stracka)}`, ...xy([0, -9]));
    },
  };
}
