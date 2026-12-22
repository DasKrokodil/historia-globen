// Religionslagret (#4317 och #4376, beslut 2026-12-22): samlingsposterna afrikansk, tengrism och folkreligion delas bara där
// faktarutan namnger traditionen (yorubareligion, akanreligion, kushitisk religion, förkristen georgisk religion, sydarabisk
// religion och koreansk schamanism), och felen i #4376 är rättade: ingen tengrism ärvs till Qingdynastin, Kuomintang,
// Kinas kommunistparti, Mongoliska folkrepubliken eller Sovjetunionen, Nordkorea har ingen religion, Champa följer faktarutans
// etapper och Gyllene horden ritas inte i Mongoliet efter 1502. Läser data/religions.json som tools/religioner.py har byggt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inGeometry } from '../js/place-geo.js';

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const data = read('religions.json');
const sourceIds = new Set(read('sources.json').sources.map(s => s.id));
const register = new Map(data.polities.map(p => [p.name, p]));
const byId = new Map(data.religions.map(r => [r.id, r]));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

// Den nya postens id -> mönstret som faktarutans text (eller ett handplockat val med källa) måste ha
const NEW = {
  yoruba: /yoruba/i,
  akan: /\bakan\b/i,
  kushitisk: /kushite/i,
  georgisk: /georgian pagan/i,
  sydarabisk: /south arabian/i,
  koreansk: /musok|korean ethnic folk|korean shaman/i,
};

/** Rikena med egen (inte ärvd) yta i religionen. */
const ownPolities = id => new Set((byId.get(id)?.snapshots ?? []).filter(s => !s.inherited).flatMap(s => s.polities));

/** Religionerna (id, säker, ärvd) vars område täcker platsen året y. */
function here(lon, lat, y) {
  const out = [];
  for (const r of data.religions) {
    for (const s of r.snapshots ?? []) {
      if (s.start <= y && y <= s.end && inGeometry(s.geometry, lon, lat)) out.push({ id: r.id, sure: s.sure, inherited: !!s.inherited, polities: s.polities });
    }
  }
  return out;
}

test('de nya posterna har namn på fem språk och en egen färg i samma format som de andra', () => {
  const colors = data.religions.map(r => r.color.toLowerCase());
  for (const id of Object.keys(NEW)) {
    const r = byId.get(id);
    assert.ok(r, `${id} saknas i religions.json`);
    for (const l of LANGS) assert.ok(typeof r.name[l] === 'string' && r.name[l].trim(), `${id}: namn på ${l} saknas`);
    assert.match(r.color, /^#[0-9a-f]{6}$/, `${id}: färgen ${r.color}`);
    assert.equal(colors.filter(c => c === r.color.toLowerCase()).length, 1, `${id}: färgen ${r.color} används av en annan religion`);
    assert.ok(r.snapshots?.length, `${id}: inga områden`);
  }
});

test('ett rike står i en ny post bara när faktarutan namnger traditionen, eller ett handplockat val med källa gör det', () => {
  for (const [id, rx] of Object.entries(NEW)) {
    for (const name of ownPolities(id)) {
      const p = register.get(name);
      const texts = [p.text, ...Object.values(p.variants ?? {}).map(v => v.text)].filter(Boolean);
      const override = p.religionOverride?.religion === id && p.religionOverride.sources?.every(s => sourceIds.has(s));
      assert.ok(texts.some(t => rx.test(t)) || override, `${name} i ${id}, men faktarutan säger ${JSON.stringify(p.text)}`);
    }
  }
});

test('samlingsposterna har ärligare namn, och afrikansk har bara riken vars faktaruta inte säger vilken tradition', () => {
  assert.match(byId.get('afrikansk').name.sv, /vilken framgår inte av källan/);
  assert.match(byId.get('folkreligion').name.sv, /olika traditioner/);
  for (const name of ownPolities('afrikansk')) {
    assert.match(register.get(name).text ?? '', /african traditional|traditional african/i, `${name} i afrikansk`);
  }
  for (const name of ['Oyo Empire', 'Ashanti Empire', 'Kingdom of Kush']) {
    assert.ok(!ownPolities('afrikansk').has(name), `${name} står kvar i afrikansk`);
  }
});

test('Oyo, Ashanti och Kush visas med sin namngivna tradition', () => {
  assert.ok(ownPolities('yoruba').has('Oyo Empire'));
  assert.ok(ownPolities('akan').has('Ashanti Empire'));
  assert.ok(ownPolities('kushitisk').has('Kingdom of Kush'));
  // Meroë (cirka 33,7 öst, 16,9 nord, Kushrikets huvudstad) år −300
  assert.deepEqual(here(33.75, 16.94, -300).filter(h => !h.inherited).map(h => h.id), ['kushitisk']);
});

test('ingen tengrism efter 1700, och ingen tengrism alls i moderna stater (#4376)', () => {
  const modern = ['Qing Dynasty', 'Kuomintang', 'Communist Party of China', "Mongolian People's Republic",
    'Union of Soviet Socialist Republics', 'Republics of the Soviet Union'];
  for (const s of byId.get('tengrism').snapshots) {
    assert.ok(s.end < 1700, `tengrism ${s.start}–${s.end}${s.inherited ? ' (ärvd)' : ''}: ${s.polities.join(', ')}`);
    for (const n of modern) assert.ok(!s.polities.includes(n), `${n} i tengrism ${s.start}–${s.end}`);
  }
});

test('Gyllene horden ritas inte efter 1502 och är muslimsk från ögonblicksbilden efter 1313', () => {
  for (const r of data.religions) {
    for (const s of r.snapshots ?? []) {
      if (s.polities.includes('Golden Horde')) assert.ok(s.start <= 1502, `Golden Horde i ${r.id} ${s.start}–${s.end}`);
    }
  }
  const c = register.get('Golden Horde').conversion;
  assert.deepEqual([c.religion, c.since], ['islam', 1313]);
  assert.ok(c.sources.every(s => sourceIds.has(s)));
  // Saraj Batu (cirka 47,4 öst, 47,3 nord) år 1350
  assert.deepEqual(here(47.42, 47.25, 1350).filter(h => !h.inherited).map(h => [h.id, h.sure]), [['islam', true]]);
});

test('Nordkorea och Sovjetunionen har ingen religion och ärver ingen (#4376)', () => {
  assert.deepEqual(register.get("Democratic People's Republic of Korea").stages.map(e => [e.since, e.religion]), [[1948, null]]);
  for (const name of ['Union of Soviet Socialist Republics', "Mongolian People's Republic"]) assert.equal(register.get(name).rule, 'ingen religion', name);
  for (const name of ["Democratic People's Republic of Korea", 'Union of Soviet Socialist Republics', "Mongolian People's Republic"]) {
    for (const r of data.religions) {
      for (const s of r.snapshots ?? []) assert.ok(!s.polities.includes(name), `${name} i ${r.id} ${s.start}–${s.end}`);
    }
  }
  // Pyongyang 1980 och Moskva 1950: inget område
  assert.deepEqual(here(125.75, 39.03, 1980), []);
  assert.deepEqual(here(37.62, 55.75, 1950), []);
});

test('Champa följer faktarutans etapper: traditionell religion, hinduism–buddhism (osäker), islam', () => {
  const st = register.get('Chámpa').stages;
  assert.deepEqual(st.map(e => [e.since, e.religion, e.sure]), [[401, 'hinduism', false], [1501, 'islam', true]]);
  for (const e of st) assert.ok(e.sources.every(s => sourceIds.has(s)));
  const own = (id, y) => (byId.get(id).snapshots).some(s => !s.inherited && s.start <= y && y <= s.end && s.polities.includes('Chámpa'));
  assert.ok(own('folkreligion', 300) && !own('folkreligion', 1000));
  assert.ok(own('hinduism', 1000) && !own('hinduism', 1600));
  assert.ok(own('islam', 1600));
});

test('Silla är buddhistiskt från ögonblicksbilden efter 527, och Romarriket har kejsarkultens religion före 380', () => {
  assert.deepEqual([register.get('Silla').conversion.religion, register.get('Silla').conversion.since], ['buddhism', 527]);
  assert.ok(ownPolities('koreansk').has('Silla') && ownPolities('buddhism').has('Silla'));
  const b = register.get('Roman Empire').before;
  assert.equal(b.religion, 'grekromersk');
  assert.ok(b.sources.every(s => sourceIds.has(s)));
  // Rom år 200: grekisk och romersk religion (osäker), inte ärvd
  assert.deepEqual(here(12.48, 41.89, 200).map(h => [h.id, h.sure, h.inherited]), [['grekromersk', false, false]]);
  // Romarriket ärver inte längre nabateisk eller georgisk religion
  for (const id of ['folkreligion', 'georgisk']) {
    for (const s of byId.get(id).snapshots) assert.ok(!(s.inherited && s.polities.includes('Roman Empire')), `Roman Empire ärver ${id} ${s.start}`);
  }
});

test('ett ärvt område har bara de riken som ursprung som låg där (#4376)', () => {
  // Förut slogs "from" ihop över hela världen, till exempel Gojoseon, Korean Jin, Nabataeans och Xiongnu för samma område
  const regions = [['Gojoseon', 'Korean Jin', 'Byeonhan', 'Jinhan'], ['Nabataeans'], ['Xiongnu', 'Southern Xiongnu', 'Xianbei']];
  for (const r of data.religions) {
    for (const s of r.snapshots ?? []) {
      if (!s.inherited) continue;
      const hit = regions.filter(g => s.inherited.from.some(n => g.includes(n)));
      assert.ok(hit.length <= 1, `${r.id} ${s.start}: from ${s.inherited.from.join(', ')}`);
    }
  }
});

test('en nutida majoritet utan religion ger inte "ingen religion": Nederländerna och Tjeckien som förut (#4376)', () => {
  for (const name of ['Netherlands', '(Netherlands)', 'Czech Republic', 'Estonia', 'Kingdom of Belgium', 'New Zealand', 'Republic of Korea']) {
    assert.notEqual(register.get(name)?.rule, 'ingen religion', name);
  }
  // Amsterdam 1900 och 1950: ett religionsområde, inte tomt
  for (const y of [1900, 1950]) assert.ok(here(4.9, 52.37, y).length > 0, `Amsterdam ${y} saknar religion`);
});
