// Humorläget (#924, #2623): en tydligt märkt satirruta efter faktatexten i faktarutan, och kryssrutan under Mer → Inställningar → Visning.
// Beslut: docs/beslut/2026-12-01-humorlage-2622.md och docs/beslut/2026-12-18-humorlage-fältet-och-vaxeln-2623.md.
// Reglerna (när humor visas) står i js/humor-policy.js. Satiren ersätter aldrig faktatexten, källorna eller granskningsstatusen,
// och den ritas bara i faktarutan: aldrig på kartmarkörer, i etiketter, sökresultat, utskrifter eller affischer.
import { LANG, ui } from '../i18n.js';
import { HUMOR_KEY, effectiveHumor, hasApproved, humorLocked, humorText, parsePref } from '../humor-policy.js';
import { say } from './status.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Satirrutan: rubriken SATIR – inte källtext och texten i samma inramade block, efter faktatexten. */
export function humorBlockHtml(eventId, text, lang = LANG) {
  const id = `humor-h-${eventId}`;
  return `<section class="detail-humor" data-humor-block aria-labelledby="${esc(id)}">
    <h3 class="detail-humor-head" id="${esc(id)}">${esc(ui('humor.badge'))}</h3>
    <p lang="${esc(lang)}">${esc(text)}</p>
  </section>`;
}

export class Humor {
  /** input: kryssrutan (valfri), note: raden under den, store: lägesregistret (js/state.js). */
  constructor({ input = null, note = null, store, lang = LANG, storage = globalThis.localStorage } = {}) {
    Object.assign(this, { input, note, store, lang, storage });
    this.doc = null; this.loading = false;
    // Kryssrutan (och rubriken Visning ovanför den) syns först när filen har minst en godkänd variant (granskningen 2026-12-20, B2):
    // utan någon finns inget att slå på. Filen är liten och hämtas därför direkt för att räkna.
    const row = input?.closest('.layer-row'), head = row?.previousElementSibling?.matches('.layer-subheading') ? row.previousElementSibling : null;
    this.rows = [row, head].filter(Boolean);
    for (const el of this.rows) el.style.display = 'none';
    this.pref = false;
    try { this.pref = parsePref(storage?.getItem(HUMOR_KEY)); } catch { /* utan lagring */ }
    this.onChange = () => {};
    input?.addEventListener('change', () => this.setPref(input.checked, true));
    store?.subscribe?.(({ type }) => { if (type === 'mode') this.refresh(); });
    globalThis.addEventListener?.('hashchange', () => this.refresh());
    this.refresh(false);
    if (this.rows.length) this.load();
  }

  /** Spärren: m=lektion i adressen, eller lektionen eller jakten pågår. */
  get locked() {
    return humorLocked({ hash: globalThis.location?.hash ?? '', activeModes: (this.store?.state?.modes ?? []).map(x => x.mode) });
  }

  get effective() { return effectiveHumor({ pref: this.pref, locked: this.locked, lang: this.lang }); }

  setPref(on, announce = false) {
    this.pref = !!on;
    try { this.storage?.setItem(HUMOR_KEY, this.pref ? '1' : '0'); } catch { /* utan lagring: valet gäller sessionen */ }
    if (announce && this.effective.on) say(ui('humor.statusOn'), 'humor');
    else if (announce) say(ui('humor.statusOff'), 'humor');
    this.refresh();
  }

  /** Synkar kryssrutan och raden under den, laddar filen första gången humor är på, och ritar om faktarutan när det behövs. */
  refresh(notify = true) {
    const { on, reason } = this.effective;
    if (this.input) {
      this.input.checked = this.pref;
      this.input.disabled = reason != null;
    }
    if (this.note) {
      this.note.textContent = reason === 'locked' ? ui('humor.locked') : reason === 'lang' ? ui('humor.langOnly') : ui('humor.note');
    }
    if (on) this.load();
    if (notify) this.onChange();
  }

  load() {
    if (this.doc || this.loading) return;
    this.loading = true;
    fetch('data/humor/humor.json').then(r => { if (!r.ok) throw new Error(`humor.json ${r.status}`); return r.json(); })
      .then(doc => {
        this.doc = doc;
        if (hasApproved(doc)) for (const el of this.rows) el.style.display = '';
        this.onChange();
      })
      .catch(err => { console.warn('Humorvarianterna kunde inte laddas', err); })
      .finally(() => { this.loading = false; });
  }

  /** Texten som visas för händelsen just nu, eller null (humor av, spärrad, fel språk, ingen godkänd variant). */
  textFor(e) {
    return this.effective.on && this.doc ? humorText(this.doc, e.id, this.lang) : null;
  }

  /** Satirrutan som HTML, eller tom sträng. Faktarutan anropar den (panel.humorFor). */
  blockFor(e) {
    const text = this.textFor(e);
    return text ? humorBlockHtml(e.id, text, this.lang) : '';
  }
}
