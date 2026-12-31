// "Om källorna": källpolicy och källregistret från data/sources.json.
// Källorna grupperas efter vad de används till (#141). Grupperna räknas fram ur datan:
// vilka händelser, fun facts, riken, religioner, kartlager och bilder som pekar på varje källa.
import { t, settings, loadReligions, loadForSources, spaceKey } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { makeLicenseText } from '../license-text.js';
import { isProva } from '../prova.js';
import { releaseNotes } from '../release-notes.js';
import { imageRows } from '../layers/images.js';
import { FIRST_ROWS, nextLimit, visibleRows, progress, formatCount, totalText } from './sources-batches.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Sökningen bryr sig inte om stora bokstäver eller accenter (å, ä, ö räknas som a, a, o)
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const nf = n => formatCount(n, LANG);
/** Licensrad på valt språk (#5078): fasta fraser översätts, koder och egennamn står kvar. */
const licText = makeLicenseText(key => ui(key), LANG === 'sv');
const short = (s, n = 70) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

const GROUPS = [
  { id: 'events', label: ui('sources.group.events') },
  { id: 'empires', label: ui('sources.group.empires') },
  { id: 'religions', label: ui('sources.group.religions') },
  { id: 'maps', label: ui('sources.group.maps') },
  { id: 'images', label: ui('sources.group.images') },
  { id: 'other', label: ui('sources.group.other') },
];
const LEVELS = [
  { key: 'checked', review: 'source-checked', label: ui('sources.level.checked') },
  { key: 'two', review: 'two-sources', label: ui('sources.level.two') },
  { key: 'draft', review: 'draft', label: ui('sources.level.draft') },
];
const imageKind = key => ({ one: ui(`sources.kind.${key}.names`)[0], many: ui(`sources.kind.${key}.names`)[1], label: ui(`sources.kind.${key}.label`) });
const KINDS = { illustration: imageKind('illustration'), historisk: imageKind('historisk') };
const kindOf = k => KINDS[k] ?? { one: ui('sources.noun.image')[0], many: ui('sources.noun.image')[1], label: ui('sources.image') };
const MAX_USES = 8;   // fler användningar än så fälls ihop

async function loadVersion() {
  const response = await fetch('data/version.json');
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Kunde inte läsa data/version.json (${response.status})`);
  return response.json();
}

/** Räknar fram vilka uppgifter som pekar på varje källa, grupp för grupp. */
function collect({ sources, events, funfacts, polities, empireGroups = [], land, borders, discovery, imageLayers, space, orbits }, religionsDoc) {
  const groups = Object.fromEntries(GROUPS.map(g => [g.id, { ...g, uses: new Map(), items: [] }]));
  const add = (gid, ids, label, review, item = true) => {
    const g = groups[gid];
    if (item) g.items.push({ label, review });
    for (const id of new Set(ids)) {
      if (!g.uses.has(id)) g.uses.set(id, []);
      g.uses.get(id).push({ label, review });
    }
  };
  for (const e of events) add('events', [...(e.sources ?? []), ...(e.story?.sources ?? [])], t(e.title), e.review);
  for (const f of funfacts) add('events', f.sources ?? [], ui('sources.funfact', { text: short(t(f.text)) }), f.review);
  // Rymden (#1527): platsen på månen för en händelse har egna källor och egen status
  for (const x of space?.items ?? []) {
    if (!settings.showDrafts && x.review === 'draft') continue;
    add('events', x.sources ?? [], ui(spaceKey('sources.spacePlace', x.body), { name: t(x.name), title: t(events.find(e => e.id === x.eventId)?.title ?? '') }), x.review);
  }
  // Banor runt jorden (#3742): objektets uppgifter och varje banvärde har egna källor och egen status
  for (const o of orbits?.objects ?? []) {
    if (!settings.showDrafts && o.review === 'draft') continue;
    add('events', [...(o.sources ?? []), ...Object.values(o.orbit ?? {}).map(v => v?.source).filter(Boolean)], ui('sources.orbit', { name: t(o.name) }), o.review);
  }
  for (const p of polities) add('empires', p.sources ?? [], t(p.name), p.review);
  // Faktarutan om riket (#170) och dess nyckelår
  for (const g of empireGroups) {
    // Försvunna länder (#72): årtal, föregångare och efterträdare har egna källor och egen status
    if (g.vanished) add('empires', g.vanished.sources ?? [], ui('sources.successors', { name: t(g.name) }), g.vanished.review);
    // Släktband (#1116): föregångare och efterföljare för ett rike som finns kvar har egna källor och egen status
    if (g.lineage) add('empires', g.lineage.sources ?? [], ui('sources.lineage', { name: t(g.name) }), g.lineage.review);
    // Stat utan känd gräns (#2930): årtalen och huvudstaden har egna källor och egen status
    if (g.capitalPoint) add('empires', g.capitalPoint.sources ?? [], ui('sources.capitalPoint', { name: t(g.name) }), g.capitalPoint.review);
    // Osäker gräns (#73): källan som säger att gränsen var osäker
    if (g.uncertainBorder) add('empires', g.uncertainBorder.sources ?? [], ui('sources.uncertainBorder', { name: t(g.name) }), g.uncertainBorder.review);
    if (!g.facts) continue;
    add('empires', g.facts.sources ?? [], ui('sources.factBox', { name: t(g.name) }), g.facts.review);
    for (const m of g.facts.milestones ?? []) add('empires', m.sources ?? [], `${t(g.name)}: ${t(m.label)}`, g.facts.review);
  }
  if (religionsDoc) {
    const rp = religionsDoc.polities ?? [];
    // Riken med ett kontrollerat religionsbyte (conversion, #2162), till exempel kristnandet, har en egen källa
    for (const p of rp.filter(p => p.conversion?.sources?.length)) {
      add('religions', p.conversion.sources, ui(p.conversion.religion === 'kristendom' ? 'sources.christianisation' : 'sources.conversion', { name: p.name }), 'source-checked');
    }
    // Riken med ett handplockat val av religion (religionOverride, #2140) har källan som säger vilken religion det är
    for (const p of rp.filter(p => p.religionOverride?.sources?.length)) add('religions', p.religionOverride.sources, ui('sources.religionOverride', { name: p.name }), 'source-checked');
    // Källor för hela religionsfilen (se notes i data/religions.json): de räknas inte som egna uppgifter
    const whole = (id, label) => add('religions', [id], label, null, false);
    if (rp.length) whole('cliopatria', ui('sources.religionAreas'));
    if (rp.some(p => p.wikipedia)) whole('wikipedia-religion', ui('sources.religionWiki'));
    if (rp.some(p => p.modern)) whole('wp-religion-by-country', ui('sources.religionModern'));
    // Faktarutan om religionen (#90) och dess nyckelår
    for (const x of religionsDoc.related ?? []) add('religions', x.sources, `${ui('facts.related')}: ${t(x.title)}`, 'source-checked'); // #5603
    for (const r of religionsDoc.religions ?? []) {
      if (!r.facts) continue;
      // Kortets rad Tidsram (tro utan stat, #2615) har egna källor, som räknas till samma faktaruta
      add('religions', [...(r.facts.sources ?? []), ...(r.facts.timeframe?.sources ?? [])], ui('sources.factBox', { name: t(r.name) }), r.facts.review);
      for (const m of r.facts.milestones ?? []) add('religions', m.sources ?? [], `${t(r.name)}: ${t(m.label)}`, r.facts.review);
      // Bilden överst i faktarutan (#5615): en bildkälla, ingen uppgift med granskningsnivå
      if (r.facts.image?.source) add('images', [r.facts.image.source], ui('sources.imageUse', { title: t(r.name) }), null, false);
    }
  }
  if (land?.source) add('maps', [land.source], ui('sources.baseMap'), null);
  if (borders?.source) add('maps', [borders.source], ui('sources.modernBorders'), null);
  // Provläget Relief (#4966): dagens relief ur Natural Earth, märkt som dagens och inte årets landskap (granskning 2026-12-27, A1)
  if (isProva('relief')) add('maps', ['natural-earth-relief'], ui('sources.relief'), null, false);
  // Månkartan i månvyn (#1527): en kartbild utan egen granskningsnivå, som upptäcktsvyns bilder
  for (const [body, m] of Object.entries(space?.maps ?? {})) if (m.source) add('maps', [m.source], ui(body === 'moon' ? 'sources.moonMap' : `sources.${body}Map`), null, false);
  // Upptäcktsvyns kartbilder (#101): havsmonster och kompassrosor ur gamla kartor, public domain
  for (const d of new Map((discovery?.decorations ?? []).map(d => [d.source, d])).values()) if (d.source) add('maps', [d.source], ui('sources.discovery', { title: t(d.title) }), null, false);
  // Bildlagren (#54, #1325): varje skiva som sidan visar (imageRows tar bort utkast) med sin källa och granskningsstatus (#1410)
  for (const row of imageRows(imageLayers)) for (const x of row.slices) add('maps', x.sources ?? [], ui('sources.imageLayer', { title: t(x.title) }), x.review);
  // Bilder (#195): varje bild på globen listas med ursprung och licens, även illustrationer utan extern källa.
  // De räknas inte som uppgifter med granskningsnivå; bara historiska bilder med image.source får en post i källtabellen.
  const shownEvents = events.filter(e => e.image && (settings.showDrafts || e.review !== 'draft'));
  groups.images.images = shownEvents.map(e => ({ event: e, image: e.image }));
  for (const e of shownEvents) if (e.image.source) add('images', [e.image.source], ui('sources.imageUse', { title: t(e.title) }), null, false);
  // Källor som ingen uppgift pekar på just nu (räknas först när religionerna har laddats)
  if (religionsDoc) {
    const used = new Set(GROUPS.flatMap(g => [...groups[g.id].uses.keys()]));
    for (const s of sources) if (!used.has(s.id)) groups.other.uses.set(s.id, []);
  }
  for (const g of Object.values(groups)) {
    g.counts = Object.fromEntries(LEVELS.map(l => [l.key, 0]));
    for (const it of g.items) {
      if (!it.review) continue;
      const l = LEVELS.find(l => l.review === it.review) ?? LEVELS.find(l => l.key === 'draft');
      g.counts[l.key]++;
    }
    g.reviewed = g.items.filter(it => it.review).length;
  }
  return groups;
}

export class SourcesDialog {
  constructor({ root, body, close, openBtn }, data) {
    Object.assign(this, { root, body, data, openBtn });
    this.versionPromise = null;
    this.onSettings = () => {};
    this.onFeedback = () => {}; // Skicka förslag i raden om projektet (main.js öppnar formuläret)
    this.query = '';
    this.group = null;
    this.status = '';   // statusfiltret (#517): '' = alla, annars en nyckel i LEVELS
    this.limit = FIRST_ROWS;   // hur många rader listan visar (#3529); Visa fler ökar det
    openBtn.addEventListener('click', () => this.open());
    close.addEventListener('click', () => this.hide());
    for (const foot of root.querySelectorAll('[data-sheet-foot-close]')) foot.addEventListener('click', () => this.hide()); // Stäng längst ned, bara på mobil (#5350 c)
    root.addEventListener('click', e => { if (e.target === root) this.hide(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !root.hidden) this.hide(); });
  }

  /**
   * highlightIds = källorna att visa (fun factens), eller en funktion som ger dem när allt har laddats.
   * Källregistret, händelsernas källor och rikenas faktarutor laddas första gången dialogen öppnas (#337);
   * under tiden står "Laddar källorna…" i dialogen.
   */
  /**
   * subject (#1860): vad urvalet gäller, så att raden överst säger rätt ord: 'funfact' (fun fact, standard), 'card'
   * (Samtidigt-kortet när det är ett krig eller ett rikes berättelse) eller 'tour' (ett steg i en tur).
   */
  open(highlightIds = null, subject = 'funfact', opener = null) {
    const token = this.opening = {};
    if (!this.prepared) {
      this.body.innerHTML = `<p class="detail-loading" role="status">${esc(ui('sources.loading'))}</p>`;
      this._reveal(opener);
      loadForSources().then(() => {
        this.prepared = true;
        if (this.opening === token && !this.root.hidden) this.open(highlightIds, subject, opener);
      }).catch(err => { console.error(err); this.body.innerHTML = `<p>${esc(ui('sources.loadFailed'))}</p>`; });
      return;
    }
    if (typeof highlightIds === 'function') highlightIds = highlightIds();
    this.highlight = highlightIds;
    this.query = '';
    this.group = null;
    this.status = '';
    this.limit = FIRST_ROWS;
    const { events, funfacts, polities, empireGroups = [] } = this.data;
    const empireFacts = [...empireGroups.filter(g => g.facts).map(g => g.facts), ...empireGroups.filter(g => g.vanished).map(g => g.vanished), ...empireGroups.filter(g => g.lineage).map(g => g.lineage),
      ...empireGroups.filter(g => g.uncertainBorder).map(g => g.uncertainBorder), ...empireGroups.filter(g => g.capitalPoint).map(g => g.capitalPoint)];
    const religionsDoc = this.data.religionsDoc;
    const total = doc => {
      // Religionslagrets riken: med kontrollerat religionsbyte (conversion, #2162) har de en egen källa
      const states = (doc?.polities ?? []).filter(p => p.conversion?.sources?.length).map(() => ({ review: 'source-checked' }));
      const counts = { checked: 0, two: 0, draft: 0 };
      for (const x of [...events, ...funfacts, ...polities, ...empireFacts, ...states]) {
        if (x.review === 'two-sources') counts.two++;
        else if (x.review === 'source-checked') counts.checked++;
        else counts.draft++;
      }
      return totalText(counts, ui, LANG);
    };

    this.body.innerHTML = `
      ${highlightIds ? `<p><strong>${esc(ui(subject === 'funfact' ? 'sources.highlight' : `sources.highlight.${subject}`))}</strong> <button type="button" class="link-btn" data-all>${esc(ui('sources.showAll'))}</button></p>` : ''}
      <!-- Om projektet överst (#3405, U-13): avsändare, licens och urval ska gå att hitta utan att fälla ut Hur vi kontrollerar källor -->
      <section class="src-topnote" aria-label="${esc(ui('sources.topnote.label'))}">
        <p>${esc(ui('sources.topnote'))}</p>
        <p class="src-topnote-links"><button type="button" class="link-btn" data-jump=".src-about">${esc(ui('sources.topnote.license'))}</button> · <button type="button" class="link-btn" data-jump=".src-urval h3">${esc(ui('sources.topnote.urval'))}</button></p>
      </section>
      <h3>${esc(ui('sources.current'))}</h3>
      <p class="src-total">${total(religionsDoc)}</p>
      <h3>${esc(ui('sources.register'))}</h3>
      <p class="src-intro">${esc(ui('sources.intro'))}</p>
      <div class="src-groups" role="group" aria-label="${esc(ui('sources.groups'))}"></div>
      <div class="src-search">
        <label for="src-q">${esc(ui('sources.search'))}</label>
        <input type="search" id="src-q" autocomplete="off" spellcheck="false" placeholder="${esc(ui('sources.searchPlaceholder'))}">
      </div>
      <div class="src-search src-status">
        <label for="src-status">${esc(ui('sourcesSummary.filter'))}</label>
        <select id="src-status"></select>
      </div>
      <p class="src-hits" aria-live="polite"></p>
      <div class="src-list"></div>
      <!-- Registret ritas i omgångar (#3529): första vyn är kort, resten läses in med Visa fler -->
      <div class="src-more" hidden>
        <button type="button" class="chip-btn src-more-btn"></button>
      </div>
      <div class="check-row">
        <input type="checkbox" id="show-drafts" ${settings.showDrafts ? 'checked' : ''}>
        <label for="show-drafts">${esc(ui('sources.showDrafts'))}</label>
      </div>
      <details class="src-method src-news" data-news hidden></details>
      <details class="src-method">
        <summary>${esc(ui('sources.methods'))}</summary>
        ${this.summaryHtml()}
        <h3>${esc(ui('sources.policyTitle'))}</h3>
        <ol>
          ${[1, 2, 3, 4, 5, 6].map(n => `<li>${esc(ui(`sources.policy${n}`))}</li>`).join('')}
        </ol>
        <section class="src-urval" aria-labelledby="src-urval-title">
          <h3 id="src-urval-title">${esc(ui('sources.urval.title'))}</h3>
          <p>${esc(ui('sources.urval.p1'))}</p>
          <p>${esc(ui('sources.urval.p2'))}</p>
          <p>${esc(ui('sources.urval.p3'))}</p>
          <p>${esc(ui('sources.urval.p4'))}</p>
          <p class="src-balance">${esc(ui('sources.urval.balance'))}</p>
          <p>${esc(ui('sources.urval.p5'))}</p>
          <!-- Om projektet (#1575): licenser, en ingång för förslag och stöd där tvivlet uppstår, och länken till källkoden -->
          <p class="src-about">${esc(ui('sources.about'))} <button type="button" class="link-btn" data-open-feedback aria-haspopup="dialog" aria-controls="feedback">${esc(ui('help.feedbackBtn'))}</button> · <a href="https://ko-fi.com/historiagloben" target="_blank" rel="noopener noreferrer" aria-label="${esc(ui('help.kofiLabel'))}">${esc(ui('more.support'))}<span aria-hidden="true"> ↗</span></a> · <a href="https://github.com/DasKrokodil/historia-globen" target="_blank" rel="noopener noreferrer">${esc(ui('sources.sourceCode'))}<span aria-hidden="true"> ↗</span><span class="sr-only"> ${esc(ui('legend.newTab'))}</span></a></p>
        </section>
      </details>
      <p class="src-version" hidden></p>`;
    this.body.querySelector('[data-all]')?.addEventListener('click', () => this.open());
    this.body.querySelector('[data-open-feedback]')?.addEventListener('click', () => this.onFeedback());
    for (const b of this.body.querySelectorAll('[data-jump]')) b.addEventListener('click', () => this.jumpTo(b.dataset.jump));
    this.body.querySelector('#show-drafts').addEventListener('change', e => {
      settings.showDrafts = e.target.checked;
      this.onSettings();
    });
    this.body.querySelector('#src-q').addEventListener('input', e => { this.query = e.target.value; this.limit = FIRST_ROWS; this.render(); });
    this.body.querySelector('#src-status').addEventListener('change', e => { this.status = e.target.value; this.limit = FIRST_ROWS; this.render(); });
    this.body.querySelector('.src-more-btn').addEventListener('click', () => this.showMore());
    this.body.querySelector('.src-groups').addEventListener('click', e => {
      const b = e.target.closest('[data-group]');
      if (!b) return;
      this.group = this.group === b.dataset.group ? null : b.dataset.group;
      this.limit = FIRST_ROWS;
      this.render();
    });
    this.groups = collect(this.data, religionsDoc);
    this.render();
    this.showVersion();
    this.showNews();
    this._reveal(opener);
    // Religionsdatan laddas först när den behövs; religionernas källor fylls i när den har kommit
    if (!religionsDoc) {
      loadReligions().then(doc => {
        this.data.religionsDoc ??= doc;
        if (this.root.hidden || this.highlight !== highlightIds) return;
        this.body.querySelector('.src-total').textContent = total(doc);
        this.groups = collect(this.data, doc);
        this.render();
      }).catch(err => console.error(err));
    }
  }

  /**
   * Länkarna i raden överst (#3405): fäller ut Hur vi kontrollerar källor och rullar till avsnittet, med fokus där så att
   * tangentbord och skärmläsare följer med. Mål utan egen tabulatorplats får tabindex -1 första gången.
   */
  jumpTo(selector) {
    const method = this.body.querySelector('.src-method:not(.src-news)');
    if (method) method.open = true;
    const target = this.body.querySelector(selector);
    if (!target) return;
    if (!target.matches('a, button, input, summary, [tabindex]')) target.tabIndex = -1;
    target.scrollIntoView({ block: 'start', behavior: 'auto' }); // direkt: källistan före kan vara lång när besökaren har tryckt på Visa fler, och en mjuk rullning skulle susa förbi den
    target.focus({ preventScroll: true });
  }

  /** Sammanfattningen överst (#517): två granskningsnivåer och historisk osäkerhet, som gäller oavsett nivå. */
  summaryHtml() {
    const s = { title: ui('sourcesSummary.title') };
    for (const key of ['checked', 'two', 'uncertain']) s[key] = {
      label: ui(`sourcesSummary.${key}.label`), text: ui(`sourcesSummary.${key}.text`),
    };
    s.uncertain.example = ui('sourcesSummary.uncertain.example');
    const row = (cls, r, extra = '') => `<div class="src-level ${cls}"><dt>${cls === 'src-level-uncertain' ? '' : `<i class="lv-${cls === 'src-level-two' ? 'two' : 'checked'}" aria-hidden="true"></i>`}${esc(t(r.label))}</dt><dd>${esc(t(r.text))}${extra}</dd></div>`;
    return `<section class="src-summary" aria-labelledby="src-summary-title">
      <h3 id="src-summary-title">${esc(t(s.title))}</h3>
      <dl>
        ${row('src-level-checked', s.checked)}
        ${row('src-level-two', s.two)}
        ${row('src-level-uncertain', s.uncertain, s.uncertain.example ? ` <em>${esc(t(s.uncertain.example))}</em>` : '')}
      </dl>
    </section>`;
  }

  /** Statusfiltrets val: alla, de två nivåerna och utkast bara när det finns utkast. */
  statusOptions(groups) {
    const drafts = groups.reduce((n, g) => n + g.counts.draft, 0);
    const opts = [['', ui('sourcesSummary.all')], ['checked', ui('sourcesSummary.checked.label')], ['two', ui('sourcesSummary.two.label')]];
    if (drafts || this.status === 'draft') opts.push(['draft', ui('sourcesSummary.draft')]);
    return opts;
  }

  showNews() {
    const row = this.body.querySelector('[data-news]');
    this.newsPromise ??= fetch('data/nytt.json').then(response => {
      if (!response.ok) throw new Error(`data/nytt.json (${response.status})`);
      return response.json();
    }).then(releaseNotes);
    this.newsPromise.then(entries => {
      if (!row?.isConnected || !entries.length) return;
      const summary = document.createElement('summary');
      summary.textContent = ui('news.title');
      row.replaceChildren(summary);
      for (const entry of entries) {
        const section = document.createElement('section'), heading = document.createElement('h3');
        const date = document.createElement('time'), list = document.createElement('ul');
        date.dateTime = entry.date;
        date.textContent = new Intl.DateTimeFormat(LANG, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${entry.date}T00:00:00Z`));
        heading.append(`${entry.version} · `, date);
        for (const point of entry.points) {
          const item = document.createElement('li');
          item.textContent = t(point);
          list.append(item);
        }
        section.append(heading, list);
        row.append(section);
      }
      row.hidden = false;
    }).catch(err => {
      this.newsPromise = null; // ett tillfälligt nätfel får prövas igen när dialogen öppnas på nytt
      console.warn('Ändringsloggen kunde inte laddas', err);
    });
  }

  showVersion() {
    this.versionPromise ??= loadVersion();
    this.versionPromise.then(version => {
      const row = this.body.querySelector('.src-version');
      if (!version || !row) return;
      const development = version.version.endsWith('-dev');
      row.append(`${ui('sourceVersion.version')} ${version.version}${development ? ` · ${ui('sourceVersion.development')}` : ''} · `);
      const link = document.createElement('a');
      link.href = version.releases;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = ui('sourceVersion.releases');
      row.append(link);
      row.hidden = false;
    }).catch(err => console.error('Versionsinformationen kunde inte laddas', err));
  }

  /**
   * Visar dialogen och flyttar fokus in i den (#246); returnTo = knappen som öppnade den (`opener`, #3522: en pekskärm ger inte knappen fokus,
   * och stängregistret läser den för att låta ett kort stå kvar under dialogen), annars det som hade fokus innan.
   */
  _reveal(opener = null) {
    if (this.root.hidden) {
      this.returnTo = opener ?? document.activeElement;
      this.returnHost = this.returnTo?.closest?.('#detail') ?? null; // kortet kan ritas om medan Källor är öppen: då går fokus till dess kryss
    }
    this.root.hidden = false;
    this.body.scrollTop = 0;
    this.root.querySelector('#sources-close')?.focus({ preventScroll: true }); // fokus in i dialogen (#246)
  }

  /**
   * Ritar gruppkorten, filtren och listan. Listan visar bara de första `this.limit` raderna (#3529) och Visa fler ritar fler;
   * med ett urval (highlight: källorna för ett kort, en fun fact eller ett steg i en tur) är varje rad fastnålad och ritas alltid.
   * listOnly: bara listan och raderna under den (Visa fler ändrar inget annat, och fokus i filtren får inte rubbas).
   */
  render(listOnly = false) {
    const { sources } = this.data;
    const groups = GROUPS.map(g => this.groups[g.id]).filter(g => g.id !== 'other' || g.uses.size);
    const loadingReligions = !this.data.religionsDoc;
    const pick = this.highlight ? s => this.highlight.includes(s.id) : () => true;
    const plural = (n, one, many) => `${nf(n)} ${n === 1 ? one : many}`;
    const status = LEVELS.find(l => l.key === this.status) ?? null;
    const options = this.statusOptions(groups);
    const select = this.body.querySelector('#src-status');
    if (select && !listOnly) {
      select.innerHTML = options.map(([v, label]) => `<option value="${v}"${v === this.status ? ' selected' : ''}>${esc(label)}</option>`).join('');
    }
    const statusLabel = status ? options.find(([v]) => v === status.key)?.[1] ?? status.label : '';

    // Gruppkorten: antal källor och hur långt granskningen har kommit
    if (!listOnly) this.body.querySelector('.src-groups').innerHTML = groups.map(g => {
      const n = sources.filter(s => g.uses.has(s.id) && pick(s)).length;
      const bar = g.reviewed
        ? `<span class="src-bar" aria-hidden="true">${LEVELS.filter(l => g.counts[l.key]).map(l =>
            `<span class="lv-${l.key}" style="flex:${g.counts[l.key]}"></span>`).join('')}</span>`
        : '';
      const nImg = this.highlight ? 0 : (g.images?.length ?? 0);
      const imgKinds = nImg ? Object.entries(g.images.reduce((m, x) => ({ ...m, [x.image.kind]: (m[x.image.kind] ?? 0) + 1 }), {}))
        .map(([k, c]) => plural(c, kindOf(k).one, kindOf(k).many)).join(', ') : '';
      const note = g.id === 'images' && nImg ? imgKinds
        : g.id === 'images' ? (this.highlight ? ui('sources.noHighlightImages') : ui('sources.noImages'))
        : g.id === 'religions' && loadingReligions ? ui('sources.loadingShort')
        : g.id === 'other' ? ui('sources.unused')
        : g.items.length ? ui('sources.noReview') : ui('sources.noItems');
      const status = g.reviewed
        ? LEVELS.filter(l => l.key !== 'draft' || g.counts.draft).map(l => `<span class="lv-txt"><i class="lv-${l.key}"></i>${nf(g.counts[l.key])} ${l.label}</span>`).join('')
        : `<span class="lv-txt">${note}</span>`;
      return `<button type="button" class="src-group" data-group="${g.id}" aria-pressed="${this.group === g.id}">
        <span class="src-group-name">${esc(g.label)}</span>
        <span class="src-group-meta">${g.id === 'images' ? `${plural(nImg, ...ui('sources.noun.image'))}${n ? ` · ${plural(n, ...ui('sources.noun.source'))}` : ''}` : `${plural(n, ...ui('sources.noun.source'))}${g.items.length ? ` · ${plural(g.items.length, ...ui('sources.noun.claim'))}` : ''}`}</span>
        ${bar}
        <span class="src-group-status">${status}</span>
      </button>`;
    }).join('');

    // Listan: källorna i varje grupp, filtrerade på vald grupp och sökord. Först väljs raderna ut (billigt, bara jämförelser);
    // HTML byggs sedan bara för de rader som ritas (#3529).
    const q = norm(this.query.trim());
    const byId = new Map(sources.map(s => [s.id, s]));
    const plan = groups.filter(g => !this.group || g.id === this.group).map(g => {
      const groupHit = q && norm(g.label).includes(q);
      const rows = [];
      for (const s of sources) {
        if (!g.uses.has(s.id) || !pick(s)) continue;
        // Med statusfiltret (#517) visas bara källor som någon uppgift med den statusen pekar på,
        // och "Används för" visar bara de uppgifterna.
        const uses = g.uses.get(s.id).filter(u => !status || u.review === status.review).map(u => u.label);
        if (status && !uses.length) continue;
        const srcHit = !q || groupHit || [s.title, s.id, s.license, licText(s.license)].some(x => norm(x).includes(q));
        const useHits = q ? uses.filter(u => norm(u).includes(q)) : [];
        if (!srcHit && !useHits.length) continue;
        rows.push(() => `<tr>
          <td><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>${usedBy(uses, srcHit ? null : useHits)}</td>
          <td>${esc(licText(s.license))}</td>
          <td class="num">${esc(s.checked)}</td>
        </tr>`);
      }
      const imgRows = this.highlight || status ? [] : (g.images ?? []).map(x => imageRow(x, byId, q, groupHit)).filter(Boolean);
      return { g, rows, imgRows };
    }).filter(sec => sec.rows.length || sec.imgRows.length);

    const visible = visibleRows(plan.flatMap(sec => [...sec.imgRows, ...sec.rows].map(() => ({ pinned: !!this.highlight }))), this.limit);
    const more = progress(visible, this.limit);
    this.rowCount = more.shown;
    this.rowTotal = more.total;
    let at = 0;
    const take = list => list.filter(() => visible[at++]).map(row => row());
    const sections = plan.map(({ g, rows, imgRows }) => {
      const imgHtml = take(imgRows), rowHtml = take(rows);
      if (!imgHtml.length && !rowHtml.length) return '';
      const imgTable = imgHtml.length ? `<h5 class="src-sub">${esc(ui('sources.imagesOnGlobe'))} <span class="src-n">${nf(imgRows.length)}</span></h5>
        <div class="src-table-wrap"><table class="src-table src-images">
          <thead><tr><th>${esc(ui('sources.event'))}</th><th>${esc(ui('sources.kind'))}</th><th>${esc(ui('sources.credit'))}</th><th>${esc(ui('sources.license'))}</th></tr></thead>
          <tbody>${imgHtml.join('')}</tbody>
        </table></div>` : '';
      const srcTable = rowHtml.length ? `${imgRows.length ? `<h5 class="src-sub">${esc(ui('sources.imageSources'))}</h5>` : ''}
        <div class="src-table-wrap"><table class="src-table">
          <thead><tr><th>${esc(ui('sources.source'))}</th><th>${esc(ui('sources.license'))}</th><th>${esc(ui('sources.checked'))}</th></tr></thead>
          <tbody>${rowHtml.join('')}</tbody>
        </table></div>` : '';
      return `<section class="src-section" data-group="${g.id}">
        <h4>${esc(g.label)} <span class="src-n">${nf(g.images ? imgRows.length + rows.length : rows.length)}</span></h4>
        ${imgTable}${srcTable}
      </section>`;
    }).filter(Boolean);

    const where = (this.group ? ui('sources.inGroup', { group: this.groups[this.group].label }) : '')
      + (status ? ` ${ui('sourcesSummary.filtered', { status: `"${statusLabel}"` })}` : '');
    // En källa kan finnas i flera grupper och bilder har egna rader. Räkna samma rader som Visa fler.
    const listShown = ui(more.total === 1 ? 'sources.listOne' : 'sources.listShown', {
      shown: nf(more.shown), total: nf(more.total), where,
    });
    this.body.querySelector('.src-hits').textContent = more.total ? listShown
      : ui('sources.noMatch', { query: q ? ui('sources.query', { query: this.query.trim() }) : '', where });
    this.body.querySelector('.src-list').innerHTML = sections.join('');
    const moreRow = this.body.querySelector('.src-more');
    moreRow.hidden = !more.rest;
    if (more.rest) {
      moreRow.querySelector('.src-more-btn').textContent = ui(more.next === 1 ? 'sources.moreOne' : 'sources.more', { n: nf(more.next) });
    }
  }

  /**
   * Visa fler (#3529): ritar fler rader och flyttar fokus till den första nya raden, så att tangentbord och skärmläsare
   * fortsätter där listan slutade (knappen flyttas ned när raderna läggs till, och försvinner när allt visas).
   */
  showMore() {
    const first = this.rowCount ?? 0;
    this.limit = nextLimit(this.limit, this.rowTotal);
    this.render(true);
    const row = this.body.querySelectorAll('.src-list tbody tr')[first];
    if (!row) return;
    const target = row.querySelector('a') ?? row;
    if (target === row) row.tabIndex = -1;
    target.focus();
  }

  hide(refocus = true) {
    this.root.hidden = true;
    if (!refocus) { this.returnTo = null; this.returnHost = null; return; } // en annan dialog har öppnats och behåller fokus (#4336)
    // Fokus tillbaka dit den var, normalt knappen Om källorna (#246)
    const host = this.returnHost?.isConnected && !this.returnHost.hidden ? this.returnHost.querySelector('[data-close]') : null;
    const to = this.returnTo?.isConnected && this.returnTo.getClientRects().length ? this.returnTo : host ?? this.openBtn;
    this.returnTo = null; this.returnHost = null;
    to?.focus?.({ preventScroll: true });
    if (host && document.activeElement !== to) host.focus({ preventScroll: true }); // knappen tog inte emot fokus: kortets kryss i stället (#3522)
  }
}

/** "Används för": alla användningar, eller bara de som matchar sökningen. Långa listor fälls ihop. */
function usedBy(uses, hits) {
  if (!uses.length) return '';
  if (hits) {
    const rest = uses.length - hits.length;
    return `<div class="used-by">${esc(ui('sources.usedFor'))} <mark>${hits.map(esc).join('</mark>, <mark>')}</mark>${rest ? ui('sources.moreUses', { n: rest }) : ''}</div>`;
  }
  if (uses.length <= MAX_USES) return `<div class="used-by">${esc(ui('sources.usedFor'))} ${uses.map(esc).join(', ')}</div>`;
  return `<details class="used-by"><summary>${esc(ui('sources.usedSummary', { n: uses.length, items: uses.slice(0, 3).join(', ') }))}</summary>${uses.map(esc).join(', ')}</details>`;
}

/** En rad i bildlistan: händelse, sort, kredit och licens. Prompten är hopfälld. Null om sökningen inte matchar, annars en funktion som bygger raden (#3529: bara de rader som ritas byggs). */
function imageRow({ event: e, image: im }, byId, q, groupHit) {
  const kind = kindOf(im.kind);
  const src = im.source ? byId.get(im.source) ?? null : null;
  if (q && !groupHit) {
    const hay = [t(e.title), kind.label, kind.one, im.style, im.credit, im.license, licText(im.license), im.caption ? t(im.caption) : '', im.prompt, src?.title, im.placeholder ? ui('sources.placeholder') : '', e.id];
    if (!hay.some(x => norm(x).includes(q))) return null;
  }
  return () => {
    const creditHtml = src ? `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(im.credit || src.title)}</a>` : esc(im.credit || ui('sources.unknownCredit'));
    const prompt = im.prompt ? `<details class="used-by"><summary>${esc(ui('sources.prompt'))}</summary>${esc(im.prompt)}</details>` : '';
    return `<tr>
    <td>${esc(t(e.title))}${im.placeholder ? ` <span class="src-ph">${esc(ui('sources.placeholder'))}</span>` : ''}${prompt}</td>
    <td>${esc(kind.label)}${im.kind === 'illustration' ? `<div class="used-by">${esc(ui('sources.notHistorical'))}</div>` : ''}</td>
    <td>${creditHtml}</td>
    <td>${esc(licText(im.license) || '–')}</td>
  </tr>`;
  };
}
