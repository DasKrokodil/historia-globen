// "Just nu"-raden (#3466, del av #3460, etapp 2): vad raden under årtalet säger medan man följer något. Rena funktioner utan DOM, så att
// innehållet går att pröva i tests/just-nu-rules.test.mjs; js/ui/justnu.js ritar raden och kopplar knapparna.
//
// Raden ersätter underrubriken "Följer Himlen · visar 83 år före och efter" i fokusläget. Den visar det som styr kartan just nu som
// små märken: det man följer, vyn i Lager, tidsfönstret och kategorierna, och en knapp som återställer allt. Märkena som har en
// egen kontroll kan tas bort med ×, och ×:et gör då exakt det som kontrollen redan gör (se `action` nedan). Raden äger inget tillstånd.
//
// Ett märke är { id, text, title, srPrefix, remove }:
//   id        'focus' | 'view' | 'window' | 'categories'
//   text      det som syns i märket
//   title     förklaring som visas vid hovring och läses av skärmläsare (tom när texten säger allt)
//   srPrefix  dold text före märkets text för skärmläsare ("Valt förval i Lager: ")
//   remove    null, eller { action, label }: action är 'focus' (samma som Tillbaka till hela tiden), 'view' (samma som Återställ i Lager)
//             eller 'categories' (samma som Visa alla kategorier i Samtidigt); label är ×-knappens namn ("Ta bort Tema: Himlen (tillbaka till
//             hela tiden)") och innehåller alltid märkets synliga text (WCAG 2.5.3, label in name)
// Märkena som redan står i sitt grundläge saknar ×: startvyn i Lager och alla kategorier har inget att ta bort, och tidsfönstret följer
// det man följer och har ingen egen kontroll (att hitta på en vore nytt tillstånd).

/** Fokustypens ord i märket: ui-nyckeln för varje typ i js/state.js (FOCUS_TYPES). Resor skiljer inte på resa och väg, så de heter Resa. */
export const KIND_KEYS = {
  war: 'justnu.kind.war',
  empire: 'facts.kind.empire',
  religion: 'facts.kind.religion',
  route: 'route.kind.voyage',
  theme: 'theme.label',
  place: 'place.label',
};

/** Fokus som väljer händelser själva (tema, plats): kategorierna gäller inte medan man följer dem (focus.eventIds, js/focus/registry.js). */
export const IGNORES_CATEGORIES = { theme: 'theme.filters', place: 'place.filters' };

/**
 * Märkena och återställningsknappen för det man följer.
 * input:
 *   focus       { type, name } eller null (utan fokus finns ingen rad)
 *   view        { id, name, isDefault } eller null när vyerna saknas (data/vyer.json)
 *   window      { fine, n } (n år eller dagar åt vardera hållet) eller { placeMapYear } när platsens karta visar händelser till ett år
 *   categories  { on, total }
 * text: { ui(key, vars), plural(key, n, vars), group(n) } från sidans språk (tests ger egna).
 * Ger null utan fokus.
 */
export function justNuModel({ focus, view = null, window, categories }, text) {
  if (!focus) return null;
  const chips = [];
  const kindKey = KIND_KEYS[focus.type];
  const focusText = text.ui('justnu.focus', { kind: kindKey ? text.ui(kindKey) : '', name: focus.name });
  chips.push({
    id: 'focus', text: focusText, title: '', srPrefix: '',
    remove: { action: 'focus', label: text.ui('justnu.removeFocus', { what: focusText }) },
  });
  if (view) {
    chips.push({
      id: 'view', text: view.name, title: text.ui('justnu.viewTitle'), srPrefix: text.ui('justnu.viewSr'),
      remove: view.isDefault ? null : { action: 'view', label: text.ui('justnu.removeView', { what: view.name }) },
    });
  }
  chips.push(windowChip(window, text));
  const all = categories.on === categories.total;
  const categoriesText = all ? text.ui('justnu.categoriesAll') : text.ui('justnu.categoriesSome', { on: categories.on, total: categories.total });
  const ignoredKey = IGNORES_CATEGORIES[focus.type];
  chips.push({
    id: 'categories', text: categoriesText, srPrefix: '',
    // Temat och platsen visar alla sina händelser: det säger märket också, i stället för att låta ett kategorival se verksamt ut
    title: ignoredKey ? text.ui(ignoredKey) : '',
    remove: all ? null : { action: 'categories', label: text.ui('justnu.removeCategories', { what: categoriesText }) },
  });
  return { chips, reset: { text: text.ui('restart.button'), title: text.ui('restart.title') } }; // samma knapptext som i Mer (#3501)
}

/** Tidsfönstret i klartext: "Visar 83 år före och efter", med förklaringen som titel och som dold text för skärmläsare. */
function windowChip(window, text) {
  if (window.placeMapYear != null) {
    return { id: 'window', text: text.ui('justnu.windowPlaceMap', { year: window.placeMapYear }), title: text.ui('justnu.windowPlaceMapExplain'), srPrefix: '', remove: null };
  }
  const label = text.plural(window.fine ? 'justnu.windowDays' : 'justnu.windowYears', window.n, { n: text.group(window.n) });
  return { id: 'window', text: label, title: text.ui('justnu.windowExplain'), srPrefix: '', remove: null };
}

/** Skärmläsarens besked när ett märke har tagits bort eller vyn har återställts. */
export function removedMessage(chip, text) {
  return text.ui('justnu.removed', { what: chip.text });
}
