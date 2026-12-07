// Världsindelningen region() (#630): geografin går före politiken (docs/beslut/2026-11-06-varldsdelar-geografi-630.md).
// Kontrollerar också validerarens Python-regel och elevuppdragets anrop (#1114).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { region } from '../js/model.js';
import { eventRegion } from '../js/uppdrag-rules.js';

// [namn, lat, lon, världsdel]
const PLACES = [
  ['Guam (Hagåtña)', 13.47, 144.75, 'Oceanien'],
  ['Saipan', 15.18, 145.75, 'Oceanien'],
  ['Nan Madol, Pohnpei', 6.84, 158.33, 'Oceanien'],
  ['Palau', 7.5, 134.6, 'Oceanien'],
  ['Rapa Nui', -27.11, -109.36, 'Oceanien'],
  ['Honolulu', 21.31, -157.86, 'Oceanien'],
  ['Tahiti', -17.65, -149.43, 'Oceanien'],
  ['Tokyo', 35.68, 139.69, 'Asien'],
  ['Okinawa', 26.21, 127.68, 'Asien'],
  ['Manila', 14.6, 120.98, 'Asien'],
  ['Mindanao, östkusten', 7.0, 126.5, 'Asien'],
  ['Taipei', 25.03, 121.57, 'Asien'],
  ['Lima', -12.05, -77.04, 'Amerika'],
  ['Galápagos', -0.74, -90.31, 'Amerika'],
  ['Juan Fernández', -33.64, -78.83, 'Amerika'],
];

test('platserna i #630 hamnar i rätt världsdel', () => {
  for (const [name, lat, lon, want] of PLACES) assert.equal(region(lat, lon), want, name);
});

test('js/model.js och tools/tackningsrapport.py delar in lika', () => {
  const points = [];
  for (let lat = -60; lat <= 75; lat += 2.5) for (let lon = -180; lon < 180; lon += 2.5) points.push([lat, lon]);
  const py = `
import importlib.util, json, sys
spec = importlib.util.spec_from_file_location('tr', 'tools/tackningsrapport.py')
tr = importlib.util.module_from_spec(spec); spec.loader.exec_module(tr)
print(json.dumps([tr.region(lat, lon) for lat, lon in json.load(sys.stdin)]))`;
  const r = spawnSync('python3', ['-c', py], { input: JSON.stringify(points), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const pyRegions = JSON.parse(r.stdout);
  const diff = points.filter(([lat, lon], i) => region(lat, lon) !== pyRegions[i]);
  assert.deepEqual(diff, [], 'punkter där JavaScript och Python skiljer sig');
});

// Återanvänd koordinater ur repots data för de namngivna gränsfallen, inte nya geografiska uppgifter.
const events = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url), 'utf8')).events;
const edgeIds = ['sexdagarskriget', 'hagia-sofia-byggs-532', 'sintashta-stridsvagnar', 'mammutar-wrangel',
  'sovjetunionens-upplosning', 'nortontraditionen', 'ostgronlandsmalet', 'alltinget-grundas'];
const edgePoints = PLACES.map(([, lat, lon]) => [lat, lon]); // bland annat Honolulu/Hawaii
for (const id of edgeIds) {
  const event = events.find(e => e.id === id);
  assert.ok(event?.location?.type === 'Point', `${id}: gränsfallet behöver en punkt`);
  const [lon, lat] = event.location.coordinates;
  edgePoints.push([lat, lon]);
}
// Syntetiska punkter på och strax intill kodens gränser, inte exakta ortskoordinater.
// Bosporen/Istanbul, Ural (Moskva/Jekaterinburg), datumlinjen (Wrangel/Alaska) och övriga jämförelser.
const latitudes = [-90, -36, -10, 22, 30, 31.5, 33.5, 35, 36, 37.5, 41, 44.5, 50, 68, 90];
const longitudes = [-180, -168, -125, -105, -25, -20, -10, -1.5, 11.5, 28.9, 28.97, 32.5, 40, 52, 60, 60.19, 110, 130, 160, 180];
for (const lat of latitudes) for (const lon of longitudes) {
  for (const dy of [-0.0001, 0, 0.0001]) for (const dx of [-0.0001, 0, 0.0001]) {
    if (Math.abs(lat + dy) <= 90 && Math.abs(lon + dx) <= 180) edgePoints.push([lat + dy, lon + dx]);
  }
}
for (const lat of [0, 10, 20, 29, 30, 31, 31.4999]) {
  for (const dx of [-0.0001, 0, 0.0001]) edgePoints.push([lat, 32.5 + (30 - lat) * 0.62 + dx]);
}

// Grönlands östkust öster om -25 hör till Amerika, Island till Europa (#1135). Koordinaterna är händelsernas egna.
test('Östgrönlandsmålet räknas till Amerika och Alltinget till Europa (#1135)', () => {
  for (const [id, want] of [['ostgronlandsmalet', 'Amerika'], ['alltinget-grundas', 'Europa']]) {
    const [lon, lat] = events.find(e => e.id === id).location.coordinates;
    assert.equal(region(lat, lon), want, id);
  }
});

// Rättningarna i #1334 och de beslutade fallen i #630 som inte får ändras. Koordinaterna är händelsernas egna.
const EVENT_REGIONS = [
  ['fogo-utbrottet-1680', 'Afrika'], // Kap Verde
  ['perserkrigen', 'Asien'], ['joniska-upproret', 'Asien'], ['slaget-vid-lade', 'Asien'],
  ['slaget-vid-granikos', 'Asien'], ['lydiska-mynt', 'Asien'], // västra Mindre Asien
  ['rodriguessolitaren-dor-ut', 'Afrika'], ['dronten-sista-gangen', 'Afrika'], // Maskarenerna
  ['gallipolifalttaget', 'Europa'], ['vulkanutbrottet-pa-thera', 'Europa'],
  ['vapenstillestand-egypten-israel-1949', 'Europa'], // Gallipoli, Thera och Rhodos stannar i Europa
  ['hagia-sofia-byggs-532', 'Europa'], ['konstantinopels-fall', 'Europa'], // Istanbul (#630)
  ['sexdagarskriget', 'Asien'], ['justinianska-pesten-nar-egypten', 'Asien'], // Sinai (#630)
  ['alltinget-grundas', 'Europa'], ['ostgronlandsmalet', 'Amerika'], ['harar-adals-huvudstad', 'Afrika'],
];
test('världsdelarna i #1334 är rättade och de beslutade fallen oförändrade', () => {
  for (const [id, want] of EVENT_REGIONS) {
    const event = events.find(e => e.id === id);
    assert.ok(event?.location?.type === 'Point', `${id}: behöver en punkt`);
    const [lon, lat] = event.location.coordinates;
    assert.equal(region(lat, lon), want, id);
  }
});
// Syntetiska punkter kring de nya gränserna (#1334): Atlantöarna, Maskarenerna, Adenviken och Anatoliens kustlinje.
for (const lat of [-22, -3, 12, 13, 18, 36, 36.6, 40.45, 40.5]) for (const lon of [-32, -26, -25, -20, 26.5, 27.2, 45, 52, 64]) {
  for (const dy of [-0.0001, 0, 0.0001]) for (const dx of [-0.0001, 0, 0.0001]) edgePoints.push([lat + dy, lon + dx]);
}
for (let lat = 36.5; lat <= 40.6; lat += 0.05) for (let lon = 25.8; lon <= 28.0; lon += 0.05) edgePoints.push([lat, lon]);

// Kaukasus (#2010): huvudkammen skiljer Europa (norr) från Asien (söder). Händelsernas egna koordinater, och städernas
// ur engelska Wikipedia (öppnad 2026-11-20).
const CAUCASUS_EVENTS = [['majkopkurganen', 'Europa'], ['gravfaltet-i-naltjik', 'Europa'], ['vagnshjulen-i-novokorsunskaja', 'Europa']];
const CAUCASUS_PLACES = [
  ['Vladikavkaz', 43.04, 44.6775, 'Europa'], ['Groznyj', 43.3125, 45.6986, 'Europa'], ['Stavropol', 45.05, 41.9833, 'Europa'],
  ['Krasnodar', 45.0333, 38.9667, 'Europa'], ['Machatjkala', 42.9825, 47.505, 'Europa'],
  ['Tbilisi', 41.7225, 44.7925, 'Asien'], ['Jerevan', 40.1778, 44.5128, 'Asien'], ['Baku', 40.3756, 49.8325, 'Asien'],
  ['Kutaisi', 42.25, 42.7, 'Asien'], ['Sotji (söder om kammen)', 43.5853, 39.7203, 'Asien'],
];
// Kammens punkter, samma som CAUCASUS_CREST i js/model.js (kontrolleras här mot linjen, inte som ny geografi)
const CREST = [[44.89, 37.32], [43.94, 39.9], [43.24, 41.73], [43.36, 42.44], [43.01, 43.17],
  [42.7, 44.52], [42.57, 45.32], [41.22, 47.86], [41.02, 48.3], [40.46, 49.96]];
test('norra Kaukasus räknas till Europa och sidan söder om huvudkammen till Asien (#2010)', () => {
  for (const [id, want] of CAUCASUS_EVENTS) {
    const [lon, lat] = events.find(e => e.id === id).location.coordinates;
    assert.equal(region(lat, lon), want, id);
  }
  for (const [name, lat, lon, want] of CAUCASUS_PLACES) assert.equal(region(lat, lon), want, name);
  // Strax norr och söder om varje brytpunkt och mitt emellan dem (bara där kammen ligger norr om 41° N)
  for (let i = 0; i < CREST.length; i++) {
    const pts = [CREST[i]];
    if (i > 0) pts.push([(CREST[i - 1][0] + CREST[i][0]) / 2, (CREST[i - 1][1] + CREST[i][1]) / 2]);
    for (const [lat, lon] of pts) {
      if (lat - 0.01 < 41) continue;
      assert.equal(region(lat + 0.01, lon), 'Europa', `norr om kammen ${lat}, ${lon}`);
      assert.equal(region(lat - 0.01, lon), 'Asien', `söder om kammen ${lat}, ${lon}`);
    }
  }
  // Utanför kammens ändar gäller de gamla reglerna: Krim i Europa, Kaspiska havets östra strand söder om 44,5° N i Asien
  assert.equal(region(44.5, 34.0), 'Europa', 'Krim');
  assert.equal(region(43.5, 52.0), 'Asien', 'östra Kaspiska stranden');
  assert.equal(region(45.0, 52.0), 'Europa', 'norr om 44,5° N öster om Kaspiska havet');
});
for (const [lat, lon] of CREST) {
  for (const dy of [-0.0001, 0, 0.0001]) for (const dx of [-0.0001, 0, 0.0001]) edgePoints.push([lat + dy, lon + dx]);
}
for (let lat = 40.0; lat <= 45.5; lat += 0.1) for (let lon = 37.0; lon <= 50.5; lon += 0.1) edgePoints.push([lat, lon]);
for (const [, lat, lon] of CAUCASUS_PLACES) edgePoints.push([lat, lon]);

// Svartahavskusten och Bosporen (#2017). Orterna och kustpunkterna ur Natural Earth 1:10m (ne_10m_populated_places_simple och
// ne_10m_admin_0_countries, hämtade 2026-11-20 från github.com/nvkelso/natural-earth-vector), inte ur minnet.
const ANATOLIA_PLACES = [
  ['Sinop', 42.023, 35.153, 'Asien'], ['Samsun', 41.28, 36.3437, 'Asien'], ['Bafra', 41.5682, 35.9069, 'Asien'],
  ['Zonguldak', 41.4304, 31.78, 'Asien'], ['Kastamonu', 41.389, 33.783, 'Asien'], ['Ankara', 39.9292, 32.8624, 'Asien'],
  ['Trabzon', 40.98, 39.72, 'Asien'], ['Istanbul (europeiska sidan)', 41.0176, 28.9743, 'Europa'], ['Edirne', 41.6704, 26.57, 'Europa'],
  ['Kırklareli', 41.743, 27.226, 'Europa'], ['Lüleburgaz', 41.4067, 27.3552, 'Europa'],
  // Kustpunkter där Bosporen är smalast: Trakiens strand (Europa) och Anatoliens (Asien)
  ['Trakien 41,1415', 41.1415, 29.0574, 'Europa'], ['Trakien 41,1302', 41.1302, 29.0706, 'Europa'], ['Trakien 41,2353', 41.2353, 29.1092, 'Europa'],
  ['Anatolien 41,1528', 41.1528, 29.0691, 'Asien'], ['Anatolien 41,0383', 41.0383, 29.0261, 'Asien'], ['Anatolien 41,2119', 41.2119, 29.1301, 'Asien'],
  // Norr om havet: Krim och Donaudeltat ändras inte
  ['Krims sydspets', 44.39, 33.75, 'Europa'], ['Donaudeltat', 45.16, 29.65, 'Europa'],
];
test('norra Anatolien vid Svarta havet räknas till Asien, Trakien och Istanbuls europeiska sida till Europa (#2017)', () => {
  for (const [name, lat, lon, want] of ANATOLIA_PLACES) assert.equal(region(lat, lon), want, name);
  // Händelserna i Istanbul ligger kvar i Europa
  for (const id of ['hagia-sofia-byggs-532', 'konstantinopels-fall', 'plundringen-av-konstantinopel-1204', 'armeniska-folkmordet']) {
    const [lon, lat] = events.find(e => e.id === id).location.coordinates;
    assert.equal(region(lat, lon), 'Europa', id);
  }
});
for (const [, lat, lon] of ANATOLIA_PLACES) edgePoints.push([lat, lon]);
for (let lat = 40.9; lat <= 43.5; lat += 0.02) for (let lon = 28.8; lon <= 37.5; lon += 0.05) edgePoints.push([lat, lon]);
for (const lat of [41, 43.2]) for (const lon of [29.0, 33.0, 37.32]) {
  for (const dy of [-0.0001, 0, 0.0001]) for (const dx of [-0.0001, 0, 0.0001]) edgePoints.push([lat + dy, lon + dx]);
}

// Ett glest nät fångar också skillnader bortom de uttryckliga gränsfallen.
for (let lat = -60; lat <= 75; lat += 2.5) for (let lon = -180; lon < 180; lon += 2.5) edgePoints.push([lat, lon]);

test('validerarens region_of och region ger samma svar på kodgränser och platser (#1114)', t => {
  // Import av hela validate-site.py skulle köra hela byggets validering och avsluta processen.
  // Kör dess verkliga funktionsdefinition via Pythons AST, utan kopierad regel i testet.
  const py = `
import ast, json, pathlib, sys
path = pathlib.Path('scripts/validate-site.py')
tree = ast.parse(path.read_text(encoding='utf-8'), filename=str(path))
function = next(node for node in tree.body if isinstance(node, ast.FunctionDef) and node.name == 'region_of')
namespace = {}
exec(compile(ast.Module(body=[function], type_ignores=[]), str(path), 'exec'), namespace)
print(json.dumps([namespace['region_of'](lat, lon) for lat, lon in json.load(sys.stdin)]))`;
  const r = spawnSync('python3', ['-c', py], { cwd: new URL('../', import.meta.url), input: JSON.stringify(edgePoints), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const python = JSON.parse(r.stdout);
  assert.equal(python.length, edgePoints.length);
  for (const [i, [lat, lon]] of edgePoints.entries()) assert.equal(python[i], region(lat, lon), `lat=${lat}, lon=${lon}`);
  t.diagnostic(`${edgePoints.length} punkter jämförda mellan JavaScript och Python`);
});

test('tools/tackningsrapport.py ger samma svar på kodgränserna, även längs Kaukasus (#2010)', () => {
  const py = `
import importlib.util, json, sys
spec = importlib.util.spec_from_file_location('tr', 'tools/tackningsrapport.py')
tr = importlib.util.module_from_spec(spec); spec.loader.exec_module(tr)
print(json.dumps([tr.region(lat, lon) for lat, lon in json.load(sys.stdin)]))`;
  const r = spawnSync('python3', ['-c', py], { cwd: new URL('../', import.meta.url), input: JSON.stringify(edgePoints), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const python = JSON.parse(r.stdout);
  for (const [i, [lat, lon]] of edgePoints.entries()) assert.equal(python[i], region(lat, lon), `lat=${lat}, lon=${lon}`);
});

test('eventRegion använder samma indelning för båda koordinatformerna (#1114)', () => {
  for (const [lat, lon] of edgePoints) {
    const want = region(lat, lon);
    assert.equal(eventRegion({ location: { type: 'Point', coordinates: [lon, lat] } }), want, `Point: ${lat}, ${lon}`);
    assert.equal(eventRegion({ _lat: lat, _lon: lon }), want, `laddad punkt: ${lat}, ${lon}`);
  }
  assert.equal(eventRegion({ location: { type: 'Polygon', coordinates: [] } }), null);
  assert.equal(eventRegion({ _lat: NaN, _lon: 10 }), null);
});

// Aleuterna och Pribiloföarna är Amerika, Tjuktjerhalvön och Wrangelön Asien (#2898). Händelsernas egna koordinater.
test('Aleuterna och Pribiloföarna räknas till Amerika, Wrangelön till Asien (#2898)', () => {
  for (const [id, want] of [['boplatsen-pa-anangula', 'Amerika'], ['sista-mammutarna-pa-saint-paul', 'Amerika'], ['mammutar-wrangel', 'Asien']]) {
    const e = events.find(x => x.id === id);
    assert.ok(e?.location?.type === 'Point', `${id}: behöver en punkt`);
    const [lon, lat] = e.location.coordinates;
    assert.equal(region(lat, lon), want, id);
  }
});

// Syntetiska punkter (inga ortskoordinater): Tjuktjerhalvön väster om datumlinjen, Sankt Lawrence-ön strax söder om gränsen.
test('Tjuktjerhalvön är Asien och Sankt Lawrence-ön Amerika (#2898)', () => {
  assert.equal(region(66, -170), 'Asien');
  assert.equal(region(64.5, -173), 'Asien');
  assert.equal(region(63.5, -170.5), 'Amerika');
});

// Cypern (beslut DasKrokodil 2026-12-07, #1832): hela ön är Europa, också norr om 35° N och Norra Cypern. Orterna är ur Natural Earth 1:10m.
test('hela Cypern är Europa, men Levantkusten och Anatolien är Asien (#1832)', () => {
  for (const [name, lat, lon] of [['Nicosia', 35.17, 33.36], ['Paphos', 34.77, 32.43], ['Famagusta', 35.12, 33.94], ['Kyrenia', 35.34, 33.32], ['Karpasia', 35.68, 34.58], ['Akrotiri', 34.58, 32.95]])
    assert.equal(region(lat, lon), 'Europa', name);
  for (const [name, lat, lon] of [['Latakia', 35.52, 35.78], ['Beirut', 33.89, 35.5], ['Mersin', 36.8, 34.64], ['Alanya', 36.54, 32.0]])
    assert.equal(region(lat, lon), 'Asien', name);
});
