// Språken på jordgloben (#5229, steg 3): medan man tittar på språken läggs ett mörkt skikt på lagerbilden och språkens punkter tänds på den stora globen
// och i Platt karta. Lagret har globen för sig själv (`solo`): de andra lagren, och därmed temats händelser, ritas inte förrän det släcks. Vad som visas
// (punkter och trådar ett år) räknas av samma rena funktion som scenen (vy i js/sprakhistoria.js), som styrningen lämnar i `kalla`; datan hämtas först då.
// Läget står i state.sprak ({ lage, vald }), året i tidslinjen. Ingen rörelse: mörkret och ljusen kommer och går direkt.
import { t } from '../model.js';
import { SORT } from '../sprak-former.js';
import { Z } from './registry.js';

const GRAD = Math.PI / 180;
/** Hur mörk kartan blir. Land och kuster anas fortfarande under skiktet. */
export const MORKER = 'rgba(6,12,21,0.84)';
const LJUS = '#f6efdc', LJUS_VAL = '#ffdc94';
const karnfarg = m => (m.kall ? '#a9bccd' : m.slackt ? '#93806a' : '#fff0cc');
/** Vilka namn som får plats först när de trängs. */
const ORDNING = { ljus: 1, ring: 2, fraga: 3, del: 4, glod: 5 };
const NAMNPX = 13;

const vektor = ([lon, lat]) => [Math.cos(lat * GRAD) * Math.cos(lon * GRAD), Math.cos(lat * GRAD) * Math.sin(lon * GRAD), Math.sin(lat * GRAD)];
/** Storcirkeln från a till b ([longitud, latitud]) som punkter, så att en tråd går samma väg som på klotet. */
export function storcirkel(a, b, steg = 64) {
  const va = vektor(a), vb = vektor(b), v = Math.acos(Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
  if (v < 1e-3) return [];
  return Array.from({ length: steg + 1 }, (_, i) => {
    const s = i / steg, x = va.map((c, k) => (Math.sin((1 - s) * v) * c + Math.sin(s * v) * vb[k]) / Math.sin(v));
    return [Math.atan2(x[1], x[0]) / GRAD, Math.atan2(x[2], Math.hypot(x[0], x[1])) / GRAD];
  });
}

function form(ctx, namn, x, y, r, kx) {
  ctx.beginPath();
  if (namn === 'kvadrat') ctx.rect(x - r * kx, y - r, 2 * r * kx, 2 * r);
  else if (namn === 'romb' || namn === 'rombring') { ctx.moveTo(x, y - r * 1.25); ctx.lineTo(x + r * 1.25 * kx, y); ctx.lineTo(x, y + r * 1.25); ctx.lineTo(x - r * 1.25 * kx, y); ctx.closePath(); }
  else ctx.ellipse(x, y, r * kx, r, 0, 0, Math.PI * 2);
}

export class LanguageLayer {
  constructor() {
    this.enabled = false;
    this.kalla = null;   // (state.sprak, år) => { poster, punkter, tradar }, satt av js/controllers/sprak-lager.js
    this.onUpdate = null;
    this.punkter = []; this.tradar = []; this.poster = [];
    this.labels = null;
    this.ms = 0; // senaste ritningens tid, för mätningen och proven
  }

  update(s) {
    this.labels = s.labels;
    const v = s.sprak && this.kalla ? this.kalla(s.sprak, s.year) : null;
    this.punkter = v ? v.punkter.map(p => ({ ...p, namn: p.namn ? t(p.namn) : '' })) : [];
    this.tradar = v?.tradar ?? []; this.poster = v?.poster ?? [];
    this.onUpdate?.();
    return this.punkter;
  }

  /**
   * view: som för de andra lagren. Måtten är i skärmpixlar: `unit` är bildpunkter per skärmpixel. På klotet dras punkterna ut på bredden
   * (1 / cos latitud), så att de blir runda också på höga breddgrader; på den platta kartan behövs det inte.
   */
  drawOverlay(ctx, W, H, view = null) {
    if (!this.enabled) return;
    const start = performance.now();
    const l = this.labels, platt = !!l?.flatPx || !!view?.sharp;
    const unit = view?.unit ?? view?.px ?? (l?.placePx ? l.placePx * W / 4096 : W / 2048);
    const px = lon => (lon + 180) / 360 * W, py = lat => (90 - lat) / 180 * H;
    const bredd = lat => (platt ? 1 : 1 / Math.max(0.2, Math.cos(lat * GRAD)));
    ctx.save();
    ctx.fillStyle = MORKER; ctx.fillRect(0, 0, W, H);
    this.ritaTradar(ctx, W, unit, px, py);
    const punkter = this.punkter.map(p => ({ p, m: SORT[p.sort], x: px(p.lon), y: py(p.lat), kx: bredd(p.lat) }));
    // Skenet under alla former, så att ett sken aldrig ligger över en grannes kontur
    ctx.globalCompositeOperation = 'lighter';
    for (const { m, x, y, kx } of punkter) {
      if (!m.sken) continue;
      for (const dx of kopior(x, m.sken * unit * kx, W)) {
        ctx.save(); ctx.translate(x + dx, y); ctx.scale(kx, 1);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, m.sken * unit);
        g.addColorStop(0, `rgba(255,222,150,${m.styrka})`); g.addColorStop(.18, `rgba(255,206,120,${.62 * m.styrka})`);
        g.addColorStop(.5, `rgba(240,170,80,${.16 * m.styrka})`); g.addColorStop(1, 'rgba(240,170,80,0)');
        ctx.fillStyle = g; ctx.fillRect(-m.sken * unit, -m.sken * unit, 2 * m.sken * unit, 2 * m.sken * unit);
        ctx.restore();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const { p, m, x, y, kx } of punkter) {
      const r = m.karna * unit;
      for (const dx of kopior(x, 3 * r * kx, W)) {
        const oppen = m.form === 'ring' || m.form === 'rombring';
        ctx.globalAlpha = Math.min(1, .35 + m.styrka * .65);
        ctx.strokeStyle = LJUS; ctx.lineWidth = unit;
        form(ctx, m.form, x + dx, y, r * 1.3 + unit / 2, kx); ctx.stroke();
        ctx.globalAlpha = Math.min(1, m.styrka * 1.4);
        form(ctx, m.form, x + dx, y, oppen ? r * .85 : r, kx);
        if (oppen) { ctx.strokeStyle = karnfarg(m); ctx.lineWidth = r * .4; ctx.stroke(); } else { ctx.fillStyle = karnfarg(m); ctx.fill(); }
        ctx.globalAlpha = 1;
        if (p.vald) { ctx.strokeStyle = LJUS_VAL; ctx.lineWidth = 2.5 * unit; ctx.beginPath(); ctx.ellipse(x + dx, y, 14 * unit * kx, 14 * unit, 0, 0, Math.PI * 2); ctx.stroke(); }
      }
    }
    this.ritaNamn(ctx, W, H, unit, punkter);
    ctx.restore();
    this.ms = performance.now() - start;
  }

  ritaTradar(ctx, W, unit, px, py) {
    for (const { a, b, streckad, stark } of this.tradar) {
      const vag = storcirkel(a, b).map(([lon, lat]) => [px(lon), py(lat)]);
      // Följ vägen förbi datumgränsen i stället för att gå tvärs över bilden, och rita den sedan också ett varv åt vardera hållet
      for (let i = 1; i < vag.length; i++) { const d = vag[i][0] - vag[i - 1][0]; if (Math.abs(d) > W / 2) vag[i][0] -= Math.sign(d) * W; }
      if (!vag.length) continue;
      ctx.strokeStyle = stark ? LJUS_VAL : '#b99a63'; ctx.globalAlpha = stark ? 1 : .8;
      ctx.lineWidth = (stark ? 3.2 : 1.6) * unit; ctx.setLineDash(streckad ? [9 * unit, 7 * unit] : []);
      const min = Math.min(...vag.map(p => p[0])), max = Math.max(...vag.map(p => p[0]));
      for (const dx of [-W, 0, W]) {
        if (max + dx < 0 || min + dx > W) continue;
        ctx.beginPath(); vag.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y) : ctx.moveTo(x + dx, y))); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1; ctx.setLineDash([]);
  }

  /** Namnen: den valda först, sedan ljusen. Ett namn som skulle hamna på ett annat visas inte. */
  ritaNamn(ctx, W, H, unit, punkter) {
    const storlek = NAMNPX * unit, tagna = [], h = storlek * 1.3;
    ctx.font = `600 ${storlek}px "Instrument Sans", system-ui, sans-serif`;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
    for (const { p, x, y, kx } of [...punkter].sort((a, b) => !!b.p.vald - !!a.p.vald || ORDNING[a.p.sort] - ORDNING[b.p.sort])) {
      if (!p.namn) continue;
      const b = ctx.measureText(p.namn).width * kx, luft = 11 * unit;
      const plats = [[x + luft * kx, y], [x - luft * kx - b, y], [x - b / 2, y - luft - h / 2], [x - b / 2, y + luft + h / 2]].find(([nx, ny]) =>
        nx >= 0 && nx + b <= W && ny - h / 2 >= 0 && ny + h / 2 <= H && !tagna.some(o => nx < o.x + o.b && nx + b > o.x && Math.abs(ny - o.y) < h));
      if (!plats) continue;
      tagna.push({ x: plats[0], y: plats[1], b });
      ctx.save(); ctx.translate(plats[0], plats[1]); ctx.scale(kx, 1);
      ctx.strokeStyle = 'rgba(4,8,14,0.92)'; ctx.lineWidth = 3.5 * unit; ctx.strokeText(p.namn, 0, 0);
      ctx.fillStyle = p.vald ? LJUS_VAL : LJUS; ctx.fillText(p.namn, 0, 0);
      ctx.restore();
    }
  }
}

/** En punkt nära datumgränsen ritas också på andra sidan: förskjutningarna i x. */
const kopior = (x, r, W) => (x < r ? [0, W] : x > W - r ? [0, -W] : [0]);

export const entry = () => {
  const layer = new LanguageLayer();
  return { id: 'sprak', layer, z: Z.languages, solo: true, enabled: s => !!s.sprak,
    update: s => layer.update(s), drawOverlay: (ctx, W, H, view) => layer.drawOverlay(ctx, W, H, view) };
};
