import test from 'node:test';
import assert from 'node:assert/strict';
import { parseYear, parseYearInput } from '../js/model.js';
import { ui } from '../js/i18n.js';

test('årshoppet tolkar 0 som internår 0 oavsett vald era', () => {
  for (const era of ['ce', 'bce']) {
    for (const text of ['0', ' 0 ', '0000']) assert.deepEqual(parseYearInput(text, era), { type: 'year', year: 0, date: null, read: 'zero' });
    assert.equal(parseYearInput('1', era).year, era === 'ce' ? 1 : 0);
    assert.equal(parseYearInput('500', era).year, era === 'ce' ? 500 : -499);
  }
});

test('minustecken betyder f.Kr. oavsett vald era och säger att året tolkades (#4265, ändrar #1075)', () => {
  for (const era of ['ce', 'bce']) {
    // −2500 är 2500 f.Kr., alltså astronomiskt 1 − 2500 = −2499, inte astronomiska −2500 (2501 f.Kr.)
    for (const text of ['-2500', '−2500', '–2500', ' - 2500 ']) assert.deepEqual(parseYearInput(text, era), { type: 'year', year: -2499, date: null, read: 'minus' }, `${era}: ${text}`);
    assert.equal(parseYearInput('-1', era).year, 0); // 1 f.Kr.
    assert.equal(parseYearInput('-44', era).year, -43);
    // −0 finns inte som år: samma som 0, alltså 1 f.Kr., med samma förklaring
    for (const text of ['-0', '−0', '–0', '-0000']) assert.deepEqual(parseYearInput(text, era), { type: 'year', year: 0, date: null, read: 'zero' }, `${era}: ${text}`);
    // Stora tal med minus (jordens historia, miljoner år) tolkas på samma sätt; årshoppet säger sedan att de ligger utanför gränserna
    assert.equal(parseYearInput('-66000000', era).year, 1 - 66000000);
    assert.equal(parseYearInput('-66 000 000', era).year, 1 - 66000000);
    assert.equal(parseYearInput('-300 000', era).year, -299999);
    // Utan minus och utan 0 tolkas inget: ingen förklaring behövs
    assert.equal(parseYearInput('2500', era).read, undefined);
    assert.equal(parseYearInput('2500 f.Kr.', era).read, undefined);
  }
});

test('minus tillsammans med en era i texten och ogiltiga tecken avvisas utan ett användbart år', () => {
  for (const era of ['ce', 'bce']) {
    for (const text of ['-500 f.Kr.', '-500 e.Kr.', 'AD -500', '-500 BC']) {
      const result = parseYearInput(text, era);
      assert.equal(result.type, 'invalid', `${era}: ${text}`);
      assert.equal(result.year, null);
      assert.equal(result.error, ui('jump.error.minusEra'));
    }
    for (const text of ['--500', '-', '-500-', '+500', '500.5', '-500.5', '1e3', '-1e3', '500abc', '500-1', '-0000-01-01', '']) {
      const result = parseYearInput(text, era);
      assert.equal(result.type, 'invalid', `${era}: ${text}`);
      assert.equal(result.year, null);
      assert(result.error.length > 0);
      assert.notEqual(result.error, ui('jump.error.minusEra'), `${era}: ${text}`);
    }
  }
  // Intervallformulärets separata årparser behåller sitt befintliga kontrakt, som årshoppet nu följer.
  assert.equal(parseYear('-500'), -499);
  assert.equal(parseYearInput('-500').year, parseYear('-500'));
});

test('datum behåller sin egen tideräkning och fyrsiffriga år, även med f.Kr. valt', () => {
  const now = new Date('2026-11-10T12:00:00Z');
  for (const era of ['ce', 'bce']) {
    for (const text of ['1986-04-26', '19860426', '860426']) assert.deepEqual(parseYearInput(text, era, now), { type: 'date', year: 1986, date: '1986-04-26' });
    for (const text of ['0000-01-01', '00000101']) assert.deepEqual(parseYearInput(text, era, now), { type: 'date', year: 0, date: '0000-01-01' });
    assert.equal(parseYearInput('2024-02-29', era).type, 'date');
    assert.equal(parseYearInput('2023-02-29', era).type, 'invalid');
    assert.equal(parseYearInput('19861340', era).type, 'invalid');
    assert.equal(parseYearInput('44 f.Kr.', era).year, -43);
    assert.equal(parseYearInput('44 e.Kr.', era).year, 44);
  }
});

test('datum som 14.07.1789 tas emot på alla språk, 14/07/1789 bara på franska och spanska (#4612)', () => {
  const bastille = { type: 'date', year: 1789, date: '1789-07-14' };
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    for (const era of ['ce', 'bce']) assert.deepEqual(parseYearInput('14.07.1789', era, new Date(), lang), bastille, `${lang} ${era}`);
    assert.deepEqual(parseYearInput(' 14.7.1789 ', 'ce', new Date(), lang), bastille, lang);
    assert.equal(parseYearInput('31.02.1789', 'ce', new Date(), lang).error, ui('time.error.date'), lang);
    for (const text of ['14.07.89', '1789.07.14', '14.07/1789', '14-07-1789']) assert.equal(parseYearInput(text, 'ce', new Date(), lang).type, 'invalid', `${lang}: ${text}`);
  }
  for (const lang of ['fr', 'es']) assert.deepEqual(parseYearInput('14/07/1789', 'ce', new Date(), lang), bastille, lang);
  for (const lang of ['sv', 'en', 'de']) {
    const result = parseYearInput('14/07/1789', 'ce', new Date(), lang);
    assert.equal(result.type, 'invalid', lang);
    assert.equal(result.error, ui('time.error.slashDate'), lang);
  }
});
