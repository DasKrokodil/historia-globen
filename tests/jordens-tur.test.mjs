// Turerna i jordens läge (#1520): formatet, källorna, språken och vägen mellan stegen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { earthTourProblems, maBetween } from '../js/ui/jordens-tur.js';
import { glesa, hojdVid, linjeVid, spridToppar } from '../js/jordens-bergskedjor.js';
import { THREE } from '../js/globe.js';
import { figurUpp, vyLutning } from '../js/jordens-figurer.js';
import { TIDER, lage } from '../js/jordens-nedslag.js';
import { kedja, kropp, skulptera } from '../js/jordens-skulptur.js';

const json = p => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const src = json('data/sources.json');
const sources = new Set((Array.isArray(src) ? src : Array.isArray(src.sources) ? src.sources : Object.values(src.sources)).map(s => s.id));
const bergskedjor = json('data/jordens-bergskedjor.json').items;
const ranges = new Set(bergskedjor.map(b => b.id));
const dir = new URL('../data/turer/jordens/', import.meta.url);
// Var en figur får stå: fyndplatsen vriden till släktets närmaste kartsteg (forntida-plats.json), eller en plats i turplatser.json (#4732)
const forntida = json('data/utkast/jordens-historia/forntida-plats.json').items;
const turplatser = json('data/utkast/jordens-historia/turplatser.json').platser;
const kartsteg = json('data/forntida-kartsteg.json').steps;
const narmast = (steg, ma) => [...steg].sort((a, b) => Math.abs(a - ma) - Math.abs(b - ma) || a - b)[0];
function paFyndplats(tur, s, f) {
  const lika = ([lon, lat]) => lon === f.lon && lat === f.lat;
  if (turplatser.some(p => p.form === f.form && p.turer.includes(tur) && p.kartsteg === (kartsteg.includes(s.ma) || p.kartsteg === s.ma ? s.ma : narmast(kartsteg, s.ma)) && lika(p.da))) return true;
  const at = forntida[f.form]?.steg ?? {};
  return !!at[narmast(Object.keys(at).map(Number), s.ma)]?.some(lika);
}

for (const f of fs.readdirSync(dir)) {
  const tour = json(`data/turer/jordens/${f}`);
  test(`${f}: hel på fem språk, med källor som finns`, () => {
    assert.deepEqual(earthTourProblems(tour, { sources, ranges }), []);
    assert.equal(`${tour.id}.json`, f);
  });
  test(`${f}: förbjudna formuleringar (#1518) och fast mellanslag på franska`, () => {
    const all = JSON.stringify(tour);
    assert.doesNotMatch(all, /här levde|inga fynd/i);
    const fr = [];
    JSON.stringify(tour, (k, v) => { if (k === 'fr') fr.push(v); return v; });
    for (const s of fr) assert.doesNotMatch(s, /[^\u00a0\u202f][;?!]|[ ][:;?!»]/, s);
  });
}

test('en trasig tur ger problem: källa som saknas, tid som går bakåt och språk som saknas', () => {
  const tour = structuredClone(json('data/turer/jordens/pangea.json'));
  tour.steps[1].sources = ['finns-inte'];
  tour.steps[2].ma = 400;
  delete tour.steps[0].text.fr;
  const p = earthTourProblems(tour, { sources }).join('\n');
  assert.match(p, /finns-inte finns inte/);
  assert.match(p, /tiden går inte framåt/);
  assert.match(p, /text saknas på fr/);
});

test('vägen mellan två steg börjar och slutar exakt', () => {
  assert.equal(maBetween(300, 252, 0), 300);
  assert.equal(maBetween(300, 252, 0.5), 276);
  assert.equal(maBetween(300, 251.5, 1), 251.5);
  assert.equal(maBetween(300, 252, -1), 300);
});

test('Dinosaurernas tid (#4702): tiderna, spannen, källorna och kameran är datans, inget är skrivet för hand vid sidan av', () => {
  const tour = json('data/turer/jordens/dinosaurernas-tid.json');
  const genera = json('data/jordens/slakten.json').items.filter(g => g.group === 'Dinosauria');
  const figurer = fs.readFileSync(new URL('../js/jordens-figurer.js', import.meta.url), 'utf8');
  const steps = tour.steps.slice(0, -1), used = [];
  assert.ok(tour.steps.every(s => s.ma % 5 === 0), 'reglaget avrundar till fem miljoner år här: tiden i filen ska vara den som visas');
  for (const s of steps) {
    const found = genera.filter(g => s.title.sv.includes(g.scientificName));
    assert.ok(found.length, `${s.id}: inget släkte ur slakten.json i rubriken`);
    for (const g of found) {
      used.push(g.id);
      assert.equal(g.review, 'source-checked');
      assert.ok(s.ma <= g.span.oldest && s.ma >= g.span.youngest, `${g.id}: ${s.ma} ligger utanför ${g.span.oldest}–${g.span.youngest}`);
      for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
        const nums = s.text[l].replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d+)?/g).map(Number);
        for (const n of [g.span.oldest, g.span.youngest]) assert.ok(nums.includes(n), `${g.id} ${l}: ${n} saknas i texten`);
      }
      // Där PBDB och Wikidata skiljer sig (anmärkningen i slakten.json) står Wikidatas tid i texten
      if (/Wikidata/.test(g.note?.sv ?? '')) { assert.match(s.text.sv, /Wikidata/, g.id); assert.ok(s.sources.includes('wikidata'), g.id); }
    }
    // Figurerna (#4709) står på en av fyndplatserna i den forntida platsen vid släktets närmaste kartsteg; kameran är mitt emellan dem
    assert.deepEqual(s.figures.map(f => f.form), found.map(g => g.id));
    for (const f of s.figures) {
      assert.ok(paFyndplats(tour.id, s, f), `${s.id}: figuren ${JSON.stringify(f)} står inte på en fyndplats`);
      assert.ok(figurer.includes(`\n  ${f.form}: () =>`), `${f.form}: ingen form i js/jordens-figurer.js`);
    }
    for (const k of ['lat', 'lon']) {
      const mitt = s.figures.reduce((n, f) => n + f[k], 0) / s.figures.length;
      assert.ok(Math.abs(s.camera[k] - mitt) <= 1, `${s.id}: kameran ${JSON.stringify(s.camera)}, figurerna ${mitt}`);
    }
    // Bilderna (#4709): minst en per steg, filen finns, och en tolkning är märkt som rekonstruktion
    assert.ok(s.images.length, s.id);
    for (const m of s.images) {
      assert.ok(fs.existsSync(new URL(`../${m.file}`, import.meta.url)), m.file);
      if (m.kind === 'illustration') { assert.match(m.label.sv, /rekonstruktion/i); assert.match(m.caption.sv, /^Rekonstruktion/); }
      assert.ok(m.caption.sv.includes(m.license), `${m.file}: licensen i bildtexten`);
    }
  }
  assert.equal(new Set(used).size, 11);
  // Sista steget: fåglarna är dinosaurier som överlevde, och inget av släktena når längre fram än krita–paleogen-gränsen
  assert.match(tour.steps.at(-1).text.sv, /utom fåglarna, som också är dinosaurier/);
  assert.ok(genera.every(g => g.span.youngest >= 66));
});

test('nedslaget (#4719): sista steget har asteroiden på kraterns plats, sin egen märkning och bara uppgifter ur handelser.json', () => {
  const end = json('data/turer/jordens/dinosaurernas-tid.json').steps.at(-1);
  const ids = ['chicxulubkratern', 'krita-paleogen-utdoendet'], events = json('data/jordens/handelser.json').items.filter(h => ids.includes(h.id));
  assert.equal(events.length, 2);
  assert.ok(events.every(h => h.review === 'source-checked'));
  for (const h of events) for (const s of h.sources) assert.ok(end.sources.includes(s), s);
  // Borrplats M0077 i kratern (21,45° N, 89,95° V, Pickersgill m.fl. 2026) vriden till kartsteget 65 med tools/forntida_rotation.py
  assert.deepEqual(end.figures, [{ form: 'asteroid', lat: 26.59, lon: -70.47 }]);
  assert.match(end.figureNote.sv, /^Illustration, inte skalenlig/);
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.deepEqual(end.text[l].match(/\d+/g), ['66', '200', '2020', '65'], l);
});

test('nedslagets förlopp (#4719): ljuset tonar upp och ned en enda gång, och slutläget är stilla damm utan explosion', () => {
  assert.equal(lage(0).vag, 0);
  assert.equal(lage(TIDER.nedslag).vag, 1);
  let toppar = 0, forra = 0, upp = true;
  for (let t = 0; t <= TIDER.slut; t += 0.02) { const { ljus } = lage(t); if (upp && ljus < forra) { toppar++; upp = false; } else if (ljus > forra) upp = true; forra = ljus; }
  assert.equal(toppar, 1);
  const slut = lage(TIDER.slut);
  assert.deepEqual([slut.ljus, slut.ring, slut.molnljus], [0, 0, 0]);
  assert.ok(slut.damm > Math.PI, 'dammet når hela klotet');
});

test('figurerna står på klotet (#4719): rakt ut från ytan, och lutade bara när platsen ses nästan rakt uppifrån', () => {
  const mot = new THREE.Vector3(0, 0, 1), skarm = new THREE.Vector3(0, 1, 0), grader = v => new THREE.Vector3(0, Math.sin(v * Math.PI / 180), Math.cos(v * Math.PI / 180));
  for (const v of [-90, -60, -45, 45, 60, 90]) assert.ok(figurUpp(grader(v), mot, skarm).angleTo(grader(v)) < 1e-6, `${v} grader`);
  for (let v = -90; v <= 90; v += 5) assert.ok(figurUpp(grader(v), mot, skarm).angleTo(grader(v)) < 41 * Math.PI / 180, `${v} grader: figuren lutar för mycket mot marken`);
  assert.ok(figurUpp(grader(18), mot, skarm).angleTo(mot) > 35 * Math.PI / 180, 'i turens vy ses djuret från sidan, inte uppifrån');
  assert.ok(vyLutning([{ form: 'stegosaurus' }]) > 0);
  assert.equal(vyLutning([{ form: 'asteroid' }]), 0);
  assert.equal(vyLutning(undefined), 0);
});

test('Visste du? om Stegosaurus och Tyrannosaurus (#4709): siffrorna går att räkna fram ur spannen', () => {
  const step = json('data/turer/jordens/dinosaurernas-tid.json').steps.find(s => s.fact);
  assert.equal(step.id, 'tyrannosaurus-triceratops');
  assert.deepEqual(step.fact.sources, ['usgs-dinosaurs-together', 'wikidata', 'pbdb']);
  // USGS: cirka 80 och 66; Wikidata 150 och 68 ger 82; PBDB-spannen överlappar (#5206)
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.deepEqual(step.fact.text[l].replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d+)?/g).map(Number), [80, 66, 150, 68, 82, 161.5, 93.9, 83.6, 66, 2001], l);
  // Wikidatas spann står i turens texter: Stegosaurus 155–150, Tyrannosaurus 68–66
  const text = id => json('data/turer/jordens/dinosaurernas-tid.json').steps.find(s => s.id === id).text.sv;
  assert.match(text('stegosaurus'), /Wikidata bara 155–150/);
  assert.match(text('tyrannosaurus-triceratops'), /68–66 för Tyrannosaurus/);
  assert.ok(Math.abs(150 - 68 - 80) <= 5 && 150 - 68 > 66);
  assert.ok(93.9 > 83.6, 'PBDB-spannen överlappar');
});

// Fjäderdinosaurierna och Rekordjättarna (#4732)
for (const [id, former] of [['fjaderdinosaurierna', ['archaeopteryx', 'psittacosaurus', 'yutyrannus', 'velociraptor', 'tyrannosaurus']],
  ['rekordjattarna', ['giraffatitan', 'giganotosaurus', 'spinosaurus', 'argentinosaurus', 'tyrannosaurus']]]) {
  test(`${id} (#4732): släktena, platserna, spannen och bilderna är datans, och siffrorna är desamma på alla språk`, () => {
    const tour = json(`data/turer/jordens/${id}.json`), genera = json('data/jordens/slakten.json').items;
    const figurer = fs.readFileSync(new URL('../js/jordens-figurer.js', import.meta.url), 'utf8');
    const tal = v => v.replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
    assert.deepEqual(tour.steps.map(s => s.id), former);
    assert.ok(tour.steps.every(s => s.ma % 5 === 0));
    for (const s of tour.steps) {
      const g = genera.find(x => x.id === s.id), [f] = s.figures;
      assert.equal(g.review, 'source-checked');
      assert.ok(s.title.sv.startsWith(g.scientificName));
      assert.deepEqual(s.figures.map(x => x.form), [s.id]);
      assert.ok(paFyndplats(id, s, f), `${s.id}: figuren ${JSON.stringify(f)} står inte på en fyndplats`);
      assert.ok(figurer.includes(`\n  ${s.id}: () =>`), s.id);
      for (const k of ['lat', 'lon']) assert.ok(Math.abs(s.camera[k] - f[k]) <= 1, s.id);
      // Kartan står utanför PBDB:s spann bara där en annan källa anger en yngre tid, och då säger texten att källorna skiljer sig
      if (s.ma > g.span.oldest || s.ma < g.span.youngest) { assert.match(s.text.sv, /Källorna skiljer sig/); assert.equal(s.status, 'omtvistat'); assert.ok(s.sources.includes(`nhm-dino-${s.id}`)); }
      for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
        for (const n of [g.span.oldest, g.span.youngest]) assert.ok(tal(s.text[l]).includes(n), `${s.id} ${l}: ${n} saknas`);
        for (const v of [s.title, s.text, s.fact?.text, s.question, s.answer?.text]) if (v) assert.deepEqual(tal(v[l]).sort(), tal(v.sv).sort(), `${s.id} ${l}`);
      }
      assert.equal(/Wikidata/.test(s.text.sv), s.sources.includes('wikidata'), s.id);
      assert.ok(s.images.length, s.id);
      for (const m of s.images) {
        assert.ok(fs.existsSync(new URL(`../${m.file}`, import.meta.url)), m.file);
        if (m.kind === 'illustration') { assert.match(m.label.sv, /rekonstruktion/i); assert.match(m.caption.sv, /^Rekonstruktion/); }
        assert.ok(m.caption.sv.includes(m.license), m.file);
      }
    }
    assert.match(tour.figureNote.sv, /påhittade.*går inte att jämföra/);
  });
}

test('Rekordjättarna (#4732): måtten står som uppskattningar, och "mer än åtta gånger" går att räkna fram', () => {
  const tour = json('data/turer/jordens/rekordjattarna.json'), steg = id => tour.steps.find(s => s.id === id);
  assert.match(tour.steps[0].text.sv, /^Alla mått i turen är uppskattningar/);
  assert.match(steg('argentinosaurus').text.sv, /70–90 ton/);
  assert.match(steg('tyrannosaurus').text.sv, /6–8 ton/);
  assert.match(steg('tyrannosaurus').fact.text.sv, /mer än åtta gånger/);
  assert.ok(70 / 8 > 8);
});

test('skulpturen (#4709): en sluten yta med normaler utåt, färg per punkt och två kedjor som smält ihop', () => {
  const f = kropp([kedja([[0, 0, -0.1, 0.05], [0, 0, 0.1, 0.05]]), kedja([[0, 0, 0, 0.03], [0, 0.12, 0, 0.03]], { del: 'arm' })]);
  assert.ok(f(0, 0, 0) < 0 && f(0, 0.1, 0) < 0 && f(0, 0.2, 0) > 0);
  assert.equal(f.del(0, 0.12, 0), 'arm');
  const g = skulptera(f, () => [0.5, 0.5, 0.5], { steg: 0.012 });
  let r; do r = g.next(); while (!r.done);
  const { pos, norm, farg, index } = r.value;
  assert.ok(pos.length > 300 && pos.length === norm.length && pos.length === farg.length);
  const kanter = new Map();
  for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) { const a = index[i + k], b = index[i + (k + 1) % 3]; kanter.set(`${a},${b}`, (kanter.get(`${a},${b}`) ?? 0) + 1); }
  for (const [k, n] of kanter) { const [a, b] = k.split(','); assert.equal(kanter.get(`${b},${a}`), n, 'ytan har ett hål'); }
  for (let i = 0; i < pos.length; i += 3) assert.ok(f(pos[i] + norm[i] * 0.01, pos[i + 1] + norm[i + 1] * 0.01, pos[i + 2] + norm[i + 2] * 0.01) > 0, 'normalen pekar inåt');
});

test('Bergskedjorna (#4720): spannet, källorna och läget är datans, och varje kedja syns i sitt steg', () => {
  const tour = json('data/turer/jordens/bergskedjorna.json');
  const underlag = json('data/utkast/jordens-historia/urval-bergskedjor.json').bergskedjor;
  const kartsteg = json('data/forntida-kartsteg.json').steps;
  assert.deepEqual([...ranges], ['appalacherna', 'himalaya', 'alperna']);
  for (const b of bergskedjor) {
    const u = underlag.find(x => x.id === b.id);
    assert.deepEqual(b.span, u.spann);
    assert.equal(b.review, 'source-checked');
    for (const id of b.sources) assert.ok(sources.has(id), id);
    assert.deepEqual(Object.keys(b.lines).map(Number), kartsteg.filter(m => m <= b.span.oldest), `${b.id}: ett läge per kartsteg`);
    for (const l of Object.values(b.lines)) for (const [lon, lat, halv] of l) assert.ok(Math.abs(lon) <= 180 && Math.abs(lat) <= 90 && halv > 0 && halv < 5, b.id);
  }
  for (const s of tour.steps) for (const id of s.ranges) {
    const b = bergskedjor.find(x => x.id === id);
    assert.ok(s.ma <= b.span.oldest, `${s.id}: ${id} finns inte än`);
    assert.ok(b.lines[s.ma], `${s.id}: tiden är ett kartsteg`);
  }
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.match(tour.figureNote[l], /^Illustration, |^Ilustración, /);
  assert.match(tour.figureNote.sv, /inte skalenlig/);
});

test('bergskedjornas höjd (#4720): inget före spannet, växer genom det och är lägre i dag när kollisionen är slut', () => {
  const span = { oldest: 325, youngest: 260 };
  assert.equal(hojdVid(span, 330), 0);
  const upp = [325, 310, 290, 270, 260].map(ma => hojdVid(span, ma));
  assert.ok(upp[0] > 0 && upp.every((h, i) => !i || h > upp[i - 1]));
  assert.equal(upp.at(-1), 1);
  assert.ok(hojdVid(span, 0) < 0.6 && hojdVid(span, 0) > 0);
  assert.equal(hojdVid({ oldest: 50, youngest: 0 }, 0), 1);
  assert.equal(linjeVid({ 10: 'a', 20: 'b' }, 15), 'a');
  assert.equal(linjeVid({ 10: 'a', 20: 'b' }, 16), 'b');
});

test('bergskedjornas toppar (#4720): samma varje gång, inom bredden, med olika former; för tätt på skärmen visas bara de största', () => {
  const t = spridToppar(0.4, () => 0.04, 23);
  assert.deepEqual(t, spridToppar(0.4, () => 0.04, 23));
  assert.ok(t.length > 15 && t.every(p => p.u >= 0 && p.u < 1 && Math.abs(p.v) <= 1));
  assert.ok(new Set(t.map(p => p.sort)).size >= 5);
  const p = [{ x: 0, y: 0, w: 20, syns: true }, { x: 5, y: 0, w: 30, syns: true }, { x: 100, y: 0, w: 10, syns: true }, { x: 200, y: 0, w: 30, syns: false }];
  assert.deepEqual(glesa(p), [false, true, true, false]);
});

test('lärarfälten (#5209): årskurs 4–6 kan tills vidare ta enstaka steg, och biologin finns där turen handlar om liv', () => {
  const bio = 'skolverket-lgr22-biologi';
  for (const id of ['pangea', 'bergskedjorna', 'dinosaurernas-tid', 'fjaderdinosaurierna', 'rekordjattarna']) {
    const { lesson } = json(`data/turer/jordens/${id}.json`);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.match(lesson.teacher[l], /4(–| à )6/, `${id} ${l}`);
    const c = lesson.curriculum.filter(x => x.sources.includes(bio));
    assert.equal(c.length, id === 'bergskedjorna' ? 0 : 1, id);
    for (const x of c) for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.match(x.text[l], /Lgr22.*biolog/i, `${id} ${l}`);
  }
});
