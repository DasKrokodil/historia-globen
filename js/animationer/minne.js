// Animationen minne (#4739): ett stilla ögonblick som bara markerar tid och plats. Varje rad i track är en plats med datum och, om källan har det,
// klockslag (platsens egen tid). Punkten tänds när texten kommer dit, och sedan händer ingenting mer: ingen explosion, ingen ring, inget sken och ingen rörelse på kartan.
import { t as text } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { klockslag } from './bana.js';
import { stillaLinje } from './linje.js';

// Med frame visas ett litet område nära, med en stilla linje (line) och namn på områden (areas), till exempel Berlinmuren.
export function skapa({ globe, grupp, post, farg, etikett, smal }) {
  const tr = post.track, [LAT, LON, AR, MANAD, DAG, MINUT] = ['lat', 'lon', 'year', 'month', 'day', 'minute'].map(k => tr.columns.indexOf(k));
  const skriv = ar => new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', timeZone: 'UTC', ...(ar && { year: 'numeric' }) });
  const kort = skriv(false), lang = skriv(true), datum = r => new Date(Date.UTC(r[AR], r[MANAD] - 1, r[DAG]));
  const sammaDag = tr.rows.every(r => +datum(r) === +datum(tr.rows[0])); // då räcker klockslaget på skyltarna, och datumet står i rubriken
  const klock = r => (tr.approx ? ui('animation.about', { time: klockslag(r[MINUT]) }) : klockslag(r[MINUT]));
  const overst = !!tr.frame;
  const platser = tr.places.map(p => {
    const r = tr.rows[p.row], tid = MINUT < 0 ? '' : ` ${klock(r)}`, nar = sammaDag && tid ? tid.trim() : `${kort.format(datum(r))}${tid}`;
    // Steget med samma nummer som raden berättar om platsen: punkten tänds strax efter att texten har kommit
    return { fran: post.steps[p.row].at + 1200, at: [r[LON], r[LAT]], namn: text(p.name), nar, klocka: `${lang.format(datum(r))}${tid}`,
      etikett: etikett([r[LON], r[LAT]], text(p.name), nar, { dx: p.side === 'west' ? -12 : 12, dy: (smal() ? p.dySmall : null) ?? p.dy ?? -14, ungefar: false, overst }) };
  });
  for (const a of tr.areas ?? []) { const e = etikett([a.at[1], a.at[0]], text(a.name), null, { mitt: true, dy: 0, overst }); e.visa(true); e.tack(true); } // bara namnet, ingen punkt
  const linje = tr.line && stillaLinje({ grupp, farg }, tr.line);
  const [vast, syd, ost, nord] = tr.frame ?? [], ram = tr.frame && { type: 'Polygon', coordinates: [[[vast, syd], [ost, syd], [ost, nord], [vast, nord], [vast, syd]]] };
  const [, lat, lon, zoom] = tr.camera?.[0] ?? [];
  return {
    rita(ms) {
      linje?.(1 / globe.pxPerR());
      const slut = post.steps[platser.length]?.at; // sluttexten handlar om hela året (eller dygnet, om allt hände samma dag): då står det i rubriken, inte ett klockslag
      for (const p of platser) { p.etikett.visa(ms >= p.fran); p.etikett.tand(ms >= p.fran); }
      if (ms >= slut) return sammaDag ? lang.format(datum(tr.rows[0])) : String(tr.rows.at(-1)[AR]);
      return (platser.findLast(p => ms >= p.fran - 1200) ?? platser[0]).klocka;
    },
    kamera: () => (ram ? { ram, ruta: { west: vast, south: syd, east: ost, north: nord } } : { lat, lon: lon + (smal() ? 3.5 : 0), zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true }), // står stilla; på mobil lite åt öster så att skyltarna får plats till höger om punkterna
    egenKlocka: true, langKlocka: true, utanSken: true, utanKort: true, stilla: true, // stilla: ingen rörelse att hänvisa till i Platt karta
    platser: platser.map(p => `${p.namn} ${p.nar}`).join(', '),
    platt(ctx, W, H, u) {
      for (const { at: [lo, la] } of platser) for (const [r, fyll] of [[4.5, 'rgba(12,24,44,0.85)'], [3, 'rgba(255,226,140,1)']]) {
        ctx.beginPath(); ctx.arc((lo + 180) / 360 * W, (90 - la) / 180 * H, r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill();
      }
    },
  };
}
