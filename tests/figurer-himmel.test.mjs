// 3D-figurerna för himlens händelser (#4904): formerna hör till sina händelser, och kometernas närbild ryms i animationen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const kod = las('js/figurer-himmel.js');
const former = [...kod.matchAll(/^ {4}'?([a-z-]+)'?\(fig\) \{/gm)].map(m => m[1]);

test('varje form hör till exakt en händelse, finns i schemat och står i beslutsfilen', () => {
  const { events } = JSON.parse(las('data/events.json')), schema = las('schemas/event.schema.json'), beslut = las('docs/beslut/2026-12-25-figurer-himmel.md');
  assert.ok(former.length >= 3);
  for (const form of former) {
    const traffar = events.filter(e => e.figure === form);
    assert.equal(traffar.length, 1, form);
    assert.ok(schema.includes(`"${form}"`), form);
    assert.ok(beslut.includes(`\`${traffar[0].id}\``), traffar[0].id);
  }
});

test('kometernas närbild: in, framme, ut och tillbaka i ordning, och tillbaka före sista steget', () => {
  const { moments } = JSON.parse(las('data/moments.json'));
  for (const m of moments.filter(x => x.scene === 'komet')) {
    const { close } = JSON.parse(las(m.track));
    assert.ok(close, m.event);
    assert.deepEqual([...close].sort((a, b) => a - b), close, m.event);
    assert.ok(close[0] >= 1200 && close[3] < m.steps.at(-1).at, m.event); // glidningen från klotets förra läge är klar, och slutbilden är hela klotet
  }
});

test('Halley är den enda kometen med avlång kärna, och då finns NASA:s mått bland källorna', () => {
  const { moments } = JSON.parse(las('data/moments.json'));
  const langa = moments.filter(m => m.scene === 'komet' && JSON.parse(las(m.track)).long);
  assert.deepEqual(langa.map(m => m.event), ['halleys-komet-over-england-1066']);
  assert.ok(langa[0].sources.includes('nasa-1p-halley'));
});
