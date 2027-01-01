// Mjuk övergång (#3817, beslut 2026-12-16 och 2026-12-24, standard sedan 2027-01-01): när man byter med Glob- eller Platt-knappen rullas klotet ut
// till kartan (eller ihop igen) på 0,8 sekunder. Sedan tar den vanliga ytan över; Platt vy och globen ritar som förut.
// Övergången ligger i en egen, tillfällig ruta ovanpå globen med tre delar:
//   ytan        – en WebGL-canvas med kopior av grundkartan och lagerbilden i halv storlek
//   markörerna  – en 2D-canvas med Samtidigt-kortets bågar och medaljerna
//   etiketterna – kopior av klungornas och etiketternas knappar (bara att se på)
// Alla tre räknas med samma formel (platt-projektion.js). Det som finns i båda vyerna flyttar sig, resten tonas in eller ut.
// Ett tryck under rörelsen avslutar den direkt: en händelse väljs, en klunga öppnas och allt annat går vidare till ytan som tar över.
// Lugn rörelse, prefers-reduced-motion, uppspelning, regionvyn och jämförelsen ger ett direkt byte; ett nytt år avslutar rörelsen.
import { THREE } from './globe.js';
import { RAD, point, project, focal, arcPoints, arcPoint, ease, mix, ramp, wrapDeg } from './platt-projektion.js';

const MS = 800;
const IMG_W = 4096, IMG_H = 2048, UNIT = 2 * Math.PI / IMG_W; // en bildpunkt i världsmått (klotets radie är 1)
const TOUCH = 22; // minsta träffradie för finger, som i Platt vy

const half = source => {
  const c = document.createElement('canvas');
  c.width = IMG_W / 2; c.height = IMG_H / 2;
  c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
  return c;
};

/** Platsen ur en knapps transform: translate(Xpx, Ypx) … */
const placed = el => { const m = /translate\((-?[\d.e+-]+)px, (-?[\d.e+-]+)px\)/.exec(el.style.transform); return m && { x: +m[1], y: +m[2] }; };

/** Knapparna som syns i ett etikettlager: { key, el, x, y, events }. */
const buttons = layer => [...layer.children].filter(el => !el.hidden && (el._members || el._event)).map(el => {
  const at = placed(el);
  return at && { key: el._members ? `k:${el._key}` : `e:${el._event.id}`, el, ...at, events: el._members ? el._members.map(m => m.e) : [el._event] };
}).filter(Boolean);

/** Kopplar övergången till ViewMode: knapparna går via animate(surface) i stället för att byta direkt. */
export function createPlattProv(app) {
  const { globe, flatMap, viewMode, state } = app;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.getElementById('app'), globeLabels = document.getElementById('labels');
  let run = null; // den pågående övergången

  /** Det som syns på klotet just nu: medaljerna (alla sorters), klungorna och etiketterna, efter en färsk bildruta. */
  function globeItems() {
    globe.invalidate();
    globe._tick(performance.now());
    const marks = [];
    for (const s of globe.markerGroup.children) {
      if (!s.isSprite || !s.visible || !s.material.map?.image) continue;
      const { x, y, z } = s.position, r = Math.hypot(x, y, z);
      marks.push({ key: s.userData.event?.id ?? s.uuid, event: s.userData.event ?? null, lat: Math.asin(y / r) / RAD, lon: Math.atan2(z, -x) / RAD - 180, lift: r - 1,
        image: s.material.map.image, scale: s.scale.x, opacity: s.material.opacity });
    }
    return { marks, buttons: buttons(globeLabels) };
  }

  /** Det som syns i Platt vy just nu, efter en färsk ritning. */
  function flatItems() {
    cancelAnimationFrame(flatMap._raf); flatMap._raf = 0;
    flatMap._render();
    return { marks: flatMap._hits, buttons: buttons(flatMap.labels) };
  }

  /** Rutan med ytan, markörerna och etiketterna. Returnerar { draw(t), hit(x, y, touch), el, remove() }. */
  function scene(lon0, from) {
    const to = flatItems(); // före måtten: ritningen kan ändra knapparna
    const host = globe.canvas, rect = host.getBoundingClientRect(), W = host.clientWidth, H = host.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2), css = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
    const el = document.createElement('div');
    el.className = 'platt-prov';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `left:${rect.left}px;top:${rect.top}px;width:${W}px;height:${H}px`;
    const canvas = document.createElement('canvas'), over = document.createElement('canvas'), labels = document.createElement('div');
    canvas.className = 'platt-prov-canvas'; canvas.style.cssText = css;
    over.className = 'platt-prov-over'; over.style.cssText = css;
    over.width = Math.round(W * dpr); over.height = Math.round(H * dpr);
    labels.className = 'platt-prov-labels'; labels.inert = true; // kopiorna är bara till för ögat: inga klick, ingen tabbordning
    el.append(canvas, over, labels);
    const ctx = over.getContext('2d');
    ctx.imageSmoothingQuality = 'high'; // som i Platt vy: medaljerna förminskas från 128 px

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    const camera = new THREE.PerspectiveCamera(globe.camera.fov, W / H, 0.01, 100);
    const geometry = new THREE.PlaneGeometry(1, 1, 128, 64); // bara för rutnätet av u och v: varje hörn får en ny plats nedan (ett klot har förskjutna u vid polerna)
    const uv = geometry.attributes.uv, sphere = [], plane = [];
    for (let i = 0; i < uv.count; i++) {
      const lon = (uv.getX(i) - 0.5) * 2 * Math.PI, lat = (uv.getY(i) - 0.5) * Math.PI;
      sphere.push(...point(lon, lat, 0)); plane.push(...point(lon, lat, 1));
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(sphere, 3));
    geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(plane, 3)];
    const made = [geometry];
    const world = new THREE.Group();
    [globe.baseCanvas, globe.overlayCanvas].forEach((source, i) => {
      const texture = new THREE.CanvasTexture(half(source));
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.offset.x = lon0 / 360; // bilden vrids så att lon0 hamnar mitt fram: klotet rullas ut kring det man ser
      const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, transparent: i > 0, depthWrite: i === 0 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false; mesh.renderOrder = i;
      world.add(mesh);
      made.push(texture, material);
    });
    const s = new THREE.Scene();
    s.add(world);
    host.after(el);

    // Kameran i läget t: klotets kamera vid 0, Platt vys skala, mitt och plats på skärmen vid 1. Samma tal till three.js och till project()
    const offset = globe.camera.view?.enabled ? globe.camera.view : null;
    const tilt = globe.group.rotation.x, { y: camY, z: camZ } = globe.camera.position, fov = camera.fov;
    const box = flatMap.box.getBoundingClientRect();
    const flat = { camY: (IMG_H / 2 - flatMap.cy) * UNIT, camZ: focal({ h: H, fov }) * UNIT / flatMap.scale, kx: flatMap.kx,
      offX: W / 2 - (box.left + box.width / 2 - rect.left), offY: H / 2 - (box.top + box.height / 2 - rect.top) };
    const viewAt = t => ({ w: W, h: H, fov, tilt: tilt * (1 - t), camY: mix(camY, flat.camY, t), camZ: mix(camZ, flat.camZ, t), kx: mix(1, flat.kx, t),
      offX: mix(offset?.offsetX ?? 0, flat.offX, t), offY: mix(offset?.offsetY ?? 0, flat.offY, t) });
    const V0 = viewAt(0), V1 = viewAt(1), dx = box.left - rect.left, dy = box.top - rect.top;
    const spot = (lon, lat, t, view, lift = 0.012) => project(wrapDeg(lon - lon0) * RAD, lat * RAD, t, view, lift);

    // Medaljerna: g är läget på klotet, f läget i Platt vy
    const marks = new Map();
    for (const m of from.marks) {
      const p = spot(m.lon, m.lat, 0, V0, m.lift);
      marks.set(m.key, { event: m.event, lon: m.lon, lat: m.lat, lift: m.lift, g: { image: m.image, px: m.scale * focal(V0) / p.depth, opacity: m.opacity }, f: null });
    }
    for (const h of to.marks) {
      const m = marks.get(h.id) ?? { event: h.event, lon: h.event._lon, lat: h.event._lat, lift: 0.012, g: null };
      m.f = { image: h.image, px: h.r * 2, opacity: h.opacity };
      marks.set(h.id, m);
    }
    const hits = to.marks.map(h => marks.get(h.id)).reverse(); // Platt vys ritordning: de viktigaste sist, alltså överst
    const order = [...marks.values()].sort((a, b) => hits.indexOf(a) - hits.indexOf(b));

    // Klungorna och etiketterna: hur långt knappen sitter från sina händelsers plats, i de båda vyerna
    const anchor = (events, t, view) => {
      const ps = events.map(e => spot(e._lon, e._lat, t, view)), n = ps.length;
      return { x: ps.reduce((a, p) => a + p.x, 0) / n, y: ps.reduce((a, p) => a + p.y, 0) / n, facing: Math.min(...ps.map(p => p.facing)) };
    };
    const tags = new Map();
    const addTags = (list, side, view, ox, oy) => {
      for (const b of list) {
        const a = anchor(b.events, side === 'g' ? 0 : 1, view);
        let tag = tags.get(b.key);
        if (!tag) {
          const copy = b.el.cloneNode(true);
          copy.classList.remove('glabel-hover');
          copy.style.transition = 'none'; copy.style.opacity = '0';
          labels.append(copy);
          tags.set(b.key, tag = { el: copy, events: b.events, below: b.key[0] === 'k', g: null, f: null });
        }
        tag[side] = { x: b.x + ox - a.x, y: b.y + oy - a.y };
      }
    };
    addTags(from.buttons, 'g', V0, 0, 0);
    addTags(to.buttons, 'f', V1, dx, dy);
    for (const tag of tags.values()) { tag.w = tag.el.offsetWidth; tag.h = tag.el.offsetHeight; }

    // Bågarna: mitten lyfts lika högt som i Platt vy (flatmap.js, _renderArcs)
    const arcs = flatMap._arcs.map(([a, b, dashed]) => {
      const len = Math.hypot(wrapDeg(b[1] - a[1]) / 360 * IMG_W * flatMap.sx, (a[0] - b[0]) / 180 * IMG_H * flatMap.scale);
      return { points: arcPoints(a, b, lon0, Math.min(140, len * 0.22) / flatMap.scale * UNIT), dashed };
    });

    /** Hur starkt något syns: det som bara finns i ena vyn tonas bort eller fram, det som finns i båda står kvar. */
    const weight = (it, t) => (it.g && it.f ? 1 : it.g ? 1 - ramp(t, 0.3, 0.65) : ramp(t, 0.35, 0.7));

    function drawArcs(t, view) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const { points, dashed } of arcs) {
        const path = new Path2D();
        for (const turn of [-1, 0, 1]) { // vid datumlinjen fortsätter bågen från kartans andra kant
          let open = false;
          points.forEach((p, i) => {
            const at = arcPoint(p, t, view, turn), on = at.seen && !(dashed && i % 8 > 5);
            if (on) { if (open) path.lineTo(at.x, at.y); else path.moveTo(at.x, at.y); }
            open = on;
          });
        }
        for (const [width, style] of [[4, 'rgba(11,18,25,0.55)'], [1.6, 'rgba(236,223,194,0.9)']]) { ctx.lineWidth = width; ctx.strokeStyle = style; ctx.stroke(path); }
      }
    }

    function drawMarks(t, view) {
      for (const m of order) {
        const p = spot(m.lon, m.lat, t, view, m.lift), { g, f } = m;
        const show = weight(m, t) * ramp(p.facing, 0, 0.08); // på baksidan tills ytan har vänt sig utåt
        m.at = { x: p.x, y: p.y, r: 0, show };
        if (show < 0.01) continue;
        const px = g && f ? mix(g.px, f.px, t) : (g ?? f).px;
        m.at.r = px / 2;
        const put = (image, a) => { if (a > 0.01) { ctx.globalAlpha = a; ctx.drawImage(image, p.x - px / 2, p.y - px / 2, px, px); } };
        const opacity = show * (g && f ? mix(g.opacity, f.opacity, t) : (g ?? f).opacity);
        if (g && f && g.image !== f.image) { put(g.image, opacity * (1 - ramp(t, 0.6, 1))); put(f.image, opacity * ramp(t, 0.3, 0.7)); } // liten och hel medalj
        else put((f ?? g).image, opacity);
      }
      ctx.globalAlpha = 1;
    }

    function drawTags(t, view) {
      for (const tag of tags.values()) {
        const a = anchor(tag.events, t, view), { g, f } = tag;
        const ox = g && f ? mix(g.x, f.x, t) : (g ?? f).x, oy = g && f ? mix(g.y, f.y, t) : (g ?? f).y;
        const show = weight(tag, t) * ramp(a.facing, 0, 0.08);
        tag.at = { x: a.x + ox, y: a.y + oy, show };
        tag.el.style.opacity = show.toFixed(3);
        tag.el.style.transform = `translate(${tag.at.x.toFixed(1)}px, ${tag.at.y.toFixed(1)}px) translate(-50%, ${tag.below ? -50 : -100}%)`;
      }
    }

    return {
      el, now: 0,
      draw(t) {
        this.now = t;
        const v = viewAt(t);
        world.rotation.x = v.tilt;
        world.scale.x = v.kx;
        world.children.forEach(mesh => { mesh.morphTargetInfluences[0] = t; });
        camera.position.set(0, v.camY, v.camZ);
        camera.setViewOffset(W, H, v.offX, v.offY, W, H);
        renderer.render(s, camera);
        // Platt vy täcker bara ytan mellan knapparna och tidslinjen: rutan smalnar av till den mot slutet
        const c = t ** 3;
        el.style.clipPath = `inset(${dy * c}px ${(rect.width - dx - box.width) * c}px ${(rect.height - dy - box.height) * c}px ${dx * c}px)`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        drawArcs(t, v);
        drawMarks(t, v);
        drawTags(t, v);
      },
      /** Händelsen under punkten (skärmkoordinater) där den syns just nu: { event }, { cluster: [händelser] } eller null. */
      hit(cx, cy, touch) {
        const x = cx - rect.left, y = cy - rect.top;
        for (const tag of [...tags.values()].reverse()) {
          if (tag.at.show < 0.5) continue;
          const top = tag.at.y - tag.h * (tag.below ? 0.5 : 1);
          if (Math.abs(x - tag.at.x) <= tag.w / 2 && y >= top && y <= top + tag.h) return tag.below ? { cluster: tag.events } : { event: tag.events[0] };
        }
        let best = null, bestD = Infinity;
        for (const m of order) {
          if (!m.event || m.at.show < 0.5) continue;
          const d = Math.hypot(m.at.x - x, m.at.y - y);
          if (d <= (touch ? Math.max(TOUCH, m.at.r + 8) : m.at.r) && d < bestD) { best = m; bestD = d; }
        }
        return best && { event: best.event };
      },
      remove() { el.remove(); made.forEach(x => x.dispose()); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }

  const size = () => `${globe.canvas.clientWidth}x${globe.canvas.clientHeight}`;
  // Under uppspelning byts vyn direkt: markörerna i övergången hör till ett enda år
  const blocked = () => app.timeline.playing || reduce.matches || state.calm || globe.region || flatMap._region || globe.compareCanvas;

  /** Avslutar övergången direkt. set = falskt när något annat redan har bytt yta (en tur, en länk): då rörs inte valet. */
  function finish(set = true) {
    const r = run;
    if (!r) return;
    run = null;
    cancelAnimationFrame(r.frame);
    r.view.remove();
    root.classList.remove('platt-prov-moving');
    flatMap.root.inert = false;
    viewMode.pending = null;
    globe.setPaused(false);
    if (set) viewMode.setSurface(r.surface);
    else viewMode.sync();
  }

  /** Webbläsaren skickar ett klick när fingret släpps, på det som då ligger under det. Trycket är redan omhändertaget, så det klicket stoppas. */
  function swallowClick() {
    let timer = 0;
    const stop = e => { if (e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); off(); } };
    const up = () => { timer ||= setTimeout(off, 400); };
    const off = () => { clearTimeout(timer); removeEventListener('click', stop, true); for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, up, true); };
    addEventListener('click', stop, true);
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up, true);
  }

  /** Öppnar klungan på ytan som har tagit över: den som delar flest händelser med den man tryckte på. */
  function openCluster(events, flat) {
    if (!flat) { globe.invalidate(); globe._tick(performance.now()); }
    const shared = b => b.events.filter(e => events.includes(e)).length;
    const best = buttons(flat ? flatMap.labels : globeLabels).filter(b => b.el._members && shared(b)).sort((a, b) => shared(b) - shared(a))[0];
    best?.el.click(); // har klungan delats upp i den nya vyn syns händelserna redan
  }

  /** Musen, fingret eller hjulet under rörelsen: en händelse väljs, en klunga öppnas, och allt annat går till ytan som tar över. */
  function handOver(e) {
    e.preventDefault();
    const wheel = e.type === 'wheel', hit = wheel ? null : run.view.hit(e.clientX, e.clientY, e.pointerType !== 'mouse');
    const flat = run.surface === 'flat';
    if (!wheel) swallowClick();
    finish();
    if (hit?.event) app.select(hit.event.id);
    else if (hit) openCluster(hit.cluster, flat);
    else (flat ? flatMap.canvas : globe.canvas).dispatchEvent(new e.constructor(e.type, e)); // fingret kan fortsätta att dra: ytan fångar samma pekare
  }

  function tick(now) {
    const r = run;
    // Något annat har bytt vy under tiden: släpp övergången
    if (flatMap.hidden || globe.region || flatMap._region || globe.compareCanvas) { finish(false); return; }
    if (blocked() || state.year !== r.year || size() !== r.size) { finish(); return; } // Lugn rörelse, ett nytt år eller en ny storlek på fönstret
    // Klockan går från den andra bildrutan, så att den första (som laddar upp bilderna) inte äter av rörelsen
    if (r.last !== null) r.p = Math.min(1, Math.max(0, r.p + (r.surface === 'flat' ? 1 : -1) * Math.max(0, now - r.last) / MS));
    r.last = now;
    r.view.draw(ease(r.p));
    if (r.p === (r.surface === 'flat' ? 1 : 0)) finish();
    else r.frame = requestAnimationFrame(tick);
  }

  function animate(surface) {
    if (run) { // nytt tryck under rörelsen: vänd där den är
      run.surface = viewMode.pending = surface;
      viewMode.sync();
      return;
    }
    const open = surface === 'flat';
    if (open === !flatMap.hidden || blocked()) { viewMode.setSurface(surface); return; }
    let view = null;
    try {
      let lon0, from;
      if (open) {
        from = globeItems();
        lon0 = wrapDeg(90 - globe.group.rotation.y / RAD - 180); // längdgraden mitt på klotet
        viewMode.setSurface('flat');
        flatMap.cx = (lon0 + 180) / 360 * IMG_W;
      } else {
        lon0 = flatMap.cx / IMG_W * 360 - 180;
        // Klotet står still på kartans mitt tills det tar över
        Object.assign(globe, { autoRotate: false, _fly: null, _vel: { x: 0, y: 0 } });
        globe.group.rotation.y = wrapDeg(90 - (lon0 + 180)) * RAD;
        from = globeItems();
      }
      view = scene(lon0, from);
      view.draw(open ? 0 : 1);
    } catch (err) {
      console.warn('Övergången kunde inte ritas', err);
      view?.remove();
      document.querySelector('.platt-prov')?.remove();
      viewMode.setSurface(surface);
      return;
    }
    root.classList.add('platt-prov-moving');
    flatMap.root.inert = true;
    globe.setPaused(true); // klotet under ritas inte i onödan
    run = { surface, view, p: open ? 0 : 1, last: null, frame: 0, year: state.year, size: size() };
    viewMode.pending = surface; // knapparna visar målet direkt
    viewMode.sync();
    view.el.addEventListener('pointerdown', handOver);
    view.el.addEventListener('wheel', handOver, { passive: false });
    run.frame = requestAnimationFrame(tick);
  }

  viewMode.animate = animate;
  root.dataset.overgang = ''; // knapparna byter nu med en övergång (webbläsarprovet väntar på det)
  return { animate };
}
