# Gnällpass om teman och förslagen (2026-12-14)

Uppföljning av [UX-förslagen om Spela, bok och ikoner](2026-12-14-teman-spela-bok-ikoner.md) (beslutsfrågorna i #3633). DasKrokodil sa ja till rekommendationerna och ville att "gnälliga användare" först skulle gå igenom dagens gränssnitt och förslagen och se om fler åsikter dök upp.

**Så gjordes det.** Fyra blinda persona-agenter (nya kort g7–g10, i [personer/](personer/)) körde mot `main` (`60f408a20`), startade utanför repot så att de inte såg koden. Del A: gnällpass på dagens sida med uppgifter om teman (välj Teknik och medicin, tryck Spela, temakortet, bläddra, jämför med Himlen, ta sig ut) plus fritt utforskande. Del B: först när Del A var sparad fick de läsa [förslagen](gnallpass-2026-12-14/forslag-till-personorna.md) (utan skisser av koden) och svara. Loggarna ligger i [gnallpass-2026-12-14/loggar/](gnallpass-2026-12-14/loggar/).

| Persona | Enhet | Handlingar | Kostnad (listpris) |
|---|---|---|---|
| g7 Gunnar, 58, ingenjör | dator 1440×900 | ca 50 | 1,06 USD |
| g8 Elsa, 41, iPhone på kvällen | iPhone 13 | ca 42 | 0,61 USD |
| g9 Tore, 72, försiktig | iPad stående | ca 36 | 0,93 USD |
| g10 Wilma, 16, otålig | liten Android | ca 43 | 0,75 USD |

Ingen av körningarna läste något utanför sin mapp (kontrollerat i transkripten). Allt är **hypoteser** enligt förstudiens regel, utom där en rad säger "verifierat": då har jag själv sett det i en körning av sidan eller i koden. En agent är inte en människa: de är tålmodigare och mer verbala än besökare. Bara Chromium, inte Safari.

## 1. Fynd i dagens sida (n av 4 personor)

| # | Fynd | n | Status |
|---|---|---|---|
| 1 | Spela i Teknik och medicin rullar bara årtalen (251 år/s) utan kort eller stopp. Alla tryckte 3–5 gånger och gav upp. | 4 | Känt (#3633 del 1) |
| 2 | "Lagret {layer} är av" syns i temakortet. | 4 | Känt, #3632 |
| 3 | **Temat startar med en tom glob.** När lagret är det förvalda "Visste du?" syns inga av temats händelser, och inget säger det. Först efter att man bytt Lager till "Alla händelser" syntes en markör. Persona g9: "min verkliga stötesten, inte ordningen i kortet". | 3 | **Nytt, verifierat** (skärmbild: tom glob, 30 händelser enligt kortet) |
| 4 | Ingen "3 av 30", ingen Föregående/Nästa i temat. Man vet aldrig var i temat man är. | 4 | Förslagen täcker det |
| 5 | Himlen stannar vid varje händelse med "Pausad vid …", Teknik rullar. Hastighet (77 mot 251 år/s) och tidsskala byter utan förklaring. Alla såg Himlen som det rätta. | 4 | Känt (1A) |
| 6 | **"Tillbaka till hela tiden" lämnar året där temat slutade** (585 f.Kr., 1989), inte där man började (1325). Länken "Tillbaka till 1325" försvinner efter första Spela. | 4 | **Nytt** |
| 7 | **Knappen säger "Börja vid första händelsen (7100 f.Kr.)", men raden "Vi hoppade till" och listan säger 7051 f.Kr.** Klockan visar 7100. Orsak i koden: `startAtFirst` använder `Math.round(f.from)` och tiden "klämmer mot fokusspannet" (`js/focus/theme.js:51-61`). | 4 | **Nytt, verifierat** (skärmbild: 7100 i knapp och klocka, 7051 i fokusraden) |
| 8 | **Knappen Fakta i fokusraden "gör inget".** I ett tema öppnar den temakortet igen (enligt kommentaren i `theme.js`), och kortet är redan öppet, så inget syns. Namnet Fakta säger inte vad den gör (platser har "Om platsen"). | 4 | **Nytt, verifierat** (knappen syns, inget händer) |
| 9 | Dagens citat (Magna Carta, 1215) ligger överst oavsett år, kan inte stängas, är halvgenomskinligt och tar en fjärdedel av ytan. I temaläge ligger det ovanpå globen. Flera tyckte att det inte passar året. | 4 | Nytt (beteendet inte utrett) |
| 10 | Små gråa monospace-texter (Teman-introt, teckenförklaringen, förklaringsrader) är för små och svaga. | 4 | Hör till #3608 |
| 11 | Märket på Samtidigt ("av", "1", "0", "45") förklarar sig inte. Siffran och flikarnas summor stämmer inte med varandra enligt två personer. | 4 | Nytt |
| 12 | Etiketter och siffercirklar på globen staplas på varandra; några är avklippta vid kanten. | 3 | Nytt |
| 13 | Temats händelselista ligger längst ned i kortet (efter två svep) och är avklippt. | 3 | Förslag 2C löser det |
| 14 | Pausa tar inte direkt: året hann rulla 800–1 100 år efter trycket. | 3 | **Hypotes:** kan vara testmiljön (skärmbilden tar flera sekunder vid 251 år/s). Mät innan något görs |
| 15 | Kortet visar den gamla händelsen medan året rullar vidare (Fyren 284 f.Kr. vid året 539 e.Kr.). | 3 | Hypotes, hör ihop med 1 |
| 16 | Teman, Turer, Lager, Samtidigt, Jämför, Sök och följ: orden skiljer sig inte nog. Teman finns också inne i Sök och följ. Återställ vyn finns på två ställen. | 2 | Hypotes |
| 17 | Jämför slår om hela skärmen och **tar bort det valda temat utan fråga**. Tidsskalan blir kvar på 100 000-årsskalan efteråt. | 1 | Hypotes (1 persona) |
| 18 | Upptäcktsresor: "Täckning 3 %" och "filsidor" är jargong, och knappen byter bara kartstil. | 2 | Hypotes |
| 19 | Oförklarat: "Affisch", jordglobsikonen vid SV liknar Glob-knappen, "Spela ögonblick" (lovar mer än en ring), chipen "Anpassad", "Förval", "linje", "Lager medan du följer". | 2 | Hypotes (ordval, #3617) |
| 20 | Chipen "Tema: …" i Just nu gör inget vid tryck; två olika × (kortet och chipen). | 1 | Hypotes |
| 21 | Händelsekortet ändrar höjd när något fälls ut, och nedre raden (Källor och osäkerhet) klipps av. | 2 | Hypotes |
| 22 | Kom igång hoppar till ett annat år utan förvarning. | 1 | Hypotes |

**Att kolla (fakta, aldrig fynd):** Dagens citat visas med 1215 vid alla år. Saladoiderna "om 85 år (500 f.Kr.)" vid 585 f.Kr. Tsunamier i Aceh "cirka 5451–951 f.Kr." (väldigt brett spann). Bildplacering av Cheopspyramidens etikett. Inget av detta är bedömt; historikern tar det i batch.

**Det som fungerade och ska behållas (alla fyra):** Himlen-spelet med "Står still tills du trycker Fortsätt". Sök och följ (träffar medan man skriver). Hjälp-rutan (kort, tre steg). Språkmenyn med BETA-märkning. Bilder märkta som illustration eller AI. Att alla rutor går att stänga. Platt karta upplevdes som tydligare än globen. Kom igång-guiden (g10).

## 2. Reaktioner på förslagen (Del B)

| Förslag | Ja | Villkor och farhågor | Rang (1 = mest nytta) |
|---|---|---|---|
| **1 Spela hoppar** | 4/4, "det jag saknade" | Måste gälla **alla** teman (alla fyra var oroliga för att det bara blir i vissa). "n av 30" synligt. Knappen byter namn tre gånger (Spela, Fortsätt, Spela igen): g9 störs. Prickarna på tidslinjen får inte bli för små för en tumme. Spola tiden: g7 vill ha lägre hastighet än 251 år/s. | 1 hos g8, g9, g10; 2 hos g7 |
| **2 Temakortets ordning** | 4/4 | Markera aktuell rad i listan (g7). Listan med 115 rader (Personer) behöver rubrik som följer med eller sök (g7). Ordet "Kartan" är vagt, g9 trodde det var själva kartan. Börja-knappen får inte skjutas ned av listan (g9). Linjer på från början: g8 osäker, andra ja. g10 vill ha en liten bild per rad. | 3 hos alla |
| **3 Temat som bok** | 4/4 villkorat | **Omslaget måste gå att hoppa över och vara litet** (g7, g8, g10). Boken ska **ersätta** ruta, inte läggas till (g7, g8): tätheten är redan problemet. Arket får inte täcka halva iPad-skärmen stående och bör gå att dra ned (g9, g10). "Kapitel" för oberoende händelser känns stort (g9). | 2–4 |
| **4 Ikoner** | 1 ja, 3 likgiltiga | g10 gillar. g7, g8: gör ingen nytta. g9 litar inte på ikon utan text. Alla fyra rangordnade den sist eller näst sist. | 5–6 |
| **5 Teckningar** | 1 ja, 3 tveksamma | g7 vill hellre ha en ärlig tom ruta än en teckning som kan läsas som fakta. g8 och g9 såg aldrig en tom ruta. Märkningen "ILLUSTRATION" uppskattas (alla). | 5–6 |
| **6 Buggen {layer}** | 4/4 | "Gör det först, det tar minst tid." | 1–4 |

**Samlad bedömning.** Rekommendationerna i #3633 står sig: Spela, temakortet och buggen är det alla vill ha. Det som ändras:

1. **Ikoner och teckningar sänks** till sist i turordningen. Billigt, men ingen uppger att det löser något de gnällde på.
2. **Boken ska bli en lättare bok:** omslaget litet och överhoppningsbart, bara på ett ställe i gränssnittet (inte en ruta till), och "Kapitel X av Y" på händelsekortet kommer före omslaget.
3. **Fyra nya saker som fyra av fyra tog upp och som inte fanns i förslagen** kommer före boken: tom glob vid temastart (#3), Tillbaka till rätt år (#6), 7100/7051 (#7) och Fakta-knappen (#8). Plus Dagens citat (#9).

## 3. Egna förslag från personorna (urval, flest först)

- Temat sätter själv rätt lager (eller frågar "Vill du slå på Händelser?" med en knapp). Nämndes av g7, g8, g9, g10.
- "Tillbaka" ska återställa året före temat. g9: två knappar, "Avsluta temat" och "Avsluta och gå tillbaka till 1325".
- Visa aktuellt tema markerat i Teman-listan (g9). Chipen "Tema: …" ska öppna temakortet (g9).
- Dagens citat stängbart, och dolt i temaläge (g8, g10).
- Fakta-knappen: gör den synlig eller ta bort den (g7, g8, g10). Förslag: "Om temat".
- Större och ljusare liten text, ett läge för större text (g7, g8, g9).
- Förklara "linje", "Förval", "Affisch", "Anpassad", "Täckning" i klartext (g9, g7).
- Samtidigt och Jämför ska inte rensa valt tema utan att fråga (g7).

## 4. Inte kontrollerat

Safari, Firefox, riktig pekskärm och skärmläsare. Fynd 14 (Pausa) kan vara testmiljön. Fynd 9 (Dagens citat): jag har inte undersökt om citatet är knutet till dagens datum eller till året. Persona-körningarna fångar förväntningar, inte mätningar: kollisionskartan och stängmätningen är fortfarande rätt verktyg för överlapp.
