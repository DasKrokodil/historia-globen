// Glöm mina inställningar (#4244): en knapp i Inställningar som efter en bekräftelse tar bort allt sidan har sparat i webbläsaren.
// Det är bra på en dator som flera delar, till exempel i skolan. Allt som sidan sparar har nyckeln hg-… (localStorage och sessionStorage),
// utom förvarningen om Förintelsen, som heter historia-globen.forvarning. Rensningen tar alla nycklar med de prefixen, så att en ny
// nyckel med samma prefix kommer med utan ändring här. Sidan laddas om efteråt, så att inget kvar i minnet skrivs tillbaka.
// Bekräftelsen är en yta i stängregistret (js/surfaces.js, gruppen bekraftelse): Escape avbryter den och lämnar Inställningar öppna.

export const STORAGE_PREFIXES = ['hg-', 'historia-globen.'];

/** Ta bort sidans nycklar ur de givna lagringarna. Ger antalet borttagna. Blockerad lagring hoppas över utan fel. */
export function forgetStored(storages) {
  let removed = 0;
  for (const store of storages) {
    try {
      const keys = [];
      for (let i = 0; i < store.length; i++) keys.push(store.key(i));
      for (const key of keys) {
        if (key && STORAGE_PREFIXES.some(p => key.startsWith(p))) { store.removeItem(key); removed++; }
      }
    } catch { /* lagringen är blockerad: det finns inget att rensa */ }
  }
  return removed;
}

const browserStorages = () => {
  const list = [];
  for (const name of ['localStorage', 'sessionStorage']) { try { list.push(globalThis[name]); } catch { /* blockerad */ } }
  return list.filter(Boolean);
};

export class ForgetSettings {
  constructor({ button, box, yes, no, surfaces, reload = () => location.reload(), storages = browserStorages }) {
    Object.assign(this, { button, box, yes, no, reload, storages });
    button.addEventListener('click', () => this.ask());
    no.addEventListener('click', () => this.cancel(true));
    yes.addEventListener('click', () => { forgetStored(this.storages()); this.box.hidden = true; this.reload(); });
    surfaces.watch('settings-forget', box, 'bekraftelse', refocus => this.cancel(refocus === true), { opener: button });
  }

  isOpen() { return !this.box.hidden; }

  ask() {
    this.box.hidden = false;
    this.button.setAttribute('aria-expanded', 'true');
    // Svaret som är säkert att råka trycka på får fokus: Avbryt
    this.no.focus({ preventScroll: true });
    this.box.scrollIntoView?.({ block: 'center' }); // mitten, så att frågan inte hamnar under det fasta Stäng i mobilens kort
  }

  cancel(refocus = false) {
    if (this.box.hidden) return;
    this.box.hidden = true;
    this.button.setAttribute('aria-expanded', 'false');
    if (refocus) this.button.focus({ preventScroll: true });
  }
}
