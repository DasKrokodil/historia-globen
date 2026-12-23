// Provläget Tryck var som helst (#4495, ?prova=tryck): ett tryck (inte ett drag) på klotet eller kartan där inget annat träffas ger en
// liten bubbla med de närmaste händelserna i plats och tid; ett tryck på en av dem öppnar faktarutan. Utan träff står det att vår data
// inte har något här just nu, aldrig att inget hände. Bara befintliga händelser. Utan provläget hämtas inte ens modulen.
import { t, formatEventTime, formatYear, isVisibleReview, isPerson } from './model.js';
import { ui } from './i18n.js';
import { distanceKm } from './place-search.js';

export const MAX_TRAFFAR = 3;
const RADIE_KM = 1500, MINSTA_RADIE_KM = 300; // delas med förstoringen, så att ett inzoomat tryck blir noggrannare
const MINSTA_FONSTER = 50;                    // år åt varje håll, minst
const TOUCH_WAIT_MS = 320;                    // ett tryck med finger kan vara första halvan av ett dubbeltryck som zoomar

/** De närmaste händelserna inom radien och tidsfönstret, ordnade efter avstånd och tidsavstånd tillsammans. */
export function narmaste(events, { lat, lon, year, fonster, radie }, max = MAX_TRAFFAR) {
  const ut = [];
  for (const e of events) {
    if (!Number.isFinite(e._lat) || !Number.isFinite(e._lon)) continue;
    const gap = Math.max(0, e.start - year, year - (e.end ?? e.start));
    if (gap > fonster) continue;
    const km = distanceKm(lat, lon, e._lat, e._lon);
    if (km > radie) continue;
    ut.push({ event: e, km, gap, poang: km / radie + gap / fonster });
  }
  return ut.sort((a, b) => a.poang - b.poang).slice(0, max);
}

export function createTryck(app) {
  const { $, data, globe, timeline, panel } = app;
  const ruta = document.createElement('div');
  ruta.id = 'prova-tryck';
  ruta.className = 'prova-tryck';
  ruta.setAttribute('role', 'dialog');
  ruta.setAttribute('aria-labelledby', 'prova-tryck-rubrik');
  ruta.hidden = true;
  $('app').append(ruta);
  let vantar = 0, ar = null;

  const stang = () => { clearTimeout(vantar); ruta.hidden = true; ar = null; };
  app.surfaces.register('prova-tryck', 'meny', stang, { isOpen: () => !ruta.hidden, central: true });
  globe.canvas.addEventListener('pointerdown', stang); // ett drag eller ett nytt tryck stänger den förra bubblan
  $('flat-view').addEventListener('pointerdown', stang);
  addEventListener('resize', stang);
  timeline.addEventListener?.('change', () => { if (ar !== null && timeline.year !== ar) stang(); });

  function visa(ll, x, y, fokus) {
    ar = timeline.year;
    const year = Math.floor(ar);
    const synliga = data.events.filter(e => isVisibleReview(e.review) && !isPerson(e) && panel.filters.has(e.category));
    const traffar = narmaste(synliga, {
      lat: ll.lat, lon: ll.lon, year,
      fonster: Math.max(MINSTA_FONSTER, timeline.windowYears(year)),
      radie: Math.max(MINSTA_RADIE_KM, RADIE_KM / Math.max(1, globe.magnification())),
    });
    const rubrik = document.createElement('h2');
    rubrik.id = 'prova-tryck-rubrik';
    rubrik.textContent = ui(traffar.length ? 'prova.tryck.title' : 'prova.tryck.none', { year: formatYear(year) });
    const kryss = document.createElement('button');
    kryss.type = 'button';
    kryss.className = 'prova-tryck-stang';
    kryss.textContent = '×';
    kryss.setAttribute('aria-label', ui('prova.tryck.close'));
    kryss.addEventListener('click', () => { stang(); globe.canvas.focus({ preventScroll: true }); });
    const lista = document.createElement('ul');
    for (const { event, km } of traffar) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.event = event.id;
      const namn = document.createElement('span');
      namn.textContent = t(event.title);
      const meta = document.createElement('small');
      meta.textContent = `${formatEventTime(event)} · ${ui('prova.tryck.distance', { km: Math.round(km / 10) * 10 })}`;
      b.append(namn, meta);
      b.addEventListener('click', () => { stang(); app.select(event.id); });
      li.append(b);
      lista.append(li);
    }
    ruta.replaceChildren(kryss, rubrik, lista);
    ruta.hidden = false;
    // Vid trycket, men alltid inne i fönstret
    const { width, height } = ruta.getBoundingClientRect();
    ruta.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, x - width / 2))}px`;
    ruta.style.top = `${Math.max(8, Math.min(innerHeight - height - 8, y + 16 + height > innerHeight ? y - height - 16 : y + 16))}px`;
    if (fokus) (lista.querySelector('button') ?? kryss).focus({ preventScroll: true });
  }

  const forra = globe.onDoubleTap;
  globe.onDoubleTap = () => { forra?.(); stang(); };
  // Enter på klotet är tangentbordets tryck: samma bubbla för mitten av vyn
  globe.onActivate = () => {
    const r = globe.canvas.getBoundingClientRect(), v = globe.view;
    visa({ lat: v.lat, lon: v.lon }, r.left + r.width / 2, r.top + r.height / 2, true);
  };
  /** Ett tryck som inte träffade något annat. ll saknas utanför klotet. */
  app.tryck = (ll, x, y, pointerType) => {
    stang();
    if (!ll) return;
    if (pointerType === 'touch' || pointerType === 'pen') vantar = setTimeout(() => visa(ll, x, y), TOUCH_WAIT_MS);
    else visa(ll, x, y);
  };
}
