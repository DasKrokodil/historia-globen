// Startbilden i nya sidan (storstädningen k1, kombination A; #5160-spåret): tills besökaren rör något är sidan lugn. Klassen nya-start på body
// göms av css/style.css (en mening om sajten, "Välj ett ämne" som enda tydliga val, hemvyn med flaggskeppet; noterna, Samtidigt-knappen och
// kortets extra knappar väntar). Första tryck, tangent eller hjul tar bort klassen, och allt är som förut. Dolt, inte raderat. Inga texter här.
export const STARTKLASS = 'nya-start';
export const AVSLUTAS_AV = ['pointerdown', 'keydown', 'wheel', 'touchstart'];

/** Sätter startklassen på body och tar bort den vid första handlingen. Ger en funktion som avslutar startbilden direkt (för tester och för kod som själv flyttar sidan). */
export function startaStartbild(body, lyssna) {
  body.classList.add(STARTKLASS);
  let kvar = true;
  const slut = () => {
    if (!kvar) return;
    kvar = false;
    body.classList.remove(STARTKLASS);
    for (const typ of AVSLUTAS_AV) lyssna.removeEventListener(typ, slut, true);
  };
  for (const typ of AVSLUTAS_AV) lyssna.addEventListener(typ, slut, { capture: true, passive: true });
  return slut;
}
