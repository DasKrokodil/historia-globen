// Startbilden i nya sidan (storstädningen k1, kombination A; #5160-spåret): tills besökaren rör något är sidan lugn. Klassen nya-start på body
// göms av css/style.css (en mening om sajten, "Välj ett ämne" som enda tydliga val, hemvyn med flaggskeppet; noterna, Samtidigt-knappen och
// kortets extra knappar väntar). Första klick, tangent, hjul eller drag tar bort klassen, och allt är som förut. Dolt, inte raderat. Inga texter här.
// Ett tryck avslutar inte på pointerdown/touchstart: då växer kortet och raden flyttas innan fingret lyfts, så att trycket på "Välj ett ämne" kan missa
// (UX-fynd 1, #5233). Klicket avslutar i fångstfasen, före knappens egen hanterare; ett drag (klotet, tidslinjen) avslutar när fingret rört sig DRAG_PX.
export const STARTKLASS = 'nya-start';
// Visste du?-kortet står kvar litet tills besökaren själv öppnar det (#5664): annars växte det vid första trycket var som helst och flyttade
// Välj ett ämne. Källraderna, händelserna och kortets övriga knappar kommer när kortet öppnas.
export const KORTKLASS = 'ff-lugnt';
export const OPPNAR_KORTET = '#ff-more, #ff-handle, #ff-tab, #ff-text, .ff-eyebrow';
export const AVSLUTAS_AV = ['click', 'keydown', 'wheel'];
export const DRAG_PX = 8;

/** Sätter startklassen på body och tar bort den vid första handlingen. Ger en funktion som avslutar startbilden direkt (för tester och för kod som själv flyttar sidan). */
export function startaStartbild(body, lyssna) {
  body.classList.add(STARTKLASS, KORTKLASS);
  const oppna = e => {
    if (!e.target?.closest?.(OPPNAR_KORTET)) return;
    body.classList.remove(KORTKLASS);
    lyssna.removeEventListener('click', oppna, true);
    // Visa mer döljs när kortet öppnas: fokus går till en knapp som syns, inte till sidans början
    if (e.target.closest('#ff-more')) for (const id of ['ff-handle', 'ff-min']) {
      const knapp = lyssna.getElementById?.(id);
      knapp?.focus({ preventScroll: true });
      if (knapp && lyssna.activeElement === knapp) break;
    }
  };
  lyssna.addEventListener('click', oppna, { capture: true });
  let kvar = true;
  const slut = () => {
    if (!kvar) return;
    kvar = false;
    body.classList.remove(STARTKLASS);
    for (const typ of AVSLUTAS_AV) lyssna.removeEventListener(typ, slut, true);
    for (const typ in drag) lyssna.removeEventListener(typ, drag[typ], true);
  };
  for (const typ of AVSLUTAS_AV) lyssna.addEventListener(typ, slut, { capture: true, passive: true });
  let start = null;
  const ned = e => { start = { x: e.clientX, y: e.clientY }; };
  const flytt = e => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > DRAG_PX) slut(); };
  const upp = () => { start = null; };
  const drag = { pointerdown: ned, pointermove: flytt, pointerup: upp, pointercancel: upp };
  for (const typ in drag) lyssna.addEventListener(typ, drag[typ], { capture: true, passive: true });
  return slut;
}
