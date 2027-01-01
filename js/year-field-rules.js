// Årsfältet vid tidsreglaget (#5677): rena tolkningsregler utan DOM. Människans år tolkas av samma parseYearInput som rutan Hoppa till år
// (js/model.js, minus betyder f.Kr. enligt #4265); här läggs bara språkets egna förkortningar för före och efter vår tideräkning till.
// Jordens läge: miljoner år före nutid. Beslut: docs/beslut/2027-01-01-ar-fat-5677.md.

const pattern = s => [...s.replace(/[\s.]/g, '')].map(c => c.replace(/[$()*+?[\\\]^{|}]/g, '\\$&')).join('[\\s.]*');

/** Byter språkets förkortning sist i texten ("1500 v. Chr.", "1500 av. J.-C.") mot den form parseYear förstår. */
export function normaliseraEra(text, { bce, ce } = {}) {
  let value = String(text ?? '').trim();
  for (const [lokal, kand] of [[bce, 'f.Kr.'], [ce, 'e.Kr.']]) {
    if (!lokal) continue;
    value = value.replace(new RegExp(`(\\d)\\s*${pattern(lokal)}[\\s.]*$`, 'iu'), `$1 ${kand}`);
  }
  return value;
}

/**
 * "66", "251,9", "4 600", "66 Ma" → miljoner år före nutid, annars null (också för negativa tal). unit är språkets enhet (geo.unit).
 * I engelskan grupperar kommat tusental ("4,600" är 4600); i de andra språken är det decimaltecken.
 */
export function tolkaMa(text, { lang = 'sv', unit = '' } = {}) {
  let value = String(text ?? '').trim();
  for (const suffix of [unit, 'Ma', 'Mya']) {
    if (suffix) value = value.replace(new RegExp(`(\\d)\\s*${pattern(suffix)}[\\s.]*$`, 'iu'), '$1');
  }
  if (lang === 'en') value = value.replace(/(?<=^\d{1,3}(?:,\d{3})*),(?=\d{3}(?!\d))/g, '');
  const m = /^(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[.,](\d+))?$/.exec(value);
  if (!m) return null;
  return Number(`${m[1].replace(/[ \u00a0\u202f]/g, '')}.${m[2] ?? '0'}`);
}
