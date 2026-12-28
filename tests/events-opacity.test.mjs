// Platt karta ritar medaljerna med samma täckning som klotet (#4752): userData.opacity följer material.opacity, så att en
// händelse som bara ligger nära i tid ritas svagare också i Platt karta (ctx.globalAlpha i js/ui/flatmap.js). Påhittade provhändelser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventsLayer } from '../js/layers/events.js';

// Ringen för Spela (pauseRingTexture) ritas på en canvas när lagret skapas: en tyst canvas räcker här
const ctx2d = new Proxy({}, { get: () => () => {}, set: () => true });
globalThis.document ??= { createElement: () => ({ getContext: () => ctx2d }) };

const ev = (id, start, end = start) => ({ id, category: 'krig', start, end, review: 'source-checked', location: { coordinates: [10, 50] }, title: { sv: id } });

test('täckningen sätts i userData som Platt karta läser, och en händelse nära i tid är svagare (#4752)', () => {
  const layer = new EventsLayer({ markerGroup: { add() {} } }, [ev('pagar', 990, 1010), ev('nara', 960)]);
  layer._paint = () => {}; // medaljens bild behöver en canvas; täckningen är det som provas
  layer.update({ year: 1000, window: 50, filters: new Set(['krig']), selectedId: null, highlight: new Set() });
  const pagar = layer.byId.get('pagar'), nara = layer.byId.get('nara');
  for (const s of [pagar, nara]) assert.equal(s.userData.opacity, s.material.opacity, `${s.userData.event.id}: userData.opacity följer material.opacity`);
  assert.equal(pagar.userData.opacity, 1, 'en pågående händelse ritas helt');
  assert.ok(nara.userData.opacity > 0 && nara.userData.opacity <= 0.45, `en händelse nära i tid ritas svagare (högst 45 %), fick ${nara.userData.opacity}`);
});
