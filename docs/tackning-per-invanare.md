# Händelser per invånare och land

Genereras av `python3 tools/tackning.py --per-invanare` (#4309). Redigera inte för hand. Den föreslagna ordningen för täckningsrundorna står i [tackning-ordning.md](tackning-ordning.md). Läget 2026-12-21; listan uppdateras inte av sig själv, kör skriptet igen före varje runda.

**Så räknas det.** Ett land är en plats med `type` `country` i `data/platser.json`. Händelserna är de synliga (`source-checked`, `two-sources`) som platskortet visar, alltså `eventIds` i `data/genererat/platser.json` (dagens gräns, 20 km kustmarginal och `includeEvents`, som `placeEvents()` i `js/place-geo.js`). Samma händelse kan räknas i två länder när den ligger vid en gräns. Globala händelser utan punkt räknas inte. Krig = `kind` `war` eller kategorin krig. Tunt = kortet är märkt `thin` (hållbarhetsriktlinjen, #3424).

**Befolkning:** [World Bank, World Development Indicators: Population, total (SP.POP.TOTL)](https://data.worldbank.org/indicator/SP.POP.TOTL), licens CC BY-4.0 (https://datacatalog.worldbank.org/public-licenses#cc-by), år 2025, Världsbankens uppdatering 2026-12-16, hämtad 2026-12-21 via api.worldbank.org. Landets nummer i Natural Earth (`boundary.ne`) är översatt till ISO alfa-3 med Natural Earth 5.1.2 (public domain). Ögonblicksbilden ligger i `tools/befolkning-wdi.json`, är bara underlag och läses inte av appen; den är därför inte en källa i `data/sources.json`.

Alla länder med befolkning i källan: 3 403 händelser på 8,18 miljarder invånare, i snitt 0,42 händelser per miljon.

Sorterat på händelser per miljon invånare, lägst först; lika täthet: folkrikast först. Först länderna med minst 25 miljoner invånare (samma gräns som geografens fynd G8 i faktabalansgranskningen 2026-12-21), sedan övriga. För små länder säger talet per miljon lite: en händelse till ger ett stort hopp.

## Länder med minst 25 miljoner invånare (58)

| # | Land | Befolkning (miljoner) | Händelser | Per miljon | Krig | Tunt |
|---:|---|---:|---:|---:|---:|---|
| 1 | Jemen | 41,8 | 2 | 0,05 | 0 (0 %) | thin |
| 2 | Bangladesh | 175,7 | 9 | 0,05 | 6 (67 %) | thin |
| 3 | Pakistan | 255,2 | 16 | 0,06 | 2 (12 %) |  |
| 4 | Nepal | 29,6 | 2 | 0,07 | 1 (50 %) | thin |
| 5 | Venezuela | 28,5 | 2 | 0,07 | 1 (50 %) | thin |
| 6 | Myanmar | 54,9 | 4 | 0,07 | 0 (0 %) | thin |
| 7 | Malaysia | 36,0 | 3 | 0,08 | 0 (0 %) | thin |
| 8 | Indien | 1463,9 | 123 | 0,08 | 20 (16 %) |  |
| 9 | Thailand | 71,6 | 7 | 0,10 | 0 (0 %) | thin |
| 10 | Brasilien | 212,8 | 21 | 0,10 | 0 (0 %) |  |
| 11 | Indonesien | 285,7 | 29 | 0,10 | 0 (0 %) |  |
| 12 | Filippinerna | 116,8 | 12 | 0,10 | 1 (8 %) |  |
| 13 | Moçambique | 35,6 | 4 | 0,11 | 0 (0 %) | thin |
| 14 | Uganda | 51,4 | 6 | 0,12 | 0 (0 %) | thin |
| 15 | Kina | 1406,6 | 167 | 0,12 | 38 (23 %) |  |
| 16 | Madagaskar | 32,7 | 4 | 0,12 | 0 (0 %) | thin |
| 17 | Nigeria | 237,5 | 30 | 0,13 | 7 (23 %) |  |
| 18 | Colombia | 53,4 | 7 | 0,13 | 2 (29 %) | thin |
| 19 | Elfenbenskusten | 32,7 | 5 | 0,15 | 0 (0 %) | thin |
| 20 | Kongo-Kinshasa | 112,8 | 19 | 0,17 | 6 (32 %) |  |
| 21 | Angola | 39,0 | 7 | 0,18 | 1 (14 %) | thin |
| 22 | Vietnam | 101,6 | 22 | 0,22 | 8 (36 %) |  |
| 23 | Nordkorea | 26,6 | 6 | 0,23 | 4 (67 %) | thin |
| 24 | Kamerun | 29,9 | 7 | 0,23 | 0 (0 %) | thin |
| 25 | Niger | 27,9 | 7 | 0,25 | 0 (0 %) | thin |
| 26 | Tanzania | 70,5 | 18 | 0,26 | 2 (11 %) |  |
| 27 | Uzbekistan | 37,1 | 10 | 0,27 | 1 (10 %) | thin |
| 28 | Afghanistan | 43,8 | 12 | 0,27 | 7 (58 %) | thin |
| 29 | Algeriet | 47,4 | 14 | 0,30 | 6 (43 %) |  |
| 30 | Kenya | 57,5 | 18 | 0,31 | 0 (0 %) |  |
| 31 | Argentina | 45,9 | 15 | 0,33 | 3 (20 %) |  |
| 32 | Ghana | 35,1 | 12 | 0,34 | 2 (17 %) |  |
| 33 | Sudan | 51,7 | 18 | 0,35 | 2 (11 %) |  |
| 34 | Etiopien | 135,5 | 48 | 0,35 | 10 (21 %) |  |
| 35 | Saudiarabien | 37,0 | 14 | 0,38 | 2 (14 %) |  |
| 36 | Iran | 92,4 | 35 | 0,38 | 6 (17 %) |  |
| 37 | Marocko | 38,4 | 17 | 0,44 | 8 (47 %) |  |
| 38 | Kanada | 41,7 | 19 | 0,46 | 0 (0 %) |  |
| 39 | Turkiet | 85,9 | 42 | 0,49 | 16 (38 %) |  |
| 40 | Spanien | 49,4 | 25 | 0,51 | 4 (16 %) |  |
| 41 | Ryssland | 143,5 | 76 | 0,53 | 6 (8 %) |  |
| 42 | Mexiko | 131,9 | 85 | 0,64 | 22 (26 %) |  |
| 43 | USA | 341,8 | 221 | 0,65 | 38 (17 %) |  |
| 44 | Sydkorea | 51,7 | 34 | 0,66 | 12 (35 %) |  |
| 45 | Syrien | 25,7 | 17 | 0,66 | 7 (41 %) |  |
| 46 | Ukraina | 39,0 | 28 | 0,72 | 12 (43 %) |  |
| 47 | Egypten | 118,4 | 86 | 0,73 | 13 (15 %) |  |
| 48 | Japan | 123,4 | 99 | 0,80 | 18 (18 %) |  |
| 49 | Mali | 25,2 | 22 | 0,87 | 3 (14 %) |  |
| 50 | Tyskland | 83,5 | 81 | 0,97 | 15 (19 %) |  |
| 51 | Sydafrika | 64,7 | 68 | 1,05 | 10 (15 %) |  |
| 52 | Irak | 47,0 | 51 | 1,08 | 20 (39 %) |  |
| 53 | Polen | 36,4 | 42 | 1,15 | 18 (43 %) |  |
| 54 | Frankrike | 69,0 | 80 | 1,16 | 18 (22 %) |  |
| 55 | Italien | 58,9 | 69 | 1,17 | 6 (9 %) |  |
| 56 | Storbritannien | 69,5 | 86 | 1,24 | 4 (5 %) |  |
| 57 | Peru | 34,6 | 61 | 1,76 | 11 (18 %) |  |
| 58 | Australien | 27,6 | 106 | 3,84 | 8 (8 %) |  |

## Övriga länder (139)

| # | Land | Befolkning (miljoner) | Händelser | Per miljon | Krig | Tunt |
|---:|---|---:|---:|---:|---:|---|
| 1 | Jordanien | 11,5 | 0 | 0,00 | 0 | thin |
| 2 | Nicaragua | 7,0 | 0 | 0,00 | 0 | thin |
| 3 | Oman | 5,5 | 0 | 0,00 | 0 | thin |
| 4 | Qatar | 2,9 | 0 | 0,00 | 0 | thin |
| 5 | Guyana | 0,84 | 0 | 0,00 | 0 | thin |
| 6 | Bhutan | 0,80 | 0 | 0,00 | 0 | thin |
| 7 | Surinam | 0,64 | 0 | 0,00 | 0 | thin |
| 8 | Maldiverna | 0,53 | 0 | 0,00 | 0 | thin |
| 9 | Brunei | 0,47 | 0 | 0,00 | 0 | thin |
| 10 | Saint Lucia | 0,18 | 0 | 0,00 | 0 | thin |
| 11 | Kiribati | 0,14 | 0 | 0,00 | 0 | thin |
| 12 | Grenada | 0,12 | 0 | 0,00 | 0 | thin |
| 13 | Saint Vincent och Grenadinerna | 0,10 | 0 | 0,00 | 0 | thin |
| 14 | Antigua och Barbuda | 0,09 | 0 | 0,00 | 0 | thin |
| 15 | Andorra | 0,08 | 0 | 0,00 | 0 | thin |
| 16 | Dominica | 0,07 | 0 | 0,00 | 0 | thin |
| 17 | Saint Kitts och Nevis | 0,05 | 0 | 0,00 | 0 | thin |
| 18 | Liechtenstein | 0,04 | 0 | 0,00 | 0 | thin |
| 19 | San Marino | 0,03 | 0 | 0,00 | 0 | thin |
| 20 | Palau | 0,02 | 0 | 0,00 | 0 | thin |
| 21 | Förenade arabemiraten | 11,5 | 1 | 0,09 | 0 (0 %) | thin |
| 22 | Honduras | 11,0 | 1 | 0,09 | 0 (0 %) | thin |
| 23 | Tadzjikistan | 10,8 | 1 | 0,09 | 0 (0 %) | thin |
| 24 | Burkina Faso | 24,1 | 3 | 0,12 | 0 (0 %) | thin |
| 25 | Malawi | 22,2 | 3 | 0,14 | 1 (33 %) | thin |
| 26 | Dominikanska republiken | 11,5 | 2 | 0,17 | 0 (0 %) | thin |
| 27 | Zambia | 21,9 | 4 | 0,18 | 0 (0 %) | thin |
| 28 | Costa Rica | 5,2 | 1 | 0,19 | 0 (0 %) | thin |
| 29 | Azerbajdzjan | 10,2 | 2 | 0,20 | 0 (0 %) | thin |
| 30 | Guinea | 15,1 | 3 | 0,20 | 0 (0 %) | thin |
| 31 | Somalia | 19,7 | 4 | 0,20 | 0 (0 %) | thin |
| 32 | Burundi | 14,4 | 3 | 0,21 | 0 (0 %) | thin |
| 33 | Kambodja | 17,8 | 4 | 0,22 | 2 (50 %) | thin |
| 34 | Zimbabwe | 17,0 | 4 | 0,24 | 0 (0 %) | thin |
| 35 | Tchad | 21,0 | 5 | 0,24 | 0 (0 %) | thin |
| 36 | Sydsudan | 12,2 | 3 | 0,25 | 0 (0 %) | thin |
| 37 | Turkmenistan | 7,6 | 2 | 0,26 | 0 (0 %) | thin |
| 38 | Benin | 14,8 | 4 | 0,27 | 2 (50 %) | thin |
| 39 | Uruguay | 3,4 | 1 | 0,30 | 0 (0 %) | thin |
| 40 | El Salvador | 6,4 | 2 | 0,31 | 0 (0 %) | thin |
| 41 | Sri Lanka | 21,8 | 7 | 0,32 | 0 (0 %) | thin |
| 42 | Rwanda | 14,6 | 5 | 0,34 | 1 (20 %) | thin |
| 43 | Togo | 8,6 | 3 | 0,35 | 0 (0 %) | thin |
| 44 | Bolivia | 12,6 | 5 | 0,40 | 0 (0 %) | thin |
| 45 | Kirgizistan | 7,3 | 3 | 0,41 | 0 (0 %) | thin |
| 46 | Sierra Leone | 8,8 | 4 | 0,45 | 0 (0 %) | thin |
| 47 | Laos | 7,9 | 4 | 0,51 | 1 (25 %) | thin |
| 48 | Georgien | 3,9 | 2 | 0,51 | 0 (0 %) | thin |
| 49 | Libanon | 5,8 | 3 | 0,51 | 1 (33 %) | thin |
| 50 | Liberia | 5,7 | 3 | 0,52 | 0 (0 %) | thin |
| 51 | Kazakstan | 20,8 | 11 | 0,53 | 0 (0 %) | thin |
| 52 | Senegal | 18,9 | 10 | 0,53 | 0 (0 %) | thin |
| 53 | Centralafrikanska republiken | 5,5 | 3 | 0,54 | 0 (0 %) | thin |
| 54 | Ecuador | 18,3 | 10 | 0,55 | 1 (10 %) | thin |
| 55 | Kongo-Brazzaville | 6,5 | 4 | 0,62 | 0 (0 %) | thin |
| 56 | Bahrain | 1,6 | 1 | 0,62 | 0 (0 %) | thin |
| 57 | Guatemala | 18,7 | 12 | 0,64 | 3 (25 %) |  |
| 58 | Singapore | 6,1 | 4 | 0,65 | 1 (25 %) | thin |
| 59 | Panama | 4,6 | 3 | 0,66 | 0 (0 %) | thin |
| 60 | Libyen | 7,5 | 5 | 0,67 | 0 (0 %) | thin |
| 61 | Rumänien | 19,0 | 13 | 0,68 | 0 (0 %) |  |
| 62 | Östtimor | 1,4 | 1 | 0,70 | 0 (0 %) | thin |
| 63 | Kuba | 10,9 | 9 | 0,82 | 1 (11 %) | thin |
| 64 | Haiti | 11,9 | 10 | 0,84 | 8 (80 %) | thin |
| 65 | Paraguay | 7,0 | 7 | 1,00 | 7 (100 %) | thin |
| 66 | Jamaica | 2,8 | 3 | 1,06 | 0 (0 %) | thin |
| 67 | Gambia | 2,8 | 3 | 1,06 | 0 (0 %) | thin |
| 68 | Serbien | 6,5 | 7 | 1,07 | 2 (29 %) | thin |
| 69 | Mongoliet | 3,6 | 4 | 1,12 | 0 (0 %) | thin |
| 70 | Gabon | 2,6 | 3 | 1,16 | 0 (0 %) | thin |
| 71 | Chile | 19,9 | 23 | 1,16 | 1 (4 %) |  |
| 72 | Botswana | 2,6 | 3 | 1,17 | 0 (0 %) | thin |
| 73 | Nederländerna | 18,1 | 22 | 1,22 | 3 (14 %) |  |
| 74 | Portugal | 11,4 | 14 | 1,23 | 0 (0 %) |  |
| 75 | Kuwait | 4,9 | 6 | 1,23 | 4 (67 %) | thin |
| 76 | Namibia | 3,1 | 4 | 1,29 | 1 (25 %) | thin |
| 77 | Armenien | 3,1 | 4 | 1,30 | 0 (0 %) | thin |
| 78 | Mauretanien | 5,3 | 7 | 1,32 | 1 (14 %) | thin |
| 79 | Guinea-Bissau | 2,2 | 3 | 1,33 | 0 (0 %) | thin |
| 80 | Tunisien | 12,3 | 17 | 1,38 | 2 (12 %) |  |
| 81 | Eritrea | 3,6 | 5 | 1,39 | 3 (60 %) | thin |
| 82 | Trinidad och Tobago | 1,4 | 2 | 1,46 | 0 (0 %) | thin |
| 83 | Ekvatorialguinea | 1,9 | 3 | 1,55 | 0 (0 %) | thin |
| 84 | Lesotho | 2,4 | 4 | 1,69 | 0 (0 %) | thin |
| 85 | Belarus | 9,1 | 16 | 1,76 | 3 (19 %) |  |
| 86 | Kroatien | 3,9 | 7 | 1,81 | 1 (14 %) | thin |
| 87 | Bosnien och Hercegovina | 3,1 | 6 | 1,91 | 1 (17 %) | thin |
| 88 | Papua Nya Guinea | 10,8 | 21 | 1,95 | 8 (38 %) |  |
| 89 | Belgien | 11,9 | 24 | 2,01 | 4 (17 %) |  |
| 90 | Israel | 10,1 | 22 | 2,17 | 11 (50 %) |  |
| 91 | Bulgarien | 6,4 | 14 | 2,18 | 0 (0 %) |  |
| 92 | Palestina | 5,4 | 12 | 2,22 | 4 (33 %) |  |
| 93 | Belize | 0,42 | 1 | 2,36 | 0 (0 %) | thin |
| 94 | Salomonöarna | 0,84 | 2 | 2,38 | 1 (50 %) | thin |
| 95 | Swaziland | 1,3 | 3 | 2,39 | 0 (0 %) | thin |
| 96 | Djibouti | 1,2 | 3 | 2,53 | 0 (0 %) | thin |
| 97 | Ungern | 9,5 | 25 | 2,63 | 4 (16 %) |  |
| 98 | Tjeckien | 10,9 | 29 | 2,66 | 5 (17 %) |  |
| 99 | Slovenien | 2,1 | 6 | 2,81 | 0 (0 %) | thin |
| 100 | Mauritius | 1,2 | 4 | 3,22 | 0 (0 %) | thin |
| 101 | Österrike | 9,2 | 30 | 3,26 | 4 (13 %) |  |
| 102 | Schweiz | 9,1 | 30 | 3,30 | 0 (0 %) |  |
| 103 | Norge | 5,6 | 19 | 3,39 | 2 (11 %) |  |
| 104 | Komorerna | 0,88 | 3 | 3,40 | 0 (0 %) | thin |
| 105 | Grekland | 10,4 | 36 | 3,47 | 10 (28 %) |  |
| 106 | Irland | 5,5 | 21 | 3,84 | 3 (14 %) |  |
| 107 | Slovakien | 5,4 | 21 | 3,88 | 1 (5 %) |  |
| 108 | Finland | 5,6 | 22 | 3,90 | 3 (14 %) |  |
| 109 | Bahamas | 0,40 | 2 | 4,96 | 0 (0 %) | thin |
| 110 | Danmark | 6,0 | 31 | 5,16 | 4 (13 %) |  |
| 111 | Moldavien | 2,4 | 13 | 5,47 | 0 (0 %) |  |
| 112 | Kap Verde | 0,53 | 3 | 5,69 | 0 (0 %) | thin |
| 113 | Albanien | 2,3 | 14 | 5,96 | 0 (0 %) |  |
| 114 | Nordmakedonien | 1,8 | 12 | 6,59 | 0 (0 %) |  |
| 115 | Litauen | 2,9 | 20 | 6,92 | 3 (15 %) |  |
| 116 | Barbados | 0,28 | 2 | 7,08 | 0 (0 %) | thin |
| 117 | Kosovo | 1,6 | 12 | 7,58 | 0 (0 %) |  |
| 118 | Mikronesiska federationen | 0,11 | 1 | 8,80 | 0 (0 %) | thin |
| 119 | Lettland | 1,9 | 18 | 9,71 | 4 (22 %) |  |
| 120 | Nya Zeeland (Aotearoa) | 5,3 | 55 | 10,33 | 11 (20 %) |  |
| 121 | Fiji | 0,93 | 10 | 10,72 | 0 (0 %) | thin |
| 122 | São Tomé och Príncipe | 0,24 | 3 | 12,49 | 0 (0 %) | thin |
| 123 | Cypern | 1,4 | 19 | 13,86 | 2 (11 %) |  |
| 124 | Estland | 1,4 | 22 | 16,11 | 7 (32 %) |  |
| 125 | Montenegro | 0,62 | 11 | 17,65 | 0 (0 %) | thin |
| 126 | Sverige | 10,6 | 215 | 20,29 | 25 (12 %) |  |
| 127 | Seychellerna | 0,12 | 3 | 24,44 | 0 (0 %) | thin |
| 128 | Luxemburg | 0,69 | 17 | 24,76 | 3 (18 %) |  |
| 129 | Monaco | 0,04 | 1 | 26,08 | 0 (0 %) | thin |
| 130 | Samoa | 0,22 | 6 | 27,36 | 1 (17 %) | thin |
| 131 | Marshallöarna | 0,04 | 1 | 27,56 | 0 (0 %) | thin |
| 132 | Vanuatu | 0,34 | 10 | 29,84 | 0 (0 %) | thin |
| 133 | Malta | 0,58 | 18 | 30,97 | 5 (28 %) |  |
| 134 | Island | 0,39 | 16 | 40,83 | 0 (0 %) |  |
| 135 | Tonga | 0,10 | 7 | 67,48 | 0 (0 %) | thin |
| 136 | Nauru | 0,01 | 1 | 83,16 | 0 (0 %) | thin |
| 137 | Tuvalu | 0,01 | 1 | 105,35 | 1 (100 %) | thin |
| 138 | Taiwan | saknas i källan | 16 | – | 2 (12 %) |  |
| 139 | Vatikanstaten | saknas i källan | 0 | – | 0 | thin |
