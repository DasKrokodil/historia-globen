// De stilla minnena (#4739, DasKrokodil 2026-12-24: "Gör dem utan rörelse"): raderna ur källorna, åren i rubriken under offren och ord som måste stå där.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { vinkel } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const { moments } = las('data/moments.json'), byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

// rows: radernas tid (kolumnerna efter lat och lon). annanPlats: minnet visar andra platser än händelsens egen.
const MINNEN = {
  'auschwitz-befrias': { rows: [[1945, 1, 27]], period: [1940, 1945], forst: ['i det ockuperade Polen'], sist: ['1,1 miljoner', 'judar', 'polacker', 'romer och sinti'] }, // ett tyskt läger, inte ett polskt
  'folkmordet-i-rwanda': { rows: [[1994, 4, 7]], period: [1994, 1994], forst: ['folkmordet på tutsier'], sist: ['kanske fler än en miljon', 'tutsier', 'hutuer'] },
  'armeniska-folkmordet': { rows: [[1915, 4, 24]], period: [1915, 1916], forst: ['armeniska folkmordet'], sist: ['664 000', '1,2 miljoner', 'armenier'] },
  'herero-och-nama-folkmordet': { rows: [[1904, 1908]], period: [1904, 1908], forst: ['hererofolket', 'namafolket'], sist: ['100 000', 'herero och nama'] },
  'holodomor': { rows: [[1932, 1933]], period: [1932, 1933], forst: ['sovjetiska Ukraina'], sist: ['Miljontals', '3,9 miljoner', 'bönder'] },
  'folkmordet-i-kambodja': { rows: [[1975, 4, 17]], period: [1975, 1979], forst: ['Röda khmererna', 'Phnom Penh'], sist: ['två miljoner', 'cham', 'vietnameser'] },
  'atlantiska-slavhandeln': { rows: [[], [], []], period: [1519, 1867], annanPlats: true, forst: ['slavhandlare från Europa och Amerika', 'Luanda, Bonny och Ouidah'], sist: ['12,5 miljoner', 'två miljoner dog', '10,7 miljoner', 'barn'] },
  'babyn-jar-1941': { rows: [[1941, 9, 29, 30]], period: [1941, 1943], forst: ['33 771 judar', 'SS, tysk polis'], sist: ['kvinnor, barn', 'romer', 'psykiatriskt sjukhus'] },
};

test('Den stilla byggnaden (#4904): Auschwitz har den, texten finns på fem språk, och den rör sig inte', () => {
  const kod = f => fs.readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8'), minnen = kod('figurer-minnen.js');
  const former = [...minnen.matchAll(/^ {2}'([a-z-]+)'\(fig\) \{/gm)].map(m => m[1]);
  assert.ok(former.includes('camp-gatehouse'));
  assert.equal(byId['auschwitz-befrias'].figure, 'camp-gatehouse');
  for (const sprak of ['sv', 'en', 'de', 'es', 'fr']) assert.match(las(`data/ui/${sprak}.json`)['animation.figure.camp-gatehouse'], /Auschwitz-Birkenau.*1945/, sprak);
  const post = moments.find(m => m.event === 'auschwitz-befrias');
  assert.ok(post.sources.includes('commons-bild-dodsmarscherna-1944-1945')); // fotot som byggnaden är förenklad efter
  assert.match(kod('animationer/minne.js'), /for \(const stall of hus\) stall\(\);/); // inget ms: samma läge i varje bildruta
  assert.doesNotMatch(minnen, /performance\.now|Date\.now|\bms\b/);
  assert.match(kod('figurer.js'), /lugn\(\) \|\| MINNEN\[s\.e\.figure\] \? 1/); // reser sig inte i ?prova=figurer
});

test('Figurerna i de stilla minnena (#4904): formen finns, texten finns på fem språk, och minnena utan figur har ingen', () => {
  const minnen = fs.readFileSync(new URL('../js/figurer-minnen.js', import.meta.url), 'utf8');
  const former = [...minnen.matchAll(/^ {2}'([a-z-]+)'\(fig\) \{/gm)].map(m => m[1]), egenskaper = las('schemas/animation-track.schema.json').properties;
  const schema = [...egenskaper.places.items.properties.figure.enum, ...egenskaper.figure.properties.form.enum];
  assert.deepEqual([...schema].sort(), [...former].sort());
  for (const form of former) for (const sprak of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(las(`data/ui/${sprak}.json`)[`animation.figure.${form}`], `${form} ${sprak}`);
  const platsen = id => las(moments.find(m => m.event === id && m.type === 'animation').track).places.map(p => p.figure ?? null);
  assert.deepEqual(platsen('berlinmurens-fall'), [null, 'concrete-wall']);
  assert.deepEqual(platsen('sydafrikas-forsta-fria-val'), ['ballot-box', null]);
  assert.deepEqual(platsen('smittkoppor-utrotas'), ['bifurcated-needle', null, null, null]);
  assert.deepEqual(platsen('atombomberna-hiroshima-nagasaki'), ['dome-ruin', 'black-pillar']);
  assert.deepEqual(platsen('attackerna-11-september-2001'), ['square-towers', null, null, null]); // Pentagon och Shanksville har bara sina punkter
  assert.deepEqual(platsen('folkmordet-i-kambodja'), ['school-block']);
  assert.deepEqual(platsen('atlantiska-slavhandeln'), [null, null, 'corner-tower-fort']); // ett fort, inget skepp
  for (const id of ['atombomberna-hiroshima-nagasaki', 'attackerna-11-september-2001', 'folkmordet-i-kambodja', 'atlantiska-slavhandeln']) assert.ok(!byId[id].figure, id); // bara i minnet, inte bland figurerna
  for (const sprak of ['sv', 'en', 'de', 'es', 'fr']) assert.match(las(`data/ui/${sprak}.json`)['animation.figure.school-block'], /1976.*S-21|S-21.*1976/, sprak);
  const sparets = id => las(moments.find(m => m.event === id && m.type === 'animation').track).figure;
  assert.deepEqual(sparets('digerdoden'), { form: 'galley', at: [33.2, 18.6], from: 117 }); // oktober 1347, när Sicilien nås
  assert.equal(sparets('bantuexpansionen').form, 'dimple-pot');
  const virus = sparets('spanska-sjukan'); // ute i havet, långt från alla platser, så att det inte pekar ut ett ursprung
  assert.equal(virus.form, 'flu-virus');
  for (const r of las('data/animationer/spanska-sjukan.json').rows) assert.ok(vinkel([virus.at[1], virus.at[0]], [r[2], r[1]]) * 6371 > 2500);
  for (const id of ['digerdoden', 'spanska-sjukan', 'bantuexpansionen']) assert.ok(!byId[id].figure, id);
  // DasKrokodils ja 2026-12-25 gäller också att de här fem inte får någon figur
  for (const id of ['babyn-jar-1941', 'holodomor', 'herero-och-nama-folkmordet', 'armeniska-folkmordet', 'folkmordet-i-rwanda']) {
    assert.ok(!byId[id].figure && platsen(id).every(f => !f), id);
  }
});

for (const [id, { rows, period, annanPlats, forst, sist }] of Object.entries(MINNEN)) {
  test(`Stilla minne, ${id}: händelsens plats, källans tid, inget klockslag, och offren står under åren, inte under dagen`, () => {
    const post = moments.find(m => m.event === id && m.type === 'animation'), tr = las(post.track), sv = post.steps.map(s => s.text.sv.replaceAll('\u00a0', ' '));
    assert.equal(post.scene, 'minne');
    assert.equal(post.tragedy, true);
    assert.ok(!tr.columns.includes('minute'));
    assert.deepEqual(tr.rows.map(r => r.slice(2)), rows);
    if (!annanPlats) assert.ok(tr.rows.some(r => vinkel(byId[id].location.coordinates, [r[1], r[0]]) * 6371 < 5));
    assert.deepEqual(tr.period, period); // utan period skulle rubriken bli en dag eller ett enda år
    assert.equal(tr.camera.length, 1); // kameran står stilla
    for (const o of forst) assert.ok(sv[0].includes(o), o);
    for (const o of sist) assert.ok(sv.at(-1).includes(o), o);
  });
}
