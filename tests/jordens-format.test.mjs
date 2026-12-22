// "cirka N miljoner år sedan" (#3778): formatMa på alla fem språk, avrundning efter osäkerhetens bredd och oförändrat formatYearCount.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const model = new URL('../js/model.js', import.meta.url).href;
// Tusentalsavgränsaren kommer ur Intl (sv och fr: hårt eller smalt hårt mellanrum), ur språkfilen (de: punkt) eller saknas (es: från fem siffror);
// mellanrumen jämförs därför normaliserade, och tecknen i övrigt exakt.
const NB = ' ';
const flat = text => text.replace(/[\u00a0\u202f]/g, ' ');
const cases = {
  sv: { 66: 'cirka 66 miljoner år sedan', one: 'cirka 1 miljon år sedan', perm: 'cirka 251,9 miljoner år sedan', cambrian: 'cirka 539 miljoner år sedan', old: `cirka 4${NB}567 miljoner år sedan`, ka: `cirka 12${NB}000 år sedan`, today: 'i dag', tiotal: 'cirka 250 miljoner år sedan', dec: 'cirka 1,8 miljoner år sedan' },
  en: { 66: 'about 66 million years ago', one: 'about 1 million years ago', perm: 'about 251.9 million years ago', cambrian: 'about 539 million years ago', old: 'about 4,567 million years ago', ka: 'about 12,000 years ago', today: 'today', tiotal: 'about 250 million years ago', dec: 'about 1.8 million years ago' },
  de: { 66: 'vor etwa 66 Millionen Jahren', one: 'vor etwa 1 Million Jahren', perm: 'vor etwa 251,9 Millionen Jahren', cambrian: 'vor etwa 539 Millionen Jahren', old: 'vor etwa 4.567 Millionen Jahren', ka: 'vor etwa 12.000 Jahren', today: 'heute', tiotal: 'vor etwa 250 Millionen Jahren', dec: 'vor etwa 1,8 Millionen Jahren' },
  es: { 66: 'hace aproximadamente 66 millones de años', one: 'hace aproximadamente 1 millón de años', perm: 'hace aproximadamente 251,9 millones de años', cambrian: 'hace aproximadamente 539 millones de años', old: 'hace aproximadamente 4567 millones de años', ka: `hace aproximadamente 12${NB}000 años`, today: 'hoy', tiotal: 'hace aproximadamente 250 millones de años', dec: 'hace aproximadamente 1,8 millones de años' },
  fr: { 66: 'il y a environ 66 millions d’années', one: 'il y a environ 1 million d’années', perm: 'il y a environ 251,9 millions d’années', cambrian: 'il y a environ 539 millions d’années', old: `il y a environ 4${NB}567 millions d’années`, ka: `il y a environ 12${NB}000 ans`, today: 'aujourd’hui', tiotal: 'il y a environ 250 millions d’années', dec: 'il y a environ 1,8 million d’années' },
};

for (const [lang, want] of Object.entries(cases)) {
  test(`formatMa på ${lang}: frasen, böjningen och avrundningen efter osäkerheten`, () => {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
      globalThis.location = { search: '?lang=${lang}' };
      const { LANG, formatMa, formatYearCount } = await import(${JSON.stringify(model)});
      console.log(JSON.stringify({
        lang: LANG,
        66: formatMa(66.043, 0.043),
        one: formatMa(1),
        perm: formatMa(251.902, 0.024),
        cambrian: formatMa(538.8, 0.6),
        old: formatMa(4567),
        ka: formatMa(0.0117),
        today: formatMa(0),
        tiotal: formatMa(252, 7),
        dec: formatMa(1.8),
        bad: [formatMa(null), formatMa(NaN), formatMa(-1), formatMa('x')],
        count: formatYearCount(1.8e6),
      }));
    `], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const got = JSON.parse(result.stdout);
    assert.equal(got.lang, lang);
    for (const k of Object.keys(want)) assert.equal(flat(got[k]), flat(want[k]), `${lang}: ${k}`);
    assert.deepEqual(got.bad, ['', '', '', ''], 'ett värde som inte är ett tal ger tom text');
  });
}

test('formatYearCount är oförändrad efter att hjälpfunktionen delades (sv)', () => {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    globalThis.location = { search: '?lang=sv' };
    const { formatYearCount } = await import(${JSON.stringify(model)});
    console.log(JSON.stringify([1e6, 2e6, 1.8e6, 2.5e6].map(formatYearCount)));
  `], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), ['1 miljon år', '2 miljoner år', '1,8 miljoner år', '2,5 miljoner år']);
});
