// Mars landningsplatser (#3739): längdkonverteringen och att varje post ligger där källorna säger.
// NASA/PDS ODE anger längd i 0–360° Ö, kartan är −180 till 180 (docs/beslut/2026-12-18-mars-i-dialogen.md): längd över 180 minskas med 360.
// Värdena i tabellen är ODE:s (öppnade 2026-12-18), inte datans; provet låser att datan är rätt omräknad ur dem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const space = JSON.parse(readFileSync(new URL('../data/rymd.json', import.meta.url), 'utf8'));
const ODE = { // post-id: [bredd, längd 0–360° Ö]
  'viking-1-landningsplats': [22.269, 312.049],
  'viking-2-landningsplats': [47.668, 134.280],
  'mars-pathfinder-landningsplats': [19.095, 326.747],
  'spirit-landningsplats': [-14.571892, 175.47848],
  'opportunity-landningsplats': [-1.9483, 354.47417],
  'phoenix-landningsplats': [68.22, 234.25],
  'curiosity-landningsplats': [-4.59, 137.44],
};
const toMapLon = lon => Math.round((lon > 180 ? lon - 360 : lon) * 1e5) / 1e5;

test('längd 0–360° Ö blir −180 till 180 på kartan', () => {
  assert.equal(toMapLon(312.049), -47.951);
  assert.equal(toMapLon(175.47848), 175.47848); // under 180 oförändrad
  assert.equal(toMapLon(180), 180);
  assert.equal(toMapLon(180.5), -179.5);
});

test('varje Mars-post ligger på ODE:s punkt omräknad till kartans längd', () => {
  const items = space.items.filter(i => i.body === 'mars');
  for (const [id, [lat, lon]] of Object.entries(ODE)) {
    const item = items.find(i => i.id === id);
    assert.ok(item, `posten ${id} saknas`);
    assert.ok(Math.abs(item.coord[0] - toMapLon(lon)) < 1e-4, `${id}: längd ${item.coord[0]}, väntade ${toMapLon(lon)}`);
    assert.ok(Math.abs(item.coord[1] - lat) < 1e-4, `${id}: bredd ${item.coord[1]}, väntade ${lat}`);
    assert.ok(item.coord[0] >= -180 && item.coord[0] <= 180 && item.coord[1] >= -90 && item.coord[1] <= 90);
  }
});

test('two-sources kräver två källor för koordinaten, och osäkerheten står öppet', () => {
  for (const i of space.items.filter(i => i.body === 'mars')) {
    assert.ok(i.coordSources?.length >= 1, `${i.id}: coordSources saknas`);
    if (i.review === 'two-sources') assert.ok(new Set(i.coordSources).size >= 2, `${i.id}: two-sources med en källa`);
    assert.ok(i.coordSources.every(s => i.sources.includes(s)), `${i.id}: coordSources utanför sources`);
    assert.ok(i.checkNote?.includes('Kontrollerat 2026-12-18'), `${i.id}: checkNote saknar kontrolldatum`);
  }
  // Viking 2 och Pathfinder: källorna skiljer sig mer än en bildpunkt, så nivån är inte two-sources och noten säger det
  for (const id of ['viking-2-landningsplats', 'mars-pathfinder-landningsplats']) {
    const i = space.items.find(x => x.id === id);
    assert.equal(i.review, 'source-checked');
    assert.ok(i.note?.sv.includes('Källorna skiljer sig'), `${id}: noten säger inte att källorna skiljer sig`);
  }
  // Phoenix: NSSDCA:s värde är nominellt och räknas inte; two-sources vilar på ODE och GISS
  const phoenix = space.items.find(x => x.id === 'phoenix-landningsplats');
  assert.deepEqual([...phoenix.coordSources].sort(), ['nasa-giss-mars24-landare', 'nasa-pds-ode-mars-landningsplatser']);
});

// #3740: Perseverance, InSight och Zhurong finns inte i ODE-listan; koordinaten är NASA GISS Mars24:s (öppnad 2026-12-18), två decimaler.
const GISS = { // post-id: [bredd, längd 0–360° Ö]
  'perseverance-landningsplats': [18.44, 77.45],
  'insight-landningsplats': [4.50, 135.62],
  'tianwen-1-landningsplats': [25.07, 109.93],
};

test('Perseverance, InSight och Tianwen-1 ligger på GISS-punkten och är source-checked med en källa för koordinaten', () => {
  const items = space.items.filter(i => i.body === 'mars');
  for (const [id, [lat, lon]] of Object.entries(GISS)) {
    const item = items.find(i => i.id === id);
    assert.ok(item, `posten ${id} saknas`);
    assert.ok(Math.abs(item.coord[0] - toMapLon(lon)) < 1e-4 && Math.abs(item.coord[1] - lat) < 1e-4, `${id}: ${item.coord}`);
    // Wikipedia ger samma värde men är inte oberoende av NASA, och ingen NSSDCA-sida har koordinaten: aldrig two-sources
    assert.equal(item.review, 'source-checked', `${id}: bara en oberoende koordinatkälla`);
    assert.deepEqual(item.coordSources, ['nasa-giss-mars24-landare']);
    assert.ok(item.sources.includes('usgs-gazetteer-mars-namn'));
  }
});

test('händelserna för #3740 har uppskjutningsplatsen som plats och Mars-posten pekar på dem', () => {
  const events = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url), 'utf8'));
  const list = events.events ?? events;
  for (const [ev, place] of [['perseverance-landar-i-jezero', 'Cape Canaveral'], ['insight-landar-pa-elysium-planitia', 'Vandenberg'], ['tianwen-1-landar-i-utopia-planitia', 'Wenchang']]) {
    const e = list.find(x => x.id === ev);
    assert.ok(e, `${ev} saknas`);
    assert.equal(e.category, 'rymden');
    assert.ok(e.place.sv.includes(place), `${ev}: platsen ${e.place.sv}`);
    assert.ok(space.items.some(i => i.eventId === ev && i.body === 'mars'), `${ev} saknar Mars-post`);
  }
});
