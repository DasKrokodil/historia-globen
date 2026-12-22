// Tidsresenären (#472): spelreglerna i js/resa-rules.js, prövade mot den riktiga datan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stopsOf, cost, passport, destinations, job, reward, isMeanwhile } from '../js/resa-rules.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const config = read('data/resa.json');
const byId = Object.fromEntries(read('data/events.json').events.map(e => [e.id, e]));
const stops = stopsOf(config, byId, r => r === 'source-checked' || r === 'two-sources');

// Fast slumpföljd, så att ett fel går att upprepa
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('varje resmål i data/resa.json finns, är källkontrollerat och har en punkt', () => {
  assert.deepEqual(config.stops.filter(id => !stops.some(e => e.id === id)), []);
  assert.equal(new Set(config.stops).size, config.stops.length);
});

test('samtidigt på en annan världsdel kostar 1, annars 1–5', () => {
  for (const a of stops) for (const b of stops) {
    const price = cost(config, a, b);
    if (isMeanwhile(config, a, b)) assert.equal(price, 1);
    else assert.ok(price >= 1 && price <= 5);
  }
});

test('jobben har ett rätt svar bland tre eller fyra olika, och rätt ger mest energi', () => {
  const rnd = seeded(7);
  for (const here of stops) for (const turn of [1, 2]) {
    const q = job(config, stops, here, turn, rnd);
    assert.ok(q.options.length >= 3, `${here.id} ${q.kind}`);
    assert.equal(q.options.filter(e => e.id === q.answer.id).length, 1);
    assert.equal(reward(q, q.answer), 3);
    for (const e of q.options) if (e !== q.answer) assert.ok(reward(q, e) < 3);
    if (q.kind === 'meanwhile') assert.ok(isMeanwhile(config, here, q.answer));
  }
});

test('en resenär som alltid svarar rätt kommer hem', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rnd = seeded(seed);
    let here = stops[Math.floor(rnd() * stops.length)], energy = config.startEnergy;
    const visited = [here];
    while (!passport(config, visited).full) {
      energy += 3;
      const next = destinations(config, stops, visited, here, rnd).filter(d => d.cost <= energy).sort((a, b) => a.cost - b.cost);
      assert.ok(next.length, `fast vid ${here.id} (frö ${seed})`);
      const had = passport(config, visited);
      const gives = x => { const now = passport(config, [...visited, x.event]); return now.regions.size > had.regions.size || now.ages.size > had.ages.size; };
      const d = next.find(gives) ?? next[0];
      energy -= d.cost; here = d.event; visited.push(here);
      assert.ok(visited.length <= stops.length);
    }
  }
});
