// Händelsekortets bildrad (#4343, fynd T-17): datum i kreditraden på språkets form och bildtext som kortas vid en meningsgräns.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { truncateCaption, captionLine, CAPTION_MARKED_MAX } from '../js/ui/bildtext.js';

const model = new URL('../js/model.js', import.meta.url).href;
const credit = 'AI-genererad med ChatGPT, 2026-10-29';
const cases = [
  ['sv', '29 oktober 2026'],
  ['en', '29 October 2026'],
  ['de', '29. Oktober 2026'],
  ['es', '29 de octubre de 2026'],
  ['fr', '29 octobre 2026'],
];

for (const [lang, date] of cases) {
  test(`kreditradens datum skrivs på ${lang} utan ISO-form (#4343)`, () => {
    // En egen process per språk isolerar modulernas språkval och månadstabeller.
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
      globalThis.location = { search: '?lang=${lang}' };
      const { LANG, localizeIsoDates } = await import(${JSON.stringify(model)});
      console.log(JSON.stringify({
        lang: LANG,
        credit: localizeIsoDates(${JSON.stringify(credit)}),
        twice: localizeIsoDates('a 2026-10-29 och 2026-12-01'),
        unchanged: ['Okänd tecknare', 'Bild 2026-02-30', 'v2026-10-299', '2026-10', '', null].map(localizeIsoDates),
      }));
    `], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const got = JSON.parse(result.stdout);
    assert.equal(got.lang, lang);
    assert.equal(got.credit, `AI-genererad med ChatGPT, ${date}`);
    assert.doesNotMatch(got.twice, /\d{4}-\d{2}-\d{2}/);
    assert.deepEqual(got.unchanged, ['Okänd tecknare', 'Bild 2026-02-30', 'v2026-10-299', '2026-10', '', '']);
  });
}

test('en kort bildtext lämnas orörd', () => {
  assert.equal(truncateCaption('Kort text.', 80), 'Kort text.');
});

test('en lång bildtext kortas vid en meningsgräns utan "…" (Ibn Battuta, #4343)', () => {
  const caption = 'En fantasiteckning av Ibn Battuta ur en bok utgiven i Egypten 1961. Ingen bild av honom från hans egen tid är känd, så teckningen visar inte hur han såg ut. Licens: Public domain.';
  const short = truncateCaption(caption, 80);
  assert.equal(short, 'En fantasiteckning av Ibn Battuta ur en bok utgiven i Egypten 1961.');
  assert.ok(!short.includes('…'));
});

test('ryms ingen hel mening kortas texten vid ett ord med "…" och aldrig över gränsen', () => {
  const caption = 'En mycket lång mening utan något skiljetecken som fortsätter och fortsätter genom hela raden och ännu längre än så';
  const short = truncateCaption(caption, 60);
  assert.ok(short.endsWith('…'));
  assert.ok(Array.from(short).length <= 60);
});

test('en förkortning i början räknas inte som en hel mening', () => {
  const short = truncateCaption('Pl. av en lång berättelse som saknar punkt förrän mycket senare i texten än raden rymmer. Slut.', 50);
  assert.ok(short.endsWith('…'));
});

test('en hel mening något över raden behålls när den ryms på två rader (tyska Ibn Battuta, #4343)', () => {
  const de = 'Eine Fantasiezeichnung von Ibn Battuta aus einem 1961 in Ägypten erschienenen Buch. Es ist kein Bild von ihm aus seiner eigenen Zeit bekannt.';
  assert.ok(truncateCaption(de, 80).endsWith('…'));
  assert.equal(truncateCaption(de, 80, 10), 'Eine Fantasiezeichnung von Ibn Battuta aus einem 1961 in Ägypten erschienenen Buch.');
});

// Märkt bildrad (illustration, rekonstruktion): aldrig klippt med "…" och märkningen syns (#4343, kvar efter #4382: Hijra)
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const notHistorical = Object.fromEntries(LANGS.map(l => [l, JSON.parse(fs.readFileSync(new URL(`../data/ui/${l}.json`, import.meta.url)))['sources.notHistorical']]));
const events = JSON.parse(fs.readFileSync(new URL('../data/events.json', import.meta.url))).events;
const RECONSTRUCTION = /rekonstruktion|reconstruction|reconstrucci[oó]n|reconstitution/i;
const tails = { sv: 'historisk bild', en: 'historical image', de: 'historisches bild', es: 'imagen histórica', fr: 'image historique' };

test('Hijra: illustrationens första mening är över 90 tecken och raden klipps ändå inte med "…" (#4343)', () => {
  const sv = 'Illustration i stil med islamisk landskapskonst med geometriska ornament, inte en historisk bild.';
  const line = captionLine(sv, 'illustration', notHistorical.sv);
  assert.equal(line.short, sv); // hela texten ryms på tre rader och innehåller redan märkningen
  assert.equal(line.marker, '');
  const fr = events.find(e => e.id === 'hijra').image.caption.fr;
  const frLine = captionLine(fr, 'illustration', notHistorical.fr);
  assert.ok(!frLine.short.includes('…'));
  assert.ok(`${frLine.short} ${frLine.marker}`.toLowerCase().includes('image historique'));
});

test('en lång illustrationstext kortas vid ett komma och märkningen läggs efter en prick (#4343)', () => {
  const caption = 'Illustration i stil med islamisk landskapskonst med geometriska ornament, och mycket mer text som gör att allt inte ryms på tre rader.';
  const line = captionLine(caption, 'illustration', 'Inte en historisk bild');
  assert.equal(line.short, 'Illustration i stil med islamisk landskapskonst med geometriska ornament');
  assert.equal(line.marker, '· Inte en historisk bild');
  // Ryms ingen inledning vid ett skiljetecken kortas den före "med", aldrig mitt i en fras
  const noComma = captionLine('Illustration i stil med tidigmedeltida illuminerad handskrift med flätornament och bladguld i många lager och färger', 'illustration', 'Inte en historisk bild');
  assert.equal(noComma.short, 'Illustration i stil med tidigmedeltida illuminerad handskrift');
  assert.ok(!noComma.short.includes('…'));
});

test('en initial ("Charles R.") räknas inte som ett meningsslut', () => {
  const text = 'Rancho La Brea Tar Pool, rekonstruktion av Charles R. Knight för ett museum i New York (1921): en marksengångare fast i tjärgropen.';
  assert.ok(truncateCaption(text, 80, 10).includes('Knight'));
});

for (const lang of LANGS) {
  test(`ingen illustration eller rekonstruktion har en klippt bildtextrad på ${lang}, märkningen syns och texten skrivs inte om (#4343)`, () => {
    let checked = 0;
    for (const e of events) {
      const img = e.image;
      const caption = img?.caption?.[lang];
      if (!caption || !(img.kind === 'illustration' || RECONSTRUCTION.test(caption))) continue;
      checked++;
      const { short, marker } = captionLine(caption, img.kind, notHistorical[lang]);
      const shown = `${short} ${marker}`;
      assert.ok(!shown.includes('…'), `${e.id}: ${shown}`);
      assert.ok(Array.from(shown).length <= CAPTION_MARKED_MAX + 3, `${e.id} är ${Array.from(shown).length} tecken`);
      // Raden är en oförändrad början av bildtexten, och märkningen står på den
      assert.ok(caption.trim().startsWith(short), `${e.id}: raden är omskriven: ${short}`);
      if (img.kind === 'illustration') assert.ok(shown.toLowerCase().includes(tails[lang]), `${e.id}: märkningen saknas: ${shown}`);
      else assert.match(shown, RECONSTRUCTION, `${e.id}: rekonstruktionsmärkningen saknas: ${shown}`);
      assert.ok(!marker || !short.toLowerCase().includes(marker.replace(/^· /, '').toLowerCase()), `${e.id}: märkningen står två gånger: ${shown}`);
    }
    assert.ok(checked >= 40, `bara ${checked} bildtexter kontrollerades`);
  });
}
