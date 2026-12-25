// Delar som flera byggnader i provläget 3D-figurer har gemensamt (#4906): naturstenar, klippa, pelare, trappor och gavelfält. Allt läggs i samma
// nät som resten av huset (Bygge i js/figurer-murverk.js), så att material och skuggor blir desamma.
import { PUTS, KVADER, BERG } from './figurer-murverk.js';
import { brus3 } from './figurer-terrang.js';

const enhet = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
const upphojt = (v, e) => Math.sign(v) * Math.abs(v) ** e;

/** En rundad yta ur P(u, v) med u och v i 0–1, sluten i u. Normalerna räknas ur grannpunkterna, så att ytan blir jämn. */
export function skal(b, P, nu, nv, farg, yta = BERG, slutet = true) {
  const p = [], n = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(P((slutet ? i % nu : i) / nu, j / nv));
  const at = (i, j) => p[Math.max(0, Math.min(nv, j)) * (nu + 1) + (slutet ? (i + nu) % nu : Math.max(0, Math.min(nu, i)))];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = at(i + 1, j), c = at(i - 1, j), d = at(i, j + 1), e = at(i, j - 1), x = a.map((q, k) => q - c[k]), y = d.map((q, k) => q - e[k]);
    const m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    n.push(Math.hypot(...m) > 1e-12 ? enhet(m) : [0, j ? 1 : -1, 0]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const q = [j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i], f = typeof farg === 'function' ? q.map(k => farg(p[k])) : null;
    for (const t of [[0, 1, 2], [0, 2, 3]]) b.tri(...t.map(k => p[q[k]]), f ? t.map(k => f[k]) : farg, yta, t.map(k => n[q[k]]), t.map(k => [p[q[k]][0] + p[q[k]][2], p[q[k]][1]]));
  }
}

/** En natursten: ett rundat block med ojämn yta och foten i y. kant 0,2 ger skarpa kanter, 0,7 en rundad sten. fro ger varje sten sin egen form. */
export function sten(b, w, h, d, x, y, z, farg, { vrid = 0, kant = 0.42, ojamn = 0.16, fro = 1, smal = 0, nu = 12, nv = 6, yta = BERG } = {}) {
  b.i(x, y + h / 2, z, vrid, () => skal(b, (u, v) => {
    const a = u * Math.PI * 2, e = (v - 0.5) * Math.PI, c = upphojt(Math.cos(e), kant), q = [upphojt(Math.sin(a), kant) * c, upphojt(Math.sin(e), kant), upphojt(Math.cos(a), kant) * c];
    const r = 1 + ojamn * (brus3(q[0] * 1.6 + fro * 7.3, q[1] * 1.6 + fro * 3.1, q[2] * 1.6 + 9) - 0.5) * 2, s = 1 - smal * (q[1] + 1) / 2;
    return [q[0] * r * s * w / 2, Math.max(-1, q[1] * (0.5 + 0.5 * r)) * h / 2, q[2] * r * s * d / 2];
  }, nu, nv, farg, yta));
}

/** En mur av staplade stenar längs en väg [x, z]... med stenar som är ungefär l långa. hojd(t) är murens höjd 0–1 längs vägen. */
export function stenmur(b, vag, l, tjock, varv, hojd, farger, { fro = 1, kant = 0.42, ojamn = 0.16, nu = 10, nv = 5 } = {}) {
  const lang = [0]; for (let k = 1; k < vag.length; k++) lang.push(lang[k - 1] + Math.hypot(vag[k][0] - vag[k - 1][0], vag[k][1] - vag[k - 1][1]));
  const tot = lang.at(-1), n = Math.max(1, Math.round(tot / l)), vid = s => { let k = 1; while (k < vag.length - 1 && lang[k] < s) k++; const t = (s - lang[k - 1]) / (lang[k] - lang[k - 1]), [a, c] = [vag[k - 1], vag[k]]; return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, Math.atan2(-(c[1] - a[1]), c[0] - a[0])]; };
  for (let r = 0; r < varv; r++) for (let k = 0; k < n; k++) {
    const s = (k + 0.5 + (r % 2 ? 0.45 : 0)) / n * tot; if (s > tot) continue;
    const [x, z, v] = vid(s), h = hojd(s / tot) / varv, q = fro * 31 + r * 97 + k * 7, o = brus3(q * 1.37, 4) - 0.5;
    sten(b, tot / n * (1.1 + o * 0.5), h * (1.16 + o * 0.5), tjock * (1 - 0.12 * r + o * 0.3), x, r * h * 0.97, z, farger[Math.floor(brus3(q * 2.7, 9) * 7) % farger.length], { vrid: v + o * 0.2, fro: q, kant, ojamn, nu, nv });
  }
}

/** Klippa eller kulle: radie(v) ger formen uppifrån, h höjden. brant 0 är en kulle, 1 en lodrät vägg. skrovlig ger sprickor och hyllor i berget. */
export function klippa(b, radie, h, farg, { brant = 0.8, fro = 3, nu = 72, nv = 14, ojamn = 0.12, skrovlig = 0, x = 0, z = 0, tack = 0, yta = BERG } = {}) {
  skal(b, (u, v) => {
    const a = u * Math.PI * 2, t = Math.min(1, v / 0.72), r0 = radie(a), in1 = v > 0.72 ? 1 - (v - 0.72) / 0.28 : 1, s = Math.sin(a), c = Math.cos(a), y = h * t ** (1 / (0.35 + brant));
    const r = (r0 * (1 + (1 - brant) * 0.5 * (1 - t) ** 1.4) + ojamn * (brus3(s * 3.2 + fro, y * 9, c * 3.2 + fro) - 0.5) * (1 - 0.55 * t) + skrovlig * (Math.abs(brus3(s * 6 + fro, y * 16, c * 6 + 4) - 0.5) * -2.4 + 0.25 + (((y * 13 + 0.6 * brus3(s * 3, 2, c * 3)) % 1) > 0.5 ? 0.12 : 0)) * Math.min(1, (1 - t) * 5)) * in1;
    return [x + s * r, v > 0.72 ? h + tack * (1 - in1) : y, z + c * r];
  }, nu, nv, farg, yta);
}

/** Pelare med svag svällning. kapital: 'dorisk' (kudde och platta), 'korintisk' (bladkorg) eller 'slat'. h är hela höjden. */
export function kolonn(b, x, y, z, h, r, farg, kapital = 'dorisk', n = 14, yta = PUTS) {
  const k = kapital === 'slat' ? 0 : kapital === 'dorisk' ? r * 0.75 : r * 2.1, s = h - k, p = kapital === 'dorisk' ? [[r, 0]] : [[r * 1.3, 0], [r * 1.3, r * 0.25], [r * 1.08, r * 0.5]];
  p.push([r * 0.98, s * 0.4], [r * 0.82, s]);
  if (kapital === 'dorisk') p.push([r * 1.16, s + k * 0.5]);
  if (kapital === 'korintisk') p.push([r * 0.95, s + k * 0.06], [r * 0.9, s + k * 0.2], [r * 1.12, s + k * 0.42], [r * 0.98, s + k * 0.46], [r * 1.36, s + k * 0.82]);
  b.svarv(p, x, y, z, farg, yta, { n, plan: false });
  if (k) b.lada(r * (kapital === 'dorisk' ? 2.5 : 2.6), kapital === 'dorisk' ? k * 0.5 : k * 0.18, r * (kapital === 'dorisk' ? 2.5 : 2.6), x, y + s + k * (kapital === 'dorisk' ? 0.5 : 0.82), z, farg, PUTS, r * 0.1);
}

/** Trappa som stiger bakåt (mot -z) från z, med n steg. */
export function trappa(b, bredd, h, djup, n, x, y, z, farg, yta = KVADER) { for (let k = 0; k < n; k++) b.lada(bredd, h * (k + 1) / n, djup / n + 0.001, x, y, z - djup * (k + 0.5) / n, farg, yta, 0.0012); }

/** Gavelfält: indragen trekant med lister, framsidan i z. */
export function gavelfalt(b, w, h, x, y, z, farg, falt, t = 0.012) {
  b.i(x, y, z, 0, () => {
    b.tri([-w / 2, 0, -t], [w / 2, 0, -t], [0, h, -t], falt, PUTS); b.lada(w, t * 0.8, t * 1.4, 0, -t * 0.4, -t * 0.6, farg, PUTS, 0.001);
    for (const s of [-1, 1]) { const l = Math.hypot(w / 2, h); b.i(s * w / 4, h / 2, -t * 0.6, [0, 0, -s * Math.atan2(h, w / 2)], () => b.lada(l + t, t * 0.9, t * 1.4, 0, -t * 0.3, 0, farg, PUTS, 0.001)); }
  });
}

/** Valvbåge av kilstenar i planet z, med mitten i (x, y). over är hur långt bågen fortsätter under mitten (hästskobåge). farg(k) ger varje sten sin färg. */
export function valvbage(b, x, y, ri, ro, z, djup, n, farg, { over = 0, del = 2, yta = PUTS } = {}) {
  const [f, r] = [z + djup / 2, z - djup / 2], P = (q, a, zz) => [x + Math.cos(a) * q, y + Math.sin(a) * q, zz], tot = Math.PI + 2 * over;
  for (let k = 0; k < n * del; k++) {
    const a = -over + tot * k / (n * del), c = -over + tot * (k + 1) / (n * del), fa = farg(Math.floor(k / del));
    b.fyr(P(ri, a, f), P(ro, a, f), P(ro, c, f), P(ri, c, f), fa, yta); b.fyr(P(ri, c, r), P(ro, c, r), P(ro, a, r), P(ri, a, r), fa, yta);
    b.fyr(P(ro, a, f), P(ro, a, r), P(ro, c, r), P(ro, c, f), fa, yta); b.fyr(P(ri, c, f), P(ri, c, r), P(ri, a, r), P(ri, a, f), fa, yta);
  }
}

/** Mjukt rundad kropp av lera eller sten: en låda på w × h × d som smalnar av uppåt (smal) och har rundade kanter (kant 0,2–1). */
export function lerkropp(b, w, h, d, x, y, z, farg, { smal = 0.1, kant = 0.35, ojamn = 0.03, rund = 0.12, fro = 1, nu = 28, nv = 10, vrid = 0, yta = PUTS } = {}) {
  b.i(x, y, z, vrid, () => skal(b, (u, v) => {
    const a = u * Math.PI * 2, s = upphojt(Math.sin(a), kant), c = upphojt(Math.cos(a), kant), k = v > 0.8 ? (v - 0.8) / 0.2 : 0, t = Math.min(1, v / 0.8) * (1 - rund) + rund * Math.sin(k * Math.PI / 2);
    const r = (1 - smal * t) * (k ? Math.max(0, 1 - k ** 3) : 1) * (1 + 2 * ojamn * (brus3(s * 2 + fro * 5.1, t * h * 9, c * 2 + fro) - 0.5));
    return [s * r * w / 2, t * h, c * r * d / 2];
  }, nu, nv, farg, yta));
}
