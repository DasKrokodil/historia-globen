// "Ny här? Kom igång" på startbilden (#5664, nr 13): ett synligt första val till samma introduktion som Meny › Hjälp › Kom igång.
// Länken står kvar tills besökaren gör något annat. Tab (och Skift efter ett Tab, för Skift+Tab) räknas inte, så att den går att nå
// med tangentbordet (startbilden själv avslutas av varje tangent, js/amnen-start.js).
import { ui } from '../i18n.js';
import { DRAG_PX, STARTKLASS } from '../amnen-start.js';

export const NYHARKLASS = 'ny-har';

export function visaNyHar(intro, doc = document) {
  const mening = doc.querySelector('.masthead .brand-tag');
  if (!intro.ready || !mening || !doc.body.classList.contains(STARTKLASS)) return;
  const lank = doc.createElement('button');
  lank.type = 'button';
  lank.id = 'ny-har';
  lank.className = 'link-btn ny-har-lank';
  lank.textContent = ui('top.newHere');
  mening.after(lank);
  doc.body.classList.add(NYHARKLASS);

  let start = null, tabbat = false;
  const lyssnare = {
    click: e => { if (e.target !== lank) bort(); },
    wheel: () => bort(),
    keydown: e => {
      if (e.key === 'Tab') tabbat = true;
      else if (e.target !== lank && !(e.key === 'Shift' && tabbat)) bort();
    },
    pointerdown: e => { start = { x: e.clientX, y: e.clientY }; },
    pointermove: e => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > DRAG_PX) bort(); },
    pointerup: () => { start = null; },
    pointercancel: () => { start = null; },
  };
  function bort() {
    doc.body.classList.remove(NYHARKLASS);
    for (const typ in lyssnare) doc.removeEventListener(typ, lyssnare[typ], true);
  }
  for (const typ in lyssnare) doc.addEventListener(typ, lyssnare[typ], { capture: true, passive: true });
  lank.addEventListener('click', () => { bort(); intro.open(lank); });
}
