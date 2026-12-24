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

/** Enhetsvektorn vid riktningen p som pekar bort från s längs himlen: så syns en komets svans (p och s är enhetsvektorer med clone, dot och addScaledVector). */
export const bortFran = (p, s) => p.clone().multiplyScalar(p.dot(s)).addScaledVector(s, -1).normalize();

/** Väderstrecket (grader, 0 = norr, 90 = öster) från platsen a mot platsen b, båda [lon, lat], längs storcirkeln. */
export function riktning([lo1, la1], [lo2, la2]) {
  const d = (lo2 - lo1) * RAD, a = la1 * RAD, b = la2 * RAD;
  return (Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d)) / RAD + 360) % 360;
}
