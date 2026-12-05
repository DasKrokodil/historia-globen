// Rikenas symboler (#301), som klickbara markörer ovanpå klotet, på samma sätt som religionernas ursprung (#271).
// Ett rike med symbol (fältet symbol i data/empires/index.json, eller polityFacts.<rike>.symbol för ett rike i gruppen
// med egen faktaruta, som Bysantinska riket) får en mässingsmedalj med symbolen mitt i sitt område det år man tittar på,
// på rikets label-punkt. Markören flyttar med label-punkten när gränserna ändras. Samma medalj ritas på den platta
// lagerbilden av AreasLayer.drawOverlay (beslut 1); 3D-markören täcker den. Pekar man på markören visas rikets namn,
// och klick öppnar rikets faktaruta. En osynlig knapp ligger över markören, så att den går att nå med tangentbordet.
// En stat utan känd gräns (#2930, capitalPoint) får på samma sätt en klickbar romb på huvudstaden (kind: 'state').
import { THREE, latLonToVec3, R } from '../globe.js';
import { medalTexture, flagTexture } from './events.js';
import { frameMedals } from './origins.js';
import { ui } from '../i18n.js';
import { STATE_R } from '../capital-point.js';

// Skärmläsartexten säger om markören är en flagga, en symbol eller en modern återgivning (#1148), eller en stat utan känd gräns (#2930)
const markLabel = m => m.kind === 'state' ? ui('marks.capitalPoint', { name: m.name, span: m.span ?? '' })
  : ui(`marks.empire.${m.kind === 'flag' ? (m.flagKind ?? 'flag') : 'symbol'}`, { name: m.name });
const markTitle = m => ui('marks.empire.title', { name: m.kind === 'state' && m.span ? `${m.name} · ${m.span}` : m.name });
const visualOf = m => m.kind === 'state' ? `state:${m.color}` : `${m.kind}:${m.flagKind ?? ''}:${m.symbol}`;
const textureFor = m => m.kind === 'state' ? stateTexture(m.color)
  : m.kind === 'flag' ? flagTexture(m.symbol, m.flagKind) : medalTexture(m.symbol, m.color, INFO, false);

// Rombens storlek på skärmen (px): minst så stor att den går att trycka på i mobilen (WCAG 2.5.8, 24 px), och inte större än
// rikenas medaljer vid stark zoom
const STATE_MIN_PX = 24, STATE_MAX_PX = 36;

/** Romben som textur (#2930): samma teckning som AreasLayer ritar på lagerbilden, lite större så att den täcker den. */
const stateCache = new Map();
function stateTexture(color) {
  if (stateCache.has(color)) return stateCache.get(color);
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = 56;
  g.beginPath(); g.moveTo(64, 64 - r); g.lineTo(64 + r, 64); g.lineTo(64, 64 + r); g.lineTo(64 - r, 64); g.closePath();
  g.fillStyle = color; g.fill();
  g.lineJoin = 'miter'; g.lineWidth = 9; g.strokeStyle = 'rgba(16,22,30,0.9)'; g.stroke();
  g.beginPath(); g.arc(64, 64, r * 0.26, 0, Math.PI * 2); g.fillStyle = '#f6e7c4'; g.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  stateCache.set(color, tex);
  return tex;
}

/** Varje bildruta för rombernas markörer (#2930), som frameMedals men med rombens storlek (STATE_R) i stället för medaljens. */
function frameStates(globe, items, scale) {
  const cam = globe.camera, h = globe.canvas.clientHeight || 1;
  const perPx = 2 * Math.max(0.2, cam.position.z - R) * Math.tan(cam.fov / 2 * Math.PI / 180) / h;
  const cover = 2 * STATE_R * 2 * scale * Math.PI * R / 2048 * 1.15;
  for (const { sprite, button } of items) {
    if (!sprite.visible) continue;
    const px = Math.max(STATE_MIN_PX, Math.min(STATE_MAX_PX, cover / perPx));
    sprite.scale.setScalar(Math.max(px * perPx, cover));
    const p = globe.project(sprite.position);
    const size = Math.max(px, cover / perPx);
    button.hidden = p.facing < 0.1;
    if (!button.hidden) {
      button.style.width = button.style.height = `${Math.round(size)}px`;
      button.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    }
  }
}

const INFO = { when: 'now', major: false, unsure: false };

export class EmpireMarkers {
  constructor(globe, labelsEl) {
    this.globe = globe;
    this.labelsEl = labelsEl;
    this.items = new Map(); // rikets id (polity) → { sprite, button, mark }
    this.onPick = () => {}; // anropas med markeringen ({ group, polity, ... }) vid klick
    this.scale = 1; // medaljens storlek på lagerbilden (AreasLayer.labelScale)
  }

  /**
   * marks = AreasLayer.marks() ([{ key, symbol, color, name, lon, lat, group, polity }]);
   * show = false när rikeslagret är av eller dämpat.
   */
  update(marks, show = true) {
    const now = new Set();
    for (const m of show ? marks : []) {
      now.add(m.key);
      const it = this.items.get(m.key) ?? this._make(m);
      const visual = visualOf(m);
      if (it.visual !== visual) {
        it.sprite.material.map = textureFor(m);
        it.sprite.material.needsUpdate = true;
        it.visual = visual;
        it.button.setAttribute('aria-label', markLabel(m));
        it.button.title = markTitle(m);
      }
      it.mark = m;
      if (it.lon !== m.lon || it.lat !== m.lat) {
        it.sprite.position.copy(latLonToVec3(m.lat, m.lon, R * 1.014));
        it.lon = m.lon; it.lat = m.lat;
      }
      it.sprite.visible = it.want = true;
    }
    for (const [key, it] of this.items) if (!now.has(key)) { it.sprite.visible = it.want = false; it.button.hidden = true; }
  }

  _make(m) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, map: textureFor(m) }));
    sprite.renderOrder = 2; // ovanpå händelsernas medaljer
    this.globe.markerGroup.add(sprite);
    const button = document.createElement('button');
    button.type = 'button'; button.className = `gorigin gempire${m.kind === 'state' ? ' gstate' : ''}`; button.hidden = true;
    button.setAttribute('aria-label', markLabel(m));
    button.title = markTitle(m); // hovringstexten följer språket (#1188); för en stat namnet och årtalen (#2930)
    const it = { sprite, button, mark: m, want: false, visual: visualOf(m), lon: null, lat: null };
    button.addEventListener('click', () => this.onPick(it.mark));
    this.labelsEl.append(button);
    this.items.set(m.key, it);
    return it;
  }

  /**
   * Varje bildruta: storlek på skärmen och knappens plats, som religionernas medaljer. Därefter kontrolleras markörerna mot varandra i
   * skärmpixlar (#1584): placeringen på kartan (AreasLayer._layout) håller dem isär i kartans mått, men nära klotets kant och vid låg
   * inzoomning kommer två riken tätt på skärmen. Det större riket (areaKm2) behåller sin markör, och en markör som ligger närmare än 80 % av medaljernas
   * storlek från en större grannes hålls borta den bildrutan; på lagerbilden syns då bara den lilla medaljen under.
   */
  frame() {
    const items = [...this.items.values()];
    for (const it of items) it.sprite.visible = it.want;
    frameMedals(this.globe, items.filter(it => it.mark.kind !== 'state'), this.scale);
    frameStates(this.globe, items.filter(it => it.mark.kind === 'state'), this.scale);
    const shown = items.filter(it => it.sprite.visible && !it.button.hidden).sort((a, b) => (b.mark.area ?? 0) - (a.mark.area ?? 0));
    const kept = [];
    for (const it of shown) {
      const size = parseFloat(it.button.style.width) || 0, p = this.globe.project(it.sprite.position);
      const clash = kept.some(k => Math.hypot(k.x - p.x, k.y - p.y) < (k.size + size) / 2 * 0.8);
      if (clash) { it.sprite.visible = false; it.button.hidden = true; } else kept.push({ x: p.x, y: p.y, size });
    }
  }
}
