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

/** Den nya sidan (storstädningens k1: ämnesvyn med Ämnen, ämnesark, ämnesrad och Spela ämnet) är standard i dev-bygget utan ?prova=amnen.
 *  Det gamla läget finns kvar med ?vy=dagens (eller ?prova=av). Produktionsbygget berörs inte: PROVLAGE=false där, så flaggan gör ingenting
 *  förrän DasKrokodil har gett besked och produktionen får en egen växel i en egen pull request (docs/beslut/2026-12-27-ny-sida-som-standard.md). */
export const AMNEN_STANDARD = true;

/** I den nya sidan hör figurer och animationer hemma (scener i faktarutan, konceptet k1); de tre andra har ingen plats i konceptet och
 *  ligger som val i Lager, AV vid start. Ett sparat val (hg-omrade-<id>) gäller före detta. */
export const AV_VID_START_NYA_SIDAN = ['vasen', 'musik', 'relief'];
