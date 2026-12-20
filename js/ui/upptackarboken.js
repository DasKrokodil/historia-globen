// Upptäckarboken (prototyp, designalternativ 2026-12-20): små levande detaljer ovanpå den vanliga sidan.
// Allt här är utseende: inga data, inga lager och inget tillstånd ändras. Rörelsen görs med CSS-klasser,
// och css/upptackarboken.css stänger av den vid Lugn rörelse (html.calm) och prefers-reduced-motion.
//  1. Årtalet "studsar" lite när besökaren byter år (inte under uppspelning, då vore det oroligt).
//  2. Ett nytt Visste du?-kort landar med en liten stämpel.
//  3. Klisterlappen "Börja här!" på kortet i startvyn, tills besökaren gör sitt första val.
const $ = id => document.getElementById(id);

function pulse(el, cls, ms) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth; // startar om animationen
  el.classList.add(cls);
  clearTimeout(el[`_${cls}`]);
  el[`_${cls}`] = setTimeout(() => el.classList.remove(cls), ms);
}

function init() {
  const year = $('year-big'), jump = $('year-jump'), play = $('btn-play');
  const ff = $('funfact'), ffText = $('ff-text'), ffStart = $('ff-start'), sticker = $('ub-start');
  let dismissed = false;

  const playing = () => play?.getAttribute('aria-pressed') === 'true';
  if (year) new MutationObserver(() => { if (!playing()) pulse(jump, 'ub-pop', 450); })
    .observe(year, { childList: true, characterData: true, subtree: true });

  if (ffText) new MutationObserver(() => pulse(ff, 'ub-new', 700))
    .observe(ffText, { childList: true, characterData: true, subtree: true });

  function syncSticker() {
    if (!sticker) return;
    sticker.hidden = dismissed || !ff || ff.hidden || !ffStart || ffStart.hidden;
  }
  function dismiss() { if (!dismissed && document.readyState === 'complete' && sticker && !sticker.hidden) { dismissed = true; syncSticker(); } }
  if (ff) new MutationObserver(syncSticker).observe(ff, { attributes: true, attributeFilter: ['hidden'] });
  if (ffStart) new MutationObserver(syncSticker).observe(ffStart, { attributes: true, attributeFilter: ['hidden'] });
  // Första valet någonstans (ett tryck på en knapp, kortet eller tidslinjen) tar bort lappen
  document.addEventListener('pointerdown', e => { if (e.target.closest('button, a, #track, .ff-pic')) dismiss(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') dismiss(); }, true);
  syncSticker();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
