// Stängregistret för ytor (#894): varje yta anmäler sig i en grupp, och en öppnad yta stänger sin grupp.
// Ersätter de handskrivna `layers.close(); focusMenu.close(); panel.setOpen(false)` som förut stod på flera ställen
// (main.js, controllers/facts.js, controllers/focus.js). En ny yta anmäler sig här och får ett lagernamn i
// css/style.css (--z-…); den ska inte få egna close()-anrop mot de andra ytorna.
//
// Grupper (lägg till fler här när arken och dialogerna flyttas över, en grupp i taget):
//   meny      knapparna överst med sina menyer (Lager, Fokus)
//   sidopanel Samtidigt-panelen
//   kort      platskortet (#1865): ligger i samma yta som Samtidigt-panelen, så en öppnad panel stänger kortet och ett öppnat kort
//             stänger panelen, den som öppnas sist vinner (i bred skärm också, där de annars la sig över varandra). Kortet stängs
//             som med krysset: platsen följs kvar och Om platsen öppnar kortet igen. Händelsekortet (faktarutan för en händelse, ett
//             rike eller en religion, #3522) är med sedan stängregeln del 3: en öppnad meny eller dialog stänger det, så att det inte
//             står kvar bakom med ett täckt kryss. Det öppnar själv inget (i bred skärm delar det läsyta med Samtidigt-panelen, #998),
//             och Samtidigt-panelen stänger det bara i smal skärm (där de annars ligger på varandra). Turkortet är inte med: det är
//             läget tur (MODE_RULES i js/state.js), inte en yta som en meny stänger; menyerna lämnar dess utgång fri (timebar-room.js)
//   popover   årshoppet och intervallformuläret (#1141): de ligger i lagret --z-poppa ovanför menyerna och stänger varandra
//   dialog    Källor, Hjälp, Kom igång, Quiz, förslagsformuläret (#1323; modalt sedan #4336: toppraden blockeras medan det är öppet), månvyn (#1527) och QR-koden i lektionsläget (#4185): bara en åt gången. En öppen dialog pausar
//             uppspelningen och nedräkningen, och de fortsätter inte av sig själva (onDialogOpen). Stängregeln (#3495): en dialog ligger
//             överst och ensam, så den stänger också sidopanelen och platskortet (Hjälp hamnade förut under Samtidigt-panelen). Ett
//             platskort står kvar när dialogen öppnades inifrån kortet (Hjälpens ordförklaringar, #2471): close får då dialogens id
//   uppdrag   Samtidighetsjakten (#1323): ett kort som inte stänger något annat, men som Escape stänger centralt
//   bekraftelse  en fråga inne i en dialog som måste besvaras eller avbrytas (#4244, Glöm mina inställningar): Escape avbryter den först och lämnar
//             dialogen öppen. Den stänger inget annat, men stängs av varje dialog och meny som öppnas
//   besked    raden om en trasig länk (#1324): ett kort som inte stänger något, men som Escape stänger centralt och som
//             stängs av varje annan grupp som öppnas (en öppnad meny, panel, popover, dialog eller jakt)
// CLOSES säger vilka grupper en öppnad yta i gruppen stänger. En meny stänger de andra menyerna, popoverna, sidopanelen och korten (#3522),
// en popover stänger de andra popoverna och menyerna (Lager och Hoppa till år är aldrig öppna samtidigt, #3518, också med tangentbord),
// en sidopanel stänger menyerna och korten (men inte sig själv: det finns en), ett platskort stänger sidopanelen och en dialog
// stänger de andra dialogerna, menyerna, popoverna, sidopanelen och korten (#3495, #3518, #3522).
// Popovern stänger också sidopanelen och korten (#4337), men i praktiken bara årshoppet och intervallformuläret och bara på smal skärm och
// liggande telefon: rutan ligger där ovanpå dem och texten lyste igenom (i bred skärm får de ligga bredvid). Registret säger bara att det är
// tillåtet; villkoret ligger i stängarna i js/main.js (surfaces.popoverLeavesReaders), eftersom rutorna på kartan (rikets, religionens, vägens,
// klungans) aldrig ska stänga dem.
export const CLOSES = {
  meny: ['meny', 'popover', 'sidopanel', 'kort', 'besked', 'bekraftelse'],
  sidopanel: ['meny', 'kort', 'besked'],
  kort: ['sidopanel', 'besked'],
  popover: ['popover', 'meny', 'sidopanel', 'kort', 'besked'],
  dialog: ['dialog', 'meny', 'popover', 'sidopanel', 'kort', 'besked', 'bekraftelse'],
  uppdrag: ['besked'],
  besked: [],
  bekraftelse: [],
};

// Escape stänger den senast öppnade av de centrala ytorna, över alla grupper (#4336, S-01): rutan man just öppnade stängs först, också när den
// ligger i en "lägre" grupp än en som öppnades tidigare (Hoppa till år öppnat efter Lämna förslag). Förut gick Escape grupp för grupp i
// ordningen nedan och stängde alltså dialogen före årshoppet oavsett vilken som öppnades sist. Två undantag från "senast öppnad":
//   - en bekräftelse (#4244, Glöm mina inställningar) har alltid företräde: den är en fråga inne i en dialog som måste besvaras eller
//     avbrytas, och Escape avbryter den först och lämnar dialogen öppen;
//   - vid lika `openedAt` (ytor som aldrig anropat opened(), till exempel i prov) avgör ordningen nedan, som förut: dialog före popover före
//     jakt före besked före meny, och i en grupp den som anmäldes sist.
// Sidopanelen och platskortet har kvar sin lyssnare i panel.js och är inte med. Menyerna är anmälda med `central: true` och stängs här
// (#3495: förut hade Lager, Sök och följ, Meny, Mer och Språk egna lyssnare).
const ESCAPE_ORDER = ['bekraftelse', 'dialog', 'popover', 'uppdrag', 'besked', 'meny'];

/**
 * Fokus in i en nyöppnad dialog (#4336, S-10) om dialogens egen kod inte redan har flyttat det dit: till första synliga kontrollen, som är
 * Stäng (×) i korten. Förut stod fokus kvar på knappen i Mer (eller hamnade där igen) när en dialog öppnades medan en annan stängdes.
 */
function focusInto(el) {
  if (typeof document === 'undefined' || el.hidden || el.contains(document.activeElement)) return;
  const first = [...el.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex]')]
    .find(c => c.tabIndex >= 0 && !c.matches(':disabled') && c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden');
  (first ?? el).focus?.({ preventScroll: true });
}

/** Stänger Escape `a` före `b`? (#4336) En bekräftelse först, annars den senast öppnade, vid lika den i den tidigare gruppen i ESCAPE_ORDER och i samma grupp den som anmäldes sist. */
function before(a, b) {
  if ((a.group === 'bekraftelse') !== (b.group === 'bekraftelse')) return a.group === 'bekraftelse';
  if (a.openedAt !== b.openedAt) return a.openedAt > b.openedAt;
  return ESCAPE_ORDER.indexOf(a.group) <= ESCAPE_ORDER.indexOf(b.group);
}

export function createSurfaces(closes = CLOSES) {
  const members = new Map(); // id -> { group, close, isOpen, opener, central, openedAt }
  let counter = 0;
  const state = { dialog: false, modal: false }; // senast meddelat till onStateChange
  const surfaces = {
    /** Fylls i av main.js: anropas när en dialog öppnas (pausar uppspelningen och nedräkningen, #1323). */
    onDialogOpen: null,
    /** Fylls i av main.js: anropas när en meny öppnas (#3564: spelningen pausas medan en plats följs, så att den inte går vidare bakom menyn). */
    onMenuOpen: null,
    /** Fylls i av main.js: anropas med ytans id och grupp när någon yta öppnas (#4203: Visste du?-arket i mobil fälls ner till handtaget). */
    onSurfaceOpen: null,
    /**
     * Fylls i av main.js (#4336): anropas med `{ dialog, modal }` när det ändras om någon dialog är öppen och om någon modal yta är öppen.
     * main.js sätter klasserna dialog-open och dialog-modal på #app (Följ-fältet döljs i smal skärm under en dialog, toppraden blockeras
     * under en modal dialog). Registret rör ingen DOM själv; ändringen märks på attributet hidden (watch) och när en yta öppnas eller stängs
     * med Escape, och en dialog som stängs av egen kod kallar sync() själv när fokus ska tillbaka till en knapp i det blockerade (Feedback.close).
     */
    onStateChange: null,
    /**
     * Anmäl en yta: `close(refocus)` stänger den och måste tåla att anropas när ytan redan är stängd. En ny dialog som
     * öppnas anropar close(false) på de andra, Escape close(true). Valfritt (#1323): `isOpen()` säger om ytan är öppen, `opener` är knappen som fokus går tillbaka till vid Escape (element eller
     * funktion), och `central` (standard sant för dialog, popover och uppdrag) tar med ytan i det centrala Escape.
     * `modal: true` (#4336, förslagsformuläret) gör ytan modal: medan den är öppen är modalOpen() sann och toppraden blockeras (main.js).
     */
    register(id, group, close, { isOpen = null, opener = null, central = group !== 'meny' && group !== 'sidopanel', modal = false } = {}) {
      if (!closes[group]) throw new Error(`Okänd ytgrupp: ${group}`);
      members.set(id, { group, close, isOpen, opener, central, modal, openedAt: 0 });
    },
    /** Ytan `id` har öppnats: stäng alla andra ytor i de grupper som dess grupp stänger. */
    opened(id) {
      const self = members.get(id);
      if (!self) throw new Error(`Okänd yta: ${id}`);
      self.openedAt = ++counter;
      for (const [other, m] of members) if (other !== id && closes[self.group].includes(m.group) && m.isOpen?.() !== false) m.close(false, id);
      if (self.group === 'dialog') this.onDialogOpen?.(id);
      if (self.group === 'meny') this.onMenuOpen?.(id);
      this.onSurfaceOpen?.(id, self.group);
      this.sync();
    },
    /**
     * Anmäl en yta som visas och döljs med attributet `hidden` på `el`, och låt registret märka att den öppnas utan att ytans egen
     * kod ändras (#1323). Ytan stänger sin grupp och pausar vid öppnandet som om den själv hade anropat opened().
     */
    watch(id, el, group, close, opts = {}) {
      this.register(id, group, close, { ...opts, isOpen: () => !el.hidden });
      if (typeof MutationObserver === 'undefined') return;
      new MutationObserver(() => {
        if (!el.hidden) { this.opened(id); if (group === 'dialog') focusInto(el); }
        this.sync();
      }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
    },
    /** Är en modal yta öppen (anmäld med `modal: true` och `isOpen`)? Det som annars öppnas bakom den, till exempel Samtidigt-panelen, ska vänta (#4336). */
    modalOpen() {
      for (const m of members.values()) if (m.modal && m.isOpen?.()) return true;
      return false;
    },
    /** Räkna om dialog och modal och meddela onStateChange om något ändrats (#4336). Billig och tål att anropas ofta. */
    sync() {
      const next = { dialog: this.anyOpen('dialog'), modal: this.modalOpen() };
      if (next.dialog === state.dialog && next.modal === state.modal) return;
      Object.assign(state, next);
      this.onStateChange?.({ ...state });
    },
    /**
     * Är någon yta i gruppen öppen (bara ytor som är anmälda med isOpen)? Utan grupp: är någon anmäld yta alls öppen. Det ersätter
     * den handskrivna listan OVERLAY_IDS (#3495) i lägenas Escape (Platt vy, Fokus, regionvyn): en ny yta som anmäler sig här
     * tar Escape före lägena utan att någon lista behöver ändras.
     */
    anyOpen(group = null) {
      for (const m of members.values()) if ((group == null || m.group === group) && m.isOpen?.()) return true;
      return false;
    },
    /** Ytorna som är anmälda (#3495): id, grupp och om de är öppna. För provet "stängregler" och felsökning. */
    list() {
      return [...members].map(([id, m]) => ({ id, group: m.group, open: m.isOpen ? !!m.isOpen() : null, central: m.central }));
    },
    /** Knappen som öppnade ytan `id` (anmäld som opener), eller null. */
    openerOf(id) {
      const m = members.get(id), o = m?.opener;
      return (typeof o === 'function' ? o() : o) ?? null;
    },
    /**
     * Escape (#1323, #4336): stänger den senast öppnade av de centrala ytorna (högst `openedAt` över alla grupper, med en öppen bekräftelse
     * först, se ESCAPE_ORDER) och flyttar fokus till ytans knapp. Ger true om något stängdes, så att anroparen kan stoppa tangenten.
     */
    escape() {
      let top = null;
      for (const m of members.values()) if (m.central && m.isOpen?.() && ESCAPE_ORDER.includes(m.group) && (!top || before(m, top))) top = m;
      if (!top) return false;
      top.close(true); // true: ytan lägger själv tillbaka fokus (de flesta ignorerar det); sedan knappen nedan
      this.sync(); // en stängd modal dialog släpper toppraden innan fokus går tillbaka till en knapp där (#4336)
      const opener = typeof top.opener === 'function' ? top.opener() : top.opener;
      // En knapp i den stängda menyn är dold; Meny har då bytt ut dess focus() mot sin egen knapp (js/ui/viewmenu.js, #4261), så anropet görs också för den när fokus annars blivit utan plats
      const tappat = typeof document !== 'undefined' && (!document.activeElement || document.activeElement === document.body);
      if (opener?.isConnected && (opener.offsetParent !== null || tappat)) opener.focus({ preventScroll: true });
      return true;
    },
    /** Stäng en hel grupp, utom möjligen `except`. */
    closeGroup(group, except = null) {
      for (const [id, m] of members) if (m.group === group && id !== except) m.close();
    },
    /**
     * Stäng menyerna och, när `narrow` är sann (standard), sidopanelen. I bred skärm får Samtidigt-panelen stå kvar bredvid
     * en faktaruta, så där skickas `narrow: app.narrow.matches`. Ersätter paret closeGroup('meny') + closeGroup('sidopanel') (#1141).
     * Popoverna (årshopp, intervall) rörs inte: de stängs av sin egen yttre-klick-regel och av varandra.
     */
    closeAll({ narrow = true } = {}) {
      this.closeGroup('meny');
      if (narrow) this.closeGroup('sidopanel');
    },
    /** Gruppen som ytan `id` är anmäld i, eller null (#4337: en stängare får veta om det var en popover som öppnades). */
    groupOf(id) {
      return members.get(id)?.group ?? null;
    },
    /**
     * Stängare för sidopanelen och korten (#4337): sant när ytan `by` som just öppnades är en popover som INTE ska stänga dem. Årshoppet
     * och intervallformuläret stänger dem bara på smal skärm och liggande telefon (`smal`), där rutan ligger ovanpå; i bred skärm får de
     * ligga bredvid. Rutorna på kartan (rikets, religionens, vägens, klungans) stänger dem aldrig. Andra ytor (meny, dialog) och
     * anrop utan `by` ger falskt, alltså stängs de som förut.
     */
    popoverLeavesReaders(by, smal) {
      return this.groupOf(by) === 'popover' && !(POPOVERS_THAT_CLOSE_READERS.includes(by) && smal);
    },
  };
  return surfaces;
}

/** Popovers som stänger sidopanelen och korten på smal skärm (#4337). Id:n är de som js/main.js och js/controllers/range.js anmäler. */
export const POPOVERS_THAT_CLOSE_READERS = ['jump', 'range'];
