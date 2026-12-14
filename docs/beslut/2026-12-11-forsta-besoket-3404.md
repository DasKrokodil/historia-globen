# Första besöket: märket, introduktionen och skalraden (2026-12-11, #3404)

Del av #3394. Underlag: fynden U-01, U-02 och U-04 i persona-testet. DasKrokodils beslut 1 och 4 från samma dag gäller: Händelser är fortsatt **av** vid första besöket, och introduktionen får fortsätta flytta året till 1889 men ska säga det i förväg och erbjuda en väg tillbaka.

## Beslut

1. **U-01, märket "Samtidigt 0".** När Händelser är av visar märket ett streck (–) i stället för 0, eftersom 0 läses som "här finns inget". Skärmläsarens text är oförändrad ("avstängt"). Panelens rubrik och hjälptext är omskrivna på fem språk (`panel.eventsOff`, `panel.eventsOffHelp` i `data/vyer.json`): "Händelser är avstängda, så här visas ingenting ännu." och "Slå på Händelser så ser du vad som pågick samtidigt." Förvalet (Händelser av) är oförändrat; "Visste du?"-kortets knapp (alternativ b) ingår inte och lämnas som egen sak.
2. **U-02, introduktionen byter år.** Första steget säger i förväg: "Vi hoppar till 1889, året då Eiffeltornet stod klart. Du kan hoppa tillbaka när du vill." (fem språk i `data/intro.json`; året och händelsen är samma som tidigare, ur händelsen `eiffeltornet`). När introduktionen stängs visas den befintliga raden "Från {år} · Tillbaka" (jump-back, #997) med året före introduktionen och kameran. Raden visas bara om året faktiskt ändrades. Ny funktion `offer()` i `js/controllers/jump-back.js` och en ny återanropning `onClose` i `js/ui/intro.js`.
3. **U-04, skalraden.** Texterna är omskrivna utan facktermen "skala" och med reglaget som ord (`scale.new`, `scale.here`, `tip.year` i `data/ui/*.json`, fem språk). Tipset säger nu att man också kan trycka på året för att hoppa. Texten för ett skalbyte måste rymmas på en rad i 400 px även med de längsta talen (till exempel 18 000 år): alla fem språken är mätta, och de nya texterna är högst lika breda som de gamla (tyska och franska var redan för breda tidigare, nu inte). Den nya totalen ("hela reglaget är cirka … år") och en Hem-knapp ingår inte; Hem/Början är #3415.

## Berör

#3404, `js/ui/panel.js`, `js/ui/intro.js`, `js/controllers/jump-back.js`, `js/main.js`, `data/vyer.json`, `data/intro.json`, `data/ui/*.json`, `index.html`, tester.
