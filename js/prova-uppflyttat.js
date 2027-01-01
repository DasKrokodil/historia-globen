// Områden som flyttas upp ur provläge till standard (#5127, del av #4572; DasKrokodil 2026-12-27: "5 jag vill ha med alla dessa").
// I dev-bygget är de påslagna utan ?prova= (?prova=av stänger allt). I produktion är de AV tills UPPFLYTTADE_I_PRODUKTION sätts till true
// i en egen pull request vid releasen; den här raden är den pull requesten (DasKrokodil: "Alla standard"). scripts/provlage.py kontrollerar formen.
export const UPPFLYTTADE_I_PRODUKTION = true;

/** En rad per område (true = uppflyttat). Kommentarraderna mellan raderna håller pull requests från att krocka. */
export const UPPFLYTTADE = {
  animationer: true,
  // figurer
  figurer: true,
  // vasen
  vasen: true,
  // musik
  musik: true,
  // relief
  relief: true,
  // platsruta (#5409, beslut 2026-12-29: ett tryck på kartan visar en ruta; Länder är fast ingång i Visa)
  platsruta: true,
  lander: true,
  // mjuk övergång glob ↔ Platt karta (#3817, beslut 2027-01-01); false stänger av den för alla
  platt: true,
};

/** Den nya sidan (storstädningens k1: ämnesvyn med Ämnen, ämnesark, ämnesrad och Spela ämnet) är standard i dev-bygget utan ?prova=amnen.
 *  Det gamla läget finns kvar med ?vy=dagens (eller ?prova=av). Produktionen styrs av AMNEN_I_PRODUKTION nedan. */
export const AMNEN_STANDARD = true;

/** EN växel för produktionsbygget (CF_PAGES_BRANCH=production, PROVLAGE=false): true = besökare på historiagloben.se får den nya sidan
 *  (samma som dev, se AMNEN_STANDARD), false = dagens sida. Inget publiceras förrän DasKrokodil slår ihop release-pull requesten.
 *  Sätt false för att gå tillbaka utan annan ändring; ?vy=dagens ger dagens sida även med true. Det här är det enda provläget som får
 *  vara på i produktion: scripts/provlage.py kontrollerar formen (docs/beslut/2026-12-28-ny-sida-i-produktion.md). */
export const AMNEN_I_PRODUKTION = true;

/** I den nya sidan hör figurer och animationer hemma (scener i faktarutan, konceptet k1); de övriga har ingen plats i konceptet och
 *  ligger som val i Lager, AV vid start. Ett sparat val (hg-omrade-<id>) gäller före detta. */
export const AV_VID_START_NYA_SIDAN = ['vasen', 'mytologi', 'musik', 'relief'];
