// Områdesklick i nya sidan (#4572, DasKrokodil 2026-12-28 "Ja till alla tre", punkt 3): en händelsemarkör vinner alltid över områdena (main.js frågar markörerna
// först), och ett tryck på ett område (land, landskap, rike eller religionsområde) visar bara en liten etikett med namnet. Det fulla kortet öppnas först från
// etiketten ("Mer om …"). Gamla läget (?vy=dagens) har ingen etikett: main.js anropar etiketten bara när den finns (app.omradeEtikett, satt av js/amnen-ark.js).
import { ui } from '../i18n.js';
import { say } from './status.js';

/** Skapar etiketten. Ger { visa(namn, x, y, oppna), dolj() }. x och y är tryckpunkten i fönstret. */
export function skapaOmradeEtikett(doc = document) {
  const rot = doc.createElement('div');
  rot.id = 'omrade-etikett';
  rot.className = 'omrade-etikett';
  rot.setAttribute('role', 'group');
  rot.hidden = true;
  const namnEl = doc.createElement('span'); namnEl.className = 'omrade-namn';
  const mer = doc.createElement('button'); mer.type = 'button'; mer.className = 'omrade-mer';
  rot.append(namnEl, mer);
  doc.body.append(rot);
  let oppnaNu = null, tillbaka = null;
  const dolj = (aterfokus = false) => {
    const var_ = !rot.hidden && rot.contains(doc.activeElement);
    rot.hidden = true; oppnaNu = null;
    // Fokus låg på "Mer om …" som nu göms: tillbaka dit det kom ifrån (Escape), annars hamnar det på body (UX-fynd 4, #5233)
    if (aterfokus && var_ && tillbaka?.isConnected) tillbaka.focus({ preventScroll: true });
    tillbaka = null;
  };
  mer.addEventListener('click', () => { const g = oppnaNu; dolj(); g?.(); });
  doc.addEventListener('keydown', e => { if (e.key === 'Escape' && !rot.hidden) dolj(true); });
  doc.addEventListener('pointerdown', e => { if (!rot.hidden && !rot.contains(e.target)) dolj(); }, true);
  return {
    dolj,
    get synlig() { return !rot.hidden; },
    visa(namn, x, y, oppna) {
      oppnaNu = oppna;
      namnEl.textContent = namn;
      mer.textContent = ui('amne.omradeMer', { name: namn });
      rot.setAttribute('aria-label', namn);
      if (rot.hidden) tillbaka = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : null;
      rot.hidden = false;
      const w = rot.offsetWidth, h = rot.offsetHeight;
      rot.style.left = `${Math.round(Math.min(Math.max(8, x - w / 2), innerWidth - w - 8))}px`;
      rot.style.top = `${Math.round(Math.min(Math.max(8, y + 14), innerHeight - h - 8))}px`;
      // Fokus flyttas till "Mer om …" (osynlig ring för mus och tryck, synlig för tangentbord), och statusraden säger både namnet och att mer finns
      mer.focus({ preventScroll: true });
      say(`${namn}. ${ui('amne.omradeMer', { name: namn })}`, 'omrade');
    },
  };
}
