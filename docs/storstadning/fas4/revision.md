# Revision av Domstolens tre koncept (fas 4, revisorn)

Storstädningen (#4572). 2026-12-26. Nyckel `revisor-fas4`. Inget i repot är rättat, inga issues, pull requests eller kommentarer skapade. Allt jag skrivit ligger under `(arbetsmapp fas 4, ej incheckad) ` (denna fil, `revision.json`, skript i `revisor-skript/`, egna skärmbilder i `revisor-bevis/`).

## Art och metod

- UPPMÄTT = jag mätte själv, med egen Playwright/Chromium (programvaru-GL, sv-SE, tom cache), mobil 400x800 med touch, dator 1280x800, egen server på port 8874 (stoppad efter körningen). SETT = jag tittade på en bild jag eller byggaren tagit. LÄST = ur en fil utan egen körning. GISSAT = bedömning. Bildfrekvens bedöms inte.
- Kontroller = synliga, ej övertäckta knappar, länkar, fält, reglage och tabbstopp inom 400x800 (globens canvas räknas inte, om inget annat sägs). Dagens sajt mätte jag i en ren kopia: 33 kontroller på mobil, 10,86 MB. Det stämmer med fas 0.
- MB: byggarna använder olika enhet. k1 och k2 räknar decimal-MB (1 000 000 byte) och unika adresser. k3 skriver 1,11 men det är MiB (1 163 824 byte), alltså 1,16 MB i samma enhet som de andra. Jag redovisar decimal-MB så att de går att jämföra med dagens 10,86.
- Allt jag skriver om en prototyp har jag sett eller mätt själv. Det jag inte provat står som "ej provat".

## Huvudfynd i korthet (det som ändrar bilden)

1. **k2: vredet går inte att vrida med fingret.** Dragning på ratten kastar `ReferenceError: RAD is not defined` (konstanten finns i p6:s kod men har tappats i k2:s `rummet.js`). Mätt på touch (CDP-beröring) och mus: ratten ändrar ingenting, 19 sidfel per drag. Byggarens "3 vridtag" och "2 vridtag" är körda med tangentbord (piltangenter, Enter, mellanslag) och gäller alltså bara dator. På en telefon går Hastings att nå via Sök (2 tryck + text) eller årsruta, men inte "ett tema från start till slut", eftersom temat och kapitlet väljs med vredet. Det är konceptets bärande idé.
2. **k3: scenens laddvikt är räknad för lågt.** "+4,25 MB" och "+3,96 MB" mättes innan `land-10m.json` (4,91 MiB) hunnit laddas, 3 till 6 sekunder in. Verkligt tillägg med unika adresser: +8,95 MiB (Hastings) och +8,87 MiB (de två scenerna). Då ligger k3:s scen på samma nivå som k2:s (+8,4 MB), inte på hälften.
3. **k2 och k3: scenmotorn hämtar om sex filer** (sources.json, handelser.json, land.json, moments.json, funfacts.json, period-filen). k2:s 17,86 MB är unika adresser och stämmer exakt; faktisk överföring i min körning var 25,2 MB (+15,7 MB för scenen). Om en riktig server cachar det vet jag inte (min server skickar inga cache-huvuden). GISSAT för produktion.
4. **k1: Cannae visar "två källor stämmer" fast källorna skiljer sig.** "Källorna skiljer sig" ligger under bildens nederkant (y 819 av 800), medan statusraden "Händelsen: två källor stämmer" står i bild. Det är Domstolens krav H3, och k1 har bara provat Hastings. k2 och k3 visar noten i bild på Cannae.
5. **k1 tema från startläget ger tom glob.** Två tryck (Välj ett tema, Krig och fred) vid startåret 2550 f.Kr. ger "Inga händelser i temat nära det här året" och "Gå till närmaste: 1505 f.Kr." (ett tredje tryck). Byggarens "2 tryck" mättes efter att året satts till 1066 med skript. "Spela tema" (från start till slut) är inte byggt i k1.

## Tabell: konceptets egen siffra, min mätning, stämmer det

Dagens: 33 kontroller, Hastings 9, samtidighet 4, tema 4, 10,86 MB (mätt av mig: 33 och 10,86 stämmer; tryckräkningen 9/4/4 har jag inte omkört).

### k1 Dagens sajt, rensad, med scener (`k1-forsiktig-med-figurer`)

| Mått | Konceptets egen siffra | Min mätning | Stämmer |
|---|---|---|---|
| Kontroller vid start, mobil | 7 (8 med canvas), 0 under 44 px | 7 (8 med canvas), 0 under 44 px. Även 7 på 320x568; 8 på 844x390 (2 under 44 px) | Ja |
| Kontroller vid start, dator | 13 | 13 (4 övertäckta, 1 under 44 px) | Ja |
| Tryck Hastings med källa | 4 (Domstolens text: 5) | 4 enligt fas 0-regeln (Sök, skriv, träff, källänk). Källnamn syns direkt när träffen öppnats (tryck 3). Fokus hamnar inte i sökfältet efter Sök (aktivt element är menyn), så på en riktig telefon krävs ett tryck till i fältet: 5 | Ja, med reservation (4, i praktiken 5) |
| Tryck samtidighet | 0 till text, 2 till källrader (Domstolens text: 4) | 0 till text (SETT i start). Efter 1 tryck på handtaget ligger käll-raderna utanför kortets synliga del (SETT, bevis `k1-s1.png`); efter 2 tryck syns en källrad per led | Ja. Men källa kräver 2 tryck: bryter "källa inom ett tryck" (H2) på hemkortet |
| Tryck tema | 2 (Domstolen: 2) | 2 tryck till aktivt tema, men från startläget ger det tom glob (se huvudfynd 5). "Spela tema" från start till slut ej byggt (byggaren säger det själv) | Delvis |
| Fri yta, mobil (andel punkter där globens canvas är överst, 20 000 prov) | 58 % (dagens 53,4) | 58,1 % (dagens 53,8) | Ja |
| MB vid start | 13,26 (Domstolen: 10,9 "oförändrad") | 13,36 MB (12,74 MiB) | Ja för konceptet (+0,8 %). Domstolens 10,9 gäller basen, inte det byggda: scenerna som standard kostar +2,5 MB vid start |
| MB efter Hastings + spelad scen | 28,07 | 28,15 (unika adresser) | Ja |
| Konsolfel | 0 | 0 (start, Sök, Hastings, scen, tema) | Ja |
| Sidoscroll | 0 vid 400 och 320 | 0 vid 400x800, 320x568, 844x390 | Ja |
| Källa inom ett tryck | Ja på Hastings | Hastings ja. Hemkortet 2 tryck. Cannae: statusraden i bild men "Källorna skiljer sig" utanför bild | Nej för hemkort och oenighet |
| Figurer och animationer | På globen, i faktarutan, samtidighetsscen, 0 konsolfel | SETT och körda: stilla pyramid och mammut på globen (dator), knappen "Visa tid och plats", Hastings slagfält med "Illustration, inte skalenlig", Stoppa ögonblicket, 7 canvaser, 0 fel. Inte byggt (de säger det): ruta med två scener, Spela tema, "scen finns" i träfflistan, Platt vy | Ja, men 2 av 5 utlovade platser |
| Antal i temaarket | "Samtidigt: alla teman 4 364"; Jorden 504 | Datan: 4 365 synliga, Jorden 505 (egen räkning ur `wt/data`). k1:s ark visar 1 färre | Nej (en händelse); Domstolens "4 365 av 4 365" gäller datan, inte k1:s ark |

### k2 Föremålet med klotet (`k2-foremalet-med-klotet`)

| Mått | Konceptets egen siffra | Min mätning | Stämmer |
|---|---|---|---|
| Kontroller vid start, mobil | 6 (5 utan Spela ögonblick) (Domstolen: 4) | 6 (År, Sök, Spela ögonblick, Källa, ratt, Samtidigt), alla minst 44 px. Även 6 på 320x568 och 844x390 | Ja. Domstolens 4 gäller p6 |
| Tryck Hastings med källa | 2 tryck + 3 vridtag (vred); 2 + text (Sök); 1 + text (år) | Sök: 2 tryck + text, källrad och notisen "Om kalendern" i bild utan tryck (y 541 till 651). Vred: 2 tryck + 3 vridtag + 9 steg stämmer med tangentbord. Med finger går det inte | Delvis (inte på touch) |
| Tryck samtidighet | 0 | 0: startbilden visar texten med båda källtitlarna (Wrangel Island – Wikipedia; Great Pyramid of Giza – Wikipedia) och källraden | Ja |
| Tryck tema (Mat och grödor, start till slut) | 2 tryck, 2 vridtag, 6 vridsteg | 2 tryck och 2 vridtag med tangentbord. Vridsteg i appens egen räknare: 20 (5 till Människan + 15 till kapitlet). 6 stämmer varken med 20 eller med 11 knapptryck (5 + PageUp + 5). Hela temat: 30 kort, mina avläsningar fångade 29 av 30, 0 utan källrad, slutar med Tetteh Quarshie. Ej möjligt med finger | Delvis; vridstegen stämde inte |
| Fri yta, mobil | 83,9 % (1 minus panelen) | Panelen 16,1 % av skärmen, alltså 83,9 %. Men klotet är 216x216 px = 14,6 % av ytan och går inte att dra; kortet 31,3 %, sidoskärmen 50,1 % | Siffran stämmer men säger lite; ej jämförbar med k1 |
| MB vid start | 8,82 | 8,83 MB (8,42 MiB) | Ja |
| MB efter Hastings | 9,50 | 9,50 | Ja |
| MB efter Hastings med scen | 17,86 (+8,4) | 17,86 med unika adresser. Faktisk överföring 25,2 MB (+15,7), sex filer hämtas om | Ja som mått, men lågt för vad som överförs |
| Konsolfel | 0 | 0 i alla vanliga körningar. 19 sidfel (`RAD is not defined`) vid varje dragförsök på ratten | Nej (draget) |
| Sidoscroll | 0 | 0 vid 400, 320, 844x390 | Ja |
| Tangentbord | Tab-ordning År, Sök, kortet, Spela ögonblick, Källa, ratt, Samtidigt; Esc stänger scen | Samma ordning (UPPMÄTT). Esc stänger scenen och fokus går tillbaka till knappen (byggaren hade inte provat det). Mushjulet över kortet vrider ratten i stället för att rulla kortet (SETT: händelse 88 till 93 efter ett hjulsteg) | Ja, plus ett nytt fynd |
| Källa inom ett tryck | Ja | Ja på Hastings, start och Cannae (noten "Källorna skiljer sig" i bild) | Ja |
| Figurer och animationer | Körs på riktigt på sidoskärmen: stilla pyramid, Hastings animation | SETT och körda: pyramid (stilla), Hastings animation med "Schematisk skiss", "Illustration, inte skalenlig", Pausa och Stäng scen, 2 canvaser, 0 konsolfel. Inte byggt (de säger det): samtidighetsscen, scener i Spela temat, förvarning | Ja, 1 av 3 platser |

### k3 Tidskriften med scener (`k3-tidskriften-med-scener`)

| Mått | Konceptets egen siffra | Min mätning | Stämmer |
|---|---|---|---|
| Kontroller vid start, mobil | 4 | 4 (Börja läsa, Visste du?-kortet, Byt nummer, sökrutan), 0 under 44 px. På 320x568 syns bara 2 i bild utan scroll (byggaren: 1 av 4); 844x390: 4 | Ja |
| Tryck Hastings med källa | 2 + 1 skrivning; källor 1,65 skärmhöjder ned | 2 tryck + skrivning. Källorna (Wikipedia, Wikidata) ligger 1 347 px ned (1,68 skärmhöjder): kräver en scroll. Wikidata-länken går till wikidata.org:s startsida | Ja |
| Tryck samtidighet | 1; källor och remsor på första skärmen | 1 tryck; källraden med fyra länkar på y 344 och 389, remsorna och noten "Om tidsspannet" i första skärmarna | Ja |
| Tryck tema | 1 (aktuellt nummer), 2 för annat | 1 tryck: 30 kort, 30 av 30 med källa, 5 med scen, "Slut på numret" och Välj nästa nummer. Byt nummer (1) + Krig och fred (2) = 661 händelser, första vyn 40 kort | Ja |
| Fri yta, mobil | 77,7 % | 78,0 % (100 minus kontrollernas rutor) | Ja (annat mått än k1) |
| MB vid start | 1,11 | 1,16 MB (1,11 MiB) | Ja, i MiB. I decimal-MB, som k1 och k2, är det 1,16 |
| MB Hastings från omslaget | 7,55 | 7,92 MB (7,55 MiB) | Ja |
| MB scenen (Hastings) | +4,25 | +9,38 MB (+8,95 MiB, unika adresser); +4,05 MiB syns vid 1,5 till 3 s, sedan kommer `land-10m.json` 4,91 MiB. Faktisk överföring 23,66 MiB totalt | **Nej, hälften** |
| MB de två scenerna | +3,96 (7,69 totalt) | +8,87 MiB (16,56 MiB totalt, unika adresser) | **Nej** |
| MB tema Mat och grödor | 9,0 | 9,00 MiB (9,44 MB) | Ja |
| MB Krig och fred, första vyn | 6,46 | 7,57 MiB efter start via Byt nummer, 3,5 s; direktlänk ej provad | Ej återskapat (+17 %) |
| Konsolfel | 0 | 0 | Ja |
| Sidoscroll | 0 vid 400, 320, 267, liggande | 0 vid 400, 320, 844x390 (267 och 200 % zoom ej provat av mig) | Ja |
| Tangentbord | `/` öppnar Sök, pilar, Esc; Tillbaka ger tidigare vy | `/` öppnar Sök med fokus i fältet; ArrowDown + Enter öppnar träffen; webbläsarens Tillbaka går #/u/ till #/sok till index | Ja |
| Källa inom ett tryck | Ja | Ja på samtidighet (1 tryck), kort har källrad direkt under texten. Cannae: "Källorna skiljer sig" i bild | Ja |
| Sök på årtal | "1066" ger 70 med Hastings först; "2550 f.Kr." fungerar | 1066: 70 händelser, Hastings först. "2550 f.Kr.": 52. "1492": 67. "Black Death" och "pyramiderna": "Inga träffar" | Ja; men pyramiderna, huvudexemplet, nås inte via Sök |
| Figurer och animationer | Byggt på riktigt: kortets ruta, två scener i samtidighetsuppslaget, "Ingen scen ännu" | SETT och körda: Hastings i ruta, de två scenerna (mammutanimationen och pyramidfiguren, 3 canvaser), 5 av 30 kort har scen (UPPMÄTT), 0 fel | Ja, 3 av 4 platser (inget Spela tema) |
| Tema | Ljust tryckt papper (ägarbeslut) | SETT: ljust. Bryter mot CLAUDE.md "avsiktligt bara mörkt" | Redovisat |

## Bildarken (bevis/): finns de, och visar de det de ska

Alla sju vyerna finns i alla tre mapparna (start-mobil, hastings-mobil, samtidighet-mobil, tema-mobil, figur-mobil, start-dator, hastings-dator). Mobilbilderna är 400x800, datorbilderna 1280x800. De tre koncepten har egna extrabilder (k1 3, k2 17, k3 10). Jag har tittat på alla sju per koncept.

| Vy | k1 | k2 | k3 |
|---|---|---|---|
| start-mobil | Ja: 2550 f.Kr., Sök, Meny, stängt Visste du?-kort, Välj ett tema. Pyramiden syns inte på globen (kameran, byggaren säger det) | Ja: Hem, samtidighet, källrad, ratt | Ja: omslaget, 4 kontroller |
| hastings-mobil | Ja: kortet med "Källor och osäkerhet · 2 källor", källänkarna och "Visa tid och plats". Noten "Om kalendern" syns inte i bild (ligger i den slutna dragspelsraden) | Ja: källraden och noten i bild; via ratten (tangentbord) | Delvis: bilden visar mitten av kortet (Om kalendern, scenrutan), titel och källor ligger utanför. `hastings-topp-mobil.png` visar toppen |
| samtidighet-mobil | Ja: fullt kort med källrad per led (efter 2 tryck) | Ja: mammuten vald, källraden och "Om tidsspannet" | Ja: remsor på gemensam axel och oenighetsnot. Visar inte kortets källrad (ligger högre upp, extrabilden `samtidighet-topp-mobil.png`) |
| tema-mobil | Ja: temaarket med nio rader (antal 4 364 och 504) | Ja: Mat och grödor, 15/30 spelar, med notisen "Om dateringen" | Ja men visar kapitellistan; "Slut på numret" i extrabilden `tema-slut-mobil.png` |
| figur-mobil | Ja: Hastings slagfält, körd på riktigt | Ja: Hastings animation i sidoskärmen, körd på riktigt (men fototagen med tangentbordsstyrd ratt) | Ja: Hastings animation i kortet |
| start-dator | Ja: pyramid och mammut syns på globen | Ja | Ja |
| hastings-dator | Ja | Ja | Ja |

Fel och brister i bilderna:
- k2 och k3 visar notisen "Startåret 2999 f.Kr." bredvid en stapel som är märkt "cirka 3 000–2 000 f.Kr." (k3) respektive "till cirka 2000 f.Kr." (k2). Datan har startåret -2999, vilket är 3000 f.Kr. i astronomisk årsräkning. Notistexten i `data/handelser/fkr.json` säger 2999 f.Kr. Det är en befintlig oklarhet i datan, inte byggarnas fel, men den syns i bildarken (SETT).
- Datorbilderna är 1280 px breda, över de 1000 px som gällde som allmän gräns. k2 skriver det själv.
- Bildark k2:s vyer med vredet är tagna med tangentbord och bryter inte mot något i bilden, men bilden kan inte återskapas med finger.
- Bilden för k1 hastings-mobil är en egen körning (inte montage). Ingen vy är märkt montage i de byggda koncepten, och jag hittade ingen som borde vara det, utom den lånade samtidighetsscenen i k1 (Caral och Cheopspyramiden, som är appens egen scen).

## Stickprov: Domstolens text mot advokaternas och historikernas filer

Alla åtta stämde med källfilerna. Nummer 9 och 10 är mina egna räkningar ur datan.

1. Domstolen om p0: 'bevisar bara att ett tema kan vara FÖRSTA valet, inte det ENDA' (citat). Stämmer ordagrant, `adv-p0-forsiktig.md` rad 7. Sju villkor: stämmer.
2. p1: 'täcker 917 av 4 366', 79 % utan dörr. Stämmer, `adv-p1-temat-egen-varld.md` rad 21 och 75.
3. p2: '74 % av händelserna saknar tema', 'påhittade spann för 8 händelser'. Stämmer, `adv-p2-inga-knappar.md` rad 30 och 31 (där står 25,7 % av 4 364 täckta; Domstolen använder 4 365 som totalt).
4. p3: 'konstruerade årtal på 33 av 57 samtidighetskort'. Stämmer, `his-p2-inga-knappar.md` rad 12 och 62.
5. p4: '35 Förintelsehändelser och minst 16 andra'. Stämmer, `his-p4-allt-ar-spel.md` rad 7 och 17.
6. p5: '69 % bara via sök som inte tar år'. Stämmer, `adv-p5-berattaren.md` rad 7, 29 och 62.
7. p7: '0 av 4 242 stationer saknar byte', '25 % förlorar sin not', '27 % sitt cirka'. Stämmer, `his-p6-rummet.md` (som gäller p6 och p7) rad 56, 59 och 66.
8. p8: '253 av 294 noter visades inte', 86,5 %. Stämmer, `adv-p8-scenen.md` rad 7, 36 och 127. p9: '42 % tappar cirka', oenighetsnoter visas aldrig: stämmer, `adv-p9-samtidighetsteatern.md` rad 7 och 34 (62 av 149 rutor).
9. Egen räkning ur `wt/data/genererat/handelser.json`: 4 366 poster, 1 utkast, 4 365 synliga; de åtta temana täcker 4 365 (908, 661, 298, 435, 303, 505, 772, 483). Stämmer.
10. Egen räkning: 69 av 106 Visste du?-kort ligger över minst två av de åtta temana; 545 händelser med figur, 126 animationer, 590 i union (13,5 %); 57 `together`-kort. Stämmer.

## Siffror i Domstolens text som inte stämde mot det byggda

Domstolens jämförelsetabell gäller basprototyperna och skrevs före bygget; byggarna har själva rättat det i sina koncept. Mot det som faktiskt byggdes gäller:

| Domstolens siffra | Byggt, och mitt mått |
|---|---|
| k1 MB vid start 10,9 (oförändrad) | 13,3 (scenerna som standard, +2,5 MB) |
| k1 tryck Hastings 5 / samtidighet 4 | 4 (5 med fältfokus) / 0 text, 2 till källa |
| k2 kontroller vid start 4 | 6 |
| k2 MB vid start 6,9 (utan three.js) | 8,8 (med three.js och scenindex) |
| k2 tryck Hastings "3 + 3 vridtag" | 2 + 3 med tangentbord; på touch bara via Sök (2 + text) eller årsruta |
| k2 "ett tema: 2 tryck + 2 vridtag" | 2 + 2 med tangentbord, 20 vridsteg; omöjligt med finger |
| k3 MB vid start 1,1 | 1,16 MB (1,11 är MiB) |
| k3 scen "+4,25 MB" | +9,4 MB |
| "Tema på 1 till 2 tryck" (k1) | 2 tryck men tom glob från startläget |
| 4 365 av 4 365 täckta (k1) | k1:s ark visar 4 364 |

## Det byggarna sa att de inte provat, och som jag provat

- k2: att Esc stänger scenen och att fokus går tillbaka till "Spela ögonblick": ja (UPPMÄTT).
- k2: att dra ratten med finger: fungerar inte (se huvudfynd 1).
- k1: Cannae (disagreement): "Källorna skiljer sig" under bildens nederkant.

## Ej provat av mig, med skäl

- Dagens väg till samtidighet i k1 (årtalet, 2550, f.Kr., Gå) och Tur och retur för tema i k1: inte omkörda (samma kod som p0).
- Dagens tryckräkning 9/4/4: omkörde inte, jag mätte bara kontroller och MB på en ren kopia.
- Skärmläsare, riktig telefon, Safari och Firefox, 200 % och 400 % zoom, reducerad rörelse, kontrast, bildfrekvens, mörk variant i k3, andra språk än svenska: skäl, programvaru-GL och bara Chromium i molnet; ingen enhet.
- Alla 4 365 händelsers formatering, alla 106 Visste du?-fönster, de 587 övriga scenerna: för stort för den här revisionen.
- Historiska fakta: jag har inte öppnat några källsidor och påstår inga.

## Bedömning, mitt eget (GISSAT)

- k1 är det enda av de tre som mäts som det Domstolen sa, med några reservationer (hemkort 2 tryck till källa, Cannae-noten, tom glob vid tema från start). Dess vinst är färre val (33 till 7) och att scenerna blir synliga. Dess pris är +2,5 MB vid start och 28 MB efter en scen.
- k2 har en prototypmässig brist som är större än siffrorna: dess egen huvudkontroll fungerar bara med tangentbord. Det är lätt att rätta (en definierad konstant) men bryter varje "tryck"-siffra på telefon tills det är gjort.
- k3 har ärliga och bra siffror för sitt eget läge (4 kontroller, 1,16 MB, tre uppgifter på 1 till 3 tryck) men scenmotorns vikt är dubbelt så hög som den säger, och det mörka temat är bortvalt.
