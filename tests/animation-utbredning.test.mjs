// Proven för arternas utbredning (#4965): scenen omraden med tone. De gemensamma proven ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { omradeStyrka, vandringVid, tidForAr, arVid } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.scene === 'omraden').map(m => ({ m, tr: las(m.track) }));
const arter = animationer.filter(a => a.tr.tone);
const spar = id => arter.find(a => a.m.event === id).tr;
const bp = y => 1950 - y, sedan = y => 2001 - y; // kalibrerade BP och år sedan, astronomisk årsräkning

test('Ett område tonar in under sitt spann, ut när arten försvinner, och står kvar när slutet är null', () => {
  const o = { fran: -5000, till: -4000, sist: -2000, borta: -1000 };
  assert.deepEqual([-5000, -4000, -3000, -2000, -1000].map(ar => omradeStyrka(o, ar)), [0, 1, 1, 1, 0]);
  assert.equal(omradeStyrka({ fran: -5000, till: -4000, sist: null, borta: null }, 2000), 1);
  assert.equal(omradeStyrka({ fran: -5000, till: -4000 }, 2000), 1); // bantuexpansionen har inget slut
});

test('Figuren står still före första och efter sista platsen och är på platserna rätt år', () => {
  const p = [[-3000, 10, 20], [-2000, 30, 40], [-1000, 50, 80]];
  const nara = (ar, lat, lon) => { const q = vandringVid(p, ar); assert.ok(Math.abs(q.lat - lat) < 0.01 && Math.abs(q.lon - lon) < 0.01, `${ar}: ${q.lat}, ${q.lon}`); };
  nara(-9000, 10, 20); nara(-3000, 10, 20); nara(-2000, 30, 40); nara(-1000, 50, 80); nara(0, 50, 80);
  const mitt = vandringVid(p, -2500); assert.ok(mitt.lat > 10 && mitt.lat < 31 && mitt.lon > 20 && mitt.lon < 40);
});

for (const { m, tr } of arter) test(`Utbredningen ${m.event}: spannen stämmer, slutbilden hinner fram och texten säger att det är en tolkning`, () => {
  const kol = Object.fromEntries(tr.columns.map((k, i) => [k, i])), slut = tr.years.at(-1);
  assert.ok(m.duration >= slut[0] + 900, 'slutbilden behöver 900 ms');
  assert.ok(tr.rows.length <= 20, 'skuggningen rymmer 20 områden');
  for (const r of tr.rows) {
    assert.ok(r[kol.from] <= r[kol.to], `${r}`);
    if (r[kol.last] === null) { assert.equal(r[kol.gone], null); continue; }
    assert.ok(r[kol.to] <= r[kol.last] && r[kol.last] < r[kol.gone] && r[kol.gone] <= slut[1], `${r}`);
  }
  assert.ok(tr.rows.every(r => r[kol.from] >= tr.years[0][1]));
  if (tr.walk) {
    const ar = tr.walk.points.map(p => p[0]); assert.deepEqual(ar, ar.toSorted((a, b) => a - b));
    const ordlista = las('data/ui/sv.json'); assert.ok(ordlista[`animation.figure.${tr.walk.form}`]);
  }
  for (const [l, ord] of Object.entries({ sv: 'tolkning', en: 'interpretation', de: 'deutung', es: 'interpretación', fr: 'interprétation' })) for (const s of [m.steps[0].text, m.caption]) assert.ok(s[l].toLowerCase().includes(ord), l);
  assert.ok(m.caption.sv.includes('inga gränser') && m.caption.sv.includes('kusten är dagens'));
  const art = las('data/arter.json').species.find(s => s.id === m.event || s.id === { 'jebel-irhoud': 'sapiens' }[m.event]);
  if (art) assert.equal(tr.tone, art.color, 'samma färg som i data/arter.json');
});

test('Neandertalarna: spannen är källornas', () => {
  const tr = spar('neandertalare'), r = tr.rows;
  assert.deepEqual(r[0].slice(3, 5), [sedan(460000), sedan(430000)]); // Demuro m.fl. 2019
  assert.deepEqual(r[0].slice(5), [bp(41030), bp(39260)]); // Higham m.fl. 2014
  assert.deepEqual(r[4].slice(3, 5), [sedan(130000), sedan(120000)]); // Cerrito m.fl. 2022
  assert.deepEqual(r[5].slice(5), [bp(44200), bp(40600)]); // Devièse m.fl. 2021
  assert.deepEqual(r[10].slice(3, 5), [bp(46130), bp(44990)]); // Pigott m.fl. 2025
  assert.equal(r[12][6], bp(37100)); // Zilhão m.fl. 2017
  assert.ok(arVid(tr.years, tidForAr(tr.years, -57000)) >= -57001);
});

test('Mammuten: fossilens spann ur Nogués-Bravo m.fl. 2008, öarna sist och ingen vandring påstås', () => {
  const tr = spar('mammutar-wrangel'), r = tr.rows, m = arter.find(a => a.m.event === 'mammutar-wrangel').m;
  assert.deepEqual(r[9].slice(3), [55720, 46720, 11320, 10720].map(bp)); // Tajmyr
  assert.deepEqual(r[15].slice(3), [35890, 34170, 4210, 3850].map(bp)); // Wrangelön
  assert.deepEqual(r[14].slice(5), [5700, 5500].map(bp)); // Saint Paul, Graham m.fl. 2016
  assert.deepEqual(r.toSorted((a, b) => b[6] - a[6]).slice(0, 2), [r[15], r[14]]);
  assert.ok(m.caption.sv.includes('omstritt'));
  assert.ok(las('data/ui/sv.json')['animation.figure.mammoth'].includes('Ingen sådan vandring är känd'));
});

test('Jättehjort och grottbjörn: de yngsta fynden ur Rey-Iglesia m.fl. 2021, Baca m.fl. 2016 och Gretzinger m.fl. 2019', () => {
  const h = spar('de-sista-jattehjortarna').rows, b = spar('de-sista-grottbjornarna').rows, sist = r => r.toSorted((x, y) => y[5] - x[5]).map(x => [x[0], x[1]]);
  assert.deepEqual(sist(h).slice(0, 2), [[52.395, 36.477], [56.92, 62.73]]); // Maloarchangelsk och Kamysjlov
  assert.deepEqual(b[2].slice(5), [23907, 23461].map(bp)); // Trene
  assert.deepEqual(b[1].slice(5), [25648, 24807].map(bp)); // Stajnia
  const p = spar('de-sista-grottbjornarna').walk.points;
  assert.deepEqual(p[0].slice(1), p[1].slice(1)); // björnen står still: ingen vandring är känd
});

test('Homo erectus och denisovaner: spannen är källornas, och ingen vandring påstås för denisovanerna', () => {
  const e = spar('homo-erectus-ngandong').rows, d = spar('denisovaner');
  assert.deepEqual([e[7][3], e[7][6]], [sedan(117000), sedan(108000)]); // Ngandong, Rizal m.fl. 2020
  assert.deepEqual([e[6][3], e[16][3]], [sedan(1800000), sedan(1300000)]); // Sangiran, Husson m.fl. 2022 och Matsu’ura m.fl. 2020
  assert.equal(e.toSorted((a, b) => b[6] - a[6])[0], e[7]); // Ngandong är sist
  assert.equal(d.walk, undefined);
  assert.deepEqual([d.rows[4][3], d.rows[4][6]], [sedan(164000), sedan(131000)]); // Tam Ngu Hao 2, Demeter m.fl. 2022
  assert.ok(las('data/ui/sv.json')['animation.figure.erectus'].includes('gissningar'));
});

test('Moafåglarna: modellen och fynden hålls isär, och texten säger att färgen är en datormodell', () => {
  const m = spar('moafaglarna-dor-ut'), post = las('data/moments.json').moments.find(p => p.event === 'moafaglarna-dor-ut' && p.type === 'animation');
  const fynd = m.rows.filter(r => r[2] === 30), modell = m.rows.filter(r => r[2] !== 30);
  assert.deepEqual(fynd.map(r => r.slice(5)), [[1287, 1391], [1370, 1400], [1300, 1420]]); // Wood m.fl. 2012, Wood och Wilmshurst 2019, Anderson m.fl. 2010
  assert.equal(Math.max(...modell.map(r => r[6])), 1567); // Tomlinson m.fl. 2023
  assert.ok(m.places.every(p => fynd.includes(m.rows[p.row])), 'bara fynd får skylt');
  for (const [l, ord] of Object.entries({ sv: ['datormodell', 'inte fynd'], en: ['computer model', 'not finds'], de: ['Computermodell', 'keine Funde'], es: ['modelo informático', 'no hallazgos'], fr: ['modèle informatique', 'pas des vestiges'] })) assert.ok(ord.every(o => post.caption[l].includes(o)) && post.steps[0].text[l].includes(ord[1]), l);
  const prickar = post.steps[2]; // steget om prickarna visas medan de syns
  assert.ok(prickar.text.sv.startsWith('Prickarna') && m.years.find(y => y[0] === prickar.at)[1] < Math.min(...fynd.map(r => r[6])));
});
