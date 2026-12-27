// Andra, tredje, fjärde och femte omgången omgjorda figurer (#4906): föremål med material, på marken, utan konturlinjer, och bara en form per namn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { verk } from '../js/figurer-verk.js';
import { omgang3 } from '../js/figurer-omgang3.js';
import { omgang4 } from '../js/figurer-omgang4.js';
import { omgang5 } from '../js/figurer-omgang5.js';
import { omgang6 } from '../js/figurer-omgang6.js';
import { omgang7 } from '../js/figurer-omgang7.js';
import { omgang8 } from '../js/figurer-omgang8.js';
import { omgang12 } from '../js/figurer-omgang12.js';
import { omgang11 } from '../js/figurer-omgang11.js';
import { omgang10 } from '../js/figurer-omgang10.js';
import { omgang9 } from '../js/figurer-omgang9.js';
import { vasa } from '../js/figurer-farder.js';

// Ytorna ritas på en canvas, som inte finns i Node: en attrapp räcker för att mäta formerna
const penna = new Proxy({}, { get: (m, k) => m[k] ?? (k === 'getImageData' || k === 'createImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : /Gradient$/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: (m, k, v) => { m[k] = v; return true; } });
globalThis.document ??= { createElement: () => { const c = { width: 0, height: 0 }; c.getContext = () => { penna.canvas = c; return penna; }; return c; } };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const { FORMER } = await import('../js/figurer.js');

test('varje figur står på marken, har rimliga mått och saknar konturlinjer', () => {
  for (const [namn, bygg] of Object.entries({ ...verk, ...omgang3, ...omgang4, ...omgang5, ...omgang6, ...omgang7, ...omgang8, ...omgang12, ...omgang11, ...omgang10, ...omgang9 })) {
    const g = new THREE.Group();
    const steg = bygg(g); if (steg?.next) for (const _ of steg); // de skulpterade byggs i små steg
    let delar = 0;
    g.traverse(o => { assert.ok(!o.isLineSegments, namn); if (o.isMesh) { delar++; assert.ok(!o.geometry.attributes.position.array.some(Number.isNaN), `${namn}: saknar läge`); } });
    const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3());
    assert.ok(delar > 0, namn);
    assert.ok(s.y > 0.1 && s.y < 1.7 && Math.max(s.x, s.z) < 1.7, `${namn}: ${s.toArray()}`);
    assert.ok(g.userData.iLuften ? b.min.y > 0.2 : b.min.y > -0.12 && b.min.y < 0.12, `${namn}: lägsta punkten är ${b.min.y}`);
  }
});

test('formerna används i provläget, och de äldre med samma namn är borttagna', () => {
  const nya = { ...verk, ...omgang3, ...omgang4, ...omgang5, ...omgang6, ...omgang7, ...omgang8, ...omgang12, ...omgang11, ...omgang10, ...omgang9, galleon: vasa };
  for (const [namn, bygg] of Object.entries(nya)) assert.equal(FORMER[namn], bygg, namn);
  for (const fil of readdirSync(new URL('../js/', import.meta.url)).filter(f => /^figurer.*\.js$/.test(f) && !['figurer-verk.js', 'figurer-omgang3.js', 'figurer-omgang4.js', 'figurer-omgang5.js', 'figurer-omgang6.js', 'figurer-omgang7.js', 'figurer-omgang8.js', 'figurer-omgang12.js', 'figurer-omgang11.js', 'figurer-omgang10.js', 'figurer-omgang9.js'].includes(f))) {
    const t = readFileSync(new URL(`../js/${fil}`, import.meta.url), 'utf8');
    for (const namn of Object.keys(nya)) assert.ok(!new RegExp(`^\\s+'?${namn}'?\\(fig`, 'm').test(t), `${namn} i ${fil}`);
  }
});
