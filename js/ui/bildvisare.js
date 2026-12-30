// Kortets bild (#5401, DasKrokodil 2026-12-29): visas hel och går att trycka på för att se den stor.
//  1. Skärningen: bilden i en ruta beskärs med `cover` bara när bildens proportion ligger nära rutans; annars visas hela verket (`contain`), så att
//     porträtt, kvadratiska tavlor och panoramabilder inte blir remsor (klassen fit-contain, räknas om när rutan ändrar storlek).
//  2. Tryck för att se hela: ett tryck, Enter eller mellanslag på bilden öppnar den stor i en dialog med bildtext, licens och Om bilden och källan;
//     stäng med krysset (44 px), Escape eller ett tryck utanför. Dialogen är en inbyggd <dialog> (fokus in och tillbaka, Tab stannar kvar).
import { ui } from '../i18n.js';

const SEL = '.detail-fig img';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** cover när bildens och rutans proportion ligger inom cirka 40 %, annars contain (hela bilden syns). */
export function fitFor(naturalW, naturalH, boxW, boxH) {
  if (!(naturalW > 0 && naturalH > 0 && boxW > 0 && boxH > 0)) return 'cover';
  return Math.abs(Math.log((naturalW / naturalH) / (boxW / boxH))) > 0.35 ? 'contain' : 'cover';
}

export function installImageViewer(detail) {
  if (!detail || detail._bildvisare) return;
  detail._bildvisare = true;
  const sized = new WeakSet();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => { for (const e of entries) fit(e.target); }) : null;
  function fit(img) {
    const b = img.getBoundingClientRect();
    img.classList.toggle('fit-contain', fitFor(img.naturalWidth, img.naturalHeight, b.width, b.height) === 'contain');
  }
  function decorate() {
    for (const img of detail.querySelectorAll(SEL)) {
      if (sized.has(img)) continue;
      sized.add(img);
      img.classList.add('zoomable');
      img.setAttribute('role', 'button');
      img.tabIndex = 0;
      img.dataset.alt = img.getAttribute('alt') ?? '';
      img.setAttribute('aria-label', `${ui('detail.viewImage')}: ${img.dataset.alt}`);
      addHint(img);
      img.addEventListener('load', () => fit(img));
      ro?.observe(img);
      if (img.complete) fit(img);
    }
  }
  // Förstoringsikonen (#5447): synlig ledtråd på pekskärm. Bilden är redan knappen för tangentbord och skärmläsare (aria-label ovan),
  // så ikonen är dekor för dem (aria-hidden, inget eget tabbsteg); ett tryck på den öppnar samma stora bild.
  function addHint(img) {
    img.parentElement.querySelector(':scope > .fig-zoom')?.remove();
    const hint = document.createElement('span');
    hint.className = 'fig-zoom';
    hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = '<span><svg class="icon" focusable="false"><use href="#i-forstora"/></svg></span>';
    hint.firstChild.title = ui('detail.viewImage');
    hint.firstChild.addEventListener('click', () => open(img));
    img.after(hint);
  }
  new MutationObserver(decorate).observe(detail, { childList: true, subtree: true });
  decorate();

  let dlg = null;
  function open(img) {
    const fig = img.closest('.detail-fig');
    const full = fig?.querySelector('.fig-caption-full')?.textContent ?? img.dataset.alt ?? '';
    const credit = fig?.querySelector('.detail-image-about .fig-credit')?.innerHTML ?? fig?.querySelector('.fig-credit')?.innerHTML ?? '';
    dlg?.remove();
    dlg = document.createElement('dialog');
    dlg.className = 'bildvisare';
    dlg.setAttribute('aria-label', img.dataset.alt || ui('detail.viewImage'));
    dlg.innerHTML = `<button type="button" class="bildvisare-x" aria-label="${esc(ui('common.close'))}"><svg class="icon" aria-hidden="true" focusable="false"><use href="#i-stang"/></svg></button>
      <img src="${esc(img.currentSrc || img.src)}" alt="${esc(img.dataset.alt)}">
      <div class="bildvisare-text"><p>${esc(full)}</p>${credit ? `<p class="bildvisare-kredit">${credit}</p>` : ''}</div>`;
    document.body.append(dlg);
    const stang = () => { dlg.close(); };
    dlg.querySelector('.bildvisare-x').addEventListener('click', stang);
    dlg.addEventListener('click', ev => { if (ev.target === dlg) stang(); }); // tryck på bakgrunden
    // Escape stänger bara bilden, inte kortet under (kortets egen Escape läser samma tangent)
    dlg.addEventListener('keydown', ev => { if (ev.key === 'Escape') ev.stopPropagation(); });
    dlg.addEventListener('close', () => { dlg.remove(); dlg = null; if (img.isConnected) img.focus({ preventScroll: true }); });
    dlg.showModal();
  }
  detail.addEventListener('click', ev => { const img = ev.target.closest?.(SEL); if (img) open(img); });
  detail.addEventListener('keydown', ev => {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.(SEL)) { ev.preventDefault(); open(ev.target); }
  });
}
