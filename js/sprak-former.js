// Hur språkens punkter ser ut (#5229), samma på det mörka klotet i scenen (js/sprakhistoria-klot.js) och på den stora globen
// (js/layers/languages.js): skenets radie, kärnans storlek, hur starkt den lyser och formen. Punkterna skiljs på form och inte bara på färg.
export const SORT = {
  ljus: { sken: 46, karna: 5, styrka: 1, form: 'rund' }, ring: { sken: 26, karna: 6, styrka: .55, form: 'ring' }, glod: { sken: 0, karna: 4, styrka: .45, slackt: true, form: 'romb' },
  fraga: { sken: 0, karna: 7, styrka: .8, kall: true, form: 'rombring' }, del: { sken: 14, karna: 3.5, styrka: .8, form: 'kvadrat' },
};
/** Dit vyn vrids när ett av de fyra sätten väljs ([longitud, latitud]). */
export const START = { roster: [44, 28], slakt: [75, 12], moten: [-78, 16], ensamma: [40, 25] };
