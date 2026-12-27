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
};
