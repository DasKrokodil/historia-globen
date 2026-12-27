# Lätt fas 1: kontroll av fellistan (F-01 till F-46) mot main 06d17fe8

**Resultat: 28 rättade, 18 kvar, 0 omöjliga att prova.** Av de 18 som står kvar är F-01 kraftigt förbättrad men inte i mål (10,7 s mot 51-60 s) och F-20 delvis rättad. Av de 28 rättade har F-05, F-29 och F-43 en rest, och F-26 är rättad enligt DasKrokodils beslut (delningsrobotar ser fortfarande svenskan). Samtliga 46 fynd gick att återskapa eller kontrollera i Playwright; F-20 kräver dev-bygget och provades genom att tvinga `PROVLAGE=true` via en route.

Metod: `bash scripts/build-site.sh` i `/tmp/claude-0/s/497641744779/scratchpad/granskning/wt` (main 06d17fe8, inklusive #5090-#5092), `dist/` serverad på port 8152 (servern är stoppad). Skript: `/tmp/claude-0/s/497641744779/scratchpad/granskning/fas1-skript/` (f01.js ... f46.js, lib.js). Bilder: `/tmp/claude-0/s/497641744779/scratchpad/granskning/fas1-bilder/`. Chromium med programvaru-GL, så absoluta tider (F-01) ska läsas relativt. Inget i `/home/user/historia-globen` ändrat. Fynd som kräver nätfel eller trasig fil provades med blockerade begäran (`route.abort`, svar 500, trasig JSON, `setOffline`).

| Fynd | Status | Notering |
|---|---|---|
| F-01 | KVAR (förbättrad) | Gammal karta + Kom igång: dialogen syns efter 10,7 s på dator (tre körningar, 10,67/10,68/13,6 s) och 10,7 s på mobil 400x800; globläge 0,6 s respektive 1,4 s. Förut 51-60 s. Sidan hänger inte längre en minut, men förväntat värde (cirka en halv sekund) nås inte. Tidigare PR-uppgift: cirka 5 s i deras miljö. |
| F-02 | RÄTTAT | Hoppa till år-rutan är nu skärmhöjd minus 16 px hög (364/344/359/304/374 px vid 800x380, 740x360, 667x375, 568x320, 844x390), `overflow-y: auto`, och sista knappen (Idag) går att rulla fram och trycka. Förut 431 px utan rullning. |
| F-03 | RÄTTAT | Med three.js blockerad (och med js/main.js blockerad) visas efter 25 s "Det tar längre tid än vanligt att starta globen..." med knappen Försök igen. Mätt vid 29 s på 400x800. |
| F-04 | RÄTTAT | Med handelser-1900-1945.json blockerad står i faktarutan "Texten kunde inte laddas. Kontrollera nätverket och försök igen. Försök igen"; raden "0 källor / källkontrollerad" är borta (står bara "Källor"). |
| F-05 | RÄTTAT (rest) | Alla 22 temakort har nu källrad: 7 teman har riktiga källor (teknik, forintelsen, himlen, mat, transport-kommunikation, miljo, manniskoarter), 15 visar "Källa: saknas" (enligt DasKrokodils förval, ärlig markering). Raden ligger längst ned i kortet (kortet är 2 300-9 600 px högt på mobil), alltså inte synlig utan rullning. 15 av 22 teman saknar alltså fortfarande källa i sak. |
| F-06 | RÄTTAT | aria-label och title på `.glabel` på en, de, es, fr: 0 svenska rester i 139 etiketter (år 100, 1066, 1914, -300, 1500). |
| F-07 | RÄTTAT | `.wmark` på Puniska krigen på en/de/es/fr, mobil och dator: "großes Ereignis", "unsicheres Datum", "Schlusskarte: wie der Krieg endete"; 0 svenska rester. |
| F-08 | RÄTTAT (se nytt fel 2) | Kapitelnamnen säger "Bis ...", "Until ...", "Hasta ...", "Jusqu'à ..." i stället för "Fram till". |
| F-09 | RÄTTAT | Ytkurvan (Anuradhapura) på en/de/es/fr: rubrik, topptext, bildtext och aria-label på språket, tal formaterade efter språket ("74,000 km²", "74.000 km²", "74 000 km²", "291 BC"/"291 v. Chr."). |
| F-10 | RÄTTAT (se nytt fel 3) | Bara kartan och Stäng av alla: Rymdobjekt går från 3 till 0 och rutan blir avkryssad, på 400 och 1280. |
| F-11 | RÄTTAT | Förvalets rad säger nu "Spridningen ritas bara före cirka 10 000 f.Kr.; efter det visas bara händelserna." Förvalet flyttar inte året (avgjort i #5078: rekommendationen nej). |
| F-12 | RÄTTAT | Alla fem grunddatafiler (handelser, riken, funfacts, land, styles) avbrutna, samt 500 och trasig JSON för handelser: översatt besked och knapp. Finns på sv, en ("The globe could not start because a data file..."), de. Ingen rå "Failed to fetch". |
| F-13 | RÄTTAT | Blockerad romarriket.json ger raden "Riket Rom: kungadöme, republik, kejsardöme och Bysans kunde inte läsas in och saknas därför på kartan. Försök igen". Konsolfel 2 (förut 11-15), 0 utan blockering. |
| F-14 | RÄTTAT | Blockerad images/lager/**: "Bilden för lagret Nattljus (NASA, 2016) kunde inte läsas in, så lagret visar inget just nu. Försök igen". |
| F-15 | RÄTTAT (rest) | Offline: årshopp till 1914 ger "Årets händelser kunde inte läsas in ...", turstart ger "Turen kunde inte öppnas ...", båda med Försök igen. Konsolfel är fortfarande 69 under stegen (förut 109); inte synligt för besökaren. |
| F-16 | RÄTTAT | Dialogen Om källorna: 40 Tab och 20 Shift+Tab, 0 stopp utanför dialogen (9 unika stopp). |
| F-17 | RÄTTAT | Escape i Teman-menyn efter Tab: fokus går till Meny (`more-toggle`), menyn stängd. |
| F-18 | RÄTTAT | Skicka förslag vid 800x380, 667x375, 568x320: dialogen 364/359/304 px hög, rullar inuti (scrollHeight 875/756/796), Skicka syns. Förut 67 px remsa. Se bevisbild `fas1-bilder/f18-800x380.png`. |
| F-19 | RÄTTAT | Visste du?-kortets Källor ligger på y=622 (1280x800), 590 (1366x768) och 542 (1280x720), alltså synligt utan rullning. |
| F-20 | KVAR (delvis) | Provläge tvingat med route. Mobil: provnoteringens Stäng av går att trycka vid 400 och 414 px (jorden), men skyms av Turer-knappen vid 320 och 360 px (noteringen går nu på y=74, överlapp 22 px med Turer). `relief` har fortfarande klippt notering (scrollHeight större än clientHeight). `dittar`, `sprakbord` och `sprakhistoria`: Stäng av skyms av provlägets egen dialog/canvas på både 1280 och 400 px. Bara dev-bygget; känd rest i #5078. |
| F-21 | RÄTTAT | Temakortet för Teknik visar "Källa: Sintashta culture - Wikipedia" vid första visningen (utan att ha öppnat någon händelse). Se F-05 om placeringen längst ned. |
| F-22 | RÄTTAT | Med images/events/** blockerad: 0 trasiga img i Visste du?-kortet (förut tre), kortet visar bara bildtexter/ingen bildrad. |
| F-23 | RÄTTAT | Med sv.json blockerad eller trasig visas fast besked längst ned: "Texterna kunde inte läsas, så en del visas på fel språk. Ladda om sidan. / The interface texts ..." Gränssnittet förblir blandat (engelska aria-etiketter), men nu med besked, vilket var vad #5063 avsåg. |
| F-24 | RÄTTAT | `#detail-handle` har aria-label på alla fem språk ("Fiche, à moitié ouverte ..."). |
| F-25 | KVAR (beslutad, ej byggd) | Källregistrets licensrader på en och de visar fortfarande svenska "CC0 1.0 (WHG:s tillägg CC BY 4.0)" och titlar som "... i World Historical Gazetteer, dataset 1415 (utkast)" / "Wikidata – en post per händelse, används som andra källa ...". Enligt beslutet 2026-12-27 ska titlarna lämnas men de fasta orden i licensraderna översättas i gränssnittet; det är inte gjort. |
| F-26 | RÄTTAT (enligt beslut) | og:title, og:description, twitter:title och og:locale byts med JS till språket (sv_SE, en_GB, de_DE, es_ES, fr_FR; titlar på respektive språk). Den statiska HTML:en är svensk, alltså ser delningsrobotar svenskan, vilket DasKrokodil beslutade lämna. |
| F-27 | RÄTTAT | `#ff-handle` på franska: "La carte « Le saviez-vous ? », fermée." |
| F-28 | KVAR | Tab-ordning på 1280x800: ... btn-play (579), 1 år framåt ... btn-speed (787) och först därefter "← Före 3000 f.Kr." (x=16), "3000 f.Kr.-i dag" (1151). Oförändrat. |
| F-29 | RÄTTAT (rest) | `#y=1325&k=finns-inte` på mobil: knappen "Visa alla kategorier" finns nu. Texten "Slå på en eller flera kategorier ovan, eller visa alla igen." hänvisar fortfarande till kategorier ovan, men på mobil finns varken väljare ("Kategorier: 0 av 15") eller raden "Alla kategorier är avstängda" (båda finns på dator). |
| F-30 | KVAR (delvis) | Fokusradens titel på mobil: 5 av 21 prövade teman klipps fortfarande (bildkonst, politisk-historia, mytologi, seder-och-ritualer, transport-kommunikation; text kräver 51 px, rutan är 34 px, `overflow: hidden`). Förut 14. Förintelsen prövades inte (förvarning). |
| F-31 | KVAR | Kolonierna på mobil: år-notisen ("1700-TALET · 30 ÅR FÖRE, 20 ÅR EFTER") ligger fortfarande bakom Turer-knappen i 4 av 19 steg (goa-1510, tupac-amaru-ii-upproret-1780, haitiska-revolutionen, indiens-sjalvstandighet). Bild: `fas1-bilder/f31-haiti.png`. |
| F-32 | KVAR (delvis) | Slutkortet i Kolonierna: en indikator "Fortsätt läsa" har tillkommit och knapparna svarar (elementFromPoint stämmer), men listnumren 9, 10, 11 syns fortfarande utanför kortet till vänster om "Starta om turen". Bild: `fas1-bilder/f32-kolonierna.png`. Mongolväldet (5 punkter) har ingen läcka. |
| F-33 | KVAR | `#timeline-scale-note` vid `#y=-99999` och `#y=-999999`: scrollWidth 439 mot clientWidth 368, `white-space: nowrap`, `overflow: hidden`; klipps. Oförändrat. |
| F-34 | KVAR | Sökrutans platshållare är bredare än fältet på alla fem språk (sv 309 mot 292 px, de 342, fr 357, en 320, es 377); avskuren "…religion eller res". #5071 angav F-34 som rättad men Sök är nu en egen ruta (toppknapp) där det ändå syns. Bild: `fas1-bilder/f34-sv.png`. |
| F-35 | RÄTTAT | "Kartan visar Människans spridning." står en gång (sv mobil, sv dator, en mobil). |
| F-36 | KVAR | Teman-menyn: 9 av 22 rader har ikon, på mobil och dator. Oförändrat. |
| F-37 | KVAR | Inget stegkort har bild (`#tour-figure` synlig i 0 steg); Hanriket 0 av 6 och Mongolväldet 1 av 13 steg har "Läs om händelsen". Oförändrat (och i datan: `data/turer/*.json` har fortfarande inget image-fält i stegen). |
| F-38 | KVAR | `#f=theme:teknik` utan år: skrivs om till standardläget (`#y=1325&...&g=oversikt`), inget fokus, inget besked. Oförändrat. |
| F-39 | KVAR | Okända id ger besked för krig, rike, resa, religion och tur, men inte för tema, plats, uppdrag (u=) och tagg (g=): ingen länkruta. Oförändrat. |
| F-40 | KVAR | Krigsområden, Terräng (modern relief) och Skog (modern, med relief) tända ensamma vid 1500, kamera över Gamla världen, 400x800: 0 px skillnad mot baslinjen i globens canvas. Oförändrat; kan vara avsett. |
| F-41 | KVAR | Dagens gränser ensamt: 436 px av 320 000 skiljer mot baslinjen (mobil), alltså fortfarande nästan osynligt. Oförändrat. |
| F-42 | KVAR | Upptäcktsresor på 400x800: panelen är fortfarande genomskinlig och raden "Schematiska banor, inte verkliga positioner..." (från Rymdobjekt) lyser igenom bakom panelens rubrik. Hubble-skylten låg utanför rutan i min körning (satelliten rör sig), så exakt Hubble-överlapp återskapades inte. Bild: `fas1-bilder/f42.png`. |
| F-43 | RÄTTAT (rest) | Händelser-knappens text i lektionsläge är nu (169,160,140) på mörk bakgrund (18,28,38), läsbar. Räknebrickan "22" är däremot brass (214,176,106) på ljus (169,160,140) bricka, kontrast cirka 1,3:1, svårläst. Bild: `fas1-bilder/f43.png`. |
| F-44 | KVAR | `button.tff` är fortfarande 13x13 px, 97 st; överlappande par 119 vid 1280 och 183 vid 768 (förut 95 och 167). |
| F-45 | RÄTTAT | Om-dialogens länkrad vid 768x1024: pilen "↗" ligger på samma rad som länktexten i sv, en, de, es, fr (samma `top`). |
| F-46 | KVAR | "Källor" i turkortet är 34x44 px; fokusradens knappar Spola tiden, Om temat och Lämna Följ är 34 px höga. Oförändrat. |

## Nya fel

1. Mobil, `index.html#y=1325`: raden under årtalet och epoken ("Tom yta är ofta källbrist, inte ton...") går in under knapparna Turer/Meny och klipps (samma sort som F-31, men utan tur). Bild: `fas1-bilder/f22.png` (övre delen). Kosmetiskt.
2. Språk i krigets kapitelnamn (följd av rättningen F-08): prefixet följs av en hel mening som börjar med versal: "Bis Die Schlacht bei Zama", "Until The Battle of Zama", "Hasta La batalla de Zama", "Jusqu'à Carthage est détruite", "Bis Karthago wird zerstört". Steg: `?lang=de#y=-200&f=war:puniska-krigen`, läs kapitelnamnen längs tidslinjen. Kosmetiskt (grammatik).
3. Efter rättningen F-10: vid start med `#y=2000&l=` (inga lager) står Rymdobjekt i rörelse fortfarande på (dataset `rymdobjekt`=3, rutan ikryssad) medan statusraden säger "Alla lager är avstängda." Rymdobjekt stängs bara av knapparna Bara kartan/Stäng av alla eller för hand (sparas i localStorage). Kosmetiskt.
4. Dev-bygget (provlägen), efter F-20: `?prova=jorden` vid 320/360 px lägger noteringen över Turer-knappen så att Stäng av inte går att trycka (se F-20). Rest, inte nytt, men värt att notera: noteringen flyttades från y=22 till y=74 och krockar nu med Turer-raden.

Inga konsolfel eller sidfel syntes i de körningar där inget blockerades (bara Chromiums varning om `willReadFrequently` i Gammal karta).
