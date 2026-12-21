// Händelsekortets bildrad (#4343, fynd T-17): datum i kreditraden på språkets form och bildtext som kortas vid en meningsgräns.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { truncateCaption } from '../js/ui/bildtext.js';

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
