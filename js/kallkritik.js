// Provläget Källkritisk karta (#365, ?prova=kallkritik): en ring runt varje synlig händelse visar hur säker uppgiften är. Inga nya
// uppgifter skrivs: klassen räknas ur händelsens befintliga fält (review, edtf, precision, locationPrecision och note.kind).
// Linjestilen bär skillnaden, inte färgen, så att den syns även utan färgseende. Utan provläget hämtas inte modulen.
import { ui } from './i18n.js';
import { sourcesDisagree, uncertainDate } from './ui/panel.js';

export const KLASSER = ['oense', 'ungefarlig', 'tva', 'en'];
/** Streckningen per klass på lagerbilden (i 2048-bildpunkter); tva ritas dubbel, övriga enkel. */
export const STIL = { en: [], tva: [], ungefarlig: [6, 5], oense: [2, 4] };

/** Klassen för en händelse: oense källor går före ungefärlig, och bara en säker händelse räknas som belagd. */
export function klass(e) {
  if (sourcesDisagree(e)) return 'oense';
  if (uncertainDate(e) || e.locationPrecision) return 'ungefarlig';
  return e.review === 'two-sources' ? 'tva' : 'en';
}

function ring(ctx, x, y, rx, ry, k, namn) {
  const bage = skala => { ctx.beginPath(); ctx.ellipse(x, y, rx * skala, ry * skala, 0, 0, Math.PI * 2); ctx.stroke(); };
  ctx.setLineDash(STIL[namn].map(v => v * k));
  for (const s of namn === 'tva' ? [1, 1.3] : [1]) {
    ctx.lineWidth = 5 * k; ctx.strokeStyle = 'rgba(255, 248, 225, 0.9)'; bage(s); // ljus kant syns mot havet
    ctx.lineWidth = 2.2 * k; ctx.strokeStyle = '#1a1410'; bage(s);                // mörk linje syns mot land
  }
}

export function createKallkritik(app) {
  const { data, registry } = app;
  const handelser = registry.get('events');
  registry.add({
    id: 'prova-kallkritik',
    z: 75,
    drawOverlay(ctx, W, H) {
      const k = W / 2048;
      ctx.save();
      for (const [id, v] of handelser.state) {
        if (!(v.activity > 0)) continue;
        const e = data.byId[id];
        if (!e || !Number.isFinite(e._lat)) continue;
        const x = ((e._lon + 180) / 360) * W, y = ((90 - e._lat) / 180) * H;
        const r = 14 * k;
        ring(ctx, x, y, r / Math.max(0.25, Math.cos((e._lat * Math.PI) / 180)), r, k, klass(e));
      }
      ctx.restore();
    },
  });

  const lista = document.createElement('ul');
  lista.className = 'prova-kallkritik';
  lista.setAttribute('aria-label', ui('prova.kallkritik.legend'));
  lista.append(...KLASSER.map(n => {
    const li = document.createElement('li');
    const prov = document.createElement('span');
    prov.className = `prova-ring prova-ring-${n}`;
    prov.setAttribute('aria-hidden', 'true');
    li.append(prov, ui(`prova.kallkritik.${n}`));
    return li;
  }));
  document.getElementById('prova-note')?.after(lista);
  app.refresh();
}
