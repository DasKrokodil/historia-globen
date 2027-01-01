// 3D-figurerna i serierna (#4904): varje händelse i en serie med figurer har en form som finns, och skrivtecken är streck, inte text.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const KLARA = ['asokas-inskrifter', 'lydiska-mynt', 'diamantsutran-trycks', 'kilskriften', 'ulugh-begs-observatorium', 'forsta-landskampen-i-fotboll', 'olympiska-spelen', 'haffkines-pestvaccin-1897'];
const byId = Object.fromEntries(JSON.parse(las('data/events.json')).events.map(e => [e.id, e]));
const former = new Set(fs.readdirSync(new URL('../js/', import.meta.url)).filter(f => /^figurer.*\.js$/.test(f))
  .flatMap(f => [...las(`js/${f}`).matchAll(/^ {2,4}'?([a-z][a-z0-9-]*)'?\(fig[^)]*\) \{/gm)].map(m => m[1])));

// Platserna i #5697 har ingen form än: hellre ingen figur än en annan händelses föremål
const UTAN = ['ashokas-pelare-i-lumbini', 'buddhismen-kommer-till-anuradhapura', 'khao-rang-inskriften-639', 'vat-prei-val-inskriften-664', 'klostret-samye-byggs-i-tibet', 'dong-duong-klostret-875'];

test('varje plats i serierna med figurer har en egen figur som finns', () => {
  const poster = JSON.parse(las('data/moments.json')).moments.filter(m => m.scene === 'serie' && KLARA.includes(m.event));
  assert.equal(poster.length, KLARA.length);
  for (const p of poster) for (const id of p.events) {
    if (UTAN.includes(id) && !byId[id].figure) continue;
    assert.ok(byId[id].figure, `${id} saknar figure`);
    assert.ok(former.has(byId[id].figure), `${id}: formen ${byId[id].figure} finns inte`);
  }
});

test('varje ny form används av en händelse och står i beslutet', () => {
  const nya = [...las('js/figurer-serier-a.js').matchAll(/^ {4}'([a-z0-9-]+)'\(fig\)/gm)].map(m => m[1]), beslut = las('docs/beslut/2026-12-25-figurer-i-serierna-4904.md');
  const anvanda = new Set(Object.values(byId).map(e => e.figure));
  assert.ok(nya.length > 20);
  for (const f of nya) { assert.ok(anvanda.has(f), f); assert.ok(beslut.includes(`\`${f}\``), `${f} saknas i beslutet`); }
});

test('skylten täcker inte sin egen punkt och krockar inte med en annan skylt', async () => {
  const { skyltlage, utanKrock } = await import('../js/animationer/skyltlage.js');
  for (const x of [20, 60, 200, 340, 380]) for (const dx of [-10, 10]) for (const b of [60, 140, 210]) {
    const [vx, vy] = skyltlage({ x, y: 100, b, h: 24, dx, dy: -12, hoger: 400 });
    assert.ok(vx >= 8 && vx + b <= 392, `${x} ${dx} ${b} ryms`);
    assert.ok(vx > x || vx + b < x || vy + 24 < 100 || vy > 100, `${x} ${dx} ${b} täcker punkten`);
  }
  assert.deepEqual(utanKrock([10, 50], 100, 20, [[40, 45, 100, 20]]), [10, 68]);
  assert.deepEqual(utanKrock([10, 50], 100, 20, [[200, 45, 100, 20]]), [10, 50]);
});

test('varje figur i en serie blir ett synligt föremål, också de som byggs i steg (#4953)', async () => {
  const penna = new Proxy({}, { get: (m, k) => m[k] ?? (/ImageData$/.test(k) ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4) }; } : /Gradient$/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: (m, k, v) => { m[k] = v; return true; } });
  globalThis.document ??= { createElement: () => { const c = { getContext: () => { penna.canvas = c; return penna; } }; return c; } };
  globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
  const { byggHel } = await import('../js/animationer/seriefigur.js'), { THREE } = await import('../js/globe.js'), { FORMER } = await import('../js/figurer.js');
  const poster = JSON.parse(las('data/moments.json')).moments.filter(m => m.scene === 'serie'), idn = new Set(poster.flatMap(m => m.events).filter(id => FORMER[byId[id].figure]));
  assert.ok(idn.has('lamor-och-alpackor-tams'));
  for (const id of idn) {
    const g = new THREE.Group(); let nat = 0;
    await new Promise(klart => { byggHel(byId[id].figure, g, byId[id], () => {}, klart); });
    g.traverse(o => { nat += !!o.isMesh; });
    assert.ok(nat > 0, `${id}: ${byId[id].figure} syns inte`);
  }
  let klar = false; byggHel('llama', new THREE.Group(), byId['lamor-och-alpackor-tams'], () => {}, () => { klar = true; }, () => false); // stängd scen
  await new Promise(r => { setTimeout(r, 30); });
  assert.equal(klar, false);
});
