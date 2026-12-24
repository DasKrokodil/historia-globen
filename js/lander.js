// Länder (#4767, beslut 2026-12-24, prov: ?prova=lander, på som standard i dev): en egen knapp i menyn Visa som öppnar den sökbara listan
// världsdel → land → landskap, regioner och delstater. Det är samma lista som fliken Länder och landskap i Sök (js/ui/focusmenu.js),
// med världsdelarna hopfällda från början så att listan ryms i mobil. Utan provläget hämtas inte modulen.
import { ui } from './i18n.js';

export function createLander({ $, focusMenu }) {
  const knapp = document.createElement('button');
  knapp.id = 'btn-lander';
  knapp.type = 'button';
  knapp.className = 'chip-btn';
  knapp.dataset.humanOnly = '';
  knapp.setAttribute('aria-controls', 'focus-menu');
  knapp.setAttribute('aria-expanded', 'false');
  knapp.innerHTML = '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-karta"/></svg><span></span>';
  knapp.lastChild.textContent = ui('prova.lander.button');
  $('btn-themes').after(knapp);
  // Ligger knappen i den stängda menyn får Meny fokus i stället, som för de andra knapparna där (js/ui/viewmenu.js, #530)
  const egen = knapp.focus.bind(knapp);
  knapp.focus = opts => (knapp.getClientRects().length ? egen(opts) : $('more-toggle').focus(opts));
  // Menyn stängs av sitt eget tryck-utanför före klicket: kom ihåg om den var öppen, så att ett andra tryck stänger den
  let varOppen = false;
  knapp.addEventListener('pointerdown', () => { varOppen = focusMenu.opener === knapp && !focusMenu.menu.hidden; }, true);
  knapp.addEventListener('click', e => {
    const stang = e.detail ? varOppen : focusMenu.opener === knapp && !focusMenu.menu.hidden;
    varOppen = false;
    if (stang) focusMenu.close(); else focusMenu.openPlaces(knapp);
  });
}
