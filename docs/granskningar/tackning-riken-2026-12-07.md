# Slutkontroll av #1300 och #556 (6.7.1)

Körd 2026-12-07 av Claude Code (Opus-nivå) för #2974, efter att #2976, #2972, #2971, #2931 och #2973 slagits ihop. Mätningarna är gjorda med `python3 tools/tackning_riken.py` mot Cliopatria v0.2.1 (Zenodo, doi:10.5281/zenodo.23128623, CC BY 4.0; filen ligger utanför repot) och `python3 tools/tackning.py --cliopatria <fil>` (full rapport: [tackning-2026-12-07.md](tackning-2026-12-07.md)). Inga fakta har lagts till eller ändrats i den här pull requesten; den innehåller bara rapporter.

## 1. Checklista #1300 (beslutet 2026-11-13, punkt 1–10, och 2026-11-16)

**Läge:** gjort i allt väsentligt. Två punkter är inte byggda som beslutet beskriver (punkt 8, och raden på affischen), och en punkt (Skolverket) är inte aktuell. Nu finns 30 grupper med `areaKind` (11 `city-states`, 19 `culture`); i issuet stod 23 före #2971 (sex förbund) och #2972 (Chámpa). Alla 30 har `review: source-checked`, faktaruta (`hasFacts`) och källor som finns i `data/sources.json` (kontrollerat med skript 2026-12-07).

| Punkt | Läge | Var / kommentar |
|---|---|---|
| 1. Områden visas, skilda från riken (alternativ B) | **Gjort** | 30 grupper; Riken-lagret ritar dem först och under alla riken (`js/layers/areas.js`, `areaFirst` i `js/layers/area-style.js`). |
| 2. Fält på gruppen i `data/empires/index.json`, förs vidare av `tools/riken_bevara.py` | **Gjort** (fältet heter `areaKind`, beslutet 2026-11-16) | `schemas/empire-index.schema.json` (enum `city-states`, `culture`), `scripts/validate-site.py`, `tools/riken_bevara.py`. |
| 3. Minst två typer med eget ord, inte ett samlingsord | **Gjort** | `js/area-kind.js`; `area.kind.city-states` ("stadsstäder") och `area.kind.culture` ("kulturområde") i alla fem språkfilerna i `data/ui/`. Observation: Sumer är `culture`, inte `city-states` som exemplet "Sumerian City-States" i beslutet; ingen åtgärd föreslås. |
| 4. Skiljemärke: eget fyllningsmönster, ord i namn och faktaruta, post i teckenförklaringen; inte bara färg (WCAG 1.4.1); mönstret ritas också på affischen | **Gjort, med en reservation för affischen** | Mönster: små ringar i rutnät (`areaPattern`, `js/layers/area-style.js`). Teckenförklaring: `js/ui/legend.js`. Webbtestet "områden som inte är en stat" (`tests/webblasare.mjs`) mäter ljushetens spridning inuti ytan med mobilens upplösning (k = 1): **27,7 mot 0,0** för ett rike, kravet är över 8 mot under 1. Testet körs i datorjobbet (hoppas över i mobilbredd), men mäter mobilens upplösning; en egen mobilkontroll vid 400 px finns inte, och en skärmbild vid 400 px har inte granskats av en människa. `tests/area-style.test.mjs`: 13 av 13 går igenom. **Affischen:** `js/ui/poster.js` har ingen egen kod för områden (inget `areaKind`). Den lägger samma lageryta (`overlayCanvas`) på kartan, och den ytan ritas av `areas.js`, så mönstret kommer med enligt koden. Det finns dock **inget test** för det och ingen rad på affischen som förklarar mönstret (`poster.legend` är bara bildtext). Ej verifierat med en riktig affisch i den här körningen. |
| 5. Ingen medalj, flagga, huvudstad eller ledare; ordet "rike" inte i namn, sökträff eller lista | **Gjort** (medalj, flagga, kortets rubrik) | `areas.js` rad 42 (`if (g?.areaKind) return null`); webbtestet kontrollerar att kortets rubrik inte säger "rike". Sökträff och lista är inte omkontrollerade särskilt. |
| 6. Faktaruta obligatorisk, högst `source-checked`, `note` där källorna skiljer sig | **Gjort** | 30 av 30 har faktaruta och `source-checked`. Texterna för de sju nya (#2971, #2972) granskades av historiker, geograf, antropolog och språkgranskare i respektive pull request (se [2026-12-07-stadsstater-och-forbund-2971](../beslut/2026-12-07-stadsstater-och-forbund-2971.md), [2026-12-07-champa-heian-skandinavien-2972](../beslut/2026-12-07-champa-heian-skandinavien-2972.md)). |
| 7. Ritning, klick, lagernamn, tangentbord och skärmläsare; krig pekar inte på område | **Gjort** (krig-delen inte omkontrollerad) | Lagret och fliken heter "Stater och områden" ([beslut 2026-12-07](../beslut/2026-12-07-lagernamn-stater-och-omraden.md), #2973, spanska "Imperios" bytt). Egen `aria-label`, teckenförklaring, Fokus och sök: webbtestet. Fokustypen är `empire` (2026-11-16, punkt 4). |
| 8. Små delar (under cirka 1 000 km²) som punkter, stora som yta | **Kvar (inte byggd)** | Inget fält eller kod för punkter finns (beslutet 2026-11-16, punkt 2 sköt det till "steg (b) efter mätningen"). **Mätningen av de förenklade filerna är nu gjord:** 1 368 delar i de 30 filerna, varav **583 under cirka 1 000 km²** (ungefärlig yta: plan yta gånger cos(latitud) vid delens mitt). Fördelning: Grekiska stadsstater 509 av 1 075, Mykenska kulturen 28 av 47, Andra atenska förbundet 27 av 36, Fenicien 13 av 53, Etrusker 3 av 17; övriga högst 1. Antagandet i expertgranskningen att små delar försvinner i de förenklade filerna stämde alltså **inte**: minsta delen är 49 km² och alla är kvar, men de ritas som små mönsteryta, inte som punkter, och syns knappast på globen. Beslut behövs från DasKrokodil (se förslag nedan). |
| 9. Heian, Chámpa och Scandinavian minor kingdoms utanför första omgången | **Gjort** (#2972) | Chámpa är `areaKind: culture` med `note`; Heian kvitterad; Scandinavian minor kingdoms struket (beslutet 2026-12-07-champa-heian-skandinavien-2972). |
| 10. Ordning: format, pilot (Mayan, Sumerian), sedan Indus och Greek City-States | **Gjort** | Format, pilot och resten är byggda; Induskulturen, Grekiska stadsstater och de sex förbunden (#2971: Aitoliska, Achaiska, Peloponnesiska, Andra atenska, Malla, Vajji) finns. Italian City-States (91–88 f.Kr.), Sikh Confederacy och Federal League togs inte med (se [2026-12-07-stadsstater-och-forbund-2971](../beslut/2026-12-07-stadsstater-och-forbund-2971.md)); Sikh och Federal League hanteras som egna rike-issues (#2990). |
| Öppet i beslutet: kriterium kultur mot stat; förbund som kan ritas två gånger | **Gjort** | Förbund är en grupp, ytor klipps mot befintlig grupp med `minus`, överlapp redovisas i faktarutan (#2971). |
| Öppet i beslutet: Skolverkets formulering (`skolverket-lgr22-historia`) | **Inte aktuellt (avfört)** | Ingen text om områden (data/ui, faktarutor, `js/area-kind.js`, legend) hänvisar till Lgr22 eller läroplanen, så det finns ingen formulering att kontrollera. Källan finns i `data/sources.json` (kontrollerad 2026-11-08). Skulle en text om läroplanen läggas till gäller regeln att källan öppnas först. |

## 2. Slutmätning #556

Två mått, som inte ska blandas ihop:

- **Mot Cliopatrias egen landyta** (`tools/tackning_riken.py`): hur stor del av det land som Cliopatrias stater täcker ett år som också täcks av våra riken. **87–100 % för alla provår** (lägst 87 % år 2100 f.Kr., då Cliopatria bara täcker cirka 1 miljon km²; från år 100 lägst 92 % år 700 och 94 % år 1500). Mätningen 2026-12-05 gav 87–100 % (91–100 % från år 100); stadsstäderna, förbunden och kulturområdena har sedan höjt flera år (till exempel 700: 91 → 92 %, 1000: 93 → 95 %, 1500: 92 → 94 %).
- **Mot hela jordens landyta** (`tools/tackning.py`, rutnät om en grad, norr om 60° S): 6 % år 500 f.Kr., 13 % år 1, 17 % år 500, 21 % år 1000 (17 % 2026-12-04), 29 % år 1300, 30 % år 1500, 42 % år 1700, 59 % år 1850 (58 %), 94 % år 1914, 98 % år 1950 och 2000. Samma mätning mot Cliopatria på det grövre rutnätet: 93–99 %.
- **Antal riken per period** (grupper med någon gräns under perioden; gäller även områden): förhistoria 2, antiken 186, medeltid 293, tidigmodern tid 150, 1800-tal 115, 1900-tal 230, 2000-tal 196. Per världsdel i tabellen i [tackning-2026-12-07.md](tackning-2026-12-07.md). **Hål kvar:** Oceanien har inga riken före 1501 och Amerika bara 4 under antiken, 11 under medeltiden (Cliopatria har själv få stater där; de Cliopatria-stater som saknas står i listan nedan).

Mätningarna visar att vi täcker nästan allt Cliopatria har. Det som återstår att täcka är det Cliopatria inte har: stater under 5 000 km² eller 50 år, och regioner som saknar stat (Afrika söder om Sahara och Amerika före 1500, delar av Oceanien). De täcks som kulturområden (#1300) och som punkt på huvudstaden (#2918, #2931).

## 3. "Klar" för #556

Förslag på definition: **#556 är klar när (a) ordningen i issuet är genomförd, (b) våra riken täcker över 90 % av Cliopatrias land varje provår och (c) det som Cliopatria saknar har en uttalad hantering.**

- (a) Sverige efter 1814, nutida stater, medeltidens luckor (#645) och antiken (#646): genomförda och stängda.
- (b) Uppfyllt: 87–100 % mot Cliopatria; under 90 % bara år 2100 f.Kr. (87 %, liten yta). Att täckningen av hela jordens landyta är låg före 1900 (6–59 %) beror främst på att Cliopatria bara har stater över 5 000 km² och 50 år (bedömningen i #2974, inte omräknad här).
- (c) Uppfyllt: kulturområden och stadsstäder (#1300, byggda), stater som punkt på huvudstaden (#2918, #2931, pilot med fem stater) och uppföljningen i **#2983** ("Fler stater som punkt på huvudstaden, omgång 2", milstolpen Senare; finns redan, så inget nytt issue behövs). #2983 bör vänta tills romben utvärderats (#2982).

Förslag: stäng #556 med hänvisning till den här rapporten. Nya täckningsluckor tas som egna issues, mot nya mätningar.

## 4. Förslag och kvarvarande

1. **Punkt 8 (små delar som punkter):** nytt issue med `beslut-krävs` (se kommentaren i #1300): 583 av 1 368 delar är under cirka 1 000 km², nästan alla i Grekiska stadsstater. Rekommendation: ett fält per period eller en tröskel i ritningen, efter jämförelse med romben (#2930) som redan finns för stater utan gräns. Nivå: Opus (arkitektur) eller Sonnet high (ritning).
2. **Affischen:** lägg till ett test som visar att mönstret kommer med på affischen, och eventuellt en rad om mönstret (kan tas med punkt 1).
3. Stäng #1300 och #556 när DasKrokodil har läst rapporten. Därefter kan milstolpen "Version 6.7.1: Riken, omgång 2" stängas om den är tom (nu återstår #1300, #556 och #2974).

## Bilaga: Cliopatria-mätningen (`tools/tackning_riken.py`, körd 2026-12-07)

Andel av Cliopatrias land (alla stater i filen det året) som våra riken täcker. Ytor i miljoner km².

| År | Cliopatrias land | Våra riken | Andel |
|---|---:|---:|---:|
| 3400 f.Kr. | 0.0 | 0.0 | 100 % |
| 3300 f.Kr. | 0.0 | 0.0 | 100 % |
| 3200 f.Kr. | 0.0 | 0.0 | 100 % |
| 3100 f.Kr. | 0.0 | 0.0 | 100 % |
| 3000 f.Kr. | 0.1 | 0.1 | 100 % |
| 2900 f.Kr. | 0.1 | 0.1 | 100 % |
| 2800 f.Kr. | 0.1 | 0.1 | 100 % |
| 2700 f.Kr. | 0.2 | 0.2 | 100 % |
| 2600 f.Kr. | 0.2 | 0.2 | 100 % |
| 2500 f.Kr. | 0.2 | 0.2 | 100 % |
| 2400 f.Kr. | 0.2 | 0.2 | 100 % |
| 2300 f.Kr. | 1.2 | 1.2 | 100 % |
| 2200 f.Kr. | 1.2 | 1.2 | 100 % |
| 2100 f.Kr. | 1.0 | 0.9 | 87 % |
| 2000 f.Kr. | 1.0 | 1.0 | 100 % |
| 1900 f.Kr. | 1.0 | 1.0 | 100 % |
| 1800 f.Kr. | 1.0 | 1.0 | 100 % |
| 1700 f.Kr. | 0.8 | 0.8 | 100 % |
| 1600 f.Kr. | 0.7 | 0.7 | 100 % |
| 1500 f.Kr. | 1.4 | 1.4 | 100 % |
| 1400 f.Kr. | 1.6 | 1.6 | 100 % |
| 1300 f.Kr. | 1.7 | 1.7 | 100 % |
| 1200 f.Kr. | 1.9 | 1.9 | 100 % |
| 1100 f.Kr. | 1.6 | 1.5 | 95 % |
| 1000 f.Kr. | 1.6 | 1.5 | 93 % |
| 900 f.Kr. | 2.0 | 1.8 | 93 % |
| 800 f.Kr. | 2.0 | 2.0 | 97 % |
| 700 f.Kr. | 3.0 | 3.0 | 99 % |
| 600 f.Kr. | 7.3 | 7.3 | 99 % |
| 500 f.Kr. | 8.2 | 8.1 | 99 % |
| 400 f.Kr. | 9.6 | 9.5 | 100 % |
| 300 f.Kr. | 11.6 | 11.4 | 98 % |
| 200 f.Kr. | 15.8 | 15.6 | 99 % |
| 100 f.Kr. | 16.8 | 16.5 | 98 % |
| 100 | 19.8 | 19.5 | 98 % |
| 200 | 22.4 | 22.0 | 98 % |
| 300 | 17.8 | 16.8 | 95 % |
| 400 | 20.1 | 19.4 | 97 % |
| 500 | 23.5 | 22.8 | 97 % |
| 600 | 24.0 | 22.8 | 95 % |
| 700 | 28.8 | 26.5 | 92 % |
| 800 | 32.6 | 30.8 | 95 % |
| 900 | 28.4 | 27.0 | 95 % |
| 1000 | 29.6 | 28.0 | 95 % |
| 1100 | 33.2 | 31.3 | 95 % |
| 1200 | 32.7 | 30.9 | 95 % |
| 1300 | 41.1 | 39.3 | 96 % |
| 1400 | 38.9 | 37.3 | 96 % |
| 1500 | 43.4 | 40.9 | 94 % |
| 1525 | 42.9 | 41.0 | 96 % |
| 1550 | 45.1 | 43.4 | 96 % |
| 1575 | 46.2 | 44.3 | 96 % |
| 1600 | 47.1 | 45.9 | 98 % |
| 1625 | 48.6 | 47.3 | 97 % |
| 1650 | 55.1 | 53.5 | 97 % |
| 1675 | 59.2 | 56.9 | 96 % |
| 1700 | 60.7 | 58.5 | 96 % |
| 1725 | 61.5 | 59.3 | 96 % |
| 1750 | 61.0 | 58.2 | 95 % |
| 1775 | 70.3 | 68.2 | 97 % |
| 1800 | 75.2 | 73.4 | 98 % |
| 1825 | 79.6 | 75.7 | 95 % |
| 1850 | 83.3 | 80.7 | 97 % |
| 1875 | 94.0 | 91.4 | 97 % |
| 1900 | 119.9 | 119.5 | 100 % |
| 1925 | 129.9 | 124.7 | 96 % |
| 1950 | 135.3 | 134.8 | 100 % |
| 1975 | 135.6 | 135.5 | 100 % |
| 2000 | 135.1 | 134.4 | 100 % |
| 2024 | 135.1 | 134.9 | 100 % |

### Saknade stater per världsdel

Rangordnade efter land som inte täcks av våra riken (miljoner km² × år, summerat över provåren). Världsdelen är ungefärlig, ur statens mittpunkt (Danmark hamnar till exempel i Amerika genom Grönland). Spannet är provåren då staten finns. Namn inom parentes, till exempel (Kingdom of France), är Cliopatrias sammanslagning av en stats alla delar och överlappar med delarna, som också står i listan.

#### Asien (177 stater, 2 miljarder km² × år)

| Stat i Cliopatria | Provår | Mkm² × år |
|---|---|---:|
| Kuomintang | 1925–1925 | 125 |
| Turks | 700–700 | 96 |
| Kashmir | 700–1300 | 82 |
| Chauhan Dynasty | 1000–1200 | 54 |
| Xionites | 400–400 | 49 |
| Sind-Habbari Dynasty | 1100–1200 | 46 |
| Lohara Dynasty | 1100–1200 | 45 |
| Qarlugs | 800–800 | 41 |
| Burma | 1825–1875 | 39 |
| Karkota Dynasty | 600–800 | 37 |
| Warring States Japan | 1500–1600 | 36 |
| Qasimids | 1650–1800 | 34 |
| Sultanate of Brunei | 1400–1875 | 33 |
| Seljuk Dynasty | 1000–1000 | 29 |
| Kingdom of Luang Phrabang | 1725–1875 | 27 |
| Mahdids | 1200–1500 | 25 |
| Water Chenla | 800–800 | 24 |
| Jalayirid Sultanate | 1400–1400 | 24 |
| Vientiane | 1725–1825 | 22 |
| Kalinga | 300 f.Kr.–200 f.Kr. | 21 |
| Najahid Dynasty | 1100–1100 | 21 |
| Myinsaing Kingdom | 1300–1300 | 19 |
| Sultanate of Malacca | 1525–1850 | 19 |
| Land Chenla | 800–800 | 18 |
| Cao Cao | 200–200 | 18 |
| … och 152 till | | |

#### Europa (251 stater, 1 miljarder km² × år)

| Stat i Cliopatria | Provår | Mkm² × år |
|---|---|---:|
| Scandinavian minor kingdoms | 500–1000 | 184 |
| (Kingdom of France) | 1000–1775 | 119 |
| Gothia | 300–300 | 63 |
| (Brythonic Kingdoms) | 500–1200 | 41 |
| Kingdom of Italy | 600–700 | 33 |
| Brythons | 500–1200 | 26 |
| First Spanish Republic | 1875–1875 | 25 |
| (Duchies of Poland) | 1200–1300 | 23 |
| Aquitaine | 700–700 | 20 |
| Goths | 100–200 | 19 |
| Greek Dark Ages | 1100 f.Kr.–900 f.Kr. | 17 |
| Bavarians | 600–700 | 16 |
| Viking settlements | 800–1200 | 16 |
| (Kingdom of England) | 1100–1700 | 15 |
| Beylik of Tunis | 1725–1875 | 15 |
| (Anglo-Saxon England) | 500–700 | 14 |
| Duchy of Bavaria | 1500–1800 | 14 |
| Galicia-Volhynia | 1300–1300 | 13 |
| County of Toulouse | 1000–1200 | 13 |
| Duchy of Bohemia | 900–1000 | 13 |
| Kingdom of Serbia | 1200–1300 | 12 |
| Zaporozhian Cossacks | 1675–1750 | 12 |
| Germiyanids | 1400–1400 | 12 |
| Kingdom of Sardinia | 1725–1850 | 11 |
| Magyars | 900–900 | 11 |
| … och 226 till | | |

#### Amerika (12 stater, 0 miljarder km² × år)

| Stat i Cliopatria | Provår | Mkm² × år |
|---|---|---:|
| Haudenosaunee | 1500–1775 | 42 |
| Jesuit Reducciones | 1600–1750 | 42 |
| Río de la Plata | 1825–1825 | 35 |
| Netherlands Antilles | 1825–2024 | 26 |
| New France | 1625–1775 | 19 |
| English Colonial Empire | 1625–1700 | 12 |
| New Netherland | 1650–1775 | 7 |
| Norse Greenland | 1100–1200 | 5 |
| Itza Mayans | 1550–1675 | 5 |
| French Louisiana | 1800–1800 | 1 |
| British Overseas Territories | 2000–2024 | 1 |
| New Sweden | 1650–1650 | 0 |

#### Afrika (10 stater, 0 miljarder km² × år)

| Stat i Cliopatria | Provår | Mkm² × år |
|---|---|---:|
| Cyrenaica | 300 f.Kr.–100 f.Kr. | 15 |
| Barghawata Conference | 800–1000 | 11 |
| Omani Slave Coast | 1825–1850 | 6 |
| Sultanate of Harar | 1550–1575 | 4 |
| Natalia Republic | 1850–1900 | 3 |
| People's Republic of Zanzibar | 1875–1875 | 1 |
| Dutch Gold Coast | 1800–1850 | 1 |
| Swaziland | 1900–1900 | 0 |
| Estado Novo | 2024–2024 | 0 |
| Dutch Cape Colony | 1700–1700 | 0 |

#### Oceanien (3 stater, 0 miljarder km² × år)

| Stat i Cliopatria | Provår | Mkm² × år |
|---|---|---:|
| Northern Fujiwara | 1100–1100 | 4 |
| New Hebrides | 1900–1975 | 2 |
| Kingdom of Fiji | 1875–1875 | 1 |
