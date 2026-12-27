# p2-inga-knappar: Globen är knappen

Storstädningen (#4572), fas 3, tvång 2: INGA KNAPPAR. Prototyp: `http://localhost:8832/p2-inga-knappar/index.html` (statisk HTML/CSS/JS, three.js 0.160.0, ingen bundler, inga externa anrop). Inget i repot är ändrat.

## Mening (26 ord)

Hela sajten är en glob och en tumme: svep upp och ned byter tema, sidledes går i tiden, håll fingret kvar för allt som hände samtidigt.

## Det vilda:

**Det finns ingen lista, ingen meny och ingen tidslinje att titta på, och ingen får veta hur många teman som finns.** Man faller genom ett löp av teman med vertikala svep på texten, och gesterna själva lär man sig av ett spöke (en ljus fingerfläck som ritar svepen på skärmen, utan ord). Det riktigt vilda är det långa trycket: håll fingret kvar på vilken händelse som helst och globen vänder sig om och visar allt annat i världen (alla teman) som hände samtidigt, med den källbelagda jämförelsen ("Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön") överst. Samtidigheten, som i dag kräver en knapp, ett kort och ett läge, är här en kroppsrörelse. Ett kosmetiskt val gör det ännu vildare: ett tema börjar alltid från sin början och spelas som en film på dubbeltryck.

## Hur det fungerar (gestgrammatiken)

| Gest (mus/pekskärm) | Tangent | Gör |
|---|---|---|
| Dra på globen | Alt + piltangent | Vrid globen. Knip / hjulet: zooma (+/- på tangent) |
| Svep sidledes på texten (snabbt = hoppar långt) | Vänster/Höger, Skift = 10 steg, PgUp/PgDn | Föregående/nästa händelse i temat |
| Dra längs remsan ovanför texten (en tunn rad av streck, ett streck per händelse) | Home/End | Hoppa i hela temat; årtalet rullar medan man drar |
| Svep upp/ned på texten | Upp/Ned | Nästa/föregående tema (ett löp, 10 teman i prototypen) |
| Håll fingret kvar (0,5 s) | Enter | Samtidigt: allt som hände vid samma tid, i alla teman. Håll igen: tillbaka |
| Dubbeltryck på texten | Mellanslag | Spela temat som en film (6,5 s per händelse) |
| Tryck på en prick på globen | | Hoppa till den händelsen |
| Tryck på textens vänstra/högra kant | Vänster/Höger | Ett steg (enpekarsalternativ till svepet) |
| (ingen) | Skriv en bokstav eller `/` | Sök (ruta visas först när man skriver) |
| (ingen) | `?` | Hjälp (text) |
| Tryck på temanamnet uppe (en av de fyra kontrollerna) | Enter när den har fokus | Nästa tema (enpekarsalternativ till svepet) |

Källorna är alltid synliga som länkar längst ner i texten (0 tryck), och nås med Tab.

Kartan visar bara aktuellt tema: en pulserande ring runt den valda händelsen, grannhändelser som tydliga prickar, temats övriga större händelser som svaga prickar (färg = kategori). Webbadressen följer händelsen (`#krig/slaget-vid-hastings`), så "Dela" är att kopiera adressen och Tillbaka-knappen lämnar inte en panel, eftersom det inte finns några paneler.

## Slaktlistan (vad som försvinner)

1. Tidsreglaget med tidslinjen och alla stegknappar (−100, −10, −1, ▶, +1, +10, +100, 25/s) och "3000 f.Kr. till idag"/"Före 3000 f.Kr.".
2. Pennan som öppnar "Hoppa till år" (431 px hög ruta) och tidsintervallet.
3. Menyn (Meny) med grupperna Visa, Om, Dela, och dialogerna Hjälp, Inställningar, Dela, Skicka förslag (noll dialoger kvar att fånga fokus).
4. Lager-panelen med 22 kartlager och "Behåll mina lager".
5. De 8 förvalen.
6. Teman som egen lista (22) och Turer som egen knapp och lista (33): berättelser blir teman att svepa.
7. De ungefär 30 kategoriknapparna (färg och symbol på prickarna kvarstår).
8. Sök med elva flikar (ersatt av en osynlig ruta som kommer när man skriver; se risk: saknas på mobil).
9. "Samtidigt"-knappen och "Händelser på/av" (ersatta av långt tryck).
10. Kom igång, "Börja här!"-bubblan och introkorten (ersatta av spöket).
11. Lektionsläget (21 lektioner), lärarverktyget, Quiz, Dagens fråga, Samtidighetsjakten.
12. Platt vy, regionvy, fokusläge för korta krig, Jämför två tider, Gammal karta, kartstilar.
13. Språkväljaren (prototypen är bara svenska; se vad som inte provades).
14. Det mörka temat bestäms inte om: behållet. Typsnitten behållna. Globen behållen.

Det nya som tillkommer (gestgrammatiken, remsan, spöket) tar bort mer än två saker (hela punkterna 1-10 ovan).

## De tre uppgifterna, steg för steg

Alla mätningar nedan är gjorda i Chromium (Playwright) på 400×800, med skript som skickar pekar- och mushändelser med realistisk tid (skriptade "användare", inte människor). Antal tryck räknar varje gest som ett tryck, dubbeltryck som två.

**1. Hitta Slaget vid Hastings 1066 och se dess källa: 3 tryck (dator 2). Dagens: 9.**
1. Svep nedåt på texten: tema byts från "Natur och djur" till "Krig och konflikter" (temat börjar från sin första händelse).
2. Dra fingret längs remsan tills årtalet visar 1066 (ett enda drag; årtalet rullar). Hamnade på Hastings direkt på datorn, ett eller två steg fel på mobil i tre av tre körningar (Stiklestad 1030 eller Ghanariket 1076).
3. Ett tryck på textens vänstra kant: ett steg tillbaka, Slaget vid Hastings.
Källan syns utan tryck: "KÄLLOR · Battle of Hastings – Wikipedia · CC BY-SA 4.0 · 2026-11-15" och Wikidata, båda som länkar, och noten "Datumet är i den julianska kalendern". Bevis: `bevis/p2-inga-knappar-hastings-mobil.png`, `-dator.png`. Reservväg för tangentbord: skriv "hastings", Enter (en sökning, noll tryck på skärmen). Mänsklig variation: 2 till 4.

**2. Se vad som hände samtidigt som pyramiderna byggdes / mammutarnas sista tid: 2 tryck. Dagens: 4.**
1. Dra längs remsan i "Natur och djur" tills "De sista ullhårsmammutarna" visas (hamnade rätt på första försöket i skriptet; en människa behöver kanske ett kanttryck till).
2. Håll fingret kvar: globen vänder sig mot Eurasien, 30 samtidiga händelser från alla teman ligger som prickar, och överst står jämförelsen "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön. De försvinner först runt 2000 f.Kr." (ur `funfacts.json`, `two-sources`) med länkar till båda källorna. Ett tryck på högerkanten stegar till "Cheopspyramiden byggs".
Bevis: `bevis/p2-inga-knappar-samtidighet-mobil.png`, `-dator.png`.

**3. Ta del av ett tema från start till slut ("Mat och grödor"): 3 tryck (2 gester). Dagens: 4.**
1. Svep uppåt på texten: "Mat och grödor", första händelsen.
2. Dubbeltryck på texten: temat spelas som en film, 30 händelser, 6,5 s var (ca 3,3 minuter utan att röra något), globen flyger mellan platserna och stannar vid sista händelsen. Testet spelade med 0,5 s per händelse och kom till sista händelsen (Tetteh Quarshie planterar kakao i Mampong) med källor.
Bevis: `bevis/p2-inga-knappar-tema-mobil.png`, `-dator.png`.

## Före/efter

| Mått | Dagens | Här | Art |
|---|---:|---:|---|
| Synliga kontroller vid start, mobil 400×800 | 33 | **4** (globen som helhet, temanamnet, två källänkar) | uppmätt med skript (kontrollväljare: a[href], button, input, [tabindex≥0], role=button, synliga i vyn) |
| Tryck: Hastings | 9 | 3 | uppmätt (skript), mänsklig variation 2-4 |
| Tryck: samtidighet | 4 | 2 | uppmätt (skript) |
| Tryck: ett tema | 4 | 3 | uppmätt (skript) |
| Fri yta för huvudinnehållet (globen), mobil 400×800 | okänd (dagens mätte jag inte) | start 54 %, Hastings 60 %, samtidigt 46 %, tema 44 % | uppmätt (bladets överkant mot skärmhöjd) |
| Fri yta, dator 1280×800 | | 66 % (globen till höger om en 440 px kolumn) | uppmätt |
| Laddvikt vid start | dagens mätte jag inte | **7,56 MB** (ingen komprimering, lokal server): `sources.json` 3,45, `handelser.json` 1,60, `land.json` 0,75, `handelser-fkr.json` 0,69, three.js 0,67, resten under 0,2; inga externa anrop | uppmätt med nätverkslogg |

Laddvikten är hög för att prototypen läser dagens datafiler rakt av; `sources.json` (3,45 MB, 13 323 källor) behövs för en enda källa åt gången. På riktigt delas den upp (se kostnad).

## Golvet

- **400 px:** ingen sidoscroll (scrollWidth = 400) i start, Hastings, samtidigt och tema; även 360×640 (360). Uppmätt.
- **Läsbar text:** minst 12 px (källrader, platsrad), brödtext 14 px, titel 22 px. Kontrast uppmätt mot bakgrunden #070c14: brödtext 12,7:1, dämpad text 7,0:1, mässing 8,9:1, not 11,4:1, länk 10,0:1. Text som ligger direkt över globen (temanamnet) har ingen mätning (gissat OK med skugga).
- **Tangentbord:** testat med riktiga tangenttryck i Chromium: pilar, Skift+pil, Alt+pil, Enter (samtidigt), Mellanslag (spela), Esc, `/` och bokstav (sök, Enter hoppar), `?` (hjälp), +/-, Tab (temanamnet, sedan källänkarna). Allt fungerade. Fokusring på hela ytan och på knapp och länkar. Inte testat med skärmläsare.
- **Skärmläsare (konstruerat, ej provat):** ytan har `role="application"`, namn och beskrivning med alla tangenter; varje steg läses upp via en `aria-live`-rad ("Krig och konflikter, 89 av 661. 1066. Slaget vid Hastings. … Källa: …"); sammanfattning och fullständig not läses alltid upp även när noten är avklippt på skärmen.
- **Pekytor:** temanamnet 44 px hög, remsan 44 px träffyta, källänkar 24 px rader (WCAG 2.5.8-minimum, inte 44).
- **Rörelse:** `prefers-reduced-motion` stänger av spöket och rubrikanimationen; flygningen mellan händelser är kvar (ej mätt för vestibulära besvär).

## Hur man upptäcker gesterna utan text

- Spöket: efter 1,5 s ritar en ljus fingerfläck de fyra gesterna (dra på globen, svep sidledes på texten, svep uppåt, håll med växande ring) i en 11 s lång slinga, tills man rör något eller efter 22 s.
- Remsan av streck ovanför texten (ett streck per händelse, ett markerat) och punktraden till höger (ett streck per tema, ett markerat) antyder att man kan svepa och hur många steg det finns.
- Temanamnet "NATUR OCH DJUR 2/10" visar att det finns fler teman.
- `?` och skriv-för-att-söka på dator. Det finns ingen synlig väg till hjälp på mobil efter att spöket försvunnit: se risker.
- Skärmläsare: instruktionen läses upp av ytans beskrivning.

## Mot kritiken (fas 2-syntesen och fas 1-listan, läst efter utkastet)

**Löser (av dagens brister):**
- Nivå 1: "Tillbaka lämnar sidan när en ruta är öppen" försvinner för att inga rutor finns; adressen följer händelsen med `replaceState`, men Tillbaka lämnar sidan helt (ingen historik byggs; ett kompromissval). "Hoppa till år" som inte ryms och dialoger som inte fångar fokus: inga sådana ytor finns. Gammal-karta-kraschen (fas 1 F-01): ytan finns inte.
- "Tio namn på samma ingång" för källor och "ett tryck från varje kort": källor är noll tryck bort och har ett namn.
- "Åtta sätt att ändra tid" och "nio vägar att välja vad globen visar": tre sätt att ändra tid (remsa, sidosvep, kanttryck) och ett sätt att välja (tema).
- Samtidigheten, som kritikerna pekar ut som det unika (69 av 106 Visste du?-kort korsar teman) och som i dag ligger gömd, är en av fyra gester.
- Textmängd och dubblering (k12): en källrad, en not, en sammanfattning; statusen står en gång.
- Huvudfrågan (avsnitt H): "ja som val, nej som enda axel". Här är tid en andra axel (sidosvep och remsa) och samtidighet en tredje (håll), alltså enligt k11:s villkor.
- Färg och symbol på prickarna kvarstår; ingen kategorifilterrad.

**Skapar (nya brister):**
- **Upptäckbarhet.** Efter spöket finns ingenting som säger vad man kan göra. Kritikerna (k5, k6, k7) fann redan i dag att nykomlingar inte förstår vad sajten är; här står varken sajtens namn eller en förklaring på skärmen alls. Det är sämre än dagens.
- **Ingen sökning på mobil.** Sök kommer av att skriva en bokstav; pekskärm utan tangentbord har ingenting. Hastings nås bara genom att veta vilket tema och ungefär var i tiden.
- **Temana täcker inte allt.** Prototypens tio teman är åtta egna teman ur `teman.json` plus två kategorier (Krig, Natur); k11:s villkor att teman ska täcka alla 4 366 händelser (nu 20,8 %) är inte löst. Hastings och mammutarna finns bara i kategoritemana. En skiss över ett komplett tema-set saknas.
- **Tema flyttar tiden tyst** (k2-004): ett temabyte hoppar till temats första händelse utan besked och utan "tillbaka". Jag valde berättelsemodellen (varje tema är en film från början); det strider mot kritikens önskemål och behöver beslut.
- **Drag och knip har inget enpekaralternativ** (WCAG 2.5.7): globen vrids och zoomas bara med drag, knip, hjul eller tangent. Svepen har kanttryck och temanamnet som alternativ. Mildras av att varje steg flyger globen till händelsen så att man sällan måste vrida.
- **Avklippta noter på mobil.** På 400×800 kortas långa noter (till exempel Toba, Areni-1) med "…" för att källorna ska rymmas. Det är en not som kan innehålla "Källorna skiljer sig", alltså ärlig osäkerhet; den läses upp i sin helhet av skärmläsare men syns inte. Strider mot "visa osäkerhet öppet".
- **Textfaktorer som kritikerna nämnde:** källrader i 12 px mono och 24 px höga länkrader; sheet upp till 56 % av mobilskärmen vid långa texter och samtidighet (globen 44 %).
- **Språk.** Prototypen är bara svenska. Gesthjälpen och alla temanamn måste in i fem språk.
- **Lärare och elever** (k7, k14: lektionerna är "genomtänkta") tas bort helt; det är dyrt (se risker).

**Tål inte:**
- Att inget förklarar vad sajten är (kritikernas nivå 2). Minst en fast rad, till exempel sajtnamnet och en mening, måste tillbaka; det går på bekostnad av ren glob.
- Att besökare på pekskärm inte kan söka. Kräver minst en tryckbar yta (till exempel långt tryck på temanamnet), alltså ett skäl att kompromissa bort "noll knappar".
- Att 22 teman faktiskt har noll källor (fas 1 F-05): prototypen förlitar sig på händelsernas källor, inte på temana; temaintrot visas därför inte.

## Källor (ur data/)

Allt som visas kommer ur `data/`: händelser och platser (`genererat/handelser.json`), sammanfattningar, noter och källor per händelse (`genererat/handelser-<period>.json`), källposter (`sources.json`: titel, url, licens, kontrollerad), samtidighetstexter (`funfacts.json`), temaindelning (`teman.json`), land (`land.json`). Inget är skrivet ur minnet. Egna texter är bara gestanvisningar, "Händelsen visas inte: den saknar källa i datan" och kategorinamnen (kopierade ur `js/model.js`). Händelser utan källa i detaljfilen visas inte alls. **Samtidighetslistan är en beräkning:** alla händelser vars tidsspann ligger inom ±5 % av årtalets storlek (minst ±30 år), närmaste först, upp till 30. Det är ett urval av grannar, inte ett påstående; endast `funfacts.json`-texten (granskad) är ett påstående och visas överst med sina källor. Kategoritemana hämtar alla händelser i kategorin som har en plats.

## Risker

1. Ingen förstår att man kan svepa (upptäckbarhet) och ingen hittar hjälp på mobil efter spöket.
2. Enhandsstyrning av två axlar på samma yta (sidosvep och uppåt/nedåt) kräver att gesterna inte blandas ihop; prövat bara med skript, inte med riktiga fingrar.
3. Gester kan inte användas med röststyrning, strömbrytare eller huvudmus utöver kanttryck och temanamn; kräver särskild granskning.
4. Slumpmässigt långt tryck (0,5 s) kan utlösas av ett tungt vilande finger.
5. Ett sheet som ändrar höjd med texten flyttar globen något (animerat).
6. Temaindelningen är obeprövad av historiker och geografer (Urvalet V4 i fas 2).
7. Laddvikten 7,6 MB utan komprimering och utan delad källfil.
8. Bildfrekvens ej bedömd (programvaru-GL).

## Vad som inte provades

- Riktiga fingrar, riktiga telefoner (iOS Safari, Android Chrome), pinch-zoom (kod finns, aldrig körd), verkligt långt tryck på pekskärm (provat med skript och mus), liggande läge.
- Skärmläsare (NVDA, VoiceOver, TalkBack), röststyrning.
- Sökning på mobil (finns inte), andra språk än svenska, tema-spelning i verklig hastighet (provad med 0,5 s per händelse).
- Fling-gränsen (snabba svep som hoppar långt) är kalibrerad i en långsam programvaru-GL-miljö; farterna på en riktig telefon kan göra svepen mer eller mindre kraftiga. Den skriptade användaren drog med "orakel" (känner målet) längs remsan; en människa kan behöva 1-2 extra steg.
- Användartest med människor; historiker som granskar temana; kontrast över kartan.
- Samtidighetsfunktionen på andra händelser än mammut-pyramid (andra funfacts har inte öppnats en och en).
- Dagens appens laddvikt och fri yta mättes inte här.

## Vad kostar det att bygga på riktigt (grovt, GISSAT)

Cirka 25-40 arbetsdagar för en utvecklare, plus redaktionellt arbete som inte är kod.
- **Återanvänds:** datainläsning och periodfiler (`js/model.js`), grundkartan som ritas på ekvirektangulär canvas (`js/layers/basemap.js`), markörlagret och flygningen (`js/layers/events.js`, `js/controllers/focus.js`, `render.js`), källvisning (`sources.js`), samtidighet (`js/controllers/facts.js`, `data/funfacts.json`), data, översättningsfiler `data/ui/`, tillståndsmodellen (`Timeline`) som en motor under gesterna.
- **Nytt:** gestmotorn (fingerarbete: axellås, ballistiskt drag, långt tryck, knip), bladet och remsan, spöket, ett komplett temaset som täcker alla händelser (historiker och källor), mobil sökning, delad `sources.json` (en källa per anrop; från 3,45 MB), komprimering och indexering av `handelser.json`, skärmläsar- och tangentbordspass, test på riktiga telefoner, översättning till fyra språk, ny testsvit (dagens webbläsartester gäller knappar).
- **Tas bort:** ca 178 av 302 JS-filer enligt Slaktaren (k10), vilket i sig är en insats (en dag per ytlig borttagning, två till fyra per lager med tester).

## Så passar det en fysisk glob

Bra. En fysisk glob har inga knappar: att vrida den är "var", ett vridbart fotställ eller en ring är "när" (rotation = svep sidledes), att luta eller bläddra upp och ned är "vilket tema" (svep upp/ned), och att hålla handen på klotet är samtidighet. Texten och källorna projiceras eller läses upp. Det svåra är samma sak som här: gester måste upptäckas utan ord, och en fysisk glob har ingen skärm att visa ett spöke på (en kort ljusanimation på klotet eller en ljudsignal får ta över). Källorna måste ändå kunna nås: en QR-kod eller en tryckknapp är rimliga undantag.
