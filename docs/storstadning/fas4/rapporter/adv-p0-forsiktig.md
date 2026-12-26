# Djävulens advokat: p0-forsiktig (Dagens sajt, rensad)

Storstädningen (#4572), fas 4. Nyckel adv-p0-forsiktig. Allt är mätt eller sett av mig i Chromium (programvaru-GL, 400x800 touch om inget annat sägs); art anges. Inget i repot rättat. Bevis: `(arbetsmapp fas 4, ej incheckad) bevis/adv-p0-forsiktig-*.png`, skript: `.../f4/adv-p0-skript/`.

## Utslag: **BEHÅLL MED ÄNDRING**

Som svar på huvudfrågan bevisar konceptet bara att ett tema kan vara FÖRSTA valet, inte det ENDA: Sök, årtal, Meny och en hemvy finns kvar, och just där går det sönder (Sök bryter temat, hemvyn är tom, Tillbaka/omladdning ljuger). Som produkt SLÅS det inte ut, eftersom det är den enda varianten som rör så lite att figurer, animationer, källor och data är orörda; de uppmätta golvfixarna (Sök som knapp, Tillbaka, fokusfälla, liggande Hoppa till år, källstatus under datumet, 7 kontroller med ≥44 px) stämmer och går att återanvända. Men det kan inte behållas som det är: (1) hemvyn måste visa händelser, (2) Visste du?-korten måste visas när NÅGON av händelserna ligger i temat eller ges en rad 'Samtidigt i andra teman', annars slocknar produktens idé, (3) temat måste bo i adressen (k=/tema=) och Tillbaka/omladdning får inte ljuga, (4) Sök ska följa eller tydligt lämna temat, (5) lärarverktygen och turerna måste ha ett hem, (6) översättning och historikergranskning av temaindelningen före lansering, (7) Visste du?-kortet i stängt läge ska visa källa eller markera 'källa: öppna'. Utan de sju ändringarna: SLÅ UT. Konceptets styrka är att det är billigt och ofarligt att prova, inte att det svarar på 'ett tema i taget'.

## 1. Mätt själv mot konceptets siffror

| Mått | Mitt | Konceptets | Stämmer |
|---|---|---|---|
| Kontroller vid start, mobil | 8 (7 + globens canvas) | 7 | ja (baslinje 34 mot 33, samma +1) |
| Tryck Hastings med källa | 5 + ett oräknat fokustryck på sökfältet | 5 | ja, med brasklapp |
| Tryck samtidighet | 4 (källstatus +1, källnamn +2) | 4 | ja |
| Tryck tema | 2 (tur och retur 4) | 2 | ja |
| Fri yta vid start | 58,2 % | 58,1 % | ja |
| MB vid start | 10,88 | 10,77 | ja |
| MB värsta uppgiften | 19,5 (Hastings), 19,8 efter alla tre | ej angivet | nej, tyst om |

Fri yta i andra lägen: Sök öppen 10,4 %, Hastings-kort 34,9 %, Visste du? öppet 43,7 %, temaark öppet 8,6 %, tema aktivt 72,1 %. Hastings drar +8,7 MB (sources.json 3,45 MB, religions.json 2,53, platser.json 1,56, handelser-fkr.json 0,69).

## 2. Det som går sönder (allvar 1 värst, 5 smärst)

1. **[2] Hemvyn 'Samtidigt: alla teman' ('Allt på en gång', 4 364) visar noll markörer: tom glob på 1066** (UPPMÄTT)
   - Steg: Start 400x800. Tryck årtalet, skriv 1066, Gå. Mät markörer. Välj sedan Krig och fred, därefter Samtidigt: alla teman igen.
   - Skärm: 1066 i hemvyn: bar glob, inget kort, inga markörer (lager: funfacts, moments; events av). Efter Krig-tema och tillbaka till 'alla teman' försvinner markörerna igen: 'alla teman' visar mindre än något enskilt tema. Baslinjen har samma tomma standard men har Händelser-växeln; konceptet har tagit bort växeln, så alla händelser samtidigt går inte längre att se. Bara 106 Visste du?-kort bär 'samtidigt'.
   - Bevis: adv-p0-forsiktig-35-1066-hemvy.png, adv-p0-forsiktig-36-1066-alla-teman-efter-tema.png, adv-p0-forsiktig-37-baslinje-start.png

2. **[2] Flaggskeppet mammut/pyramid och 68 andra Visste du?-kort försvinner under varje tema** (UPPMÄTT)
   - Steg: Gå till 2550 f.Kr. (kortet syns). Välj Jorden och himlen, sedan Idéer, konst och språk, sedan Makt och riken.
   - Skärm: 'inget Visste du?-kort' i alla tre. Orsak i funfact.js: kort visas bara om ALLA händelser ligger i valda kategorier. Räknat ur data: 69 av 106 kort har händelser i flera av de åtta temana; mammutar är natur (Jorden), pyramiden kultur (Idéer). Konceptets påstående 'kortet ligger kvar i alla teman' stämmer bara för 37 kort, var och ett i exakt ett tema.
   - Bevis: adv-p0-forsiktig-31-mammut-pyramid-under-jorden.png, adv-p0-forsiktig-07-samtidighet-2550.png

3. **[2] Tillbaka efter temaval: knappen och statusraden ljuger, globen är tom** (UPPMÄTT)
   - Steg: Välj Krig och fred (1325). Tryck Tillbaka i webbläsaren.
   - Skärm: Adress och lager återgår (events av, wars av) men knappen säger fortfarande 'Tema: Krig och fred' och raden '17 händelser i temat nära det här året' medan globen är tom. Framåt återställer lagren. Temat finns inte i adressen (bara k=krig).
   - Bevis: adv-p0-forsiktig-11-tillbaka-efter-tema.png

4. **[2] Omladdning och delad länk tappar temat men behåller filter och lager, utan någon kontroll att ta bort dem** (UPPMÄTT)
   - Steg: Välj Krig och fred, ladda om. Öppna även gammal länk #y=500&l=events,religions,areas,routes&k=religion,krig.
   - Skärm: Knappen säger 'Välj ett tema' medan wars/events och krigsfilter är på; efter gammal länk ligger en lagerlegend med 15 rader på 18-34 px över en tredjedel av globen, avskuren i botten, och etiketten 'Välj ett tema'. Lager-panelen är borta, så enda utvägen är Samtidigt: alla teman (provat, fungerar). Dela-knappen är borttagen, och den länk man ändå kopierar bär inte temat.
   - Bevis: adv-p0-forsiktig-12-omladdning-efter-tema.png, adv-p0-forsiktig-13-gammal-lank.png

5. **[2] All ny gränssnittstext är svenska i en 5-språkig app** (SETT)
   - Steg: Öppna med locale en-US och de-DE.
   - Skärm: 'Sök', 'Välj ett tema', åtta temanamn, 'Större text' och statusrad är svenska; resten översätts. Tyska Visste du?-kortet kapas mitt i meningen ('Im selben…'). Konceptet säger själv att det är ej översatt.
   - Bevis: adv-p0-forsiktig-24-start-de-DE.png, adv-p0-forsiktig-24-start-en-US.png, adv-p0-forsiktig-25-temaark-de-DE.png

6. **[3] Sök under ett tema bryter temat: krigsmarkörer under 'Jorden och himlen'** (UPPMÄTT)
   - Steg: Välj Jorden och himlen. Sök, tryck i fältet, skriv Hastings, tryck träffen.
   - Skärm: Kortet öppnas, 1066, röda krigsmarkörer (Stiklestad, Ghana) syns och knappen säger fortfarande 'Tema: Jorden och himlen. 8 händelser'. Utan sökning visar samma tema och år bara natur/klimat/katastrof/rymd-markörer. 'Ett tema i taget' håller inte när Sök finns kvar.
   - Bevis: adv-p0-forsiktig-16-sok-hastings-under-jorden.png, adv-p0-forsiktig-17-jorden-1066-utan-sok.png

7. **[3] Sök innehåller fortfarande de 22 gamla temana och sex andra grupper** (SETT)
   - Steg: Tryck Sök.
   - Skärm: Sök öppnas med grupper 'Teman (22)', 'Länder och landskap (310)', 'Krig (66)', 'Stater och områden (731)', 'Försvunna länder (11)', 'Religioner (28)', 'Resor (24)'. Två temasystem samtidigt (åtta nya, 22 gamla) i samma app; konceptet säger att de 22 försvinner som val.
   - Bevis: adv-p0-forsiktig-02-sok-oppen.png

8. **[3] Tangentbord: 15 Tab till det enda valet på dator** (UPPMÄTT)
   - Steg: 1280x800, Tab upprepat från sidstart.
   - Skärm: globe, årtal, Sök, Meny, sedan nio tabbstopp i Visste du?-kortet, så temaknappen är Tab nr 15 (mobil: 6). Fokusfällan och Esc i temaarket fungerar (provat), fokus återvänder till temaknappen.
   - Bevis: adv-p0-forsiktig-26-dator-start.png, adv-p0-forsiktig-27-dator-tema-tangentbord.png

9. **[3] Källorna kostar 8,7 MB extra: Hastings-uppgiften går från 10,9 till 19,5 MB** (UPPMÄTT)
   - Steg: Hastings med källa, CDP-mätning, tom cache.
   - Skärm: sources.json 3,45 MB, religions.json 2,53 MB, platser.json 1,56 MB, handelser-fkr.json 0,69 MB hämtas vid sökning/källa. På 1,6 Mbit/s skulle bara start ta cirka 54 s (GISSAT, linjär). Det heliga (källan) ligger bakom den tyngsta nedladdningen; konceptet rör den inte.
   - Bevis: adv-p0-forsiktig-05-hastings-kallor.png

10. **[3] Fel nät: lat laddning misslyckas tyst, temat påstår något som inte ritas** (UPPMÄTT)
   - Steg: Ladda sidan, gå offline, välj Tro och berättelser. Separat: kall start offline.
   - Skärm: Förfrågan till data/religions.json misslyckas (requestfailed, pageerror 'Failed to fetch'), knappen säger 'Tema: Tro och berättelser', statusraden '19 händelser', ingen felrad. Kall start offline ger ERR_INTERNET_DISCONNECTED (ingen service worker). Fas 1:s F-03 (evig laddning) är inte rättat.
   - Bevis: adv-p0-forsiktig-23-offline-makt-tro.png, adv-p0-forsiktig-22-offline-tema.png

11. **[3] Skärmläsare: statusraden är en live-region som skrivs om hela tiden under uppspelning** (UPPMÄTT (ändringar), GISSAT (uppläsning))
   - Steg: Välj Krig och fred, tryck Spela, mät 20 s.
   - Skärm: #hg-tema-status (role=status) fick 75 DOM-ändringar på 20 s. Att en skärmläsare läser upp dem: GISSAT, inte provat med riktig skärmläsare. Resten av temaarket har bra semantik (dialog, aria-pressed, listor).
   - Bevis: mätning i logg

12. **[3] 'Större text' förstorar nästan ingenting** (UPPMÄTT)
   - Steg: Meny, Större text. Mät teckenstorlek före/efter.
   - Skärm: Temaknapp och mening 16 till 20 px; Visste du?-kortets text kvar 16 px, Sök/Meny 16, tidsskala 14 och nio synliga textnoder på 12 px. 'Större text' löser alltså inte det fas 2 pekade på.
   - Bevis: adv-p0-forsiktig-32-stor-text-start.png

13. **[3] Små tryckytor så fort något finns på globen** (UPPMÄTT)
   - Steg: Hastings 1066 och gammal länk.
   - Skärm: Cirka 19 klustermarkörer 28x28 px, etiketter 24 px höga, källänk 18 px, Rapportera faktafel 34 px, Gå 43x40, Välj tidsintervall 24 px, legendrader 18 px. '0 under 44 px' gäller bara startvyn.
   - Bevis: adv-p0-forsiktig-04-hastings-kort.png, adv-p0-forsiktig-13-gammal-lank.png, adv-p0-forsiktig-06-hoppa-till-ar.png

14. **[4] Temaknappen kapas på 400 px för två av åtta teman** (UPPMÄTT)
   - Steg: Välj Handel, resor och upptäckter respektive Människan: ursprung, vardag och lek.
   - Skärm: scrollWidth > clientWidth i båda ('Tema: Handel, resor och upp…').
   - Bevis: adv-p0-forsiktig-22-offline-tema.png, adv-p0-forsiktig-39-temaknapp-manniskan.png

15. **[4] Tillbaka efter Hastings: ett tryck stänger kortet och backar året, andra trycket gör inget synligt** (UPPMÄTT)
   - Steg: Sök Hastings, träff, Tillbaka, Tillbaka.
   - Skärm: Första Tillbaka: kortet stängs OCH året går från 1066 till 1325 (markörerna bort). Andra Tillbaka: samma adress och vy (hist 4 oförändrad), alltså ett dött tryck. Rimligt men oförklarat; 'Tillbaka stänger översta ytan' är inte hela sanningen.
   - Bevis: mätning i logg

16. **[4] Liggande 800x400: temaarket visar 7 av 9 rader** (SETT)
   - Steg: Rotera, tryck Välj ett tema.
   - Skärm: Sista raden kapas vid skärmkanten, arket scrollar (overflow auto). Hoppa till år ryms (Gå i bild, provat). 320x568: arket scrollar (823 av 522 px) men fungerar.
   - Bevis: adv-p0-forsiktig-19-temaark-400x800-landscape.png, adv-p0-forsiktig-20-hoppa-400x800-landscape.png

17. **[4] 400 % zoom (320x256): Visste du?-handtaget överlappar temaknapp och Spela, globen ryms inte** (UPPMÄTT/SETT)
   - Steg: Viewport 320x256.
   - Skärm: DOM-överlapp ff-handle x hg-tema-knapp och x btn-play; visuellt en tunn list ovanför knappen och en avskuren glob. Sidoscroll noll vid 320x568, 400x800 liggande och 200x400.
   - Bevis: adv-p0-forsiktig-18-start-320x256-400procent.png

Klarade provet: Snabba tryck (dubbelklick på tema, Sök+Meny+tema i följd, åtta temabyten i rad): ingen kvarglömd yta, inga konsolfel, bara en yta öppen åt gången. 400 px, 320 px och 200 px: ingen sidoscroll, 0 konsolfel. Tangentbord inne i temaarket: Tab cirklar, Esc stänger, fokus tillbaka till knappen. Ej provat: riktig telefon, riktig skärmläsare, annan webbläsare, pekfördröjning, svep, tryckning med stora fingrar, prefers-reduced-motion, tema i 4 andra språk, bildfrekvens.

## 3. Källpolicyn (skeptikern)

- KLART: Varje icke-utkast-händelse har källor: 0 av 4 365 utan sources, 0 okända käll-id, två-källor-poster har alltid minst två skilda id (räknat i data/events.json). Arkets mening 'Varje händelse har en källa' är sann. Hastings visar 'Källor och osäkerhet · 2 källor · Händelsen: två källor stämmer' efter 3 tryck och källnamn med länk efter 4.
- BRIST 1 (inom ett tryck): Visste du?-kortets påstående står alltid läsbart på startskärmen (stängt läge, tre rader) UTAN källa eller status. Status kräver ett tryck till (öppna kortet), källnamn ett till. Originalet visade i stängt läge bara 'Visste du? N', så konceptet ökar mängden osourcad text i förstaläget. Ändrar inget i datan, men bryter 'varje visad uppgift har en källa inom ett tryck' på strikt läsning.
- BRIST 2 (säkrare än källan): Startkortet säger 'Samma år grundas Tenochtitlan' utan 'cirka', medan händelsen har edtf 1325~ (osäkert årtal). Mammutkortet 'De försvinner först runt 2000 f.Kr.': händelsens startår 2999 f.Kr. är enligt händelsens egen not en visningsgräns, inte en källuppgift, men det syns inte i kortet.
- BRIST 3 (temana saknar källa): de åtta temana är en redaktionell indelning utan egen källa (fas 1 F-05). Siffrorna 908, 661 ... presenteras som fakta. Rubriker lovar mer än data: 'Krig och fred' är kategorin krig (bara 19 av 661 har fred/avtal i titeln), 'Tro och berättelser' är kategorin religion (inga berättelser/myter som egen grupp). Historikern har inte granskat indelningen.
- BRIST 4 (antal): arket säger 4 364 och 504 (Jorden); data har 4 365 och 505 icke-utkast. Litet, men 'Antalet är händelser i datan' bör då stämma exakt.
- BRIST 5 (tema-etiketten ljuger): efter Tillbaka eller omladdning står ett tema på knappen som inte gäller, se brott 3 och 4. Det är inte en källpolicybrott men ger en säkrare-än-sanningen-känsla ('17 händelser i temat' när 4 syns).
- OBS beroende: de två källorna för 'two-sources' är ofta Wikipedia + Wikidata, vilket policyn tillåter men som inte är oberoende i praktiken (ej granskat här).
- Inget i konceptet lägger till fakta, bilder eller data: ingen licensfråga uppstår.

## 4. Åtta besökare

- **11-aring**: delvis. Inga turer, inget quiz, ingen Dagens fråga; hemvyn är en tom glob utan kort på de flesta år. Temanamn som 'Idéer, konst och språk' och 'Människan: ursprung, vardag och lek' är abstrakta, arket har nio textrader. Första-meningen hjälper. GISSAT (ingen riktig 11-åring), grundat på uppmätt tom hemvy och borttagna turer.
- **tonaring**: ja. Sök syns, Spela, ett tryck till tema, 400 px fungerar. Tappar Platt karta, Dela, quiz. Bryr sig om att hemvyn är tom: GISSAT.
- **foralder_mobil**: ja, med tapp. Tre uppgifter går (5/4/2). Förlorar Dela (länk till barnet) och turer att läsa tillsammans; delad länk bär inte temat (brott 4).
- **pensionar**: delvis. Årtalet och Hoppa till år med f.Kr./e.Kr. finns; stegknapparna +/-1, 10, 100 är borta, bara drag, Spela och skriva. 'Större text' förstorar bara temaknappen (16 till 20 px), 9 texter på 12 px, markörer 28 px. Tap-målen i startvyn är alla minst 44 px. Inte provat med riktig person.
- **larare_projektor**: nej. Menyn (8 poster, uppmätt) saknar För lärare (21 lektioner, quiz, jakt, utskrift, presentation), Platt karta, Jämför två tider och Dela/QR. Hemvyn är tom glob. Fyra av åtta teman saknar tur och turerna är borta. 1280x800 fungerar tekniskt (13-17 kontroller) men det finns ingenting att undervisa med. Projektorupplösning 1024x768 ej provad.
- **skeptiker**: ja, med invändningar. Kan kolla en källa på 4 tryck och ser 'Kontrollen gäller källorna, inte om historien är säker'. Invändningar: temaindelningen saknar källa, startkortet har påståenden utan källa, 'samma år grundas Tenochtitlan' utan osäkerhet, tema-etikett som ljuger efter Tillbaka, laddar 3,4 MB sources.json för att visa en källa.
- **ej_svensk_lasare**: nej, delvis. Det enda valet ('Välj ett tema'), Sök, åtta temanamn och Större text är svenska i en och de (SETT). Ikoner, Spela, tidsreglaget och kortets innehåll är översatta. Man kan snurra och spela men inte välja tema på ett begripligt sätt.
- **skarmlasare**: delvis (ej provat med riktig skärmläsare). Bra: dialog med rubrik och Stäng, listor, aria-pressed, fokusfälla, Esc. Dåligt: 15 Tab till temaknappen på dator, live-region som ändras 75 ggr/20 s under uppspelning, globens långa etikett, årtalsknappens namn är bara '1325'. Globen är i praktiken visuell; utan markörer finns nästan inget att läsa i hemvyn utom Visste du?-kortet.

## 5. Vad man förlorar mot dagens sajt

- Händelser-växeln: alla händelser samtidigt går inte att tända; hemvyn visar noll markörer och bara 106 kort bär samtidigheten. Kostnad: hög (produktens idé).
- Turer (33) som ingång: 29 guidade berättelser och 4 källkritikturer; fyra av åtta teman (Tro, Jorden, Idéer, Uppfinningar) har aldrig haft tur. Kostnad: hög för barn och lärare.
- För lärare: 21 lektioner, quiz, jakt, utskrift, presentation, QR. Kostnad: total för lärare.
- Lager och 8 förval: ingen blandning (religioner + riken, riken + handel). Fyra gamla lagerkombinationer finns bara som ett tema med ett lager.
- Kategoriknappar: ingen filtrering på Sport, Musik eller att kombinera två kategorier, vilket även gör att mammut/pyramid-kortet inte kan nås under något tema.
- 22 gamla teman (t.ex. Språk och skrift, Teknik och medicin): ersatta av åtta kategorigrupper utan källa; delvis kvar inne i Sök (Teman 22).
- Platt karta, Gammal karta, Jämför två tider: projektor, kartläsning och 'samma plats, två tider'. Hela Tid-axeln 'Jämför' borta.
- Stegknapparna -100...+100, hastighet, skalval: finmotorik och förutsägbar tidsstyrning; kvar är drag, Spela, Hoppa till år.
- Visste du?-romberna på tidslinjen (12 kontroller): sättet att hitta samtidiga ögonblick utan att spela eller slumpa. Kvar: Hoppa till 491 f.Kr.-knappen.
- Dela, Börja om, Kom igång, Dagens citat, kaffe-länken, Sök-flikar, Språk i toppraden.
- Allt detta är bara dolt i kopian; om det byggs på riktigt raderas det (8-10 dagar, GISSAT) och förloras då, annars förblir laddvikten 10,9 MB.

**Värsta fallet:** Byggs det som det står: besökaren landar på en bar glob (hemvyn visar inga markörer vid de flesta år), väljer ett tema och förlorar då det som gör sajten unik: det flaggskeppskort som jämför pyramider och mammutar syns under inget tema (69 av 106 kort döljs), samtidigt som lärarna förlorar alla lektioner och turerna försvinner. Tema-etiketten kan ljuga efter Tillbaka och omladdning, delade länkar tappar temat, Sök bryter temat, och all ny text är svenska i en femspråkig sajt. Om koden sedan raderas går berättelser, lektioner och lager förlorade för 8-12 + 8-10 arbetsdagar; om den inte raderas blir laddvikten 10,9 MB (19,5 MB för en källa) oförändrad, alltså ingen vinst på det som konceptet inte löser. Det värsta är att DasKrokodil tror att 'ett tema' är bevisat som enda val, när konceptet behåller Sök, tid, Meny och en hemvy bredvid.

## 6. Idéer värda att rädda även om helheten slås ut

- Sök som synlig toppknapp med ord och ikon (ett tryck i stället för tre).
- Temaarket som en lista med räknade rader (namn, antal, kategoriprickar) där valet ersätter det förra och 'Samtidigt: alla teman' ligger överst.
- Åtta teman byggda på de 15 kategorierna som täcker alla icke-utkast-händelser (summa 4 364 av 4 365 i data); kräver historikergranskning och källa åt temat (F-05).
- Tillbaka stänger översta ytan i stället för att lämna sidan, tillsammans med fokusfälla och Esc i dialogerna (båda provade): men temat måste synkas med historiken.
- Källraden 'Källor och osäkerhet · 2 källor · Händelsen: två källor stämmer' direkt under datumet i faktarutan: källstatus syns efter 3 tryck, utan scroll.
- Hoppa till år som rymmer liggande 800x400 med Gå i bild.
- Platt Meny med 8 poster (Språk, Större text, Hjälp, Om, Källor, Inställningar, Om dina uppgifter, Skicka förslag), förutsatt att För lärare och Dela får en egen ingång.
- En mening om vad sajten är vid första besöket ('Dra i tiden och se vad som hände samtidigt i världen.').
- Alla kontroller i startvyn minst 44 px och 0 sidoscroll vid 320/400/200 px.
- Visste du?-kortet som litet läsbart kort som inte täcker globen under uppspelning: kortet bytte efter cirka 8 s i mätningen (pyramidkortet 3,4 s till 11,6 s vid ungefär 16 år/s), så det 'flyger inte förbi'. Behåller man det bör källstatus följa med.

## Ej provat
riktig telefon och riktig GPU, riktig skärmläsare, annan webbläsare än Chromium, användare/barn, svep och pekfördröjning, fr och es (bara en och de), tema i alla språk, 1024x768 projektor, prefers-reduced-motion, bildfrekvens (programvaru-GL).
