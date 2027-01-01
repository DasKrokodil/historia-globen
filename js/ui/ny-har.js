// "Ny här? Kom igång" på startbilden (#5664, nr 13): ett synligt första val till samma introduktion som Meny › Hjälp › Kom igång.
// Länken och raden om sajten står kvar tills besökaren stänger dem (×), öppnar introduktionen eller använder Sök eller ett ämne (#5722).
// Förut försvann de vid första trycket var som helst, också ett tryck på klotet, och layouten hoppade.
import { ui } from '../i18n.js';
import { STARTKLASS } from '../amnen-start.js';

export const NYHARKLASS = 'ny-har';
// Sök (toppknappen och Meny), Kom igång i Meny och ett val i ämnesarket eller dess Spela-knapp
export const ANVANDER = '#btn-search, #btn-focus, #btn-intro, #amnen-spela, #amne-ark [data-amne], #amne-ark [data-tema]';

export function visaNyHar(intro, doc = document) {
  const mening = doc.querySelector('.masthead .brand-tag');
  if (!intro.ready || !mening || !doc.body.classList.contains(STARTKLASS)) return;
  const rad = doc.createElement('span');
  rad.className = 'ny-har-rad';
  const lank = doc.createElement('button');
  lank.type = 'button';
  lank.id = 'ny-har';
  lank.className = 'link-btn ny-har-lank';
  lank.textContent = ui('top.newHere');
  const stang = doc.createElement('button');
  stang.type = 'button';
  stang.id = 'ny-har-x';
  stang.className = 'ny-har-x';
  stang.setAttribute('aria-label', ui('common.close'));
  stang.innerHTML = '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-stang"/></svg>';
  rad.append(lank, stang);
  mening.after(rad);
  doc.body.classList.add(NYHARKLASS);

  const click = e => { if (e.target.closest?.(ANVANDER)) bort(); };
  function bort() {
    doc.body.classList.remove(NYHARKLASS);
    doc.removeEventListener('click', click, true);
  }
  doc.addEventListener('click', click, { capture: true });
  lank.addEventListener('click', () => { bort(); intro.open(lank); });
  stang.addEventListener('click', () => {
    bort();
    doc.getElementById('amne-knapp')?.focus({ preventScroll: true }); // fokus hamnar annars på body
  });
}
