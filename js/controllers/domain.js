// Domänvakten (#3779, del 3 av #1516 och av #397; beslut docs/beslut/2026-12-19-jordens-lage-avstangningar-3779.md): när tillståndets
// tidsdomän är jordens (store.setDomain('geologic'), #3777) stänger den av det som hör till människans år.
//
// Fem delar, en ändring i taget så att människans läge aldrig rörs:
//   1. body[data-domain] säger domänen. css/style.css gömmer ytor som visar människoår (årtalet, Samtidigt-listan, faktarutan,
//      Visste du?, Dagens citat, teckenförklaringarna) bara när den är "geologic".
//   2. Knappar med attributet data-human-only blir grå (klassen domain-off, aria-disabled, förklaringen som title) och gör inget vid
//      tryck: en rad med "Gäller inte jordens historia" visas i stället, samma text som i Lager (layers.domainOff). De kan alltså inte
//      nås med mus, finger eller tangentbord.
//   3. Lagren som inte gäller i domänen slås av (registry.apply läser state.domain) och bilden ritas om.
//   4. Ytor som hör till människans år stängs när domänen byts (meny, sidopanel, dialoger, popovers, faktarutan, jakten).
//   5. Lägena (Fokus, Tur, Lektion, Jakt, Intervall, Jämför) kan inte börja: store.canEnter ger false i jordens läge (js/state.js).
// Den som byter domän är store.setDomain, och bara adressen (controllers/address.js) och förhandsvisningen (js/geologic-preview.js)
// gör det medan GEOLOGIC_ENABLED är av. Utan jordens läge händer ingenting här utöver att attributen sätts om.
import { ui } from '../i18n.js';
import { clearAnyStatus } from '../ui/status.js';

export function createDomain(app) {
  const { state, store } = app;
  const isGeologic = () => state.domain === 'geologic';

  /** Knapparna som bara gäller människans läge: grå med förklaring i jordens läge, som förut annars. */
  function markButtons(on) {
    for (const el of document.querySelectorAll('[data-human-only]')) {
      el.classList.toggle('domain-off', on);
      if (on) {
        el.setAttribute('aria-disabled', 'true');
        if (!('titleWas' in el.dataset)) el.dataset.titleWas = el.getAttribute('title') ?? '';
        el.title = ui('layers.domainOff');
      } else {
        el.removeAttribute('aria-disabled');
        if ('titleWas' in el.dataset) {
          if (el.dataset.titleWas) el.title = el.dataset.titleWas; else el.removeAttribute('title');
          delete el.dataset.titleWas;
        }
      }
    }
  }

  /** Stänger det som hör till människans år: det blir kvar öppet annars när domänen byts under det. */
  function closeHumanSurfaces() {
    app.timeline?.pause();
    app.hunt?.end?.(false);
    clearAnyStatus(); // uppläsningar av människoår som står kvar i skärmläsarens statusrad
    const { surfaces } = app;
    surfaces?.closeAll({ narrow: false });
    for (const group of ['sidopanel', 'popover', 'dialog', 'uppdrag', 'kort']) surfaces?.closeGroup(group);
    app.select?.(null); // faktarutan
  }

  function sync() {
    const on = isGeologic();
    document.body.dataset.domain = state.domain;
    markButtons(on);
    if (on) closeHumanSurfaces();
    app.applyLayers?.(); // lagren som inte gäller i domänen är av (registry.apply), och på igen när domänen är människans
    app.refresh?.();
  }

  // Ett tryck på en avstängd knapp gör inget annat än att säga varför. Lyssnaren ligger i fångstfasen på dokumentet och går före
  // knappens egna lyssnare; Enter och mellanslag på en knapp ger också ett klick och stoppas här.
  document.addEventListener('click', e => {
    if (!isGeologic()) return;
    const el = e.target.closest?.('[data-human-only]');
    if (!el) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    app.linkNotice?.showText(ui('layers.domainOff'));
  }, true);

  // Escape lämnar jordens läge (#5346, ordningen kort, Följ, läge): först stängs det som ligger ovanpå (menyer och dialoger tar
  // tangenten i fångstfasen, rutorna stoppar den själva), och en pågående tur avslutas av sig själv (js/ui/jordens-tur.js). Samma
  // knapp som lägesväxlaren, så att adressen får sin post i historiken. Fokus går till Meny, där man gick in i läget.
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || !isGeologic()) return;
    if (app.surfaces?.anyOpen() || document.querySelector('dialog[open], .geo-tour:not([hidden])')) return;
    const human = document.querySelector('#mode-switch [data-domain="human"]');
    if (!human) return;
    e.preventDefault();
    human.click();
    ['more-toggle', 'btn-earth-history'].map(id => document.getElementById(id)).find(el => el?.getClientRects().length)?.focus({ preventScroll: true });
  });

  store.subscribe(({ type }) => {
    if (type === 'domain') sync();
    else if (type === 'ma') app.registry.updateOne('grundkarta', state); // jordens tid flyttas: bara grundkartan kan ändras (#51)
  });
  document.body.dataset.domain = state.domain;
  return { sync };
}
