# Täthet på kartan och kort som täcker kartan: mätning (#3502, steg 1)

Del av #3502 (P8), #3489 (gnällpasset) och #3460 (UX-genomgången). Det här är bara steg 1, **mät**. Ingenting i appen är ändrat och ingenting är byggt. Förslagen i punkt 3 i issuet (kortets bildplacering, klustertryck som lista, etikettregler, årtalsrutan) görs först efter prov med riktiga människor, som ingen agent kan göra.

Mätt 2026-12-12 på en byggd kopia av `main` (`bfbb9f26e`, `bash scripts/build-site.sh`), i Chromium via Playwright, utan grafikkort (WebGL ritas i programvara). Enheter: iPhone 13 (390×664, den "400 px-bredd" issuet nämner), iPad stående (810×1080), dator (1440×900) och, där det avgör saken, en liten Android (360×740). Skärmbilder (WebP) ligger på grenen `skarmbilder` i `issue-3502/`.

## Sammanfattning

- **Hypotesen "kort och paneler täcker kartan" stämmer delvis.** Det som täcker mest är inte tätheten av markörer utan Samtidigt-panelen när den är öppen: **56 % av ytan på iPhone 13 (fri yta 9 %), 36,5 % på iPad, 20 % på dator.** Den fasta ramen (årtal, knappar, tidsreglage) tar alltid **32 % / 22 % / 18 %**. Kluster och etiketter tillsammans täcker bara 3–11 % av ytan på Alla händelser.
- **Bilderna på Visste du?-kortet täcker inte faktatexten (överlapp 0 px²), men texten går ändå inte att läsa i halvt läge.** I kortets halva läge på 390×664 och 360×740 syns **0 %** av faktatexten (0 % i 4 av 4 kort på iPhone 13 och i 3 av 4 på Android; det fjärde på Android 33 %): den fasta knappraden (Källkontrollerad, Källor, Nästa, "Visste du? →") ligger över den, bilderna tar 52 px och texten klipps dessutom till två rader när kortet har bilder. I helt läge syns 100 %. Orsaken är alltså en annan än hypotesen, men följden (läsaren ser bilder och knappar men ingen text) är bekräftad. Kortet **startar stängt** (en rad, 68 px) vid första besöket i smal skärm, så halvt läge nås först när besökaren trycker en gång på handtaget.
- **Alla händelser är tätt, men inte kollisionstätt.** På ett tätt år ligger **80–93 % av händelserna i kluster** (Platt karta, där alla händelser i bild kan räknas). Kluster som överlappar varandra: 0–2 par per vy. Etiketter som överlappar en annan etikett, ett kluster, en symbol eller en medalj: **0 i alla 24 vyer med Alla händelser** (etikettplaceringen i `placeLabels` förhindrar det; taket på 14 etiketter nås aldrig, högst 10 visas). Det som kolliderar är kluster mot rikessymboler på globen (1–4 par), och kluster och etiketter som hamnar **under** Visste du?-kortet eller en rad (1–2 på iPhone 13, upp till 6 på iPad).
- **Klustertrycket är bekräftat i koden:** globen flyger till klustret och zoomar ×1,8 (`js/controllers/labels.js`), Platt karta zoomar ×2 (`js/ui/flatmap.js`); ingen lista öppnas. Klusterknapparna är **28–34 px** och därmed under 44 px på pekskärm: 11–13 av de 14 "små träffytorna" på iPhone 13 och 16–20 av 25–27 på iPad är kluster.
- **Årtalsrutan bryts inte i sig, men "f.Kr." hamnar under siffran i smal skärm (≤760 px) och underraden bryts.** Siffran ligger alltid på en rad. På 390 px står "f.Kr." under siffran (avsiktlig kolumn i CSS) och raden under ("2500-talet f.Kr. · även 150 år före och efter") bryts till två rader, så rubriken växer från 71 till 89 px. På iPad och dator står "f.Kr." bredvid siffran och inget bryts.
- **Acceptansen "inga kollisioner enligt kollisionskarta.mjs" är inte uppfylld**, varken före eller nu: Alla händelser ger 0–3 täckta knappar och 0–1 överlapp på iPhone 13, 0–8 och 0–3 på iPad, 0–2 och 0 på dator (tabell nedan). Redovisat ärligt, inget åtgärdat.

## Så mättes det

**Verktyg.** `tools/anvandartest/kollisionskarta.mjs` utökades minimalt: flaggan `--ar` sätter året med sidans egen "Hoppa till år" (`--ar 1945`, `--ar "2500 f.Kr."`) och två nya lägen, `alla-händelser` och `alla-händelser-platt`, väljer förvalet Alla händelser i Lager (och Platt karta). Befintliga lägen och utdata är oförändrade; de nya lägena ligger sist i listan eftersom valet sparas i localStorage (`hg-vy`). Ett nytt skript, `tools/anvandartest/tathet.mjs`, mäter det kollisionskartan inte mäter: överlapp mellan kluster, etiketter, rikessymboler och medaljer (a), täckning per kategori (b), Visste du?-kortets bilder och text (c) och årtalsrutan (d). Båda är ren mätning och ändrar inget i sidan. Inga nya beroenden.

**Vad som räknas.** Kluster (`.gcluster`, ringen med siffran), etiketter (`.glabel`), rikes- och religionssymboler (`.gorigin`) mäts på sina egna rutor i DOM. Överlapp = två rutor som skär varandra med mer än 4 px i båda riktningarna. Täckning = andel av fönstrets yta (4 px-raster) som en kategoris synliga rutor täcker, utan dubbelräkning. "Fast ram" är årtal, rubrik, knappgrupper, tips och tidsreglaget; "kort och paneler" är Visste du?-kortet, Samtidigt-panelen, faktaruta, fokusrad, Just nu-rad, Tillbaka-rad, turkort och teckenförklaringar.

**Begränsningar (läs dem).** (1) Medaljerna på globen är WebGL och går inte att mäta utifrån; i Platt karta fångas de när de ritas på 2D-duken (kvadratiska bilder 6–100 px), och där ingår också små symboler som ritas på samma duk, så "medaljer" är en övre gräns. (2) Medaljer på globen kan inte kollidera med varandra annat än via de händelser som aldrig klustras (vald, markerad, pågående krig), eftersom klustringsradien är 30 px. (3) Chromium är inte Safari, och iPhone 13 mäts som 390×664 synlig yta; på en riktig iPhone avgör Safaris verktygsfält höjden, och det avgör i sin tur om det halva kortet har plats för text. (4) Maskinen var hårt belastad och webbläsaren dog två gånger under körningarna; de körningarna kördes om, inget är blandat.

## Vilka år, och varför

Händelserna som visas vid ett år är de inom tidsfönstret (1,2 % av reglaget åt varje håll, `windowEdges` i `js/timeline.js`). Jag räknade dem för varje år −5000…2025 (7 026 år) ur `data/events.json` med appens egen fönsterregel (granskade händelser, utan personer och underhändelser som inte är "top"): **median 66, 90:e percentilen 95, högst 155 (år 1946).** Det räknade värdet stämmer exakt med vad dator-Platt visar (kluster + medaljer): 148, 130 och 42 för de tre åren nedan.

| År | Händelser i fönstret | Fönster (före/efter) | Varför |
|---|---|---|---|
| **1945** | 148 | 9 / 8 år | Ett av de tätaste åren i datan (toppen 1941–1950, 136–155) och mitt i andra världskriget; många krig, riken och katastrofer på samma håll. |
| **1325** | 130 | 50 / 50 år | Sidans startår, alltså det en förstagångsbesökare ser; en tät medeltida punkt (Europa, Nordafrika, Mesoamerika samtidigt). |
| **1250 f.Kr.** | 42 | 150 / 150 år | Det glesaste året före 1990 (de allra sista åren, 2023–2025, har 31–39 men då är fönstret bara 6 år). "Glest" är relativt: även detta år visas 42 händelser och kluster. |

Året 2500 f.Kr. (astronomiskt −2499, 57 händelser) användes bara för årtalsrutan (d), tillsammans med 10 000 f.Kr., 100 000 f.Kr. och två e.Kr.-kontroller.

## a) Överlapp på Alla händelser

Siffran inom parentes är hur många händelser klustren innehåller. "Etikett × något" är etikett mot etikett, kluster eller symbol; "Medalj × något" gäller bara Platt karta. "Under kort eller rad" är kluster/etiketter vars mitt ligger under Visste du?-kortet, Samtidigt-panelen, en rad eller knapparna (de syns då inte eller går inte att trycka på).

### iPhone 13 (390×664)

| År | Karta | Kluster (händelser i dem) | Etiketter | Medaljer | Kluster × kluster | Kluster × rikessymbol | Etikett × något | Medalj × något | Kluster / etiketter under kort eller rad |
|---|---|---|---|---|---|---|---|---|---|
| 1945 | glob | 8 (102) | 3 | ej mätt (WebGL) | 1 | 1 | 0 | – | 1 / 1 |
| 1945 | Platt karta | 11 (105) | 2 | 10 | 1 | – | 0 | 0 | 0 / 0 |
| 1945 | glob, Samtidigt öppen | 9 (49) | 2 | ej mätt (WebGL) | 1 | 1 | 0 | – | 9 / 2 |
| 1325 | glob | 11 (87) | 0 | ej mätt (WebGL) | 0 | 3 | 0 | – | 1 / 0 |
| 1325 | Platt karta | 13 (78) | 0 | 6 | 0 | – | 0 | 0 | 0 / 0 |
| 1325 | glob, Samtidigt öppen | 11 (87) | 0 | ej mätt (WebGL) | 0 | 3 | 0 | – | 11 / 0 |
| 1250 f.Kr. | glob | 5 (19) | 4 | ej mätt (WebGL) | 0 | 0 | 0 | – | 0 / 0 |
| 1250 f.Kr. | Platt karta | 5 (19) | 2 | 7 | 0 | – | 0 | 0 | 0 / 0 |
| 1250 f.Kr. | glob, Samtidigt öppen | 5 (19) | 4 | ej mätt (WebGL) | 0 | 0 | 0 | – | 5 / 4 |

### iPad stående (810×1080)

| År | Karta | Kluster (händelser i dem) | Etiketter | Medaljer | Kluster × kluster | Kluster × rikessymbol | Etikett × något | Medalj × något | Kluster / etiketter under kort eller rad |
|---|---|---|---|---|---|---|---|---|---|
| 1945 | glob | 9 (98) | 5 | ej mätt (WebGL) | 2 | 1 | 0 | – | 2 / 1 |
| 1945 | Platt karta | 15 (106) | 3 | 16 | 0 | – | 0 | 0 | 0 / 0 |
| 1945 | glob, Samtidigt öppen | 10 (52) | 4 | ej mätt (WebGL) | 0 | 1 | 0 | – | 2 / 1 |
| 1325 | glob | 16 (83) | 3 | ej mätt (WebGL) | 0 | 3 | 0 | – | 6 / 2 |
| 1325 | Platt karta | 20 (74) | 5 | 17 | 1 | – | 0 | 0 | 0 / 0 |
| 1325 | glob, Samtidigt öppen | 16 (85) | 2 | ej mätt (WebGL) | 0 | 3 | 0 | – | 9 / 1 |
| 1250 f.Kr. | glob | 5 (19) | 7 | ej mätt (WebGL) | 0 | 0 | 0 | – | 0 / 0 |
| 1250 f.Kr. | Platt karta | 5 (16) | 9 | 15 | 0 | – | 0 | 0 | 0 / 0 |
| 1250 f.Kr. | glob, Samtidigt öppen | 5 (19) | 7 | ej mätt (WebGL) | 0 | 0 | 0 | – | 4 / 2 |

### Dator (1440×900)

| År | Karta | Kluster (händelser i dem) | Etiketter | Medaljer | Kluster × kluster | Kluster × rikessymbol | Etikett × något | Medalj × något | Kluster / etiketter under kort eller rad |
|---|---|---|---|---|---|---|---|---|---|
| 1945 | glob | 10 (98) | 5 | ej mätt (WebGL) | 1 | 1 | 0 | – | 0 / 0 |
| 1945 | Platt karta | 21 (125) | 4 | 23 | 0 | – | 0 | 0 | 0 / 0 |
| 1945 | glob, Samtidigt öppen | 9 (36) | 5 | ej mätt (WebGL) | 0 | 1 | 0 | – | 0 / 0 |
| 1325 | glob | 17 (81) | 4 | ej mätt (WebGL) | 0 | 4 | 0 | – | 0 / 0 |
| 1325 | Platt karta | 26 (104) | 7 | 26 | 0 | – | 0 | 0 | 0 / 0 |
| 1325 | glob, Samtidigt öppen | 17 (83) | 3 | ej mätt (WebGL) | 0 | 4 | 0 | – | 0 / 0 |
| 1250 f.Kr. | glob | 5 (19) | 7 | ej mätt (WebGL) | 0 | 0 | 0 | – | 0 / 0 |
| 1250 f.Kr. | Platt karta | 9 (23) | 10 | 19 | 0 | – | 0 | 0 | 0 / 0 |
| 1250 f.Kr. | glob, Samtidigt öppen | 5 (19) | 7 | ej mätt (WebGL) | 0 | 0 | 0 | – | 0 / 0 |

**Andel händelser som ligger i kluster** (Platt karta, kluster + medaljer = allt som syns på kartan): iPhone 13 91 % / 93 % / 73 %, iPad 87 % / 81 % / 52 %, dator 84 % / 80 % / 55 % för 1945 / 1325 / 1250 f.Kr. Även det glesa året lägger mer än hälften av händelserna i kluster på alla tre enheterna. Klusterknapparna är 28–34 px stora.

Etiketter: 0–10 per vy, aldrig i närheten av taket på 14, och inga etikettöverlapp i någon vy. På iPad och iPhone 13 ligger dock en etikett ibland **under** det öppna eller stängda Visste du?-kortet (kollisionskartan nedan visar det som täckt etikett).

## b) Hur stor del av ytan täcks

Procent av fönstrets yta. "Fast ram" = årtal, rubrik, knappar och tidsreglage (finns alltid). "Kort och paneler i övre hälften" är andelen av den övre halvan av ytan. Fri yta = det som varken ramen, korten, klusterna eller etiketterna täcker (globen eller kartan syns där).

### iPhone 13 (390 px)

| Läge | År | Visste du?-kortet | Samtidigt-panelen | Fast ram | Kluster | Etiketter | Kort och paneler (summa) | Kort och paneler i övre hälften | Fri yta |
|---|---|---|---|---|---|---|---|---|---|
| Förvalet Visste du? (startläget) | 1945 | 9,4 | 0 | 31,7 | 0 | 0 | 9,4 | 0 | 58,9 |
| Alla, glob | 1945 | 9,4 | 0 | 31,7 | 3,3 | 8 | 9,4 | 0 | 50,1 |
| Alla, glob | 1325 | 9,4 | 0 | 31,7 | 4,4 | 0 | 9,4 | 0 | 54,9 |
| Alla, glob | 1250 f.Kr. | 0 | 0 | 33,9 | 2 | 9,3 | 0 | 0 | 54,8 |
| Alla, Platt karta | 1945 | 9,4 | 0 | 31,7 | 4,3 | 5,9 | 9,4 | 0 | 48,7 |
| Alla, Platt karta | 1325 | 9,4 | 0 | 31,7 | 4,9 | 0 | 9,4 | 0 | 54 |
| Alla, Platt karta | 1250 f.Kr. | 0 | 0 | 33,9 | 2 | 4,3 | 0 | 0 | 61,3 |
| Alla, glob, Samtidigt öppen | 1945 | 9,4 | 55,9 | 31,7 | 3,6 | 5,8 | 61,4 | 76,3 | 9 |
| Alla, glob, Samtidigt öppen | 1325 | 9,4 | 55,9 | 31,7 | 4,4 | 0 | 61,4 | 76,3 | 9 |
| Alla, glob, Samtidigt öppen | 1250 f.Kr. | 0 | 55,9 | 33,9 | 2 | 9,3 | 55,9 | 76,3 | 14,4 |

### iPad stående (810 px)

| Läge | År | Visste du?-kortet | Samtidigt-panelen | Fast ram | Kluster | Etiketter | Kort och paneler (summa) | Kort och paneler i övre hälften | Fri yta |
|---|---|---|---|---|---|---|---|---|---|
| Förvalet Visste du? (startläget) | 1945 | 26,7 | 0 | 21,8 | 0 | 0 | 26,7 | 21,1 | 51,5 |
| Alla, glob | 1945 | 21,8 | 0 | 21,8 | 1,1 | 4,1 | 21,8 | 11,4 | 52,8 |
| Alla, glob | 1325 | 19,6 | 0 | 21,8 | 1,9 | 1,7 | 19,6 | 6,9 | 56,9 |
| Alla, glob | 1250 f.Kr. | 0 | 0 | 22,3 | 0,6 | 4,7 | 0 | 0 | 72,4 |
| Alla, Platt karta | 1945 | 0 | 0 | 21,8 | 1,8 | 2,9 | 0 | 0 | 73,6 |
| Alla, Platt karta | 1325 | 0 | 0 | 21,8 | 2,3 | 4 | 0 | 0 | 72,4 |
| Alla, Platt karta | 1250 f.Kr. | 0 | 0 | 22,3 | 0,5 | 5,8 | 0 | 0 | 71,6 |
| Alla, glob, Samtidigt öppen | 1945 | 0 | 36,5 | 21,8 | 1,2 | 3,2 | 36,5 | 36,1 | 39,3 |
| Alla, glob, Samtidigt öppen | 1325 | 0 | 36,5 | 21,8 | 1,9 | 1,4 | 36,5 | 36,1 | 41 |
| Alla, glob, Samtidigt öppen | 1250 f.Kr. | 0 | 36,5 | 22,3 | 0,6 | 4,7 | 36,5 | 36,1 | 38,7 |

### Dator (1440 px)

| Läge | År | Visste du?-kortet | Samtidigt-panelen | Fast ram | Kluster | Etiketter | Kort och paneler (summa) | Kort och paneler i övre hälften | Fri yta |
|---|---|---|---|---|---|---|---|---|---|
| Förvalet Visste du? (startläget) | 1945 | 15,1 | 0 | 17,9 | 0 | 0 | 15,1 | 12 | 67 |
| Alla, glob | 1945 | 13,1 | 0 | 17,9 | 0,8 | 2,7 | 13,1 | 8 | 65,5 |
| Alla, glob | 1325 | 12 | 0 | 17,8 | 1,3 | 1,7 | 12 | 5,7 | 67,2 |
| Alla, glob | 1250 f.Kr. | 0 | 0 | 18,3 | 0,4 | 3,2 | 0 | 0 | 78,1 |
| Alla, Platt karta | 1945 | 0 | 0 | 17,9 | 1,7 | 2,5 | 0 | 0 | 77,9 |
| Alla, Platt karta | 1325 | 0 | 0 | 17,8 | 2,1 | 3,3 | 0 | 0 | 76,8 |
| Alla, Platt karta | 1250 f.Kr. | 0 | 0 | 18,3 | 0,7 | 4,4 | 0 | 0 | 76,6 |
| Alla, glob, Samtidigt öppen | 1945 | 0 | 20 | 17,9 | 0,7 | 2,9 | 20 | 20,8 | 58,5 |
| Alla, glob, Samtidigt öppen | 1325 | 0 | 20 | 17,8 | 1,3 | 1,5 | 20 | 20,8 | 59,5 |
| Alla, glob, Samtidigt öppen | 1250 f.Kr. | 0 | 20 | 18,3 | 0,4 | 3,2 | 20 | 20,8 | 58,1 |

Läsning: på iPhone 13 är det **Samtidigt-panelen som tar kartan** (56 %, och 76 % av den övre hälften; fri yta 9–14 %), inte Visste du?-kortet i startläget (stängt, 9 %) och inte klustren (2–5 %). På iPad är Visste du?-kortet ett sidokort som täcker 22–27 % och ligger i den västra delen av globen. På dator är kortet 13–15 %. Just nu-raden, fokusraden och Tillbaka-raden var inte synliga i något av dessa lägen (de visas i andra lägen och är inte mätta här).

## c) Visste du?-kortet på mobil: täcker bilderna faktatexten?

Kortet är ett ark med tre lägen: stängt, halvt och helt. Vid första besöket är det **stängt** på mobil (en rad, 68 px). Ett tryck på handtaget ger halvt läge; ytterligare ett tryck ger helt. På iPad (810 px) är det ett sidokort utan lägen.

| Enhet | Året | Läge på arket | Kort | Bilder (foto) | Kortets höjd | Bildernas höjd | Textrader synliga / totalt | Textens yta som syns | Det som ligger över texten |
|---|---|---|---|---|---|---|---|---|---|
| iPhone 13 | 1325 (start) | stängt | 1 av 4 | 0 (0) | 68 px | – | – | ingen text visas | – |
| iPhone 13 | 1325 (start) | halvt | 1 av 4 | 3 (3) | 226 px | 52 px (23 %) | 2 / 3 | 0 % | knappraden (32), Källor-länken (2), Nästa-länken (2) |
| iPhone 13 | 1325 (start) | halvt | 2 av 4 | 2 (2) | 226 px | 52 px (23 %) | 2 / 2 | 0 % | Källkontrollerad-märket (14), knappraden (14), Källor-länken (4), Nästa-länken (4) |
| iPhone 13 | 1325 (start) | halvt | 3 av 4 | 2 (2) | 226 px | 52 px (23 %) | 2 / 4 | 0 % | Källkontrollerad-märket (14), knappraden (14), Källor-länken (4), Nästa-länken (4) |
| iPhone 13 | 1325 (start) | halvt | 4 av 4 | 1 (1) | 226 px | 52 px (23 %) | 2 / 6 | 0 % | Källkontrollerad-märket (14), knappraden (14), Källor-länken (4), Nästa-länken (4) |
| iPhone 13 | 1325 (start) | helt | 1 av 4 | 3 (3) | 406 px | 120 px (30 %) | 3 / 3 | 100 % | – |
| iPhone 13 | 1325 (start) | helt | 2 av 4 | 2 (2) | 406 px | 120 px (30 %) | 2 / 2 | 100 % | – |
| iPhone 13 | 1325 (start) | helt | 3 av 4 | 2 (2) | 406 px | 120 px (30 %) | 4 / 4 | 100 % | – |
| iPhone 13 | 1325 (start) | helt | 4 av 4 | 1 (1) | 406 px | 120 px (30 %) | 6 / 6 | 100 % | – |
| iPhone 13 | 1945 | stängt | 1 av 4 | 0 (0) | 68 px | – | – | ingen text visas | – |
| iPhone 13 | 1945 | halvt | 1 av 4 | 2 (1) | 226 px | 52 px (23 %) | 2 / 6 | 0 % | Källkontrollerad-märket (20), knappraden (12), Källor-länken (4) |
| iPhone 13 | 1945 | helt | 1 av 4 | 2 (1) | 406 px | 120 px (30 %) | 6 / 6 | 100 % | – |
| Liten Android | 1325 (start) | stängt | 1 av 4 | 0 (0) | 68 px | – | – | ingen text visas | – |
| Liten Android | 1325 (start) | halvt | 1 av 4 | 3 (3) | 252 px | 52 px (21 %) | 2 / 4 | 0 % | knappraden (17), Källkontrollerad-märket (7), Källor-länken (6), Nästa-länken (6) |
| Liten Android | 1325 (start) | halvt | 2 av 4 | 2 (2) | 252 px | 52 px (21 %) | 2 / 2 | 0 % | knappraden (17), Källkontrollerad-märket (7), Källor-länken (6), Nästa-länken (6) |
| Liten Android | 1325 (start) | halvt | 3 av 4 | 2 (2) | 252 px | 52 px (21 %) | 2 / 4 | 0 % | knappraden (17), Källkontrollerad-märket (7), Källor-länken (6), Nästa-länken (6) |
| Liten Android | 1325 (start) | halvt | 4 av 4 | 1 (1) | 252 px | 52 px (21 %) | 2 / 6 | 33 % | knappraden (9), Källkontrollerad-märket (7), Källor-länken (4), Nästa-länken (4) |
| Liten Android | 1325 (start) | helt | 1 av 4 | 3 (3) | 482 px | 120 px (25 %) | 4 / 4 | 100 % | – |
| Liten Android | 1325 (start) | helt | 2 av 4 | 2 (2) | 482 px | 120 px (25 %) | 2 / 2 | 100 % | – |
| Liten Android | 1325 (start) | helt | 3 av 4 | 2 (2) | 482 px | 120 px (25 %) | 4 / 4 | 100 % | – |
| Liten Android | 1325 (start) | helt | 4 av 4 | 1 (1) | 482 px | 120 px (25 %) | 6 / 6 | 100 % | – |
| Liten Android | 1945 | stängt | 1 av 4 | 0 (0) | 68 px | – | – | ingen text visas | – |
| Liten Android | 1945 | halvt | 1 av 4 | 2 (1) | 252 px | 52 px (21 %) | 2 / 7 | 0 % | knappraden (20), Källkontrollerad-märket (10), Källor-länken (6) |
| Liten Android | 1945 | helt | 1 av 4 | 2 (1) | 482 px | 120 px (25 %) | 7 / 7 | 100 % | – |
| iPad stående | 1325 (start) | sidokort | 1 av 4 | 3 (3) | 563 px | 132 px (23 %) | 4 / 4 | 100 % | – |
| iPad stående | 1325 (start) | sidokort | 2 av 4 | 2 (2) | 462 px | 132 px (29 %) | 2 / 2 | 100 % | – |
| iPad stående | 1325 (start) | sidokort | 3 av 4 | 2 (2) | 563 px | 132 px (23 %) | 4 / 4 | 100 % | – |
| iPad stående | 1325 (start) | sidokort | 4 av 4 | 1 (1) | 547 px | 132 px (24 %) | 6 / 6 | 100 % | – |
| iPad stående | 1945 | sidokort | 1 av 4 | 2 (1) | 613 px | 132 px (22 %) | 6 / 6 | 100 % | – |

(De fyra första korten för året stegades med Nästa-länken, en rad per kort. För 1250 f.Kr. finns inget Visste du?-kort. Året "1325 (start)" är sidan som den står vid ett första besök, utan hopp.)

- **Överlapp bild × text: 0 px²** i alla lägen och på alla enheter. Bilderna ligger ovanför texten i flödet och täcker den inte, inte heller bildtexterna ("Läs mer"-knappen och namnet ligger inne i bilden).
- **Det som täcker texten i halvt läge är den fasta knappraden** (sticky, `.ff-foot`), som på 390×664 är 124 px hög eftersom "Visste du? → 491 f.Kr." bryts till en egen rad. Av arkets 226 px går 36 px till handtaget, 52 px till bilderna och 124 px till knappraden; kvar för rubrikraden och texten blir 14 px, alltså ingen text. Texten klipps dessutom till **två rader** så länge kortet har bilder (`.ff-has-pics .ff-text { -webkit-line-clamp: 2 }`). Den går att nå genom att rulla inne i kortet, men rullningen ligger över ett ark som är 34 % av höjden.
- I **helt** läge syns 100 % av texten; bilderna är då 120 px (25–30 % av arkets höjd).
- På 360×740 är resultatet detsamma (arket är 252 px högt): 0 % av texten syns i 3 av 4 kort och 33 % i det fjärde (det med kortast knapprad).

<img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/kort-iphone13-stangd.webp" alt="Visste du?-kortet stängt, iPhone 13" width="200"> <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/kort-iphone13-halv.webp" alt="Visste du?-kortet halvt, iPhone 13: bilder och knappar, ingen text" width="200"> <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/kort-iphone13-hel.webp" alt="Visste du?-kortet helt, iPhone 13" width="200"> <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/kort-android360-halv.webp" alt="Visste du?-kortet halvt, 360 px" width="200">

*Från vänster: stängt (startläget), halvt (texten saknas), helt, och halvt på 360 px.*

## d) Årtalsrutan vid f.Kr.

| Enhet | Året | Årtalsrutan | Siffran på en rad | "f.Kr." | Rutans storlek | Underraden (tidsålder) | Rubrikens höjd | Luft till SV-knappen |
|---|---|---|---|---|---|---|---|---|
| iPhone 13 (390 px) | 1325 | 1325 | ja | – | 47,3×44 px | 1 rad | 71 px | 75 px |
| iPhone 13 (390 px) | 2500 f.Kr. | 2500 f.Kr. | ja | under siffran | 54,2×45,3 px | 2 rader | 89 px | 68 px |
| iPhone 13 (390 px) | 10000 f.Kr. | 10 000 f.Kr. | ja | under siffran | 76,5×45,3 px | 1 rad | 72 px | 45 px |
| iPhone 13 (390 px) | 100000 f.Kr. | 100 000 f.Kr. | ja | under siffran | 91,3×45,3 px | 2 rader | 89 px | 31 px |
| iPhone 13 (390 px) | 2025 | 2025 | ja | – | 53,7×44 px | 1 rad | 71 px | 68 px |
| iPad stående (810 px) | 1325 | 1325 | ja | – | 99,3×57,7 px | 1 rad | 110 px | – |
| iPad stående (810 px) | 2500 f.Kr. | 2500 f.Kr. | ja | bredvid siffran | 145,2×57,7 px | 1 rad | 110 px | – |
| iPad stående (810 px) | 10000 f.Kr. | 10 000 f.Kr. | ja | bredvid siffran | 187,3×57,7 px | 1 rad | 110 px | – |
| iPad stående (810 px) | 100000 f.Kr. | 100 000 f.Kr. | ja | bredvid siffran | 215,2×57,7 px | 1 rad | 110 px | – |
| iPad stående (810 px) | 2025 | 2025 | ja | – | 111,4×57,7 px | 1 rad | 110 px | – |
| Dator (1440 px) | 1325 | 1325 | ja | – | 129,7×77 px | 1 rad | 129 px | 455 px |
| Dator (1440 px) | 2500 f.Kr. | 2500 f.Kr. | ja | bredvid siffran | 191,1×77 px | 1 rad | 129 px | 394 px |
| Dator (1440 px) | 10000 f.Kr. | 10 000 f.Kr. | ja | bredvid siffran | 247,6×77 px | 1 rad | 129 px | 337 px |
| Dator (1440 px) | 100000 f.Kr. | 100 000 f.Kr. | ja | bredvid siffran | 285×77 px | 1 rad | 129 px | 300 px |
| Dator (1440 px) | 2025 | 2025 | ja | – | 146×77 px | 1 rad | 129 px | 439 px |
| Liten Android (360 px) | 1325 | 1325 | ja | – | 44×44 px | 1 rad | 71 px | 62 px |
| Liten Android (360 px) | 2500 f.Kr. | 2500 f.Kr. | ja | under siffran | 47×44 px | 2 rader | 87 px | 59 px |
| Liten Android (360 px) | 10000 f.Kr. | 10 000 f.Kr. | ja | under siffran | 66,3×44 px | 2 rader | 87 px | 40 px |
| Liten Android (360 px) | 100000 f.Kr. | 100 000 f.Kr. | ja | under siffran | 79,1×44 px | 2 rader | 87 px | 27 px |
| Liten Android (360 px) | 2025 | 2025 | ja | – | 46,5×44 px | 1 rad | 71 px | 59 px |

- **Siffran bryts aldrig** (en rad även för 100 000 f.Kr.).
- Vid f.Kr. på **≤760 px** (iPhone 13, Android) står "f.Kr." **under** siffran. Det är en avsiktlig kolumn i CSS (`css/style.css`, `@media (max-width: 760px)`: `.year-jump { flex-direction: column }`), och rutan blir 45 px hög i stället för 44 px; e.Kr. visar ingen tideräkning, så där syns bara siffran. På **iPad och dator** står "f.Kr." bredvid siffran, ingen radbrytning.
- Det som faktiskt **bryts på två rader** på mobil är underraden med tidsåldern ("2500-talet f.Kr. · även 150 år före och efter", "100 000 f.Kr. · även 10 000 år före och efter"): 2 rader på iPhone 13 för 2500 f.Kr. och 100 000 f.Kr., och på 360 px även för 10 000 f.Kr. Rubrikfältet växer då från 71 till 87–89 px, och allt under skiftar nedåt.
- Luften mellan årtalsrutan och SV-knappen minskar till 27 px (360 px, 100 000 f.Kr.) men det blir ingen kollision.
- #3466 (PR #3494, Just nu-raden) är redan ihopslagen och ingår i den uppmätta `main` (`f747f35b3`). Raden ersätter underrubriken bara medan man följer något; i fritt läge, som här, står underrubriken kvar och bryts på mobil. Väntevillkoret i issuet ("vänta tills #3466 är ihopslagen") är alltså uppfyllt.

<img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/artal-iphone13-2500fkr.webp" alt="2500 f.Kr. på iPhone 13: f.Kr. under siffran, underraden på två rader" width="260"> <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/artal-android360-100000fkr.webp" alt="100 000 f.Kr. på 360 px" width="260">

## Kollisionskartan: Alla händelser, och jämförelse mot baslinjen

Kollisionskartan (`tools/anvandartest/kollisionskarta.mjs`) mäter alla synliga knappar: täcks någon av något annat, träffytor under 44 px (pekskärm) eller 24 px (dator), text under 12 px, ytor utanför skärmen, överlapp mellan fasta ytor. Den räknar rikessymboler (`.gorigin`) som knappar, vilket `tathet.mjs` också gör för kluster.

| Enhet | Läge | År | Täckta knappar | Små träffytor | Överlapp | Fri glob % | Konsolfel |
|---|---|---|---|---|---|---|---|
| iphone13 | Alla händelser, glob | 1945 | 3 | 15 | 1 | 48 | 0 |
| iphone13 | Alla händelser, glob | 1325 | 1 | 14 | 0 | 55 | 0 |
| iphone13 | Alla händelser, glob | 1250 f.Kr. | 0 | 10 | 0 | 51 | 0 |
| iphone13 | Alla händelser, Platt karta | 1945 | 1 | 14 | 0 | 40 | 0 |
| iphone13 | Alla händelser, Platt karta | 1325 | 0 | 14 | 0 | 48 | 0 |
| iphone13 | Alla händelser, Platt karta | 1250 f.Kr. | 0 | 7 | 1 | 53 | 0 |
| ipad | Alla händelser, glob | 1945 | 3 | 20 | 2 | 48 | 0 |
| ipad | Alla händelser, glob | 1325 | 8 | 25 | 3 | 50 | 0 |
| ipad | Alla händelser, glob | 1250 f.Kr. | 0 | 15 | 0 | 70 | 0 |
| ipad | Alla händelser, Platt karta | 1945 | 0 | 20 | 1 | 64 | 0 |
| ipad | Alla händelser, Platt karta | 1325 | 0 | 27 | 1 | 64 | 0 |
| ipad | Alla händelser, Platt karta | 1250 f.Kr. | 0 | 16 | 1 | 64 | 0 |
| dator | Alla händelser, glob | 1945 | 0 | 0 | 0 | 60 | 0 |
| dator | Alla händelser, glob | 1325 | 2 | 1 | 0 | 64 | 0 |
| dator | Alla händelser, glob | 1250 f.Kr. | 0 | 0 | 0 | 76 | 0 |
| dator | Alla händelser, Platt karta | 1945 | 0 | 0 | 0 | 70 | 0 |
| dator | Alla händelser, Platt karta | 1325 | 0 | 0 | 0 | 70 | 0 |
| dator | Alla händelser, Platt karta | 1250 f.Kr. | 0 | 1 | 0 | 69 | 0 |

Täckta knappar och överlapp i Alla händelser (detaljer i körningarnas `kollisionskarta.md`): kluster under det stängda Visste du?-kortets handtag och rubrik (iPhone 13), kluster som täcks av Återställ kartan-knappen (Platt, iPhone 13), kluster som täcks av Visste du?-sidokortet och dess bilder (iPad), en rikessymbol som täcks av ett kluster eller tvärtom (dator, iPad), och etiketter som ligger under Visste du?-kortet eller rubriken (iPad). Alla de "små träffytorna" på iPhone 13 är kluster (11–13 av 14), plus ett par rikessymboler och kortets handtag; på iPad är 16–20 av 25–27 kluster och 3–9 etiketter (24 px höga).

**Jämförelse mot baslinjen** (`docs/ux-review/persona-pilot-2026-12-11/kollisionskarta.md`, 2026-12-11, samma tre enheter och samma lägen). Summor över de lägen som finns i båda mätningarna (täckta knappar / små träffytor / text under 12 px / överlapp):

| Enhet | Lägen i båda | Baslinje 2026-12-11 | Nu | Kommentar |
|---|---|---|---|---|
| iPhone 13 | 17 | 219 / 92 / 7 / 60 | 152 / 96 / 0 / 25 | Färre täckta knappar och överlapp. Startläget och Samtidigt är rena: fri glob i start 38 → 61 %. |
| iPad | 18 | 122 / 154 / 32 / 11 | 122 / 157 / 0 / 9 | Oförändrat i täckta knappar; text under 12 px borta. |
| Dator | 18 | 102 / 47 / 93 / 7 | 106 / 53 / 0 / 4 | Text under 12 px borta (93 → 0); övrigt i stort sett oförändrat. |

- Texter under 12 px: 7 / 32 / 93 → 0 på alla tre enheterna (rättat sedan baslinjen).
- Ett läge hittas inte längre: `visste-du-läs-mer` ("ej nådd" på alla tre enheter). Läget letar efter texten "Läs mer" och hittar den inte; på mobil beror det på att Visste du?-kortet nu startar stängt (bilderna med "Läs mer" syns inte), på iPad och dator har jag inte utrett varför. Det är kollisionskartans lägesdefinition, inte appen, som behöver ses över, och jag har inte ändrat den.
- Inga konsolfel i något läge (0 i 77 körda lägen i kollisionskartan och 0 i 36 i `tathet.mjs`).
- Nya rader som saknar baslinje: Alla händelser (glob och Platt), se tabellen ovan.

## Hypotesen punkt för punkt

| Punkt i issuet | Utfall | Underlag |
|---|---|---|
| Kort och paneler täcker kartan | **Delvis bekräftat** | Samtidigt-panelen 56 / 36,5 / 20 % (mobil/iPad/dator), Visste du?-kortet 9 (stängt) – 27 %, fast ram 32 / 22 / 18 %. Men i startläget (kort stängt, ingen panel) är 59 / 52 / 67 % fri, och kluster och etiketter är små i ytan (3–11 %). |
| Visste du?-kortets bilder täcker faktatexten på mobil | **Delvis vederlagt** | Bilderna täcker inte texten (0 px²). Däremot syns 0 % av texten i halvt läge (knappraden täcker, bilderna tar plats och texten klipps till två rader). Helt läge: 100 %. |
| Alla händelser blir tätt av ringar, siffror och etiketter | **Bekräftat som täthet, vederlagt som kollision** | 80–93 % av händelserna ligger i kluster på täta år, 52–73 % på det glesaste året. Etiketter: 0 överlapp. Kluster × kluster 0–2 par, kluster × rikessymbol 0–4 par per vy. |
| Klustertryck zoomar ×2 i stället för att visa en lista | **Bekräftat (kod)** | Globen ×1,8 med flygning, Platt ×2. Klusterknappar 28–34 px, under 44 px på pekskärm. |
| Årtalet bryts på två rader vid f.Kr. | **Delvis bekräftat** | På ≤760 px står "f.Kr." under siffran (avsiktligt) och underraden bryts (2 rader); siffran bryts aldrig; på iPad och dator inget. #3466 är redan ihopslagen och ingår i mätningen. |
| "Tätheten på kartan är inte mätt" | **Nu mätt** | Se a) och b). |
| Acceptans: inga kollisioner enligt kollisionskarta.mjs | **Inte uppfylld** | 0–8 täckta knappar och 0–3 överlapp i Alla händelser per enhet och år; också baslinjen (2026-12-11) hade kollisioner i de flesta lägen. |

## Vad som kräver prov med människor

Det här är mätt, men utfallet för en människa är det inte:

1. **Tolkas ett kluster som "mer här" eller som "rörigt"?** Hittar besökaren att ett tryck zoomar, och vill hen hellre ha en lista? (Förslaget i punkt 3.) Mätningen visar bara att 80–93 % av händelserna ligger bakom en klusterknapp på 28–34 px.
2. **Öppnar förstagångsbesökare Visste du?-kortet alls**, när det startar stängt på mobil? Och när de gör det, tar de ett eller två tryck innan de når texten?
3. **Stör det att halvt läge visar bilder och knappar men ingen text?** Mätningen visar att texten inte syns; om besökare rullar, drar upp arket eller ger upp går inte att läsa ur koden.
4. **Fingerträffar på 28–34 px-kluster** på en riktig telefon (förskjutning, tummen). Mätningen är en rektangel i Chromium.
5. **Riktig iPhone och iPad i Safari**: verktygsfältet ändrar synlig höjd, och därmed om halva arket har plats. Globens medaljer och verklig GPU-rendering går inte att se här.
6. **Upplevd täthet**: ger 42 händelser (glest år) och 148 (tätt år) olika intryck, eller läses bägge som "mycket"? Och är Samtidigt-panelens 56 % ett problem eller just poängen med panelen?
7. **Årtalsrutan vid f.Kr.**: läses "2500" över "f.Kr." som ett värde eller två? Mätt på `main` efter #3466 (Just nu-raden ändrar inte årtalsrutan i fritt läge).

## Övrigt som mättes in passant

- **Stegknapparna överskrider bredden vid 360 px och smalare**: raden "−100 … 25/s" (`.timebar .controls`) går 7 px utanför skärmen åt vardera hållet på 360 px och 27 px på 320 px (mätt 320, 360, 375, 390, 400 px). Det syns på skärmbilden "halvt läge, 360 px" ovan. Kollisionskartan flaggar det inte (den kontrollerar bara fasta ytor). Eget issue: #3519.

## Så körs det om

```
bash scripts/build-site.sh
cp -r dist /tmp/site
node tools/anvandartest/kollisionskarta.mjs --site /tmp/site --ut /tmp/ut --enheter iphone13,ipad,dator
node tools/anvandartest/kollisionskarta.mjs --site /tmp/site --ut /tmp/ut1945 --enheter iphone13,ipad,dator --lagen alla-händelser,alla-händelser-platt --ar 1945
node tools/anvandartest/tathet.mjs --site /tmp/site --ut /tmp/tathet --enheter iphone13,ipad,dator --ar "1945,1325,1250 f.Kr." --delar ab,d
node tools/anvandartest/tathet.mjs --site /tmp/site --ut /tmp/tathet-c --enheter iphone13,android,ipad --ar "start,1945" --delar c
```

`tathet.mjs` sparar efter varje rad och startar om webbläsaren om den dör. Hela omgången tar cirka en halvtimme på en belastad maskin.

## Skärmbilder

Hela adressen är `https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/<fil>.webp`. Alla är WebP under 100 kB.

| Alla händelser 1945, glob | Alla händelser 1945, Platt | Samtidigt öppen, 1945 |
|---|---|---|
| <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1945-iphone13-glob.webp" alt="iPhone 13 glob 1945" width="230"> | <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1945-iphone13-platt.webp" alt="iPhone 13 Platt 1945" width="230"> | <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1945-iphone13-samtidigt.webp" alt="iPhone 13 Samtidigt 1945" width="230"> |
| <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1325-iphone13-glob.webp" alt="iPhone 13 glob 1325" width="230"> | <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1325-iphone13-platt.webp" alt="iPhone 13 Platt 1325" width="230"> | |
| <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1250fkr-iphone13-glob.webp" alt="iPhone 13 glob 1250 f.Kr." width="230"> | <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1250fkr-iphone13-platt.webp" alt="iPhone 13 Platt 1250 f.Kr." width="230"> | |

| iPad, glob 1945 | iPad, Platt 1945 | iPad, Visste du?-sidokortet 1325 |
|---|---|---|
| <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1945-ipad-glob.webp" alt="iPad glob 1945" width="230"> | <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1945-ipad-platt.webp" alt="iPad Platt 1945" width="230"> | <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/kort-ipad-sidokort.webp" alt="iPad sidokort 1325" width="230"> |

| Dator, glob 1945 | Dator, Platt 1945 |
|---|---|
| <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1945-dator-glob.webp" alt="Dator glob 1945" width="400"> | <img src="https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3502/alla-1945-dator-platt.webp" alt="Dator Platt 1945" width="400"> |
