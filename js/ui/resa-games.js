// Tidsresenären (#472): småspelen. Vilket jobb det blir lottas vid landningen. Allt räknas ur händelsernas år, platser
// och bilder; här skrivs inga fakta. Varje spel ger { kind, el, postcard } och anropar done({ points, facit, events }) en gång.
import { t, formatEventTime, formatYear } from '../model.js';
import { LANG } from '../i18n.js';
import { ui } from '../i18n.js';
import { job, reward, orderSet, courierResult, shuffledTiles, memorySet, baseLang, languageOptions, makeVault, vaultStep, vaultCaught, guardAt, isLit, VAULT, duelSet, digSet, yearFromSlider, sliderFromYear, ageOf, regionOf, trackerSet, trackerPoints, summaryClue, whereWhenResult, controlSet, quickTasks } from '../resa-rules.js';
import { node, icon } from './resa-dom.js';

const line = e => `${t(e.title)}: ${formatEventTime(e)}`;
const SVG = 'http://www.w3.org/2000/svg';
const NOW = new Date().getFullYear();
const AGE_KEY = { early: 'resa.ageEarly', middle: 'resa.ageMiddle', late: 'resa.ageLate' };
const svg = (tag, attrs) => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

/** Årsreglaget med stegknappar. Delas av gissningen vid landningen och Var och när. */
export function yearPicker() {
  const slider = node('input', 'resa-slider');
  slider.type = 'range';
  slider.min = 0;
  slider.max = 1000;
  slider.value = sliderFromYear(1000, NOW);
  slider.setAttribute('aria-label', ui('resa.guessLabel'));
  const value = node('p', 'resa-year');
  let year = 1000;
  const draw = () => {
    value.textContent = formatYear(year);
    slider.setAttribute('aria-valuetext', formatYear(year));
  };
  slider.addEventListener('input', () => { year = yearFromSlider(+slider.value, NOW); draw(); });
  const steps = node('div', 'resa-steps');
  for (const step of [-100, -10, 10, 100]) {
    const b = node('button', null, `${step > 0 ? '+' : '−'}${Math.abs(step)}`);
    b.type = 'button';
    b.addEventListener('click', () => { year = Math.min(NOW, year + step); slider.value = sliderFromYear(year, NOW); draw(); });
    steps.append(b);
  }
  draw();
  return { parts: [value, slider, steps], slider, get year() { return year; } };
}

/** När är du? och Vad hände samtidigt? */
function choice({ here, stops, config, button, done }, kind) {
  const q = job(config, stops, here, kind === 'meanwhile' ? 1 : 2);
  const el = node('div');
  el.append(node('p', 'intro-text', ui(q.kind === 'when' ? 'resa.jobWhen' : 'resa.jobMeanwhile', { title: t(here.title), time: formatEventTime(here) })));
  const options = node('div', 'intro-choices');
  for (const e of q.options) {
    options.append(button(q.kind === 'when' ? formatEventTime(e) : t(e.title), null, () => done({
      points: reward(q, e), facit: q.kind === 'when' ? [line(here)] : [line(here), line(q.answer)],
      events: [here, q.answer],
    })));
  }
  el.append(options);
  return { kind: q.kind, el, postcard: true };
}

/** Arkivet har rasat: tryck händelserna i tidsordning, äldst först. */
function order(ctx) {
  const set = orderSet(ctx.stops, ctx.here);
  if (!set) return choice(ctx, 'when');
  const el = node('div');
  el.append(node('p', 'intro-text', ui('resa.orderTask')));
  const options = node('div', 'intro-choices');
  const picked = [];
  for (const e of set.options) {
    const b = ctx.button(t(e.title), null, () => {
      b.disabled = true;
      picked.push(e);
      b.querySelector('.resa-label').prepend(`${picked.length}. `);
      if (picked.length < set.answer.length) { options.querySelector('button:not([disabled])')?.focus(); return; }
      const right = picked.filter((p, i) => p === set.answer[i]).length;
      ctx.done({ points: right === set.answer.length ? 3 : 0, facit: set.answer.map(line), events: set.answer });
    });
    options.append(b);
  }
  el.append(options);
  return { kind: 'order', el, postcard: true };
}

/** Kuriren: tryck på kartan där paketet ska lämnas. Med tangentbord: pilarna flyttar siktet, Enter lämnar. */
function courier({ here, stops, data, done }) {
  const others = stops.filter(e => e.id !== here.id);
  const target = others[Math.floor(Math.random() * others.length)];
  const el = node('div');
  el.append(node('p', 'intro-text', ui('resa.courierTask', { place: t(target.place) })));
  const result = node('div');
  let over = false;
  const world = worldMap(data, (x, y) => {
    if (over) return;
    over = true;
    world.look(null);
    world.setAim(x, y);
    world.target(target);
    const { km, points } = courierResult(target, world.lonLat(x, y));
    const next = node('button', 'intro-choice resa-choice', ui('resa.continue'));
    next.type = 'button';
    next.addEventListener('click', () => done({
      points, facit: [ui('resa.courierFacit', { place: t(target.place), km: Math.round(km / 100) * 100 }), line(here)], events: [here, target],
    }));
    result.replaceChildren(next);
    next.focus({ preventScroll: true });
  });
  el.append(world.map, world.zoomOut, result);
  return { kind: 'courier', el, postcard: false }; // kartan ska synas utan att rulla
}

/** Kartan som kan zoomas: första trycket zoomar in, nästa sätter punkten. Med tangentbord: pilar och Enter. */
function worldMap(data, onPlace) {
  const { width: W, height: H, path } = data.land;
  const map = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'resa-map', tabindex: '0', role: 'button', 'aria-label': ui('resa.courierKeys') });
  const dot = (cls, x, y) => map.appendChild(svg('circle', { class: cls, cx: x, cy: y, r: 55, 'vector-effect': 'non-scaling-stroke' }));
  map.append(svg('path', { d: path }));
  const aim = dot('resa-aim', W / 2, H / 2);
  const ZOOM = 4;
  let view = null; // view: det inzoomade fönstret
  const zoomOut = node('button', 'link-btn', ui('resa.zoomOut'));
  zoomOut.type = 'button';
  zoomOut.hidden = true;
  const setAim = (x, y) => {
    aim.setAttribute('cx', x);
    aim.setAttribute('cy', y);
  };
  const look = next => {
    view = next;
    map.setAttribute('viewBox', view ? `${view.x} ${view.y} ${W / ZOOM} ${H / ZOOM}` : `0 0 ${W} ${H}`);
    for (const c of map.querySelectorAll('circle')) c.setAttribute('r', view ? 55 / ZOOM : 55);
    zoomOut.hidden = !view;
  };
  const zoomIn = (x, y) => {
    setAim(x, y);
    look({ x: Math.max(0, Math.min(W - W / ZOOM, x - W / ZOOM / 2)), y: Math.max(0, Math.min(H - H / ZOOM, y - H / ZOOM / 2)) });
  };
  zoomOut.addEventListener('click', () => { look(null); map.focus({ preventScroll: true }); });
  const press = (x, y) => (view ? onPlace(x, y) : zoomIn(x, y));
  map.addEventListener('click', e => {
    const box = map.getBoundingClientRect();
    const fx = (e.clientX - box.left) / box.width, fy = (e.clientY - box.top) / box.height;
    press(view ? view.x + fx * W / ZOOM : fx * W, view ? view.y + fy * H / ZOOM : fy * H);
  });
  map.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const x = +aim.getAttribute('cx'), y = +aim.getAttribute('cy');
    if (step) {
      e.preventDefault();
      const scale = view ? ZOOM : 1;
      const nx = Math.max(0, Math.min(W, x + step[0] * W / 72 / scale)), ny = Math.max(0, Math.min(H, y + step[1] * H / 36 / scale));
      if (view) zoomIn(nx, ny); else setAim(nx, ny);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      press(x, y);
    }
  });
  const point = e => {
    const [lon, lat] = e.location.coordinates;
    return [(lon + 180) / 360 * W, (90 - lat) / 180 * H];
  };
  return {
    map, zoomOut, look, setAim, W, H, point,
    lonLat: (x, y) => [x / W * 360 - 180, 90 - y / H * 180],
    target: e => { const [x, y] = point(e); dot('resa-target', x, y); },
  };
}

/** Vykortet har gått sönder: byt plats på bitarna två och två tills bilden är hel. */
function puzzle({ here, done, credit }) {
  const SIZE = 3, MAX_MOVES = 14;
  const tiles = shuffledTiles(SIZE * SIZE);
  const el = node('div');
  el.append(node('p', 'intro-text', ui('resa.puzzleTask')));
  const board = node('div', 'resa-puzzle');
  const count = node('p', 'resa-count');
  let first = null, moves = 0, over = false;
  const finish = points => { over = true; done({ points, facit: [line(here)], events: [here] }); };
  const draw = () => {
    count.textContent = ui('resa.moves', { n: moves, max: MAX_MOVES });
    [...board.children].forEach((b, i) => {
      const v = tiles[i];
      b.style.backgroundPosition = `${(v % SIZE) * 50}% ${Math.floor(v / SIZE) * 50}%`;
      b.setAttribute('aria-label', ui('resa.piece', { n: v + 1, pos: i + 1 }));
      b.setAttribute('aria-pressed', String(first === i));
    });
  };
  for (let i = 0; i < SIZE * SIZE; i++) {
    const b = node('button');
    b.type = 'button';
    b.style.backgroundImage = `url("${here.image.file}")`;
    b.addEventListener('click', () => {
      if (over) return;
      if (first == null) { first = i; draw(); return; }
      if (first !== i) { [tiles[first], tiles[i]] = [tiles[i], tiles[first]]; moves++; }
      first = null;
      draw();
      if (tiles.every((v, j) => v === j)) finish(moves <= 8 ? 3 : 1);
      else if (moves >= MAX_MOVES) finish(0);
    });
    board.append(b);
  }
  draw();
  const skip = node('button', 'link-btn', ui('resa.giveUp'));
  skip.type = 'button';
  skip.addEventListener('click', () => { if (!over) finish(0); });
  el.append(board, credit(here), count, skip);
  return { kind: 'puzzle', el, postcard: false };
}

/** Fotografen har blandat ihop bilderna: vänd två kort och para ihop bild och plats. */
function memory(ctx) {
  const set = memorySet(ctx.stops, ctx.here);
  if (!set) return choice(ctx, 'when');
  const el = node('div');
  el.append(node('p', 'intro-text', ui('resa.memoryTask')));
  const board = node('div', 'resa-memory');
  const cards = set.flatMap(e => [{ e, photo: true }, { e, photo: false }]);
  const order = shuffledTiles(cards.length);
  const MAX_MISSES = 6;
  let open = [], misses = 0, pairs = 0;
  const count = node('p', 'resa-count', ui('resa.misses', { n: 0, max: MAX_MISSES }));
  for (const i of order) {
    const card = cards[i];
    const b = node('button', null, '?');
    b.type = 'button';
    b.setAttribute('aria-label', ui('resa.hidden'));
    b.addEventListener('click', () => {
      if (open.length === 2 || open.some(o => o.b === b) || b.dataset.done) return;
      if (card.photo) {
        const img = node('img');
        img.src = card.e.image.file;
        img.alt = ui('resa.photoAlt', { place: t(card.e.place) });
        b.replaceChildren(img);
        b.removeAttribute('aria-label');
      } else {
        b.textContent = t(card.e.place);
        b.removeAttribute('aria-label');
      }
      open.push({ b, card });
      if (open.length < 2) return;
      const [x, y] = open;
      if (x.card.e === y.card.e) {
        x.b.dataset.done = y.b.dataset.done = 'true';
        open = [];
        if (++pairs === set.length) ctx.done({ points: misses <= 3 ? 3 : 1, facit: set.map(line), events: set });
        return;
      }
      count.textContent = ui('resa.misses', { n: ++misses, max: MAX_MISSES });
      if (misses >= MAX_MISSES) { ctx.done({ points: 0, facit: set.map(line), events: set }); return; }
      setTimeout(() => {
        for (const o of [x, y]) { o.b.textContent = '?'; o.b.setAttribute('aria-label', ui('resa.hidden')); }
        open = [];
      }, 1200);
    });
    board.append(b);
  }
  el.append(board, count, ...set.map(ctx.credit)); // bildernas upphov ska synas medan de visas
  return { kind: 'memory', el, postcard: false };
}

const languageName = code => new Intl.DisplayNames([LANG], { type: 'language' }).of(baseLang(code));
const pick = list => list[Math.floor(Math.random() * list.length)];

/** Fyra språk att välja mellan. */
function languageButtons(ctx, answer, list, onPick) {
  const options = node('div', 'intro-choices');
  for (const code of languageOptions(answer, list)) {
    options.append(ctx.button(languageName(code), null, () => onPick(code === baseLang(answer))));
  }
  return options;
}

/** Språkörat: lyssna på ett klipp ur en händelse och gissa språket. */
function ear(ctx) {
  // Helst ett klipp man inte har hört, och ett språk i taget lika ofta oavsett hur många klipp det har
  const fresh = ctx.clips.filter(c => !ctx.heard.has(c.file));
  const pool = fresh.length ? fresh : ctx.clips;
  const lang = pick([...new Set(pool.map(c => c.lang))]);
  const clip = pick(pool.filter(c => c.lang === lang));
  ctx.heard.add(clip.file);
  const el = node('div');
  const audio = new Audio(clip.file);
  audio.preload = 'none';
  const play = node('button', 'resa-listen');
  play.type = 'button';
  play.append(icon('play'), node('span', null, ui('resa.listen')));
  const playing = on => { ctx.duck?.(on); play.classList.toggle('is-playing', on); play.setAttribute('aria-pressed', String(on)); };
  for (const [event, on] of [['play', true], ['pause', false], ['ended', false]]) audio.addEventListener(event, () => playing(on));
  play.addEventListener('click', () => {
    if (audio.paused) { audio.currentTime = 0; audio.play().catch(() => playing(false)); } else audio.pause();
  });
  playing(false);
  const source = ctx.data.srcById[clip.source];
  const stop = () => audio.pause();
  el.append(node('p', 'intro-text', ui('resa.earTask')), play, languageButtons(ctx, clip.lang, [...ctx.config.languages, ...ctx.clips.map(c => c.lang)], right => stop() || ctx.done({
    points: right ? 3 : 0,
    // Upphovet visas efter svaret, eftersom det kan avslöja språket
    facit: [`”${clip.text}” – ${languageName(clip.lang)}`, [clip.speaker, t(source?.license)].filter(Boolean).join(' · ')],
    events: [{ sources: [clip.source] }],
  })));
  return { kind: 'ear', el, postcard: false, stop };
}

/** Den okända skriften: vilket språk är citatet skrivet på? */
function quote(ctx) {
  const q = pick(ctx.quotes);
  const el = node('div');
  const text = node('blockquote', 'resa-quote', q.original.text);
  text.lang = q.original.lang;
  el.append(node('p', 'intro-text', ui('resa.quoteTask')), text,
    languageButtons(ctx, q.original.lang, ctx.quotes.map(x => x.original.lang), right => ctx.done({
      points: right ? 3 : 0, facit: [languageName(q.original.lang), t(q.translation)], events: [{ sources: q.sources }],
    })));
  return { kind: 'quote', el, postcard: false };
}

/** Ryktet på torget: sant eller bara ett rykte? Ur data/missuppfattningar.json. */
function rumor(ctx) {
  const m = pick(ctx.myths);
  const isTrue = !!m.trueClaim && Math.random() < 0.5;
  const el = node('div');
  el.append(node('p', 'intro-text', ui('resa.rumorTask')), node('blockquote', 'resa-quote', t(isTrue ? m.trueClaim : m.claim)));
  const options = node('div', 'intro-choices');
  for (const said of [true, false]) {
    options.append(ctx.button(ui(said ? 'resa.true' : 'resa.false'), null, () => ctx.done({
      points: said === isTrue ? 3 : 0, facit: [t(m.truth)], events: [{ sources: m.sources }],
    })));
  }
  el.append(options);
  return { kind: 'rumor', el, postcard: false };
}

// Ljusarkivets figurer, ritade i kod. Färgerna sätts i css/style.css.
const ART = {
  player: '<svg viewBox="0 0 48 48"><path class="v-coat" d="M11 43c1-13 6-19 13-19s12 6 13 19z"/><circle class="v-skin" cx="24" cy="18" r="9"/><path class="v-cap" d="M13 16c0-13 22-13 22 0z"/><path class="v-brim" d="M12 16h27"/><circle class="v-eye" cx="21" cy="19" r="1.4"/><circle class="v-eye" cx="27" cy="19" r="1.4"/><path class="v-scroll" d="M15 31l17-5 3 8-17 5z"/><path class="v-seal" d="M24 30l4-1 1 4-4 1z"/></svg>',
  guard: '<svg viewBox="0 0 48 48"><g class="v-facing"><path class="v-arrow" d="M38 16l9 8-9 8z"/></g><path class="v-leg" d="M18 36l-3 8M30 36l3 8"/><path class="v-metal" d="M17 9h14l-2-5H19z"/><path class="v-metal" d="M12 12h24l-2 25H14z"/><circle class="v-glass" cx="24" cy="24" r="8.5"/><circle class="v-core" cx="24" cy="24" r="3.5"/><path class="v-rivet" d="M16 16h.1M32 16h.1M17 33h.1M31 33h.1"/></svg>',
  door: '<svg viewBox="0 0 48 48"><path class="v-frame" d="M7 46V20C7 9 14 3 24 3s17 6 17 17v26z"/><path class="v-leaf" d="M12 46V21c0-8 5-13 12-13s12 5 12 13v25z"/><path class="v-plank" d="M24 8v38M13 27h22"/><circle class="v-knob" cx="30" cy="33" r="2.6"/></svg>',
  ghost: '<svg viewBox="0 0 48 48"><path class="v-ghost" d="M17 9h14l-2-5H19zM12 12h24l-2 25H14z"/><circle class="v-ghost" cx="24" cy="24" r="8"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 7-10 13z"/></svg>',
};
const art = (name, className) => {
  const el = node('span', className);
  el.innerHTML = ART[name]; // fast teckning ur listan ovan, ingen data
  el.setAttribute('aria-hidden', 'true');
  return el;
};

/** Ljusarkivet: smyg dokumentet till dörren. Ett tryck är ett drag; lampvakterna går ett steg för varje drag. */
function vault({ done }) {
  const maze = makeVault();
  const { cols, rows, start, goal } = VAULT;
  const el = node('div', 'resa-sneak');
  const legend = node('ul', 'resa-vault-legend');
  for (const [name, key] of [['player', 'vaultYou'], ['guard', 'vaultLamp'], ['ghost', 'vaultNext'], ['door', 'vaultDoor']]) {
    const item = node('li', name === 'ghost' ? 'is-next' : null);
    item.append(art(name, 'resa-vault-key'), node('span', null, ui(`resa.${key}`)));
    legend.append(item);
  }
  const hearts = node('p', 'resa-vault-hearts');
  hearts.setAttribute('role', 'img');
  const status = node('p', 'resa-vault-status', ui('resa.vaultStart'));
  status.setAttribute('role', 'status');
  const board = node('div', 'resa-vault');
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', ui('resa.vaultKeys'));
  const place = (piece, cell) => {
    piece.style.setProperty('--x', cell % cols);
    piece.style.setProperty('--y', Math.floor(cell / cols));
  };
  let at = start, turn = 0, moves = 0, lives = 3, busy = false;
  const cells = [...Array(cols * rows)].map((_, i) => {
    const b = node('button', 'resa-vault-cell');
    b.type = 'button';
    b.addEventListener('click', () => move(i));
    board.append(b);
    return b;
  });
  const door = art('door', 'resa-vault-piece is-door');
  place(door, goal);
  const ghosts = maze.guards.map(() => art('ghost', 'resa-vault-piece is-ghost'));
  const guards = maze.guards.map(() => art('guard', 'resa-vault-piece is-guard'));
  const player = art('player', 'resa-vault-piece is-player');
  board.append(door, ...ghosts, ...guards, player);
  const near = i => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(step => vaultStep(at, step) === i);

  const draw = () => {
    const next = maze.guards.map(g => guardAt(g, turn + 1));
    maze.guards.forEach((g, n) => {
      const now = guardAt(g, turn);
      place(guards[n], now);
      place(ghosts[n], next[n]);
      guards[n].classList.toggle('is-left', next[n] < now);
    });
    place(player, at);
    cells.forEach((cell, i) => {
      const lit = isLit(maze, i, turn), soon = next.includes(i), open = !busy && near(i);
      cell.className = ['resa-vault-cell', (i % cols + Math.floor(i / cols)) % 2 ? 'is-odd' : '', lit ? 'is-lit' : '', soon ? 'is-next' : '', open && i !== at ? 'is-open' : ''].filter(Boolean).join(' ');
      cell.tabIndex = open ? 0 : -1;
      cell.setAttribute('aria-disabled', String(!open));
      const what = [i === at ? 'vaultYou' : null, lit ? 'vaultLamp' : null, soon ? 'vaultNext' : null, i === goal ? 'vaultDoor' : null].filter(Boolean);
      cell.setAttribute('aria-label', ui('resa.vaultSquare', { row: Math.floor(i / cols) + 1, col: i % cols + 1, what: (what.length ? what : ['vaultFree']).map(k => ui(`resa.${k}`)).join(', ') }));
    });
    hearts.replaceChildren(...[0, 1, 2].map(n => art('heart', n < lives ? 'is-full' : 'is-empty')));
    hearts.setAttribute('aria-label', ui('resa.vaultHearts', { n: lives }));
  };
  const say = (key, tone) => { status.textContent = ui(`resa.${key}`); status.dataset.tone = tone ?? ''; };
  const finish = points => done({ points, facit: [ui(points ? 'resa.vaultOut' : 'resa.vaultCaught')], events: [] });
  const move = to => {
    if (busy || !near(to)) return;
    const seen = vaultCaught(maze, to, turn);
    const focused = board.contains(document.activeElement);
    at = to;
    turn++;
    moves++;
    if (seen) {
      lives--;
      busy = true;
      draw();
      board.classList.add('is-caught');
      say(lives ? 'vaultHit' : 'vaultCaught', 'bad');
      setTimeout(() => {
        if (!lives) return finish(0);
        board.classList.remove('is-caught');
        at = start;
        busy = false;
        draw();
        if (focused) cells[at].focus({ preventScroll: true });
      }, 1100);
      return;
    }
    if (at === goal) {
      busy = true;
      draw();
      board.classList.add('is-won');
      say('vaultOut', 'good');
      setTimeout(() => finish(moves <= maze.par + 3 ? 3 : 1), 900);
      return;
    }
    say('vaultMoved');
    draw();
    if (focused) cells[at].focus({ preventScroll: true });
  };
  const wait = node('button', 'resa-vault-wait', ui('resa.wait'));
  wait.type = 'button';
  wait.addEventListener('click', () => move(at));
  el.addEventListener('keydown', e => {
    const step = { ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = vaultStep(at, step);
    if (to != null) move(to);
  });
  draw();
  el.append(node('p', 'intro-text resa-vault-goal', ui('resa.vaultTask')), legend, hearts, board, status, wait);
  return { kind: 'vault', el, postcard: false };
}

/** Vem är äldst? Tre snabba dueller. */
function oldest(ctx) {
  const pairs = duelSet(ctx.stops);
  const el = node('div');
  const count = node('p', 'resa-count');
  count.setAttribute('role', 'status');
  const options = node('div', 'intro-choices');
  let round = 0, right = 0;
  const draw = () => {
    count.textContent = ui('resa.round', { n: round + 1, goal: pairs.length });
    options.replaceChildren(...pairs[round].map(e => ctx.button(t(e.title), t(e.place), () => {
      if (e.start === Math.min(...pairs[round].map(x => x.start))) right++;
      if (++round < pairs.length) { draw(); options.querySelector('button').focus({ preventScroll: true }); return; }
      ctx.done({ points: right === pairs.length ? 3 : right === pairs.length - 1 ? 1 : 0, facit: pairs.flat().map(line), events: pairs.flat() });
    })));
  };
  draw();
  el.append(node('p', 'intro-text', ui('resa.oldestTask')), count, options);
  return { kind: 'oldest', el, postcard: false };
}

/** Utgrävningen: borsta fram bilden ruta för ruta och säg vad det är. Färre rutor ger mer lön. */
function dig(ctx) {
  const set = digSet(ctx.stops, ctx.visited, ctx.here);
  const el = node('div');
  const frame = node('div', 'resa-dig');
  const picture = node('img');
  picture.src = set.target.image.file;
  picture.alt = ui('resa.coveredPicture');
  const soil = node('div', 'resa-soil');
  const count = node('p', 'resa-count', ui('resa.dug', { n: 0 }));
  count.setAttribute('role', 'status');
  let dug = 0;
  for (let i = 0; i < 16; i++) {
    const tile = node('button');
    tile.type = 'button';
    tile.setAttribute('aria-label', ui('resa.brush', { n: i + 1 }));
    tile.addEventListener('click', () => { tile.disabled = true; count.textContent = ui('resa.dug', { n: ++dug }); });
    soil.append(tile);
  }
  frame.append(picture, soil);
  const options = node('div', 'intro-choices');
  for (const e of set.options) {
    options.append(ctx.button(t(e.title), null, () => ctx.done({
      points: e !== set.target ? 0 : dug <= 5 ? 3 : 1, facit: [line(set.target)], events: [set.target],
    })));
  }
  el.append(node('p', 'intro-text', ui('resa.digTask')), frame, ctx.credit(set.target), count, options);
  return { kind: 'dig', el, postcard: false };
}

/** En rad instruktion med en liten teckning som visar vad man gör. */
function task(key, cue, vars) {
  const p = node('p', 'intro-text resa-task');
  const sign = node('span', `resa-cue is-${cue}`);
  sign.setAttribute('aria-hidden', 'true');
  p.append(sign, node('span', null, ui(key, vars)));
  return p;
}

/** Upphovet till bilderna finns kvar men hopfällt. */
function aboutImages(ctx, events) {
  const box = node('details', 'resa-about-image');
  box.append(node('summary', null, ui('detail.imageAbout')), ...events.map(ctx.credit));
  return box;
}

function nextButton(label, onClick) {
  const b = node('button', 'intro-choice resa-choice is-primary', label);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

const picture = e => {
  const img = node('img');
  img.src = e.image.file;
  img.alt = ui('resa.photoAlt', { place: t(e.place) });
  return img;
};

/** Spåra tidstjuven: tre ledtrådar en i taget och tre platser att välja mellan. Färre ledtrådar, mer lön. */
function tracker(ctx) {
  const { target, options } = trackerSet(ctx.config, ctx.stops, ctx.visited, ctx.here);
  const summary = summaryClue(t(target.summary), t(target.title), t(target.place));
  const clues = [ui('resa.trackClueAge', { x: ui(AGE_KEY[ageOf(ctx.config, target)]) }),
    ui('resa.trackClueRegion', { x: ui(`region.${regionOf(target)}`) }),
    summary ? ui('resa.trackClueText', { x: summary }) : null].filter(Boolean);
  const el = node('div');
  const trail = node('ol', 'resa-clues');
  trail.setAttribute('aria-live', 'polite');
  const worth = node('p', 'resa-worth');
  worth.setAttribute('role', 'status');
  let shown = 0;
  const more = node('button', 'intro-choice resa-choice resa-more', ui('resa.trackMore'));
  more.type = 'button';
  const reveal = () => {
    trail.append(node('li', null, clues[shown++]));
    worth.textContent = ui('resa.trackWorth', { n: trackerPoints(shown) });
    more.hidden = shown === clues.length;
  };
  more.addEventListener('click', reveal);
  const cards = node('div', 'resa-cards');
  for (const e of options) {
    const b = node('button', 'resa-card');
    b.type = 'button';
    b.append(picture(e), node('span', null, t(e.place).split(';')[0].replace(/\s*\([^)]*\)/g, ''))); // kort namn på kortet
    b.addEventListener('click', () => {
      const right = e === target;
      ctx.done({
        points: right ? trackerPoints(shown) : 0, correct: right,
        facit: [ui('resa.trackFacit', { place: t(target.place) }), line(target)], events: [ctx.here, target],
      });
    });
    cards.append(b);
  }
  reveal();
  el.append(task('resa.trackTask', 'steps'), trail, worth, more, cards, aboutImages(ctx, options));
  return { kind: 'tracker', el, postcard: false };
}

/** Var och när: se bilden, sätt nålen på kartan och ställ året. Linjen visar hur nära man var. */
function wherewhen(ctx) {
  const { target } = digSet(ctx.stops, ctx.visited, ctx.here);
  const el = node('div');
  const card = node('figure', 'resa-clue-picture');
  card.append(picture(target), node('figcaption', null, t(target.title)));
  const status = node('p', 'resa-worth', ui('resa.whereTap'));
  status.setAttribute('role', 'status');
  const picker = yearPicker();
  const result = node('div', 'resa-reveal');
  let pin = null, over = false;
  const world = worldMap(ctx.data, (x, y) => {
    if (over) return;
    pin = [x, y];
    world.setAim(x, y);
    world.map.classList.add('is-pinned');
    status.textContent = ui('resa.wherePinned');
    confirm.disabled = false;
  });
  const confirm = nextButton(ui('resa.whereConfirm'), () => {
    over = true;
    const { km, miss, points } = whereWhenResult(target, world.lonLat(...pin), picker.year, NOW);
    world.look(null);
    world.setAim(...pin);
    world.target(target);
    // Linjen ritas den kortaste vägen, också över datumlinjen
    const [x, y] = world.point(target);
    const wrap = Math.abs(x - pin[0]) > world.W / 2 ? Math.sign(pin[0] - x) * world.W : 0;
    for (const shift of wrap ? [0, -wrap] : [0]) {
      world.map.append(svg('line', { class: 'resa-line', pathLength: 1, x1: pin[0] + shift, y1: pin[1], x2: x + wrap + shift, y2: y }));
    }
    const rounded = Math.round(km / 100) * 100;
    result.append(node('p', 'resa-verdict is-right', km < 100 ? ui('resa.spotOn') : ui('resa.whereKm', { km: rounded })),
      yearBar(picker.year, target), node('p', 'resa-count', miss ? ui('resa.off', { n: miss }) : ui('resa.spotOn')),
      nextButton(ui('resa.continue'), () => ctx.done({
        points, correct: points === 3,
        facit: [line(target), ui('resa.whereFacit', { place: t(target.place), km: rounded })], events: [ctx.here, target],
      })));
    for (const part of [status, confirm, ...picker.parts]) part.remove();
    result.lastChild.focus({ preventScroll: true });
    world.map.scrollIntoView({ block: 'center' });
  });
  confirm.disabled = true;
  el.append(task('resa.whereTask', 'pin'), card, aboutImages(ctx, [target]), world.map, world.zoomOut, status, ...picker.parts, confirm, result);
  return { kind: 'wherewhen', el, postcard: false };
}

/** En tidslinje med gissningen och svaret, med en linje emellan. */
function yearBar(guess, target) {
  const at = year => `${sliderFromYear(year, NOW) / 10}%`;
  const truth = Math.max(target.start, Math.min(target.end ?? target.start, guess));
  const bar = node('div', 'resa-yearbar');
  const [from, to] = [sliderFromYear(guess, NOW), sliderFromYear(truth, NOW)].sort((a, b) => a - b);
  const gap = node('span', 'resa-gap');
  gap.style.left = `${from / 10}%`;
  gap.style.width = `${(to - from) / 10}%`;
  bar.append(gap);
  for (const [cls, year] of [['is-guess', guess], ['is-truth', truth]]) {
    const mark = node('span', `resa-mark ${cls}`);
    mark.style.left = at(year);
    bar.append(mark);
  }
  const box = node('div');
  const legend = node('p', 'resa-legend');
  legend.append(node('span', 'is-guess', ui('resa.yourGuess', { x: formatYear(guess) })),
    node('span', 'is-truth', ui('resa.rightAnswer', { x: formatEventTime(target) })));
  box.append(bar, legend);
  return box;
}

const FIELDS = {
  title: ['resa.fieldTitle', e => t(e.title), 'resa.correctTitle'],
  year: ['resa.fieldYear', formatEventTime, 'resa.correctYear'],
  place: ['resa.fieldPlace', e => t(e.place), 'resa.correctPlace'],
};

/** Tidskontrollen: ett pass där ett fält är utbytt. Tryck på felet och stämpeln smäller ned. */
function control(ctx) {
  const set = controlSet(ctx.stops, ctx.visited, ctx.here);
  const el = node('div');
  const pass = node('div', 'resa-control');
  pass.append(node('p', 'resa-control-head', ui('resa.controlPassport')));
  const after = node('div', 'resa-reveal');
  let over = false;
  const rows = Object.fromEntries(Object.entries(FIELDS).map(([id, [label, value]]) => {
    const row = node('button', 'resa-field');
    row.type = 'button';
    row.append(node('span', 'resa-field-name', ui(label)), node('span', 'resa-field-value', value(set.shown[id])));
    row.addEventListener('click', () => {
      if (over) return;
      over = true;
      const right = id === set.field;
      row.append(node('span', right ? 'resa-slam is-wrong' : 'resa-slam is-ok', ui(right ? 'resa.stampWrong' : 'resa.stampOk')));
      if (!right) rows[set.field].append(node('span', 'resa-slam is-wrong', ui('resa.stampWrong')));
      pass.classList.add('is-stamped');
      for (const [key, other] of Object.entries(rows)) {
        other.disabled = true;
        other.classList.toggle('is-false', key === set.field);
      }
      const correct = node('p', 'resa-correct');
      correct.append(node('strong', null, `${ui('resa.controlCorrect')} `), node('span', null, ui(FIELDS[set.field][2], { x: FIELDS[set.field][1](set.target) })));
      after.append(node('p', right ? 'resa-verdict is-right' : 'resa-verdict', right ? ui('resa.controlRight') : ui('resa.controlMiss', { field: ui(FIELDS[set.field][0]) })),
        correct, nextButton(ui('resa.continue'), () => ctx.done({
          points: right ? 3 : 0,
          facit: [`${line(set.target)} (${t(set.target.place)})`], events: [set.target, set.other],
        })));
      after.lastChild.focus({ preventScroll: true });
      after.scrollIntoView({ block: 'nearest' });
    });
    pass.append(row);
    return [id, row];
  }));
  el.append(task('resa.controlTask', 'glass'), pass, after);
  return { kind: 'control', el, postcard: false };
}

/** Extrajobbet: fem snabba tryck i rad. done får antalet rätt som points. */
function extra(ctx) {
  const tasks = quickTasks(ctx.config, ctx.stops);
  const el = node('div');
  const bar = node('div', 'resa-progress');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', String(tasks.length));
  bar.append(...tasks.map(() => node('span')));
  const count = node('p', 'resa-count');
  const box = node('div');
  box.setAttribute('aria-live', 'polite');
  let round = 0, right = 0, timer = null;
  const draw = () => {
    const q = tasks[round];
    count.textContent = ui('resa.extraProgress', { n: round + 1, goal: tasks.length });
    bar.setAttribute('aria-valuenow', String(round));
    const question = q.type === 'first' ? ui('resa.extraFirst') : q.type === 'region' ? ui('resa.extraRegion', { place: t(q.event.place) }) : ui('resa.extraAge', { title: t(q.event.title) });
    const label = o => (q.type === 'first' ? t(o.title) : q.type === 'region' ? ui(`region.${o}`) : ui(AGE_KEY[o]));
    const options = node('div', 'intro-choices resa-quick');
    const buttons = q.options.map(o => {
      const b = ctx.button(label(o), null, () => {
        const ok = o === q.answer;
        if (ok) right++;
        for (const [i, other] of buttons.entries()) {
          other.disabled = true;
          if (q.options[i] === q.answer) other.classList.add('is-right');
        }
        if (!ok) b.classList.add('is-wrong');
        bar.children[round].className = ok ? 'is-right' : 'is-wrong';
        ctx.fx?.(ok ? 'correct' : 'wrong');
        timer = setTimeout(() => {
          if (++round < tasks.length) { draw(); box.querySelector('button').focus({ preventScroll: true }); return; }
          ctx.done({ points: right, facit: tasks.flatMap(x => x.events.map(line)), events: tasks.flatMap(x => x.events) });
        }, ok ? 800 : 1600);
      });
      return b;
    });
    options.append(...buttons);
    box.replaceChildren(node('p', 'resa-question', question), options);
  };
  draw();
  el.append(task('resa.extraTask', 'tap'), bar, count, box);
  return { kind: 'extra', el, postcard: false, stop: () => clearTimeout(timer) };
}

const GAMES = {
  tracker, wherewhen, control, extra,
  oldest, dig, vault, ear, quote, rumor,
  when: ctx => choice(ctx, 'when'),
  meanwhile: ctx => choice(ctx, 'meanwhile'),
  order, courier, puzzle, memory,
};

export const playGame = (kind, ctx) => GAMES[kind](ctx);
