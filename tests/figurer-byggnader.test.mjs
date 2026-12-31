// Byggnaderna i provläget 3D-figurer (#4906): ett nät per hus, på marken, utan sockel som inte hör till förlagan, och varje form bara en gång.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { Bygge, hojdkarta, oppning } from '../js/figurer-murverk.js';
import { byggnaderHus } from '../js/figurer-byggnader-hus.js';
import { byggnaderTempel } from '../js/figurer-byggnader-tempel.js';
import { byggnaderHeligt } from '../js/figurer-byggnader-heligt.js';
import { stenmonument } from '../js/figurer-stenmonument.js';
import { broarOchMurar } from '../js/figurer-broar-och-murar.js';
import { tornOchPalats } from '../js/figurer-torn-och-palats.js';
import { anlaggningar } from '../js/figurer-anlaggningar.js';
import { byggnaderTro } from '../js/figurer-byggnader-tro.js';
import { landskap } from '../js/figurer-landskap.js';

const alla = { ...byggnaderTro, ...byggnaderTempel, ...byggnaderHeligt, ...stenmonument, ...broarOchMurar, ...tornOchPalats, ...anlaggningar, ...byggnaderHus, ...landskap };
const LAGA = new Set(['basalt-platform', 'megalith-temples', 'coral-tomb', 'many-arch-bridge', 'timber-arch-bridge', 'segmental-arch-bridge', 'crater-lake', 'stepped-reservoir', 'ship-lock']); // låga och breda i verkligheten, och visas så
const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('varje byggnad är hel, står på marken och har rimliga mått', () => {
  for (const [namn, bygg] of Object.entries(alla)) {
    const g = new THREE.Group(); bygg(g);
    let trianglar = 0;
    g.traverse(o => {
      assert.ok(!o.isLineSegments, namn);
      if (!o.isMesh) return;
      const { position: p, normal: n } = o.geometry.attributes;
      trianglar += (o.geometry.index?.count ?? p.count) / 3;
      assert.ok(p.array.every(Number.isFinite) && n.array.every(Number.isFinite), `${namn}: saknar läge`);
    });
    const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3());
    assert.ok(trianglar > 3000 && trianglar < 60000, `${namn}: ${trianglar} trianglar`);
    assert.ok(Math.abs(b.min.y) < 0.005, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(s.y > (LAGA.has(namn) ? 0.15 : 0.3) && s.y < 1.35 && Math.max(s.x, s.z) > 0.6 && Math.max(s.x, s.z) < 1.4, `${namn}: ${s.toArray()}`);
  }
});

const DOLDA = new Set(['opera-shells']); // dold medan rättigheterna utreds (#5654, tests/figurer-dolda.test.mjs)
test('namnen finns i schemat, används av en händelse och formen finns bara en gång', () => {
  const schema = las('schemas/event.schema.json'), data = las('data/events.json');
  const kod = readdirSync(new URL('../js/', import.meta.url)).filter(f => /^figurer.*\.js$/.test(f)).map(f => las(`js/${f}`)).join('\n');
  for (const namn of Object.keys(alla)) {
    assert.ok(schema.includes(`"${namn}"`), `${namn} saknas i schemat`);
    if (!DOLDA.has(namn)) assert.ok(data.includes(`"figure":"${namn}"`), `${namn} används inte`);
    assert.equal(kod.split(`'${namn}'(fig`).length, 2, `${namn} finns på fler ställen`);
  }
});

test('höjdkartan har husets höjd över huset och marken utanför, och det som hänger fritt räknas inte', () => {
  const b = new Bygge(), g = new THREE.Group();
  b.lada(0.4, 0.5, 0.4, 0, 0, 0, 0x888888).fritt(() => b.lada(0.1, 0.1, 0.1, 0.4, 0.9, 0, 0x888888));
  const m = b.klar(g), k = hojdkarta(m.geometry.attributes.position.array, b.tak, m.geometry.boundingBox), { x, y, z, w } = k.ram;
  const vid = (px, pz) => k.hojd[Math.floor((pz - y) / w * k.N) * k.N + Math.floor((px - x) / z * k.N)];
  assert.ok(Math.abs(vid(0, 0) - 0.5) < 1e-5);
  assert.equal(vid(0.4, 0), 0);
});

test('ytorna är vända utåt, också speglade och vridna', () => {
  const b = new Bygge();
  b.i(0, 0, 0, 0.7, () => b.lada(1, 1, 1, 0, -0.5, 0, 0x888888), [-1, 1, 1]);
  b.svarv([[0.5, -0.5], [0.5, 0.5], [0, 0.7]], 0, 0, 0, 0x888888);
  for (let i = 0; i < b.pos.length; i += 9) {
    const mitt = [0, 1, 2].map(k => (b.pos[i + k] + b.pos[i + 3 + k] + b.pos[i + 6 + k]) / 3);
    const [a, c, d] = [0, 3, 6].map(q => new THREE.Vector3(...b.pos.slice(i + q, i + q + 3))), n = c.sub(a).cross(d.sub(a));
    assert.ok(n.dot(new THREE.Vector3(...mitt)) > 0, `triangel ${i / 9} är vänd inåt`);
    assert.ok(mitt[0] * b.norm[i] + mitt[1] * b.norm[i + 1] + mitt[2] * b.norm[i + 2] > 0, 'normalen pekar utåt');
  }
});

test('öppningarna håller sig inom sina mått', () => {
  for (const form of ['rak', 'rund', 'spets', 'lok']) for (const [x, y] of oppning(0.2, 0.4, form)) assert.ok(Math.abs(x) <= 0.1001 && y >= 0 && y <= 0.4001, `${form}: ${x}, ${y}`);
});
