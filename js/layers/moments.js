// Lagertyp "punkt" för ögonblick (#454, #2605, beslut docs/beslut/2026-12-03-ogonblick-pulse.md): ett kort sken på kartan vid en
// händelse, som besökaren själv startar med knappen Spela ögonblick i faktarutan. Inget startar av sig självt.
//
// Ritas på den ekvirektangulära lagerbilden (beslut 1) som de andra lagren, så att samma ring syns både på globen och i Platt vy.
// Tre lägen: 'idle' (inget ritas), 'playing' (ringarna sprider sig under `duration` millisekunder) och 'still' (en stilla markering
// kvar efteråt). Tiden räknas med klockan, inte med tidslinjens år. `animating()` är sant bara under 'playing', så att lagerbilden
// ritas om varje bildruta så länge ögonblicket spelas och annars inte alls. Med Lugn rörelse (s.calm) hoppar play() direkt till
// 'still': samma markering utan rörelse. Markeringen försvinner när en annan händelse väljs eller faktarutan stängs, och när
// lagret stängs av i Lager.
//
// Datan (data/moments.json) har bara händelsens id, typen, längden och om det går att spela om. Platsen kommer ur händelsen.
import { Z } from './registry.js';
import { ui } from '../i18n.js';

/** Ringarnas fördröjning i förhållande till varandra (andelar av tiden) och hur långt de når. */
const RINGS = [0, 0.16, 0.32, 0.48];
const RING_SPAN = 0.52; // en ring lever så här stor andel av `duration`

export function entry({ data, refresh }) {
  const layer = new MomentsLayer(data, refresh);
  return {
    id: 'moments', name: ui('layer.moments'), group: 'settings', menu: { on: true, note: ui('layer.momentsNote') }, layer, z: Z.moments,
    enabled: s => !!s.layers.moments,
    update: s => { layer.sync(s); return layer.state; },
    animating: () => layer.animating(),
    drawOverlay: (ctx, W, H, view) => layer.drawOverlay(ctx, W, H, view),
  };
}

export class MomentsLayer {
  /** data: DATA (byId för platsen), refresh: ritar om lagerbilden (startar bildruteloopen i controllers/render.js). */
  constructor(data, refresh = () => {}) {
    this.data = data; this.refresh = refresh;
    this.items = new Map(); // händelsens id → posten ur data/moments.json
    this.enabled = false;
    this.eventId = null; this.state = 'idle'; this.start = 0; this.duration = 0;
    this.pausadVid = null; // performance.now när uppspelningen pausades (#5400), annars null
    this.onPause = () => {}; // js/animationer.js: knappen byter mellan Pausa och Fortsätt
    this.onToggle = () => {}; // main.js: knappen i faktarutan kommer och går med raden i Lager
    this.onChange = () => {}; // main.js: knappen i faktarutan och statusraden följer läget
    this.animationer = false;       // js/animationer.js: spelaren för typen animation har startat
    this.drawAnimation = () => {};  // js/animationer.js: slutbilden i Platt karta
    this.now = () => performance.now();
  }

  /** Läser in data/moments.json; poster vars händelse saknas eller inte har en punkt tas inte med. */
  load(doc) {
    this.items = new Map();
    // launch (raketen, js/uppskjutning.js) går före pulse för samma händelse
    // En animation (#4739) går före båda, men bara när dess spelare har startat (js/animationer.js, ?prova=animationer)
    const typer = ['pulse', 'launch', ...(this.animationer ? ['animation'] : [])];
    for (const typ of typer) for (const m of doc?.moments ?? []) if (m.type === typ && this.coords(m.from ?? m.event)) this.items.set(m.event, m);
    // En händelse som är ett steg i en animation (Sobral i månskuggan) får samma knapp, om den inte har ett eget ögonblick (#4772)
    if (this.animationer) for (const m of doc?.moments ?? []) for (const s of m.type === 'animation' ? m.steps ?? [] : []) if (s.event && !this.items.has(s.event) && this.coords(s.event)) this.items.set(s.event, m);
    // Samma sak för händelserna i en serie (#4739): varje plats som tänds har knappen
    if (this.animationer) for (const m of doc?.moments ?? []) for (const id of m.type === 'animation' ? m.events ?? [] : []) if (!this.items.has(id) && this.coords(id)) this.items.set(id, m);
  }

  /** Ögonblickets plats: händelsens, eller platsen för händelsen i `from` (uppskjutningsplatsen när händelsen ligger vid landningen). */
  at(id) { return this.coords(this.items.get(id)?.from ?? id); }

  /** Händelsens plats [längd, bredd] eller null. */
  coords(id) {
    const c = this.data.byId?.[id]?.location?.coordinates;
    return Array.isArray(c) && c.length >= 2 ? c : null;
  }

  /** Händelsens ögonblick, men bara när lagret är på i Lager. */
  momentFor(id) { return this.enabled ? this.items.get(id) ?? null : null; }

  /** Följer tillståndet: markeringen hör till händelsen som är vald och lagret som är på. */
  sync(s) {
    // registret har redan satt this.enabled när valen ändrades (registry.apply), så ändringen jämförs med det som sågs sist
    this.enabled = !!s.layers?.moments;
    if (this.seen !== this.enabled) { const first = this.seen === undefined; this.seen = this.enabled; if (!first) queueMicrotask(() => this.onToggle()); }
    if (this.state !== 'idle' && (!this.enabled || s.selectedId !== this.eventId)) this.reset();
  }

  /** Är ögonblicket som visas en animation (#4739)? Den ritar inget på lagerbilden i globvyn. */
  get animation() { return this.items.get(this.eventId)?.type === 'animation'; }

  /** Spelar ögonblicket för händelsen id. calm: Lugn rörelse, då visas bara den stilla markeringen. */
  play(id, { calm = false } = {}) {
    const m = this.momentFor(id);
    if (!m || this.state === 'playing') return false;
    this.eventId = id; this.duration = m.duration; this.start = this.now(); this.pausadVid = null;
    this.state = calm ? 'still' : 'playing';
    this.onChange(this.state);
    this.refresh();
    return true;
  }

  /** Avslutar ögonblicket i förtid eller när tiden är ute: den stilla bilden står kvar. */
  finish() {
    if (this.state !== 'playing') return;
    this.state = 'still'; this.pausadVid = null;
    this.onChange('still');
    this.refresh();
  }

  reset() {
    if (this.state === 'idle') return;
    this.state = 'idle'; this.eventId = null; this.pausadVid = null;
    this.onChange('idle');
    this.refresh();
  }

  /** Sant så länge lagerbilden behöver ritas om varje bildruta (registry.animating). */
  animating() { return this.enabled && this.state === 'playing' && !this.animation; }

  /** Pausa och Fortsätt (#5400): tiden står stilla och startpunkten flyttas fram så mycket som pausen varade. */
  get paused() { return this.pausadVid !== null; }
  pause() { if (this.state !== 'playing' || this.paused) return; this.pausadVid = this.now(); this.onPause(true); this.refresh(); }
  resume() { if (!this.paused) return; this.start += this.now() - this.pausadVid; this.pausadVid = null; this.onPause(false); this.refresh(); }

  /** Hur långt ögonblicket har kommit, 0 till 1. */
  progress() { return this.duration ? Math.min(1, ((this.pausadVid ?? this.now()) - this.start) / this.duration) : 1; }

  drawOverlay(ctx, W, H, view = null) {
    if (!this.enabled || this.state === 'idle') return;
    const at = this.at(this.eventId);
    if (!at) return;
    if (this.animation) { this.drawAnimation(ctx, W, H, view?.unit ?? W / 1024); return; }
    let p = 0;
    if (this.state === 'playing') {
      p = this.progress();
      if (p >= 1) { this.state = 'still'; queueMicrotask(() => this.onChange('still')); } // klart: den stilla markeringen ritas nu och står kvar
    }
    // Måtten räknas i skärmpixlar: registret ger bildpunkter per skärmpixel (Platt kartas skarpa bild), annars gäller 4096-bilden
    // (cirka fyra bildpunkter per skärmpixel på globen, W / 1024)
    const u = view?.unit ?? W / 1024, R = 70 * u;
    const x = (at[0] + 180) / 360 * W, y = (90 - at[1]) / 180 * H;
    ctx.save();
    for (const dx of [0, -W, W]) { // en ring nära datumlinjen fortsätter på andra sidan bilden
      if (dx && Math.abs(x + dx - W / 2) > W / 2 + R) continue;
      if (this.state === 'playing') this.drawPulse(ctx, x + dx, y, R, p, u);
      else this.drawStill(ctx, x + dx, y, R, u);
    }
    ctx.restore();
  }

  /** Fyra ringar som sprider sig från platsen och bleknar, med ett mjukt sken i mitten; alla färdiga när tiden är ute (kraftigare på DasKrokodils begäran, #2605). */
  drawPulse(ctx, x, y, R, p, w) {
    // Skenet i mitten: starkast i början och borta när sista ringen har nått ut
    const glow = Math.max(0, 1 - p) * 0.55;
    if (glow > 0) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, R * 0.8);
      g.addColorStop(0, `rgba(255,236,170,${glow.toFixed(3)})`); g.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 0.8, 0, Math.PI * 2); ctx.fill();
    }
    for (const delay of RINGS) {
      const q = (p - delay) / RING_SPAN;
      if (q <= 0 || q >= 1) continue;
      const ease = 1 - (1 - q) * (1 - q);
      const alpha = 1 - q * q;
      ctx.beginPath(); ctx.arc(x, y, Math.max(1, R * ease), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(12,24,44,${(alpha * 0.8).toFixed(3)})`; ctx.lineWidth = 8 * w; ctx.stroke();
      ctx.strokeStyle = `rgba(255,226,140,${alpha.toFixed(3)})`; ctx.lineWidth = 4 * w; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y, 5 * w, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,226,140,1)'; ctx.fill();
  }

  /** Efteråt: en stilla ring runt platsen, med mörk kant under så att den syns mot både land och hav. */
  drawStill(ctx, x, y, R, w) {
    // Streckad och svagare än klungornas och den valda händelsens hela mässingsring, så att den inte tas för en markering (UX-granskningen)
    const r = R * 0.32;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.setLineDash([]); ctx.strokeStyle = 'rgba(12,24,44,0.55)'; ctx.lineWidth = 6 * w; ctx.stroke();
    ctx.setLineDash([7 * w, 5 * w]); ctx.strokeStyle = 'rgba(255,226,140,0.85)'; ctx.lineWidth = 3 * w; ctx.stroke();
    ctx.setLineDash([]);
  }
}
