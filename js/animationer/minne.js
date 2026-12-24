// Animationen minne (#4739): ett stilla ögonblick som bara markerar tid och plats. Varje rad i track är en plats med datum och, om källan har det,
// klockslag (platsens egen tid). Punkten tänds när texten kommer dit, och sedan händer ingenting mer: ingen explosion, ingen ring, inget sken och ingen rörelse på kartan.
import { t as text } from '../model.js';
import { LANG } from '../i18n.js';
import { klockslag } from './bana.js';

export function skapa({ post, etikett, smal }) {
  const tr = post.track, [LAT, LON, AR, MANAD, DAG, MINUT] = ['lat', 'lon', 'year', 'month', 'day', 'minute'].map(k => tr.columns.indexOf(k));
  const skriv = ar => new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', timeZone: 'UTC', ...(ar && { year: 'numeric' }) });
  const lang = skriv(true), kort = tr.period ? lang : skriv(false), datum = r => new Date(Date.UTC(r[AR], r[MANAD] - 1, r[DAG]));
  const platser = tr.places.map(p => {
    const r = tr.rows[p.row], tid = MINUT < 0 ? '' : ` ${klockslag(r[MINUT])}`;
    // Steget med samma nummer som raden berättar om platsen: punkten tänds strax efter att texten har kommit
    return { fran: post.steps[p.row].at + 1200, at: [r[LON], r[LAT]], namn: text(p.name), nar: `${kort.format(datum(r))}${tid}`, klocka: `${lang.format(datum(r))}${tid}`,
      etikett: etikett([r[LON], r[LAT]], text(p.name), `${kort.format(datum(r))}${tid}`, { mitt: p.side === 'over', dx: p.side === 'west' ? -12 : 12, dy: p.dy ?? (p.side === 'over' ? -24 : -14), ungefar: false }) };
  });
  const [, lat, lon, zoom] = tr.camera[0];
  return {
    rita(ms) {
      const slut = post.steps[platser.length]?.at; // sluttexten handlar om hela året, eller om perioden i track: då står den i rubriken, inte en dag
      for (const p of platser) { p.etikett.visa(ms >= p.fran); p.etikett.tand(ms >= p.fran); }
      if (ms >= slut) return tr.period ? tr.period.join('–') : String(tr.rows.at(-1)[AR]);
      return (platser.findLast(p => ms >= p.fran - 1200) ?? platser[0]).klocka;
    },
    kamera: () => ({ lat, lon: lon + (smal() ? 3.5 : 0), zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true }), // står stilla; på mobil lite åt öster så att skyltarna får plats till höger om punkterna
    egenKlocka: true, langKlocka: true, utanSken: true, utanKort: true, stilla: true, // stilla: ingen rörelse att hänvisa till i Platt karta
    platser: platser.map(p => `${p.namn} ${p.nar}`).join(', '),
    platt(ctx, W, H, u) {
      for (const { at: [lo, la] } of platser) for (const [r, fyll] of [[4.5, 'rgba(12,24,44,0.85)'], [3, 'rgba(255,226,140,1)']]) {
        ctx.beginPath(); ctx.arc((lo + 180) / 360 * W, (90 - la) / 180 * H, r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill();
      }
    },
  };
}
