# Fynd som UX-genomgången missade

Varje gång DasKrokodil hittar något som ser konstigt ut och som genomgångarna inte fångade skrivs en rad här (beslut 2026-11-16,
#1799): vad han såg, vilken yta, och vilken fråga eller vilket tillstånd i genomgången per yta som hade fångat det. Högst en rad
per fynd. Loggen ersätter inte issuet för själva felet, och agenten läser den före varje genomgång.

De sex frågorna: **1 Förväntan**, **2 Först**, **3 Ointressant**, **4 Tillstånd**, **5 Läsbarhet och mobil**, **6 Vad är öppet, och hur stänger jag det?** (lades till 2026-12-12, #3489).

| Datum | Yta | Vad som sågs | Fråga eller tillstånd som hade fångat det | Issue |
|---|---|---|---|---|
| 2026-11-15 | Regionvyn, Aotearoa år 33 000 f.Kr. | Många händelser visas långt före någon bodde där. | 4 Tillstånd: år långt före platsens första händelse. | #1786 |
| 2026-11-15 | Platskort i regionvyn | Man trodde sig redan vara i regionvyn och väntade sig att kunna trycka på landet; knappen "Visa i regionvy" var förvirrande. | 1 Förväntan: vad trycker en besökare på för att få fram uppgifterna? | #1790, #1791 |
| 2026-11-15 | Platskort och händelsekort | Källinfo, "linjen visar dagens gräns" och kategorinoten låg först och störde. | 2 Först och 3 Ointressant. | #1789, #1792 |
| 2026-11-15 | Turkort i en tur (steg 1 och 2) | Andra händelser var tända under turen, och texten var svår att läsa i ett svep. | 4 Tillstånd: lager som inte hör till steget; 3 Ointressant; 5 Läsbarhet. | #1784, #1785, #1793 |
| 2026-11-15 | Samtidigt-panelen | Menyn var oöverskådlig. | 2 Först: vad syns i första synfältet. | #1782 |
| 2026-11-15 | Kartan över Europa | Danska flaggan hamnade i havet. | 4 Tillstånd: symbolen ligger utanför områdets yta. | |
| 2026-11-16 | Menyerna, vägen till länder och regionvyn | Vyn kändes bra, men vägen dit kändes inte logisk i menyerna. | 1 Förväntan, börjat före ytan: från startbilden, utan att veta vad ytan heter, vilka ord och hur många tryck leder dit? | #1853 |
| 2026-12-11 | Alla paneler, menyer och dialoger (Hjälp bakom Samtidigt, kryss saknas på dator och iPad, Escape i Platt karta bytte vy, flera rutor över varandra) | Öppna fönster man inte vet hur man stänger. Genomgången ställde fem frågor per yta, men ingen av dem mätte stängsättet: synligt kryss, Escape, tryck utanför, fokus. Fråga 4 nämnde "en annan yta öppen" men gjordes för hand, för några ytor, aldrig som ett pass över alla ytor och par av ytor. | 6 Vad är öppet, och hur stänger jag det? per yta. `tools/anvandartest/stangmatning.mjs` mäter nu detta på dator och mobil efter varje release. | #3489, #3495 |
| 2026-12-13 | Följ plats och tryck Spela på telefon (iPhone 14 Pro i Safari, 393 × 660, och liggande 852 × 340): platsens karta (Småland) och land på globen (Kazakstan) | Sju lager över kartan, pausen under Följ-raden och bara 2 s, klippt etikett och Följ-rad. Stapeln av rutor och pausen i platsens karta var förvirrande, men gnällpasset såg det inte. | 4 Tillstånd (ett läge öppet medan ett annat pågår, och spelning över tid), 2 Först, 5 Läsbarhet och mobil. Missades av sex skäl: ingen uppgift och ingen persona följde en plats i platsens karta (ingen logg innehåller "Lämna platsens karta"), ingen landskapsuppgift i något personakort, ingen enhetsprofil med liggande telefon över 761 px bred, inget mätte tid (agenten ser tillståndet efter pausen), och verktygen hade inget läge för att följa och spela. **Täcks nu av:** personakortet `p13-folj-plats-telefon.md` (pauslogg, två enheter), enheterna `iphone14pro` och `iphone14pro-liggande`, lägena `följ-*` i `kollisionskarta.mjs`, ytorna `platsens-karta` och `folj-*-paus` i `stangmatning.mjs`, och pausloggen `matning/pauser.json` i `ut.mjs`. | #3557, #3577 |

## Frågor som lagts till efter baslinjen (2026-11-16)

Se [baslinjegenomgången](2026-11-16-baslinje-per-yta.md), avsnittet "Vad genomgången lärde oss":

- **Fråga 2 (Först):** vilken text syns i kortet utan rullning, och finns en signal om att det finns mer?
- **Fråga 3 (Ointressant):** använder två ytor samma ord för olika saker (till exempel "Samtidigt")?
- **Fråga 4 (Tillstånd):** nollställs rullningen när innehållet byts, och vad händer när en annan yta öppnas medan den här är öppen?
- **Fråga 6 (Vad är öppet, och hur stänger jag det?, 2026-12-12, #3489):** per yta: vad är öppet samtidigt, finns ett synligt kryss eller en stängknapp (minst 44 px på pekskärm), stänger Escape och tryck utanför det som ska, var hamnar fokus vid öppning och stängning, ligger något över något annat? Mäts av `tools/anvandartest/stangmatning.mjs` efter varje release; baslinje i [2026-12-12-stangmatning-baslinje.md](2026-12-12-stangmatning-baslinje.md).
- **Fråga 4 (Tillstånd, 2026-12-13, #3577):** spela i minst en minut i varje läge man kan följa (en plats i platsens karta, ett land på globen, ett krig, en resa): hur många rutor ligger över kartan, hur länge står varje paus och hann man läsa den, går något vidare bakom en öppen meny, och ser man var på kartan det som pausen handlar om ligger? Täcks av personakortet `p13-folj-plats-telefon.md` och lägena `följ-*` i `tools/anvandartest/kollisionskarta.mjs`.
