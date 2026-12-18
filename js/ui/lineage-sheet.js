// Släktträdet (#3782, del av #385; beslut docs/beslut/2026-12-15-slaktrad-alternativ-b.md): ett eget ark som öppnas med Visa släktträd
// i Kortfattat i ett rikes faktaruta. Föregångarna står i en kolumn till vänster, riket i mitten (med årtal när datan har dem) och
// efterföljarna till höger, med grenar som SVG. Trädet är DOM och SVG i en dialog, inte en ny ritväg på klotet.
//
// Noderna är de som riket redan har i data/empires/index.json (vanished eller lineage): en följbar nod (group eller place) är en knapp
// som börjar följa riket eller landet i Fokus (samma val som länkarna i raderna Föregångare och Efterföljare), en grå nod (inget rike
// eller land i datan) är text med streckad ram och dämpad text, utan pil. Årtal på grenarna visas inte: datan har inga.
// Dialogen är en yta i stängregistret (js/surfaces.js, gruppen dialog), som main.js anmäler: Escape och Tillbaka stänger, och fokus
// går tillbaka till knappen. Faktarutan ligger kvar bakom (som för Om källorna) men göms som för månvyn (klassen lineage-open på #app).
//
// Tangentbord: ett tabbstopp på de följbara noderna (roving tabindex); pil upp och ner går till nästa nod i kolumnen, pil vänster och
// höger till kolumnen bredvid (samma plats i listan, annars den närmaste), Home och End till första och sista, Enter följer.
// Skärmläsare: kolumnerna är regioner med rubrik och en lista; knappnamnet är "Följ {namn} i Fokus"; trädet har ett textalternativ i
// raderna Föregångare och Efterföljare i faktarutan, som står kvar.
import { t, formatEventTime } from '../model.js';
import { ui, langAttr } from '../i18n.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SVG = 'http://www.w3.org/2000/svg';

/**
 * Noderna i en kolumn: { name, kind: 'group' | 'place' | null, id }. En gren med group följer riket om gruppen finns, en gren med place
 * följer landet när det går (canFollowPlace), annars är noden grå. Rena funktionen, prövas i tests/lineage-sheet.test.mjs.
 */
export function lineageNodes(list = [], groups = [], canFollowPlace = true) {
  return list.map(x => {
    const g = x.group && groups.find(y => y.id === x.group);
    if (g) return { name: t(x.name), lang: x.name, kind: 'group', id: g.id };
    if (x.place && canFollowPlace) return { name: t(x.name), lang: x.name, kind: 'place', id: x.place };
    return { name: t(x.name), lang: x.name, kind: null, id: null };
  });
}

export class LineageSheet {
  /** root: dialogen, title: rubriken (tar fokus), body: innehållet, back: knappen Tillbaka, live: raden aria-live, app: #app. */
  constructor({ root, title, body, back, live, app }) {
    Object.assign(this, { root, title, body, back, live, app });
    this.opener = null;
    this.onFollow = null; // (node, { name, group }) när en gren följs
    this.model = null;
    back.addEventListener('click', () => this.close(true));
    root.addEventListener('click', ev => { if (ev.target === root) this.close(true); });
    root.addEventListener('keydown', ev => this._key(ev));
    addEventListener('resize', () => { if (this.isOpen) this._draw(); });
  }

  get isOpen() { return !this.root.hidden; }

  /** Öppna trädet för riket `name`. lineage = { founded, dissolved, predecessors, successors, groups }. opener: knappen (eller funktion) som får fokus tillbaka. */
  open({ name, group, lineage, canFollowPlace = true, opener, onFollow }) {
    this.opener = opener;
    this.onFollow = onFollow;
    this.model = { name, group };
    const pre = lineageNodes(lineage.predecessors, lineage.groups, canFollowPlace);
    const suc = lineageNodes(lineage.successors, lineage.groups, canFollowPlace);
    const span = Number.isFinite(lineage.founded) ? formatEventTime({ start: lineage.founded, end: lineage.dissolved, edtf: '' }) : '';
    this.title.textContent = ui('lineage.title', { name });
    const col = (cls, headKey, nodes) => `<section class="lineage-col lineage-${cls}" aria-labelledby="lin-h-${cls}">
        <h3 id="lin-h-${cls}">${esc(ui(headKey))}</h3>
        ${nodes.length ? `<ul class="lineage-list">${nodes.map(n => `<li>${n.kind
          ? `<button type="button" class="lineage-node lineage-follow" data-kind="${n.kind}" data-id="${esc(n.id)}" tabindex="-1"${langAttr(n.lang)} aria-label="${esc(ui('lineage.followLabel', { name: n.name }))}"><span class="lineage-arrow" aria-hidden="true">▸</span> ${esc(n.name)}</button>`
          : `<span class="lineage-node lineage-gray"${langAttr(n.lang)}>${esc(n.name)}<span class="sr-only"> (${esc(ui('lineage.grayNote'))})</span></span>`}</li>`).join('')}</ul>`
        : `<p class="lineage-none">${esc(ui('lineage.none'))}</p>`}
      </section>`;
    this.body.innerHTML = `<div class="lineage-tree">
      ${col('pre', 'facts.lineage.predecessors', pre)}
      <section class="lineage-col lineage-mid" aria-label="${esc(name)}"><div class="lineage-center"><strong>${esc(name)}</strong>${span ? `<span class="lineage-span">${esc(span)}</span>` : ''}</div></section>
      ${col('suc', 'facts.lineage.successors', suc)}
      <svg class="lineage-svg" aria-hidden="true" focusable="false"></svg>
    </div>
    <p class="lineage-legend">${esc(ui('lineage.legend'))}</p>`;
    this.live.textContent = ui('lineage.live', { name, before: pre.length, after: suc.length });
    this.root.hidden = false;
    this.app?.classList.add('lineage-open');
    const nodes = this._nodes();
    nodes[0]?.setAttribute('tabindex', '0');
    for (const b of nodes) b.addEventListener('click', () => this._follow(b));
    this.title.focus({ preventScroll: true });
    requestAnimationFrame(() => this._draw());
  }

  close(refocus = true) {
    if (this.root.hidden) return;
    this.root.hidden = true;
    this.app?.classList.remove('lineage-open');
    this.body.textContent = '';
    this.live.textContent = '';
    const o = typeof this.opener === 'function' ? this.opener() : this.opener;
    if (refocus && o?.isConnected) o.focus({ preventScroll: true });
  }

  _nodes() { return [...this.body.querySelectorAll('.lineage-follow')]; }

  _follow(b) {
    const node = { kind: b.dataset.kind, id: b.dataset.id };
    const info = this.model;
    this.close(false);
    this.onFollow?.(node, info);
  }

  /** Roving tabindex: bara den aktiva noden är ett tabbstopp. */
  _focusNode(b) {
    for (const n of this._nodes()) n.setAttribute('tabindex', n === b ? '0' : '-1');
    b?.focus({ preventScroll: false });
  }

  _key(ev) {
    if (ev.key === 'Tab') {
      // Tab stannar i dialogen (aria-modal): från sista till första och tvärtom
      const items = [...this.root.querySelectorAll('button:not([disabled])')].filter(el => el.offsetParent !== null && el.tabIndex >= 0);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1], at = document.activeElement;
      if (ev.shiftKey && (at === first || at === this.title)) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && at === last) { ev.preventDefault(); first.focus(); }
      return;
    }
    const at = document.activeElement;
    if (!at?.classList?.contains('lineage-follow')) return;
    const all = this._nodes();
    const pre = all.filter(n => n.closest('.lineage-pre')), suc = all.filter(n => n.closest('.lineage-suc'));
    const mine = pre.includes(at) ? pre : suc, other = mine === pre ? suc : pre, i = mine.indexOf(at);
    let to = null;
    if (ev.key === 'ArrowDown') to = mine[Math.min(i + 1, mine.length - 1)];
    else if (ev.key === 'ArrowUp') to = mine[Math.max(i - 1, 0)];
    else if (ev.key === 'ArrowRight') to = mine === pre ? (suc.length ? suc[Math.min(i, suc.length - 1)] : at) : at;
    else if (ev.key === 'ArrowLeft') to = mine === suc ? (pre.length ? pre[Math.min(i, pre.length - 1)] : at) : at;
    else if (ev.key === 'Home') to = all[0];
    else if (ev.key === 'End') to = all[all.length - 1];
    else return;
    void other;
    ev.preventDefault();
    this._focusNode(to);
  }

  /** Grenarna som SVG från varje nod till rutan i mitten. I smal skärm står kolumnerna under varandra och grenarna är ett streck i CSS. */
  _draw() {
    const tree = this.body.querySelector('.lineage-tree'), svg = tree?.querySelector('.lineage-svg');
    if (!svg) return;
    svg.replaceChildren();
    const stacked = getComputedStyle(tree).display !== 'grid' || getComputedStyle(tree).gridTemplateColumns.split(' ').length < 3;
    if (stacked) { svg.setAttribute('hidden', ''); return; }
    svg.removeAttribute('hidden');
    const box = tree.getBoundingClientRect(), mid = tree.querySelector('.lineage-center').getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
    const my = mid.top + mid.height / 2 - box.top;
    for (const node of tree.querySelectorAll('.lineage-node')) {
      const r = node.getBoundingClientRect(), left = !!node.closest('.lineage-pre');
      const x1 = (left ? r.right : r.left) - box.left, y1 = r.top + r.height / 2 - box.top;
      const x2 = (left ? mid.left : mid.right) - box.left, c = (x1 + x2) / 2;
      const p = document.createElementNS(SVG, 'path');
      p.setAttribute('d', `M${x1},${y1} C${c},${y1} ${c},${my} ${x2},${my}`);
      p.setAttribute('class', node.classList.contains('lineage-gray') ? 'lineage-branch lineage-branch-gray' : 'lineage-branch');
      svg.append(p);
    }
  }
}
