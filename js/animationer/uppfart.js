// Animationen uppfart (#4739): en uppskjutning som en stilla höjdskala i en skiss på kartan vid händelsens plats. Varje rad i track är en
// belagd punkt: sekunder efter starten och höjd i meter. En punkt stiger längs skalan och stannar vid den sista raden. Datumet står stilla i rutan, och tiden visas först vid slutet. Farkosten (händelsens
// fält figure, #4904) står hel vid starten och följer punkten en kort bit; den har tonats bort långt före olyckan. Mer än så ritas inte: ingen eld, ingen rök och ingenting som bryts sönder. Uppåt i skissen är norrut på kartan; därför har den egen mörk botten.
import { THREE } from '../globe.js';
import { t as text } from '../model.js';
import { LANG } from '../i18n.js';
import { kl, mjuk } from './bana.js';
import { skiss } from './skiss.js';
import { figur, harFigur } from '../figurer-rymd-och-teknik.js';

const BORTA = [0.1, 0.28]; // andelar av höjden: där tonas farkosten bort, innan texten berättar om felet
const LOKAL = LANG === 'en' ? 'en-GB' : LANG;

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri }) {
  const tr = post.track, [SEK, HOJD] = ['seconds', 'height'].map(k => tr.columns.indexOf(k)), slut = tr.rows.at(-1), topp = slut[HOJD] / 1000; // skissens enhet är km
  const e = data.byId[post.event], [lat, lon] = tr.camera[0].slice(1), [fran, till] = tr.play;
  const km = v => `${v.toLocaleString(LOKAL)}\u00a0km`, dag = new Intl.DateTimeFormat(LOKAL, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${e.edtf}T00:00Z`));
  const kant = { vanster: topp, hoger: topp, upp: topp * 1.12, ner: topp * 0.26 };
  const s = skiss({ globe, grupp, farg, etikett, smal, fri, plats: [lon, lat], kanter: kant, bredd: 0.34 }), h = topp / 100;
  s.yta(s.ruta(-kant.vanster * 0.85, -h, kant.hoger * 0.85, 0), '--parchment', 10, 0.75); // marken
  s.yta(s.ruta(-h * 0.4, 0, h * 0.4, topp), '--parchment', 10, 0.45); // skalan
  const steg = Array.from({ length: Math.floor(topp / tr.iso) }, (_, i) => (i + 1) * tr.iso).filter(v => topp - v > topp * 0.1);
  for (const v of steg) s.yta(s.ruta(-h * 3, v - h * 0.3, h * 3, v + h * 0.3), '--parchment', 10, 0.5);
  const spar = s.band(Array.from({ length: 121 }, (_, i) => [0, topp * i / 120]), '--lamp', 12, h * 0.6);
  const punkt = s.yta(new THREE.CircleGeometry(h * 2.6, 32), '--lamp', 13);
  const farkost = harFigur(e.figure) ? figur(e.figure, { ordning: 14 }) : null, FARKOST = topp * (smal() ? 0.3 : 0.24); // farkostens storlek i skissen: förstorad, som märkningen säger
  if (farkost) { farkost.scale.setScalar(FARKOST); farkost.rotation.set(0.12, 0.45, 0); s.plan.add(farkost); }
  const sista = s.yta(s.ruta(-h * 9, topp - h * 0.4, h * 9, topp + h * 0.4), '--brass-light', 11); // slutet: ett streck i skalan
  const skalan = steg.map(v => s.skylt(0, v, v === steg.at(-1) ? `${text(tr.places[1].name)} ${km(v)}` : km(v), '', farkost ? 34 : 14, 2)); // den översta säger vad skalan mäter
  const plats = s.skylt(0, 0, text(tr.places[0].name), '', 0, 24, true);
  const slutskylt = s.skylt(-h * 9, topp, `${km(topp)}, ${slut[SEK]}\u00a0s`, '', -8, 2);
  const lag = () => smal() && globe.canvas.clientHeight < 700; // låg skärm: bara den översta skylten i skalan får plats
  /** Sekunderna efter starten. Mellan raderna är höjden en rät linje. */
  const sekund = ms => kl((ms - fran) / (till - fran)) * slut[SEK];
  const hojd = t => { const i = Math.max(1, tr.rows.findIndex(r => r[SEK] >= t)), a = tr.rows[i - 1], b = tr.rows[i]; return (a[HOJD] + (b[HOJD] - a[HOJD]) * kl((t - a[SEK]) / (b[SEK] - a[SEK]))) / 1000; };

  return {
    egenKlocka: true, utanSken: true, utanKort: true,
    rita(ms) {
      const inne = mjuk(1000, 2200, ms), t = sekund(ms), y = hojd(t), framme = ms >= till;
      s.tona(inne); spar.fram(y / topp); punkt.position.y = y;
      if (farkost) { farkost.position.y = y; farkost.tona(inne * (1 - mjuk(...BORTA, y / topp))); punkt.visible = ms >= fran; }
      sista.visible = framme;
      plats.visa(inne > 0.5); skalan.forEach((l, i) => l.visa(inne > 0.5 && (i === skalan.length - 1 || !lag())));
      slutskylt.visa(framme); slutskylt.tand(framme && ms < post.steps.at(-1).at);
      return dag; // ingen klocka som räknar sekunderna fram till olyckan
    },
    kamera: s.kamera,
    platser: `${text(tr.places[0].name)}, ${text(tr.places[1].name)} ${km(topp)}, ${slut[SEK]}\u00a0s`,
    /** Platt karta: bara startplatsen. Höjden och tiden står i rutan. */
    platt(ctx, W, H, u) {
      const x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H;
      for (const [r, fyll] of [[4.5, 'rgba(12,24,44,0.85)'], [3, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(x, y, r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill(); }
    },
  };
}
