// Lagertyp "område" (beslut 2): konturen av platsen man följer i Fokus (#579). Ritas som dagens gräns, prickad,
// på den ekvirektangulära lagerbilden som de andra lagren (beslut 1). Inget eget val i Lager: konturen syns medan
// platsens kort är öppet i Fokus, och gränsen är dagens, inte den som gällde då (kortet säger det).
// Utanför Fokus (#1161) visas en tunnare, prickad kontur runt varje plats som har ett kort, men bara inzoomat och i vanligt
// läge (state.labels.placeHints, som controllers/render.js räknar ut); den visar att ett tryck på platsen öppnar kortet.
// Vilka platser det gäller ger controllers/places.js i `cards`; bara de vars gräns har laddats ritas (#4255, loadVisible). I en turs steg med en plats (#1163) ritas den platsens kontur
// på samma sätt som i Fokus (`step`), eftersom kortet säger att linjen på kartan är dagens gräns.
// Alla mått räknas i skärmpixlar (#1641): `px` är bildpunkter på 4096-bilden per skärmpixel (controllers/render.js), så att
// linjen är lika bred hur stor kartan än visas. I regionvyns skarpa karta (Platt vy, #1641) ger registret måttet direkt
// (`view.unit`), och där tonas omgivningen utanför platsen ned.
import { Z } from './registry.js';
import { traceRing, hasSeam } from './area-style.js';
import { t, isVisibleReview } from '../model.js';

/** Grannlandskapens linje i platsens karta (drawSiblings, #2698): mått i skärmpixlar, färger som i drawHints men svagare. */
export const SIBLING = { core: 1.5, dash: 7, gap: 5, line: 'rgba(246,230,190,0.7)', casing: 'rgba(12,24,44,0.8)' };

export function entry() {
  const layer = new PlacesLayer();
  return {
    id: 'places', layer, z: Z.places,
    enabled: s => s.focus?.type === 'place',
    // Konturerna runt platserna med kort (#1161) beror på zoomen, som ändras utan att valen i Lager gör det (och apply() körs då
    // inte), så de styrs av hints här i stället för av enabled
    update: s => {
      if ((layer.step || layer.stepMark || layer.stepLine) && !s.modes?.some(m => m.mode === 'tur')) { layer.step = null; layer.stepMark = null; layer.stepLine = null; } // turens steg lånar ut platsen och markören: utan tur ritas de inte, vilken väg turen än slutade på (#1163, #1785)
      layer.place = s.focus?.type === 'place' ? s.focus.place : null;
      layer.hints = !s.focus && !!s.labels?.placeHints;
      layer.px = s.labels?.placePx ?? 1; // bildpunkter per skärmpixel
      layer.year = s.year; // huvudstaden som gällde året (#3182, steg 2)
      return layer.place;
    },
    // Ritas också i regionvyns skarpa karta (#1641): måtten är skärmpixlar, så linjen blir rätt vid regionzoom
    region: true,
    drawOverlay: (ctx, W, H, view) => layer.drawOverlay(ctx, W, H, view),
  };
}

export class PlacesLayer {
  constructor() { this.place = null; this.step = null; this.stepMark = null; this.stepLine = null; this.cards = []; this.labelIds = new Set(); this.hints = false; this.px = 1; this.enabled = false; this._paths = new Map(); }

  /**
   * Konturen som banor på lagerbilden W × H: `fill` för fyllningen och `edge` för strokningen. Ringarna läggs med traceRing
   * (#1227), så att en gräns som korsar datumlinjen (180°) går den korta vägen och läggs vid båda kanterna i stället för tvärs
   * över kartan. Datan delas redan vid ±180° (tools/platser_gransar.py, #1268); sömmen mellan delarna är ingen gräns, så `edge`
   * hoppar över den och bara fyllningen går ända fram. En plats utan söm har samma bana till båda. Banorna sparas per plats
   * och storlek, så att en omritning inte bygger om dem.
   */
  path(place, W, H) {
    const key = `${place.id}:${W}x${H}`;
    let paths = this._paths.get(key);
    if (paths) return paths;
    if (this._paths.size > 16) this._paths.clear(); // det skarpa utsnittet ritar i många storlekar
    const x = lon => (lon + 180) / 360 * W, y = lat => (90 - lat) / 180 * H;
    const geometry = place.boundary.geometry;
    const lay = (path, skipSeams) => {
      for (const poly of geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) {
        for (const ring of poly) traceRing(path, ring, x, y, skipSeams);
      }
      return path;
    };
    const fill = lay(new Path2D(), false);
    paths = { fill, edge: hasSeam(geometry) ? lay(new Path2D(), true) : fill };
    this._paths.set(key, paths);
    return paths;
  }

  /**
   * Bildpunkter per skärmpixel på bilden W × H: ur registrets vy när den anger det (regionvyn), annars ur `px`, som gäller
   * 4096-bilden; bilden kan ritas i annan storlek (det skarpa utsnittet), därför gånger W / 4096.
   */
  unit(W, view) { return view?.unit ?? this.px * W / 4096; }

  /**
   * Platsen man följer, eller turens steg (#1163): en sluten linje med ljus kärna och mörk kant åt båda håll (som markeringarna
   * runt platser med kort, men hel), och en svag fyllning. Bredden räknas i skärmpixlar (#1627, #1641): förr i bildpunkter
   * (bredd W / 1400, streck W / 300), och i Platt vy vid max zoom blev strecken så långa att Skåne fick fyra fläckar.
   * I regionvyn (view.region) tonas omgivningen utanför platsen ned i stället för att platsen fylls.
   */
  drawOverlay(ctx, W, H, view = null) {
    if (this.hints && this.cards.length && !view?.region) return this.drawHints(ctx, W, H, view);
    // Platsen som ett turssteg öppnar (#1163) ritas som i Fokus, utan att något Fokus pågår (controllers/places.js sätter step)
    const place = this.enabled && this.place?.boundary?.geometry ? this.place : this.step;
    if (place?.boundary?.geometry) this.drawPlace(ctx, W, H, view, place);
    // Dagens huvudstad (#3182): bara för platsen man följer i Fokus, inte i en turs steg (där har steget en egen markör)
    if (this.enabled && this.place?.capitals?.length) this.drawCapitals(ctx, W, H, view, this.place);
    if (this.stepLine) this.drawLine(ctx, W, H, view);
    if (this.stepMark) this.drawMark(ctx, W, H, view);
  }

  /** Konturen av platsen (Fokus eller turens steg), se drawOverlay. */
  drawPlace(ctx, W, H, view, place) {
    const { fill, edge } = this.path(place, W, H);
    const unit = this.unit(W, view), core = Math.max(1, 2.5 * unit);
    ctx.save();
    ctx.lineJoin = 'round';
    if (view?.region) {
      // Omgivningen nedtonad cirka 25 %: allt utom platsen (jämn-udda, så att öar i platsen inte tonas)
      const outside = new Path2D();
      outside.rect(-W, -H, 3 * W, 3 * H);
      outside.addPath(fill);
      ctx.fillStyle = 'rgba(6,12,20,0.25)';
      ctx.fill(outside, 'evenodd');
      if (view.unit != null) this.drawSiblings(ctx, W, H, unit, place);
    } else {
      ctx.fillStyle = 'rgba(214,168,79,0.16)';
      ctx.fill(fill, 'evenodd');
    }
    // Mörk kant under, så att den ljusa kärnan syns både mot det ljusa landet och mot havet
    for (const [color, w] of [['rgba(12,24,44,0.6)', core + 3 * unit], ['rgba(246,230,190,0.95)', core]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke(edge);
    }
    ctx.restore();
  }

  /**
   * Grannlandskapens konturer i platsens karta (#2698, steg 2 av #2509): platsens syskon (`_siblings`, js/place-geo.js; Skåne och
   * Småland runt Blekinge) som en tunn, prickad linje med mörk kant under, i skärmpixlar, så att man ser var grannen tar vid. Samma
   * linjespråk som de prickade platskonturerna (drawHints, #1161) men tunnare och svagare, och prickad där platsens egen kant är hel
   * och kraftigare: de två går alltså att skilja åt också där de ligger på samma sträcka (grannens linje ritas först, platsens egen
   * kant ovanpå). Ingen fyllning, inga namn och inga klickytor; bara i regionvyns skarpa karta (view.unit), inte på globen.
   * Färgerna är de i drawHints; kontrasten mot havet och mot platsens kant är mätt i docs/forstudier (se pull requesten).
   */
  drawSiblings(ctx, W, H, unit, place) {
    const siblings = (place._siblings ?? []).filter(s => s.boundary?.geometry);
    if (!siblings.length) return;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.setLineDash([SIBLING.dash * unit, SIBLING.gap * unit]);
    const core = Math.max(1, SIBLING.core * unit);
    for (const [color, w] of [[SIBLING.casing, core + 2 * unit], [SIBLING.line, core]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      for (const s of siblings) ctx.stroke(this.path(s, W, H).edge);
    }
    ctx.restore();
  }

  /**
   * Linjen i ett turssteg (#1785, fältet line): öppna linjer i lon/lat (till exempel en mur), ritade som platsens kontur (mörk kant under, ljus
   * kärna) men tunnare och streckade, eftersom sträckningen är ungefärlig. Namnet står under linjens mittersta punkt. Linjerna sluter inte och
   * korsar inte datumgränsen, så de ritas rakt av.
   */
  drawLine(ctx, W, H, view = null) {
    const { lines, label } = this.stepLine, unit = this.unit(W, view);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const path = new Path2D();
    for (const line of lines) line.forEach(([lon, lat], i) => {
      const x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H;
      if (i) path.lineTo(x, y); else path.moveTo(x, y);
    });
    for (const [color, w, dash] of [['rgba(12,24,44,0.65)', 3.6 * unit, []], ['rgba(246,230,190,0.95)', 1.5 * unit, [6 * unit, 3 * unit]]]) {
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke(path);
    }
    ctx.setLineDash([]);
    if (label) {
      // Namnet under linjens mittersta punkt (efter längdgrad), centrerat: det hamnar i bild även när kortet täcker ena änden av linjen.
      // Samma sidledes kompensation som markören
      const pts = lines.flat().sort((p, q) => p[0] - q[0]), [lon, lat] = pts[pts.length >> 1];
      const x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H;
      ctx.translate(x, y);
      ctx.scale(1 / Math.max(0.35, Math.cos(lat * Math.PI / 180)), 1);
      ctx.translate(-x, -y);
      ctx.font = `italic ${17 * unit}px "IM Fell English", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineWidth = 3.4 * unit;
      ctx.strokeStyle = 'rgba(12,24,44,0.85)';
      ctx.strokeText(label, x, y + 12 * unit);
      ctx.fillStyle = 'rgba(250,240,214,1)';
      ctx.fillText(label, x, y + 12 * unit);
    }
    ctx.restore();
  }

  /**
   * Markören i ett turssteg (#1785, fältet mark): en ring med en punkt i mitten och platsens namn bredvid, i skärmpixlar som konturen
   * (mörk kant under, ljus kärna). Streckad ring när platsen är ungefärlig (approx), som på regionvyns markörer.
   */
  /**
   * Dagens huvudstad i platsen man följer (#3182, capitals i data/platser.json): samma lilla fyrkant i pergament med mörk kant som rikenas
   * huvudstäder (#474, js/layers/areas.js), så att de två läses som samma sak, och stadens namn till höger. Bara poster som får visas.
   * Måtten är skärmpixlar (unit), och fyrkanten och namnet breddas med 1 / cos(breddgrad) som turens markör (drawMark), så att de ser
   * normala ut på klotet.
   */
  drawCapitals(ctx, W, H, view, place) {
    const unit = this.unit(W, view);
    for (const c of place.capitals) {
      if (!isVisibleReview(c.review) || !Array.isArray(c.at)) continue;
      // Steg 2 (#3182): en huvudstad med årtal (from, to) ritas bara de åren; dagens utan from står alltid, som konturen
      if (this.year != null && ((c.from != null && this.year < c.from) || (c.to != null && this.year > c.to))) continue;
      const [lon, lat] = c.at, x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H, r = 4.2 * unit;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1 / Math.max(0.35, Math.cos(lat * Math.PI / 180)), 1);
      ctx.translate(-x, -y);
      ctx.fillStyle = '#f6e7c4';
      ctx.strokeStyle = 'rgba(16,22,30,0.9)';
      ctx.lineWidth = 1.8 * unit;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      ctx.strokeRect(x - r, y - r, 2 * r, 2 * r);
      ctx.font = `italic ${15 * unit}px "IM Fell English", Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.4 * unit;
      ctx.strokeStyle = 'rgba(12,24,44,0.85)';
      ctx.strokeText(t(c.name), x + r + 5 * unit, y);
      ctx.fillStyle = 'rgba(250,240,214,1)';
      ctx.fillText(t(c.name), x + r + 5 * unit, y);
      ctx.restore();
    }
  }

  drawMark(ctx, W, H, view = null) {
    const m = this.stepMark, unit = this.unit(W, view);
    const x = (m.lon + 180) / 360 * W, y = (90 - m.lat) / 180 * H, r = 11 * unit;
    ctx.save();
    ctx.lineJoin = 'round';
    // Bilden trycks ihop i sidled med cos(breddgrad) när den läggs på klotet: ritas ringen och namnet bredare med samma faktor ser de
    // runda och normala ut på globen (i Platt vy blir de något bredare, som kartan själv)
    ctx.translate(x, y);
    ctx.scale(1 / Math.max(0.35, Math.cos(m.lat * Math.PI / 180)), 1);
    ctx.translate(-x, -y);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    for (const [color, w] of [['rgba(12,24,44,0.75)', 5.5 * unit], ['rgba(246,230,190,0.98)', 2.5 * unit]]) {
      ctx.setLineDash(m.approx ? [6 * unit, 4.5 * unit] : []);
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(214,168,79,1)';
    ctx.beginPath();
    ctx.arc(x, y, 3.2 * unit, 0, Math.PI * 2);
    ctx.fill();
    if (m.label) {
      ctx.font = `italic ${17 * unit}px "IM Fell English", Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.4 * unit;
      ctx.strokeStyle = 'rgba(12,24,44,0.85)';
      ctx.strokeText(m.label, x + r + 7 * unit, y);
      ctx.fillStyle = 'rgba(250,240,214,1)';
      ctx.fillText(m.label, x + r + 7 * unit, y);
    }
    ctx.restore();
  }

  /** Tunna, prickade konturer runt platserna som har ett kort (#1161): ingen fyllning, så att kartan under syns. */
  drawHints(ctx, W, H, view = null) {
    ctx.save();
    ctx.lineJoin = 'round';
    // Mått i skärmpixlar (unit): en kärna på 2 px med en kant på 1 px åt varje håll, och streck på 7 px med 5 px mellanrum,
    // hur stor kartan än visas
    const unit = this.unit(W, view), width = Math.max(1, 2 * unit);
    ctx.setLineDash([7 * unit, 5 * unit]);
    // Först en mörk kant under, så att de ljusa strecken syns både mot pergamentfärgat land och mot havet
    for (const [color, w] of [['rgba(12,24,44,0.55)', width + 2 * unit], ['rgba(246,230,190,0.95)', width]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      for (const place of this.cards) if (place.boundary?.geometry) ctx.stroke(this.path(place, W, H).edge); // bara gränser som har laddats (#4255)
    }
    ctx.restore();
    this.drawHintLabels(ctx, W, H, unit);
  }

  /**
   * Namnet vid konturen (#1954) för platserna i raden "Länder och landskap här" (labelIds, js/ui/places-here.js), så att linjen inte
   * skiljs från rikenas gränser bara med form och färg. Namnet står vid rutans mitt, i skärmpixlar, med mörk kant som andra etiketter.
   */
  /** Mitten av platsens största del (störst ruta), så att namnet hamnar på land och inte i havet mellan öarna (Aotearoa med Chathamöarna). */
  labelPoint(place) {
    const g = place.boundary.geometry;
    let best = null, bestArea = -1;
    for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
      let w = Infinity, e = -Infinity, s = Infinity, n = -Infinity;
      for (const [x, y] of poly[0]) { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); }
      if ((e - w) * (n - s) > bestArea) { bestArea = (e - w) * (n - s); best = [(w + e) / 2, (s + n) / 2]; }
    }
    return best ?? [0, 0];
  }

  drawHintLabels(ctx, W, H, unit) {
    if (!this.labelIds?.size) return;
    ctx.save();
    ctx.font = `italic ${17 * unit}px "IM Fell English", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.4 * unit;
    ctx.lineJoin = 'round';
    for (const place of this.cards) {
      if (!this.labelIds.has(place.id) || !place.boundary?.geometry) continue;
      const [lon, lat] = this.labelPoint(place);
      const x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H, name = t(place.name);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1 / Math.max(0.35, Math.cos(lat * Math.PI / 180)), 1); // som markörens namn: bredden i bild, inte på ekvirektangeln
      ctx.strokeStyle = 'rgba(12,24,44,0.85)';
      ctx.strokeText(name, 0, 0);
      ctx.fillStyle = 'rgba(250,240,214,1)';
      ctx.fillText(name, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }
}
