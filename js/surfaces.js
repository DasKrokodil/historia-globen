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
//   lasning   Visste du?-kortet (#4354): en läsruta som inte stänger något via CLOSES; antalet rutor som är öppna samtidigt styrs av RUTREGEL nedan.
//             Den räknas i RUTREGEL men syns inte i list() och anyOpen() utan grupp: kortet stängs inte av Escape (uttalat undantag) och ska inte
//             ta Escape från lägena (Platt vy, Fokus, regionvyn)
//
// Rutor som är öppna samtidigt (#4354, beslut 2026-12-21, fråga 1): rutorna delas i läsrutor (Samtidigt-panelen, platskortet, händelsekortet och
// Visste du?), val (menyerna och årshoppet) och dialoger. Hur många som får vara öppna samtidigt beror på skärmen och står här, inte i varje
// panel: `max` är högsta antalet rutor, `las` högsta antalet läsrutor av dem. Den som öppnas sist vinner: när en yta öppnas och reglerna annars
// skulle brytas stänger registret de äldsta, Visste du? först (opened() anropar trim()). Skärmklassen kommer ur skarmklass() nedan.
//   dator       1400 px och bredare: en läsruta till höger och Visste du? till vänster, eller en meny (2)
//   datorTrang  1101-1399 px: som dator, men Visste du? fälls ihop till pillret när en annan läsruta öppnas, och tvärtom (en läsruta)
//   ipad        761-1100 px, och pekskärm upp till 1194 px: en ruta åt gången (Visste du?-fliken stänger Samtidigt och tvärtom)
//   mobil       högst 760 px: en ruta åt gången (Visste du? är handtaget)
//   liggande    låg liggande yta (högst 480 px hög): som mobil
// Undantag: Samtidigt-panelen som ligger kvar öppen under en faktaruta som öppnades ur den räknas inte (den är dold, #2781): trim() räknar bara
// när en yta öppnas via opened(), och händelsekortet anropar inte opened(). Årshoppet och intervallformuläret räknas, rutorna på kartan inte.
export const RUTREGEL = {
  dator: { max: 2, las: 2 },
  datorTrang: { max: 2, las: 1 },
  ipad: { max: 1, las: 1 },
  mobil: { max: 1, las: 1 },
  liggande: { max: 1, las: 1 },
};
const LASGRUPPER = ['sidopanel', 'kort', 'lasning'];
const RUTGRUPPER = [...LASGRUPPER, 'meny', 'dialog'];
/** Popovers som räknas som val i RUTREGEL (årshoppet och intervallformuläret); rutorna på kartan (rike, religion, väg, klunga) räknas inte. */
export const POPOVERS_I_REGELN = ['jump', 'range', 'ff-cluster']; // ff-cluster: listan för en klunga på tidslinjen (#4409)

/**
 * Skärmklassen för RUTREGEL ur matchMedia-svaren (rena värden, så att den går att prova utan webbläsare): `smal` högst 760 px, `liggande` låg
 * liggande yta, `platta` surfplatta (761-1100 px eller pekskärm upp till 1194 px, samma som Visste du?-kortets surfplatteläge) och `trang`
 * under 1400 px. Smal går före liggande, liggande före platta.
 */
export function skarmklass({ smal = false, liggande = false, platta = false, trang = false } = {}) {
  if (smal) return 'mobil';
  if (liggande) return 'liggande';
  if (platta) return 'ipad';
  return trang ? 'datorTrang' : 'dator';
}
// CLOSES säger vilka grupper en öppnad yta i gruppen stänger. En meny stänger de andra menyerna, popoverna, sidopanelen och korten (#3522),
// en popover stänger de andra popoverna och menyerna (Lager och Hoppa till år är aldrig öppna samtidigt, #3518, också med tangentbord),
// en sidopanel stänger menyerna och korten (men inte sig själv: det finns en), ett platskort stänger sidopanelen och en dialog
// stänger de andra dialogerna, menyerna, popoverna, sidopanelen och korten (#3495, #3518, #3522).
export const CLOSES = {
  meny: ['meny', 'popover', 'sidopanel', 'kort', 'besked', 'bekraftelse'],
  sidopanel: ['meny', 'kort', 'besked'],
  kort: ['sidopanel', 'besked'],
  popover: ['popover', 'meny', 'besked'],
  dialog: ['dialog', 'meny', 'popover', 'sidopanel', 'kort', 'besked', 'bekraftelse'],
  uppdrag: ['besked'],
  besked: [],
  bekraftelse: [],
  lasning: [],
};

// Escape stänger den senast öppnade av de centrala ytorna, över alla grupper (#4336, S-01): rutan man just öppnade stängs först, också när den
// ligger i en "lägre" grupp än en som öppnades tidigare (Hoppa till år öppnat efter Skicka förslag). Förut gick Escape grupp för grupp i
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

/** Kontrollerna i `el` som Tab når (synliga, inte avstängda). */
function tabbable(el) {
  return [...el.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex]')]
    .filter(c => c.tabIndex >= 0 && !c.matches(':disabled') && c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden');
}

/**
 * Gemensam fokusfälla (#5074, F-16): Tab stannar i den översta öppna dialogen (en yta anmäld med watch() i gruppen dialog), från sista
 * kontrollen till första och tvärtom, och utifrån in till första eller sista. Förut hade bara Skicka förslag, Hjälp-korten, månvyn,
 * släktträdet och QR-rutan en egen fälla; Källor och andra dialoger släppte ut Tab i bakgrundssidan. De egna fällorna får stå kvar:
 * de ger samma resultat, och en tangent som någon redan har hanterat (defaultPrevented) rörs inte.
 */
function trapTab(ev, members) {
  if (ev.key !== 'Tab' || ev.defaultPrevented || ev.ctrlKey || ev.altKey || ev.metaKey) return;
  let top = null;
  for (const m of members.values()) if (m.group === 'dialog' && m.el && m.isOpen?.() && (!top || m.openedAt >= top.openedAt)) top = m;
  if (!top) return;
  const items = tabbable(top.el), first = items[0], last = items.at(-1);
  if (!first) return;
  const ute = !top.el.contains(document.activeElement);
  if (ev.shiftKey && (ute || document.activeElement === first)) { ev.preventDefault(); last.focus(); }
  else if (!ev.shiftKey && (ute || document.activeElement === last)) { ev.preventDefault(); first.focus(); }
}

/** Är ytan ett kort? `card` är ja, eller en funktion som säger det just nu (turens eget stegkort räknas inte, #5576). */
const isCard = m => (typeof m.card === 'function' ? m.card() : !!m.card);

/**
 * Stänger Tillbaka ytan `m` (#5074, #5099)? De centrala ytorna som Escape stänger (utom besked och uppdrag), och en yta som anmälts med `backable`
 * när den funktionen ger sant: Samtidigt-panelen i smal skärm (öppnas där med en knapp; i bred skärm står den öppen från start och får ingen post).
 */
function backTarget(m) {
  if (!m.isOpen?.()) return false;
  if (m.central && ESCAPE_ORDER.includes(m.group) && m.group !== 'besked' && m.group !== 'uppdrag') return true;
  return !!m.backable?.();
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
  if (typeof document !== 'undefined') document.addEventListener('keydown', ev => trapTab(ev, members));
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
    /** Fylls i av js/controllers/back.js (#5074): anropas när en yta öppnas eller märks öppnad eller stängd (sync), så att Tillbaka-posten hålls i takt. */
    onChange: null,
    /**
     * Anmäl en yta: `close(refocus)` stänger den och måste tåla att anropas när ytan redan är stängd. En ny dialog som
     * öppnas anropar close(false) på de andra, Escape close(true). Valfritt (#1323): `isOpen()` säger om ytan är öppen, `opener` är knappen som fokus går tillbaka till vid Escape (element eller
     * funktion), och `central` (standard sant för dialog, popover och uppdrag) tar med ytan i det centrala Escape.
     * `modal: true` (#4336, förslagsformuläret) gör ytan modal: medan den är öppen är modalOpen() sann och toppraden blockeras (main.js).
     */
    register(id, group, close, { isOpen = null, opener = null, central = group !== 'meny' && group !== 'sidopanel', modal = false, backable = null, card = false } = {}) {
      if (!closes[group]) throw new Error(`Okänd ytgrupp: ${group}`);
      members.set(id, { group, close, isOpen, opener, central, modal, backable, card, openedAt: 0 });
    },
    /** Ytan `id` har öppnats: stäng alla andra ytor i de grupper som dess grupp stänger. */
    opened(id) {
      const self = members.get(id);
      if (!self) throw new Error(`Okänd yta: ${id}`);
      self.openedAt = ++counter;
      for (const [other, m] of members) if (other !== id && closes[self.group].includes(m.group) && m.isOpen?.() !== false) m.close(false, id);
      this.trim(id);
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
      members.get(id).el = el; // för fokusfällan (trapTab)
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
      this.onChange?.();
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
      for (const m of members.values()) if ((group == null ? m.group !== 'lasning' : m.group === group) && m.isOpen?.()) return true;
      return false;
    },
    /** Ytorna som är anmälda (#3495): id, grupp och om de är öppna. För provet "stängregler" och felsökning. */
    list() {
      return [...members].filter(([, m]) => m.group !== 'lasning').map(([id, m]) => ({ id, group: m.group, open: m.isOpen ? !!m.isOpen() : null, central: m.central }));
    },
    /** Fylls i av main.js (#4354): ger skärmklassen för RUTREGEL (skarmklass()). Utan den, eller med null, gäller ingen gräns (proven av registret). */
    screen: null,
    /** Räknas ytan `id` i RUTREGEL? Läsrutor, menyer och dialoger, och av popoverna bara årshoppet och intervallformuläret (POPOVERS_I_REGELN). */
    counts(id) {
      const m = members.get(id);
      return !!m && (RUTGRUPPER.includes(m.group) || (m.group === 'popover' && POPOVERS_I_REGELN.includes(id)));
    },
    /** Antalet öppna rutor som räknas i RUTREGEL, och av dem läsrutorna (#4354). Provet "öppna rutor" och felsökning. */
    openCounts() {
      let max = 0, las = 0;
      for (const [id, m] of members) if (this.counts(id) && m.isOpen?.()) { max++; if (LASGRUPPER.includes(m.group)) las++; }
      return { max, las };
    },
    /**
     * Rutor som är öppna samtidigt (#4354): ytan `id` har just öppnats. Överskrider antalet rutor (max) eller läsrutor (las) i RUTREGEL för
     * skärmen stängs de äldsta av de andra, Visste du? först: den som öppnas sist vinner. En yta stänger bara som med krysset (close(false, id));
     * stängarna avgör själva om de ska stå kvar (ett platskort som en dialog öppnades inifrån). Med `passive` (ytan öppnades av sig själv, inte av
     * besökaren: Visste du? när ett år får nya kort) vinner de som redan är öppna i stället: skulle något stängas stängs ytan själv.
     */
    trim(id, { passive = false } = {}) {
      const rule = RUTREGEL[this.screen?.()];
      const self = members.get(id);
      if (!rule || !self || !this.counts(id)) return;
      const las = m => LASGRUPPER.includes(m.group);
      const others = [...members].filter(([other, m]) => other !== id && this.counts(other) && m.isOpen?.());
      others.sort(([, a], [, b]) => (b.group === 'lasning') - (a.group === 'lasning') || a.openedAt - b.openedAt);
      const left = others.slice(), drop = [];
      const take = pick => { const i = left.findIndex(pick); if (i < 0) return false; drop.push(left.splice(i, 1)[0][1]); return true; };
      if (las(self)) while (left.filter(([, m]) => las(m)).length + 1 > rule.las && take(([, m]) => las(m)));
      // En modal dialog (förslagsformuläret) stängs aldrig för att något annat öppnas ovanpå den (S-01, #4656): det ifyllda skulle gå förlorat.
      // En yta som öppnas av sig själv (passive) viker däremot för den som förut.
      while (left.length + 1 > rule.max && take(([, m]) => passive || !m.modal));
      if (passive && drop.length) self.close(false, id);
      else for (const m of drop) m.close(false, id);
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
      // Fokus kan också stå kvar på en kontroll som just blivit dold (Tab inne i en meny, sedan Escape, F-17): webbläsaren flyttar det först vid nästa ritning
      const ae = typeof document !== 'undefined' ? document.activeElement : null;
      const tappat = typeof document !== 'undefined' && (!ae || ae === document.body || !ae.getClientRects().length);
      if (opener?.isConnected && (opener.offsetParent !== null || tappat)) opener.focus({ preventScroll: true });
      return true;
    },
    /**
     * Är någon yta öppen som Escape stänger (#5074)? Besked och uppdrag räknas inte: de stänger inget och ska inte få en post i historiken.
     * Det är dessa ytor som Tillbaka stänger (js/controllers/back.js).
     */
    escapable() {
      for (const m of members.values()) if (backTarget(m)) return true;
      return false;
    },
    /** Tillbaka (#5074): stänger den översta ytan som escapable() räknar, som Escape men utan att flytta fokus. Ger true om något stängdes. */
    closeTop() {
      let top = null;
      for (const m of members.values()) if (backTarget(m) && (!top || before(m, top))) top = m;
      if (!top) return false;
      top.close(false);
      this.sync();
      return true;
    },
    /** Är ett kort öppet (anmält med `card: true`: platskortet och händelsekortet)? Tillbaka stänger det (#5346, js/controllers/back.js). */
    cardOpen() {
      for (const m of members.values()) if (isCard(m) && m.isOpen?.()) return true;
      return false;
    },
    /** Stänger det öppna kortet, som med krysset men utan att flytta fokus. */
    closeCard() {
      for (const m of members.values()) if (isCard(m) && m.isOpen?.()) m.close(false);
      this.sync();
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
  };
  return surfaces;
}
