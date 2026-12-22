// Tidsresenären (#472): småspelen. Vilket jobb det blir lottas vid landningen. Allt räknas ur händelsernas år, platser
// och bilder; här skrivs inga fakta. Varje spel ger { kind, el, postcard } och anropar done({ points, facit, events }) en gång.
import { t, formatEventTime } from '../model.js';
import { ui } from '../i18n.js';
import { job, reward, orderSet, courierResult, shuffledTiles, memorySet } from '../resa-rules.js';
import { node } from './resa-dom.js';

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
      ctx.done({ points: right === set.answer.length ? 3 : picked[0] === set.answer[0] ? 1 : 0, facit: set.answer.map(line), events: set.answer });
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
    map.append(c);
    return c;
  };
  map.append(land);
  const aim = dot('resa-aim', W / 2, H / 2);
  const result = node('div');
  let over = false;
  const deliver = (x, y) => {
    if (over) return;
    over = true;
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
    deliver((e.clientX - box.left) / box.width * W, (e.clientY - box.top) / box.height * H);
  });
  map.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const x = +aim.getAttribute('cx'), y = +aim.getAttribute('cy');
    if (step) {
      e.preventDefault();
      aim.setAttribute('cx', Math.max(0, Math.min(W, x + step[0] * W / 72)));
      aim.setAttribute('cy', Math.max(0, Math.min(H, y + step[1] * H / 36)));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      deliver(x, y);
    }
  });
  el.append(map, result);
  return { kind: 'courier', el, postcard: false }; // kartan ska synas utan att rulla
}

/** Vykortet har gått sönder: byt plats på bitarna två och två tills bilden är hel. */
function puzzle({ here, done, credit }) {
  const SIZE = 3;
  const tiles = shuffledTiles(SIZE * SIZE);
  const el = node('div');
  el.append(node('p', 'intro-text', ui('resa.puzzleTask')));
  const board = node('div', 'resa-puzzle');
  const count = node('p', 'resa-count');
  let first = null, moves = 0, over = false;
  const finish = points => { over = true; done({ points, facit: [line(here)], events: [here] }); };
  const draw = () => {
    count.textContent = ui('resa.moves', { n: moves });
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
  let open = [], misses = 0, pairs = 0;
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
      misses++;
      setTimeout(() => {
        for (const o of [x, y]) { o.b.textContent = '?'; o.b.setAttribute('aria-label', ui('resa.hidden')); }
        open = [];
      }, 1200);
    });
    board.append(b);
  }
  el.append(board, ...set.map(ctx.credit)); // bildernas upphov ska synas medan de visas
  return { kind: 'memory', el, postcard: false };
}

const GAMES = {
  when: ctx => choice(ctx, 'when'),
  meanwhile: ctx => choice(ctx, 'meanwhile'),
  order, courier, puzzle, memory,
};

export const playGame = (kind, ctx) => GAMES[kind](ctx);
