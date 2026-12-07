# Faktabehov per milstolpe: vad som måste samlas in innan det kan byggas (2026-11-30)

**Datum:** 2026-11-30 · **Gjord av:** Claude Code (Opus), på DasKrokodils fråga i chatten 2026-11-30 ("kör steg 1 med kartläggningen") · **Status:** underlag. Ingen data är ändrad, och inget är byggt. **Beslut 2026-11-30:** DasKrokodil sa ja till alla sex förslagen ([beslutsfilen](../beslut/2026-11-30-faktapipeline.md)), uppföljning i #2583, #2584 och #2585.

**Frågan:** backloggen har många teman och idéer som behöver mer fakta innan de kan byggas. Går det att samla in fakta för alla kommande milstolpar vid ett eller några tillfällen nu, så att arbetet därefter mest handlar om att visa faktan på globen?

## Sammanfattning

- **Svaret är "ja för en del, nej för resten".** Av de 212 öppna issuesen kräver ungefär en tredjedel ny fakta. Bara en mindre del av den faktan kan hämtas i förväg med ett program.
- **Programmet kan hämta råmaterial:** år, plats, Wikidata-id och gränser ur öppna datamängder. **Det kan inte avgöra om en uppgift stämmer.** Källpolicyn kräver att någon öppnar källan och skriver en egen text. Förstudien 2026-11-22 uppskattade att ett program sparar **10–30 %** av arbetet med fakta, mot 35–55 % för bilder ([pipeline-förstudien](2026-11-22-pipeline-forstudie.md)).
- **Tre områden passar för insamling i förväg:**
  1. **Täckningsluckor och länder** (6.6.3–6.6.5 och 6.7.0): kandidatlistor ur Wikidata till `data/utkast/`. Det är den "faktapipeline" som [beslutet 2026-11-22](../beslut/2026-11-22-bildpipeline-pilot.md) (punkt 5) lät vänta tills bildpiloten var utvärderad. Bildpipelinen är nu standard ([beslut](../beslut/2026-11-22-bildpipeline-standard.md)), så frågan kan tas upp nu.
  2. **Jordens historia** (version 8): designen är beslutad och licenserna för ICS, PaleoCoastlines, Macrostrat och Paleobiology Database är öppnade (#1510). Datamodellen är alltså känd. Det är förutsättningen för att insamlingen inte ska behöva göras om.
  3. **Idébankens teman som går att lista ur Wikidata** (personer, byggnadsverk, medicin, teknik, universitet, sport och fler): bara kandidatlistor med antal per världsdel. Då kan du välja tema med vetskap om hur mycket som finns, och hur stor slagsidan mot Europa är.
- **Det som inte ska samlas i förväg:** skolmaterial, lärarstöd, turer, fun facts, mytologi och andra kurerade teman. Där avgör presentationen vad som behövs, så texten skrivs när funktionen byggs.
- **Sex källuckor** saknar källa med förenlig licens: klimatzoner (#55), naturresurser (#8), sjöfart (#58), historiska kartor (#249), urfolksområden (#2544) och krig i Oceanien före 1500 (#2345). De behöver källsökning före allt annat.
- **Nästa steg kräver ditt beslut**, eftersom beslutet 2026-11-22 sa att faktapipelinen kräver en egen beslutsfil. Se avsnittet "Förslag till beslut" och beslutsissuet #2580.

## Hur kartläggningen gjordes

- Alla 212 öppna issues hämtades 2026-11-30 (utan pull requests). Titlar och etiketter lästes för alla. Brödtexten lästes för de issues som rör data eller källor.
- Källor och licenser är bara de som redan står i [docs/kallor.md](../kallor.md), i #1510 eller i tidigare förstudier i `docs/granskningar/`. **Ingen ny källa eller licenssida öppnades i den här kartläggningen.** Där en källa bara nämns i ett issue står det "ej öppnad".
- Täckningen mättes med `python3 tools/tackning.py` samma dag: **2 216 händelser**, alla `source-checked` (1 488) eller `two-sources` (728). Rapporten checkas inte in här, eftersom den görs om vid varje mätning.

| Period | Europa | Asien | Afrika | Amerika | Oceanien |
| --- | ---: | ---: | ---: | ---: | ---: |
| Förhistoria (före 3000 f.Kr.) | 75 | 77 | 45 | 33 | 23 |
| Antiken | 130 | 108 | 64 | 62 | 31 |
| Medeltid | 166 | 81 | 50 | 48 | 32 |
| Tidigmodern tid (1501–1799) | 147 | **39** | **35** | 55 | **24** |
| 1800-tal | 116 | **34** | **29** | 57 | 33 |
| 1900-tal | 225 | 100 | 62 | 74 | 57 |
| 2000-tal | 42 | 20 | 15 | 17 | 10 |

Slagsidan mot Europa är störst i tidigmodern tid och på 1800-talet, där Europa har 3–4 gånger så många händelser som Asien eller Afrika.

## Fem sorters faktabehov

| Typ | Vad det är | Kan samlas in i förväg? |
| --- | --- | --- |
| **A. Färdig datamängd** | Gränser, kartor, tidsskalor och fynd ur en öppen datamängd med öppnad licens (Cliopatria, Natural Earth, ICS, PaleoCoastlines, Paleobiology Database) | **Ja, med skript**, när datamodellen är beslutad. Projektet har redan sådana skript (`tools/riken.py`, `tools/hced.py`, `tools/ortnamn.py`, `tools/istidens_kust.py`) |
| **B. Kandidatlista + kontroll** | Händelser som finns i Wikidata med år och plats. Programmet ger listan, och en agent öppnar källan och skriver texten | **Listan ja, kontrollen nej.** Listan till `data/utkast/` som `draft`, kontrollen i omgångar om högst 20 |
| **C. Kurerat** | Fun facts, turer, lärarfält, lektioner, temaurval och texter som kräver tolkning | **Nej.** Skrivs när funktionen byggs |
| **D. Ingen ny fakta** | Gränssnitt, teknik och sådant som visar befintlig data på ett nytt sätt | Inget att samla in |
| **E. Källa saknas** | Ingen källa med förenlig licens är hittad | **Källsökning först** |

## Per milstolpe

Antalet issues gäller öppna issues 2026-11-30.

| Milstolpe | Issues | Huvudsaklig typ | Källor (licens enligt repot) | Vad som saknas | Samla i förväg? |
| --- | ---: | --- | --- | --- | --- |
| 6.6.2.1 Rättningar | 4 | C, D | Befintliga | Fyllnad av fyra landskap (#2487), faktafel (#2489) | Nej, pågår redan |
| 6.6.3 Södra Europa och Balkan | 8 | B, A | Cliopatria (CC BY 4.0), Natural Earth (PD), Wikidata (CC0) | Händelser per land (8 länder) | **Ja: kandidatlista per land** |
| 6.6.4 Östeuropa och landkortet | 14 | B, D | Som ovan. Landskapsvapen ur Commons (per fil) | Händelser för Ukraina, Belarus och Moldavien. Rikesperioder för Aotearoa (#2472). Övrigt är gränssnitt | **Ja för de tre länderna** |
| 6.6.5 Utanför Europa, omgång 3 | 3 | B, beslut | Som ovan | Kina, USA, Mexiko, Egypten och Indien. Kina och Indien kräver beslut om omstridda områden (#2528, #2527) | Ja för USA, Mexiko och Egypten. Kina och Indien efter beslutet |
| 6.7.0 Täckning, omgång 2 | 15 | B, C | Wikidata, PMC (oftast CC BY), Historiska museet (länkad) | Tidigmodern tid och 1800-tal utanför Europa (#2347, #2348), klimat efter 1500 (#2391), förhistoria (#1699, #1737, #1962), sport (#2344), språk och skrift (#2400) | **Ja, störst vinst.** Men förhistorien har lite i Wikidata (förstudien 2026-11-22), och Oceaniens krig har **0** träffar (#2345). Där blir det C |
| 6.7.1 Riken, omgång 2 | 7 | A | Cliopatria v0.2.1, OpenHistoricalMap (landsgränser CC0, [förstudie](2026-11-12-openhistoricalmap.md)) | Inre Asien, Afrika 1850, Asien 1900–1952 (#1331), Afrika 1200–1400 (#2550) | **Redan ett program** (`tools/riken.py`). Beslut om områden som inte är stater (#1300) först |
| 6.8.0 Skolan och samtidigt | 9 | C, beslut | Lgr22 (Skolverket), befintliga händelser | Lektioner, quiz, Förintelsen (#2560, beslut) | Nej. Presentationen styr |
| 7.2 Lärarstöd för förhistorien | 7 | C, D | `data/spridning.json`, `data/perioder.json` | Epoker (#1343), begrepp, turer. Människoarterna som lager (#1877, förstudie med experter först) | Nej. Förstudien avgör vad som behövs |
| 8 Jordens historia | 15 | A, C | ICS-tabellen 2024-12 (CC BY 4.0), PaleoCoastlines v7.3 (CC BY 4.0), Macrostrat (CC BY 4.0), Paleobiology Database (enligt beslut 2026-11-14), allt öppnat i #1510 | Tidsskalan (#1514), forntida kartor (#1515, #51), fynd (#52), utdöenden (#53, C), Pangea-tur (#1520, C). Kvar i #1510: färgerna (CCGM) och licensen inuti PaleoCoastlines-arkivet | **Ja, när #1510 är klart.** Designen är beslutad. Råfiler bearbetas av skript och checkas inte in i full storlek (#1515) |
| 9 Atlas och jämförelse | 4 | E, D | Ingen hittad | Klimatzoner (#55), naturresurser (#8), historiska kartor (#249) | **Källsökning först** |
| Att följa upp | 12 | D | – | Utvärderingar. #843 väntar på Skolverket | Nej |
| Senare: innehåll, paket och teknik | 14 | blandat | OpenHistoricalMap (#1200), TIGER/Line (#2544, ej öppnad) | Urfolksområden (#2544, E), asatro (#866, C), Förintelsen (#2494, C + beslut), upptäcktsvyn (#1072, C) | Bara #1200 (A) och källsökning för #2544 |
| Löpande: Bilder | 10 | A (bildpipeline) | Commons, Library of Congress | – | Redan program (`tools/bildbatch.py`) |
| Löpande: Översättning | 28 | D | – | Ingen ny fakta (översättning ändrar aldrig fakta) | Nej |
| Teknik: webbläsartestet | 2 | D | – | – | Nej |
| Rymden (inte planerat) | 1 | A, E | Ej öppnad | Satelliter och månen (#14) | Nej, inte planerat |
| Idébank (inte planerat) | 59 | blandat | Se nedan | Se nedan | Bara kandidatlistor (se nedan) |

## Idébanken (59 issues)

Idéerna lämnar Idébanken bara genom ditt beslut. Gruppen säger vilken sorts faktaarbete en idé skulle kräva om du säger ja.

**B. Wikidata kan ge en kandidatlista (år och plats per post):**
- Personer, födelse och liv (#161). Wikidata nämns i issuet.
- Arkitektur och byggnadsverk (#162). Wikidata och UNESCO:s världsarvslista (länkad källa).
- Medicinska framsteg (#85), teknikhistoria (#1111), utbildning: universitet och bibliotek (#482).
- Politisk historia: författningar, rösträtt och avtal (#461).
- Kultur som har daterade verk: musik (#102), litteratur (#104), filosofi (#106), bildkonst (#477), film och scenkonst (#459), sport (#460), spel (#475), företag (#132).

**A. Kräver en egen datamängd, med licens som inte är öppnad:**
- Himlen: förmörkelser och kometer (#479). NASA:s förmörkelsekataloger, ej öppnad.
- Flyg (#57, OpenSky, CC BY 4.0 enligt issuet, ej öppnad), sjöfart (#58, källa saknas), trafik och flöden (#10).
- Månen, Mars och rymdobjekt (#59, #60, #83).
- Kolonierna och slavhandeln (#330). Slave Voyages, OWTRAD och CLIWOC är kontrollerade i [kallor.md](../kallor.md).
- Geografi och ortnamn över tid (#473). Pleiades och World Historical Gazetteer nämns i issuet.

**C. Kurerat, kräver tolkning och kan inte hämtas i förväg:**
- Mytologi och tro utan stat (#463, #873), seder och vardagsliv (#464), kvinnors historia (#481), miljöhistoria (#480), kriminalhistoria (#573), krigartyper (#436).
- Jämförelser "i perspektiv" (#128, #131), dagens citat (#566), flödesmotor för berättelser (#399), kopplingar till nutiden (#927).
- Filmlänkar (#455), ljudklipp (#2407), rikessymboler (#2027), Apollo 11 som ögonblick (#565).

**D. Ingen ny fakta, bara ny visning av det som finns:**
- Idag i historien (#489), ändringslogg (#553), allmänbildningsläge och quiz (#469, #1126), resespel (#472), experimentlåda (#468), alternativhistoria (#465), perspektiv (#558, #384), källkritisk karta (#365), humorläge (#924), skojspråk (#1166, under översättning).
- Reglaget, resor och ögonblick (#1091, #1576, #1535, #454).
- Hårdvara och namn, utanför kod (#79, #80, #81, #931).

## Källuckor (typ E)

| Issue | Behov | Läget |
| --- | --- | --- |
| #55 | Klimatzoner som lager | Ingen källa med förenlig licens hittad |
| #8 | Naturresurser som i en skolatlas | Ingen källa hittad |
| #58 | Sjöfart | Ingen källa hittad |
| #249 | Historisk världskarta över globen | Kartor med fri licens måste hittas och georefereras. Ingen är vald |
| #2544 | Urfolksnationernas områden i USA | TIGER/Line föreslås i issuet, licensen är inte öppnad. Reservat är inte samma sak som historiska områden |
| #2345 | Krig i Oceanien före 1500 | Wikidata ger 0 daterade strider. Luckan beror troligen på att daterade källor saknas |

En källsökning kostar lite och kan göras utan beslut om pipelinen. Den avgör om #55, #8 och #249 alls går att bygga, och därmed om version 9 ska ligga kvar i planen.

## Vad som talar emot att samla allt nu

- **Kontrollen är det dyra, inte hämtningen.** Varje händelse kräver öppnad källa, egen text på svenska och översättning till fyra språk. Ett program gör inte den delen snabbare.
- **Kandidater som ligger kvar länge blir inaktuella.** Det gäller till exempel dubbletter mot nya händelser och ändrade Wikidata-poster. `data/utkast/hced.json` byggdes 2026-10-29 med 150 utkast, och 122 ligger fortfarande kvar.
- **Regeln "stora datamängder fylls på först när tekniken för dem fungerar"** ([versionsplanen](../referens/versionsplan.md)) gäller fortfarande. Utkast i `data/utkast/` visas inte på globen, så förslaget nedan bryter inte mot regeln. Men en stor insamling till ett tema som aldrig byggs är bortkastad.
- **Slagsidan mot Europa.** Wikidata har till exempel 47 567 arkeologiska platser i Europa och 85 i Oceanien (förstudien 2026-11-22). En bred automatisk insamling förstärker slagsidan, om den inte har en kvot per världsdel.

## Om GitHub Actions

Projektet har redan ett arbetsflöde som hämtar utan agent: `.github/workflows/bild-ej-hamtade.yml` (beslut 2026-11-22). Det finns eftersom Wikimedia begränsar antalet frågor (HTTP 429), och en agent ska inte betala för väntetiden. Samma skäl gäller Wikidata: förstudien 2026-11-22 fick 429 efter några frågor. **Ett arbetsflöde som hämtar Wikidata-kandidater till en gren utan pull request är därför rimligt**, som för bilderna. Skriptet skrivs så att det också går att köra för hand.

## Förslag till beslut (steg 2)

Rekommendationen är ett förslag, inget beslut. Frågorna ligger i beslutsissuet #2580.

1. **Starta faktapipelinen** (punkt 5 i beslutet 2026-11-22) för täckningsluckorna i 6.7.0 och länderna i 6.6.3–6.6.5. Ett skript skriver kandidater till `data/utkast/` med `review: "draft"` och utan `summary`, med kvot per världsdel och högst 25 % krig. Programmet sätter aldrig `two-sources`. **Rekommendation: ja.**
2. **Hämta Jordens historia** (tidsskalan och kartorna) när #1510 är klart. **Rekommendation: ja.** Designen är beslutad, så insamlingen behöver inte göras om.
3. **Kandidatlistor för Idébankens B-teman**: bara antal och listor (Q-id, år, plats), ingen text. Syftet är att du ska kunna välja nästa tema med siffror. **Rekommendation: ja, men efter punkt 1**, så att skriptet är prövat.
4. **Källsökning för de sex källuckorna** (typ E). **Rekommendation: ja.** Den kan göras direkt.
5. **Ingen insamling för C-typerna** (skola, lärarstöd, mytologi och liknande). **Rekommendation: ja, alltså vänta**, tills funktionen byggs.
