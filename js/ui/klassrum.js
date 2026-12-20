// PROTOTYP (stora grepp 2026-12-20, kortnamn klassrummet): Klassrummet som eget läge.
// Inte produktionskod. Texterna står på svenska direkt i koden, vilket inte är tillåtet i den riktiga sidan (de ska ligga i data/ui/).
// Allt innehåll (lektioner, steg, frågor, svar, ord, exit ticket, läroplanskoppling) läses ur turernas lärarfält i data/turer/.
//
// Adresser (bara frågeparametrar, så att sidans egen hash för tur och steg får vara som den är):
//   ?klass            Klassrummets start: två dörrar, "Jag är lärare" och "Jag har en kod"
//   ?klass=<tur>      Lektionsplanen (förbered)
//   ?klass=<tur>&roll=duk&s=<n>   Duken: det som visas på projektorn, styrs av läraren (även med klicker: PageUp/PageDown)
//   ?klass=<tur>&roll=elev&s=<n>  Elevens skärm
//   ?k=VIK3           Kort kod som eleven skriver av från tavlan: lektion VIK, steg 3, elevens skärm
// Ingen server och inga konton: eleverna följer läraren genom koden på duken, inte genom en uppkoppling.
import { t, formatYear, ui } from '../model.js';
import { gradeText, printLesson } from './print-sheet.js';
import { encodeForScreen, qrSvg } from './qr.js';

const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
  return n;
};
const paras = text => String(text ?? '').split(/\n\n+/).map(p => el('p', {}, p));
const yearText = y => `${formatYear(Math.round(y))}${y > 0 ? ' e.Kr.' : ''}`;

export function mountKlassrum(app) {
  const ORDER = { 'F-3': 0, '4-6': 1, '7-9': 2 };
  const tours = () => (app.tour?.tours ?? []).filter(x => x.lesson).sort((a, b) => (ORDER[a.lesson.grades] ?? 9) - (ORDER[b.lesson.grades] ?? 9));
  const byId = id => tours().find(x => x.id === id);
  const root = app.$('app');
  const layer = el('div', { id: 'klassrum', class: 'klassrum', 'aria-live': 'off' });
  document.body.append(layer);

  // Korta koder: tre bokstäver ur turens id, fler om två lektioner skulle få samma (FORI och FORS)
  const codes = new Map();
  (() => {
    const ids = tours().map(x => x.id);
    for (const id of ids) {
      const plain = id.replace(/[^a-z]/g, '');
      let n = 3;
      while (ids.some(o => o !== id && o.replace(/[^a-z]/g, '').startsWith(plain.slice(0, n)))) n++;
      codes.set(id, plain.slice(0, n).toUpperCase());
    }
  })();
  const fromCode = code => {
    const m = /^([a-zåäö]+)(\d*)$/i.exec(String(code).trim().replace(/\s+/g, ''));
    if (!m) return null;
    const id = [...codes].find(([, c]) => c === m[1].toUpperCase())?.[0];
    return id ? { id, s: m[2] ? +m[2] : 1 } : null;
  };
  const studentUrl = (id, s) => `${location.origin}${location.pathname}?k=${codes.get(id)}${s}`;
  const shortAddr = () => `${location.host}/?k=`; // i den riktiga sidan: historiagloben.se/klass (se konceptet)

  let state = null; // { view, id, s, phase index ... }
  let timer = null;

  function params() {
    const p = new URLSearchParams(location.search);
    if (p.has('k')) { const c = fromCode(p.get('k')); if (c) return { view: 'elev', id: c.id, s: c.s }; return { view: 'hem', bad: p.get('k') }; }
    const id = p.get('klass');
    if (!id) return { view: 'hem' };
    if (!byId(id)) return { view: 'hem', bad: id };
    const roll = p.get('roll');
    return { view: roll === 'duk' ? 'duk' : roll === 'elev' ? 'elev' : 'plan', id, s: +(p.get('s') || 1), gissa: p.get('gissa') !== '0' };
  }
  function go(search, push = true) {
    const url = `${location.pathname}${search}`;
    if (push) history.pushState(null, '', url); else history.replaceState(null, '', url);
    render();
  }
  window.addEventListener('popstate', () => { if (new URLSearchParams(location.search).has('klass') || new URLSearchParams(location.search).has('k')) render(); });

  function stopTour() {
    if (app.tour?.active || app.tour?.tour) { try { app.tour.end(); } catch { /* prototyp */ } }
    app.globe?.setViewLift?.(0);
    app.globe?.setViewShift?.(0);
  }
  function startTour(id, s, teacher) {
    const tour = byId(id);
    const step = tour.steps[Math.min(tour.steps.length, Math.max(1, s)) - 1];
    if (app.tour.tour?.id !== id) {
      app.lesson?.enter(id, { teacher });
      // Duken: läraren har läst förvarningen i planen, så den visas inte för klassen. Eleven får den som vanligt.
      app.tour.start(id, null, step.id, false, teacher);
    }
  }
  const lift = px => requestAnimationFrame(() => requestAnimationFrame(() => app.globe?.setViewLift?.(px)));

  function render() {
    clearInterval(timer); timer = null;
    state = params();
    root.classList.add('klass');
    root.classList.toggle('klass-duk', state.view === 'duk');
    root.classList.toggle('klass-elev', state.view === 'elev');
    root.classList.toggle('klass-sida', state.view === 'hem' || state.view === 'plan');
    layer.className = `klassrum klassrum-${state.view}`;
    if (state.view === 'hem') return renderHem();
    if (state.view === 'plan') return renderPlan();
    if (state.view === 'duk') return renderDuk();
    return renderElev();
  }

  // ---------- Klassrummets start ----------
  function renderHem() {
    stopTour();
    if (app.globe) app.globe.autoRotate = true;
    const grades = ['alla', 'F-3', '4-6', '7-9'];
    let pick = 'alla';
    const list = el('ul', { class: 'kr-lessons' });
    const fill = () => {
      list.replaceChildren(...tours().filter(x => pick === 'alla' || x.lesson.grades === pick).map(card));
    };
    const chips = el('div', { class: 'kr-chips', role: 'group', 'aria-label': 'Årskurs' }, grades.map(g => el('button', {
      type: 'button', class: 'kr-chip', 'aria-pressed': String(g === pick),
      onclick: e => { pick = g; for (const b of chips.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fill(); },
    }, g === 'alla' ? 'Alla' : `Åk ${gradeText(g)}`)));
    const codeIn = el('input', { id: 'kr-code', class: 'kr-input', inputmode: 'text', autocomplete: 'off', autocapitalize: 'characters', placeholder: 'till exempel VIK3', 'aria-describedby': 'kr-code-help' });
    const codeMsg = el('p', { class: 'kr-msg', role: 'status' }, state.bad ? `Koden "${state.bad}" hittades inte. Kolla tavlan och försök igen.` : '');
    const codeForm = el('form', { class: 'kr-door kr-door-elev', onsubmit: e => {
      e.preventDefault();
      const c = fromCode(codeIn.value);
      if (!c) { codeMsg.textContent = 'Den koden finns inte. Den står på tavlan, till exempel VIK3.'; return; }
      go(`?k=${codes.get(c.id)}${c.s}`);
    } },
      el('h2', {}, 'Jag är elev'),
      el('label', { for: 'kr-code', id: 'kr-code-help' }, 'Skriv koden som står på tavlan'),
      el('div', { class: 'kr-row' }, codeIn, el('button', { type: 'submit', class: 'kr-btn kr-primary' }, 'Gå in')),
      codeMsg,
      el('p', { class: 'kr-fine' }, 'Inget konto. Ingenting om dig sparas eller skickas.'));
    layer.replaceChildren(el('div', { class: 'kr-page' },
      el('header', { class: 'kr-head' },
        el('a', { class: 'kr-brand', href: location.pathname }, 'Historia-globen'),
        el('span', { class: 'kr-mode' }, 'Klassrummet'),
        el('span', { class: 'kr-proto' }, 'Prototyp')),
      el('div', { class: 'kr-intro' },
        el('h1', {}, 'Klassrummet'),
        el('p', {}, 'Visa en lektion på duken. Eleverna följer med på sina egna skärmar med en kod från tavlan.')),
      el('div', { class: 'kr-doors' },
        el('section', { class: 'kr-door kr-door-larare', 'aria-labelledby': 'kr-t-l' },
          el('h2', { id: 'kr-t-l' }, 'Jag är lärare'),
          el('p', { class: 'kr-lead' }, 'Välj en lektion. Du ser planen, frågorna och svaren innan något visas för klassen.'),
          chips, list),
        codeForm)));
    fill();
    function card(x) {
      const q = x.steps.filter(s => s.question).length;
      return el('li', {}, el('button', { type: 'button', class: 'kr-lesson', onclick: () => go(`?klass=${x.id}`) },
        el('span', { class: 'kr-lesson-meta' }, `Åk ${gradeText(x.lesson.grades)} · ${x.lesson.minutes} min · ${x.steps.length} steg${q ? ` · ${q} samtal` : ''}`),
        el('span', { class: 'kr-lesson-title' }, t(x.title)),
        el('span', { class: 'kr-lesson-sum' }, t(x.summary))));
    }
  }

  // ---------- Lektionsplanen ----------
  function renderPlan() {
    stopTour();
    const x = byId(state.id), L = x.lesson, code = codes.get(x.id);
    const src = app.data?.srcById ?? {};
    const srcLinks = ids => (ids ?? []).map(id => src[id]).filter(Boolean).map(s => el('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title));
    // Gissa platsen passar inte i lektioner med förvarning (till exempel Förintelsen): där är det av från början
    const gissa = el('input', { type: 'checkbox', id: 'kr-gissa', checked: !x.contentWarning });
    const steps = el('ol', { class: 'kr-steps' }, x.steps.map((s, i) => el('li', { class: 'kr-step' },
      s.chapter ? el('span', { class: 'kr-step-chapter' }, t(s.chapter)) : null,
      el('span', { class: 'kr-step-year' }, yearText(s.at)),
      el('span', { class: 'kr-step-title' }, t(s.title)),
      el('span', { class: 'kr-step-tags' },
        s.question ? el('span', { class: 'kr-tag kr-tag-samtal' }, 'Samtal') : null,
        s.status === 'omtvistat' ? el('span', { class: 'kr-tag' }, 'Forskare oense') : null,
        el('span', { class: 'kr-tag kr-tag-code' }, `${code}${i + 1}`)),
      s.question ? el('details', { class: 'kr-q' }, el('summary', {}, t(s.question)),
        s.answer ? el('div', { class: 'kr-a' }, el('strong', {}, 'Möjligt svar: '), t(s.answer.text)) : null) : null)),
      L.exitTicket ? el('li', { class: 'kr-step kr-step-exit' }, el('span', { class: 'kr-step-year' }, 'Slut'), el('span', { class: 'kr-step-title' }, 'Exit ticket'),
        el('details', { class: 'kr-q' }, el('summary', {}, t(L.exitTicket)), L.exitAnswer ? el('div', { class: 'kr-a' }, el('strong', {}, 'Möjligt svar: '), t(L.exitAnswer.text)) : null)) : null);
    const start = () => go(`?klass=${x.id}&roll=duk&s=1${gissa.checked ? '' : '&gissa=0'}`);
    const qrBox = el('div', { class: 'kr-qr-small', html: (() => { const q = encodeForScreen(studentUrl(x.id, 1)); return q ? qrSvg(q, { label: 'QR-kod till elevernas sida' }) : ''; })() });
    layer.replaceChildren(el('div', { class: 'kr-page' },
      el('header', { class: 'kr-head' },
        el('button', { type: 'button', class: 'kr-back', onclick: () => go('?klass') }, '← Alla lektioner'),
        el('span', { class: 'kr-mode' }, 'Klassrummet · Förbered'),
        el('span', { class: 'kr-proto' }, 'Prototyp')),
      el('div', { class: 'kr-plan' },
        el('div', { class: 'kr-plan-main' },
          el('p', { class: 'kr-lesson-meta' }, `Åk ${gradeText(L.grades)} · ${L.minutes} min · ${x.steps.length} steg`),
          el('h1', {}, t(x.title)),
          el('p', { class: 'kr-lead' }, t(x.summary)),
          el('div', { class: 'kr-actions' },
            el('button', { type: 'button', class: 'kr-btn kr-primary kr-big', onclick: start }, 'Visa på duken ▸'),
            el('button', { type: 'button', class: 'kr-btn', onclick: () => printLesson(x, document.getElementById('print-sheet')) }, 'Skriv ut elev- och lärarblad')),
          x.contentWarning ? el('div', { class: 'kr-warn', role: 'note' }, el('strong', {}, 'Förvarning till dig som lärare. '), ui(`warning.${x.contentWarning}`),
            el('span', { class: 'kr-fine' }, ' Den visas inte på duken; eleverna ser den på sina egna skärmar.')) : null,
          el('label', { class: 'kr-check' }, gissa, ' Låt klassen gissa platsen innan globen flyger dit'),
          el('h2', {}, 'Lektionens gång'),
          el('p', { class: 'kr-fine' }, 'Varje steg har en egen kod. Steg med Samtal stannar på duken med frågan stort och en klocka för Själv, Par och Alla.'),
          steps),
        el('aside', { class: 'kr-plan-side' },
          el('section', { class: 'kr-box' }, el('h2', {}, 'Eleverna går in med'),
            el('p', { class: 'kr-code-big' }, `${code}1`),
            el('p', { class: 'kr-fine' }, `på ${shortAddr()}… eller med QR-koden. Koden byts på duken för varje steg.`),
            qrBox),
          el('section', { class: 'kr-box' }, el('h2', {}, 'Koppling till läroplanen'),
            (L.curriculum ?? []).map(c => el('div', { class: 'kr-cur' }, el('p', {}, t(c.text)), el('p', { class: 'kr-src' }, srcLinks(c.sources))))),
          L.prerequisites ? el('section', { class: 'kr-box' }, el('h2', {}, 'Förkunskaper'), el('p', {}, t(L.prerequisites))) : null,
          L.glossary?.length ? el('section', { class: 'kr-box' }, el('h2', {}, 'Ord att kunna'),
            el('dl', { class: 'kr-gloss' }, L.glossary.map(g => [el('dt', {}, t(g.term)), el('dd', {}, t(g.text))]))) : null,
          L.teacher ? el('section', { class: 'kr-box' }, el('h2', {}, 'Till läraren'), paras(t(L.teacher))) : null))));
  }

  // ---------- Duken ----------
  // Lektionen som en rad ögonblick: för varje steg Gissa (valfritt), Berätta och Samtal (om steget har en fråga); sist Exit ticket och Slut.
  function moments(x, gissa) {
    const out = [];
    x.steps.forEach((s, i) => {
      if (gissa) out.push({ i, phase: 'gissa' });
      out.push({ i, phase: 'beratta' });
      if (s.question) out.push({ i, phase: 'samtal' });
    });
    if (x.lesson.exitTicket) out.push({ i: x.steps.length - 1, phase: 'exit' });
    out.push({ i: x.steps.length - 1, phase: 'slut' });
    return out;
  }

  function renderDuk() {
    const x = byId(state.id);
    const ms = moments(x, state.gissa);
    let at = Math.max(0, ms.findIndex(m => m.i === state.s - 1));
    startTour(x.id, state.s, true);
    const code = codes.get(x.id);
    const [y0, y1] = x.lesson.lock?.years ?? [x.steps[0].at, x.steps.at(-1).at];
    const span = Math.max(1, y1 - y0);

    const yearEl = el('div', { class: 'kd-year' });
    const lessonEl = el('div', { class: 'kd-lesson' }, t(x.title));
    const codeEl = el('button', { type: 'button', class: 'kd-code', title: 'Visa QR-koden (Q)', onclick: () => showQr() });
    const stage = el('div', { class: 'kd-stage' });
    const ribbon = el('div', { class: 'kd-ribbon', 'aria-hidden': 'true' },
      el('div', { class: 'kd-ribbon-line' }),
      x.steps.map((s, i) => el('span', { class: 'kd-dot', style: `left:${((s.at - y0) / span) * 100}%`, 'data-i': i })),
      el('span', { class: 'kd-ribbon-end kd-ribbon-a' }, yearText(y0)), el('span', { class: 'kd-ribbon-end kd-ribbon-b' }, yearText(y1)));
    const prev = el('button', { type: 'button', class: 'kd-nav', onclick: () => move(-1), 'aria-label': 'Föregående' }, '◀');
    const next = el('button', { type: 'button', class: 'kd-nav kd-next', onclick: () => move(1) }, 'Nästa ▶');
    const count = el('span', { class: 'kd-count' });
    const exit = el('button', { type: 'button', class: 'kd-exit', onclick: () => go(`?klass=${x.id}`) }, 'Avsluta');
    const qr = el('div', { class: 'kd-qr', hidden: true, onclick: () => (qr.hidden = true) });
    layer.replaceChildren(
      el('div', { class: 'kd-top' }, el('div', {}, yearEl, lessonEl), el('div', { class: 'kd-top-r' }, codeEl, exit, el('span', { class: 'kr-proto' }, 'Prototyp'))),
      stage,
      el('div', { class: 'kd-bottom' }, ribbon, el('div', { class: 'kd-controls' }, count, prev, next)),
      qr,
      el('p', { class: 'kd-keys' }, 'Tangenter: → eller PageDown nästa · ← föregående · Q elevkod · S svar · F helskärm'));

    function showQr() {
      const m = ms[at];
      const url = studentUrl(x.id, m.i + 1);
      const q = encodeForScreen(url);
      qr.replaceChildren(el('div', { class: 'kd-qr-card' },
        el('p', { class: 'kd-qr-h' }, 'Följ med på din egen skärm'),
        el('div', { class: 'kd-qr-code', html: q ? qrSvg(q, { label: 'QR-kod' }) : '' }),
        el('p', { class: 'kd-qr-code-text' }, `${code}${m.i + 1}`),
        el('p', { class: 'kd-qr-url' }, `Skriv koden på ${shortAddr()}…`),
        el('p', { class: 'kr-fine' }, 'Tryck var som helst för att stänga')));
      qr.hidden = false;
    }

    let guessing = false; // globen står i gissläget och behöver flyga till steget när det visas
    function move(d) {
      const n = Math.max(0, Math.min(ms.length - 1, at + d));
      if (n === at) return;
      at = n; show();
    }

    function show() {
      clearInterval(timer); timer = null;
      const m = ms[at], s = x.steps[m.i];
      history.replaceState(null, '', `${location.pathname}?klass=${x.id}&roll=duk&s=${m.i + 1}${state.gissa ? '' : '&gissa=0'}${location.hash}`);
      if (m.phase === 'gissa') {
        // Året visas, men inte platsen: globen står kvar vid förra steget, utzoomad
        const tl = app.tour.app.timeline;
        tl.pause(); tl.year = s.at;
        const from = m.i > 0 ? x.steps[m.i - 1].camera : { lat: 20, lon: 15 };
        app.globe.flyTo(from.lat, from.lon); app.globe.setZoom(1);
        app.select?.(null, false);
        guessing = true;
      } else if (app.tour.index !== m.i || guessing) {
        app.tour.go(m.i);
        guessing = false;
      }
      // Kortet står till vänster: klotet flyttas åt höger så att stegets plats syns bredvid kortet (i smal skärm uppåt i stället)
      const wide = !matchMedia('(max-width: 760px)').matches;
      const side = (m.phase === 'beratta' || m.phase === 'gissa') && wide;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        app.globe?.setViewShift?.(side ? -Math.round(Math.min(860, window.innerWidth * 0.62) / 2) : 0);
        app.globe?.setViewLift?.(!wide && m.phase === 'beratta' ? Math.round(window.innerHeight * 0.12) : 0);
      }));
      yearEl.replaceChildren(el('span', { class: 'kd-year-n' }, formatYear(Math.round(s.at))), el('span', { class: 'kd-year-e' }, s.at > 0 ? 'e.Kr.' : ''));
      codeEl.replaceChildren(el('span', { class: 'kd-code-l' }, 'Följ med'), el('span', { class: 'kd-code-c' }, `${code}${m.i + 1}`));
      count.textContent = m.phase === 'exit' || m.phase === 'slut' ? 'Slut på lektionen' : `Steg ${m.i + 1} av ${x.steps.length}`;
      for (const dot of ribbon.querySelectorAll('.kd-dot')) {
        const i = +dot.dataset.i;
        dot.classList.toggle('is-now', i === m.i); dot.classList.toggle('is-done', i < m.i);
      }
      prev.disabled = at === 0; next.hidden = at === ms.length - 1;
      root.dataset.kdPhase = m.phase;
      if (m.phase === 'gissa') stage.replaceChildren(el('div', { class: 'kd-card kd-gissa' },
        el('p', { class: 'kd-phase' }, `Steg ${m.i + 1} · Gissa`),
        el('h1', { class: 'kd-big' }, `År ${formatYear(Math.round(s.at))}. Var på jorden är vi nu?`),
        el('p', { class: 'kd-sub' }, 'Kom fram och peka på globen, eller säg en världsdel. Tryck Nästa så flyger globen dit.')));
      else if (m.phase === 'beratta') stage.replaceChildren(el('div', { class: 'kd-card' },
        el('p', { class: 'kd-phase' }, [t(s.chapter), s.status === 'omtvistat' ? 'Forskare är inte överens' : ''].filter(Boolean).join(' · ') || `Steg ${m.i + 1}`),
        el('h1', { class: 'kd-title' }, t(s.title)),
        el('div', { class: 'kd-text' }, paras(t(s.text))),
        el('div', { class: 'kd-links' },
          s.open ? el('button', { type: 'button', class: 'kd-link', onclick: () => document.getElementById('tour-read')?.click() }, 'Öppna händelsen') : null,
          el('button', { type: 'button', class: 'kd-link', onclick: () => document.getElementById('tour-sources')?.click() }, 'Källor'))));
      else if (m.phase === 'samtal') stage.replaceChildren(talk(t(s.question), s.answer, `Steg ${m.i + 1} · Samtal`));
      else if (m.phase === 'exit') stage.replaceChildren(talk(t(x.lesson.exitTicket), x.lesson.exitAnswer, 'Exit ticket · skriv på egen skärm eller lapp', true));
      else stage.replaceChildren(el('div', { class: 'kd-card kd-slut' },
        el('p', { class: 'kd-phase' }, 'Klart'),
        el('h1', { class: 'kd-title' }, t(x.title)),
        el('p', { class: 'kd-sub' }, `${x.steps.length} steg från ${yearText(x.steps[0].at)} till ${yearText(x.steps.at(-1).at)}.`),
        el('div', { class: 'kd-links' },
          el('button', { type: 'button', class: 'kr-btn', onclick: () => go(`?klass=${x.id}`) }, 'Tillbaka till planen'),
          el('button', { type: 'button', class: 'kr-btn', onclick: () => { stopTour(); location.href = location.pathname; } }, 'Fri glob'))));
    }

    function talk(question, answer, label, exitTicket = false) {
      const ans = el('div', { class: 'kd-answer', hidden: true },
        el('p', { class: 'kd-phase' }, 'Ett möjligt svar'), el('p', {}, t(answer?.text) || ''));
      const clock = el('span', { class: 'kd-clock', 'aria-live': 'polite' });
      const epa = [['Själv', 60], ['Par', 120], ['Alla', 0]];
      const btns = epa.map(([name, sec], k) => el('button', { type: 'button', class: 'kd-epa', onclick: e => run(k, e.currentTarget) },
        el('span', { class: 'kd-epa-n' }, `${k + 1}. ${name}`), el('span', { class: 'kd-epa-t' }, sec ? `${sec / 60} min` : 'samtal')));
      function run(k, b) {
        clearInterval(timer); timer = null;
        for (const o of btns) o.classList.toggle('is-on', o === b);
        let left = epa[k][1];
        const tick = () => { clock.textContent = left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : (epa[k][1] ? 'Tiden är slut' : 'Dela med klassen'); };
        tick();
        if (left) timer = setInterval(() => { left = Math.max(0, left - 1); tick(); if (!left) { clearInterval(timer); timer = null; } }, 1000);
      }
      const reveal = el('button', { type: 'button', class: 'kr-btn kd-reveal', onclick: () => { ans.hidden = !ans.hidden; reveal.textContent = ans.hidden ? 'Visa ett möjligt svar (S)' : 'Dölj svaret (S)'; } }, 'Visa ett möjligt svar (S)');
      return el('div', { class: `kd-card kd-talk${exitTicket ? ' kd-exitt' : ''}` },
        el('p', { class: 'kd-phase' }, label),
        el('h1', { class: 'kd-q' }, question),
        el('div', { class: 'kd-epa-row' }, btns, clock),
        answer ? reveal : null, ans);
    }

    const onKey = e => {
      if (state?.view !== 'duk') return document.removeEventListener('keydown', onKey);
      if (e.target.closest?.('input, textarea')) return;
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); move(1); }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); move(-1); }
      else if (e.key === 'q' || e.key === 'Q') { qr.hidden ? showQr() : (qr.hidden = true); }
      else if (e.key === 's' || e.key === 'S') layer.querySelector('.kd-reveal')?.click();
      else if (e.key === 'f' || e.key === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); }
      else if (e.key === 'Escape' && !qr.hidden) { qr.hidden = true; e.stopPropagation(); }
    };
    document.addEventListener('keydown', onKey, true);
    // Vänta tills turen har startat och flugit, sedan första ögonblicket
    setTimeout(show, 50);
  }

  // ---------- Elevens skärm ----------
  function renderElev() {
    const x = byId(state.id), n = x.steps.length;
    let i = Math.max(0, Math.min(n, state.s - 1)); // i === n: exit ticket
    startTour(x.id, Math.min(state.s, n), false);
    const answers = new Map(); // bara i minnet: försvinner när fliken stängs
    const code = codes.get(x.id);
    const head = el('div', { class: 'ke-head' },
      el('span', { class: 'ke-code' }, code), el('span', { class: 'ke-count' }),
      el('button', { type: 'button', class: 'ke-leave', onclick: () => go('?klass') }, 'Lämna'));
    const body = el('div', { class: 'ke-body' });
    const prev = el('button', { type: 'button', class: 'kr-btn', onclick: () => step(-1) }, '← Föregående');
    const next = el('button', { type: 'button', class: 'kr-btn kr-primary', onclick: () => step(1) }, 'Nästa →');
    const big = el('div', { class: 'ke-bigview', hidden: true, onclick: () => (big.hidden = true) });
    layer.replaceChildren(el('div', { class: 'ke-sheet' }, head, body, el('div', { class: 'ke-nav' }, prev, next)), big, el('span', { class: 'kr-proto ke-proto' }, 'Prototyp'));

    function step(d) { i = Math.max(0, Math.min(n, i + d)); show(); body.scrollTop = 0; }
    function gloss(s) {
      const hay = [t(s.title), t(s.text), t(s.question)].join(' ').toLowerCase();
      return (x.lesson.glossary ?? []).filter(g => hay.includes(t(g.term).toLowerCase()));
    }
    function task(key, question, answer) {
      const ta = el('textarea', { class: 'ke-ta', rows: 4, placeholder: 'Skriv ditt svar här', 'aria-label': 'Ditt svar' });
      ta.value = answers.get(key) ?? '';
      ta.addEventListener('input', () => answers.set(key, ta.value));
      return el('section', { class: 'ke-task' },
        el('p', { class: 'ke-task-l' }, key === 'exit' ? 'Exit ticket' : 'Fundera och prata i par'),
        el('p', { class: 'ke-task-q' }, question),
        ta,
        el('p', { class: 'kr-fine' }, 'Det du skriver sparas inte och skickas inte. Det försvinner när du stänger fliken.'),
        el('div', { class: 'ke-task-row' },
          el('button', { type: 'button', class: 'kr-btn', onclick: () => { big.replaceChildren(el('p', {}, ta.value || '…'), el('span', { class: 'kr-fine' }, 'Visa skärmen för läraren. Tryck för att stänga.')); big.hidden = false; } }, 'Visa stort')),
        answer ? el('details', { class: 'ke-ans' }, el('summary', {}, 'Jämför med ett möjligt svar (när läraren säger till)'), el('p', {}, t(answer.text))) : null);
    }
    function show() {
      history.replaceState(null, '', `${location.pathname}?k=${code}${Math.min(i + 1, n)}${location.hash}`);
      head.querySelector('.ke-count').textContent = i < n ? `Steg ${i + 1} av ${n}` : 'Sista frågan';
      prev.disabled = i === 0; next.disabled = i === n || (i === n - 1 && !x.lesson.exitTicket);
      if (i < n) {
        const s = x.steps[i];
        if (app.tour.index !== i || !app.tour.tour) app.tour.go(i);
        const g = gloss(s);
        body.replaceChildren(...[
          el('p', { class: 'ke-year' }, yearText(s.at), s.chapter ? el('span', { class: 'ke-chapter' }, ` · ${t(s.chapter)}`) : null),
          el('h1', { class: 'ke-title' }, t(s.title)),
          el('div', { class: 'ke-text' }, paras(t(s.text))),
          s.status === 'omtvistat' ? el('p', { class: 'ke-status' }, 'Här är forskare inte överens.') : null,
          g.length ? el('div', { class: 'ke-gloss' }, el('p', { class: 'ke-task-l' }, 'Ord'), g.map(w => el('details', {}, el('summary', {}, t(w.term)), el('p', {}, t(w.text))))) : null,
          s.question ? task(s.id, t(s.question), s.answer) : null].filter(Boolean));
      } else {
        body.replaceChildren(el('h1', { class: 'ke-title' }, 'Innan du går'), task('exit', t(x.lesson.exitTicket), null));
      }
      // Globen syns i övre delen: lyft klotet så att stegets plats hamnar ovanför arket
      const sheet = layer.querySelector('.ke-sheet');
      if (matchMedia('(max-width: 760px)').matches) lift(Math.round(window.innerHeight * 0.26));
      else app.globe?.setViewShift?.(Math.round((sheet?.offsetWidth ?? 0) / 2));
    }
    setTimeout(show, 50);
  }

  render();
}
