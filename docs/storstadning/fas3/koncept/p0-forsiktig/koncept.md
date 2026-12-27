# Dagens sajt, rensad (p0-forsiktig)

Storstädningen (#4572), fas 4. Försiktigt koncept: en fristående ÄNDRAD KOPIA av appen (aldrig ihopslagen med repot). Körs på http://localhost:8841/index.html (server startas med `cd (arbetsmapp fas 3, ej incheckad) p0-forsiktig && python3 -m http.server 8841`). Allt nedan är UPPMÄTT med skript om inget annat står; GISSAT och EJ PROVAT är utmärkta.

## Mening (30 ord eller färre)

Samma glob och tidslinje som i dag, men med ett enda första val: åtta teman byggda på kategorierna, en platt meny, Sök överst och golvfelen rättade.

## Det vilda

Det mest vågade i detta försiktiga koncept: Lager, förval, kategoriknappar, Turer och de 22 gamla temana försvinner som val och ersätts av åtta teman byggda på kategorierna, och Visste du?-kortet pausar inte längre uppspelningen på mobil, så Spela rullar på utan att täcka globen.

## Vad besökaren ser

- Mobil vid start: årtal, Sök, Meny, ett kort med Visste du?-rad (två till tre rader text, ingen extra tryck för att läsa), en bred knapp "Välj ett tema" med Spela bredvid, och tidsreglaget. Första besöket: en mening ovanför knappen ("Dra i tiden och se vad som hände samtidigt i världen.", appens egen text brand.tagline), som försvinner när man gör något och inte kommer tillbaka. På stor, hög dator står samma mening redan i sidhuvudet, så raden döljs där.
- "Välj ett tema" öppnar ett ark med nio rader: "Samtidigt: alla teman" (hemvyn, nollställer) och de åtta temana, var och en med namn, antal händelser (räknat ur data/events.json vid start) och vilka kategorier den innehåller (med kategoriernas färgprickar). Ett tema ersätter det förra och lägger aldrig ovanpå. Knappen visar sedan "Tema: Krig och fred"; under den en rad "17 händelser i temat nära det här året", eller, när det inte finns någon, "Gå till närmaste: <år>". Temat flyttar inte tiden av sig själv.
- Meny är en platt lista med 8 poster: Språk, Större text, Hjälp, Om projektet, Källor, Inställningar, Om dina uppgifter, Skicka förslag (i dag 19 poster i 5 grupper, 24 tryckytor).
- Faktarutan: ett enda mörkt kort för alla tidsåldrar (de 16 ramarna är avstängda), och raden "Källor och osäkerhet · 2 källor · Händelsen: två källor stämmer" ligger direkt under datumet, inte efter scroll.

## Temaindelningen (åtta teman, alla 15 kategorier, varje kategori i exakt ett tema)

Ur k11 (informationsarkitekten). Antalet är de händelser i data/events.json som appen läser in och räknar som visbara (4 364 av 4 366 poster; resten är utkast eller visas inte). Summan av de åtta temana är 4 364, alltså alla visade händelser.

| Tema | Kategorier (id) | Händelser | Lager temat tänder utöver händelser |
|---|---|---|---|
| Makt och riken | civilisationer | 908 | areas (riken) |
| Krig och fred | krig | 661 | wars |
| Tro och berättelser | religion | 298 | religions |
| Handel, resor och upptäckter | ekonomi, upptackter | 435 | routes |
| Människan: ursprung, vardag och lek | manniskan, sport, barn | 303 | spread |
| Jorden och himlen | natur, klimat, katastrofer, rymden | 504 | inga |
| Idéer, konst och språk | kultur | 772 | inga |
| Uppfinningar och hälsa | vetenskap, halsa | 483 | inga |

Ett tema = `panel.setFilters(kategorierna)` + händelselagret på + temats lager, och alla andra styrda lager av. Inga nya fakta, inga nya kategorier; indelningen är en visningsgruppering och ändrar inte datamodellen (kategoriändring kräver DasKrokodils ok, och det görs inte här). Visste du?-korten ligger kvar i alla teman (de filtreras av samma kategorier). Namnen och radetiketterna är ny UI-text på svenska; översättning till en, de, es och fr behövs (se andringar.md).

## Slaktlistan (borttaget i kopian, ytor döljs; koden finns kvar)

1. Händelser-växeln i toppraden (och halva pillret Samtidigt/Händelser): markörerna är alltid på i ett tema.
2. Turer-knappen och hela turmenyn (33 turer).
3. Lager-panelen och de 8 förvalen (Meny, Visa, Lager).
4. Teman-menyn med 22 teman (ersatt av åtta kategoriteman).
5. Kategoriknapparna i Samtidigt-panelen och i Lager (15 knappar).
6. Menygruppen Karta: Glob/Platt karta, Gammal karta, Jämför två tider.
7. Menyposterna Kom igång, För lärare (lektioner, quiz, jakt, utskrift, presentation), Dagens citat, Dela, Bjud på en kaffe, Börja om, och alla fem grupprubriker.
8. Dagens citat-raden under årtalet.
9. Startlappen Börja här.
10. Tidsreglagets steg −100, −10, −1, +1, +10, +100 och hastighetsknappen, skalvalet (två knappar) och teckenraden "Tecken".
11. Alla Visste du?-romber och klungor på tidslinjen (12 kontroller på mobil).
12. Flikarna och raderna Ordna och Gruppera i Sök (11 flikar blir en ruta med grupperade träffar).
13. Raderna "Visa stater och områden" och "Fler lager" under Visste du?-kortet, samt scale-notisen och kartnoten under tidsreglaget.
14. Språkknappen i toppraden (flyttad till Meny som rad).

Ej gjort av det Slaktaren föreslog: ingen kod, data eller bilder är raderade (kravet var att dölja i kopian), så laddvikten är oförändrad. Provlägen, figurer, animationer, jordens läge, spel och Tidsresenär är inte rörda (de når ändå inte produktion).

## Hur de tre uppgifterna går till (400 x 800, tryck räknade som i fas 0: ett tryck, en skrivning eller en scroll = 1)

1. Hastings 1066 med källa, 5 tryck (i dag 9): Sök (1), skriv "Hastings" (2), träffen "Slaget vid Hastings" (3; här står redan "Källor och osäkerhet · 2 källor · Händelsen: två källor stämmer" under datumet), tryck raden (4), källänken Battle of Hastings – Wikipedia (5; länken öppnar en ny flik, externa sidor laddades inte). Källstatus syns alltså efter 3 tryck, sidans källa efter 4. Bild: bevis/mobil-03-hastings-kort.png, mobil-04-hastings-kallor.png, dator-04-hastings-kallor.png.
2. Samtidighet, pyramiderna och mammutarna, 4 tryck (i dag 4): årtalet (1), skriv 2550 (2), f.Kr. (3), Gå (4). Visste du?-kortet "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön …" står då läsbart i kortet utan ett femte tryck (hur de 4 trycken i fas 0 slutade, och om kortet då var läsbart, vet jag inte; i originalet visas bara "Visste du? 1" i stängt läge). Samma antal, men läsbart direkt. Bild: bevis/mobil-05-samtidighet.png.
3. Ett tema från start till slut, 2 tryck till ett aktivt tema (i dag 4): "Välj ett tema" (1), "Krig och fred" (2); året sattes till 1066 med skript, så att Europa syns (det räknas inte som tryck). Tillbaka till hemvyn är 2 tryck till (Byt tema, "Samtidigt: alla teman"), alltså 4 tur och retur. Bild: bevis/mobil-02-temaval.png, mobil-06-tema-krig.png. Sök med träffar: bevis/mobil-07-sok-rom.png.

Samma tre uppgifter gjordes på 1280 x 800 med samma antal tryck (bevis/dator-*.png). Konsolfel: 0 på 400 x 800 och 1280 x 800 i alla fyra körningar (bevis/bevis-resultat.json).

## Före/efter

| Mått | I dag | Detta koncept | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400 x 800 | 33 (14 under 44 px) | 7 (0 under 44 px); mål var högst 5, se nedan | uppmätt (skript/mat.js) |
| Synliga kontroller vid start, dator 1280 x 800 | 82 (fas 0) | 13 (4 under 44 px: länkarna i det öppna Visste du?-kortet) | uppmätt |
| Tryck: Hastings med källa / samtidighet / tema | 9 / 4 / 4 | 5 / 4 / 2 | uppmätt |
| Andel fri glob, mobil start (träffprov, 80 000 punkter) | 53,4 % | 58,1 % | uppmätt |
| Andel av globen som inte täcks av kontroller / kontroller, paneler och text | 74,5 % / 49,7 % | 81,3 % / 51,4 % | uppmätt |
| Laddvikt vid första besök (236 resurser, ingen komprimering lokalt) | 10,76 MB (235) | 10,77 MB (236), oförändrad | uppmätt |
| Meny, poster | 19 (5 grupper) | 8 (inga grupper) | uppmätt |
| 400 px utan sidoscroll | ja | ja (start, temaark, Meny, Källor, Större text) | uppmätt |
| Tangentbord | ja | ja, Tab når globen, årtal, Sök, Meny, Visste du?, tema, Spela, tidsreglage; Esc stänger ark och dialoger | uppmätt |

Varför 7 och inte 5: de sju är årtal, Sök, Meny, Visste du?-kortet (handtaget), Välj ett tema, Spela och tidsreglaget. Går man ner till fem måste ett av dem bort: Spela eller Visste du? kan ligga inne i temaarket, men då försvinner uppspelningen eller samtidighetsraden från första skärmen. Jag valde att behålla dem.

Fri yta ökade bara lite: kontrollerna minskade kraftigt, men Visste du?-raden fick tre rader text (för att samtidigheten ska synas utan tryck) och temaraden med Spela är en 48 px hög rad. Ingen bildfrekvens bedömd.

## Källor

Inget i källpolicyn är rört. Varje visad uppgift är en befintlig händelse eller ett befintligt Visste du?-kort med sina källor. Temat är ett filter över kategorierna och lägger inga påståenden till. Antalet per tema räknas ur data/events.json vid start. Källstatusraden ligger nu direkt under datumet i faktarutan (samma element som förut, flyttat), alltså inom ett tryck. Texten "Antalet är händelser i datan. Varje händelse har en källa; öppna en händelse och tryck Källor." i temaarket är en UI-mening, inte en uppgift. Jag har inte lagt in en enda ny händelse eller fakta.

## Fynd ur fas 1 och fas 2 som konceptet löser

- Tillbaka stänger översta ytan (meny, dialog, ark, faktaruta) i stället för att lämna sidan: provat med Meny + Källor + Tillbaka (båda stängs, sidan står kvar) och temaarket + Tillbaka.
- Fokusfälla i dialogerna Källor, Hjälp, Inställningar, Om, Integritet, förslagsformuläret och temaarket (Tab cirklar inom dialogen, fokus går till Meny efter Esc): provat för Källor och Hjälp, 14 Tab i rad. Lager är borttaget som yta, så fällan där behövs inte.
- Hoppa till år ryms i liggande telefon (800 x 400): rutan 172 px hög i stället för 431 px, "Gå" syns, epokraden döljs i det läget.
- Sök är en synlig toppknapp med ord och ikon (ett tryck i stället för tre).
- Sajten säger vad den är: en mening vid första besöket på mobil (och i sidhuvudet på dator).
- Större text på mobil: knappen "Större text" i Meny (1,25 gånger), ingen sidoscroll vid 400 px. Appens "Stor text" gällde bara från 900 px.
- Visste du?-kortet täcker inte globen under uppspelning: kortet står som ett litet kort med läsbar text (tre rader), och Spela pausar inte vid nya kort. Provat med 12 s uppspelning från 1800 (kortet stängt hela vägen, höjd 127 px).
- Visste du?-kortet i stängt läge är 44 px högt (var 36 px); inga kontroller under 44 px på mobil vid start.
- Sök-flikarna, Ordna och Gruppera borta (en ruta med grupperade träffar).
- Menyn är en platt lista (fynden om att Meny, Visa, Sök är tre nivåer ner).
- Källstatus inom ett tryck från faktarutans första bild.
- Slaktarens mål "33 kontroller blir 9": här 7.
- Formgivarens riktning A, delvis: ett faktakort för alla tidsåldrar (de 16 ramarna avstängda), en kantlinje och en skugga på korten, 8 px hörn, Instrument Sans för all text och IBM Plex Mono bara för årtal och mått (alla gamla mono-etiketter blev Instrument Sans med tabellsiffror), skuggorna på korten är en och densamma.

## Fynd som konceptet INTE löser

- Laddvikten (10,77 MB, 236 resurser) är oförändrad; den kräver att kod och data raderas (Slaktarens 40 procent död kod, 1 037 bilder, de 22 provlägena).
- Visste du?-kortet är kvar som pergamentkort (ljust), så Formgivarens "ett kort" är bara uppfyllt för faktarutan; att göra det mörkt kräver att ett tjugotal hårdkodade färger skrivs om.
- Formspråkets övriga mått (30 typstorlekar, 32 radier, 56 skuggor, 140 hexvärden) är inte sanerade; bara de ytor jag rör har fått A:s regler.
- Evig laddning (F-03), källkontrollerad med 0 källor (F-04), Skicka förslag som 67 px remsa (F-18) och språk de, es, fr (13,9 MB): inte rörda eller provade.
- Temana saknar egna källor i dag (F-05): konceptet bygger dem på kategorierna, vilket gör att varje händelse i temat har sin källa, men själva urvalet har ingen redaktionell källa.
- Fyra av åtta teman (Tro, Jorden, Idéer, Uppfinningar) har ingen tur (turerna är borta som val); ett tur-hem finns inte. Lärarverktygen (lektioner, utskrift, QR, quiz) är dolda: det är en verklig kostnad för lärare.
- Den gamla kartan, Platt karta och Jämför två tider går inte att nå; riken och religioner går bara att nå via sina teman.
- En del av layouten med två språk är inte provad (de/es/fr: längre ord i temaraderna).
- "Schematiska banor … Stanna banorna" (rymdbanor) syns fortfarande efter 1957 i övre vänstra hörnet; jag hann inte dölja den.
- Skärmläsare, riktig GPU, riktig telefon, användartest: ej provat.

## Risker

- Tillägget lutar sig mot appens inre delar (window.__koncept, ff.minimized, layers.set och onChange, panel.setFilters). En riktig bygge skulle göra temat till en egen modul med eget tillstånd i store.
- Tillbaka-hanteringen lägger en egen post i historiken när en yta öppnas och tar bort den när ytan stängs på annat sätt; den bygger på address.js flush och popstate-ordningen. Kanter (snabbt Tillbaka efter en vybyte, flera ytor, delade länkar) är inte uttömmande provade.
- Faktarutans källrad flyttas med JS (details:has(.review-badge)); ändras faktarutans markup slutar flytten fungera (då ligger raden kvar nedtill, ingenting går förlorat).
- Uppspelningen pausar inte längre vid Visste du?-kort på mobil: det kan kännas som att samtidighetsögonblicket "flyger förbi"; Inställningar har kvar valet.
- Alla 8 teman är visningsgrupperingar av kategorier; DasKrokodil kan vilja ha en annan indelning (till exempel Sport i ett eget tema).
- Ny UI-text finns bara på svenska i prototypen.

## Vad som inte provades

Skärmläsare, riktig mobil, pekfördröjning och svep, de, es och fr, alla andra skärmstorlekar än 400 x 800, 1280 x 800 och en liggande 800 x 400, Platt karta (dold), lektionsläge och turer (dolda), delade länkar med l= och k= från det gamla systemet (de gamla lagernycklarna i adressen sätter fortfarande lager direkt och kan ge lager utan tema), bildfrekvens, användartest, utskrift, mörkt och ljust läge (bara mörkt finns), Hoppa till år i liggande på riktig telefon. Jag hann inte: dölja rymdbanornas not, göra Visste du?-kortet mörkt, mäta före och efter för fokusfällan (jag mätte bara efter), eller bygga en separat hemvy för Samtidigt.

## Kostnad att bygga på riktigt (GISSAT)

Cirka 8 till 12 arbetsdagar för denna försiktiga version utan att radera kod: ett temalager och en temadata-fil (1 till 2 dagar), temaark och temarad som riktiga komponenter med fem språk (2 dagar), platt meny och Sök som toppknapp i riktig kod i stället för CSS-dolt (1 dag), golvrättningarna Tillbaka, fokusfälla, liggande Hoppa till år och Större text på mobil med tester (2 till 3 dagar), uppdaterade tester och mobilprov (2 dagar), historikerns granskning av temaindelningen och översättningspass (1 dag). Slaktarens fulla radering av död kod och data, som är det som sänker laddvikten, kommer ovanpå (GISSAT 8 till 10 dagar till).
