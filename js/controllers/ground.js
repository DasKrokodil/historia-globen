// Kartbotten i platsens karta (#2702, del av #1420): kopplar raderna med kind "grund" i data/bildlager.json (js/layers/images.js,
// GroundLayer) till platsens karta i Platt vy (regionvyn, #1641) och visar märkningen.
//
// - Platsen: Platt vy säger till med händelsen hg:region på #flat-view när platsens karta öppnas ({ id, bounds }) och stängs
//   ({ id: null }). Lagret får platsens ruta och väljer skiva; när vyn stängs får det null och släpper bilden direkt (#1421, #1521),
//   innan något annat ritas. Utan öppen platsens karta laddas ingen kartbotten alls.
// - Märkningen: så länge en kartbotten ritas står radens label (och skivans rubrik), källorna och licensen som en rad i platsens
//   ruta (#flat-region-ground). Den syns alltid, med text och inte bara färg (#129, #1095, #1420). Källornas namn kommer ur
//   källregistret, som laddas första gången en kartbotten visas.
// - Märket "Relief i dag" (#3021): en kort etikett på själva kartytan (#flat-ground-badge), så att dagens relief inte läses som en karta
//   från årets tid även när platsens ruta är bortvald eller skymd. Det syns lika länge som märkningen ovan. Har raden ett eget märke
//   (badge i data/bildlager.json, till exempel "Skog i dag (2021)", #3022) står det i stället; är flera kartbottnar tända gäller den översta.
// - Renderingsstatus för webbläsartestet: data-ground (skivans id) och data-ground-held (antalet bilder som kartbottnarna håller i
//   minnet) på #flat-view.
import { t, loadSources, sourcesReady } from '../model.js';
import { ui } from '../i18n.js';

export function createGround(app) {
  const { $, registry, flatMap, data } = app;
  const list = registry.entries.filter(e => e.ground && e.layer);
  const root = flatMap.root, line = $('flat-region-ground'), badge = $('flat-ground-badge');
  if (!list.length || !line) return null;

  /** Kartbottnarnas skivor som visas just nu, med sin rad. */
  const shown = () => list.filter(e => e.layer.active).map(e => ({ row: e.layer.row, slice: e.layer.active }));

  function render() {
    const now = shown();
    const held = list.reduce((n, e) => n + e.layer.held, 0);
    if (now.length) root.dataset.ground = now.map(x => x.slice.id).join(','); else delete root.dataset.ground;
    root.dataset.groundHeld = String(held);
    const wasHidden = line.hidden;
    line.replaceChildren();
    for (const { row, slice } of now) {
      const label = document.createElement('span');
      label.className = 'flat-region-ground-label';
      label.textContent = slice.title ? `${t(row.label)}: ${t(slice.title)}` : t(row.label);
      const src = document.createElement('span');
      src.className = 'flat-region-ground-source';
      src.append(`${ui('regionView.groundSource')} `);
      const known = (slice.sources ?? []).map(id => data.srcById?.[id]).filter(Boolean);
      known.forEach((s, i) => {
        if (i) src.append(', ');
        if (s.url) {
          const a = document.createElement('a');
          a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.title ?? s.id;
          src.append(a);
        } else src.append(s.title ?? s.id);
      });
      if (!known.length) src.append('…'); // källregistret laddas
      src.append(` · ${slice.license}`);
      line.append(label, src);
    }
    line.hidden = !now.length;
    // Märket följer den översta kartbotten som visas: raden kan ha en egen kort etikett (badge, till exempel Skog i dag), annars Relief i dag
    if (badge) { const top = now.at(-1)?.row; badge.textContent = top ? (top.badge ? t(top.badge) : ui('regionView.groundBadge')) : ''; badge.hidden = !now.length; }
    if (now.length && !sourcesReady()) loadSources().then(render).catch(err => console.error(err));
    // Rutan blev högre eller lägre: platsen ramas in igen så att rutan inte täcker den, om man inte har flyttat kartan själv
    if (wasHidden !== line.hidden && flatMap.region && !flatMap.regionMoved) flatMap.fitRegion();
  }

  for (const e of list) e.layer.onActive = render;

  root.addEventListener('hg:region', ev => {
    const b = ev.detail?.id ? ev.detail.bounds : null;
    for (const e of list) e.layer.setPlace(b);
    render();
    if (b) app.refresh(); // skivan laddas och ritas in när den är klar (refreshSoon i lagret)
  });

  return { render };
}
