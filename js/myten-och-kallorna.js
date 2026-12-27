// Provläget Myten och källorna (?prova=missforstand, #4977): samlingen med alla missuppfattningar, jämförelsen med historiska bilder och en
// bild i faktarutan. Texterna och bilderna kommer ur data/missuppfattningar.json, vyns egna ord ur data/ui. Förstudie:
// docs/forstudier/2026-12-25-historiska-missforstand.md. Rättelsen är alltid rubrik, och myten visas aldrig utan källsidan.
import { t, loadMisconceptions, loadSources, formatEventTime, formatYear, CAT_ICON, REVIEW, reviewLabel } from './model.js';
import { ui } from './i18n.js';

const SIDOR = ['myth', 'sources'];
/** Källornas bild har en förvarning: den visas först när besökaren väljer det, och aldrig som liten bild. */
export const forvarning = m => m.compare?.sources.image.notice ?? null;
/** Sidorna som har en bild. Källsidan finns alltid, mytens bild bara när det finns en bra och ämnet inte är känsligt. */
export const sidor = m => SIDOR.filter(s => m.compare?.[s]);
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
  let oppnare = null, visar = null; // visar: id för kortet som är öppet, null i samlingen

  /** Mytens bild och källsidans bild som ett delat par, eller källsidans bild ensam: på kortet och i faktarutan. Dekor, texten bredvid säger vad det är. */
  const par = m => sidor(m).map(s => { const { file, focusY = 30 } = m.compare[s].image; return `<img alt="" loading="lazy" src="${esc(file)}" style="object-position:50% ${Number(focusY)}%">`; }).join('');

  const huvud = alla => `<header><h2 id="prova-myt-titel">${esc(u('title'))}</h2>${alla ? `<button type="button" data-alla>${esc(u('all'))}</button>` : ''}<button type="button" data-stang>${esc(ui('common.close'))}</button></header>`;
  function visa(html) {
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
      <span class="prova-myt-bild${m.compare && !forvarning(m) ? '' : ' utan'}">${m.compare && !forvarning(m) ? par(m) : `<img alt="" src="img/icons/${CAT_ICON[handelse(m)?.category] ?? 'scroll'}.svg">`}</span>
      <span class="prova-myt-tid">${esc(tidOchPlats(m))}</span><b>${esc(rubrik(m))}</b><em>${esc(ui('detail.myth.claim'))} ${esc(t(m.claim))}</em></button></li>`).join('')}</ul></div>`);
    for (const b of dialog.querySelectorAll('[data-myt]')) {
      const m = post(b.dataset.myt);
      b.addEventListener('click', () => kort(m.id));
    }
    (dialog.querySelector(fokus ? `[data-myt="${fokus}"]` : '[data-stang]')).focus();
  }

  function kort(id) {
    const m = post(id);
    if (!m) return;
    const c = m.compare, e = handelse(m);
    visar = id;
    const del = d => t((app.lesson?.young && m.young?.[d]) || m[d]), rv = REVIEW[m.review] ?? REVIEW.draft;
    const skylt = s => u(s === 'myth' ? 'signMyth' : { period: 'signPeriod', place: 'signPlace' }[c[s].sign] ?? 'signSources');
    const form = c && !c.myth ? ' ensam' : c?.layout === 'wide' ? ' liggande' : '';
    const ram = s => `<div class="prova-myt-ram"><img src="${esc(c[s].image.file)}" alt="${esc(t(c[s].alt))}" tabindex="-1"></div>`;
    const sida = s => `<figure data-sida="${s}"><p class="prova-myt-skylt">${esc(skylt(s))}</p>${c[s].image.notice ? `<div class="prova-myt-ram prova-myt-forvarning"><p>${esc(u(c[s].image.notice))}</p><button type="button" data-visa="${s}">${esc(u('showImage'))}</button></div>` : ram(s)}
      <figcaption>${esc(t(c[s].caption))}<small data-bildkalla="${esc(c[s].image.source)}">${esc(c[s].image.credit)} · ${esc(t(c[s].image.license))}</small></figcaption></figure>`;
    // Måtten som staplar från noll, så att skillnaden syns i rätt proportion (bara när källorna anger en längd)
    const matt = c?.myth?.height && c.sources.height ? `<div class="prova-myt-matt">${SIDOR.map(s => `<p data-sida="${s}"><i style="width:${c[s].height.cm / Math.max(...SIDOR.map(x => c[x].height.cm)) * 100}%"></i>${esc(t(c[s].height.label))}</p>`).join('')}</div>` : '';
    visa(`${huvud(true)}<div class="prova-myt-kropp${c ? '' : ' utan'}">${c ? `<section class="prova-myt-scen"><div class="prova-myt-par${form}">${sidor(m).map(sida).join('')}</div>${matt}</section>` : ''}
      <article class="prova-myt-text"><p class="prova-myt-tid">${esc(tidOchPlats(m))}</p><h3 tabindex="-1">${esc(rubrik(m))}</h3>
        <p class="prova-myt-tror"><b>${esc(ui('detail.myth.claim'))}</b> <em>${esc(del('claim'))}</em></p>
        <h4>${esc(ui('detail.myth.truth').replace(/\s*:$/, ''))}</h4><p>${esc(del('truth'))}</p>
        <h4>${esc(ui('detail.myth.origin'))}</h4><p>${esc(del('origin'))}</p>
        <p class="prova-myt-kallor" data-kallor></p><p><span class="review-badge ${rv.cls}">${esc(reviewLabel(m.review, 'Missuppfattningen'))}</span></p>
        ${e ? `<button type="button" data-glob>${esc(u('show'))}</button>` : ''}</article></div>`);
    dialog.querySelector('[data-alla]').addEventListener('click', () => samling(id));
    dialog.querySelector('[data-visa]')?.addEventListener('click', e => {
      const r = e.currentTarget.parentElement, f = r.parentElement;
      r.outerHTML = ram(e.currentTarget.dataset.visa);
      f.querySelector('img').focus({ preventScroll: true });
    });
    dialog.querySelector('[data-glob]')?.addEventListener('click', () => { oppnare = null; dialog.close(); app.select(e.id); });
    dialog.querySelector('h3').focus({ preventScroll: true }); // Bilderna står först på mobil och ska synas när kortet öppnas
    const kallor = dialog.querySelector('[data-kallor]');
    loadSources().then(() => {
      for (const x of dialog.querySelectorAll('[data-bildkalla]')) { const s = data.srcById[x.dataset.bildkalla]; if (s) x.innerHTML = `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(x.textContent)}</a>`; }
      kallor.innerHTML = `${esc(ui('detail.source'))} ${m.sources.map(s => data.srcById[s]).filter(Boolean).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(', ') || esc(ui('detail.sourceMissing'))}`;
    })
      .catch(() => { kallor.textContent = `${ui('detail.source')} ${ui('detail.sourceMissing')}`; });
  }

  dialog.addEventListener('close', () => {
    visar = null; dialog.replaceChildren(); app.globe.setPaused(false);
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
      if (!m?.compare || forvarning(m)) continue;
      const b = knapp('prova-myt-mini', '', () => kort(m.id));
      b.innerHTML = `<span class="prova-myt-bild">${par(m)}</span><span>${esc(u(m.compare.myth ? 'compare' : 'read'))}</span>`;
      a.querySelector('h4').after(b);
    }
  };
  if (ruta) { new MutationObserver(laggIn).observe(ruta, { childList: true, subtree: true }); laggIn(); }
  return { samling, kort, get visar() { return visar; } };
}
