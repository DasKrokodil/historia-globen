// Animationerna på globen (#4739): datan i data/moments.json, räkningen i js/animationer/bana.js och att allt är av utan provläget.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { radVid, narmast, stegVid, klockslag, vinkel, riktning, flytta, fartRunt, rackvidd, timmeVid, tidForTimme, ruttVid, ruttLangd, storcirkel, bitarUtanDatumlinje, dagVid, strakVid, kantVid, bage, underBanan, arVid, tidForAr, raknaUt, skuggtid, skurtid, kameraVid, vridningar } from '../js/animationer/bana.js';
import { MomentsLayer } from '../js/layers/moments.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const doc = las('data/moments.json'), animationer = doc.moments.filter(m => m.type === 'animation');
const utanSlag = animationer.filter(m => !['slagfalt', 'sjoslag'].includes(m.scene)); // slagen har egna prov
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const skugga = animationer.find(m => m.event === 'eddingtons-formorkelse-pa-principe'), skuggaTrack = las(skugga.track);

test('varje animation har en scen som finns och som spelaren känner till', () => {
  const spelare = fs.readFileSync(new URL('../js/animationer.js', import.meta.url), 'utf8');
  for (const m of animationer) {
    assert.ok(fs.existsSync(new URL(`../js/animationer/${m.scene}.js`, import.meta.url)), m.scene);
    assert.match(spelare, new RegExp(`^  ${m.scene}: \\(\\) => import\\(`, 'm'));
  }
});

test('mätvärdena ligger i egna filer: varje track finns och har rader enligt columns', () => {
  for (const m of animationer.filter(x => x.track)) {
    assert.equal(m.track, `data/animationer/${m.event}.json`);
    if (m.events) continue; // en serie har inga mätvärden, se provet för serien
    const { columns, rows, source } = las(m.track);
    if (m.scene !== 'sjoslag') assert.ok(rows.every(r => r.length === columns.length), m.event);
    assert.ok(m.sources.includes(source), m.event);
  }
});

test('animationen finns bara när spelaren har startat, och går då före ring och raket', () => {
  const lager = new MomentsLayer({ byId });
  lager.enabled = true;
  lager.load(doc);
  assert.equal(lager.momentFor(skugga.event), null);
  assert.equal(lager.momentFor('apollo-11').type, 'launch');
  lager.animationer = true;
  lager.load(doc);
  assert.equal(lager.momentFor(skugga.event).type, 'animation');
});

test('en händelse som är ett steg i animationen får samma knapp, men bara med spelaren, och en egen animation går före (#4772)', () => {
  const sobral = 'formorkelsen-i-sobral-1919', utan = { moments: doc.moments.filter(m => m.event !== sobral) };
  const lager = new MomentsLayer({ byId });
  lager.enabled = true;
  lager.load(utan);
  assert.equal(lager.momentFor(sobral), null);
  lager.animationer = true;
  lager.load(utan);
  assert.equal(lager.momentFor(sobral), lager.momentFor(skugga.event));
  lager.load(doc);
  assert.equal(lager.momentFor(sobral).event, sobral);
  assert.equal(lager.momentFor(skugga.event).event, skugga.event);
});

test('Sobral 1919: samma bana som i månskuggan, och skuggan når staden inom en halv minut från expeditionens rapport', () => {
  const post = animationer.find(m => m.event === 'formorkelsen-i-sobral-1919'), { rows, play } = las(post.track);
  for (const r of rows) assert.deepEqual(r, skuggaTrack.rows.find(x => x[0] === r[0]));
  const [fran, till] = skuggtid(rows, byId[post.event].location.coordinates);
  assert.ok(Math.abs(fran - (11 * 60 + 58.3)) < 0.5, `${fran}`); // 23 h 58 min 18 s den 28 maj, räknat från middag
  assert.ok(Math.abs((till - fran) * 60 - 313) < 5, `${(till - fran) * 60} s`); // 5 min 13 s
  const at = min => play[0] + (play[1] - play[0]) * (min - rows[0][0]) / (rows.at(-1)[0] - rows[0][0]);
  assert.ok(Math.abs(post.steps[2].at - at(fran)) < 30 && Math.abs(post.steps[3].at - at(till)) < 30);
  assert.equal(skuggtid(rows, [-46.6, -23.5]), null); // São Paulo ligger utanför bandet
});

test('en animation ritar inte om lagerbilden medan den spelas och går att stoppa', () => {
  const lager = new MomentsLayer({ byId }), lagen = [];
  Object.assign(lager, { enabled: true, animationer: true, onChange: l => lagen.push(l) });
  lager.load(doc);
  assert.ok(lager.play(skugga.event));
  assert.equal(lager.animating(), false);
  lager.finish(); lager.finish();
  lager.reset();
  assert.deepEqual(lagen, ['playing', 'still', 'idle']);
});

test('månskuggan: en rad per minut, 11:30 till 14:47, och skuggan börjar i Stilla havet och slutar i Afrika', () => {
  const { rows } = skuggaTrack;
  assert.equal(rows.length, 198);
  rows.forEach((r, i) => assert.equal(r[0], 690 + i));
  assert.deepEqual([klockslag(rows[0][0]), klockslag(rows.at(-1)[0])], ['11:30', '14:47']);
  assert.deepEqual(rows[0].slice(1, 3), [-19.048, -73.458]); // 19 02.9S 073 27.5W i NASA:s tabell
  assert.deepEqual(rows.at(-1).slice(1, 3), [-11.118, 39.275]); // 11 07.1S 039 16.5E
  const bredder = rows.map(r => r[5]);
  assert.equal(Math.max(...bredder), 244); // samma som i händelsens text
});

test('månskuggan: stegen vid Sobral och Príncipe börjar när skuggan är som närmast, inom bandet', () => {
  const { rows } = skuggaTrack, tider = [];
  for (const s of skugga.steps.filter(x => x.event)) {
    const plats = byId[s.event].location.coordinates, i = narmast(rows, plats, [2, 1]);
    assert.equal(s.at, Math.round(800 + 8600 * i / (rows.length - 1)), s.event);
    assert.ok(vinkel(plats, [rows[i][2], rows[i][1]]) * 6371 < rows[i][5] / 2, `${s.event} ligger utanför bandet`);
    tider.push(klockslag(rows[i][0]));
  }
  assert.deepEqual(tider, ['12:01', '14:16']);
});

test('Halleys komet 1066: tio kvällar i rad, och väderstreck och höjd från Westminster stämmer med Horizons', () => {
  const post = animationer.find(m => m.event === 'halleys-komet-over-england-1066'), { rows } = las(post.track);
  assert.deepEqual(rows.map(r => r[1]), [21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
  assert.ok(rows.every(r => r[0] === 4 && r[2] === 20)); // samma klockslag: annars vore vägen jordens vridning, inte kometens
  const westminster = byId[post.event].location.coordinates, fran = dag => { const r = rows.find(x => x[1] === dag); return [riktning(westminster, [r[4], r[3]]), 90 - vinkel(westminster, [r[4], r[3]]) * 180 / Math.PI]; };
  // Azimut och höjd för Westminster direkt ur Horizons (kolumn 4), en egen körning som inte ligger i datan
  for (const [dag, azimut, hojd] of [[23, 288.91, 17.61], [24, 272.68, 29.55], [27, 238.97, 41.67], [30, 226.85, 42.12]]) {
    const [a, h] = fran(dag);
    assert.ok(Math.abs(a - azimut) < 0.5 && Math.abs(h - hojd) < 0.5, `${dag} april: ${a.toFixed(1)}°, ${h.toFixed(1)}°`);
  }
  // Steget om första kvällen börjar när kometen är vid den 24 april (START 1200, STOPP 18300 i komet.js)
  assert.equal(post.steps.find(s => s.event).at, 1200 + 17100 * 3 / (rows.length - 1));
});

test('Tebbutts komet 1861: samma klockslag varje dag, och väderstreck och höjd från Windsor stämmer med Horizons', () => {
  const post = animationer.find(m => m.event === 'tebbutts-komet-1861'), { rows, camera } = las(post.track);
  assert.ok(rows.every(r => r[2] === 8)); // samma klockslag: annars vore vägen jordens vridning, inte kometens
  const dagar = rows.map(r => Date.UTC(1861, r[0] - 1, r[1]));
  assert.ok(dagar.every((d, i) => !i || d > dagar[i - 1]));
  assert.ok(camera.every(c => c[0] <= rows.length - 1));
  const windsor = byId[post.event].location.coordinates;
  // Azimut och höjd för Windsor direkt ur Horizons (kolumn 4), en egen körning som inte ligger i datan
  for (const [manad, dag, azimut, hojd] of [[5, 13, 246.56, 21.46], [5, 25, 241.51, 12.98], [6, 30, 303, -24.27], [7, 5, 349.92, -12.36], [8, 15, 355.91, 10.67]]) {
    const r = rows.find(x => x[0] === manad && x[1] === dag), a = riktning(windsor, [r[4], r[3]]), h = 90 - vinkel(windsor, [r[4], r[3]]) * 180 / Math.PI;
    assert.ok(Math.abs(a - azimut) < 0.5 && Math.abs(h - hojd) < 0.5, `${dag}/${manad}: ${a.toFixed(1)}°, ${h.toFixed(1)}°`);
  }
  // Steget om den 29 juni börjar när kometen är vid den raden (START 1200, STOPP 18300 i komet.js)
  assert.equal(post.steps[2].at, Math.round(1200 + 17100 * rows.findIndex(r => r[0] === 6 && r[1] === 29) / (rows.length - 1)));
});

test('Leoniderna 1833: radianten är Olmsteds, natten ligger över platserna och skuren är tätast mellan källornas tider', () => {
  const post = animationer.find(m => m.event === 'leoniderna-1833'), { rows, peak, places, play } = las(post.track);
  assert.ok(rows.every((r, i) => !i || r[0] - rows[i - 1][0] === 30)); // scenen räknar med lika långa steg
  assert.ok(rows.every(r => r[1] === 21)); // deklinationen 21 grader; longituden går ett varv på ett stjärndygn, 7,52 grader på en halvtimme
  assert.ok(rows.every((r, i) => !i || Math.abs(rows[i - 1][2] - r[2] - 7.52) < 0.02));
  for (const { name, point: [lat, lon, minut] } of places) {
    const r = rows[Math.round((minut - rows[0][0]) / 30)], hojd = p => 90 - vinkel([lon, lat], p) * 180 / Math.PI;
    assert.ok(hojd([r[4], r[3]]) < -6 && hojd([r[2], r[1]]) > 30, `${name.sv}: solen ${hojd([r[4], r[3]]).toFixed(1)}°, radianten ${hojd([r[2], r[1]]).toFixed(1)}°`);
  }
  assert.equal(skurtid(peak, 0), peak[0]); assert.equal(skurtid(peak, 1), peak[2]);
  assert.ok(Math.abs(skurtid(peak, (peak[1] - peak[0]) / (peak[2] - peak[0])) - peak[1]) < 1e-6);
  // Steget om det tätaste börjar när klockan är 4 i New Haven (Olmsted) och pågår när den är 9.36 världstid (Brown)
  const ms = minut => play[0] + (play[1] - play[0]) * (minut - rows[0][0]) / (rows.at(-1)[0] - rows[0][0]);
  assert.equal(post.steps[2].at, Math.round(ms(532))); assert.ok(ms(peak[1]) < post.steps[3].at);
});

test('Tjeljabinsk 2013: raderna är tabellen i CBET 3423, banan är 254 km lång och skenet ligger vid sitt steg', () => {
  const post = animationer.find(m => m.event === 'tjeljabinskmeteoren-2013'), { rows } = las(post.track), a = rows[0], b = rows.at(-1);
  assert.equal(rows.length, 6);
  // Telegrammet säger 254 km och 16,5 graders lutning mot horisonten vid slutpunkten: samma tal ur radernas platser och höjder
  const marken = vinkel([a[1], a[2]], [b[1], b[2]]), r1 = 6371 + a[3], r2 = 6371 + b[3];
  assert.ok(Math.abs(Math.sqrt(r1 * r1 + r2 * r2 - 2 * r1 * r2 * Math.cos(marken)) - 254) < 3);
  const sken = rows.find(r => r[5] > 0);
  assert.deepEqual(sken, [11.2, 61.455, 54.836, 31.73, 17.5, 86, 113, 174]);
  // START, NERE, MARK och SLUT i meteor.js
  const skenMs = 3400 + 6600 * sken[0] / b[0], stadMs = 12200 + 4800 * (sken[6] - sken[5]) / (sken[7] - sken[5]), steg = post.steps.map(s => s.at);
  assert.ok(steg[2] <= skenMs && skenMs < steg[3]);
  assert.ok(steg[4] <= stadMs && stadMs < steg[5]);
});

test('Tunguska 1908: den beräknade banan följer källornas lutning, håll och fart, och cirkeln är lika stor som den fällda skogen (#4739)', () => {
  const m = animationer.find(x => x.event === 'tunguskaexplosionen'), { rows, burst, places } = las(m.track), a = rows[0], b = rows.at(-1), mitt = [b[1], b[2]];
  assert.deepEqual(mitt.map(x => x.toFixed(2)), byId.tunguskaexplosionen.location.coordinates.map(x => x.toFixed(2)));
  const mark = vinkel(mitt, [a[1], a[2]]) * 6371, hall = riktning(mitt, [a[1], a[2]]);
  assert.ok(Math.abs(Math.atan2(a[3] - b[3], mark) * 180 / Math.PI - 30) < 0.5);               // NASA: 30 grader
  assert.ok(hall > burst.from[0] && hall < burst.from[1] && Math.abs(hall - 115) < 0.5);         // Wikipedia: 115 grader från norr
  assert.ok(Math.abs(Math.hypot(a[3] - b[3], mark) / b[0] - 15.3) < 0.1);                        // 55 000 km i timmen
  assert.ok(Math.abs(Math.PI * burst.radius ** 2 - 2150) < 10);
  assert.ok(Math.abs(vinkel(mitt, [places[0].point[1], places[0].point[0]]) * 6371 - 65) < 5);   // Vanavara: cirka 65 km
});

test('Goddards raket 1926: bågen har källans höjd, avstånd och längd, och stegen följer flykten', () => {
  const post = animationer.find(m => m.event === 'goddards-raket-auburn-1926'), [t, hojd, avstand, vag] = las(post.track).rows.at(-1);
  assert.deepEqual([t, hojd, avstand, vag], [2.5, 12.5, 56, 67]);
  const b = bage({ hojd, avstand, vag });
  assert.ok(Math.abs(b.langd - vag) < 0.01 && Math.abs(b.topp.y - hojd) < 0.01);
  assert.deepEqual(b.at(0), { x: 0, y: 0 });
  assert.ok(Math.abs(b.at(1).x - avstand) < 1e-6 && Math.abs(b.at(1).y) < 1e-6);
  // TAND och LYFT i raket.js; nedslaget är 2,5 sekunder efter lyftet, i verklig tid
  const steg = post.steps.map(s => s.at);
  assert.equal(steg[2], 8600); assert.equal(steg[3], 11900);
  assert.equal(steg[4], 11900 + t * 1000);
});

test('Apollo 11: den räknade banan runt jorden kommer fram till källans plats, och avstånden ökar allt långsammare', () => {
  const post = animationer.find(m => m.event === 'apollo-11'), tr = las(post.track), { rows } = tr, [, i, mot] = rows;
  // Banan i Earth Orbit Data (lutning 32,521 grader, 88,18 minuter) mot platsen i Translunar Injection, två olika tabeller hos NASA
  const slut = underBanan([i[3], i[2]], 32.521, 88.18, (mot[0] - i[0]) * 60);
  assert.ok(vinkel(slut, [mot[3], mot[2]]) * 180 / Math.PI < 4, slut.join());
  assert.deepEqual(rows[0].slice(2).reverse(), byId['apollo-11'].location.coordinates);
  const fart = rows.slice(3).map((r, k, a) => (k ? (r[1] - a[k - 1][1]) / (r[0] - a[k - 1][0]) : Infinity));
  assert.ok(fart.slice(0, -2).every((f, k) => !k || f < fart[k - 1])); // de två sista raderna: månen drar, och avståndet är avrundat
  const landad = new Date(Date.parse('1969-07-16T13:32:00Z') + tr.hours * 3600e3).toISOString();
  assert.equal(landad.slice(0, 16), '1969-07-20T20:17');
  const plats = las('data/rymd.json').items.find(x => x.id === 'apollo-11-landningsplats').coord;
  assert.deepEqual(tr.places[0].point.slice(0, 2).reverse(), plats);
  // TIDER i manfard.js: stegen börjar när rörelsen gör det
  assert.deepEqual(post.steps.map(s => s.at), [0, 3600, 7500, 10400, 13800, 16500]);
});

// Egen import intill provet: den långa raden högst upp krockar när flera scener byggs samtidigt
import { satellitVid, jordvridning } from '../js/animationer/bana.js';
test('Satelliterna: källans höjder och lutning, omloppstiden följer av banans mått, och Early Bird står stilla över Atlanten', () => {
  const m = animationer.find(x => x.event === 'sputnik'), { rows, places } = las(m.track);
  const banor = rows.map(([, , , lat, lon, lagst, hogst, lutning, varv]) => ({ lat, lon, lagst, hogst, lutning, varv }));
  assert.equal(m.steps.filter(s => s.event).length, rows.length);
  assert.deepEqual(places.map(p => p.row), rows.map((_, i) => i));
  for (const b of banor) {
    const prov = Array.from({ length: 721 }, (_, i) => satellitVid(b, b.varv * i / 720)), hojd = prov.map(p => p[2]), bredd = prov.map(p => Math.abs(p[1]));
    assert.ok(Math.abs(Math.min(...hojd) - b.lagst) < 1 && Math.abs(Math.max(...hojd) - b.hogst) < 1);
    assert.ok(Math.abs(Math.max(...bredd) - b.lutning) < 0.02);
    assert.ok(vinkel(prov[0], [b.lon, b.lat]) < 1e-6 && vinkel(prov[720], [b.lon, b.lat]) < 1e-4); // sluten bana från startplatsen
    const kepler = 2 * Math.PI * Math.sqrt((6378.1 + (b.lagst + b.hogst) / 2) ** 3 / 398600.4) / 60; // minuter, med jordens gravitation
    assert.ok(Math.abs(kepler / b.varv - 1) < 0.002, `${kepler} mot ${b.varv}`);
  }
  const eb = banor[2];
  for (let t = 0; t < eb.varv; t += 60) { const [lon, lat] = satellitVid(eb, t); assert.ok(vinkel([lon - jordvridning(t), lat], [-28, 0]) * 180 / Math.PI < 2, `${t}`); }
  assert.deepEqual(m.steps.filter(s => s.event).map(s => byId[s.event].start), rows.map(r => r[0]));
});

test('räkningen: rät linje mellan raderna, vinklar över norr och rätt steg vid en tid', () => {
  assert.deepEqual(radVid([[0, 350], [2, 10]], 0.5, [1]), [1, 360]);
  assert.deepEqual(radVid([[0], [2]], 5), [2]);
  const steg = [{ at: 0 }, { at: 100 }];
  assert.equal(stegVid(steg, 99), steg[0]);
  assert.equal(stegVid(steg, 100), steg[1]);
});

// ---------- Vågen (js/animationer/vag.js) ----------
const vagor = animationer.filter(m => m.scene === 'vag').map(m => { const tr = las(m.track); return { m, tr, fran: tr.origin ? [tr.origin[1], tr.origin[0]] : byId[m.event].location.coordinates }; });

test('vågen: fälten som scenen behöver finns, och platsernas rader finns', () => {
  for (const { m, tr } of vagor) {
    assert.deepEqual(tr.columns, ['lat', 'lon', 'minutes'], m.event);
    for (const k of ['medium', 'hours', 'play', tr.frame ? 'frame' : 'camera', 'places']) assert.ok(tr[k], `${m.event}: ${k}`);
    assert.ok(tr.play[1] <= m.duration);
    assert.ok(tr.places.every(p => p.row == null || tr.rows[p.row]), m.event);
  }
});

test('Storeggaskredet: tiden räknas från skredet, inget klockslag ges och stegen följer modellens tider', () => {
  const post = animationer.find(m => m.event === 'storeggaskredet'), tr = las(post.track), fran = byId[post.event].location.coordinates;
  assert.equal(tr.start, undefined); // ingen källa vet dagen eller klockslaget
  assert.deepEqual(tr.rows.slice(3, 5).map(r => r[2]), [90, 90]); // Shetland och Färöarna efter 1,5 timmar
  assert.ok(tr.rows.every(r => r[2] <= tr.hours * 60));
  const at = min => Math.round(tr.play[0] + (tr.play[1] - tr.play[0]) * min / (tr.hours * 60));
  assert.deepEqual(post.steps.slice(1).map(s => s.at), [at(35), at(90), at(120)]);
  const fart = tr.rows.map(([lat, lon, min]) => vinkel(fran, [lon, lat]) * 6371 / (min / 60)); // km/h: en rimlig fart för en våg i öppet hav och på sockeln
  assert.ok(fart.every(v => v > 200 && v < 800), fart.map(Math.round).join());
  assert.match(post.steps.at(-1).text.sv, /tragedi.*modell/);
});

test('tsunamin 1960: källans restider, och stegen vid Hilo och Kamaishi börjar när vågen är framme', () => {
  const { m, tr } = vagor.find(v => v.m.event === 'jordbavningen-i-valdivia-1960');
  const rad = namn => tr.rows[tr.places.find(p => p.name.sv.startsWith(namn)).row];
  assert.deepEqual(rad('Hilo'), [19.73, -155.055, 14 * 60 + 47]);
  assert.deepEqual(rad('Kamaishi'), [39.267, 141.883, 22 * 60 + 24]);
  const at = min => Math.round(tr.play[0] + (tr.play[1] - tr.play[0]) * min / 60 / tr.hours);
  assert.equal(m.steps[2].at, at(rad('Hilo')[2]));
  assert.equal(m.steps[3].at, at(rad('Kamaishi')[2]));
});

test('tsunamin 1960: den utjämnade fronten når varje mätare inom en timme från den uppmätta tiden, och de namngivna inom en halvtimme', () => {
  const { tr, fran } = vagor.find(v => v.m.event === 'jordbavningen-i-valdivia-1960');
  const namn = i => tr.places.some(p => p.row === i);
  const platser = tr.rows.map(([lat, lon, min]) => ({ d: vinkel(fran, [lon, lat]), az: riktning(fran, [lon, lat]), h: min / 60 }));
  const fart = fartRunt(platser.map(p => ({ az: p.az, fart: p.d / p.h, vikt: namn(platser.indexOf(p)) ? 6 : 1 })));
  for (const [i, p] of platser.entries()) {
    assert.ok(Math.abs(p.d / fart[Math.round(p.az) % 360] - p.h) < (namn(i) ? 0.5 : 1), `rad ${i}: ${(p.d / fart[Math.round(p.az) % 360]).toFixed(1)} mot ${p.h.toFixed(1)} h`);
    const km = p.d * 6371 / p.h;
    assert.ok(km > 595 && km < 805, `rad ${i}: ${km.toFixed(0)} km/h`); // "600 till 800 kilometer i timmen" i texten
  }
});

/** Hur väl den utjämnade fronten följer mätarna: inom en timme överallt, inom en halvtimme på de namngivna platserna. */
function frontenFoljer({ tr, fran }) {
  const namn = i => tr.places.some(p => p.row === i);
  const platser = tr.rows.map(([lat, lon, min], i) => ({ d: vinkel(fran, [lon, lat]), az: riktning(fran, [lon, lat]), h: min / 60, vikt: namn(i) ? 6 : 1 }));
  const fart = fartRunt(platser.map(p => ({ ...p, fart: p.d / p.h })));
  for (const [i, p] of platser.entries()) {
    const h = p.d / fart[Math.round(p.az) % 360];
    assert.ok(Math.abs(h - p.h) < (namn(i) ? 0.5 : 1), `rad ${i}: ${h.toFixed(1)} mot ${p.h.toFixed(1)} h`);
  }
}
/** Millisekunden i animationen då vågen är framme efter min minuter. */
const framme = (tr, min) => Math.round(tr.play[0] + (tr.play[1] - tr.play[0]) * min / 60 / tr.hours);

test('Indiska oceanen 2004: källans restider, stegen följer dem, och fronten når mätarna i tid', () => {
  const v = vagor.find(x => x.m.event === 'tsunamin-i-indiska-oceanen-2004'), { m, tr } = v;
  const rad = namn => tr.rows[tr.places.find(p => p.name.sv === namn).row];
  assert.equal(tr.start, '2004-12-26T00:58Z');
  assert.deepEqual(rad('Phuket'), [7.83, 98.42, 60 + 56]);
  assert.deepEqual(rad('Chennai'), [13.083, 80.3, 2 * 60 + 34]);
  assert.deepEqual(rad('Seychellerna'), [-4.676, 55.529, 7 * 60 + 17]);
  assert.deepEqual(rad('Richards Bay'), [-28.8, 32.083, 11 * 60 + 7]);
  assert.deepEqual(m.steps.slice(1, 4).map(s => s.at), ['Phuket', 'Seychellerna', 'Richards Bay'].map(n => framme(tr, rad(n)[2])));
  frontenFoljer(v);
  assert.ok(m.steps.every(s => !/\d{3}[ .,]?\d{3}/.test(s.text.sv))); // inga dödstal i rutan
});

test('tsunamin 365: vågen börjar vid Kreta, når Alexandria och Sicilien vid modellernas tider, och stegen säger inte mer än källorna', () => {
  const v = vagor.find(x => x.m.event === 'tsunamin-365-alexandria'), { m, tr, fran } = v, sv = m.steps.map(s => s.text.sv);
  assert.deepEqual(fran, [23, 35]);
  assert.deepEqual(tr.rows.map(r => r[2]), [95, 60]);
  assert.ok(vinkel(byId[m.event].location.coordinates, [tr.rows[0][1], tr.rows[0][0]]) * 6371 < 1);
  frontenFoljer(v);
  assert.equal(m.tragedy, true);
  assert.ok(Math.abs(m.steps[2].at - framme(tr, 95)) < 2000); // fartygen på taken när vågen är nära Alexandria
  assert.ok(sv[2].includes('Alexandria') && !sv[1].includes('Alexandria')); // Ammianus säger inte var havet drog sig tillbaka
  assert.ok(sv.at(-1).includes('tragedi') && sv.at(-1).includes('enligt Ammianus'));
  assert.ok(m.caption.sv.includes('modeller') && m.caption.sv.includes('osäkert'));
});

test('Lissabon 1755: källans restider utan världstid, vågen ritas bara långt ut där en tid finns, och stegen följer tiderna', () => {
  const v = vagor.find(x => x.m.event === 'jordbavningen-i-lissabon-1755'), { m, tr } = v;
  const rad = namn => tr.rows[tr.places.find(p => p.name.sv.startsWith(namn)).row];
  assert.equal(tr.start, undefined); // rutan visar tiden efter skalvet
  assert.deepEqual([rad('Lissabon')[2], rad('Madeira')[2], rad('Kinsale')[2], rad('Barbados')[2]], [40, 90, 260, 473]);
  assert.deepEqual([m.steps[1].at, m.steps[2].at, m.steps[3].at], [framme(tr, 40), framme(tr, 234), framme(tr, 473)]);
  for (const az of [180, 310]) assert.ok(tr.stop.some(([a, b, km]) => a <= az && az <= b && km <= 600), `riktning ${az}`);
  frontenFoljer(v);
});

test('Tōhoku 2011: vågen börjar vid epicentrum, stegen följer källans restider, och fronten når mätarna i tid', () => {
  const v = vagor.find(x => x.m.event === 'jordbavningen-och-tsunamin-i-tohoku-2011'), { m, tr, fran } = v;
  const rad = namn => tr.rows[tr.places.find(p => p.name.sv === namn).row];
  assert.equal(tr.start, '2011-03-11T05:46Z');
  assert.deepEqual(fran, [142.373, 38.297]);
  assert.deepEqual(rad('Hilo, Hawaii'), [19.73, -155.055, 7 * 60 + 56]);
  assert.deepEqual(rad('Crescent City'), [41.746, -124.184, 9 * 60 + 47]);
  assert.deepEqual(rad('Coquimbo, Chile'), [-29.95, -71.335, 22 * 60 + 4]);
  assert.deepEqual([m.steps[1].at, m.steps[3].at], ['Hilo, Hawaii', 'Coquimbo, Chile'].map(n => framme(tr, rad(n)[2])));
  frontenFoljer(v);
  assert.ok(m.steps.every(s => !/\d{3}[ .,]?\d{3}/.test(s.text.sv))); // inga dödstal i rutan
});

test('vågens räkning: riktning och avstånd går ihop, vågen fortsätter förbi motpunkten, och brett land stoppar men öar inte', () => {
  const a = [-73.4, -38.1], b = [141.9, 39.3], c = flytta(a, riktning(a, b), vinkel(a, b));
  assert.ok(vinkel(b, c) < 1e-6);
  assert.ok(vinkel(flytta(a, 40, Math.PI * 1.5), flytta(a, 220, Math.PI / 2)) < 1e-6); // förbi motpunkten och tillbaka från andra hållet
  assert.ok(Math.abs(rackvidd([0, 0], 90, ([lon]) => lon > 20 && lon < 40) * 180 / Math.PI - 20) < 0.5);
  assert.equal(rackvidd([0, 0], 90, ([lon]) => lon > 20 && lon < 22), Math.PI);
});

test('Hunga Tonga 2022: källans ankomsttider, stegen följer dem, och farten är 305 till 330 meter i sekunden', () => {
  const { m, tr, fran } = vagor.find(v => v.m.event === 'utbrottet-i-hunga-tonga-2022');
  const tokyo = tr.rows[tr.places.find(p => p.name.sv === 'Tokyo').row], mot = tr.places.find(p => p.point).point;
  assert.equal(tokyo[2], 418); // 11:27:18 minus 04:28:48
  assert.equal(mot[2], 18.1 * 60);
  assert.ok(vinkel(fran, [mot[1], mot[0]]) > Math.PI - 1e-3);
  const at = min => Math.round(tr.play[0] + (tr.play[1] - tr.play[0]) * min / 60 / tr.hours);
  assert.deepEqual([m.steps[1].at, m.steps[2].at], [at(tokyo[2]), at(mot[2])]);
  const platser = tr.rows.map(([lat, lon, min], i) => ({ d: vinkel(fran, [lon, lat]), az: riktning(fran, [lon, lat]), h: min / 60, vikt: tr.places.some(p => p.row === i) ? 6 : 1 }));
  const fart = fartRunt(platser.map(p => ({ ...p, fart: p.d / p.h })), 25);
  for (const [i, p] of platser.entries()) {
    const ms = p.d * 6371000 / p.h / 3600;
    assert.ok(ms > 305 && ms < 330, `rad ${i}: ${ms.toFixed(0)} m/s`);
    assert.ok(Math.abs(p.d / fart[Math.round(p.az) % 360] - p.h) < 1 / 3, `rad ${i}`);
  }
});

test('Krakatau 1883: Stracheys klockslag, stegen följer dem, och den utjämnade fronten når stationerna i tid', () => {
  const { m, tr, fran } = vagor.find(v => v.m.event === 'krakatau-1883');
  const rad = namn => tr.rows[tr.places.find(p => p.name.sv === namn).row], kl = (h, min) => (h - 3) * 60 + min - 32;
  assert.equal(tr.start, '1883-08-27T03:32Z');
  assert.deepEqual(rad('London'), [51.483, 0, kl(13, 45)]); // tabell III: Greenwich 13 h 45 min
  assert.deepEqual(rad('New York'), [40.717, -74, kl(17, 53)]);
  assert.deepEqual(rad('Mauritius'), [-20.1, 57.55, kl(8, 17)]);
  assert.equal(tr.places[0].point[2], -36); // explosionen 02.56, 36 minuter före tryckets lägsta punkt
  const at = min => Math.round(tr.play[0] + (tr.play[1] - tr.play[0]) * min / 60 / tr.hours);
  assert.deepEqual([m.steps[1].at, m.steps[3].at], [at(rad('London')[2]), tr.play[1]]);
  const platser = tr.rows.map(([lat, lon, min], i) => ({ d: vinkel(fran, [lon, lat]), az: riktning(fran, [lon, lat]), h: min / 60, vikt: tr.places.some(p => p.row === i) ? 6 : 1 }));
  const fart = fartRunt(platser.map(p => ({ ...p, fart: p.d / p.h })), 25);
  for (const [i, p] of platser.entries()) assert.ok(Math.abs(p.d / fart[Math.round(p.az) % 360] - p.h) < (p.vikt > 1 ? 0.25 : 1), `rad ${i}: ${(p.d / fart[Math.round(p.az) % 360]).toFixed(2)} mot ${p.h.toFixed(2)} h`);
  const mitt = fart.map(f => Math.PI / f), steg = (m.steps[2].at - tr.play[0]) / (tr.play[1] - tr.play[0]) * tr.hours; // "ungefär 18 timmar" till motpunkten
  assert.ok(Math.abs(mitt.reduce((a, b) => a + b) / 360 - steg) < 0.25, `${mitt.reduce((a, b) => a + b) / 360}`);
});

test('Kaskadiazonen 1700: simuleringens timlinjer, tio timmar till Kuwagasaki, och klockan visar timmar efter skalvet', () => {
  const { m, tr, fran } = vagor.find(v => v.m.event === 'jordbavningen-i-kaskadiazonen-1700'), japan = tr.places.find(p => p.row != null), sista = tr.rows.length - 1;
  assert.equal(japan.row, sista);
  assert.deepEqual(tr.rows[sista], [39.65, 141.967, 600]);
  assert.ok(tr.rows.slice(0, sista).every(r => r[2] % 60 === 0 && r[2] >= 240 && r[2] <= 600)); // hela timmar, linje 4 till 10
  const at = h => Math.round(tr.play[0] + (tr.play[1] - tr.play[0]) * h / tr.hours);
  assert.deepEqual(m.steps.slice(1, 4).map(s => s.at), [at(0), at(5), at(10)]);
  assert.ok(Object.values(tr.clock).every(x => x.includes('{time}')));
  const platser = tr.rows.map(([lat, lon, min], i) => ({ d: vinkel(fran, [lon, lat]), az: riktning(fran, [lon, lat]), h: min / 60, vikt: i === sista ? 6 : 1 }));
  const fart = fartRunt(platser.map(p => ({ ...p, fart: p.d / p.h })));
  for (const [i, p] of platser.entries()) assert.ok(Math.abs(p.d / fart[Math.round(p.az) % 360] - p.h) < (i === sista ? 0.5 : 1), `rad ${i}: ${(p.d / fart[Math.round(p.az) % 360]).toFixed(2)} mot ${p.h} h`);
  const hawaii = [-157, 20.5], h = vinkel(fran, hawaii) / fart[Math.round(riktning(fran, hawaii)) % 360];
  assert.ok(Math.abs(h - 5) < 0.5, `Hawaii efter ${h.toFixed(1)} h`);
});

const kabel = animationer.find(m => m.event === 'atlantkabeln-1858'), kabelTrack = las(kabel.track);
const agamemnon = kabelTrack.rows.filter(r => r[0] === 0), niagara = kabelTrack.rows.filter(r => r[0] === 1);
const sjomil = v => v * 180 / Math.PI * 60;

test('Atlantkabeln: avstånden stämmer med Fields dagbok', () => {
  assert.ok(Math.abs(sjomil(ruttLangd(agamemnon)) - 813) < 2);            // till Valentia
  assert.ok(Math.abs(sjomil(ruttLangd(niagara.slice(0, 2))) - 822) < 6);  // till Trinity Bays mynning
});

test('Atlantkabeln: Agamemnon ligger inom 30 sjömil från lägena i The Times', () => {
  // Störst är skillnaden de två första dygnen, 26 och 28 sjömil: ett stopp för att laga kabeln, sedan hård motvind. Klockan 12 skeppstid, i timmar efter skarvningen; sjömil från skarvplatsen. Den 4 augusti: 89 sjömil kvar till Valentia
  for (const [timme, mil] of [[22.8, 90], [46.6, 210], [70.4, 360], [94.2, 487.5], [141.8, 813 - 89]]) {
    const ritad = sjomil(ruttVid(agamemnon, timme).langd);
    assert.ok(Math.abs(ritad - mil) < 30, `timme ${timme}: ${ritad.toFixed(0)} mot ${mil}`);
  }
});

test('Atlantkabeln: klockan och stegen följer källans datum', () => {
  const datum = ms => new Date(Date.parse(kabelTrack.start) + timmeVid(kabel.steps, ms) * 3600e3).toISOString().slice(0, 10);
  assert.deepEqual(kabel.steps.filter(s => s.hour !== undefined).map(s => datum(s.at)), ['1858-07-29', '1858-07-29', '1858-08-05', '1858-08-16', '1858-09-01']);
  assert.equal(datum(kabel.duration), '1858-09-01');
  assert.equal(ruttVid(agamemnon, timmeVid(kabel.steps, kabel.duration)).rad[4], 0); // kabeln är tyst i slutbilden
  assert.equal(tidForTimme(kabel.steps, 159.5), kabel.steps.find(s => s.hour === 159.5).at);
});

test('Zheng Hes sjunde resa: datumen följer källan, vägen är data/routes och takten når Hormuz när texten säger det (#4739)', () => {
  const m = animationer.find(x => x.event === 'zheng-hes-resor'), tr = las(m.track), takt = tr.pace.map(([at, hour]) => ({ at, hour }));
  const dag = ms => new Date(Date.parse(tr.start) + timmeVid(takt, ms) * 3600e3).toISOString().slice(0, 10);
  const vid = i => new Date(Date.parse(tr.start) + tr.rows[i][1] * 3600e3).toISOString().slice(0, 10);
  assert.deepEqual(tr.places.slice(1).map(p => vid(p.row)), ['1432-03-07', '1432-12-10', '1433-01-17']); // Surabaya, Calicut, Hormuz
  const at = m.steps.map(s => s.at);
  assert.equal(dag(at[0]), '1431-01-19');
  assert.equal(dag(at[2]), '1432-03-07'); // framme på Java
  assert.equal(dag(at[4]), '1433-01-17'); // framme i Hormuz
  assert.equal(dag(m.duration), '1433-07-07'); // hemma i Taicang
  assert.ok(tr.rows.every((r, i) => !i || r[1] >= tr.rows[i - 1][1]));
  const ben = las('data/routes/zheng-he.json').routes.find(r => r.id === 'zheng-he-resa-7').legs.flatMap(l => l.path.map(p => p.join()));
  assert.ok(tr.rows.every(r => ben.includes([r[3], r[2]].join())));
});

test('3D-figuren i rutten vänds aldrig så långt att siluetten försvinner, och svänger utan att hoppa (#4904)', () => {
  const kurs = ms => (ms < 1000 ? [1, 0] : ms < 2000 ? [0, 1] : ms < 4000 ? [-0.1, -1] : ms < 5000 ? [-1, 0] : [0, 0]); // öster, norr, nästan söder, väster, still
  const v = vridningar(kurs, 6000), nara = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} är inte ${b}`);
  nara(v(300), 0); nara(v(1500), 0.6); nara(v(4700), Math.PI); nara(v(6000), Math.PI);
  assert.ok(v(2900) < 0); // nästan rakt söderut: den byter inte sida
  let forra = v(0);
  for (let ms = 10; ms <= 6000; ms += 10) { const nu = v(ms); assert.ok(Math.abs(nu - forra) < 0.1, `hopp vid ${ms} ms`); forra = nu; }
  const krok = vridningar(ms => (ms > 3000 && ms < 4000 ? [-1, 0] : [1, 0]), 8000); // en kort krök åt andra hållet
  for (let ms = 0; ms <= 8000; ms += 100) nara(krok(ms), 0);
});

test('3D-figurerna snurrar inte: de byter sida högst en gång på två sekunder, och vänder lugnt (#4904)', () => {
  for (const m of animationer.filter(x => x.scene === 'rutt')) {
    const tr = las(m.track), takt = tr.pace?.map(([at, hour]) => ({ at, hour })) ?? m.steps;
    tr.figures.forEach((_, nr) => {
      const rader = tr.rows.filter(r => r[0] === nr), langd = ruttLangd(rader), v = vridningar(ms => {
        const { langd: l } = ruttVid(rader, timmeVid(takt, ms)), [a, b] = [l - 0.02, l + 0.02].map(x => ruttVid(rader, null, Math.max(0, Math.min(langd, x))));
        return [((b.lon - a.lon + 540) % 360 - 180) * Math.cos((a.lat + b.lat) * Math.PI / 360), b.lat - a.lat];
      }, m.duration);
      let byte = -Infinity;
      for (let ms = 40; ms <= m.duration; ms += 40) {
        assert.ok(Math.abs(v(ms) - v(ms - 40)) <= 3.6 * 40 / 1000, `${m.event}: för snabb vändning vid ${ms} ms`);
        if (Math.sign(Math.cos(v(ms))) !== Math.sign(Math.cos(v(ms - 40)))) { assert.ok(ms - byte >= 2000, `${m.event}: snurrar vid ${ms} ms`); byte = ms; }
      }
    });
  }
});

test('rutterna går att följa: texterna hinner läsas, figuren går lagom fort och stannar vid platserna (#4901)', () => {
  const rutter = animationer.filter(m => m.scene === 'rutt');
  assert.ok(rutter.length >= 16);
  for (const m of rutter) {
    const tr = las(m.track), takt = tr.pace?.map(([at, hour]) => ({ at, hour })) ?? m.steps;
    m.steps.forEach((s, i) => { // en sekund att titta upp och 17 tecken i sekunden, på språket med längst text
      const tid = (m.steps[i + 1]?.at ?? m.duration) - s.at, langst = Math.max(...Object.values(s.text).map(x => x.length));
      assert.ok(tid >= 950 + langst / 17 * 1000, `${m.event}, steg ${i}: ${tid} ms för ${langst} tecken`);
    });
    const figurer = tr.figures.map((_, n) => tr.rows.filter(r => r[0] === n)), langd = ms => figurer.map(r => ruttVid(r, timmeVid(takt, ms)).langd * 6371);
    for (let ms = 0, fore = langd(0); ms < m.duration; ms += 1000) { // högst 1 800 km i sekunden, med lite marginal för avrundade tider
      const nu = langd(ms + 1000), fart = Math.max(...nu.map((v, i) => v - fore[i]));
      assert.ok(fart <= 2100, `${m.event} vid ${ms} ms: ${Math.round(fart)} km på en sekund`);
      fore = nu;
    }
    assert.ok(timmeVid(takt, m.duration) >= Math.max(...tr.rows.map(r => r[1])) - 24 || tr.gone, `${m.event}: kommer inte fram`);
    if (tr.figures.length > 1 || tr.frame || tr.quiet || m.event.startsWith('lindbergh') || m.event === 'zhang-qian-sidenvagen') continue; // Lindbergh flög förbi Irland utan att landa; Zhang Qians tider är delar av år, och pace (som stoppen skrivs i) tar bara hela tal
    for (const p of tr.places) if (p.row && p.row < tr.rows.length - 1) {
      const t = tidForTimme(takt, tr.rows[p.row][1]);
      assert.ok(langd(t + 1300)[0] - langd(t)[0] < 60, `${m.event}: stannar inte vid ${p.name.sv}`);
    }
  }
});

test('rutten: storcirkeln, färdriktningen och datumlinjen', () => {
  assert.deepEqual(storcirkel([0, 0], [90, 0], 0.5).map(v => Math.round(v * 1e6) / 1e6), [45, 0]);
  assert.equal(ruttVid(agamemnon, 10).ostut, true);
  assert.equal(ruttVid(niagara, 10).ostut, false);
  assert.equal(ruttVid(agamemnon, 500).ostut, true); // figuren vänder inte när den ligger still
  assert.equal(ruttVid([[0, 0, 0, 170], [0, 10, 0, -170]], 5).ostut, true);
  assert.equal(bitarUtanDatumlinje([{ lon: 178 }, { lon: 179 }, { lon: -179 }]).length, 2);
});

const flygning = animationer.find(m => m.event === 'lindberghs-flygning-new-york-paris-1927'), flygTrack = las(flygning.track);

test('Lindbergh: sträckan, flygtiden och farten stämmer med källorna', () => {
  const { rows } = flygTrack, engelska = v => v * 6371 / 1.609344;
  assert.ok(Math.abs(engelska(ruttLangd(rows)) - 3610) < 20);                                  // charleslindbergh.com: 3,610 miles
  assert.ok(Math.abs(engelska(ruttVid(rows, 4).langd) - 400) < 20);                             // PBS: 400 miles efter 4 timmar
  assert.ok(Math.abs(ruttVid(rows, 18).langd / ruttLangd(rows) - 0.5) < 0.05);                  // PBS: halvvägs efter 18 timmar
  assert.equal(rows.at(-1)[1], 33.5);
  assert.equal(timmeVid(flygning.steps, flygning.duration), 33.5);
});

test('Lindbergh: det är natt när texten säger det', () => {
  const natt = timmeVid(flygning.steps, flygning.steps[2].at);
  assert.ok(natt > 12.4 && natt < 19, `timme ${natt}`); // mörkt cirka kl. 20.15 (12,4 timmar), dagsljus kl. 2.52 (19 timmar)
});

test('Ibn Battutas resa: vägen är data/routes, Kinaresan är streckad och tvivlen står i texten (#4739)', () => {
  const m = animationer.find(x => x.event === 'ibn-battuta-resa'), tr = las(m.track);
  const ben = new Set(las('data/routes/ibn-battuta.json').routes[0].legs.flatMap(l => l.path.map(p => p.join())));
  assert.ok(tr.rows.every(r => ben.has([r[3], r[2]].join())));
  assert.ok(tr.rows.every((r, i) => !i || r[1] >= tr.rows[i - 1][1]));
  assert.equal(tr.dates, 'year'); // åren är ungefärliga
  // varje skylt står på sin ort i ruttdatan (Kilwa Kisiwani, Zaitun och Konstantinopel har längre namn där)
  const orter = las('data/routes/ibn-battuta.json').routes[0].legs.flatMap(l => l.places), ruttnamn = { Kilwa: 'Kilwa Kisiwani', 'Quanzhou?': 'Zaitun (Quanzhou)', Konstantinopel: 'Konstantinopel (Istanbul)' };
  for (const p of tr.places) assert.deepEqual([tr.rows[p.row][3], tr.rows[p.row][2]], orter.find(o => o.name.sv === (ruttnamn[p.name.sv] ?? p.name.sv)).at, p.name.sv);
  const [[a, b]] = tr.doubt, kina = tr.places.find(p => p.name.sv === 'Quanzhou?').row;
  assert.deepEqual(tr.rows[a].slice(2), tr.rows[b].slice(2)); // ut från Sumatra och tillbaka dit
  assert.ok(a < kina && kina < b);
  const ar = ms => new Date(Date.parse(tr.start) + timmeVid(tr.pace.map(([at, hour]) => ({ at, hour })), ms) * 3600e3).getUTCFullYear();
  const steg = del => m.steps.find(s => s.text.sv.includes(del)).at;
  assert.equal(ar(0), 1325);
  assert.ok([1344, 1345].includes(ar(steg('Kina?'))) && ar(steg('hemma igen')) === 1349 && ar(m.duration) === 1354);
  for (const ord of ['ur minnet', 'Forskare tror inte', 'Streckat', 'Sanaa och Bolghar är utelämnade']) assert.ok(m.caption.sv.includes(ord), ord);
});

const columbus = animationer.find(m => m.event === 'columbus'), colTrack = las(columbus.track);

test('Columbus 1492: vägen är skeppsdagbokens dygnsdistanser i samma skala, och sluttiden är landstigningen', () => {
  const { rows, start } = colTrack, datum = h => new Date(Date.parse(start) + h * 3600e3).toISOString().slice(0, 10);
  // Dygnets distans i leguas (Bournes utgåva 1906) för dygn med en enda kurs. Raden gäller kl. 6 dagen efter
  const dagbok = { '1492-09-11': 60, '1492-09-12': 40, '1492-09-17': 39, '1492-09-18': 50, '1492-09-19': 55, '1492-09-20': 25, '1492-10-02': 25, '1492-10-03': 39, '1492-10-04': 47, '1492-10-05': 63, '1492-10-06': 57, '1492-10-07': 40, '1492-10-11': 59 };
  for (const [dag, leguas] of Object.entries(dagbok)) {
    const i = rows.findIndex(r => datum(r[1]) === dag);
    assert.ok(i > 0, dag);
    const km = vinkel([rows[i - 1][3], rows[i - 1][2]], [rows[i][3], rows[i][2]]) * 6371;
    assert.ok(Math.abs(km / leguas - 5.29) < 0.08, `${dag}: ${(km / leguas).toFixed(2)} km per legua`);
  }
  assert.ok(rows.every((r, i) => !i || r[1] > rows[i - 1][1]));
  const steg = columbus.steps.filter(s => s.hour !== undefined).map(s => datum(s.hour));
  assert.deepEqual(steg, ['1492-08-03', '1492-08-09', '1492-09-08', '1492-10-07', '1492-10-12']);
  assert.equal(columbus.steps.findLast(s => s.hour !== undefined).hour, rows.at(-1)[1]);
});

const gama = animationer.find(m => m.event === 'vasco-da-gama-nar-indien'), gamaTrack = las(gama.track);

test('Vasco da Gama 1498: journalens dagar, lotsens väg över Arabiska havet och kameran', () => {
  const { rows, start, places, camera } = gamaTrack, datum = h => new Date(Date.parse(start) + h * 3600e3).toISOString().slice(0, 10);
  const vid = (dag, lat, lon, km) => { // figuren är nära platsen den dagen
    const timme = (Date.parse(`${dag}T12:00Z`) - Date.parse(start)) / 3600e3, p = ruttVid(rows, timme), d = vinkel([p.lon, p.lat], [lon, lat]) * 6371;
    assert.ok(d < km, `${dag}: ${Math.round(d)} km från platsen`);
  };
  vid('1497-07-30', 14.92, -23.51, 40);   // Santiago, Kap Verde
  vid('1497-11-12', -32.76, 18.03, 40);   // Sankt Helenabukten
  vid('1497-11-22', -34.36, 18.48, 40);   // Godahoppsudden
  vid('1497-12-01', -34.18, 22.13, 40);   // Mossel Bay
  vid('1498-02-01', -17.88, 36.89, 40);   // Quelimane
  vid('1498-03-15', -15.04, 40.73, 40);   // Moçambiqueön
  vid('1498-04-10', -4.05, 39.67, 40);    // Mombasa
  vid('1498-04-20', -3.22, 40.13, 40);    // Malindi
  vid('1498-05-20', 11.38, 75.72, 60);    // Kappad vid Calicut
  // Ravenstein: 2 220 miles (sjömil) från Malindi till Mount Eli
  const malindi = rows[places.find(p => p.name.sv === 'Malindi').row], land = rows.at(-2);
  assert.ok(Math.abs(sjomil(vinkel([malindi[3], malindi[2]], [land[3], land[2]])) - 2220) < 60);
  assert.ok(rows.every((r, i) => !i || r[1] > rows[i - 1][1]));
  assert.deepEqual(gama.steps.filter(s => s.hour !== undefined).map(s => datum(s.hour)), ['1497-07-08', '1497-08-03', '1497-11-22', '1498-03-02', '1498-04-24', '1498-05-20']);
  assert.ok(camera.every((k, i) => !i || k[0] > camera[i - 1][0]));
  assert.deepEqual(kameraVid([[0, 0, 170, 1], [10, 10, -170, 2]], 5), { lat: 5, lon: 180, zoom: 1.5 });
});

test('Magellan–Elcano 1519–1522: resan jorden runt västerut har samma lägen och datum som data/routes/magellan.json', () => {
  const m = doc.moments.find(x => x.event === 'magellans-jordenruntsegling' && x.scene === 'rutt'), { rows, start, camera } = JSON.parse(fs.readFileSync(new URL(`../${m.track}`, import.meta.url)));
  const { legs } = JSON.parse(fs.readFileSync(new URL('../data/routes/magellan.json', import.meta.url))).routes[0], timme = dag => (Date.parse(`${dag}T12:00Z`) - Date.parse(start)) / 3600e3;
  for (const l of legs) { // varje sträcka börjar och slutar vid resans plats den dag resan säger (Brunei och Teneriffa är flyttade ut i havet)
    const dagar = l.edtf.split('/');
    [l.path[0], l.path.at(-1)].forEach((at, i) => { const p = ruttVid(rows, timme(dagar[i])); assert.ok(vinkel([p.lon, p.lat], at) * 6371 < 30, `${dagar[i]}: ${p.lat}, ${p.lon}`); });
  }
  const varv = rows.slice(1).reduce((sum, r, i) => sum + (r[3] - rows[i][3] + 540) % 360 - 180, 0);
  assert.ok(Math.abs(varv + 360) < 1, `ett varv västerut: ${varv}`);
  assert.ok(rows.every((r, i) => !i || r[1] > rows[i - 1][1]) && camera.every((k, i) => !i || k[0] > camera[i - 1][0]));
  const datum = h => new Date(Date.parse(start) + h * 3600e3).toISOString().slice(0, 10);
  assert.deepEqual(m.steps.filter(s => s.hour !== 5800).map(s => datum(s.hour)), ['1519-08-10', '1520-11-28', '1521-03-06', '1521-04-27', '1521-12-21', '1522-09-06']);
});

test('Vesuvius 79: källornas tider och räckvidd, platserna nås när strömmarna är framme och stegen följer klockan', () => {
  const m = doc.moments.find(x => x.event === 'vesuvius-79'), t = JSON.parse(fs.readFileSync(new URL(`../${m.track}`, import.meta.url)));
  const strommar = t.rows.filter(r => r[0] === 1), [vulkan, ...orter] = t.places, ut = p => [vinkel([vulkan.point[1], vulkan.point[0]], [p.point[1], p.point[0]]) * 6371, riktning([vulkan.point[1], vulkan.point[0]], [p.point[1], p.point[0]])];
  const nar = p => { const [km, az] = ut(p); return strommar.find(r => raknaUt(r[3], r[4], r[5], az) >= km)?.[1]; };
  const ort = namn => orter.find(p => p.name.en === namn);
  assert.equal(t.rows[0][1], 13); assert.ok(Math.abs(t.rows[0][1] + t.hours - (44 + 5 / 60)) < 0.01, 'slut 20.05 dag 2');
  assert.ok(strommar.every((r, i) => !i || r[1] >= strommar[i - 1][1]));
  const storst = strommar.reduce((a, b) => (b[3] > a[3] ? b : a));
  assert.deepEqual(storst.slice(1, 4), [31.12, 40.1, 25]); // 07.07, cirka nio timmar, 25 km
  assert.equal(nar(ort('Herculaneum')), 19.1); // kvällen dag 1
  assert.equal(nar(ort('Pompeii')), 30.12, 'nattens strömmar stannar utanför Pompeji, den 06.07 når dit');
  assert.equal(nar(ort('Stabiae')), storst[1], 'den största strömmen');
  assert.equal(nar(ort('Misenum')), undefined, 'bara molnet nådde Misenum');
  for (const p of orter) { const h = p.point[2] / 60, r = nar(p); if (r) assert.ok(h >= r && h <= r + 1.8, `${p.name.en} ${h} mot ${r}`); }
  const timme = ms => t.rows[0][1] + (ms - t.play[0]) / (t.play[1] - t.play[0]) * t.hours;
  assert.ok(Math.abs(timme(m.steps[1].at) - 18.75) < 0.1); assert.ok(Math.abs(timme(m.steps[2].at) - 30.12) < 0.1);
  assert.equal(raknaUt(10, 90, 4, 90), 10); assert.ok(Math.abs(raknaUt(10, 90, 4, 270) - 4) < 1e-9);
});

test('Tjernobyl 1986: källans första dagar per land, slöjan når platserna i rätt ordning och stegen följer datumen', () => {
  const post = animationer.find(m => m.event === 'tjernobylkatastrofen'), tr = las(post.track);
  assert.deepEqual(tr.columns, ['lat', 'lon', 'from', 'to']);
  assert.ok(vinkel(byId[post.event].location.coordinates, [tr.rows[0][1], tr.rows[0][0]]) * 6371 < 5); // rad 0 är kraftverket
  assert.ok(tr.rows.every(r => r[2] <= r[3] && r[3] <= tr.hours / 24));
  const rad = namn => tr.rows[tr.places.find(p => p.name.sv === namn).row].slice(2);
  assert.deepEqual(['Polen', 'Sverige', 'Österrike', 'Grekland', 'Storbritannien'].map(rad), [[1, 1], [1, 1], [3, 3], [6, 6], [6, 6]]); // 27 april, 29 april och 2 maj
  const platser = tr.rows.map((r, i) => ({ at: [r[1], r[0]], dag: i ? (r[2] + r[3]) / 2 + 0.5 : 0 }));
  for (const p of platser) assert.ok(Math.abs(dagVid(platser, p.at).dag - p.dag) < 0.5, String(p.at)); // utjämningen flyttar ingen plats mer än ett halvt dygn
  assert.equal(dagVid(platser, [30.1, 51.39]).tat, 1);
  assert.equal(dagVid(platser, [60, 60]).tat, 0); // långt från alla platser finns ingen slöja
  const dag = ms => (ms - tr.play[0]) / (tr.play[1] - tr.play[0]) * tr.hours / 24;
  assert.equal(dag(post.steps[2].at), 1); // steget om den 27 april börjar när klockan slår om till den dagen
  assert.equal(dag(post.steps[3].at), 5);   // månadsskiftet
  // Kraftverket på nära håll (#4904): båda explosionerna hinner ses innan kameran backar, och den är tillbaka när slöjan når de första platserna
  const { blasts: [forsta, andra], out: [ut, borta] } = tr.plant;
  assert.ok(andra - forsta >= 400 && ut - andra >= 2000 && borta <= post.steps[2].at && post.steps[0].text.sv.includes('två explosioner'));
  // Slöjan växer sammanhängande från verket: dagen minskar aldrig på vägen mot Hrodna och Brest, och den flyttar ingen mätort till ett tidigare datum än i källan
  const mal = tr.plant.toward.map(i => platser[i]), nar = at => Math.min(dagVid(platser, at).dag, strakVid(platser[0], mal, at));
  for (const m of mal) {
    const vag = Array.from({ length: 41 }, (_, i) => nar([0, 1].map(k => platser[0].at[k] + (m.at[k] - platser[0].at[k]) * i / 40)));
    assert.ok(vag.every((d, i) => !i || d >= vag[i - 1] - 0.02), `${m.at}: ${vag.map(d => d.toFixed(2))}`);
  }
  tr.rows.forEach((r, i) => assert.ok(!i || nar(platser[i].at) >= Math.min(r[2], dagVid(platser, platser[i].at).dag) - 0.01, `${platser[i].at}: ${nar(platser[i].at)} före ${r[2]}`));
});

test('Slöjans kant dras runt ytan men inte runt små hål inuti den', () => {
  const W = 30, tat = Array.from({ length: W * W }, (_, i) => { const x = i % W, y = (i - x) / W; return x > 3 && x < 26 && y > 3 && y < 26 && !(x === 15 && y === 15) ? 1 : 0; }), kant = kantVid(tat, W, 0.3);
  assert.equal(kant[15 * W + 15], 0); assert.equal(kant[15 * W + 16], 0); // hålet och rutan bredvid
  assert.equal(kant[4 * W + 4], 1); assert.equal(kant[0], 1);
});

test('Samalas 1257: spannet visas i stället för ett datum, askan går från vulkanen och ut, och takten sägs vara ritad (#4739)', () => {
  const m = animationer.find(x => x.event === 'samalas-utbrottet-1257'), tr = las(m.track);
  assert.ok(tr.when.sv.includes('maj–oktober 1257') && m.tragedy);
  const vulkan = byId[m.event].location.coordinates, km = r => vinkel(vulkan, [r[1], r[0]]) * 6371;
  assert.ok(km(tr.rows[0]) < 5); // rad 0 är vulkanen
  const ordning = [...tr.rows].sort((a, b) => a[2] - b[2]).map(km);
  assert.ok(ordning.every((d, i) => !i || d >= ordning[i - 1]));
  const merapi = tr.places.find(p => p.name.sv === 'Merapi');
  assert.ok(Math.abs(km(tr.rows[merapi.row]) - 660) < 15); // Vidal m.fl. 2016: aska känd upp till 660 km bort
  assert.ok(tr.places.slice(1).every(p => p.time.sv.endsWith('cm')));
  for (const ord of ['takten är ritad', '1258', 'maj–juli', 'september']) assert.ok(m.caption.sv.includes(ord), ord);
});

const { dagMitt } = await import('../js/animationer/bana.js');
test('Tambora 1815: askan gör det mörkt på orterna i samma ordning och på samma dagar som i breven', () => {
  const post = animationer.find(m => m.event === 'tambora-1815'), tr = las(post.track);
  assert.deepEqual([tr.rows[0][1], tr.rows[0][0]], byId[post.event].location.coordinates);
  assert.ok(tr.rows.every(r => r[2] <= r[3] && r[3] <= tr.hours / 24));
  const dag = r => dagMitt(r[2], r[3], 1), nar = d => new Date(Date.parse(tr.start) + d * 864e5).toISOString().slice(5, 13);
  const ort = namn => nar(dag(tr.rows[tr.places.find(p => p.name.sv === namn).row]));
  assert.deepEqual(['Tambora', 'Banyuwangi', 'Makassar'].map(ort), ['04-10T18', '04-11T14', '04-11T11']);
  assert.match(post.caption.sv, /Makassar är en tolkning/); // rapporten skriver den 12 april, men dess egna tider pekar på den 11
  const platser = tr.rows.map((r, i) => ({ at: [r[1], r[0]], dag: dagMitt(r[2], r[3], i) }));
  assert.ok(dagVid(platser, [108.56, -6.73], ...tr.reach).tat < 0.01 && dagVid(platser, [110.42, -6.99], ...tr.reach).tat < 0.35); // väster om Semarang skymdes solen inte
  for (const p of platser) assert.ok(Math.abs(dagVid(platser, p.at).dag - p.dag) < 0.25, String(p.at)); // utjämningen flyttar ingen ort mer än sex timmar
  const vid = ms => (ms - tr.play[0]) / (tr.play[1] - tr.play[0]) * tr.hours / 24;
  assert.equal(nar(vid(post.steps[1].at)).slice(0, 5), '04-10');
  assert.equal(nar(vid(post.steps[2].at)).slice(0, 5), '04-12');
  assert.ok(post.tragedy && post.steps.at(-1).text.sv.includes('tragedi'));
  assert.equal(dagMitt(1, 1, 1), 1.5); // hela dygn räknas mitt på dagen, som i Tjernobyl
});

test('Askan från Campi Flegrei: ordningen är avståndet från vulkanen, inte tiden, och texten säger det', () => {
  const post = animationer.find(m => m.event === 'askan-fran-campi-flegrei-nar-don'), tr = las(post.track);
  assert.ok(!tr.hours && !tr.start); // ingen källa säger när askan kom fram, så filen får inte ge en dag
  assert.ok(tr.rows.every((r, i) => r[2] === r[3] && (!i || r[2] >= tr.rows[i - 1][2])));
  const [vulkan, ...fynd] = tr.rows;
  for (const r of fynd) { const km = vinkel([vulkan[1], vulkan[0]], [r[1], r[0]]) * 6371; assert.ok(Math.abs(km - r[2]) < 40, `${r}: ${Math.round(km)} km`); } // källans avstånd stämmer med läget
  assert.equal(tr.rows.at(-1)[2], tr.distance);
  assert.deepEqual([tr.rows.at(-1)[1], tr.rows.at(-1)[0]], byId[post.event].location.coordinates);
  assert.match(post.caption.sv, /efter avståndet/); assert.match(post.caption.sv, /39.300.*39.850/);
});

test('katastroferna: sista steget säger att det var en tragedi, och ett spann av dödsoffer har sin källa', () => {
  const post = animationer.find(m => m.event === 'tjernobylkatastrofen'), slut = post.steps.at(-1).text;
  for (const [l, ord] of Object.entries({ sv: 'tragedi', en: 'tragedy', de: 'Tragödie', es: 'tragedia', fr: 'tragédie' })) assert.ok(slut[l].includes(ord), l);
  for (const k of ['who-2005-tjernobyl', 'iarc-2006-tjernobyl']) assert.ok(post.sources.includes(k));
});

test('Hiroshima och Nagasaki 1945: bara källans klockslag och platser, ingen rörelse, och dödstalen som spann', () => {
  const post = animationer.find(m => m.event === 'atombomberna-hiroshima-nagasaki'), tr = las(post.track), sv = post.steps.map(s => s.text.sv.replaceAll('\u00a0', ' '));
  assert.deepEqual(tr.rows.map(r => [...r.slice(2, 5), klockslag(r[5])]), [[1945, 8, 6, '08:15'], [1945, 8, 9, '11:02']]);
  assert.ok(vinkel(byId[post.event].location.coordinates, [tr.rows[0][1], tr.rows[0][0]]) * 6371 < 5);
  assert.equal(tr.camera.length, 1); // kameran står stilla
  assert.ok(sv[0].includes('8.15') && sv[1].includes('11.02'));
  for (const t of ['tragedi', '90 000–166 000', '60 000–80 000']) assert.ok(sv.at(-1).includes(t), t);
  for (const t of ['140 000', '74 000', '110 000']) assert.ok(post.caption.sv.replaceAll('\u00a0', ' ').includes(t), t); // källorna som skiljer sig redovisas
  const kod = fs.readFileSync(new URL('../js/animationer/minne.js', import.meta.url), 'utf8');
  assert.doesNotMatch(kod, /THREE|\bMesh\b/); // scenen ritar inga egna former: bara platsernas punkter
});

test('11 september 2001: rapportens klockslag, ingen rörelse, och inga dödstal i rutan', () => {
  const post = animationer.find(m => m.event === 'attackerna-11-september-2001'), tr = las(post.track), sv = post.steps.map(s => s.text.sv);
  assert.deepEqual(tr.rows.map(r => [...r.slice(2, 5), klockslag(r[5])]), ['08:46', '09:03', '09:37', '10:03'].map(t => [2001, 9, 11, t]));
  assert.ok(vinkel(byId[post.event].location.coordinates, [tr.rows[0][1], tr.rows[0][0]]) * 6371 < 1);
  ['08:46', '09:03', '09:37', '10:03'].forEach((t, i) => assert.ok(sv[i].includes(t), t));
  assert.equal(tr.camera.length, 1); // kameran står stilla
  assert.ok(sv.at(-1).includes('tragedi') && !/\d/.test(sv.at(-1)));
  assert.ok(post.caption.sv.includes('10:06')); // den avvikande mätningen redovisas
});

test('Southern Cross: etapperna, farten och datumen stämmer med källorna', () => {
  const m = animationer.find(x => x.event === 'southern-cross-over-stilla-havet-1928'), { rows, start } = las(m.track);
  const engelska = (a, b) => vinkel([rows[a][3], rows[a][2]], [rows[b][3], rows[b][2]]) * 6371 / 1.609344, tid = (a, b) => rows[b][1] - rows[a][1];
  for (const [a, b, mil, timmar] of [[0, 1, 2408, 27 + 27 / 60], [4, 5, 3144, 34 + 33 / 60], [6, 7, 1795, 21 + 35 / 60]]) { // Swopes: miles och flygtid (storcirkeln från Suva är kortare än den flugna vägen från Naselai)
    assert.ok(Math.abs(engelska(a, b) / mil - 1) < 0.04, `${engelska(a, b)} mot ${mil}`);
    assert.ok(Math.abs(tid(a, b) - timmar) < 0.06);
  }
  const dag = timme => new Date(Date.parse(start) + timme * 3600e3).toISOString();
  assert.match(dag(rows[1][1]), /^1928-06-01T20:20/); // kl. 9.50 på Hawaii, UTC−10.30
  assert.match(dag(rows[4][1]), /^1928-06-03T15:4/);  // kl. 5.20 på Kauai
  assert.match(dag(rows[7][1]), /^1928-06-09T00:5/);  // kl. 10.50 i Brisbane
});

test('Zhang Qian: årtalen följer Hirths tidtavla och vägen går över de belagda länderna', () => {
  const m = animationer.find(x => x.event === 'zhang-qian-sidenvagen'), t = las(m.track), fkr = timme => 1 - (t.startYear + Math.floor(timme));
  const vid = i => fkr(m.steps[i].hour);
  assert.deepEqual(m.steps.map((_, i) => vid(i)), [138, 138, 128, 128, 127, 127, 126, 126]);
  const uppehall = t.rows.slice(1).map((r, i) => [r, t.rows[i]]).filter(([r, f]) => r[2] === f[2] && r[3] === f[3]).map(([r, f]) => r[1] - f[1]);
  assert.ok(uppehall[0] > 10 && uppehall[1] >= 0.999 && uppehall[2] > 1, 'fången mer än tio år, ett helt år i Baktrien, fången mer än ett år'); // Shiji 123
  assert.deepEqual(t.doubt, [[0, t.rows.length - 1]], 'hela vägen är ungefärlig och streckad');
  assert.deepEqual(t.rows.at(-1).slice(2), t.rows[0].slice(2)); // hem igen
  assert.ok(t.rows.every((r, i) => !i || r[1] > t.rows[i - 1][1]));
});

test('Smittkopporna: WHO:s datum utan klockslag, Merca som i händelsen, och den sista naturliga smittan skild från laboratoriet', () => {
  const post = animationer.find(m => m.event === 'smittkoppor-utrotas'), tr = las(post.track);
  assert.deepEqual(tr.rows.map(r => r.slice(2).join('-')), ['1977-10-26', '1978-9-11', '1979-10-26', '1980-5-8']);
  assert.ok(!tr.columns.includes('minute')); // källan har inga klockslag
  assert.ok(vinkel(byId[post.event].location.coordinates, [tr.rows[0][1], tr.rows[0][0]]) * 6371 < 5);
  assert.match(post.steps[1].text.sv, /laboratorium/);
  assert.match(post.steps.at(-1).text.sv, /smittades naturligt/);
});

test('meddelandena (#4964): svaret går efter meddelandet, och Telstars varvtid stämmer med banan', () => {
  for (const id of ['morses-telegraf-washington-baltimore-1844', 'chappes-telegraf-paris-lille']) {
    const post = animationer.find(m => m.event === id), { play, reply, received, pulses } = las(post.track);
    assert.ok(received && pulses === 1 && play[1] - play[0] >= 2800, id); // minst ett helt meddelande hinner fram
    if (reply) assert.ok(play[1] <= reply[0] && reply[1] - reply[0] >= 2800 && reply[1] <= post.duration, id);
  }
  const [, , , , , lagst, hogst, , varv] = las(animationer.find(m => m.event === 'telstar-1-1962').track).rows[0];
  assert.ok(Math.abs(2 * Math.PI * Math.sqrt((6378 + (lagst + hogst) / 2) ** 3 / 398600) / 60 - varv) < 1.5);
});

test('bröderna Wright (#4964): måtten är källornas fot, flygningarna ryms efter varandra och stegen följer dem', async () => {
  const post = animationer.find(m => m.event === 'wright'), { rows, places } = las(post.track), kod = fs.readFileSync(new URL('../js/animationer/flygningar.js', import.meta.url), 'utf8');
  const start = JSON.parse(kod.match(/START = (\[[\d, ]+\])/)[1]), fort = Number(kod.match(/FORT = (\d+)/)[1]);
  assert.deepEqual(rows.map(r => r[0]), [10 * 60 + 35, 11 * 60 + 20, 11 * 60 + 40, 12 * 60]);
  [120, 175, 200, 852].forEach((fot, i) => assert.ok(Math.abs(rows[i][2] - fot * 0.3048) < 0.1, `${fot} fot`));
  assert.equal(rows[3][1], 59); assert.equal(places.length, 4); assert.equal(start.length, 4);
  start.forEach((t, i) => assert.ok(t + rows[i][1] * 1000 / fort + 400 < (start[i + 1] ?? post.steps.at(-1).at + 400), `flygning ${i + 1}`));
  assert.ok(post.steps[1].at <= start[0] && post.steps[2].at <= start[1] && post.steps[3].at <= start[3]);
  assert.match(post.caption.sv, /ungefärliga.*inte mättes/);
});

test('tryckpressen och vaccinet (#4964): åren följer källorna, bågarna går framåt i tiden och barnen nämns', () => {
  const ar = (id, facit) => {
    const post = animationer.find(m => m.event === id), { rows, places, start } = las(post.track);
    for (const [namn, y] of facit) assert.equal(Number(start.slice(0, 4)) + Math.floor(rows[places.find(p => p.name.en === namn).row][0] / 12), y, namn);
    rows.forEach((r, i) => assert.ok(r[3] < i && (r[3] < 0 || rows[r[3]][0] < r[0]), `${id} rad ${i}`));
    return post;
  };
  ar('gutenberg', [['Strasbourg', 1460], ['Subiaco', 1465], ['Venice', 1469], ['Paris', 1470], ['Kraków', 1473], ['Westminster', 1476], ['Stockholm', 1483], ['Constantinople', 1493]]);
  const vaccin = ar('jenners-vaccin', [['Berkeley, England', 1796], ['A Coruña', 1803], ['Venezuela', 1804], ['Cuba', 1804], ['Mexico', 1804], ['Manila', 1805], ['Canton', 1805], ['Lima', 1806]]);
  assert.match(vaccin.steps.map(s => s.text.sv).join(' '), /föräldralösa pojkar.*förslavade kvinnor eller flickor.*mexikanska pojkar/);
});

test('uppfinningarna (#4964): tiderna stämmer med källorna, och osäkra tider står som spann', () => {
  const post = id => animationer.find(m => m.event === id), rad = (tr, namn) => tr.rows[tr.places.find(p => p.name.sv === namn).row], ar = r => 105 + r[0] / 12;
  const fulton = las(post('north-river-steamboat-1807').track).rows.map(r => r[1]);
  assert.equal(fulton[1] + fulton[3] - fulton[2], 32); // Fultons brev: 24 + 8 timmar under gång
  const tag = post('forsta-jarnvagen-mellan-stader');
  assert.ok(tag.steps.find(s => s.text.sv.includes('Huskisson')).hour === las(tag.track).rows[1][1]); // texten kommer när tåget står vid Parkside
  assert.ok(!las(tag.track).figures.includes('locomotive')); // Rocket visas inte
  const papper = las(post('cai-lun-papper').track);
  assert.deepEqual(['Luoyang', 'Japan', 'Nürnberg'].map(n => ar(rad(papper, n))), [105, 610, 1390]);
  assert.equal(rad(papper, 'Samarkand')[3], -1); // Talas är omstritt: ingen båge från Kina
  for (const n of ['Korea', 'Samarkand', 'Bagdad', 'Kairo', 'Fès', 'Xàtiva', 'Fabriano']) assert.ok(papper.places.find(p => p.name.sv === n).time, n);
  const webb = las(post('www').track);
  for (const n of ['Amsterdam', 'Fermilab']) assert.equal(rad(webb, n)[3], -1, n); // källan säger inte att kontakten kom från CERN
  for (const [id, sista] of [['cai-lun-papper', 1390], ['www', null]]) { const m = post(id), slut = timmeVid(m.steps, m.duration, 'month'); assert.ok(las(m.track).rows.every(r => r[0] <= slut), id); if (sista) assert.equal(105 + slut / 12, sista); }
});

test('Katastroferna har tragedy, så att knappen heter Visa tid och plats (beslut 2026-12-24)', () => {
  const animationer = utanSlag;
  assert.deepEqual(animationer.filter(m => m.tragedy).map(m => m.event).sort(), [
    'armeniska-folkmordet',
    'askan-fran-campi-flegrei-nar-don',
    'atlantiska-slavhandeln',
    'atombomberna-hiroshima-nagasaki',
    'attackerna-11-september-2001',
    'auschwitz-befrias',
    'babyn-jar-1941',
    'digerdoden',
    'folkmordet-i-kambodja',
    'folkmordet-i-rwanda',
    'herero-och-nama-folkmordet',
    'holodomor',
    'jordbavningen-i-lissabon-1755',
    'jordbavningen-i-valdivia-1960',
    'jordbavningen-och-tsunamin-i-tohoku-2011',
    'challenger-olyckan-1986',
    'justinianska-pesten-541',
    'pesten-i-rom-1656',
    'krakatau-1883',
    'pinatubos-utbrott-1991',
    'samalas-utbrottet-1257',
    'spanska-sjukan',
    'suezkanalen-oppnas',
    'panamakanalen-oppnas',
    'transkontinentala-jarnvagen-1869',
    'storeggaskredet',
    'taget-over-balt-1658',
    'tambora-1815',
    'utbrottet-i-hunga-tonga-2022',
    'titanic-sjunker',
    'tjernobylkatastrofen',
    'tsunamin-365-alexandria',
    'tsunamin-i-indiska-oceanen-2004',
    'vesuvius-79',
    'vulkanutbrottet-pa-thera',
  ].sort()); // valfri ordning, så att nya rader kan spridas ut och inte krockar
});

test('Pinatubo 1991: källans platser nås rätt dag, bältet blir ett helt varv på 22 dagar och stegen följer dagarna', () => {
  const post = animationer.find(m => m.event === 'pinatubos-utbrott-1991'), tr = las(post.track);
  assert.deepEqual(tr.columns, ['day', 'front', 'tail', 'south', 'north']);
  assert.ok(tr.rows.every((r, i) => r[1] < r[2] && r[3] < r[4] && (!i || (r[0] > tr.rows[i - 1][0] && r[1] < tr.rows[i - 1][1]))));
  assert.deepEqual(tr.rows.map(r => r[0]), [0, 1, 2, 3, 4, 8, 15, 22]); // 15, 16, 17, 18, 19, 23 och 30 juni samt 7 juli
  const [lon, lat] = byId[post.event].location.coordinates, slut = tr.rows.at(-1);
  assert.ok(Math.abs(slut[1] - (lon - 360)) < 1e-6 && slut[0] * 24 === tr.hours);
  assert.deepEqual(tr.places[0].point, [lat, lon, 0]);
  for (const p of tr.places.slice(1)) { // fronten är vid platsen den dagen, och platsen ligger i bältet
    const r = tr.rows.find(x => x[0] === p.point[2] / 1440);
    assert.ok(Math.abs(r[1] - p.point[1]) < 0.2 && p.point[0] > r[3] && p.point[0] < r[4], p.name.sv);
  }
  const at = d => Math.round(tr.play[0] + (tr.play[1] - tr.play[0]) * d * 24 / tr.hours);
  assert.equal(post.steps[1].at, at(3)); assert.equal(post.steps.at(-1).at, at(22));
  assert.ok(post.steps[2].at > at(110 / 24)); // askan var borta efter 110 timmar
  for (const [l, ord] of Object.entries({ sv: 'tragedi', en: 'tragedy', de: 'Tragödie', es: 'tragedia', fr: 'tragédie' })) assert.ok(post.steps.at(-1).text[l].includes(ord), l);
  assert.match(post.steps.at(-1).text.sv, /200–300.*USGS.*847.*Wikipedia/);
});

// ---------- Serien (js/animationer/serie.js) ----------
const serier = animationer.filter(m => m.scene === 'serie'), samtida = animationer.filter(m => m.scene === 'samtidighet');

test('serien: händelserna finns, står i årsordning, och varje plats tänds när klockan visar händelsens år', () => {
  assert.ok(serier.length);
  for (const m of serier) {
    const tr = las(m.track), klocka = tr.years;
    assert.deepEqual(tr.labels.map(l => l.event), m.events);
    assert.ok(tr.view === 'world' || tr.camera?.every(r => r.length === 4), m.event);
    let fore = -Infinity;
    for (const id of m.events) {
      const e = byId[id];
      assert.ok(['source-checked', 'two-sources'].includes(e.review) && e.location?.coordinates, id);
      const ms = tidForAr(klocka, e.start);
      assert.ok(ms >= fore && ms < m.duration, id); fore = ms;
      assert.ok(Math.abs(arVid(klocka, ms) - e.start) < 1e-6 || ms === klocka[0][0], id);
    }
  }
});

test('serien: scenens kod innehåller varken årtal eller händelser, och ritar inga linjer mellan platserna', () => {
  const kod = fs.readFileSync(new URL('../js/animationer/serie.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(kod, /\b1[5-9]\d\d\b|\b20[0-3]\d\b/);
  assert.doesNotMatch(kod, /Line|Tube|storcirkel|\.band\(/);
  for (const m of serier) for (const id of m.events) assert.ok(!kod.includes(id));
});

test('klockan i serien: rät linje mellan hållpunkterna, och åren går att räkna baklänges', () => {
  const k = [[1000, 1900], [2000, 1910], [4000, 1920]];
  assert.deepEqual([arVid(k, 0), arVid(k, 1500), arVid(k, 3000), arVid(k, 9000)], [1900, 1905, 1915, 1920]);
  assert.deepEqual([tidForAr(k, 1890), tidForAr(k, 1905), tidForAr(k, 1915), tidForAr(k, 1930)], [1000, 1500, 3000, Infinity]);
});

test('serien om rösträtt: årtalen är källornas, stegen följer platserna och texten säger aldrig vem som var först', () => {
  const m = serier.find(x => x.event === 'kvinnlig-rostratt-nya-zeeland'), tr = las(m.track);
  const ar = Object.fromEntries(m.events.map(id => [tr.labels.find(l => l.event === id).name.en, byId[id].start]));
  // IPU:s kronologi; Wyoming ur WyoHistory, Japan (första valet) ur nippon.com och Saudiarabien ur Human Rights Watch
  assert.deepEqual(ar, { 'Wyoming, USA': 1869, 'New Zealand': 1893, Australia: 1902, Finland: 1906, Norway: 1913, Denmark: 1915, 'Great Britain': 1918, Germany: 1918, 'United States': 1920, Sweden: 1921, 'Ceylon (Sri Lanka)': 1931, Brazil: 1932, Turkey: 1934, Japan: 1946, Bolivia: 1952, Mexico: 1953, Egypt: 1956, Iran: 1963, Switzerland: 1971, Liechtenstein: 1984, 'Saudi Arabia': 2015 });
  const nar = id => tidForAr(tr.years, byId[id].start);
  assert.ok(nar('kvinnor-far-rostratt-1902') < m.steps[2].at && nar('kvinnor-far-rostratt-1902') + 500 > m.steps[1].at);
  assert.ok(nar('kvinnlig-rostratt-i-schweiz-1971') >= m.steps[4].at && nar('kvinnlig-rostratt-i-brasilien-1932') >= m.steps[3].at);
  for (const s of [m.caption, ...m.steps.map(x => x.text)]) { assert.doesNotMatch(s.sv, /först(a|e)? (landet|i världen)|\bförst i\b/i); assert.doesNotMatch(s.en, /first country|the first to/i); }
});

test('samtidigheten: tiden går lika fort, varje händelse pågår i fönstret, och texten rangordnar inte', () => {
  assert.deepEqual(samtida.map(m => m.event).sort(), ['angkor-wat', 'la-cumparsita-1916', 'mohenjo-daro']);
  for (const m of samtida) {
    const tr = las(m.track), [[, fran], [slut, till]] = tr.years;
    assert.equal(tr.years.length, 2);
    assert.ok(slut < m.duration && m.events.includes(m.event));
    assert.deepEqual(tr.labels.map(l => l.event), m.events);
    for (const id of m.events) {
      assert.ok(['source-checked', 'two-sources'].includes(byId[id].review), id);
      assert.ok(byId[id].start <= till && byId[id].end >= fran, id);
    }
    for (const x of [m.caption, ...m.steps.map(s => s.text)]) { assert.doesNotMatch(x.sv, /störst|mest utvecklad|först i|första/i); assert.doesNotMatch(x.en, /largest|greatest|most advanced|first in the world/i); }
  }
});

test('samtidigheten: fönstren 1000–1300 och 2700–2300 f.Kr. har minst fyra händelser, och åren i texten stämmer med fönstret', () => {
  for (const [id, fran, till, text] of [['angkor-wat', 1000, 1300, '1000–1300'], ['mohenjo-daro', -2699, -2299, '2700–2300']]) {
    const m = samtida.find(x => x.event === id), tr = las(m.track);
    assert.ok(m.events.length >= 4);
    assert.deepEqual(tr.years.map(y => y[1]), [fran, till]);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(m.steps[0].text[l].includes(text), l);
  }
});
