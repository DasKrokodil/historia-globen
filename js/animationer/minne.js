// Animationen minne (#4739): ett stilla ögonblick som bara markerar tid och plats. Varje rad i track är en plats med den tid källan anger (platsens
// egen tid). Punkten tänds när texten kommer dit, och sedan händer ingenting mer: ingen explosion, ingen ring, inget sken och ingen rörelse på kartan.
import { stillByggnad } from '../figurer-minnen.js';
import { t as text } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { klockslag } from './bana.js';
import { stillaLinje } from './linje.js';
import { plattNamn, ramRunt } from './plattkarta.js';

// Har en plats i spåret fältet figure, med en form ur figurer-minnen.js (#4904), står den stilla figuren där hela tiden, med punkten framför och skylten under punkten,
// så att inget täcker figuren. Har ingen plats fältet gäller händelsens figure, vid den första raden.

// Med frame visas ett litet område nära, med en stilla linje (line) och namn på områden (areas), till exempel Berlinmuren.
export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const tr = post.track, kolumn = Object.fromEntries(tr.columns.map((k, i) => [k, i])), har = k => k in kolumn, LAT = kolumn.lat, LON = kolumn.lon;
  const spann = (a, b) => (a === b ? String(a) : `${a}–${b}`);
  const skriv = ar => new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', timeZone: 'UTC', ...(ar && { year: 'numeric' }) });
  const kort = skriv(false), lang = skriv(true), datum = (r, dag = 'day') => new Date(Date.UTC(r[kolumn.year], r[kolumn.month] - 1, r[kolumn[dag]]));
  const klock = r => (tr.approx ? ui('animation.about', { time: klockslag(r[kolumn.minute]) }) : klockslag(r[kolumn.minute]));
  /** Radens tid så noga som källan anger den: dag (med klockslag, eller till och med toDay), år (till och med toYear) eller ingenting. */
  const tid = (r, form) => {
    if (!har('year')) return '';
    if (!har('day')) return spann(r[kolumn.year], r[kolumn.toYear] ?? r[kolumn.year]);
    return `${har('toDay') ? form.formatRange(datum(r), datum(r, 'toDay')) : form.format(datum(r))}${har('minute') ? ` ${klock(r)}` : ''}`;
  };
  const sammaDag = har('minute') && tr.rows.every(r => +datum(r) === +datum(tr.rows[0])); // då räcker klockslaget på skyltarna, och datumet står i rubriken
  const olikaAr = har('day') && !tr.period && new Set(tr.rows.map(r => r[kolumn.year])).size > 1; // då räcker året på skylten, och hela datumet står i rubriken
  const [, lat, lon, zoom] = tr.camera?.[0] ?? [], [vast, syd, ost, nord] = tr.frame ?? [];
  const kamera = () => (tr.frame ? { lat: (syd + nord) / 2, lon: (vast + ost) / 2 } : { lat, lon: lon + (smal() ? 3.5 : 0), zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true }); // står stilla; på mobil lite åt öster så att skyltarna får plats till höger om punkterna
  const egna = tr.places.some(p => p.figure), formFor = p => (egna ? p.figure : !tr.frame && p.row === 0 && data?.byId[post.event]?.figure);
  const hus = [], former = new Set();
  const platser = [];
  for (const p of tr.places) {
    const r = tr.rows[p.row], form = formFor(p), figur = form && stillByggnad({ globe, grupp, form, at: [r[LON], r[LAT]], dx: p.figureDx, kamera, smal }), steg = p.step ?? p.row, egen = sammaDag ? klock(r) : olikaAr ? String(r[kolumn.year]) : tid(r, tr.period ? lang : kort);
    if (figur) { hus.push(figur); former.add(form); }
    // Två klockslag på samma plats: den senare skylten visar båda och ersätter den första
    const forra = platser.findLast(q => q.at[0] === r[LON] && q.at[1] === r[LAT]), nar = forra ? `${forra.nar}, ${egen}` : egen;
    // Steget med samma nummer som raden (eller step) berättar om platsen: punkten tänds strax efter att texten har kommit
    const plats = { steg, fran: post.steps[steg].at + 1200, till: Infinity, at: [r[LON], r[LAT]], namn: text(p.name), nar, klocka: tid(r, lang) || spann(...tr.period),
      etikett: etikett([r[LON], r[LAT]], text(p.name), nar || null, { mitt: p.side === 'over', dx: p.side === 'west' ? -12 : 12, dy: (smal() ? p.dySmall : null) ?? p.dy ?? (figur ? 28 : p.side === 'over' ? -24 : -14), ungefar: false, overst: !!tr.frame }) };
    if (forra) forra.till = plats.fran;
    platser.push(plats);
  }
  for (const a of tr.areas ?? []) { const l = etikett([a.at[1], a.at[0]], text(a.name), null, { mitt: true, dy: 0, overst: true }); l.visa(true); l.tack(true); } // bara namnet, ingen punkt
  const linje = tr.line && stillaLinje({ grupp, farg }, tr.line);
  const ram = tr.frame && { type: 'Polygon', coordinates: [[[vast, syd], [ost, syd], [ost, nord], [vast, nord], [vast, syd]]] };
  return {
    rita(ms) {
      linje?.(1 / globe.pxPerR());
      for (const stall of hus) stall();
      const slut = post.steps[Math.max(...platser.map(p => p.steg)) + 1]?.at; // sluttexten handlar om allt: då står perioden, dagen (om allt hände samma dag) eller året i rubriken
      for (const p of platser) { p.etikett.visa(ms >= p.fran && ms < p.till); p.etikett.tand(ms >= p.fran); }
      if (ms >= slut) return tr.period ? spann(...tr.period) : sammaDag ? lang.format(datum(tr.rows[0])) : String(tr.rows.at(-1)[kolumn.year]);
      return (platser.findLast(p => ms >= p.fran - 1200) ?? platser[0]).klocka;
    },
    kamera: () => (ram ? { ram, ruta: { west: vast, south: syd, east: ost, north: nord } } : kamera()),
    egenKlocka: true, langKlocka: true, utanSken: true, utanKort: true, stilla: true, // stilla: ingen rörelse att hänvisa till i Platt karta
    figurer: hus.length ? () => hus.flatMap(h => h.punkter()) : undefined,
    figurText: [...former].map(f => ui(`animation.figure.${f}`)).join(' '), // vad figurerna är, i rutans text och för skärmläsare
    platser: platser.filter(p => p.till === Infinity).map(p => `${p.namn} ${p.nar}`.trim()).join(', '),
    platt(ctx, W, H, u) {
      for (const { at: [lo, la] } of platser) for (const [r, fyll] of [[4.5, 'rgba(12,24,44,0.85)'], [3, 'rgba(255,226,140,1)']]) {
        ctx.beginPath(); ctx.arc((lo + 180) / 360 * W, (90 - la) / 180 * H, r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill();
      }
      plattNamn(ctx, W, H, u, platser.map(p => ({ lon: p.at[0], lat: p.at[1], namn: p.namn })));
    },
    plattRam: () => (tr.frame ? ramRunt([[vast, syd], [ost, nord]], { minLon: 0.1, minLat: 0.1 }) : ramRunt(platser.map(p => p.at))),
  };
}
