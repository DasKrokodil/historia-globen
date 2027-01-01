// Det mörka klotet i provläget Språkens historia (#4725). En egen liten three.js-scen i en dialog: den skapas första gången dialogen
// öppnas och behålls sedan (#5600: en ny WebGL-yta vid varje öppning gav en svart sida på iPhone); den byts bara om ytan förloras. Jordklotet ritas inte under tiden. Kartan ritas först som en ekvirektangulär bild
// (arkitekturbeslut 4) ur samma land som grundkartan; ljus och trådar är 3D-objekt ovanpå. Bilden ritas bara när något ändras.
import { THREE, latLonToVec3, tryckMarginal } from './globe.js';

const FOV = 35, GRAD = Math.PI / 180, MAX_TILT = 80 * GRAD, MAX_ZOOM = 4;
const AVSTAND = 1.1 / Math.sin(FOV / 2 * GRAD);
const TRYCK_PX = 30, TONA = 450;
/** Så ser varje sorts punkt ut: skenets storlek i pixlar, kärnans storlek, och hur starkt den lyser. */
const SORT = {
  ljus: { sken: 46, karna: 5, styrka: 1, form: 'rund' }, ring: { sken: 26, karna: 6, styrka: .55, form: 'ring' }, glod: { sken: 0, karna: 4, styrka: .45, slackt: true, form: 'romb' },
  fraga: { sken: 0, karna: 7, styrka: .8, kall: true, form: 'rombring' }, del: { sken: 14, karna: 3.5, styrka: .8, form: 'kvadrat' },
};
/** Punkterna skiljs på form och inte bara på färg (steg 1 i #5229): cirkel, ring, fylld romb, öppen romb och kvadrat, alla med en ljus kontur. */
const FORMER = { rund: 'rund', ring: 'ring', romb: 'romb', rombring: 'rombring', kvadrat: 'kvadrat' };
const KONTUR = { rund: 'rund', ring: 'rund', romb: 'romb', rombring: 'romb', kvadrat: 'kvadrat' };
const FORM_PX = 1.4; // formerna fyller 44 av 64 bildpunkter, kanten 58: så stora som den gamla fyllda cirkeln med kontur
const wrapPi = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Nattkartan: mörkt hav, land som bara anas och en svag kust. */
export function ritaNatt(ctx, W, H, land) {
  ctx.fillStyle = '#060c15'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(214,190,140,0.07)'; ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 30) { const x = (lon + 180) / 360 * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let lat = -60; lat <= 60; lat += 30) { const y = (90 - lat) / 180 * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.save();
  ctx.scale(W / land.width, H / land.height);
  const bana = new Path2D(land.path);
  ctx.fillStyle = '#1c2734'; ctx.fill(bana);
  ctx.strokeStyle = 'rgba(190,176,142,0.5)'; ctx.lineWidth = 1.1 * land.width / W; ctx.stroke(bana);
  ctx.restore();
}

/** Rund bild för skenet, eller en ring. */
function rund(rita) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  rita(c.getContext('2d')); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

export class NattKlot {
  /** onVal(nyckel) när en punkt trycks; lugn() sant när inget ska röra sig av sig själv. */
  constructor({ ram, canvas, skyltar, land, lugn, onVal, onForlorad }) {
    Object.assign(this, { ram, canvas, skyltar, lugn, onVal, zoom: 1, flyg: null, bildruta: 0, punkter: new Map(), tradar: [], pxTrad: 0 });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.forlorad = true; onForlorad?.(); }); // iOS tar ytan när minnet tar slut
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, .1, 20);
    this.camera.position.z = AVSTAND;
    this.grupp = new THREE.Group();
    this.scene.add(this.grupp);
    const bild = document.createElement('canvas');
    bild.width = ram.clientWidth < 700 ? 2048 : 4096; bild.height = bild.width / 2;
    ritaNatt(bild.getContext('2d'), bild.width, bild.height, land);
    this.karta = new THREE.CanvasTexture(bild);
    this.karta.colorSpace = THREE.SRGBColorSpace;
    this.karta.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.grupp.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 48), new THREE.MeshBasicMaterial({ map: this.karta })));
    const kant = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.012, 128), new THREE.MeshBasicMaterial({ color: 0x5d6f82, transparent: true, opacity: .5 }));
    this.scene.add(kant);
    this.bilder = {
      sken: rund(c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,222,150,1)'); g.addColorStop(.18, 'rgba(255,206,120,.62)'); g.addColorStop(.5, 'rgba(240,170,80,.16)'); g.addColorStop(1, 'rgba(240,170,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }),
      val: rund(c => { c.strokeStyle = '#fff'; c.lineWidth = 20; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); }),
      ...Object.fromEntries(Object.entries({
        rund: c => { c.beginPath(); c.arc(64, 64, 44, 0, 7); c.fill(); },
        ring: c => { c.lineWidth = 16; c.beginPath(); c.arc(64, 64, 38, 0, 7); c.stroke(); },
        romb: c => { c.beginPath(); c.moveTo(64, 18); c.lineTo(110, 64); c.lineTo(64, 110); c.lineTo(18, 64); c.closePath(); c.fill(); },
        rombring: c => { c.lineWidth = 14; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(64, 25); c.lineTo(103, 64); c.lineTo(64, 103); c.lineTo(25, 64); c.closePath(); c.stroke(); },
        kvadrat: c => { c.fillRect(30, 30, 68, 68); },
      }).map(([n, f]) => [n, rund(c => { c.fillStyle = c.strokeStyle = '#fff'; f(c); })])),
      // den ljusa konturen utanför formen, i en egen ljus färg som inte följer punktens
      ...Object.fromEntries(Object.entries({
        rund: c => { c.beginPath(); c.arc(64, 64, 55, 0, 7); c.stroke(); },
        romb: c => { c.beginPath(); c.moveTo(64, 5); c.lineTo(123, 64); c.lineTo(64, 123); c.lineTo(5, 64); c.closePath(); c.stroke(); },
        kvadrat: c => { c.strokeRect(21, 21, 86, 86); },
      }).map(([n, f]) => ['kontur-' + n, rund(c => { c.strokeStyle = '#fff'; c.lineWidth = 7; f(c); })])),
    };
    this.stopp = new AbortController();
    this.styrning();
    this.matt = new ResizeObserver(() => this.storlek());
    this.matt.observe(ram);
    this.storlek();
  }

  get pxPerR() { return this.h / 2 * this.zoom / (Math.tan(FOV / 2 * GRAD) * (AVSTAND - 1)); }

  storlek() {
    const { clientWidth: w, clientHeight: h } = this.ram;
    if (!w || !h) return;
    Object.assign(this, { w, h });
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.passa(); this.rita();
  }
  /** Hela klotet ryms även när rutan är smalare än den är hög. */
  passa() { this.camera.zoom = this.zoom * Math.min(1, this.w / this.h); this.camera.updateProjectionMatrix(); }

  /** punkter: [{ nyckel, lat, lon, namn, sort, vald }]. En punkt som finns kvar behåller sitt ljus och tonar till det nya. */
  setPunkter(punkter) {
    const nu = performance.now(), kvar = new Set(punkter.map(p => p.nyckel));
    for (const [k, p] of this.punkter) if (!kvar.has(k)) { this.taBort(p); this.punkter.delete(k); }
    for (const p of punkter) {
      let q = this.punkter.get(p.nyckel);
      if (!q) {
        q = { nod: new THREE.Group(), skylt: document.createElement('span'), fran: 0, t0: nu };
        q.nod.position.copy(latLonToVec3(p.lat, p.lon, 1.005));
        q.delar = ['sken', 'karna', 'val', 'kontur'].map((namn, i) => {
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.bilder[namn === 'sken' ? 'sken' : 'val'], transparent: true, depthTest: false, depthWrite: false, blending: i ? THREE.NormalBlending : THREE.AdditiveBlending }));
          s.renderOrder = namn === 'kontur' ? 5.5 : 5 + i; q.nod.add(s); return s;
        });
        this.grupp.add(q.nod);
        q.skylt.className = 'prova-sprak-skylt'; this.skyltar.append(q.skylt);
        this.punkter.set(p.nyckel, q);
      } else if (q.sort !== p.sort) Object.assign(q, { fran: q.styrka, t0: nu });
      Object.assign(q, p, { m: SORT[p.sort] });
      q.skylt.textContent = p.namn ?? ''; q.skylt.dataset.sort = p.sort; q.skylt.classList.toggle('vald', !!p.vald);
      const [, karna, , kontur] = q.delar;
      karna.material.map = this.bilder[FORMER[q.m.form]];
      karna.material.color.set(q.m.kall ? 0xa9bccd : q.m.slackt ? 0x93806a : 0xfff0cc);
      kontur.material.map = this.bilder['kontur-' + KONTUR[q.m.form]]; kontur.material.color.set(0xf6efdc);
    }
    this.rita();
  }
  taBort(p) { p.nod.removeFromParent(); for (const s of p.delar) s.material.dispose(); p.skylt.remove(); }

  /** tradar: [{ a: [lon, lat], b: [lon, lat], streckad, stark }] */
  setTradar(tradar) { this.tradLista = tradar; this.byggTradar(); this.rita(); }
  byggTradar() {
    for (const m of this.tradar) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
    this.tradar = []; this.pxTrad = this.pxPerR;
    for (const { a, b, streckad, stark } of this.tradLista ?? []) {
      const va = latLonToVec3(a[1], a[0]), vb = latLonToVec3(b[1], b[0]), v = va.angleTo(vb), pts = [];
      if (v < 1e-3) continue;
      for (let i = 0; i <= 96; i++) {
        const s = i / 96, si = Math.sin(v);
        pts.push(va.clone().multiplyScalar(Math.sin((1 - s) * v) / si).addScaledVector(vb, Math.sin(s * v) / si).multiplyScalar(1.004 + Math.sin(Math.PI * s) * Math.min(.14, v * .1)));
      }
      const bitar = streckad ? Array.from({ length: 16 }, (_, k) => pts.slice(k * 6, k * 6 + 4)) : [pts];
      for (const bit of bitar) {
        const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bit), streckad ? 4 : 96, (stark ? 1.6 : .8) / this.pxTrad, 6, false),
          new THREE.MeshBasicMaterial({ color: stark ? 0xffdc94 : 0xb99a63, transparent: true, opacity: stark ? 1 : .75 }));
        m.renderOrder = 3; this.grupp.add(m); this.tradar.push(m);
      }
    }
  }

  /** Vrid så att platsen ligger mitt i bilden. */
  visa([lon, lat], direkt = false) {
    const tx = Math.max(-MAX_TILT, Math.min(MAX_TILT, lat * GRAD)), r = this.grupp.rotation, ty = r.y + wrapPi(-(lon + 90) * GRAD - r.y);
    if (direkt || this.lugn()) { this.flyg = null; r.x = tx; r.y = ty; } else this.flyg = { t0: performance.now(), fx: r.x, fy: r.y, tx, ty };
    this.rita();
  }
  vrid(dx, dy) {
    this.flyg = null;
    const r = this.grupp.rotation;
    r.y += dx / this.pxPerR; r.x = Math.max(-MAX_TILT, Math.min(MAX_TILT, r.x + dy / this.pxPerR));
    this.rita();
  }
  zooma(z) { this.zoom = Math.max(1, Math.min(MAX_ZOOM, z)); this.passa(); if (this.tradar.length && Math.abs(this.pxPerR / this.pxTrad - 1) > .1) this.byggTradar(); this.rita(); }

  styrning() {
    const c = this.canvas, signal = this.stopp.signal, fingrar = new Map();
    // flyttat: största avståndet från där fingret sattes ner, inte summan av rörelsen: ett finger som darrar gör annars ett tryck till ett drag (#5566)
    let flyttat = 0, start = null, nyp = 0, zoom0 = 1;
    const avst = () => { const [a, b] = [...fingrar.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
    c.addEventListener('pointerdown', e => {
      c.setPointerCapture(e.pointerId);
      if (!fingrar.size) { flyttat = 0; start = { x: e.clientX, y: e.clientY }; }
      fingrar.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingrar.size === 2) { nyp = avst(); zoom0 = this.zoom; }
    }, { signal });
    c.addEventListener('pointermove', e => {
      const f = fingrar.get(e.pointerId);
      if (!f) { c.style.cursor = e.pointerType === 'mouse' && this.traff(e) ? 'pointer' : ''; return; }
      const dx = e.clientX - f.x, dy = e.clientY - f.y;
      fingrar.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingrar.size === 2) { flyttat = Infinity; this.zooma(zoom0 * avst() / nyp); return; }
      flyttat = Math.max(flyttat, Math.hypot(e.clientX - start.x, e.clientY - start.y));
      if (flyttat >= tryckMarginal(e.pointerType)) this.vrid(dx, dy);
    }, { signal });
    const slut = e => {
      if (!fingrar.delete(e.pointerId) || fingrar.size || e.type !== 'pointerup' || flyttat >= tryckMarginal(e.pointerType)) return;
      const p = this.traff(e);
      if (p) this.onVal(p.nyckel);
    };
    c.addEventListener('pointerup', slut, { signal });
    c.addEventListener('pointercancel', slut, { signal });
    c.addEventListener('wheel', e => { e.preventDefault(); this.zooma(this.zoom * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015))); }, { passive: false, signal });
    c.addEventListener('keydown', e => {
      const v = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key], z = { '+': 1.25, '-': .8 }[e.key];
      if (!v && !z) return;
      e.preventDefault(); e.stopPropagation(); if (v) this.vrid(...v); else this.zooma(this.zoom * z);
    }, { signal });
  }
  traff(e) {
    const r = this.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return [...this.punkter.values()].filter(p => p.syns).map(p => ({ p, d: Math.hypot(p.x - x, p.y - y) })).filter(q => q.d <= TRYCK_PX).sort((a, b) => a.d - b.d)[0]?.p;
  }

  rita() { if (!this.bildruta && !this.slut) this.bildruta = requestAnimationFrame(() => { this.bildruta = 0; this.ruta(); }); }
  ruta() {
    if (!this.w || this.slut) return;
    const nu = performance.now(); let igen = false;
    if (this.flyg) {
      const f = this.flyg, s = Math.min(1, (nu - f.t0) / 900), e = s < .5 ? 4 * s ** 3 : 1 - (-2 * s + 2) ** 3 / 2;
      this.grupp.rotation.x = f.fx + (f.tx - f.fx) * e; this.grupp.rotation.y = f.fy + (f.ty - f.fy) * e;
      if (s < 1) igen = true; else this.flyg = null;
    }
    this.grupp.updateMatrixWorld();
    for (const p of this.punkter.values()) {
      const s = this.lugn() ? 1 : Math.min(1, (nu - p.t0) / TONA);
      if (s < 1) igen = true;
      p.styrka = p.fran + (p.m.styrka - p.fran) * s;
      const w = p.nod.position.clone().applyMatrix4(this.grupp.matrixWorld), mot = w.clone().normalize().dot(this.camera.position.clone().sub(w).normalize());
      p.syns = mot > .06;
      const q = w.clone().project(this.camera); p.x = (q.x + 1) / 2 * this.w; p.y = (1 - q.y) / 2 * this.h;
      const tona = Math.max(0, Math.min(1, mot * 5)), skala = px => 2 * px / this.pxPerR / Math.min(1, this.w / this.h);
      const [sken, karna, val, kontur] = p.delar, puls = p.sort === 'ljus' && p.fran < p.m.styrka && s < 1 ? 1 + .6 * Math.sin(Math.PI * s) : 1;
      sken.visible = p.syns && p.m.sken > 0; sken.scale.setScalar(skala(p.m.sken * puls)); sken.material.opacity = p.styrka * tona;
      karna.visible = p.syns; karna.scale.setScalar(skala(p.m.karna * FORM_PX)); karna.material.opacity = Math.min(1, p.styrka * 1.4) * tona;
      kontur.visible = p.syns; kontur.scale.setScalar(skala(p.m.karna * FORM_PX)); kontur.material.opacity = Math.min(1, .35 + p.styrka * .65) * tona;
      val.visible = p.syns && !!p.vald; val.scale.setScalar(skala(14)); val.material.color.set(0xffdc94); val.material.opacity = tona;
    }
    this.placera();
    this.renderer.render(this.scene, this.camera);
    if (igen) this.rita();
  }
  /** Namnen: den valda först, sedan ljusen. Ett namn som skulle hamna på ett annat visas inte. */
  placera() {
    const tagna = [], ordning = { ljus: 1, ring: 2, fraga: 3, del: 4, glod: 5 };
    for (const p of [...this.punkter.values()].sort((a, b) => !!b.vald - !!a.vald || ordning[a.sort] - ordning[b.sort])) {
      const b = p.skylt.offsetWidth || 60, h = 22;
      let plats = null;
      if (p.syns && p.namn) for (const [x, y] of this.tradar.length ? [[p.x - b / 2, p.y + 16], [p.x - b / 2, p.y - 38], [p.x + 14, p.y - 11], [p.x - b - 14, p.y - 11]] : [[p.x + 14, p.y - 11], [p.x - b - 14, p.y - 11], [p.x - b / 2, p.y - 36], [p.x - b / 2, p.y + 14]]) {
        if (x < 4 || x + b > this.w - 4 || y < 2 || y + h > this.h - 2) continue;
        if (tagna.some(t => x < t.x + t.b + 6 && x + b + 6 > t.x && y < t.y + h && y + h > t.y)) continue;
        plats = { x, y, b }; break;
      }
      p.skylt.style.visibility = plats ? 'visible' : 'hidden';
      if (plats) { tagna.push(plats); p.skylt.style.transform = `translate(${plats.x.toFixed(1)}px, ${plats.y.toFixed(1)}px)`; }
    }
  }

  /** Dialogen stängs men klotet behålls (#5600): inget rörs förrän den öppnas igen. */
  vila() { cancelAnimationFrame(this.bildruta); this.bildruta = 0; this.flyg = null; }

  frigor() {
    this.slut = true; cancelAnimationFrame(this.bildruta); this.stopp.abort(); this.matt.disconnect();
    for (const p of this.punkter.values()) this.taBort(p);
    this.scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); });
    this.karta.dispose(); for (const b of Object.values(this.bilder)) b.dispose();
    this.renderer.dispose(); this.renderer.forceContextLoss();
  }
}
