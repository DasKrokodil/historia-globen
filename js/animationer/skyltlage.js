// Var skylten till en plats står på skärmen (#4904). Samma uträkning för skylten själv (js/animationer.js) och för 3D-figuren som ska gå fri från den (seriefigur.js).
const LUFT = 8, KLYV = 9; // till skärmens kant, och runt platsens punkt
const kl = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * x, y: punkten. b, h: skyltens mått. dx, dy: önskat läge (dx < 0: väster om punkten). hoger: högerkanten den ska hålla sig innanför.
 * Skjuts skylten in från kanten så att den skulle täcka sin egen punkt byter den sida, och ryms den inte där heller ställs den ovanför punkten.
 */
export function skyltlage({ x, y, b, h, dx, dy, hoger }) {
  const inom = v => kl(v, LUFT, hoger - b - LUFT), tacker = v => v < x + KLYV && v + b > x - KLYV;
  const forst = inom(dx < 0 ? x + dx - b : x + dx), topp = y + dy - 14;
  if (!tacker(forst) || topp > y + KLYV || topp + h < y - KLYV) return [forst, topp];
  const andra = inom(dx < 0 ? x - dx : x - dx - b);
  return tacker(andra) ? [forst, y - KLYV - 3 - h] : [andra, topp];
}

/** Skyltar som redan lagts i samma bild ([x, y, b, h]): krockar den nya med någon flyttas den i höjdled, nedåt eller uppåt efter vad som är närmast. */
export function utanKrock([x, y], b, h, lagda) {
  const krock = v => lagda.find(l => x < l[0] + l[2] + 2 && x + b + 2 > l[0] && v < l[1] + l[3] + 2 && v + h + 2 > l[1]);
  const nasta = krock(y); if (!nasta) return [x, y];
  const val = [nasta[1] + nasta[3] + 3, nasta[1] - h - 3].filter(v => !krock(v)).sort((a, c) => Math.abs(a - y) - Math.abs(c - y));
  return [x, val[0] ?? y];
}
