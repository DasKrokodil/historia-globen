// Platsrutan (#4767, beslut 2026-12-24, prov: ?prova=platsruta, av som standard): ett tryck på kartan där en plats ligger öppnar inte platsen direkt.
// En liten ruta visar i stället riket som fanns där det valda året och platserna i dag, var och en med en knapp. Trycket ändrar aldrig år,
// zoom eller läge; det gör bara knappen. Enter på globen eller kartan ger samma ruta för mitten av vyn (controllers/places.js).
// När man lämnar en plats återställs dessutom år, kamera och vy (controllers/focus.js, platsFore). Utan provläget hämtas inte modulen.
import { t, formatYear, loadEmpireFacts } from './model.js';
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
  let oppnare = null; // knappen rutan öppnades från (raden Länder och landskap här, #5409); annars kartan
  // Låg fokus i rutan när den stängs går det till kartan, i stället för att tappas
  const stang = () => {
    const hade = ruta.contains(document.activeElement), var_ = !ruta.hidden;
    ruta.hidden = true;
    if (hade) (oppnare?.isConnected && oppnare.getClientRects().length ? oppnare : karta()).focus({ preventScroll: true });
    // Öppnades rutan från raden Länder och landskap här (#5409) och fokus hann gå till kartan eller kroppen: tillbaka till knappen, som rutan lovar
    else if (var_ && oppnare?.isConnected && oppnare.getClientRects().length && [document.body, globe.canvas, flatMap.canvas].includes(document.activeElement)) oppnare.focus({ preventScroll: true });
  };
  app.surfaces.watch('platsruta', ruta, 'popover', stang, {
    // En fast placerad knapp (raden Länder och landskap här) har ingen offsetParent, och ytorna vägrar då ge den fokus: ställ en stand-in som godkänns
    opener: () => (oppnare?.isConnected ? { isConnected: true, offsetParent: document.body, focus: o => oppnare.focus(o) } : karta()),
  });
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
  app.visaPlatsruta = (ll, x = null, y = null, pointerType = 'mouse', opener = null) => {
    oppnare = opener;
    const platser = placesHere(app.places.cards(), ll.lon, ll.lat);
    if (!platser.length) return false;
    const riken = rikenVid(ll, pointerType)?.slice(0, MAX_RIKEN) ?? null;
    const kryss = el('button', 'detail-close', '×');
    kryss.type = 'button';
    kryss.setAttribute('aria-label', ui('common.close'));
    kryss.addEventListener('click', stang);
    if (timeline.playing) timeline.pause(); // annars stänger nästa år rutan innan man hinner läsa
    // Rubriken "Här år 1700", med årtalet i årtalens typsnitt
    const rubrik = el('h3', 'rp-head'), [innan, efter] = ui('prova.platsruta.title', { year: '\n' }).split('\n');
    rubrik.append(innan, el('span', 'platsruta-ar', formatYear(state.areaYear)), efter);
    rubrik.id = 'platsruta-rubrik';
    const da = el('ul', 'empire-area-choices');
    for (const r of riken ?? []) da.append(rad(ui('prova.platsruta.read', { name: r.label }), r.color, r.state, async () => {
      // Kortet öppnades från kartan: dit går fokus när det stängs
      await loadEmpireFacts().catch(() => {}); // annars öppnas kortet först efter att öppnaren har glömts; felet hanteras av visaRike
      app.detailFocus?.pickFromMenu(true, karta().id);
      try { await visaRike(r); } finally { app.detailFocus?.pickFromMenu(false); }
    }));
    const idag = el('ul', 'empire-area-choices');
    for (const p of platser) idag.append(rad(ui('prova.platsruta.open', { place: t(p.name) }), null, false, () => app.places.follow(p)));
    // Är rikena avslagna i Lager säger rutan inget om dem, i stället för att påstå att det inte fanns något
    const forr = !riken ? [] : [riken.length ? da : el('p', 'rp-note', ui('prova.platsruta.noEmpire'))];
    ruta.replaceChildren(kryss, rubrik, ...forr, el('h3', 'rp-head platsruta-idag', ui('prova.platsruta.today')), idag);
    ruta.hidden = false;
    const host = ruta.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    // Botten är tidsradens ovankant: under den går knapparna inte att trycka på. Ryms rutan inte under punkten läggs den ovanför
    const botten = Math.min(host.height, (document.querySelector('.timebar')?.getBoundingClientRect().top ?? innerHeight) - host.top) - 8;
    // och toppen är knapparnas underkant (Händelser, Meny), som annars täcker krysset, till exempel i liggande telefon
    const topp = Math.max(0, (document.querySelector('.top-actions')?.getBoundingClientRect().bottom ?? 0) - host.top) + 8;
    ruta.style.maxHeight = `${Math.max(120, botten - topp)}px`;
    const k = karta().getBoundingClientRect(), w = ruta.offsetWidth, h = ruta.offsetHeight;
    const px = x ?? k.left + k.width / 2, py = y ?? k.top + k.height / 2;
    ruta.style.left = `${Math.min(Math.max(8, px - host.left - w / 2), host.width - w - 8)}px`;
    const under = py - host.top + 14, over = py - host.top - 14 - h;
    ruta.style.top = `${under + h <= botten ? Math.max(topp, under) : over >= topp ? over : Math.max(topp, botten - h)}px`;
    ruta.querySelector('.empire-area-choice').focus({ preventScroll: true });
    return true;
  };
}
