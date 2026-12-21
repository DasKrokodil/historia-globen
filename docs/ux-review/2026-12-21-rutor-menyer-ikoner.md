# Rutor, menyer, texter och ikoner (granskning 2026-12-21)

Granskat på `main` 9899e3033 (efter #4296, kortet "Om dina uppgifter") av fyra agenter på dator 1280×800, mobil 400×800, iPad 1024×768 och liggande telefon 844×390. **Granskarna är agenter. Alla fynd är hypoteser tills riktiga användare bekräftar dem.** Rapporterna i sin helhet:

- [texter.md](2026-12-21-rutor-menyer-ikoner/texter.md): T-01–T-34, de 10 sämsta texterna
- [samtidigt-oppna.md](2026-12-21-rutor-menyer-ikoner/samtidigt-oppna.md): S-01–S-13, alla 182 par av rutor per skärm
- [layout-menyer.md](2026-12-21-rutor-menyer-ikoner/layout-menyer.md): L-01–L-22, förslaget till menyträd
- [ikoner.md](2026-12-21-rutor-menyer-ikoner/ikoner.md): I-01–I-14, ikonlista till #4262

Skärmbilder: grenen `skarmbilder`, mappen `textgranskning-2026-12-21/`.

## Sammanfattning

1. Svenskan är i stort sett ren. Ingen intern jargong som "EDTF" eller "source-checked" syns. Det som stör är att samma ord betyder flera saker ("Händelser", "Lager", "Upptäcktsresor", "Lämna"), och att det finns några tekniska rester (en filsökväg i Källor, "fun fact", ISO-datum).
2. Rutorna krockar. Förslagsformuläret är inte modalt, Esc stänger fel ruta, Följ-fältet ligger ovanpå Hjälp och Hoppa till år släpper igenom texten under sig. Det är buggar som inte behöver beslut.
3. På mobil lämnar varje meny och dialog 7–8 % av globen synlig. Samtidigt och Visste du? kan vara uppfällda samtidigt, vilket det beslutade "en sak i taget" (#4203) inte ska tillåta.
4. Övre högra hörnet har 11 val på tre rader. Mycket av det löses redan av #4261, #4262 och #4210. Granskarna föreslår ett menyträd i två nivåer att bygga in i #4261.
5. Det saknas logga, delningsbild (`og:image`), webbmanifest och `theme-color`. Länken ser tom ut när den delas.
6. Förklarande brödtext står i monospace och är ofta för lång. Typsnittet tas i #4210, men längden behöver ett eget pass.

## Fynd per tema

Allvar 1–3 (3 = allvarligast), kostnad liten/medel/stor. Id:na är granskarnas. Fynd som redan har ett issue står med dess nummer.

### 1. Avslutsord och begrepp

- **T-01 Avslutsknapparna** heter "Lämna …", "Avsluta jakten", "Avsluta presentationsläge", "Tillbaka till globen", "Stäng X", ×, "Dölj" och "Avbryt". "Lämna" används också för "Lämna förslag", där det betyder skicka in. **Obs:** ordformen "Lämna …", även "Lämna Följ", beslutades 2026-12-20 (#4208). Granskarens förslag "Sluta följa Mali" (T-02) går emot det beslutet och tas inte upp igen nu. Resten av T-01 är förenligt med #4208: "Lämna …" när ett läge tar slut, "Stäng" för ×, "Dölj" bara för det som går att visa igen och "Skicka förslag" i stället för "Lämna förslag".
- **T-03, T-04, L-01 "Händelser"** betyder fyra saker: växeln, listan, en kategori i Sök och följ och ett lager. Märket "av" läses som "Samtidigt av" eller "Händelser av vad?". Växeln är beslutad i #4202 och märket finns med i #3641. Förslaget är att byta namn på växeln till **"Markörer"**, men modellen behålls. Granskarens idé att ta bort knappen (L-01) går emot #4202.
- **T-05** Den tomma Samtidigt-listan förklarar ett internt undantag om Visste du?-markeringar. Stryk det stycket.
- **T-06** Kortet säger "RIKE", filtret "Stater och områden" (beslut #3617). Kortrubriken bör följa #3617. Att riket heter både "Mongolväldet" och "Mongolriket" gäller data och hör till en datagranskning, inte hit.
- **T-07** "fun fact" står i Inställningar, Källor och För lärare. Skriv "Visste du?-kort".
- **T-08, L-04** Knappen heter "Lager" men panelen "Förval: vad vill du se på kartan?". "Förval" är beslutat som ord för själva förvalen (#3617), men rubriken kan ändå heta som knappen.
- **L-02** "Upptäcktsresor" betyder tre saker: en kartstil, en kategori och en tur. Se #3641.
- **T-10, T-11** "Nästa" betyder tre saker. Kom igång har både × och "Hoppa över", som gör samma sak.

### 2. Vilka rutor som får vara öppna samtidigt

Granskaren prövade alla par av 14 rutor på fyra skärmar. Startläget lämnar 61 % av globen fri på dator, 67 % på mobil, 59 % på iPad och 34 % i liggande läge.

Fynd:
- **S-01** Esc stänger den äldsta rutan i stället för den senast öppnade (bugg).
- **S-02** Förslagsformuläret är inte modalt. Andra rutor öppnas bakom det och texten lyser igenom (bugg).
- **S-03, S-09** Hoppa till år stänger inte Samtidigt eller korten, och bakgrunden är genomskinlig. På mobil blir 10 % av globen fri (bugg).
- **S-04** På mobil täcker Lager, Teman, Sök och Turer 92 % av globen, så man ser inte vad valet gör. Det är ett tillägg till #4261.
- **S-05** På mobil och iPad kan Samtidigt och ett uppfällt Visste du? vara öppna samtidigt (14 % fri på mobil). Det bryter mot #4203 (bugg).
- **S-06, L-12** På dator visar Visste du? och Samtidigt samma händelser bredvid varandra, och 39 % av globen blir fri.
- **S-07** På dator blir Samtidigt-knappen mässingsfärgad men panelen syns inte när ett kort är öppet (bugg).
- **S-08** Följ-fältet ligger ovanpå Hjälp-dialogen och döljer text (bugg).
- **S-10** Fokus hamnar på Mer i stället för i den dialog som öppnats (bugg).
- **S-11, L-22** Liggande telefon hör till #4204. Se även PR #4294 (#4193).
- **S-12, S-13** En öppen meny eller ett kort döljer knapparna på mobil. Det är acceptabelt om regeln säger det.

**Föreslagen regel, en per skärm.** Rutorna delas i läsrutor (Samtidigt, händelsekort, platskort, Visste du?, turkort), val (Lager, Teman, Turer, Sök, Hoppa till år, Meny) och dialoger (Hjälp, Inställningar, Lektion, Förslag, Källor).

| Skärm | Högst samtidigt | Hur |
|---|---|---|
| Dator ≥ 1280 px | 2 | En läsruta till höger plus Visste du? till vänster, eller en meny. Meny och dialog stänger läsrutan. Under cirka 1400 px fälls Visste du? ihop till pillret när Samtidigt öppnas. |
| iPad 1024 px | 1 | En läsruta, en meny eller en dialog. Visste du?-fliken stänger Samtidigt och tvärtom. |
| Mobil 400 px | 1 | En ruta åt gången. Visste du? är ett handtag. Lager och Teman visas som låga ark med globen synlig ovanför. |
| Liggande telefon | 1 | Som mobil, men aldrig turkort och händelsekort samtidigt (#4204). |

Regler på alla skärmar: dialoger ligger överst och ensamma. Esc stänger den senast öppnade rutan. Fokus går in i den ruta som öppnas och tillbaka till knappen när den stängs.

### 3. Menystrukturen

- **L-08** Övre högra hörnet har 11 val på tre rader plus kaffeknappen, se #4261 och #4210.
- **L-05, T-09** Mer har sex grupper, och fyra av dem har bara ett val. Hjälp och Kom igång ligger bredvid varandra utan förklaring av skillnaden, och "Om dina uppgifter" finns inte i menyn (uppföljning till #4240). Gruppnamnen tas i #4210.
- **L-03** Sök och följ dubblerar Teman, Turer och Länder och säger själv att Teman finns under en annan knapp. Se #3641.
- **L-06** Dagens citat ligger under "Läs mer".
- **L-07** Jämför går inte att nå alls i fönster som är lägre än 600 px: knappen är dold och finns inte heller i Mer (bugg).
- **L-09, L-10** Gruppetiketterna klipps i liggande läge, och på iPad flyttas året till mitten av vänsterkanten.
- **L-16** Mobilmenyn är en lista med 20 val som måste rullas.

**Förslag till menyträd i två nivåer (byggs in i #4261):** uppe syns bara Samtidigt, Turer, Meny och språk. Meny har grupperna Karta (Glob, Platt karta, Gammal karta, Jämför två tider), Visa (Visa på kartan eller Lager, Teman, Sök), Hjälp (Hjälp med Kom igång som flik, För lärare), Om (Om projektet, Källor, Inställningar, Om dina uppgifter), Dela (Dela, Skicka förslag, Bjud på en kaffe) och sist Börja om, avskild. Hela trädet finns i [layout-menyer.md](2026-12-21-rutor-menyer-ikoner/layout-menyer.md#3-föreslaget-menyträd-högst-två-nivåer-med-hänsyn-till-4261). Märket av/på för markörer ligger kvar i växeln enligt #4202.

### 4. Typsnitt och text

- **T-12** Brödtext står i monospace i Teman, Sök och följ, Inställningar, Källor och Förslag. Tas i #4210.
- **T-27** Hela meningar och frågor i mono-versaler ("FÖRVAL: VAD VILL DU SE PÅ KARTAN?"). Kan tas i #4210, tillsammans med typskalan från #4206.
- **T-13, T-14, T-15, T-22** Förklaringar som måste läsas innan man kan göra något: Teman, Sök och följ, Turer, siffrorna i Samtidigt, chipsen i fokusläget och stödtexterna i Inställningar.
- **T-16** "Nästa: cirka 1327" i platskortet borde vara en knapp som hoppar dit.
- **T-17** Bildtexten klipps, anfangen gör att "Ibn" läses som "I bn", och datumet står i ISO-form (bugg).
- **T-18** "Händelsen: två källor stämmer" i faktarutans fot låter som en systemstatus. Se #4211.
- **T-19** Källor visar en filsökväg ("utkast i data/utkast/hced.json"), avklippta rader, "Listan visar 5 av 11986 rader" två gånger och den ofullständiga meningen "1 är utkast." (bugg).
- **T-20, T-21, T-23, T-24, T-25** Källsidans sex siffror, källnoterna i Dagens citat, de två integritetsstyckena före första fältet i förslagsformuläret och utvecklarorden i "Om dina uppgifter" ("repo", "issue", "localStorage"), som är en uppföljning till #4240. I Om projektet står "Lämna förslag i Hjälp", men knappen ligger i Mer (bugg).
- **T-26, L-13** Visste du?-kortet klipps nedtill och år-pinnen pekar på fel ställe (bugg).
- **T-28, T-29, L-11, L-15, L-19, L-20** Skiljetecknen blandas, tipsraden för året ligger kvar, året syns två gånger i djupa tiden, hastighetsknappen ser inte ut att gå att byta och hjälptexten ligger mot nederkanten. Tipsraden och L-11 hör till #4262.
- **T-30** Duken: "Vanlig lektionsvy" och "Visa på duken" är ett par med olika ord, och fotraden är för liten för en projektor.
- **T-34** Granskaren såg ingen bekräftelse efter Dela. Kontrollera först, det kan finnas en kort toast som missades.

### 5. Ikoner, logga och delningsbild

- **I-01, I-12** Det finns ingen logga i appen, i Om projektet eller på affischen. Vindrosen i `favicon.svg` kan bli märket utan att något nytt ritas.
- **I-02** Det finns ingen `og:image` och ingen `twitter:image`, så länken ser tom ut när den delas. Allvar 3, liten kostnad.
- **I-03, I-04** Det finns inget webbmanifest, ingen `theme-color` och inga ikoner i 192, 512 eller maskbar storlek. Ingen service worker behövs.
- **I-05, I-06, I-13** Tre ikonstilar blandas, och alla 15 poster i Mer är bara text. Ikonlistan går till #4262 och stängkrysset (I-07) till #4210.
- **I-08, I-09** Det finns ingen teckenförklaring för kategorisymbolerna. 5 av 14 kategorier saknar symbol, och ekonomi delar skepp med upptäcktsresor. Nya symboler kräver ditt ok eftersom de ändrar kategoriernas utseende.
- **I-10** Inga loggor från andra tjänster (Ko-fi, GitHub, Wikimedia). Det är rätt, och granskaren föreslår att det fortsätter så.
- **I-11** Tecknet ▶ i Fortsätt och Spela klart kan visas som emoji på iOS (bugg).
- **I-14** Typsnitten hämtas från Google Fonts trots att `fonts/` finns. Det är utanför området och redan beslutat i 2026-12-20-egen-doman-typsnitt-three-4239.

### 6. Dialoger och fokus (Esc, modalitet)

S-01 (Esc), S-02 (formuläret inte modalt), S-08 (Följ-fältet över dialogen) och S-10 (fokus på Mer). Alla fyra är buggar och kan tas i ett och samma issue, eftersom de rör samma stängregister (`js/surfaces.js`). Fokus i För lärare och Inställningar finns redan i #4152 (CI-fel med Tab).

### 7. Språk

- **T-31** Engelska, tyska, spanska och franska är fullständiga (0 nycklar saknas). Men betarutan ("Översättningen är i arbete") ligger över panelernas rubriker och stängs inte när en panel öppnas. Raden Utforska bryts i två rader på tyska, spanska och franska, och ramen följer inte med (bugg).
- **T-04** Märket "av" står som "off" på engelska i den spanska och franska versionen (bugg).

## De viktigaste fynden

| Id | Fynd | Allvar | Kostnad | Kopplat issue |
|---|---|---|---|---|
| T-01 | Avslutsord: Stäng, Dölj, Avbryt och Lämna förslag blandas | 3 | liten | #4208 (Lämna …) |
| T-03, T-04, L-01 | "Händelser" i fyra betydelser, märket "av" | 3 | medel | #4202, #3641 |
| T-12 | Brödtext i monospace | 3 | liten | #4210 |
| T-19 | Källor visar en filsökväg och halva meningar | 3 | liten | nytt (bugg) |
| I-02 | Ingen delningsbild | 3 | liten | nytt |
| S-11 | Liggande telefon: turen täcker allt | 3 | medel | #4204 |
| S-08 | Följ-fältet ovanpå Hjälp | 2 | liten | nytt (bugg) |
| S-01, S-02, S-10 | Esc, modalitet och fokus | 2 | liten | nytt (bugg) |
| S-03, S-09 | Hoppa till år stänger inget och är genomskinlig | 2 | liten | nytt (bugg) |
| S-05 | Två ark samtidigt på mobil och iPad | 2 | liten | uppföljning #4203 |
| S-06, L-12 | Visste du? och Samtidigt visar samma sak | 2 | liten | nytt (regel) |
| S-04 | Mobil: menyerna täcker 92 % | 2 | medel | #4261 (tillägg) |
| L-07 | Jämför går inte att nå i låga fönster | 2 | liten | nytt (bugg) |
| L-08, L-05, L-16 | Hörnet och menyn | 2 | medel | #4261, #4210 |
| L-02, L-03, L-04 | Upptäcktsresor, Sök och följ, Lager och Förval | 2 | liten–medel | #3641, #3617 |
| I-01 | Ingen logga | 2 | medel | nytt |
| I-03 | Inget manifest, ingen theme-color | 2 | liten | nytt |
| I-05, I-06 | Ikonstil och ikoner i menyn | 2 | medel | #4262 |
| I-08, I-09 | Teckenförklaring och kategorisymboler | 2 | medel | nytt (beslut) |
| T-24, T-09 | "Om dina uppgifter": utvecklarord, saknas i menyn | 2 | liten | uppföljning #4240 |
| T-31 | Betarutan täcker panelerna | 2 | liten | nytt (bugg) |
| L-17 | Visste du?-romberna är 13 px att trycka på | 2 | medel | nytt (pekytan), utseendet kräver beslut |

## De 10 sämsta texterna

| # | I dag | Var | Förslag |
|---|---|---|---|
| 1 | "Lämna Följ" | platskort, rikskort | Beslutat i #4208, ändras inte nu. Granskaren föreslog "Sluta följa Mali". |
| 2 | "Händelser" + märket "av" | knappen uppe | "Markörer" med tydligt på/av, och på mobil en egen etikett |
| 3 | "Förval: vad vill du se på kartan?" | Lager | "Lager" med raden "Välj vad kartan ska visa" |
| 4 | "Visar 360 år före och efter" | chips i fokusläget | "Visar ±360 år runt 1325" |
| 5 | "Historical Conflict Event Dataset … – utkast i data/utkast/hced.json" | Källor | "… (utkast)", utan filsökväg |
| 6 | "Källor och osäkerhet · 3 källor · Händelsen: två källor stämmer" | händelsekortet | "3 källor · kontrollerad mot två" |
| 7 | "Flikarnas siffror räknar det som pågår och det som ligger nära i tid. Talet på knappen Händelser räknar bara det som pågår." | Samtidigt | "Siffran på knappen är det som pågår. Flikarna räknar även det som ligger nära i tid." eller en ?-knapp |
| 8 | "Humorläge: Visa tydligt märkt satir bredvid faktatexten." | Inställningar | "Skämtbilder: visa satir bredvid fakta (märks alltid som satir)" (se även #924) |
| 9 | "nedräkning efter textens längd; av = står still tills du trycker Fortsätt" | Inställningar | "Fortsätt automatiskt när du läst kortet. Av: uppspelningen väntar tills du trycker Fortsätt." |
| 10 | "Vanlig lektionsvy" | duken | "Tillbaka till lektionen" (paret till "Visa på duken") |

Mer i [texter.md](2026-12-21-rutor-menyer-ikoner/texter.md). Ny text ska skrivas på alla fem språken i samma pull request.

## Rekommendation

1. **Ta buggarna först.** De behöver inget beslut, är små och märks direkt (listan nedan).
2. **Låt pågående arbete ta det som hör dit.** Typsnitt och stängkryss går till #4210, menyträdet och de låga arken på mobil till #4261, ikonlistan till #4262 och liggande telefon till #4204. Lägg en kommentar med fynd-id:na i varje issue i stället för nya issues.
3. **Bestäm regeln för rutor som är öppna samtidigt** innan #4261 byggs färdigt, så att menyn och panelerna följer samma regel.
4. **Delningsbild, manifest och logga** (vindrosen) är billiga och syns utåt. Gör dem som ett paket efter ditt ja.
5. **Pröva namnbytena** (Markörer, Gammal karta, Lager) i nästa användartest i stället för att bygga dem direkt, eftersom två av dem går emot beslut från förra veckan (#4202, #3617).

## Beslut DasKrokodil behöver ta

1. **Rutor öppna samtidigt:** ska regeln ovan gälla, alltså högst 2 rutor på dator och 1 på iPad, mobil och liggande telefon? Rekommendation: ja.
2. **Avslutsord:** ska "Lämna …" (beslutat i #4208) kompletteras så att × alltid heter "Stäng", "Dölj" bara används för sådant som går att visa igen och "Lämna förslag" blir "Skicka förslag"? Rekommendation: ja.
3. **"Markörer" i stället för "Händelser"** på växeln från #4202? Modellen ändras inte, bara namnet. Rekommendation: ja, efter ett användartest.
4. **Menyträdet i två nivåer:** ska det byggas in i #4261, med "Gammal karta" i stället för stilen "Upptäcktsresor", Sök i stället för "Sök och följ", Jämför i menyn och "Om dina uppgifter" under Om? Rekommendation: ja.
5. **Mobil:** ska Lager och Teman bli låga ark (högst cirka 45 % av höjden) så att globen syns medan man väljer, som tillägg till #4261? Rekommendation: ja.
6. **Logga:** ska vindrosen i faviconen användas som märke i sidhuvudet, i Om projektet och på affischen, utan loggor från andra tjänster? Rekommendation: ja. En egen logga kan göras senare av en människa.
7. **Delningsbild:** ska en bild på 1200×630 tas ur appen med globen och ett årtal och läggas som `og:image`, med motivet godkänt av dig? Rekommendation: ja.
8. **Manifest och theme-color:** ska `manifest.webmanifest`, `theme-color` och ikoner i 192, 512 och maskbar storlek läggas till, utan service worker? Rekommendation: ja.
9. **Kortare förklaringar:** högst en rad per panel, med resten bakom "Vad är det här?", och en lättläst version överst i "Om dina uppgifter"? Rekommendation: ja.
10. **Kategorisymboler:** ska de 5 kategorier som saknar symbol få nya, ekonomi få en egen i stället för skeppet, och Hjälp få en teckenförklaring för alla 14? Rekommendation: ja för teckenförklaringen, och nya symboler först efter en provbild.

## Buggar (issues kan skapas direkt)

- **S-08** Följ-fältet ligger ovanpå Hjälp och andra dialoger.
- **S-01, S-02, S-10** Esc stänger fel ruta, förslagsformuläret är inte modalt och fokus hamnar på Mer.
- **S-03, S-09** Hoppa till år stänger inte panel eller kort på smal skärm, och bakgrunden är genomskinlig.
- **S-05** Mobil och iPad: Samtidigt och uppfällt Visste du? samtidigt (bryter mot #4203).
- **S-07** Dator: Samtidigt-knappen blir aktiv men panelen syns inte när ett kort är öppet.
- **T-19** Källor: filsökväg, "1 är utkast.", dubbelt antal och tal utan tusentalsavstånd.
- **L-07** Jämför går inte att nå i fönster lägre än 600 px.
- **L-13, T-26** Visste du?-kortet: år-pinnen pekar fel och den nedersta raden är halv.
- **T-17** Händelsekortet: bildtexten klipps, anfangen ger "I bn" och datumet står i ISO-form.
- **T-25** Om projektet hänvisar till "Lämna förslag i Hjälp", men knappen ligger i Mer.
- **T-31, T-04** Betarutan täcker panelerna, raden Utforska bryts fult på tyska, spanska och franska, och "off" står på engelska i den spanska och franska versionen.
- **I-11** Tecknet ▶ i Fortsätt och Spela klart kan bli emoji på iOS. Använd samma SVG som Spela.
- **L-15, L-20** Året står två gånger i djupa tiden, och hjälptexten ligger utan marginal mot nederkanten.
- **L-17** Visste du?-romberna har 13 px tryckyta. Ytan kan bli större utan att utseendet ändras, men klungorna kräver beslut.

## Förslag till issues (skapas inte nu)

1. Bugg: dialoger och fokus. Esc stänger senast öppnad, förslagsformuläret blir modalt, Följ-fältet läggs under dialoger, fokus går in i rätt dialog (S-01, S-02, S-08, S-10).
2. Bugg: Hoppa till år stänger läsrutor på smal skärm och får täckande bakgrund (S-03, S-09).
3. Bugg: en sak i taget på mobil och iPad gäller även Visste du?-handtaget och fliken (S-05, uppföljning av #4203).
4. Bugg: Samtidigt-knappen stänger kortet även på dator (S-07).
5. Bugg: Källor-dialogen utan filsökväg och halva meningar (T-19).
6. Bugg: Jämför i menyn när fönstret är lågt (L-07).
7. Bugg: Visste du?-kortet, år-pinnen och den halva raden (L-13, T-26).
8. Bugg: händelsekortets bildtext, anfang och datum (T-17).
9. Bugg: fel hänvisning i Om projektet (T-25).
10. Bugg: betarutan, knappraden och "off" i spanska och franska (T-31, T-04).
11. Bugg: ▶ som SVG överallt (I-11).
12. Bugg: dubbelt år och marginal mot nederkanten i djupa tiden (L-15, L-20).
13. Bugg: större tryckyta för Visste du?-romberna utan att utseendet ändras (L-17).
14. Beslut: regel för rutor som är öppna samtidigt per skärm (S-04, S-06, L-12, beslut 1).
15. Beslut: avslutsord Stäng, Dölj och Skicka förslag (T-01, T-10, T-11, beslut 2).
16. Beslut: "Markörer" i stället för "Händelser" (T-03, beslut 3).
17. Kommentar i #4261: menyträdet, låga ark på mobil och Jämför i menyn (L-02–L-06, L-16, S-04, beslut 4 och 5).
18. Kommentar i #4210: T-12, T-27, L-14, I-07 och L-18.
19. Kommentar i #4262: ikonlistan, I-05, I-06, I-13, L-11 och T-29.
20. Kommentar i #4204: S-11 och L-22.
21. Beslut: logga med vindrosen i sidhuvud, Om projektet och affisch (I-01, I-12, beslut 6).
22. Beslut: delningsbild och `twitter:card` stor (I-02, beslut 7).
23. Beslut: webbmanifest, `theme-color` och fler ikonstorlekar (I-03, I-04, beslut 8).
24. Beslut: kortare förklaringstexter i panelerna och Inställningar (T-13, T-14, T-15, T-22, T-21, beslut 9).
25. Uppföljning av #4240: lättläst version av "Om dina uppgifter" och kortet i menyn (T-24, T-23, T-09).
26. Beslut: teckenförklaring och nya kategorisymboler (I-08, I-09, beslut 10).
27. Text: "Nästa" som knapp i platskortet och tydligare chips i fokusläget (T-16, T-15).
28. Text: duken, parord och större tangenttips (T-30).
29. Kontroll: syns en bekräftelse efter Dela? (T-34)
