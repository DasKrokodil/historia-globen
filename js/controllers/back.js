// Tillbaka stänger översta ytan (#5074, storstädning spår 1A, del av #4572). Beslut: docs/beslut/2026-12-27-tillbaka-stanger-ytan.md.
//
// Medan någon yta som Escape stänger är öppen (en dialog, en meny, en popover eller en bekräftelse; js/surfaces.js, escapable()) ligger en
// markeringspost överst i historiken, med samma adress som vyn. Tillbaka (popstate) tar bort markeringen och stänger då den översta ytan i
// stället för att byta vy; är en yta kvar öppen läggs en ny markering. Stängs den sista ytan på annat sätt (krysset, Escape) tas markeringen
// bort med history.back(), så att nästa Tillbaka går till föregående vy som förut. Adressen ändras aldrig av markeringen: Dela och gamla
// länkar (y=, c=, f=, l=, k=, g=, t=, s=, u=, m=lektion, j=) fungerar som förut.
//
// Kontraktet mot js/controllers/address.js: popstate-lyssnaren frågar först `consume()`; ger den true har Tillbaka redan hanterats här och
// vyn ska inte läsas in igen. Adressen skriver med history.state kvar (replaceState) så att markeringen inte skrivs över.

const MARK = 'yta';

export function createBack({ surfaces, hash = () => location.hash, history: hist = () => history, interval = 300 } = {}) {
  let marked = false;   // ligger vår markering överst?
  let markedHash = '';  // adressen när markeringen lades
  let skip = 0;         // popstate som vi själva orsakade med history.back()
  let own = false;      // var den senaste popstate vår egen (markeringen som togs bort)? Raden Tillbaka efter ett hopp (jump-back.js) ska då stå kvar
  const h = () => (typeof hist === 'function' ? hist() : hist);

  function push() {
    h().pushState({ [MARK]: 1 }, '', typeof location === 'undefined' ? undefined : location.href);
    marked = true; markedHash = hash();
  }

  /** Håll markeringen i takt med ytorna: en markering när någon yta öppnas, borttagen när den sista stängs. */
  function sync() {
    const open = surfaces.escapable();
    if (open && !marked) push();
    else if (!open && marked) {
      marked = false;
      if (h().state?.[MARK]) { skip++; h().back(); } // bara när markeringen verkligen ligger överst (adressen kan ha skrivit en ny post ovanpå)
    }
  }

  /**
   * Anropas först i popstate. True: Tillbaka hanterades här (en yta stängdes, eller en markering togs bort) och vyn ska inte läsas in igen.
   * Falsk: vanlig Tillbaka eller Framåt, adressen tar hand om den.
   */
  function consume(ev) {
    own = false;
    if (skip > 0) { skip--; own = true; return true; }
    if (marked) {
      marked = false;
      if (hash() !== markedHash) return false; // en annan vy har tagit över adressen: markeringen är inte längre överst
      surfaces.closeTop();
      sync(); // en yta kvar öppen: ny markering, så att nästa Tillbaka stänger nästa
      return true;
    }
    // Framåt till en markering som ytorna inte längre har: gå tillbaka över den, så att ingen död post står kvar
    if (ev?.state?.[MARK] && !surfaces.escapable()) { skip++; h().back(); return true; }
    return false;
  }

  /**
   * Adressen skriver vyn medan markeringen ligger överst (#5346, beslut 2026-12-29). En ny vy (`push`) tar markeringens plats som en
   * riktig post, och markeringen läggs ovanpå igen: nästa Tillbaka stänger då ytan, och den därefter går till vyn före. Annars (vyn har
   * bara justerats, till exempel kameran) står markeringen kvar med den nya adressen. Ger false när markeringen inte ligger överst.
   */
  function replace(url, push) {
    if (!marked || !h().state?.[MARK]) return false;
    h().replaceState(push ? null : h().state, '', url);
    if (push) { marked = false; sync(); } else markedHash = hash();
    return true;
  }

  surfaces.onChange = sync;
  const timer = typeof setInterval === 'function' && interval > 0 ? setInterval(sync, interval) : null; // ytor som stänger utan registret märks här
  return { consume, sync, replace, get marked() { return marked; }, get ownPop() { return own; }, stop() { if (timer) clearInterval(timer); surfaces.onChange = null; } };
}
