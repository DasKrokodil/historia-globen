# Flödesmotorn: finns det fria källor för slavhandelns omfattning? (#399, 2026-12-15)

**Del av #399.** Rapport och en första dataomgång. Flödet är fortfarande **av för besökare**: inget skydd är borttaget, och ingenting aktiveras utan DasKrokodils ja. Hur motorn ritar: [docs/flodesmotor.md](../flodesmotor.md). Villkoren: [beslutet 2026-12-11](../beslut/2026-12-11-flodesmotor-ritvag.md).

## Svar i korthet

- **Ja, det finns en fri källa, men den täcker bara en del.** Patrick Manning och Yu Liu har uppskattat hur många förslavade som fördes längs **40 vägar** (par av afrikansk avgångsregion och amerikansk ankomstregion) **per årtionde 1650–1869**. Artikeln (Journal of World-Systems Research 2020) har licensen **CC BY 4.0** och deras dataset på Harvard Dataverse **CC0 1.0**. Båda står som licens på källan.
- **Det som kunde läggas in:** en enda etapp, Ouidah–Kingston i slavhandelns triangel, som svarar mot källans väg 5-2 (Beninbukten → Karibien). 22 årtionden, spann "kom fram – embarkerade", avrundat till tusental. Cirka 0,9 miljoner människor av källans 10,7 miljoner.
- **Det som inte kunde läggas in:** vägen Angola–Brasilien (källan delar inte Brasilien i Salvador och Rio, och datan har två etapper), Indiska oceanen (ingen fri källa alls), tiden före 1650 (källan börjar 1650) och alla andra vägar än 5-2 (källans övriga 39 vägar har ingen etapp i datan).
- **Rekommendation: (a) nu, tillsammans med (b), och flödet förblir avstängt (c) tills du har svarat på frågorna sist i rapporten.** Se "Vägar framåt".

## Källor som öppnades

| Källa | Licens (enligt källan) | Vad den ger | Använd? |
|---|---|---|---|
| [Manning och Liu (2020), Research Note on Captive Atlantic Flows, JWSR 26(1)](https://jwsr.pitt.edu/ojs/jwsr/article/view/971) | CC BY 4.0 ("Articles in vol. 21(2) and later … licensed under a Creative Commons Attribution 4.0") | Tabell 3–5: förslavade per väg, 1650–1869 | **Ja** (kontroll) |
| [Manning och Liu: Slave Routes Datasets 1650s–1860s, Harvard Dataverse](https://doi.org/10.7910/DVN/6HLXO3), version 4 (februari 2026) | CC0 1.0 (Dataverse-metadata: `CC0-1.0`) | Bladet Data8: embarkerade, döda och ankomna per väg och årtionde | **Ja** (siffrorna) |
| [Manning och Liu (2019), Routes of Atlantic Slave Voyages, JWSR 25(2)](https://jwsr.pitt.edu/ojs/jwsr/article/view/925) | CC BY 4.0 | Bara dokumenterade resor per väg och årtionde, utan uppskattning av det som saknas | Nej (ingen omfattning per människa) |
| [Manning, Zhang och Yi (2015), JWHI 2–3](https://jwsr.pitt.edu/ojs/jwhi/article/view/828) | CC BY 4.0 | Embarkationer och ankomster per årtionde, elva avgångs- och sju ankomstregioner; bilagor som kalkylblad | Nej (ej öppnad i detalj; äldre än 2020-arbetet, och totalen 10,3 miljoner skiljer sig) |
| SlaveVoyages (Eltis med flera), [juridisk sida](https://legacy.slavevoyages.org/blog/legal) | CC BY-NC 3.0 US för uppskattade värden, "alla data på sidan Estimates" | Alla uppskattningar per region och period 1501–1866 | **Nej.** NC går inte ihop med CC BY 4.0. Bara som länkad källa för årtal och plats (beslut 2026-10-29) |
| Eltis och Richardson, *Atlas of the Transatlantic Slave Trade* (Yale 2010) | Yale University Press; SlaveVoyages skriver att återanvändning kräver tillstånd | Kartor och tabeller | Nej |
| Wikipedia, [Atlantic slave trade](https://en.wikipedia.org/wiki/Atlantic_slave_trade) | CC BY-SA 4.0 | Tabell per **bärande nation**, inte per väg; källan är SlaveVoyages | Nej (fel indelning, och värdena kommer ur SlaveVoyages) |
| Our World in Data, [slavery](https://ourworldindata.org/slavery) | CC BY | Tvångsarbete per land och år (V-Dem); inga siffror för transatlantisk omfattning | Nej |

Sökningen efter fler fria källor (forskningsartiklar, kalkylblad, Wikimedia Commons) gav ingen annan med siffror per väg och period. Det betyder inte att det inte finns fler; sökningen var begränsad till tillgängliga öppna tidskrifter och dataförråd.

## Vad siffrorna är, och inte är

- **Uppskattningar med statistik, inte räkningar.** Författarna utgår från den äldre SlaveVoyages-databasen (TASTDB-2010, cirka 35 000 resor; för cirka 85 % av resorna saknas både antalet embarkerade och antalet ankomna) och fyller luckorna med Bayesiansk statistik (MCMC). De skriver själva att felmarginalerna i tabell 3 är **underskattade**.
- **Antalet per resa är en konstant per väg.** Modellen antar att en resa längs en väg bär lika många människor i alla årtionden. Det som varierar mellan årtionden är alltså **antalet resor**, inte antalet per resa. Det betyder att årtiondesserien inte är ett oberoende mått på människor.
- **Täckning:** 1650–1869. Vägarna i `data/routes/slavhandeln.json` börjar 1525 och 1540, så före 1650 finns inga siffror.
- **Summan:** 10,7–10,8 miljoner embarkationer 1650–1870 (artikeln 10 803 853). Det är lägre än de 12–12,8 miljoner (1501–1866) som sammanfattningen i datan anger ur Wikipedia, eftersom källan inte omfattar 1501–1649 och eftersom uppskattningarna skiljer sig åt. Artikeln jämför själv med Eltis och Lachance (9,7 miljoner 1650–1870) och med Manning, Zhang och Yi (10,3 miljoner).
- **Vad en prick står för:** en prick = 1 000 människor under **ett helt årtionde**. Prickarna visas varje år under årtiondet, så teckenförklaringen måste säga "per årtionde" och inte bara "en prick står för 1 000 människor". Den texten ändras inte här (flödet är av); se frågorna sist.

## Vad som lades in

I `data/routes/slavhandeln.json`, i vägen `slavhandel-triangeln`: `flowUnit: 1000` och `flow` på etappen **Ouidah → Kingston** (den andra etappen), en period per årtionde.

- **Spannet** är `[kom fram, embarkerade]` ur Data8, avrundat nedåt respektive uppåt till hela tusental (till exempel 1740-talet: källan 40 870 kom fram och 49 914 embarkerade, spann 40 000–50 000). Motorn ritar spannets lägsta värde, så flödet visar aldrig mer än källan säger säkert.
- **Källans exakta värden står öppet i varje periods `note`** på alla fem språk.
- **1850–1869** kommer ur källans separata serie "52 late" (Beninbukten → Karibien 1850–70, större skeppslaster och lägre överlevnad, den "mycket olagliga" handeln till Kuba). Perioden för 1860-talet går till 1869 enligt källans årtionde, men vägen slutar 1867.
- **1810-talet** blir spannet 0–1 000 (källan: 588–718 människor) och ger ingen prick.
- **Granskningsstatus:** `source-checked` (vägen var redan det). Inte `two-sources`: en andra oberoende källa med siffror per väg finns inte fritt.
- **Källor:** `manning-liu-2020-jwsr`, `manning-liu-slavvag-dataverse`, och för kopplingen Ouidah–Beninbukten `wp-ouidah` och `wp-bight-of-benin` (som säger att Ouidah ligger vid Slavkusten och att Slavkusten är Beninbuktens kust). Själva regiongränserna i SlaveVoyages (där "Bight of Benin" är definierad) har inte kunnat öppnas för kontroll eftersom de ligger i NC-licensierat material.
- **Prov:** `tests/flodesmotor.test.mjs` kontrollerar att etappen är den enda med `flow`, att dess riktning börjar i Ouidah och slutar i Kingston, att summan av spannen rymmer artikelns 921 134 och att motorn ger 99 prickar år 1725.

## Kontroller mot källan

- **Väg 5-2, antal resor per period** (artikelns tabell 5) och Data7 stämmer exakt (404, 757, 507, 455, 169, 178 och 61 resor; totalt 2 531).
- **Väg 5-2, embarkerade:** tabell 5 ger 921 134, Data8 summerar till 921 380 (+0,03 %). Antal per resa i tabell 3: 359,09 (1650–1849) och 564,4 (1850–70).
- **Total:** artikelns tabell 4 ger 10 803 853 embarkerade; Data8 summerar årtiondena till 10 711 462 (−0,9 %).

## Avvikelser i källan (öppet)

1. **Artikeln och datasetet stämmer inte helt.** Tabell 4 och Data8 skiljer i de sena årtiondena: 1850-talet 241 556 mot 159 328, 1860-talet 72 356 mot 49 297. Orsaken verkar vara att raden "West Central Africa – Caribbean 1850–70" i Data8 räknats med 352 människor per resa (110 556 för 314 resor) i stället för 686, som tabell 3 och tabell 5 anger (cirka 215 000). Vägen 5-2 berörs inte (dess sena serie stämmer: 61 resor × 564 ≈ 34 400), men det visar att Data8 inte får användas utan kontroll mot artikeln. Datasetet säger själv att omkörning ger "slight variations". Förslag: ett meddelande till författarna (kontaktuppgifterna står i artikeln); jag skickar inget.
2. **Kolumnerna "TOTALS" i Data8 summerar inte till årtiondena** (till exempel väg 7-4: 2,40 miljoner mot 2,69 miljoner som årtiondena ger; dödsfallen 649 149 mot 246 024). Jag har därför bara använt årtiondenas kolumner och kontrollerat dem mot tabell 5.
3. **Embarkerade minus döda är inte alltid lika med ankomna.** Väg 52 late 1850-talet: 24 834 − 3 477 ≠ 21 527 (−170). Därför används spannet [ankomna, embarkerade] som källan ger, inte en egen beräkning.
4. **1680- och 1700-talen har exakt samma värden** för väg 5-2 (153 resor, 54 941 embarkerade). Det står så även i artikelns tabell 5, så det är källans egen uppgift och troligen en statistisk sammanträffning, men det är ovanligt.

## Riktningen

- Etappens punkter går från Ouidah (2,1° Ö, 6,25° N) till Kingston (−76,8°, 17,92°), alltså från Afrika till Karibien. Källans väg 5-2 är "embarkation Beninbukten → ankomst Karibien". **Riktningen stämmer.**
- Osäkert: (1) etappens linje är en *typisk* väg ("inte enskilda resor", som notan på vägen säger), och Karibien i källan är en hel region, inte bara Jamaica. (2) Att Ouidah hör till regionen Beninbukten bygger på Wikipedia (två artiklar) och inte på SlaveVoyages egen indelning. (3) Etapperna Liverpool–Ouidah och Kingston–Liverpool har ingen källa och inget flöde.

## Urvalets risk: bilden blir snäv

Bara väg 5-2 är med, och det är bara **8,6 %** av källans embarkationer. De största vägarna är Västcentralafrika → Brasilien (2,69 miljoner, 25 %), Biafra → Karibien (1,26 miljoner), Västcentralafrika → Karibien (1,2 miljoner, utan den felaktiga sena serien) och Beninbukten → Brasilien (1,07 miljoner). Ett flöde som bara visar 5-2 på "triangeln" kan läsas som att vägen bar hela handeln. Det måste teckenförklaringen och texten säga tydligt, och helst ska flera vägar visas på samma gång. Därför är nästa steg en fråga om hur etapperna ska knytas till källans regionpar.

## Villkoren i beslutet

| Villkor | Läge |
|---|---|
| 1. Källbelagd omfattning per väg och period, med spann | **Delvis:** en etapp, 1650–1869, med licens som går ihop |
| 2. Fast siffra per prick i teckenförklaringen, flödet bara med källan | **Inte klart:** siffran (1 000) finns i datan, men texten "per årtionde" och källlänken i teckenförklaringen saknas |
| 3. `historiker` granskar före release | **Inte gjort.** Hör till batchgranskningen före release |
| 4. Mätning på en riktig telefon | **Väntar på DasKrokodil**, se nedan |

## Vägar framåt

**(a) Aggregerade spann per period där en fri källa har dem.** Gjort för väg 5-2. Kan utökas till Västcentralafrika → Brasilien och andra vägar om DasKrokodil svarar ja på frågorna sist. Kostnad: data och översättningar, inga kodändringar (om vägarna ritas som egna etapper).
**(b) Be SlaveVoyages om tillstånd** att använda sammanställda uppskattningar (alla regioner, 1501–1866). Det skulle ge tiden före 1650 och Brasiliens delregioner. Utkast till meddelande (DasKrokodil skickar det själv):

```
Subject: Request for permission to use aggregated SlaveVoyages estimates in a CC BY 4.0 educational data set

Dear SlaveVoyages team,

I am writing on behalf of Historia-globen, a non-commercial, open-source educational web project (a rotating globe that shows what happened at the same time in different parts of the world; code under GPL-3.0, data under CC BY 4.0; https://historiagloben.se).

We would like to show the scale of the transatlantic slave trade as an animated flow along a few routes, with one dot standing for a fixed number of people. We have found that the SlaveVoyages estimates are licensed CC BY-NC 3.0 US, so we have not used them. For the period 1650-1869 we currently use the CC BY / CC0 estimates by Manning and Liu (J. World-Systems Research 26(1), 2020).

Would you permit us to use the aggregated Estimates figures (people embarked and disembarked, by region and period, 1501-1866) as data in our CC BY 4.0 data set, with full credit to SlaveVoyages and a link to the source on screen wherever the flow is shown? If CC BY 4.0 is not possible, we would be glad to hear what terms would be acceptable.

Thank you for the work you do.

Kind regards,
[name]
Historia-globen
```

**(c) Låta flödet vara avstängt.** Det är läget i dag, och det är säkert.

**Rekommendation:** (a) för den Atlantiska handeln 1650–1869, och (b) parallellt för tiden före 1650 och Brasiliens delregioner. Flödet förblir avstängt tills (a) täcker minst de tio största vägarna eller du har bestämt att en snäv bild är acceptabel med tydlig text. Indiska oceanen har ingen fri källa; där finns bara aggregerade uppskattningar i Wikipedia (se noten på vägen), och de duger inte som prickar per period.

## Frågor till DasKrokodil (svara "ja" eller "nej", en per rad)

1. Räcker licensen på Manning och Lius artikel (CC BY 4.0) och dataset (CC0), trots att de bygger på samma underlag som SlaveVoyages (deras egna uppskattningar, inte SlaveVoyages färdiga siffror)? SlaveVoyages juridiska sida säger att "data drawn from historical documents is public domain" men att "imputed data … and all data in the Estimates page" är CC BY-NC 3.0 US, och Manning och Lius uppskattningar är framräknade med egen statistik ur de dokumenterade resorna. Jag bedömer ja, men det är en licensfråga som du avgör, och datan ligger redan inne med flödet avstängt.
2. Ska vägen Angola–Brasilien få flöde från källans väg 7-4 (Västcentralafrika → Brasilien, 2,69 miljoner) fördelat jämnt över de två etapperna (Luanda–Salvador och Luanda–Rio)? Fördelningen vore ritningens, inte källans, och skulle stå så i en not.
3. Ska etapperna få flöde från *alla* källans vägar som slutar i Karibien (5,6 miljoner), i stället för bara Beninbukten (0,9 miljoner)? Det kräver att etappen står för en region och inte för en hamn.
4. Ska teckenförklaringen säga "en prick = 1 000 människor under ett årtionde" och visa källan med länk (ny gränssnittstext på fem språk)?
5. Ska jag skicka ett meddelande till författarna om raden "West Central Africa – Caribbean 1850–70" i Data8 (du skickar själv; jag skriver utkastet)?
6. Ska jag be om tillstånd hos SlaveVoyages enligt utkastet ovan (du skickar själv)?

## Beslut och utkast till meddelande till författarna

DasKrokodil svarade 2026-12-15 "gör som rekommenderat": **ja** på fråga 1, 4, 5 och 6, **nej** på fråga 2 och 3. Se [beslutet](../beslut/2026-12-15-flodets-siffror-slavhandeln.md). Inget byggs nu.

Utkast till meddelande om felet i Data8 (DasKrokodil skickar själv; kontaktuppgifter står i artikeln):

```
Subject: Possible error in Data8 of "Slave Routes Datasets, 1650s-1860s" (route 72 late) and a licensing question

Dear Professor Manning and Dr Liu,

I am writing on behalf of Historia-globen, a non-commercial, open-source educational web project. We use your estimates for route 5-2 (Bight of Benin to the Caribbean, 1650-1869) from "Research Note on Captive Atlantic Flows" (JWSR 26(1), 2020) and the CC0 dataset on Harvard Dataverse (doi:10.7910/DVN/6HLXO3, version 4). Thank you for making them openly available.

While checking the dataset against the article we noticed what looks like an error in sheet Data8:

- Row "West Central Africa - Caribbean 1850-70" (route 72 late): the parameter column gives 686.27 embarked per voyage (as in Table 3 and Table 5 of the article), but the decade values equal voyages times 352.09 (the value for route 72): 1850s 86,262 = 245 x 352.09, and 1860s 24,294 = 69 x 352.09. With 686.27 they would be about 168,100 and 47,300. Table 5 of the article gives 314 voyages x 686 = about 215,000 departures for this route; Data8 gives 110,556.
- As a consequence the 1850s and 1860s decade totals in Data8 (159,328 and 49,297 embarked) differ from Table 4 of the article (241,556 and 72,356).
- The "TOTALS" columns of Data8 do not equal the sum of the decade columns for several routes (for example route 74: 2,401,544 against 2,690,579 embarked; lost at sea 649,149 against 246,024).
- For route 52 late, embarked minus lost does not equal arrived in the 1850s (24,834 - 3,477 = 21,357, against 21,527 in the sheet).

Could you confirm whether this is an error, and whether a corrected version is planned? We would also like to confirm that the dataset may be used, with credit to you, in our CC BY 4.0 data set, as the CC0 statement on Dataverse indicates.

Thank you,
[name]
Historia-globen
```

## Mätning på en riktig telefon (villkor 4, gör DasKrokodil)

**Provläget visas inte på historiagloben.se.** Provdatan i `tests/fixtures/flodesprov.json` publiceras inte (avsiktligt: de är påhittade), så adressen `https://historiagloben.se/?flodesprov=1#y=1750&l=routes` visar inget flöde; sidan skriver bara en varning i konsolen. Produktionsadressen enligt [DEPLOYMENT.md](../DEPLOYMENT.md) är historiagloben.se. Mätningen görs därför från din dator över wifi.

På datorn, i en mapp med repot, på grenen med flödesmotorn (i dag `main`):

```bash
python3 -m http.server 8000 --bind 0.0.0.0
```

På telefonen (samma wifi; byt `DATORNS-IP` mot datorns adress i nätverket), öppna adressen:

```
http://DATORNS-IP:8000/?flodesprov=1#y=1750&l=routes
```

Tryck på **Spela** och titta efter tre saker:

1. **Går animationen jämnt?** Prova både globen och Platt vy. Prickarna ska glida utan hack; säg om det rycker och i vilken vy.
2. **Blir telefonen varm** efter ett par minuters uppspelning?
3. **Fungerar pausknappen** (prickarna ska stanna direkt), och, om du har ett tangentbord kopplat, mellanslag för paus?

Skriv svaret i #399: telefonmodell, webbläsare, och vad du såg. För en bildfrekvens i siffror: [den förra rapporten](2026-12-11-flodesmotor-matning.md#mät-på-en-riktig-telefon) beskriver hur den läses med Android och `chrome://inspect`.

## Det som inte kunde testas

- Mätning på riktig telefon och riktigt grafikkort (se ovan).
- Hur flödet ser ut för besökare: det är fortfarande avstängt, och teckenförklaringen för verkligt flöde finns inte.
- Regiongränserna i SlaveVoyages (NC-material, ej öppnat som data).
