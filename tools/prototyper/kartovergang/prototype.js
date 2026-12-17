import { THREE, paintBase } from '../../../js/globe.js';
import { FlatMap } from '../../../js/ui/flatmap.js';
import { ViewMode } from '../../../js/ui/viewmode.js';
import { LANG, ui } from '../../../js/i18n.js';
import { point, flatCamera, ease } from './projection.mjs';

const $ = id => document.getElementById(id);
document.documentElement.lang = LANG;
for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = ui(el.dataset.i18n);
for (const el of document.querySelectorAll('[data-i18n-aria-label]')) el.setAttribute('aria-label', ui(el.dataset.i18nAriaLabel));
document.title = ui('mapPrototype.title');

async function start() {
  const response = await fetch(new URL('../../../data/land.json', import.meta.url));
  if (!response.ok) throw new Error(`land.json: ${response.status}`);
  const land = await response.json();
  const base = document.createElement('canvas');
  base.width = 4096; base.height = 2048;
  paintBase(base.getContext('2d'), base.width, base.height, land);

  const stage = $('stage'), canvas = $('sphere');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x101b25);
  const camera = new THREE.PerspectiveCamera(35, 1, .01, 100);
  const scene = new THREE.Scene();
  const geometry = new THREE.SphereGeometry(1, 128, 64);
  const uv = geometry.attributes.uv, sphere = [], plane = [];
  for (let i = 0; i < uv.count; i++) {
    sphere.push(...point(uv.getX(i), uv.getY(i), 0));
    plane.push(...point(uv.getX(i), uv.getY(i), 1));
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(sphere, 3));
  geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(plane, 3)];
  const texture = new THREE.CanvasTexture(base);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }));
  mesh.frustumCulled = false; // Utbredningen ändras under morphningen.
  scene.add(mesh);

  // Bara experimentets ramning skiljer sig. Produktionens Platt vy återanvänds.
  class PrototypeMap extends FlatMap {
    layoutSpan() { return { top: 0, height: stage.clientHeight }; }
  }
  const map = new PrototypeMap({
    root: $('flat-root'), box: $('flat-box'), canvas: $('map'), labels: $('labels'),
    zoomIn: $('zoom-in'), zoomOut: $('zoom-out'), reset: $('reset'),
    sources: () => [base], base: (ctx, w, h, widths) => paintBase(ctx, w, h, land, widths),
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let t = 0, target = 0, frame = 0;
  const globeCamera = new THREE.Vector3(), planeCamera = new THREE.Vector3();
  function draw() {
    const aspect = stage.clientWidth / stage.clientHeight;
    globeCamera.set(0, 0, 1.1 / Math.sin(Math.atan(Math.tan(Math.PI * camera.fov / 360) * Math.min(aspect, 1))));
    if (map.w) planeCamera.fromArray(flatCamera({ height: map.h, scale: map.scale, cx: map.cx, cy: map.cy, fov: camera.fov }));
    camera.position.copy(globeCamera).lerp(planeCamera, t);
    mesh.morphTargetInfluences[0] = t;
    renderer.render(scene, camera);
  }
  function finish() {
    cancelAnimationFrame(frame); frame = 0; t = target;
    map.setOpen(!!target);
    $('flat-root').style.visibility = '';
    $('flat-root').inert = false;
    canvas.hidden = !!target;
    stage.setAttribute('aria-busy', 'false');
    stage.dataset.surface = target ? 'flat' : 'globe';
    $('status').textContent = ui(target ? 'top.flat' : 'top.globe');
    draw();
  }
  function setOpen(open) {
    const next = Number(open);
    if (next === target && (frame || t === target)) return;
    cancelAnimationFrame(frame); frame = 0; target = next;
    // Lägg ut kartan före animationen för samma utsnitt vid överlämningen.
    map.setOpen(true);
    if (motion.matches || t === target) { finish(); return; }
    $('flat-root').style.visibility = 'hidden'; $('flat-root').inert = true;
    canvas.hidden = false;
    stage.setAttribute('aria-busy', 'true');
    $('status').textContent = ui('mapPrototype.moving');
    const from = t, begin = performance.now(), duration = 800 * Math.abs(target - from);
    function tick(now) {
      const progress = Math.min(1, (now - begin) / duration);
      t = from + (target - from) * ease(progress);
      draw();
      if (progress === 1) finish();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  new ViewMode({ globe: $('globe'), flat: $('flat'), discovery: $('discovery') }, {
    flatMap: { get hidden() { return !target; }, setOpen },
    layers: { on: {}, set() {}, onChange() {} },
  });
  motion.addEventListener('change', () => { if (motion.matches && frame) finish(); });
  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    if (!map.hidden) map._layout();
    draw();
  });
  resize.observe(stage);
  finish();
  $('globe').disabled = $('flat').disabled = false;
}

start().catch(error => {
  console.error(error);
  $('stage').setAttribute('aria-busy', 'false');
  $('status').textContent = ui('mapPrototype.error');
});
