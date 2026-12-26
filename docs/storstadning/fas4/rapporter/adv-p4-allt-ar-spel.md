# Djävulens advokat: p4-allt-ar-spel (Dimman)

Storstädningen (#4572), fas 4. Egen server på port 8865 (stoppad), Chromium via Playwright, tom cache, programvaru-GL. Inget i repot är ändrat. Skiljer UPPMÄTT (skript/körning), SETT (bild) och GISSAT.

**Utslag: SLÅ UT**

Dimman svarar inte ja på huvudfrågan: 'ett tema i taget' blir en lista med 36 banor bredvid sök, dagens bana och Samtidigt!, och temat är en läsvy eller 8 slumpade kort, inte en ordnad upplevelse av tid. Konceptet byter produkt från utforskande till frågesport, tar bort tidsgesten och lämnar ingen plats för figurer och animationer, som DasKrokodil vill ha kvar. Brott 1 (Förintelse och folkmord spelbara med poäng, trots motsatt påstående) och brott 2-3 (källa saknas vid fel och i temaingresser) rör det som är heligt och går inte att lappa utan att göra om spelformen. Siffrorna i konceptet stämmer, men de mäter ett koncept som tappat språk, tillgänglighet för skärmläsare och lärare.

## 1. Egen mätning mot konceptets siffror

| Mått | Konceptet | Min mätning | Stämmer |
|---|---:|---:|---|
| Kontroller vid start, mobil 400x800 | 5 | 5 (4 knappar + sökfält) | ja |
| Tryck Hastings med källa | 3 | 3 (källknapp synlig utan scroll efter 2) | ja |
| Tryck samtidighet pyramiderna/mammutarna | 3 | 3, men besökaren måste själv skriva 'cheops' och scrolla (faktaraden ligger under vikningen efter 2 tryck) | ja med förbehåll |
| Tryck tema från start till slut | 3 | 3 för läsvyn (cirka 20 skärmar, globen dold på mobil); 27-30 beröringar för att spela 8 av 30 kort | ja med förbehåll |
| Fri yta för huvudinnehållet, start | 44,1 % | 44,1 % (klotet 35,7 %); facit 35 % (klotet 22 %); läsvy 0 % | ja |
| MB vid start | 2,73 | 2,73 | ja |
| MB Hastings / samtidighet / tema | 6,88 / 7,21 / 8,52 | 6,89 / 7,21 / 8,52 | ja |
| Antal banor | 37 | 36 (15 kategorier + 21 teman med kort) | nästan |
| 'Förintelsen spelas inte' | spärrat | 12 av 661 Krig-kort är Förintelsen/folkmord och spelbara | NEJ |

Slött nät (1,6 Mbit/s, 150 ms, okomprimerat): 14,0 s till start, 21,7 s från tryck till synlig källa på Hastings. Hos riktig värd med gzip GISSAT cirka en femtedel.

## 2. Brott (rangordnade efter allvar)

### 1. [5/5] Förintelse- och folkmordshändelser går att spela med poäng och rött moln, trots att konceptet säger att de spärrats
- **Steg:** Välj bana, Krig och konflikter, Spela banan (8 slumpade av 661). 12 av 661 kort i den banan är Förintelsen/folkmord (Treblinka, Bełżec, Birkenau, Auschwitz befrias, Wannseekonferensen, armeniska folkmordet, Rwanda, Kambodja, herero och nama m.fl.); 16 olika kort totalt i spelbara banor (12 i Krig, 4 i Civilisationer och riken, 1 i Politisk historia; några ligger i flera banor). Sannolikhet att en Krig-bana innehåller minst ett: 13,7 % (räknat). Jag tvingade fram kortet via spelmotorn: säker gissning på fel år ger '-50 poäng · miss' och texten 'Övermod kostar ... ett rött moln över platsen' på Treblinka.
- **Skärm:** Gissa och Facit, mobil 400x800
- **Bevis:** `adv-p4-allt-ar-spel-forintelsen-spelbar-gissa-mobil.png`, `adv-p4-allt-ar-spel-forintelsen-spelbar-facit-mobil.png`

### 2. [4/5] Vid fel eller långsamt nät visas datum, plats och märket 'TVÅ KÄLLOR' utan någon källa och utan felmeddelande, för alltid
- **Steg:** Ladda sidan, gå offline (eller blockera sources.json), sök hastings, tryck träffen. Kortet visar '14 oktober 1066', 'Battle nära Hastings, England' och 'TVÅ KÄLLOR' men källdelen står kvar på 'hämtar källor …' (kontrollerat efter 6 s och 4 s); inget försök igen, ingen text om fel; sidfel 'Failed to fetch'. På 1,6 Mbit/s tar det 21,7 s innan någon källa syns (okomprimerat).
- **Skärm:** Uppslag/facit, mobil
- **Bevis:** `adv-p4-allt-ar-spel-offline-kort-mobil.png`, `adv-p4-allt-ar-spel-sources-blockerad-mobil.png`, `adv-p4-allt-ar-spel-tradig-nat-kort-mobil.png`

### 3. [4/5] Temaingressen visas utan källa, direkt ovanför texten 'Ingen källa i datan. Uppgiften visas inte.'
- **Steg:** Välj bana, Mat och grödor. Ingressen ('hur sju grödor tämjdes ... Tetteh Quarshies kakaoträd på Guldkusten 1879 ...') är synlig medan rutan under rubriken 'Källor för temat' säger att uppgiften inte visas. 2 av 22 teman har källa i datan. De 15 kategoriingresserna ('Alla 661 händelser ... som har en källa i datan') är skrivna av prototypen och har ingen källa. Ingressen hänvisar dessutom till 'lagret Linjer', som inte finns i konceptet.
- **Skärm:** Bana-intro, 2 tryck från start
- **Bevis:** `adv-p4-allt-ar-spel-tema-intro-mobil-egen.png`, `adv-p4-allt-ar-spel-krig-intro-mobil-egen.png`

### 4. [4/5] Skärmläsare kan inte spela: årsreglaget har valuetext '1000' (råindex 0-2000), inte året
- **Steg:** Spela en bana, läs reglagets tillgänglighetsträd (CDP Accessibility.getFullAXTree): role=slider, valuemin=0, valuemax=2000, valuetext='1000'; året står bara i ett aria-describedby-fält som läses vid fokus, inte när värdet ändras. Hela arket är aria-live=polite och byts ut med innerHTML vid varje skärm (läsvyn Krig 20 453 tecken). Ej provat med riktig skärmläsare.
- **Skärm:** Gissa
- **Bevis:** `adv-p4-allt-ar-spel-gissa-400x800.png`

### 5. [4/5] Hela gränssnittet och all data är bara svenska
- **Steg:** html lang=sv, ingen språkväxel; 0 av 4 366 händelser har title.en i indexet som prototypen läser; en-GB-webbläsare ger ändå svenska. ca 60 nya strängar x 4 språk oöversatta bryter regeln 'antalet oöversatta texter får aldrig öka'.
- **Skärm:** Start
- **Bevis:** `adv-p4-allt-ar-spel-start-mobil-egen.png`

### 6. [3/5] Samtidighetsraderna 'Och även just då, på andra håll' är beräknade, omärkta och utan källa, och tänjer 'just då' till 600 år
- **Steg:** Sök hastings, öppna kortet. Under 14 oktober 1066 listas bland annat 'Visdomens hus i Bagdad, cirka 754-1258' (504 år). 48 kandidater överlappar (median spann 250 år), 4 visas, urval per kategori. Ingen markering 'beräknat', källan ligger ett tryck bort per rad.
- **Skärm:** Uppslag, mobil
- **Bevis:** `adv-p4-allt-ar-spel-hastings-2tryck-mobil.png`

### 7. [3/5] Sökningen ersätter inte de elva flikarna: vanliga sökord ger 'Ingen träff'
- **Steg:** Sök: pyramiderna, Hastings 1066, 1066, slaget hastings, Battle of Hastings, Cleopatra, Kolumbus, månlandningen, Dinosaurier, Fornegypten ger alla 'Ingen träff'. 'Romarriket' ger 'Cyprianus pest'. Sökningen är delsträng i titel och plats, ingen år-sökning, ingen engelska, inget skrivfelsstöd. Uppgift 2 klarar man bara om man skriver 'cheops' eller 'mammut'; 'pyramid' ger Cheops på plats 4.
- **Skärm:** Start
- **Bevis:** `adv-p4-allt-ar-spel-samtidighet-2tryck-mobil.png`

### 8. [3/5] Poängreglerna belönar inte kalibrering och 'Säker' är ohanterligt på pekskärm
- **Steg:** Räknat över alla 4 364 kort: slumpgissning med 'Vet knappt' ger +3,6 per kort och kan aldrig bli negativ; 'Säker' bryter jämnt vid 33 % träff (alltså lönar sig överkonfidens); 45,1 % av korten är 'osäkra' och tar tak vid 20 poäng. 'Säker'-bandet är +-0,6 % av reglaget: cirka +-2 px på 400 px, +-40 år vid år 1000, men +-264 000 år vid 4,5 miljoner år sedan.
- **Skärm:** Gissa
- **Bevis:** `adv-p4-allt-ar-spel-gissa-400x800.png`

### 9. [3/5] Dubbeltryck på 'Nästa kort' hoppar över nästa kort
- **Steg:** 'Nästa kort' ligger på 752-796 px; på nästa gissa-skärm ligger 'Hoppa över: visa facit utan poäng' på exakt samma yta. Två snabba tryck gav res=2, skipped=1: kortet visades som facit utan gissning.
- **Skärm:** Facit till Gissa
- **Bevis:** `adv-p4-allt-ar-spel-dubbeltryck-gissa-mobil.png`

### 10. [3/5] Banans framsteg och poäng klipps i sidhuvudet på 400 px
- **Steg:** Spela en bana på 400x800: sidhuvudet visar 'Mat och grödor · 1…  Poäng…'. På 320 px sticker '1/8' och poängen 6-9 px utanför fönstret.
- **Skärm:** Gissa, mobil
- **Bevis:** `adv-p4-allt-ar-spel-gissa-400x800.png`, `adv-p4-allt-ar-spel-gissa-320x568.png`

### 11. [2/5] Tillbaka/pilknappen tappar läge
- **Steg:** (a) Med källdialogen öppen, webbläsarens Tillbaka: sidan bakom byter till start medan den modala dialogen står kvar. (b) Hastings, tryck en rad under 'Och även just då', tryck pilen: man hamnar på startsidan, inte på Hastings. (c) Tillbaka mitt i en bana kastar banan utan fråga; omladdning nollställer bana och poäng; efter omladdning ger första Tillbaka ingenting (död press, history.state ligger kvar).
- **Skärm:** Alla
- **Bevis:** `adv-p4-allt-ar-spel-back-med-dialog-mobil.png`

### 12. [2/5] 'Samtidigt!'-korten får avklippt rubrik i 10 av 106 fall, 15 rubriker över 140 tecken
- **Steg:** Rubriken är text före första '. '; efter 'f.Kr.' klipps meningen: rubrik 'Konfucius dör omkring 479 f.Kr.' och brödtext 'i Kina. Ungefär ett decennium senare ...'. Första 'Samtidigt!'-trycket hämtar dessutom 4,64 MB innan källor syns.
- **Skärm:** Samtidighetskort
- **Bevis:** `adv-p4-allt-ar-spel-samtidigt-sonderklippt-rubrik-mobil.png`

### 13. [2/5] Zoom 200 % och 400 %: ingen sidscroll men klotet blir 49-107 px, Gissa ligger utanför synfältet, reglagets etiketter överlappar på 320 px
- **Steg:** Viewport 200x400 (200 % på 400 px) och 320x256 (400 %): scrollWidth <= innerWidth, arket 232 respektive 148 px högt och måste scrollas. Skala 320 px: '100 000 år3000 f.Kr.' överlappar. All text är i px (0 rem), så webbläsarens teckenstorlek påverkar inte; Android-systemtext ej provad.
- **Skärm:** Start, Gissa, Facit
- **Bevis:** `adv-p4-allt-ar-spel-gissa-320x256-zoom400.png`, `adv-p4-allt-ar-spel-gissa-320x568.png`, `adv-p4-allt-ar-spel-facit-200x400-zoom200.png`

### 14. [2/5] Gissa-kort avslöjar svaret i rubriken för 53 händelser
- **Steg:** Rubriken visas före gissning. 53 av 4 364 titlar innehåller ett årtal (t.ex. 'Jordbävningen 1303 skadar Faros fyr', 'Torkan i Shaanxi 1627'); regexträff, några falska.
- **Skärm:** Gissa
- **Bevis:** `adv-p4-allt-ar-spel-gissa-400x800.png`

### 15. [1/5] Klotet ritas om per pixel varje bildruta så länge det snurrar
- **Steg:** renderGlobe tog 12,7 ms per anrop vid 268x268 på molnets processor; körs varje bildruta när G.spin är på (start, bana-intro, slutskärm). Ingen bildfrekvens bedömd, bara kostnad per anrop; riktig telefon ej provad.
- **Skärm:** Start
- **Bevis:** `adv-p4-allt-ar-spel-start-mobil-egen.png`

## 3. Skeptikerns granskning av källpolicyn

- BROTT: temaingresser (20 av 22 teman utan källa) och kategoriingresser visas utan källa, med 'Ingen källa i datan. Uppgiften visas inte.' under sig (brott 3).
- BROTT vid fel: titel, datum, plats och märket 'TVÅ KÄLLOR' står kvar utan källa och utan felmeddelande när sources.json inte kommer (brott 2). Även utan fel finns ett fönster: 21,7 s på 1,6 Mbit/s okomprimerat.
- SÄKRARE ÄN KÄLLAN: 'Och även just då' presenterar överlapp upp till 600 år som samtidighet och är inte märkt som beräknat (brott 6).
- SÄKRARE ÄN KÄLLAN: 393 av 4 364 kort har källor som är oense men visar ett stort, rent årtal ('479 f.Kr.') utan 'cirka'; oenigheten syns som litet märke och ruta längre ned. 957 händelser (22 %) har note.kind=disagreement; 1 969 (45 %) räknas som osäkra.
- SÄKRARE ÄN KÄLLAN: 'cirka 3,2 miljoner år sedan – 3,2 miljoner år sedan' (Lucy) och 'cirka 100 000 år sedan – 37 000 f.Kr.' blandar enheter eller rundar spannet till en punkt; fmtYear avrundar till två gällande siffror.
- GER FÖRHÅLLANDEVIS BRA: källknapparna sitter direkt under datumet på varje uppslag, facit och läsvy; dialogen visar titel, länk, licens, kontrolldatum, 'stöder uppgiften om' och granskningsstatus; varningen att Wikipedia+Wikidata inte är helt oberoende är ärlig.
- Gissa-skärmen visar titel och plats utan källa före gissning (1 tryck till facit via 'Hoppa över'); det är inneboende i spelformen.
- Poäng på osäkra datum: spelregeln 'marginal' är märkt som spelregel, men poäng och 'träff/miss' på kort där källorna är oense (22 %) ger intryck av att det finns ett rätt svar.

## 4. Åtta besökare

| Besökare | Klarar sig | Skäl |
|---|---|---|
| 11-aring | delvis | Startsidan och Gissa är begripliga, men kortet har 202 ord och 2,8 skärmhöjder med termer som EDTF, noggrannhet, oberoende, marginal; sökning kräver rätt namn (pyramiderna ger Ingen träff); kan dras in i Krig-banan där 13,7 % av omgångarna innehåller Förintelsen/folkmord med poäng och rött moln; -50 poäng straffar. |
| tonaring | ja | Förstår poäng och slump; hittar att 'Vet knappt' aldrig ger minus (+3,6 snitt för ren slump). Saknar delning och jämförelse; tidens gest finns inte (GISSAT att det blir en engångslek). |
| forald pa mobil | ja, med förbehåll | 5 kontroller och stora knappar är bra. Förlorar bana och poäng vid avbrott (omladdning, Tillbaka); första källvisningen kostar 4,17 MB extra (okomprimerat). |
| pensionar | delvis | Kontrast god (lägst 6,3:1) och knappar >= 44 px, men reglaget har 2 000 steg och 'Säker' kräver +-2 px; 13 px-etiketter; all text i px; poängstraff. |
| larare pa projektor | nej, för undervisning | Klotet 541-643 px och arket 460 px syns, men inga lektioner (21 borttagna), ingen tid att dra i, ingen jämförelse, inget klassläge; poäng är individuell; läsvyn har 30 kort per sida (Krig 661). 16 px text på 1280x720. |
| skeptiker | delvis | Källknappen är snabb och ärlig om Wikipedia+Wikidata, men ser temaingresser utan källa under rubriken 'Uppgiften visas inte', oetiketterad beräknad samtidighet, och poäng på Förintelsen/folkmord, vilket förstör förtroendet. |
| inte svenskspraking | nej | Allt är svenska, ingen språkväxel, ingen engelsk titel i indexet. |
| skarmlasare | nej för spelet, delvis för läsning/sök | Reglaget annonserar '1000' i stället för året; hela arket är en live-region; klotet är role=img med fast etikett. Sök, källdialog (inbyggd dialog med fokusfälla) och läsvy med rubriker går troligen att använda (ej provat med riktig skärmläsare, bara tillgänglighetsträdet). |

## 5. Vad förlorar man mot dagens sajt

- Tiden som gest: reglage, årtal i sidhuvudet, uppspelning, hoppknappar, Hoppa till år, intervall, Jämför två tider. Kostnad: produktens huvudidé ('dra och se samtidigt') blir ett uppslag. Vid Hastings finns 48 samtidiga kandidater, 4 visas.
- Figurer (3D) och 126 animationer: noll kvar, ingen plats för dem i konceptet; klotet är en 2D-per-pixel-ritning utan three.js, gränser, ortnamn och riken. DasKrokodils önskemål uppfylls inte.
- Lager (22), förval (8), riken som områden, gamla kartor, Platt vy: borta; geografin är en punkt på ett kontinentomriss.
- Turer (33) och lektioner (21) med lärarmaterial: borta; läraren får inget.
- Fyra av fem språk samt Sie/usted/vous- och du-form-regler: borta.
- Bilder på kort, Dela, Inställningar, Om källorna med räknare: borta.
- Urvalsvägarna blir inte färre i praktiken: 36 banor i en lista (4,5 skärmar, 28 Tab-tryck till 'Musik') plus dagens bana, sök, Samtidigt!; kategorier och teman överlappar (Krig / Krigare och vapen, Himlen / Rymden, Kultur / Musik / Teater).
- Bygget kostar enligt konceptet själv 20-30 arbetsdagar (gissat) för att ersätta ett fungerande system.

**Värsta fallet om det byggs:** Det byggs och släpps: ett skolbarn eller en journalist spelar Krig och konflikter, får Treblinka eller Rwanda med '+100 poäng' eller '-50 poäng ... rött moln över platsen' (13,7 % av omgångarna), samtidigt som sajten har tappat tidsgesten, figurerna och animationerna som DasKrokodil vill ha, fyra av fem språk och lärarnas lektioner, och källpolicyn brister synligt (ingress utan källa, 'TVÅ KÄLLOR' utan källa vid fel). Det är dyrt att ångra eftersom 130 filer kod och lektioner då är borttagna.

## 6. Utslag och idéer att rädda

**SLÅ UT.** Dimman svarar inte ja på huvudfrågan: 'ett tema i taget' blir en lista med 36 banor bredvid sök, dagens bana och Samtidigt!, och temat är en läsvy eller 8 slumpade kort, inte en ordnad upplevelse av tid. Konceptet byter produkt från utforskande till frågesport, tar bort tidsgesten och lämnar ingen plats för figurer och animationer, som DasKrokodil vill ha kvar. Brott 1 (Förintelse och folkmord spelbara med poäng, trots motsatt påstående) och brott 2-3 (källa saknas vid fel och i temaingresser) rör det som är heligt och går inte att lappa utan att göra om spelformen. Siffrorna i konceptet stämmer, men de mäter ett koncept som tappat språk, tillgänglighet för skärmläsare och lärare.

Idéer värda att rädda även om helheten slås ut:

- Ett enda sökfält på startskärmen med träffar efter 2-3 tecken (men med år-sökning, böjningar, alias och engelska namn).
- En enda källdialog (inbyggd dialog som fångar fokus) med 'Stöder uppgiften om', länk, licens, kontrolldatum och granskningsstatus, och en källknapp under datumet på varje kort.
- Osäkerhetsremsan (källornas spann mot en markerad marginal) och rutan 'Därför osäker'; även utan poäng som sätt att visa 'cirka' och oenighet.
- Den ärliga varningen att 'två källor' ofta är Wikipedia + Wikidata (fas 2 fynd 25).
- 'Läs hela banan': ett tema i tidsordning på en sida med text, märke och källor per kort, men med globen kvar och med navigering (nu 20 skärmar).
- Samtidighetsblocket på varje kort med fun factet, båda händelsernas källor och en streckad båge på klotet, samt en 'Samtidigt!'-knapp på startsidan (med rättade rubriker och 'beräknat'-märkning av överlappsraderna).
- Klotet flyger till händelsen och visar en ring vid vald plats; dimman som 'var jag har varit' som frivillig framstegsbild.
- Historik-shimmen (Tillbaka går en nivå upp) och dialog som stängs av Tillbaka, om de görs rätt (stack, inte alltid start).
- Dagens bana som ett enda knapptryck, och kalibreringstabellen ('Hur väl visste du vad du visste?') som tillägg i det befintliga spelet Gissa först.
- Mätdisciplinen: inga pekytor under 44 px, 13 px minsta text, 3 px fokusring, inga sidoscroll på 320/400 px.
- Idén att dela sources.json per period så att första källan kostar under 100 kB.
- Principen att Förintelsen och katastrofer inte får poäng, men med händelsenivå-spärr (ej bara tema) och av en historiker.

## Ej provat

- Riktig telefon, riktig pekskärm och finger-drag av reglaget, Safari och Firefox
- Skärmläsare (bara tillgänglighetsträdet i Chromium)
- Android systemteckenstorlek och webbläsarens teckenstorleksinställning
- Bildfrekvens (bara ms per renderGlobe på molnets CPU)
- gzip/brotli över riktigt nät (bara okomprimerad mätning och beräknad uppskattning)
- Användartest och speltest av poängbalansen; ingen historiker har granskat banorna
- Alla 36 banor spelade; provat: Mat och grödor, Krig, Musik, Katastrofer-läsning, tvingat kort ur Krig

## Filer
- JSON: `(arbetsmapp fas 4, ej incheckad) adv-p4-allt-ar-spel.json`
- Bevis: `(arbetsmapp fas 4, ej incheckad) bevis/adv-p4-allt-ar-spel-*.png` (37 bilder)
- Mätskript: `(arbetsmapp fas 4, ej incheckad) adv-p4-skript/` (t1-t18.js)
