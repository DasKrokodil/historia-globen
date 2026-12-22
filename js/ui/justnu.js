// "Just nu"-raden (#3466, del av #3460, etapp 2): ersätter underrubriken under årtalet ("Följer Himlen · visar 83 år före och efter") medan man följer
// något (Fokus: tema, plats, krig, rike, religion eller resa). Raden visar märken för det som styr kartan just nu och en knapp som återställer allt.
// Innehållet räknas i js/just-nu-rules.js (rena funktioner, prövade i tests/just-nu-rules.test.mjs); här ritas raden och knapparna kopplas till
// de kontroller som redan finns. Raden äger inget tillstånd och har ingen egen åtgärd: varje × anropar det som kontrollen redan gör
// (docs/beslut/2026-12-12-just-nu-rad.md). Börja om från början finns bara i Meny sedan #4363 (T-15); knappen i raden är borttagen.
//   × på det man följer      samma som knappen Tillbaka till hela tiden i fokusraden (#focus-exit)
//   × på förvalet i Lager    samma som Återställ i Lager: startförvalet (data/vyer.json, defaultView)
//   × på kategorierna        samma som Visa alla kategorier i Samtidigt (Panel.setFilters)
// Utan fokus syns underrubriken (#year-segment) som förut och raden är dold. Medan raden syns är underrubriken dold (hidden), men texten sätts
// som vanligt i js/controllers/render.js, så att allt som läser den fortfarande får samma text.
import { ui } from '../i18n.js';
import { groupDigits, pluralUi, formatYear } from '../model.js';
import { say } from './status.js';
import { justNuModel, removedMessage } from '../just-nu-rules.js';

const TEXT = { ui, plural: pluralUi, group: groupDigits };

export function createJustNu(app) {
  const { $, state } = app;
  const root = $('just-nu'), list = $('just-nu-list'), segment = $('year-segment');
  let shownKey = null;

  /** Vyn i Lager som stämmer med valen, eller null när Lager saknar vyer. */
  function currentView() {
    const views = app.layers?.views;
    if (!views) return null;
    const id = app.layers.currentView();
    const found = views.views.find(v => v.id === id);
    return { id, name: found ? found.name : ui('justnu.viewCustom'), isDefault: id !== null && id === (views.defaultView ?? 'standard') };
  }

  // Det ×:en gör. Varje åtgärd är den befintliga kontrollens egen väg (se rubriken), inte en ny.
  const actions = {
    focus: () => $('focus-exit').click(),
    view: () => {
      const { layers } = app;
      layers.applyView(layers.views.defaultView ?? 'standard', true);
      layers.onChoose(null);
    },
    categories: () => app.panel.setFilters(app.panel.allCategories),
  };

  /** Kör en åtgärd och lämnar fokus på en knapp som finns kvar, så att tangentbordet inte hamnar överst på sidan när märket försvinner. */
  function run(fn, message = null) {
    const buttons = [...root.querySelectorAll('button')];
    const index = buttons.indexOf(document.activeElement);
    fn();
    if (message) say(message, 'justnu', { immediate: true });
    if (index < 0 || root.contains(document.activeElement)) return;
    if (document.activeElement && document.activeElement !== document.body) return; // åtgärden satte själv fokus (till exempel på Sök och följ)
    const left = [...root.querySelectorAll('button')];
    (root.hidden || !left.length ? $('year-jump') : left[Math.min(index, left.length - 1)]).focus({ preventScroll: true });
  }

  function chipElement(chip) {
    const li = document.createElement('li');
    li.className = 'just-nu-chip';
    li.dataset.chip = chip.id;
    if (!chip.remove) li.classList.add('is-plain');
    if (chip.title) li.title = chip.title;
    const label = document.createElement('span');
    label.className = 'just-nu-text';
    if (chip.srPrefix) {
      const prefix = document.createElement('span');
      prefix.className = 'sr-only'; prefix.textContent = chip.srPrefix;
      label.append(prefix);
    }
    // Märket för ett tema öppnar temakortet (#3648), som knappen Om temat i fokusraden; övriga märken är text
    if (chip.id === 'focus' && state.focus?.type === 'theme') {
      const open = document.createElement('button');
      open.type = 'button'; open.className = 'just-nu-open'; open.textContent = chip.text;
      open.setAttribute('aria-label', ui('justnu.openTheme', { name: state.focus.short }));
      open.addEventListener('click', () => app.showFocusFacts?.());
      label.append(open);
    } else label.append(document.createTextNode(chip.text));
    li.append(label);
    // Förklaringen på märken utan egen kontroll läses av skärmläsare som vanlig text efter märket (title på ett element utan fokus läses inte)
    if (chip.title && !chip.remove) {
      const note = document.createElement('span');
      note.className = 'sr-only'; note.textContent = `. ${chip.title}`;
      li.append(note);
    }
    if (chip.remove) {
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'just-nu-x';
      x.setAttribute('aria-label', chip.remove.label); x.title = chip.remove.label;
      x.dataset.action = chip.remove.action;
      const mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true'); mark.textContent = '×';
      x.append(mark);
      x.addEventListener('click', () => run(actions[chip.remove.action], removedMessage(chip, TEXT)));
      li.append(x);
    }
    return li;
  }

  /**
   * Ritar om raden efter varje omritning (render.js). input: { fine, window, at, placeMapYear }: tidsfönstret (n år eller, för korta krig, dagar åt
   * vardera hållet) runt året eller datumet at, eller året som platsens karta visar händelser till. Raden byggs bara om när märkena ändras, så att
   * tangentbordsfokus på en knapp inte förloras vid varje bildruta under uppspelning. Året i tidsfönstret ("±360 år runt 1325") byts på plats, utan ombyggnad (#4363, T-15).
   */
  function update({ fine, window, at, placeMapYear }) {
    const focus = state.focus;
    const model = focus && justNuModel({
      focus: { type: focus.type, name: focus.short },
      view: currentView(),
      window: placeMapYear != null ? { placeMapYear: formatYear(placeMapYear) } : { fine, n: Math.round(fine ? window * 365.25 : window), at },
      categories: { on: app.panel.filters.size, total: app.panel.allCategories.size },
    }, TEXT);
    root.hidden = !model;
    segment.hidden = !!model;
    // Vad som följs (plats, tema …): i platsens karta på telefon döljs raden för en plats (css/style.css, beslut 2026-12-13, #3563)
    if (focus) root.dataset.focus = focus.type; else delete root.dataset.focus;
    if (!model) { shownKey = null; return; }
    // Tidsfönstrets text ändras med året under uppspelning: den byts på plats, och raden byggs om bara när något annat har ändrats
    const windowChip = model.chips.find(chip => chip.id === 'window');
    const key = JSON.stringify({ chips: model.chips.map(chip => chip === windowChip ? { ...chip, text: '' } : chip) });
    if (key !== shownKey) {
      shownKey = key;
      list.replaceChildren(...model.chips.map(chipElement));
      return;
    }
    const shown = windowChip && list.querySelector('[data-chip="window"] .just-nu-text');
    if (shown && shown.textContent !== windowChip.text) shown.textContent = windowChip.text;
  }

  return { update };
}
