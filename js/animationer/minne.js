// Animationen minne (#4739): ett stilla ögonblick som bara markerar tid och plats. Varje rad i track är en plats med datum och klockslag (platsens
// egen tid). Punkten tänds när texten kommer dit, och sedan händer ingenting mer: ingen explosion, ingen ring, inget sken och ingen rörelse på kartan.
import { t as text } from '../model.js';
import { LANG } from '../i18n.js';
import { klockslag } from './bana.js';

export function skapa({ post, etikett, smal }) {
  const tr = post.track, [LAT, LON, AR, MANAD, DAG, MINUT] = ['lat', 'lon', 'year', 'month', 'day', 'minute'].map(k => tr.columns.indexOf(k));
  const skriv = ar => new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', timeZone: 'UTC', ...(ar && { year: 'numeric' }) });
  const kort = skriv(false), lang = skriv(true), datum = r => new Date(Date.UTC(r[AR], r[MANAD] - 1, r[DAG]));
  const sammaDag = tr.rows.every(r => +datum(r) === +datum(tr.rows[0])); // då räcker klockslaget på skyltarna, och datumet står i rubriken
  const platser = [];
  for (const p of tr.places) {
    // Utan kolumnen minute vet källan bara dagen: då står datumet i rubriken, utan klockslag, och bara året på skylten
    const r = tr.rows[p.row], tid = MINUT < 0 ? '' : klockslag(r[MINUT]), egen = !tid ? String(r[AR]) : sammaDag ? tid : `${kort.format(datum(r))} ${tid}`;
    // Två klockslag på samma plats: den senare skylten visar båda och ersätter den första
    const forra = platser.findLast(q => q.at[0] === r[LON] && q.at[1] === r[LAT]), nar = forra ? `${forra.nar}, ${egen}` : egen;
    // Steget med samma nummer som raden berättar om platsen: punkten tänds strax efter att texten har kommit
    const plats = { fran: post.steps[p.row].at + 1200, till: Infinity, at: [r[LON], r[LAT]], namn: text(p.name), nar, klocka: `${lang.format(datum(r))} ${tid}`.trim(),
      etikett: etikett([r[LON], r[LAT]], text(p.name), nar, { dx: p.side === 'west' ? -12 : 12, dy: p.dy ?? -14, ungefar: false }) };
    if (forra) forra.till = plats.fran;
    platser.push(plats);
  }
  const [, lat, lon, zoom] = tr.camera[0];
  return {
    rita(ms) {
      const slut = post.steps[platser.length]?.at; // sluttexten handlar om allt: då står året (eller dagen, om allt hände samma dag) i rubriken, inte ett klockslag
      for (const p of platser) { p.etikett.visa(ms >= p.fran && ms < p.till); p.etikett.tand(ms >= p.fran); }
      if (ms >= slut) return sammaDag ? lang.format(datum(tr.rows[0])) : String(tr.rows.at(-1)[AR]);
      return (platser.findLast(p => ms >= p.fran - 1200) ?? platser[0]).klocka;
    },
    kamera: () => ({ lat, lon: lon + (smal() ? 3.5 : 0), zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true }), // står stilla; på mobil lite åt öster så att skyltarna får plats till höger om punkterna
    egenKlocka: true, langKlocka: true, utanSken: true, utanKort: true, stilla: true, // stilla: ingen rörelse att hänvisa till i Platt karta
    platser: platser.filter(p => p.till === Infinity).map(p => `${p.namn} ${p.nar}`).join(', '),
    platt(ctx, W, H, u) {
      for (const { at: [lo, la] } of platser) for (const [r, fyll] of [[4.5, 'rgba(12,24,44,0.85)'], [3, 'rgba(255,226,140,1)']]) {
        ctx.beginPath(); ctx.arc((lo + 180) / 360 * W, (90 - la) / 180 * H, r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill();
      }
    },
  };
}
