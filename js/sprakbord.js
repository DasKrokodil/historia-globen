// Provläget Språklabbet (#4200, ?prova=sprakbord): samma ord på fem språk, grupperade efter ursprung. Orden, förklaringarna och
// källorna står i data/ord.json (beslut 2026-12-24). Utan provläget hämtas varken modul eller data. Ljud finns bara där ordformen
// har ett klipp med fri licens, spelas bara på tryck och ett i taget.
import { t, loadSources } from './model.js';
import { ui, LANG } from './i18n.js';
import { say } from './ui/status.js';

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

export async function createSprakbord(app) {
  const [svar, kallregister] = await Promise.all([fetch('data/ord.json'), loadSources()]);
  if (!svar.ok) throw new Error(`ord.json ${svar.status}`);
  const { words } = await svar.json();
  const el = (tag, klass, text) => { const n = document.createElement(tag); if (klass) n.className = klass; if (text !== undefined) n.textContent = text; return n; };
  const knapp = (klass, text, fn) => { const b = el('button', klass, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const lank = (kalla, text) => { const a = el('a', '', text); a.href = kalla.url; a.target = '_blank'; a.rel = 'noopener'; return a; };

  const dialog = el('dialog', 'prova-ord');
  dialog.id = 'prova-ord';
  dialog.setAttribute('aria-labelledby', 'prova-ord-rubrik');
  const rubrik = el('h2', '', ui('prova.ord.heading'));
  rubrik.id = 'prova-ord-rubrik';
  const kryss = knapp('prova-ord-stang', '×', () => dialog.close());
  kryss.setAttribute('aria-label', ui('common.close'));
  const val = el('div', 'prova-ord-val');
  val.setAttribute('role', 'group');
  val.setAttribute('aria-label', ui('prova.ord.choose'));
  const kort = el('div', 'prova-ord-kort');
  const tema = knapp('link-btn prova-ord-tema', ui('prova.ord.theme'), () => { dialog.close(); app.startFocus(TEMA); });
  dialog.append(kryss, rubrik, el('p', 'prova-ord-text', ui('prova.ord.lead')), val, kort, el('p', 'prova-ord-text prova-ord-not', ui('prova.ord.note')), tema);
  document.getElementById('app').append(dialog);

  const tysta = utom => { for (const a of dialog.querySelectorAll('audio')) if (a !== utom) a.pause(); };
  dialog.addEventListener('close', () => tysta());
  dialog.addEventListener('play', e => tysta(e.target), true); // play bubblar inte

  function form(f) {
    const li = el('li');
    const ord = el('strong', '', f.word);
    ord.lang = f.lang;
    li.append(el('span', 'prova-ord-sprak', sprakNamn(f.lang)), ord);
    if (f.translit) li.append(el('span', 'prova-ord-omskrift', f.translit));
    const kalla = f.audio && kallregister[f.audio.source];
    if (kalla) {
      const ljud = el('audio');
      ljud.controls = true; ljud.preload = 'none'; ljud.src = f.audio.file;
      ljud.setAttribute('aria-label', ui('detail.audio.play', { text: f.word }));
      const fot = el('small', '', `${ui('detail.audio.speaker', { speaker: f.audio.speaker })} · `);
      fot.append(lank(kalla, kalla.license));
      li.append(ljud, fot);
    }
    return li;
  }
  function visa(word, sag = true) {
    for (const b of val.children) b.setAttribute('aria-pressed', String(b.dataset.ord === word.id));
    kort.replaceChildren(...grupperat(word).map(g => {
      const ruta = el('section', `prova-ord-grupp is-${g.kind}`);
      const lista = el('ul');
      lista.append(...g.forms.map(form));
      const kallor = el('p', 'prova-ord-kalla', `${ui('detail.source')} `);
      g.sources.map(id => kallregister[id]).filter(Boolean).forEach((s, i) => kallor.append(i ? ', ' : '', lank(s, s.title)));
      ruta.append(el('h3', '', ui(`prova.ord.${g.kind}`)), lista, el('p', 'prova-ord-text', t(g.note)), kallor);
      return ruta;
    }));
    if (sag) say(ui('prova.ord.shown', { word: t(word.meaning), n: word.forms.length }), 'prova', { priority: 2, immediate: true });
  }
  for (const w of words) {
    const b = knapp('prova-ord-ord', t(w.meaning), () => visa(w));
    b.dataset.ord = w.id;
    val.append(b);
  }
  visa(words[0], false);

  // opened() gör panelen till den senast öppnade ytan (Escape stänger den först) och stänger Teman, som hör till samma grupp
  const oppna = () => { app.timeline.pause(); if (!dialog.open) { app.surfaces.opened('prova-ord'); dialog.showModal(); } };
  const start = knapp('link-btn prova-ord-oppna', ui('prova.ord.open'), oppna);
  start.id = 'prova-ord-oppna';
  document.getElementById('prova-note')?.append(start);
  // Samma väg in från Teman, eftersom panelen hör till temat Språk och skrift
  document.getElementById('theme-list')?.after(knapp('link-btn prova-ord-oppna', ui('prova.ord.openTheme'), oppna));
  app.surfaces.register('prova-ord', 'meny', () => dialog.close(), { isOpen: () => dialog.open, central: true });
  oppna();
}
