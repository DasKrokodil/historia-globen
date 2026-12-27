# k16-de: Språkgranskning tyska (Storstädningen fas 2)

**Helhetsutslag:** Tyskan är i stort sett korrekt, naturlig och konsekvent i Sie-tilltalet; 0 oöversatta texter, inga svenska rester, rätt typografi („…“, v. Chr., 14.07.1789) och känsliga ämnen (NS-tiden, Anschluss, DDR, Schoah) hanteras med omsorg. De värsta bristerna är tre: (1) läget "Följ" heter "Folgen verlassen" på fyra ställen (läses som konsekvenser), (2) mottagarlandets egna delstater och kantoner kallas "Bundesstaat" (Bayern, Wien, Kanton Genf), (3) årtalsrutan avvisar "v. Chr.". Därefter blandat tilltal på tre ställen, översatta svenska bilder i förstasidans mening, fyra ord för faktarutan och Tour/Reise-dubblering, samt svenska läroplansbegrepp som tyska lärare inte kan använda. Allt detta är bedömt av en AI-granskare; ingen människa från Tyskland, Österrike eller Schweiz har läst texterna (sprak.json: reviewedBy "Codex (DasKrokodil)").

Skala allvar: 1 värst … 5 smärre. art: uppmätt (siffra/logg), sett (kod/text), gissat.

## Fynd (värst först)

### k16-de-001 (allvar 2, sett): Knappen och noterna för att gå ur Följ-läget heter "Folgen verlassen", som läses som "lämna konsekvenserna"
*Område:* Följ-läget (de)

Nycklar: focus.exit "Folgen verlassen" (sv "Lämna Följ"), theme.huntImpossible "Wähle „Folgen verlassen“, wenn du mit der Jagd weitermachen willst.", place.huntImpossible "Um die Jagd fortzusetzen, muss „Folgen verlassen“ gewählt werden.", place.enterBusy.fokus "Wählen Sie zuerst „Folgen verlassen“." Substantivet Folgen (plural av Folge, konsekvenser) ligger närmast i tyskan; verbet "folgen" kan inte vara objekt till "verlassen". Lägesnamnet är en svensk verbfras som blivit egennamn och har översatts ord för ord. Dessutom står legend.layersDimmed "während dieses Verfolgens" och lineage.followLabel "im Fokus verfolgen" (Fokus-ordet är förbjudet enligt ordlistan, beslut 2026-11-11), så samma läge har tre ord (Folgen, Verfolgen, Fokus). place.huntImpossible är dessutom passiv och stel i en text för elever, som ska ha du.

*Förslag:* focus.exit: "Nicht mehr folgen". theme.huntImpossible: "Wähle „Nicht mehr folgen“, wenn du mit der Jagd weitermachen willst." place.huntImpossible: "… Wähle „Nicht mehr folgen“, wenn du mit der Jagd weitermachen willst." (du-form, aktiv). place.enterBusy.fokus: "… Wählen Sie zuerst „Nicht mehr folgen“." lineage.followLabel: "{name} folgen"; lineage.legend: "kann verfolgt werden" i stället för "im Fokus verfolgbar". legend.layersDimmed: "{layers} werden gedämpft, solange Sie dem folgen." Samma verb i hela läget: folgen.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-de-stickprov40.txt, (arbetsmapp, ej incheckad) bevis/k16-de-skanning.txt, arbetskopia av main 0aeb1e00/data/ui/de.json

### k16-de-002 (allvar 2, sett): Platskortet kallar Bayern, Berlin, Wien och Kanton Genf för "Bundesstaat" (ska vara Bundesland respektive Kanton)
*Område:* Platskort och Lager/Sök (de), mottagarlandets egna delstater

place.type.state = "Bundesstaat" i de.json; js/focus/place.js rad 33-38 bygger etiketten "{type} {of}", alltså "Bundesstaat in Deutschland" (Bayern, Sachsen, Berlin, Nordrhein-Westfalen, Baden-Württemberg), "Bundesstaat in Österreich" (Wien) och "Bundesstaat in der Schweiz" (Kanton Genf). Fem bundesländer i Tyskland, ett i Österreich och en kanton är typ "state" i data/platser.json. På tyska är Bundesstaat det federala landet som helhet eller en amerikansk/mexikansk delstat (Bundesstaat México står rätt i samma fil); Deutschlands och Österreichs delar heter Bundesland (Freistaat Bayern, Land Berlin), Schweiz delar heter Kanton. Platskortets egen introtext säger redan rätt ("Freistaat und Land", "eines der neun Bundesländer"), så etiketten motsäger kortet. Det är mottagarlandets egen geografi och det första ord som en tysk läsare ser på de sju kortens rad. Ordlistan nämner inte saken.

*Förslag:* Kort: sätt de-etiketten place.type.state till "Bundesland" och byt de sju DACH-platserna mot en egen typ "bundesland-kanton" i de (Bayern/Sachsen/Berlin/NRW/BW: Bundesland, Wien: Bundesland, Genf: Kanton), eller låt USA/Mexiko/Indien/Australien behålla "Bundesstaat". Billigaste varianten utan ny typ: typ "region" för just de sju platserna, då blir etiketten "Region in Deutschland" (neutral, inte fel). Måste avgöras av DasKrokodil (datamodell). Samtidigt: place.type.department = "Region" och place.types.department = "Regionen" krockar med place.type.region (två grupper heter Regionen i Sök); se k16-de-012.

*Tar bort två:* typen "maakond" (en plats, Harju) slås ihop med region; typen "county" (en plats, Dublin) slås ihop med region

*Bevis:* arbetskopia av main 0aeb1e00/js/focus/place.js, arbetskopia av main 0aeb1e00/data/ui/de.json, arbetskopia av main 0aeb1e00/data/platser.json

### k16-de-003 (allvar 2, uppmätt): Årtalsrutan avvisar "44 v. Chr." och "800 n. Chr." fast det är så tyska gränssnittet själv skriver år
*Område:* Hoppa till år / tidslinjens årtalsruta (de, es, fr)

UPPMÄTT med js/model.js rad 430 (parseYear): regexen känner bara f.Kr, fkr, bc, bce, e.Kr, ekr, ad, ce. Prov med regexen utdragen ur filen: "44 v. Chr.", "44 v.Chr.", "800 n. Chr.", "44 a. C.", "44 av. J.-C.", "44 vor Christus" => AVVISAS; "44 f.Kr.", "44 BC" och "-44" => tolkas. En tysk besökare som skriver år som i alla tyska etiketter (v. Chr., n. Chr.) får time.error.input "Geben Sie ein Jahr oder ein gültiges Datum ein." Det finns en separat era-knapp (jump.era "Zeitrechnung", jump.bceTitle) och minustecken fungerar, så det går att komma runt, men platshållaren jump.placeholder "1789 oder 14.07.1789" lär ingen detta. Samma lucka för spanska (a. C.) och franska (av. J.-C.). Ett fel i koden, men det syns bara på tyska/es/fr.

*Förslag:* Läs in språkets era-etiketter ur ui(time.bce/time.ce) i parseYear (och acceptera v.Chr./n.Chr. utan mellanrum). Lägg ett prov per språk i den befintliga tests/-mappen. Ingen ny funktion, bara att regexen följer språkfilen.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-parseYear-eror.txt, arbetskopia av main 0aeb1e00/js/model.js, (arbetsmapp, ej incheckad) skript-k16-de/parse.mjs

### k16-de-004 (allvar 3, gissat): Integritetstexten saknar det en tysk eller österrikisk läsare söker: ordet "Datenschutz", vem som ansvarar och hur man når dem
*Område:* Om dina uppgifter / Impressum (de)

SETT i de.json: privacy.link och privacy.title heter "Über Ihre Daten"; i Tyskland, Österrike och Schweiz heter sidan "Datenschutz(erklärung)" och finns i sidfoten, så den som letar efter den hittar den inte. Texten nämner "uns" men aldrig vem (privatperson, kontaktväg annan än ett GitHub-ärende som kräver konto: privacy.contact.text). privacy.complain.text säger bara Integritetsskyddsmyndigheten (IMY); en tysk eller österrikisk läsare har normalt rätt att vända sig till sin egen tillsynsmyndighet, och det står inte. Ingen Impressum-sida hittades (grep Impressum i index.html, de.json och README: 0 träffar). GISSAT: om detta räcker rättsligt för en sida som även vänder sig till Tyskland och Österrike (donationsknappen more.supportCoffee kan göra verksamheten mindre privat) kan jag inte bedöma; jag är ingen jurist, och sv-källtexten gäller. Namn och adress får inte hamna i repot (personuppgiftsregeln), så det är DasKrokodils beslut hur kontaktväg anges.

*Förslag:* Byt de-etiketten (privacy.link, privacy.title) till "Datenschutz" (sv oförändrad). Låt en jurist eller DasKrokodil bedöma om en kontaktuppgift (en funktionsadress, inget personnamn) och en mening om att man också kan vända sig till sin egen datatillsynsmyndighet ska läggas till i alla språk. Ändra inget utan det beslutet.

*Tar bort två:* Kurzfassung-blocket privacy.easy.1-4 (upprepar den långa texten); knappen privacy.full "Mehr lesen" som då blir överflödig

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/de.json, arbetskopia av main 0aeb1e00/index.html

### k16-de-005 (allvar 3, uppmätt): Tilltalet är fel i tre sammanhang: slutfrågan i ming-fall, Samtidighetsjaktens rubrik och lärarpanelens metertext
*Område:* Turer, Meny, För lärare (de)

UPPMÄTT med mönstersökning över de.json och data/turer/*.json (skript i skript-k16-de) och läst efter. (a) data/turer/ming-fall.json steg 12 (nar-foll-det): "Welches Datum würdest du wählen, und warum?" medan övriga rikes-fall-turer (hanrikets-fall, inkariket-fall, songhairikets-fall) har Sie; ming-fall har ingen lektion, alltså är den för vuxna. Svenskan har du här, så de följde svenskan i stället för beslutet 2026-11-08 (Sie utom för elever upp till 13). (b) top.huntTitle "Finden Sie Ereignisse auf verschiedenen Kontinenten zur gleichen Zeit": Samtidighetsjakten är för elever upp till 13 och resten av jakten (hunt.*, theme.huntImpossible) har du; es och fr har du-form här. (c) teacher.metre.p1 "Stell dir eine Zeitleiste vor…" och teacher.metre.p5 "…und du findest sie unter" står i panelen För lärare, där allt annat har Sie (teacher.intro, teacher.shareText). Rätt du-form: kungar-tro-och-riken (lektion 4-6), manniskans-vandring (F-3), hur-vet-vi-det-har, resa.*, tour.task.*. Ej provat: vem som läser teacher.metre.* i praktiken (lärare, men kan visas för klassen).

*Förslag:* ming-fall: "Welches Datum würden Sie wählen, und warum?" top.huntTitle: "Finde Ereignisse auf verschiedenen Kontinenten, die zur gleichen Zeit geschahen". teacher.metre.p1: "Stellen Sie sich eine Zeitleiste vor, die ungefähr einen Meter lang ist." teacher.metre.p5: "… und Sie finden sie unter „{older}“." Samma kontroll för es och fr (k15-003 fann samma fel där). Ett test som läser tilltal per tur mot lektionens årskurs vore billigare än ännu en manuell genomgång.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-de-skanning.txt, arbetskopia av main 0aeb1e00/data/turer/ming-fall.json, arbetskopia av main 0aeb1e00/data/ui/de.json

### k16-de-006 (allvar 3, sett): Förstasidans mening och metabeskrivningen är ordagranna svenska bilder: "an der Zeit ziehen", "durch die Zeit ziehen"
*Område:* Sidhuvud, meta (de)

brand.tagline "Ziehen Sie an der Zeit und sehen Sie, was gleichzeitig in der Welt geschah." är översättning av "Dra i tiden". "An der Zeit ziehen" finns inte som bild i tyskan (man zieht an einem Seil, eine Zeitleiste zieht man nicht "an der Zeit"), och "gleichzeitig in der Welt" ska vara "auf der Welt" (så står det i panel.title och meta.title men inte i brand.tagline, ff.warStarts, ff.warStartedEarlier). meta.description "Ziehen Sie durch die Zeit" har samma sak. Det är det första en tysk besökare läser och det som visas i sökträffar; läsbart men märkbart översatt. Önskvärt vore naturlig text; jag räknar det som allvar 3 för att det är första intrycket.

*Förslag:* brand.tagline: "Reisen Sie durch die Zeit und sehen Sie, was gleichzeitig auf der Welt geschah." meta.description: "Entdecken Sie die Weltgeschichte auf einem drehbaren Globus. Reisen Sie durch die Zeit und sehen Sie, was gleichzeitig in verschiedenen Teilen der Welt geschah." ff.warStarts: "… Gleichzeitig auf der Welt:" (och ff.warStartedEarlier: "… damals auf der Welt:"). Obs: "Reisen" krockar med turernas ord Reise; om fynd k16-de-007 genomförs, välj "Bewegen Sie sich durch die Zeit".

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/de.json

### k16-de-007 (allvar 3, uppmätt): "Tour" och "Reise" är samma funktion med två ord, och "Reise" betyder dessutom linjer, spelet och turer med uppgifter
*Område:* Turer, Linjer, spelet Resan (de)

UPPMÄTT med räkning i de.json: "Reise" förekommer i 45 nycklar, "Tour" i 28. tour.* blandar: tour.close "Tour beenden" men tour.endTrip "Reise verlassen", tour.resume.began "Du hast diese Reise schon begonnen." (k15-sprakprov nr 32), tour.badge "Reisestempel", tour.task.goYear "Reise ins Jahr {year}" (där reisen betyder att hoppa i tid). Orsaken är svenskans tur/resa, som tyskan ärvt. Dessutom heter lagret Linjer "Reisen, Handelswege, Kabel" (layer.routesNote), spelet Resan använder "Reise", och sökhjälpen "eines Ortes … einer Reise". Menyn heter top.tours "Touren", som i tyskan lätt läses som vandrings- eller bussturer; "Rundgänge" eller "Führungen" är vanligare för en guidad berättelse, men det är en smaksak (gissat).

*Förslag:* Ett ord per sak: "Tour" för allt som spelas i Turer (tour.endTrip "Tour verlassen", tour.badge "Tour-Stempel", tour.resume.* "Tour"), "Reise" bara för en verklig resa (Linien, Columbus-resan). Överväg top.tours "Rundgänge" (kan avgöras av DasKrokodil, påverkar ordlistan).

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-begreppsvariation.txt, arbetskopia av main 0aeb1e00/data/ui/de.json

### k16-de-008 (allvar 3, uppmätt): Samma sak har flera namn på tyska: faktarutan fyra, jorden två, världsdel tre, lektion två
*Område:* Ordval och ordlista (de)

UPPMÄTT med räkning i de.json (k16-begreppsvariation.txt): faktarutan heter Faktenfeld (27 nycklar), Infobox (8, men där avses Wikipedias faktaruta), Infokarte (5, bl.a. globe.label, flat.label, help.s4t, där det gäller platskortet) och Infokasten (1, tour.task.retry). Globus (56) mot Weltkugel (4, bara i teacher.young.*). Kontinent (11), Erdteil (7), Weltteil (1, quote.rule). Unterrichtsstunde (30) mot Lektion (2, print.timeline*). "Faktenfeld" är ingen vanlig tysk term (Infobox/Infokasten är det). Ordlistan (docs/ordlista-oversattning.md) har ingen tysk kolumn för dessa begrepp, vilket är orsaken.

*Förslag:* Besluta fyra ord och lägg dem i ordlistan: faktaruta = "Infokasten" (eller behåll Faktenfeld, men då överallt), Wikipedias = "Infobox"; jorden = Globus; världsdel = Erdteil (eller Kontinent, men ett); lektion = Unterrichtsstunde (för CH: Lektion är vanligt, men tyskan följer en variant). Byt Weltkugel till Globus i teacher.young.*.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-begreppsvariation.txt

### k16-de-009 (allvar 3, sett): Hjälptexter som inte går att läsa: en rubrik som subjekt utan citattecken, singularverb efter pluralsubjekt, "Auswahlen"
*Område:* Meny > Hjälp (de)

help.lagerS: "Ganz unten erklärt Was bedeuten die Symbole? die Medaillen, Punkte und Gruppen auf der Karte." (sv har samma uppbyggnad men på tyska blir frågan och substantivet efter en gemen och två satsdelar i rad oläsliga). help.samtidigtT: "Kategorien wählt die Art der Ereignisse" (ska vara "wählen" eller "Mit Kategorien wählen Sie …"). help.lagerT: "Ebenen öffnet ein Menü … Alle ausschalten schaltet alles aus, und Zurücksetzen kehrt …" (knappnamn utan citattecken, samma problem). help.s3t: "Themen, Auswahlen zusammengehöriger Ereignisse" (stelt, "Zusammenstellungen" är naturligare). help.s1t: "Zum Zoomen mit zwei Fingern ziehen oder scrollen" (sv: nyp; tyskan säger inte vad fingrarna gör). help.m5k/help.s5t citerar däremot rätt med „…“ så citatregeln finns men används inte konsekvent. Det här är första hjälpen en ny tysk besökare läser.

*Förslag:* help.lagerS: "Ganz unten erklärt der Abschnitt „Was bedeuten die Symbole?“ die Medaillen, Punkte und Gruppen auf der Karte." help.samtidigtT: "Mit „Kategorien“ wählen Sie die Art der Ereignisse …" help.lagerT: "„Ebenen“ öffnet ein Menü: … „Alle ausschalten“ schaltet alles aus, und „Zurücksetzen“ kehrt …" help.s3t: "Themen, also Zusammenstellungen zusammengehöriger Ereignisse, finden Sie …" help.s1t: "Zum Zoomen zwei Finger zusammen- oder auseinanderziehen oder scrollen." Gäller även sv-källan för den första.

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/de.json

### k16-de-010 (allvar 3, sett): Temaintron: grammatikfel ("Bücher gesammelt und unterrichtet wurde") och formeln "Verfolgen Sie sie zeitlich" i 10 av 22 teman
*Område:* Teman (de)

Bekräftar k15-sprakprov nr 15: data/teman.json, tema "utbildning", de: "… wo gleichzeitig in verschiedenen Teilen der Welt Bücher gesammelt und unterrichtet wurde." Subjektet "Bücher" kräver "wurden", men "unterrichtet wurde" är opersonligt, så satsen bör delas ("wo … Bücher gesammelt wurden und unterrichtet wurde"). "Verfolgen Sie sie zeitlich" (sv "Följ dem i tidsordning") förekommer i 10 av 22 teman (teknik, sprak-skrift, byggnadsverk, utbildning, politisk-historia, himlen, mat, transport-kommunikation, miljo, krigare-och-vapen) och är en ordagrann översättning: på tyska "in zeitlicher Reihenfolge verfolgen" eller "der Zeit nach". Introt för mat (805 tecken) och himlen (724) är dessutom långa (k15-008 tar upp längd). Övriga intron är språkligt rena.

*Förslag:* utbildning: "… wo gleichzeitig in verschiedenen Teilen der Welt Bücher gesammelt wurden und unterrichtet wurde." Formeln: "Sehen Sie sie in zeitlicher Reihenfolge und erfahren Sie, wo sie geschahen." Samma sak i es/fr om granskarna där håller med (ej granskat av mig).

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-teman-intro-de.txt, arbetskopia av main 0aeb1e00/data/teman.json

### k16-de-011 (allvar 3, sett): Svenska läroplansbegrepp visas för tyska lärare utan att vara användbara: Lgr22, "Klassen 1-3", "Pflichtschule", skolläget i Resan
*Område:* För lärare, lektioner, Resan skolläge (de)

SETT i de.json och data/turer/*.json: print.curriculum "Bezug zum Lehrplan" och lesson.curriculum i data/turer/*.json ("Bezogen auf Lgr22 (den schwedischen Lehrplan der Pflichtschule) … Klassen 1–3") förklarar att det är svenskt, vilket är rätt. Men: (1) "Pflichtschule" är österrikisk/schweizisk skolterm, i Tyskland säger man allgemeinbildende Schule; (2) "Klassen 1–3" är svensk numrering (årskurs 1 = 7 år, tysk Klasse 1 = 6-7 år), medan grades.* i samma fil visar ålder ("6–9 Jahre") och resa.school.grades "Klasse {grades}" visar rått "Klasse 4–6" (data/perioder.json lgr22): tre system i ett gränssnitt; (3) "gesellschaftskundliche Fächer" (sv "samhällsorienterande ämnen") är ingen tysk termgrupp (gesellschaftswissenschaftliche Fächer är det). Perioderna i Resan-skolläget följer Lgr22 (js/ui/resa.js rad 44) och har ingen motsvarighet i tyska, österrikiska eller schweiziska läroplaner. Ett tyskt klassrum kan alltså inte "koppla till läroplanen" med det som visas. GISSAT: hur mycket tyska lärare faktiskt använder lektionerna; ingen sådan användardata finns.

*Förslag:* Antingen (billigast) märk allt som berör Lgr22 tydligt som "schwedischer Lehrplan (Lgr22)" och visa åldrar, inte Klassen, i alla språk utom sv; eller dölj curriculum-blocket och Resan-skolläget i de/es/fr/en tills det finns en motsvarighet. Inga nya läroplanstexter för DACH utan beslut.

*Tar bort två:* skolläget i Resan (resa.school.*) för de/es/fr/en; curriculum-blocket i lektionerna i de/es/fr/en (finns kvar på svenska)

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/de.json, arbetskopia av main 0aeb1e00/data/perioder.json, arbetskopia av main 0aeb1e00/js/ui/resa.js

### k16-de-012 (allvar 4, sett): Platstypen department heter "Region" på tyska och krockar med typen region; "Landschaft" för landskap
*Område:* Sök > Platser (de)

de.json: place.type.department "Region", place.types.department "Regionen" och place.type.region "Region", place.types.region "Regionen": två grupper med samma namn i Sök > Platser (focusmenu.js rad 452 bygger gruppnamnen ur place.types.*). Berörda platser i data/platser.json: Cusco och Ancash (typ department). På tyska heter Perus indelning oftast "Region"/"Departamento"; avgörs mot de.wikipedia (ej kontrollerat, antagande). place.type.landskap "Landschaft" är de.wikipedias ord för svenska landskap men kan läsas som "natur"; kortet säger "Landschaft Schonen" (SETT bara för typen, ej provat i webbläsare).

*Förslag:* Låt typen department heta "Departamento" (de) eller slå ihop med region (2 platser). Kontrollera "Region Cusco" mot de.wikipedia först.

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/de.json, arbetskopia av main 0aeb1e00/data/platser.json, arbetskopia av main 0aeb1e00/js/ui/focusmenu.js

### k16-de-013 (allvar 4, sett): Enstaka ord som är fel eller stela i det tyska gränssnittet
*Område:* Gränssnittstexter (de)

a) resa.newCertificate "Neues Arbeitszeugnis" för "yrkesintyg": Arbeitszeugnis är ett arbetsgivarintyg efter anställning, inte ett yrkesbevis ("Berufsabschluss"/"Qualifikation"). b) panel.inside "{count} Ereignis läuft {at}" och panel.noneAt "Nichts läuft genau {at}": "läuft" är talspråk, "ist im Gange" är det sv "pågår" betyder. c) time.rateYears "{rate} J./s": förkortningen J. är ovanlig, skriv "Jahre/s". d) layer.spaceObjects "Bewegte Raumfahrtobjekte" stelt; "Objekte im All in Bewegung". e) help.m5, legend.symbols.cluster "Gruppe" för klunga: i kartor säger man Cluster eller "Häufung". f) print.student/print.teacher "Schülerblatt/Lehrerblatt" (generiskt maskulinum) i en panel som annars säger "Lehrkräfte", och i tysk skola är "Arbeitsblatt" och "Lösungsblatt" vanliga ord. g) more.supportCoffee "Spendieren Sie uns einen Kaffee": "uns" finns inte i sv (en person), och "Spendieren" är idiomatiskt men något informellt i en Sie-text. h) lang.beta skiljer sig medvetet från sv (sv säger att texter visas på svenska, de på engelska, vereinzelt svenska) och är rimlig, men visar att nordiskt reservspråk inte stämmer: svenskan gäller om språken skiljer sig, så kontrollera att de och sv säger samma sak. i) map.gapNote "nicht Menschen" ändrar sv "inte tomt land" något (människor/land).

*Förslag:* a) "Neuer Berufsnachweis: {role}." b) "{count} Ereignis im Gange {at}" / "Nichts im Gange {at}". c) "{rate} Jahre/s". d) "Objekte im All in Bewegung". e) "Cluster" eller "Häufung". f) "Arbeitsblatt" och "Lösungsblatt für Lehrkräfte". g) "Laden Sie mich auf einen Kaffee ein" eller "Einen Kaffee spendieren". h) sv-ändring eller de-ändring, inte båda. i) "Leere Flächen heißen oft: Quellen fehlen, nicht Land." Samtliga små.

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/de.json, (arbetsmapp, ej incheckad) bevis/k16-de-skanning2.txt

### k16-de-014 (allvar 4, sett): "Zigeunerfamilienlager" står på platsraden utan att läsaren får veta vilka det gäller
*Område:* Händelsedata, Förintelsen (de)

data/events.json (event 3040, Auschwitz-Birkenau): place.de "… das „Zigeunerfamilienlager“". Citattecknen visar att det är lägrets historiska namn, vilket är den rätta formen. För tyska läsare är ordet "Zigeuner" i dag ett förbjudet skällsord utanför historiska citat, och texten förklarar inte att det var ett lager för Sinti och Roma. Övriga känsliga ord hanteras väl (se tackning): "NS-Regime", "Der „Anschluss“: NS-Deutschland annektiert Österreich", "paläoeskimoisch (älterer Begriff)", "Der Holocaust (Schoah)", "Endlösung" bara i citat i bildtext. Faktabedömning är historikerns; jag flaggar bara ordvalet. ANTAGANDE: att sv-källan skriver "Zigenar…" på samma sätt.

*Förslag:* Lägg till "(Lager für Sinti und Roma)" efter citatet i place.de (en glossa, ingen faktaändring), och låt historikern avgöra. Indianerterritorium (de.wikipedia-term) och Türkenkrieg (österrikisk standardterm) är rimliga; träffarna på Neger/Arier/Wilde i sökningen var delord i vanliga ord (falsklarm).

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-de-skanning.txt, arbetskopia av main 0aeb1e00/data/events.json

### k16-de-015 (allvar 4, gissat): Texter som troligen inte ryms: tyska etiketter är upp till 1,7 gånger svenskans (ej provat i webbläsare)
*Område:* Meny, toppfält, sök (de)

GISSAT (teckenantal, ingen webbläsare): de-etiketten är minst 1,5 gånger så lång som sv för 141 korta nycklar (6-30 tecken). Exempel i startvyn och Meny: top.compare "Zwei Zeitpunkte vergleichen" (27 tecken, sv 16, 1,69x), top.hunt "Gleichzeitigkeitsjagd" (21 tecken), top.themes/top.teacherTitle, justnu.viewTitle "Unter Ebenen gewählte Voreinstellung" (36, sv 19), search.hint (87 tecken, sv 62). Fas 1 (F-30..F-34) visade redan avklippning i andra språk; jag har inte öppnat tyska i webbläsare (ingen webbläsare i min roll), så om det klipps i just 400 px är ej verifierat. Bild saknas.

*Förslag:* Kort lista (bör kortas och provas av någon med webbläsare): top.compare "Zeiten vergleichen"; justnu.viewTitle "Gewählte Voreinstellung"; search.hint "Name eines Ereignisses, Reiches, einer Reise oder eines Ortes eingeben." (70). Sätt en längdgräns per etikett i testerna i stället för att granska manuellt (se k15-007).

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-de-skanning2.txt

### k16-de-016 (allvar 5, uppmätt): Tyska skrivs med ß för alla; schweiziska läsare skriver ss
*Område:* Typografi (de)

UPPMÄTT: 77 de-nycklar har ß (till exempel "Schließen", "Maßstab", "größer"). Schweiz skriver ss (Schliessen, Massstab). Det är inget fel för läsare i Tyskland och Österrike och schweizare förstår ß, men uppgiftsbeskrivningen nämner "ß/ss (schweizisk användning)". Händelsedata skriver Schweizer-ord rätt som egennamn (Grossmünster). Jag föreslår inte en de-CH-variant (extra språk = extra underhåll).

*Förslag:* Behåll ß för hela de. Skriv i ordlistan att de-CH inte stöds. Ingen åtgärd.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-de-skanning.txt

## Täckning

- Startvyn och Meny, de 61 första nycklarna i index.html (brand.tagline … help.title, top.*, menu.*, jump.*, restart.*, share.*, privacy.link, more.*): språk, tilltal, termer, idiom, längd (teckenantal) (bevis: (arbetsmapp, ej incheckad) bevis/k16-de-skanning.txt; fynd: k16-de-006, k16-de-004, k16-de-015, k16-de-013)
- Meny > Hjälp (help.*) och teckenförklaringens text (legend.*): grammatik, ordval, citattecken (bevis: (arbetsmapp, ej incheckad) bevis/k16-de-skanning2.txt; fynd: k16-de-009, k16-de-008)
- k15-sprakprov, sex tyska poster (nr 2, 10, 14, 15, 32, 38): instämmer i fem, nr 38 (search.hint) är en längdfråga, inte fel (bevis: (arbetsmapp, ej incheckad) k15-sprakprov.json; fynd: k16-de-001, k16-de-005, k16-de-007, k16-de-010, k16-de-015)
- Egen stickprovslista, 40 slumpade tyska UI-texter (50-330 tecken, seed 1612): språk, ton, tilltal; 3 fynd (Folgen verlassen x2, layersDimmed, Arbeitszeugnis) (bevis: (arbetsmapp, ej incheckad) bevis/k16-de-stickprov40.txt; fynd: k16-de-001, k16-de-013)
- Mönstersökning över hela data/ui/de.json (2 230 nycklar): svenska rester, du-form, ß, citattecken, f.Kr., engelska ord, oöversatt, saknade nycklar: 1 svensk rest (å i ortnamnet Skåne, rätt), 50 nycklar med du-form (alla förklarade: Resan, tour.*, hunt.*), 2 raka citattecken (print.detectiveIntro, print.detectiveTeacher), 0 oöversatta (de == sv bara i mallar), 0 f.Kr.-rester (bevis: (arbetsmapp, ej incheckad) bevis/k16-de-skanning.txt, (arbetsmapp, ej incheckad) bevis/k16-de-skanning2.txt; fynd: k16-de-016, k16-de-005)
- Tilltal i data/turer/*.json (de): Sie/du per tur, mot lektionens årskurs (bevis: arbetskopia av main 0aeb1e00/data/turer; fynd: k16-de-005)
- Platskort och platstyper (place.type.*, data/platser.json, js/focus/place.js): mottagarlandets delstater, Bundesland/Kanton (bevis: arbetskopia av main 0aeb1e00/js/focus/place.js, arbetskopia av main 0aeb1e00/data/platser.json; fynd: k16-de-002, k16-de-012)
- Årtalsrutan (js/model.js parseYear/parseYearInput): tolkning av "v. Chr." (bevis: (arbetsmapp, ej incheckad) bevis/k16-parseYear-eror.txt; fynd: k16-de-003)
- Teman (22 intron, de): grammatik, formler (bevis: (arbetsmapp, ej incheckad) bevis/k16-teman-intro-de.txt; fynd: k16-de-010)
- Lektioner och läroplan (teacher.*, print.*, perioder.json, grades.*): svenska läroplansbegrepp (bevis: arbetskopia av main 0aeb1e00/data/ui/de.json; fynd: k16-de-011)
- Integritet (privacy.*): tonläge, Datenschutz-term, kontaktväg, tillsynsmyndighet (juridik ej bedömd) (bevis: arbetskopia av main 0aeb1e00/data/ui/de.json; fynd: k16-de-004)
- Händelsedata de: känsliga ord för Tyskland/Österrike/Schweiz (sökning på 40 ord/mönster i events.json, turer, teman): NS-tiden, DDR, Anschluss, Indianer, Eskimo, Zigeuner; de flesta träffar var falska larm (Terrassen, Stämme). Händelsetitlar om Schweiz, Österrike, Tyskland (44 träffar) lästa (bevis: (arbetsmapp, ej incheckad) bevis/k16-de-skanning.txt; fynd: k16-de-014)
- Begreppsvariation (räkning av 30 ordformer): konsekvent ordval (bevis: (arbetsmapp, ej incheckad) bevis/k16-begreppsvariation.txt; fynd: k16-de-007, k16-de-008)
- Översättningstäckning: data/ui sv=2150 de=2230 nycklar (de har 80 extra), data/oversattning.json baseline {} (0 oöversatta): antalet oöversatta texter ökar inte (bevis: arbetskopia av main 0aeb1e00/data/oversattning.json, arbetskopia av main 0aeb1e00/data/ui/de.json; fynd: inga)

## Provat

- Alla tyska UI-nycklar mönsterskannade (2 230): svenska rester, du-form, ß, citattecken, engelska ord, dubbla mellanslag, gemen efter punkt, oöversatta, längd mot svenskan.
- Läst: de 61 första nycklarna i index.html (startvy och Meny) sv mot de; fem rader med hela nyckelgrupper (cat.*, time.*, ff.*, panel.*, lang/meta/menu/top/more/layer/legend); 40 slumpade lång-texter; alla 22 temaintron; tilltal i alla turer.
- Kod: js/model.js parseYear (era-regex), js/focus/place.js (platstypsetikett), js/ui/resa.js, data/platser.json typer, data/perioder.json.
- node-prov av era-regexen för sju skrivsätt (k16-parseYear-eror.txt).
- Sju känsliga händelsetitlar/ord för DACH lästa i de-data (Anschluss, DDR, Wannsee, Zigeunerfamilienlager, Eskimo, Indianerterritorium, Schoah).
- k15-sprakprovets sex tyska poster kontrollerade mot källan.

## Ej provat

- Hur texterna ser ut på 400 px och 1280 px i tyska (jag har ingen webbläsare); längdfynden är teckenantal, inte pixlar (gissat).
- Rörelse, ljud och uppläsning (tour.listen "Vorlesen"): ingen tysk röst provad.
- Rättslig bedömning av dataskydd och Impressum för Tyskland/Österrike/Schweiz: jag är ingen jurist och Rikard bör fråga en; fynd 004 är en flagga, inte ett utlåtande.
- Hur österrikiska och schweiziska läsare uppfattar tyskan: jag är en AI-granskare utan egen läsare från de länderna. Allt här är bedömningar efter tysk standardspråksnorm och Wikipedia-bruk, märkta antagande där de är osäkra.
- de-texter i övriga ~76 000 textobjekt i data/: bara sökta efter känsliga ord och lästa titlar, inte genomlästa. Händelsernas fakta kontrolleras av historikern, inte av mig.
- es, fr och en: ingen granskning (bara noterat att k15-003 fann samma tilltalsfel där).
- Genomläsning av resterande cirka 1 700 UI-nycklar (spel, Resan, prova.*, poster): bara skannade mönster och 40 stickprov.
