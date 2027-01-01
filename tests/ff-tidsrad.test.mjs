// Raden under "Visste du?" (#5678): räknas fram för ALLA fun facts på alla fem språken och kontrolleras mot händelsernas egna fält,
// utan att använda samma räkning som koden: varje år i raden ska finnas i en händelse, alla händelser ska ha pågått hela det visade
// spannet, och världsdelen ska gälla varje händelses punkt. Kör: node --test tests/ff-tidsrad.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const url = p => JSON.stringify(new URL(`../${p}`, import.meta.url).href);
const byId = Object.fromEntries(json('data/events.json').events.map(e => [e.id, e]));
const { funfacts } = json('data/funfacts.json');

// En egen process per språk: språket väljs en gång när modulerna laddas
function lines(lang) {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import { readFileSync } from 'node:fs';
    globalThis.location = { search: '?lang=${lang}' };
    const { relationLine, relationLabel, commonRegion } = await import(${url('js/ff-tidsrad.js')});
    const { formatYear, ui } = await import(${url('js/model.js')});
    const read = p => JSON.parse(readFileSync(new URL(p), 'utf8'));
    const byId = Object.fromEntries(read(${url('data/events.json')}).events.map(e => [e.id, e]));
    console.log(JSON.stringify(read(${url('data/funfacts.json')}).funfacts.map(f => {
      const events = f.events.map(id => byId[id]), region = commonRegion(events);
      return { id: f.id, line: relationLine(f, byId), label: relationLabel(f, byId), region, place: region && ui('region.' + region),
        cirka: ui('time.approx').trim(), years: events.flatMap(e => [formatYear(e.start), formatYear(e.end ?? e.start)]) };
    })));
  `], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

const digits = s => (s.match(/\d+(?:[ \u00a0\u202f.,]\d{3})*/g) ?? []).map(d => d.replace(/\D/g, ''));
const approx = e => /[~?%uX]/.test(e.edtf ?? '') || !(e.precision >= 9);

for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
  test(`${lang}: varje fun fact får en rad som stämmer med händelserna`, () => {
    let timed = 0;
    for (const [i, r] of lines(lang).entries()) {
      const f = funfacts[i], events = f.events.map(id => byId[id]), where = `${lang} ${f.id}: "${r.line}"`;
      assert.equal(r.id, f.id);
      assert.ok(r.line && !/[{}]|undefined|NaN|ff\.relation/.test(r.line), `${where}: tom eller trasig`);
      const start = Math.max(...events.map(e => e.start)), end = Math.min(...events.map(e => e.end));
      // Utan gemensamt år (eller med bara en händelse) står bara relationen, utan påhittat år eller plats
      if (f.relation !== 'together' || events.length < 2) { assert.equal(r.line, r.label, where); continue; }
      timed++;
      assert.ok(start <= end, `${where}: kortet är märkt together men händelserna har inget gemensamt år`);
      assert.ok(r.line.startsWith(r.label), `${where}: börjar inte med relationen`);
      let rest = r.line.slice(r.label.length);
      if (r.place) {
        assert.ok(rest.endsWith(`, ${r.place}`), `${where}: världsdelen saknas`);
        rest = rest.slice(0, -r.place.length - 2);
      }
      const shown = digits(rest), known = new Set(r.years.flatMap(digits));
      assert.ok(shown.length >= 1 && shown.length <= 2, `${where}: väntade ett år eller ett spann`);
      for (const y of shown) assert.ok(known.has(y), `${where}: året ${y} finns inte i någon händelse (${[...known]})`);
      // Stämmer spannet med överlappet (avrundning för djup tid görs av formatYear, som finns i known)
      const ofStart = digits(r.years[events.findIndex(e => e.start === start) * 2]), ofEnd = digits(r.years[events.findIndex(e => e.end === end) * 2 + 1]);
      assert.equal(shown[0], ofStart[0], `${where}: spannet börjar inte där alla händelserna pågår`);
      assert.equal(shown.at(-1), ofEnd[0], `${where}: spannet slutar inte där någon händelse slutar`);
      assert.equal(rest.includes(r.cirka), events.some(approx), `${where}: "${r.cirka}" ska stå precis när något årtal är ungefärligt`);
    }
    assert.ok(timed >= 50, `bara ${timed} kort fick ett gemensamt år`);
  });
}

test('världsdelen visas bara när alla händelsernas punkter ligger i den', async () => {
  const { region } = await import('../js/model.js');
  for (const r of lines('sv')) {
    if (!r.region) continue;
    const f = funfacts.find(x => x.id === r.id);
    for (const id of f.events) {
      const [lon, lat] = byId[id].location.coordinates;
      assert.equal(region(lat, lon), r.region, `${r.id}: ${id} ligger inte i ${r.region}`);
    }
  }
});

test('exemplen: samma år, spann med cirka, gemensam världsdel och kort utan gemensamt år', () => {
  const by = Object.fromEntries(lines('sv').map(r => [r.id, r.line.replace(/\u00a0/g, ' ')]));
  assert.equal(by['nintendo-eiffel'], 'Samtidigt: 1889');
  assert.equal(by['coca-cola-frihetsgudinnan'], 'Samtidigt: 1886, Amerika');
  assert.equal(by['mammut-pyramid'], 'Händer nära i tid: cirka 2600 f.Kr.');
  assert.equal(by['oxford-tenochtitlan'], 'Händer nära i tid: cirka 1325–1521');
  assert.equal(by['fax-telefon'], 'Nära i tid: 33 år isär');
});
