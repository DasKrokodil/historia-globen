// Tillbaka stänger översta ytan (#5074, storstädning spår 1A, del av #4572). Beslut: docs/beslut/2026-12-27-tillbaka-stanger-ytan.md.
//
// Medan någon yta som Escape stänger är öppen (en dialog, en meny, en popover eller en bekräftelse; js/surfaces.js, escapable()) ligger en
// markeringspost överst i historiken, med samma adress som vyn. Tillbaka (popstate) tar bort markeringen och stänger då den översta ytan i
// stället för att byta vy; är en yta kvar öppen läggs en ny markering. Stängs den sista ytan på annat sätt (krysset, Escape) tas markeringen
// bort med history.back(), så att nästa Tillbaka går till föregående vy som förut. Adressen ändras aldrig av markeringen: Dela och gamla
// länkar (y=, c=, f=, l=, k=, g=, t=, s=, u=, m=lektion, j=) fungerar som förut.
//
// Ett öppet kort (platskortet eller faktarutan; #5346, beslut 2026-12-29): första Tillbaka stänger kortet och vyn står kvar, nästa går till
// föregående vy i sin helhet. Kortet får ingen egen post: popstate har landat på föregående vy, kortet stängs och vyn läggs överst igen
// (keepView). Bara på sidans första post (FIRST, js/controllers/address.js) finns inget att gå tillbaka till utom en annan sida, så där läggs
// en markering som för ytorna. Byter vyn medan den ligger överst ersätter vyn markeringen (release), så att ingen död post blir kvar.
// Posterna numreras (SEQ), så att Framåt inte tas för Tillbaka, och en ny adress (location.hash) känns igen på att historiken har växt (eller är full).
//
// Kontraktet mot js/controllers/address.js: popstate-lyssnaren frågar först `consume()`; ger den true har Tillbaka redan hanterats här och
// vyn ska inte läsas in igen. Adressen skriver med history.state kvar (replaceState) så att markeringen inte skrivs över. När markeringen tas bort
// (history.back()) skriver adressen sin senaste vy i posten under (`unmarked`), annars står det kvar hur vyn såg ut innan ytan öppnades (#5580).

const MARK = 'yta';
const SEQ = 'nr';
// Webbläsaren behåller högst så många poster (Chromium och Firefox). Där slutar history.length att växa, och en ny adress känns inte längre igen på längden.
const HISTORY_CAP = 50;
export const FIRST = 'forsta';

export function createBack({ surfaces, hash = () => location.hash, history: hist = () => history, interval = 300, keepView = () => {}, unmarked = () => {} } = {}) {
  let marked = false;   // ligger vår markering överst?
  let markedHash = '';  // adressen när markeringen lades
  let forCard = false;  // lades den bara för ett korts skull?
  let seq = 0;          // numret på posten vi står på
  let length = 0;       // historikens längd senast
  let moved = null;     // en ny adress som läggs in igen när kortets markering har tagits bort
  let acted = true;     // har besökaren tryckt något sedan senaste Tillbaka eller Framåt? Annars öppnades kortet av vyn, och en markering skulle radera Framåt
  let skip = 0;         // popstate som vi själva orsakade med history.back()
  let own = false;      // var den senaste popstate vår egen (markeringen som togs bort)? Raden Tillbaka efter ett hopp (jump-back.js) ska då stå kvar
  const h = () => (typeof hist === 'function' ? hist() : hist);

  const href = () => (typeof location === 'undefined' ? undefined : location.href);
  function push() {
    h().pushState({ [MARK]: 1, [SEQ]: ++seq }, '', href());
    marked = true; markedHash = hash();
  }

  /** Numrera posten vi står på (adressen lägger nya utan nummer). */
  function stamp() {
    const state = h().state;
    if (state?.[SEQ] != null) seq = state[SEQ];
    else h().replaceState?.({ ...state, [SEQ]: ++seq }, '', href());
    length = h().length;
  }

  /** Håll markeringen i takt med ytorna: en markering när någon yta öppnas, borttagen när den sista stängs. */
  function sync() {
    if (skip > 0) return; // ett eget history.back() är på väg
    stamp();
    const surface = surfaces.escapable();
    const card = !surface && !!surfaces.cardOpen?.() && (marked ? forCard : acted && !!h().state?.[FIRST]);
    const open = surface || card;
    if (open) forCard = card;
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
    const from = seq, to = ev?.state?.[SEQ];
    // En ny adress: ett Tillbaka ökar aldrig längden. Vid taket (#5576) står längden still; en post utan tillstånd räknas då som ny, eftersom vyerna
    // man går tillbaka till har fått ett nummer (stamp).
    const added = ev?.state == null && (h().length > length || h().length >= HISTORY_CAP);
    if (to != null) seq = to;
    if (skip === 0 && !added) acted = false;
    if (skip > 0) {
      skip--;
      if (moved != null) { h().pushState(null, '', moved); moved = null; return false; } // markeringen är borta: läs in den nya adressen
      own = true;
      unmarked(); // posten under markeringen kan ha en äldre adress än vyn (#5580)
      return true;
    }
    if (marked && forCard && added) { marked = false; skip++; moved = location.href; h().go(-2); return true; }
    const forward = to != null && to > from;
    // Ett kort och ingen annan yta ovanpå (en dialog och en meny stänger kortet; en dold panel ligger under): Tillbaka stänger bara kortet
    if (!added && !forward && surfaces.cardOpen?.() && (!marked || forCard || !surfaces.escapable())) {
      marked = false;
      surfaces.closeCard();
      keepView(); // vyn som syns står kvar; nästa Tillbaka går till den föregående
      sync();
      return true;
    }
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

  /** Ligger ett korts markering överst? Då ska en ny vy ta dess plats i historiken, inte läggas ovanpå. */
  const cardOnTop = () => marked && forCard && !!h().state?.[MARK];
  /** Ligger någon markering överst (en öppen ytas eller ett korts)? address.step() lägger då vyn på dess plats (#5664). */
  const markerOnTop = () => marked && !!h().state?.[MARK];
  /** Markeringen har skrivits över av en vy: glöm den. */
  const release = () => { marked = false; };

  const act = () => { acted = true; };
  if (typeof document !== 'undefined') for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, act, true);

  surfaces.onChange = sync;
  const timer = typeof setInterval === 'function' && interval > 0 ? setInterval(sync, interval) : null; // ytor som stänger utan registret märks här
  return { consume, sync, cardOnTop, markerOnTop, release, get marked() { return marked; }, get ownPop() { return own; }, stop() { if (timer) clearInterval(timer); surfaces.onChange = null; } };
}
