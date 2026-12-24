// Räkningen bakom animationerna (#4739), utan three.js och utan sidan, så att den går att prova i node (tests/animationer.test.mjs).

export const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Mjuk övergång från 0 till 1 när v går från a till b. */
export const mjuk = (a, b, v) => { const t = kl((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Raden på plats i (kan vara ett decimaltal) i en tabell: rät linje mellan två rader. vinklar: kolumner som räknas i grader runt (359 → 1). */
export function radVid(rader, i, vinklar = []) {
  const n = kl(Math.floor(i), 0, rader.length - 2), u = kl(i - n);
  return rader[n].map((v, k) => {
    let d = rader[n + 1][k] - v;
    if (vinklar.includes(k) && Math.abs(d) > 180) d -= 360 * Math.sign(d);
    return v + d * u;
  });
}

const RAD = Math.PI / 180;
/** Vinkeln (radianer) mellan två punkter [lon, lat]. */
export function vinkel([lo1, la1], [lo2, la2]) {
  const s = Math.sin((la2 - la1) * RAD / 2) ** 2 + Math.cos(la1 * RAD) * Math.cos(la2 * RAD) * Math.sin((lo2 - lo1) * RAD / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** Numret på den rad som ligger närmast platsen [lon, lat]. lonlat: kolumnerna för longitud och latitud. */
export function narmast(rader, plats, [lon, lat]) {
  let bast = 0, minst = Infinity;
  rader.forEach((r, i) => { const v = vinkel(plats, [r[lon], r[lat]]); if (v < minst) { minst = v; bast = i; } });
  return bast;
}

/** Steget som gäller vid ms: det sista vars at har passerats. */
export const stegVid = (steps, ms) => steps.findLast(s => s.at <= ms) ?? steps[0];

/** Minuter från midnatt som klockslag, 721 → "12:01". */
export const klockslag = min => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(Math.floor(min % 60)).padStart(2, '0')}`;

// ---------- Vågor från en punkt (vag.js): avstånd i radianer längs jordytan, riktning i grader från norr medsols ----------
/** Riktningen från a mot b, båda [lon, lat]. */
export function riktning([lo1, la1], [lo2, la2]) {
  const d = (lo2 - lo1) * RAD, y = Math.sin(d) * Math.cos(la2 * RAD);
  return (Math.atan2(y, Math.cos(la1 * RAD) * Math.sin(la2 * RAD) - Math.sin(la1 * RAD) * Math.cos(la2 * RAD) * Math.cos(d)) / RAD + 360) % 360;
}
/** Platsen [lon, lat] på avståndet d (radianer) från a i riktningen az (grader). */
export function flytta([lon, lat], az, d) {
  const s = Math.sin(lat * RAD) * Math.cos(d) + Math.cos(lat * RAD) * Math.sin(d) * Math.cos(az * RAD);
  const dl = Math.atan2(Math.sin(az * RAD) * Math.sin(d) * Math.cos(lat * RAD), Math.cos(d) - Math.sin(lat * RAD) * s);
  return [((lon + dl / RAD + 540) % 360) - 180, Math.asin(kl(s, -1, 1)) / RAD];
}
/** Vågens fart (radianer per timme) i varje hel riktning 0–359, vägd ur platserna { az, fart, vikt }: de som ligger åt samma håll väger mest. */
export const fartRunt = platser => Array.from({ length: 360 }, (_, az) => {
  let summa = 0, vikt = 0;
  for (const p of platser) { const d = Math.abs((p.az - az + 540) % 360 - 180), v = (p.vikt ?? 1) / (1 + (d / 6) ** 3); summa += p.fart * v; vikt += v; }
  return summa / vikt;
});
/** En våg som har gått sträckan s (radianer) runt klotet är s, 2π − s … från platsen: den samlas i motpunkten och kommer tillbaka. */
export const veck = s => Math.abs((s + Math.PI) % (2 * Math.PI) - Math.PI);
/** Hur långt (radianer) en havsvåg når i riktningen az innan den möter land som är bredare än stopp. Öar passeras. arLand([lon, lat]) */
export function rackvidd(fran, az, arLand, stopp = 0.06, steg = 0.005) {
  let land = 0;
  for (let d = steg; d < Math.PI; d += steg) {
    land = arLand(flytta(fran, az, d)) ? land + steg : 0;
    if (land > stopp) return d - land;
  }
  return Math.PI;
}
