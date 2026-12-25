// Statyernas byggdelar i provläget 3D-figurer (#4906): en hel kropp ur ledernas lägen i vilken ställning som helst, ett huvud med enkla drag
// för de verk som är huvuden, vingar och fjädrar. Skulpteras av skulpt() i js/figurer-skulpt.js. +y upp, +z fram; måtten gäller en 1,4 hög människa.
import { THREE } from './globe.js';
import { kedja } from './jordens-skulptur.js';

const plus = (a, b, t = 1) => a.map((v, i) => v + b[i] * t);
const mellan = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const kors = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * En kropp ur ledernas lägen. hoft och brost är mitten av bäckenet och av axlarna, huvud huvudets mitt (null: utan huvud), fram dit kroppen vänder sig,
 * blick dit ansiktet vänder sig. ben: [höger, vänster] = [knä, fotled, tå?], arm: [höger, vänster] = [armbåge, hand] eller [stump]. s är storleken,
 * grov tjockleken, byst kvinnobröst, delar ytans namn per kroppsdel (bal, ben, fot, arm, hand, huvud, har).
 */
export function gestalt({ hoft, brost, huvud = null, fram = [0, 0, 1], blick = fram, ben = [], arm = [], s = 1, grov = 1, byst = 0, har = null, delar = {}, del = 'kropp' }) {
  const upp = norm(plus(brost, hoft, -1)), sida = norm(kors(upp, fram)), fr = norm(kors(sida, upp)), d = n => delar[n] ?? (n === 'har' ? 'har' : del), ut = [], g = s * grov;
  const punkt = (p, h, sid, f, r) => [...plus(plus(plus(p, upp, h * s), sida, sid * s), fr, f * s), r * g];
  const led = (punkter, k, n) => ut.push(kedja(punkter, { k: k * s, del: d(n) }));
  for (const t of [-1, 1]) led([punkt(hoft, 0, t * 0.04, -0.008, 0.074), punkt(mellan(hoft, brost, 0.36), 0, t * 0.028, 0.004, 0.066), punkt(mellan(hoft, brost, 0.74), 0, t * 0.05, 0.012, 0.078), punkt(brost, -0.012, t * 0.088, 0, 0.05)], 0.05, 'bal');
  if (byst) for (const t of [-1, 1]) led([punkt(mellan(hoft, brost, 0.72), 0, t * 0.056, 0.062, 0.043 * byst), punkt(mellan(hoft, brost, 0.68), 0, t * 0.056, 0.07, 0.04 * byst)], 0.02, 'bal');
  ben.forEach((b, i) => {
    if (!b) return;
    const [kna, vrist, ta] = b, t = i ? 1 : -1, h = plus(hoft, sida, t * 0.066 * s), vag = norm([fr[0], 0, fr[2]]), tå = ta ?? [vrist[0] + vag[0] * 0.13 * s, vrist[1] - 0.04 * s, vrist[2] + vag[2] * 0.13 * s];
    const vad = plus(mellan(kna, vrist, 0.3), norm(plus(kna, mellan(h, vrist, 0.5), -1)), -0.012 * s);
    led([[...h, 0.074 * g], [...mellan(h, kna, 0.45), 0.063 * g], [...kna, 0.045 * g]], 0.03, 'ben');
    led([[...kna, 0.044 * g], [...vad, 0.048 * g], [...vrist, 0.028 * g]], 0.014, 'ben');
    led([[...vrist, 0.031 * g], [...plus(mellan(vrist, tå, 0.5), [0, 0.004 * s, 0]), 0.03 * g], [...tå, 0.02 * g]], 0.014, 'fot');
  });
  arm.forEach((a, i) => {
    if (!a) return;
    const [bage, hand] = a, axel = punkt(brost, 0, (i ? 1 : -1) * 0.142, 0, 0.047);
    if (!hand) { led([axel, [...bage, 0.04 * g]], 0.035, 'arm'); return; }
    led([axel, [...mellan(axel.slice(0, 3), bage, 0.5), 0.041 * g], [...bage, 0.032 * g]], 0.035, 'arm');
    led([[...bage, 0.032 * g], [...mellan(bage, hand, 0.33), 0.034 * g], [...mellan(bage, hand, 0.88), 0.022 * g]], 0.012, 'arm');
    led([[...mellan(bage, hand, 0.9), 0.022 * g], [...hand, 0.028 * g], [...plus(hand, norm(plus(hand, bage, -1)), 0.03 * s), 0.02 * g]], 0.012, 'hand');
  });
  if (!huvud) return ut;
  const b = norm(blick), hals = norm(plus(huvud, brost, -1)), hv = norm(plus(hals, b, -(hals[0] * b[0] + hals[1] * b[1] + hals[2] * b[2]))), hs = norm(kors(hv, b));
  const i3 = (u, f, sid, r) => [...plus(plus(plus(huvud, hv, u * s), b, f * s), hs, sid * s), r * s];
  led([punkt(brost, 0.0, 0, -0.004, 0.048), i3(-0.045, -0.008, 0, 0.038)], 0.035, 'huvud');
  led([i3(0.034, -0.016, 0, 0.064), i3(0.012, 0.002, 0, 0.06)], 0.02, 'huvud');
  led([i3(0.004, 0.022, 0, 0.05), i3(-0.03, 0.03, 0, 0.041), i3(-0.06, 0.036, 0, 0.026)], 0.03, 'huvud');
  led([i3(0.022, 0.064, 0, 0.006), i3(-0.016, 0.076, 0, 0.009)], 0.016, 'huvud'); // näsryggen: så mycket ansikte som syns i den här storleken
  led([i3(0.028, 0.05, -0.028, 0.012), i3(0.031, 0.058, 0, 0.011), i3(0.028, 0.05, 0.028, 0.012)], 0.026, 'huvud');
  if (har) { // håret som en egen form runt hjässan och bakhuvudet; 'knut' och 'lang' har mer bak
    led([i3(0.052, 0.012, 0, 0.056), i3(0.03, -0.034, 0, 0.062), i3(-0.016, -0.04, 0, 0.046)], 0.008, 'har');
    for (const t of [-1, 1]) led([i3(0.052, 0.02, t * 0.02, 0.046), i3(0.014, -0.018, t * 0.048, 0.024)], 0.012, 'har');
    if (har === 'knut') led([i3(0.012, -0.09, 0, 0.034), i3(0.02, -0.106, 0, 0.028)], 0.012, 'har');
    if (har === 'lang') led([i3(0, -0.055, 0, 0.05), i3(-0.09, -0.06, 0, 0.045), i3(-0.16, -0.05, 0, 0.026)], 0.02, 'har');
  }
  return ut;
}

/** Ett stort huvud med drag, vänt mot +z: för verk som är huvuden. R är halva bredden. bred gör anletet bredare, lapp och nasa ändrar dragens storlek. */
export function anlete([x, y, z], R, { bred = 1, lang = 1, nasa = 1, lapp = 1, oga = 1, oron = true, del = 'kropp', k = 1 } = {}) {
  const p = (a, b, c, r, w = 1) => [x + a * R * bred, y + b * R * lang, z + c * R, r * R, w];
  const led = (punkter, mj, n = del) => kedja(punkter, { k: mj * R * k, del: n });
  const ut = [
    led([p(0, 0.42, -0.16, 0.86, bred), p(0, 0.1, -0.08, 0.86, bred)], 0.2),
    led([p(0, -0.05, 0.22, 0.66, bred), p(0, -0.62, 0.34, 0.4, bred * 1.15)], 0.3),
    led([p(-0.5, 0.26, 0.6, 0.1), p(-0.2, 0.3, 0.8, 0.1), p(0, 0.24, 0.84, 0.09), p(0.2, 0.3, 0.8, 0.1), p(0.5, 0.26, 0.6, 0.1)], 0.16, 'bryn'),
    led([p(0, 0.2, 0.86, 0.075), p(0, -0.02, 0.96, 0.085 * nasa), p(0, -0.2, 1.05, 0.12 * nasa)], 0.1),
    led([p(-0.13 * nasa, -0.24, 0.93, 0.085 * nasa), p(0.13 * nasa, -0.24, 0.93, 0.085 * nasa)], 0.08),
    led([p(-0.25, -0.5, 0.74, 0.04 * lapp), p(-0.08, -0.45, 0.88, 0.068 * lapp), p(0.08, -0.45, 0.88, 0.068 * lapp), p(0.25, -0.5, 0.74, 0.04 * lapp)], 0.04, 'lapp'),
    led([p(-0.2, -0.54, 0.74, 0.04 * lapp), p(0, -0.59, 0.86, 0.08 * lapp), p(0.2, -0.54, 0.74, 0.04 * lapp)], 0.04, 'lapp'),
    led([p(-0.1, -0.84, 0.68, 0.14, bred), p(0.1, -0.84, 0.68, 0.14, bred)], 0.2),
  ];
  for (const t of [-1, 1]) {
    ut.push(led([p(t * 0.46, -0.2, 0.52, 0.22), p(t * 0.38, -0.32, 0.54, 0.2)], 0.25)); // kinden
    ut.push(led([p(t * 0.22, 0.08, 0.74, 0.07 * oga), p(t * 0.35, 0.1, 0.72, 0.105 * oga), p(t * 0.48, 0.08, 0.64, 0.06 * oga)], 0.03, 'oga'));
    ut.push(led([p(t * 0.18, 0.1, 0.82, 0.03), p(t * 0.35, 0.2, 0.8, 0.035), p(t * 0.54, 0.1, 0.68, 0.03)], 0.03, 'lock'));
    if (oron) ut.push(led([p(t * 0.9, 0.18, -0.06, 0.1, 0.6), p(t * 0.95, 0.02, -0.08, 0.13, 0.55), p(t * 0.88, -0.24, 0, 0.08, 0.6)], 0.08));
  }
  return ut;
}

/** En vinge av fjädrar från axeln: n fjädrar i solfjäder mellan riktningarna fran och till (radianer från +x i xy-planet), sid är -1 eller 1. */
export function vinge([x, y, z], sid, langd, { fran = 1.25, till = -0.35, n = 9, bak = 0.25, del = 'vinge', r = 0.034 } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), v = fran + (till - fran) * t, l = langd * (1 - 0.52 * t ** 1.4), rot = langd * 0.3 * (1 - t * 0.4), bx = Math.cos(fran * 0.75) * rot * (1 - t), by = Math.sin(fran * 0.75) * rot * (1 - t);
    const pa = q => [x + sid * (bx + Math.cos(v) * l * q), y + by + Math.sin(v) * l * q, z - bak * q * l - 0.012 * i * (1 - q)];
    return kedja([[...pa(0), r * 1.1], [...pa(0.45), r * 1.15], [...pa(0.85), r * 0.9], [...pa(1), r * 0.3]], { k: 0.008, del });
  });
}

/** Samma former, flyttade och skalade: { pos, s }. */
export const flytta = (former, [x, y, z], s = 1) => former.map(c => {
  if (!c.p) return c;
  const f = (q, i) => q * s + [x, y, z][i];
  return { ...c, k: c.k * s, p: c.p.map(q => [f(q[0], 0), f(q[1], 1), f(q[2], 2), q[3] * s, q[4]]), lo: c.lo.map(f), hi: c.hi.map(f) };
});
export const V = (...p) => new THREE.Vector3(...p);
