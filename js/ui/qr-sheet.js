// QR-kod och länk i lektionsläget (#4185): läraren visar dem stort på projektorn, eleverna skannar eller skriver in länken, och
// länken öppnar samma lektionssteg (adressen bär tur, steg och läge, js/url-state.js). Koden ritas av js/ui/qr.js, som är en egen
// liten kodare utan beroenden. Beslut: docs/beslut/2026-12-20-qr-i-lektionslaget-4185.md.
//
// Dialogen är en yta i stängregistret (js/surfaces.js, gruppen dialog), som main.js anmäler: en öppnad dialog stänger de andra och pausar
// uppspelningen, Escape stänger den centralt, och Stäng-knappen gör samma sak (close). Fokus går till rubriken vid öppning och
// tillbaka till knappen som öppnade vid stängning. Tab stannar i dialogen (aria-modal), som i månvyn.
//
// Koden är svart på vitt med tyst zon oavsett tema (--qr-dark och --qr-light i css/style.css): en kod i temats färger går inte att skanna.
// Går länken inte att koda (längre än version 40) visas bara länken, med en rad som säger det.
import { ui } from '../i18n.js';
import { encodeForScreen, qrSvg } from './qr.js';

export class QrSheet {
  /** els: root (dialogen), title (rubriken, tar fokus), lead (raden om vart länken leder), code (rutan för koden), url (länken som text), close (Stäng). */
  constructor({ root, title, lead, code, url, note, close }) {
    Object.assign(this, { root, title, lead, code, url, note, closeBtn: close });
    this.opener = null;
    close.addEventListener('click', () => this.close(true));
    root.addEventListener('click', ev => { if (ev.target === root) this.close(true); }); // ett klick på den mörka bakgrunden stänger
    root.addEventListener('keydown', ev => {
      if (ev.key !== 'Tab') return;
      const items = [...root.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')].filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1], at = document.activeElement;
      if (ev.shiftKey && (at === first || at === this.title)) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && at === last) { ev.preventDefault(); first.focus(); }
    });
  }

  get isOpen() { return !this.root.hidden; }

  /**
   * Visar koden för `url`. `opens` är raden om vart länken leder ("Öppnar lektionen …, steg 3 av 8"), `opener` knappen som
   * fokus går tillbaka till (element eller funktion). Ger true när en kod kunde ritas, annars false (bara länken visas).
   */
  open({ url, opens = '', opener = null }) {
    this.opener = opener;
    const qr = encodeForScreen(url);
    this.title.textContent = ui(qr ? 'qr.title' : 'qr.titleLink');
    this.lead.textContent = opens;
    this.lead.hidden = !opens;
    this.code.innerHTML = qr ? qrSvg(qr, { label: ui('qr.label') }) : '';
    this.code.hidden = !qr;
    this.note.textContent = qr ? ui('qr.orType') : ui('qr.tooLong');
    this.url.textContent = url;
    this.root.hidden = false; // stängregistret märker det (watch) och stänger det en dialog stänger
    this.title.focus({ preventScroll: true });
    return !!qr;
  }

  close(refocus = true) {
    if (this.root.hidden) return;
    this.root.hidden = true;
    this.code.innerHTML = '';
    const opener = typeof this.opener === 'function' ? this.opener() : this.opener;
    if (refocus && opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
  }
}
