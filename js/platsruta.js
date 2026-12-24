// Platsrutan (#4767, beslut 2026-12-24, prov: ?prova=platsruta, på som standard i dev): ett tryck på kartan där en plats ligger öppnar inte platsen direkt.
// En liten ruta visar i stället riket som fanns där det valda året och platserna i dag, var och en med en knapp. Trycket ändrar aldrig år,
// zoom eller läge; det gör bara knappen. Enter på globen eller kartan ger samma ruta för mitten av vyn (controllers/places.js).
// När man lämnar en plats återställs dessutom år, kamera och vy (controllers/focus.js, platsFore). Utan provläget hämtas inte modulen.
import { t, formatYear } from './model.js';
import { ui } from './i18n.js';
import { placesHere } from './ui/places-here.js';

/** Högst så många riken i rutan. Fler än så ligger sällan på samma punkt. */
export const MAX_RIKEN = 3;

/** Ur main.js: rikenVid(ll, pointerType) ger rikena i punkten, eller null när rikena inte visas på kartan; visaRike(val) öppnar rikets faktaruta. */
export function createPlatsruta(app, { rikenVid, visaRike }) {
  const { $, globe, flatMap, timeline, state } = app;
  const ruta = document.createElement('div');
  ruta.id = 'platsruta';
  ruta.className = 'religion-pop empire-area-pop platsruta';
  ruta.setAttribute('role', 'dialog');
  ruta.setAttribute('aria-labelledby', 'platsruta-rubrik');
  ruta.hidden = true;
  $('empire-pop').after(ruta);

  const karta = () => (flatMap.hidden ? globe.canvas : flatMap.canvas);
  const stang = () => { ruta.hidden = true; };
  app.surfaces.watch('platsruta', ruta, 'popover', stang, { opener: karta });
  // Ett drag, ett nytt tryck, zoom eller ett annat år: rutan hör till punkten och året den öppnades för
  for (const c of [globe.canvas, flatMap.canvas]) for (const typ of ['pointerdown', 'wheel']) c.addEventListener(typ, stang, { passive: true });
  addEventListener('resize', stang);
  timeline.addEventListener('change', stang);
  app.store.subscribe(({ type }) => { if (type === 'focus' || type === 'mode' || type === 'range') stang(); });

  const el = (tag, className, text) => { const e = document.createElement(tag); if (className) e.className = className; if (text != null) e.textContent = text; return e; };
  function rad(text, farg, romb, gor) {
    const li = el('li'), b = el('button', 'empire-area-choice');
    b.type = 'button';
    if (farg) { const s = el('span', `swatch${romb ? ' swatch-rhombus' : ''}`); s.style.background = farg; b.append(s); }
    b.append(el('span', '', text));
    b.addEventListener('click', () => { stang(); gor(); });
    li.append(b);
    return li;
  }

  /** Rutan för punkten ll vid (x, y) i fönstret; utan x och y mitt på kartan (Enter). */
  app.visaPlatsruta = (ll, x = null, y = null, pointerType = 'mouse') => {
    const platser = placesHere(app.places.cards(), ll.lon, ll.lat);
    if (!platser.length) return false;
    const riken = rikenVid(ll, pointerType)?.slice(0, MAX_RIKEN) ?? null;
    const kryss = el('button', 'detail-close', '×');
    kryss.type = 'button';
    kryss.setAttribute('aria-label', ui('common.close'));
    kryss.addEventListener('click', () => { stang(); karta().focus({ preventScroll: true }); });
    const rubrik = el('h3', 'rp-head', formatYear(state.areaYear));
    rubrik.id = 'platsruta-rubrik';
    const da = el('ul', 'empire-area-choices');
    for (const r of riken ?? []) da.append(rad(ui('prova.platsruta.read', { name: r.label }), r.color, r.state, () => visaRike(r)));
    const idag = el('ul', 'empire-area-choices');
    for (const p of platser) idag.append(rad(ui('prova.platsruta.open', { place: t(p.name) }), null, false, () => app.places.follow(p)));
    // Är rikena avslagna i Lager säger rutan inget om dem, i stället för att påstå att det inte fanns något
    const forr = !riken ? [] : [riken.length ? da : el('p', 'rp-note', ui('prova.platsruta.noEmpire'))];
    ruta.replaceChildren(kryss, rubrik, ...forr, el('h3', 'rp-head platsruta-idag', ui('prova.platsruta.today')), idag);
    ruta.hidden = false;
    const host = ruta.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    const k = karta().getBoundingClientRect(), w = ruta.offsetWidth, h = ruta.offsetHeight;
    const px = x ?? k.left + k.width / 2, py = y ?? k.top + k.height / 2;
    ruta.style.left = `${Math.min(Math.max(8, px - host.left - w / 2), host.width - w - 8)}px`;
    ruta.style.top = `${Math.min(Math.max(8, py - host.top + 14), host.height - h - 8)}px`;
    ruta.querySelector('.empire-area-choice').focus({ preventScroll: true });
    return true;
  };
}
