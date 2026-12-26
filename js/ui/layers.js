// Lagerväljaren: en meny där man slår av och på lager (händelser, fun facts, riken, religioner, dagens gränser m.m.).
// Raderna, deras grupper och startläget kommer från lagerregistret (layers/registry.js, #338, #357).
// Överst står de förinställda vyerna ur data/vyer.json (#357): en vy slår på sina lager och av de andra.
import { t, tagViewNote, formatYear, pluralUi } from '../model.js';
import { coverageYear, countMissing } from '../layer-coverage.js';
import { ui } from '../i18n.js';
import { fitAboveTimebar, fitAboveTourExit } from './timebar-room.js';

async function getJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Kunde inte läsa ${path} (${res.status})`);
  return res.json();
}

/**
 * Grupperna och vyerna i Lager (data/vyer.json, #357), med namnen på sidans språk. Saknas filen blir det
 * null, och Lager visas som en lista utan grupper och vyer.
 */
export async function loadViews() {
  try {
    const doc = await getJSON('data/vyer.json');
    return {
      title: t(doc.title), custom: t(doc.custom), customize: t(doc.customize),
      panel: Object.fromEntries(Object.entries(doc.panel ?? {}).map(([id, text]) => [id, t(text)])),
      poster: Object.fromEntries(Object.entries(doc.poster ?? {}).map(([id, text]) => [id, t(text)])),
      jump: Object.fromEntries(Object.entries(doc.jump ?? {}).map(([id, text]) => [id, t(text)])),
      funfacts: Object.fromEntries(Object.entries(doc.funfacts ?? {}).map(([id, text]) => [id, t(text)])),
      focus: {
        groupByAge: t(doc.focus?.groupByAge), showAll: t(doc.focus?.showAll), showNearest: t(doc.focus?.showNearest),
        timeAges: Object.fromEntries(Object.entries(doc.focus?.timeAges ?? {}).map(([id, text]) => [id, t(text)])),
      },
      empireLegend: Object.fromEntries(Object.entries(doc.empireLegend ?? {}).map(([id, text]) => [id, t(text)])),
      uncertainty: Object.fromEntries(Object.entries(doc.uncertainty ?? {}).map(([id, text]) => [id, t(text)])),
      sourceVersion: Object.fromEntries(Object.entries(doc.sourceVersion ?? {}).map(([id, text]) => [id, t(text)])),
      // Sammanfattningen i Om källorna (#517) är nästlad; sources.js översätter fälten själv
      sourcesSummary: doc.sourcesSummary ?? null,
      // Taggarnas texter (#555): { framsteg: { label, markLabel, about, empty, none } }
      tags: Object.fromEntries(Object.entries(doc.tags ?? {}).map(([id, texts]) =>
        [id, Object.fromEntries(Object.entries(texts).map(([k, text]) => [k, t(text)]))])),
      layerActions: Object.fromEntries(Object.entries(doc.layerActions ?? {}).map(([id, text]) => [id, t(text)])),
      groups: doc.groups.map(g => ({ ...g, name: t(g.name) })),
      views: doc.views.map(v => ({ ...v, name: t(v.name), description: v.description ? t(v.description) : '' })),
      defaultView: doc.defaultView,
      // Startvyn (#2559): lagren för en delad länk utan lager, och året för ett nytt besök
      linkView: doc.linkView ?? doc.defaultView,
      startYear: Number.isInteger(doc.startYear) ? doc.startYear : null,
    };
  } catch (err) {
    console.warn('Lagrens grupper och vyer kunde inte laddas', err);
    return null;
  }
}

export class LayerMenu {
  /**
   * views (valfritt, #357): { title, custom, views: [{ id, name, layers, tag }], controlled: [lager-id] }.
   * controlled är lagren som vyerna styr; de andra raderna (till exempel "Behåll mina lager") rörs inte.
   * En vy med tag (#555) visar bara händelser med den taggen; tagCount(tag) ger hur många händelser som har den,
   * så att vyn kan säga att den är tom.
   * settings (#1574): kortet Inställningar i Mer med rutorna data-calm och data-pause; utan det läses de ur menyn.
   */
  constructor({ button, menu, settings = menu, views = null }) {
    Object.assign(this, { button, menu, settings });
    this.onChange = () => {};
    this.onTag = () => {};
    this.onCategorySymbols = () => {}; // genvägen "Vad betyder kategorisymbolerna?" under Kategorier (#4362): anropas med knappen som fokus ska tillbaka till
    this.onChoose = () => {}; // besökaren valde en vy (id), eller återställde startvyn (null) (#2559)
    this.onViewChange = () => {}; // vyn som stämmer med valen bytte (id, eller null för Anpassad)
    this.on = {};
    this.tag = null; // taggen som vyn visar (#555), eller null
    for (const input of menu.querySelectorAll('input[data-layer]')) {
      this.on[input.dataset.layer] = input.checked;
      input.addEventListener('change', () => {
        this.on[input.dataset.layer] = input.checked;
        if (input.dataset.layer === 'events') this.setTag(null); // bara Händelser-lagret lämnar urvalet; andra lager rör det inte (#1580)
        this.syncView();
        this.onChange(input.dataset.layer, input.checked);
      });
    }
    this.initial = { ...this.on }; // lagren som menyn börjar med, före startförvalet: Återställ vyn (#3501) ställer tillbaka Mina lager hit
    this.buildViews(views);
    // Vad uppspelningen ska pausa vid (#114). Valen sparas till nästa besök.
    this.pause = {};
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('hg-pause') || '{}'); } catch { /* utan lagring */ }
    for (const input of settings.querySelectorAll('input[data-pause]')) {
      if (input.dataset.pause in saved) input.checked = saved[input.dataset.pause];
      this.pause[input.dataset.pause] = input.checked;
      input.addEventListener('change', () => {
        this.pause[input.dataset.pause] = input.checked;
        try { localStorage.setItem('hg-pause', JSON.stringify(this.pause)); } catch { /* utan lagring */ }
      });
    }
    // Lugn rörelse (#246): följer webbläsarens prefers-reduced-motion tills man själv väljer. Valet sparas.
    this.onCalm = () => {};
    const calmInput = settings.querySelector('input[data-calm]');
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { const s = localStorage.getItem('hg-calm'); if (s !== null) this.calm = s === '1'; } catch { /* utan lagring */ }
    const applyCalm = () => { document.documentElement.classList.toggle('calm', this.calm); this.onCalm(this.calm); };
    if (calmInput) {
      calmInput.checked = this.calm;
      calmInput.addEventListener('change', () => {
        this.calm = calmInput.checked;
        try { localStorage.setItem('hg-calm', this.calm ? '1' : '0'); } catch { /* utan lagring */ }
        applyCalm();
      });
    }
    document.documentElement.classList.toggle('calm', this.calm);
    this.onOpen = () => {};
    button.addEventListener('click', () => (menu.hidden ? this.open() : this.close()));
    document.addEventListener('pointerdown', e => {
      if (!menu.hidden && !menu.contains(e.target) && !button.contains(e.target)) this.close();
    });
    // Escape stänger menyn centralt (stängregistret i js/main.js, #3495), före lägena Platt vy, Fokus och regionvyn
  }

  /**
   * Raden under ett påslaget lager som saknar data i året (#1960): "Ingen data för året · data från 2501 f.Kr." (-2500 astronomiskt; ett ungefärligt årtal är avrundat till 500 år, och årtalet har hårda mellanrum).
   * gaps = registry.coverage(state), en Map från lagrets id till { side, limit, approx }. Raden är vanlig text i menyn och hör till
   * lagrets ruta via aria-describedby (den ligger utanför etiketten, så att den inte blir en del av rutans namn). Texten sätts bara
   * om när den ändras och raden är ingen live-region, så att skärmläsaren inte läser upp den varje gång året ändras.
   * unsupported = registry.unsupported(state) (#3484): lager som är valda men av för att jämförelsen av två tider är på och inte stöder
   * dem; raden säger det i stället. De räknas inte som saknad data i gruppernas räknare.
   */
  setCoverage(gaps, unsupported = new Set(), notInDomain = new Set()) {
    this.coverageLines ??= new Map();
    this.coverageGaps = gaps; // gruppernas räknare (syncGroups) räknar ur samma svar som raderna
    for (const input of this.menu.querySelectorAll('input[data-layer]')) {
      const id = input.dataset.layer, gap = gaps.get(id), off = unsupported.has(id); // off: lagret stöds inte i jämförelsen av två tider (#3484)
      const away = notInDomain.has(id); // away: lagret gäller inte i tidsdomänen (jordens historia, #3779); reglaget är grått med en förklaring
      if (input.disabled !== away) input.disabled = away;
      input.closest('label')?.classList.toggle('layer-away', away);
      let line = this.coverageLines.get(id);
      if (!line) {
        if (!gap && !off && !away) continue;
        line = document.createElement('div');
        line.className = 'layer-coverage'; line.id = `layer-coverage-${id}`; line.hidden = true;
        input.closest('label').after(line);
        this.coverageLines.set(id, line);
      }
      const text = away ? ui('layers.domainOff') : off ? ui('layers.compareOff') : gap ? ui(`layers.coverage${gap.side === 'before' ? 'Before' : 'After'}${gap.approx ? 'Approx' : ''}`, { year: coverageYear(gap.limit, formatYear) }) : '';
      if (line.textContent !== text) line.textContent = text;
      line.hidden = !gap && !off && !away;
      if (gap || off || away) input.setAttribute('aria-describedby', line.id); else input.removeAttribute('aria-describedby');
    }
    this.syncGroups();
  }

  /** Lagren som förvalen inte styr (Mina lager) som när sidan öppnades (Återställ vyn, #3501); onChange anropas för varje lager som ändras. */
  restoreUncontrolled() {
    const controlled = new Set(this.views?.controlled ?? []);
    for (const [name, on] of Object.entries(this.initial)) {
      if (controlled.has(name) || !!this.on[name] === on) continue;
      this.set(name, on);
      this.onChange(name, on);
    }
  }

  /** Sätter ett lager av eller på utifrån, till exempel "keep" från teckenförklaringen (#235). */
  set(name, on) {
    const input = this.menu.querySelector(`input[data-layer="${name}"]`);
    if (input) input.checked = on;
    this.on[name] = on;
    if (name === 'events' && this.views?.controlled.includes(name)) this.setTag(null);
    this.syncView();
  }

  /** Taggen som händelserna filtreras på (#555), eller null. onTag anropas när den ändras. */
  setTag(tag) {
    tag ??= null;
    if (this.tag === tag) return;
    this.tag = tag;
    this.syncView();
    this.onTag(tag);
  }

  /**
   * De förinställda vyerna överst i menyn (#357, #380): en knapp per vy, och märket "Anpassad" när valen
   * inte stämmer med någon vy. Alla enskilda val ligger på nivå två bakom "Anpassa själv".
   * Knapparna nås med Tab och väljs med Enter eller mellanslag.
   */
  buildViews(views) {
    this.views = views?.views?.length ? views : null;
    if (!this.views) return;
    const box = document.createElement('div');
    box.className = 'layer-views';
    box.setAttribute('role', 'group');
    const head = document.createElement('div');
    head.className = 'layer-heading first'; head.id = 'layer-views-title'; head.textContent = views.title;
    box.setAttribute('aria-labelledby', head.id);
    const row = document.createElement('div');
    row.className = 'view-chips';
    this.viewBtns = views.views.map(v => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'view-chip'; btn.dataset.view = v.id;
      // Ett förval är ett kort med namnet och en mening om vad det visar på kartan (#1574). Det tillgängliga namnet är bara namnet;
      // meningen läses som beskrivning.
      const label = document.createElement('span'); label.className = 'view-chip-name'; label.textContent = v.name;
      btn.append(label);
      if (v.description) {
        const desc = document.createElement('span'); desc.className = 'view-chip-desc'; desc.id = `view-desc-${v.id}`; desc.textContent = v.description;
        btn.append(desc);
        btn.setAttribute('aria-describedby', desc.id);
      }
      btn.setAttribute('aria-label', v.name);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => { this.applyView(v.id); this.onChoose(v.id); });
      row.append(btn);
      return btn;
    });
    // Anpassad är inget man väljer, bara ett besked om att lagren har valts för hand
    this.customChip = document.createElement('span');
    this.customChip.className = 'view-chip view-custom';
    this.customChip.textContent = views.custom;
    row.append(this.customChip);
    this.customBtn = document.createElement('button');
    this.customBtn.type = 'button'; this.customBtn.className = 'layer-customize';
    this.customBtn.id = 'layer-customize'; this.customBtn.setAttribute('aria-controls', 'layer-custom');
    this.customBtn.append(document.createTextNode(views.customize));
    const chev = document.createElement('span');
    chev.className = 'layer-customize-chev'; chev.setAttribute('aria-hidden', 'true');
    this.customBtn.append(chev);
    this.customBox = document.createElement('div');
    this.customBox.className = 'layer-custom'; this.customBox.id = 'layer-custom';
    while (this.menu.firstChild) this.customBox.append(this.menu.firstChild);
    this.addLayerActions(views);
    this.collapseGroups();
    this.collapseCategories();
    let customOpen = false;
    try { customOpen = sessionStorage.getItem('hg-layer-customize') === '1'; } catch { /* utan lagring */ }
    this.customBtn.addEventListener('click', () => this.setCustomOpen(this.customBox.hidden));
    // Besked när en vy med tagg inte har några händelser ännu (#555)
    this.viewStatus = document.createElement('p');
    this.viewStatus.className = 'layer-view-status';
    this.viewStatus.setAttribute('role', 'status');
    this.viewStatus.hidden = true;
    box.append(head, row, this.viewStatus, this.customBtn);
    this.menu.append(box, this.customBox);
    // Vad betyder symbolerna? (#3416): ligger i index.html bland raderna och flyttas ut ur Anpassa själv, så att den syns utan det valet
    const symbols = this.customBox.querySelector('.layer-symbols');
    if (symbols) this.menu.append(symbols);
    // Stängknappen i mobil (#1309): först i menyn. Den ligger här och inte i index.html, eftersom raderna i menyn flyttas in i "Anpassa själv".
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'menu-x'; close.textContent = '×'; close.setAttribute('aria-label', ui('common.close'));
    // Rubriken Lager (#4210): panelmallen har en rubrik i varje panel; texten är den som står på knappen
    const title = document.createElement('h2');
    title.className = 'panel-title'; title.id = 'layer-menu-title'; title.textContent = ui('top.layers');
    this.menu.prepend(close, title);
    this.setCustomOpen(customOpen, false);
    this.syncView();
  }

  /**
   * Grupperna i Fler val (#1574) är hopfällda avsnitt med antalet påslagna lager på raden ("Makt, tro och gränser · 1 av 4 på").
   * Gruppens rubrik (som aria-labelledby pekar på) står kvar dold; gruppen med bara "Behåll mina lager" (data-group="settings") har en enda rad och lämnas öppen.
   */
  collapseGroups() {
    this.sects = [];
    for (const box of this.customBox.querySelectorAll('.layer-group:not([data-group="settings"])')) {
      const head = box.querySelector(':scope > .layer-heading');
      if (!head) continue;
      const details = document.createElement('details');
      details.className = 'layer-sect';
      const summary = document.createElement('summary');
      const title = document.createElement('span'); title.className = 'layer-sect-title'; title.textContent = head.textContent;
      const count = document.createElement('span'); count.className = 'layer-sect-count';
      summary.append(title, count);
      head.hidden = true;
      details.append(summary, ...[...box.children].filter(c => c !== head));
      box.append(details);
      this.sects.push({ box, count });
    }
  }

  /**
   * Kategorierna är en egen hopfälld grupp i Fler val (#1574) med antalet valda på raden ("14 av 14 på").
   * Knapparna sätts av panelen (js/ui/panel.js) och följer aria-pressed, som också ändras från Samtidigt-panelen; raden följer med.
   */
  collapseCategories() {
    const head = this.customBox.querySelector(':scope > .layer-heading[data-i18n="layers.categories"]');
    const filters = this.customBox.querySelector('#filters');
    if (!head || !filters) return;
    const details = document.createElement('details');
    details.className = 'layer-sect layer-cats';
    const summary = document.createElement('summary');
    const title = document.createElement('span'); title.className = 'layer-sect-title'; title.textContent = head.textContent;
    const count = document.createElement('span'); count.className = 'layer-sect-count';
    summary.append(title, count);
    head.hidden = true;
    filters.before(details);
    // Genvägen till teckenförklaringen i Hjälp (#4362): main.js öppnar Hjälp på avsnittet Kategorierna (onCategorySymbols)
    const legend = document.createElement('button');
    legend.type = 'button'; legend.className = 'link-btn layer-cat-legend'; legend.setAttribute('aria-controls', 'help');
    legend.textContent = ui('layers.catLegend');
    legend.addEventListener('click', () => this.onCategorySymbols(this.button));
    details.append(summary, filters, legend);
    const sync = () => {
      const pills = [...filters.querySelectorAll('[data-cat]')];
      count.textContent = pills.length ? ui('layers.groupCount', { on: pills.filter(b => b.getAttribute('aria-pressed') === 'true').length, total: pills.length }) : '';
    };
    new MutationObserver(sync).observe(filters, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] });
    sync();
  }

  /** Antalet påslagna lager i varje grupp på gruppens rad, och hur många av dem som saknar data i året (#1960). */
  syncGroups() {
    for (const { box, count } of this.sects ?? []) {
      const inputs = [...box.querySelectorAll('input[data-layer]')];
      // Påslagna lager i gruppen som har en rad om data som saknas (#1960): samma underlag som raderna (setCoverage), inte en egen räkning
      const checked = new Set(inputs.filter(i => i.checked).map(i => i.dataset.layer));
      const missing = countMissing(inputs.map(i => i.dataset.layer), id => checked.has(id), this.coverageGaps);
      const text = ui('layers.groupCount', { on: checked.size, total: inputs.length })
        + (missing ? ` · ${pluralUi('layers.groupMissing', missing)}` : '');
      if (count.textContent !== text) count.textContent = text; // sätts bara om när den ändras
    }
  }

  /** Snabbvalen stänger alla kontrollerade lager eller återgår till Standard. */
  addLayerActions(views) {
    const labels = views.layerActions;
    if (!labels) return;
    const actions = document.createElement('div');
    actions.className = 'layer-actions';
    const disable = document.createElement('button');
    disable.type = 'button';
    disable.className = 'layer-action';
    disable.textContent = labels.disableAll;
    disable.setAttribute('aria-label', labels.disableAllLabel);
    disable.addEventListener('click', () => this.applyView('bara-kartan'));
    const restore = document.createElement('button');
    restore.type = 'button';
    restore.className = 'layer-action';
    restore.textContent = labels.restore;
    restore.setAttribute('aria-label', labels.restoreLabel);
    restore.addEventListener('click', () => { this.applyView(this.views.defaultView ?? 'standard', true); this.onChoose(null); }); // startvyn, inte förvalet Standard (#1579)
    this.actionStatus = document.createElement('p');
    this.actionStatus.className = 'layer-action-status';
    this.actionStatus.setAttribute('role', 'status');
    this.actionStatus.setAttribute('aria-live', 'polite');
    actions.append(disable, restore, this.actionStatus);
    this.customBox.prepend(actions);
  }

  /** Visar eller döljer de enskilda lagren och minns nivån under den här flikens besök (#380). */
  setCustomOpen(open, save = true) {
    if (!this.customBox) return;
    this.customBox.hidden = !open;
    this.customBtn.setAttribute('aria-expanded', String(open));
    if (save) {
      try { sessionStorage.setItem('hg-layer-customize', open ? '1' : '0'); } catch { /* utan lagring */ }
    }
  }

  /** Vyn som stämmer med valen just nu, eller null (Anpassad). */
  currentView() {
    if (!this.views) return null;
    const ids = this.views.controlled;
    return this.views.views.find(v => (v.tag ?? null) === this.tag && ids.every(id => !!this.on[id] === v.layers.includes(id)))?.id ?? null;
  }

  /** Slår på vyns lager och av de andra som vyerna styr; onChange anropas för varje lager som ändras. */
  applyView(id, restored = false) {
    const view = this.views?.views.find(v => v.id === id);
    if (!view) return;
    const changed = [];
    for (const name of this.views.controlled) {
      const on = view.layers.includes(name);
      if (!!this.on[name] === on) continue;
      const input = this.menu.querySelector(`input[data-layer="${name}"]`);
      if (input) input.checked = on;
      this.on[name] = on;
      changed.push([name, on]);
    }
    const tagChanged = (view.tag ?? null) !== this.tag;
    this.tag = view.tag ?? null;
    this.syncView();
    if (restored && this.actionStatus) this.actionStatus.textContent = this.views.layerActions.standardRestored;
    if (tagChanged) this.onTag(this.tag);
    for (const [name, on] of changed) this.onChange(name, on);
    // Bara kartan och Stäng av alla stänger också Rymdobjekt i rörelse (#5051, F-10): raden hör till Lager men styrs inte av vyerna,
    // så "Alla lager är avstängda" stämde inte medan prickarna gick runt klotet. Samma val som att klicka rutan (sparas till nästa besök).
    if (id === 'bara-kartan') {
      const rymd = document.getElementById('rymd-val');
      if (rymd?.checked) { rymd.checked = false; rymd.dispatchEvent(new Event('change')); }
    }
  }

  /** Markerar vyn som stämmer, eller visar Anpassad. */
  syncView() {
    if (!this.views) return;
    this.syncGroups();
    const cur = this.currentView();
    for (const btn of this.viewBtns) btn.setAttribute('aria-pressed', String(btn.dataset.view === cur));
    this.customChip.hidden = cur !== null;
    this.menu.dataset.view = cur ?? 'custom';
    if (cur !== this.lastView) { this.lastView = cur; this.onViewChange(cur); }
    // Raden under vyvalet (#555, #1379): tomt läge om ingen händelse har taggen, annars en förklaring av urvalet
    // (vyn Framsteg visar bara det källan själv kallar framsteg) med antalet räknat ur datan. Samma text sätts inte om,
    // så att statusraden inte läses upp igen när valen ändras utan att vyn byts.
    const tagged = this.tag ? this.views.tagCount?.(this.tag) ?? 0 : 0;
    const note = this.tag ? (tagged > 0 ? tagViewNote(this.tag, tagged) : this.views.tags?.[this.tag]?.empty) : '';
    if (this.viewStatus.textContent !== (note || '')) this.viewStatus.textContent = note || '';
    this.viewStatus.hidden = !note;
    if (this.actionStatus) {
      this.actionStatus.textContent = cur === 'bara-kartan' ? this.views.layerActions.allOff : '';
    }
  }

  /**
   * Undermeny med en rad per religion, byggd från datan. Raden visar religionens
   * färg, så att undermenyn också fungerar som förklaring. onToggle(id, på).
   * Rader med info (religioner med faktaruta, #90) får en knapp som anropar onInfo(id).
   */
  sublist(container, items, onToggle, onInfo = () => {}) {
    for (const it of items) {
      const label = document.createElement('label');
      label.className = 'layer-row layer-subrow';
      label.dataset.religion = it.id; // pekar man på raden lyser religionens områden upp (#271)
      const input = document.createElement('input');
      input.type = 'checkbox'; input.checked = true;
      input.addEventListener('change', () => onToggle(it.id, input.checked));
      const sw = document.createElement('span');
      sw.className = 'swatch'; sw.style.background = it.color;
      label.append(input, sw);
      // Religionens symbol bredvid färgen (#271)
      if (it.symbol) {
        const img = document.createElement('img');
        img.className = 'rel-sym'; img.src = it.symbol; img.alt = ''; img.width = img.height = 16;
        label.append(img);
      }
      label.append(document.createTextNode(it.name));
      if (it.info) {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'info-btn';
        btn.textContent = ui('focus.facts');
        btn.setAttribute('aria-label', ui('layer.factsAbout', { name: it.name }));
        btn.addEventListener('click', ev => { ev.preventDefault(); this.close(); onInfo(it.id); });
        label.append(btn);
      }
      container.append(label);
    }
  }

  open() {
    // Menyn läggs under knappen, som kan hamna på olika rader i smal skärm
    const r = (this.button.closest('.top-actions') ?? this.button).getBoundingClientRect();
    this.menu.style.top = `${r.bottom + 8}px`;
    this.menu.style.maxHeight = `calc(100dvh - ${r.bottom + 24}px)`; // lång meny rullar i stället
    this.menu.hidden = false;
    fitAboveTimebar(this.menu); // slutar ovanför tidsreglaget (#3418)
    fitAboveTourExit(this.menu); // och under en tur i smal skärm ovanför turkortets Lämna turen (#3522)
    this.button.setAttribute('aria-expanded', 'true');
    this.onOpen();
    // Fokus in i menyn (#246): första synliga kontrollen. Kryssknappen är dold på dator och kan inte få fokus (#1578)
    [...this.menu.querySelectorAll('input,button')].find(el => el.getClientRects().length > 0)?.focus({ preventScroll: true });
  }
  close() {
    const had = this.menu.contains(document.activeElement);
    this.menu.hidden = true;
    if (had) this.button.focus(); // tillbaka till knappen (#246)
    this.button.setAttribute('aria-expanded', 'false');
  }
}
