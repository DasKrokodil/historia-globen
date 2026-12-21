// Förvarning före känsligt innehåll (#4183, beslut 7 i granskningen 2026-12-20): en liten dialog med Fortsätt och Välj en annan tur (Välj ett annat tema för ett tema) som visas
// innan en tur eller ett tema som har fältet contentWarning börjar. Fältet är en nyckel (till exempel "forintelsen") och texten står i
// data/ui/<språk>.json som warning.<nyckel>; ingen kod känner till ett enskilt tur- eller tema-id, så samma mekanism kan återanvändas.
//
// Varje förvarning visas en gång per besök (sessionStorage): den som har tryckt Fortsätt blir inte frågad igen när en annan tur eller ett
// annat tema med samma nyckel börjar, men en ny flik eller ett nytt besök frågar igen. En djuplänk till turen eller temat frågar också,
// eftersom besökaren inte har valt något i gränssnittet. Dialogen är en yta i gruppen dialog (js/surfaces.js): Escape, ett tryck utanför och
// en annan öppnad dialog är alla Tillbaka.
import { ui } from '../i18n.js';

const KEY = 'historia-globen.forvarning';

export class ContentWarning {
  /** els: root (dialogen), text (stycket), cont (Fortsätt) och back (Tillbaka) i index.html. */
  constructor({ root, text, cont, back }) {
    Object.assign(this, { root, text, cont, back });
    this.pending = null; // { key, opener, onContinue, onBack } medan dialogen är öppen
    this.seenNow = new Set(); // reserv när sessionStorage inte går att använda
    cont.addEventListener('click', () => this.accept());
    back.addEventListener('click', () => this.dismiss(true));
    root.addEventListener('pointerdown', e => { if (e.target === root) this.dismiss(true); });
    root.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const order = [cont, back];
      const i = order.indexOf(document.activeElement);
      const next = order[(i + (e.shiftKey ? -1 : 1) + order.length) % order.length];
      e.preventDefault(); next.focus();
    });
  }

  get isOpen() { return !this.root.hidden; }

  seen(key) {
    if (this.seenNow.has(key)) return true;
    try { return (JSON.parse(sessionStorage.getItem(KEY) ?? '[]')).includes(key); } catch { return false; }
  }

  remember(key) {
    this.seenNow.add(key);
    try { sessionStorage.setItem(KEY, JSON.stringify([...this.seenNow])); } catch { /* reserven räcker */ }
  }

  /** Behövs förvarningen `key` innan innehållet visas? (en nyckel utan text i språkfilen frågar inte) */
  needs(key) { return !!key && !this.seen(key) && ui(`warning.${key}`) !== `warning.${key}`; }

  /**
   * Visar förvarningen. onContinue körs när besökaren väljer Fortsätt (och förvarningen räknas som sedd), onBack när besökaren väljer
   * Tillbaka, trycker Escape eller utanför, eller en annan dialog tar över. opener är knappen som fokus går tillbaka till. kind: 'tour' (standard) eller 'theme', som väljer knappens text.
   */
  ask(key, { kind = 'tour', opener = null, onContinue = () => {}, onBack = () => {} } = {}) {
    if (this.pending) this.dismiss(false);
    this.pending = { key, opener, onContinue, onBack };
    this.text.textContent = ui(`warning.${key}`);
    this.back.textContent = ui(kind === 'theme' ? 'warning.backTheme' : 'warning.back'); // Välj en annan tur / Välj ett annat tema (#4208, ID-11)
    this.root.hidden = false;
    this.back.focus({ preventScroll: true }); // Tillbaka är det trygga valet och får fokus först
  }

  accept() {
    const p = this.pending;
    if (!p) return;
    this.pending = null;
    this.remember(p.key);
    this.root.hidden = true;
    p.onContinue();
  }

  /** Tillbaka: stänger och säger nej. refocus = fokus tillbaka till knappen som öppnade (inte när en annan dialog tar över). */
  dismiss(refocus = true) {
    const p = this.pending;
    this.root.hidden = true;
    if (!p) return;
    this.pending = null;
    // Knappen som började kan ha stängts med sin meny (smal skärm): då Mer-knappen, sist tidsreglaget, så att fokus aldrig hamnar på en dold knapp
    if (refocus) {
      const to = [p.opener, document.getElementById('more-toggle'), document.getElementById('btn-more'), document.getElementById('track')]
        .find(el => el?.isConnected && el.offsetParent !== null);
      to?.focus({ preventScroll: true });
    }
    p.onBack();
  }
}
