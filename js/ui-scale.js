// Projektor och stor text (#4205): hur mycket gränssnittet förstoras. Ren modul utan DOM för reglerna, så att de går att prova i node
// (tests/ui-scale.test.mjs); BigText kopplar dem till sidan.
//
// Från 1 600 px bredd förstoras hela gränssnittet till 125 % av sig självt (en projektor, en stor bildskärm). Inställningarna har valet
// "Stor text (projektor)": 150 % på de stora skärmarna och 125 % på skärmar från 900 px. På mindre skärmar förstoras inget av sig självt, men med valet blir det 125 % också på
// telefon (#5074; sidan ska ryms i 400 px utan sidled). Valet är besökarens eget och sparas bara i webbläsaren
// (hg-stor-text); det står aldrig i en delad länk.
//
// Förstoringen är en CSS-variabel, --ui-scale (css/style.css), som klasserna ui-big (125 %) och ui-huge (150 %) på #app sätter. Den
// multiplicerar textstorlekarna och bredderna på sidans ytor. Typskalan (--fs-1 till --fs-5) ska multipliceras med samma variabel.

export const BIG_TEXT_KEY = 'hg-stor-text';
export const AUTO_MIN_WIDTH = 1600;
export const MANUAL_MIN_WIDTH = 900;
export const SCALES = { normal: 1, big: 1.25, huge: 1.5 };

/** Det sparade valet: bara '1' är på; allt annat (saknas, trasigt) är av. */
export function parsePref(raw) { return raw === '1'; }

/** Förstoringen för en fönsterbredd och ett val: 1, 1,25 eller 1,5. */
export function scaleFor({ width, pref = false } = {}) {
  const w = Number(width);
  if (!Number.isFinite(w)) return SCALES.normal;
  if (w >= AUTO_MIN_WIDTH) return pref ? SCALES.huge : SCALES.big;
  if (pref) return SCALES.big; // också på telefon (#5074, Större text): 125 %, och 400 px ska ändå ryms utan sidled
  return SCALES.normal;
}

/** Klassen på #app för en förstoring: ui-big, ui-huge eller ingen. */
export function classFor(scale) {
  return scale >= SCALES.huge ? 'ui-huge' : scale >= SCALES.big ? 'ui-big' : '';
}

export class BigText {
  /** input: kryssrutan i Inställningar, root: #app. */
  constructor({ input = null, root, storage = globalThis.localStorage, win = globalThis } = {}) {
    Object.assign(this, { input, root, storage, win });
    this.pref = false;
    try { this.pref = parsePref(storage?.getItem(BIG_TEXT_KEY)); } catch { /* utan lagring */ }
    input?.addEventListener('change', () => this.setPref(input.checked));
    win.addEventListener?.('resize', () => this.apply());
    this.apply();
  }

  get scale() { return scaleFor({ width: this.win.innerWidth, pref: this.pref }); }

  setPref(on) {
    this.pref = !!on;
    try { this.storage?.setItem(BIG_TEXT_KEY, this.pref ? '1' : '0'); } catch { /* utan lagring: valet gäller sessionen */ }
    this.apply();
  }

  apply() {
    const cls = classFor(this.scale);
    this.root.classList.toggle('ui-big', cls === 'ui-big');
    this.root.classList.toggle('ui-huge', cls === 'ui-huge');
    if (this.input) this.input.checked = this.pref;
  }
}
