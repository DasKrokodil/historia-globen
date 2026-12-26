# Storstädningen (#4572), fas 2: kritikernas samlade kritik

Skriven 2026-12-26 av Syntesen. **Inget i repot är rättat**; allt ligger under `f2/`. Underlag: 19 kritiker (301 fynd, `k*.json`), Urvalets utslag (`urval/utslag.md`), Revisorns rapport (`revision/revision.md`) och fas 1:s fellista (`docs/storstadning/fas1/fellista.md`, 46 fynd). Maskinläsbar version: `fas2-kritik.json`.

**Om filerna i repot:** här ligger syntesen, alla kritikers rapporter (`kritiker/`), urvalets rapporter (`urval/`), revisionen (`revision/`), formgivarens tre skisser som öppnas direkt i webbläsaren (`skisser/a-observatoriet.html`, `b-atlasbladet.html`, `c-tyst-text.html`, `fore.html`) och ett urval bildväggar (`bevis/`, nedskalade). Hänvisningar till "arbetsmapp, ej incheckad" gäller skript, mätfiler och cirka 440 MB bevis som bara finns i sessionens arbetsmapp.

**Art på uppgifterna.** UPPMÄTT = siffra ur DOM, CSS, kod, data eller körning. SETT = bild eller läsning av en yta. GISSAT = ingen mätning och ingen bild. Fynden är 141 uppmätta, 141 sedda och 19 gissade (301). **Allvar** är kritikernas egen skala där 1 är värst och 5 smärre. Alla bildfrekvens- och rörelsemått är gjorda i programvaru-GL i molnet och säger inget om en riktig telefon. Persona-kritikerna (k5, k6, k7) är agenter som spelar människor; k11 och k13 bygger delvis på läsarens huvud eller beskrivande sidor.

## Innehåll

A. Helhetsutslag per kritiker. B. Utslag per ämne (grafik, interaktion, rörelse, formspråk, språk, texter, nykomlingarna, informationsarkitekturen, urvalet). C. De 25 värsta fynden. D. Mönster som flera hittade oberoende (och där kritikerna är oense). E. Allt som kan tas bort, med kostnad och besparing. F. Revisorns bedömning. G. Vad som inte prövades och tunna rutor. H. Svaret på huvudfrågan: ett tema i taget.

## A. Helhetsutslag per kritiker

| Kritiker | Fynd | Allvar 1/2/3/4/5 | Art uppmätt/sett/gissat | Tillförlitlighet (revisorn) |
|---|---:|---|---|---|
| k1-grafik (Grafik) | 22 | 2/7/8/4/1 | 9/13/0 | HÖG |
| k2-interaktion (Interaktion) | 17 | 1/5/6/4/1 | 13/3/1 | HÖG |
| k3-rorelse (Rörelse) | 15 | 0/3/7/3/2 | 9/6/0 | HÖG på siffror, MEDEL på relevans |
| k4-formsprak (Formspråk) | 14 | 1/3/5/4/1 | 7/7/0 | HÖG |
| k5-nykomlingar-a (Nykomlingar A (11-åring och 15-åring som agent-personor)) | 17 | 0/3/10/4/0 | 4/13/0 | MEDEL |
| k6-nykomlingar-b (Nykomlingar B (förälder och pensionär som agent-personor)) | 12 | 2/3/5/2/0 | 4/8/0 | MEDEL-HÖG |
| k7-nykomlingar-c (Nykomlingar C (lärare åk 4-6 och skeptiker som agent-personor)) | 14 | 0/3/5/5/1 | 3/11/0 | MEDEL-HÖG |
| k8-ux-tillganglighet (UX och tillgänglighet) | 16 | 1/2/8/4/1 | 11/5/0 | HÖG med ett felaktigt fynd |
| k9-formgivaren (Formgivaren) | 7 | 1/3/2/1/0 | 3/3/1 | HÖG |
| k10-slaktaren (Slaktaren (vad kan tas bort)) | 27 | 4/10/9/4/0 | 19/6/2 | HÖG på räkning, förslagen är omdömen |
| k11-informationsarkitekten (Informationsarkitekten) | 18 | 3/8/4/3/0 | 12/6/0 | HÖG |
| k12-redaktoren (Redaktören (textmängd)) | 16 | 2/5/6/2/1 | 15/1/0 | HÖG |
| k13-benchmarkaren (Benchmarkaren (jämförelse med andra tjänster)) | 10 | 1/3/4/2/0 | 0/6/4 | LÅG-MEDEL |
| k14-larare (Läraren) | 13 | 0/3/6/3/1 | 5/5/3 | HÖG |
| k15-sprakgranskaren (Språkgranskaren (alla språk, stickprov)) | 17 | 0/1/8/4/4 | 11/6/0 | MEDEL-HÖG |
| k16-de (Tyska) | 16 | 0/3/8/4/1 | 5/9/2 | HÖG |
| k16-en (Engelska) | 20 | 0/2/8/6/4 | 4/14/2 | HÖG |
| k16-es (Spanska) | 15 | 0/4/6/5/0 | 1/12/2 | MEDEL-HÖG |
| k16-fr (Franska) | 15 | 0/1/3/6/5 | 6/7/2 | HÖG |

**k1-grafik Grafik** (mätt i DOM/CSS, stillbilder, programvaru-GL). Tekniskt ren (inga verkliga kontrastbrott i den mätbara delen, en ikonsprite, tre typsnitt) men spretar i formspråket: faktarutan har 16 skinn, två ytspråk utan regel, IBM Plex Mono står för 57-62 % av textnoderna och 67 % av texten på mobil är 12 px, 75-78 olika knappar, 32 hörnradier, fem kartstilar och bildstilar från arkivfoto till AI-fantasi. Leksaksintryck finns mest i slagfältsanimationerna, klusterringarna och Börja här-bubblan.
Pålitlighet: HÖG (7 av 7 stickprov stämmer; två små rättelser: nio, inte sex, kategoripar under ΔE 26, och 'inget under 12 px' gäller bara mobilen). Tunnast: Text på halvtransparent bakgrund (652 mobil, 781 dator noder) kunde inte kontrastberäknas; ingen rörelse; ingen riktig telefon.

**k2-interaktion Interaktion** (mätt i webbläsare (emulerad touch), 17 fynd). Fungerar i det man ser men är för djup, för dubblerad och olik sig själv. Värst: Tillbaka lämnar sidan med öppet ark, tre fullskärmsdialoger fångar inte fokus, tid har åtta vägar och 73 % av startkontrollerna, Sök och Kom igång hoppar tyst i tiden, Samtidigt/Händelser är en halv koppling, nio vägar att välja vad globen visar.
Pålitlighet: HÖG (3 av 3 reproducerade i egen körning). Tunnast: Riktiga gester, förslagsformuläret avsändning, lärarverktyg, provlägen, långsamt nät.

**k3-rorelse Rörelse** (mätt i programvaru-GL, delvis dev-läge). Själva sidans rörelser är i stort sett rätt (flygning 1,1 s och tål avbrott, årsbyte inom 19 ms, vila kostar noll). Det som är fel ligger i sådant som inte visas i produktion: 126 animationer (60 min, 699 KiB data som ändå laddas vid start) är för långa och textiga på mobil. 78 behövs för tidens idé, 48 bör bli stilla kort. Vilande globen ritas om hela tiden med vald händelse (pulsen).
Pålitlighet: HÖG på siffror, MEDEL på relevans (allt animationsmätt gäller ?prova=animationer i dev; en siffra, 403 anrop, gick inte att återskapa: 538). Tunnast: Riktig bildfrekvens och GPU (alla bildfrekvenser är programvaru-GL), animationer på dator, ljud, jordens läge.

**k4-formsprak Formspråk** (mätt i CSS/figurkod och bildväggar). Huvudgränssnittet har ett sammanhängande formspråk (mörkblå yta, 10 px hörn, mässing, IM Fell/mono). Det som får appen att se ut som flera produkter är fem saker: faktarutans 16 ramar, tre till fyra bildspråk för samma händelse (33 AI-bilder i 14 efterhärmade stilar, 3D-figurer), 3D-figurer utan gemensam stil som dessutom inte syns i produktion, fem knappformer och nio stäng-varianter, samt jordens läge/spel/affisch som egna produkter.
Pålitlighet: HÖG (3 av 3; färgliteraler 4 162 mot påstådda 4 276, samma storleksordning). Tunnast: Sex av sexton ramar och flera bildstilar ej sedda, animationer ej renderade, produktionsbygget ej verifierat.

**k5-nykomlingar-a Nykomlingar A (11-åring och 15-åring som agent-personor)** (AGENT SOM SPELAR MÄNNISKA). De kommer in och gillar innehållet (Hastings hittas, sökträffen hoppar direkt till 1066, turerna och Visste du?-korten fungerar) men gränssnittet förklarar inte vad sajten är, gömmer krig och Sök, och lagerval/legender stör kartan på 400 px. Personbetyg (förstå/lust/förtroende/komma tillbaka): 11-åring 2/4/4/3, 15-åring 3/2/3/2.
Pålitlighet: MEDEL (ett tryckantal fel: 28-29 tryck till första kriget, inte 17; en bugg, hårdkodad svensk aria-text, bekräftad i koden). Tunnast: Verkliga barn, tangentbord, pinch-zoom, liggande, Dela, Inställningar, Hjälp; genomtrycket 'Följ Libyen' sågs en gång.

**k6-nykomlingar-b Nykomlingar B (förälder och pensionär som agent-personor)** (AGENT SOM SPELAR MÄNNISKA). Globen och innehållet gav båda det de ville ha (svaret om mammutar och pyramider; Hastings med två källor och ärlig osäkerhet) men vägen dit var för lång: Sök gömd tre nivåer ned, textstorlek kan inte höjas på mobil, uppspelningen är snabb och fortsätter medan man läser, och vid 150 % zoom täcker knapparna innehållet.
Pålitlighet: MEDEL-HÖG (zoom 150 %-bilden och Stor text-gränsen på 900 px bekräftade; rombstorlek stämmer på mobil). Tunnast: Riktiga människor, OS-textstorlek, skärmläsare, fr/de/es, tid på riktigt nät.

**k7-nykomlingar-c Nykomlingar C (lärare åk 4-6 och skeptiker som agent-personor)** (AGENT SOM SPELAR MÄNNISKA). Läraren hittade till sist mycket bra material (lektionsläget Vikingatiden, krigsläget, elevlänken) men först efter ca 40-52 tryck; introts 'Följ en berättelse' ledde till en sökpanel, startglobens 'Händelser: av' gav en tom glob och 'För lärare' ligger tre tryck in utan årskursfilter. Skeptikern blev vunnen av hur källor och osäkerhet redovisas men ser att 'två källor' ofta är Wikipedia + Wikidata och att siffrorna i Om källorna inte går ihop. Läraren: förstå 3, lust 4, förtroende 4, komma tillbaka 4. Skeptikern: 4/3/4/4.
Pålitlighet: MEDEL-HÖG (siffrorna avlästa riktigt; slutsatsen 'motsäger sig själva' är för stark, grupper kan överlappa; 62 %-andelen bygger på annan nämnare). Tunnast: Tangentbord/skärmläsare, riktig iOS/Android-delning, Quiz, utskrift, Förintelsen-lektionerna, historisk riktighet (kontrollerades inte).

**k8-ux-tillganglighet UX och tillgänglighet** (mätt i webbläsare, DOM/ARIA, ingen skärmläsare). Grunden är bra: 0 namnlösa kontroller, fokusmarkering på alla 45 stopp, Escape stänger 19 av 19 ytor, ingen horisontell scroll vid 320 px eller 200 % zoom, turkortet fungerar stående och liggande, reducerad rörelse respekteras. De värsta felen är ytor som inte ryms eller fångar fokus (Hoppa till år, Källor/Hjälp, Skicka förslag), därefter komplexitet (tre tryck till Lager/Sök/Teman på mobil, fyra mekanismer för vad kartan visar).
Pålitlighet: HÖG med ett felaktigt fynd (k8-012: #y=abc blir startåret 1325 med besked i dag, inte 1 f.Kr. utan besked; k8-004 stämmer bara med markörlagret på). Tunnast: Riktig skärmläsare (NVDA, VoiceOver, TalkBack), riktig pekskärm, Safari och Firefox, språken en/de/es/fr på ytorna.

**k9-formgivaren Formgivaren** (tre körbara skisser, ingen användartest). Tre riktningar för ett enhetligt formspråk med skisser. Nuläget saknar regel (16 ramar, 30 storlekar, 32 radier, 56 skuggor, 41 knappselektorer). Rekommenderat A (behåll mörkt och mässing, en komponent per roll; minst risk, mest borttagning av kod); B (ljust atlasblad) om skolsal/projektor ska väga tyngst; C (ett typsnitt, nästan inga linjer) har uppmätta problem för es/fr och kontrastgränser.
Pålitlighet: HÖG (mätningar exakta: 6 725 rader, mono 240 av 503, ΔE 15,6/8,9; skisserna ger 0 knappar under 44 px). Tunnast: Hur riktningarna ser ut med riktiga lager, teman, turer och lektioner; riktiga användare; de/es/fr i sidhuvudet. Före-sidan är en efterbildning.

**k10-slaktaren Slaktaren (vad kan tas bort)** (räknat ur kod, data och bygge; ingen webbläsare). Hälften går att ta bort utan att källor, 400 px, tangentbord eller läsbar text offras: 178 av 302 JS-filer (33 147 av 60 850 rader, 54,5 %), 2 114 av 5 107 filer i bygget, 227 av 510 MB (44 %), 44 % av gränssnittsnycklarna, starten från 33 till 9 kontroller på mobil. Det som tar mest är det besökaren aldrig ser (24 205 rader som levereras men inte hämtas). Värst kostnad: lärare och elever, version 8 Jordens historia, tre språk, och att färre turer gör urvalet mer europeiskt. Golvfelen måste rättas oavsett koncept.
Pålitlighet: HÖG på räkning, förslagen är omdömen (302/60 850/4,62 MB exakt; 77,9 MB, inte 78,6; 173 nåbara kunde inte återskapas exakt, statisk graf ger 168; 82/102 kontroller gäller en smalare definition än k2:s 124/129). Tunnast: Efter-läget är inte byggt eller mätt; ingen webbläsare; användningsdata saknas; 14,47 MB mot 10,76 MB oförklarat.

**k11-informationsarkitekten Informationsarkitekten** (räknat ur data och fas 0-bilder; kortsortering i huvudet). Hittar man det man söker? Idag mest av en slump: sex sätt att välja vad man ser (111 val, 169 ingångar) och menyn är ordnad efter funktion (Visa, Om, Dela), inte efter mål. Bara gruppen Karta känns igen av alla tre besökartyper. Huvudfrågan besvaras ja som val, nej som enda axel, med tre villkor (se avsnitt 8).
Pålitlighet: HÖG (3 av 3 exakta: 111 val, 20,8 % täckning, 69 av 106 kort). Tunnast: Alla förstaval och djup är gissade/räknade på träd, inget användartest, ingen webbläsare, ingen skiss av 8 temaformer.

**k12-redaktoren Redaktören (textmängd)** (räknat ur data/ui och data/handelser). Textmängden är inte svår men dubblerad och spridd: LIX 30 i gränssnittet och 42 i händelser, startskärmen har ca 35 ord, Visste du?-korten 29. Bristen är upprepning och död vikt: 19 % av UI-texten (2 629 av 13 785 ord) är provlägen som är av i produktion, statusen förklaras upp till fyra gånger i en faktaruta, bruksanvisningen står i 21 lektioner, 61 % av händelsetexten ligger i mening 2-3.
Pålitlighet: HÖG (4 av 4 exakta; tre hänvisade bevisfiler saknas: m5, m17, css-rorelse). Tunnast: Översättningarna är inte lästa; efter-siffrorna är antaganden; ingen användningsdata; vilka av 53 'döda' nycklar som byggs dynamiskt.

**k13-benchmarkaren Benchmarkaren (jämförelse med andra tjänster)** (beskrivande sidor och recensioner; ingen konkurrent kördes). Det vi har som ingen jämförd tjänst har är samtidighet över platser och en källpolicy som gör att alla visade uppgifter har källa. Det är gömt bakom för många ingångar, ett Visste du?-kort som stoppar uppspelningen och funktioner som konkurrerar med större projekt (quiz mot Seterra, gränser mot Chronas/OHM).
Pålitlighet: LÅG-MEDEL (ingen konkurrent körd, Chronas/GeaCron/Timelapse gav tomma skal; 4 av 10 fynd gissade; 'ingen jämförd tjänst gör det' är ett negativt allmänpåstående utan stöd; '37 procent av globen' gick inte att spåra; Seterra-uppgiften stämde). Tunnast: Nästan allt bygger på beskrivningar. Använd inte som underlag för 'unikt' utan ny körning.

**k14-larare Läraren** (läst i kod och data; ingen webbläsare). Lektionerna fungerar tekniskt och är genomtänkta för åk 4-6 (LIX 28-40, svar på 24 av 25 frågor) men lärarens material är bundet till papper, rörigt kring tre projektorvägar, och de två F-3-lektionerna och Förintelsen/Kolonierna (45 min, 20/19 steg) stämmer inte med sina egna märkningar. Inget blockerar klassrummet.
Pålitlighet: HÖG (4 av 4 exakta: 21 lektioner, 101 frågor, 32 med facit, 11 av 12 uppdrag). Tunnast: Riktig utskrift, duken/QR i körning, elevlänkens laddtid i skolnät, riktiga lärare, en hel lektion genomspelad.

**k15-sprakgranskaren Språkgranskaren (alla språk, stickprov)** (AI-läsare, 150 stickprov). Texterna är i stort sett läsbara; stickproven fann få fel (2 fel och 20 tveksamma av 150). Det stora problemet är att fyra översatta språk, 2 231 gränssnittstexter och ca 76 400 textobjekt per språk i data/, hålls vid liv av AI utan mänsklig granskning, och att översättningarna är 17-21 % längre än svenskan så att texter klipps. Värst konkret: ord som betyder tre saker (Stat/Delstat/Status), blandat tilltal, för svåra ord i F-3-texter.
Pålitlighet: MEDEL-HÖG (kärnfynden stämmer; nämnaren 321 är fel: 83 citat, alltså 33 saknade en-översättningar = 40 %, inte ~10 %; sv ” i 30 texter, inte 89). Tunnast: Pixelbredd, uppläsning, händelsetexter i data/ (104 253 textobjekt, bara en del lästa), spanska och franska lärartexter.

**k16-de Tyska** (AI-läsare). Tyskan är i stort sett korrekt, naturlig och konsekvent i Sie-tilltalet; 0 oöversatta, rätt typografi, känsliga ämnen hanteras med omsorg. Tre brister: 'Folgen verlassen' (läses som konsekvenser), 'Bundesstaat' för Bayern/Wien/Kanton Genf, och årtalsrutan avvisar 'v. Chr.'. Därefter blandat tilltal, översatta svenska bilder på förstasidan, fyra ord för faktarutan, Tour/Reise.
Pålitlighet: HÖG (3 av 3 reproducerade, inklusive årtalsrutan i egen körning). Tunnast: Ingen människa från DE/AT/CH har läst; ca 76 000 textobjekt i data/ ej genomlästa; dataskyddsbedömning är en flagga, inte ett utlåtande.

**k16-en Engelska** (AI-läsare). Engelskan är genomgående brittisk, komplett och mestadels naturlig men har sex strukturella fel: stale 'More'-hänvisningar, kvarlevande 'Focus'/'Leave Follow', tre namn på jakten, 'Meanwhile' som namn, 'Common Era (BC)' och oförklarade svenska årskurser/rättsbegrepp. Inga blockerare.
Pålitlighet: HÖG (3 av 3; rotorsaken till 'More' ligger i den svenska källsträngen). Tunnast: Ingen textfit i 400 px; händelsetexter bara 5 stickprov; schemat i tackning avviker (bara en stränglista).

**k16-es Spanska** (AI-läsare). Spanskan är begriplig, rätt tilltal (usted) i det mesta och rätt typografi; inga sakfel, inga svenska rester, inga oöversatta nycklar. Tre brister: 'Estado' för stat, delstat, status och granskningsstatus på samma skärm; tilltal fel eller blandat på fyra ställen; Spanien-spanska (inkl. 'coge' i lärartexten) som blir främmande eller anstötligt i Latinamerika. Kvarvarande 'Enfoque' och hänvisning till en meny 'Más' som inte finns. 'reviewed' trots att ingen modersmålsläsare läst.
Pålitlighet: MEDEL-HÖG (textfynden bekräftade; omdömen om regionala ord kan revisorn inte avgöra). Tunnast: Ingen latinamerikansk läsare; es i data/ bara tre rader och temaintro.

**k16-fr Franska** (AI-läsare). Franskan är korrekt och läsbar nästan överallt: inga fel i hårda mellanrum, inga saknade nycklar, inga grammatikfel i de 40 slumpurvalen och de 60 första nycklarna. Värst: ordval som krockar (carte = karta och kort, Faits = Händelser och Fakta, visite/voyage, anecdote/fait insolite, État = Stat/Delstat), tilltal som sticker ut i två turer och elevbladet, rester av 'Focus'. De 15 fynden går att rätta på en eftermiddag, men svenskan måste ändras först där svenskan har skälet.
Pålitlighet: HÖG (4 av 4 textfynd stämmer; språkomdömen om idiom och tu/vous ej verifierade). Tunnast: Ingen fransk läsare; känsliga turer (kolonier, Förintelsen, Vichy, Algeriet) skummades bara på titlar; 76 437 textobjekt ej lästa.

## B. Ett utslag per ämne

Nio ämnen. Kritikerna är hänförda så här: grafik = k1 (k9 mätningar), interaktion = k2 och k8, rörelse = k3, formspråk = k4 och k9, språk = k15 och k16 (fyra språk), texter = k12 (k14, k15 som stöd), nykomlingarna = k5, k6, k7 (k14 för lärarvinkeln), informationsarkitekturen = k11 (k13, k10 som stöd). Urvalet kommer ur Urvalets utslag och är det enda ämnet med A/B/C.

### Grafik
Kritiker: k1 (k9 ger mätningar).

**Utslag.** Tekniskt ren men spretig: ingen regel för vad som är kort, knapp eller bild. Tyngdpunkten är att det finns för många sätt att göra samma sak, inte att något är fult.

- **Uppmätt:** Mono 673/1 082 textnoder på mobil (62 %) och 794/1 390 på dator (57 %); 67 % av texten är 12 px på mobil, 73 % under 14 px; 14 renderade storlekar på mobil, 19 på dator; 75 font-size-deklarationer, 32 hörnradier, 56 skuggor, 24 keyframes, 127 färgvariabler i en CSS-fil på 578 930 B; kategorifärgernas närmaste ΔE76 15,6 (vetenskap/klimat), 8,9 vid deuteranopi (Machado). Kontrast mot natt 5,1-13,4, mot pergament 1,06-2,78, mot land 1,02-1,81. Inga verkliga WCAG-brott i den mätbara delen (0 av 430 mobil, 609 dator, 319 projektor).
- **Sett:** Faktarutan har 16 skinn och i åtta provade år syns pergament, svart med guldram, marinblått och en randig luftpostram (451 f.Kr.); pergamentkort och mörka kort blandas i samma flöde; AI-bilden (Lindisfarne) har annan mättnad och detaljnivå än övriga foton; slagfältsanimationerna liknar miniatyrkrigsspel; Börja här-bubblan, klusterringarna och kategorifärgerna som 'spelmarker'.
- **Gissat eller inte prövat:** Ingenting i k1 är märkt gissat. Det som inte kunde bedömas: text på halvtransparent bakgrund (60 % av noderna), riktig färgåtergivning på telefon/projektor, rörelse.
- **Bra enligt kritikerna:** Enhetlig UI-ikonsprite, tre typsnittsfamiljer, inga verkliga kontrastbrott i mätbar del. Projektorn: 15 px brödtext vid 1920x1080, globen 17 % av skärmen (k1-021, uppmätt).
- **Värsta fynden:** k1-grafik-001, k1-grafik-002, k1-grafik-003, k1-grafik-004, k1-grafik-006

### Interaktion (inklusive tillgänglighet)
Kritiker: k2, k8.

**Utslag.** Det man ser fungerar och grunden är bra, men ytorna är för djupa, för dubblerade och olika varandra, och några fel hindrar: Tillbaka lämnar sidan, tre dialoger släpper ut tangentbordsfokus, Hoppa till år går ut ur skärmen liggande och vid 200 % zoom. Åtta sätt att ändra tiden och nio vägar att välja vad globen visar.

- **Uppmätt:** 16 av 16 provade menyval ändrar inte history.length utom Kom igång och Jämför (revisorn bekräftade i egen körning). Fokus utanför dialogen: Källor 23 Tab-tryck, Hjälp 32, Lager 31 (1280x800, k2) och 8/20/15/15 av 30 (400x800, k8); Inställningar och Förslag fångar rätt. Hoppa till år 431 px hög, nederkant 594 mot 390 (844x390) och 516 mot 400 (200 % zoom). 24 av 33 synliga kontroller på mobil gäller tid (73 %). Sex 'Källor'-ingångar. Escape stänger 19 av 19 ytor, 0 namnlösa kontroller, fokusmarkering på 45 stopp, ingen sidoscroll vid 320 px eller 200 %.
- **Sett:** Tre olika regler för tyst hopp i tiden (Sök, Kom igång, Teman); Samtidigt och Händelser är en halv koppling; stäng-knappen i Turer aktiverade 'Följ Libyen' (k5-008, en gång, orsak GISSAD).
- **Gissat eller inte prövat:** Riktiga gester på iOS/Android, skärmläsarupplevelse, liggande/pekskärm, lärarverktyg, formuläret skickat: ej provat. Pekytor på riktig telefon: ej provat.
- **Bra enligt kritikerna:** k8: grunden bra (se uppmätt). Tur och sök fungerar bra med Tillbaka (k2-001).
- **Värsta fynden:** k2-interaktion-001, k2-interaktion-002, k8-ux-tillganglighet-001, k2-interaktion-003, k2-interaktion-006

### Rörelse
Kritiker: k3 (k1, k4 om leksaksintryck).

**Utslag.** Sidans egna rörelser är i stort sett rätt. Det som är fel är mest sådant som inte visas för besökare i produktion (126 animationer finns bara med ?prova=animationer), plus en puls som håller globen vaken.

- **Uppmätt:** 126 animationer, 3 601 s (60 min), median 25,5 s, 78 över 20 s, 42 över 30 s, 24 på 40 s eller mer, längst 61,5 s (revisorn: exakt). 731 KiB moments.json hämtas vid start, 99 % animationsbildtexter. Vald händelse + öppet kort: globen ritar 11,9 bilder/s i 6 s utan att man rör något, 99 % huvudtråd; Lugn rörelse: 0. Slagen (24): median 4,2 bilder/s, lägsta 3,3 (Poltava), glapp över 1 s i alla 24 (programvaru-GL). Flygningar 1,1 s, årsbyte inom 19 ms.
- **Sett:** Textpanelen täcker rörelsen över halva mobilskärmen på Halley, Leoniderna och Tunguska (men bara i dev). Tidsresenärens studsar, stämplar och skakningar läses som lek. Texten för Lugn rörelse lovar något som inte finns (globen snurrar aldrig av sig själv).
- **Gissat eller inte prövat:** Bildfrekvens och jämnhet på riktig telefon eller GPU kan INTE sägas: all bildfrekvensmätning är gjord i programvaru-GL på en delad maskin (lastsnitt 0,5-5,9). Ljud ej bedömt.
- **Bra enligt kritikerna:** Flygningar tål avbrott, vila kostar noll, Lugn rörelse hoppar.
- **Värsta fynden:** k3-rorelse-007, k3-rorelse-004, k3-rorelse-005, k3-rorelse-006, k3-rorelse-002

### Formspråk
Kritiker: k4, k9 (k1 delvis).

**Utslag.** Huvudgränssnittet är sammanhängande; det som får appen att se ut som flera produkter är faktarutans 16 skinn, tre till fyra bildspråk, 3D-figurerna (syns inte i produktion), fem knappformer och nio stäng-varianter, och tre sidoprodukter (jordens läge, spel.html, affisch-a.html). k9: spretigheten kan lösas genom att ta bort, inte lägga till (riktning A).

- **Uppmätt:** 16 frame-klasser (revisorn räknade 16); 1 576 historiska bilder och 33 AI-bilder (exakt, revisorn); 482 3D-former, 3 377 färger, hörnantal 12-196 287; 36 px-storlekar mot en skala på fem (k9 räknar 30, annan avgränsning); 32 radier, 56 skuggor; mono 240 av 503 var(--f-*)-användningar (exakt); färgliteraler i figurkoden 4 162 (revisorn) mot 4 276 (k4).
- **Sett:** Fyra till fem kartstilar, fyra formspråk på kartans markörer, jordens läge ser ut som en annan app, länkar i Kom igång i webbläsarens standardblå (#9e9eff). Tre riktningar i skiss (k9): A rensat observatorium, B ljust atlasblad, C ett typsnitt utan linjer.
- **Gissat eller inte prövat:** Hur riktningarna ser ut med riktigt innehåll (lager, teman, turer, lektioner) och för användare: ej provat. B kräver omritad karta, C har uppmätta problem för es/fr (k9).
- **Bra enligt kritikerna:** Ytor i 19 datorvyer använder bara tre radier och fem skuggor (k4, uppmätt).
- **Värsta fynden:** k4-formsprak-001, k9-formgivaren-001, k4-formsprak-002, k4-formsprak-003, k4-formsprak-005

### Språk
Kritiker: k15, k16-de, k16-en, k16-es, k16-fr.

**Utslag.** Texterna är läsbara och hänger ihop (få fel i stickproven), men fyra översatta språk hålls vid liv av AI utan mänsklig granskning, och samma fyra fel upprepas oberoende i alla språk: ordet Fokus/Följ, Stat/Delstat/Status, hänvisningar till en meny 'Mer' som inte finns, blandat tilltal. Flera rötter ligger i svenskan, inte i översättningen.

- **Uppmätt:** 2 231 nycklar i en/de/es/fr (sv 2 151 + 80 cat.*); sprak.json: en unreviewed, de/es/fr reviewed av 'Codex (DasKrokodil)' (exakt, revisorn). Översättningar 17-21 % längre än svenskan (korta etiketter median 1,04 en, 1,17 de, 1,18 es, 1,21 fr; teckenantal, inte pixlar). 33 av 83 citat saknar en-översättning (40 %). Årtalsrutan avvisar '44 v. Chr.', '800 n. Chr.' men tar '1066' (egen körning, revisorn). 8 franska nycklar med rak apostrof, 2 med raka citattecken; 531 med krullig.
- **Sett:** 'Folgen verlassen', 'Quitter Suivre', 'Salir de Seguir', 'Leave Follow'; 'Bundesstaat' för Bayern, Wien, Kanton Genf; 'coge una cinta métrica' (vulgärt i delar av Latinamerika, ej kontrollerat av revisorn); 'Il te reste 1 pièces'; engelska hänvisningar till 'More › Settings'.
- **Gissat eller inte prövat:** Idiom, stelhet, tu/vous och regionala ord är bedömda av AI-läsare och kunde revisorn inte kontrollera. Dataskydd/Impressum för DE/AT/CH är en flagga, inte ett utlåtande. De ca 76 400 textobjekten per språk i data/ är i stort sett OLÄSTA (händelser, turer, riken).
- **Bra enligt kritikerna:** k16-de: Sie konsekvent, 0 oöversatta, rätt typografi; k16-fr: inga fel i hårda mellanrum; k16-es: rätt tilltal i det mesta, ¿ ¡ « ».
- **Värsta fynden:** k15-001, k15-006, k16-de-001, k16-de-002, k16-es-002

### Texter (mängd, upprepning, svårighet)
Kritiker: k12, k14 (lärartexter), k15 (längd).

**Utslag.** Mängden är inte svår att läsa men dubblerad och spridd. Problemet är antal och upprepning, inte ordens svårighet.

- **Uppmätt:** Händelsesammanfattningar 190 037 ord, snitt 43,5, median 43; 61 % ligger i mening 2-3; 85 % upprepar startåret som redan står i rubrikraden (exakt, revisorn). Anteckningar 2 038 st, 81 548 ord, 285 över 60 ord, störst 205. Tursteg 312, 17 154 ord, median 49, 108 över 60. UI: 13 360-13 785 ord varav 2 629 (19,7 %) i provlägen som är av i produktion. Statusen förklaras upp till 4 gånger; stödtext 62 ord mot händelsens 43,5. Alla 21 lärartexter pekar på Presentationsläge, 0 nämner duken (exakt).
- **Sett:** Hjälpen och teckenförklaringen beskriver samma symboler två gånger; samma myter berättas på tre ställen; 13 av 22 temaintron börjar med samma förbehåll.
- **Gissat eller inte prövat:** Efter-siffrorna (händelsekort 190 037 till 73 700 ord med första meningen först, UI 13 785 till ca 9 100, anteckningar ca 59 500, tursteg ca 11 600, riksanteckningar ca 29 200) är ANTAGANDEN på uppmätta grundtal; om första meningen räcker som kortversion för alla 4 366 händelser är provat på sex. Ingen användningsdata.
- **Bra enligt kritikerna:** LIX 30 (UI) och 42 (händelser); startskärmen ca 35 ord; Visste du?-korten 29 ord; elevtexterna för 4-6 har svar på 24 av 25 frågor.
- **Värsta fynden:** k12-redaktoren-001, k12-redaktoren-002, k12-redaktoren-003, k12-redaktoren-004, k14-larare-002

### Nykomlingarna (och läraren)
Kritiker: k5, k6, k7, k14.

**Utslag.** Alla tre agent-nybörjarpar gillade innehållet (Hastings med två källor och ärlig osäkerhet, sökträff som hoppar rakt dit, turer och Visste du?-kort) men gränssnittet säger aldrig vad sajten är, gömmer Sök och krig, och startar med en tom glob. De är agenter som spelar människor, inte användartest; betygen är rollspel.

- **Uppmätt:** Hastings: 8 tryck för 11-åringen via Meny > Visa > Sök (loggen), 17 tryck för förälder via Hjälp och Turer, 11 gester för att dra i globen. Första kriget: 28-29 tryck (revisorns rättning av k5:s '17'). Läraren ca 40-52 tryck (k7 anger båda). Textstorlek: 12 px markörsiffror/tidslinje, 14 px knappar, 16 px brödtext; Stor text bara från 900 px. Romber 18x16 px på mobil (12 st), 13x13 på dator (97 st). Zoom 150 % (267 px): -100/+100 klipps, Turer/Meny täcker stängknappen.
- **Sett:** 'Händelser av' läses som status, 15-åringen: 'inget händer, är det trasigt?'; introts 'Följ en berättelse' öppnar en sökpanel; Om projektet börjar med licens och urval, inte 'dra i tiden och se vad som hände samtidigt'; Dela-knappen ger ingen synlig respons utan urklippsbehörighet; sökrutan behåller gammal text och ger '0 resultat'.
- **Gissat eller inte prövat:** Betyg 1-5 (förstå/lust/förtroende/komma tillbaka) är rollspelsbedömningar. Verklig mänsklig tid, riktiga barns beteende, tangentbord och skärmläsare provades inte.
- **Bra enligt kritikerna:** Innehållet och källredovisningen fick förtroende 4 av 5 hos fem av sex personor (15-åringen 3); lektionerna beskrivs som 'gulddetaljen men göms' (k7).
- **Värsta fynden:** k5-nykomlingar-a-003, k6-nykomlingar-b-001, k6-nykomlingar-b-002, k7-nykomlingar-c-005, k14-larare-002

### Informationsarkitekturen
Kritiker: k11, k13 (låg pålitlighet), k10 (för förslaget).

**Utslag.** Idag hittar man mest av en slump. Sex mekanismer för vad man ska se, menyn sorterad efter funktion, tio namn på Källor, interna ord (Lager, Förval, Följ). Ett tema i taget kan ersätta fyra av de sex sätten att välja, om temana byggs om, hemvyn Samtidigt behålls och tid/plats förblir egna axlar (avsnitt 8).

- **Uppmätt:** 22 lagerrader (23 med Behåll mina lager), 8 förval, 22 teman, 33 turer = 85 poster i fyra menyer; sex mekanismer, 111 val, 169 ingångar (111 exakt, 169 är k11:s tolkning, ej omräknad); teman täcker 906 av 4 366 händelser (20,8 %: krig 10,1 %, hälsa 6,7 %, katastrofer 6,8 %, sport 4,9 %, barn 0 %); 69 av 106 Visste du?-kort korsar minst två teman; 20 av 22 teman har 0 källposter i fältet sources; Meny har 19 poster i 5 grupper; medeldjup för åtta uppgifter 3,88 tryck idag (räknat på träd 2,5 efter).
- **Sett:** Sök hamnar bredvid en lupp som inte finns i toppraden; 'Resa' betyder sju saker; sex namn för färgade ytor (Rike, Stat, Stater och områden, Försvunna länder, Länder och landskap, Områden); tolv lägen med tolv utgångsetiketter och inget hem.
- **Gissat eller inte prövat:** Kortsorteringen och alla förstaval (22 celler) är gjorda i huvudet av en läsare. Efter-trycken är räknade på ett träd, inte mätta. 8 temaformer är inte skissade. k13: konkurrenternas gränssnitt kommer från beskrivande sidor.
- **Bra enligt kritikerna:** Tid och plats är redan egna axlar; Källor och Om dina uppgifter bevaras som 'heliga' (k10, k11).
- **Värsta fynden:** k11-informationsarkitekten-001, k11-informationsarkitekten-002, k11-informationsarkitekten-003, k10-slaktaren-003, k2-interaktion-006

### Urvalet (A, B eller C per ämne)

**A** = allt visas som i dag, **B** = det viktigaste först och resten bakom 'visa mer', **C** = bara det viktigaste kvar. Regeln (Urvalets utslag): B eller C kräver att alla fyra villkor är uppfyllda (V1 uppmätt trängsel, V2 måttstocken bär ämnet, V3 balans mellan världsdelar, V4 granskad lista); faller ett, blir det A. A i 20 av 21 ämnen (alla 15 kategorier, riken, lager, bildlager, Visste du?, textmängd), B bara för turer (handplockad startrad, ingen tur raderas), C i inget. Krig: A. Ingen kärna införs; kärnlistorna är mekaniska och ogranskade, och trängselmotivet vederläggs av mätning (högst 81 markörer vid ett exakt år, aldrig över 21 per kategori).

| Ämne | Utslag | På globen (av i data) | Vad försvinner |
|---|:---:|---|---|
| Krig och konflikter | **A** | 336 (661) | inget |
| Civilisationer och riken | **A** | 845 (908) | inget |
| Kultur och arkitektur | **A** | 720 (772) | inget |
| Vetenskap och uppfinningar | **A** | 319 (333) | inget |
| Ekonomi och handel | **A** | 304 (304) | inget |
| Religion | **A** | 289 (298) | inget |
| Människans ursprung | **A** | 167 (167) | inget |
| Natur och djur | **A** | 164 (165) | inget |
| Hälsa och epidemier | **A** | 150 (150) | inget |
| Katastrofer | **A** | 148 (148) | inget |
| Upptäcktsresor | **A** | 124 (131) | inget |
| Sport | **A** | 122 (122) | inget |
| Rymden | **A** | 111 (112) | inget |
| Klimat | **A** | 80 (80) | inget |
| Barn och familjeliv | **A** | 14 (14) | inget |
| Riken (data/empires) | **A** | 742 (742) | inget |
| Kartlager (22) | **A** | 22 (22) | inget |
| Bildlager (12, 619 skivor, 167 MB) | **A** | 12 (12) | inget |
| Turer (33 i index, 38 turfiler, 21 med lektionsplan, 312 steg) | **B** | 38 (38) | inget (ingen tur raderas; 0 av 38 turfiler) |
| Visste du?-kort (106) | **A** | 106 (106) | inget |
| Textmängd (sammanfattningar, källnoter, berättelser) | **A** | 189990 (189990) | inget |

- **A i 20 av 21 ämnen, B i ett (turer), C i inget.** Det är ett utslag om att bevisbördan för att minska inte är uppfylld, inte ett bevis för att inget är för mycket (BERÄKNAT/MODELLERAT: vid ett exakt år syns i median 49 markörer, högst 81 (år 1350); sajtens egen gräns är cirka 250; reproducerar webbläsarens 68 vid 1066 och 79 mot 80 vid 1325).
- **Turer är B** bara för att listan är uppmätt för lång (2 052 px mot 686 synliga) och startraden (ca 9-12) väljs för hand av historiker; ingen tur raderas.
- Måttstocken ger 0 poäng åt 2 369 av 3 893 markörer; ingen kärnlista är granskad av historiker, geograf eller förhistoriker. Siffrorna i urvalet omräknades av revisorn (16 av 16 stämmer, två med en förklarad skillnad på 1).
- Där kritikerna och urvalet krockar: k10 vill dölja 9 av 12 bildlager, 16 av 33 turer och 1 037 händelsebilder; k12 vill visa bara första meningen i händelsetexten. Urvalets utslag är A för bildlager och textmängd och B med handplockad rad för turer.

## C. De 25 värsta fynden, rangordnade

**Rangordning (öppen regel, inget annat har vägts in).** De 301 fynden slogs ihop till 36 orsaker (174 av fynden ingår i en sådan orsak som kärna eller stöd; resten är enskilda fynd som rankas lägre). Nivå 1 är det som hindrar eller får besökaren att tappa sitt läge; inom nivån efter hur många besökare som träffar det först. Nivå 2 är det som gör att besökaren inte hittar eller förstår det som finns; nivå 3 är det som spretar, kostar eller sänker kvaliteten. Inom nivå 2 och 3: poäng = summan över oberoende kritiker av (6 minus kritikerns bästa allvar i orsaken), stöd räknat halvt. Fynd med samma orsak är sammanslagna och alla bevis behålls. Revisorns utfall står vid varje punkt.

Nivå 1 = plats 1-4, nivå 2 = plats 5-17, nivå 3 = plats 18-25.

### 1. Tillbaka-knappen lämnar sidan när en ruta, meny eller Platt vy är öppen
Nivå 1 | 1 kritiker (k2) | bästa allvar 1 | fynd: k2-interaktion-001

Paneler, menyer, dialoger och kartlägen skapar inga poster i webbläsarens historik. På en telefon är Tillbaka det man trycker för att stänga ett ark, så besökaren kastas ut ur globen och tappar läget.

- **UPPMÄTT:** 16 provade menyval lämnade history.length oförändrad (2) utom Kom igång och Jämför (k2-001); med Hjälp öppen efter ett besök på robots.txt gav Tillbaka robots.txt, alltså lämnade sidan
- **UPPMÄTT:** Revisorn körde om: robots.txt -> index -> Meny -> Hjälp (history.length 3 -> 3) -> goBack lämnar till robots.txt
- **SETT:** Tur och sök fungerar bra (Tillbaka stegar tur-stegen), så mönstret finns men gäller bara tid och fokus
- **Revisorn:** Bekräftad i egen körning (k2 pålitlighet HÖG).
- **Osäkert:** Riktig telefon och iOS-svep ej provade (emulerad webbläsare).
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k2-interaktion-bakat-lamnar-sidan.txt; (arbetsmapp, ej incheckad) bevis/k2-interaktion-menyval-bakat-esc-dubbel.jsonl; (arbetsmapp, ej incheckad) bevis/k2-interaktion-tur-bakat.txt

### 2. Ytor ryms inte på låg eller zoomad skärm: Hoppa till år, Skicka förslag, 150 % zoom
Nivå 1 | 2 kritiker (k8, k6) | bästa allvar 1 | fynd: k8-ux-tillganglighet-001, k8-ux-tillganglighet-003, k8-ux-tillganglighet-015, k6-nykomlingar-b-002

Rutan Hoppa till år är 431 px hög och går ut under skärmen utan rullning; tidsintervallknapparna finns bara där. Skicka förslag blir en 77 px remsa. Vid 150 % zoom täcker Turer/Meny händelsekortets stängknapp. Samma sak som fas 1 F-02 och F-18, nu återskapad och utvidgad till 200 % zoom på dator.

- **UPPMÄTT:** Hoppa till år: y=163, höjd 431, nederkant 594 mot skärmens 390 (844x390); 200 % zoom (640x400): nederkant 516 mot 400, tre intervallknappar utanför, ingen rullning (k8-001; revisorn: exakt)
- **SETT:** Skicka förslag 77 px hög liggande, formuläret ligger under det synliga (k8-003, bild)
- **SETT:** Liggande: sidhuvud och tidsreglage ca 40 % av höjden, globen ca 220 px (k8-015)
- **UPPMÄTT:** 150 % zoom (267 CSS-px): -100/+100 klipps, Visste du?-kortet nästan dolt, Turer/Meny täcker stängknappen vid 267 px (k6-002; revisorn: bild bekräftad)
- **Revisorn:** k8-001 exakt, k6-002 bekräftad.
- **Osäkert:** Ryms på 320x568 och 400x800; felet gäller liggande telefon och 150-200 % zoom, inte standardmobilen.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k8-hoppa-zoom200.png; (arbetsmapp, ej incheckad) bevis/k8-hoppa-till-ar-liggande-sv.png; (arbetsmapp, ej incheckad) skript-k8-ux-tillganglighet/ut-smal.json

### 3. Dialogerna Källor, Hjälp och Lager fångar inte tangentbordsfokus
Nivå 1 | 2 kritiker (k2, k8) | bästa allvar 2 | fynd: k2-interaktion-002, k8-ux-tillganglighet-002, k8-ux-tillganglighet-009

Tab tar fokus bakom dialogen där det blir osynligt. Samma slags ruta beter sig olika (Inställningar och Förslag fångar rätt). Gäller tangentbords- och skärmläsaranvändare. Samma som fas 1 F-16.

- **UPPMÄTT:** 1280x800: 32 av 45 Tab-tryck utanför Hjälp, 23 Källor, 31 Lager; Inställningar 0 (k2-002; revisorn: exakt)
- **UPPMÄTT:** 400x800, 30 Tab: Källor 8 utanför, Hjälp 20, Samtidigt 15, Lager 15, Teman 6, Sök 6; Om, Inställningar, För lärare m.fl. fångar rätt (k8-002); Källor har bara en Escape-lyssnare, aria-modal=true trots det (sources.js:143)
- **UPPMÄTT:** Escape i Teman efter Tab lämnar fokus på BODY (k8-009)
- **Revisorn:** k2-002 bekräftad; k8-002 ej stickprovad.
- **Osäkert:** Ingen skärmläsare lyssnade; bara DOM, ARIA och Tab.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k2-interaktion-fokus-fangas-inte.txt; (arbetsmapp, ej incheckad) bevis/k2-interaktion-kallor-fokus-bakom.txt; (arbetsmapp, ej incheckad) bevis/k2-interaktion-kallor-fokus-bakom.png

### 4. Gammal karta fryser sidan i 40-60 sekunder (Upptäcktsresor)
Nivå 1 | 3 kritiker (k10, k13, k1) | bästa allvar 2 | fynd: k10-slaktaren-006, k13-005, k1-grafik-009

Fas 1:s enda krasch (F-01): tung canvasritning i layers/area-style.js och layers/discovery.js blockerar huvudtråden när Gammal karta är på och man öppnar Kom igång. Tre fas 2-kritiker pekar på ytan som kostnad, men ingen körde om kraschen i fas 2.

- **UPPMÄTT:** Fas 1: 51 s och 60 s (dator), fas 1-syntesen återskapade 41,8 s; mobil över 4 s två gånger (F-01)
- **SETT:** k10-006: Gammal karta 574 rader + Jämför två tider 407 rader; borttagning sparar 1 066 rader, 2 menyposter, 23 nycklar och kraschfyndet
- **GISSAT:** k13-005: Gammal karta och Upptäcktsresor konkurrerar med projekt som har större gemenskap (bedömt ur beskrivande sidor)
- **Revisorn:** Ej omkörd av revisorn eller av k2/k8 ('ej körd igen'); k1 nämner hängningen men bedömde ytan från fas 0-bild.
- **Osäkert:** Gäller bara när Gammal karta är påslagen; kostnaden av att ta bort ytan är att man förlorar den gamla kartan med dimma (k10).
- **Bevisfiler:** (arbetsmapp fas 1, ej incheckad) fellista.md; (arbetsmapp fas 1, ej incheckad) bevis/t1-lager-forval-discovery-2000-400.png; (arbetsmapp, ej incheckad) bevis/k10-slaktaren-js-slakt.txt

### 5. Källor och granskningsstatus: tio namn på samma ingång, upprepad och svår att nå
Nivå 2 | 8 kritiker (k2, k5, k6, k7, k8, k11, k12, k13) | bästa allvar 1 | fynd: k2-interaktion-012, k11-007, k12-redaktoren-001, k5-nykomlingar-a-014, k6-nykomlingar-b-008, k7-nykomlingar-c-013, k8-ux-tillganglighet-007, k13-004

Källpolicyn kräver en källa 'inom ett tryck'; i dag är det 2 tryck från ett öppet kort, 3 från start och 7 tryck med skrivning från sökning till källlänk. Samma uppgift om granskning förklaras upp till fyra gånger i faktarutan medan själva källraden är hopfälld och kryptisk. Åtta kritiker hittade olika delar av detta.

- **UPPMÄTT:** Sex 'Källor'-ingångar med samma ord för olika saker; Hastings till källlänk: 7 tryck + skrivning (k2-012)
- **UPPMÄTT:** Tio namn och 32 etiketter för samma ingång (k11-007)
- **UPPMÄTT:** Status upp till 4 gånger; stödtexten ca 62 ord mot händelsens 43,5; 20 UI-strängar, 246 ord förklarar nivåerna (k12-001)
- **SETT:** Källraden för Hastings hopfälld och 'Källor'-länken leder till fel sak (k5-014); källan kräver rullning och två tryck och visar Q-nummer (k6-008); brödtexten står som fakta medan osäkerheten ligger hopfälld (k7-013); två olika 'Källor' i samma faktaruta (k8-007); källpolicyn syns inte som funktion (k13-004, G)
- **Revisorn:** k12-001 och k2-012 av samma kritikertyper pålitliga; k12 4 av 4 exakta.
- **Osäkert:** Persona-kritikerna är agenter; 'Källor är den heliga ingången' (k10/k11) gör att åtgärden är att slå ihop och förenkla, inte att ta bort.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k2-interaktion-hastings-efter-resultat.png; (arbetsmapp, ej incheckad) bevis/k2-interaktion-hastings-kallor.png; (arbetsmapp, ej incheckad) bevis/k2-interaktion-kallor-oppen.png

### 6. För många och olika sätt att välja vad globen visar
Nivå 2 | 8 kritiker (k10, k11, k2, k8, k13, k5, k6, k7) | bästa allvar 1 | fynd: k10-slaktaren-003, k11-001, k2-interaktion-006, k8-ux-tillganglighet-006, k13-001

Lager (22), förval (8), teman (22), turer (33) och kategorier (15) är fem olika vägar med olika beteende och olika plats i menyn (Turer en knapp överst, Teman/Lager/Sök tre tryck ned). Förval kan visa ingenting eller motsäga sig själva.

- **UPPMÄTT:** 85 poster i fyra menyer: 22 lagerrader (23 med Behåll mina lager), 8 förval, 22 teman, 33 turer (k10-003); 111 val och 169 ingångar, sex mekanismer (k11-001; revisorn: 111 exakt, 169 tolkning)
- **UPPMÄTT:** Nio vägar att få krig på kartan; Turer 1 tryck, Teman/Lager/Sök 3 tryck (k2-006)
- **UPPMÄTT:** 14 av 22 lager ingår i inget förval och ingen tur men ligger bakom sex tryck (k11-013)
- **SETT:** Fyra mekanismer styr vad kartan visar, och förvalen kan visa ingenting eller motsäga sig själva (k8-006); Lagerval tar tyst bort Visste du?-kortet och tidslinjens hexagoner (k5-005)
- **GISSAT:** Konkurrenterna har en eller två ingångar (k13-001; k13 märker det 'sett' men ingen konkurrent kördes, revisorn)
- **Revisorn:** k10-003 (22/33/8/12) och k11-001 (111) bekräftade.
- **Osäkert:** Huvudfrågan i avsnitt 8 bygger på detta.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k10-slaktaren-teman-turer-lager.txt; (arbetsmapp fas 0, ej incheckad) a5-teman-turer.json; arbetskopia av main 0aeb1e00/data/vyer.json

### 7. Följ/Fokus: ordet och lägets namn fungerar inte i något språk
Nivå 2 | 7 kritiker (k15, k16-de, k16-en, k16-es, k16-fr, k11, k6) | bästa allvar 2 | fynd: k15-006, k16-de-001, k16-en-002, k16-en-003, k16-es-001, k16-fr-002, k11-008

Det förbjudna ordet Fokus (beslut 2026-11-11) finns kvar i alla fem språk, och utgången 'Lämna Följ' blir en verbfras med ett läge som objekt. På tyska läses 'Folgen verlassen' som 'lämna konsekvenserna'. Sex språkkritiker och informationsarkitekten hittade det oberoende.

- **UPPMÄTT:** focus.exit: 'Lämna Följ' / 'Leave Follow' / 'Folgen verlassen' / 'Salir de Seguir' / 'Quitter Suivre'; lineage.followLabel/legend innehåller Fokus/Focus/Enfoque i alla språk (k15-006; revisorn: exakt citerat)
- **SETT:** Tyska: 'Folgen verlassen' på fyra ställen, 'im Fokus verfolgen' (k16-de-001)
- **UPPMÄTT:** en lineage.followLabel 'Follow {name} in Focus', lineage.legend 'can be followed in Focus' (k16-en-002; nyckelrader 1787 och 1790)
- **SETT:** 'Seguir {name} en Enfoque' (es), 'Focus' kvar i släktträdet och 'Quitter Suivre' (fr) (k16-es-001, k16-fr-002)
- **UPPMÄTT:** Sök består av elva flikar och heter Följ som läge (k11-005)
- **SETT:** 'Följ' är ett internt ord (k11-008); 'Förval ändrat', 'Lämna Följ' som jargong för en nybörjare (k6-009)
- **Revisorn:** k15-006, k16-de-001, en-002, es-001 bekräftade.
- **Osäkert:** Roten ligger i det svenska lägesnamnet 'Följ'; åtgärden är därför ett svenskt ordbeslut först.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt; (arbetsmapp, ej incheckad) bevis/k16-de-stickprov40.txt; (arbetsmapp, ej incheckad) bevis/k16-de-skanning.txt

### 8. Sök är gömd tre nivåer ned och har ingen knapp på startskärmen
Nivå 2 | 6 kritiker (k5, k6, k8, k11, k13, k2) | bästa allvar 1 | fynd: k5-nykomlingar-a-003, k6-nykomlingar-b-001, k8-ux-tillganglighet-005, k11-005, k13-002, k5-nykomlingar-a-002

Den som vill hitta något bestämt (Hastings, pyramiderna) måste via Meny > Visa > Sök. Hjälpen säger 'Sök' men ordet finns inte på skärmen. Själva sökningen är snabb och bra när man väl är där. Fas 0/1:s mönster, nu hittat av sex kritiker.

- **UPPMÄTT:** 11-åringen: 8 tryck (Kom igång, Nästa, Nästa, Utforska fritt, Meny, Visa, Sök, fältet) (k5-003; revisorn: loggen bekräftar)
- **SETT:** Föräldern öppnade Hjälp, hittade inte Sök och var framme efter 17 tryck via Turer; pensionären hittade Sök bara för att onboardingens 'Följ en berättelse' råkar öppna den (k6-001)
- **UPPMÄTT:** Mobil: Meny, grupp, post = tre tryck; dator två (k8-005); Sök består av elva flikar och heter Följ som läge (k11-005)
- **UPPMÄTT:** Första kriget: 28-29 tryck, ingen knapp heter 'Krig' (k5-002; revisorn rättade från 17)
- **GISSAT:** Konkurrenterna har sökruta eller reglage synligt (k13-002; k13 märker det 'sett' men ingen konkurrent kördes)
- **Revisorn:** k5-003 bekräftad (loggen), k5-002 tryckantal rättat.
- **Osäkert:** Persona-testen är agenter.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k5a-p1-06-meny.png; (arbetsmapp, ej incheckad) bevis/k5a-p1-07-visa.png; (arbetsmapp, ej incheckad) bevis/k5a-p1-08-sok.png

### 9. Globen börjar tom ('Händelser av') och Samtidigt/Händelser är två knappar för samma markörer
Nivå 2 | 6 kritiker (k5, k6, k7, k11, k2, k10) | bästa allvar 2 | fynd: k5-nykomlingar-a-004, k6-nykomlingar-b-005, k7-nykomlingar-c-007, k11-010, k2-interaktion-005, k10-slaktaren-018

Efter introt och efter hopp står 'Händelser av' och globen är tom; etiketten ser ut som en räknare, inte en knapp. Tryck på Samtidigt tänder markörerna men släcker dem inte igen.

- **SETT:** 15-åringen skrev 1066 och sa 'inget händer, är det trasigt?' (k5-004); 'År 1889: 0 händelser' hos läraren (k7-007); startskärmen svarar inte på 'vad vill jag veta?' (k6-005)
- **UPPMÄTT:** Sekvensmätt: Samtidigt öppnar listan och tänder Händelser (80 markörer); Samtidigt igen stänger listan, markörerna står kvar; Händelser medan Samtidigt är öppen släcker markörerna men listan står kvar (k2-005)
- **UPPMÄTT:** Händelser och Samtidigt betyder flera saker (18 etiketter) (k11-010)
- **SETT:** Två knappar och två lägen för ett och samma; 'Händelser' är 'av' vid start fast lagerregistret säger 'på' (k10-018)
- **Revisorn:** Ej stickprovad.
- **Osäkert:** Persona-kritikerna är agenter. Fas 1 F-29 (tom lista hänvisar till kategorier 'ovan') hör hit.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k5a-p1-05-fritt.png; (arbetsmapp, ej incheckad) bevis/k5a-p2-04-1066.png; (arbetsmapp, ej incheckad) bevis/k5a-p2-05-handelser.png

### 10. Uppspelningen stannar, har två Fortsätt, och fortsätter medan man läser
Nivå 2 | 6 kritiker (k2, k3, k5, k6, k7, k13) | bästa allvar 2 | fynd: k2-interaktion-008, k3-rorelse-009, k5-nykomlingar-a-009, k6-nykomlingar-b-004, k7-nykomlingar-c-011, k13-008

Fartvalet är 25 år/s men uppspelningen pausar vid varje Visste du?-kort i 6-13 s, banderollen stämmer inte alltid med kortet, och året ändras medan man läser en meny. k2 mäter den för långsam, k5/k6 för snabb; rapporterna beskriver samma sak: hög nominell fart, ryckig verklig.

- **UPPMÄTT:** 1325 till 1419 på 37 s = ca 2,5 år/s mot 25 angivna; pausar vid 1351, 1367, 1405, 1419 i 6-13 s; två knappar 'Fortsätt'; de sju pausvalen ligger fyra tryck ned i Inställningar (k2-008)
- **UPPMÄTT:** 26 år på 1 s (1066 till 1092); året tickade vidare 1202 > 1211 > 1214 medan föräldern läste Samtidigt, Meny och Sök (k6-004)
- **SETT:** Pausad vid ett nytt Visste du?-kort men det öppnade kortet är en vanlig händelse (k5-009); 35 händelser kräver ca 70 tryck (k7-011)
- **UPPMÄTT:** Uppspelningen stannar efter några år i startvyn (paus vid Visste du?) (k3-009)
- **GISSAT:** Gapminder låter spela och tona ut det som inte är valt (k13-008, sökresultat; k13 märker det 'sett')
- **Revisorn:** Ej stickprovad.
- **Osäkert:** Bildfrekvens ej bedömbar (programvaru-GL).
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k2-interaktion-uppspelning-paus.txt; (arbetsmapp, ej incheckad) bevis/k2-interaktion-uppspelning-effektiv-hastighet.txt; (arbetsmapp, ej incheckad) bevis/k2-interaktion-spela-paus.png

### 11. Stat, Delstat och Status är samma ord i flera språk
Nivå 2 | 5 kritiker (k15, k16-de, k16-en, k16-es, k16-fr) | bästa allvar 2 | fynd: k15-002, k16-de-002, k16-en-012, k16-es-002, k16-fr-008

Svenskan skiljer dem; engelska, spanska och franska gör det inte, och tyskan kallar Bayern, Wien och Kanton Genf för 'Bundesstaat'. En spansk läsare tror att filtret 'Estado' i Källor gäller stater.

- **UPPMÄTT:** es 'Estado' för stat, delstat, status och granskningsstatus på samma skärm; en 'State' för Stat och Delstat; fr 'État' för Stat och Delstat (k15-002, k16-es-002, k16-en-012, k16-fr-008)
- **SETT:** de place.type.state = 'Bundesstaat' för alla stater inklusive delstater och schweiziska kantoner (k16-de-002; revisorn: bekräftat)
- **UPPMÄTT:** Oenighet: k15 påstår att Status också krockar på franska, k16-fr visar att fr har 'Statut' för Status (slås upp i nycklarna)
- **Revisorn:** k16-de-002 bekräftad.
- **Osäkert:** Roten ligger i svenska skillnaden Stat/Delstat/Status, så fixen beror på ordvalet i svenskan.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt; (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json; arbetskopia av main 0aeb1e00/js/focus/place.js

### 12. Start: för många kontroller och åtta sätt att ändra tiden
Nivå 2 | 3 kritiker (k2, k10, k13) | bästa allvar 1 | fynd: k10-slaktaren-001, k2-interaktion-003, k13-007

Mobilen visar 33 kontroller vid start varav 24 gäller tid (73 %), mest tidslinjens Visste du?-romber. Tid ändras på minst åtta sätt.

- **UPPMÄTT:** 400x800: 33 kontroller (14 under 44 px); 12 tidskontroller + 12 romber = 24 av 33 (k2-003, k10-001; revisorn: 33/34 stämmer i båda)
- **UPPMÄTT:** 1280x800: 124-125 synliga varav 97 romber (k2, revisorn) mot 82 (57 romber) enligt k10:s snävare definition (bara ej skymda); k10:s -89 % bygger på den smalare definitionen
- **GISSAT:** Två skilda tidsdomäner och två reglage mot en enda skalbar tidsaxel hos Histography/OHM (k13-007)
- **Revisorn:** k10-001/k2-003 definitionskonflikt, båda stämmer med sin definition; mobil stämmer i båda.
- **Osäkert:** k10:s mål (9 kontroller) är ett räknat förslag, inte byggt.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k10-slaktaren-kontroller-start.txt; (arbetsmapp fas 0, ej incheckad) m1-mobil-start.json; (arbetsmapp fas 0, ej incheckad) m2-dator-start.json

### 13. Lärarmaterialet: bara på papper, pekar på en knapp som inte nås, gömt
Nivå 2 | 4 kritiker (k14, k7, k11, k10) | bästa allvar 2 | fynd: k14-larare-001, k14-larare-002, k14-larare-005, k7-nykomlingar-c-006

Lärarens instruktion visas ingenstans på skärmen; alla 21 lärartexter pekar på Presentationsläge som inte går att nå i lektionen och nämner aldrig duken; Förintelsen och Kolonierna är märkta 45 min men har 20 och 19 steg.

- **SETT:** lesson.teacher läses bara i print-sheet.js:225; allt skrivs ut i ett jobb; elevbladet saknar länk/QR (k14-001, kod)
- **UPPMÄTT:** 21 av 21 lesson.teacher.sv säger 'Presentationsläge', 0 nämner duken; teacher.js:93-95 returnerar under aktiv lektion (k14-002; revisorn: exakt)
- **UPPMÄTT:** Förintelsen 20 steg/45 min, Kolonierna 19 steg/45 min (k14-005; revisorn: exakt)
- **SETT:** Läraren hittade lektionerna efter ca 40-52 tryck; 'För lärare' tre tryck in utan årskursfilter (k7-006); lektioner och lärarverktyg som 'sopkorg' i Hjälp (k11-006)
- **Revisorn:** k14 4 av 4 exakta.
- **Osäkert:** Ingen riktig lärare eller utskrift; k10-008 vill ta bort lärarverktygen, k14/k11 vill ordna dem (konflikt).
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt; arbetskopia av main 0aeb1e00/js/ui/print-sheet.js:225; arbetskopia av main 0aeb1e00/js/ui/print-sheet.js:289

### 14. Texter hänvisar till knappar som inte finns (Mer, Inställningar, Sök)
Nivå 2 | 4 kritiker (k16-en, k16-es, k11, k6) | bästa allvar 1 | fynd: k16-en-001, k16-es-006, k11-016, k6-nykomlingar-b-001

play.pausesAt och teacher.shareText säger 'Mer › Inställningar' och 'Dela under Mer' i alla fem språk men menyn heter Meny. Rotorsaken ligger i den svenska källsträngen. Hjälpen säger 'Sök' men ingen sökknapp syns.

- **UPPMÄTT:** 10 strängar i fem språk (k11-016); 13 döda sök-texter ligger kvar i fem språk (45 översatta strängar som aldrig visas)
- **SETT:** en 'Change it under More › Settings', es 'Más › Ajustes' (k16-en-001, k16-es-006; revisorn: bekräftat, rotorsak sv)
- **SETT:** Hjälpen säger 'Sök' men ordet finns inte på skärmen (k6-001)
- **Revisorn:** Bekräftade.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt; (arbetsmapp, ej incheckad) bevis/k16-en-dump2.txt; (arbetsmapp, ej incheckad) bevis/k16-en-dump3.txt

### 15. Menyn: 19 poster i 5 grupper sorterade efter funktion, olika på mobil och dator
Nivå 2 | 3 kritiker (k10, k11, k2) | bästa allvar 1 | fynd: k10-slaktaren-004, k11-004, k2-interaktion-016, k11-011

Grupperna Karta, Visa, Hjälp, Om, Dela säger inte vad besökaren vill göra; Inställningar (med Lugn rörelse och Stor text) ligger under Om; mobil har dragspel, dator tre kolumner.

- **SETT:** Meny i index.html: 4+3+3+5+3 poster + Börja om = 19 i 5 grupper; 24 trycksaker med grupprubrikerna (k10-004 märker det 'sett' i koden; revisorn räknade om: 19 stämmer)
- **GISSAT:** Kortsortering i huvudet: bara gruppen Karta känns igen av alla tre besökartyper (k11-004; kortsorteringen är GISSAD av k11 själv)
- **SETT:** Inställningar under Om, pausreglerna tar mer än halva ytan (k11-011); dragspel med extra tryck på mobil, tre kolumner på dator (k2-016)
- **Revisorn:** k10-004 bekräftad.
- **Osäkert:** Sorteringsresultatet är GISSAT (en läsare).
- **Bevisfiler:** arbetskopia av main 0aeb1e00/index.html:280-355; (arbetsmapp fas 0, ej incheckad) a1-sidhuvud-menyer.json; (arbetsmapp, ej incheckad) bevis/k11-meny-visa-mobil.png

### 16. Sidan säger aldrig vad den är, och introt leder inte till innehåll
Nivå 2 | 3 kritiker (k5, k6, k7) | bästa allvar 2 | fynd: k5-nykomlingar-a-001, k6-nykomlingar-b-007, k7-nykomlingar-c-012, k7-nykomlingar-c-005

Om projektet börjar med licens och urval; Om källorna med statistik. Ingenstans står 'dra i tiden och se vad som hände samtidigt'. Introts 'Följ en berättelse' öppnar en allmän sökpanel, inte en berättelse.

- **SETT:** 11-åringen återgav bara 'ett hobbyprojekt med urval'; 15-åringen gav upp efter första stycket (k5-001)
- **SETT:** Introt (Eiffeltornet, Nintendo) visar idén bättre än något textavsnitt men leder inte till uppgiften man kom för (k5-001); pensionären: Kom igång fungerade bra (k6-005)
- **SETT:** 'Följ en berättelse' gav panelen Sök med sju rubriker (Teman 22, Länder 310, Krig 66, Stater 731) (k7-005); 'Om projektet' säger inte med en mening vad sajten är (k7-012, k6-007)
- **Revisorn:** Ej stickprovad; alla tre är agent-personor.
- **Osäkert:** k10 vill ta bort Kom igång och Börja här (motstridigt: två personor tyckte Kom igång fungerade bra).
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k5a-p1-39-omprojektet.png; (arbetsmapp, ej incheckad) bevis/k5a-p1-40-omtopp.png; (arbetsmapp, ej incheckad) bevis/k5a-p2-23-about-en.png

### 17. Samtidighet, produktens idé, har ingen egen gest och korsar teman
Nivå 2 | 2 kritiker (k11, k13) | bästa allvar 1 | fynd: k11-003, k13-003

Idén bärs av 106 Visste du?-kort, listan Samtidigt och en tur (Mammuten och pyramiden). Ett tema-val som inte rymmer korsande kort tappar idén.

- **UPPMÄTT:** 69 av 106 Visste du?-kort har händelser från minst två av åtta teman; flaggskeppet mammut-pyramid ligger i två (k11-003; revisorn: exakt)
- **SETT:** Samtidigheten är den enda egna saken jämfört med Histography, OHM, Gapminder m.fl. (k13-003)
- **GISSAT:** Att besökare inte uppfattar detta som produktens poäng (k13-003 egen markering; k13 märker fyndet 'sett')
- **Revisorn:** k11-003 exakt; k13-003 överdriven (negativt allmänpåstående, 8 sidor öppnade, '37 %' ej spårbart).
- **Osäkert:** Använd bara k11-delen som belägg.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k11-mat-funfacts.txt; (arbetsmapp, ej incheckad) bevis/k11-mat-ff-per-tema.txt; (arbetsmapp, ej incheckad) bevis/k11-mat-namn.txt

### 18. Pekytor under 44 px (Visste du?-romberna, rikessymboler, Sök-brickor, källänkar)
Nivå 3 | 6 kritiker (k2, k5, k6, k7, k8, k10) | bästa allvar 2 | fynd: k2-interaktion-014, k5-nykomlingar-a-013, k6-nykomlingar-b-010, k7-nykomlingar-c-003, k8-ux-tillganglighet-008, k10-slaktaren-013

Tidslinjens Visste du?-romber är 18x16 px på mobil och 13x13 på dator och utgör 68-70 % av allt klickbart vid start; kluster ligger tätt. Fas 1 F-44, F-46.

- **UPPMÄTT:** Romber 18x16 px (12 st) på mobil, 13x13 (97 st) på dator; 57 av 82 klickbara vid 1280x800 (k10-013; k6-010, k7-003, k10-013: revisorn bekräftade)
- **UPPMÄTT:** 31 av 50 kontroller under 44 px på mobil; 13 händelseklungor (28x28, 34x28) ofarliga (osynlig träffyta), verkligt små: 12 romber (0 av 4 träffar vid 22 px), 3 rikessymboler 26x26; 14 av 24 Sök-kontroller 40 px; källänkar 18 px (k8-008)
- **UPPMÄTT:** Markörer 28x28, chips 40 px, språkmeny 40 px, Tecken 49x14 (k2-014); tryckytor i Tillbaka, länkraden, hexagonerna (k5-013)
- **Revisorn:** Bekräftade (k6-010, k7-003, k10-013).
- **Osäkert:** Riktig telefon och riktiga fingrar ej provade.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k2-interaktion-tryckytor.txt; (arbetsmapp, ej incheckad) bevis/k2-interaktion-romb-kluster.png; (arbetsmapp, ej incheckad) bevis/k2-interaktion-marker-tryck.png

### 19. Levereras men visas aldrig i produktion: 130 JS-filer, 126 animationer, 3D-figurer, provlägestexter
Nivå 3 | 5 kritiker (k10, k3, k12, k4, k1) | bästa allvar 1 | fynd: k10-slaktaren-002, k10-slaktaren-005, k3-rorelse-006, k12-redaktoren-002, k10-slaktaren-014

Provlägen (PROVLAGE=false) och jordens läge (GEOLOGIC_ENABLED=false) är avstängda men kopieras ändå till bygget; delar hämtas vid start. Besökaren märker ingenting; kostnaden är utvecklarens (bygge, test, läsning, översättning) och hostingens.

- **UPPMÄTT:** 302 JS-filer, 60 850 rader, 4 620 298 B; 130 filer/24 205 rader (2,39 MB, 40 %) hämtas aldrig (k10-002; revisorn: 302/60 850/4,62 MB exakt; 173 nåbara inte reproducerat, statisk graf ger 168 filer/35 986 rader, alltså 134 filer/24 864 rader (BERÄKNAT här ur revisorns tal))
- **UPPMÄTT:** moments.json 731 KiB hämtas vid start, 99 % animationsbildtexter (k3-006); 2 629 ord/458 nycklar (19,7 % av UI-texten) hör till provlägen (k12-002; revisorn: exakt)
- **UPPMÄTT:** Jordens läge: 1 232 rader hämtas ändå av alla, 7,39 MB data i dist/ (k10-014)
- **UPPMÄTT:** Första besöket ca 14,5 MB enligt serverlogg (k10-005; revisorn omräknade inte), m1 10,76 MB överfört
- **Revisorn:** Siffrorna stämmer i huvudsak.
- **Osäkert:** Efter-läget är räknat, inte byggt.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k10-slaktaren-prod-graf.txt; (arbetsmapp, ej incheckad) bevis/k10-slaktaren-js-slakt.txt; arbetskopia av main 0aeb1e00/js/prova-bygge.js:3

### 20. Faktarutan har 16 tidsåldersskinn och två ytspråk
Nivå 3 | 3 kritiker (k1, k4, k9) | bästa allvar 1 | fynd: k1-grafik-001, k4-formsprak-001, k9-formgivaren-001, k1-grafik-003, k4-formsprak-013

Samma komponent byter utseende efter epok (pergament, svart sten med guldram, marinblått, en randig luftpostram). Besökaren får tolka varje kort på nytt. Tre kritiker kallar det den tydligaste sprickan i formspråket.

- **UPPMÄTT:** 16 frame-*-klasser, 127 färgvariabler (k1-001; revisorn: 16 frame, 122 strängare regex), 41 knappselektorer, 30 storlekar, 32 radier (k9-001; exakt)
- **SETT:** Åtta provade år: pergament (1066, 1500, 2011), svart med guldram (1789, Stonehenge), marinblått med guldram (1929), turkos ram (1969), randig luftpostram (451 f.Kr.) (k1-001, bild)
- **SETT:** Ljus pergament i en mörk app: två ytsystem med två fokusfärger (k4-013); pergament och mörka kort i samma flöde (k1-003)
- **Revisorn:** Bekräftade.
- **Osäkert:** Sex av sexton ramar sågs inte (k4).
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k1-grafik-faktaruta-skinn-eror.png; (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-tur-lindisfarne.png; (arbetsmapp, ej incheckad) bevis/k4-vagg-faktarutans-ramar.png

### 21. Text för liten och för mycket mono; ingen textstorlek på mobil
Nivå 3 | 4 kritiker (k1, k4, k6, k8) | bästa allvar 1 | fynd: k1-grafik-002, k1-grafik-004, k6-nykomlingar-b-003, k8-ux-tillganglighet-010, k4-formsprak-006

Två tredjedelar av texten är 12 px och IBM Plex Mono bär över hälften av all synlig text, även löpande text. 'Stor text' gäller bara från 900 px; den som behöver större text på mobil har bara webbläsarzoom.

- **UPPMÄTT:** Mobil: 725 av 1 082 textnoder 12,0 px (67 %), 785 under 14 px (73 %); mono 673/1 082 (62 %); dator mono 794/1 390 (57 %) (k1-002, k1-004; revisorn: bekräftat; 'inget under 12 px' gäller inte datorn, 15 noder under 12 px)
- **UPPMÄTT:** Stor text kryssad på 400 px: html 16 px/body 14 px oförändrade (k6-003; revisorn: MANUAL_MIN_WIDTH=900, avsiktligt designval)
- **UPPMÄTT:** 75 font-size-deklarationer i style.css (revisorn; k8 anger 67); 21 rader på 11 px i Turer-menyn (k8-010)
- **UPPMÄTT:** 36 px-storlekar mot en skala på fem (k4-006)
- **Revisorn:** Bekräftade med små rättelser.
- **Osäkert:** Riktig typrendering på telefon/projektor ej provad. Tidigare beslut (CLAUDE.md) anger mono för årtal och metadata; kritikerna mäter att den används mer än så.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-temakort.png; (arbetsmapp, ej incheckad) bevis/k1-grafik-analys.json; (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-mobil.json

### 22. Texter klipps, är för långa för rutan eller täcker kartan på 400 px
Nivå 3 | 6 kritiker (k15, k5, k7, k8, k16-de, k16-es) | bästa allvar 3 | fynd: k15-007, k15-008, k5-nykomlingar-a-006, k7-nykomlingar-c-009, k8-ux-tillganglighet-014, k16-es-012

Översättningar är 17-21 % längre än svenskan och ingen text är skriven för 400 px; legender och kartnoter täcker halva kartan. Fas 1 F-30..F-34.

- **UPPMÄTT:** Korta etiketter median 1,04 (en), 1,17 (de), 1,18 (es), 1,21 (fr) gånger svenskan; 6/12/18/20 % minst 1,5 gånger längre (k15-007; teckenantal, pixelbredd ej mätt)
- **SETT:** Religionslegenden ca 15 rader täcker vänstra tredjedelen och når ned till tidskontrollerna (k5-006); teckenförklaringar täcker upp till 45 % av höjden (k7-009); kartnoter 530 tecken i en liten ruta (k16-es-013)
- **SETT:** Rubrikraden under årtalet klipps vid 320 px (k8-014)
- **Revisorn:** Ej stickprovad.
- **Osäkert:** Allt språkmått är teckenantal; avklippning kan inte avgöras utan renderad bredd.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt; (arbetsmapp, ej incheckad) bevis/k15-kontroll-tilltal-ident-langd.txt; (arbetsmapp, ej incheckad) bevis/k15-langa-etiketter-1.7x.txt

### 23. Blandat tilltal (du/Sie/vous/usted) trots beslutet efter ålder
Nivå 3 | 4 kritiker (k15, k16-de, k16-es, k16-fr) | bästa allvar 2 | fynd: k15-003, k16-de-005, k16-es-003, k16-fr-003

Spanska mongolvaldet-fall har 'tú' där tyskan har Sie; tyska/franska ming-fall och abbasidkalifatet-fall slutfrågan är du/tu medan övriga rikesturer har Sie/vous; tyska Samtidighetsjaktens rubrik har Sie fast jakten ska ha du; franska elevbladet har vous där svenskan har du.

- **UPPMÄTT:** Mönstersökning över turer och UI (k15-003)
- **SETT:** Tyska: slutfrågan i ming-fall, jaktens rubrik, lärarpanelens metertext (k16-de-005); spanska: fyra ställen (k16-es-003); franska: två rikes-fall-turer och elevbladet (k16-fr-003)
- **Revisorn:** Ej stickprovad (tu/vous-bruk ej verifierat av revisorn).
- **Osäkert:** Beslut 2026-11-08 (tilltal efter ålder) är grunden.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k15-tilltal-tur.txt; (arbetsmapp, ej incheckad) bevis/k15-tilltal-tur-exempel.json; (arbetsmapp, ej incheckad) bevis/k15-tilltal-ui-du.txt

### 24. Tre av fem språk är AI-översatta och bara AI-granskade, men märkta reviewed/complete
Nivå 3 | 5 kritiker (k15, k16-es, k16-en, k16-de, k16-fr) | bästa allvar 2 | fynd: k15-001, k16-es-015, k16-en-015

sprak.json: en unreviewed (men reservspråk för allt som saknas), de/es/fr reviewed av 'Codex (DasKrokodil)'. Ingen människa från Tyskland/Österrike/Schweiz, Latinamerika eller Frankrike har läst. 'Reviewed' ger ett sken av granskning.

- **UPPMÄTT:** sprak.json: en unreviewed, de/es/fr reviewed av 'Codex (DasKrokodil)', translatedBy Claude Code, Codex; 2 231 nycklar (k15-001; revisorn: exakt)
- **SETT:** es complete: true och 'reviewed' trots 13 fynd, sex av dem sådant en modersmålsläsare ser direkt (k16-es-015); engelskans status unreviewed men auto-vald (k16-en-015)
- **GISSAT:** De ca 76 400 textobjekten per språk i data/ är OLÄSTA; stickproven fann 2 fel och 20 tveksamma av 150 (k15)
- **Revisorn:** k15-001 exakt.
- **Osäkert:** k10-020 och k13-009 vill ta bort de/es/fr; k16-kritikerna rättar i stället (konflikt, avsnitt 5).
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt; (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json; arbetskopia av main 0aeb1e00/data/ui/sprak.json

### 25. Källräknarna i Om källorna går inte ihop, och 'två källor' är ofta Wikipedia + Wikidata
Nivå 3 | 1 kritiker (k7) | bästa allvar 2 | fynd: k7-nykomlingar-c-001, k7-nykomlingar-c-002

Skeptikern räknade på panelen och fick andra summor än 'Läget just nu'. Märket 'två källor stämmer' kan läsas som två oberoende källor när den andra ofta är Wikidata. Sidan är öppen om att Wikipedia är sekundärkälla; problemet är märkets namn, inte ärligheten (k7).

- **UPPMÄTT:** 'Läget just nu' 5 944 kontrollerade och 1 116 med andra källa mot gruppernas 4 493+2 074+67+52 = 6 686 och 1 064+176 = 1 240 (k7-001; revisorn: räkneexemplen riktiga, slutsatsen för stark, grupper kan överlappa; 'Religioner 0 källor · 67 uppgifter' är en verklig oklarhet)
- **UPPMÄTT:** data/sources.json: 13 323 källposter, 7 199 med Wikipedia, 1 452 med Wikidata; av 1 034 händelser med two-sources har 749 Wikidata som ena källan (319 exakt Wikipedia+Wikidata) (k7-002; revisorn omräknade: poängen stöds, 62 % bygger på annan nämnare)
- **Revisorn:** Delvis bekräftade (förbehåll).
- **Osäkert:** Persona-skeptiker (agent). Orsaken till differensen är GISSAD av k7.
- **Bevisfiler:** (arbetsmapp, ej incheckad) bevis/k7-nykomlingar-c-S-03-kallor.png; (arbetsmapp, ej incheckad) bevis/k7-nykomlingar-c-S-04-alla-kallor.png; (arbetsmapp, ej incheckad) bevis/k7-nykomlingar-c-S-33-tur-kallor.png

### Nästa i kön (plats 26-36, samma regel)

- Nio stäng-varianter, tolv lägen utan hem (k4-004, k2-010, k11-009, k8-013; 4 kritiker, uppmätt/sett)
- Turlistan lång och oordnad, 21 lektioner listade två gånger (k11-012, k10-011, k5-015, k6-011; 4 kritiker)
- Textmängd: 61 % av händelsetexten i mening 2-3, 81 548 ord anteckningar, 312 tursteg median 49 ord (k12-003..007, k12 ensam, 4 av 4 stickprov exakta)
- Svenska läroplansbegrepp (Lgr22, Klassen 1-3) och interna ord för barn/andra länder (k16-de-011, en-007, en-014, es-014, k15-011, k15-016; 4 kritiker, sett)
- Språkbyte laddar om sidan 4,7 s och stänger det öppna (k2-007); hårdkodad svensk aria-text i andra språk (k5-012, k6-012; fas 1 F-06..09)
- Årtalsrutan avvisar 'v. Chr.' på tyska/spanska/franska (k16-de-003; egen körning, revisorn bekräftade; koden i model.js rad 430)
- Bildspråket spretar: 33 AI-bilder i 14 stilar, 3D-figurer, leksaksintryck (k1-013, k4-002, k1-008, k4-003; sett)
- 15 kategorifärger: ΔE 15,6 (vetenskap/klimat), 8,9 vid deuteranopi; nio par under ΔE 26 (k1-006, k9-005; uppmätt, revisorn exakt)
- Sökrutan minns gammal text: 'JesusHastingsHastinHastingsgs', 0 träffar (k5-016, k7-004; två personor, sett)
- Vilande globen ritas om 11,9 bilder/s med vald händelse; 99 % huvudtråd (k3-007; uppmätt, programvaru-GL)
- Tabbordning: 18 (mobil) respektive 27 (dator) markörer före årtal och Meny, ingen hopplänk, inget main-landmärke (k8-004; gäller med markörlagret på)

## D. Mönster som flera kritiker hittade oberoende

Antalet är kritiker som oberoende av varandra beskrev samma orsak (de fyra språkkritikerna räknas var för sig; k5, k6, k7 är agenter). Detta är den starkaste sortens belägg i underlaget.

| Mönster | Antal | Vilka | Bästa allvar | Art | Revisorn |
|---|---:|---|:---:|---|---|
| Sök gömd tre nivåer ned | 6 | k5, k6, k8, k11, k13 (+k2) | 1 | U/S | Bekräftad (k5-003) |
| Källor: tio namn, sex ingångar, status upprepad och svårfunnen | 8 | k2, k5, k6, k7, k8, k11, k12, k13 | 1 | U/S | k12 exakta; k2-012 pålitlig |
| För många sätt att välja vad globen visar | 8 | k2, k5, k6, k7, k8, k10, k11, k13 | 1 | U/S | k10-003, k11-001 bekräftade |
| Tom glob vid start och två knappar för samma markörer | 6 | k2, k5, k6, k7, k10, k11 | 2 | S/U | Ej stickprovad |
| Pekytor under 44 px (Visste du?-romberna) | 6 | k2, k5, k6, k7, k8, k10 | 2 | U | Bekräftade |
| Uppspelningen: auto-paus, två Fortsätt, fel hastighet | 6 | k2, k3, k5, k6, k7, k13 | 2 | U/S | Ej stickprovad |
| Följ/Fokus: ordet och lägets namn | 7 | k6, k11, k15, k16-de, k16-en, k16-es, k16-fr | 2 | U/S | Bekräftade |
| Stat/Delstat/Status | 5 | k15, k16-de, k16-en, k16-es, k16-fr | 2 | U/S | k16-de-002 bekräftad; k15/k16-fr oense om franskan |
| Texter klipps eller täcker kartan på 400 px | 6 | k5, k7, k8, k15, k16-de, k16-es | 3 | U/S | Ej stickprovad |
| Blandat tilltal trots beslut | 4 | k15, k16-de, k16-es, k16-fr | 2 | U/S | Ej stickprovad |
| Faktarutans 16 skinn och två ytspråk | 3 | k1, k4, k9 | 1 | S/U | Bekräftade |
| Text under 14 px, mono över hälften av texten | 4 | k1, k4, k6, k8 | 1 | U | Bekräftade med små rättelser |
| Hänvisningar till knappar som inte finns (Mer, Sök) | 4 | k6, k11, k16-en, k16-es | 1 | S/U | Bekräftade; rot i svenskan |
| Kod och data som levereras men aldrig visas | 5 | k1, k3, k4, k10, k12 | 1 | U | Bekräftade i huvudsak |
| Många stäng- och lämna-sätt, tolv lägen utan hem | 5 | k2, k4, k5, k8, k11 | 2 | U/S | Ej stickprovad |
| Tangentbordsfokus fångas inte | 2 (+ fas 1 F-16) | k2, k8 | 2 | U | k2-002 bekräftad |
| Översättningar utan mänsklig granskning | 5 | k15, k16-de, k16-en, k16-es, k16-fr (+k10, k13 som kostnad) | 2 | U/S | k15-001 exakt |

**Samband med fas 1.** Fas 2 hittade om flera av fas 1:s fynd, några bredare: F-02 (Hoppa till år, k8-001 med egen körning, utvidgat till 200 % zoom), F-16 (fokusfälla, k2-002 och k8-002), F-18 (Skicka förslag, k8-003), F-17 (Escape i Teman, k8-009), F-44 och F-46 (små tryckytor, k8-008, k10-013). F-01 (krasch) körde ingen om. k10 tolkar (SETT, ej återskapat) att 8 av fas 1:s 46 fynd försvinner helt och 12 krymper om slakten görs; k10-027 påpekar att F-02, F-03, F-04, F-16 och F-18 ligger i kärnan och måste rättas oavsett koncept. F-05 (20 av 22 teman utan källa) är källpolicyfrågan som huvudfrågan i avsnitt H måste hantera.

**Där kritikerna är oense (öppet, inget valt).**

- Gammal karta: k10 och k13 tar bort den (krasch, konkurrerar med större projekt); k11 behåller den under Teman; k1 vill inte ha den som eget kartläge.
- Platt karta: k10 tar bort den med affischen; k11 gör den till en ikon på kartan.
- Quiz och lärarverktyg: k10 (och k13-006, delvis ogrundad) tar bort allt utom Gissa först; k14 vill ordna dem, k11 lägger dem under Lär.
- Språk: k10 och k13 skär ner till sv+en (och k15 anför det som ytterligare skäl); k16-de/en/es/fr rättar i stället. Revisorn: 'reviewed' är en motsägelse oavsett.
- Kom igång och Börja här: k10 tar bort dem; k5-001 och k6-005 säger att introt visar idén bäst (pensionären: 'fungerade bra'), men k5-001, k6-005 och k7-005 säger också att det inte leder till innehåll.
- Uppspelningens fart: k2 mäter den 10 gånger för långsam (2,5 mot 25 år/s) på grund av pauser; k5 och k6 tycker den är för snabb mellan pauserna. Båda stämmer.
- Antal kontroller vid start: k10 82/102 (smalare definition, bara ej skymda) mot k2 och revisorn 124-125/129-130 (alla synliga); mobil 33/34 i båda.
- Ytspråk: k9 rekommenderar A (behåll mörkt och mässing), B (ljust atlasblad) om projektor väger tyngst; k1 och k4 säger bara 'en yta'.
- Texter: k12 säger att problemet är mängd och upprepning, inte svåra ord; k15 (och k16 delvis) pekar på för svåra ord i F-3-texter och för långa översättningar.
- Stat/Status på franska: k15 säger att Status också krockar; k16-fr visar att fr har 'Statut' för Status.

## E. Det som kan tas bort (hela listan), med kostnad och besparing

Detta är kritikernas förslag och underlag, inte beslut. Besparing och kostnad står som kritikern angav dem; art för besparingen i parentes. De flesta förslagen kommer från k10 (räknat ur kod, data och bygge; efter-läget är inte byggt). **Krav i uppdraget:** varje kostnad som drabbar en besökare står öppet.

k10 sammanfattar: 178 av 302 JS-filer (33 147 av 60 850 rader, 54,5 %), 2 114 av 5 107 filer i bygget, 227 av 510 MB (44 %), 44 % av UI-nycklarna, mobilstart 33 till 9 kontroller (dator 82 och 102 till 9). Revisorn bekräftade 302 filer, 60 850 rader och 4 620 298 B, men inte 173 nåbara filer exakt, inte 14,47 MB och inte 227 av 510 MB; 78,6 MB blev 77,9 MB. Efter-siffrorna är räknade ur kod och fas 0-listor, inte byggda eller mätta.

### A. Osynligt för besökaren (kostnad för besökaren: ingen)

| Vad | Besparing | Kostnad för besökaren | Föreslås av | Motstånd eller notering |
|---|---|---|---|---|
| 130 JS-filer/24 205 rader som levereras men aldrig hämtas i produktion (3D-figurer 13 220 rader/58 filer, animationer 4 362/37, övriga prov+affisch 3 118, tidsresenär 2 275, jordens läge 1 230) | (UPPMÄTT) 2,39 MB, 40 % av alla rader; build-site.sh:103 kopierar allt; steg 1 kostar ingenting (kopiera inte provlägesfilerna) | ingen; DasKrokodils senaste experiment (3D-figurer #4494, animationer #4739, väsen #5019) läggs i arkivgren, historiken bevaras | k10-002, k3-006, k4-003, k1-012 | revisorn: totalerna exakta, 173 nåbara inte exakt; k1 vill behålla 30 av 483 figurer |
| 26 provlägen: 22 tas bort, 3 blir standard, 1 parkeras; ge nya prov en livslängd | (UPPMÄTT) 187 'prova'- och 218 'resa'-nycklar, provnotisen (F-20), dev-bygget | DasKrokodils experiment arkiveras | k10-009, k10-026 (G om att fler tillkommer) | besluta efter konceptvalet |
| moments.json (0,75 MB) och 126 animationsfiler hämtas/levereras för ett provläge | (UPPMÄTT) 731 KiB vid start; 99 % är animationsbildtexter; 8 089 ord bildtexter | knappen 'Spela ögonblick' (ringen runt en händelse) | k3-006, k10-019, k12-002 | k3: 78 animationer behövs för tidens idé, 48 bör bli stilla kort |
| 2 629 ord/458 UI-nycklar för provlägen (prova.* 187, resa.* 218, animation.* 46, mapPrototype.* 7) | (UPPMÄTT) 19,7 % av UI-texten; 13 145 ord över fem språk | ingen | k12-002 (revisorn: exakt) |  |
| 947 av 2 151 UI-nycklar (44 %) hör till borttagna ytor, 4 735 strängar över fem språk | (UPPMÄTT) 4 735 strängar att skriva, granska och hålla i takt | ingen; är en följd av övriga borttagningar | k10-024 | revisorn omräknade inte hela 947 |
| Tester: 93 filer/7 221 rader hör till borttagna ytor (av 314 filer/69 105 rader) | (UPPMÄTT) färre tester som kan bli röda och sakta ned kontrollen | ingen | k10-023 | tests/webblasare.mjs 32 921 rader i en fil |
| CSS för borttagna ytor: ca 1 480 av 6 726 rader | (GISSAT) ca en femtedel av CSS-filen | ingen | k10-022 (nyckelord i väljare, ej matchat mot DOM) | gissat |
| 53 döda UI-nycklar (322 ord) och 9+4 döda sök-nycklar i fem språk | (UPPMÄTT) minst 45 översatta strängar som aldrig visas | ingen | k12-015, k11-016 | vilka som byggs dynamiskt ej alla kontrollerade |
| Fas 1:s F-01, F-10, F-11, F-14, F-20, F-42, F-43, F-44 försvinner helt, 12 krymper (20 av 46) om slakten görs | (SETT) 20 av 46 fas 1-fynd; k10 tolkar fellistan, inte återskapat |  | k10-025 | tolkning |

### B. Funktioner besökaren ser (kostnad uppgiven av kritikern)

| Vad | Besparing | Kostnad för besökaren | Föreslås av | Motstånd eller notering |
|---|---|---|---|---|
| Lager-panelen och de 8 förvalen (ersätts av Tema-val) | (UPPMÄTT) js/ui/layers.js 457 rader, 33 nycklar, 22 rader i menyn | fri blandning av lager, Behåll mina lager, Bara kartan; nattljus/klimatzoner-kombinationer | k10-003, k11-001, k13-001 | k11: 4 av 6 sätt ersätts; behåller Tid och Sök |
| Gammal karta och Jämför två tider | (UPPMÄTT) 1 066 rader, 2 menyposter, 23 nycklar och kraschfyndet F-01 | gamla kartan med dimma; två år bredvid varandra | k10-006, k13-005 | k11 behåller Gammal karta (under Teman); k1-009 tar bort som eget kartläge |
| Platt karta och affisch (tre ritvägar blir två) | (UPPMÄTT) 1 551 rader (1 104 hämtas vid start) | hela världen i ett plan på en gång (k10: 'bästa sättet att se samtidighet') | k10-016, k4-011 | k11 gör Platt till en ikon på kartan |
| Quiz, Samtidighetsjakt, Dagens fråga, lärarruta, utskrift, QR, Presentationsläge (kvar: Gissa först) | (UPPMÄTT) 13 filer/2 358 rader (2 099 med Plan B: behåll lektionsläget), 192 UI-nycklar | lärare förlorar utskriftsblad, QR, lektionsläge, elevjakt ('verklig kostnad') | k10-008, k13-006 | k14 vill ordna dem, k11 lägger dem under Lär; k13-006 ('klen kopia av Seterra') är delvis ogrundad |
| Dagens citat, Kom igång och Börja här | (UPPMÄTT) ui/citat.js 377 rader + intro.js 133 + borjahar.js 166; 83 citat; 41 nycklar | en daglig 'kul sak' och en guidad start; Börja här täcker 2 av 33 startkontroller | k10-017 | k5/k6: introt visar idén bäst och 'Kom igång fungerade bra'; samtidigt leder det inte till innehåll |
| Rymdvisualiseringar: banor, raket, månvy, himlaklot | (UPPMÄTT) 1 004 rader (746 vid start), 1,36 MB data | ingen visuell rymd; rymdhändelserna (113) och kategorin behålls | k10-015 | F-10, F-42 försvinner |
| Visste du?-romber och klungor på tidslinjen | (UPPMÄTT) 372 rader; romberna är 68-70 % av allt klickbart vid start | man ser inte var på tidslinjen de 106 korten ligger; ersätts av räknat märke + Nästa/Föregående | k10-013, k1-015, k2-003, k7-003 | k6/k5 använde dem |
| Knappen Händelser (slås ihop med Samtidigt; markörer på alltid) | (SETT) en av fem toppknappar; läget 'Händelser av' | växeln att släcka markörerna | k10-018, k2-005, k11-010, k7-007 | motsägs inte |
| Automatisk paus vid Visste du?-kort som standard (och de sju pausvalen) | (SETT) Pauskortet, pause-go, sju kryssrutor i Inställningar | uppspelningen stannar inte själv | k13-008, k5-009, k6-004, k2-008 | motsägs inte |
| Teman 22 blir 12 (k10) eller 8 (k11) | (UPPMÄTT) 10 temadefinitioner som alla behöver källa, 10 ikoner (13 av 22 saknar ikon), Temalistan som egen meny | smalare ingångar; 'Musik' blir filter i Kultur | k10-010, k11-001 | k10 12 mot k11 8 (oense); historiker ska pröva balans |
| Turer 33 blir 17 (k10) eller turer som berättelser inne i teman (k11) | (UPPMÄTT) 16 turfiler (ca 0,8 MB), knappen Turer och turlistan som egen meny | 5 av 9 rikesturer utanför Västeuropa (Osmansk, Mongol, Mogul, Ming, Abbasid) faller; Europa blir tyngre (k10 varnar själv) | k10-011, k11-012 | urvalet (utslag.md) väljer B för turer med handplockad rad om 9-12, inte k10:s regel |
| Bildlager: 9 av 12 valbara + grunderna Skog och Forntida kust (behåll Terräng) | (UPPMÄTT) 78,6 MB/307 filer, 15 % av bygget (revisorn rättade: 77,9 MB; 243 skog-, 400 terräng-, 63 lager-filer och 122,1 MB terräng exakta); js/layers/images.js, basemap.js | nattljus, odlad mark, klimatzoner och pollen-vegetation försvinner som bakgrund | k10-007, k1-009 | URVALET: A (alla 12 bildlager behålls); skogsgrunden är första C-kandidat men grafikkritikern avgör |
| 1 037 av 1 609 händelsebilder (91,5 MB) pekas ut av inget tema, kort eller tur | (UPPMÄTT) 91,5 MB, 18 % av bygget; 1 037 licensrader | händelser får text men ingen bild; källa och text påverkas inte | k10-012 | revisorn: 1 609 och 141 271 538 B exakta; 572/1 037-uppdelningen ej omräknad |
| Vapen-SVG: 148 filer, 30,7 MB (51 över 200 KB) | (UPPMÄTT) 6 % av bygget | statsvapen ur rikeskort (flaggor ca 1,1 MB behålls) | k10-021 | alternativ: förminska till under 40 KB |
| Jordens läge (arkivgren) | (UPPMÄTT) 7,4 MB data (116 filer), 2 462 rader, 8 testfiler/906 rader | version 8 Jordens historia skjuts upp eller görs om från noll ('strategiskt beslut', inte tekniskt) | k10-014 | fas 1:s fem Jorden-turer nås inte av besökare |
| 3D-figurer: 483 former i 58 filer, 13 220 rader (visas som 20-30 px siluetter i medaljer) | (UPPMÄTT) se A | ingen i produktion | k1-012 (behåll 30), k4-003, k10-002 | k1: behåll 30 av 483 |
| 33 AI-genererade illustrationer (märkta, CC BY 4.0) | (UPPMÄTT) 33 bilder, 14 efterhärmade stilar; ger enhetligare bildspråk | 33 händelser tappar bild | k1-013, k4-002, k9-005 | källmärkningen är hederlig (k1); handlar om stil, inte lov |
| Tyska, spanska och franska (behåll sv och en) | (UPPMÄTT) 13,9 MB av 18,1 MB språkfiler; 10 755 strängar (2 151 nycklar x 5); två tredjedelar av översättningsarbetet; 4 735 strängar följer av övriga borttagningar | tyska/spanska/franska besökare får engelska; beslutet 2026-11-06 hävs | k10-020 ('minst säker på att kostnaden är värd det'), k13-009, k15 (som ytterligare skäl) | k16-de/en/es/fr rättar i stället; sprak.json 'reviewed' är en motsägelse (S12) |
| Menyn 19 poster i 5 grupper blir 6 poster | (SETT) 24 trycksaker med grupprubrikerna | Gammal karta, Jämför, Platt karta, Lager, Teman, För lärare, Dagens citat, Kom igång som menyposter | k10-004, k11-004 | Källor och Om dina uppgifter bevaras (heliga) |
| Faktarutans 16 skinn (frame-*) och ca 40 färgvariabler | (UPPMÄTT) 16 CSS-klasser; en luftpostram | tidsålderskänsla per kort | k1-001, k4-001, k9-002 | k9 behåller mörkt och mässing |
| Nio stäng-varianter, 97 knappstilar för ungefär tre roller, 20+ stäng-klasser, 123 inbyggda ×-tecken | (UPPMÄTT) 19 av 20+ stäng-klasser; 22 regelblock; ca 35 av 41 knappklasser | ingen | k4-004, k4-005, k9-002 |  |
| 15 kategorier blir 8 (sju sammanslagna) | (UPPMÄTT) ett synligt filter i två paneler (30 knappar); färgpaletten | kategorifärg som bär information (8 teman bär 100 % av händelserna) | k1-006, k9-005, k11-002 | urvalet: alla 15 kategorier A (inget döljs) |

### C. Text (visningsändring, inga fakta ändras enligt k12)

| Vad | Besparing | Kostnad för besökaren | Föreslås av | Motstånd eller notering |
|---|---|---|---|---|
| Händelsekort: första meningen först, resten bakom 'läs mer' | (GISSAT) 190 037 till 73 700 ord (-61 %), ingen datändring | mening 2-3 bär 61 % av texten | k12-003 | efter-siffran är ANTAGEN; urvalet: textmängd A (att korta ändrar fakta) |
| UI-text 13 785 till ca 9 100 ord (-34 %) med textändringar; ca 6 300 om provlägen/måne/arter/släkt/quiz/Jordens tidsreglage/lektionsmaterialet också tas bort (-55 %, funktionsbeslut) | (GISSAT)  |  | k12-001, k12-002 | antagande |
| Anteckningar 81 548 till ca 59 500 ord; tursteg 17 154 till ca 11 600; riksanteckningar 45 619 till ca 29 200 | (GISSAT) -27 %, -32 %, -36 % |  | k12-004..012 | antaganden; allt som kortas måste följas i fyra språk till (sammanfattningar 1 094 245 ord över fem språk) |
| Statusförklaringen i faktarutan: fyra förklaringar till en | (UPPMÄTT) stödtext ca 62 ord per händelse; 20 UI-strängar, 246 ord | ingen | k12-001 | källpolicyn kräver att status syns, inte att den förklaras fyra gånger |

**Urvalet rör ingen händelse, inget rike, inget lager och ingen text:** A i 20 av 21 ämnen. Allt i avsnitt E gäller funktioner, kod, media, språk och visning, inte vilka händelser som finns.

## F. Revisorns bedömning: hur mycket är bekräftat?

- **74 stickprov över 19 kritiker (minst 3 per kritiker, 301 fynd):** 57 bekräftade, 10 delvis eller med förbehåll, 4 rättade (siffra eller omfång), 3 motsagda eller överdrivna. Det är 77 % bekräftade; med förbehåll och rättade siffror står 71 av 74 (96 %) i sak. Inga påhittade siffror eller bevis hittades.
- **Urvalets siffror:** 16 omräknade, 16 stämmer (två med en förklarad skillnad på 1).
- **Fynd att rätta före användning:** k8-012 (#y=abc blir startåret 1325 med besked i dag; med ?y=abc ingen notering) och k13-003 (negativt allmänpåstående, 8 sidor öppnade, '37 %' ej spårbart) och k5-002 (28-29 tryck, inte 17). k15-009 är allvarligare än framställt (33 av 83 citat saknar engelska = 40 %, inte ~10 %).
- **Rättade siffror:** 77,9 MB (inte 78,6); nio, inte sex, kategoripar under ΔE 26; sv ” i 30 texter (inte 89); 403 anrop till yta() blev 538; k1-004 'inget under 12 px' gäller inte datorn.
- **Definitionskonflikt, inte fel:** k10:s 82/102 kontroller (bara ej skymda) mot k2:s 124/129; k10:s -89 %/-91 % bygger på den smalare definitionen.
- **Pålitligast:** k2, k11, k12, k14, k16-de, k9, k1. **Minst:** k13 (ingen konkurrent kördes) och persona-kritikerna k5/k6/k7 (agent spelar människa). k13 bör inte användas som underlag för 'unikt' utan ny körning.
- **Vad revisorn själv inte kunde bedöma:** språkomdömen (idiom, tilltal, regionala ord) i k15 och k16, GPU och skärmläsare.

## G. Vad som inte prövades, och tunna rutor

| Ruta | Prioritet | Varför |
|---|:---:|---|
| Riktig GPU, riktig telefon, projektor och bildfrekvens | hög | Alla rörelse- och prestandamätningar är gjorda i programvaru-GL (SwiftShader) på en delad maskin; ingen siffra om bildfrekvens, laddtid eller värme kan tas som verklig (k1, k3, k4, k9 säger det själva; revisorn). |
| Skärmläsare (VoiceOver, TalkBack, NVDA) och tangentbord med riktig hjälpmedelsprogramvara | hög | Bara DOM, ARIA och Tab provades (k8, k2 delvis); 31 aria-live-regioner nämns men ingen lyssnade. |
| Service worker, cache, offline, installerbarhet (PWA) | hög | Ingen kritiker nämner det (revisorn). |
| Översatta händelsetexter (summary, note) på de, es, fr, en | hög | Ca 76 400 textobjekt per språk i data/; k16-kritikerna läste gränssnittet (2 231 nycklar) och k16-de sökte bara känsliga ord i händelsedata. |
| Riktiga människor (användartest) | hög | k5, k6, k7 är agenter som spelar människor; k11 och k13 bygger på läsarens huvud och beskrivande sidor; inga betyg är mätningar av riktiga användare. k14: ingen pilot med riktiga lärare. |
| Andra webbläsare och språkval i webbläsaren | medel | Allt är Chromium/Playwright (k5 provade en engelsk locale); Safari/iOS och Firefox provades av ingen. |
| Händelsebilder (1 609 st, 141 MB), bildtexter och licensrader | medel | k10 mätte vikten och k4 räknade bildslag; ingen tittade på ett urval bilder för passform mot texten eller kvalitet på mobil. |
| Månvy, QR-dialog, Dagens fråga, Affisch, Regionvy (#1641), Släktträd, Artjämförelse | medel | Nämns i hänvisningar men saknar egen skärmbild och interaktionsprov hos de flesta (k4 affisch, k8 QR/Quiz). |
| Lektionsläge genomspelat (14-20 steg) som elev och lärare på projektor och mobil, med tid mot 30/45 min | medel | k14 läste text och kod; k7 körde 1280x720; ingen spelade en hel lektion med stegfrågor, exit ticket och svarsblad. |
| Felvägar: tomma vyer, trasiga länkar, tomt sökresultat, nätverksfel, JS avstängt, långsamt nät | medel | Bara k8 (länkar) och k5 (sökrutan); k8 körde inte om fas 1:s F-03, F-12 till F-15; ingen testade fel när data/*.json inte hämtas. |
| Fas 1-fynd som fas 2 inte prövade om | medel | F-01 (krasch: ingen körde om den; k1 nämner hängningen men bedömde ur fas 0-bild), F-03, F-12-F-15 (k8: ej körda på nytt), F-06-F-09 (språk på ytorna: k8 'bara sv granskades visuellt'). |
| Kartans ritordning (Z), kategorin Barn (14 händelser går att välja?), 75 kart- och rikesikoner var för sig, ?ar=-länkar, URL-tillstånd som helhet | medel | a2/a4/a6/a7 i fas 0 (revisorns lista över otäckta rader); bara k8 provade tre y-värden. |
| Serverfunktionen functions/api/feedback.js och Skicka förslag från början till slut | låg | Bara k8 provade formuläret (liggande telefon); ingen skickade ett förslag (dirigenten granskar functions/). |
| Jordens läge (avstängt) och 26 provlägen | låg | Bedömda som kod/dev, inte som produkt (k10, k4, k12, k3). |
| Ljud, musik och Tidsresenärens ljudeffekter | låg | k3 skriver själv 'kan inte bedömas av agent'. |
| Datakvalitet och historiska fakta | - | Ingen kritiker bedömde fakta (k7, k12, k14, k15, k16 anger det uttryckligen); urvalet täcker bara synlighet, inte kvalitet (utslag.md: Kubakrisen i civilisationer, 38 delade Wikidata-id, 22 av 40 dödligaste krig utan enhet kvarstår). |

**Tunna rutor i själva underlaget:**

- k5, k6, k7 och k12: tackning-fältet har bara yta och 'bedömt: ja' (medianlängd 2-7 tecken på bedömningen); det går inte att se vad som sågs bra eller dåligt per yta utan att läsa fynden (revisorn).
- k16-en: tackning är bara en stränglista utan bedömt- eller bevisfält; formatet avviker från övriga 18 (revisorn).
- Sex poster i fyndlistorna är inga fynd: k16-en-019 ('inga fynd'), k9-007 (ej provat), k9-002/003/004 (designförslag), k10-027 (metarad). De räknas med i de 301 men bör inte räknas som brister.
- Ytor och funktioner ligger blandade i samma tackning-lista hos alla 19; ingen har separat fält för funktioner (revisorn).
- Mekanisk matchning mot fas 0:s 2 034 substantiva rader: 198 helt otäckta (10 %, lös matchning) eller 896 (44 %, strikt, en undre gräns). Mest otäckt: a3 snabbhoppsknapparna, skalknapparna, spelknappens lägen och fartvalen (1/5/25/100 år/s: ingen mätte 100 år/s på riktig GPU), a4 Samtidigt-knappen/världsdelsflikarna/'Visa N till', a7 de 75 ikonerna.
- 93 av 302 JS-filer nämns vid namn av någon kritiker; 3 av 853 bevisreferenser pekar på filer som saknas (k12-004 m5.txt, k12-012 m17.txt, k3-011 css-rorelse.txt).
- 6 fynd har art 'uppmatt' (utan ä) i stället för 'uppmätt'; ett filter på 'uppmätt' tappar dem (revisorn). I den här syntesen är de räknade som uppmätt: sett 141, uppmätt 141 (135 + 6), gissat 19.

**Urvalets egna begränsningar:** ingen webbläsare och ingen bild i rollen; hur 70-80 markörer ser ut på 400 px är ej provat; måttstocken täcker bara 1 886 av 4 365 händelser (43 %); alla alternativsiffror (blandning, tak, kärna) vilar på det skeva måttet; världsdel räknas ur en koordinat (142 av 4 364 händelser byter världsdel med Natural Earth); 100 av 1 595 Wikidata-id kunde inte hämtas (429).

## H. Huvudfrågan: ett tema i taget, vad skulle det ersätta?

**Fråga:** Kan 'ett tema i taget' ersätta de många sätten att välja vad globen visar, och vad skulle det i så fall ersätta?
**Underlag:** k11 (huvudsvar), k10 (12 teman), k13 (berättelser), k2 (ett val), k9 (åtta kategorigrupper), k8 (fyra mekanismer), urval/utslag.md (alla 15 kategorier A).

**Svar så långt kritikerna gett underlag:** Ja som val, nej som enda axel, och bara om temana byggs om. Det är k11:s slutsats; k10, k13, k2 och k9 pekar åt samma håll utan att ha prövat det. Ingen kritiker har provat temana med besökare eller låtit en historiker pröva indelningen.

### Vad det skulle ersätta (som val)

- Lager-panelen (22 lagerrader, 23 med Behåll mina lager) (UPPMÄTT; k10-003, k11-001, k13-001)
- De 8 förvalen (data/vyer.json) (UPPMÄTT; k10-003, k11-001)
- De 22 teman som egen lista (blir 8 teman som kapitel eller 12 teman enligt k10) (UPPMÄTT; k10-010, k11-001)
- De 15 kategorierna som synligt filter (30 knappar i två paneler); färg och symbol på markören kvarstår (UPPMÄTT; k11-001, k11-002)
- Turer som egen toppknapp och egen lista (33): berättelser inne i temat; 4 källkritikturer och 21 lektioner flyttas till Lär (SETT; k11-012, k10-011, k10-003)
- De elva Sök-flikarna: en ruta med träffgrupper (Händelser, Platser, Riken, Krig, Teman) (SETT; k11-005, k2-011)
- Menygruppen Visa (extra nivå före Lager, Teman, Sök) (SETT; k5-003, k6-001, k8-005, k11-004)

### Vad det inte ersätter

- Tid (reglaget, årtal, spela, hoppa, intervall) (k11: egen axel, Jämför två tider under Tid)
- Plats och sökning (Sök blir en toppnivå) (k11: Tid och Sök förblir egna axlar)
- Hemvyn Samtidigt som förstaval: 69 av 106 Visste du?-kort korsar teman (k11-003 (U, revisorn: exakt))
- Källor (ett tryck från varje kort) och Om dina uppgifter (k10, k11: 'heliga')
- Lär (lektioner, Quiz, Dagens fråga, Samtidighetsjakten) (k11; k10 vill ta bort allt utom Gissa först)

### De villkor som k11 sätter (och två till som underlaget visar)

- Temana måste täcka alla händelser. De 22 nuvarande innehåller 906 av 4 366 (20,8 %); kategorin är den enda totala indelningen och åtta teman byggda på de 15 kategorierna ger 100 %. (UPPMÄTT; k11-002 (revisorn: exakt; krig 10,1 %, hälsa 6,7 %, katastrofer 6,8 %, sport 4,9 %, barn 0 %))
- Hemvyn Samtidigt måste finnas kvar och varje tema behöver en rad 'Samtidigt i andra teman': 69 av 106 Visste du?-kort (65 %) har händelser från minst två av åtta teman; flaggskeppet mammut-pyramid ligger i två. (UPPMÄTT; k11-003 (revisorn: exakt))
- En tur får lägga ett enda underlägg: 29 av 33 turer använder bara lager som hör till sitt eget tema; fyra (första och andra världskriget, Indiska oceanens handel, Över Stilla havet) behöver riken under. (UPPMÄTT; k11 (räknat ur de 312 stegen))
- Varje kvarvarande tema ska ha minst en källa innan det visas: 20 av 22 teman har noll poster i sources trots sakpåståenden (fas 1 F-05). Sammanslagning till 8 eller 12 halverar skulden men kräver öppnade källor, inte minnet. (UPPMÄTT; k10-010 (revisorn: 22 teman, 20 saknar sources, alla 22 source-checked))
- Temat bör inte flytta tiden tyst: k2 mätte att Teman hoppar 1325 till 3400 f.Kr. (Språk och skrift) med besked och Tillbaka-knapp, medan Sök (1325 till 1066) och Kom igång (1325 till 1889) hoppar utan besked; k11 skriver att Teknik och medicin hoppar tyst till 7051 f.Kr. (oenighet mellan k2 och k11 om huruvida Teman ger besked). (UPPMÄTT; k2-004, k11)

### Vad det kostar besökaren

- Bara kartan, Behåll mina lager och fri blandning av lager (religion, krigsområden och riken samtidigt) försvinner; ett tema som 'Makt' kan ändå tända tre samtidigt (SETT; k10-003, k11)
- Fyra av åtta teman (Tro, Jorden, Idéer, Uppfinningar) har ingen tur; två av åtta (Idéer, Uppfinningar) har inget kartlager som form, så 'temat som egen form' kräver ny gestaltning (GISSAT; k11 (ur lagerlistan))
- Gammal karta blir svårare att hitta (flyttas under Handel, resor och upptäckter) om den behålls; k10 tar bort den (SETT; k11, k10-006)
- Smalare ingångar: man kan inte längre välja 'Musik' direkt utan filtrerar inom Kultur (k10) (SETT; k10-010)

### Vad det ger

- Val: 85 poster i fyra menyer blir ett val med 12 poster (k10) respektive 111 val/169 ingångar blir 9 (8 teman + hemvy) (k11) (U/S; k10-003, k11-001)
- Tryck till ett tema: 2 i stället för 4-7 (förval 4, enskilt lager 6-7, Sök 4) (SETT; k11 (räknat på träd), k2-006)
- Medeldjup för åtta uppgifter: 3,88 tryck i dag mot 2,5 efter (GISSAT; k11 (efter-siffran räknad, inte mätt))
- Mobilstart: 33 kontroller kan bli 9 om även tid, Visste du?-romber och Händelsevalet förenklas (SETT; k10-001 (räknat ur listan, inte byggt))
- Källskuld: 20 av 22 teman utan källa blir 8-12 teman som alla ska ha minst en (UPPMÄTT; k10-010)

### Där kritikerna är oense

- Antal teman: k10 säger 12 (sammanslagning av de 22 temana), k11 säger 8 (byggda på kategorierna). Det är två olika konstruktioner: k10 bevarar temana, k11 bygger om dem så att de täcker allt. k9 (åtta kategorigrupper) och k1-006 (sju kategorier slås ihop) landar oberoende i åtta.
- Turer: k10 tar bort 16 av 33 (och varnar själv för att fem av nio rikesturer utanför Västeuropa faller), k11 behåller alla som berättelser inne i temana, urvalets utslag B (turer) vill ha en handplockad startrad på 9-12 och ingen raderad.
- Lager: k10 slår ihop 12 bildlager till 1; urvalet behåller alla 12 (A); k11 lägger dem som skikt inne i Jorden/Handel.

### Vad som saknas för att svaret ska vara säkert

- Inget användartest: kortsorteringen och förstavalen (22 celler) är gjorda i huvudet av en läsare (k11, GISSAT); förslagets tryck är räknade på ett träd.
- Ingen historiker eller geograf har prövat temaindelningen (k10 kräver det; urvalets V4: ingen lista är granskad).
- Ingen skiss av 8 temaformer finns (k11: ligger hos Formgivaren/fas 3).
- k13:s jämförelse med andra tjänster är inte körd och ska inte användas som stöd (revisorn).
- Det går inte att säga vilka lager/teman besökare faktiskt använder: ingen användningsdata finns (k10, k11, k12).

Kopplingen till urvalet: ett tema bygger på kategorierna (k11), och urvalet säger A i alla 15, så ett tema döljer ingen händelse; det ändrar hur man väljer, inte vad som finns.

## Filer

- `(arbetsmapp, ej incheckad) fas2-kritik.md`
- `(arbetsmapp, ej incheckad) fas2-kritik.json`
- `(arbetsmapp, ej incheckad) skript-syntes/` (kluster.py, innehall.py, bygg.py)
