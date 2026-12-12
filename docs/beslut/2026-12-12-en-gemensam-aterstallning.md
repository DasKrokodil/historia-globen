# En gemensam återställning: Återställ vyn ersätter Börja om (#3501)

**Datum:** 2026-12-12

**Beslut D4 av DasKrokodil** i #3501 (del av #3489 och #3460): "Ja, enligt rekommendationen."

**Det här ändrar #3415** (beslut 2026-12-11, U-30): där lämnade Börja om lager och förval kvar med avsikt. Nu återställs de också.

## Beslut
Det finns bara **en** återställning, Återställ vyn. Knappen i Mer och knappen i raden Just nu (#3466) anropar samma funktion (`run` i `js/controllers/restart.js`) och gör exakt samma sak.

Efter Återställ vyn är läget detsamma som vid ett första besök utan sparade val:

| Återställs | Till |
|---|---|
| År | Startåret i `data/vyer.json` (`startYear`). Hoppet går genom Tillbaka-raden ("Från 1889 · Tillbaka"), som ger året och kameran tillbaka i 20 s. |
| Kamera | Startbilden (`js/start-view.js`); i Platt karta hela världen. |
| Fokus | Det man följer och ett tidsintervall avslutas, uppspelningen stannar (platsens regionvy lämnas med fokus). |
| Lager och förval | Startförvalet i Lager (`defaultView`, i dag Visste du?), och ett sparat förval (`hg-vy`) tas bort. Raderna under Mina lager (Behåll mina lager, ögonblick), som förvalen inte styr, går tillbaka till hur menyn börjar (en delad länk kan ha slagit av dem). Visste du?-kortet öppnas som vid starten. |
| Filter | Alla kategorier. |
| Upptäcktsresor | Av. Stilen är lagret `discovery`, som startförvalet slår av. |
| Hastighet | Standardfarten, och den sparade (`hg-speed-ars`) tas bort. |
| Kort och menyer | Faktarutan, Samtidigt-listan, menyerna och popovrarna (årshoppet, intervallformuläret) stängs. |

**Står kvar:** språket, ytan (Glob eller Platt karta) och Inställningar i Mer (Lugn rörelse, Pausa vid).

**Ingen fråga:** Tillbaka finns. **Låst i tur och lektion** som förut: ingenting görs, och besked-raden säger "Avsluta turen eller lektionen först, så kan du återställa vyn."

## Menyn: byter namn i stället för att tas bort
"Börja om" i Mer **byter namn till Återställ vyn** och gör samma sak som knappen i Just nu. Den tas inte bort, eftersom raden Just nu bara syns medan man följer något: utan menyvalet skulle den som har ändrat lager, kategorier eller fart utan att följa något inte ha någon väg hem. Med ett namn på båda ställena lär man sig en sak, och menyn har en enda återställning. Vägen hem är Mer → Återställ vyn (två tryck; på mobil Meny → Återställ vyn). Knappens id (`btn-restart`) och plats i menyn är oförändrade, så att omflyttningen av Mer-menyn i #3500 inte krockar; var den ska stå i grupperingen avgörs där (åtgärdsförslaget P5 föreslår att den flyttas ut ur Lär dig).

Texterna `justnu.reset`, `justnu.resetTitle` och `justnu.resetDone` är borttagna; raden använder `restart.button` och `restart.title`, och beskedet till skärmläsare är `restart.done` på båda ställena. Fem språk, artigt tilltal, franskt hårt blanksteg före kolon. Förklaringen säger startförvalet (inte "startvyn i Lager"), enligt namnen i #3468.

## Namnet (beslutat av DasKrokodil 2026-12-12: behåll Återställ vyn)
Beslut: namnet **Återställ vyn** behålls. Skälet: det säger vad knappen gör (det du ser ställs tillbaka), "Återställ" är tydligare än "Börja om" i raden Just nu, och förklaringen säger vad som står kvar. Frågan "Vad tror du händer om du trycker på Återställ vyn?" tas med i provet med människor i #3502. Bakgrund:

Namnet **Återställ vyn** kommer från issuet och från knappen i Just nu. Enligt #3468 betyder ordet Vy numera bara Glob / Platt karta, och just den lämnar återställningen orörd. Namnet kan därför läsas som att ytan byts. Förklaringen (hovring och skärmläsare) säger uttryckligen att Glob eller Platt karta står kvar. Vill du ha ett namn utan "vy" (till exempel "Börja från början" eller "Återställ allt") är det en textändring i `restart.button` på fem språk; funktionen påverkas inte. De andra texterna i raden Just nu som säger "vy i Lager" (`justnu.viewTitle`, `justnu.viewSr`, `justnu.removeView`) hör till mikrotexterna i #3499 och är inte ändrade här.

## Prov
`tests/webblasare.mjs`, kontrollen "Återställ vyn i Mer och i Just nu …" (dator och mobil): ett färskt besök sparas (adressen utan kameran, kameran inom en grad, förval, Upptäcktsresor, kategorier, fart, sparade val, språk, yta), allt ändras, och efter Återställ vyn, först från Mer och sedan från Just nu, ska allt vara som vid besöket, medan Lugn rörelse och Platt karta står kvar. Mer → Återställ vyn får ta högst två tryck. `tests/just-nu-rules.test.mjs` låser att båda knapparna anropar samma funktion och att Mer har en enda återställning.

## Berör
#3501, #3489, #3460, #3415, #3466, #3468, #3499, #3500. `js/controllers/restart.js`, `js/ui/justnu.js`, `js/just-nu-rules.js`, `js/main.js` (`app.restart`, `app.restoreStartPreset`), `js/timeline.js` (`resetSpeed`), `index.html`, `data/ui/*.json`, `docs/arkitektur.md`. `MODE_RULES` är inte ändrade.
