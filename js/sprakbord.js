// Provläget Språklabbet (#4200, ?prova=sprakbord): samma ord på fem språk. Språkens släktträd är ett rotsystem (js/sprakbord-rot.js, #4697)
// och orden trycks fram ett och ett i rotspetsarna; ord med samma ursprung binds ihop. Orden, trädet, förklaringarna och källorna står i
// data/ord.json (beslut 2026-12-24). Utan provläget hämtas varken modul eller data. Ljud finns bara där ordformen har ett klipp med fri
// licens, spelas bara på tryck och ett i taget.
import { t, loadSources } from './model.js';
import { ui, LANG } from './i18n.js';
import { S, TECKEN, ritaRotter, gruppLinjer, kort } from './sprakbord-rot.js';

const TEMA = 'theme:sprak-skrift';

/** Ordets grupper med sina former: [{ ...grupp, kind: 'samma' | 'lan' | 'annat', forms }]. 'samma' = minst två av orden delar ursprung. */
export const grupperat = word => word.groups.map(g => {
  const forms = word.forms.filter(f => f.group === g.id);
  return { ...g, forms, kind: g.loanFrom ? 'lan' : forms.length > 1 ? 'samma' : 'annat' };
});

/** Språkets namn på sidans språk, ur webbläsarens egen lista; koden om den saknas. */
export function sprakNamn(kod, sidans = LANG) {
  try { return new Intl.DisplayNames([sidans], { type: 'language' }).of(kod) ?? kod; } catch { return kod; }
}

/** De ord förklaringen till `form` avslöjar: släktorden och ord som nämns i texten, om de inte är framme (`framme`: mängd av språkkoder). */
export function avslojar(word, form, framme, text) {
  const orden = ` ${text.toLowerCase()} `.split(/[^\p{L}\p{M}']+/u);
  return word.forms.filter(f => f !== form && !framme.has(f.lang)
    && (f.group === form.group || [f.word, f.translit].some(o => o && orden.includes(o.toLowerCase()))));
}

export async function createSprakbord(app) {
  const [svar, kallregister] = await Promise.all([fetch('data/ord.json'), loadSources()]);
  if (!svar.ok) throw new Error(`ord.json ${svar.status}`);
  const { words, tree } = await svar.json();
  const u = (nyckel, varden) => ui(`prova.ord.${nyckel}`, varden);
  const el = (tag, attr = {}, ...barn) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attr)) if (v !== undefined && v !== false) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
    n.append(...barn.flat(9).filter(b => b !== undefined && b !== null && b !== false)); return n;
  };
  const knapp = (klass, text, fn, attr) => el('button', { type: 'button', class: klass, onclick: fn, ...attr }, text);
  const lank = (kalla, text) => el('a', { href: kalla.url, target: '_blank', rel: 'noopener' }, text);
  const ordet = f => el('span', { lang: f.lang }, f.word);
  const medSprak = f => el('span', {}, ordet(f), ` (${sprakNamn(f.lang)})`);
  /** En uppräkning på sidans språk ("a, b och c") av noder eller text. */
  const rad = delar => { let i = 0; return new Intl.ListFormat(LANG).formatToParts(delar.map(String)).map(d => d.type === 'element' ? delar[i++] : d.value); };
  /** Gränssnittstext där {platshållare} byts mot noder, så att varje ord behåller sitt språk för skärmläsaren. */
  const mall = (nyckel, varden) => u(nyckel).split(/(\{\w+\})/).map(d => varden[d.slice(1, -1)] ?? d);
  const kallor = g => el('div', { class: 'prova-ord-kalla' }, el('span', { class: 'prova-ord-antal' }, ui('detail.source')), el('ul', {}, g.sources.map(id => kallregister[id]).filter(Boolean).map(s => el('li', {}, lank(s, s.title)))));
  const stor = s => s[0].toLocaleUpperCase(LANG) + s.slice(1);

  const grenar = tree.flatMap(f => f.branches);
  const FOLJD = grenar.flatMap(g => g.languages.map(l => l.lang));
  const grenFor = l => grenar.find(g => g.languages.some(x => x.lang === l));
  const reducerad = matchMedia('(prefers-reduced-motion: reduce)');
  const lugn = { get matches() { return reducerad.matches || document.documentElement.classList.contains('calm'); } }; // också Lugn rörelse i Inställningar (#5664)

  let word = words[0], valt, rorlig, alltid = false, last = false, R = null, bredd = 0, gamla = new Set();
  const hittat = new Map(); // ord-id → språken som är framme; ligger kvar när man byter ord
  const form = l => word.forms.find(f => f.lang === l);
  const finns = (w = word) => FOLJD.filter(l => w.forms.some(f => f.lang === l));
  const forsta = w => w.forms.some(f => f.lang === LANG) ? LANG : w.forms[0].lang;
  const framme = () => hittat.get(word.id);
  const grupper = () => grupperat(word);
  const grupp = f => grupper().find(g => g.id === f.group);

  /* ---------- Panelen ---------- */
  const val = el('fieldset', { class: 'prova-ord-val' }, el('legend', { class: 'sr-only' }, u('choose')));
  const antal = el('span', { class: 'prova-ord-antal' });
  const alla = knapp('prova-ord-lank', u('all'), () => {
    const nya = finns().filter(l => !framme().has(l)); alltid = true; nya.forEach(l => framme().add(l)); rita(nya);
    spets(rorlig).focus({ preventScroll: true }); sag(`${antal.textContent}. ${monster().map(p => p.textContent).join(' ')}`);
  });
  const om = knapp('prova-ord-lank', u('restart'), () => { alltid = false; hittat.set(word.id, new Set([forsta(word)])); borja(word, true); spets(rorlig).focus({ preventScroll: true }); });
  const falt = el('div', { class: 'prova-ord-falt', role: 'group', 'aria-label': u('roots') });
  const jord = el('div', { class: 'prova-ord-jord' }, falt);
  const remsa = el('div', { class: 'prova-ord-remsa' });
  const under = el('section', { class: 'prova-ord-under', tabindex: '-1', 'aria-labelledby': 'prova-ord-vald' });
  const text = el('div', { class: 'prova-ord-lista' });
  const sagt = el('p', { class: 'sr-only', role: 'status' }); // i dialogen: allt utanför en öppen modal är dolt för skärmläsaren
  const teckenlista = el('ul', { class: 'prova-ord-tecken', 'aria-label': u('legend') }, [['samma', u('samma'), ''], ['lan', u('lan'), 'lan'], ['annat', u('annatLine')]].map(([k, namn, linje]) =>
    el('li', {}, S('svg', { 'aria-hidden': 'true', width: linje === undefined ? 24 : 56, height: 26, viewBox: `-14 -13 ${linje === undefined ? 28 : 66} 26` },
      ...(linje === undefined ? [] : [S('line', { x1: 20, y1: 0, x2: 48, y2: 0, class: `band ${linje}` })]), ...TECKEN[k]()), namn)));
  const glottolog = kallregister[tree[0].branches[0].languages[0].source];
  const dialog = el('dialog', { class: 'prova-ord', id: 'prova-ord', 'aria-labelledby': 'prova-ord-rubrik' },
    el('div', { class: 'prova-ord-topp' }, knapp('prova-ord-stang', '×', () => dialog.close(), { 'aria-label': ui('common.close') })),
    el('header', { class: 'prova-ord-huvud' }, el('h2', { id: 'prova-ord-rubrik' }, u('heading'), ' ', el('small', { class: 'prova-ord-antal' }, u('tag'))), val, el('p', {}, u('lead')), el('div', { class: 'prova-ord-gor' }, antal, alla, om)),
    jord, el('div', { class: 'prova-ord-nyckel' }, teckenlista, el('p', {}, u('mean'))), remsa, under,
    el('details', {}, el('summary', {}, u('howTitle')), el('div', { class: 'prova-ord-lasa' }, el('p', {}, u('how2')), el('p', {}, u('how')), el('p', {}, u('note')))),
    el('details', {}, el('summary', {}, u('text')), text),
    el('footer', { class: 'prova-ord-fot' },
      el('p', {}, mall('tree', { source: el('span', {}, lank({ url: 'https://glottolog.org/' }, 'Glottolog'), `, ${glottolog?.license ?? ''}`) })),
      knapp('link-btn prova-ord-tema', u('theme'), () => { dialog.close(); app.startFocus(TEMA); })),
    sagt);
  document.getElementById('app').append(dialog);

  const tysta = utom => { for (const a of dialog.querySelectorAll('audio')) if (a !== utom) a.pause(); };
  dialog.addEventListener('close', () => tysta());
  dialog.addEventListener('play', e => tysta(e.target), true); // play bubblar inte
  let klocka;
  const sag = s => { clearTimeout(klocka); sagt.textContent = ''; klocka = setTimeout(() => { sagt.textContent = s; }, 40); };

  /* ---------- Orden i rotspetsarna ---------- */
  const spets = l => falt.querySelector(`[data-l="${l}"]`);
  function tabbar() { if (!form(rorlig)) rorlig = finns()[0]; for (const b of falt.querySelectorAll('button')) b.tabIndex = b.dataset.l === rorlig ? 0 : -1; }
  function ritaSprak() {
    const { K } = R;
    for (const l of FOLJD) {
      const Q = K.sprak[l], [x, y] = Q.s, f = form(l), ute = !!f && framme().has(l), kind = f && grupp(f).kind;
      let b = spets(l);
      if (!b || (b.tagName === 'BUTTON') !== !!f) {
        const ny = f ? knapp('', '', () => tryck(l), { 'data-l': l, onfocus: () => { rorlig = l; tabbar(); } }) : el('div', { 'data-l': l });
        if (b) b.replaceWith(ny); else falt.append(ny); b = ny;
      }
      b.className = `prova-ord-spets ${K.sida ? 'sida' : Q.upp ? 'upp' : 'ner'}${f ? '' : ' utan'}`;
      const br = K.sida ? Math.min(188, bredd - x + 14) : K.ord * 3.2;
      const [vx, vy, h, tx, ty] = K.sida ? [x - 22, y - 30, 60, 22, 30] : Q.upp ? [x - br / 2, y - 88, 110, br / 2, 88] : [x - br / 2, y - 22, 110, br / 2, 22];
      Object.assign(b.style, { left: `${vx}px`, top: `${vy}px`, width: `${br}px`, height: `${h}px` });
      const tecken = S('svg', { class: 'tecken', viewBox: '-22 -22 44 44', style: `left:${tx}px;top:${ty}px`, 'aria-hidden': 'true' },
        ...(ute && valt === l ? [S('circle', { class: 'vald', r: 19 })] : []), S('g', { class: 'inre' }, ...TECKEN[!f ? 'tom' : ute ? kind : 'knopp']()));
      b.replaceChildren(tecken, el('span', { class: 'rad', 'aria-hidden': f ? 'true' : undefined },
        el('span', { class: 'sp' }, sprakNamn(l), ute && f.translit ? `, ${f.translit}` : '', !f && [el('br'), u('none')]),
        f && (ute ? el('span', { class: 'ord', lang: l }, f.word) : el('span', { class: 'lucka' }))));
      if (f) {
        b.setAttribute('aria-label', ute ? `${f.word}${f.translit ? ` (${f.translit})` : ''}, ${sprakNamn(l)}, ${u(kind)}` : u('reveal', { language: sprakNamn(l) }));
        if (ute) b.setAttribute('aria-pressed', String(valt === l)); else b.removeAttribute('aria-pressed');
      }
      Q.krans.classList.toggle('ute', ute);
    }
    for (const n in R.ram) for (const e of R.ram[n]) e.classList.toggle('pa', n === valt || n === R.grenAv[valt]);
    tabbar();
  }
  function ritaBand(ror) {
    const ut = [], nycklar = new Set();
    const drag = (id, p, q, klass) => {
      const L = S('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: `band ${klass}` }); ut.push(L); nycklar.add(id);
      if (ror && !gamla.has(id)) L.animate(klass ? [{ opacity: 0 }, { opacity: 1 }] : [{ strokeDasharray: '1 2000', opacity: 0 }, { strokeDasharray: '1 2000', opacity: 1, offset: .05 }, { strokeDasharray: '900 2000', opacity: 1 }],
        { duration: klass ? 400 : 700, delay: 750, fill: 'backwards', easing: 'ease-in-out' });
    };
    const knut = m => ut.push(S('circle', { class: 'knut', cx: m[0], cy: m[1], r: 5.5 }));
    const sprak = id => FOLJD.filter(l => form(l)?.group === id), ute = ls => ls.filter(l => framme().has(l));
    for (const g of grupper()) {
      const ls = sprak(g.id);
      if (g.kind === 'samma') { const G = gruppLinjer(R, ls, ute(ls)); G.linjer.forEach(k => drag(k.id, k.p, k.q, '')); if (G.knut) knut(G.mitt); }
      // Lånet pekar på gruppens linje, aldrig på ett enskilt ord. Linjen väntar tills hela gruppen är framme.
      if (g.kind === 'lan') for (const l of ute(ls)) {
        const mal = sprak(g.loanFrom), m = ute(mal).length === mal.length && gruppLinjer(R, mal, mal).mitt; if (!m) continue;
        const [p, q] = kort(R.K.sprak[l].s, m, 20, 11), d = R.K.sida ? .27 : .3;
        drag(`${l}-lan`, p, q, 'lan'); knut(m);
        ut.push(S('text', { class: 'lantagg', x: p[0] + (q[0] - p[0]) * d, y: p[1] + (q[1] - p[1]) * d + 5 }, u('loanTag')));
      }
    }
    gamla = nycklar; R.bandlag.replaceChildren(...ut);
  }
  /** Ljuset går ned genom roten, knoppen slår ut och ordet kommer fram. Bara som svar på ett tryck, aldrig med minskad rörelse. */
  function vaxFram(l, vanta) {
    const Q = R.K.sprak[l], b = spets(l), o = { fill: 'backwards', easing: 'ease-out' };
    Q.sken.animate([{ strokeDasharray: '.12 2', strokeDashoffset: .12, opacity: .9 }, { strokeDasharray: '.12 2', strokeDashoffset: -.88, opacity: .9, offset: .9 }, { strokeDasharray: '.12 2', strokeDashoffset: -1, opacity: 0 }], { duration: 480, delay: vanta, easing: 'ease-in' });
    b.querySelector('.inre').animate([{ transform: 'scale(.2) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: vanta + 380, ...o });
    b.querySelector('.ord').animate([{ opacity: 0, transform: `translateY(${Q.upp ? 12 : -12}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, delay: vanta + 480, ...o });
  }

  /* ---------- Texten ---------- */
  function slaktskap(f) {
    const g = grupp(f), ute = fs => fs.filter(x => x !== f && framme().has(x.lang)).map(ordet);
    if (g.kind === 'annat') return [u('annat')];
    if (g.kind === 'lan') { const w = ute(word.forms.filter(x => x.group === g.loanFrom)); return w.length ? mall('loanWith', { words: rad(w) }) : [u('lan')]; }
    const w = ute(g.forms);
    return [w.length ? mall('sameAs', { words: rad(w) }) : '', w.length < g.forms.length - 1 ? ` ${u('more')}` : ''];
  }
  /** Vad bilden visar när alla ord är framme. Räknas fram ur grupperna och grenarna, inget skrivs för hand. */
  function monster() {
    const ut = [];
    for (const g of grupper().filter(x => x.kind === 'samma')) {
      const gr = [...new Set(g.forms.map(f => grenFor(f.lang)))];
      ut.push(el('p', {}, mall(gr.length > 1 ? 'across' : 'within', { words: rad(g.forms.map(ordet)), branches: rad(gr.map(b => t(b.name))) })));
    }
    for (const g of grenar) {
      const fs = g.languages.map(l => form(l.lang)).filter(Boolean);
      if (new Set(fs.map(f => f.group)).size > 1) ut.push(el('p', {}, mall('apart', { languages: rad(fs.map(f => sprakNamn(f.lang))), words: rad(fs.map(ordet)) })));
    }
    return ut;
  }
  function ljud(f) {
    const kalla = f.audio && kallregister[f.audio.source];
    if (!kalla) return null;
    return el('div', { class: 'prova-ord-ljud' }, el('audio', { controls: '', preload: 'none', src: f.audio.file, 'aria-label': ui('detail.audio.play', { text: f.word }) }),
      el('small', {}, `${ui('detail.audio.speaker', { speaker: f.audio.speaker })} · `, lank(kalla, kalla.license)));
  }
  function ritaText() {
    const f = form(valt), g = grupp(f), n = framme().size, total = finns().length, klart = n === total;
    antal.textContent = u('count', { n, total }); alla.disabled = klart; om.disabled = n === 1 && !alltid;
    for (const lbl of val.querySelectorAll('label')) {
      const w = words.find(x => x.id === lbl.dataset.ord), ute = hittat.get(w.id)?.size ?? 0, tot = finns(w).length;
      lbl.querySelector('.prickar').replaceChildren(...finns(w).map((_, i) => el('i', { class: i < ute ? 'pa' : '' })));
      lbl.querySelector('.sr-only').textContent = `, ${u('count', { n: ute, total: tot })}`;
    }
    remsa.replaceChildren(el('div', { class: 'vem' }, el('h3', { id: 'prova-ord-vald', lang: f.lang }, f.word), el('span', { class: 'prova-ord-antal' }, sprakNamn(f.lang), f.translit && `, ${f.translit}`)),
      el('p', { class: 'slakt' }, slaktskap(f)), knapp('prova-ord-lank', u('read'), () => { under.scrollIntoView({ block: 'start', behavior: lugn.matches ? 'auto' : 'smooth' }); under.focus({ preventScroll: true }); }));
    const vantar = !last && avslojar(word, f, framme(), t(g.note)).length > 0;
    under.replaceChildren(
      el('div', { class: 'forklaring', tabindex: '-1' }, vantar
        ? [el('p', {}, u('wait')), knapp('prova-ord-lank', u('readAnyway'), () => { last = true; ritaText(); under.querySelector('.forklaring').focus({ preventScroll: true }); })]
        : [el('p', { class: 'forst' }, t(g.note)), g.kind === 'annat' && el('p', { class: 'liten' }, u('note')), kallor(g)]),
      ljud(f) ?? '',
      el('div', { class: 'ibilden' }, el('h4', {}, u(klart ? 'seenTitle' : 'guessTitle')), klart ? monster() : el('p', {}, u('guess'))));
    text.replaceChildren(el('ul', {}, tree.map(fam => el('li', {}, `${stor(t(fam.name))}, ${u('family')}`, el('ul', {}, fam.branches.map(b => el('li', {}, `${stor(t(b.name))}, ${u('branch')}`,
      el('ul', {}, b.languages.map(({ lang, source }) => el('li', {}, kallregister[source] ? lank(kallregister[source], stor(sprakNamn(lang))) : stor(sprakNamn(lang)), ': ',
        form(lang) ? [ordet(form(lang)), form(lang).translit && ` (${form(lang).translit})`] : u('none')))))))))),
    el('div', {}, grupper().map(x => el('section', { class: `prova-ord-grupp is-${x.kind}` }, el('h4', {}, rad(x.forms.map(medSprak))), el('p', { class: 'prova-ord-antal' }, u(x.kind)), el('p', {}, t(x.note)), kallor(x)))));
  }

  /* ---------- Händelser ---------- */
  function rita(nya = []) {
    ritaText(); if (!R) return;
    const ror = nya.length > 0 && !lugn.matches; ritaSprak(); ritaBand(ror);
    if (ror) nya.forEach((l, i) => vaxFram(l, i * 90));
  }
  function tryck(l) {
    const ny = !framme().has(l); framme().add(l); if (valt !== l) last = false; valt = rorlig = l; rita(ny ? [l] : []);
    const s = el('span', {}, slaktskap(form(l))).textContent.trim(); // avslutas med punkt utom när det bara är sorten
    sag(`${form(l).word}, ${sprakNamn(l)}. ${s.replace(/\.$/, '')}. ${antal.textContent}.`);
  }
  function borja(w, tala = false) {
    tysta(); word = w; last = false; gamla = new Set(); valt = rorlig = forsta(w);
    if (!hittat.has(w.id)) hittat.set(w.id, new Set([valt]));
    if (alltid) finns().forEach(l => framme().add(l));
    val.querySelector(`input[value="${w.id}"]`).checked = true; rita();
    if (tala) sag(`${stor(t(w.meaning))}. ${antal.textContent}.`);
  }
  falt.addEventListener('keydown', e => {
    const a = finns(), i = a.indexOf(rorlig), j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: a.length - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault(); e.stopPropagation(); spets(a[(j + a.length) % a.length]).focus();
  });
  val.append(...words.map(w => el('label', { 'data-ord': w.id }, el('input', { type: 'radio', name: 'prova-ord', value: w.id, onchange: () => borja(w, true) }), t(w.meaning), el('span', { class: 'prickar', 'aria-hidden': 'true' }), el('span', { class: 'sr-only' }))));
  borja(word);
  // "Läs mer" behövs bara medan texten är utom synhåll
  new IntersectionObserver(([e]) => remsa.classList.toggle('framme', e.isIntersecting), { root: dialog, rootMargin: '0px 0px -140px 0px' }).observe(under);
  new ResizeObserver(() => {
    const b = jord.clientWidth; if (!b || b === bredd) return;
    const fokus = falt.contains(document.activeElement);
    bredd = b; R = ritaRotter(b, tree, t); gamla = new Set();
    dialog.classList.toggle('bred', !R.K.sida); jord.style.setProperty('--ordstorlek', `${R.K.ord}px`); falt.style.height = `${R.K.hojd}px`;
    jord.querySelector(':scope > svg')?.remove(); jord.prepend(R.svg); rita();
    if (fokus) spets(rorlig)?.focus({ preventScroll: true });
  }).observe(jord);

  // opened() gör panelen till den senast öppnade ytan (Escape stänger den först) och stänger Teman, som hör till samma grupp
  const oppna = () => { app.timeline.pause(); if (!dialog.open) { app.surfaces.opened('prova-ord'); dialog.showModal(); dialog.scrollTop = 0; } };
  document.getElementById('prova-note')?.append(knapp('link-btn prova-ord-oppna', u('open'), oppna, { id: 'prova-ord-oppna' }));
  // Samma väg in från Teman, eftersom panelen hör till temat Språk och skrift
  document.getElementById('theme-list')?.after(knapp('link-btn prova-ord-oppna', u('openTheme'), oppna));
  app.surfaces.register('prova-ord', 'meny', () => dialog.close(), { isOpen: () => dialog.open, central: true });
  oppna();
}
