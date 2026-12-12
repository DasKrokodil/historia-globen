// Den synliga tidsskalan (#1313): skarvarna mellan segmenten och skalraden, som sedan #3499 säger i vardagsord att tiden går snabbare
// eller långsammare vid ett byte ("Här går tiden snabbare: varje steg är längre.") i stället för "en tiondel ≈ N år".
// Alla tal räknas ur segmentens egna fält i SEGMENTS (js/timeline.js); inget tal skrivs för hand i texterna. Från #1958 ligger
// segmenten i två reglage (HUMAN_SCALES): "Före 3000 f.Kr." (två delar) och "3000 f.Kr.–i dag" (sex delar).
// Körs på svenska (språket är fast vid import).
import test from 'node:test';
import assert from 'node:assert/strict';
import { SEGMENTS, SEAMS, HUMAN_SCALES, segmentAt, yearsPerTenth, scaleText, SCALE_NOTE_MIN_RATIO, yearToPos, posToYear, MIN_YEAR, MAX_YEAR } from '../js/timeline.js';

test('varje segment har en skala: år per tiondel av tidslinjen, räknat ur segmentets egna fält', () => {
  assert.equal(SEGMENTS.length, 8);
  for (const post of HUMAN_SCALES) for (const s of post.segments) {
    const exact = (s.to - s.from) / (s.b - s.a) / 10;
    const got = yearsPerTenth(s);
    // två gällande siffror: avvikelsen är högst en halv enhet i näst sista siffran
    assert.ok(Math.abs(got - exact) / exact < 0.055, `${s.from}–${s.to}: ${got} mot ${exact}`);
    // och talet går att kontrollera mot reglaget: en tiondel av läget motsvarar ungefär så många år inne i segmentet
    const mid = (s.a + s.b) / 2;
    const measured = posToYear(mid + 0.05, post) - posToYear(mid - 0.05, post);
    assert.ok(Math.abs(measured - got) / got < 0.06 + 2 / got, `${s.from}–${s.to}: mätt ${measured}, skala ${got}`);
  }
});

test('skalan blir tätare ju närmare nutiden: tiondelen rymmer färre år i varje nytt segment', () => {
  const per = SEGMENTS.map(yearsPerTenth);
  for (let i = 1; i < per.length; i++) assert.ok(per[i] < per[i - 1], `segment ${i}: ${per[i]} inte under ${per[i - 1]}`);
});

test('en skarv per gräns mellan två segment i samma reglage, på reglaget där det ena slutar och nästa börjar', () => {
  // Gränsen mellan reglagen är reglagets kant och ingen skarv: åtta segment i två reglage ger 1 + 5 skarvar
  assert.equal(SEAMS.length, SEGMENTS.length - HUMAN_SCALES.length);
  assert.deepEqual(SEAMS, HUMAN_SCALES.flatMap(post => post.seams));
  for (const post of HUMAN_SCALES) {
    assert.equal(post.seams.length, post.segments.length - 1);
    post.seams.forEach((seam, i) => {
      assert.equal(seam.before, post.segments[i]);
      assert.equal(seam.after, post.segments[i + 1]);
      assert.equal(seam.at, post.segments[i].b);
      assert.equal(seam.at, post.segments[i + 1].a);
      assert.ok(Math.abs(yearToPos(post.segments[i].to, post) - seam.at) < 1e-9);
    });
    // reglaget fyller hela sin bredd, och dess första och sista del börjar och slutar på dess egna år
    assert.equal(post.segments[0].a, 0);
    assert.equal(post.segments.at(-1).b, 1);
    assert.equal(post.segments[0].from, post.from);
    assert.equal(post.segments.at(-1).to, post.to);
  }
});

test('segmentAt ger segmentet för ett år, och gränsåret hör till det segment som slutar där', () => {
  assert.equal(segmentAt(MIN_YEAR), SEGMENTS[0]);
  assert.equal(segmentAt(MAX_YEAR), SEGMENTS.at(-1));
  for (const s of SEGMENTS.slice(0, -1)) {
    assert.equal(segmentAt(s.to), s);
    assert.equal(segmentAt(s.to + 1), SEGMENTS[SEGMENTS.indexOf(s) + 1]);
  }
});

const FASTER = 'Här går tiden snabbare: varje steg är längre.', SLOWER = 'Här går tiden långsammare: varje steg är kortare.';

test('skalraden: ett segmentbyte säger om tiden går snabbare eller långsammare, annars inget (#3499)', () => {
  assert.equal(scaleText(1325), ''); // ingen skarv, ingen ständig rad
  assert.equal(scaleText(1325, segmentAt(1325)), '');
  assert.equal(scaleText(1325, segmentAt(500)), SLOWER); // 790 → 420 år per tiondel: ett drag rymmer färre år
  assert.equal(scaleText(500, segmentAt(1325)), FASTER);
  assert.equal(scaleText(-50000, segmentAt(-2000)), FASTER); // 1200 → 18 000
  assert.equal(scaleText(1975, segmentAt(1900)), SLOWER); // 71 → 51
  // skarven mellan reglagen (1400 mot 1200 år, drygt 15 %) märks knappt på reglaget: inget sägs
  assert.equal(scaleText(-5000, segmentAt(-2000)), '');
  assert.equal(scaleText(-2000, segmentAt(-5000)), '');
  // varje skarv inom ett reglage säger något, och i rätt riktning
  for (const post of HUMAN_SCALES) post.seams.forEach(seam => {
    const ratio = yearsPerTenth(seam.after) / yearsPerTenth(seam.before);
    assert.equal(scaleText(seam.after.to, seam.before, post), ratio > 1 ? FASTER : SLOWER, `${seam.year}`);
    assert.equal(scaleText(seam.before.to, seam.after, post), ratio > 1 ? SLOWER : FASTER, `${seam.year} åt andra hållet`);
  });
  assert.ok(SCALE_NOTE_MIN_RATIO > 1);
});

test('ingen text om skalan nämner "tiondel", och orden är desamma i raden och i statusraden (#3499)', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(await readFile(new URL(`../data/ui/${lang}.json`, import.meta.url), 'utf8'));
    for (const key of Object.keys(ui).filter(k => k.startsWith('scale.'))) assert.doesNotMatch(JSON.stringify(ui[key]), /tiondel|tenth|zehntel|décima|dixième/i, `${lang}: ${key}`);
    for (const gone of ['scale.here', 'scale.hereIn', 'scale.new', 'scale.newFull']) assert.equal(ui[gone], undefined, `${lang}: ${gone} är ersatt av scale.faster och scale.slower`);
  }
});

test('alla fem språken har texterna, med {n} och {label} kvar där de behövs', async () => {
  const { readFile } = await import('node:fs/promises');
  const need = { 'scale.faster': [], 'scale.slower': [], 'scale.seg': ['{label}', '{n}'], 'tlegend.seam': [] };
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(await readFile(new URL(`../data/ui/${lang}.json`, import.meta.url), 'utf8'));
    for (const [key, vars] of Object.entries(need)) {
      assert.equal(typeof ui[key], 'string', `${lang}: ${key} saknas`);
      for (const v of vars) assert.ok(ui[key].includes(v), `${lang}: ${key} saknar ${v}`);
    }
  }
});
