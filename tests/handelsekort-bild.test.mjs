// Händelsekortets bildrad (#4343, fynd T-17): datum i kreditraden på språkets form och bildtext som kortas vid en meningsgräns.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { truncateCaption, captionLine, CAPTION_MARKED_MAX, CAPTION_MARKED_TOTAL, CAPTION_PLAIN_MAX } from '../js/ui/bildtext.js';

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

// Vanliga historiska bilder (foton, målningar): samma regel, ingen rad klipps med "…" (#4343, Thermopyle och Plataiai)
const thermopylae = Object.fromEntries(LANGS.map(l => [l, events.find(e => e.id === 'slaget-vid-thermopyle').image.caption[l]]));
const plataea = Object.fromEntries(LANGS.map(l => [l, events.find(e => e.id === 'slaget-vid-plataiai').image.caption[l]]));

test('Thermopyle: första meningen på 97 tecken behålls hel utan "…" (sv)', () => {
  const line = captionLine(thermopylae.sv, 'historisk', notHistorical.sv);
  assert.equal(line.short, 'Leonidas vid Thermopyle, målning av Jacques-Louis David från 1814, omkring 2 300 år efter slaget.');
  assert.equal(line.marker, '');
});

test('Plataiai: ett snitt före parentesen i stället för "…", och aldrig mitt i parentesen (alla språk)', () => {
  assert.equal(captionLine(plataea.sv, 'historisk', notHistorical.sv).short, 'Scen från slaget vid Plataiai, illustration av John Steeple Davis');
  for (const lang of LANGS) {
    const { short } = captionLine(plataea[lang], 'historisk', notHistorical[lang]);
    assert.ok(!short.includes('…') && !short.includes('(') && plataea[lang].startsWith(short), `${lang}: ${short}`);
  }
});

test('en lång mening utan skiljetecken kortas före en konjunktion, annars en preposition, och sist med "…"', () => {
  const none = 'Soldater i en lång rad som går över en slätt mot en stad vid foten av ett berg i ett land långt bort från all annan bebyggelse och varje väg som någon gång funnits där';
  const cut = captionLine(none, 'historisk', '').short;
  assert.equal(cut, 'Soldater i en lång rad som går över en slätt mot en stad vid foten av ett berg i ett land långt bort'); // före en preposition ("från"), inte mitt i en fras och inom CAPTION_PLAIN_MAX
  assert.ok(!cut.endsWith('…') && none.startsWith(cut) && Array.from(cut).length <= CAPTION_PLAIN_MAX);
  const verb = 'Soldater som söker efter vapengömmor i husen runt torget i en stad som ligger långt bort från allt annat som finns att se i världen idag';
  const line = captionLine(verb, 'historisk', '').short;
  assert.ok(!line.includes('…') && verb.startsWith(line) && line.length >= 30);
  const word = 'Ettenormtlångtordutanbådeskiljetecknenochmellanrumsomfortsätterochfortsätterlängreänvadsomryms'.repeat(3);
  assert.ok(captionLine(word, 'historisk', '').short.endsWith('…'));
});

test('ett snitt hamnar aldrig mitt i ett citat eller en parentes', () => {
  const quote = 'Titelsidan i första utgåvan av en bok ("I. Cuentos en prosa, II. El año lírico") som kom ut i Valparaíso i Chile långt före sekelskiftet och allt det som hände sedan.';
  const { short } = captionLine(quote, 'historisk', '');
  assert.equal((short.match(/"/g) ?? []).length % 2, 0, short);
  assert.equal(short.split('(').length, short.split(')').length, short);
});

for (const lang of LANGS) {
  test(`ingen bildtextrad i händelsekortet klipps med "…" på ${lang}: raden är en oförändrad början av texten (#4343)`, () => {
    let checked = 0, historical = 0;
    for (const e of events) {
      const img = e.image;
      const caption = img?.caption?.[lang]?.trim();
      if (!caption) continue;
      checked++;
      const { short, marker } = captionLine(caption, img.kind, notHistorical[lang]);
      if (img.kind !== 'illustration' && !RECONSTRUCTION.test(caption)) historical++;
      assert.ok(!short.endsWith('…'), `${e.id}: raden är klippt: ${short}`);
      assert.ok(caption.startsWith(short), `${e.id}: raden är omskriven: ${short}`);
      assert.ok(Array.from(short).length >= Math.min(12, Array.from(caption).length), `${e.id}: raden är bara ett fragment: ${short}`);
      assert.ok(Array.from(`${short} ${marker}`).length <= CAPTION_MARKED_MAX + 3, `${e.id}: raden är för lång: ${short}`);
      // Hela texten står kvar för "Om bilden och källan": raden är aldrig den enda kopian
      assert.ok(caption.length >= short.length);
    }
    assert.ok(checked >= 1400, `bara ${checked} bildtexter kontrollerades`);
    assert.ok(historical >= 1300, `bara ${historical} vanliga historiska bilder kontrollerades`);
  });
}

test('de allra flesta vanliga bildtexter ryms på tre rader (högst CAPTION_MARKED_TOTAL tecken)', () => {
  let n = 0, over = 0;
  for (const lang of LANGS) for (const e of events) {
    const caption = e.image?.caption?.[lang]?.trim();
    if (!caption) continue;
    n++;
    if (Array.from(captionLine(caption, e.image.kind, notHistorical[lang]).short).length > CAPTION_MARKED_TOTAL + 3) over++;
  }
  assert.ok(over / n < 0.15, `${over} av ${n} rader är längre än tre rader`);
});
