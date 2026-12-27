# Historiker, fas 4: p4-allt-ar-spel och p5-berattaren

Nyckel: his-p4-allt-ar-spel. Ingen fil i repot ändrad, inga issues eller PR. Art: LÄST (kod och data), BERÄKNAT (Python-port av prototypens regel över data, ej körd i webbläsare; världsdel via grov ruta lon -25..45 / lat 35..72), SETT (ingen: ingen webbläsare, bevisbilderna ej granskade). Allt står i `(arbetsmapp fas 3, ej incheckad) `; portarna ligger i `(arbetsmapp) storstadning/f4-skript/`.

## Sammanfattning

Båda konceptens källkrav kan hållas, men Berättaren (4/5) håller det med mindre ombyggnad än Dimman (3/5). Berättaren visar bara data och står med källa på varje kort; dess risker ligger i egna urvalsregler (samtidighet, major-baserade kategorinummer, visningsgränser som staplar) och en svagare innehållsvarning. Dimman har ett blockerande fel: spärren för Förintelsen sitter på tema och kategori, så 35 Förintelsehändelser och minst 16 andra folkmords- och massakerhändelser kan dras som poängkort via kategorierna Krig, Civilisationer och Religion. Dessutom bygger Dimmans "osäker"-regel på fel signaler (källoenighet om dödstal räknas som datumosäkerhet, 142 säkra perioder stämplas osäkra, 220 händelser med datumnot räknas säkra), poängen bestraffar den som träffar den andra källan, samtidighetsblocket saknar avståndskrav och reglaget har kvar år 0-fällan. Båda delar tre fynd: Wikidata-källan länkar startsidan i stället för Q-posten (1 227 händelser), "två källor" är Wikipedia plus Wikidata för 67 % (beslut för DasKrokodil, projektets definition tillåter det) och visningsgränser (mammutar-wrangel m.fl.) och pågående händelser visas som spann och avslutade. Art: allt LÄST i kod och data, siffror BERÄKNADE med Python-portar av prototypernas regler (inte körda i webbläsare, ingen webbläsare i min roll), världsdel via grov ruta (Europa lon -25..45, lat 35..72); ingen bildfrekvens bedömd. Ej provat: skärmbilderna i bevis/, översättningarna, skärmläsare, användartest. Inga uppgifter hämtades ur minnet och ingen källsida utanför datan öppnades, så detta är en granskning av prototypernas logik och data, inte en ny faktakontroll av händelserna.

## p4-allt-ar-spel (Dimman, spel)

**Betyg källpolicyns hållbarhet: 3 av 5.**

**Håller källkravet?** Delvis. Kärnan håller: varje kort, facit, läsvy och samtidighetskort visar sina källor direkt (0-1 tryck), draft utesluts, noten "Källorna skiljer sig" visas i facit, ingen text ur minnet skrivs av prototypen. Det som inte håller är konceptets egna regler: (1) Förintelsen och minst 16 andra folkmords- och massakerhändelser kan spelas med poäng och rött moln via kategoribanorna, trots löftet att de inte spelas; (2) en egen "osäker"-motor som blandar ihop källoenighet om dödstal med datumosäkerhet och längd med osäkerhet (142 perioder fel stämplade) och missar 220 händelser med datum- och kalendernoter; (3) poäng och "träff"/"övermod" som gör källoenighet till fel; (4) samtidighet utan avståndskrav; (5) text som sägs inte visas men visas (35 av 36 banor); (6) år 0-etikett och visningsgränser som "källornas spann". Alla går att rätta, men kräver historikergranskning och beslut före bygge. Betyg 3 är villkorat: utan spärren på händelsenivå blockerar fynd 1 bygget.

### Risker och fynd

1. **[blockerar]** Förintelsen och andra massvåldshändelser kan spelas med poäng, trots att konceptet och spelreglerna säger "Förintelsen spelas inte". Spärren (contentWarning) sitter bara på temat forintelsen och kategorin katastrofer. Alla 35 händelser i temat Förintelsen ligger i kategorierna krig (25), civilisationer (8) och religion (2) och kan alltså dras som kort i banorna "Krig och konflikter", "Civilisationer och riken" och "Religion" (+100/-50 och rött "övermodsmoln" över platsen). Dessutom minst 16 andra händelser om folkmord och massakrer i krig (Armeniska folkmordet, Herero och Nama, Kambodja, Rwanda, Nanjing, Atombomberna, Cholula, Toxcatl, Pinjarra, Myall Creek, Coniston, Jallianwala Bagh, Asaba, Butja, Batepá, Monte Arruit) och slavhandeln (ekonomi). Av 661 krigskort är minst 41 sådana (ca 6 %): chansen att en 8-kortsbana i Krig innehåller minst ett är ca 40 % (BERÄKNAT ur mina titelträffar, inte en komplett lista).
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 66 (contentWarning bara för c === "katastrofer"), rad 212 (playable = !t.contentWarning), rad 246-252 (alla 15 kategorier visas som banor); data/teman.json id forintelsen (35 händelser, contentWarning "forintelsen"); data/genererat/handelser.json: category per händelse (t.ex. treblinka-forintelselagret = krig); koncept.md "Förintelsen spelas inte" och "Så fungerar det".
   - Art: LÄST i kod + BERÄKNAT ur data (ej körd i webbläsare).
   - Förslag: Spärren måste ligga på händelsenivå eller på en historikergranskad lista (id:n), inte på tema/kategori, och gälla alla vägar in (kategoribana, dagens bana, Samtidigt!, slumpkort). Återanvänd appens förvarning "frågar först, från cirka 13 år" (#4183, js/ui/content-warning.js). Beslut för DasKrokodil: ska krig, epidemier, slaveri och massaker alls ha poäng? Det mildaste: ingen poäng och inget rött moln på någon händelse med människors död som huvudsak.

2. **[viktigt]** "Osäker" och "Därför osäker" bygger på fel signaler. (a) Noten kind "disagreement" (959 händelser, 22 %) behandlas som osäkert datum och ger poängtak 20 och "Ingen kan vara säker här", men noten handlar ofta om dödstal, en persons roll, fartyg eller en dags skillnad (Spanska inbördeskriget 1936, Berlinblockaden 12 eller 11 maj, Martha Christina Tiahahu, Aleppo 1822 dödstal). (b) Längd blandas ihop med osäkerhet: 142 händelser flaggas BARA för "ett spann på N år" trots säkra perioder: Aristoteles liv, Puniska krigen 264-146 f.Kr., Mingdynastin, Korstågen, Leonardo da Vinci, Columbus (och Oxford 1096-2026). Texten "Därför osäker: ett spann på 62 år" är då osann. (c) Motsatsen: 171 händelser med datumnot (kind "date") och 49 med kalendernot flaggas inte alls, så "Säker" ger +100 trots att dateringen i noten är diskuterad (t.ex. Marathon, Thermopylai, Alexanders fälttåg).
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 44-54 (unc), rad 312 (tak 20), rad 327, rad 341; data/genererat/handelser.json (note.kind: disagreement 959, date 500, calendar 52); detaljfilerna data/genererat/handelser-*.json note.text för slumpade 14 disagreement-noter (minst 5 av 14 gäller dödstal, en persons roll, en dag eller annat än årtalet); mina körningar: 4 364 spelbara, 1 969 flaggade osäkra, 142 bara på spann.
   - Art: BERÄKNAT med en port av unc() över data (stickprov på 14 noter lästa).
   - Förslag: Osäkerhet ur edtf och precision, inte ur note.kind eller längd. Ett nytt fält (t.ex. vad noten gäller: datum, plats, antal) kräver DasKrokodils ok och en historikerpass över de 959 noterna. Perioder (krig, dynastier, liv, institutioner) får ingen osäkerhetsrubrik och inget poängtak för att de är långa.

3. **[viktigt]** Poängen kan göra källornas oenighet till "fel". Facit är bara det värde datan valt; en gissning som stämmer med den andra källan räknas som miss (tolerans 1 % av avståndet från i dag) och en "Säker" miss ger -50 och rött moln med texten "Övermod kostar". Samma händelse kan då både vara "källorna skiljer sig" och bestraffa den som träffar den andra källan. Omvänt är "träff" mycket generöst: "Vet knappt" spänner över cirka 1 100 år kring Hastings (ca 480-1610 för en gissning på 1190) och ger +20 utan risk (miss = 0), så kalibreringstabellen ("hur väl visste du vad du visste") jämför band som inte är jämförbara och kan inte läsas som kunskapsmått.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 55 (CONF), rad 295-298 (readGuess), rad 311-312 (hit), rad 317, rad 323-330, rad 370-383 (renderEnd); STOPS rad 13 (skalan är olinjär: 0,1 av reglaget = 280-830 år efter vår tideräkning, cirka 1 800-4 400 år före den, och 4,4 miljoner år i den äldsta delen).
   - Art: LÄST i kod + BERÄKNAT (skalan räknad för 1190, 500 och -3000; ej provkörd).
   - Förslag: För händelser med oenighet: godta alla källors värden eller ge ingen poäng/ingen "övermod"-text. Marginaler, tre bredder och ordet "träff" ska granskas av historiker före bygge; speltesta incitamenten (utan det ska UI inte påstå att poängen mäter kalibrering).

4. **[viktigt]** Samtidighetsblocket "Och även just då, på andra håll" saknar avståndskrav och uttrycket stämmer inte alltid: 13 % av träffarna ligger närmare än 1 500 km och 8,6 % närmare än 1 000 km (stickprov 800 händelser, 3 163 träffar). Hastings 1066 får Halleys komet över England 1066 (samma land), Sigurdsristningen 1000-1099 och Visdomens hus i Bagdad 754-1258 (ett 500-årigt spann presenteras som "just då"). Urvalet sorteras med "två källor" först och sedan id i alfabetisk ordning: det tar bort inget av det kurerade men styr vilka som syns utan någon historisk grund, och "två källor" är ojämnt fördelat (Europa 29 %, Amerika 17 %, Asien 20 % med grov världsdelsruta). 23 % av träffarna är personers livsspann, inte händelser.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 364-366 (filter, sortering, alfabetisk id-bryt), rad 367 (rubriken); data/genererat/handelser.json (kind person 148 händelser).
   - Art: BERÄKNAT med port av filtret (stickprov, grov världsdelsruta lon -25..45 lat 35..72 för Europa); Hastings-träffarna körda exakt.
   - Förslag: Använd ett avståndskrav (P5 använder 1 500 km) eller byt rubrik till "Pågick samtidigt (kan ligga nära)", visa träffens spann, undanta personer som "händelser" eller märk dem, ta bort alfabetisk och "två källor först"-sortering och byt mot en regel som geograf och historiker godkänt. Märk raden som beräknad överlappning, inte samband.

5. **[viktigt]** Spann som är visningsgränser blir "källornas spann". Sex händelser har öppen start i edtf ("../") där start-året är en nedre gräns för visningen och inte en källuppgift (mammutar-wrangel -2999 enligt egen not; neandertalare och denisovaner -99999 = tidslinjens början). Facit ritar den gröna remsan "spannet enligt källorna" och rubrikdatumet från start, och en gissning från 2999 f.Kr. blir "träff". Pågående händelser visas som avslutade: Rysslands invasion av Ukraina visas "2022 - 2026" (edtf 2022-02-24/..).
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 31-40 (fmtWhen), rad 299-306 (band: src-remsan), rad 311; data/genererat/handelser.json (edtf "../" på 6 händelser, "/.." på 2); data/genererat/handelser-fkr.json note.text för mammutar-wrangel: "Startåret 2999 f.Kr. är ingen källuppgift utan en nedre gräns för visningen".
   - Art: LÄST i kod och data.
   - Förslag: Öppen start och öppet slut hanteras uttryckligen: rita inte remsa från visningsgränsen, skriv "pågår, senast kontrollerat 2026" och använd bara källvärdet i poängen. Notens titel ("Om tidsspannet") ska stå vid rubrikdatumet, inte bara längre ned.

6. **[viktigt]** År 0-fällan finns kvar i reglaget. Skalan har etiketten "år 0" (STOPS-punkten 0 = 1 f.Kr. i astronomisk räkning) medan avläsningen för samma värde säger "1 f.Kr."; etiketten "3000 f.Kr." sitter på -3000, som är 3001 f.Kr. Rubrikdatum för 121 händelser med precision decennium eller grövre och utan ~ i edtf saknar "cirka" (t.ex. Buddha 600 f.Kr. - 401 f.Kr., precision århundrade; Monte Verde med edtf-tecknet % som regexen [~?] inte känner igen), och precisionen står bara i en liten rad under.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 25-29 (fmtYear), rad 31-40 (fmtWhen), rad 275-278 (ruler: [.60, "år 0"], [.38, "3000 f.Kr."]), rad 13 (STOPS); data/genererat/handelser.json (121 händelser med precision <=8 utan ~/?; 2 med %).
   - Art: LÄST i kod + BERÄKNAT ur data.
   - Förslag: Etiketten "år 0" ska bort (skriv "1 f.Kr. / 1 e.Kr." eller bara årtal i en enda funktion), "cirka" ska följa av precision och edtf (~ ? % och intervall), inte av ett eget regex. Provkör årsformatet på alla 4 366 händelser.

7. **[viktigt]** Konceptet visar text som den själv säger inte visas. "Uppgifter utan källa visas inte" och "Ingen källa i datan. Uppgiften visas inte" skrivs ut på bana-introt för 35 av 36 banor (15 kategorier och 20 av 21 teman saknar sources), men introtexten visas ändå. Texten på kategoriintrot ("Alla N händelser ... hela jorden och hela tiden") antyder en täckning datan inte har (datat är ett urval). Det är fas 1-fyndet F-05 (20 av 22 teman utan källa) som konceptet inte löser.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 253-256 (srcChips), rad 257-267 (renderIntro skriver t.intro.sv oavsett), rad 66 (kategoriintro, sources: []); data/teman.json (bara teknik och manniskoarter har sources); koncept.md rad 75.
   - Art: LÄST i kod och data.
   - Förslag: Antingen källa per tema/bana (kräver öppnad källa, inte minnet) eller att introtexten tas bort tills den har källa. Kategoriintro ska säga "urval ur Historia-globens data" och länka täckningsrapporten.

8. **[viktigt]** "Stöder uppgiften om X, datum" i källdialogen påstår mer än datan vet: datamodellen anger inte vilken källa som stöder vilket påstående. Dessutom säger konceptet "två källor väger lättare än det låter" när båda är Wikipedia och Wikidata (695 av 1 034 two-sources-händelser, 67 %), men projektets egen definition (CLAUDE.md, docs/kallor.md) nämner uttryckligen Wikidata som exempel på en andra, oberoende källa. Och källan "wikidata" som visas för 1 227 händelser har adressen https://www.wikidata.org/ (startsidan), inte händelsens post, trots att 1 147 av dem har Q-id i fältet wikidata.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 349-350, rad 418; data/sources.json id wikidata (url https://www.wikidata.org/); data/genererat/handelser-*.json (sources innehåller "wikidata" på 1 227 händelser, wikidata-fält på 1 147); CLAUDE.md källpolicy punkt 2; docs/kallor.md rad 19.
   - Art: BERÄKNAT ur data.
   - Förslag: Byt "Stöder uppgiften om" mot "Källa för den här händelsen". Beslut av DasKrokodil: behåll definitionen (då ska varningen bort) eller skärp den (då ändras `review` i datan). Länka Wikidata-posten via Q-id.

9. **[viktigt]** Dimman som metafor för okunnighet. Slutskärmen visar var dimman "lättat" och var rött moln ligger kvar. Kort dras slumpmässigt ur datan, som är Europa-tung (34 % Europa av alla, men 71 % av Barn och familjeliv och 97 % av Förintelsen) och urvalet skiljer sig starkt per bana (Barn 100 % efter 1500, Sport 80 %, Människans ursprung 77 % före vår tideräkning). Den glob som blir "upplyst" speglar alltså datan, inte spelarens kunskap om världen, och kan läsas som att Afrika och Amerika är okänt.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 112-130 (resetFog, liftFog), rad 370-383; BERÄKNAT ur data/genererat/handelser.json med grov världsdelsruta (Europa lon -25..45, lat 35..72).
   - Art: BERÄKNAT; metaforens läsning är mitt omdöme (GISSAT).
   - Förslag: Ersätt "okunnighet" med "var du har spelat" eller visa täckningen av datan; geograf granskar världsdels- och periodbalans per bana innan banor släpps.

10. **[önskvärt]** Fun fact-rubriken delas vid ". " och klipper mitt i meningen i 10 av 106 fun facts (alla med "f.Kr. " i texten), t.ex. rubrik "Konfucius dör omkring 479 f.Kr." och brödtext "i Kina. Ungefär ett decennium senare föds Sokrates i Aten." Fun factens egna `sources` (4 st) används inte; bara händelsernas källor.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js rad 433; data/funfacts.json (konfucius-sokrates, indus-caral-pyramiden, stonehenge-saqqaq, gronland-mohenjo-daro m.fl.).
   - Art: LÄST i kod + BERÄKNAT.
   - Förslag: Visa texten hel. Visa fun factens egna sources när de finns.

11. **[önskvärt]** Bara svenska och gränssnittstexter i JS. Reglerna "ny text översätts samtidigt" och "data skild från kod" bryts i prototypen; spelreglerna (poäng, "Vet knappt", "Övermod") och spärrtexten måste översättas utan att ändra fakta, och elever upp till 13 år ska ha du-form. Ingen speltestad balans och ingen historiker har granskat marginalerna (konceptet säger det själv).
   - Bevis: (arbetsmapp fas 3, ej incheckad) p4-allt-ar-spel/spel.js hela filen; koncept.md rad 114 och 129-131.
   - Art: LÄST.
   - Förslag: Översättning enligt docs/referens/sprak.md i samma PR som bygget; ny UI-text i data/ui/.

### Krav före bygge

- Innehållsspärren flyttas till händelsenivå (lista med id:n som en historiker bestämt, byggd ur öppnade källor) och gäller alla vägar in; appens förvarning (#4183) återanvänds. Beslut av DasKrokodil om krig, epidemier, slaveri och massaker alls ska ha poäng.
- Osäkerhet i spelet räknas bara ur edtf och precision (inklusive %, intervall och öppen start/slut). Notens kind "disagreement" och "date" får inte styra poäng. Längd (krig, dynasti, liv) räknas aldrig som osäkerhet. Vill man ha notens innehåll maskinläsbart krävs ett nytt fält (DasKrokodils ok) och en historikerpass över 959 + 500 noter.
- Poängregler (tolerans, tre bredder, tak 20, -50, "träff") granskas av historiker före bygge, och speltestas. Ingen "övermod"-text och inget rött moln när händelsen har källoenighet. UI får inte påstå att poängen mäter kalibrering förrän det är testat.
- Samtidighet: avståndskrav eller ärlig rubrik, spannet synligt, personer märkta, ingen alfabetisk eller "två källor först"-sortering; regeln godkänns av historiker och geograf på ett stickprov om minst 100 värdhändelser.
- Datumvisning: en enda formatfunktion, "år 0" bort, "cirka" ur precision och edtf, öppen start och pågår hanterade, provkörd på alla 4 366 händelser. Fynd 5 och 6 ovan rättade.
- Banor och urval: en historikergranskad lista över banorna (nuvarande 36) med källa per bana eller ingen introtext, regional och period-balans redovisad per bana (geograf), och att de 8-9 täckande temana (konceptets egen öppna fråga) görs ur öppnade källor, inte ur minnet. Introtext som saknar källa visas inte.
- Källvisning: Wikidata-länk via Q-id, rubriken "Stöder uppgiften om" ändrad, och ett beslut om Wikipedia + Wikidata som "två källor" (nu strider varningen mot projektets definition). Fun factens egna sources används.
- Fog-metaforen granskas av geograf och historiker (inte "okunnighet" per världsdel).
- Översättning till en, de, es och fr samt du-form för elever i samma PR; inga fakta ändras av översättningen.

## p5-berattaren (Berättaren, tidskrift)

**Betyg källpolicyns hållbarhet: 4 av 5.**

**Håller källkravet?** Ja, med förbehåll. Konceptet visar bara text ur data/ och skriver inga egna påståenden; källorna står under varje kort med titel, länk, licens och kontrolldatum (0 tryck, 30 av 30 i Mat och grödor enligt konceptet, sammanhanget stämmer med min läsning av koden), notens "Källorna skiljer sig" visas öppet på kortet, draft utesluts, saknad temakälla säger sig själv och osäkerhet visas ("cirka" ur precision). Det som kräver historiker före bygge är konceptets egna urvalsregler: samtidighetsregeln (76 % major, 45 % långa spann), kategorinumren via major (Europa 48 % mot 34 %, tunna kategorier), visningsgränser som staplar och på omslagets eget exempel, en svagare innehållsvarning än appens och att Förintelsen och andra känsliga händelser nås utan varning. Betyg 4.

### Risker och fynd

1. **[viktigt]** Samtidighetsraden ("Samtidigt på andra håll") och uppslagets spår bygger på en egen regel som ingen historiker har prövat. Av träffarna är 76 % märkta major (major är 11 % av alla händelser), 45 % har ett spann över 500 år (median 300 år; Hastings får Djenné-Djenno -249 till 1400, Dorsetkulturen -499 till 1500, Mapungubwe 1000-1300; Cheops får Hällristningarna i Alta -4199 till -499). För djup tid ligger 16 % av träffarna (28 av 179, 60 värdhändelser före 10 000 f.Kr.) inte alls samtidigt (gap > 0), men raden i läsvyn heter ändå "Samtidigt på andra håll" och visar bara årtal, inget gap. Fönstret växer upp till 3 miljoner år. Avståndsregeln (minst 1 500 km, 1 000 km mellan träffarna) är bra mot P4:s problem men är utan stöd i någon källa.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 66-91 (simul), rad 92-97 (relText, används bara i uppslaget), rad 267-268 (hint utan gap), rad 311-312 (staplar från start/end); koncept.md "Risker" första punkten.
   - Art: BERÄKNAT med port av simul() på stickprov (400 händelser, 1 200 träffar) och på alla temahändelser (22 teman, första 40 per tema); Hastings och Cheops körda exakt. Ej körd i webbläsare.
   - Förslag: Rubrik som ärligt säger vad raden är ("Pågick samtidigt" med spannet, "Närmast i tid" med gap), tak på spann eller märkning av långlivade kulturer, major-förtur utbytt mot regel som historiker och geograf godkänt, test på 100 slumpade värdhändelser före bygge.

2. **[viktigt]** Visningsgränser blir tidsspann, och det sker på konceptets egen omslagsexempel. Fun facten "mammut-pyramid" (omslagets teaser) ritar mammutstapeln från -2999 (visningsgräns enligt datans egen not) mot pyramiden vid -2599. Samma sak för neandertalare och denisovaner (-99999 = tidslinjens början): kortets rubrikdatum blir "cirka 100 000-37 000 f.Kr.". Prototypen medger det själv ("Läs noten på kortet") men noten står under, datumet överst. Pågående händelser visas som avslutade ("2022-2026" för Rysslands invasion av Ukraina, edtf 2022-02-24/..).
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 47-55 (span), rad 311-312 (staplar), rad 312 (fotnoten), rad 13 (FEATURED_FUNFACT); data/genererat/handelser-fkr.json note för mammutar-wrangel; data/funfacts.json mammut-pyramid (har eget show-fönster -2650..-2450).
   - Art: LÄST i kod och data.
   - Förslag: Använd edtf för öppen start/slut, rita bara stapel från källvärdet, skriv "pågår", och välj ett annat omslagsexempel tills mammutens stapel rättats (eller visa bara slutåret).

3. **[viktigt]** Urvalet "15 kategorier" bygger på major, som är en intern markering med annan funktion (pausar i fokusläget, mässingspunkt) och är Europa-tung: 48 % av de 501 major-händelserna ligger i Europa mot 34 % av alla (civilisationer 56 %, vetenskap 60 %). Några kategorier blir nästan tomma: vetenskap 10 av 333, ekonomi 10 av 304, upptäckter 5 av 131, natur 1, klimat 1, rymden 1; barn och sport får 0 och göms (Hälsa 6 av 150). Konceptet säger öppet "urval" och att major är en reservlösning, men en användare som väljer "Vetenskap och uppfinningar" får tio händelser och tror att det är kategorin. Den befintliga balansgranskningen (docs/granskningar/2026-12-21-faktabalans/major-per-varldsdel.md) visar samma skevhet (Europa 18 % major, Asien 14 %, Afrika 12 %, Amerika 10 %, Oceanien 10 %) och att major är en historikers avvägning för krig, platser och teman, inte en täckande indelning.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 245-249 (kat-urval), rad 360-366 (viktNummer, tar bort kategorier utan major); data/genererat/handelser.json (major 501 av 4 366); docs/granskningar/2026-12-21-faktabalans/major-per-varldsdel.md; docs/datamodell.md rad 97 (definition av major).
   - Art: BERÄKNAT ur data med grov världsdelsruta (Europa lon -25..45, lat 35..72), samt läst i granskningsdokumentet.
   - Förslag: Erbjud inte "urval ur kategorier" som nummer. Konceptets egen väg (8-15 täckande teman) kräver historikerurval ur öppnade källor (Cliopatria, Wikidata, tools/tackning.py), inte major.

4. **[viktigt]** Innehållsvarningen är svagare än appens. Konceptet visar en ruta ovanför temat Förintelsen, men appens regel (#4183) är att fråga först ("Fortsätt"/"Tillbaka", passar från cirka 13 år) i alla vägar in. Samma händelser når läsaren utan varning via kategorinumret "Krig och konflikter" (major: Babyn Jar, Birkenau, De danska judarna räddas), via sök och via uppslag ("Se spåren"). "Nästa nummer" väljs i fil-ordning: Litteratur leder rakt till Förintelsen och Förintelsen leder till Personer.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 259 (varning som not), rad 245-249 (kat-nummer utan contentWarning), rad 274-275 (nästa nummer = nästa i teman.json), rad 351 (sök utan varning); js/controllers/focus.js rad 57-66 (appens förvarning); data/ui/sv.json warning.forintelsen.
   - Art: LÄST i kod och data.
   - Förslag: Samma gate som appen före varje nummer och uppslag som tillhör en historikerlista över känsliga händelser; "Nästa nummer" väljs för hand, inte ur filordning, och aldrig in i eller ut ur Förintelsen utan paus.

5. **[viktigt]** Teman har ingen källa i 20 av 22 fall (F-05) och konceptet lyfter bara fram texten med en rad som säger det. Inledningarna redigeras dessutom i prototypen: introText() tar bort meningar som nämner "lagret", "Punkterna" eller "markören" (3 meningar i Mat och Transport) och omslagets ingress klipps vid första ". " vilket kapar meningen vid "f.Kr." i Himlen och Transport och kommunikation. Det är en redigering av text som kontrollerats mot källa utan ny kontroll, och fyra språk saknas.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 204 (första meningen), rad 224 (introText), rad 260 (raden om saknad källpost); data/teman.json (sources saknas utom teknik och manniskoarter).
   - Art: LÄST i kod + BERÄKNAT ur data (inga borttagna meningar innehöll förbehåll i de 22 temana).
   - Förslag: Skriv om inledningarna i data (sv först, sedan de fyra andra språken), med källa per inledning eller bara sådant som finns på händelserna. Inga regex-redigeringar i klienten.

6. **[viktigt]** Etiketten "Två källor" visas utan förklaring, och för 695 av 1 034 sådana händelser (67 %) är båda källorna Wikipedia och Wikidata. Wikidata-länken pekar på startsidan (https://www.wikidata.org/) för alla 1 227 händelser som anger den, inte på händelsens post (1 147 har Q-id i fältet wikidata). Projektets definition tillåter Wikidata som andra källa, så detta är ett beslut, inte ett fel, men fas 2 flaggade det (fynd 25).
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 153-157 (srcList: lab "Två källor"); data/sources.json id wikidata; data/genererat/handelser-*.json.
   - Art: BERÄKNAT ur data.
   - Förslag: Länka Wikidata-posten via Q-id; beslut av DasKrokodil om hur "Två källor" ska förklaras eller skärpas.

7. **[önskvärt]** Kapitelindelningen i Mat och grödor är id-regex i JS (potatis, ris, majs, vin, kakao, te, kaffe); för övriga teman gäller åttondelar efter år (före vår tideräkning, 1-999, 1000-1499 och så vidare). Indelningen i Mat stämmer för alla 30 händelser (kontrollerat mot titlar) men är en redaktionell etikett, inte en källuppgift, och 1800-talet och framåt får fyra av sju epoker.
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 225-240.
   - Art: LÄST och kontrollerat mot data för Mat.
   - Förslag: Kapitel som fält i teman.json, granskat av historiker, med kapitelnamn som inte påstår mer än händelserna.

8. **[önskvärt]** Bildbildtexter: 724 av 1 609 bilder har CC BY- eller CC BY-SA-licens. Prototypen visar bara bildtexten (som i de två stickprov jag öppnade nämner fotograf och licens) och lämnar alt tomt; ingen kontroll gjord av alla 724. 33 bilder är AI-illustrationer; deras bildtext säger "Illustration ... inte en historisk bild" i den jag läste (mammutar-wrangel).
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 162-165 (imgBlock); data/genererat/handelser-*.json image.
   - Art: Stickprov (2 CC BY-bilder, 1 illustration) läst; resten ej provat.
   - Förslag: Visa credit och license som fält vid varje bild, kontrollera alla CC BY-bilder maskinellt, alt-text från bildtexten.

9. **[önskvärt]** Bara svenska i prototypen (T() läser sv eller en). Hastings kräver att man vet vad man söker, och Esc i läsvyn gör ingenting (konceptet säger det själv).
   - Bevis: (arbetsmapp fas 3, ej incheckad) p5-berattaren/app.js rad 56 (T), rad 395-397; koncept.md "Risker".
   - Art: LÄST.
   - Förslag: Översättning till en, de, es och fr i samma PR.

### Krav före bygge

- Samtidighetsregeln (simul) godkänns av historiker och geograf på ett stickprov om minst 100 värdhändelser, med ärliga rubriker ("Pågick samtidigt", "Närmast i tid") och synligt gap och spann.
- Öppen start och pågår hanteras via edtf; inga staplar eller rubrikdatum från visningsgränser (mammutar-wrangel, neandertalare, denisovaner, en-sjo-i-gobioknen, prostatastenar, praumalning). Omslagsexemplet ändras eller rättas.
- Kategorinummer bygger inte på major. Täckande teman (8-15) görs ur öppnade källor med historiker, eller så erbjuds bara de 21 befintliga temana plus sök.
- Innehållsvarning som i appen (#4183) före varje nummer och uppslag med känsligt innehåll, även via sök och kategori; "Nästa nummer" väljs manuellt.
- Inledningar skrivs om i data med källa eller bara det som står på händelserna (sv, en, de, es, fr); ingen klientredigering av text.
- Wikidata-länk via Q-id; beslut om "Två källor"-etikettens förklaring.
- Kapitel som fält i data, granskade.
- Alla bilder visar credit och licens; kontroll av alla 724 CC BY-bilder; alt-text.
- Årsformatet provkört på alla 4 366 händelser (konceptet provade bara de visade).

