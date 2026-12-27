// Jämför två tider (#248), steg 3 (#3485): gränssnittet. Knappen Jämför (btn-compare) startar läget; då syns
//  - ett andra årtal i sidhuvudet (year-jump-2, öppnar samma Hoppa till år-ruta som huvudårtalet: setupYearJump.attach),
//  - raden Efter med ett eget tidsreglage (en riktig `input type=range`, med pilar, PageUp/PageDown, Home och End som tidslinjen) och Lämna jämförelsen,
//  - skiljelinjen på globen, med mässingsknoppen som ett riktigt `input type=range` (aria-valuetext säger vilka år som jämförs).
// Huvudtiden ("före", till vänster) styrs av tidslinjen som vanligt; den andra ("efter", till höger) av den här raden. Texter ur data/ui/ (compare.*).
// Samma gränssnitt på stående mobil (#3550): knappen ligger i menyn, masthead-årtalet för "efter" ersätts av en knapp i raden Efter. Modulen hämtas först vid första tryck på knappen (eller med provparametern ?jamfor=), så att startsträckan för besökare inte ändras.
import { ui } from '../i18n.js';
import { stepAt } from '../model.js';
import { say } from './status.js';
import { createCompare } from '../controllers/compare.js';
import { sliderFromYear, yearFromSlider, splitFraction, sliderFromSplit, SLIDER_MAX } from '../compare-rules.js';

const THUMB_PX = 44;        // knoppens bredd (css: .compare-split::-webkit-slider-thumb), så att linjen och klippplanet hamnar vid knoppens mitt
const NOTICE_MS = 10000;    // hur länge ett besked om att läget inte får börja står i beskedraden
const ANNOUNCE_MS = 500;    // skärmläsaren hör den andra tidens år först när besökaren har dragit färdigt en stund

export function createCompareBar(app) {
  const $ = id => document.getElementById(id);
  const { timeline } = app;
  const compare = createCompare(app);
  const el = {
    button: $('btn-compare'), bar: $('compare-bar'), track: $('compare-track'), out: $('compare-year-out'), exit: $('compare-exit'),
    divider: $('compare-divider'), line: $('compare-line'), split: $('compare-split'),
    jump2: $('year-jump-2'), jumpBar: $('compare-jump'), outBar: $('compare-jump-year'), big2: $('year-big-2'), era2: $('year-era-2'), sides: document.querySelectorAll('.year-side'), root: $('app'),
  };

  // Den andra tiden som en "tidslinje" för årshoppet: samma gränssnitt som Timeline, så att rutan Hoppa till år fungerar som för huvudtiden
  const second = {
    get year() { return compare.year ?? timeline.year; },
    set year(y) { compare.setYear(y); },
    pause() {}, focus: null, focusLocked: false, setFocus() {}, locked: false,
    scales: timeline.scales, domain: timeline.domain,
    format: y => timeline.format(y), addEventListener() {},
  };
  app.yearJump?.attach(el.jump2, second);
  app.yearJump?.attach(el.jumpBar, second); // mobilens knapp i raden Efter (masthead-knappen är dold där, css)

  const yearText = y => timeline.format(y);
  const say2 = text => say(text, 'jamfor', { priority: 1 });
  let announceTimer = 0;
  let closedTheme = null; // temat som stängdes när jämförelsen började

  /** Skiljelinjens plats ur reglaget: andel av bredden, med knoppens mitt som mått (splitFraction). */
  function fractionOf() {
    const { value, min, max } = el.split;
    return splitFraction(Number(value), Number(min), Number(max), el.split.getBoundingClientRect().width || innerWidth, THUMB_PX);
  }
  function placeLine() {
    el.line.style.left = `${(fractionOf() * 100).toFixed(3)}%`;
    el.split.setAttribute('aria-valuetext', ui('compare.splitValue', { before: yearText(timeline.year), after: yearText(compare.year ?? timeline.year), percent: Math.round(fractionOf() * 100) }));
  }

  /** Allt som visas följer de två tiderna: årtalet i sidhuvudet, reglaget, raden och skiljelinjens uppläsning. */
  function update() {
    const on = compare.active;
    el.root.classList.toggle('comparing', on);
    el.bar.hidden = el.divider.hidden = el.jump2.hidden = !on;
    for (const s of el.sides) s.hidden = !on;
    el.button.setAttribute('aria-pressed', String(on));
    if (!on) return;
    const [num, era] = timeline.formatParts(compare.year);
    el.big2.textContent = num; el.era2.textContent = era;
    el.out.textContent = el.outBar.textContent = yearText(compare.year);
    el.track.value = String(sliderFromYear(compare.year, timeline.scales));
    el.track.setAttribute('aria-valuetext', yearText(compare.year));
    placeLine();
  }

  compare.on(e => {
    if (e.type === 'lost') { // grafikminnet tog slut (js/controllers/compare.js, onLost)
      const text = ui('compare.lost');
      say2(text);
      app.linkNotice?.showText(text, { ms: NOTICE_MS, announce: false });
    }
    if (e.type === 'year') {
      clearTimeout(announceTimer);
      announceTimer = setTimeout(() => say2(ui('compare.afterNow', { after: yearText(compare.year) })), ANNOUNCE_MS);
    }
    update();
  });
  timeline.addEventListener('change', () => { if (compare.active) update(); }); // "före" ändras med tidslinjen: reglagets uppläsning följer
  new ResizeObserver(() => { if (compare.active) placeLine(); }).observe(el.split);

  // Det andra tidsreglaget: dra, eller pilar, PageUp/PageDown, Home och End som på tidslinjen (ett steg är reglagets upplösning, inte en tusendel av reglaget)
  el.track.min = '0'; el.track.max = String(SLIDER_MAX); el.track.step = '1';
  el.track.addEventListener('input', () => compare.setYear(yearFromSlider(Number(el.track.value), compare.year, timeline.scales)));
  el.track.addEventListener('keydown', e => {
    if (!compare.active || e.altKey || e.ctrlKey || e.metaKey) return;
    const y = compare.year, big = e.shiftKey ? 10 : 1;
    const page = stepAt(y, timeline.scaleAt(y)) > 1 ? 10 : 100;
    const steps = { ArrowLeft: -big, ArrowDown: -big, ArrowRight: big, ArrowUp: big, PageDown: -page, PageUp: page };
    if (e.key in steps) { compare.setYear(timeline.stepFrom(y, steps[e.key])); e.preventDefault(); }
    else if (e.key === 'Home') { compare.setYear(timeline.scaleAt(y).from); e.preventDefault(); }
    else if (e.key === 'End') { compare.setYear(timeline.scaleAt(y).to); e.preventDefault(); }
  });

  // Skiljelinjen: knoppen är en riktig range; linjen och klippplanet följer den
  el.split.addEventListener('input', () => { compare.setSplit(fractionOf()); placeLine(); });

  // Lämna: knappen, och Escape medan fokus står i jämförelsens egna delar
  function leave({ focus = true } = {}) {
    if (!compare.active) return;
    compare.stop();
    say2(ui('compare.stopped'));
    // Ett tema stängs när jämförelsen börjar (MODE_RULES). Det tas inte bort utan att säga det: en rad med knappen som öppnar det igen (#3641)
    const theme = closedTheme;
    closedTheme = null;
    if (theme) app.linkNotice?.showText(ui('compare.themeClosed', { name: theme.name }), { action: { label: ui('compare.themeReopen'), run: () => app.startFocus(theme.key) } });
    if (focus) (el.button.offsetParent ? el.button : $('year-jump')).focus({ preventScroll: true });
  }
  el.exit.addEventListener('click', () => leave());
  for (const part of [el.bar, el.divider]) part.addEventListener('keydown', e => { if (e.key === 'Escape') { leave(); e.stopPropagation(); } });

  // Telefonen vrids liggande medan jämförelsen är på (#3610): fönstret blir för lågt för reglaget och årtalen, som annars läggs över stegraden och
  // Visste du?-märket. Jämförelsen avslutas då med samma besked som länken och knappen ger ("behöver ett högre fönster"), i stället för att stå kvar.
  if (typeof matchMedia === 'function') {
    const tall = matchMedia('(min-height: 601px)');
    tall.addEventListener('change', () => {
      if (tall.matches || !compare.active) return;
      compare.stop();
      const text = ui('compare.blocked.narrow');
      say2(text);
      app.linkNotice?.showText(text, { ms: NOTICE_MS, announce: false });
    });
  }

  /** Börjar jämförelsen (eller säger varför den inte får börja). Ger true när den pågår. */
  function begin({ year = null } = {}) {
    const why = compare.blocked();
    if (why) {
      const text = ui(`compare.blocked.${why}`);
      say2(text);
      app.linkNotice?.showText(text, { ms: NOTICE_MS, announce: false });
      return false;
    }
    const f = app.state.focus, theme = f?.type === 'theme' ? { key: `theme:${f.id}`, name: f.short } : null;
    if (!compare.start({ year })) return false;
    closedTheme = theme;
    say2(ui('compare.started', { before: yearText(timeline.year), after: yearText(compare.year) }));
    el.split.focus({ preventScroll: true });
    return true;
  }
  /**
   * Öppnar eller ställer in jämförelsen för en delad länk (#3550): den andra tiden och skiljelinjens läge (andel). Ger null när det gick, annars varför
   * läget inte får börja ('narrow', 'flat' eller 'mode', som compare.blocked()). Ingen uppläsning av beskedet och ingen flytt av fokus: länken
   * öppnades av besökaren och beskedet om en trasig länk ligger i adressens felkanal (js/controllers/address.js).
   */
  function open({ year, split = 0.5 }) {
    if (compare.active) compare.setYear(year);
    else {
      const why = compare.blocked();
      if (why) return why;
      if (!compare.start({ year, split })) return 'mode';
    }
    const { min, max } = el.split;
    el.split.value = String(sliderFromSplit(split, Number(min), Number(max), el.split.getBoundingClientRect().width || innerWidth, THUMB_PX));
    compare.setSplit(fractionOf()); // knappens läge följer reglagets heltal, så att adressen och bilden är överens
    placeLine();
    return null;
  }
  /** Knappen (main.js hämtar den här modulen vid första trycket och anropar toggle): på börjar, på igen lämnar. */
  const toggle = () => (compare.active ? leave() : begin());

  update();
  return { compare, begin, open, toggle, leave, update };
}
