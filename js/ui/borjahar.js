// Börja här! (#4262, beslut 4 i designalternativen 2026-12-20): en liten lapp vid första besöket som pekar på första steget, Visste du?-kortet.
// Beslut: docs/beslut/2026-12-21-stora-knappar-borja-har-4262.md.
//
// Reglerna:
//  - Den är ingen modal ruta: den tar inget tryck från globen, ligger ovanför kortet (ingen yta under den täcks) och går att stänga med krysset eller Esc.
//  - Den visas bara vid ett första besök med startvyn: aldrig med en delad adress, i en tur, lektion, ett fokus eller presentationsläget, och bara när
//    kortet den pekar på syns. Står kortet som en flik (surfplatta) pekar den på fliken.
//  - När den har stängts, eller när besökaren har börjat (ett tryck på en knapp eller tidslinjen, Enter, mellanslag eller en piltangent), visas den inte
//    igen. Valet sparas i localStorage (hg-borja-har); utan lagring visas den en gång per sidladdning.
//  - Den samsas med introduktionen och hjälpen: länken i lappen öppnar samma introduktion som Kom igång i Meny, och en öppnad meny, panel eller dialog stänger
//    lappen (den är ett besked i stängregistret, js/surfaces.js).
//  - Rörelsen (en kort ingång och en liten nick med pilen) stängs av med Lugn rörelse och prefers-reduced-motion (CSS); då står lappen still.
export const KEY = 'hg-borja-har';

/** Är kortet hopfällt (mobilens ark) eller bara en flik? Då finns inget att läsa, och lappen ber om ett tryck i stället (#4571). */
export function isCollapsed(anchor) {
  return !!anchor && (anchor.id === 'ff-tab' || !!anchor.classList?.contains('ff-s-closed'));
}

/** Lägesklasser på #app där lappen inte ska ligga kvar: en tur, lektion, ett fokus, presentationsläget, duken och platskartan har egna ytor. */
export const HIDING_CLASSES = ['lesson', 'lesson-notice', 'lesson-confirming', 'lesson-teacher', 'touring', 'focusing', 'presentation-mode', 'duk', 'region-view'];

const storage = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

/** Har lappen stängts eller besökaren börjat? Blockerad lagring ger false (lappen visas då en gång per sidladdning). */
export function isSeen(store = storage()) {
  try { return store?.getItem(KEY) === '1'; } catch { return false; }
}

/** Sparar att lappen inte ska visas igen. */
export function markSeen(store = storage()) {
  try { store?.setItem(KEY, '1'); } catch { /* utan lagring: lappen visas igen vid nästa sidladdning */ }
}

/**
 * Ska lappen visas nu? seen: redan stängd eller börjat, shared: delad adress, classes: klasserna på #app, anchor: kortet den pekar på syns,
 * surfaceOpen: en meny, panel eller dialog är öppen.
 */
export function shouldShow({ seen = false, shared = false, classes = [], anchor = false, surfaceOpen = false } = {}) {
  if (seen || shared || surfaceOpen || !anchor) return false;
  return !HIDING_CLASSES.some(c => classes.includes(c));
}

/** Tangenter som betyder att besökaren har börjat: Enter, mellanslag och tangenterna som rör tidslinjen. Tab och Skift räknas inte (man letar sig fram). */
export const START_KEYS = new Set(['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

/**
 * Var lappen ligger: rakt ovanför kortet, med pilen mot kortets vänsterkant (eller mot flikens mitt). anchor och view är rektanglar { left, top, width, height },
 * size är lappens storlek, gut kantmarginalen, minTop översta rad lappen får ligga på (under knapparna överst) och gap avståndet till kortet (pilens höjd).
 * Ger { left, top, arrow } (arrow: pilens mitt i px från lappens vänsterkant) eller null när det inte finns plats ovanför kortet.
 */
export function placement({ anchor, view, size, gut = 16, minTop = 130, gap = 12 }) {
  if (!anchor || !view || !size) return null;
  const top = Math.round(anchor.top - size.height - gap);
  if (top < minTop) return null;
  const maxLeft = Math.max(gut, view.width - size.width - gut);
  const left = Math.round(Math.min(Math.max(anchor.left, gut), maxLeft));
  const target = anchor.width > 160 ? anchor.left + 40 : anchor.left + anchor.width / 2; // ett helt kort: pilen vid den vänstra bilden; en flik: mitt över fliken
  const arrow = Math.round(Math.min(Math.max(target - left, 18), size.width - 18));
  return { left, top, arrow };
}

export class StartHint {
  /**
   * root: lappen. closeBtn: krysset. introLink: länken som öppnar introduktionen. introBtn: Kom igång i Meny (länken visar dess text och döljs när den är dold).
   * anchors: korten den kan peka på, den första som syns väljs. app: #app (lägesklasserna). surfaces: stängregistret. shared: sant vid en delad adress.
   */
  constructor({ root, closeBtn, introLink, introBtn, anchors, app, surfaces, shared = false, store = storage(), win = globalThis.window }) {
    Object.assign(this, { root, closeBtn, introLink, introBtn, anchors, app, surfaces, shared, store, win });
    this.visible = false;
    this.forced = false; // prov och felsökning: visa lappen oavsett sparat val och adress (force)
    this.settleTimer = 0;
    closeBtn.addEventListener('click', () => {
      const card = this.anchor;
      this.dismiss();
      // Fokus till kortet i stället för till en knapp som döljs: den första knappen eller länken som syns (en dold, som Visste du?-kortets handtag på dator, kan inte få fokus; #4632)
      const syns = el => el.getClientRects().length > 0;
      const mal = card && ([...card.querySelectorAll('button, [href]')].find(syns) ?? card);
      if (mal && mal === card && !card.hasAttribute('tabindex')) card.tabIndex = -1;
      mal?.focus?.({ preventScroll: true });
    });
    introLink.addEventListener('click', () => this.introBtn.click());
    // Besökaren har börjat: första trycket på något, eller en tangent som styr (före allt annat, så att det inte stoppas)
    // Det som sker inne i själva lappen (krysset, länken) räknas inte här: de stänger den själva, och lappen får inte försvinna före klicket
    const inne = e => e.target instanceof Node && root.contains(e.target);
    document.addEventListener('pointerdown', e => { if (!inne(e)) this.begun(); }, true);
    document.addEventListener('keydown', e => { if (!inne(e) && START_KEYS.has(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) this.begun(); }, true);
    surfaces?.watch('borja-har', root, 'besked', () => this.dismiss(), { central: true });
    const update = () => this.update();
    win.addEventListener('resize', update);
    if (typeof ResizeObserver === 'function') { const o = new ResizeObserver(update); for (const a of anchors) o.observe(a); o.observe(root); }
    if (typeof MutationObserver === 'function') {
      const m = new MutationObserver(() => this.settle());
      for (const a of anchors) m.observe(a, { attributes: true, attributeFilter: ['hidden', 'class', 'style', 'data-size'] });
      m.observe(app, { attributes: true, attributeFilter: ['class'] });
    }
    for (const a of anchors) { a.addEventListener('transitionend', update); a.addEventListener('animationend', update); }
    this.sync();
  }

  /** Kortet lappen pekar på: det första som syns. */
  get anchor() { return this.anchors.find(a => !a.hidden && a.getClientRects().length > 0) ?? null; }

  get seen() { return isSeen(this.store); }

  /** Besökaren har börjat: lappen visas inte igen, ens om den inte syns just nu. Tryck under själva laddningen räknas inte. */
  begun() {
    if (document.readyState !== 'complete' || this.seen) return;
    this.dismiss();
  }

  /** Stänger lappen för gott (krysset, Esc, en öppnad yta, eller att besökaren började). */
  dismiss() {
    this.forced = false;
    markSeen(this.store);
    this.hide();
  }

  /** Visar lappen oavsett sparat val och adress, för proven av stängregistret (js/surfaces.js). Ger sant om den fick plats. */
  force() {
    this.forced = true;
    this.sync();
    return this.visible;
  }

  hide() {
    this.visible = false;
    this.root.hidden = true;
  }

  /** Visar eller döljer lappen efter reglerna och lägger den över kortet. Ändrar inget sparat. */
  sync() {
    const anchor = this.anchor;
    const want = this.forced ? !!anchor : shouldShow({
      seen: this.seen, shared: this.shared, anchor: !!anchor,
      classes: [...this.app.classList], surfaceOpen: !!this.surfaces?.anyOpen?.() && !this.visible,
    });
    if (!want) { if (this.visible) this.hide(); return; }
    if (this.introBtn) { this.introLink.hidden = this.introBtn.hidden; this.introLink.textContent = this.introBtn.querySelector('.btn-label')?.textContent ?? ''; }
    const tap = isCollapsed(anchor);
    const read = this.root.querySelector('#borja-har-read'), press = this.root.querySelector('#borja-har-tap');
    if (read && press) { read.hidden = tap; press.hidden = !tap; }
    this.root.hidden = false; // mäts först när den syns
    const pos = placement({
      anchor: anchor.getBoundingClientRect(), view: { width: this.win.innerWidth, height: this.win.innerHeight },
      size: this.root.getBoundingClientRect(), minTop: this.minTop(),
    });
    if (!pos) { this.hide(); return; }
    this.visible = true;
    this.root.style.setProperty('--bh-left', `${pos.left}px`);
    this.root.style.setProperty('--bh-top', `${pos.top}px`);
    this.root.style.setProperty('--bh-arrow', `${pos.arrow}px`);
  }

  update() { this.sync(); }

  /** Kortets glidning och ingång tar en stund: räkna om några gånger tills det står still. */
  settle() {
    this.sync();
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => this.sync(), 450);
  }

  /** Översta raden lappen får ligga på: under knapparna överst och årtalet. */
  minTop() {
    const bar = document.querySelector('.top-actions')?.getBoundingClientRect();
    const head = document.querySelector('.masthead')?.getBoundingClientRect();
    return Math.ceil(Math.max(130, (bar?.bottom ?? 0) + 8, (head?.bottom ?? 0) + 8));
  }
}
