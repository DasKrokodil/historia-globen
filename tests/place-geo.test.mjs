// Tryck på en plats (#1161): platsen under en punkt, gränsrutan för inramning i Platt vy och när konturerna ritas.
// Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeAt, placeBounds, inGeometry, edgeKm, placeEvents, inPlace, inNeighbour, inSibling, COAST_MARGIN_KM, INCLUDE_MAX_KM, linkIncludeEvents } from '../js/place-geo.js';
import { entry } from '../js/layers/places.js';

const square = (id, w, s, e, n) => ({ id, boundary: { geometry: { type: 'Polygon', coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]] } } });
const real = linkIncludeEvents(JSON.parse(readFileSync(new URL('../data/platser.json', import.meta.url), 'utf8')).places); // som loadPlaces (#2333)
const place = id => real.find(p => p.id === id);

test('platsen under en punkt är den vars gräns innehåller punkten, annars null', () => {
  const places = [square('a', 0, 0, 10, 10), square('b', 20, 0, 30, 10)];
  assert.equal(placeAt(places, 5, 5).id, 'a');
  assert.equal(placeAt(places, 25, 5).id, 'b');
  assert.equal(placeAt(places, 15, 5), null, 'mellan platserna');
  assert.equal(placeAt(places, 5, 15), null, 'utanför rutan');
  assert.equal(placeAt([], 5, 5), null);
});

test('ligger punkten inom flera platser väljs den minsta, oavsett ordning', () => {
  const land = square('land', 0, 0, 10, 10), landskap = square('landskap', 4, 4, 6, 6);
  assert.equal(placeAt([land, landskap], 5, 5).id, 'landskap');
  assert.equal(placeAt([landskap, land], 5, 5).id, 'landskap');
  assert.equal(placeAt([land, landskap], 1, 1).id, 'land', 'utanför landskapet gäller landet');
});

test('ett hål i gränsen räknas som utanför, och kustmarginalen gäller inte för tryck', () => {
  const ring = (w, s, e, n) => [[w, s], [e, s], [e, n], [w, n], [w, s]];
  const withHole = { id: 'h', boundary: { geometry: { type: 'Polygon', coordinates: [ring(0, 0, 10, 10), ring(4, 4, 6, 6)] } } };
  assert.equal(placeAt([withHole], 5, 5), null);
  assert.equal(placeAt([withHole], 1, 1).id, 'h');
  assert.equal(placeAt([square('a', 0, 0, 10, 10)], 10.05, 5), null, 'strax utanför gränsen är inte platsen');
});

test('Grönland och Aotearoa hittas på riktiga punkter i datan, och havet runt dem ger ingen plats', () => {
  assert.equal(placeAt(real, -40, 72)?.id, 'gronland', 'inlandsisen');
  // 1:50m-kusten är grov: Nuuk ligger 1 km utanför linjen. Ett tryck räknar bara det som konturen visar (ingen kustmarginal).
  assert.equal(placeAt(real, -51.72, 64.18), null, 'Nuuk ligger precis utanför den ritade gränsen');
  assert.equal(placeAt(real, -21.9, 64.15)?.id, 'island', 'Reykjavik ligger på Island, inte på Grönland');
  assert.equal(placeAt(real, -30, 60), null, 'Atlanten sydost om Grönland');
  assert.equal(placeAt(real, 174.76, -36.85)?.id, 'aotearoa', 'Auckland');
  assert.equal(placeAt(real, 174.78, -41.29)?.id, 'aotearoa', 'Wellington');
  assert.equal(placeAt(real, 160, -40), null, 'Tasmanhavet');
});

test('gränsrutan viks upp kring platsens mitt, så att datumgränsen inte gör Aotearoa 340 grader bred', () => {
  const nz = placeBounds(place('aotearoa'));
  assert.ok(nz.east - nz.west < 30, `Aotearoa är ${nz.east - nz.west} grader bred`);
  assert.ok(nz.west > 160 && nz.east < 190, 'longituderna är uppvikta kring 174 grader (Chathamöarna ligger över 180)');
  assert.ok(nz.south < -46 && nz.north > -35);
  const gl = placeBounds(place('gronland'));
  assert.ok(gl.west < -70 && gl.east > -15 && gl.north > 80 && gl.south < 61);
  // Utan egen mitt används platsens view.center; en ruta som korsar datumgränsen får en ostlig kant över 180
  const across = { view: { center: [0, 179] }, boundary: { geometry: { type: 'Polygon', coordinates: [[[170, -5], [-170, -5], [-170, 5], [170, 5], [170, -5]]] } } };
  const b = placeBounds(across);
  assert.equal(b.west, 170);
  assert.equal(b.east, 190);
});

test('lagret ritar konturerna bara utanför Fokus och inzoomat, och platsen man följer som förut', () => {
  const { layer, enabled, update } = entry();
  const s = extra => ({ focus: null, labels: { placeHints: true }, ...extra });
  const hints = state => { update(state); return layer.hints; };
  assert.equal(hints(s()), true, 'inzoomat i vanligt läge');
  assert.equal(hints(s({ labels: { placeHints: false } })), false, 'utzoomat');
  assert.equal(hints(s({ labels: {} })), false);
  assert.equal(hints(s({ focus: { type: 'war' } })), false, 'inte i Fokus');
  assert.equal(hints(s({ focus: { type: 'theme' } })), false);
  assert.equal(enabled(s()), false, 'valen i Lager styr inte konturerna runt platserna med kort');
  assert.equal(enabled(s({ focus: { type: 'war' } })), false);
  assert.equal(enabled(s({ focus: { type: 'place', place: place('gronland') } })), true, 'platsen man följer ritas som förut');
  update(s({ focus: { type: 'place', place: place('aotearoa') } }));
  assert.equal(layer.hints, false, 'i Fokus på en plats ritas bara den platsen');
  assert.equal(layer.place.id, 'aotearoa');
  update(s());
  assert.equal(layer.place, null);
});

test('ritar lagret något? Bara med platser som har kort: tomt kort-lista ritar inget', () => {
  const { layer } = entry();
  const calls = [];
  const ctx = { save: () => calls.push('save'), restore() {}, stroke: () => calls.push('stroke'), set lineJoin(v) {}, set strokeStyle(v) {}, set lineWidth(v) {}, setLineDash() {}, fill() {} };
  globalThis.Path2D ??= class { moveTo() {} lineTo() {} closePath() {} };
  layer.hints = true;
  layer.drawOverlay(ctx, 4096, 2048);
  assert.deepEqual(calls, [], 'inga platser med kort');
  layer.cards = [place('gronland'), place('aotearoa')];
  layer.drawOverlay(ctx, 4096, 2048);
  assert.equal(calls.filter(c => c === 'stroke').length, 4, 'en kant och en kontur per plats');
  calls.length = 0;
  layer.hints = false;
  layer.drawOverlay(ctx, 4096, 2048);
  assert.deepEqual(calls, [], 'inget utan hints och utan platsen man följer');
});

test('platsen som ett turssteg öppnar ritas som i Fokus utan att något Fokus pågår, och konturerna runt platserna visas då inte (#1163)', () => {
  const { layer, update } = entry();
  const calls = [];
  const texts = [];
  // Huvudstadens fyrkant och namn (#3182) ritas med fillRect och fillText; namnen samlas i texts
  const ctx = { save: () => calls.push('save'), restore() {}, stroke: () => calls.push('stroke'), fill: () => calls.push('fill'), set lineJoin(v) {}, set strokeStyle(v) {}, set fillStyle(v) {}, set lineWidth(v) {}, setLineDash() {},
    translate() {}, scale() {}, fillRect() {}, strokeRect() {}, strokeText() {}, fillText: s => texts.push(s), set font(v) {}, set textAlign(v) {}, set textBaseline(v) {} };
  globalThis.Path2D ??= class { moveTo() {} lineTo() {} closePath() {} };
  layer.cards = [place('gronland'), place('aotearoa')];
  // Under en tur räknar render.js inte ut några konturer (placeHints är av), men turens steg sätter step
  update({ focus: null, labels: { placeHints: false } });
  layer.step = place('gronland');
  layer.drawOverlay(ctx, 4096, 2048);
  // Konturen är en mörk kant och en ljus kärna (#1641), som markeringarna runt platser med kort
  assert.deepEqual(calls.filter(c => c !== 'save'), ['fill', 'stroke', 'stroke'], 'platsen i steget ritas med fyllning och kontur, som i Fokus');
  // Ett Fokus på en annan plats går före steget
  calls.length = 0;
  layer.enabled = true;
  update({ focus: { type: 'place', place: place('aotearoa') }, labels: {}, year: 2000 });
  layer.drawOverlay(ctx, 4096, 2048);
  assert.equal(calls.filter(c => c === 'fill').length, 1);
  assert.equal(layer.place.id, 'aotearoa');
  // Dagens huvudstad (#3182) ritas bara i Fokus, inte i turens steg
  assert.deepEqual(texts, ['Wellington'], 'Fokus på Aotearoa ritar Wellington');
  // Steg 2 (#3182): år 1850 var Auckland huvudstad (1841–1865), och dagens Wellington (från 1865) ritas inte
  texts.length = 0;
  update({ focus: { type: 'place', place: place('aotearoa') }, labels: {}, year: 1850 });
  layer.drawOverlay(ctx, 4096, 2048);
  assert.deepEqual(texts, ['Auckland'], 'år 1850 ritas Auckland');
  // När steget slutar (closeStep sätter step till null) ritas ingenting utan Fokus
  calls.length = 0;
  layer.enabled = false; layer.step = null;
  update({ focus: null, labels: { placeHints: false } });
  layer.drawOverlay(ctx, 4096, 2048);
  assert.deepEqual(calls, []);
});

test('inGeometry är oförändrad: en punkt i en polygon och en utanför', () => {
  const g = square('x', 0, 0, 1, 1).boundary.geometry;
  assert.equal(inGeometry(g, 0.5, 0.5), true);
  assert.equal(inGeometry(g, 2, 2), false);
});

// Datumlinjen (#1268): länder som Ryssland, Fiji och USA ligger på båda sidor om 180 grader. Gränserna delas vid 180 i datan
// (tools/platser_gransar.py), och place-geo.js skyddar ändå mot en ring som hoppar. Fallen delas med
// tests/platser-granser-test.py, som kör kopian i scripts/validate-site.py, så att de två inte glider isär.
const dl = JSON.parse(readFileSync(new URL('./fixtures/datumlinjen.json', import.meta.url), 'utf8'));

test('datumlinjen: konstruerade länder över 180 grader, odelade och delade, ger rätt inne/ute och avstånd', () => {
  for (const p of dl.points) {
    const g = dl.geometries[p.geometry];
    assert.equal(inGeometry(g, p.lon, p.lat), p.inside, p.namn);
    if (p.edgeKm) {
      const km = edgeKm(g, p.lon, p.lat);
      assert.ok(km >= p.edgeKm[0] && km <= p.edgeKm[1], `${p.namn}: ${km.toFixed(1)} km, väntat ${p.edgeKm.join('–')}`);
    }
  }
});

test('datumlinjen: 179,5 grader mot −179,5 grader är under 100 km från varandra, inte tvärs över jorden', () => {
  const g = { type: 'Polygon', coordinates: [[[-179.5, 60], [-170, 60], [-170, 70], [-179.5, 70], [-179.5, 60]]] };
  assert.ok(edgeKm(g, 179.5, 65) < 100, `${edgeKm(g, 179.5, 65)} km`);
  assert.ok(edgeKm(g, 179.5, 65) > 30);
  assert.equal(inGeometry(g, 179.5, 65), false);
});

test('datumlinjen: sömmen vid ±180 räknas inte som kust, så en händelse vid linjen utanför landet kommer inte med', () => {
  const place = { boundary: { geometry: dl.geometries.slutar_vid_somen } };
  const ev = (id, lon, lat) => ({ id, start: 0, _lon: lon, _lat: lat });
  // Landet slutar vid 180 (en delad ring) men fortsätter inte på andra sidan: −179,9 ligger 5 km från sömmen men inte från kusten
  assert.deepEqual(placeEvents(place, [ev('inne', 175, 62.5), ev('over-somen', -179.9, 62.5)]).map(e => e.id), ['inne']);
  // Delad ring: händelser vid ±180 inom 20 km från sömmen, men utanför landet, räknas inte som inom gränsen
  const split = { boundary: { geometry: dl.geometries.ryssland_delad } };
  assert.deepEqual(placeEvents(split, [ev('norr', 179.9, 71), ev('norr-ost', -179.9, 71)]).map(e => e.id), [], 'norr om landet vid sömmen');
  assert.deepEqual(placeEvents(split, [ev('inne', 179.9, 60), ev('inne-ost', -179.9, 60)]).map(e => e.id).sort(), ['inne', 'inne-ost']);
});

test('datumlinjen: platsen under en punkt hittas på båda sidor om linjen, också för en ring som hoppar', () => {
  const places = [{ id: 'ryssland', boundary: { geometry: dl.geometries.ryssland_odelad } }, { id: 'fiji', boundary: { geometry: dl.geometries.fiji } }];
  assert.equal(placeAt(places, 177.5, 64.7)?.id, 'ryssland', 'Anadyr');
  assert.equal(placeAt(places, -175, 60)?.id, 'ryssland', 'Tjukotka öster om linjen');
  assert.equal(placeAt(places, -160, 60), null);
  assert.equal(placeAt(places, 179.5, -16.5)?.id, 'fiji');
  assert.equal(placeAt(places, -179.5, -16.5)?.id, 'fiji');
});

test('datumlinjen: ingen ring i data/platser.json hoppar mer än 180 grader i längdgrad mellan två punkter', () => {
  for (const p of real) {
    const g = p.boundary.geometry;
    for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
      for (const ring of poly) {
        assert.deepEqual(ring[0], ring[ring.length - 1], `${p.id}: ringen är inte sluten`);
        for (let i = 1; i < ring.length; i++) {
          assert.ok(Math.abs(ring[i][0] - ring[i - 1][0]) <= 180, `${p.id}: hopp ${ring[i - 1]} → ${ring[i]} (dela ringen vid 180 med tools/platser_gransar.py)`);
        }
      }
    }
  }
});

test('datumlinjen: dagens platser ger samma svar som förut (Aotearoa med Chathamöarna, Grönland, Sverige)', () => {
  assert.equal(inGeometry(place('aotearoa').boundary.geometry, 174.76, -36.85), true, 'Auckland');
  assert.equal(inGeometry(place('aotearoa').boundary.geometry, -176.5, -43.95), true, 'Chathamöarna ligger öster om linjen');
  assert.equal(inGeometry(place('aotearoa').boundary.geometry, 178, -40), false, 'havet');
  assert.ok(edgeKm(place('aotearoa').boundary.geometry, 179.5, -44) > 100, 'Chathamöarna är 3 grader bort, inte på kartans andra kant');
  assert.equal(inGeometry(place('gronland').boundary.geometry, -40, 72), true);
  assert.equal(inGeometry(place('sverige').boundary.geometry, 20.2, 67.85), true, 'Kiruna');
});

// Kustmarginalen gäller bara punkter som inte ligger inne i ett annat lands polygon (#1449). Fallen delas med
// tests/platser-granser-test.py, som kör kopian in_place i scripts/validate-site.py, så att de två inte glider isär.
const granne = JSON.parse(readFileSync(new URL('./fixtures/granne.json', import.meta.url), 'utf8'));
const fxPlace = id => ({ boundary: granne.places[id] });

test('grannländer: marginalen hjälper punkter i havet men inte punkter på land i ett annat land (konstruerade fall)', () => {
  for (const p of granne.points) {
    assert.equal(inPlace(fxPlace(p.place), p.lon, p.lat), p.inPlace, p.namn);
  }
});

test('grannländer: placeEvents ger samma svar som inPlace, i tidsordning', () => {
  const ev = (id, start, lon, lat) => ({ id, start, _lon: lon, _lat: lat });
  const got = placeEvents(fxPlace('ruta'), [ev('granne', 1, 10.05, 5), ev('hav', 3, -0.05, 5), ev('inne', 2, 5, 5), ev('langt', 0, -0.3, 5)]);
  assert.deepEqual(got.map(e => e.id), ['inne', 'hav']);
  assert.equal(inNeighbour(fxPlace('ruta'), 10.05, 5), true);
  assert.equal(inNeighbour({ boundary: { geometry: granne.places.ruta.geometry } }, 10.05, 5), false, 'utan lista finns ingen granne');
});

test('grannländer: varje plats i data/platser.json har en grannlista som täcker kustmarginalen och inte innehåller platsens eget land', () => {
  for (const p of real) {
    const b = p.boundary;
    assert.ok(Array.isArray(b.neighbours), `${p.id}: boundary.neighbours saknas (kör python3 tools/platser_gransar.py)`);
    assert.ok(b.neighbourKm >= COAST_MARGIN_KM, `${p.id}: neighbourKm ${b.neighbourKm} är mindre än kustmarginalen ${COAST_MARGIN_KM} km`);
    if (b.ne) assert.ok(!b.neighbours.some(n => n.ne === b.ne), `${p.id}: det egna landet ligger i grannlistan`);
    for (const n of b.neighbours) {
      assert.ok(n.name && n.geometry, `${p.id}: en granne saknar namn eller geometri`);
      for (const poly of n.geometry.coordinates) for (const ring of poly) assert.deepEqual(ring[0], ring[ring.length - 1], `${p.id}/${n.name}: ringen är inte sluten`);
    }
  }
});

const realEvents = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url), 'utf8')).events;
for (const e of realEvents) if (e.location?.type === 'Point') [e._lon, e._lat] = e.location.coordinates; // en global händelse (#3386) har ingen punkt
const idsIn = id => new Set(placeEvents(place(id), realEvents).map(e => e.id));

test('grannländer: Fredriksten i Norge hör inte till Sveriges kort, och Helsingborg i Sverige hör inte till Danmarks (#1449)', () => {
  assert.equal(idsIn('sverige').has('karl-xii-stupar-1718'), false, 'Fredriksten ligger 6,3 km utanför Sveriges gräns, i Norge');
  assert.equal(idsIn('danmark').has('slaget-vid-helsingborg'), false, 'Helsingborg ligger 6,8 km utanför Danmarks gräns, i Sverige');
  assert.equal(idsIn('sverige').has('slaget-vid-helsingborg'), true);
  assert.equal(idsIn('skane').has('slaget-vid-helsingborg'), true);
  const norge = place('sverige').boundary.neighbours.find(x => x.name === 'Norway');
  assert.equal(inGeometry(place('sverige').boundary.geometry, 11.396, 59.12), false);
  assert.ok(inGeometry(norge.geometry, 11.396, 59.12), 'punkten ligger inne i Norges polygon');
  assert.ok(edgeKm(place('sverige').boundary.geometry, 11.396, 59.12) <= COAST_MARGIN_KM, 'den ligger inom marginalen, så det är grannlistan som stänger den ute');
});

test('grannländer: punkter i havet inom marginalen räknas fortfarande, och Öresundsbron hör till både Sverige, Danmark och Skåne (#1449)', () => {
  const sv = idsIn('sverige');
  for (const id of ['stockholm-namns-1252', 'kalmarunionen-bildas']) {
    const e = realEvents.find(x => x.id === id);
    assert.equal(inGeometry(place('sverige').boundary.geometry, e._lon, e._lat), false, `${id} ligger utanför 1:50m-linjen`);
    assert.ok(sv.has(id), `${id} ska räknas till Sverige genom kustmarginalen`);
  }
  for (const pid of ['sverige', 'danmark', 'skane']) assert.ok(idsIn(pid).has('oresundsbron-oppnas'), `Öresundsbron saknas i ${pid}`);
});

test('grannländer: bara grannens land stänger ute, inte resten av platsens eget land (Skåne mot Sverige)', () => {
  // Skåne är ett län i Sverige: Sverige är inte granne, så svensk mark strax utanför länet räknas som förut. Danmark är granne.
  const skane = place('skane');
  assert.ok(!skane.boundary.neighbours.some(n => n.ne === '752'), 'Sverige är inte granne till Skåne');
  assert.ok(skane.boundary.neighbours.some(n => n.ne === '208'), 'Danmark är granne till Skåne');
  assert.equal(inNeighbour(skane, 13.0, 56.45), false, 'mitt i länet');
  assert.equal(inNeighbour(skane, 12.55, 55.68), true, 'Köpenhamns land är Danmark');
});

test('scope "wide" (#1806): händelser för ett större område än platsen räknas inte som platsens händelser', () => {
  const ev = (id, start, lon, lat, extra = {}) => ({ id, start, _lon: lon, _lat: lat, ...extra });
  const got = placeEvents(square('ruta', 0, 0, 10, 10), [
    ev('vid', 1, 5, 5, { scope: 'wide', locationPrecision: 'region' }), ev('hela', 2, 5, 5, { scope: 'place', locationPrecision: 'region' }), ev('inne', 0, 6, 6),
  ]);
  assert.deepEqual(got.map(e => e.id), ['inne', 'hela'], 'bara "wide" hoppas över; "place" och händelser utan fält står kvar');
  // Yngre dryas gäller norra halvklotet; markören i Allerød gör den inte till Danmarks händelse
  const dryas = realEvents.find(e => e.id === 'yngre-dryas');
  assert.ok(inPlace(place('danmark'), dryas._lon, dryas._lat), 'markören ligger i Danmark');
  assert.equal(idsIn('danmark').has('yngre-dryas'), false, 'Yngre dryas står inte bland Danmarks händelser');
});

test('includeEvents (#2333): en listad händelse räknas till platsen också i grannens polygon; utan listan gäller gränsen', () => {
  const ev = (id, start, lon, lat, extra = {}) => ({ id, start, _lon: lon, _lat: lat, ...extra });
  const pl = { ...fxPlace('ruta'), includeEvents: ['vid-floden', 'vid'] };
  const list = [ev('granne', 1, 10.05, 5), ev('vid-floden', 2, 10.02, 5), ev('inne', 0, 5, 5), ev('vid', 3, 10.02, 5, { scope: 'wide' })];
  assert.equal(inPlace(fxPlace('ruta'), 10.02, 5), false, 'punkten ligger i grannens polygon');
  assert.deepEqual(placeEvents(pl, list).map(e => e.id), ['inne', 'vid-floden'], 'listad räknas, olistad granne inte, "wide" aldrig');
  assert.deepEqual(placeEvents(fxPlace('ruta'), list).map(e => e.id), ['inne'], 'utan listan som förut');
  assert.deepEqual(placeEvents({ ...pl, includeEvents: [] }, list).map(e => e.id), ['inne']);
});

test('includeEvents (#2333): gränsorterna räknas till sina länder, ligger utanför 1:50m-gränsen och högst INCLUDE_MAX_KM från den', () => {
  const want = { luxemburg: ['klostret-i-echternach', 'schengenavtalet'], belgien: ['moresnet-blir-belgiskt'], estland: ['slaget-vid-narva-1700'],
    danmark: ['stormningen-av-dybbol'], 'ile-de-france': ['fordraget-i-saint-clair-sur-epte'] };
  for (const [pid, ids] of Object.entries(want)) {
    assert.deepEqual(place(pid).includeEvents, ids, `${pid}: listan`);
    for (const id of ids) assert.ok(idsIn(pid).has(id), `${id} saknas i ${pid}`);
  }
  assert.ok(INCLUDE_MAX_KM < COAST_MARGIN_KM);
  const byId = new Map(realEvents.map(e => [e.id, e]));
  for (const p of real) {
    for (const id of p.includeEvents ?? []) {
      const e = byId.get(id);
      assert.ok(e && e._lon != null, `${p.id}: ${id} finns inte eller saknar punkt`);
      assert.equal(inGeometry(p.boundary.geometry, e._lon, e._lat), false, `${p.id}: ${id} ligger redan inne i gränsen`);
      const lander = real.filter(q => q.type === 'country' && q.includeEvents?.includes(id)).length;
      if (p.type === 'country') assert.equal(lander, 1, `${id} står i flera länders lista`);
      else { // en region (#4768): händelsen ligger inne i landet och behöver ingen rad där
        assert.ok(lander <= 1, `${id} står i flera länders lista`);
        assert.ok(idsIn(p.id).has(id) && idsIn(p.partOf).has(id), `${id} saknas i ${p.id} eller ${p.partOf}`);
      }
      assert.ok(edgeKm(p.boundary.geometry, e._lon, e._lat) <= INCLUDE_MAX_KM, `${p.id}: ${id} ligger mer än ${INCLUDE_MAX_KM} km utanför`);
    }
  }
});

test('syskonlandskap (#1847): kustmarginalen tar inte land i ett annat landskap med samma partOf', () => {
  const ev = (id, start, lon, lat) => ({ id, start, _lon: lon, _lat: lat });
  const lsk = (id, w, s, e, n, partOf = 'land') => ({ ...square(id, w, s, e, n), type: 'landskap', partOf });
  // A och B delar gräns vid längd 10; C har annan förälder; havet ligger öster om B (längd 12–12,1, utanför B:s gräns)
  const a = lsk('a', 0, 0, 10, 10), b = lsk('b', 10, 0, 12, 10), c = lsk('c', 0, 10, 10, 12, 'annat');
  const list = [ev('a-inne', 1, 5, 5), ev('i-b', 2, 10.05, 5), ev('havet-vid-b', 3, 12.05, 5), ev('i-c', 4, 5, 10.05)];
  // Utan länkning som förut: marginalen tar 'i-b' till A (en punkt på land i grannen)
  assert.ok(placeEvents(a, list).some(e => e.id === 'i-b'), 'utan linkIncludeEvents som förut');
  linkIncludeEvents([a, b, c]);
  assert.deepEqual(a._siblings.map(p => p.id), ['b'], 'syskon: samma partOf, inte sig själv och inte annan förälder');
  assert.deepEqual(placeEvents(a, list).map(e => e.id), ['a-inne', 'i-c'], 'A räknar inte B:s land via marginalen, men C är inget syskon (annan förälder) och marginalen gäller som förut');
  assert.deepEqual(placeEvents(b, list).map(e => e.id), ['i-b', 'havet-vid-b'], 'B räknar sitt land och havet inom marginalen');
  assert.equal(inSibling(a, 10.05, 5), true);
  assert.equal(inSibling(a, 12.05, 5), false, 'havet ligger inte i något syskon');
  // C har inga syskon, så marginalen gäller som förut, även mot en punkt som ligger i A
  assert.deepEqual(c._siblings, []);
  assert.deepEqual(placeEvents(c, list).map(e => e.id), ['i-c'], 'C räknar sin egen punkt och inget av de andra landskapens land');
});

test('includeEvents (#2333): en händelse som ett land listar räknas inte till något annat land, men landskap räknas som förut', () => {
  const ev = (id, start, lon, lat) => ({ id, start, _lon: lon, _lat: lat });
  const square4 = (id, type, w, s, e, n, extra = {}) => ({ ...square(id, w, s, e, n), type, ...extra });
  // Händelsen 'vid' ligger inne i B:s ruta, 0,02 grader (cirka 2 km) utanför A:s; A listar den
  const a = square4('a', 'country', 0, 0, 10, 10, { includeEvents: ['vid'] });
  const b = square4('b', 'country', 10, 0, 20, 10), lsk = square4('lsk', 'landskap', 10, 0, 12, 2), utan = square4('utan', 'country', 10, 0, 20, 10);
  const list = [ev('vid', 1, 10.02, 1), ev('b-inne', 2, 15, 5)];
  linkIncludeEvents([a, b, lsk, { id: 'gammal', type: 'country', boundary: a.boundary }]);
  assert.deepEqual(placeEvents(a, list).map(e => e.id), ['vid'], 'A räknar sin listade händelse');
  assert.deepEqual(placeEvents(b, list).map(e => e.id), ['b-inne'], 'B räknar inte A:s händelse fast punkten ligger i B');
  assert.deepEqual(placeEvents(lsk, list).map(e => e.id), ['vid'], 'ett landskap påverkas inte');
  assert.equal(lsk._claimedElsewhere, undefined);
  assert.deepEqual(placeEvents(utan, list).map(e => e.id), ['vid', 'b-inne'], 'utan linkIncludeEvents som förut');
  // De riktiga korten: Tyskland räknar inte Echternach, Schengen, Kelmis och Dybbøl; Ryssland har inget kort
  if (place('tyskland')) {
    for (const id of ['klostret-i-echternach', 'schengenavtalet', 'moresnet-blir-belgiskt', 'stormningen-av-dybbol']) {
      assert.equal(idsIn('tyskland').has(id), false, `${id} räknas till Tyskland`);
    }
  }
  assert.ok(idsIn('danmark').has('stormningen-av-dybbol') && idsIn('skane').has('slaget-vid-helsingborg'));
});

test('en region räknas som sitt land: det ett annat land listar hör inte dit (#4768)', () => {
  const ev = (id, start, lon, lat) => ({ id, start, _lon: lon, _lat: lat });
  const sq = (id, type, w, s, e, n, extra = {}) => ({ ...square(id, w, s, e, n), type, ...extra });
  const liten = sq('liten', 'country', 4, 4, 5, 5, { includeEvents: ['i-liten'] }), land = sq('land', 'country', 0, 0, 10, 10, { includeEvents: ['egen'] });
  const region = sq('region', 'region', 3, 3, 8, 8, { partOf: 'land' });
  linkIncludeEvents([liten, land, region]);
  const list = [ev('i-liten', 1, 5.01, 4.5), ev('egen', 2, 7, 7), ev('annan', 3, 6, 6)];
  assert.deepEqual(placeEvents(region, list).map(e => e.id), ['egen', 'annan']);
  for (const [id, not] of [['lazio', 'pavevalet-2013'], ['provence-alpes-cote-dazur', 'monacos-forsta-grand-prix-1929'], ['frankrike', 'monacos-forsta-grand-prix-1929']]) {
    assert.equal(idsIn(id).has(not), false, `${not} räknas till ${id}`);
  }
  assert.ok(idsIn('monaco').has('monacos-forsta-grand-prix-1929') && idsIn('lazio').has('caesar-mordas'));
});

test('en delstat eller prefektur räknas också som sitt land: det ett annat land listar hör inte dit (#4786)', () => {
  const ev = (id, start, lon, lat) => ({ id, start, _lon: lon, _lat: lat });
  const sq = (id, type, w, s, e, n, extra = {}) => ({ ...square(id, w, s, e, n), type, ...extra });
  const liten = sq('liten', 'country', 4, 4, 5, 5, { includeEvents: ['i-liten'] }), land = sq('land', 'country', 0, 0, 10, 10);
  const parts = ['state', 'prefecture', 'province', 'city'].map(type => sq(type, type, 3, 3, 8, 8, { partOf: 'land' }));
  const lsk = sq('lsk', 'landskap', 3, 3, 8, 8, { partOf: 'land' });
  linkIncludeEvents([liten, land, ...parts, lsk]);
  const list = [ev('i-liten', 1, 5.01, 4.5), ev('annan', 2, 6, 6)];
  for (const p of parts) assert.deepEqual(placeEvents(p, list).map(e => e.id), ['annan'], `${p.type} räknar inte det ett annat land listar`);
  assert.equal(lsk._claimedElsewhere, undefined, 'landskap har egen regel (#1847) och påverkas inte');
  assert.equal(idsIn('nordrhein-westfalen').has('moresnet-blir-belgiskt'), false, 'Kelmis räknas till Belgien, inte till Nordrhein-Westfalen');
});

test('en regions händelser ingår alltid i dess land (#4786)', () => {
  const lacks = [];
  for (const p of real.filter(q => q.partOf && place(q.partOf)?.boundary?.geometry && q.boundary?.geometry)) {
    const country = idsIn(p.partOf);
    for (const id of idsIn(p.id)) if (!country.has(id)) lacks.push(`${id} (${p.id}, saknas i ${p.partOf})`);
  }
  assert.deepEqual(lacks, []);
  for (const [id, land] of [['slaget-vid-egadiska-oarna', 'italien'], ['batavia-forliser', 'australien'], ['obsidian-fran-kozushima', 'japan'], ['nasafjall-silvergruva-1635', 'sverige']]) {
    assert.ok(idsIn(land).has(id), `${id} saknas i ${land}`);
  }
  assert.equal(idsIn('norge').has('nasafjall-silvergruva-1635'), false, 'Nasafjäll ligger i Sverige (Arjeplog) och räknas inte till Norge');
});

test('Donausträckan på Serbiens kort och Kroatiens grannpolygon delar Cliopatrias linje (#1836)', () => {
  const serbien = place('serbien');
  const kroatien = serbien.boundary.neighbours.find(n => n.ne === '191');
  // Två provpunkter på varsin sida om den avrundade Cliopatria-linjen vid 45,80° N.
  for (const [lon, iSerbien] of [[18.84, false], [18.87, true]]) {
    assert.equal(inGeometry(serbien.boundary.geometry, lon, 45.80), iSerbien);
    assert.equal(inGeometry(kroatien.geometry, lon, 45.80), !iSerbien);
    assert.equal(inPlace(serbien, lon, 45.80), iSerbien);
  }
});

test('Spaniens kontur och grannytan för Portugal följer Cliopatria vid Olivenza/Olivença (#1828)', () => {
  const { geometry, neighbours } = place('spanien').boundary;
  const portugal = neighbours.find(n => n.ne === '620').geometry;
  // Ortscentrum och en kontrollpunkt mellan Natural Earths och Cliopatrias linjer väster om orten.
  for (const [lon, lat, spanish] of [[-7.10083, 38.68583, true], [-7.26, 38.71, false]]) {
    assert.equal(inGeometry(geometry, lon, lat), spanish);
    assert.equal(inGeometry(portugal, lon, lat), !spanish);
  }
});

test('Slovenien och den kroatiska grannytan delar Cliopatrias landgräns (#1833)', () => {
  const slovenien = place('slovenien');
  const kroatien = slovenien.boundary.neighbours.find(n => n.ne === '191');
  for (const [lat, iSlovenien] of [[45.48, false], [45.52, true]]) {
    assert.equal(inGeometry(slovenien.boundary.geometry, 14.1, lat), iSlovenien);
    assert.equal(inGeometry(kroatien.geometry, 14.1, lat), !iSlovenien);
  }
});

test('Kroatien delar kartlinjerna med Sloveniens och Serbiens landskort (#1834)', () => {
  const kroatien = place('kroatien');
  for (const [id, kod, lon, lat, iKroatien] of [
    ['slovenien', '705', 14.1, 45.48, true], ['slovenien', '705', 14.1, 45.52, false],
    ['serbien', '688', 18.84, 45.80, true], ['serbien', '688', 18.87, 45.80, false],
  ]) {
    const granne = kroatien.boundary.neighbours.find(n => n.ne === kod);
    assert.equal(inGeometry(kroatien.boundary.geometry, lon, lat), iKroatien);
    assert.equal(inGeometry(granne.geometry, lon, lat), !iKroatien);
    assert.equal(inGeometry(place(id).boundary.geometry, lon, lat), !iKroatien);
  }
});

test('Ukrainas landskort följer kartbesluten om Krim och de fyra regionerna (#1843)', () => {
  const { geometry, neighbours } = place('ukraina').boundary;
  const russia = neighbours.find(n => n.ne === '643').geometry;
  // Ortspunkter ur Natural Earth Populated Places 1:10m, avrundade till tre decimaler.
  for (const [town, lon, lat] of [
    ['Sevastopol', 33.524, 44.604], ['Simferopol', 34.099, 44.949],
    ['Donetsk', 37.828, 48.002], ['Luhansk', 39.334, 48.570],
    ['Cherson', 32.601, 46.633], ['Zaporizjzja', 35.175, 47.859],
  ]) {
    assert.ok(inGeometry(geometry, lon, lat), town);
    assert.equal(inGeometry(russia, lon, lat), false, town);
  }
  assert.equal(inGeometry(geometry, 39.000, 45.020), false, 'Krasnodar');
});

test('regionkortens kustmarginal tar inte med grannregionernas händelser (#3751)', () => {
  const nsw = idsIn('new-south-wales'), kyoto = idsIn('kyoto');
  assert.ok(nsw.has('cook-nar-australien'));
  assert.ok(!nsw.has('mabodomen') && !nsw.has('stillahavskabeln-blir-klar-1902'));
  assert.ok(kyoto.has('kyotoprotokollet') && !kyoto.has('todai-ji-stora-buddha-752'));
  assert.ok(idsIn('kalifornien').has('ockupationen-av-alcatraz-1969'));
  assert.ok(idsIn('vastra-kapprovinsen').has('blombosgrottan'));
  assert.ok(idsIn('cusco').has('machu-picchu'));
});

test('edgeKm med within ger samma avstånd som utan inom within, och within annars (#3857)', () => {
  // Platsernas gränser prövas mot alla händelser när de laddas; inPlace ger within så att långt bortliggande ringar hoppas över (nord–syd och öst–väst).
  // Prunningen får aldrig ändra svaret: jämför mot full sökning på ett rutnät över och runt tre riktiga gränser.
  for (const id of ['sverige', 'gronland', 'aotearoa']) {
    const g = place(id).boundary.geometry;
    const box = placeBounds(place(id));
    for (let lat = box.south - 8; lat <= box.north + 8; lat += 2.5) {
      for (let lon = box.west - 8; lon <= box.east + 8; lon += 2.5) {
        const full = edgeKm(g, lon, lat);
        const kort = edgeKm(g, lon, lat, COAST_MARGIN_KM + 1);
        assert.equal(kort, Math.min(full, COAST_MARGIN_KM + 1), `${id} ${lon},${lat}`);
        assert.equal(kort <= COAST_MARGIN_KM, full <= COAST_MARGIN_KM, `${id} ${lon},${lat}: kustmarginalen`);
      }
    }
  }
});

// #4522: en huvudstad som hamnar långt utanför sitt lands avrundade gräns tyder på att gränsen är för grov för landskortet
test('varje lands första huvudstadspunkt ligger inom gränsen eller högst kustmarginalen utanför', async () => {
  const { inGeometry, edgeKm, COAST_MARGIN_KM } = await import('../js/place-geo.js');
  const { places } = JSON.parse(readFileSync(new URL('../data/platser.json', import.meta.url), 'utf8'));
  for (const p of places.filter(q => q.type === 'country' && q.capitals?.length)) {
    const [lon, lat] = p.capitals[0].at;
    assert.ok(inGeometry(p.boundary.geometry, lon, lat) || edgeKm(p.boundary.geometry, lon, lat, COAST_MARGIN_KM + 1) <= COAST_MARGIN_KM, `${p.id}: ${lon}, ${lat}`);
  }
});
