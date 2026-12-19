// Banor runt jorden (#3742, del av #60): schematiska markspår för ett fåtal rymdobjekt, från uppsändningsåret till slutåret.
// Lagertyp "linje" (beslut 1: ritas på den ekvirektangulära lagerbilden). Av som standard. Datan står i data/rymd-banor.json
// (beslut docs/beslut/2026-12-17-schematiska-banor-60.md) och laddas först när lagret slås på, som människans spridning.
//
// Det här är ingen verklig position och ingen levande bandata: en bana ritas som ett varv av en sinuskurva ur lutningen, förskjuten
// i längd så att banorna inte ligger ovanpå varandra. Bildtexten "schematisk bana, inte verklig position" (caption i filen) står
// i teckenförklaringen, på alla fem språken. Banorna står stilla (ingen animation), så Lugn rörelse behöver ingen särbehandling.
// Ett objekt som inte kretsar kring jorden (card-only, till exempel Webb vid L2) ritas aldrig; det får bara en rad i teckenförklaringen.
import { Z } from './registry.js';
import { groupDigits, loadOrbits, t } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { spanOf } from '../layer-coverage.js';
import { activeAt, coverageItems, groundTrack, isDrawable, labelPoint, shiftFor, span } from '../orbit-track.js';

// Talen som källorna anger dem (högst två decimaler), med språkets decimaltecken: "96,17" på svenska, "96.17" på engelska
const num = n => new Intl.NumberFormat(LANG === 'en' ? 'en-GB' : LANG, { maximumFractionDigits: 2, useGrouping: false }).format(n);

/** Lagrets post i registret (#338). Av som standard. */
export function entry({ data, refresh }) {
  const layer = new OrbitsLayer(data.srcById);
  let loading = null;
  return {
    id: 'orbits', name: ui('layer.orbits'), group: 'space', menu: { on: false, note: ui('layer.orbitsNote') }, layer, z: Z.orbits,
    enabled: s => s.layers.orbits,
    // Första gången lagret syns laddas datan och källregistret (för källornas namn i teckenförklaringen)
    apply: s => {
      if (!s.on.orbits || layer.doc || loading) return;
      loading = loadOrbits()
        .then(doc => { layer.setData(doc); refresh(); })
        .catch(err => { loading = null; console.error(err); });
    },
    update: s => layer.update({ year: s.areaYear ?? s.wholeYear }),
    // Objekten finns från den tidigaste uppsändningen; datan laddas första gången lagret slås på, och innan dess visas ingen rad
    coverage: s => ({ year: s.areaYear ?? s.wholeYear, span: layer.coverage() }),
    legend: s => ({ orbits: s.on.orbits && layer.active.length ? layer.legendNotes() : null }),
    drawOverlay: (ctx, W, H) => layer.drawOverlay(ctx, W, H),
  };
}

export class OrbitsLayer {
  constructor(srcById = {}) {
    this.srcById = srcById;
    this.doc = null; this.tracks = [];
    this.active = [];
    this.enabled = false;
  }

  /** doc = data/rymd-banor.json. Markspåret räknas en gång per objekt som ritas; förskjutningen följer ordningen i filen. */
  setData(doc) {
    this.doc = doc;
    const drawn = (doc.objects ?? []).filter(isDrawable);
    this.tracks = new Map(drawn.map((obj, i) => {
      const shift = shiftFor(i, drawn.length), inc = obj.orbit.inclinationDeg.value;
      return [obj.id, { parts: groundTrack(inc, shift), label: labelPoint(inc, shift) }];
    }));
  }

  coverage() { return this.doc ? spanOf(coverageItems(this.doc.objects)) : null; }

  /** Objekten som syns året: ritade banor och kort utan kurva (card-only), i filens ordning. */
  update({ year }) {
    this.active = this.enabled && this.doc ? this.doc.objects.filter(o => activeAt(o, year)) : [];
    return this.enabled;
  }

  /**
   * Anteckningarna till teckenförklaringen (samma form som bildlagrens, legend.images): först bildtexten, sedan en per objekt
   * med åren, banan som källan anger den, objektets egen not och dess källor.
   */
  legendNotes() {
    const sources = ids => [...new Set(ids)].map(id => this.srcById[id]).filter(Boolean).map(s => ({ title: s.title, url: s.url }));
    const rows = this.active.map(obj => {
      const { from, to } = span(obj), o = obj.orbit ?? {};
      const years = { from, to: to ?? ui('orbits.ongoing') };
      const head = isDrawable(obj)
        ? ui('orbits.row', { ...years, inclination: num(o.inclinationDeg.value), period: num(o.periodMin.value) })
          + (o.periapsisKm && o.apoapsisKm ? ` ${ui('orbits.heights', { low: groupDigits(o.periapsisKm.value), high: groupDigits(o.apoapsisKm.value) })}` : '')
        : ui('orbits.cardOnly', years);
      return {
        id: `orbits-${obj.id}`, title: t(obj.name), text: obj.note ? `${head} ${t(obj.note)}` : head, keys: [],
        sources: sources([...(obj.sources ?? []), ...Object.values(o).map(v => v?.source)]),
      };
    });
    return [{ id: 'orbits', title: ui('legend.orbits'), text: t(this.doc.caption), keys: [], sources: [] }, ...rows];
  }

  drawOverlay(ctx, W, H) {
    if (!this.enabled || !this.tracks.size) return;
    const k = W / 2048;
    const xy = p => [((p.lon + 180) / 360) * W, ((90 - p.lat) / 180) * H];
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const obj of this.active) {
      const track = this.tracks.get(obj.id);
      if (!track) continue;
      // Först en mörk kontur, så att linjen syns på både land och hav, sedan mässingslinjen med korta streck (en schematisk kurva)
      for (const pass of [{ color: 'rgba(8,14,28,0.7)', width: 5.2 * k, dash: [] }, { color: '#d6b06a', width: 2.4 * k, dash: [9 * k, 6 * k] }]) {
        ctx.strokeStyle = pass.color; ctx.lineWidth = pass.width; ctx.setLineDash(pass.dash);
        for (const part of track.parts) {
          ctx.beginPath();
          part.forEach((p, i) => { const [x, y] = xy(p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
          ctx.stroke();
        }
      }
      // Namnet vid kurvans nordligaste punkt (halo i stället för bakgrund; samma sak som rikenas namn)
      ctx.setLineDash([]);
      ctx.font = `italic ${17 * k}px "IM Fell English", Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      const [x, y] = xy({ lon: track.label[0], lat: track.label[1] });
      const name = t(obj.name), half = ctx.measureText(name).width / 2 + 4 * k;
      const lx = Math.max(half, Math.min(W - half, x)), ly = Math.max(22 * k, y - 6 * k);
      ctx.lineWidth = 4 * k; ctx.strokeStyle = 'rgba(8,14,28,0.85)'; ctx.strokeText(name, lx, ly);
      ctx.fillStyle = '#f1dfb4'; ctx.fillText(name, lx, ly);
    }
    ctx.restore();
  }
}
