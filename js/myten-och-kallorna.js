// Provläget Myten och källorna (?prova=missforstand, #4977): samlingen med alla missuppfattningar, jämförelsen med figurer och en bild i
// faktarutan. Texterna och valet av figurer kommer ur data/missuppfattningar.json, vyns egna ord ur data/ui. Förstudie:
// docs/forstudier/2026-12-25-historiska-missforstand.md. Rättelsen är alltid rubrik, och myten visas aldrig utan källsidan.
import { t, loadMisconceptions, loadSources, formatEventTime, formatYear, CAT_ICON, REVIEW, reviewLabel } from './model.js';
import { ui } from './i18n.js';
import { byggFigur, ritaPar, slappYta } from './myt-figurer.js';

export const MYT_MAX = 0.86; // så mycket myten får täcka: en remsa av källsidan syns alltid
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const u = (k, v) => ui(`prova.myt.${k}`, v);

/** Korten i tidsordning: händelsens startår, annars postens eget år. */
export const ordnade = (poster, byId) => {
  const ar = m => byId[m.events?.[0]]?.start ?? m.year ?? 0;
  return [...poster].sort((a, b) => ar(a) - ar(b));
};
/** Rättelsen som rubrik. Saknar posten ett sant påstående står bara att det är en vanlig missuppfattning. */
export const rubrik = m => (m.trueClaim ? t(m.trueClaim) : ui('detail.myth.title'));

export async function createMytenOchKallorna(app) {
  const { data } = app;
  await loadMisconceptions();
  const poster = ordnade(data.misconceptions, data.byId), post = id => poster.find(m => m.id === id);
  const handelse = m => data.byId[m.events?.[0]];
  const tidOchPlats = m => { const e = handelse(m); return e ? `${formatEventTime(e)} · ${t(e.title)}` : formatYear(m.year); };

  const dialog = document.createElement('dialog');
  dialog.id = 'prova-myt'; dialog.className = 'prova-myt'; dialog.setAttribute('aria-labelledby', 'prova-myt-titel');
  document.body.append(dialog);
  let oppnare = null, passar = null, visar = null; // visar: id för kortet som är öppet, null i samlingen

  const figurer = async m => { const [myt, kalla] = await Promise.all([byggFigur(m.compare.myth.figure), byggFigur(m.compare.sources.figure)]); return { myt, kalla, delad: m.compare.view === 'split' }; };
  const stillbilder = new Map();
  /** Stillbilden till kortet och faktarutan: ritas en gång, visas som en egen canvas på varje ställe. */
  async function fyll(canvas, m) {
    try {
      if (!stillbilder.has(m.id)) stillbilder.set(m.id, figurer(m).then(f => { const c = document.createElement('canvas'); ritaPar(c, { ...f, b: 520, h: 300 }); if (!dialog.open) slappYta(); return c; }));
      const c = await stillbilder.get(m.id);
      canvas.width = c.width; canvas.height = c.height; canvas.getContext('2d').drawImage(c, 0, 0);
    } catch (err) { stillbilder.delete(m.id); console.warn('Figurerna kunde inte ritas', err); } // bakgrunden och texten räcker
  }

  const huvud = alla => `<header><h2 id="prova-myt-titel">${esc(u('title'))}</h2>${alla ? `<button type="button" data-alla>${esc(u('all'))}</button>` : ''}<button type="button" data-stang>${esc(ui('common.close'))}</button></header>`;
  function visa(html) {
    passar?.disconnect(); passar = null;
    dialog.innerHTML = html;
    if (!dialog.open) {
      oppnare = document.activeElement;
      app.timeline.pause(); app.surfaces.opened('prova-myt'); dialog.showModal(); app.globe.setPaused(true);
    }
    dialog.querySelector('[data-stang]').addEventListener('click', () => dialog.close());
  }

  function samling(fokus = null) {
    visar = null;
    visa(`${huvud(false)}<div class="prova-myt-samling"><p>${esc(u('intro'))}</p><ul>${poster.map(m => `<li><button type="button" data-myt="${esc(m.id)}">
      <span class="prova-myt-bild${m.compare ? '' : ' utan'}">${m.compare ? '<canvas aria-hidden="true"></canvas>' : `<img alt="" src="img/icons/${CAT_ICON[handelse(m)?.category] ?? 'scroll'}.svg">`}</span>
      <span class="prova-myt-tid">${esc(tidOchPlats(m))}</span><b>${esc(rubrik(m))}</b><em>${esc(ui('detail.myth.claim'))} ${esc(t(m.claim))}</em></button></li>`).join('')}</ul></div>`);
    for (const b of dialog.querySelectorAll('[data-myt]')) {
      const m = post(b.dataset.myt);
      b.addEventListener('click', () => kort(m.id));
      if (m.compare) fyll(b.querySelector('canvas'), m);
    }
    (dialog.querySelector(fokus ? `[data-myt="${fokus}"]` : '[data-stang]')).focus();
  }

  async function kort(id) {
    const m = post(id);
    if (!m) return;
    const c = m.compare, e = handelse(m);
    visar = id;
    const del = d => t((app.lesson?.young && m.young?.[d]) || m[d]), rv = REVIEW[m.review] ?? REVIEW.draft;
    const sida = s => `<span class="prova-myt-skylt" data-sida="${s}">${esc(u(s === 'myth' ? 'signMyth' : 'signSources'))}</span>${c[s].caption ? `<p class="prova-myt-under" data-sida="${s}">${esc(t(c[s].caption))}</p>` : ''}`;
    const delad = c?.view === 'split';
    visa(`${huvud(true)}<div class="prova-myt-kropp${c ? '' : ' utan'}">${c ? `<section class="prova-myt-scen">
        <div class="prova-myt-duk"><div class="prova-myt-bak"></div><div class="prova-myt-bak myt"></div><canvas aria-hidden="true"></canvas><div class="prova-myt-delning"></div>
          ${delad ? `<input type="range" min="0" max="${MYT_MAX * 100}" step="1" aria-label="${esc(u('drag'))}">` : ''}${sida('myth')}${sida('sources')}</div>
        ${delad ? `<div class="prova-myt-val" role="group" aria-label="${esc(u('drag'))}"><button type="button" data-a="${MYT_MAX}">${esc(u('showMyth'))}</button><button type="button" data-a="0.5">${esc(u('showBoth'))}</button><button type="button" data-a="0">${esc(u('showSources'))}</button></div>` : ''}
        <p class="sr-only">${esc(u('signMyth'))}: ${esc(t(c.myth.alt))} ${esc(u('signSources'))}: ${esc(t(c.sources.alt))}</p>
        <p class="prova-myt-ill">${esc(u('illustration'))}</p></section>` : ''}
      <article class="prova-myt-text"><p class="prova-myt-tid">${esc(tidOchPlats(m))}</p><h3 tabindex="-1">${esc(rubrik(m))}</h3>
        <p class="prova-myt-tror"><b>${esc(ui('detail.myth.claim'))}</b> <em>${esc(del('claim'))}</em></p>
        <h4>${esc(ui('detail.myth.truth').replace(/\s*:$/, ''))}</h4><p>${esc(del('truth'))}</p>
        <h4>${esc(ui('detail.myth.origin'))}</h4><p>${esc(del('origin'))}</p>
        <p class="prova-myt-kallor" data-kallor></p><p><span class="review-badge ${rv.cls}">${esc(reviewLabel(m.review, 'Missuppfattningen'))}</span></p>
        ${e ? `<button type="button" data-glob>${esc(u('show'))}</button>` : ''}</article></div>`);
    dialog.querySelector('[data-alla]').addEventListener('click', () => samling(id));
    dialog.querySelector('[data-glob]')?.addEventListener('click', () => { oppnare = null; dialog.close(); app.select(e.id); });
    dialog.querySelector('h3').focus();
    const kallor = dialog.querySelector('[data-kallor]');
    loadSources().then(() => { kallor.innerHTML = `${esc(ui('detail.source'))} ${m.sources.map(s => data.srcById[s]).filter(Boolean).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(', ') || esc(ui('detail.sourceMissing'))}`; })
      .catch(() => { kallor.textContent = `${ui('detail.source')} ${ui('detail.sourceMissing')}`; });
    if (c) await jamfor(m, dialog.querySelector('.prova-myt-duk'), delad);
  }

  async function jamfor(m, duk, delad) {
    const canvas = duk.querySelector('canvas'), reg = duk.querySelector('input'), knappar = [...dialog.querySelectorAll('.prova-myt-val button')];
    let andel = 0.5, vantar = false, f = null, start = null;
    const rita = () => {
      vantar = false;
      if (!duk.isConnected || !duk.clientWidth) return;
      duk.querySelector('.prova-myt-bak.myt').style.clipPath = `inset(0 ${100 - andel * 100}% 0 0)`;
      duk.querySelector('.prova-myt-delning').style.left = `${andel * 100}%`;
      for (const x of duk.querySelectorAll('[data-sida]')) x.classList.toggle('dold', x.dataset.sida === 'myth' ? andel < 0.42 : andel > 0.58);
      if (reg) { reg.value = Math.round(andel * 100); reg.setAttribute('aria-valuetext', u(andel > 0.58 ? 'valueMyth' : andel < 0.42 ? 'valueSources' : 'valueBoth')); }
      for (const b of knappar) b.setAttribute('aria-pressed', String(Math.abs(andel - Number(b.dataset.a)) < 0.02));
      if (f) try { ritaPar(canvas, { ...f, andel, lyft: !delad && duk.clientHeight < 420 ? 24 : 0, b: duk.clientWidth, h: duk.clientHeight, dpr: Math.min(2, devicePixelRatio) }); duk.dataset.klar = '1'; } catch (err) { f = null; console.warn('Figurerna kunde inte ritas', err); }
    };
    const satt = a => { andel = Math.max(0, Math.min(MYT_MAX, a)); if (!vantar) { vantar = true; requestAnimationFrame(rita); } };
    const vid = e => { const r = duk.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
    if (delad) {
      reg.addEventListener('input', () => satt(reg.value / 100));
      for (const b of knappar) b.addEventListener('click', () => satt(Number(b.dataset.a)));
      // Ett finger som rullar sidan får inte flytta reglaget: draget börjar först när rörelsen är mest i sidled, ett tryck räknas när fingret lyfts
      duk.addEventListener('pointerdown', e => { if (e.button) return; start = { x: e.clientX, y: e.clientY, drar: e.pointerType === 'mouse' }; if (start.drar) { duk.setPointerCapture(e.pointerId); satt(vid(e)); } });
      duk.addEventListener('pointermove', e => {
        if (!start) return;
        const dx = Math.abs(e.clientX - start.x), dy = Math.abs(e.clientY - start.y);
        if (!start.drar && dx > 6 && dx > dy) { start.drar = true; duk.setPointerCapture(e.pointerId); }
        if (start.drar) satt(vid(e)); else if (dy > 10) start = null;
      });
      duk.addEventListener('pointerup', e => { if (start) satt(vid(e)); start = null; });
      duk.addEventListener('pointercancel', () => { start = null; });
    }
    passar = new ResizeObserver(() => satt(andel)); passar.observe(duk);
    rita();
    try { f = await figurer(m); satt(andel); } catch (err) { console.warn('Figurerna kunde inte byggas', err); }
  }

  dialog.addEventListener('close', () => {
    passar?.disconnect(); passar = null; visar = null; dialog.replaceChildren(); slappYta(); app.globe.setPaused(false);
    // Tillbaka till knappen som öppnade vyn; menyn kan ha stängts under tiden, och då är det Meny-knappen
    if (oppnare) [oppnare, document.getElementById('more-toggle')].find(x => x?.isConnected && x.getClientRects().length)?.focus({ preventScroll: true });
    oppnare = null;
  });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  app.surfaces.register('prova-myt', 'dialog', () => dialog.close(), { isOpen: () => dialog.open, modal: true });

  const knapp = (klass, text, fn) => Object.assign(document.createElement('button'), { type: 'button', className: klass, textContent: text, onclick: fn });
  document.getElementById('mg-show-body')?.append(Object.assign(knapp('chip-btn', u('title'), () => samling()), { id: 'btn-myter' }));
  document.getElementById('prova-note')?.append(knapp('link-btn prova-off', u('open'), () => samling()));

  // Faktarutan: rutan "Vanlig missuppfattning" får en bild som öppnar jämförelsen. Panelen ritar om sig själv, därför en observatör
  const ruta = document.getElementById('detail');
  const laggIn = () => {
    for (const a of ruta.querySelectorAll('.detail-myth:not([data-jamfor])')) {
      a.dataset.jamfor = '1';
      const m = post(a.dataset.myth);
      if (!m?.compare) continue;
      const b = knapp('prova-myt-mini', '', () => kort(m.id));
      b.innerHTML = `<span class="prova-myt-bild"><canvas aria-hidden="true"></canvas></span><span>${esc(u('compare'))}</span>`;
      a.querySelector('h4').after(b); fyll(b.querySelector('canvas'), m);
    }
  };
  if (ruta) { new MutationObserver(laggIn).observe(ruta, { childList: true, subtree: true }); laggIn(); }
  return { samling, kort, get visar() { return visar; } };
}
