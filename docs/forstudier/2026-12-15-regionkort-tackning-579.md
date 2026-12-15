# Förstudie: hur många regioner klarar kravet på fem händelser? Regionkort (#579)

**Datum:** 2026-12-15. **Status:** förslag till DasKrokodil. Inget regionkort är byggt och ingen data i `data/` är ändrad. Underissuena U1–U15 är skapade (punkt 9) och hämtningsläget `--regionkort` (U9) är skrivet (punkt 6). Besluten 1–8 i punkt 8 är godkända av DasKrokodil 2026-12-15 enligt rekommendationerna ([beslutet](../beslut/2026-12-15-regionkort-forstudiens-beslut.md)). **Frågan:** beslutet [2026-11-14](../beslut/2026-11-14-regionniva-per-land.md) säger att en region bara tas med när det finns en berättelse och minst fem synliga, källkontrollerade händelser. Hur många regioner i världen klarar det i dag, vilka ligger närmast, och hur många byggbatcher blir det?

Bygger på [förstudien 2026-11-14](../granskningar/2026-11-14-forstudie-regioner-i-varlden.md), [planeringen 2026-11-12](../granskningar/2026-11-12-planering-regionhistoria.md), [beslutet om länderna före regionerna](../beslut/2026-11-12-landerna-fore-regionerna.md), [Hämta hemifrån, regioner](../hamta-lokalt.md) och utkasten i `data/utkast/regioner/` (#3674). Det som redan är beslutat upprepas inte. Mätningen görs av det nya verktyget `tools/regioner_tackning.py` (prov: `tests/regioner-tackning-test.py`); alla tal här kan köras om med kommandot i punkt 2.

## 1. Kort svar

1. **166 av 4 596 regioner (3,6 %) har minst fem synliga händelser.** Vid förra mätningen (2026-11-14) var det 46, med 1 271 händelser; nu räknas 3 090 händelser.
2. **146 av dem är riktiga kandidater.** 18 är svenska län (Sveriges 25 landskap är redan byggda, [#1568](https://github.com/DasKrokodil/historia-globen/issues/1568)) och 2 är ett lands enda enhet (Guam, Nordcypern: regionen är landet).
3. **76 kan byggas nu** (nivå och underlag finns, minst tre tidsperioder och mindre än hälften krig), i **8 byggbatcher om 5–15 regionkort** (R1–R8, punkt 5). 38 är tunna (högst två perioder eller minst hälften krig) och bör vänta på fler händelser, 21 väntar på nivåbeslut eller underlag, 6 är omstridda och 5 är Nya Zeeland (regioner eller iwi-områden, öppen fråga).
4. **Närmast fem:** 55 regioner har fyra händelser och 105 har tre. Att lyfta alla 160 till fem kräver 265 nya händelser, ungefär en tiondel av hela datamängden.
5. **49 av 146 kandidater är regioner som rymmer landets huvudstad** (Berlin, Wien, Paris, Peking, Delhi, Mexico City). Händelserna där är ofta huvudstadens, inte regionens (punkt 4.4).
6. **Nivån skiljer sig mellan Natural Earth och Wikidata i 12 länder** där kandidater finns (Frankrike, Italien, Spanien, Storbritannien, Belgien, Nederländerna, Island, Litauen, Lettland, Malta, Taiwan, Saudiarabien). De väntar på ett beslut av dig (punkt 4.1).
7. **Underlaget** (artikelinledningar och namn) finns för 122 av 146 kandidater efter `lander-1` och `lander-2`. Namnen på alla fem språk finns för samtliga 146 (Natural Earth och Wikidata tillsammans). Det saknas för 24: Danmark kan hämtas hemma med dagens verktyg, resten (och alla regioners flaggor och vapen) kräver ett nytt läge i `tools/hamta_lokalt.py` (punkt 6).
8. **Åtta beslut behövs** (punkt 8). Första batchen, en pilot om fem regioner över fem världsdelar, kan börja så fort du säger ja till beslut 1–3, 7 och 8.

## 2. Så mättes det

Verktyget läser `data/events.json` och Natural Earth 1:10m admin 1, version 5.1.2 (public domain, samma fil som `tools/platser_gransar.py` använder). Det räknar en händelse till regionen vars polygon innehåller dess punkt. Regeln följer `placeEvents()` i `js/place-geo.js`: inte `draft`, inte `scope: "wide"`, hål i polygonen räknas som utanför, och en punkt i havet utanför alla regioner räknas till den region vars kant ligger inom kustmarginalen på 20 km (den grova kusten ska inte kasta en hamnstad i havet). Marginalen redovisas separat i tabellfilen (kolumnen `kust`). Utan marginalen blir det 151 regioner med minst fem i stället för 166. Verktyget ändrar ingenting i `data/`; en utväg inne i `data/` vägras.

Av 3 094 händelser i filen räknas 3 090: en är `draft`, två har `scope: "wide"` (räknas inte som en plats egen händelse) och en saknar punkt. Av de räknade ligger 29 utanför alla regioner och marginalen (till havs eller i land utan polygon).

**Kontroll mot appen.** Samma händelser räknade med appens egen `placeEvents()` (`node tools/regioner_tackning_app.mjs`) och summerade per land i verktyget: 164 av 197 länder ger exakt samma antal, 27 skiljer med en eller två och 6 med tre eller fler. Summan är 3 002 mot appens 3 008. Skillnaderna kommer av att Natural Earth ritar några enheter som egna "länder" (Nordcypern, Baikonur), att appen ritar Palestina med Östra Jerusalem (omstridda gränser, fall 3), och av grannlandsregeln och `includeEvents`, som verktyget inte efterliknar. De sex största:

| Land | Appens landskort | Summa av regionerna | Skillnad |
|---|---|---|---|
| Cypern | 19 | 8 | −11 (Nordcypern är en egen enhet i Natural Earth: 10 händelser) |
| Palestina | 11 | 5 | −6 (Jerusalem ligger hos Israel i admin 1: 6 händelser) |
| Israel | 22 | 27 | +5 |
| Frankrike | 74 | 78 | +4 |
| Tyskland | 73 | 76 | +3 |
| Kazakstan | 7 | 4 | −3 (Baikonur är en egen enhet: 1 händelse) |

Sverige (213), Peru (56), Etiopien (45) och Grönland (18) stämmer exakt. Tabellerna nedan är mätningar på Natural Earths nivå, inte på appens platser. Kör om dem med:

```bash
python3 tools/regioner_tackning.py --ne ne_10m_admin_1_states_provinces.geojson \
  --lander lander-1=inkommande/lander-1/lander.json --lander lander-2=inkommande/lander-2/lander.json \
  --slaihop FRA,ITA,ESP,GBR,LVA --csv docs/forstudier/2026-12-15-regionkort-tackning-579.csv --csv-minst 3 --md /tmp/tackning.md
```

Filen `ne_10m_admin_1_states_provinces.geojson` hämtas om den saknas (40 MB). `--lander` pekar på `lander.json` i grenarna `inkommande/lander-1` och `inkommande/lander-2` med artikelfilerna bredvid (läs ut dem med `git archive`). Tabellfilen är [`2026-12-15-regionkort-tackning-579.csv`](2026-12-15-regionkort-tackning-579.csv): alla regioner med minst tre händelser, med kategori och period per rad, huvudstad, nivå och underlag.

## 3. Resultat

### 3.1 Hela världen

| Händelser per region | Regioner | Andel |
|---|---|---|
| 5+ | 166 | 3,6 % |
| 3-4 | 164 | 3,6 % |
| 1-2 | 846 | 18,4 % |
| 0 | 3420 | 74,4 % |
| Summa | 4596 | 100 % |

Tre av fyra regioner (74,4 %) är fortfarande helt tomma. Vid förra mätningen var 46 regioner över gränsen och 118 hade minst tre; nu har 166 minst fem och 330 minst tre.

### 3.2 Per världsdel

Världsdelen är `region()` i `js/model.js` tillämpad på regionens etikettpunkt (grov: Turkiet, Ryssland och Kaukasus följer den indelningen). "Kandidater" är regionerna med minst fem efter avdragen i punkt 1.

| Världsdel | 5+ | 3–4 | 1–2 | 0 | Kandidater | Andel av kandidaterna |
|---|---|---|---|---|---|---|
| Europa | 62 | 55 | 325 | 1223 | 43 | 29,5 % |
| Asien | 40 | 48 | 191 | 860 | 40 | 27,4 % |
| Afrika | 16 | 28 | 183 | 701 | 16 | 11,0 % |
| Amerika | 30 | 27 | 106 | 522 | 30 | 20,5 % |
| Oceanien | 18 | 6 | 41 | 114 | 17 | 11,6 % |
| Summa | 166 | 164 | 846 | 3420 | 146 | 100 % |

Europa har 43 av 146 kandidater (29,5 %) trots att Sveriges 18 län inte räknas. Det följer av hur händelserna är fördelade, inte av var historien är viktigast (förstudien 2026-11-14 varnade för det). Beslutet 2026-11-28 vill bygga utanför Europa först; byggordningen i punkt 5 gör det.

### 3.3 Per land

Länder med minst en region med tre händelser eller fler (övriga länder finns i tabellfilen och i verktygets rapport). "Nivå" är hur Natural Earths enheter förhåller sig till Wikidatas regionlista ([lander-2-tabellen](../hamta-lokalt.md)): *samma* = samma nivå, *ne-finare* och *wd-finare* = en av listorna är finare, *delvis* = minst 60 % paras, *olika* = olika nivåer.

| Land | Enheter | 5+ | 3–4 | 1–2 | Nivå | Anmärkning |
|---|---|---|---|---|---|---|
| Sverige (SE) | 21 | 18 | 2 | 1 | samma | landskap byggda |
| USA (US) | 51 | 13 | 10 | 15 | samma |  |
| Kina (CN) | 32 | 11 | 7 | 8 | samma |  |
| Indien (IN) | 36 | 10 | 4 | 6 | samma |  |
| Australien (AU) | 11 | 8 | 0 | 0 | delvis |  |
| Mexiko (MX) | 33 | 6 | 5 | 8 | samma |  |
| Tyskland (DE) | 16 | 5 | 6 | 3 | wd-finare |  |
| Egypten (EG) | 27 | 5 | 4 | 12 | samma |  |
| Peru (PE) | 26 | 5 | 3 | 7 | samma |  |
| Nya Zeeland (NZ) | 24 | 5 | 1 | 9 | ne-finare |  |
| Japan (JP) | 47 | 4 | 7 | 15 | samma |  |
| Etiopien (ET) | 11 | 4 | 1 | 3 | wd-finare |  |
| Sydafrika (ZA) | 9 | 3 | 3 | 3 | samma |  |
| Italien (IT) | 110 | 3 | 2 | 21 | olika |  |
| Polen (PL) | 16 | 3 | 2 | 7 | samma |  |
| Danmark (DK) | 5 | 3 | 0 | 2 | – |  |
| Ryssland (RU) | 86 | 2 | 5 | 32 | samma |  |
| Irak (IQ) | 18 | 2 | 4 | 6 | samma |  |
| Israel (IL) | 6 | 2 | 2 | 2 | wd-finare |  |
| Schweiz (CH) | 26 | 2 | 2 | 7 | samma |  |
| Sydkorea (KR) | 17 | 2 | 2 | 7 | samma |  |
| Slovakien (SK) | 8 | 2 | 1 | 5 | samma |  |
| Grönland (GL) | 6 | 2 | 0 | 3 | – |  |
| Island (IS) | 9 | 2 | 0 | 1 | olika |  |
| Belgien (BE) | 11 | 1 | 3 | 5 | olika |  |
| Frankrike (FR) | 101 | 1 | 3 | 36 | olika |  |
| Grekland (GR) | 14 | 1 | 3 | 4 | samma |  |
| Turkiet (TR) | 81 | 1 | 3 | 15 | samma |  |
| Österrike (AT) | 9 | 1 | 3 | 3 | samma |  |
| Chile (CL) | 16 | 1 | 2 | 7 | samma |  |
| Kanada (CA) | 13 | 1 | 2 | 4 | samma |  |
| Mali (ML) | 9 | 1 | 2 | 2 | wd-finare |  |
| Storbritannien (GB) | 232 | 1 | 2 | 43 | olika |  |
| Ukraina (UA) | 25 | 1 | 2 | 8 | samma |  |
| Albanien (AL) | 12 | 1 | 1 | 5 | samma |  |
| Estland (EE) | 15 | 1 | 1 | 6 | samma |  |
| Finland (FI) | 18 | 1 | 1 | 9 | samma |  |
| Iran (IR) | 31 | 1 | 1 | 12 | samma |  |
| Konungariket Nederländerna (NL) | 15 | 1 | 1 | 7 | olika |  |
| Kosovo (XK) | 30 | 1 | 1 | 4 | – |  |
| Litauen (LT) | 10 | 1 | 1 | 4 | olika |  |
| Malta (MT) | 68 | 1 | 1 | 6 | olika |  |
| Pakistan (PK) | 8 | 1 | 1 | 2 | delvis |  |
| Papua Nya Guinea (PG) | 20 | 1 | 1 | 7 | samma |  |
| Saudiarabien (SA) | 13 | 1 | 1 | 2 | olika |  |
| Spanien (ES) | 52 | 1 | 1 | 14 | olika |  |
| Taiwan (TW) | 21 | 1 | 1 | 6 | olika |  |
| Tjeckien (CZ) | 14 | 1 | 1 | 6 | samma |  |
| Afghanistan (AF) | 34 | 1 | 0 | 6 | samma |  |
| Algeriet (DZ) | 48 | 1 | 0 | 8 | wd-finare |  |
| Bangladesh (BD) | 7 | 1 | 0 | 3 | wd-finare |  |
| Bulgarien (BG) | 28 | 1 | 0 | 8 | samma |  |
| Guam (GU) | 1 | 1 | 0 | 0 | – | landet självt |
| Guatemala (GT) | 22 | 1 | 0 | 3 | samma |  |
| Haiti (HT) | 10 | 1 | 0 | 2 | samma |  |
| Irland (IE) | 34 | 1 | 0 | 11 | delvis |  |
| Kuba (CU) | 16 | 1 | 0 | 2 | samma |  |
| Lettland (LV) | 119 | 1 | 0 | 6 | olika |  |
| Luxemburg (LU) | 3 | 1 | 0 | 2 | wd-finare |  |
| Moldavien (MD) | 40 | 1 | 0 | 6 | samma |  |
| Niger (NE) | 8 | 1 | 0 | 1 | samma |  |
| Nordcypern (CYN) | 1 | 1 | 0 | 0 | – | landet självt |
| Palestina (PS) | 2 | 1 | 0 | 0 | wd-finare |  |
| Tonga (TO) | 5 | 1 | 0 | 1 | delvis |  |
| Tunisien (TN) | 23 | 1 | 0 | 7 | samma |  |
| Ungern (HU) | 43 | 1 | 0 | 9 | ne-finare |  |
| Uzbekistan (UZ) | 14 | 1 | 0 | 3 | samma |  |
| Vanuatu (VU) | 6 | 1 | 0 | 3 | samma |  |
| Marocko (MA) | 16 | 0 | 3 | 5 | ne-finare |  |
| Sudan (SD) | 17 | 0 | 3 | 4 | ne-finare |  |
| Vietnam (VN) | 63 | 0 | 3 | 9 | ne-finare |  |
| Belarus (BY) | 7 | 0 | 2 | 4 | samma |  |
| Brasilien (BR) | 27 | 0 | 2 | 7 | samma |  |
| Cypern (CY) | 5 | 0 | 2 | 1 | wd-finare |  |
| Fiji (FJ) | 5 | 0 | 2 | 2 | samma |  |
| Franska Polynesien (PF) | 5 | 0 | 2 | 3 | – |  |
| Indonesien (ID) | 33 | 0 | 2 | 11 | wd-finare |  |
| Kenya (KE) | 8 | 0 | 2 | 3 | ne-finare |  |
| Kongo-Kinshasa (CD) | 11 | 0 | 2 | 4 | olika |  |
| Montenegro (ME) | 21 | 0 | 2 | 3 | wd-finare |  |
| Serbien (RS) | 25 | 0 | 2 | 1 | wd-finare |  |
| Angola (AO) | 18 | 0 | 1 | 3 | samma |  |
| Argentina (AR) | 24 | 0 | 1 | 6 | samma |  |
| Bajkonur (KAB) | 1 | 0 | 1 | 0 | – | landet självt |
| Bolivia (BO) | 9 | 0 | 1 | 2 | samma |  |
| Bosnien och Hercegovina (BA) | 18 | 0 | 1 | 2 | olika |  |
| Filippinerna (PH) | 118 | 0 | 1 | 5 | olika |  |
| Ghana (GH) | 10 | 0 | 1 | 5 | wd-finare |  |
| Kamerun (CM) | 10 | 0 | 1 | 1 | samma |  |
| Kuwait (KW) | 6 | 0 | 1 | 2 | samma |  |
| Mauretanien (MR) | 13 | 0 | 1 | 3 | samma |  |
| Mauritius (MU) | 16 | 0 | 1 | 2 | olika |  |
| Nigeria (NG) | 37 | 0 | 1 | 16 | samma |  |
| Nordmakedonien (MK) | 84 | 0 | 1 | 7 | ne-finare |  |
| Norge (NO) | 21 | 0 | 1 | 12 | ne-finare |  |
| Portugal (PT) | 20 | 0 | 1 | 10 | samma |  |
| Puerto Rico (PR) | 1 | 0 | 1 | 0 | – | landet självt |
| Rumänien (RO) | 42 | 0 | 1 | 7 | samma |  |
| Rwanda (RW) | 5 | 0 | 1 | 0 | samma |  |
| Singapore (SG) | 5 | 0 | 1 | 0 | samma |  |
| Slovenien (SI) | 193 | 0 | 1 | 3 | samma |  |
| Sydsudan (SS) | 10 | 0 | 1 | 0 | olika |  |
| Syrien (SY) | 15 | 0 | 1 | 5 | samma |  |
| Tanzania (TZ) | 30 | 0 | 1 | 7 | delvis |  |

104 länder har minst en region med tre händelser; 68 av dem har minst en med fem. Länder utan nivå (–) har inget Wikidata-underlag i `lander-1` eller `lander-2` (Danmark, Grönland, Kosovo, Franska Polynesien och andra områden).

### 3.4 De 50 regioner som ligger närmast fem

Alla har fyra händelser och saknar alltså en (55 regioner har fyra; listan tar de 50 med flest kategorier och perioder, i den ordningen). "Anm." visar huvudstad, om underlag saknas och om området är omstritt. Efter dem kommer 105 regioner med tre händelser (se tabellfilen).

| # | Region (adm1) | Land | Världsdel | Händelser | Kategorier | Perioder | Anm. |
|---|---|---|---|---|---|---|---|
| 1 | Sichuan (CHN-1809) | Kina | Asien | 4 | 4 | 4 |  |
| 2 | Norra Kapprovinsen (ZAF-1188) | Sydafrika | Afrika | 4 | 4 | 4 |  |
| 3 | Rio de Janeiro (BRA-627) | Brasilien | Amerika | 4 | 4 | 3 |  |
| 4 | Leewardöarna (PYF-4964) | Franska Polynesien | Oceanien | 4 | 4 | 3 | underlag saknas |
| 5 | Zuid-Holland (NLD-3485) | Konungariket Nederländerna | Europa | 4 | 4 | 3 | huvudstad: Haag, underlag saknas |
| 6 | Mopti (MLI-2809) | Mali | Afrika | 4 | 4 | 3 |  |
| 7 | La Libertad (PER-580) | Peru | Amerika | 4 | 4 | 3 |  |
| 8 | Arusha (TZA-3391) | Tanzania | Afrika | 4 | 4 | 3 |  |
| 9 | Louisiana (USA-3535) | USA | Amerika | 4 | 4 | 3 |  |
| 10 | Oklahoma (USA-3533) | USA | Amerika | 4 | 4 | 3 |  |
| 11 | Tyrolen (AUT-2329) | Österrike | Europa | 4 | 4 | 3 |  |
| 12 | Egentliga Finland (FIN-3191) | Finland | Europa | 4 | 4 | 2 |  |
| 13 | Windward Islands (PYF-4963) | Franska Polynesien | Oceanien | 4 | 4 | 2 | underlag saknas |
| 14 | Teheran (IRN-3216) | Iran | Asien | 4 | 4 | 2 | huvudstad: Teheran, underlag saknas |
| 15 | Kanagawa prefektur (JPN-1857) | Japan | Asien | 4 | 4 | 2 |  |
| 16 | Manawatu-Wanganui (NZL-3334) | Nya Zeeland | Oceanien | 4 | 4 | 2 |  |
| 17 | Limpopoprovinsen (ZAF-1210) | Sydafrika | Afrika | 4 | 4 | 2 |  |
| 18 | Minsk (BLR-4825) | Belarus | Europa | 4 | 4 | 1 | huvudstad: Minsk |
| 19 | Ayacucho (PER-586) | Peru | Amerika | 4 | 3 | 4 |  |
| 20 | Norra Gyeongsang (KOR-2509) | Sydkorea | Asien | 4 | 3 | 4 |  |
| 21 | Thüringen (DEU-1577) | Tyskland | Europa | 4 | 3 | 4 |  |
| 22 | Niederösterreich (AUT-2330) | Österrike | Europa | 4 | 3 | 4 |  |
| 23 | Assuan (EGY-1548) | Egypten | Afrika | 4 | 3 | 3 |  |
| 24 | Hunan (CHN-1808) | Kina | Asien | 4 | 3 | 3 |  |
| 25 | Čair (MKD-2913) | Nordmakedonien | Europa | 4 | 3 | 3 | huvudstad: Skopje |
| 26 | Sindh (PAK-1114) | Pakistan | Asien | 4 | 3 | 3 |  |
| 27 | Cajamarca (PER-578) | Peru | Amerika | 4 | 3 | 3 |  |
| 28 | Primorje kraj (RUS-2611) | Ryssland | Asien | 4 | 3 | 3 |  |
| 29 | Ash-Shamaliyya (SDN-878) | Sudan | Afrika | 4 | 3 | 3 |  |
| 30 | Södra Mähren (CZE-10370) | Tjeckien | Europa | 4 | 3 | 3 |  |
| 31 | Niedersachsen (DEU-1576) | Tyskland | Europa | 4 | 3 | 3 |  |
| 32 | Schleswig-Holstein (DEU-1579) | Tyskland | Europa | 4 | 3 | 3 |  |
| 33 | Brests voblast (BLR-2338) | Belarus | Europa | 4 | 3 | 2 |  |
| 34 | Peloponnesos (GRC-2885) | Grekland | Europa | 4 | 3 | 2 |  |
| 35 | Rift Valley-provinsen (KEN-890) | Kenya | Afrika | 4 | 3 | 2 |  |
| 36 | Hebei (CHN-1811) | Kina | Asien | 4 | 3 | 2 |  |
| 37 | Norra Kivu-provinsen (COD-1898) | Kongo-Kinshasa | Afrika | 4 | 3 | 2 | underlag saknas |
| 38 | Yucatán (MEX-2737) | Mexiko | Amerika | 4 | 3 | 2 |  |
| 39 | Cetinje (MNE-1500) | Montenegro | Europa | 4 | 3 | 2 |  |
| 40 | Pommerns vojvodskap (POL-3140) | Polen | Europa | 4 | 3 | 2 |  |
| 41 | Bukarest (ROU-128) | Rumänien | Europa | 4 | 3 | 2 | huvudstad: Bukarest |
| 42 | Hessen (DEU-1574) | Tyskland | Europa | 4 | 3 | 2 |  |
| 43 | Rheinland-Pfalz (DEU-1580) | Tyskland | Europa | 4 | 3 | 2 |  |
| 44 | Arizona (USA-3520) | USA | Amerika | 4 | 3 | 2 |  |
| 45 | Nara prefektur (JPN-1851) | Japan | Asien | 4 | 3 | 1 |  |
| 46 | Kustprovinsen (KEN-1193) | Kenya | Afrika | 4 | 2 | 3 |  |
| 47 | Sankt Petersburg (RUS-2337) | Ryssland | Europa | 4 | 2 | 3 |  |
| 48 | Ismailia (EGY-1531) | Egypten | Afrika | 4 | 2 | 2 |  |
| 49 | Basra (IRQ-3222) | Irak | Asien | 4 | 2 | 2 |  |
| 50 | Oriental (MAR-1454) | Marocko | Afrika | 4 | 2 | 2 |  |

Att lyfta dessa 50 till fem kräver 50 nya händelser, en per region. De är den billigaste vägen till fler regionkort (täckningsbatchar, punkt 9, U11 och U12). Danmarks Region Hovedstaden heter "Denmark" i Natural Earths engelska namnfält (kolumnen `namn` i tabellfilen); det svenska namnet är Hovedstaden.

### 3.5 Kandidaterna sorterade efter vad som återstår

| Världsdel | S1 Kan byggas nu | S2 Tunn, väntar på fler händelser | S3 Väntar på nivå eller underlag | S4 Omstridd | S5 Nya Zeeland | Summa |
|---|---|---|---|---|---|---|
| Europa | 21 | 5 | 16 | 1 | 0 | 43 |
| Asien | 21 | 13 | 1 | 5 | 0 | 40 |
| Afrika | 10 | 6 | 0 | 0 | 0 | 16 |
| Amerika | 16 | 10 | 4 | 0 | 0 | 30 |
| Oceanien | 8 | 4 | 0 | 0 | 5 | 17 |
| Summa | 76 | 38 | 21 | 6 | 5 | 146 |

- **S1** har minst fem händelser, nivå *samma*, *delvis*, *ne-finare* eller *wd-finare* med Wikidata-underlag och artikelinledning, minst tre tidsperioder och mindre än hälften krig.
- **S2** har fem händelser men högst två tidsperioder eller minst hälften krig. Av alla 146 kandidater är 43 tunna på det sättet (33 har högst två perioder, 19 har minst hälften krig); de 38 som annars hade kunnat byggas står i S2. Beslutet kräver bara fem händelser, men pedagogens varning 2026-11-10 ("Skåne betyder krig", "Grönland slutade hända på 1200-talet") gäller även här. Gränserna är mitt förslag (punkt 8, beslut 2).
- **S3** har nivå *olika* eller saknar parning mot Wikidata (inklusive de två Lima-enheterna: den ena paras bara via koordinat, den andra saknar parning). **S4** är omstridda (punkt 4.3). **S5** är Nya Zeelands fem regioner (punkt 8, beslut 6).

## 4. Där nivån, enheten eller gränsen kräver ett beslut

### 4.1 Länder där Natural Earth och Wikidata avser olika nivåer

Natural Earths admin 1 är de enheter appen ritar (`tools/platser_gransar.py`). Wikidatas lista över första nivån (P150) är den som `lander-1` och `lander-2` hämtade. När de inte är samma sak finns inget underlag för enheterna i appen. Tabellen visar de 12 länder med nivå *olika* där det finns kandidater eller regioner med tre till fyra händelser.

| Land | Natural Earth (appens nivå) | Wikidata (underlaget) | Kandidater (händelser) | Regioner med 3–4 | Förslag |
|---|---|---|---|---|---|
| Frankrike (FR) | Département (96 + 5 utomeuropeiska) | 26 regioner | Paris 25 | 3 | Sammanslagning via Natural Earths fält `region` (18 värden) ger regionerna. Nivån beslutades 2026-11-16 (#1568): region. |
| Italien (IT) | Provins (110) | 20 regioner | Neapel 5, Rom 20, Florens 5 | 2 | Sammanslagning via `region` (20 värden). Beslutad nivå: region. |
| Spanien (ES) | 52 enheter (provinser och två autonoma städer; Natural Earths typfält säger "Autonomous Community") | 20 autonoma regioner | Cádiz 6 | 1 | Sammanslagning via `region` (19 värden). Beslutad nivå: autonom region. |
| Storbritannien (GB) | 232 (kommuner, grevskap, distrikt) | 4 nationer | Westminster 23 | 2 | Nationerna kräver egen sammanslagning; `region` är statistiska områden (Greater London = 33 enheter) och rekommenderas inte. |
| Belgien (BE) | Provins (10) och Brysselregionen | 6 (regioner och gemenskaper) | Brysselregionen 6 | 3 | Blandade nivåer: vänta. |
| Konungariket Nederländerna (NL) | Provins (12) och 3 särskilda kommuner | 4 (konungarikets delar) | Noord-Holland 6 | 1 | Natural Earths provinser är rätt nivå, Wikidata-listan fel nivå. Kräver nytt underlag per provins. |
| Island (IS) | Region (8) och en stad | 6 valkretsar | Suðurland 9, Reykjavík 6 | 0 | Wikidatas lista är valkretsar. Natural Earths regioner är rätt nivå; kräver nytt underlag. |
| Litauen (LT) | Län (10) | 59 kommuner | Vilnius 13 | 1 | Kommuner är inte regioner. Länen är rätt nivå; kräver nytt underlag. |
| Lettland (LV) | Kommun (110) och 9 städer | 41 kommuner | Riga 11 | 0 | Kommuner. Lettlands fem landskap finns som `region` (Riga 11 händelser). |
| Malta (MT) | 68 enheter utan typ | 6 regioner | Rabat 8 | 1 | Enheterna är för fina och Wikidata-listan är en annan nivå. Vänta. |
| Taiwan (TW) | Härad (13) och 5 särskilda kommuner | 7 | Taipei 6 | 1 | Omstridd (fall 10); se 4.3. |
| Saudiarabien (SA) | Region (13) | 1 (en lista) | Al-Madinah 6 | 1 | Wikidata saknar en riktig lista. Natural Earths regioner är rätt nivå; kräver nytt underlag. |

**Efter en sammanslagning via `region`** (verktygets `--slaihop`) blir det 12 regioner med minst fem i Frankrike, Italien, Spanien och Lettland, i stället för de sex kandidaterna på Natural Earths nivå (Paris, Rom, Neapel, Florens, Cádiz, Riga):

| Region (sammanslagen) | Land | Enheter | Händelser | Kategorier | Perioder |
|---|---|---|---|---|---|
| Île-de-France | Frankrike | 8 | 31 | 11 | 5 |
| Lazio | Italien | 5 | 20 | 8 | 7 |
| Riga | Lettland | 30 | 11 | 5 | 4 |
| Sicily | Italien | 9 | 10 | 7 | 3 |
| Andalucía | Spanien | 8 | 9 | 6 | 5 |
| Auvergne-Rhône-Alpes | Frankrike | 12 | 8 | 5 | 4 |
| Toscana | Italien | 10 | 8 | 4 | 2 |
| Hauts-de-France | Frankrike | 5 | 6 | 3 | 3 |
| Veneto | Italien | 7 | 6 | 4 | 3 |
| Grand Est | Frankrike | 10 | 5 | 4 | 5 |
| Provence-Alpes-Côte-d'Azur | Frankrike | 6 | 5 | 3 | 4 |
| Campania | Italien | 5 | 5 | 2 | 3 |

Sammanslagning kräver att `tools/platser_gransar.py` lär sig slå ihop enheter (i dag väljs en enhet med `boundary.admin1`) och att regionlistan öppnas ur en officiell källa före bygge, som förstudien 2026-11-14 redan sa. Storbritannien är inte med: Natural Earths statistiska områden ger Greater London 29 och South East 8, men nationerna England, Skottland, Wales och Nordirland är redan Storbritanniens landskort.

### 4.2 Kommuner i stället för regioner

Fyra länder har kommuner där en region väntas (Wikidatas lista i `lander-2`). I Slovenien och Nordmakedonien är även Natural Earth på kommunnivå.

| Land | Enheter i Natural Earth | Vad enheterna är | Händelser i alla enheter | Mest i en enhet | Slutsats |
|---|---|---|---|---|---|
| Slovenien | 193 | 181 kommuner, 12 statistiska regioner | 6 | Ljubljana 3 | Ingen regionnivå som bär historien. Hoppa över; historiska landsdelar vore en egen ritning och ett eget beslut. |
| Nordmakedonien | 84 | 72 statistiska regioner, 12 kommuner | 12 | Čair 4 | Samma: hoppa över. |
| Litauen | 10 | 10 län (Wikidata: 59 kommuner) | 20 | Vilnius 13 | Länen är rätt nivå, men underlaget i `lander-2` är kommuner. Nytt underlag krävs (punkt 6). |
| Lettland | 119 | 110 kommuner, 9 republikstäder (Wikidata: 41) | 18 | Riga 11 | Fem traditionella landskap via `region`, eller hoppa över. |

### 4.3 Omstridda regioner

Sex kandidater ligger i områden som [omstridda gränser](../omstridda-granser.md) beskriver. Landskortet för respektive land är redan beslutat; ett regionkort är ett nytt beslut eftersom det pekar ut området.

| Region (adm1) | Händelser | Fall i omstridda-granser.md | Läge |
|---|---|---|---|
| Västbanken (WEB+00?) | 5 | 3 | Palestina har landskort med gräns ur Natural Earth och bara två enheter i admin 1 (Västbanken och Gaza). Regionen är nästan hela landet. |
| Jerusalem (ISR-3058) | 6 | 3 | Natural Earth lägger Jerusalem hos Israel; appen ritar Östra Jerusalem i Palestina. Regionen skulle visa en annan linje än landskortet. |
| Priština (KOS-5902, Natural Earths "Kosovo and Metohija") | 5 | 8 | Kosovo har egen stat från 2008 i appen. Enheten har svenska namnet Priština och är en liten distriktspolygon, en av 30 enheter i admin 1. |
| Taipei (TWN-1166) | 6 | 10 | Taiwan har landskort. Enheten är en stad (särskild kommun). |
| Tibet (CHN-1662) | 6 | 19 | Beslut 2026-11-30: ingår i Kinas kontur; händelser skrivs "enligt …" där källorna skiljer sig. Ett regionkort är ett eget beslut. |
| Xinjiang (CHN-1756) | 5 | 19 | Samma som Tibet. |

Donetsk (3 händelser) och övriga omstridda enheter i `docs/omstridda-granser.md` har färre än fem och kommer först när de når gränsen.

### 4.4 Huvudstadsregioner

49 av 146 kandidater innehåller landets nuvarande huvudstad (Wikidatas huvudstad med koordinat i polygonen). I en del länder är regionen staden (Berlin, Wien, Prag, Bryssel, Washington), i andra är staden en liten del av en stor region (Ontario, Gauteng, Masoviens vojvodskap). I Frankrike, Storbritannien och Italien är Natural Earths enhet ett département, en stadsdel eller en provins, och regionkortet blir nästan ett stadskort med huvudstadens händelser. De märks i tabellfilen (kolumnen `huvudstad`).

## 5. Byggbatcher

Förslaget följer beslutet 2026-11-28 (utanför Europa först, spridning över världsdelar), kravet att regioner bara byggs inom länder som redan har landskort (alla 197 länder och Grönland har det) och tillägget i #1568 att första omgången är **högst fem regioner per pull request**. Därför är R1 en pilot om fem; därefter högst 20 per batch, ett land eller en grupp länder (beslut 1).

Vad varje batch kräver är samma sak för alla S1-regioner: **gräns** ur Natural Earth med `adm1` (`tools/platser_gransar.py`, public domain, redan på plats), **namn** på fem språk (Natural Earth och Wikidata ger tillsammans alla fem för alla S1-regioner; språkexperterna stickprovskontrollerar), **artikelinledning** (finns i `lander-1` eller `lander-2` för alla S1), **händelser** (de minst fem som redan finns, källkontrollerade, med `note` där källorna är oense) och **regiontexten** (ny, skriven av Claude Code med öppnad källa per uppgift, `draft` till `source-checked`). Flagga och vapen är inte hämtade för regioner (punkt 6).

| Batch | Område | Regionkort | Händelser | Regioner | Beror på |
|---|---|---|---|---|---|
| R1 | Pilot: fem världsdelar | 5 | 77 | Kalifornien (USA), New South Wales (Australien), Kyoto prefektur (Japan), Västra Kapprovinsen (Sydafrika), Cusco (Peru) | Beslut 1–3, 7, 8 |
| R2 | Sydasien och Mellanöstern | 10 | 86 | Indien 7 (Västbengalen, Rajasthan, Gujarat, Maharashtra, Karnataka, Tamil Nadu, Delhi), Pakistan (Punjab), Turkiet (Istanbul), Irak (Bagdad) | R1 klar. Kashmir och Aksai Chin ingår inte |
| R3 | Amerika | 15 | 115 | USA 5 (Ohio, New Mexico, Alaska, Hawaii, Illinois), Mexiko 6 (Chiapas, Veracruz, Oaxaca, Puebla, delstaten Mexiko, Mexico City), Kanada (Ontario), Chile (Valparaíso), Peru (Ancash), Kuba (Havanna) | R1 klar |
| R4 | Östasien | 11 | 95 | Kina 7 (Guangdong, Zhejiang, Peking, Shaanxi, Shanxi, Henan, Hubei), Japan 3 (Fukuoka, Nagasaki, Tokyo), Sydkorea (Seoul) | R1 klar. Tibet och Xinjiang ingår inte (S4) |
| R5 | Oceanien | 6 | 57 | Australien 5 (Västra Australien, Nordterritoriet, Queensland, Victoria, Tasmanien), Vanuatu (Shefa) | R1 klar. Urfolksområden saknas i alla källor (som för landskortet) |
| R6 | Afrika | 9 | 81 | Egypten 5 (Al-Wadi al-Jadid, Alexandria, Kairo, Giza, Qena), Etiopien 2 (Tigray, Addis Abeba), Sydafrika (Gauteng), Niger (Agadez) | R1 klar. Tigray: kriget 2020–22 kräver "enligt …" |
| R7 | Mellaneuropa | 14 | 142 | Tyskland 5 (Berlin, Sachsen, Bayern, Nordrhein-Westfalen, Baden-Württemberg), Österrike (Wien), Schweiz (Genève), Luxemburg, Slovakien 2, Polen 2, Tjeckien (Prag), Ungern (Budapest) | R1–R6 klara (Europa sist enligt 2026-11-28) |
| R8 | Övriga Europa | 6 | 49 | Irland (Dublin), Estland (Harjumaa), Finland (Nyland), Moldavien (Chișinău), Bulgarien (Sofia), Ukraina (Kiev) | R7 klar |
| Summa |  | 76 | 702 |  |  |

Tillsammans 76 regionkort i 8 pull requests. Europa kommer sist: R7 och R8 är de europeiska (20 kort), så de första sex batcherna ger 56 kort utanför Europa. Om regionerna läggs i `data/platser.json` med `partOf` som landskapen ändrar varje pull request bara sina egna poster och krockar inte med de andra ([beslutet 2026-11-16](../beslut/2026-11-16-europa-och-landskap.md)). Datamodellen är inte ändrad här.

### Väntar på fler händelser eller på ett beslut

| Grupp | Vad | Regioner | Vilka (urval) | Vad som väntar |
|---|---|---|---|---|
| S2 | Tunna: fem händelser men högst två perioder eller minst hälften krig | 38 | USA 7 (Pennsylvania, New York, Florida, Virginia, Washington, Massachusetts, Kansas), Indien 3, Etiopien 2 (Afar, Amhara), Australien 2, Kina 2 (Jiangsu, Shandong), Ryssland 2 och 20 till (tabellfilen) | Ny täckning för just dessa regioner (U11). Länka [#2880](https://github.com/DasKrokodil/historia-globen/issues/2880) för Afrika och Asien 1300–1400-tal; USA och Indien saknar öppet täckningsissue. |
| S3 | Nivå eller underlag saknas | 21 | Frankrike (Paris), Italien 3 (Rom, Neapel, Florens), Spanien (Cádiz), Storbritannien (Westminster), Belgien (Bryssel), Nederländerna (Noord-Holland), Island 2, Litauen (Vilnius), Lettland (Riga), Malta (Rabat), Saudiarabien (Al-Madinah), Danmark 3, Grönland 2, Peru (två Lima-enheter) | Beslut 4 och nytt läge i `hamta_lokalt.py` (U9, U10); Danmark kan hämtas direkt (punkt 6). |
| S4 | Omstridda | 6 | Västbanken, Jerusalem, Priština, Taipei, Tibet, Xinjiang | Beslut 5 (U14). |
| S5 | Nya Zeeland | 5 | Wellington, Waikato, Canterbury, Bay of Plenty, Northland | Beslut 6: dagens regioner eller iwi-områden (öppet sedan #1568, U15). |

Dessutom 55 regioner med fyra och 105 med tre händelser (punkt 3.4). Den största hävstången är täckning: **en ny händelse i vardera av de 55 regionerna med fyra ger upp till 55 nya kandidater**.

## 6. Nedladdning: vad som saknas och kommandot hemma

Hämtningar från Wikimedia och Wikidata görs hemma (429 från molnet, [beslutet 2026-12-09](../beslut/2026-12-09-hamta-hemifran-som-arbetssatt.md)). Ingen hämtning till `inkommande/` är gjord här; Wikidata-frågorna för det nya läget är bara provkörda (punkten nedan).

**Underlaget efter `lander-1` och `lander-2`.** För 122 av 146 kandidater finns Wikidata-posten och artikelinledningen (`wikipedia__*.json`), och namn på alla fem språk finns för samtliga (Natural Earth och Wikidata tillsammans; de fylls inte på, appen visar `en` och sedan `sv` när ett språk saknas). Det som saknas (24 kandidater):

| Land | Kandidater som saknar underlag | Orsak | Hämtbart med dagens verktyg? |
|---|---|---|---|
| Danmark | Syddanmark, Själland, Hovedstaden | Landet ingår varken i `lander-1` (länder utan landskort då) eller `lander-2` (53 koder) | Ja, kommandot nedan |
| Italien | Neapel, Rom, Florens | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Grönland | Sermersooq, Kujalleq | Ingår inte i landlistan som `--lander` bygger på (självständiga stater med ISO-nummer) | Ja, `--regionkort` (U9) |
| Island | Suðurland, Reykjavík | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Belgien | Brysselregionen | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Frankrike | Paris | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Konungariket Nederländerna | Noord-Holland | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Kosovo | Priština | Ingår inte i landlistan som `--lander` bygger på (självständiga stater med ISO-nummer) | Ja, `--regionkort` (U9) |
| Lettland | Riga | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Litauen | Vilnius | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Malta | Rabat | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Peru | Lima (två enheter) | Två Lima-enheter: den ena paras bara via koordinat, den andra saknar parning; kontrollera mot ISO-koderna | Ja, `--regionkort` (U9) |
| Saudiarabien | Al-Madinah | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Spanien | Cádiz | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Storbritannien | Westminster | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Taiwan | Taipei | Wikidatas lista är en annan nivå än Natural Earth (punkt 4.1) | Ja, `--regionkort` (U9) |
| Tonga | Tongatapu | Artikeln för Tongatapu hämtades inte (posten finns) | Ja, `--regionkort` (U9) |

**Danmark ensamt** (behövs inte om du kör `--regionkort` längre ner; fem regioner, artikelinledningar och namn; cirka en halvtimme, kör om samma kommando efter ett avbrott):

```bash
python3 tools/hamta_lokalt.py --namn lander-3 --lander DK --regioner --push
```

Skriv sedan till Claude Code: "Grenen `inkommande/lander-3` finns". Beslutet 2026-11-14 säger att Danmark på regionnivå är "land räcker", så hämtningen behövs inte före ett beslut om Danmark; den är en förberedelse.

**Allt annat hämtas med det nya läget `--regionkort` (U9, [#3759](https://github.com/DasKrokodil/historia-globen/issues/3759)).** `--lander ... --regioner` frågar Wikidata efter första nivån (P150), och den är fel nivå i de 12 länderna i punkt 4.1 (och Grönland och Kosovo är inte med i landlistan). Skript för stora hämtningar ska finnas ([beslutet 2026-12-10](../beslut/2026-12-10-skript-for-stora-hamtningar.md)), så läget räknar själv ut vad som återstår: det läser `data/events.json` och Natural Earth, tar varje region med minst tre synliga händelser (306 i dag, varav 146 med minst fem; Sveriges landskap hoppas över) och parar dem med Wikidata via Natural Earths eget fält `wikidataid` (302 av 306 har det; resten får Natural Earths artikellänk eller bara namn). Frankrikes, Italiens och Spaniens enheter slås ihop till regioner (16 grupper), och gruppens Wikidata-post hittas via överordnat område (P131). För varje region hämtas namn på fem språk (saknas ett språk används engelska, annars lokalt namn, och `regionkort.json` säger vilket), ISO 3166-2, typ, koordinat, grundande, artikelns inledning (engelska, annars sv, de, es eller fr) och högst två flaggor och två vapen från Commons. Det som redan hämtats i `lander-1` och `lander-2` hämtas inte igen. Frågorna är provkörda mot Wikidata från molnet; artiklar och bilder kunde inte hämtas här (429), så den delen är provad med falska svar.

**Kommando hemma** (cirka 300 regioner, 1–2 timmar; kör om samma kommando efter ett avbrott):

```bash
python3 tools/hamta_lokalt.py --namn regionkort-1 --regionkort --original --push
```

Skriv sedan till Claude Code: "Grenen `inkommande/regionkort-1` finns". Danmarks regioner ingår, så kommandot för `lander-3` ovan behövs inte. Beskrivning och flaggor: [docs/hamta-lokalt.md](../hamta-lokalt.md).

**Flaggor och vapen för regioner är inte hämtade alls.** `lander-1` och `lander-2` hämtade bara landets egna (högst två per land). Du bad 2026-11-10 om regionens flagga och vapen på korten, så beslut 7 gäller om det kravet står kvar; de behöver i så fall hämtas för R1 först. Vapen har juridiska varningar på Commons (planeringen 2026-11-12, förslaget om licens- och symbolgranskare); de kontrolleras per fil.

## 7. Vad förstudien visar om beslutsunderlaget

- Kravet "minst fem" avgör **antalet**, inte om regionen är intressant. Av de 146 som klarar det är 49 huvudstadsregioner och 43 tunna (punkt 3.5). Det talar för ett tillägg om bredd (minst tre perioder, mindre än hälften krig) som riktlinje i stället för krav, på samma sätt som riktvärdet tolv för länder ([2026-11-12, punkt 4](../beslut/2026-11-12-landerna-fore-regionerna.md)).
- Skevheten följer våra händelser. Europa har 62 regioner över gränsen mot Afrikas 16, och Sverige ensamt 18 av 166. Täckningsissuet [#2880](https://github.com/DasKrokodil/historia-globen/issues/2880) för Afrika och Asien är därför den regionala hävstången.
- Pedagogens varning från 2026-11-10 (regionkort får inte lära ut "Skåne betyder krig") gäller de 19 kandidater där minst hälften av händelserna är krig.

## 8. Beslutspunkter

Förslag, inget är beslutat. Svara ja eller nej per punkt.

| # | Fråga | Rekommendation |
|---|---|---|
| 1 | Godkänn byggordningen R1–R8 (utanför Europa först) med R1 som pilot om fem regioner, därefter högst 20 per batch? | **Ja.** Följer 2026-11-28 och #1568. R1 provar kortformatet över fem världsdelar innan resten byggs. |
| 2 | Ska tunna regioner (högst två perioder eller minst hälften krig; 38 annars byggklara) vänta på fler händelser trots att de har fem? | **Ja, vänta** och lägg täckning för dem (U11). Beslutet 2026-11-14 kräver bara fem, så det är ett tillägg som du avgör. |
| 3 | Ska huvudstadsregioner (49 st) byggas som vanliga regionkort? | **Ja där Natural Earths enhet är en riktig region** (Berlin, Wien, Delhi, Kairo, Peking), **nej där den är en stadsdel eller ett département** (Paris, Westminster, Rom). De senare väntar på beslut 4. |
| 4 | Nivå för Frankrike, Italien, Spanien, Storbritannien, Belgien, Nederländerna, Island, Litauen, Lettland, Malta och Saudiarabien (punkt 4.1)? | **Frankrike, Italien, Spanien:** region via sammanslagning (11 regioner med minst fem), men först när en officiell regionlista är öppnad (U10). **Storbritannien:** nationerna, redan landskortet. **Övriga:** vänta; Litauen, Lettland, Slovenien och Nordmakedonien har kommuner i stället för regioner (4.2) och hoppas över. |
| 5 | Vilka omstridda regioner ska få kort (Västbanken, Jerusalem, Priština, Taipei, Tibet, Xinjiang)? | **Inga i första omgången.** De tas upp ett och ett med fallet i `omstridda-granser.md` som grund (U14). |
| 6 | Nya Zeeland: dagens regioner eller iwi-områden? | **Dagens regioner med öppen not om iwi**, eller vänta tills urfolksfrågan är avgjord. Öppet sedan #1568; fem kort (S5) står stilla till svar. |
| 7 | Ska regionkorten ha flagga och vapen (önskemålet 2026-11-10)? | **Ja, men bara där de finns som fria filer.** Kräver nytt hämtläge (U9); utan det byggs R1 utan, och emblemen läggs till senare. |
| 8 | Ordet och typerna: "region" betyder världsdel i gränssnittet. Typer som delstat, provins, prefektur, département och län behöver ordlisteposter på fem språk (cirka 10–15, förstudien 2026-11-14 punkt 5.8). Godkänn att typerna väljs per land och förs in i ordlistan i R1? | **Ja.** R1 använder fyra typer (delstat, prefektur, provins, departement); ordlistan växer med typerna, inte med regionerna. |

## 9. Förslag på underissues

Issuen är skapade 2026-12-15 (efter ditt ja), med `beslut-krävs` och utan `redo`; U9 är tagen och har `pågår`. Modellnivå enligt beslutet 2026-11-02: Opus för källor, historiska fakta och beslut, Sonnet medium för skript och normalt dataarbete, Sonnet high för gränssnitt. Storlek: S under en dag, M en till tre dagar, L flera pull requests.

| # | Titel | Batch | Beror på | Storlek | Modellnivå |
|---|---|---|---|---|---|
| U1 (#3751) | Regionkort R1: pilot om fem regioner (Kalifornien, New South Wales, Kyoto, Västra Kapprovinsen, Cusco) | R1 | Beslut 1–3, 7, 8 | M | Opus för texterna, Sonnet medium för data och gränser |
| U2 (#3752) | Regionkort R2: Indien, Pakistan, Turkiet, Irak (10) | R2 | U1 | M | Opus |
| U3 (#3753) | Regionkort R3: Amerika (15) | R3 | U1 | L | Opus |
| U4 (#3754) | Regionkort R4: Kina, Japan, Sydkorea (11) | R4 | U1 | M–L | Opus |
| U5 (#3755) | Regionkort R5: Australien och Vanuatu (6) | R5 | U1 | M | Opus |
| U6 (#3756) | Regionkort R6: Egypten, Etiopien, Sydafrika, Niger (9) | R6 | U1 | M | Opus |
| U7 (#3757) | Regionkort R7: Mellaneuropa (14) | R7 | U1, U6 | L | Opus |
| U8 (#3758) | Regionkort R8: övriga Europa (6) | R8 | U7 | M | Opus |
| U9 (#3759) | Hämta regionunderlag per kandidat (ISO 3166-2, artikelinledning, flagga och vapen): läget `--regionkort` i `hamta_lokalt.py` med prov (skrivet, väntar på hämtning hemma) | Alla | Beslut 4, 7 | M, därefter hämtning hemma | Sonnet medium |
| U10 (#3760) | Regionnivå för Frankrike, Italien, Spanien: öppna officiell regionlista och lär `platser_gransar.py` slå ihop enheter via `region` | Efter R8 | Beslut 4 | M–L | Opus för källkontrollen, Sonnet medium för verktyget |
| U11 (#3761) | Täckning: en händelse till varje region med fyra händelser (55 st) och de tunna kandidaterna (38 st), efter världsdel | Före R2–R8 | — | L (omgångar om högst 12 per PR) | Opus för källor, Sonnet medium |
| U12 (#3762) | Täckning: Afrika och Asien för regionerna med tre och fyra händelser (länka #2880) | Före R6 | #2880 | L | Opus |
| U13 (#3763) | Beslut: bredd för regionkort (minst tre perioder, mindre än hälften krig) som riktlinje | — | Beslut 2 | S | Opus |
| U14 (#3764) | Beslut: omstridda regioner (Västbanken, Jerusalem, Priština, Taipei, Tibet, Xinjiang) | Efter R8 | Beslut 5 | S | Opus |
| U15 (#3765) | Beslut: Nya Zeelands regionnivå (regioner eller iwi) | Efter R5 | Beslut 6 | S | Opus |

## 10. Vad som inte är gjort eller kontrollerat

- Mätningen räknar bara de händelser som finns (3 090). Den mäter inte var det borde finnas händelser, och den mäter inte om det finns en **berättelse**, som beslutet 2026-11-14 också kräver; det avgör historikern per region.
- Natural Earth är en nutida gräns i en äldre filversion (5.1.2). Norge och Kroatien ligger efter Wikidata (lander-2-tabellen); inget av dem har kandidater.
- Världsdelen är grov (`region()`), huvudstadsmärket bygger på Wikidatas koordinat för nuvarande huvudstad, och "tunn" är mitt förslag, inte ett beslut.
- Kustmarginalen följer appens regel men inte grannlandspolygonerna (`boundary.neighbours`) och `includeEvents`; mot appens landskort skiljer sig 33 av 197 länder (de flesta med 1–2, punkt 2).
- Ingen officiell källa för regionnivån per land är öppnad (som förstudien 2026-11-14 sa). Det jag säger om vad Natural Earths enheter är kommer från Natural Earths egna fält (`type_en`, `region`), Wikidatas P31 och storleken på de två listorna.
- Ingen hämtning av filer från Wikimedia är gjord (Wikidata-frågorna för `--regionkort` är provkörda, 429 stoppade artiklar och bilder), ingen expert (historiker, geograf, språk) är kallad, och ingen text i `data/` är skriven. Underlaget i `lander-1` och `lander-2` är inte granskat av en människa.

Berör: [#579](https://github.com/DasKrokodil/historia-globen/issues/579), [#1568](https://github.com/DasKrokodil/historia-globen/issues/1568), [#1274](https://github.com/DasKrokodil/historia-globen/issues/1274), [#2880](https://github.com/DasKrokodil/historia-globen/issues/2880), [#3674](https://github.com/DasKrokodil/historia-globen/issues/3674), [`docs/omstridda-granser.md`](../omstridda-granser.md).
