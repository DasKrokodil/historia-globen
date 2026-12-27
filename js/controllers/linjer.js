// Linjer på kartan (#3463, del av #3460): vilken linje som är vald, linjens namn vid dess mitt, "Visa linjen på kartan" från
// händelsens kort och kameran mot linjens mitt i smal skärm. Klick- och hovringsträffen räknas i skärmpixlar (inte i grader), så att
// ett finger eller en mus träffar den närmaste linjen på samma sätt vid alla zoomnivåer.
//
// Vald linje = den vars klickruta är öppen (RoutePop), annars linjen under musen, annars resan i Fokus. Namnet står som en liten
// etikett ovanför linjens mitt, på globen och i Platt vy; den är bara en visning (aria-hidden), klickrutan har namnet för skärmläsare.
import { CAT, t, loadRoutes } from '../model.js';
import { latLonToVec3 } from '../globe.js';

const RAD = Math.PI / 180;
const MOUSE_PX = 10;  // linjen träffas så här nära (skärmpixlar) med mus
const TOUCH_PX = 14;  // och med finger (en bit större, men inte så stor att ytor intill tas)
const MIN_DEG = 0.25, MAX_DEG = 5; // gränser för träffytan i grader: inzoomat ska den inte bli noll, utzoomat inte ta halva kartan
const FACING = 0.05;  // på globen visas namnet bara på framsidan

export function createRouteView(app) {
  const { $, state, registry, globe, flatMap, routePop, timeline, panel, narrow, layers } = app;
  const routes = registry.get('routes'), events = registry.get('events');

  // ---------- träffen ----------

  /** Träffytan i grader vid ett tryck med mus eller finger: skärmpixlarna räknade om med kartans förstoring just nu. */
  function tol(pointerType) {
    const px = !pointerType || pointerType === 'mouse' ? MOUSE_PX : TOUCH_PX;
    const deg = flatMap.hidden ? px / (globe.pxPerR() * RAD) : px * flatMap.degPerPx().lat;
    return Math.min(MAX_DEG, Math.max(MIN_DEG, deg));
  }
  const hitAt = (ll, pointerType) => ll && routes.enabled && routes.active.length ? routes.hitTest(ll.lon, ll.lat, tol(pointerType)) : null;

  // ---------- vald linje och namnet ----------

  let selected = null, hovered = null, returnFocus = null;
  const midOf = route => routes.midOf(route); // { at: [lon, lat], leg }: mitten på det som ritas (lagret räknar om den när året ändras)
  const labelRoute = () => selected ?? hovered ?? (state.focus?.type === 'route' ? state.focusRoute : null);

  const makeLabel = parent => {
    const el = document.createElement('span');
    el.className = 'route-label'; el.hidden = true; el.setAttribute('aria-hidden', 'true');
    parent.append(el);
    return el;
  };
  const globeLabel = makeLabel($('labels')), flatLabel = makeLabel($('flat-labels'));

  /** Sätter namnet vid linjens mitt: i den vy som syns, och gömt när linjen inte ritas eller mitten ligger på globens baksida. */
  function place() {
    const route = labelRoute(), flat = !flatMap.hidden;
    const el = flat ? flatLabel : globeLabel, other = flat ? globeLabel : flatLabel;
    other.hidden = true;
    const mid = route && routes.enabled && routes.isActive(route) ? midOf(route) : null;
    if (!mid) { el.hidden = true; return; }
    const [lon, lat] = mid.at;
    let x, y, W, H;
    if (flat) {
      ({ x, y } = flatMap.screenOf(lat, lon));
      W = flatMap.w; H = flatMap.h;
    } else {
      const p = globe.project(latLonToVec3(lat, lon));
      if (p.facing <= FACING) { el.hidden = true; return; }
      ({ x, y } = p);
      W = globe.canvas.clientWidth; H = globe.canvas.clientHeight;
    }
    if (x < 0 || x > W || y < 0 || y > H) { el.hidden = true; return; } // mitten är utanför bilden: namnet ska inte stå vid fel plats

    const key = `${route.id}:${CAT[route.category]?.color}:${t(route.title)}`;
    const wasHidden = el.hidden;
    el.hidden = false;
    if (el._key !== key || wasHidden) {
      if (el._key !== key) {
        el._key = key;
        el.replaceChildren();
        const dot = document.createElement('span');
        dot.className = 'dot'; dot.style.background = CAT[route.category]?.color ?? '';
        el.append(dot, document.createTextNode(t(route.title)));
      }
      el._w = el.offsetWidth; el._h = el.offsetHeight; // mäts när texten byts eller etiketten visas, inte i varje bildruta
    }
    // Ovanför punkten, och inom bilden
    const w = el._w, h = el._h;
    const left = Math.min(Math.max(x, w / 2 + 4), Math.max(w / 2 + 4, W - w / 2 - 4));
    const top = Math.min(Math.max(y - 10, h + 4), Math.max(h + 4, H - 4));
    el.style.transform = `translate(${left}px, ${top}px) translate(-50%, -100%)`;
  }

  /** Ritar om namnet vid nästa bildruta på globen och i Platt vy (kameran står ofta still, så globen måste be om en bildruta). */
  function update() {
    place();
    globe.invalidate();
    if (!flatMap.hidden) flatMap.draw();
  }
  globe.onFrame(place);
  flatMap.onRender = place;

  // ---------- hovring ----------

  const setHover = (route, canvas) => {
    canvas.classList.toggle('on-route', !!route);
    if (route === hovered) return;
    hovered = route;
    if (!selected) update();
  };
  {
    const canvas = $('globe-canvas');
    let raf = 0;
    canvas.addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      if (e.pointerType !== 'mouse' || e.buttons) { setHover(null, canvas); return; }
      raf = requestAnimationFrame(() => {
        const marker = globe.pick(e.clientX, e.clientY, events.sprites.filter(s => s.visible));
        setHover(marker ? null : hitAt(globe.pickLatLon(e.clientX, e.clientY), 'mouse')?.route ?? null, canvas);
      });
    });
    canvas.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); setHover(null, canvas); });
    flatMap.onRouteHover = ll => setHover(hitAt(ll, 'mouse')?.route ?? null, flatMap.canvas);
  }

  // ---------- kameran ----------

  /**
   * Hur mycket klotet lyfts i smal skärm medan klickrutan ligger längst ner: så att klotets mitt, dit kameran riktas, hamnar mitt emellan
   * knapparna överst och klickrutan. Null när ingen ruta ligger så (main.js frågar när faktarutans lyft räknas).
   */
  let docked = null;
  function liftPx() {
    if (!docked || routePop.pop.hidden || !flatMap.hidden || app.region?.globeOpen) return null;
    return Math.max(0, globe.centerY() - (docked.minTop + routePop.pop.getBoundingClientRect().top) / 2);
  }

  /** Kameran mot linjens mitt. I smal skärm lyfts klotet (liftPx), så att mitten ligger fritt ovanför klickrutan. */
  function aim(route) {
    const mid = midOf(route);
    if (!mid || app.region?.globeOpen || flatMap.region) return;
    const [lon, lat] = mid.at;
    if (flatMap.hidden) {
      const lift = liftPx();
      if (lift != null) globe.setViewLift(lift);
      globe.flyTo(lat, lon);
    } else {
      // Platt vy har inget lyft: kartans mitt läggs i stället så långt söder om linjens mitt att mitten hamnar mellan knapparna och klickrutan
      let centre = lat;
      if (docked) {
        const box = flatMap.canvas.getBoundingClientRect();
        const want = (docked.minTop + routePop.pop.getBoundingClientRect().top) / 2 - box.top;
        centre = Math.max(-85, Math.min(85, lat - (flatMap.h / 2 - want) * flatMap.degPerPx().lat));
      }
      flatMap.setView(centre, lon, flatMap.zoom);
      // Går mitten inte att lyfta (hela världen ryms i höjd) kortas kortet i stället så att det börjar under mitten
      if (docked) {
        const box = flatMap.canvas.getBoundingClientRect();
        routePop.fitBelow(box.top + flatMap.screenOf(lat, lon).y + 22);
      }
    }
  }

  /** Klickrutan öppnas eller stängs: namnet följer den, och i smal skärm riktas kameran mot linjens mitt (#3463, punkt 5). */
  routePop.onChange = info => {
    if (!info) {
      selected = null; docked = null;
      if (narrow.matches) app.relift?.(); // lyftet för klickrutan tas bort (eller faktarutans lyft återställs)
      update();
      // Stängdes rutan med Escape eller Stäng, och fokus då har förlorats, går det tillbaka till knappen som öppnade den
      const back = returnFocus; returnFocus = null;
      const a = document.activeElement;
      if (back?.isConnected && back.offsetParent && (!a || a === document.body || routePop.pop.contains(a))) back.focus({ preventScroll: true });
      return;
    }
    const first = selected !== info.route;
    selected = info.route;
    docked = info.docked ? info : null;
    if (narrow.matches && first) aim(info.route);
    update();
  };

  // ---------- öppna ----------

  /** Ett klick eller tryck på kartan: öppnar den närmaste linjen inom träffytan. Sant om en linje träffades. */
  function pick(ll, x, y, pointerType) {
    const hit = hitAt(ll, pointerType);
    if (!hit) return false;
    routePop.show(hit, x, y);
    return true;
  }

  /**
   * Knappen Visa linjen på kartan i händelsens kort: slår på linjelagret och linjens kategori om de är av, flyttar året till närmaste år
   * då linjen ritas, flyger till linjens mitt och öppnar linjens klickruta där. I smal skärm fälls faktarutan ihop så att kartan syns.
   */
  function showOnMap(route, button = null) {
    if (!route) return;
    returnFocus = button;
    timeline.pause();
    if (!layers.on.routes) { layers.set('routes', true); layers.onChange('routes', true); }
    if (!panel.filters.has(route.category)) $('filters').querySelector(`[data-cat="${route.category}"]`)?.click();
    app.refresh();
    if (!routes.isActive(route) && !timeline.locked && !timeline.focusLocked) {
      timeline.year = Math.min(Math.max(timeline.year, Math.floor(route.start)), Math.floor(route.end));
      app.refresh();
    }
    const mid = midOf(route);
    if (!mid || !routes.isActive(route)) return; // ett läge som inte visar linjer (till exempel en lektion eller regionvyn)
    if (narrow.matches) app.detailSheet?.set('closed');
    const hit = { route, leg: mid.leg };
    const [lon, lat] = mid.at;
    if (narrow.matches) { // kortet ligger längst ner och kameran riktas av routePop.onChange
      routePop.show(hit, 0, 0);
      routePop.pop.querySelector('[data-close]')?.focus({ preventScroll: true });
      return;
    }
    // Dator: kameran flyttas först, och klickrutan öppnas vid linjens mitt när den har kommit dit (om besökaren inte har rört kartan under tiden)
    const t0 = performance.now();
    aim(route);
    const open = () => {
      if (globe.lastUserInput > t0 || routePop.route === route) return;
      const at = flatMap.hidden ? globe.project(latLonToVec3(lat, lon)) : flatMap.screenOf(lat, lon);
      const box = (flatMap.hidden ? globe.canvas : flatMap.canvas).getBoundingClientRect();
      // Punkten och namnet över den hålls fria: kortet läggs under, över eller vid sidan
      const x = box.left + at.x, y = box.top + at.y;
      routePop.show(hit, x, y, { left: x - 130, right: x + 130, top: y - 44, bottom: y + 14 });
      routePop.pop.querySelector('[data-close]')?.focus({ preventScroll: true }); // tangentbordet fortsätter i rutan, Escape tar det tillbaka
    };
    if (flatMap.hidden) {
      const canvas = globe.canvas;
      let done = false, timer = 0;
      const finish = () => { if (done) return; done = true; clearTimeout(timer); canvas.removeEventListener('hg:globe-flight', onFlight); open(); };
      const onFlight = e => { if (e.detail?.phase === 'end') finish(); };
      canvas.addEventListener('hg:globe-flight', onFlight);
      timer = setTimeout(finish, 1800);
    } else requestAnimationFrame(open);
  }

  /**
   * Linjen som valts i sökningen (#3621): fokus går in i klickrutan, så att den som använder tangentbord eller skärmläsare får veta att den
   * har öppnats. Vid Escape går fokus till kartan (js/surfaces.js, opener).
   */
  function focusPop() {
    if (routePop.pop.hidden) return;
    routePop.pop.querySelector('[data-close]')?.focus({ preventScroll: true });
  }

  panel.routesFor = e => routes.routesFor(e.id);
  panel.onShowRoute = (route, button) => showOnMap(route, button);
  // Linjerna laddas efter starten: knappen i ett redan öppet kort fylls i när de har kommit
  loadRoutes().then(() => requestAnimationFrame(() => panel.fillRoutes())).catch(() => {});

  return { pick, tol, hitAt, showOnMap, focusPop, update, liftPx, get selected() { return selected; } };
}
