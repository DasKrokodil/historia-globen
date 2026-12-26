# k3-rorelse: Rörelsegranskaren (Storstädningen, fas 2)

Inget i repot är ändrat. Allt ligger under `(arbetsmapp, ej incheckad) ` (maskinläsbart: `k3-rorelse.json`, bevis i `bevis/k3-rorelse-*`, skript i `skript-k3-rorelse/`).

## Utslag
Sidans egna rörelser är i stort sett rätt: flygningar 1,1 s och tål avbrott, årsbyten ritas inom 19 ms, vilande glob kostar noll, Lugn rörelse hoppar. Problemen ligger i det som inte syns i produktion: de 126 animationerna (60 min speltid, 4 362 rader kod, 699 KiB data som ändå laddas vid start).

## Läs detta först (förbehåll)
- Allt är mätt i programvaru-GL (SwiftShader) på en delad maskin där andra agenter körde webbläsare (lastsnitt 0,5-5,9, median 2,9). Bilder/s i absoluta tal säger ingenting om en telefon. Jag kan inte bedöma om rörelse flyter. Rangordning och stopp (glapp) är det som går att tro på; JS-tid i CPU-profil något mer.
- Animationerna och Tidsresenären finns bara i dev-bygget. Jag slog på dem genom att skriva ett svar på en enda fil (`js/prova-bygge.js`) i webbläsaren; repot är orört.
- Animationerna spelades med komprimerad tid (x4 och x8): mätet är kostnad per bildruta, inte verklig tid.

## Rangordning (1 = värst)
| # | Allvar | Fynd | Art |
|---|---|---|---|
| 001 | 2 | Animationsrutan täcker ca 55 % av mobilskärmen med text; scenen får 35 % | sett |
| 002 | 2 | Slagen (24+Midway): median 4,2 bilder/s mot 6,8-15,7, glapp över 1 s i alla 24 | uppmätt |
| 003 | 2 | Serie-scenerna och Cai Lun hänger 2-6 s: ytor med brus byggs synkront (figurer-yta.js, 23 % av Kilskriften) | uppmätt |
| 004 | 3 | 78 av 126 animationer över 20 s (beslutet: 20), ingen paus eller skrubba | uppmätt |
| 005 | 3 | 78 behövs, 48 bör bli stilla kort eller tas bort | sett |
| 006 | 3 | moments.json 731 KiB hämtas vid start men 99 % är animationer som inte visas | uppmätt |
| 007 | 3 | Valt kort håller globen ritande 11,9 bilder/s i vila (pulsen); Lugn: 0 | uppmätt |
| 008 | 3 | Utrullning efter svep räknas per bildruta (1,7 s vid 60 Hz, 0,85 s vid 120 Hz, 5 s vid 20 bilder/s) | uppmätt |
| 010 | 3 | 22 % av huvudtråden under uppspelning är DOM-mätning (clientHeight, fitYear) | uppmätt |
| 011 | 3 | Tidsresenären: studs, stämpel, skak, maskot, AI-bilder (leksaksspråk) | sett |
| 009 | 4 | Spela upp tiden stannar efter 6 år i startvyn (Visste du?-paus) | uppmätt |
| 012 | 4 | Leksakslista: spelet, svävande medaljer, nickande pil. Trupper och karavell: nej | sett |
| 013 | 4 | prefers-reduced-motion ändrat efter laddning följs inte av globen | uppmätt |
| 014 | 5 | Texten för Lugn rörelse lovar att globen inte snurrar; den snurrar aldrig (död kod) | sett |
| 015 | 5 | Rad över provlägets märkning vid inzoomning (dev) | sett |

## Vilka rörelser ska bort, vilka behövs
- **Behövs (78):** rutt 19, serie 16, våg 9, områden 9, spridning 8, nedfall 5, samtidighet 3, askmoln 1, bälte 1, fem slag (Cannae, Hastings, Salamis, D-dagen, Kadesh), Eddington 1919, Halley.
- **Stilla kort eller bort (48):** minne 13 (scenen är redan "ingen rörelse"), 15 punktscener (komet, meteor, stjärnfall, skugga, satellit 2, raket, uppfart, flygningar, månfärd, signal 3, månskugga), 20 slag.
- **Bort:** Tidsresenären (spel.html, resa-kod, resa-CSS), medaljernas svävning, pulsen som håller globen vaken, autorotation (död kod).
- **Behåll:** flygningen 1,1 s, årsbytena, startflygningen, "Börja här"-pilen (kan stå still).

## Leksaker eller inte
Ja: Tidsresenären och resa-turens CSS (studs, stämpel, skak), medaljernas svävning, den nickande pilen. Nej: trupperna i slagen (strategispelsminiatyrer) och karavellen (modellbåt, men stilrent nog). Väsen och de 483 figurformerna bedömdes inte på nära håll.

## Checklista för DasKrokodils telefon (5-10 punkter)
Öppna dev-adressen (där `?prova=animationer` fungerar).
1. `?prova=animationer&visa=slaget-vid-cannae`, tryck "Visa tid och plats": rör sig trupperna jämnt, eller kommer bilderna i ryck? Räkna glapp över en halv sekund.
2. Samma med `visa=d-dagen` och `visa=kilskriften`: stannar bilden 2 sekunder när platser tänds?
3. Hur mycket av skärmen är kartan medan texten visas? Går Stoppa/Stäng att nå utan att scrolla (också liggande)?
4. Starta Spela upp tiden i startvyn med Händelser på: stannar den efter några år, och rör sig årtalet jämnt?
5. Välj en händelse, lägg telefonen i 2 minuter: blir den varm, sjunker batteriet märkbart? Gör om med Lugn rörelse på.
6. Svep globen snabbt: rullar den ut ungefär 1-2 sekunder och stannar mjukt?
7. Tryck på en händelse i Samtidigt-listan: flyger kameran 1 sekund utan hack, även med Händelser på?
8. Dra tidsreglaget fram och tillbaka med fingret: följer årtalet fingret utan eftersläp?
9. Slå på Lugn rörelse i Inställningar: hoppar kameran, och står animationen still på slutbilden?
10. Skriv "ja/nej" per punkt; ett nej på 1-2 avgör om slagen ska bli stilla slagplaner.

## Täckning och bevis
Se `k3-rorelse.json` (fält `tackning`, `provat`, `ej_provat`). Viktigaste bevisen: `bevis/k3-rorelse-anim-sammanfattning.txt`, `...-anim-K8-mob.jsonl`, `...-prof-anim-kilskriften.json`, `...-prof-cannae.json`, `...-montage-*.png`, `...-p6-montage.png`.
