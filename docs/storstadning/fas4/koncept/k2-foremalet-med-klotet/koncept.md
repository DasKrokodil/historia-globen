# K2. Föremålet: ett klot, ett vred och källan på en skärm (byggd prototyp)

Storstädningen (#4572), fas 4, byggare. Nyckel `bygg-k2-foremalet-med-klotet`. 2026-12-26. Inget i repot, appen eller `f3/` är rört; inga issues, pull requests eller kommentarer. Allt ligger i `(arbetsmapp fas 4, ej incheckad) k2-foremalet-med-klotet/`.

Prototyp: `http://localhost:8872/k2-foremalet-med-klotet/index.html` (kräver att en server körs i `f4/`; `?takt=500` gör Spela temat snabbt, bara för prov).

Art: **UPPMÄTT** = mätt av mig med skript i den här körningen (Playwright/Chromium, mobil 400x800 och dator 1280x800, tom cache, Pythons server, CDP-nätverksmätning, unika adresser). **SETT** = jag tittade på skärmbilden. **GISSAT** = bedömning utan mätning. **LÄST** = hämtat ur domstolens eller p6:s dokument utan att jag kontrollerat det. Bildfrekvens är inte bedömd (programvaru-GL i molnet).

## Mening (25 ord)

Historia-globen blir ett föremål: appens riktiga klot, ett vred och två knappar, med källan alltid på skärmen bredvid. Pyramiden och mammutarna är startbilden; scenerna spelas på sidoskärmen.

## Det vilda

Produkten är föremålet och sajten är dess skärmdubbel. Vredet väljer rum (tema), epok och händelse; tryck byter läge, håll in spelar temat från första till sista händelsen. Knappen Samtidigt släcker temat och tänder världens samma stund, och startbilden är samtidighet (pyramiden och mammutarna) i stället för en tom glob. Rummet byter ljus med tiden (blått i djup tid, bärnsten i nutid; SETT, inte mätt).

**Nytt mot basen p6-rummet i den här prototypen (allt SETT och mätt nedan):**

1. Klotet är appens egen three.js-glob (`js/globe.js`, läst via symlänk, orörd), inte p6:s 2D-projektion. Det är arkitektens rekommendation och det som gör att scenerna kan finnas. Dragning och zoom på klotet är avstängda (vredet styr), prickarna ritas på den ekvirektangulära bilden (beslut 4) och den valda händelsen är ett 3D-objekt.
2. Årsrutan (lånad från p0): ett fält "År" bredvid Sök. Det tolkas av appens egen `parseYearInput` (1066, 2550 f.Kr., -2549, datum).
3. Sök är en synlig knapp med ord och ikon (lånad från p0), inte bara ordet.
4. Notisen (till exempel "Källorna skiljer sig", "Om kalendern", "Om tidsspannet") står öppen intill källraden i stället för under vecket (lånad från p5).
5. Scenen på sidoskärmen (lånad från p8): appens egen scenmotor (`spelare.js` från p8 med appens `js/animationer/*`, `js/figurer*.js`) körs på riktigt i sidoskärmen. Knappen "Spela ögonblick" (för tragedy-scener "Visa tid och plats", som appens egen text) startar den. Det är alltså ingen montage utan en körning i prototypen, men inte byggt i appen.
6. Alla år formateras med appens `formatEventTime` (kravet H1) i stället för p6:s egen formatering.

## Slaktlista (16 punkter, domstolens)

Prototypen ritar inget av detta (som p6); inget är raderat i appen.

1. Lager-panelen med 22 lager och Behåll mina lager.
2. De 8 förvalen.
3. De 22 teman som egen lista (blir kapitel inne i de åtta rummen).
4. De 15 kategorifiltren som synligt val (cirka 30 knappar i två paneler).
5. De 33 turerna som egen toppknapp och lista (kapitel och Spela ersätter dem).
6. Tidsreglaget, årtalsfältet i dess nuvarande form, +/- 1, 10 och 100, uppspelningsfarterna, Hoppa till år, tidsintervallet och Jämför två tider (ersätts av 14 epoker plus den lilla årsrutan).
7. Menyn och menygrupperna Visa, Om och Dela (19 poster; Hjälp, Om, Integritet och Skicka förslag saknar hem i prototypen).
8. De elva Sök-flikarna (blir en ruta på skärmdubbeln, tangenten /).
9. Lektionsläget, de 21 lektionerna, Quiz, Dagens fråga, Samtidighetsjakten och För lärare.
10. Kartlägena Platt vy, Gammal karta och regionvyn.
11. Rikena, gränserna, religionerna och krigsområdena som egna kartlager.
12. De 12 bildlagren.
13. Börja här-bubblan, Kom igång och Visste du?-romberna på tidslinjen.
14. Händelsebilderna i gränssnittet (1 609 bilder; prototypen visar inga).
15. Fokusläget för korta krig.
16. Personer och Kvinnors historia som egna teman (filter i Sök, ej byggt).

Språkväljaren tas inte bort i ett bygge, men prototypen är bara svensk (se "Inte provat").

## Lånat från vilket koncept

| Idé | Från | Hur den syns i prototypen |
|---|---|---|
| Hela basen: vred, åtta rum, Hem = samtidighet, Källa-knapp, Samtidigt-knapp, Spela, Sök | p6-rummet | Hela gränssnittet; koden är kopierad och ändrad |
| Scenmotorn på sidoskärmen (stilla 3D-figur, Spela ögonblick) | p8-scenen (F1) | Knappen under kortet; scenen ersätter kortet; `spelare.js` är p8:s |
| Årsruta och Sök som synlig knapp med ord och ikon | p0-forsiktig | Två kontroller i sidoskärmens topp |
| Notisen och övriga noter öppet vid källraden | p5-berattaren (K2) | Under källraden i varje vy |
| Klotet som riktig three.js-glob | arkitektens krav (ark-p6), inte ett annat koncept | Hela globdelen |

## De tre uppgifterna, steg för steg (400x800; UPPMÄTT med skript, tryck = ratt, knappar, träff; vridtag räknas för sig)

**1. Hitta Slaget vid Hastings och se källan.**
- Med vredet: vrid två steg till Krig och fred, tryck (1), vrid till epoken 1000–1200, tryck (2), vrid två steg till post 3 av 19. UPPMÄTT: 2 tryck, 3 vridtag, 9 vridsteg. **Källraden ("Källa: Battle of Hastings – Wikipedia (CC BY-SA 4.0), kontrollerad 2026-11-15, 1 till, två källor jämförda") och notisen "Om kalendern" syns utan tryck** och ligger helt inom skärmen (UPPMÄTT: notisen 589–644 px av 800). Knappen Källa behövs bara för adresserna.
- Via Sök: Sök (1), skriv "hastings", tryck träffen (2). UPPMÄTT: 2 tryck och en skriven text. Träffen märks "scen finns".
- Via årsrutan från startbilden: tryck i fältet, skriv 1066, Enter. UPPMÄTT: Hastings blir ankare i Hem-samtidigt ("14 oktober 1066, 1/9 av 87") med de åtta närmaste samtidiga bredvid; källraden syns. Det är en annan vy än temat (samtidighet kring årtalet).
- Scen: ett tryck på "Visa tid och plats" spelar animationen (40,9 s enligt datan) på sidoskärmen.

**2. Samtidighet (pyramiderna och mammutarna).** Startbilden är detta: Visste du?-kortet "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön" med båda källtitlarna, och källraden för Cheopspyramiden. UPPMÄTT: 0 tryck. Mammutarna för sig: tryck (Tema till Tid), tryck (Tid till Händelse), vrid ett steg: 2 tryck och 1 vridtag; källraden byter till Wrangel Island – Wikipedia och notisen "Om tidsspannet" står öppen ("Startåret 2999 f.Kr. är ingen källuppgift utan en nedre gräns för visningen"). Från ett annat rum (Idéer, konst och språk, 3000–1000 f.Kr., Cheopspyramiden, tryck S): UPPMÄTT 3 tryck, 3 vridtag, 10 vridsteg.

**3. Ett tema från start till slut.** Vrid fem steg till Människan, tryck (1), vrid till Kapitel: Mat och grödor, håll in ratten (2) = Spela. UPPMÄTT: 2 tryck, 2 vridtag, 6 vridsteg. Alla 30 händelser visas med källrad (0 av 30 utan), från "Potatisen tämjs i Anderna" till "Tetteh Quarshie planterar kakao i Mampong", och temat stannar med "slut på temat". Spelningstiden i standardtakt är inte mätt av mig (LÄST ur p6: cirka 10 minuter; testtakten 500 ms gjorde att körningen tog under en minut).

## Figurer och animationer

**Så som domstolen beslutade (plats 1, sidoskärmen), men körd på riktigt, inte som montage.** Appens scenmotor ligger kvar och används; prototypen återanvänder p8:s `spelare.js`, som i sin tur läser appens `js/globe.js`, `js/animationer/*.js`, `js/figurer*.js` och `data/moments.json`. Inget är skrivet om.

- Knappen visas bara när händelsen har en scen (animation i `moments.json` eller en stilla figur). I startbilden har Cheopspyramiden en stilla figur, i Hastings en animation (slagfält).
- Ett tryck på knappen byter kortet mot scenen (titel och årtal ur datan, scenens egen text under, "Illustration, inte skalenlig." och animationens bildtext i samma ruta hela tiden, S2). Klotet krymper på mobil medan scenen visas; källraden och notisen står kvar under scenen.
- Scenen startar aldrig av sig själv (S4): den öppnas bara av tryck. Esc och "Stäng scen" stänger; fokus flyttas till Pausa vid öppning (UPPMÄTT: Enter öppnar, fokus hamnar på Pausa, Esc stänger). Att fokus går tillbaka till knappen vid stängning är kodat men inte provat.
- UPPMÄTT (Hastings på mobil): animationen kördes utan konsolfel, två WebGL-canvaser samtidigt (huvudklotet och scenen), 0 px sidoscroll, scenen 378x262 px; på dator 438x483 px.
- UPPMÄTT: scenen kostar **+8,4 MB** den första gången (9,50 till 17,86 MB), varav `land-10m.json` 5,15 MB (det skarpa utsnittet när scenen zoomar in), `riken.json` 0,73, `bildlager.json` 0,69 och 1,6 MB scenkod (figurer och animationer, lazy). Utan lat laddning och scenindex är det alltså en tung funktion på mobil.
- Stilla figur: Cheopspyramiden (SETT: `bevis/figur-pyramid-mobil.png`); animation: Hastings (`bevis/figur-mobil.png`, tagen 15 s in).
- Inte byggt: samtidighetsscen (två scener), scener i Spela temat, "ingen scen ännu" i träfflistan (bara "scen finns" på de som har), förvarning före scen (S3, se nedan), historikerbatch (S6).
- På en fysisk glob utan skärm syns inga scener. Det är en kvarstående risk i konceptet.

## Före/efter (MÄTT av mig; dagens värden är domstolens, LÄSTA)

| Mått | Dagens sajt (LÄST) | K2-prototypen (UPPMÄTT) |
|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 (34 med canvas) | **6**: årsruta, Sök, Spela ögonblick (finns bara när händelsen har scen; Cheopspyramiden har), Källa, ratt, Samtidigt. 5 utan scenknappen. Tabbstopp 7 (kortet är rullbart och fokuserbart) |
| Tryck: Hastings med källa | 9 | 2 tryck + 3 vridtag (vred), 2 tryck + text (Sök), 1 + text (år). Källan syns utan extra tryck |
| Tryck: samtidighet | 4 | 0 (startbilden); mammutarna 2 + 1 vridtag; från annat rum 3 + 3 vridtag |
| Tryck: ett tema från start till slut | 4 | 2 tryck + 2 vridtag |
| Fri yta (1 minus reglagepanelen) | 53,4 % (p0:s mått; annat mått) | mobil **83,9 %** (panelen 16,2 % av skärmen), dator 89,8 %. Själva kortet är 31 % av mobilskärmen och sidoskärmen 50 %; siffran säger lite om läsytan |
| MB vid start (okomprimerat, tom cache) | 10,86 till 10,88 | **8,82** (30 adresser; p6 mätte 6,87 med en annan metod; här tillkommer three.js 0,67 + scenindex `moments.json` 0,75 + appens modulkod och språkfiler) |
| MB efter Hastings | ej mätt separat | 9,50 |
| MB efter hela temat Mat och grödor | ej mätt separat | 10,46 |
| MB efter Hastings med scen | ej mätt separat | **17,86** (+8,4) |

Notering: 8,82 MB är bara 2,0 MB under dagens. Vinsten i konceptet är färre kontroller, inte lägre vikt. 3,45 MB av starten är `sources.json` och 1,6 MB `handelser.json`; ett scenindex (liten fil i stället för 0,75 MB `moments.json`) och källregistret i bitar skulle sänka det (GISSAT, domstolens 4–7 dagar).

## Golvet

- **400 px utan sidoscroll**: 0 px i start, Sök, Hastings, Källa-vyn och scenen (UPPMÄTT). Även 320x568, 844x390 och 720x900 (UPPMÄTT 0 px).
- **Pekytor**: Sök 76x44, År 74x44, Spela ögonblick 139x44, Källa 104x52, Samtidigt 115x52, ratt 112x112 (UPPMÄTT, alla minst 44 px). Löptext 14 px eller större; minsta text 12 px (tre versaletiketter, som i p6).
- **Tangentbord**: Tab-ordning är År, Sök, kortet, Spela ögonblick, Källa, ratt, Samtidigt (UPPMÄTT); fokusring 3 px på alla kontroller (UPPMÄTT stil). Enter öppnar scenen och Esc stänger den. Årsfältet tar skrivning utan att vredets tangenter stjäl den, Esc lämnar fältet. K, S och / fungerar som i p6. Inga dialoger och ingen fokusfälla.
- **320x568**: Källa och Samtidigt klipptes i p6 (domstolens advokat); här ryms allt på skärmen (UPPMÄTT), men kortet är bara 112 px och rullar.
- **Liggande telefon 844x390**: kortet var 16 px i p6 (advokaten); här har sidoskärmen en egen kolumn och kortet är 220 px (UPPMÄTT).
- **Inte åtgärdat/provat**: 200 % och 400 % zoom, webbläsarens textstorlek och skärmläsare (ratten är en knapp med dold hjälptext). Enter och Mellanslag på Sök-knappen och träffarna, scenknapparna och årsfältet har undantag så att de inte styr ratten (UPPMÄTT för scenknapparna och årsfältet; Sök-knappen och träffarna inte provade med tangentbord).

## Källor (källpolicyn)

- Varje visad uppgift har en källa utan tryck: källraden (titel, licens, kontrolldatum, antal övriga, status) under varje händelse; vid samtidighet står båda källtitlarna på Visste du?-kortet (kravet H2 delvis) och källraden följer den valda raden. UPPMÄTT: 30 av 30 händelser i temat Mat och grödor hade källrad; startbilden och Hastings likaså.
- Texterna är händelsernas egna `summary` och `note` ur `data/genererat/handelser-*.json`, källorna ur `data/sources.json`, samtidighetsraden ur `data/funfacts.json`, scenens texter och bildtexter ur `data/moments.json`. Inget är skrivet ur minnet och inga nya påståenden är tillagda. Mina egna texter är gränssnittsord ("Spela ögonblick" och "Visa tid och plats" är appens egna, "Pausa", "Stäng scen", "Animation, illustration", "Stilla figur, illustration", "Ingen scen ännu", "scen finns", "År") och förklarar bara vad knappen gör.
- Utkastet `draft` visas inte (som p6). Fönstret för samtidighet är p6:s egen heuristik (högst nio, minst 1 500 km mellan), inte en historikers avgränsning (risk 4).
- Notiserna: i data finns 2 038 notiser med svensk text; median 234 tecken, 1 221 över 200, 596 över 300, 240 över 400, längsta 1 357 (UPPMÄTT ur datan). Källraden är rullbar (högst 42 % av sidoskärmen), så långa notiser syns öppna i början men kräver rullning.

## Risker

1. **Kortet blir trångt när notisen flyttar in vid källraden.** På 400x800 syns i Hastings ungefär sex rader av sammanfattningen och i temat Mat och grödor (notisen är lång) tre till fem rader; resten rullas (SETT). En lång notis rullas i källraden. Det är priset för K2 på liten skärm.
2. **Scenen är tung på mobil**: +8,4 MB första gången, två samtidiga WebGL-renderare (huvudklot och scen). Bildfrekvens och minne på riktig telefon är inte bedömda (programvaru-GL).
3. **Ratten kan vara en sämre ingång än en lista** för den som vet vad den söker (Hastings 9 vridsteg; Krig 661 händelser; Idéer 772). Årsrutan och Sök mildrar det, men vredet är kvar som enda sätt att bläddra i ett tema.
4. **Beslut 3 (ett tidsläge styr allt) bryts i bokstaven**: tiden är 14 epoker plus en årsruta som hoppar till närmaste händelse, inte ett reglage. Kräver beslutsfil och DasKrokodils ok.
5. **Mammuten visas som "till cirka 2000 f.Kr."** (appens format). Startåret 2999 f.Kr. är en visningsgräns och står i notisen, men bara i källraden när mammutarna är valda.
6. **Samtidigt-listan**: den markerade raden ligger under Visste du?-rutan och syns inte utan rullning på 400 px (SETT i `samtidighet-mobil.png`).
7. **Förvarning** (innehållsvarning, #4183) är inte byggd: temat Förintelsen ligger i flera rum och p6:s kodfel (varningen visas aldrig) är kvar. Scenerna för tragedy-händelser öppnas utan förvarning i prototypen. Måste byggas före något bygge (H2, S3).
8. Rumsindelningen (åtta rum, kapitelmappning) och Samtidigt-regeln är ogranskade av historiker (H3, H4).
9. Fysisk glob: en glob utan sidoskärm saknar källa och scener. QR-rutan i Källa-vyn är en modell som inte går att skanna.
10. Ny gränssnittstext är bara på svenska (en, de, es, fr saknas, H8).
11. Prototypen lutar mot appens inre (symlänkar till `js/`, `data/`, `vendor/`, en hjälpfil `spelare.js` kopierad från p8) och måste bli en riktig modul; arkitekten räknar 32–48 dagar (GISSAT, domstolen).

## Vad som inte provades eller inte hanns

- Förvarning (innehållsvarning) per händelse; scenens förvarning (S3).
- Samtidighetsscen med två scener; scener i Spela temat; "ingen scen ännu" i träfflistan.
- Fyra språk (en, de, es, fr), språkets egen årsformatering; prov av `formatEventTime` över alla 4 365 händelser (H1 är bara delvis: appens formatering används, men jag har inte kört provet).
- Notisernas alla sex typer visas som en generell notis med titeln ur datan; appens `klass()` i `js/kallkritik.js` (S1) är inte återanvänd, så märkningen är mindre rik än appens.
- Historikerns krav H3, H4, H6, H7 och automatiskt källprov (H7).
- Riktig telefon, riktiga fingrar, skärmläsare, Safari och Firefox (bara Chromium), 200 % och 400 % zoom, webbläsarens textstorlek, reducerad rörelse (kodad men inte körd), långsamt nät, JS avstängt, bildfrekvens och batteri.
- Användartest; fysisk glob, rund skärm, projektor, riktigt vred.
- Skärmbilderna på dator är 1280x800 enligt uppdraget, trots den allmänna gränsen 1000 px.
- Den tid jag hade (cirka 90 minuter) gick åt till bygget och mätningen; ingenting är polerat utöver det som står här.

## Bildark (bevis/)

Namngivna enligt uppdraget:

- `start-mobil.png`, `start-dator.png` (prototyp, Hem)
- `hastings-mobil.png`, `hastings-dator.png` (prototyp, via vredet; källraden och notisen "Om kalendern" syns utan tryck)
- `samtidighet-mobil.png` (prototyp; Samtidigt-vyn med mammutarna vald, källraden Wrangel Island och notisen "Om tidsspannet"; samma bild som `samtidighet-mammut-mobil.png`). Startbilden är i sig samtidighetsvyn.
- `tema-mobil.png` (prototyp; Mat och grödor under Spela, 15 av 30, "spelar"), `tema-slut-mobil.png` (30 av 30, "slut på temat")
- `figur-mobil.png` (prototyp, **körd i prototypen av appens egna scenmotor, ej byggd i appen**: Hastings animation 15 s in, med källraden och notisen kvar under scenen). Extra: `figur-pyramid-mobil.png` (stilla 3D-figur, Cheopspyramiden), `scen-start-mobil.png`, och dator-motsvarigheter `figur-dator.png`, `figur-pyramid-dator.png`, `scen-start-dator.png`.

Extra: `ar-1066-mobil.png` (årsrutan: 1066 ger Hastings och samtidiga), `ar-fel-mobil.png` (felmeddelande), `sok-mobil.png`, `kallvy-mobil.png` (Källa-knappen: alla källor, adresser, QR-modell), `vp-320.png`, `vp-liggande.png`, `vp-720x900.png`, `tema-dator.png`, `tema-slut-dator.png`, `samtidighet-dator.png`, `samtidighet-mammut-dator.png`.

## Filer

`index.html`, `rummet.css`, `rummet.js` (p6:s kod, ändrad), `spelare.js` (p8:s scenmotor, orörd kopia), symlänkar `data/ js/ vendor/ fonts/ images/ css/` till den rena kopian av appen (`wt/`, endast läst). `koncept.json`. `_skript/` med mätskript (`del1.js` start, `del2.js` uppgifterna, `del3.js` samtidighet och figur, `del4.js` golv, `mbscen.js`) och rådata `res-del*.json`.
