// Tidsresenären (#472): småspelen. Vilket jobb det blir lottas vid landningen. Allt räknas ur händelsernas år, platser
// och bilder; här skrivs inga fakta. Varje spel ger { kind, el, postcard } och anropar done({ points, facit, events }) en gång.
import { t, formatEventTime } from '../model.js';
import { LANG } from '../i18n.js';
import { ui } from '../i18n.js';
import { job, reward, orderSet, courierResult, shuffledTiles, memorySet, baseLang, languageOptions, makeVault, vaultStep, isLit, VAULT, duelSet, digSet } from '../resa-rules.js';
import { node, icon } from './resa-dom.js';

const line = e => `${t(e.title)}: ${formatEventTime(e)}`;
const SVG = 'http://www.w3.org/2000/svg';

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
  const { width: W, height: H, path } = data.land;
  const el = node('div');
  el.append(node('p', 'intro-text', ui('resa.courierTask', { place: t(target.place) })));
  const map = document.createElementNS(SVG, 'svg');
  map.setAttribute('viewBox', `0 0 ${W} ${H}`);
  map.setAttribute('class', 'resa-map');
  map.setAttribute('tabindex', '0');
  map.setAttribute('role', 'button');
  map.setAttribute('aria-label', ui('resa.courierKeys'));
  const land = document.createElementNS(SVG, 'path');
  land.setAttribute('d', path);
  const dot = (cls, x, y) => {
    const c = document.createElementNS(SVG, 'circle');
    c.setAttribute('class', cls);
    c.setAttribute('cx', x);
    c.setAttribute('cy', y);
    c.setAttribute('r', 55);
    c.setAttribute('vector-effect', 'non-scaling-stroke');
    map.append(c);
    return c;
  };
  map.append(land);
  const aim = dot('resa-aim', W / 2, H / 2);
  const result = node('div');
  const ZOOM = 4;
  let over = false, view = null; // view: det inzoomade fönstret
  const zoomOut = node('button', 'link-btn', ui('resa.zoomOut'));
  zoomOut.type = 'button';
  zoomOut.hidden = true;
  const look = (next) => {
    view = next;
    map.setAttribute('viewBox', view ? `${view.x} ${view.y} ${W / ZOOM} ${H / ZOOM}` : `0 0 ${W} ${H}`);
    aim.setAttribute('r', view ? 55 / ZOOM : 55);
    zoomOut.hidden = !view;
  };
  const zoomIn = (x, y) => {
    aim.setAttribute('cx', x);
    aim.setAttribute('cy', y);
    look({ x: Math.max(0, Math.min(W - W / ZOOM, x - W / ZOOM / 2)), y: Math.max(0, Math.min(H - H / ZOOM, y - H / ZOOM / 2)) });
  };
  zoomOut.addEventListener('click', () => { look(null); map.focus({ preventScroll: true }); });
  const deliver = (x, y) => {
    if (over) return;
    if (!view) return zoomIn(x, y);
    over = true;
    look(null);
    aim.setAttribute('cx', x);
    aim.setAttribute('cy', y);
    const [lon, lat] = target.location.coordinates;
    dot('resa-target', (lon + 180) / 360 * W, (90 - lat) / 180 * H);
    const { km, points } = courierResult(target, [x / W * 360 - 180, 90 - y / H * 180]);
    const next = node('button', 'intro-choice resa-choice', ui('resa.continue'));
    next.type = 'button';
    next.addEventListener('click', () => done({
      points, facit: [ui('resa.courierFacit', { place: t(target.place), km: Math.round(km / 100) * 100 }), line(here)], events: [here, target],
    }));
    result.replaceChildren(next);
    next.focus({ preventScroll: true });
  };
  map.addEventListener('click', e => {
    const box = map.getBoundingClientRect();
    const fx = (e.clientX - box.left) / box.width, fy = (e.clientY - box.top) / box.height;
    deliver(view ? view.x + fx * W / ZOOM : fx * W, view ? view.y + fy * H / ZOOM : fy * H);
  });
  map.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const x = +aim.getAttribute('cx'), y = +aim.getAttribute('cy');
    if (step) {
      e.preventDefault();
      const scale = view ? ZOOM : 1;
      const nx = Math.max(0, Math.min(W, x + step[0] * W / 72 / scale)), ny = Math.max(0, Math.min(H, y + step[1] * H / 36 / scale));
      if (view) zoomIn(nx, ny); else { aim.setAttribute('cx', nx); aim.setAttribute('cy', ny); }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      deliver(x, y);
    }
  });
  el.append(map, zoomOut, result);
  return { kind: 'courier', el, postcard: false }; // kartan ska synas utan att rulla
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

/** Ljusarkivet: smuggla ut dokumentet. Ett drag i taget; strålarna byter för varje drag. */
function vault({ done }) {
  const maze = makeVault();
  const el = node('div');
  el.append(node('p', 'intro-text', ui('resa.vaultTask')));
  const board = node('div', 'resa-vault');
  board.tabIndex = 0;
  board.setAttribute('role', 'application');
  board.setAttribute('aria-label', ui('resa.vaultKeys'));
  const status = node('p', 'resa-count');
  status.setAttribute('role', 'status');
  const cells = [...Array(VAULT.cols * VAULT.rows)].map(() => board.appendChild(node('span')));
  let at = VAULT.start, turn = 0, moves = 0, lives = 3, over = false;
  const draw = message => {
    cells.forEach((cell, i) => {
      const lit = isLit(maze, i, turn), soon = isLit(maze, i, turn + 1);
      cell.className = maze.walls.includes(i) ? 'is-wall' : [lit ? 'is-lit' : '', soon ? 'is-soon' : ''].join(' ');
      cell.replaceChildren(...(i === at ? [icon('agent')] : i === VAULT.goal ? [icon('door')] : []));
    });
    const near = [['dirUp', [0, -1]], ['dirLeft', [-1, 0]], ['dirRight', [1, 0]], ['dirDown', [0, 1]]].map(([dir, move]) => {
      const to = vaultStep(maze, at, move);
      return `${ui(`resa.${dir}`)}: ${ui(to == null ? 'resa.wall' : isLit(maze, to, turn + 1) ? 'resa.danger' : 'resa.clear')}`;
    });
    status.textContent = [message, ui('resa.vaultStatus', { n: lives, moves }), near.join(', ')].filter(Boolean).join(' · ');
  };
  const finish = points => { over = true; done({ points, facit: [ui(points ? 'resa.vaultOut' : 'resa.vaultCaught')], events: [] }); };
  const move = step => {
    if (over) return;
    const to = vaultStep(maze, at, step);
    if (to == null) return;
    turn++;
    moves++;
    if (isLit(maze, to, turn)) {
      if (--lives === 0) return finish(0);
      at = VAULT.start;
      return draw(ui('resa.vaultHit'));
    }
    at = to;
    if (at === VAULT.goal) return finish(moves <= maze.par + 3 ? 3 : 1);
    draw();
  };
  const pad = node('div', 'resa-pad');
  for (const [key, area, label, step] of [['dirUp', 'up', '↑', [0, -1]], ['dirLeft', 'left', '←', [-1, 0]], ['wait', 'wait', '⏳', [0, 0]], ['dirRight', 'right', '→', [1, 0]], ['dirDown', 'down', '↓', [0, 1]]]) {
    const b = node('button', `resa-${area}`, label);
    b.type = 'button';
    b.setAttribute('aria-label', ui(`resa.${key}`));
    b.addEventListener('click', () => move(step));
    pad.append(b);
  }
  board.addEventListener('keydown', e => {
    const step = { ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, 1], ' ': [0, 0] }[e.key];
    if (!step) return;
    e.preventDefault();
    move(step);
  });
  draw();
  el.append(board, node('p', 'resa-legend', ui('resa.vaultLegend')), pad, status);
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

const GAMES = {
  oldest, dig, vault, ear, quote, rumor,
  when: ctx => choice(ctx, 'when'),
  meanwhile: ctx => choice(ctx, 'meanwhile'),
  order, courier, puzzle, memory,
};

export const playGame = (kind, ctx) => GAMES[kind](ctx);
