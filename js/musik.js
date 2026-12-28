// Provläget Musik (#4723, ?prova=musik): en spelare i faktarutan för händelser om en tonsättare och på personens kort, för stycken i data/musik.json, och en not eller en
// flygel på globen (js/figurer.js). Ljudet startar bara när besökaren trycker, ett stycke i taget, och tystnar när kortet stängs.
// Verk och utövare står alltid synligt; licens och filsida ligger bakom knappen Källa och licens (beslut 2026-12-24).
// Utan provläget hämtas varken modulen eller datan.
import { t, loadSources } from './model.js';
import { ui } from './i18n.js';
import { omradeVal } from './ui/omrade-val.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Stycket som HTML: texten om det och, när en inspelning finns, spelaren. Tom text när en källpost saknas. */
export function musikHtml(p, srcById) {
  const lank = x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}<span class="sr-only"> ${esc(ui('common.opensNewTab'))}</span></a>`;
  if (!p) return '';
  const inspelning = p.file ? srcById[p.source] : null, kallor = (p.sources ?? []).map(id => srcById[id]).filter(Boolean);
  if (p.file ? !inspelning : !kallor.length) return '';
  const id = `musik-${esc(p.id)}`, titel = t(p.title);
  return `<section class="detail-note detail-audio detail-musik" aria-labelledby="${id}-h">
    <h4 id="${id}-h">${esc(ui('prova.musik.heading'))}</h4>
    <p class="musik-titel" id="${id}-t">${esc(titel)}</p>
    ${p.about ? `<p>${esc(t(p.about))}</p>` : ''}
    ${inspelning ? `<p class="meta" id="${id}-u">${esc(ui('prova.musik.performer', { performer: t(p.performer) }))} · ${esc(ui('prova.musik.excerpt', { n: p.seconds }))}</p>
    <audio controls preload="none" src="${esc(p.file)}" aria-label="${esc(ui('detail.audio.play', { text: titel }))}" aria-describedby="${id}-u"></audio>` : `<p class="meta">${esc(ui('prova.musik.noClip'))}</p>`}
    <details class="musik-kalla"><summary>${esc(ui(inspelning ? 'prova.musik.source' : 'prova.musik.textSource'))}</summary>
      ${inspelning ? `<p>${lank(inspelning)}</p>
      <p>${esc(ui('prova.musik.license', { license: inspelning.license }))} · ${esc(ui('prova.musik.edited'))}</p>` : ''}
      ${kallor.map(x => `<p>${lank(x)}</p>`).join('')}
    </details>
  </section>`;
}

/** Kopplar in spelaren och returnerar id för händelserna som får en figur på globen. */
export async function createMusik(app) {
  const { data, panel } = app;
  const [svar] = await Promise.all([fetch('data/musik.json'), loadSources()]);
  if (!svar.ok) throw new Error(`data/musik.json: ${svar.status}`);
  const alla = (await svar.json()).pieces, stycken = new Map(); // en händelse kan ha flera stycken
  for (const p of alla) for (const id of p.events) if (data.byId[id]) stycken.set(id, [...(stycken.get(id) ?? []), p]);
  // Figuren sätts bara i minnet, så att datan för händelsen är oförändrad utanför provläget
  const figurer = [...new Set(alla.filter(p => data.byId[p.events[0]]).map(p => { data.byId[p.events[0]].figure ??= p.figure; return p.events[0]; }))];
  const val = omradeVal(app, 'musik', () => { const e = data.byId[panel.detail.dataset.eventId]; if (e && !panel.detail.hidden && panel.selectedId === e.id) panel.showDetail(e); }); // raden i Lager (#5140): av = ingen spelare i kortet
  panel.musicFor = e => !val.pa() ? '' : (stycken.get(e.id) ?? []).map(p => musikHtml(p, data.srcById)).join('');
  const kort = panel.detail;
  new MutationObserver(() => { if (kort.hidden) for (const a of kort.querySelectorAll('audio')) a.pause(); }).observe(kort, { attributeFilter: ['hidden'] });
  // En länk rakt till händelsen öppnar kortet innan modulen är hämtad
  const oppen = !kort.hidden && data.byId[kort.dataset.eventId];
  if (oppen && stycken.has(oppen.id) && panel.selectedId === oppen.id) panel.showDetail(oppen);
  return figurer;
}
