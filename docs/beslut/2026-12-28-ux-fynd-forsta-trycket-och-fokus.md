# UX-fynd efter release: första trycket, fokus och medaljkorset (2026-12-28)

Del av #5233. DasKrokodil har beställt att UX-fynden efter releasen rättas ("Starta efter releasen"). Ingen beslutad design ändras (K1 "Rensad sajt med scener" är oförändrad); det här är rättelser av beteende som inte var avsett.

- **Startbilden avslutas på klick, tangent, hjul eller drag** (inte på `pointerdown`/`touchstart`). Orsaken: när kortet växte vid fingrets första kontakt flyttades "Välj ett ämne" innan fingret lyftes, så trycket kunde missa. Provat i Chromium med touchStart, paus och touchEnd på 400 px: före rättningen öppnades inte arket, efter öppnas det.
- **Medaljkorset** flyttar fokus till Visste du?-kortets knapp (eller fliken) när medaljerna stängs. Placeringen (`top:-50px` på mobil) mättes på 400 px: korset ligger fritt från sidhuvudets knappar och från medaljerna; ingen ändring av läget, bara en kontroll som håller det så.
- **Områdesetiketten** tar fokus på "Mer om …", statusraden (live-regionen) säger namnet och "Mer om {namn}", Escape ger fokus tillbaka dit det kom ifrån, och etiketten ligger en nivå under Meny (inte lika högt).
- **Utfällt kort**: ligger fokus på "Välj ett ämne" när kortet fälls ut helt (raden göms med `visibility:hidden`) flyttas det till kortets knapp.
- Raderna under "kan vänta": dubbel nyckel `amne.more` borttagen (samma värde) och `ff.minLabel` tillagd i `data/ui/sv.json` (samma text som i `index.html`). Övriga rader (ellips på `.amne-sub`, Spela-från-årets breddbyte, kontrasten på `.prova-figur-info`) är kvar: de är utseendefrågor som kräver visuell avvägning.
