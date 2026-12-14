# Logg – skärmläsaranvändare, dator

Obs: Det här är en simulering som bara läser tillgänglighetsträdet. Inget av detta ersätter en riktig skärmläsarattest. Jag har inte tittat utanför min mapp.

## Uppgift 1: Vad är det här?
Träd: "Historia-globen" (h1), år 1325 som knapp, "1300-talet · även 50 år före och efter". Vy Glob/Platt karta, Stil, Utforska (Samtidigt 0, Sök och följ, Turer, Lager), Mer, ett "Visste du?"-kort (Mansa Musa, Ibn Battuta, Tenochtitlan), tidsreglage med ett slider. Jag förstår: en historisk jordglob med tidslinje där man byter år. Globen är en region med lång beskrivning. Konstigt: slidern innehåller ~75 knappar som alla heter bara "Visste du?" – oskiljbara. Inga rubriker utöver h1, få landmärken. Fokus: "ingenting har fokus" vid start.

| steg | mål | förväntade mig | gjorde | hände | stämde? | irr. | skärmbild |
|---|---|---|---|---|---|---|---|
| 1 | förstå sidan | få en bild | trad, fokus | se ovan | ja | 2 | – |

## Uppgift 2
Förväntan: "Samtidigt 0"-knappen öppnar en lista. Gjorde: tryckpa "Samtidigt". Hände: panel "Samtidigt i världen" öppnades men sa "Händelselagret är avstängt" – jag fick först slå på Händelser (extra steg, tydlig knapp, bra text). Fokus efter öppning: på "Stäng"-knappen i panelen (bra). Efter påslag: 53 pågår, 78 nära; flikar per världsdel (Amerika förvald, utan att jag valt). Tre första posterna (Amerika, under "Hände år 1325"/"Pågick då"): 1) Det första templet på Templo Mayor byggs, cirka 1325, Tenochtitlan; 2) Tenochtitlan, cirka 1325–1521 (två källor stämmer); 3) Codex Zouche-Nuttall målas, 1300–1399. Posternas namn innehåller datum, plats och källstatus – bra.
Anm: globens markörer lästes upp som "19 händelser nära varandra: 5 kulturhändelser..." – informativt men oklart hur man tar sig in i en grupp utan mus ("Zooma in").

## Uppgift 3
Förväntan: kort med rubrik och text. Gjorde: tryckpa på första posten (Templo Mayor). Hände: listpanelen försvann och ett kort "Om händelsen" (region) öppnades; fokus meddelades som "Stäng" (kortets, antar jag). Innehåll: h3 med namn, "cirka 1325", knapp "i" (namn "Visa vad som är osäkert"), plats · kategori "Religion", figur med bild (mycket lång alt-text, men bra), två stycken text, och grupp "Källor och osäkerhet · 1 källa · Händelsen: källkontrollerad" (hopfälld). Stämde mest.
Saknas/oklart: knappen visar bara "i" (namnet hjälper). Statusen "Händelsen: källkontrollerad" är ett kryptiskt uttryck – vad betyder det? Bildtexten är avklippt med "…" i texten men hela i alt. Listan stängdes utan besked, så jag kommer inte åt de andra posterna utan att öppna om den. Ingen tydlig rubriknivå-hierarki (h3 utan föregående h2 i kortet).

## Uppgift 4
Förväntan: Stäng-knappen stänger kortet. Gjorde: `tryckpa "Stäng"` – fungerade inte ("ingen synlig knapp med texten Stäng"; den synliga texten är bara "×", så namn och synlig text skiljer sig – för en röststyrningsanvändare ett hinder). Prövade sedan Escape. Hände: kortet stängdes, fokus hamnade på "Samtidigt"-knappen (där jag kom ifrån – bra), och Visste du?-kortet kom tillbaka. Men status-regionen längst ned sa fortfarande "Om händelsen: Det första templet…" – ingen besked om att kortet stängts. Stämde delvis.

## Uppgift 5
Förväntan: "1 år framåt" ändrar året och något meddelas. Gjorde: `tryckpa "1 år framåt"` – misslyckades (synlig text är "+1"); `tryckpa "+1"` funkade. Hände: året blev 1326, status meddelade "År 1326: 51 händelser." och Samtidigt-knappen uppdaterades till "51 pågår, 80 nära". Fokus låg kvar på knappen (bra). Stämde. Brasst: meddelandet säger antal men inte vad som visas på globen. Visste du?-kortet ändrades inte märkbart (jag hörde inget om det).

## Uppgift 6
Förväntan: Turer öppnar en lista, jag väljer en och startar. Gjorde: tryckpa "Turer" (fokus hamnade på första turens rubrik, "summary"), tryckpa "Tre platser, 1324–1325" (fälldes ut med beskrivning), tryckpa "Starta turen", Enter på "Nästa →". Hände: Steg 1 av 3 visades (Kairo, juli 1324), status-regionen läste upp "Steg 1 av 3. Kairo, juli 1324. [text]. Om händelsen: Mansa Musa i Kairo"; fokus flyttades till "Nästa →". Efter Enter: "Steg 2 av 3. Tanger, 14 juni 1325…" meddelades. Ja, steg meddelas, och tiden/knappar spärras med besked ("Samtidigt väntar tills turen är slut", "Turen styr tiden"). Stämde.
Anm: det meddelas mycket på en gång (hela stegtexten plus kortets namn), och händelsekortet öppnas automatiskt under turen samtidigt som tursteget – två regioner med nästan samma text. Året ändras (1324 → 1325, "disabled"-knapp) utan eget besked.

## Resultat per uppgift
1. Klar (2 handlingar: trad + fokus räknas ej). Svårast: förstå hur mycket som finns; ~75 "Visste du?"-knappar i slidern.
2. Klar, ~3 handlingar. Svårast: lagret var avstängt, extra steg.
3. Klar, 1 handling.
4. Klar, 2 handlingar (första försöket med "Stäng" misslyckades, Escape funkade). Fokus hamnar på Samtidigt-knappen.
5. Klar, 2 handlingar. Året meddelas ("År 1326: 51 händelser.").
6. Klar, 4 handlingar. Steget meddelas.
Totalt cirka 13 handlingar av 50.

## Där jag tvekade eller blev förvirrad
- Steg 1: Första trad gav ~75 identiska "Visste du?"-knappar i slidern. Vet inte vilka som är vilka eller vilket år de hör till.
- Steg efter Escape: status sa fortfarande "Om händelsen: …" trots att kortet stängts.
- Globens markörer ("2 händelser nära varandra… Zooma in") – jag vet inte hur jag med tangentbord kommer in i en grupp; texten nämner piltangenter, plus/minus, Enter.

## Där det jag förväntade mig inte hände
- tryckpa "Stäng" och tryckpa "1 år framåt" fann inget: synlig text är "×" och "+1" medan tillgängligt namn är annat. Röststyrning ("klicka Stäng") skulle också fallera.
- Samtidigt-knappen visade 0 och panelen sa avstängt vid start; jag förväntade mig en lista.
- Efter att ha öppnat en händelse försvann listan; inget besked om hur man kommer tillbaka.

## Ord eller saker jag inte förstod
- "Händelsen: källkontrollerad" / "två källor stämmer" / "osäker uppgift": vad är skillnaden?
- "Tonade markörer" (visuellt begrepp) i bannern – jag kan inte se toner.
- "Tecken händelse Visste du? resa ny skala" (grupp i sidfoten, verkar vara en teckenförklaring för sighted).
- "Fun facten: källkontrollerad" (blandar svenska/engelska).
- "Stil: Upptäcktsresor" – vad är en stil?
- "Visa riken", "Fler lager", "Lager".
- Knappen "i".

## Det som fungerade bra och borde behållas
- En h1, tydliga rubriker i paneler (h2/h3), flikar per världsdel med antal.
- Statusmeddelanden vid årsbyte och tursteg; "Steg 1 av 3".
- Fokus flyttas in i öppnade paneler och tillbaka till utlösaren vid Escape.
- Rikliga och informativa etiketter på händelser (datum, plats, källstatus) och på globens kluster.
- Avstängda kontroller under tur har förklaring.
- Escape-tipset och "Händelserna finns också i listan" i globens beskrivning – bra alternativ till globen.

## Det jag skulle ändra
- Ge sliderns ~75 knappar unika namn (t.ex. "Visste du? 491 f.Kr.") eller dölj dem för skärmläsare, och ge slidern ett värde (aktuellt år, aria-valuenow/valuetext).
- Låt synlig text och tillgängligt namn stämma (×/Stäng, +1/1 år framåt).
- Meddela när kort/paneler stängs (status stod kvar).
- Starta Samtidigt med lagret på, eller förklara tidigare.
- Kortare, tydligare uppläsning av tursteg; undvik dubbel text.
- Förklara källstatus-orden i klartext.

## Att kolla
- Tre platser-turen: "21-årige Ibn Battuta" 1325 (påstående i turen, jag bedömer det inte).
- "Tenochtitlan, cirka 1325–1521" visas som "pågår" – bara noterat att datumen förefaller sammanfalla med grundandet.
- Templo Mayor "byggs 1325" med "1 källa" medan andra har tre.
- Bildtext säger Codex Mendoza "omkring 1541" – inte kontrollerat.
