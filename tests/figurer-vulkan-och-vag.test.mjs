// Vulkanfigurerna i animationerna (#4904): varje form har en händelse med animation, en rad i beslutsfilen, och kameran är ute innan scenen börjar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const kod = las('js/figurer-vulkan-och-vag.js');
const former = [...kod.matchAll(/^ {4}'?([a-z-]+)'?\(fig\) \{/gm)].map(m => m[1]);
const { RORLIGA } = await import('../js/figurer-vulkan-och-vag.js'), rorliga = [...RORLIGA.keys()];
const { events } = JSON.parse(las('data/events.json')), { moments } = JSON.parse(las('data/moments.json'));

test('varje rörlig form finns, hör till en händelse med animation och står i beslutsfilen', () => {
  assert.deepEqual([...new Set([...RORLIGA.entries()].flat())].sort(), [...former].sort()); // figuren på kartan och formen i animationen, som kan skilja sig
  const beslut = las('docs/beslut/2026-12-25-figurer-vulkaner-4904.md');
  for (const form of rorliga) {
    const traffar = events.filter(e => e.figure === form);
    assert.equal(traffar.length, 1, form);
    assert.ok(moments.some(m => m.event === traffar[0].id && m.type === 'animation'), traffar[0].id);
    assert.ok(beslut.includes(`\`${form}\`, \`${traffar[0].id}\``), form);
  }
});

test('utbrottet hinner synas innan scenens rörelse börjar, och bildtexten säger att figuren är förenklad', () => {
  for (const e of events.filter(x => rorliga.includes(x.figure))) {
    const post = moments.find(m => m.event === e.id && m.type === 'animation'), { play } = JSON.parse(las(post.track));
    assert.ok(play[0] >= 4800, `${e.id}: ${play[0]}`);
    assert.ok(post.steps[1].at >= play[0], `${e.id}: andra steget kommer medan kameran är nära`);
    for (const [sprak, ord] of Object.entries({ sv: /förenklad/, en: /simplified/, de: /vereinfacht/, es: /simplificada/, fr: /simplifiée/ })) assert.match(post.caption[sprak], ord, `${e.id} ${sprak}`);
  }
});
