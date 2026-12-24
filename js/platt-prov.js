// Provläget platt (?prova=platt, #3817, beslut 2026-12-16): när man byter med Glob- eller Platt-knappen rullas klotet ut till
// kartan (eller ihop igen) på 0,8 sekunder. Sedan tar den vanliga ytan över; Platt vy och globen är oförändrade.
// Övergången ritas på en egen, tillfällig canvas ovanpå globen, med kopior av grundkartan och lagerbilden i halv storlek.
// Markörer och etiketter följer inte med (de döljs under rörelsen). Lugn rörelse och prefers-reduced-motion ger ett direkt byte.
// Egen matematik, ingen kod ur andra projekt (se docs/granskningar/2026-12-17-kartovergang-3817.md).
import { THREE } from './globe.js';

const MS = 800;
const IMG_W = 4096, IMG_H = 2048, UNIT = 2 * Math.PI / IMG_W; // en bildpunkt i världsmått (klotets radie är 1)
const DEG = Math.PI / 180;
const wrapPi = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const ease = t => t * t * (3 - 2 * t);

/** Hörnet (u, v) på klotet (t = 0) eller planet (t = 1), med mitten av bilden rakt mot kameran. */
export function point(u, v, t) {
  const lon = (u - 0.5) * 2 * Math.PI, lat = (v - 0.5) * Math.PI;
  return [(1 - t) * Math.cos(lat) * Math.sin(lon) + t * lon, (1 - t) * Math.sin(lat) + t * lat, (1 - t) * Math.cos(lat) * Math.cos(lon)];
}

const half = source => {
  const c = document.createElement('canvas');
  c.width = IMG_W / 2; c.height = IMG_H / 2;
  c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
  return c;
};

/** Kopplar övergången till ViewMode: knapparna går via animate(surface) i stället för att byta direkt. */
export function createPlattProv(app) {
  const { globe, flatMap, viewMode, state } = app;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.getElementById('app');
  let running = null; // avslutar den pågående övergången direkt

  /** Överlagret med klotet och kartan. Returnerar { draw(t), remove() }. */
  function scene(lon0) {
    const host = globe.canvas, rect = host.getBoundingClientRect(), W = host.clientWidth, H = host.clientHeight;
    const canvas = document.createElement('canvas');
    canvas.className = 'platt-prov-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = `position:fixed;pointer-events:none;left:${rect.left}px;top:${rect.top}px;width:${W}px;height:${H}px`;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    const camera = new THREE.PerspectiveCamera(globe.camera.fov, W / H, 0.01, 100);
    const geometry = new THREE.PlaneGeometry(1, 1, 128, 64); // bara för rutnätet av u och v: varje hörn får en ny plats nedan (ett klot har förskjutna u vid polerna)
    const uv = geometry.attributes.uv, sphere = [], plane = [];
    for (let i = 0; i < uv.count; i++) { sphere.push(...point(uv.getX(i), uv.getY(i), 0)); plane.push(...point(uv.getX(i), uv.getY(i), 1)); }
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
    host.after(canvas);
    const view = globe.camera.view?.enabled ? globe.camera.view : null;
    const tilt = globe.group.rotation.x, distance = globe.camera.position.z, k = 2 * Math.tan(camera.fov * DEG / 2);
    return {
      draw(t) {
        // Slutläget: samma skala, mitt och plats på skärmen som Platt vy
        const box = flatMap.box.getBoundingClientRect();
        const flatDistance = H * UNIT / (flatMap.scale * k);
        world.rotation.x = tilt * (1 - t);
        world.scale.x = 1 + (flatMap.kx - 1) * t;
        world.children.forEach(mesh => { mesh.morphTargetInfluences[0] = t; });
        camera.position.set(0, t * (IMG_H / 2 - flatMap.cy) * UNIT, distance + (flatDistance - distance) * t);
        const offX = (view?.offsetX ?? 0) * (1 - t) + (W / 2 - (box.left + box.width / 2 - rect.left)) * t;
        const offY = (view?.offsetY ?? 0) * (1 - t) + (H / 2 - (box.top + box.height / 2 - rect.top)) * t;
        camera.setViewOffset(W, H, offX, offY, W, H);
        camera.updateProjectionMatrix();
        renderer.render(s, camera);
      },
      remove() { canvas.remove(); made.forEach(x => x.dispose()); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }

  function animate(surface) {
    running?.();
    const open = surface === 'flat';
    if (open === !flatMap.hidden) { viewMode.setSurface(surface); return; }
    // Regionvyn, jämförelsen och Lugn rörelse: det vanliga, direkta bytet
    if (reduce.matches || state.calm || globe.region || flatMap._region || globe.compareCanvas) { viewMode.setSurface(surface); return; }
    let view = null, frame = 0;
    try {
      let lon0;
      if (open) {
        lon0 = wrapPi(Math.PI / 2 - globe.group.rotation.y - Math.PI) / DEG; // längdgraden mitt på klotet
        viewMode.setSurface('flat');
        flatMap.cx = (lon0 + 180) / 360 * IMG_W;
        flatMap.draw();
      } else {
        lon0 = flatMap.cx / IMG_W * 360 - 180;
        globe.group.rotation.y = wrapPi(Math.PI / 2 - (lon0 + 180) * DEG);
        globe.invalidate();
      }
      view = scene(lon0);
    } catch (err) {
      console.warn('Övergången kunde inte ritas (?prova=platt)', err);
      view?.remove();
      viewMode.setSurface(surface);
      return;
    }
    root.classList.add('platt-prov-moving');
    flatMap.root.inert = true;
    const begin = performance.now();
    const finish = () => {
      cancelAnimationFrame(frame);
      running = null;
      view.remove();
      root.classList.remove('platt-prov-moving');
      flatMap.root.inert = false;
      viewMode.setSurface(surface);
    };
    running = finish;
    const tick = now => {
      const p = Math.min(1, (now - begin) / MS);
      view.draw(open ? ease(p) : 1 - ease(p));
      if (p === 1) finish();
      else frame = requestAnimationFrame(tick);
    };
    tick(begin);
  }

  viewMode.animate = animate;
  return { animate };
}
