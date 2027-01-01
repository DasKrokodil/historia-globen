# Ordlista och stilregler för översättning

Skapad 2026-11-07 (#808), utökad med engelska och tyska 2026-11-09 (#896). Regeln i [CLAUDE.md](../CLAUDE.md#språk-översätt-samtidigt-beslut-2026-11-06) gäller som förut: en översättning ändrar aldrig fakta (årtal, siffror, namn, platser, påståenden), och svenskan gäller om språken skiljer sig. Reglerna nedan bygger på former som redan används i gränssnittet och innehållet.

Beslutet om tilltal står i [docs/beslut/2026-11-07-artigt-tilltal.md](beslut/2026-11-07-artigt-tilltal.md).

## 1. Tilltal (beslut Rikard 2026-11-07, preciserat 2026-11-08)

**Undantag sedan 2026-11-08:** texter för elever upp till 13 år (Samtidighetsjakten, lektion 2 åk 4–6, uppdragstexterna och källkritikturen "Hur vet vi det här?" för cirka 12–13 år, [beslut 938](beslut/2026-11-08-tur-kallkritik-938.md) punkt 2) har du-form i alla språk (`du`, `tú`, `tu`). Texter för äldre elever (lektion 1 åk 7–9) och för vuxna läsare har artigt tilltal enligt tabellen. Se [beslutet](beslut/2026-11-08-tilltal-efter-alder.md).

Artigt tilltal i alla språk, så att tyska, spanska och franska är lika:

| Språk | Tilltal | Exempel |
|---|---|---|
| Engelska | ingen särskild artighetsform | "Did you know?", "Drag the globe" |
| Tyska | `Sie` (stor bokstav) | "Wussten Sie?", "Ziehen Sie …" |
| Spanska | `usted` (verben i tredje person singular, `su`/`sus` för "din") | "¿Sabía que…?", "Arrastre el globo", "Pulse «Reproducir»" |
| Franska | `vous` | "Le saviez-vous ?", "Glissez vers le haut" |

- Gäller gränssnittet och alla texter som riktar sig till läsaren (turer, frågor, quiz, uppdrag, lärarfält, hjälptexter).
- Pluralformen (`ustedes`) behövs bara när texten riktar sig till flera, till exempel en klass.
- Uppmaningar skrivs i imperativ för `usted` (spanska: `arrastre`, `elija`, `toque`, `pulse`) och `vous` (franska: `faites glisser`, `choisissez`, `cliquez`).
- Texter som inte tilltalar läsaren (händelser, fakta) skrivs opersonligt, som svenskan.

**Rättat (#839, 2026-11-13):** de sista spanska gränssnittstexterna med `tú` (bland annat `meta.title`, `help.s1`, `ff.dragHint` och `search.hint`) har `usted`. Tyskan rättades i #857, och franskan har inget informellt tilltal utanför Samtidighetsjakten. Kvar med du-form i gränssnittet är bara texter för Samtidighetsjakten (`hunt.*`, `theme.huntImpossible`), enligt undantaget ovan. I innehållet har lektion 2, uppdragen och turen `hur-vet-vi-det-har` du-form; turen fick av misstag artigt tilltal i #839 och återställdes 2026-11-13 efter expertgranskningen och DasKrokodils beslut.

## 2. Tidsangivelser

| | Engelska | Tyska | Spanska | Franska |
|---|---|---|
| f.Kr. | `BC` | `v. Chr.` | `a. C.` (med mellanrum, "2000 a. C.") | `av. J.-C.` ("2000 av. J.-C.") |
| e.Kr. | `AD` | `n. Chr.` | `d. C.` (skrivs bara när det behövs för att undvika missförstånd) | `apr. J.-C.` (samma) |
| Århundrade | `18th century` | `18. Jahrhundert` | `siglo XVIII` (romerska versaler) | `XVIIIe siècle` (romerska siffror, `e` upphöjt eller vanlig `e`; `1er` för första) |
| Årtusende | `millennium` | `Jahrtausend` | `milenio` | `millénaire` |
| Årtionde | `the 1960s` | `die 1960er Jahre` | `década de 1960` | `années 1960` |

**Fälla: svenskt "-tal".** "1700-talet" är det 18:e århundradet, "1800-talet" det 19:e. Räkna om, översätt aldrig ordagrant. "1920-talet" är `los años veinte` / `les années 1920`. Kontrolleras särskilt i release-granskningen (beslut 2026-11-07).

- År är alltid utan avgränsare: `1066`, `2999 a. C.`.
- Året 0 finns inte i källorna för oss: använd samma visning som svenskan (se `model.js`).
- Månader skrivs med liten bokstav på båda språken: `14 de julio de 1789`, `14 juillet 1789`.
- **Datum i gränssnittet (#983):** `formatDate` och datum med dagprecision i `formatEventTime` följer språkets datumformat. Tyska har punkt efter dagen (`4. Juli 1776`), spanska har `de` före månad och år. Svenska och engelska behåller dag–månad–år (`4 juli 1776`, `4 July 1776`); franska följer exemplet ovan. `Intl.DateTimeFormat` ger ordningen och skiljetecknen (engelska med `en-GB`); månadsnamnen hämtas fortfarande ur språkfilen och årtalet följer modellens tideräkning. Inga datum i innehållet ändras.

- **Årstider i stoppens datum (#1473):** `stopDate` i `model.js` skriver en årstid ur edtf (`1405-21` till `1405-24`) med nycklarna `time.season.spring|summer|autumn|winter` och `{year}`. Svenska bestämd form (`hösten 1405`), engelska `autumn 1405` (brittiskt), tyska `Herbst 1405` (`Frühjahr` för våren), spanska `otoño de 1405` (alltid med `de`) och franska `automne 1405` (utan artikel). Samma former som i resornas egna etiketter (`dateLabel`) i `data/routes/`.

## 3. Siffror och tecken

- **Tusental** (mängd, inte år): **franska** har hårt mellanrum från fyra siffror, "4 000 ans". **Spanska** har mellanrum först från fem siffror, "4000 años" men "40 000 años" (hårt mellanrum U+00A0, så att talet inte bryts över två rader, #1385), enligt RAE (Diccionario panhispánico de dudas, "números", § 2a; beslut 2026-11-12, [docs/beslut/2026-11-12-spanska-tusental.md](beslut/2026-11-12-spanska-tusental.md)). Som år alltid utan mellanrum.
- **Decimaler** med komma: `3,5 millones`, `3,5 millions`.
- **Citattecken:** spanska `«…»`, franska `« … »` med hårda mellanrum innanför tecknen.
- **Fransk typografi:** hårt mellanrum före `:`, `;`, `?`, `!` och `»`, och efter `«`. Apostrof `’` eller `'` som i gränssnittet; var konsekvent i samma fil.
- **Kontroll (#1715):** `tests/typografi-fr-es.test.mjs` stoppar vanligt mellanrum där hårt mellanrum (U+00A0) ska stå: i franskan före `: ; ? !` och `»`, efter `«` och i tal från fyra siffror, i spanskan i tal från fem siffror.
- **Spanska frågor och utrop:** inledande `¿` och `¡`.
- **Kolon i rubriker:** liten bokstav efter kolon, om inte egennamn.
- **Versaler:** i rubriker och namn följer spanska och franska den inhemska regeln, bara första ordet och egennamn med versal. Alltså `Imperio romano` och `Empire romain`, inte `Imperio Romano` som på tyska och engelska.
- **Enheter:** `km`, `m`, `kg`, `%` som i svenskan; mellanrum före enheten (`12 km`, franska med hårt mellanrum).

## 4. Namn: regler

- Mansa Musa på svenska, engelska, tyska och spanska. På franska skrivs namnet Mansa Moussa (#3411).

1. **Använd det etablerade namnet på målspråket** (RAE:s Diccionario panhispánico de dudas, Académie française, eller språkets Wikipedia-titel). Finns inget etablerat namn används originalnamnet. **Hitta aldrig på ett namn.**
2. Namn på riken och dynastier ges med språkets egen versalregel (avsnitt 3).
3. Ortnamn som saknar etablerat namn behåller originalstavningen (inte translittererat på nytt).
4. En term som redan är översatt i en annan fil översätts likadant överallt. Slå upp den här först; saknas den, lägg till den i samma pull request.
5. **Kontrollera ett namn som inte står här** mot Wikipedias artikel på målspråket (länken "språk" från den engelska artikeln) innan det används, och skriv "namn kontrollerat mot Wikipedia" i pull requesten om valet inte är självklart. Wikidata-API:et ger 429 vid många anrop: hämta färre och vänta.
6. **Tabellen i avsnitt 9 är preliminär.** Namnen är förslag som ännu inte är kontrollerade mot en öppnad källa på målspråket, och de får inte kopieras vidare som facit. Den som översätter ett rike kontrollerar namnet mot Wikipedia-artikeln på spanska eller franska (språklänken från den engelska artikeln, eller en källa som Wikipedia hänvisar till), skriver kontrollen i pull requesten och sätter datum och källa i kolumnen "Kontrollerad" i samma pull request. Stämmer inte förslaget rättas raden.

**Kontrollerade namn (#982, 2026-11-12, mot öppnade artiklar på målspråkets Wikipedia):**

| Svenska | Tyska | Franska | Anmärkning |
|---|---|---|---|
| Historiska museet (Statens historiska museum) | Staatliches historisches Museum in Stockholm | Musée historique de Stockholm | de.wikipedia "Staatliches historisches Museum (Schweden)", fr.wikipedia "Musée historique de Stockholm" |
| Norden (de nordiska länderna) | nordische Länder | – | de.wikipedia "Nordische Länder": "Nordische Länder bzw. der Norden". *Norden* betyder oftast "norr" på tyska, och *Nordeuropa* är inte samma sak (kan omfatta Baltikum och Storbritannien) |

**Eswatini och Kolkata i svensk text (#4328, 2026-12-21).** Principen är densamma som för Kongo ovan: dagens namn på platskortet och i texter om nutiden, det historiska namnet där händelsen hör till den tiden, med dagens namn i parentes.

- **Eswatini** (inte *Swaziland*) för dagens land: kungen Mswati III meddelade den 19 april 2018 att landet skulle heta Eswatini (sv.wikipedia.org/wiki/Eswatini). Utrikesdepartementet skriver *Eswatini (tidigare Swaziland)* på swedenabroad.se, och rikeskortet har sedan tidigare Eswatini. Händelser före 2018 får *Eswatini (då Swaziland)* i `place.sv`; platskortets historietext berättar namnbytet och behåller *Swaziland* för tiden före 2018. Kartans grannetiketter följer samma namn (`LAND_NAMN` i `tools/ortnamn.py`). Spanskan har kvar *Suazilandia* (RAE:s form); *Esuatini* på ett ställe är kvar att avgöra av en språkgranskare.
- **Kolkata** är stadens officiella namn sedan 2001 (sv.wikipedia.org/wiki/Kolkata: "Stadens officiella namn ändrades dock först 2001"). För händelser före 2001 står *Calcutta (i dag Kolkata)* i `place.sv`; löpande text om den tiden får skriva *Calcutta* (*Calcuttauniversitetet*, *Ramaneffekten upptäcks i Calcutta*). Skriv inte *Calcutta (Kolkata)* utan "i dag". Händelser efter 2001 skriver bara *Kolkata*.

**Landnamn i svensk text (#4327, 2026-12-21).** Två Kongo-länder: skriv **Kongo-Kinshasa** och **Kongo-Brazzaville** i `place.sv` när dagens land avses. Det är namnen på platskorten, rikeskortet och kartans etiketter, och de skiljer länderna åt. Det formella namnet *Demokratiska republiken Kongo* står kvar där själva namnbytet eller det officiella namnet berättas (till exempel platskortets historietext: Zaire 1971–1997, därefter Demokratiska republiken Kongo). Historiska namn står kvar när händelsen hör till den tiden: *Zaire*, *Belgiska Kongo*, *Kongofristaten*, *kungadömet Kongo*, med dagens namn i parentes (*i dag Kongo-Kinshasa*). Förkortningen *DR Kongo* används inte i `place.sv`. Utrikesdepartementet (swedenabroad.se) och Sida skriver *Demokratiska republiken Kongo* (UD även *DR Kongo*, *DRK*) och *Kongo Brazzaville* respektive *Republiken Kongo*; vi har valt de kortare, entydiga namnen som redan används på kartan.

## 5. Gränssnittets begrepp (finns redan i `data/ui/`, ändras inte)

| Svenska | Engelska | Spanska | Franska |
|---|---|---|---|
| Detta år (knappen i toppraden; listan den öppnar har rubriken "Samtidigt i världen": *Meanwhile in the world*, *Gleichzeitig auf der Welt*, *Al mismo tiempo en el mundo*, *Au même moment dans le monde*. Knappen hette Samtidigt till 2027-01-01, #5664) | This year (de: *Dieses Jahr*) | Este año | Cette année |
| Visste du? (kortet med fun facts, #1867; samma ord som knappen i kortet och teckenförklaringen) | Did you know? | ¿Sabía que…? (artigt) | Le saviez-vous ? |
| Sök (menyn; hette Sök och följ före 2026-12-21, #4261) / följer (läget) | Search (de: *Suchen*) / following | Buscar / siguiendo | Chercher / vous suivez |
| Fakta | Facts | Datos | Faits |
| Skicka förslag (menyn, rutans rubrik och knappen i formuläret; hette Lämna förslag till 2026-12-21, #4355; "Lämna" betyder nu bara att ett läge tar slut) | Send a suggestion (knappen: Send suggestion; de: *Vorschlag senden*) | Enviar una sugerencia (knappen: Enviar sugerencia) | Envoyer une suggestion (knappen: Envoyer la suggestion) |
| Stäng (alla × i rutor, kort och dialoger, #4355; inget "Stäng X": rutan har sitt eget namn) | Close (de: *Schließen*) | Cerrar | Fermer |
| Nästa kort / Hoppa till {år} (Visste du?-kortet, #4355; Nästa ensamt är turens och Kom igångs steg) | Next card / Jump to {year} (de: *Nächste Karte* / *Zu {year} springen*) | Siguiente tarjeta / Ir a {year} | Carte suivante / Aller à {year} |
| av (märket på Händelser-knappen när lagret är av, `panel.badgeOff` i `data/vyer.json`, #4345; kort, så att toppraden ryms i 1280 px) | off (de: *aus*) | no (inte *off*; *desactivado* och *apagado* bröt toppraden i 1280 px) | non (inte *off*; *désactivé*, *arrêt* och *éteint* bröt toppraden i 360-400 px) |
| Spola tiden (växeln i fokusraden i ett tema, #3650; Spela hoppar annars mellan händelserna) | Fast-forward time | Avanzar el tiempo | Avance rapide du temps |
| Om ämnet (knappen i fokusraden när ett ämne följs, #3648; som Om platsen; hette Om temat till 2026-12-29, #5350) | About the subject (de: *Über den Bereich*) | Sobre el ámbito | À propos du domaine |
| Läs mer | Read more | Leer más | Lire la suite |
| Visa / Dölj | Show / Hide | Mostrar / Ocultar | Afficher / Masquer |
| Ordna | Sort | Ordenar | Trier |
| Rensa allt | Clear all | Borrar todo | Tout effacer |
| Bildkort | Picture card | Tarjeta de imagen | Carte illustrée |
| Grafisk symbol | Graphic symbol | Símbolo gráfico | Symbole graphique |
| Visste du att …? | Did you know? | ¿Sabía que…? (artigt) | Le saviez-vous ? |
| Översikt (förval) | Overview | Resumen | Aperçu |
| Framsteg (vy och tagg, #555; förklaringsraden #1379 skriver samma ord, de: *Fortschritt*) | Progress | Progreso | Progrès |
| Upptäcktsresor (lagret; inte kategorin) | Voyages of discovery | Viajes de descubrimiento | Grandes découvertes |
| Gammal karta (kartstilen som hette Upptäcktsresor, #4261) | Old map (de: *Alte Karte*) | Mapa antiguo | Carte ancienne |
| Förval (de åtta knapparna överst i Lager, #3468; inte *Vy*; raden ovanför dem är *Välj vad kartan ska visa*, #4356) | Presets (de: *Voreinstellungen*) | Preajustes | Préréglages |
| Linjer (lagret `routes`: resor, handelsvägar, kablar, järnvägar, #3468; samma ord som fliken Linjer i sökningen) | Lines | Líneas | Lignes |
| Linjer och resor (förvalet `resor`, #3468) | Lines and journeys | Líneas y viajes | Lignes et voyages |
| Vy (gruppen Glob / Platt karta, bara den; #3468) | View (de: *Ansicht*) | Vista | Vue |
| Jämför två tider (knappen i Meny, #4261; läget och jämförelsen heter Jämför, #3485) | Compare two points in time (de: *Zwei Zeitpunkte vergleichen*) | Comparar dos momentos | Comparer deux moments |
| Större text (valet i Inställningar och i Meny, samma ord på båda ställena, #5098) | Larger text | Größere Schrift | Texto más grande | Texte plus grand | |
| Just nu (raden med det du valt; inte *Samtidigt*) | Right now (de: *Gerade jetzt*) | Ahora mismo | En ce moment |
| Dagens citat (#3485-raden; ett nytt citat varje dag) | Quote of the day (de: *Zitat des Tages*) | Cita del día | Citation du jour |
| Dagens fråga (#2666, en fråga per kalenderdag utan poäng) | Question of the day (de: *Frage des Tages*) | Pregunta del día | Question du jour |
| Börja om från början (knappen, 2026-12-20, #4182; hette Återställ vyn; *vyn* är här allt du ställt in, inte Vy-gruppen) | Start over from the beginning (de: *Von vorn beginnen*) | Empezar de nuevo desde el principio | Recommencer depuis le début |
| Tonade markörer (markörer som hände en tid före eller efter året) | Faded markers (de: *Blasse Markierungen*) | Marcadores atenuados | Marqueurs estompés |
| Reglage (jämförelsens reglage mellan de två tiderna, #3617; tidsreglaget är ett annat reglage) | slider (de: *Regler*) | control deslizante | curseur |
| Förval (i Just nu-raden: *Valt förval i Lager*, #3617) | Preset | Preajuste | Préréglage |
| UR (Sverige), SVT (Sverige) (kanalen med landsangivelse, #3617) | UR (Sweden), SVT (Sweden) (de: *Schweden*) | UR (Suecia), SVT (Suecia) | UR (Suède), SVT (Suède) |
| Föregående stopp / Nästa stopp (resa, #1380) | Previous stop / Next stop (de: *Vorherige Station* / *Nächste Station*) | Parada anterior / Parada siguiente | Étape précédente / Étape suivante |
| Historia-globen (produktnamnet) | Historia-globen | Historia-globen | Historia-globen |

**Rikenas kartkort (#2574):** använd *kartdata* för årsspannet i Cliopatrias gränsdata (*map data*, *Kartendaten*, *datos cartográficos*, *données cartographiques*). Hjälptexten använder artigt tilltal: *Tryck på en stat eller ett område för att läsa mer* / *Select a state or an area to learn more* / *Tippen Sie auf einen Staat oder ein Gebiet, um mehr zu erfahren* / *Pulse un Estado o un área para obtener más información* / *Sélectionnez un État ou une aire pour en savoir plus* (ändrat 2026-12-07, #2988; knappen i Lager: *Vilket område?* / *Which state or area?* / *Welches Gebiet?* / *¿Qué área?* / *Quelle aire ?*, listan *Fler stater och områden* / *More states and areas* / *Weitere Staaten und Gebiete* / *Más Estados y áreas* / *Autres États et aires*). Noten om tomma ytor i samma lista (#4318, `legend.noBorders`): *tomma ytor* / *empty areas* / *leere Flächen* / *zonas vacías* / *zones vides*, *stater eller samhällen* / *states or societies* / *Staaten oder Gesellschaften* / *Estados ni sociedades* / *États ni sociétés*, *kolonialtiden* / *the colonial era* / *Kolonialzeit* / *época colonial* / *époque coloniale*.

**Ordval enligt #1140 (beslut 2026-11-11, [2026-11-11-ordval-1140](beslut/2026-11-11-ordval-1140.md)).** Tyska kolumnen står här eftersom tabellen saknar den: menyn *Suchen und folgen*, läget *folgen* (etikett *Sie folgen*), *Überblick* (vy), *Entdeckungsreisen* (vy och lager), *Wussten Sie?* (kortet och teckenförklaringen). Reglerna:

- **"Fokus" finns inte i gränssnittet.** Menyn heter Sök och följ, läget heter "följer" (verbet från knappen), och texterna säger "när du följer en händelse". Engelska "Focus"/"focus mode", tyska "Fokus"/"Fokusmodus", spanska "Enfoque"/"modo Enfoque" och franska "Focus"/"mode Focus" används inte längre. Filnamn, funktionsnamn, `f=` i adressen och data-attribut får behålla `focus`.
- **Ett namn för upptäcktsvyn:** Upptäcktsresor (se tabellen). Kategorin `upptackter` (avsnitt 6: "Upptäcktsresor", *Viajes de exploración*, *Voyages d'exploration*) är en kategori och ändras inte. "Upptäcktsvyn", "discovery view", "Entdeckungsansicht", "vista de exploración" och "vue d'exploration" används inte.
- **Reglage (tidsreglagen, #1958, #1959):** *reglage* = *slider* (en) / *Regler* (de; tidsreglage: *Zeitleisten-Regler*) / *control* (es; *controles de la línea de tiempo*) / *curseur* (fr; *curseurs de la frise*), som språkfilerna redan använder (`help.s5t`, `time.switchLabel`). De två reglagens synliga namn är desamma överallt (växlarens knappar, skalraden, statusraden): *Före 3000 f.Kr.* / *Before 3000 BC* / *Vor 3000 v. Chr.* / *Antes de 3000 a. C.* / *Avant 3000 av. J.-C.* och *3000 f.Kr.–i dag* / *3000 BC to today* / *3000 v. Chr. bis heute* / *De 3000 a. C. a hoy* / *De 3000 av. J.-C. à aujourd’hui*. Årtalet skrivs med vanligt mellanrum före *av.* som i resten av gränssnittet.
- **Teckenförklaringens tecken för fun facts** har samma ord som kortet: *Visste du?*, *Did you know?*, *Wussten Sie?*, *¿Sabía que…?*, *Le saviez-vous ?* (inte "samband", *connection*, *Zusammenhang*, *conexión*, *lien*: det som visas är samtidighet, inte orsak och verkan).
- **Kortets namn, Visste du?-kortet (beslut 2026-11-16, #1867):** kortet med fun facts heter *Visste du?* på svenska, *Did you know?* på engelska, *Wussten Sie?* på tyska, *¿Sabía que…?* på spanska och *Le saviez-vous ?* på franska (hårt mellanrum före ?), och knappen i verktygsfältet heter *Detta år* (*This year*, *Dieses Jahr*, *Este año*, *Cette année*; till 2027-01-01 *Samtidigt*). I löpande text sätts namnet inom citattecken efter språkets regel, med kortordet före: sv *Visste du?-kortet*, en *the “Did you know?” card*, de *die Karte „Wussten Sie?“*, es *la tarjeta «¿Sabía que…?»*, fr *la carte « Le saviez-vous ? »* (hårda mellanrum innanför « »). Siffran efter namnet ("Visste du? 4") är antalet kort och ska inte förväxlas med siffran på knappen Detta år.
- **Produktnamnet "Historia-globen" översätts aldrig**, inte heller på affischen eller i källhänvisningar (`poster.title`, `citation.*`): en källhänvisning ska vara lik det som står på sidan.

**Tyska, fun facts (#3411):** *Wissenswertes* som kort etikett, *wissenswerte Gegenüberstellung* i löpande text när själva jämförelsen avses. Kortets namn är fortfarande *Wussten Sie?*. Engelska *Fun Fact* används inte i den tyska gränssnittstexten.

## 6. Kategorier (`CATEGORIES`, ur `data/ui/`; ändras inte)

| Id | Svenska | Spanska | Franska |
|---|---|---|---|
| natur | Natur och djur | Naturaleza y animales | Nature et animaux |
| manniskan | Människans ursprung | Orígenes del ser humano | Origines de l'humanité |
| civilisationer | Civilisationer och riken | Civilizaciones e imperios | Civilisations et empires |
| religion | Religion | Religión | Religion |
| vetenskap | Vetenskap och uppfinningar | Ciencia e inventos | Sciences et inventions |
| upptackter | Upptäcktsresor | Viajes de exploración | Voyages d'exploration |
| krig | Krig och konflikter | Guerras y conflictos | Guerres et conflits |
| kultur | Kultur och arkitektur | Cultura y arquitectura | Culture et architecture |
| sport | Sport | Deporte | Sport |
| ekonomi | Ekonomi och handel | Economía y comercio | Économie et commerce |
| halsa | Hälsa och epidemier | Salud y epidemias | Santé et épidémies |
| klimat | Klimat | Clima | Climat |
| katastrofer | Katastrofer | Catástrofes | Catastrophes |
| rymden | Rymden | Espacio | Espace |

## 7. Epoker och begrepp

| Svenska | Spanska | Franska |
|---|---|---|
| stenåldern | Edad de Piedra (Paleolítico, Neolítico) | âge de la pierre (Paléolithique, Néolithique) |
| bronsåldern | Edad del Bronce | âge du bronze |
| järnåldern | Edad del Hierro | âge du fer |
| antiken | Antigüedad | Antiquité |
| medeltiden | Edad Media | Moyen Âge |
| renässansen | Renacimiento | Renaissance |
| upplysningstiden | Ilustración | siècle des Lumières |
| industriella revolutionen | Revolución Industrial | révolution industrielle |
| kalla kriget | Guerra Fría | guerre froide |
| första världskriget | Primera Guerra Mundial | Première Guerre mondiale |
| andra världskriget | Segunda Guerra Mundial | Seconde Guerre mondiale |
| istiden | Edad de Hielo / era glacial | ère glaciaire |
| handelsväg | ruta comercial | route commerciale |
| Väg eller linje (etikett för linjetypen trade i linjerutan, #3449) | Ruta o línea | Route ou ligne |
| Sidenvägen | Ruta de la Seda | route de la soie |
| pyramiderna | las pirámides | les pyramides |
| mammutar | mamuts | mammouths |
| rike, imperium | imperio, reino | empire, royaume |
| kejsardöme | imperio | empire |
| kungadöme | reino | royaume |
| dynasti | dinastía | dynastie |
| kalifat | califato | califat |
| republik | república | république |
| union | unión | union |
| förbund, konfederation | confederación | confédération |

Bildstilarnas namn (`data/styles.json`), vyernas namn (`data/vyer.json`) och religionernas namn (`data/religions.json`) översätts i de första omgångarna (#809 och #822) och förs in här i samma pull request.

## 8. Titlar

| Svenska | Spanska | Franska |
|---|---|---|
| kejsare / kejsarinna | emperador / emperatriz | empereur / impératrice |
| kung / drottning | rey / reina | roi / reine |
| tsar | zar | tsar |
| sultan | sultán | sultan |
| kalif | califa | calife |
| farao | faraón | pharaon |
| påve | papa | pape |
| shogun | shogun | shogun |
| president / premiärminister | presidente / primer ministro | président / Premier ministre |

Titel och epitet skrivs med liten bokstav i löpande text (`el rey Luis XIV`, `le roi Louis XIV`), men `Papa` och `Pape` med versal när det står i stället för namnet. Härskarnamn: etablerat namn där det finns (`Luis XIV`, `Louis XIV`, `Carlomagno`, `Charlemagne`, `Alejandro Magno`, `Alexandre le Grand`).

## 9. Riken och stater (preliminära förslag, ännu inte kontrollerade)

| Engelska (ur `data/empires/index.json`) | Spanska | Franska | Kontrollerad |
|---|---|---|---|
| Roman Kingdom | Reino de Roma | Royaume de Rome | – |
| Roman Republic | República romana | République romaine | – |
| Roman Empire | Imperio romano | Empire romain | 2026-11-20: Wikidata Q2277 (etiketterna), es.wikipedia "Imperio romano" (#2002) |
| Western Roman Empire | Imperio romano de Occidente | Empire romain d'Occident | – |
| Eastern Roman Empire | Imperio romano de Oriente | Empire romain d'Orient | 2026-11-20: Wikidata Q12544 (alias), es.wikipedia "Imperio bizantino" (inledningen) (#2002) |
| Byzantine Empire | Imperio bizantino | Empire byzantin | 2026-11-20: Wikidata Q12544 (etiketterna), es.wikipedia "Imperio bizantino" (#2002) |
| Ottoman Empire | Imperio otomano | Empire ottoman | – |
| Mongol Empire | Imperio mongol | Empire mongol | – |
| Holy Roman Empire | Sacro Imperio Romano Germánico | Saint-Empire romain germanique | 2026-12-18: es.wikipedia [Sacro Imperio Romano Germánico](https://es.wikipedia.org/wiki/Sacro_Imperio_Romano_Germ%C3%A1nico), spanska namnet öppnat och kontrollerat (#819); franska ej kontrollerat här |
| Francia (Kingdom of the Franks) | Francia | – | 2026-12-18: es.wikipedia [Reino franco](https://es.wikipedia.org/wiki/Reino_franco), inledningen anger även Francia; samma spanska namn som i kartnoternas ordlista (#819) |
| Tang dynasty | Dinastía Tang | – | 2026-12-18: es.wikipedia [Dinastía Tang](https://es.wikipedia.org/wiki/Dinast%C3%ADa_Tang), spanska namnet öppnat och kontrollerat (#819) |
| Abbasid Caliphate | Califato abasí | Califat abbasside | – |
| Kingdom of Aksum | Reino de Aksum | Royaume d'Aksoum | – |
| Empire of Alexander the Great | Imperio de Alejandro Magno | Empire d'Alexandre le Grand | – |
| Confederate States of America | Estados Confederados de América | États confédérés d'Amérique | – |
| Kingdom of Prussia / Prussia | Reino de Prusia / Prusia | Royaume de Prusse / Prusse | – |
| Russian Federation | Federación de Rusia | Fédération de Russie | – |
| Soviet Union | Unión Soviética | Union soviétique | – |
| Kalmar Union | Unión de Kalmar | Union de Kalmar | – |
| Austria-Hungary | Austria-Hungría | Autriche-Hongrie | – |
| British Empire | Imperio británico | Empire britannique | – |
| Spanish Empire | Imperio español | Empire espagnol | – |
| Mughal Empire | Imperio mogol | Empire moghol | – |
| Inca Empire | Imperio inca | Empire inca | – |
| Aztec Empire | Imperio azteca | Empire aztèque | – |
| Mali Empire | Imperio de Malí | Empire du Mali | – |
| Han dynasty | dinastía Han | dynastie Han | – |
| Ming dynasty | dinastía Ming | dynastie Ming | – |
| Qing dynasty | dinastía Qing | dynastie Qing | – |
| Empire of China (1915–1916) | Imperio de China | Empire de Chine | se 9.2 (2026-11-20) |
| Carthage | Cartago | Carthage | – |
| Southern Song | dinastía Song meridional | Song du Sud | – (fr rättat i sprak-fr-granskningen, #2002) |
| Vakataka empire | Dinastía Vakataka | – | – (accent rättad i sprak-es-granskningen, #2002) |
| Italian Somaliland | Somalia italiana | – | – (versalregeln, avsnitt 3, #2002) |
| Oyo Empire | Imperio de Oyo (inte *Imperio oyo*) | Empire d’Oyo | es rättat i #1715 |
| Wadai Empire | Imperio de Uadai (inte *Imperio uadai*) | Royaume du Ouaddaï | es rättat i #1715 |
| Egypt under the Muhammad Ali dynasty | Egipto bajo la dinastía de Mehmet Alí | Égypte sous la dynastie de Méhémet Ali | fr 2026-11-20: fr.wikipedia "Dynastie de Méhémet Ali" (sprak-fr, #2002); inte "Alaouites", som förväxlas med Marockos och Syriens alawiter |
| Nazi Germany (Nazityskland) | Alemania nazi | Allemagne nazie | 2026-11-20: DasKrokodils beslut i #2007: det neutrala namnet, inte regimens egen beteckning *Troisième Reich*. es Wikidata Q7318 (etiketten); fr fr.wikipedia "Troisième Reich" (inledningen: "ou l'Allemagne nazie") (#2007) |
| Srivijaya (Shrivijaya) | Srivijaya | Sriwijaya | 2026-11-20: Wikidata Q234197 (etiketterna), fr.wikipedia "Sriwijaya" (#2007, oförändrat) |
| Merina Kingdom (Kungariket Madagaskar) | Reino de Imerina | Royaume merina | fr 2026-11-20: Wikidata Q1071439 (etiketten), fr.wikipedia "Royaume de Merina" (faktarutans franska namn "Royaume merina", även "Royaume de Madagascar") (#2007, oförändrat) |
| Texcoco | Tetzcuco | Tezcoco | fr 2026-11-20: Wikidata Q2047652 (etiketten), fr.wikipedia "Tezcoco" (#2007, oförändrat) |
| Rashidun Caliphate | Califato ortodoxo | Califat rachidun | fr 2026-11-20: Wikidata Q12490507 (etiketten "califat rachidun"); stavningen rachidun är etablerad, gemen som i *Califat fatimide* och *Khaganat ouïgour*. fr.wikipedia-artikeln heter "Califes bien guidés" och skriver "califat Rashidun" (rättat från "Califat Rachidun" i #2007, sprak-fr) |
| Yenisei Kyrgyz | Kanato kirguís | Khaganat kirghize du Ienisseï | fr 2026-11-20: fr.wikipedia "Khaganat kirghize du Ienisseï" (titel och inledning); Wikidata Q2047076 har etiketten "Khaganat kirghiz du Yenisei", källorna skiljer sig och artikelns namn valdes enligt avsnitt 4 regel 1 (rättat i #2007). es: Wikidata och es.wikipedia "Kanato kirguís" |
| Qara Khitai (Kara-Khitan) | Kanato de Kara-Kitai | Empire Kara-Khitan | fr 2026-11-20: fr.wikipedia "Empire Kara-Khitan" (titel och inledning); Wikidata Q862304 har etiketten "Kara-Khitans", källorna skiljer sig och artikelns namn valdes enligt avsnitt 4 regel 1 (rättat i #2007) |
| Bogd Khanate of Mongolia | Kanato de Mongolia | Khaganat de Mongolie du Bogdo | fr 2026-11-20: Wikidata Q2475921 (etiketten), fr.wikipedia "Khaganat de Mongolie du Bogdo" (#2007, oförändrat) |
| Four Oirats | Cuatro Oirates | Quatre oïrats | 2026-11-20: Wikidata Q4332415 (etiketterna), es.wikipedia "Cuatro Oirates", fr.wikipedia "Quatre oïrats" (#2007, oförändrat) |
| Rustamid dynasty (Rustamiderna) | Rostomitas | Rostémides | 2026-11-20: Wikidata Q940123 (etiketterna), es.wikipedia "Rostomitas", fr.wikipedia "Rostémides" (#2007, oförändrat). es.wikipedia nämner också varianterna *rustamitas*, *rustemíes* och *rustumíes*; *Rostomitas* behålls |
| Alodia (Kungariket Alodia) | Aloa | Alodie | es 2026-11-20: Wikidata Q449639 (etiketten), es.wikipedia "Aloa" (#2007, oförändrat) |
| Tuyuhun | Tuyuhun | Tuyuhun | es kunde inte verifieras (#2007): Wikidata Q1196201 saknar spansk etikett och es.wikipedia saknar artikel. Behålls, att verifiera |
| Kingdom of Cusco (Kungariket Cusco) | Curacazgo del Cuzco | Royaume de Cuzco | es 2026-11-20: Wikidata Q2314963 (etiketten), es.wikipedia "Curacazgo incaico" (inledningen: "curacazgo del Cuzco") (#2007, oförändrat) |
| Uyghur Khaganate | Kanato uigur | Khaganat ouïgour | es 2026-11-20: Wikidata Q831218 (etiketten), es.wikipedia "Kanato uigur" (#2007, oförändrat) |
| Era of Fragmentation (Tibet 842–1247) | Era de la Fragmentación | Ère de la fragmentation | es 2026-11-20: Wikidata Q2065143 (etiketten), es.wikipedia "Era de la Fragmentación" (#2007, oförändrat). sv och de kunde inte verifieras: Wikidata saknar sv- och de-etikett och artikel på sv.wikipedia och de.wikipedia; namnet står kvar oöversatt |
| Eastern Turkic Khaganate | Kanato túrquico oriental | Khaganat turc oriental | es 2026-11-20: Wikidata Q2607292 (etiketten), es.wikipedia "Kanato túrquico oriental" (#2007, oförändrat) |
| Western Turkic Khaganate | Kanato túrquico occidental | Khaganat turc occidental | es 2026-11-20: es.wikipedia "Kanato túrquico occidental" (titel och inledning), samma form som det östra; Wikidata Q874357 har etiketten "kanato de los turcos occidentales", källorna skiljer sig och artikelns namn valdes enligt avsnitt 4 regel 1 (rättat i #2007) |

Kolumnen "Kontrollerad" är `–` tills någon har öppnat en källa på målspråket och jämfört. Då skrivs datum och källa där (till exempel `2026-11-12, es.wikipedia`). Riken som inte står här: följ regel 1–5 i avsnitt 4. Lägg till det i tabellen i samma pull request så att nästa omgång använder samma namn.


### 9.1 Områden som inte är en stat (#1300)

Typorden för `areaKind` (`area.kind.<värde>` i `data/ui/`). De ersätter ordet "rike" i teckenförklaringen, faktarutan och kortet för ett sådant område. Granskas av `sprak-*` före release.

| `areaKind` | Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|---|
| `city-states` | stadsstäder | city-states | Stadtstaaten | ciudades-Estado | cités-États |
| `culture` | kulturområde | culture area | Kulturraum | área cultural | aire culturelle |
| kortets rubrik (`facts.kind.area`) | Område som inte var en stat | Area that was not a state | Gebiet, das kein Staat war | Zona que no era un Estado | Zone qui n’était pas un État |

### 9.1a Stat utan känd gräns (#2930)

En historisk stat som bara visas som en romb på huvudstaden (`capitalPoint` i `data/empires/index.json`). Ordet säger att staten fanns men att gränsen är okänd; det är inte samma sak som ett område som inte var en stat (9.1). *Estado* och *État* med versal, som i 9.1. Granskas av `sprak-*` före release.

| Svenska | Engelska | Tyska | Spanska | Franska | I `data/ui/` |
|---|---|---|---|---|---|
| stat utan känd gräns | state without a known border | Staat ohne bekannte Grenze | Estado sin frontera conocida | État sans frontière connue | `facts.kind.capitalPoint`, `legend.capitalPoint`, `marks.capitalPoint` |
| Ingen känd gräns (fasta raden) | No known border | Keine bekannte Grenze | Sin frontera conocida | Aucune frontière connue | `facts.capitalPoint.noBorder` |
| punkt på huvudstaden | point at the capital | Punkt auf der Hauptstadt | punto en la capital | point sur la capitale | `focus.capitalPoint` |
| enligt källorna | according to the sources | laut den Quellen (inte "nach den Quellen") | según las fuentes | selon les sources | `facts.capitalPoint.noBorder`, `facts.capitalPoint.span`, `marks.capitalPoint` |
| årtal och huvudstad | years and capital | Jahreszahlen und Hauptstadt | fechas y capital (statusraden), años y capital (Om källorna, som `sources.successors`) | dates et capitale | `review.subject.Årtal och huvudstad`, `sources.capitalPoint` |
| Staten (statusraden) | State | Staat | Estado | État | `review.subject.Staten` |

### 9.2 Kina 1915–1929 (#1507)

Namnen i rutan Om kartan för `kina` och delen `kejsardomet-kina`. Ordningen följer texten.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Kejsardömet Kina | Empire of China | Kaiserreich China | Imperio de China | Empire de Chine | 2026-11-20: en, de och es Wikidata Q175379 (etiketterna); sv sv.wikipedia "Kejsardömet Kina (1915–1916)" (titel och faktaruta; Wikidatas sv-etikett är "Kinesiska imperiet"); fr fr.wikipedia "Restauration impériale chinoise" (faktarutans franska namn; Wikidatas fr-etikett är artikelns titel) |
| Kuomintang | Kuomintang | Kuomintang | Kuomintang | Kuomintang | – (oförändrat på alla språk) |
| Beiyangregeringen | Beiyang government | Beiyang-Regierung | Gobierno de Beiyang | gouvernement de Beiyang | en 2026-11-20: en.wikipedia "Beiyang government" |
| Peking | Beijing | Peking | Pekín | Pékin | – |
| Nationalistregeringen (i Nanjing) | Nationalist Government | Nationalregierung | Gobierno Nacionalista | gouvernement nationaliste | – |

### 9.3 Inre Asien och Arabien (#1331, andra omgången)

Grupperna och delarna i `data/empires/index.json` (PR #2030). "WD" är Wikidatas etikett (SPARQL 2026-11-20), "egen" är en egen översättning byggd på de andra namnen. Termen *saudiska riket* översätts *Saudi State* / *Saudi-Staat* / *Estado saudí* / *État saoudien*, och ordningstalet skrivs med gemen mitt i en mening på spanska och franska (*el tercer Estado saudí*, *le troisième État saoudien*) men med versal först i namnet.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Det första saudiska riket | First Saudi State | Erster Saudi-Staat | Primer Estado saudí | Premier État saoudien | 2026-11-20: sv sv.wikipedia "Saudiarabiens historia" (rubriken "Det första saudiska riket (1744–1818)"); en och de WD Q146871; es och fr egen (WD "Emirato de Diriyah", "émirat de Dariya") |
| Det andra saudiska riket | Second Saudi State | Zweiter Saudi-Staat | Segundo Estado saudí | Deuxième État saoudien | 2026-11-20: sv sv.wikipedia "Saudiarabiens historia"; en, de och fr WD Q146862; es egen (WD "Emirato de Nechd") |
| Det tredje saudiska riket | Third Saudi State | Dritter Saudi-Staat | Tercer Estado saudí | Troisième État saoudien | 2026-11-20: sv sv.wikipedia "Saudiarabiens historia" ("det tredje saudiska riket"); en och fr WD Q2011891; es WD "Tercer Estado Saudita" med gemen; de egen (WD saknar etikett) |
| Jabal Shammar | Emirate of Jabal Shammar | Emirat der Dschebel Schammar | Emirato de Jabal Shammar | Émirat de Haïl | 2026-11-20: sv, en och es WD Q5362837; de de.wikipedia "Āl Raschīd" ("auch als Emirat der Dschebel Schammar bekannt"; WD:s tyska etikett "Geschichte der Schammar" är en historieartikel); fr WD och fr.wikipedia "Émirat de Haïl" (titeln) |
| Kungariket Hijaz | Kingdom of Hejaz | Königreich Hedschas | Reino del Hiyaz | Royaume du Hedjaz | 2026-11-20: WD Q956357 |
| Buchara | Khanate of Bukhara | Khanat Buchara | Kanato de Bujará | Khanat de Boukhara | 2026-11-20: WD Q577668; de de.wikipedia "Khanat Buchara" (WD "Usbeken-Khanat") |
| Emiratet Buchara | Emirate of Bukhara | Emirat Buchara | Emirato de Bujará | Émirat de Boukhara | 2026-11-20: WD Q746558; sv med khanatets stavning (WD "emiratet Bukhara") |
| Khanatet Khiva | Khanate of Khiva | Khanat Chiwa | Kanato de Jiva | Khanat de Khiva | 2026-11-20: WD Q491106; es es.wikipedia "Kanato de Jiva" (WD "Kanato de Jarazm") |
| Khanatet Kokand | Khanate of Kokand | Khanat Kokand | Kanato de Kokand | Khanat de Kokand | 2026-11-20: WD Q696241 |
| Kalmuckkhanatet | Kalmyk Khanate | Kalmückisches Khanat | Kanato calmuco | Khanat kalmouk | 2026-11-20: WD Q4210248 |
| Kazankhanatet | Khanate of Kazan | Khanat Kasan | Kanato de Kazán | Khanat de Kazan | 2026-11-20: WD Q186537; en en.wikipedia "Khanate of Kazan" (WD "Khanate of Qazan") |
| Astrachankhanatet | Astrakhan Khanate | Khanat Astrachan | Kanato de Astracán | Khanat d’Astrakhan | 2026-11-20: WD Q210163 |
| Nogajhorden | Nogai Horde | Nogaier-Horde | Horda de Nogái | Horde Nogaï | 2026-11-20: WD Q631210; fr också fr.wikipedia "Horde Nogaï" (titeln) |
| Lilla nogajhorden | Lesser Nogai Horde | Kleine Nogaier-Horde | Pequeña Horda de Nogái | Petite Horde nogaï | 2026-12-02: namn granskade av sprak-xx; Cliopatrias Small Horde, inget eget Wikidata-id (Cliopatria pekar på Nogajhordens Q631210) |
| Lundariket | Lunda Empire | Lunda-Reich | Imperio lunda | Empire lunda | 2026-12-02: Cliopatria/WD Q1796223; namn granskade av sprak-xx, inte jämförda med de-, es- och fr-Wikipedia |
| Karamanlidynastin i Tripoli | Karamanli dynasty | Karamanli-Dynastie | Dinastía Karamanli | Dynastie Karamanli | 2026-12-02: Cliopatria/WD Q1929987; es kan också stavas caramanlí (inte kontrollerat) |
| Regentskapet Alger | Regency of Algiers | Regentschaft Algier | Regencia de Argel | Régence d’Alger | 2026-12-02: Cliopatria/WD Q3045696 |
| Bamanariket (Ségou) | Ségou Empire | Bamana-Reich (Ségou) | Imperio bambara (Ségou) | Empire bambara (Ségou) | 2026-12-02: Cliopatria/WD Q762084; de också Bambara-Reich, fr också Empire bambara de Ségou (inte kontrollerat) |
| Massinariket (Hamdullahi) | Massina Empire | Massina-Reich (Hamdullahi) | Imperio de Masina (Hamdullahi) | Empire du Macina (Hamdullahi) | 2026-12-02: Cliopatria/WD Q635394; de också Macina-Reich |
| Jagellonska ätten | Jagiellonian dynasty | Jagiellonen | Dinastía Jagellón | Maison Jagellon | 2026-12-04: Cliopatrias House of Jagiellon 1450–1571 (Polen–Litauen), WD Q194355 (dynastin, unionen saknar id); etiketterna är Wikidatas, granskade av sprak-xx |
| Polsk-litauiska samväldet | Polish–Lithuanian Commonwealth | Polen-Litauen | República de las Dos Naciones | République des Deux Nations | 2026-12-04: WD Q172107; es kan också heta Mancomunidad de Polonia-Lituania (inte kontrollerat mot es.wikipedia) |
| Peru-bolivianska konfederationen | Peru–Bolivian Confederation | Peruanisch-Bolivianische Konföderation | Confederación Perú-Boliviana | Confédération péruvio-bolivienne | 2026-12-04: WD Q899706 |
| Sultanatet Johor | Johor Sultanate | Sultanat von Johor | Sultanato de Johor | Sultanat de Johor | 2026-12-04: Cliopatria/WD Q1150344; etiketter es och fr är Wikidatas |
| Sultanatet Aceh | Aceh Sultanate | Sultanat von Aceh | Sultanato de Aceh | Sultanat d’Aceh | 2026-12-04: Cliopatria/WD Q1061057; etiketterna är Wikidatas |
| Sultanatet Banten | Banten Sultanate | Sultanat von Banten | Sultanato de Banten | Sultanat de Banten | 2026-12-04: Cliopatria/WD Q734867; es och fr är Wikidatas |
| Sultanatet Malacka | Malacca Sultanate | Sultanat von Malakka | Sultanato de Malaca | Sultanat de Malacca | 2026-12-04: Cliopatria/WD Q46652; etiketterna är Wikidatas |
| Mrauk U (Arakan) | Kingdom of Mrauk U | Königreich Mrauk U (Arakan) | Reino de Mrauk U | Royaume de Mrauk U (Arakan) | 2026-12-04: Cliopatria/WD Q10791211; Wikidata har de: Arakan, fr: Royaume d’Arakan |
| Kungariket Mysore | Kingdom of Mysore | Königreich Mysore | Reino de Mysore | Royaume de Mysore | 2026-12-04: Cliopatria/WD Q266923 |
| Hotakidynastin | Hotak dynasty | Hotaki-Dynastie | Dinastía Hotaki | Dynastie Hotaki | 2026-12-04: Cliopatria/WD Q627449; fr: Wikidata Hotaki |
| Trịnh-herrarna | Trịnh lords | Trịnh-Herren | Señores Trịnh | Seigneurs Trịnh | 2026-12-04: Cliopatria/WD Q2267508; de och es är inte Wikidatas (de Wikidata: Trịnh-Fürsten, ej gängse; es saknas) |
| Nguyễn-herrarna | Nguyễn lords | Nguyễn-Herren | Señores Nguyễn | Seigneurs Nguyễn | 2026-12-04: Cliopatria/WD Q2301908; fr är Wikidatas, de och es parallella med Trịnh (Wikidata es: Señorío Nguyễn, de: Nguyễn-Fürsten) |
| Majeerteensultanatet | Majeerteen Sultanate | Sultanat der Majeerteen | Sultanato de Majeerteen | Sultanat des Majeerteen | 2026-12-02: Cliopatria/WD Q2257830 |
| Krimkhanatet | Crimean Khanate | Krim-Khanat | Kanato de Crimea | Khanat de Crimée | 2026-12-02: Cliopatria/WD Q160440; namn granskade av sprak-xx |
| Första Toungooriket | First Toungoo Empire | Erstes Toungoo-Reich | Primer Imperio Toungoo | Premier Empire Toungoo | 2026-12-02: Cliopatria; fr och de inte jämförda med fr/de-Wikipedia |
| Lan Xang | Lan Xang | Lan Xang | Lan Xang | Lan Xang | 2026-12-02: Cliopatria/WD Q853477 |
| Zanddynastin | Zand dynasty | Zand-Dynastie | Dinastía Zand | Dynastie Zand | 2026-12-02: Cliopatria |
| Afsharidernas Iran | Afsharid Iran | Afschariden | Irán afsárida | Iran afcharide | 2026-12-02: Cliopatria; de-namnet är ett antagande, kontrollera mot de.wikipedia |
| Sur-riket | Sur Empire | Sur-Reich | Imperio Sur | Empire Sur | 2026-12-02: Cliopatria/WD Q373650 |
| Bijapursultanatet | Bijapur Sultanate | Sultanat Bijapur | Sultanato de Bijapur | Sultanat de Bijapur | 2026-12-02: Cliopatria/WD Q83821 |
| Golcondasultanatet | Golconda Sultanate | Sultanat Golkonda | Sultanato de Golconda | Sultanat de Golconda | 2026-12-02: Cliopatria/WD Q1148042 |
| Kungariket Gorkha | Gorkha Kingdom | Königreich Gorkha | Reino de Gorkha | Royaume de Gorkha | 2026-12-02: Cliopatria/WD Q3332217 |
| Konbaungdynastin | Konbaung dynasty | Konbaung-Dynastie | Dinastía Konbaung | Dynastie Konbaung | 2026-12-02: Cliopatria/WD Q1062422 |
| Ahmednagarsultanatet | Ahmadnagar Sultanate | Sultanat von Ahmadnagar | Sultanato de Ahmednagar | Sultanat d’Ahmadnagar | 2026-12-04: Cliopatria/WD Q400998; granskade av sprak-xx |
| Sultanatet Bidar | Bidar Sultanate | Sultanat von Bidar | Sultanato de Bidar | Sultanat de Bidar | 2026-12-04: Cliopatria/WD Q669317; granskade av sprak-xx |
| Sultanatet Berar | Berar Sultanate | Sultanat von Berar | Sultanato de Berar | Sultanat de Berar | 2026-12-04: Cliopatria/WD Q818666; granskade av sprak-xx |
| Madurai-nayakerna | Madurai Nayak dynasty | Nayak-Dynastie von Madurai | Dinastía Nayak de Madurai | Dynastie Nayak de Madurai | 2026-12-04: Cliopatria/WD Q1530838; granskade av sprak-xx |
| Sultanatet Mataram | Mataram Sultanate | Sultanat Mataram | Sultanato de Mataram | Sultanat de Mataram | 2026-12-04: Cliopatria/WD Q402145; granskade av sprak-xx |
| Yarubidynastin | Yaruba dynasty | Yaruba-Dynastie | Dinastía Yaruba | Dynastie Ya’ariba | 2026-12-04: Cliopatria/WD Q1752110; granskade av sprak-xx |
| Sultanatet Jambi | Jambi Sultanate | Sultanat von Jambi | Sultanato de Jambi | Sultanat de Jambi | 2026-12-04: Cliopatria/WD Q1679856; granskade av sprak-xx |
| Sultanatet Maguindanao | Sultanate of Maguindanao | Sultanat von Maguindanao | Sultanato de Maguindánao | Sultanat de Maguindanao | 2026-12-04: Cliopatria/WD Q248572; granskade av sprak-xx |
| Kungariket Thonburi | Thonburi Kingdom | Königreich Thonburi | Reino de Thonburi | Royaume de Thonburi | 2026-12-04: Cliopatria/WD Q1115291; granskade av sprak-xx |
| Tidig dynastisk tid | Early Dynastic Period of Egypt | Frühdynastische Zeit Ägyptens | Período Dinástico Temprano de Egipto | Période thinite | 2026-12-04: Cliopatria/WD Q187979; granskade av sprak-xx |
| Akkadiska riket | Akkadian Empire | Akkadisches Reich | Imperio acadio | Empire d’Akkad | 2026-12-04: Cliopatria/WD Q4461035; granskade av sprak-xx |
| Nedre Egypten | Lower Egypt | Unterägypten | Bajo Egipto | Basse-Égypte | 2026-12-04: Cliopatria/WD Q463871; granskade av sprak-xx |
| Övre Egypten | Upper Egypt | Oberägypten | Alto Egipto | Haute-Égypte | 2026-12-04: Cliopatria/WD Q203751; granskade av sprak-xx |
| Sumer | Sumer | Sumer | Sumer | Sumer | 2026-12-04: Cliopatria/WD Q35355; granskade av sprak-xx |
| Induskulturen | Indus Valley Civilisation | Indus-Kultur | Civilización del valle del Indo | Civilisation de la vallée de l’Indus | 2026-12-04: Cliopatria/WD Q42534; granskade av sprak-xx |
| Hyksos | Hyksos | Hyksos | Hicsos | Hyksôs | 2026-12-04: Cliopatria/WD Q192319; granskade av sprak-xx |
| Egyptens femtonde dynasti | Fifteenth Dynasty of Egypt | 15. Dynastie Ägyptens | Dinastía XV de Egipto | XVe dynastie égyptienne | 2026-12-04: Cliopatria/WD Q728479; granskade av sprak-xx |
| Egyptens sextonde dynasti | Sixteenth Dynasty of Egypt | 16. Dynastie Ägyptens | Dinastía XVI de Egipto | XVIe dynastie égyptienne | 2026-12-04: Cliopatria/WD Q737695; granskade av sprak-xx |
| Egyptens sjuttonde dynasti | Seventeenth Dynasty of Egypt | 17. Dynastie Ägyptens | Dinastía XVII de Egipto | XVIIe dynastie égyptienne | 2026-12-04: Cliopatria/WD Q642301; granskade av sprak-xx |
| Sjölandsdynastin | First Sealand dynasty | Erste Dynastie des Meerlandes | Primera dinastía del País del Mar | Première dynastie du Pays de la Mer | 2026-12-04: Cliopatria/WD Q7440601; granskade av sprak-xx |
| Shaishunaga-dynastin | Shaishunaga dynasty | Shaishunaga-Dynastie | Dinastía Shaishunaga | Dynastie Shaishunaga | 2026-12-04: Cliopatria/WD Q972165; granskade av sprak-xx |
| Staten Jin | Jin (state) | Staat Jin | Estado de Jin | État de Jin | 2026-12-04: Cliopatria/WD Q912043; granskade av sprak-xx |
| Staten Wu | Wu (state) | Staat Wu | Estado de Wu | État de Wu | 2026-12-04: Cliopatria/WD Q912068; granskade av sprak-xx |
| Staten Qi | Qi (state) | Staat Qi | Estado de Qi | État de Qi | 2026-12-04: Cliopatria/WD Q837855; granskade av sprak-xx |
| Staten Yue | Yue (state) | Staat Yue | Estado de Yue | État de Yue | 2026-12-04: Cliopatria/WD Q1137403; granskade av sprak-xx |
| Staten Wei | Wei (state) | Staat Wei | Estado de Wei | État de Wei | 2026-12-04: Cliopatria/WD Q912052; granskade av sprak-xx |
| Staten Zhao | Zhao (state) | Staat Zhao | Estado de Zhao | État de Zhao | 2026-12-04: Cliopatria/WD Q197430; granskade av sprak-xx |
| Egyptens tjugoandra dynasti | Twenty-second Dynasty of Egypt | 22. Dynastie Ägyptens | Dinastía XXII de Egipto | XXIIe dynastie égyptienne | 2026-12-04: Cliopatria/WD Q737629; granskade av sprak-xx |
| Odrysiska riket | Odrysian Kingdom | Odrysenreich | Reino de los odrisios | Royaume des Odryses | 2026-12-04: Cliopatria/WD Q870517; granskade av sprak-xx |
| Akkadiska riket | Akkadian Empire | Reich von Akkad | Imperio acadio | Empire akkadien | 2026-12-04: Cliopatria/WD Q4461035 (#646) |
| Indo-grekiska riken | Indo-Greek Kingdoms | Indo-Griechisches Königreich | Reino indogriego | Royaumes indo-grecs | 2026-12-04: Cliopatria/WD Q215643; plural som WD-etiketterna (#646) |
| Kidariterna | Kidarites | Kidariten | Reino kidarita | Royaume kidarite | 2026-12-04: Cliopatria/WD Q26996; sv som i INFLUENCE_NAMES (WD saknar sv), es efter eswiki (#646) |
| Nanyue | Nanyue | Nan-Yue | Nanyue | Nanyue | 2026-12-04: Cliopatria/WD Q827040 (#646) |
| Numidien | Kingdom of Numidia | Numidien | Numidia | Numidie | 2026-12-04: Cliopatria/WD Q102679; Cliopatrias id Q156173 är kungen Jugurtha (#646) |
| Kaukasiska Albanien | Caucasian Albania | Kaukasisches Albanien | Albania caucásica | Albanie du Caucase | 2026-12-04: Cliopatria/WD Q177076; de efter dewiki (alternativt namn i artikeln Albania; etiketten "Albania" är tvetydig mot landet) (#646) |
| Atropatene | Atropatene | Atropatene | Atropatene | Atropatène | 2026-12-04: Cliopatria/WD Q260437 (#646) |
| Mykenska kulturen | Mycenaean Greece | Mykenische Kultur | Civilización micénica | Civilisation mycénienne | 2026-12-04: Cliopatria/WD Q181264 (#646) |
| Urartu | Urartu | Urartäisches Reich | Urartu | Royaume d’Ourartou | 2026-12-04: Cliopatria/WD Q185068 (#646) |
| Kungadömet Iberien | Kingdom of Iberia | Iberien (Kaukasien) | Reino de Iberia | Royaume d’Ibérie | 2026-12-04: Cliopatria/WD Q19083; de efter dewiki (etiketten "Iberien" är tvetydig) (#646) |
| Oghuzer | Oghuz Turks | Oghusen | Oguz | Oghouzes | 2026-12-04: Cliopatria/WD Q494462; granskade av sprak-xx |
| Buyider | Buyid dynasty | Buyiden | Dinastía búyida | Bouyides | 2026-12-04: Cliopatria/WD Q273874; granskade av sprak-xx |
| Heianperiodens Japan | Heian Japan | Japan in der Heian-Zeit | Japón en el período Heian | Japon de l’époque de Heian | 2026-12-04: Cliopatria/WD Q193292; granskade av sprak-xx |
| Habbaridynastin | Habbari dynasty | Habbaridynastie | Dinastía Habbari | Dynastie des Habbarides | 2026-12-04: Cliopatria/WD Q5636647; granskade av sprak-xx; fr efter frwiki-artikeln "Habbarides" (2026-12-04, #2816) |
| Kungariket Hadramawt | Kingdom of Hadhramaut | Königreich Hadramaut | Reino de Hadramaut | Royaume d’Hadramaout | 2026-12-04: Cliopatria/WD Q369778; granskade av sprak-xx |
| Anuradhapurska kungariket | Anuradhapura Kingdom | Königreich Anuradhapura | Reino de Anuradhapura | Royaume d’Anuradhapura | 2026-12-04: Cliopatria/WD Q1965597; granskade av sprak-xx |
| Turk Shahi | Turk Shahi | Turk-Schahi | Shahis turcos | Turcs shahis | 2026-12-04: Cliopatria/WD Q39047075; granskade av sprak-xx |
| Indosasaniderna | Kushano-Sasanian Kingdom | Kuschano-Sassaniden | Reino kushano-sasánida | Indo-Sassanides | 2026-12-04: Cliopatria/WD Q1661685; granskade av sprak-xx; de efter dewiki-artikeln "Kuschano-Sassaniden" (2026-12-04, #2816) |
| Medeltida Vietnam | Medieval Vietnam | Mittelalterliches Vietnam | Vietnam medieval | Vietnam médiéval | 2026-12-04: Cliopatria/WD Q703919/Q10841085/Q430309; granskade av sprak-xx |
| Ngô-dynastin | Ngô dynasty | Ngô-Dynastie | Dinastía Ngô | Dynastie Ngô | 2026-12-04: Cliopatria/WD, se Medeltida Vietnam; granskade av sprak-xx |
| Đại Cồ Việt | Đại Cồ Việt | Đại Cồ Việt | Đại Cồ Việt | Đại Cồ Việt | 2026-12-04: Cliopatria/WD, se Medeltida Vietnam; granskade av sprak-xx |
| Đại Việt | Đại Việt | Đại Việt | Đại Việt | Đại Việt | 2026-12-04: Cliopatria/WD, se Medeltida Vietnam; granskade av sprak-xx |
| Mediska riket | Median Kingdom | Medisches Reich | Reino de Media | Royaume mède | 2026-12-04: Cliopatria/WD Q1183338; granskade av sprak-xx |
| Skythien | Scythia | Skythien | Escitia | Scythie | 2026-12-04: Cliopatria/WD Q131802; granskade av sprak-xx |
| Yuezhi | Yuezhi | Yuezhi | Yuezhi | Yuezhi | 2026-12-04: Cliopatria/WD Q467985; granskade av sprak-xx |
| Hettiterna | Hittites | Hethiter | Hititas | Hittites | 2026-12-04: Cliopatria/WD Q5406; granskade av sprak-xx |
| Xianbei | Xianbei | Xianbei | Xianbei | Xianbei | 2026-12-04: Cliopatria/WD Q861054; granskade av sprak-xx |
| Hunnerna | Huns | Hunnen | Hunos | Huns | 2026-12-04: Cliopatria/WD Q45813; granskade av sprak-xx |
| Indoskyterna | Indo-Scythians | Indoskythen | Indoescitas | Indo-Scythes | 2026-12-04: Cliopatria/WD Q240123; granskade av sprak-xx |
| Avarkhanatet | Avar Khaganate | Awarisches Khaganat | Kaganato ávaro | Khaganat avar | 2026-12-04: Cliopatria/WD Q68962; granskade av sprak-xx |
| Lysimachos rike | Kingdom of Lysimachus | Reich des Lysimachos | Reino de Lisímaco | Royaume de Lysimaque | 2026-12-04: Cliopatria/WD Q32133; granskade av sprak-xx |
| Etrusker | Etruscans | Etrusker | Etruscos | Étrusques | 2026-12-04: Cliopatria/WD Q17161; granskade av sprak-xx |
| Saxare | Saxons | Sachsen (Stamm) | Sajones | Saxons | 2026-12-04: Cliopatria/WD Q101985; granskade av sprak-xx |
| Furstendömet Ungern | Principality of Hungary | Fürstentum Ungarn | Principado de Hungría | Principauté de Hongrie | 2026-12-04: Cliopatria/WD Q2899771; granskade av sprak-xx |
| Kungariket Arles | Kingdom of Arles | Königreich Arelat | Reino de Arlés | Royaume d’Arles | 2026-12-04: Cliopatria/WD Q3271735; granskade av sprak-xx |
| Hertigdömet Sandomierz | Duchy of Sandomierz | Herzogtum Sandomierz | Ducado de Sandomierz | Duché de Sandomierz | 2026-12-04: Cliopatria/WD Q16933165; granskade av sprak-xx |
| Kungariket Kappadokien | Kingdom of Cappadocia | Königreich Kappadokien | Reino de Capadocia | Royaume de Cappadoce | 2026-12-04: Cliopatria/WD Q29654286; granskade av sprak-xx |
| Kungariket Neapel | Kingdom of Naples | Königreich Neapel | Reino de Nápoles | Royaume de Naples | 2026-12-04: Cliopatria/WD Q173065; granskade av sprak-xx |
| Khaldjidynastin | Khalji dynasty | Khalji-Dynastie | Dinastía Khalji | Dynastie Khalji | 2026-12-04: Cliopatria/WD Q919071; granskade av sprak-xx |
| Andra bulgariska riket | Second Bulgarian Empire | Zweites Bulgarisches Reich | Segundo Imperio búlgaro | Second Empire bulgare | 2026-12-04: Cliopatria/WD Q420759; granskade av sprak-xx |
| Furstendömet Smolensk | Principality of Smolensk | Fürstentum Smolensk | Principado de Smolensk | Principauté de Smolensk | 2026-12-04: Cliopatria/WD Q1483495; granskade av sprak-xx |
| Republiken Venedig | Republic of Venice | Republik Venedig | República de Venecia | République de Venise | 2026-12-04: Cliopatria/WD Q4948; granskade av sprak-xx |
| Kungariket Asturien | Kingdom of Asturias | Königreich Asturien | Reino de Asturias | Royaume des Asturies | 2026-12-04: Cliopatria/WD Q231392; granskade av sprak-xx |
| Bosporanska riket | Bosporan Kingdom | Bosporanisches Reich | Reino del Bósforo | Royaume du Bosphore | 2026-12-04: Cliopatria/WD Q321371; granskade av sprak-xx |
| Centralamerikanska federationen | Federal Republic of Central America | Zentralamerikanische Föderation | República Federal de Centro América | République fédérale d’Amérique centrale | 2026-12-04: Cliopatria/WD Q190025; granskade av sprak-xx |
| Egyptens tjugosjätte dynasti | Twenty-sixth Dynasty of Egypt | 26. Dynastie Ägyptens | Dinastía XXVI de Egipto | XXVIe dynastie égyptienne | 2026-12-04: Cliopatria/WD Q662410; granskade av sprak-xx |
| Hertigdömet Akvitanien | Duchy of Aquitaine | Herzogtum Aquitanien | Ducado de Aquitania | Duché d’Aquitaine | 2026-12-04: Cliopatria/WD Q7703611; granskade av sprak-xx |
| Elam | Elam | Elam | Elam | Élam | 2026-12-04: Cliopatria/WD Q128904; granskade av sprak-xx |
| Babylonien | Babylonia | Babylonien | Babilonia | Babylonie | 2026-12-04: Cliopatria/WD Q47690; granskade av sprak-xx |
| Frygien | Phrygia | Phrygien | Frigia | Phrygie | 2026-12-04: Cliopatria/WD Q32579; granskade av sprak-xx |
| Vandalriket | Vandal Kingdom | Vandalenreich | Reino vándalo | Royaume vandale | 2026-12-04: Cliopatria/WD Q10416611; granskade av sprak-xx |
| Republiken Natalia | Natalia Republic | Republik Natalia | República de Natalia | République de Natalia | 2026-12-04: Cliopatria/WD Q1029847; granskade av sprak-xx |
| Sydafrikanska republiken | South African Republic | Südafrikanische Republik | República Sudafricana | République sud-africaine | 2026-12-04: Cliopatria/WD Q550374; granskade av sprak-xx |
| Oranjefristaten | Orange Free State | Oranje-Freistaat | Estado Libre de Orange | État libre d’Orange | 2026-12-04: Cliopatria/WD Q218023; granskade av sprak-xx |
| Mayakulturen | Maya civilization | Maya-Zivilisation | Civilización maya | Civilisation maya | 2026-12-04: Cliopatria/WD Q28567; granskade av sprak-xx |
| Zapotec civilization | Zapotec civilization | Zapotekische Zivilisation | Civilización zapoteca | Civilisation zapotèque | 2026-12-04: Cliopatria/WD Q844750; granskade av sprak-xx |
| Kungariket Portugal | Kingdom of Portugal | Königreich Portugal | Reino de Portugal | Royaume de Portugal | 2026-12-04: Cliopatria/WD Q45670; granskade av sprak-xx |
| Kungariket Kastilien | Kingdom of Castile | Königreich Kastilien | Reino de Castilla | Royaume de Castille | 2026-12-04: Cliopatria/WD Q179293; granskade av sprak-xx |
| Kungariket León | Kingdom of León | Königreich León | Reino de León | Royaume de León | 2026-12-04: Cliopatria/WD Q175276; granskade av sprak-xx |
| Kyrkostaten | Papal States | Kirchenstaat | Estados Pontificios | États pontificaux | 2026-12-04: Cliopatria/WD Q170174; granskade av sprak-xx |
| Valakiet | Wallachia | Walachei | Valaquia | Valachie | 2026-12-04: Cliopatria/WD Q171393; granskade av sprak-xx |
| Zayyaniderna | Zayyanid dynasty | Zayyaniden | Zayyánidas | Zianides | 2026-12-04: Cliopatria/WD Q307697; granskade av sprak-xx |
| Champa | Champa | Champa | Champa | Champa | 2026-12-04: Cliopatria/WD Q216786; granskade av sprak-xx |
| Pyu city-states | Pyu city-states | Pyu-Stadtstaaten | Ciudades-estado pyu | Cités-États pyu | 2026-12-04: Cliopatria/WD Q1627675; granskade av sprak-xx |
| Lachmiderna | Lakhmids | Lachmiden | Lájmidas | Lakhmides | 2026-12-04: Cliopatria/WD Q943191; granskade av sprak-xx |
| Vladimir-Suzdal | Vladimir-Suzdal | Wladimir-Susdal | Vladímir-Súzdal | Vladimir-Souzdal | 2026-12-04: Cliopatria/WD Q83546; granskade av sprak-xx |
| Sultanatet Palembang | Palembang Sultanate | Sultanat von Palembang | Sultanato de Palembang | Sultanat de Palembang | 2026-12-04: Cliopatria/WD Q3503555; granskade av sprak-xx |
| Sultanatet Sulu | Sultanate of Sulu | Sultanat von Sulu | Sultanato de Joló | Sultanat de Soulou | 2026-12-04: Cliopatria/WD Q422065; granskade av sprak-xx |
| Sultanatet Banjar | Sultanate of Banjar | Sultanat von Banjar | Sultanato de Banjar | Sultanat de Banjar | 2026-12-04: Cliopatria/WD Q1660566; granskade av sprak-xx |
| Nguyendynastin | Nguyen dynasty | Nguyễn-Dynastie | Dinastía Nguyễn | Dynastie Nguyễn | 2026-12-04: Cliopatria/WD Q6500483; granskade av sprak-xx |
| Tây Sơn-dynastin | Tây Sơn dynasty | Tây-Sơn-Dynastie | Dinastía Tây Sơn | Dynastie Tây Sơn | 2026-12-04: Cliopatria/WD Q1034173; granskade av sprak-xx |
| Bengalens nawaber | Nawabs of Bengal | Nawabs von Bengalen | Nawabs de Bengala | Nababs du Bengale | 2026-12-04: Cliopatria/WD Q2637089; granskade av sprak-xx |
| Talpurdynastin | Talpur dynasty | Talpur-Dynastie | Dinastía Talpur | Dynastie Talpur | 2026-12-04: Cliopatria/WD Q19569014; granskade av sprak-xx |

Personnamnen i rutorna Om kartan följer engelska Wikipedia och är inte kontrollerade mot målspråkens Wikipedia, utom de tyska *Raschiden* (de.wikipedia "Āl Raschīd") och den franska *Al Rachid* (fr.wikipedia "Émirat de Haïl"). Patronymen skrivs *ibn* på svenska och tyska, *bin* på engelska och spanska och *ben* på franska. Huvudstaden skrivs *Hail* (sv, en, de, es) och *Haïl* (fr).

### 9.4 Medeltidens luckor, nionde omgången (#645)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (SPARQL 2026-11-20, `tools/riken_namn.py`); "versal" betyder att etiketten fick versal först, som namn i början av en rad (avsnitt 3). Rättat efter granskningen av sprak-de, sprak-es och sprak-fr i PR #2037 (2026-11-20), med namnen jämförda mot Wikipedia på målspråket där en artikel finns (avsnitt 4 regel 1).

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Kamarupariket | Kamarupa | Kamarupa | Kamarupa | Kamarupa | 2026-11-20: WD Q1194765; de originalnamnet (WD saknar tysk etikett, avsnitt 4 regel 1) |
| Vijayanagar | Vijayanagara Empire | Vijayanagar | Imperio Vijayanagara | Royaume de Vijayanagara | 2026-11-20: WD Q167639; fr fr.wikipedia "Royaume de Vijayanagara" (titeln; WD "royaume de Vijayanâgara"; granskningens förslag "Empire de Vijayanagara" är inte artikelns namn) |
| Balhae | Balhae | Balhae | Balhae | Balhae | 2026-11-20: WD Q28322 (engelska Wikipedias titel är "Parhae"); sv saknar etikett och artikel, engelska enligt beslutet 2026-11-12 |
| Hariphunchai | Haripuñjaya | Haripunjaya | Haripunchai | Hariphunchai | 2026-11-20: WD Q255931. Samma rike stavas också Haribhuñjaya och Haripunjaya (en.wikipedia "Haripuñjaya"); stavningarna skiljer sig per språk enligt Wikidatas etiketter och är inte fel |
| Koguryo | Goguryeo | Goguryeo | Goguryeo | Koguryo | 2026-11-20: WD Q28370; fr fr.wikipedia "Koguryo" (titeln; inledningen ger också Koguryŏ och Goguryeo) |
| Kungariket Lavo | Lavo Kingdom | Königreich Lavo | Reino de Lavo | Royaume de Lavo | 2026-11-20: WD Q1332305; sv egen översättning (etikett och artikel saknas; det engelska namnet stoppas av #1702), som de, es och fr. en "Lavo Kingdom" är ett medvetet val: Wikidatas etikett och en.wikipedias titel, inte "Kingdom of Lavo" |
| Seunadynastin | Seuna dynasty | Seuna-Dynastie | Dinastía Seuna | Dynastie Seuna | 2026-11-20: en en.wikipedia "Seuna dynasty" (WD "Seuna Dynasty"); de de.wikipedia "Seuna-Dynastie" (titeln); es och fr typordet tillagt som i Dinastía Chaulukya (WD "Seuna"; fr.wikipedia skriver "dynasties Hoysala et Seuna", ingen egen artikel); sv egen översättning (etikett och artikel saknas, #1702) |
| Mamlukdynastin i Delhi | Mamluk dynasty (Delhi) | Sklavendynastie | Mamelucos de Delhi | Dynastie des esclaves | 2026-11-20: sv, de WD Q847420; de *Sklavendynastie* är det etablerade tyska namnet på Delhidynastin 1206–1290, inte Egyptens mamluker; en en.wikipedia "Mamluk dynasty (Delhi)" (WD "Mamluk Sultanate", samma som Egyptens); es es.wikipedia "Mamelucos de Delhi" (titeln; granskningens förslag "Dinastía mameluca de Delhi" är inte artikelns namn); fr fr.wikipedia "Dynastie des esclaves" (titeln, "dirige le sultanat de Delhi en Inde de 1206 à 1290"; skiljs från *Sultanat mamelouk d'Égypte*, granskningens förslag "Dynastie des Mamelouks de Delhi" är inte artikelns namn) |
| Chaulukyadynastin | Chaulukya dynasty | Solanki | Dinastía Chaulukya | Dynastie Chaulukya | 2026-11-20: WD Q18211496; de de.wikipedia "Solanki" (titeln, "eine Hindu-Dynastie in Gujarat"), medvetet valt framför Chaulukya-Dynastie; fr typordet tillagt (WD "Solankî", ingen artikel hittad på fr.wikipedia); sv egen översättning (etikett och artikel saknas, #1702); inte samma som Chalukyadynastin |
| Aragoniska kronan | Crown of Aragon | Krone von Aragonien | Corona de Aragón | Couronne d'Aragon | 2026-11-20: sv sv.wikipedia "Aragoniska kronan" (WD "Aragonska kronan"); de de.wikipedia "Krone von Aragonien" (titeln; WD "Krone Aragon"); övriga WD Q204920, fr med versal |
| Idrisider | Idrisid dynasty | Idrisiden | Dinastía idrísida | Idrissides | 2026-11-20: WD Q431575 |
| Khanatet Kara-Khanid (nya delar, östra och västra) | Karakhanid Khanate | Karachaniden | Karajánidas | Qarakhanides | 2026-11-20: WD Q494354 (som gruppen); es med versal som gruppen (WD "karajánidas") |
| Kungariket Jaffna (lydrike under Vijayanagar) | Jaffna kingdom | Königreich Jaffna | Reino de Jaffna | Royaume de Jaffna | 2026-11-20: en, de, es och fr WD Q1311219; sv egen översättning (etikett och artikel saknas), typordet översatt som på de andra språken |

### 9.5 Antikens luckor, andra omgången (#646)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (SPARQL 2026-11-20). Namnen är jämförda med Wikipedias artikel på varje språk (språklänkarna i Wikidata, 2026-11-20); där artikelns namn och etiketten skiljer sig går artikelns namn före (avsnitt 4 regel 1), utom där artikelns titel bara har ett förtydligande inom parentes, som "Chu (stat)". Spanska och franska med versal först som namn i början av en rad (avsnitt 3).

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Chu | Chu | Chu | Estado Chu | Chu | 2026-11-20: WD Q504759; sv, en, de och fr artiklarna "Chu (stat)", "Chu (state)", "Chu (Staat)" och "Chu (État)"; es es.wikipedia "Estado Chu" (WD "Chu"); fr WD "État de Chu" |
| Western Satraps | Western Satraps | Western Satraps | Sátrapas occidentales | Satrapes occidentaux | 2026-11-20: WD Q2086608; sv och de saknar etikett, alias och artikel (Wikidata, och sökning på sv.wikipedia och de.wikipedia efter Satrapen, Kshatrapa och satraper 2026-11-20; de.wikipedia skriver bara "Kshatrapa" och "westliche Sakenherrscher" i löptext). Engelska enligt beslutet 2026-11-12; ingen etablerad svensk eller tysk form hittades, så ingen hittas på |
| Zhoudynastin | Zhou dynasty | Zhou-Dynastie | Dinastía Zhou | Dynastie Zhou | 2026-11-20: WD Q35216 och artiklarna |
| Kungariket Armenien | Kingdom of Armenia | Großarmenien | Reino de Armenia | Royaume d’Arménie | 2026-11-20: WD Q208404; sv.wikipedia "Kungariket Armenien (antiken)", en.wikipedia "Kingdom of Armenia (antiquity)", de.wikipedia "Großarmenien". Skiljs från dagens Armenien (`armenien`) |
| Himyaritiska riket | Himyar | Himyar | Himyar | Himyar | 2026-11-20: sv sv.wikipedia "Himyariter" (artikeln handlar om folkstammen och kallar staten "det himyaritiska riket"; WD "Himyariter"); en, de, es och fr artiklarna "Himyar". Wikidatas etiketter är en "Himyarite kingdom" och de "Himjar"; artikelns namn går före (avsnitt 4 regel 1) |
| Liu Song | Liu Song dynasty | Frühere Song-Dynastie | Dinastía Liu Song | Dynastie Song du Sud (420–479) | 2026-11-20: WD Q49697; de WD-etiketten och de.wikipedias titel, med synonymen *Liu-Song-Dynastie* (WD-alias); fr fr.wikipedia "Dynastie Song du Sud (420-479)" med årtalen och tankstreck, behålls så att den skiljs från Södra Song (*Song du Sud*, avsnitt 9) |
| Sunga | Shunga Empire | Shunga-Dynastie | Imperio shunga | Dynastie Shunga | 2026-11-20: WD Q651377; es es.wikipedia: titeln är "Imperio Śuṅga", men första meningen är "El Imperio shunga o Imperio śuṅga" och *shunga* är den vanliga formen i texten, som i rutan Om kartan (rättat i PR #2042, sprak-es; WD "Imperio Sunga"). Gemen i adjektivet enligt avsnitt 3 |
| Funan | Funan | Funan | Reino de Funan | Fou-nan | 2026-11-20: WD Q867782; en en.wikipedia "Funan" (WD "Kingdom of Funan") |
| Cao Wei | Cao Wei | Cao Wei | Cao Wei | Cao Wei | 2026-11-20: WD Q320930. Artiklarnas titlar "Wei-Dynastie", "Wei (reino)" och "Royaume de Wei" är tvetydiga i en lista där det också finns andra Wei-stater (Norra Wei); artiklarna själva ger *Cao Wei* som namnet som skiljer riket från dem (de.wikipedia "auch Cao Wei", fr.wikipedia "également appelé Cao Wei", es.wikipedia "Cáo Wèi"; WD:s tyska alias "Cao Wei"). Avsteg från avsnitt 4 regel 1 för entydighetens skull (PR #2042, sprak-de/es/fr) |
| Grekisk-baktriska riket | Greco-Bactrian Kingdom | Griechisch-Baktrisches Königreich | Reino grecobactriano | Royaume gréco-bactrien | 2026-11-20: WD Q488880 och artiklarna |
| Shangdynastin | Shang dynasty | Shang-Dynastie | Dinastía Shang | Dynastie Shang | 2026-11-20: WD Q128938 och artiklarna |
| Östra Wu | Eastern Wu | Östliche Wu-Dynastie | Wu Oriental | Wu oriental | 2026-11-20: WD Q274488. Artiklarnas titlar "Wu-Dynastie", "Wu (reino)" och "Royaume de Wu" är tvetydiga (Cliopatria har också en äldre stat Wu, 750–451 f.Kr.). de: WD-alias "Östliche Wu-Dynastie" och de.wikipedia "Die (Östliche) Wu-Dynastie". es och fr: egen översättning av *Eastern Wu* (es.wikipedia och fr.wikipedia använder formen bara i språklänkarna; fr.wikipedia nämner också *Sun Wu* och *Dong Wu*). Avsteg från avsnitt 4 regel 1 för entydighetens skull (PR #2042); sprak-es och sprak-fr kontrollerar |

Personnamnen i rutorna Om kartan följer engelska Wikipedia, utom i Grekisk-baktriska riket, där namnen är kontrollerade mot artikeln på varje språk (2026-11-20): grundaren *Diodotus I* (sv.wikipedia och en), *Diodotos I.* (de), *Diódoto I* (es) och *Diodote Ier* (fr); huvudstäderna *Bactra* (sv, en, es; sv.wikipedia nämner ingen huvudstad), *Baktra* (de) och *Bactres* (fr), och *Ai-Khanoum* (sv, en, es), *Ai Chanum* (de) och *Aï Khanoum* (fr). Övriga namn kontrolleras av sprak-* före release. Engelska termer i rutorna: *Saka (Indo-Scythian)* för Western Satraps (sv *sakiska (indoskytiska)*, de *sakisch (indoskythisch)*, es *sakas (indoescitas)*, fr *saces (indo-scythes)*) och *the Kushans* för Kushanriket (sv *Kushan*, de *Kuschana*, es *kushanes*, fr *Kouchans*). Delningen 387 skrivs *Eastern Roman Empire* som i en.wikipedia-artikeln om Armenien, *Östrom* på svenska och tyska (*Ostrom*), *Imperio romano de Oriente* och *Empire romain d’Orient*, som i avsnitt 9.

### 9.6 Rikesomgång 3 för antiken och medeltiden (#646, #645)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-11-30); artikelns titel är Wikipedias titel på språket (språklänkarna i Wikidata). Artikelns namn går före etiketten (avsnitt 4 regel 1), utan förtydligande parentes, utom där parentesen behövs för entydigheten.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Mauretania | Mauretania | Mauretanien (Antike) | Reino de Mauritania | Royaume de Maurétanie | 2026-11-30: WD Q309272; sv sv.wikipedia "Mauretania" (skiljs från dagens Mauretanien); de de.wikipedia "Mauretanien (Antike)", parentesen behålls så att riket skiljs från dagens *Mauretanien* (som Liu Song på franska i 9.5); es och fr artiklarnas titlar (WD "Mauritania", "Maurétanie") |
| Sultanatet Ifat | Sultanate of Ifat | Sultanat Ifat | Ifat | Sultanat d’Ifat | 2026-11-30: WD Q157727 ("Ifat Sultanate"); sv saknar etikett och artikel, egen översättning som Kungariket Lavo (#1702); en en.wikipedia "Sultanate of Ifat"; es es.wikipedia "Ifat"; fr fr.wikipedia "Sultanat d'Ifat" (WD "Ifat") |
| Takrur | Takrur | Takrur | Takrur | Tékrour | 2026-11-30: WD Q2272880; sv och de saknar artikel, originalnamnet; fr fr.wikipedia "Tékrour" (WD "Tekrour") |
| Adal | Adal Sultanate | Sultanat Adal | Sultanato de Adel | Sultanat d’Adal | 2026-11-30: WD Q2365048 och artiklarna; sv sv.wikipedia "Adal"; fr fr.wikipedia "Sultanat d'Adal" (WD "Adal") |
| Pontus | Kingdom of Pontus | Königreich Pontos | Reino del Ponto | Royaume du Pont | 2026-11-30: WD Q7380487 och artiklarna; sv sv.wikipedia "Pontus (kungarike)" utan parentes (WD "Pontos") |
| Lydien | Lydia | Lydien | Lidia | Lydie | 2026-11-30: WD Q620765 och artiklarna |
| Khwarezmiderna | Khwarazmian Empire | Anuschteginiden | Imperio jorezmita | Empire khwarezmien | 2026-11-30: WD Q63134381; sv sv.wikipedia "Khwarezmiderna" (artikeln nämner också *Khwarezmidernas imperium*); de WD-etiketten (de.wikipedia har bara artikeln om dynastin, "Anuschteginiden"); es och fr artiklarna |
| Rumsultanatet | Sultanate of Rum | Sultanat der Rum-Seldschuken | Sultanato de Rum | Sultanat de Roum | 2026-11-30: WD Q975405; es es.wikipedia "Sultanato de Rum" (WD "Sultanato de Rüm") |
| Ayutthaya | Ayutthaya Kingdom | Königreich Ayutthaya | Reino de Ayutthaya | Royaume d’Ayutthaya | 2026-11-30: WD Q841364 och artiklarna; sv sv.wikipedia "Ayutthaya (kungarike)" utan parentes |
| Fristaten Island | Icelandic Commonwealth | Freistaat Island | Mancomunidad Islandesa | État libre islandais | 2026-11-30: WD Q62389 och artiklarna. Skiljs från dagens Island (`island`) |
| Makuria (förlängd till 1518) | Makuria | Makuria | Makuria | Makurie | Namnen oförändrade (avsnitt 9) |
| Sultanatet Kilwa | Kilwa Sultanate | Sultanat Kilwa | Sultanato de Kilwa | Sultanat de Kilwa | 2026-12-07: WD Q3107156 (etiketterna sv, en, de, es, fr); sv även sv.wikipedia "Sultanatet Kilwa". Stat utan känd gräns (#2931). 2026-12-21 (#4329): de rättat från "Sultanat Kliwa" (stavfel i WD Q3107156) |
| Kungariket Benin | Kingdom of Benin | Königreich Benin | Reino de Benín | Royaume du Bénin | 2026-12-07: sv sv.wikipedia "Kungariket Benin" och WD; en en.wikipedia "Kingdom of Benin" (WD "Benin Empire"); de, es och fr WD-etiketterna. Skiljs från dagens Benin (`benin`). Stat utan känd gräns (#2931) |
| Jolof | Jolof Empire | Jolof | Imperio Jólof | Empire du Djolof | 2026-12-07: WD Q760893 (de, en, es); fr fr.wikipedia "Empire du Djolof" (WD "empire Diolof"); sv "Jolof" som i raden "Termer i rutorna Om kartan", inget svenskt namn i WD eller sv.wikipedia. Stat utan känd gräns (#2931) |
| Dahomey | Dahomey | Königreich Dahomey | Reino de Dahomey | Royaume du Dahomey | 2026-12-07: WD Q468814 och artiklarna; sv sv.wikipedia "Dahomey" (artikeln kallar riket också Abomey). Skiljs från republiken Dahomey (dagens Benin). Stat utan känd gräns (#2931) |
| Kungariket Kaffa | Kingdom of Kaffa | Königreich Kaffa | Reino de Kaffa | Royaume de Kaffa | 2026-12-07: WD Q1462877 (en, de, es, fr). **Svenskan är vår översättning** (varken WD eller sv.wikipedia har ett svenskt namn, och sv.wikipedia "Kaffa" betyder Feodosija); sägs öppet i statens `note`. Stat utan känd gräns (#2931) |
| Sultanatet Mogadishu | Sultanate of Mogadishu | Sultanat Mogadischu | Sultanato de Mogadiscio | Sultanat de Mogadiscio | 2026-12-11: WD Q861784 (sv, en, es; fr versal; sv, en, es och fr också Wikipedias titlar); de egen (etikett och artikel saknas) med stadens tyska namn *Mogadischu* (WD Q2449), som Sultanat Ifat. Dynastin heter *Fakhr al-Din* på alla språk som i engelska Wikipedia. Stat utan känd gräns (#2983) |

Termer i rutorna Om kartan: *Walashmadynastin* (en *Walashma dynasty*, de *Walashma-Dynastie*, es *dinastía Walashma*, fr *dynastie Walashma*), *Jolof* på alla språk (originalnamnet; inget av språkens namn på riket är kontrollerat), *Sardes* (en *Sardis*), härskarna i Khwarezmiderna (sv *khwarezmiderna*, en *Khwarazmshahs* som en.wikipedias kortnamn, de *Anuschteginiden*, es *los gobernantes del Imperio jorezmita*, fr *Khwarezmchahs* som fr.wikipedias titel) och grannrikena med gruppernas namn i `index.json` (Seldjukiska riket, Kara-Khitan, Persiska riket (akemeniderna)). Kontrolleras av sprak-* före release.

### 9.7 Medeltidens luckor, steg 3 omgång 1 (#645)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04 och `tools/riken_namn.py`); "versal" betyder att etiketten fick versal först (avsnitt 3). Svenska Wikipedia kontrollerades bara genom språklänkarna i Wikidata (sökningen på sv.wikipedia svarade 429). Tyskan granskad av sprak-de 2026-12-04; övriga språk inte granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Gökturkiska khaganatet | First Turkic Khaganate | Kök-Türk-Kaganat | Kaganato göktürk | Khaganat turc | 2026-12-04: WD Q15146034 (sv också sv.wikipedias titel); es versal. de granskat av sprak-de (WD-etiketten "Kök-Türken" är folkets namn), stavningen *Kaganat* som i Westliches/Östliches Türk-Kaganat; inte kontrollerat mot de.wikipedia |
| Koryo | Goryeo | Goryeo | Goryeo | Goryeo | 2026-12-04: WD Q28208 (sv också sv.wikipedias titel) |
| Kungariket Georgien | Kingdom of Georgia | Königreich Georgien | Reino de Georgia | Royaume de Géorgie | 2026-12-04: WD Q154667; fr versal. Skiljs från dagens Georgien (`georgien`) |
| Saffariderna | Saffarid dynasty | Saffariden | Dinastía saffarí | Saffarides | 2026-12-04: WD Q45310; es versal |
| Bahmanisultanatet | Bahmani Sultanate | Bahmani-Sultanat | Sultanato Bahmani | Sultanat bahmanide | 2026-12-04: WD Q374521 |
| Sukhothai | Sukhothai Kingdom | Königreich Sukhothai | Reino de Sujotai | Royaume de Sukhothaï | 2026-12-04: WD Q863279 (sv också sv.wikipedias titel); de granskat av sprak-de (WD "Sukhothai"), inte kontrollerat mot de.wikipedia |
| Shogunatet Kamakura | Kamakura shogunate | Kamakura-Shōgunat | Shogunato Kamakura | Shogunat de Kamakura | 2026-12-04: WD Q736839; sv versal (WD "shogunatet Kamakura") |
| Volgabulgariska riket | Volga Bulgaria | Wolgabulgarien | Bulgaria del Volga | Khanat bulgare de la Volga | 2026-12-04: WD Q185488 (sv också sv.wikipedias titel). de granskat av sprak-de (WD-etiketten "Wolgabulgaren" är folkets namn), inte kontrollerat mot de.wikipedia |
| Zengiddynastin | Zengid dynasty | Zengiden | Zanguíes | Zengides | 2026-12-04: WD Q189545; de behålls efter granskning av sprak-de; es versal; sv egen översättning (etikett och artikel saknas, #1702), som Khaldjidynastin |
| Paramaradynastin | Paramara dynasty | Paramara-Dynastie | Dinastía Paramara | Dynastie Paramara | 2026-12-04: WD Q7135130; de granskat av sprak-de (WD "Paramara"), inte kontrollerat mot de.wikipedia; sv egen översättning (etikett och artikel saknas, #1702), som Khaldjidynastin |

Termer i rutorna Om kartan: *Västturkiska khaganatet* och *Östturkiska khaganatet* (de *Westliches* och *Östliches Türk-Kaganat*, es *Kanato túrquico occidental/oriental*, fr *Khaganat turc occidental/oriental*), *Korea under Joseon* och *Heianperiodens Japan* med gruppernas namn i `index.json`, *saffaridernas rike*, *zengidernas rike* och *paramaradynastins rike* (de *Reich der Paramara-Dynastie*, es *reino safárida*, *reino zanguí*, *reino Paramara*). Kontrolleras av sprak-* före release.

### 9.8 Medeltidens luckor, steg 3 omgång 2 (#645)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); "versal" betyder att etiketten fick versal först (avsnitt 3); "egen" är en egen översättning där etikett och artikel saknas: det engelska namnet med typordet översatt, som Khaldjidynastin och Dinastía Chaulukya (avsnitt 9.4). Svenska Wikipedia kontrollerades bara genom språklänkarna i Wikidata. Inte granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Liangdynastin | Liang dynasty | Liang-Dynastie | Dinastía Liang | Dynastie Liang | 2026-12-04: WD Q1069868 (sv också sv.wikipedias titel); fr versal. Inte Senare Liang (Q783489, som Cliopatria anger) |
| Hamdaniddynastin | Hamdanid dynasty | Hamdaniden | Dinastía hamdánida | Hamdanides | 2026-12-04: WD Q837187; es versal; sv egen (etikett och artikel saknas, #1702) |
| Shanstaterna | Shan States | Shan-Staaten | Estados Shan | États Shan | 2026-12-04: WD Q4765854 (en, fr); es es.wikipedias titel (etikett saknas); sv och de egen (etikett och artikel saknas) |
| Östra Gangadynastin | Eastern Ganga dynasty | Östliche Ganga-Dynastie | Dinastía Ganga Oriental | Dynastie Ganga orientale | 2026-12-04: WD Q250515 (en, es); fr fr.wikipedias titel (WD "Dynastie Ganga Orientale"); sv och de egen (etikett och artikel saknas), *Östra*/*Östliche* som Östra Wu |
| Maitrakadynastin | Maitraka dynasty | Maitraka-Dynastie | Dinastía Maitraka | Dynastie Maitraka | 2026-12-04: WD Q6737189 (en; es versal); sv, de och fr egen (etikett och artikel saknas) |
| Bengalsultanatet | Sultanate of Bengal | Sultanat von Bengalen | Sultanato de Bengala | Sultanat du Bengale | 2026-12-04: WD Q4083686 (en.wikipedias titel är "Bengal Sultanate"); fr versal; sv egen (etikett och artikel saknas), som Bahmanisultanatet |
| Chenla | Chenla | Chenla | Reino de Chenla | Chenla | 2026-12-04: WD Q1057118 (sv också sv.wikipedias titel); en en.wikipedias titel och Cliopatrias namn (WD "Zhenla") |
| Senadynastin | Sena dynasty | Sena-Dynastie | Dinastía Sena | Dynastie Sena | 2026-12-04: WD Q2428714; es och fr versal; sv egen (etikett och artikel saknas) |
| Sundariket | Sunda Kingdom | Königreich Sunda | Reino de la Sonda | Royaume de Sunda | 2026-12-04: WD Q1469742 (sv också sv.wikipedias titel); de egen efter de.wikipedias titel "Sunda (Königreich)" (WD "Sunda"), som Königreich Sukhothai |
| Kakatiya-dynastin | Kakatiya dynasty | Kakatiya-Dynastie | Dinastía Kakatiya | Dynastie Kâkâtiya | 2026-12-04: WD Q2086556 (sv också sv.wikipedias titel); es egen (etikett och artikel saknas); fr typordet tillagt (WD och fr.wikipedia "Kâkâtiya"), som Dinastía Chaulukya |

Termer i rutorna Om kartan: *hamdanidernas rike* (de *Reich der Hamdaniden*, es *reino hamdánida*, fr *royaume des Hamdanides*), *Östra Gangadynastins rike*, *Maitrakadynastins rike*, *Senadynastins rike* och *Kakatiya-dynastins rike* (en *the Eastern Ganga/Maitraka/Sena/Kakatiya realm*, de *Reich der …-Dynastie*, es *reino Maitraka/Sena/Kakatiya*, fr *royaume des Maitraka/Sena/Kakatiya*), *små kungadömen* om Shanstaterna (en *minor kingdoms*, de *kleine Königreiche*, es *reinos menores*, fr *petits royaumes*) och *Land Chenla* och *Water Chenla* på alla språk (Cliopatrias namn på posterna). Efter granskningen 2026-12-04: *Surrikets mellanspel* (en *Sur interregnum*, de *Zwischenspiel des Sur-Reichs*, es *interregno del Imperio Sur*, fr *interrègne de l’Empire Sur*), *Husain Shahi-ätten* (en *Hussain Shahi dynasty* som en.wikipedia), *taikrönikorna* (en *Tai chronicles*, de *Tai-Chroniken*, es *crónicas tai*, fr *chroniques taï*), ortnamnen *Mosul*/*Mossoul* (fr), *Aleppo*/*Alep* (fr), *Alepo* (es), *Nanjing*/*Nankín* (es), *Nankin* (fr), *Funan*/*Funán* (es)/*Fou-nan* (fr, som gruppen) och övriga orter (Jiankang, Hsipaw, Taunggyi, Puri, Odisha, Orissa, Ajmer, Gaur, Nabadwip, Sambor Prei Kuk, Isanapura, Brebes) som i engelska Wikipedia på alla språk. Kontrolleras av sprak-* före release.
### 9.8 Antikens luckor, steg 3 omgång 2 (#646)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (artiklarna själva är inte öppnade). Inga av namnen är granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Grekiska stadsstater | Greek city-states | Griechische Stadtstaaten | Ciudades-estado griegas | Cités-États grecques | 2026-12-04: Cliopatria (Greek City-States)/WD Q148837, som är begreppet *polis* (WD sv "polis", sv.wikipedia "Polis (antiken)"); etiketten betecknar en enskild stadsstat och *polis* är tvetydigt på svenska, så alla fem namnen är egna beskrivningar efter Cliopatrias namn, i samma form som Pyu city-states (#1702, som Khaldjidynastin) |
| Aitoliska förbundet | Aetolian League | Aitolischer Bund | Liga Etolia | Ligue étolienne | 2026-12-07: WD Q245273 (alla fem etiketter), typen koinon; areaKind city-states (#2971) |
| Achaiska förbundet | Achaean League | Achaiischer Bund | Liga Aquea | Ligue achéenne | 2026-12-07: WD Q244796 (alla fem etiketter), typen koinon; areaKind city-states (#2971) |
| Peloponnesiska förbundet | Peloponnesian League | Peloponnesischer Bund | Liga del Peloponeso | Ligue du Péloponnèse | 2026-12-07: WD Q208742 (alla fem etiketter); areaKind city-states (#2971) |
| Andra atenska förbundet | Second Athenian League | Zweiter Athenischer Bund | Segunda Liga ateniense | Seconde confédération athénienne | 2026-12-07: WD Q2338980 har en, es och fr; sv och de är egna beskrivningar (ingen etikett i Wikidata); areaKind city-states (#2971) |
| Malla | Malla | Malla | Malla | Malla | 2026-12-07: Cliopatria (Janapada of Malla)/WD Q1376303, etiketter en/es/fr Malla; en av mahajanapadas, areaKind city-states (#2971) |
| Vajji | Vajji | Vajji | Vajji | Vajji | 2026-12-07: Cliopatria (Janapada of Vajji)/WD Q605199, etiketter en/es/fr Vajji; Vajjika-förbundet, areaKind city-states (#2971) |
| Sikhkonfederationen | Sikh Confederacy | Sikh-Konföderation | Confederación sij | Confédération sikhe | 2026-12-11: WD Q2578028 har en "Sikh Confederacy" (också en.wikipedias titel), es "Misl" och fr "confédération Sikh"; sv, de och es egen översättning (sv och de saknar etikett och artikel; es "Misl" är namnet på en av förbundets stater, inte förbundet); fr versal och adjektivet i femininum (*sikhe*), es *sij* som i *Imperio sij*. Vanlig grupp, inte areaKind (#2990). Kontrolleras av sprak-* före release |
| Liga Federal | Federal League | Liga Federal | Liga Federal | Liga Federal | 2026-12-11: WD Q2625228 (de, es, fr "Liga Federal"; en "Federal League", också en.wikipedias titel utan årtal). sv saknar etikett och artikel; sv har det spanska egennamnet som de och fr, inte en egen översättning. Andra namnet i rutan Om kartan: sv *Fria folkens förbund*, en *League of the Free Peoples*, de *Bund der freien Völker*, es *Liga de los Pueblos Libres*, fr *Ligue des peuples libres* (en och es ur en.wikipedia och WD:s es-alias, övriga egna). Vanlig grupp (#2990). Kontrolleras av sprak-* före release |
| Minyue | Minyue | Min-Yue | Minyue | Minyue | 2026-12-04: Cliopatria/WD Q1936158; sv och es saknar etikett och artikel, samma translitterering som en och fr (som Nanyue) |
| Saba | Sheba | Königreich Saba | Reino de Saba | Royaume de Saba | 2026-12-04: WD Q216068 (sv också sv.wikipedias titel; de.wikipedia "Saba (Antike)"); de granskat av sprak-de (WD "Saba"), i samma form som Königreich Sukhothai; fr versal. Cliopatrias id Q940785 (Sabaeans) är folket |
| Senare Yan | Later Yan | Spätere Yan | Yan Posterior | Yan postérieur | 2026-12-04: Cliopatria/WD Q1534482; es saknar etikett, es.wikipedias titel |
| Senare Qin | Later Qin | Spätere Qin | Qin Posterior | Qin postérieur | 2026-12-04: Cliopatria/WD Q1730130; es saknar etikett, es.wikipedias titel |
| Staten Yan | Yan (state) | Staat Yan | Estado de Yan | État de Yan | 2026-12-04: WD Q1055713 ("Yan"; sv.wikipedia "Yan (stat)"; es "Estado Yan", fr "État Yan"); formen som Staten Jin. Cliopatrias id Q1472004 är Tidigare Yan |
| Nabatea | Nabataean Kingdom | Nabatäerreich | Reino nabateo | Royaume nabatéen | 2026-12-04: WD Q11029653 (sv.wikipedia stavar "Nabataea"; en en.wikipedias titel, WD "Nabataean kingdom"; de granskat av sprak-de, WD-etiketten "Nabataia" byttes, de.wikipedia saknar artikel om riket); es och fr versal. Cliopatrias id Q220594 (Nabataeans) är folket |
| Staten Lu | Lu (state) | Staat Lu | Estado de Lu | État de Lu | 2026-12-04: WD Q736936 ("Lu"; sv.wikipedia "Lu (stat)"); formen som Staten Jin. Cliopatrias id Q555994 är Aq Qoyunlu |
| Staten Song | Song (state) | Staat Song | Estado de Song | État de Song | 2026-12-04: WD Q1065073 ("Song"; sv.wikipedia "Song (stat)"); formen som Staten Jin. Cliopatrias id Q7462 är Songdynastin |
| Egyptens tjugotredje dynasti | Twenty-third Dynasty of Egypt | 23. Dynastie Ägyptens | Dinastía XXIII de Egipto | XXIIIe dynastie égyptienne | 2026-12-04: Cliopatria/WD Q748170; de i samma form som 22. Dynastie Ägyptens (WD "23. Dynastie") |
| Olmeker | Olmecs | Olmeken | Cultura olmeca | Olmèques | 2026-12-04: Cliopatria/WD Q135364 (kulturområde); en en.wikipedias titel (WD "Olmecas"); es es.wikipedias titel (WD "Olmeca") |

Termer i rutorna Om kartan: *Tidigare Yan* (WD Q1472004: en *Former Yan*, de *Frühere Yan*, es *Yan Anterior* efter es.wikipedia, fr *Yan antérieur*), *Aq Qoyunlu* på alla språk, *Songdynastin* (en *the Song dynasty*, de *die Song-Dynastie*, es *la dinastía Song*, fr *la dynastie Song*), *de arton kungarikena* (en *the Eighteen Kingdoms*, de *die Achtzehn Königreiche*, es *los Dieciocho Reinos*, fr *les Dix-huit Royaumes*; egen översättning) *Romerska kejsardömet*, *Makedoniska riket* (en *Macedonian Empire*, de *Makedonisches Reich*, es *Imperio macedonio*, fr *Empire macédonien*), *Pontus* (de *Königreich Pontos*, es *Reino del Ponto*, fr *royaume du Pont*) och *Aksumriket* (en *Kingdom of Aksum*, de *Reich von Aksum*, es *Reino de Aksum*, fr *royaume d’Aksoum*) med delarnas eller gruppernas namn i `index.json`; *Hauran* (es *Haurán*), *Ji*, *Qufu*, *Shangqiu* och stadsdelen *Suiyang*, *Petra*, *Bosra* och *San Lorenzo* på alla språk. Kontrolleras av sprak-* före release.

### 9.11 Antikens luckor, steg 3 omgång 4 (#646)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (artiklarna själva är inte öppnade). "egen" är en egen översättning där etikett och artikel saknas: Cliopatrias eller Wikidatas engelska namn med typordet översatt, som Khaldjidynastin och Kungariket Jaffna. Inga av namnen är granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Östra Kushan | Eastern Kushans | Östliche Kuschana | Kushán oriental | Kouchans orientaux | 2026-12-04: Cliopatria (Eastern Kushans)/WD Q25979, samma post som Kushan; sv, de, es och fr egna efter Cliopatrias namn och gruppen Kushans namn (Kushan, Kuschana, Imperio kushán, Empire kouchan) |
| Södra Xiongnu | Southern Xiongnu | Südliche Xiongnu | Xiongnu del Sur | Xiongnu du Sud | 2026-12-04: Cliopatria (Southern Xiongnu)/WD Q188836, samma post som Xiongnu; sv, de, es och fr egna |
| Tidiga Pandyariket | Early Pandyan kingdom | Frühes Pandya-Reich | Reino Pandya temprano | Royaume Pandya ancien | 2026-12-04: Cliopatria (Early Pandyas)/WD Q3532152 (bara en-etikett och en-artikel); sv, de, es och fr egna, typordet som Cholariket (Chola-Reich, Imperio Chola, Empire Chola) |
| Tidiga Cholariket | Early Cholas | Frühes Chola-Reich | Reino Chola temprano | Royaume Chola ancien | 2026-12-04: Cliopatria/WD Q3532146 (bara en-etikett och en-artikel); sv, de, es och fr egna som ovan |
| Tidiga Cherariket | Early Cheras | Frühes Chera-Reich | Reino Chera temprano | Royaume Chera ancien | 2026-12-04: Cliopatria (Early Cheras)/WD Q877155, posten för hela Cheradynastin (en "Chera dynasty", de och fr "Chera", es "Dinastía Chera", ingen sv); en Cliopatrias namn, sv, de, es och fr egna som ovan |
| Jin (Korea) | Jin (Korean state) | Jin-guk | Estado Jin (Corea) | Jin (Corée) | 2026-12-04: Cliopatria (Korean Jin)/WD Q1155101 (WD en och fr "Jin", es "Estado Jin"); sv saknar etikett och artikel, egen avledning som skiljer namnet från Staten Jin; en, es och fr Wikipedias titlar; de WD |
| Pallava | Pallava dynasty | Pallava-Dynastie | Dinastía Pallava | Dynastie Pallava | 2026-12-04: Cliopatria (Late Pallava Empire)/WD Q466803; de efter granskning av sprak-de (WD och de.wikipedia "Pallava"); es es.wikipedias titel; fr WD "dynastie Pallava" med versal (avsnitt 3) |
| Kungariket Bithynien | Kingdom of Bithynia | Königreich Bithynien | Reino de Bitinia | Royaume de Bithynie | 2026-12-04: Cliopatria/WD Q3762571; sv saknar etikett och artikel, egen avledning med landskapsnamnet Bithynien och typordet som Kungariket Jaffna; fr WD "royaume de Bithynie" med versal |
| Staten Zheng | Zheng (state) | Staat Zheng | Estado de Zheng | État de Zheng | 2026-12-04: Cliopatria/WD Q197598 (sv "Zheng", sv.wikipedia "Zheng (stat)"; es "Estado Zheng", fr "État Zheng"); formen som Staten Jin; en en.wikipedias titel |
| Södra Yan | Southern Yan | Südliche Yan | Yan del Sur | Yan méridional | 2026-12-04: Cliopatria/WD Q1329439; es saknar etikett, es.wikipedias titel |
| Xia | Xia | Xia | Xia | Xia | 2026-12-04: WD Q546282 (sv.wikipedia "Xia (De sexton kungadömena)"). Cliopatrias id Q7427 är Xixia |
| Södra Liang | Southern Liang | Südliche Liang | Liang del Sur | Liang méridional | 2026-12-04: WD Q1330290; es saknar etikett, es.wikipedias titel. Cliopatrias id Q1069868 är Liangdynastin |

Termer i rutorna Om kartan: *Kushan* (en *Kushan Empire*, de *Kuschana*, es *Imperio kushán*, fr *Empire kouchan*), *Xiongnu*, *Cholariket* (en *Chola Empire*), *Staten Jin*, *Staten Zhao*, *Staten Han* och *Västra Qin* med gruppernas namn i `index.json`; *De sexton kungadömena* som i 9.10; *Xixia* (en *Western Xia*, de *Westliche Xia*, es *Xia Occidental*, fr *Xia occidentaux*), *Liangdynastin* (en *the Liang dynasty*, de *die Liang-Dynastie*, es *la dinastía Liang*, fr *la dynastie Liang*), *Cheradynastin* (en *the Chera dynasty*, de *die Chera-Dynastie*, es *la dinastía Chera*, fr *la dynastie Chera*), *Xiadynastin* (en *the Xia dynasty*, de *die Xia-Dynastie*, es *la dinastía Xia*, fr *la dynastie Xia*) och *Late Pallava Empire* (Cliopatrias namn, oöversatt); *Senare Qin* (en *Later Qin*, de *die Späteren Qin*, es *Qin Posterior*, fr *Qin postérieur*) med gruppens namn; *Hanfloden* (en *the Han River*, de *der Han-Fluss*, es *el río Han*, fr *le fleuve Han*), *Huangshui* (en *the Huangshui River*, de *der Fluss Huangshui*, es *el río Huangshui*, fr *la rivière Huangshui*), *Pontos* (en *Pontus*, es *Ponto*, fr *Pont*), *Nikomedes IV* (en/es *Nicomedes IV*, de *Nikomedes IV.*, fr *Nicomède IV*), *Zipoites I* (de *Zipoites I.*, fr *Zipoitès Ier*), *Mithridates VI* (de *Mithridates VI.*, es *Mitrídates VI*, fr *Mithridate VI*), *Seoul* (es *Seúl*, fr *Séoul*), *Kanchipuram*, *Xinzheng*, *Zhengzhou*, *Xiping*, *Xining*, *Guzang*, *Wuwei*, *Pingyang*, *Taiyuan*, *Shanxi*, *Huchuquan*, *Cao Cao* och *chanyu* på alla språk. Kontrolleras av sprak-* före release.

### 9.10 Antikens luckor, steg 3 omgång 3 (#646)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (artiklarna själva är inte öppnade). Inga av namnen är granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Ma'in | Ma'in | Königreich Ma'in | Reino de Ma'in | Royaume de Ma'in | 2026-12-04: Cliopatria (Minaeans)/WD Q1177379 (sv "Ma'in", beskrivet som före detta kungarike; P31 är historiskt folk); en en.wikipedias titel (WD "Minaeans" är folket); de, es och fr i samma form som Königreich/Reino/Royaume de Saba, egen form efter granskning av sprak-de (WD de "Ma'in", es "Mineos", fr "Minéens") |
| Kadambariket | Kadamba dynasty | Kadamba-Dynastie | Dinastía Kadamba | Dynastie Kadamba | 2026-12-04: Cliopatria/WD Q1479952 (sv också sv.wikipedias titel); de efter granskning av sprak-de (WD och de.wikipedia "Kadamba") |
| Kalabhradynastin | Kalabhra dynasty | Kalabhra-Dynastie | Dinastía Kalabhra | Dynastie Kalabhra | 2026-12-04: Cliopatria/WD Q2572901; sv, de och es saknar etikett och artikel, egna avledningar (sv som Khaldjidynastin); en en.wikipedias titel (WD "Kalabhra"); fr fr.wikipedias titel |
| Norra Liang | Northern Liang | Nördliche Liang | Liang del Norte | Liang septentrional | 2026-12-04: Cliopatria/WD Q1539360 |
| Västra Qin | Western Qin | Westliche Qin | Qin Occidental | Qin occidental | 2026-12-04: Cliopatria/WD Q1668970 |
| Senare Liang | Later Liang | Spätere Liang | Liang Posterior | Liang postérieur | 2026-12-04: Cliopatria/WD Q2314869 (sv.wikipedia "Senare Liang (De sexton kungadömena)"); es saknar etikett, es.wikipedias titel utan tillägget; fr WD utan tillägget "(386-403)" |
| Antigoniderna | Antigonid dynasty | Antigoniden | Dinastía antigónida | Antigonides | 2026-12-04: Cliopatria (Antigonid Macedonia)/WD Q237325 (dynastin); es versal som es.wikipedias titel |
| Fenicien | Phoenicia | Phönizien | Fenicia | Phénicie | 2026-12-04: Cliopatria/WD Q41642; visas som stadsstäder (`areaKind` city-states, DasKrokodils ja 2026-12-04), typordet som för Grekiska stadsstater |
| Osrhoëniska riket | Osroene | Osrhoene | Osroena | Osroène | 2026-12-04: Cliopatria (Kingdom of Osroene)/WD Q237234 |
| Staten Han | Han (Warring States) | Staat Han | Estado de Han | État de Han | 2026-12-04: WD Q1574130 ("Han"; sv.wikipedia "Han (stat)"; es "Estado Han"); formen som Staten Lu; en en.wikipedias titel "Han (Warring States)" (WD "Han"). Cliopatrias id Q1968654 är Beylik of Saruhan |
| Staten Wey | Wey (state) | Staat Wey | Estado de Wey | État de Wey | 2026-12-04: Cliopatria/WD Q1147897 (sv "Weiguo", ingen sv-artikel; es och fr "Wei"); egen avledning med en.wikipedias stavning Wey ("Wey (state)") i samma form som Staten Jin, så att namnet skiljs från Staten Wei på alla språk |

Termer i rutorna Om kartan: *Beylik of Saruhan* (de *Beylik Saruhan*, es *beylicato de Saruhan*, fr *beylicat de Saruhan*), *Antigonid Macedonia* (Cliopatrias namn, oöversatt), *Kartago* (de *Karthago*, es *Cartago*, fr *Carthage*), *Nybabyloniska riket* (en *Neo-Babylonian Empire*, de *Neubabylonisches Reich*, es *Imperio neobabilónico*, fr *Empire néo-babylonien*), *Grekiska stadsstater*, *Chu*, *Staten Jin* och *Staten Wei* med gruppernas namn i `index.json`; *De sexton kungadömena* (en *the Sixteen Kingdoms*, de *die Sechzehn Königreiche*, es *los Dieciséis Reinos*, fr *les Seize Royaumes*), *Liangdynastin* (en *the Liang dynasty*, de *die Liang-Dynastie*, es *la dinastía Liang*, fr *la dynastie Liang*), *Assyriska riket* (en *Assyria*, de *Assyrisches Reich*, es *Imperio asirio*, fr *Empire assyrien*), *Egyptens tjugosjätte dynasti*, *Romarriket* (en/de/es/fr *Rome*, *Roms*, *Roma*), *Partherriket*, *Staten Song*, *Staten Zhao*, *Staten Qi*, *Senare Qin* och *Norra Wei* (en *Northern Wei*, de *Nördliche Wei-Dynastie*, es *dinastía Wei del Norte*, fr *dynastie Wei du Nord*) med gruppernas namn i `index.json`; *Byblos*, *Sidon* (es *Sidón*), *Tyros* (en *Tyre*, es *Tiro*, fr *Tyr*), *Qarnawu*, *Guzang*, *Wuwei* och *Shiji* på alla språk. Kontrolleras av sprak-* före release.

### 9.9 Medeltidens luckor, steg 3 omgång 3 (#645)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (artiklarna själva är inte öppnade, utom svenska Wikipedias "Silla" och "Khotan"). "versal" betyder att etiketten fick versal först (avsnitt 3); "egen" är en egen översättning där etikett och artikel saknas: Cliopatrias eller engelska Wikipedias namn med typordet översatt, som Khaldjidynastin och Kungariket Jaffna. Inte granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Västra Weidynastin | Western Wei | Westliche Wei-Dynastie | Dinastía Wei del Oeste | Dynastie Wei de l’Ouest | 2026-12-04: WD Q1143164 (sv, en; sv också sv.wikipedias titel); de, es och fr wikipediornas titlar som Norra Wei (WD "Westliche Wei", "Wei Occidental", "dynastie Wei de l'Ouest") |
| Östra Weidynastin | Eastern Wei | Östliche Wei-Dynastie | Dinastía Wei del Este | Dynastie Wei de l’Est | 2026-12-04: WD Q307069 (sv, en, es, fr); de de.wikipedias titel (WD "Östliche Wei") |
| Norra Qidynastin | Northern Qi | Nördliche Qi-Dynastie | Dinastía Qi del Norte | Dynastie Qi du Nord | 2026-12-04: WD Q1143524 (sv, en, es; fr versal); de de.wikipedias titel (WD "Nördliche Qi"), som Südliche Qi-Dynastie |
| Norra Zhoudynastin | Northern Zhou | Nördliche Zhou-Dynastie | Zhou del Norte | Dynastie Zhou du Nord | 2026-12-04: WD Q551067 (alla fem; es också es.wikipedias titel) |
| Chendynastin | Chen dynasty | Chen-Dynastie | Dinastía Chen | Dynastie Chen | 2026-12-04: WD Q62454 (sv, en, de; es och fr versal) |
| Kungariket Ganzhou | Ganzhou Uyghur Kingdom | Reich der Gansu-Uiguren | Reino uigur de Ganzhou | Ouïghours du Gansu | 2026-12-04: WD Q1000124 (de, fr; WD en "Gansu Uyghur Kingdom"); en en.wikipedias titel och Cliopatrias länk; sv egen efter Cliopatrias "Ganzhou Kingdom" (etikett och artikel saknas; Om kartan säger "det uiguriska Kungariket Ganzhou"); es egen som Reino Uigur de Qocho (etikett och artikel saknas). Wikidatas form (Gansu-Uiguren, "Gansu Uyghur Kingdom") och engelska Wikipedias (Ganzhou) avser samma rike: samma post Q1000124, med en.wikipedias "Ganzhou Uyghur Kingdom" och de.wikipedias "Reich der Gansu-Uiguren" som språklänkar |
| Asukaperiodens Japan | Asuka Japan | Japan in der Asuka-Zeit | Japón en el período Asuka | Japon de la période Asuka | 2026-12-04: WD Q210688 är perioden (sv "Asuka", de "Asuka-Zeit", es "Período Asuka", fr "période Asuka"); namnen bildade som Heianperiodens Japan; en Cliopatrias namn som Heian Japan |
| Naraperiodens Japan | Nara Japan | Japan in der Nara-Zeit | Japón en el período Nara | Japon de l’époque de Nara | 2026-12-04: WD Q189178 är perioden (sv "Naraperioden", de "Nara-Zeit", es "Período Nara", fr "époque de Nara"); namnen bildade som Heianperiodens Japan; en Cliopatrias namn. Tillagd efter historikerns granskning |
| Ashikaga-shogunatet | Ashikaga shogunate | Ashikaga-Shōgunat | Shogunato Ashikaga | Shogunat Ashikaga | 2026-12-04: WD Q1154406 (sv, en, es; fr versal); de egen som Kamakura-Shōgunat (etikett och artikel saknas) |
| Kungariket Khotan | Kingdom of Khotan | Königreich Khotan | Reino de Jotán | Royaume de Khotan | 2026-12-04: WD Q914898 (en, es, fr); de efter sprak-de-granskningen (WD och de.wikipedia "Königreich von Hotan"; avvikelsen är avsiktlig, Khotan som i Cliopatria och engelska Wikipedia); sv egen (etikett och artikel saknas), som Kungariket Jaffna |
| Enade Silla | Unified Silla | Vereinigtes Silla | Silla unificada | Silla unifié | 2026-12-04: WD Q715257 (es; WD en "Later Silla", fr "période Silla"); en en.wikipedias titel och Cliopatrias namn; fr efter fr.wikipedias titel "Période de Silla unifié"; sv och de egen (etikett och artikel saknas). Svenska Wikipedia har bara artikeln "Silla" (57 f.Kr.–935), så "Enade Silla" är ett eget val, en översättning av "Unified Silla" |

Termer i rutorna Om kartan: kejsarna och personerna (*Yuwen Hu*, *Gong*, *Gao Yang*, *Yuan Shanjian*, *Jing*, *Yang Jian*, *Chen Baxian*, *Gyeongsun*, *Wang Geon*) och orterna (*Jiankang*, *Ganzhou*, *Zhangye*, *Seorabeol*, *Gyeongju*, *Nara*) som i engelska Wikipedia på alla språk, utom *Kyoto* (de *Kyōto*, es *Kioto*); *Hexikorridoren* (en *Hexi Corridor*, de *Hexi-Korridor*, es *corredor de Hexi*, fr *corridor du Hexi*), *tanguterna* (de *Tanguten*, es *tangutos*, fr *Tangoutes*), *Ōninkriget* (en *Ōnin War*, de *Ōnin-Krieg*, es *guerra Ōnin*, fr *guerre d’Ōnin*), *Taklamakanöknen* (de *Taklamakan-Wüste*, es *desierto de Taklamakán*, fr *désert du Taklamakan*), *Yamatoriket* (en *the Yamato polity* som en.wikipedia, de *Yamato-Reich*, es *Estado de Yamato*, fr *État de Yamato*), *de senare tre kungadömenas tid* (en *Later Three Kingdoms period*, de *Zeit der späteren Drei Reiche*, es *período de los Tres Reinos Posteriores*, fr *période des Trois Royaumes postérieurs*) *Senare Baekje (Hubaekje)* (en *Later Paekche* som en.wikipedia, de *Später-Baekje*, es *Baekje Posterior*, fr *Baekje postérieur*; Hubaekje är den koreanska formen och står inom parentes) och *Taebong* på alla språk; orterna *Chengdu*, *Sichuan*, *Pyongyang* (de *Pjöngjang*, es *Pionyang*), *Wonsan* (de *Wŏnsan*), *Seoul* (es *Seúl*, fr *Séoul*), *Kaesong* (de *Kaesŏng*), *Sendai*, *Heijō-kyō*, *Nagaoka-kyō* och *Heian-kyō*; *Tarimbäckenet* (de *Tarimbecken*, es *cuenca del Tarim*, fr *bassin du Tarim*); personerna *Genmei* och *Kanmu*. Kontrolleras av sprak-* före release.

### 9.12 Medeltidens luckor, steg 3 omgång 4 (#645)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (artiklarna på andra språk än engelska är inte öppnade). "versal" betyder att etiketten fick versal först (avsnitt 3); "egen" är en egen översättning där etikett och artikel saknas: Cliopatrias eller engelska Wikipedias namn med typordet översatt, som Khaldjidynastin och Kungariket Jaffna. Inte granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Pandyas | Pandya dynasty | Pandya-Dynastie | Dinastía Pandya | Empire Pandya | 2026-12-04: WD Q844910 (sv, en, es; sv också sv.wikipedias titel); de efter sprak-de-granskningen (WD och de.wikipedia "Pandya"); fr fr.wikipedias titel (WD "Empire Pândya"). Två Cliopatria-poster (Pandya Dynasty, Pandya Empire) med samma id |
| Kungariket Ava | Kingdom of Ava | Königreich Ava | Reino de Ava | Royaume d’Ava | 2026-12-04: WD Q2500952 (de, es, fr; WD en "Ava Kingdom"); en en.wikipedias titel; sv egen (etikett och artikel saknas), som Kungariket Pagan |
| Kashmirsultanatet | Kashmir Sultanate | Sultanat Kaschmir | Sultanato de Cachemira | Sultanat du Cachemire | 2026-12-04: WD Q123027565 (en; es versal); sv, de och fr egen (etikett och artikel saknas), som Bengalsultanatet |
| Chandelariket | Chandela Empire | Chandella-Dynastie | Chandela | Chandela | 2026-12-04: WD Q2039087 (es, fr; WD en "Chandelas of Jejakabhukti"); de efter sprak-de-granskningen (WD och de.wikipedia "Chandella"; tyskan stavar Chandella, de andra språken Chandela); en en.wikipedias titel; sv egen efter en.wikipedias titel, som Kamarupariket |
| Gahadavaladynastin | Gahadavala dynasty | Gahadavala-Dynastie | Dinastía Gahadavala | Gahadavala | 2026-12-04: WD Q1147823 (fr; WD en "Gahadavala"); de efter sprak-de-granskningen (WD och de.wikipedia "Gahadavala"); en en.wikipedias titel; sv och es egen (etikett och artikel saknas) |
| Maukharidynastin | Maukhari dynasty | Maukhari-Dynastie | Dinastía Maukhari | Dynastie Maukhari | 2026-12-04: WD Q12448145 har bara en "Maukhari"; en Cliopatrias namn (en.wikipedias titel "Maukharis of Kannauj", artikelns första mening "The Maukhari dynasty"); sv, de, es och fr egen |
| Ghassaniderna | Ghassanids | Ghassaniden | Gasánidas | Ghassanides | 2026-12-04: WD Q733668 (sv, en, de, fr; es versal, också es.wikipedias titel) |
| Kartiderna | Kartids | Kartiden | Kartíes | Kert | 2026-12-04: WD Q1734616 (sv, en, de, fr; es versal); fr "Kert" är också fr.wikipedias titel |
| Hoysala | Hoysala Empire | Hoysala | Hoysala | Hoysala | 2026-12-04: WD Q466581 (alla fem; en.wikipedias titel är "Hoysala Kingdom") |
| Hertigdömet Bretagne | Duchy of Brittany | Herzogtum Bretagne | Ducado de Bretaña | Duché de Bretagne | 2026-12-04: WD Q71747 (en, de, es; sv och fr versal) |

Termer i rutorna Om kartan: personerna (*Chandradeva*, *Jayachandra*, *Iltutmish*, *Timur*, *Pir Ali*) som i engelska Wikipedia, med franska *Tamerlan* och spanska *Tamerlán*; kejsar *Maurikios* (en *Maurice*, de *Maurikios*, es *Mauricio*, fr *Maurice*); orterna *Madurai*, *Srinagar*, *Khajuraho*, *Kalinjar*, *Mahoba*, *Varanasi*, *Kannauj*, *Belur*, *Halebidu*, *Jabiyah* (de *Dschabiya*) och *Herat* (fr *Hérat*) på alla språk; *Hauran* (es *Haurán*) och *Golanhöjderna* (en *Golan Heights*, de *Golanhöhen*, es *Altos del Golán*, fr *plateau du Golan*); regionerna *Kashmirdalen* (en *Kashmir Valley*, de *Kaschmirtal*, es *valle de Cachemira*, fr *vallée du Cachemire*), *Övre Burma* (en *Upper Burma*, de *Oberburma*, es *Alta Birmania*, fr *Haute-Birmanie*), *Khorasan* (de *Chorasan*, es *Jorasán*, fr *Khorassan*), *Magadha*, *Levanten* (de *Levante*, es *Levante*, fr *Levant*) och *Yarmuk* (de *Jarmuk*, fr *Yarmouk*); *chakerna* (de *Chak*, es *los chak*, fr *les Chak*), *de senare guptas* (en *the Later Guptas*, de *die späteren Gupta*, es *los Guptas posteriores*, fr *les Gupta tardifs*), *chahamanas* (en *Chahamana*, es *chahamanas*), *Ilkhanatet* (de *Ilchanat*, es *Ilkanato*, fr *Ilkhanat*), *Västfrankiska riket* (en *West Francia*, de *Westfrankenreich*, es *Francia Occidental*, fr *Francie occidentale*), *Toungoo* på alla språk; rikesnamnen *Shanstaterna*, *Sasanidriket*, *Timuridriket*, *Mogulriket*, *Gurjara-Pratihara* (de och fr *Pratihara*/*Pratihâra* som gruppens namn) och *ghuriderna* som grupperna i `index.json`. Kontrolleras av sprak-* före release.

### 9.13 Medeltidens luckor, steg 3 omgång 5 (#645)

Grupperna i `data/empires/index.json`: De fem dynastierna och De tio rikena (907–979) och Sarbadarerna. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (artiklarna på andra språk än engelska är inte öppnade). "egen" är en egen översättning där etikett och artikel saknas, bildad som namnen på samma rad eller i samma serie (Han del Sur som WD es "Tang del Sur", Nördliches Han-Reich som WD de "Südliches Han-Reich"). Inte granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Senare Liangdynastin | Later Liang dynasty | Spätere Liang-Dynastie | Dinastía Liang posterior | Liang postérieurs | 2026-12-04: WD Q783489 (alla fem). sv.wikipedias titel "Senare Liang" är redan De sexton kungadömenas rike (`senare-liang`, fr "Liang postérieur" i singular), så etikettens dynastiform används |
| Senare Tangdynastin | Later Tang | Spätere Tang-Dynastie | Dinastía Tang posterior | Tang postérieurs | 2026-12-04: WD Q1143126 (alla fem; sv.wikipedias titel "Senare Tang") |
| Senare Jindynastin | Later Jin dynasty | Spätere Jin-Dynastie | Jin Posterior | Jin postérieurs | 2026-12-04: WD Q1154540 (alla fem; sv.wikipedias titel "Senare Jin (936–947)") |
| Senare Zhou | Later Zhou dynasty | Spätere Zhou-Dynastie | Dinastía Zhou tardía | Zhou postérieurs | 2026-12-04: WD Q1154556 (sv, en, de, fr; es versal; sv också sv.wikipedias titel, öppnad). Tillagd efter historikerns granskning |
| Senare Han | Later Han dynasty | Spätere Han-Dynastie | Dinastía Han posterior | Han postérieurs | 2026-12-04: WD Q1069829 (sv, en, de, fr; sv också sv.wikipedias titel); es egen som WD es "Dinastía Liang posterior" (etikett och artikel saknas) |
| Tidigare Shu | Former Shu | Früheres Shu-Reich | Shu anterior | Shu antérieur | 2026-12-04: WD Q571453 (alla fem) |
| Senare Shu | Later Shu | Späteres Shu-Reich | Shu posterior | Shu postérieurs | 2026-12-04: WD Q526507 (alla fem; fr.wikipedias titel "Shu postérieur") |
| Jingnan | Jingnan | Jingnan | Jingnan | Jingnan | 2026-12-04: WD Q1325075 (sv, en, fr); de och es samma namn (etikett och artikel saknas) |
| Norra Han | Northern Han | Nördliches Han-Reich | Han del Norte | Han du Nord | 2026-12-04: WD Q1141471 (sv, en, fr); de och es egen |
| Chu (De tio rikena) | Ma Chu | Ma Chu | Ma Chu | Chu (907-951) | 2026-12-04: WD Q1192347 har "Chu" (sv, en, fr), som redan är staten Chu före Kristus (`chu`); sv sv.wikipedias titel, fr fr.wikipedias titel, en en.wikipedias titel, de och es egen efter en.wikipedia (rutan Om kartan på tyska säger "Ma Chu" genomgående, efter sprak-de-granskningen) |
| Södra Han | Southern Han | Südliches Han-Reich | Han del Sur | Han du Sud | 2026-12-04: WD Q1198071 (sv, en, de, fr); es egen |
| Södra Tang | Southern Tang | Südliches Tang-Reich | Tang del Sur | Tang du Sud | 2026-12-04: WD Q1326742 (sv, en, es, fr); de egen |
| Wu (De tio rikena) | Wu (Ten Kingdoms) | Wu (Zehn Reiche) | Wu (Diez Reinos) | Wu (Dix Royaumes) | 2026-12-04: WD Q1323195 har "Wu" (sv, de, fr) och en "Yang Wu" (en.wikipedias titel); sv sv.wikipedias titel efter granskningen, så att namnet skiljs från Staten Wu (`staten-wu`) och Östra Wu (`ostra-wu`); de efter sprak-de-granskningen (de.wikipedias titel "Wu (Zehn Königreiche)"); en, es och fr egen med samma tillägg (en.wikipedia leder också från "Wu (Ten Kingdoms)") |
| Wuyue | Wuyue | Wuyue-Reich | Wuyue | Wuyue | 2026-12-04: WD Q1193822 (sv, en, de, fr); es samma namn |
| Min (De tio rikena) | Min (Ten Kingdoms) | Min (Zehn Reiche) | Min (Diez Reinos) | Min (Dix Royaumes) | 2026-12-04: WD Q1192067 har "Min" (sv, en, fr) och de "Min-Reich"; sv sv.wikipedias titel och en en.wikipedias titel efter granskningen, som Wu; de efter sprak-de-granskningen; es och fr egen med samma tillägg |
| Sarbadarerna | Sarbadars | Sarbadaren | Sarbadares | Sarbadârs | 2026-12-04: WD Q1931074 (en, de, fr); sv egen, bestämd plural som Kartiderna (etikett och artikel saknas); es egen |

Termer i rutorna Om kartan: *De fem dynastierna och De tio rikena* (en *Five Dynasties and Ten Kingdoms*, de *Fünf Dynastien und Zehn Reiche*, es *Cinco Dinastías y Diez Reinos*, fr *Cinq Dynasties et Dix Royaumes*); *Senare Zhou* (en *Later Zhou*, de *Spätere Zhou-Dynastie*, es *dinastía Zhou posterior*, fr *Zhou postérieurs*), *Liaodynastin*, *Songdynastin* och *Timuridriket* som grupperna i `index.json` (de *Song-Dynastie*, es *dinastía Song*, fr *dynastie Song*); *khitanerna* (de *Kitan*, es *kitanes*, fr *Khitans*); *de sexton prefekturerna* (en *Sixteen Prefectures*, de *Sechzehn Präfekturen*, es *Dieciséis Prefecturas*, fr *Seize Préfectures*); *Nanping* och *Norra Chu* (en *Northern Chu*, de *Nördliches Chu*, es *Chu del Norte*, fr *Chu du Nord*); *Södra Chu* (en *Southern Chu*, de *Südliches Chu*, es *Chu del Sur*, fr *Chu du Sud*) och *Södra Wu* (en *Southern Wu*, de *Südliches Wu*, es *Wu del Sur*, fr *Wu du Sud*); *Tĩnh Hải quân* och *Đại La* på alla språk; *Former Jin* (Cliopatrias namn, på alla språk), *jiedushi* och *Wuping* på alla språk; *Karakumöknen* (en *Karakum Desert*, de *Karakum-Wüste*, es *desierto de Karakum*, fr *désert du Karakoum*); personerna *Guo Wei* och *Zhao Kuangyin* som i engelska Wikipedia; orten *Ray* på alla språk; personerna *Shi Jingtang*, *Khwaja Ali-yi Mu’ayyad* och *Timur* (es *Tamerlán*, fr *Tamerlan*) som i engelska Wikipedia; orterna *Luoyang*, *Kaifeng*, *Bian*, *Daming*, *Taiyuan*, *Chengdu*, *Jingzhou*, *Changsha*, *Xingwang Fu*, *Jinling*, *Jiangdu*, *Yangzhou*, *Hangzhou*, *Fuzhou* och *Sabzevar* på alla språk, *Guangzhou* (es *Cantón*, fr *Canton*), *Nanjing* (es *Nankín*, fr *Nankin*), *Peking* (en *Beijing*, es *Pekín*, fr *Pékin*), *Hanoi* (es *Hanói*, fr *Hanoï*) och *Yangtze* (de *Jangtse*, es *Yangtsé*, fr *Yangzi Jiang*); provinserna *Shaanxi*, *Hebei*, *Shanxi*, *Sichuan*, *Hunan*, *Guangxi*, *Guangdong* (es *Cantón*), *Hainan*, *Zhejiang*, *Shanghai* (es *Shanghái*), *Jiangsu* och *Fujian*; *Khorasan* (de *Chorasan*, es *Jorasán*, fr *Khorassan*) som i 9.12. Kontrolleras av sprak-* före release.

### 9.14 Antikens luckor, steg 3 omgång 5 (#646)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (de engelska artiklarna är öppnade, de andra inte). "egen" är en egen översättning där etikett och artikel saknas. Inga av namnen är granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Wang Mangs interregnum | Xin dynasty | Xin-Dynastie | Dinastía Xin | Dynastie Xin | 2026-12-04: Cliopatria (Xin Dynasty)/WD Q504769 (sv också sv.wikipedias titel; fr versal som fr.wikipedia). Noten säger att dynastin heter Xin |
| Shu Han | Shu Han | Shu Han | Reino de Shu | Royaume de Shu | 2026-12-04: Cliopatria/WD Q320925 (sv, en, de; fr också fr.wikipedias titel); es egen efter es.wikipedias titel "Shu (reino)" (WD "Shu"), i samma form som fr |
| Tidigare Qin | Former Qin | Frühere Qin | Qin Anterior | Qin antérieur | 2026-12-04: Cliopatria/WD Q1471995 (alla fem, sv också sv.wikipedias titel) |
| Egyptens trettionde dynasti | Thirtieth Dynasty of Egypt | 30. Dynastie Ägyptens | Dinastía XXX de Egipto | XXXe dynastie égyptienne | 2026-12-04: Cliopatria/WD Q386303 (sv också sv.wikipedias titel); de i samma form som 26. Dynastie Ägyptens (WD "30. Dynastie"); es versal som es.wikipedia |
| Nandariket | Nanda Empire | Nandareich | Imperio Nanda | Empire Nanda | 2026-12-04: Cliopatria/WD Q949268 (alla fem, sv också sv.wikipedias titel) |
| Kanva | Kanva dynasty | Kanva-Dynastie | Dinastía Kanva | Dynastie Kanva | 2026-12-04: Cliopatria/WD Q784974 (en, es); sv egen (etikett och artikel saknas), dynastins namn utan typord som Sunga och Satavahana; de i samma form som Pallava-Dynastie (WD "Kanva", de.wikipedia "Kanva (Dynastie)"); fr i samma form som Dynastie Pallava (WD "Kanva", fr.wikipedia "Dynastie des Kanva") |
| Indo-partiska riket | Indo-Parthian kingdom | Indo-Parthisches Königreich | Reino indo-parto | Royaume indo-parthe | 2026-12-04: Cliopatria (Indo-Parthians)/WD Q1255614 (en, de, fr; es versal); sv egen (etikett och artikel saknas), i samma form som Indo-grekiska riken |
| Tidigare Yan | Former Yan | Frühere Yan | Yan Anterior | Yan antérieur | 2026-12-04: Cliopatria/WD Q1472004 (sv, en, de, fr); es es.wikipedias titel (WD "Mujong"), som i 9.8 |
| Tidigare Zhao | Han-Zhao | Han-Zhao | Han-Zhao | Zhao antérieur | 2026-12-04: Cliopatria (Former Zhao)/WD Q1574107; sv sv.wikipedias titel (WD "Han Zhao"; noten nämner båda); en en.wikipedias titel (WD "Han Zhao"); de, es och fr WD |
| Cheng Han | Cheng Han | Cheng Han | Cheng Han | Cheng Han | 2026-12-04: Cliopatria/WD Q1069905 (alla fem) |
| Tidigare Liang | Former Liang | Frühere Liang | Liang Anterior | Liang antérieur | 2026-12-04: Cliopatria/WD Q943392 (sv, en, de, fr); es saknar etikett, es.wikipedias titel |
| Galliska imperiet | Gallic Empire | Gallisches Sonderreich | Imperio galo | Empire des Gaules | 2026-12-04: Cliopatria/WD Q273025 (sv, en, es, fr); de de.wikipedias titel (WD "Imperium Galliarum") |

Termer i rutorna Om kartan: *Hanriket* (en *the Han dynasty*, de *die Han-Dynastie*, es *la dinastía Han*, fr *la dynastie Han*), *Cao Wei*, *Senare Yan* (de *Spätere Yan*, es *Yan Posterior*, fr *Yan postérieur*), *Jindynastin (266–420)* (en *the Jin dynasty (266–420)*, de *die Jin-Dynastie (266–420)*, es *la dinastía Jin (266–420)*, fr *la dynastie Jin (266–420)*), *Makedoniska riket* (en *the Macedonian Empire*, de *das Makedonische Reich*, es *el Imperio macedonio*, fr *l’Empire macédonien*) och *Kushanriket* (en *the Kushans*, de *die Kuschana*, es *los kushán*, fr *les Kouchans*) med gruppernas namn; *De sexton kungadömena* som i 9.10; *Senare Zhao* (en *Later Zhao*, de *die Spätere Zhao*, es *Zhao Posterior*, fr *les Zhao postérieurs*; gruppen finns på kartan från omgång 6, se 9.16); *Satavahana* (de *Shatavahana* som gruppens namn, es *los Satavahana*, fr *les Satavahana*); *Röda ögonbrynen* (en *the Red Eyebrows*, de *die Roten Augenbrauen*, es *las Cejas Rojas*, fr *les Sourcils rouges*); *Britannien* (en *Britannia*, de *Britannien*, es *Britania*, fr *la Bretagne*) och *Hispania* (de *Hispanien*, es *Hispania*, fr *l’Hispanie*); *Vindhyabergen* (en *the Vindhya Range*, de *das Vindhyagebirge*, es *los montes Vindhya*, fr *les monts Vindhya*); personerna *Wang Mang*, *kejsar Ping* (en *Emperor Ping*, de *Kaiser Ping*, es *el emperador Ping*, fr *l’empereur Ping*), *Artaxerxes III* (de *Artaxerxes III.*, es *Artajerjes III*, fr *Artaxerxès III*), *Nektanebo II* (en/es *Nectanebo II*, de *Nektanebos II.*, fr *Nectanébo II*), *Liu Xiu* och *kejsar Guangwu av Han* (en *Emperor Guangwu of Han*, de *Kaiser Guangwu von Han*, es *emperador Guangwu de Han*, fr *empereur Guangwu des Han*), *Fu Jiān*, *Aurelianus* (en/de *Aurelian*, es *Aureliano*, fr *Aurélien*) och *Tetricus I* (de *Tetricus I.*, es *Tétrico I*, fr *Tétricus Ier*); orterna *Chang’an*, *Chengdu*, *Sebennytos* (es *Sebenito*), *Pataliputra*, *Vidisha*, *Besnagara*, *Taxila*, *Sakastan* (es *Sakastán*), *Punjab* (es *Punyab*, fr *Pendjab*), *Odisha*, *Liaoning*, *Luoyang*, *Jicheng*, *Jinzhou*, *Longcheng*, *Ji*, *Ye*, *Linfen*, *Guzang*, *Wuwei*, *Köln* (en/fr *Cologne*, es *Colonia*), *Trier* (es *Tréveris*, fr *Trèves*) och *Châlons* som i engelska Wikipedia på övriga språk. Kontrolleras av sprak-* före release.

### 9.16 Antikens luckor, steg 4 omgång 6 (#646)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (de engelska artiklarna är öppnade, de andra inte). "egen" är en egen översättning där etikett och artikel saknas. Inga av namnen är granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Senare Zhao | Later Zhao | Spätere Zhao | Zhao Posterior | Zhao postérieur | 2026-12-04: Cliopatria/WD Q2314907 (alla fem, sv också sv.wikipedias titel) |
| Kungariket Pergamon | Kingdom of Pergamon | Pergamenisches Reich | Reino de Pérgamo | Royaume de Pergame | 2026-12-04: Cliopatria/WD Q2022162 (en, de, es; fr versal som Royaume de Bithynie); sv egen (etikett och artikel saknas), i samma form som Kungariket Bithynien |
| Haryankadynastin | Haryanka dynasty | Haryanka-Dynastie | Dinastía Haryanka | Dynastie Haryanka | 2026-12-04: Cliopatria (Magadha - Haryanka dynasty)/WD Q12459974 (bara en); sv, de, es och fr egen, i samma form som Kalabhradynastin |
| Lazica | Lazica | Lasika | Lázica | Royaume de Lazique | 2026-12-04: Cliopatria/WD Q136884 (alla fem; fr versal som fr.wikipedias titel); de Lasika är både WD-etikett och de.wikipedias titel, Lazika bara ett alias i Wikidata |
| Qataban | Qataban | Königreich Qataban | Reino de Qataban | Royaume de Qataban | 2026-12-04: Cliopatria/WD Q748595 (sv, en; WD de, es och fr "Qataban"); de, es och fr med typordet som Saba och Ma'in |
| Norra Yan | Northern Yan | Nördliche Yan | Yan del Norte | Yan septentrional | 2026-12-04: Cliopatria/WD Q2006864 (sv, en, fr); es es.wikipedias titel; de i samma form som Nördliche Liang (WD "Nördliches Yan-Reich") |
| Västra Yan | Western Yan | Westliche Yan | Yan Occidental | Yan occidental | 2026-12-04: Cliopatria/WD Q1149230 (sv, en); de, es och fr egen, i samma form som Västra Qin |
| Kommagene | Commagene | Kommagene | Reino de Comagene | Royaume de Commagène | 2026-12-04: Cliopatria (Kingdom of Commagene)/WD Q332137 (sv, de, es; fr versal); en en.wikipedias titel (WD "Kingdom of Commagene") |
| Kolchis | Colchis | Kolchis | Cólquida | Colchide | 2026-12-04: Cliopatria/WD Q183150 (alla fem) |
| Illyriska kungariket | Illyrian kingdom | Illyrisches Königreich | Reino ilirio | Royaume illyrien | 2026-12-04: Cliopatria (Illyrian Kingdom)/WD Q16084290 (en, es versal); sv, de och fr egen (etikett och artikel saknas) |

Termer i rutorna Om kartan: *De sexton kungadömena* som i 9.10; *Tidigare Liang*, *Jindynastin (266–420)*, *Senare Yan*, *Senare Qin*, *Seleukidriket* (de *Seleukidenreich*, es *Imperio seléucida*, fr *Empire séleucide*), *Kungariket Kappadokien*, *Shaishunaga-dynastin*, *Sasanidriket* (de *Sasanidenreich*, es *Imperio sasánida*, fr *Empire sassanide*), *Hunnerna*, *Saba*, *Rouran Khaganate* (de/es *Rouran*, fr *Khaganat Rouran*), *Kungariket Armenien* (de *Großarmenien*) och *Antigoniderna* med gruppernas namn; *Romerska kejsardömet* (en *the Roman Empire*, de *das Römische Kaiserreich*, es *el Imperio romano*, fr *l’Empire romain*), *Romerska republiken* (en *the Roman Republic*, de *die Römische Republik*, es *la República romana*, fr *la République romaine*) och *provinsen Asia* (en *the province of Asia*, de *Provinz Asia*, es *provincia de Asia*, fr *province d’Asie*); *Magadha* och *Mahavamsa* på alla språk; personerna *Attalos III* (en *Attalus III*, de *Attalos III.*, es *Átalo III*, fr *Attale III*), *Eumenes III Aristonikos* (en *Eumenes III Aristonicus*, de *Eumenes III. Aristonikos*, es *Eumenes III Aristónico*, fr *Eumène III Aristonicos*), *Caligula* (es *Calígula*), *Antiochos IV* (en *Antiochus IV*, de *Antiochos IV.*, es *Antíoco IV*), *Vespasianus* (en/de *Vespasian*, es *Vespasiano*, fr *Vespasien*), *Agron*, *Teuta*, *Gentius* och *Ran Min*; stammen *ardiaei* (sv *riket som stammen ardiaei styrde*, en *the kingdom of the Ardiaei*; namnet som i engelska Wikipedia på alla språk); *exonym* (de *Exonym*, es *exónimo*, fr *exonyme*) och *Egrisi*; *faktarutan* (en *the infobox*, de *die Infobox*, es *la ficha*, fr *l’infobox*) och *tronpretendent* (en *pretender*, de *Thronprätendent*, es *pretendiente al trono*, fr *prétendant au trône*); orterna *Rhizon*, *Risan*, *Ye*, *Xiangguo*, *Xingtai*, *Pergamon* (es *Pérgamo*, fr *Pergame*), *Rajagriha*, *Rajgir*, *Pataliputra*, *Archaeopolis* (es *Arqueópolis*, fr *Archéopolis*), *Nokalakevi*, *Timna*, *Longcheng*, *Zhangzi*, *Chang’an*, *Samosata* (es *Samósata*, fr *Samosate*), *Aea*, *Kutaisi* (de *Kutaissi*, fr *Koutaïssi*) och *Scodra* (es *Escodra*) som i engelska Wikipedia eller Wikidata på övriga språk. Kontrolleras av sprak-* före release.

### 9.15 Medeltidens luckor, steg 3 omgång 6 (#645)

Grupperna i `data/empires/index.json`: kandidaterna som väntade i omgång 5. "WD" är Wikidatas etikett (Special:EntityData 2026-12-04); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (artiklarna på andra språk än engelska är inte öppnade). "versal" betyder att etiketten fick versal först (avsnitt 3); "egen" är en egen översättning där etikett och artikel saknas, bildad som namnen i 9.12 och 9.13. Inte granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Sammadynastin | Samma dynasty | Samma-Dynastie | Dinastía Samma | Dynastie Samma | 2026-12-04: WD Q27260 (en; de "Samma Dynastie" med bindestreck enligt praxis; fr versal); sv egen som Khaldjidynastin, es egen (etikett och artikel saknas) |
| Kungariket Sicilien | Kingdom of Sicily | Königreich Sizilien | Reino de Sicilia | Royaume de Sicile | 2026-12-04: WD Q188586 (alla fem; fr versal; sv också sv.wikipedias titel) |
| Karamaniderna | Karamanids | Karamaniden | Karamánidas | Karamanides | 2026-12-04: WD Q1469100 (en, fr; es versal, också es.wikipedias titel); sv egen, bestämd plural som Kartiderna; de egen som Kartiden (WD de "Karaman", som också är staden; de.wikipedias titel "Karaman (Beylik)") |
| Kejsardömet Nicaea | Empire of Nicaea | Kaiserreich Nikaia | Imperio de Nicea | Empire de Nicée | 2026-12-04: WD Q181254 (alla fem; sv också sv.wikipedias titel). Bysantinska rikets ruta Om kartan säger *Nikaia* på svenska; namnet här är Wikidatas och svenska Wikipedias |
| Kungariket Hanthawaddy | Hanthawaddy Kingdom | Königreich Hanthawaddy (Pegu) | Reino de Hanthawaddy | Royaume d’Hanthawaddy | 2026-12-04: WD Q1572529 (en; fr versal; en.wikipedias titel "Hanthawaddy kingdom"); de efter sprak-de-granskningen som Königreich Ava, med WD "Pegu" och de.wikipedias titel "Pegu (Reich)" inom parentes; rutan Om kartan säger "Königreich Hanthawaddy (Pegu)"; sv och es egen som Kungariket Ava och Reino de Ava |
| Lan Na | Lan Na | Lan Na | Lanna | Lanna | 2026-12-04: WD Q1059707 (de; es och fr "Lanna"; WD en "Lanna", en.wikipedias titel "Lanna Kingdom"); sv och en som Cliopatrias namn och en.wikipedias kortnamn (common_name "Lan Na") och som rutan Om kartan för Hariphunchai; svensk artikel saknas (ingen sv-länk i Wikidata) |
| Vita horden | White Horde | Weiße Horde | Horda Blanca | Horde blanche | 2026-12-04: WD Q2553863 (en, de, es, fr); sv egen som Gyllene horden (etikett och artikel saknas) |
| Blå horden | Blue Horde | Blaue Horde | Horda Azul | Horde bleue | 2026-12-04: WD Q644979 (en, de, es, fr); sv egen som Gyllene horden (etikett och artikel saknas) |
| Svebiska riket | Kingdom of the Suebi | Königreich der Sueben | Reino suevo | Royaume suève | 2026-12-04: WD Q1048918 (en, de, es; fr versal); sv sv.wikipedias titel (WD sv "Suebiernas kungarike"); de "Suebenreich" är en giltig synonym (sprak-de-granskningen) |

Termer i rutorna Om kartan: *Delhisultanatet* (en *the Delhi Sultanate*, de *das Sultanat von Delhi*, es *el Sultanato de Delhi*, fr *le sultanat de Delhi*), *Arghundynastin* (en *the Arghun dynasty*, de *die Arghun-Dynastie*, es *la dinastía Arghun*, fr *la dynastie Arghun*), *sammas* (de *die Samma*, es *los samma*, fr *les Samma*); *Sindh* (fr *Sind*), *Samanagar* och *Thatta* på alla språk; *den sicilianska aftonsången* (en *the Sicilian Vespers*, de *die Sizilianische Vesper*, es *las Vísperas sicilianas*, fr *les Vêpres siciliennes*), *anjouerna* (en *the Angevins*, de *die Anjou*, es *los Anjou*, fr *les Angevins*), *Kungariket Neapel* (en *the Kingdom of Naples*, de *Königreich Neapel*, es *Reino de Nápoles*, fr *royaume de Naples*), *Peter III av Aragonien* (en *Peter III of Aragon*, de *Peter III. von Aragón*, es *Pedro III de Aragón*, fr *Pierre III d’Aragon*), *Barcelonas hus* (en *the House of Barcelona*, de *das Haus Barcelona*, es *la casa de Barcelona*, fr *la maison de Barcelone*), *Palermo* (fr *Palerme*); *beylik* (de *Fürstentum (Beylik)* första gången, es *beylicato*, fr *beylicat*), *Larende*, *Ermenek*, *Konya*, *Silifke* och *Karaman* på alla språk; *det fjärde korståget* (en *the Fourth Crusade*, de *der Vierte Kreuzzug*, es *la Cuarta Cruzada*, fr *la quatrième croisade*), *Nicaea* (de *Nikaia*, es *Nicea*, fr *Nicée*) och *İznik*, *Nymphaion* (es *Ninfeo*) och *Kemalpaşa*, *Konstantinopel* (en *Constantinople*, es *Constantinopla*); *Nedre Burma* (en *Lower Burma*, de *Niederburma*, es *Baja Birmania*, fr *Basse-Birmanie*), *Martaban*, *Mottama*, *Donwun*, *Pegu* (fr *Pégou*), *Bago*, *Taungoo* och *Irrawaddydeltat* (en *the Irrawaddy Delta*, de *das Irrawaddy-Delta*, es *el delta del Irrawaddy*, fr *le delta de l’Irrawaddy*); *Chiang Mai*, *Burma* (de *Birma*, es *Birmania*, fr *Birmanie*) och *Siam*; *Jochi* (fr *Djötchi*), *jochiderna* (en *the Jochids*, de *die Dschötschiden*, es *los jochidas*, fr *les Djötchides*), *de stora oroligheterna* (en *the Great Troubles*, de *die Große Unruhe*, es *la Gran Agitación*, fr *les grands troubles*), *Orda*, *ulus* (fr *oulous*), *Toqtamysh* (en/es *Toqtamish*, de *Toqtamisch*, fr *Toqtamich*) och *Batu* som i engelska Wikipedia; *Balchasjsjön* (en *Lake Balkhash*, de *Balchaschsee*, es *lago Baljash*, fr *lac Balkhach*), *Sighnaq*, *Syr-Darja* (en *Syr Darya*, de *Syrdarja*, es *Sir Daria*, fr *Syr-Daria*), *Uralfloden* (en *the Ural River*, de *der Ural-Fluss*, es *el río Ural*, fr *l’Oural (le fleuve)*), *Donau* (en *the Danube*, es *el Danubio*, fr *le Danube*), *Sarai* (fr *Saraï*), *Volga* (de *Wolga*), *Krim* (en *Crimea*, es *Crimea*, fr *Crimée*); *Moskvariket* (en *the Grand Principality of Moscow*, de *das Großfürstentum Moskau*, es *el Gran Principado de Moscú*, fr *la grande-principauté de Moscou*), *Gyllene horden* (de *die Goldene Horde*, es *la Horda de Oro*, fr *la Horde d’or*) och övriga riken som grupperna i `index.json`; *sveberna* (en *the Suebi*, de *die Sueben*, es *los suevos*, fr *les Suèves*), *visigoterna* (en *the Visigoths*, de *die Westgoten*, es *los visigodos*, fr *les Wisigoths*), *Gallaecia* (fr *Gallécie*) och *Braga* på alla språk. Kontrolleras av sprak-* före release.

### 9.18 Antikens luckor, steg 4 omgång 7 (#646)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-05); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (de engelska artiklarna är öppnade, de andra inte). "egen" är en egen översättning där etikett och artikel saknas. Inga av namnen är granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Kungariket Sophene | Kingdom of Sophene | Königreich Sophene | Reino de Sofene | Royaume de Sophène | 2026-12-05: Cliopatria/WD Q2626105 (en, es; fr versal som Royaume de Pergame); sv och de egen (etikett och artikel saknas), i samma form som Kungariket Pergamon och Königreich Bithynien |
| Thrakiska kungariket | Thracian kingdom | Thrakisches Königreich | Reino sapeo de Tracia | Royaume thrace | 2026-12-05: WD Q104834466 (es också es.wikipedias titel; WD en "Thracian kingdom (Roman vassal state)", en.wikipedia "Sapaean kingdom", vars första mening säger "Thracian kingdom, also called the Sapaean kingdom"); sv, de och fr egen, i samma form som Illyriska kungariket. Cliopatrias namn Thracian Kingdom; Cliopatrias id Q104815700 är en förgreningssida. Krockar inte med Odrysiska riket |
| Tarumanagara | Tarumanagara | Tarumanagara | Tarumanagara | Royaume de Tarumanagara | 2026-12-05: Cliopatria/WD Q2247225 (sv, en; fr WD och fr.wikipedias titel); de och es saknar etikett, originalnamnet |
| Rugiland | Rugiland | Rugiland | Rugiland | Rugilande | 2026-12-05: Cliopatria/WD Q872644 (en, de, fr); sv och es saknar etikett och artikel, originalnamnet som i en och de |
| Staten Teng | Teng (state) | Staat Teng | Estado de Teng | État de Teng | 2026-12-05: Cliopatria (Teng)/WD Q1356151 (WD "Teng"); typordet som Staten Lu och Staten Zheng; en en.wikipedias titel |
| Kosala | Kosala | Kosala | Kosala | Kosala | 2026-12-05: Cliopatria (Janapada of Kosala)/WD Q756854 (alla fem, sv också sv.wikipedias titel) |
| Surasena | Surasena | Surasena | Surasena | Surasena | 2026-12-05: Cliopatria (Janapada of Surasena)/WD Q1330149 (en, es); sv, de och fr saknar etikett och artikel, originalnamnet |
| Panchala | Panchala | Panchala | Panchala | Panchala | 2026-12-05: Cliopatria (Janapada of Pañcāla)/WD Q558603 (de, es, fr; WD en "Pancala", en.wikipedia "Panchala"); sv saknar etikett och artikel, originalnamnet som i en.wikipedias titel |

Termer i rutorna Om kartan: *Seleukidriket* (en *Seleucid Empire*, de *Seleukidenreich*, es *Imperio seléucida*, fr *Empire séleucide*; gruppen saknar tyskt namn i index.json), *Rom* (kort för gruppen Rom: kungadöme, republik, kejsardöme och Bysans; en *Rome*, de *Rom*, es *Roma*, fr *Rome*), *Odrysiska riket* (en *Odrysian Kingdom*, de *Odrysenreich*, es *Reino de los odrisios*, fr *Royaume des Odryses*), *Grekiska stadsstater* (en *Greek city-states*, de *Griechische Stadtstaaten*, es *Ciudades-estado griegas*, fr *Cités-États grecques*), *Ptolemaiska riket* (de *Ptolemäisches Königreich*, es *Egipto tolemaico*, fr *Royaume ptolémaïque*), *Staten Song* och *Staten Lu* med gruppernas och delarnas namn; *Armenien* och *Kappadokien* (en *Cappadocia*, de *Kappadokien*, es *Capadocia*, fr *Cappadoce*); *mahajanapadas* (en/de *Mahajanapadas*, es/fr *mahajanapadas*); *sapaeerna* och *det sapaeiska kungariket* (en *the Sapaeans*, *the Sapaean kingdom*; de *die Sapäer*, *sapäisches Königreich*; es *los sapeos*, *reino sapeo*; fr *les Sapéens*, *royaume sapéen*); *rugiernas kungarike* (en *the kingdom of the Rugii*, de *das Königreich der Rugier*, es *el reino de los rugios*, fr *le royaume des Ruges*) och *hunnerna* (en *the Huns*, de *die Hunnen*, es *los hunos*, fr *les Huns*); *slaget vid Actium* (en *the Battle of Actium*, de *die Schlacht bei Actium*, es *la batalla de Accio*, fr *la bataille d’Actium*); personerna *Tigranes II den store* (en *Tigranes II the Great*, de *Tigranes II. der Große*, es *Tigranes II el Grande*, fr *Tigrane II le Grand*), *Sohaemus av Emesa* (en *Sohaemus of Emesa*, de *Sohaemus von Emesa*, es *Sohaemus de Emesa*, fr *Sohaemus d’Émèse*), *kejsar Claudius* (es *el emperador Claudio*, fr *l’empereur Claude*), *Flaccitheus*, *Feletheus*, *Odoaker* (en *Odoacer*, es *Odoacro*, fr *Odoacre*) *kung Goujian* (en *King Goujian*, de *König Goujian*, es *el rey Goujian*, fr *le roi Goujian*), *kung Zhugou* och *kung Kang av Song* (en *King Kang of Song*, de *König Kang von Song*, es *el rey Kang de Song*, fr *le roi Kang de Song*), *Cotys I* (de *Kotys I.*, es *Cotis I*, fr *Cotys Ier*), *Manikmaya*, *Suryawarman* och *Wretikandayun*; *en odrysisk-astaisk kungaätt* (en *an Odrysian-Astaean royal family*, de *eine odrysisch-astäische Königsfamilie*, es *una familia real odrisia-astea*, fr *une famille royale odryse-astéenne*); staterna *Yue* och *Song* och riket *Srivijaya*; rikena *Kendan*, *Sunda Sambawa* (i Wikipedia också *Sunda Sembawa*) och *Galuh*; orterna *Arsamosata*, *Karkathiokerta* (en/es/fr *Carcathiocerta*), *Bizye*, *Vize*, *Thrakien* (en *Thrace*, de *Thrakien*, es *Tracia*, fr *la Thrace*), *Sundapura*, *norra Jakarta* (en *North Jakarta*, de *Nord-Jakarta*, es *Yakarta Septentrional*, fr *Jakarta nord*), *Bekasi*, *Nedao* (fr *la Nedao*), *Donau* (en *the Danube*, de *Donau*, es *Danubio*, fr *le Danube*), *Vindobona* och *Wien* (en *Vienna*, es *Viena*, fr *Vienne*), *Tengzhou*, *Shravasti*, *Ayodhya*, *Mathura*, *Ahichatra*, *Kampil*, *Kannauj* och *Kanyakubja*, *Bogor*, *Jakarta* (es *Yakarta*) och *Garut* som i engelska Wikipedia eller Wikidata på övriga språk; *västra Java* (en *western Java*, de *im Westen Javas*, es *el oeste de Java*, fr *l’ouest de Java*); *Egeiska havet* (en *the Aegean Sea*, de *die Ägäis*, es *el mar Egeo*, fr *la mer Égée*), *Marmarasjön* (en *the Sea of Marmara*, de *das Marmarameer*, es *el mar de Mármara*, fr *la mer de Marmara*) och *Svarta havets kust* (en *the Black Sea coast*, de *die Schwarzmeerküste*, es *la costa del mar Negro*, fr *la côte de la mer Noire*); regionerna *Awadh* (fr *la région d’Awadh*) och *Braj* (fr *la région du Braj*), floderna *Gomti*, *Sarpika*, *Sadanira (Gandaki)* och *Yamuna* (de *die Yamuna*, fr *la Yamuna*) samt *Nepalbergen* (en *the Nepal Hills*, de *die Berge Nepals*, es *las colinas de Nepal*, fr *les collines du Népal*). Ytuppgiften i alla åtta rutorna: *Ytuppgiften/Ytuppgifterna kommer från Cliopatria; den förenklade ytan på kartan avviker med upp till cirka N procent* (en *per cent*, de *Prozent*, es *%*, fr *pour cent*). Tyska: *eines der Mahajanapadas* behålls (inte *ein Mahajanapada*), eftersom genus för lånordet inte är fastlagt i tyskan och genitivformen slipper välja. Rutornas första spann efter vår tideräkning får era-markör: *367–673 e.Kr.* (en *AD 367–673*, de *367–673 n. Chr.*, es *367–673 d. C.*, fr *367–673 apr. J.-C.*). Kontrolleras av sprak-* före release.

### 9.20 Antikens luckor, steg 4 omgång 8 (#646)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-05); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (de engelska artiklarna är öppnade, de andra inte, utom att de.wikipedia "Burgundenreich" är öppnad och är en omdirigering till "Burgunden"). "egen" är en egen översättning där etikett och artikel saknas. Västra Chu på tyska är rättat efter sprak-de-granskningen.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Burgundernas kungarike | Kingdom of the Burgundians | Burgundenreich | Reino de los burgundios | Royaume des Burgondes | 2026-12-05: Cliopatria (Burgundian Kingdom)/WD Q13590051 (sv, en; fr versal, också fr.wikipedias titel); de egen efter tysk praxis (WD "Burgundische Königreiche" i plural, ingen de-artikel; "Burgundenreich" är en omdirigering i de.wikipedia); es i singular (WD och es.wikipedia "Reinos de los burgundios" i plural) |
| Västra Chu | Western Chu | Westliches Chu | Chu Occidental | Chu occidental | 2026-12-05: WD Q13414776 (en, fr "Chu Occidental" med gemen som Qin occidental); sv och es egen i samma form som Västra Qin (etikett och artikel saknas); de egen med neutrum, eftersom Chu är neutralt (sprak-de-granskningen) |
| Avanti | Avanti | Avanti | Reino de Avanti | Royaume d’Avanti | 2026-12-05: Cliopatria (Janapada of Avanti)/WD Q4827705 (en; es, fr versal); sv och de egen, namnet utan typord (etikett och artikel saknas) |
| Matsya | Matsya | Matsya | Matsia | Royaume de Matsya | 2026-12-05: Cliopatria (Janapada of Matsya)/WD Q2665398 (en, es); fr med "de" som Royaume de Pergame (WD "royaume Matsya"); sv och de egen, namnet utan typord |
| Minoiska kulturen | Minoan civilization | Minoische Kultur | Civilización minoica | Civilisation minoenne | 2026-12-05: Cliopatria/WD Q134178 (alla fem; es och fr versal; sv också sv.wikipedias titel). Kulturområde (areaKind culture) som Mykenska kulturen |

Termer i rutorna Om kartan: *Västromerska riket* och *Östgoternas rike* med gruppernas namn; *Frankerriket* (en *Francia*, de *das Frankenreich*, es *Francia*, fr *la Francie*), *Sapaudia* på alla språk, *Genèvesjön* (en *Lake Geneva*, de *der Genfersee*, es *el lago Lemán*, fr *le lac Léman*), *Neuchâtel* (de *Neuenburg*); *de arton kungarikena* (en *the Eighteen Kingdoms*, de *die Achtzehn Königreiche*, es *los Dieciocho Reinos*, fr *les Dix-huit Royaumes*), *Chu–Han-kriget* (en *the Chu–Han Contention*, de *der Chu-Han-Krieg*, es *la disputa Chu-Han*, fr *la guerre Chu-Han*), *Minyue* (de *Min-Yue*) och *Handynastin* (de *die Han-Dynastie*); *mahajanapadas* (en *the Mahajanapadas*, de *die Mahajanapadas*), *Malwa*, *Vindhyabergen* (en *the Vindhya mountains*, de *das Vindhyagebirge*, es *los montes Vindhya*, fr *les monts Vindhya*), *Ujjayini*, *Mahishmati*, *Viratanagara* och *Bairat* på alla språk; *de mykenska grekerna* (en *the Mycenaean Greeks*, de *die mykenischen Griechen*, es *los griegos micénicos*, fr *les Grecs mycéniens*), *Thera* (fr *Théra*). Efter granskningen: *Visigotiska riket* (de *Westgotenreich*, es *Reino visigodo*, fr *Royaume des Wisigoths*) och *Staten Qi* (en *the Qi state*, de *Staat Qi*, es *Estado de Qi*, fr *État de Qi*) med gruppernas namn; *Frankerriket under merovingerna* (polityns namn; en *the Merovingian Empire*, de *das Merowingerreich*, es *el Imperio merovingio*, fr *l’Empire mérovingien*, egna, eftersom polityn bara har sv och en); *Borbetomagus*, *Genava* och *Lugdunum* på alla språk; *Hangzhou* på alla språk; *Knossos* (es *Cnosos*, fr *Cnossos*, WD).

### 9.17 Medeltidens luckor, steg 3 omgång 7 (#645)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-05); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (de engelska artiklarna är öppnade, de andra inte). "versal" betyder att etiketten fick versal först (avsnitt 3); "egen" är en egen översättning där etikett och artikel saknas, bildad som Khaldjidynastin och Kartiderna. Inte granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Pushyabhutidynastin (Harshas rike) | Pushyabhuti dynasty (Harsha’s empire) | Pushyabhuti-Dynastie (Harshas Reich) | Dinastía Vardhana (Imperio de Harsha) | Dynastie Pushyabhuti (empire de Harsha) | 2026-12-05: WD Q28109312 (en; es också es.wikipedias titel) med tillägget i parentes efter granskningen, eftersom ytan är Harshas rike 612–646; sv, de och fr egen. Cliopatrias post heter Harsha's Empire och har id:t för kejsaren Harsha; dynastin kallas också Vardhana (engelska Wikipedia), och rutan Om kartan på spanska säger "dinastía Pushyabhuti (Vardhana)" |
| Varmandynastin (Kannauj) | Varman dynasty of Kannauj | Varman-Dynastie (Kannauj) | Dinastía Varman (Kannauj) | Dynastie Varman (Kannauj) | 2026-12-05: WD Q104880990 (bara en; en.wikipedias titel "Varman dynasty (Kannauj)"); sv, de, es och fr egen, med orten i parentes så att namnet skiljs från andra Varmandynastier |
| Dabuyiderna | Dabuyid dynasty | Dabuyiden | Dinastía dabúyida | Dabwaïhides | 2026-12-05: WD Q2816439 (en, de, fr; es versal, es.wikipedias titel "Dinastía dabuyí"); sv egen, bestämd plural som Kartiderna |
| Silla | Silla | Silla | Silla | Silla | 2026-12-05: WD Q28456 (alla fem; sv också sv.wikipedias titel) |
| Kungariket Mataram | Mataram kingdom | Königreich Mataram | Reino de Mataram | Royaume de Mataram | 2026-12-05: WD Q402580 (sv, en; es och fr versal; sv också sv.wikipedias titel); de egen med typordet (WD "Mataram", de.wikipedia "Mataram (Staat)"), som Sultanat Mataram |
| Ziyadiderna | Ziyadid dynasty | Ziyadiden | Dinastía ziyadí | Dynastie ziyadide | 2026-12-05: WD Q207017 (en, de; fr versal, också fr.wikipedias titel); sv egen, bestämd plural som Kartiderna; es egen (etikett och artikel saknas) |
| Bagratidkungariket Armenien | Bagratid Armenia | Bagratiden-Königreich Armenien | Armenia bagrátida | Royaume bagratide d’Arménie | 2026-12-05: WD Q2622868 (sv, en, es och fr; sv, en, es och fr också Wikipedias titlar); de egen efter sprak-de:s granskning (WD "Königreich Armenien (885–1045)"), så att namnet skiljs från Kungariket Armenien (antiken) utan årtal i namnet |
| Khadgadynastin | Khadga dynasty | Khadga-Dynastie | Dinastía Khadga | Dynastie Khadga | 2026-12-05: WD Q6398879 (bara en); sv, de, es och fr egen |
| Chandradynastin | Chandra dynasty | Chandra-Dynastie | Dinastía Chandra | Dynastie Chandra | 2026-12-05: WD Q5032034 (bara en); sv, de, es och fr egen |
| Kungariket Kroatien | Kingdom of Croatia | Königreich Kroatien | Reino de Croacia | Royaume de Croatie | 2026-12-05: WD Q858841 (sv, en, es; sv.wikipedias titel "Kungariket Kroatien (medeltiden)", en.wikipedias "Kingdom of Croatia (925–1102)"); de egen (WD "Kroatien im Mittelalter"); fr fr.wikipedias titel utan tillägget (WD "État croate médiéval", fr.wikipedia "Royaume de Croatie (Moyen Âge)") |
| Hammadider | Hammadid dynasty | Hammadiden | Hamaditas | Hammadides | 2026-12-05: WD Q588672 (sv, en, de, fr; es versal; sv också sv.wikipedias titel) |
| Taifan Badajoz | Taifa of Badajoz | Taifa von Badajoz | Taifa de Badajoz | Taïfa de Badajoz | 2026-12-05: WD Q276841 (en, de, es; fr versal); sv egen med taifa i bestämd form |

Termer i rutorna Om kartan: personerna *Harsha*, *Yashovarman*, *Kalhana*, *Lalitaditya Muktapida*, *R. C. Majumdar*, *Khurshid* (es *Jurshid*), *Sanjaya*, *Dharmawangsa Teguh*, *al-Musta’in*, *Srichandra*, *Hammad ibn Buluggin* och *al-Nasir* som i engelska Wikipedia, *Ashot I* och *Ashot III* (de *Aschot I.*/*Aschot III.*, fr *Achot Ier*/*Achot III*), *Abas I* (de *Abas I.*, fr *Abas Ier*) och *Koloman av Ungern* (en *Coloman of Hungary*, de *Koloman von Ungarn*, es *Colomán de Hungría*, fr *Coloman de Hongrie*); dikten *Gaudavaho*; orterna *Thanesar* (*Sthanvishvara*), *Kannauj* (*Kanyakubja*), *Fuman*, *Seorabeol*, *Gyeongju*, *Zabid*, *Kars*, *Ani*, *Karmanta Vasaka*, *Barakamata*, *Bikrampur*, *Nin*, *Biograd*, *Solin*, *Knin*, *Tlemcen* (es *Tremecén*), *Tunis* (es *Túnez*), *Qal’at Bani Hammad* (de *Qal’at Bani Hammad (Kalaa der Beni Hammad)* första gången, fr *Kalâa des Béni Hammad*), *Béjaïa* (es *Bugía*), *Constantine* (es *Constantina*), *Sétif*, *Alger* (en *Algiers*, de *Algier*, es *Argel*), *Sfax*, *Susa* (de och fr *Sousse*), *Tripoli* (de *Tripolis*, es *Trípoli*), *Sana’a* (en, de och fr *Sanaa*, es *Saná*), *Marib*, *Najran* (de *Nadschran*, es *Najrán*), *Mukalla* (fr *Moukalla*), *Aden* (es *Adén*), *Jizan* (de *Dschazan*, es *Jizán*), *Prambanan*, *Yogyakarta*, *Kalasan*, *Madiun*, *Jombang*, *Dieng* och *Badajoz*; *Medang*, *Poh Pitu*, *Tamwlang*, *Watugaluh*, *Wwatan* och *Wurawari* på alla språk; regionerna *Bengalen* (en *Bengal*, de *Bengalen*, es *Bengala*, fr *Bengale*), *Tabaristan* (es *Tabaristán*), *Khorasan* (de *Chorasan*, es *Jorasán*, fr *Khorassan*) som i 9.12, *Vanga*, *Samatata*, *Varendra*, *Arakan* (es *Arakán*), *Narmada*, *centrala Java* och *östra Java* (en *Central Java*/*East Java*, de *Zentraljava*/*Ostjava*, es *Java Central*/*Java Oriental*, fr *le centre de Java*/*l’est de Java*), *Istrien* (en *Istria*, es *Istria*, fr *Istrie*), *Dalmatien* (en *Dalmatia*, es *Dalmacia*, fr *Dalmatie*) och *Neretva*; *låglandet Tihama* (en *the Tihama lowland*, de *Tiefland Tihama*, es *llanura de Tihama*, fr *plaine de la Tihama*); *ismailiter* och *yufirider* (en *Isma’ilis*/*Yufirids*, de *Ismailiten*/*Yufiriden*, es *ismailíes*/*yufiríes*, fr *ismaéliens*/*Yufirides*), *Ishanadynastin* (en *Ishana dynasty*, de *Ishana-Dynastie*, es *dinastía Ishana*, fr *dynastie Ishana*); *geografgranskningen* (en *the geographic review*, de *die geografische Prüfung*, es *la revisión geográfica*, fr *la vérification géographique*); *Koreas tre kungadömen* (en *Three Kingdoms of Korea*, de *Drei Reiche Koreas*, es *Tres Reinos de Corea*, fr *Trois Royaumes de Corée*), *Paekche* och *Goguryeo* (fr *Koguryo* som gruppen); *León-Kastilien* (en *León-Castile*, de *León-Kastilien*, es *León-Castilla*, fr *León-Castille*), *Gaudariket* (en *Gauda Kingdom*, de *Gauda-Reich*, es *reino de Gauda*, fr *royaume de Gauda*), *ziriderna* (de *Ziriden*, es *ziríes*, fr *Zirides*), *almohaderna* och *almoraviderna*; grupperna *Enade Silla*, *Tibetanska imperiet*, *Gurjara-Pratihara* (de *Pratihara*, fr *les Pratihâra*), *Rashidunkalifatet*, *Abbasidkalifatet* (de *Abbasiden-Kalifat*, es *califato abasí*, fr *califat abbasside*), *Hamdaniddynastin*, *Koguryo*, *Tangdynastin*, *Bysantinska riket*, *Första bulgariska riket*, *Republiken Venedig*, *Kungariket León*, *Kungariket Kastilien*, *Kalifatet Córdoba*, *Chalukyadynastin*, *Maitrakadynastin*, *Kungariket Georgien*, *Furstendömet Ungern* och *Kungariket Ungern* med gruppernas namn i `index.json`; *Umayyadkalifatet* (de *Umayyaden-Kalifat*, es *califato omeya*, fr *califat omeyyade*) och *Tysk-romerska riket* (de *Heiliges Römisches Reich*, es *Sacro Imperio Romano Germánico*, fr *Saint-Empire romain germanique*), som saknar de, es och fr i `index.json`. Kontrolleras av sprak-* före release.

### 9.19 Medeltidens luckor, steg 3 omgång 8 (#645)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (wbgetentities 2026-12-05); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (de engelska artiklarna är öppnade, de andra inte). "versal" betyder att etiketten fick versal först (avsnitt 3); "egen" är en egen översättning där etikett och artikel saknas, bildad som namnen i 9.12–9.15. Inte granskade av sprak-* än. Sajiderna (Sajid dynasty, Q3432153) ströks efter geografens granskning och finns inte med.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Karantanien | Carantania | Karantanien | Carantania | Carantanie | 2026-12-05: WD Q501754 (alla fem; sv också sv.wikipedias titel) |
| Furstendömet Kroatien | Duchy of Croatia | Herzogtum Kroatien | Ducado de Croacia | Duché de Croatie | 2026-12-05: WD Q2576305 (en, de); sv sv.wikipedias titel (WD sv "Dalmatiska Kroatien"; rutan Om kartan nämner båda); es och fr egen som en och de, eftersom WD es "Principado de Dalmacia" och fr "Principauté de Dalmatie" (också es- och fr.wikipedias titlar) bara nämner Dalmatien, där Bysantinska riket behöll kuststäderna; rutan Om kartan nämner etiketten på sitt språk |
| Kungariket Vaspurakan | Kingdom of Vaspurakan | Königreich Vaspurakan | Reino de Vaspurakan | Royaume de Vaspurakan | 2026-12-05: WD Q5228183 (en, es; fr versal); sv och de egen som Kungariket Ava och Königreich Ava (etikett och artikel saknas) |
| Taifan Toledo | Taifa of Toledo | Taifa von Toledo | Taifa de Toledo | Taïfa de Tolède | 2026-12-05: WD Q13534654 (en, es; fr versal); sv egen som Taifan Badajoz (#645 omgång 7) och WD sv "taifastaten Zaragoza"; de egen som WD de "Taifa von Saragossa" |
| Kungariket Kediri | Kediri Kingdom | Königreich Kediri | Reino de Kediri | Royaume de Kediri | 2026-12-05: WD Q756895 (sv, es, fr; sv också sv.wikipedias titel); en Cliopatrias namn (WD "Kediri", som också är staden; en.wikipedias titel "Kediri kingdom"); de med typordet efter de.wikipedias titel "Kediri (Königreich)" |
| Jaunpursultanatet | Jaunpur Sultanate | Sultanat von Jaunpur | Sultanato de Jaunpur | Sultanat de Jaunpur | 2026-12-05: WD Q167134 (en, de, fr); sv egen som Kashmirsultanatet, es egen som Sultanato de Bengala (etikett och artikel saknas) |
| Lodhidynastin | Lodi dynasty | Lodi-Dynastie | Dinastía Lodi | Dynastie des Lodi | 2026-12-05: WD Q11709 (en, de, fr; es versal); sv egen: sv.wikipedias titel och WD sv "Lodhi" med typordet som Tughlaqdynastin (rutan Om kartan säger det) |
| Tahiridsultanatet | Tahirid Sultanate | Tahiriden (Jemen) | Tahiríes (Yemen) | Tahirides du Yémen | 2026-12-05: WD Q2342941 (en; es es.wikipedias titel, WD es "Tahirids"; fr fr.wikipedias titel, WD fr "Tahirides (Yémen)"); sv egen, eftersom "Tahiriderna" (WD sv Q373981) är dynastin i Khorasan 821–873; de egen som es (etikett och artikel saknas) |
| Lêdynastin | Lê dynasty | Lê-Dynastie | Dinastía Lê | Dynastie Lê | 2026-12-05: WD Q10800789 (en, de, fr; es versal); sv egen som Mingdynastin (etikett och artikel saknas) |

Termer i rutorna Om kartan: *Avarkhanatet*, *Frankerriket under karolingerna* (en *the Carolingian Empire*, de *das Karolingerreich*, es *el Imperio carolingio*, fr *l’Empire carolingien*), *Bysantinska riket*, *Abbasidkalifatet* (de *Abbasidenkalifat*, es *Califato abasí*, fr *califat abbasside*), *Hamdaniddynastin*, *Buyider*, *Kalifatet Córdoba*, *Kungariket Kastilien*, *Kungariket León*, *Tughlaqdynastin*, *Bengalsultanatet*, *Delhisultanatet*, *Kashmirsultanatet*, *Timuridriket* (de *Timuridenreich*, es *Imperio timúrida*, fr *Empire timouride*), *Mingdynastin* (de *Ming-Dynastie*, es *dinastía Ming*, fr *dynastie Ming*), *Khmerriket* (de *Khmer-Reich*, es *Imperio jemer*, fr *Empire khmer*), *Champa*, *Lan Xang*, *Kungariket Kroatien* (en *the Kingdom of Croatia*, de *das Königreich Kroatien*, es *el Reino de Croacia*, fr *le royaume de Croatie*; #645 omgång 7) och *rasuliderna* (en *the Rasulids*, de *die Rasuliden*, es *los rasúlidas*, fr *les Rassoulides*) som grupperna i `index.json`; *Samos stamförbund* (en *Samo’s tribal union*, de *Samos Stammesverband*, es *la unión tribal de Samo*, fr *l’union tribale de Samo*), *Kärnten* (en *Carinthia*, de *Kärnten*, es *Carintia*, fr *Carinthie*), *Bayern* (de *Baiern* för hertigdömet, es *Baviera*, fr *Bavière*), *mark* (en *margraviate*, de *Mark*, es *marca*, fr *marche*); personerna *Boruth*, *Odilo* (es *Odilón*, fr *Odilon*), *Borna*, *Branimir*, *Tomislav*, *påven Johannes VIII* (en *Pope John VIII*, de *Papst Johannes VIII.*, es *el papa Juan VIII*, fr *le pape Jean VIII*), *Yusuf*, *Gagik I Artsruni* (de *Gagik I.*, fr *Gagik Ier*), *Senekerim-Hovhannes*, *Ismail*, *Ferdinand* (es *Fernando*), *Airlangga*, *Kertajaya*, *Ken Arok*, *Jayakatwang*, *Malik Sarwar*, *Hussain Shah Sharqi*, *Bahlul Lodi*, *Sikandar Lodi*, *Ibrahim Lodi*, *Babur*, *Amir och Ali bin Tahir*, *Lê Lợi* och *Lê Thánh Tông* som i engelska Wikipedia; *dhunnuniderna* (en *the Dhunnunids*, de *die Dhunnuniden*, es *los Banu Di-l-Nun*, fr *les Dhunnunides*), *sharqidynastin* (en *the Sharqi dynasty*, de *die Sharqi-Dynastie*, es *la dinastía sharqi*, fr *la dynastie Sharqi*), *Sayyiddynastin* (en *the Sayyid dynasty*, de *die Sayyid-Dynastie*, es *la dinastía sayyid*, fr *la dynastie des Sayyid*), *Mạcdynastin* (de *Mạc-Dynastie*, es *dinastía Mạc*, fr *dynastie Mạc*), *mamlukerna* (en *the Mamluks*, de *die Mamluken*, es *los mamelucos*, fr *les Mamelouks*), *det första slaget vid Panipat* (en *the First Battle of Panipat*, de *die Erste Schlacht von Panipat*, es *la primera batalla de Panipat*, fr *la première bataille de Panipat*); orterna *Karnburg*, *Klis*, *Solin*, *Knin*, *Bijaći*, *Nin*, *Biograd*, *Istrien* (en *Istria*, es *Istria*, fr *l’Istrie*), *Dalmatien* (en/es *Dalmatia/Dalmacia*, fr *la Dalmatie*), *Pannonien* (en *Pannonia*, de *Pannonien*, es *Panonia*, fr *la Pannonie*), *Vansjön* (en *Lake Van*, de *Vansee*, es *lago Van*, fr *lac de Van*), *Urmiasjön* (en *Lake Urmia*, de *Urmiasee*, es *lago Urmia*, fr *lac d’Ourmia*), *Van*, *Ostan*, *Gevaş*, *Aghtamar*, *Toledo* (fr *Tolède*), *Ciudad Real*, *Cuenca*, *Albacete*, *Cáceres*, *Guadalajara*, *Madrid*, *Kahuripan*, *Janggala*, *Panjalu*, *Dahanapura*, *Kediri*, *östra Java* (en *East Java*, de *Osten Javas*, es *Java Oriental*, fr *Java oriental*), *Singhasari*, *Bali*, *Jaunpur*, *Uttar Pradesh*, *Bihar*, *Nepal* (fr *Népal*), *Delhi*, *Agra*, *Jemen* (en *Yemen*, es *Yemen*, fr *Yémen*), *Aden* (es *Adén*), *Tihama*, *Juban*, *al-Miqranah*, *Zabid*, *Khorasan* (de *Chorasan*, es *Jorasán*, fr *Khorassan*), *Đông Kinh*, *Thăng Long*, *Hanoi* (es *Hanói*, fr *Hanoï*) och *Vijaya* som i engelska Wikipedia eller Wikidata på övriga språk. Kontrolleras av sprak-* före release.

### 9.21 Täckningsluckor omgång 9 (#2904)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-05). Alla namn är Wikidatas etiketter på respektive språk; inga egna namn behövdes. "versal" betyder att etiketten fick versal först (avsnitt 3). Inte granskade av sprak-* än. Najahiderna (Q1411866) och Samos rike (Q149427) prövades men togs inte med (se kommentaren i `tools/riken.py`). **Tvetydigt namn:** "Lilla Armenien" (Wikidatas och svenska Wikipedias namn) kan förväxlas med Armenia Minor, landskapet väster om Eufrat kring Sivas. Gruppen är det armeniska kungariket i Kilikien vid Medelhavet; därför börjar rutan Om kartan på alla fem språk med en mening som säger det (en *Cilician Armenia*, de *das kilikische Armenien*, es *la Armenia cilicia*, fr *l’Arménie cilicienne*; Armenia Minor: es *Armenia Menor*, fr *l’Arménie Mineure*).

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Baekje | Baekje | Baekje | Baekje | Baekje | 2026-12-05: WD Q28428 (alla fem; en.wikipedias titel är "Paekche") |
| Singhasari | Singhasari | Singhasari | Singhasari | Royaume de Singasari | 2026-12-05: WD Q2060657 (sv, de, es; fr versal); en en.wikipedias titel (WD "Singhasari Kingdom") |
| Sayyiderna | Sayyid dynasty | Sayyid-Dynastie | Dinastía sayyida | Dynastie des Sayyîd | 2026-12-05: WD Q1331421 (sv, en, de; es och fr versal) |
| Zirider | Zirid dynasty | Ziriden | Ziríes | Zirides | 2026-12-05: WD Q205718 (sv, de, fr; es versal); en en.wikipedias titel (WD "Zirid Dynasty") |
| Stormähren | Great Moravia | Großmähren | Gran Moravia | Grande-Moravie | 2026-12-05: WD Q193152 (alla fem) |
| Danishmenderna | Danishmendids | Danischmenden | Danisméndidas | Danichmendides | 2026-12-05: WD Q846670 (sv, de, es, fr); en en.wikipedias titel (WD "Danishmendid dynasty") |
| Lilla Armenien | Armenian Kingdom of Cilicia | Armenisches Königreich Kilikien | Reino armenio de Cilicia | Royaume arménien de Cilicie | 2026-12-05: WD Q335088 (sv, en, fr; es versal); sv också sv.wikipedias titel; de egen (sprak-de i granskningen), eftersom WD de "Königreich Kleinarmenien" kan förväxlas med Armenia Minor; inget annat tyskt namn i `index.json` krockar |

Termer i rutorna Om kartan: *Koguryo* (en/de/es *Goguryeo*), *Silla*, *Kungariket Kediri*, *Majapahitriket*, *Tughlaqdynastin*, *Lodhidynastin*, *Delhisultanatet* (de *Sultanat von Delhi*, es *Sultanato de Delhi*, fr *sultanat de Delhi*), *Fatimider* (en *the Fatimid Caliphate*, de *Fatimidenreich*, es *Califato fatimí*, fr *califat fatimide*), *Hammadider*, *Abbasidkalifatet*, *Frankerriket under karolingerna*, *Första bulgariska riket*, *Seldjukiska riket*, *Bysantinska riket*, *Rumsultanatet*, *Zengiddynastin*, *Mongolriket* (de *Mongolisches Reich*, fr *Empire mongol*), *Ilkhanatet* (de *Ilchanat*, fr *Ilkhanat*), *Mamluksultanatet*, *Ayyubiderna* och *Karamaniderna* som grupperna i `index.json`; *Koreas tre kungariken* (en *the Three Kingdoms of Korea*, de *die Drei Königreiche Koreas*, es *los Tres Reinos de Corea*, fr *les Trois Royaumes de Corée*), *Tangdynastin* (en *Tang China*, de *die Tang*, es *la China Tang*, fr *la Chine des Tang*), *Banu Hilal*, *normanderna från Sicilien* (en *the Normans of Sicily*, de *die Normannen aus Sizilien*, es *los normandos de Sicilia*, fr *les Normands de Sicile*), *beylik* (fr *beylicat*), *ungrarna* (en *the Hungarians*, de *die Ungarn*, es *los húngaros*, fr *les Hongrois*), *mamlukerna* (de *die Mameluken*, som *Sultanat der Mameluken*); personerna *Ken Arok*, *Kertanegara*, *Jayakatwang*, *Raden Wijaya*, *Timur* (fr *Timour*), *Khizr Khan*, *Shah Rukh* (de *Schah Ruch*), *Alam Shah*, *Bahlul Lodi*, *al-Mu’izz ibn Badis*, *Mojmír I* (de *Mojmír I.*, fr *Mojmír Ier*), *Svatopluk I* (de *Svatopluk I.*, fr *Svatopluk Ier*), *Danishmend Gazi* (de *Danischmend Gazi*), *Nur ad-Din* (es *Nur al-Din*), *Ruben I* (de *Ruben I.*, es *Rubén I*, fr *Roupen Ier*) och *Leo I/Leo II* (es *León*, fr *Léon*) som i engelska Wikipedia; orterna *Wirye*/*Wiryeseong*, *Ungjin*, *Gongju*, *Sabi*, *Pyongyang* (de *Pjöngjang*, es *Pionyang*), *Tumapel*, *Kutaraja*, *Malang*, *Singosari*, *östra Java*, *Malackahalvön* (en *the Malay Peninsula*, de *die Malaiische Halbinsel*, es *la península malaya*, fr *la péninsule Malaise*), *Bali*, *Delhi*, *Multan* (es *Multán*), *Ifriqiya*, *Haydaran*, *Kairouan* (es *Kairuán*), *al-Mansuriyya*, *Mahdia* (es *Mahdía*), *Nitra*, *Veligrad*, *Mikulčice*, *Staré Město*, *Anatolien* (en/es/fr *Anatolia/Anatolie*), *Sivas*, *Niksar*, *Malatya*, *Kilikien* (en *Cilicia*, de *Kilikien*, es *Cilicia*, fr *Cilicie*), *Tarsus* (es *Tarso*, fr *Tarse*), *Sis* och *Kozan* som i engelska Wikipedia eller Wikidata på övriga språk. Kontrolleras av sprak-* före release.

### 9.22 Täckningsluckor, Afrika och Amerika (#2917)

Grupperna i `data/empires/index.json`. "WD" är Wikidatas etikett (Special:EntityData 2026-12-05); artikelns titel är Wikipedias titel på språket enligt språklänkarna i Wikidata (de engelska artiklarna är öppnade, de andra inte). "versal" betyder att etiketten fick versal först (avsnitt 3); "egen" är en egen översättning där etikett och artikel saknas. Kulturområdena (areaKind culture) heter som kulturen eller folket, aldrig "rike". Inte granskade av sprak-* än.

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| Sossoriket | Sosso Empire | Sosso-Reich | Imperio sosso | Royaume de Sosso | 2026-12-05: WD Q13099593 (sv, es, fr; sv också sv.wikipedias titel); en en.wikipedias titel och Cliopatrias namn (WD en "Soso Empire"); de egen med bindestreck som Khmer-Reich (etikett och artikel saknas) |
| Teotihuacán | Teotihuacan | Teotihuacán | Teotihuacan | Teotihuacan | 2026-12-05: WD Q172613 (alla fem; sv också sv.wikipedias titel). Id:t är den arkeologiska platsen, som rutan Om kartan säger; kulturområdet heter som staden |
| Tolteker | Toltecs | Tolteken | Cultura tolteca | Toltèques | 2026-12-05: WD Q187897 (sv, de, fr; es versal; sv också sv.wikipedias titel); en egen i plural som Olmecs (WD en "Tolteca", en.wikipedia "Toltec"). Inte "Toltekiska riket": WD Q17523945 (Toltec Empire) har omstridd status och används inte som namn |
| Klassisk Veracruzkultur | Classic Veracruz culture | Klassische Veracruz-Kultur | Cultura del centro de Veracruz | Culture classique de Veracruz | 2026-12-05: WD Q2379418 (en, es, fr); sv och de egen (etikett och artikel saknas), översatt efter en och fr med kultur sist som Mayakulturen |
| Ancestral Puebloans | Ancestral Puebloans | Ancestral Puebloans | Ancestral Puebloans | Ancestral Puebloans | 2026-12-05: WD Q478805 en och en.wikipedias titel, på alla fem språk som tillfälligt namn (DasKrokodils beslut i #2917). Varför: enligt en.wikipedia ser dagens pueblofolk ordet anasazi (från navajo) som nedsättande och föredrar Ancestral Pueblo peoples, men WD:s etikett på sv (Anasazikulturen), de (Anasazi), es (anasazi) och fr (Anasazis) bygger alla på anasazi. Ett vedertaget svenskt namn har inte hittats: sv.wikipedia (Anasazikulturen) kallar anasazi en inaktuell term men har inget annat namn, och webbsökningar 2026-12-05 efter svensk facklitteratur och svenska institutioner (bland annat Nationalencyklopedin) gav inget belägg. "Förfädernas pueblofolk" eller liknande används inte, eftersom ingen källa har det. Id och filnamn `anasazikulturen` står kvar. Rutan Om kartan nämner anasazi som det äldre namnet och förklarar varför det ses som nedsättande. Byts mot ett svenskt (eller tyskt, spanskt, franskt) namn när en källa ger ett vedertaget |

Termer i rutorna Om kartan: grupperna *Ghanariket* och *Maliriket* (de *Ghana-Reich*/*Mali-Reich*, es *Imperio de Ghana*/*Imperio de Malí*, fr *Empire du Ghana*/*Empire du Mali*, egna, eftersom grupperna bara har sv och en i `index.json`); personerna *Soumaoro Kanté* och *Sundiata Keita* (fr *Soundiata Keïta*) som i engelska Wikipedia; orterna *Sosso*, *Boron*, *Koulikoro*, *Kirina*, *Tula*, *El Tajín*, *Chaco Canyon* (es *el cañón del Chaco*, fr *le canyon de Chaco*) och *Aztec Ruins* (på alla språk, eftersom det är platsens namn); *Mexikanska golfen* (en *the Gulf of Mexico*, de *der Golf von Mexiko*, es *el golfo de México*, fr *le golfe du Mexique*); *pueblofolken* (en *the Pueblo peoples*, de *die Pueblo-Völker*, es *los pueblos pueblo*, fr *les peuples pueblos*) och *navajo* (en *Navajo*, de *das Navajo*, es *el navajo*, fr *le navajo*); *hopi* (en *the Hopi*, de *die Hopi*, es *los hopis*, fr *les Hopis*); *nahua*, *otomí* och *totonaker* (en *Nahuas*, *Otomi*, *Totonacs*; de *Nahua*, *Otomí*, *Totonaken*; es *nahuas*, *otomíes*, *totonacas*; fr *Nahuas*, *Otomis*, *Totonaques*); *nahuatl* (de *Nahuatl*, es *náhuatl*, fr *nahuatl*); *Futa Jallon* (es *Futa Yallon*, fr *Fouta-Djalon*, de *Futa Jallon*) och historikern *Bühnen* (förnamnet står inte i rutan). *Kulturområde* (areaKind culture): en *culture area*, de *Kulturraum*, es *área cultural*, fr *aire culturelle*, som i beslutet [2026-11-13](beslut/2026-11-13-omraden-som-inte-ar-stat-1300.md); meningen *Kulturområdet är en modell som forskarna har gjort, inte en gräns som människorna själva drog* (de *Der Kulturraum ist ein Modell der Forschung, keine Grenze, die die Menschen selbst zogen*) står efter granskningen i alla fyra kulturområdenas rutor. Tyska personnamn: rutan har *Soumaoro Kanté* och *Sundiata Keita* som i engelska Wikipedia; de tyska varianterna *Sumanguru Kanté* och *Sundjata Keïta* är inte kontrollerade i någon källa. Kontrolleras av sprak-* före release.

## 10. Kontrollera innan en pull request öppnas

1. Tilltalet är artigt överallt (avsnitt 1).
2. Alla årtal, siffror och namn är desamma som i svenskan: kör skriptet som jämför siffror och årtal och skriv resultatet i pull requesten.
3. Århundraden är omräknade rätt (avsnitt 2).
4. Namn följer avsnitt 4 och 9; nya termer är tillagda i den här filen.
5. `python3 tools/dela_data.py` och `python3 tools/oversattning.py` är körda, och `node --test 'tests/*.test.mjs'` är grönt.

## 11. Engelska och tyska: återkommande termer och typografi (#896)

Formerna nedan är hämtade från `data/ui/en.json`, `data/ui/de.json` och de befintliga innehållsfilerna. De ändras inte här; avvikelser rättas i egna översättningsärenden.

| Svenska | Engelska | Tyska | Exempel i data |
|---|---|---|---|
| rike | empire | Reich | `review.subject.Riket` i `data/ui/en.json` och `de.json` |
| kejsardöme / imperium | empire | Kaiserreich / Imperium | rikesnamn i `data/empires/index.json` |
| kungadöme | kingdom | Königreich | rikesnamn i `data/empires/index.json` |
| krig | war | Krieg | `cat.krig` i `data/ui/en.json` och `de.json` |
| slag | battle | Schlacht | händelse- och rikesfält i `data/handelser/` och `data/empires/` |
| dynasti | dynasty | Dynastie | rikesfält i `data/empires/index.json` |
| kalifat | caliphate | Kalifat | rikesfält i `data/empires/index.json` |

- **Engelska:** använd brittisk datumordning i gränssnittet, som `4 July 1776` (`en-GB` i `formatDate`). Årtal och mängder skrivs utan tusentalsavgränsare när de är år; övriga tal följer den form som redan finns i texten. Använd dubbla engelska citattecken (`“…”`) när nya citat behövs.
- **Tyska:** datum skrivs `4. Juli 1776`; punkt efter dag och tusentalspunkt i mängder (`4.000`), men aldrig i årtal. Använd tyska citattecken (`„…“`) i nya löpande citat. Substantiv skrivs med versal; sammansättningar följer etablerad form i måltexten, inte en ordagrann svensk sammansättning.
- **Namn:** använd etablerat engelskt respektive tyskt namn när ett sådant redan används i datan; annars originalnamnet. Kontrollera ett nytt eller tveksamt namn mot målspråkets etablerade uppslagsverk innan det används och anteckna kontrollen i pull requesten.
- **Tilltal:** engelskan saknar `du`/`Ni`-motsvarighet. I tyska elevtexter till och med 13 år används `du`; i övriga läsartexter `Sie`, enligt avsnitt 1.

### Att kontrollera i kommande översättningsgranskningar

- `data/ui/de.json` innehåller äldre informellt tilltal; det är den kända avvikelsen i avsnitt 1 och ska inte rättas i denna dokumentationsändring.
- Kontrollera "empire" mot "kingdom" och `Reich` mot `Königreich` utifrån objektets etablerade namn; den svenska kategorin *Civilisationer och riken* är inte i sig ett namnval för varje enskilt rike.
- Århundraden får inte översättas som svenska `-tal`: exempelvis blir "1700-talet" `18th century` respektive `18. Jahrhundert`.

## 12. Epokknapparna (#965)

Nya termer i gränssnittet för epokknapparna i intervallformuläret. Tidslinjen heter redan `frise chronologique` i franskan; spanskan och tyskan följer gränssnittet.

| Svenska | Tyska | Spanska | Franska |
|---|---|---|---|
| börjar före tidslinjens början | beginnt vor dem Beginn der Zeitleiste | comienza antes del inicio de la línea de tiempo | commence avant le début de la frise chronologique |
| till i dag | bis heute | hasta hoy | jusqu’à aujourd’hui |

Epokgrupperna (#1343, beslut 2026-12-18). Termerna är hämtade ur Wikipedia/Wikidata på respektive språk i samband med #1343 och ska granskas av `sprak-*` före release.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| Människans förhistoria | Human prehistory | Frühe Menschheitsgeschichte (inte *Vorgeschichte*, som bara används för Nordens indelning) | Prehistoria humana | Préhistoire humaine |
| Pleistocen, Holocen | Pleistocene, Holocene | Pleistozän, Holozän | Pleistoceno, Holoceno | Pléistocène, Holocène |
| Paleolitikum (äldre stenåldern) | Palaeolithic (Old Stone Age) | Paläolithikum (Altsteinzeit) | Paleolítico | Paléolithique |
| Middle Stone Age (Afrika) | Middle Stone Age | Middle Stone Age (inte *Mittelsteinzeit*, som är mesolitikum) | Middle Stone Age | Middle Stone Age |
| Neolitikum, kopparålder | Neolithic, Chalcolithic | Neolithikum, Kupferzeit (Chalkolithikum) | Neolítico, Calcolítico | Néolithique, Chalcolithique |
| Nordens forntid | Prehistory of the Nordic countries | Vorgeschichte der nordischen Länder | Prehistoria de los países nórdicos | Périodes anciennes des pays nordiques (bronsålder och järnålder är *protohistoire*) |

## Gränssnittsenheter (#672)

Tidslinjens kompakta hastighetsenheter följer språkfilen; samma numeriska hastighet och uppspelningslogik används i alla språk.

| Enhet | Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|---|
| År per sekund | år/s | yr/s | J./s | años/s | ans/s |
| Dag, singular/plural | dag/dagar | day/days | Tag/Tage | día/días | jour/jours |
| Kort dagförkortning i mobil | d | d | T | d | j |

## Teckenförklaringen (#1197)

Gränssnittets förklaringar, statusmärken och reservtexter finns i `data/ui/*.json` under `legend.*`.
Religionsnamn behåller datans skrivsätt i översatta meningar, särskilt tyskans versaler.
Förklaringen till ärvda områden använder hela meningar per orsak, så att språkens ordföljd inte styrs av svenska fragment.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| teckenförklaring | map key | Zeichenerklärung | leyenda | légende |
| ärvt område | inherited area | übernommenes Gebiet | zona heredada | zone héritée |
| krigsskådeplats | theatre of war | Kriegsschauplatz | teatro de operaciones | théâtre de guerre |

## 13. Förhistoria och tidsangivelser (#1086, underlag för #396 och #11)

Skrivet 2026-11-12. Termerna är kontrollerade mot målspråkets Wikipedia-titel (regel 4.1), via språklänkarna i Wikidata (CC0), som också ger Q-id:t. Det som saknar öppen källa står som **förslag** och ska kvitteras av språkexperterna (`sprak-en`, `sprak-de`, `sprak-es`, `sprak-fr`) innan det används.

### 13.1 Termer

| Svenska | Engelska | Tyska | Spanska | Franska | Wikidata |
|---|---|---|---|---|---|
| stenålder | Stone Age | Steinzeit | Edad de Piedra | âge de la pierre | Q11759 |
| paleolitikum (äldre stenålder) | Palaeolithic (brittisk stavning; Wikipedia-titeln är *Paleolithic*) | Altsteinzeit | Paleolítico | Paléolithique | Q40203 |
| mesolitikum (mellersta stenålder) | Mesolithic | Mittelsteinzeit | Mesolítico | Mésolithique | Q44155 |
| neolitikum (yngre stenålder) | Neolithic | Jungsteinzeit | Neolítico | Néolithique | Q36422 |
| bronsålder | Bronze Age | Bronzezeit | Edad del Bronce | âge du bronze | Q11761 |
| järnålder | Iron Age | Eisenzeit | Edad del Hierro | âge du fer | Q11764 |
| neandertalare | Neanderthals | Neandertaler (samma i singular och plural) | neandertales (artikeltitel: *Homo neanderthalensis*) | Néandertaliens, adjektiv *néandertalien* (artikeltitel: *Homme de Néandertal*) | Q40171 |
| denisovamänniskan, denisovaner | Denisovans | Denisova-Menschen i löptext (artikeltitel: *Denisova-Mensch*) | hombre de Denísova; i löptext förslag *denisovanos* (inte kontrollerat) | Dénisoviens i löptext (artikeltitel: *Homme de Denisova*) | Q151055 |
| *Homo sapiens* | *Homo sapiens* | *Homo sapiens* | *Homo sapiens* | *Homo sapiens* | Q15978631 |
| *Homo floresiensis* | *Homo floresiensis* | *Homo floresiensis* | *Homo floresiensis* | *Homo floresiensis* (artikeltitel: *Homme de Florès*) | Q186266 |
| hominini | hominins | Homininen i löptext (taxon: *Hominini*) | homininos | hominines i löptext (taxon: *Hominini*); **inte** *hominidés*, som är Hominidae och omfattar människoaporna | Q107588 |
| ut ur Afrika (hypotesen) | the Out of Africa model (recent African origin of modern humans) | Out-of-Africa-Theorie | hipótesis del origen africano reciente | origine africaine de l’Homme moderne | Q7478419 |

- **Vetenskapliga artnamn** skrivs i kursiv på alla språk, med versal i släktnamnet och gemen i artnamnet: *Homo sapiens*.
- **Artikeltitel kontra löptext:** spanska och franska Wikipedia har artnamnet eller "l’Homme de …" som titel. I löptext används pluralformen för gruppen (*neandertales*, *Néandertaliens*). Det är ett förslag som `sprak-es` och `sprak-fr` ska kvittera.
- **Svenska stenålder, bronsålder och järnålder** motsvarar *Steinzeit/Bronzezeit/Eisenzeit* och *âge de la pierre/du bronze/du fer* direkt (samma Wikidata-poster). Den tyska skolans *Alt-/Mittel-/Jungsteinzeit* motsvarar paleolitikum, mesolitikum och neolitikum. I Frankrike används oftast *Paléolithique/Mésolithique/Néolithique*. Årtalen skiljer sig mellan regioner, så de anges i datan (`data/perioder.json`), aldrig i ordlistan.
- **"Before Present"** (Q503142) heter *B.P.* på svenska, *Before Present (BP)* på engelska och tyska, *antes del presente* (AP) på spanska och *avant le présent* (AP) på franska. Förkortningen används inte i löptext (nästa avsnitt).
- **Versaler:** spanska skriver tidsåldrarna med versal även i löptext (*la Edad del Bronce*, *el Paleolítico*; ej kontrollerat mot RAE). Franska har versal i substantivet och gemen i adjektivet (*le Paléolithique*, *outils paléolithiques*, *Paléolithique supérieur*). Franska *Néandertal* skrivs med é och utan h.
- **Tyska:** den lärda formen får stå inom parentes första gången, till exempel *Jungsteinzeit (Neolithikum)*.

### 13.2 Tidsangivelser (förslag)

- **Fram till gränsen** (antagande: cirka 10 000 år sedan, avgörs i #1088) används f.Kr. som i avsnitt 2.
- **Efter gränsen**, bakåt i tiden, används "för … år sedan": sv *för 40 000 år sedan*, en *40,000 years ago*, de *vor 40.000 Jahren*, es *hace 40 000 años*, fr *il y a 40 000 ans*. **Händelsekortets datumrad (#1979)** skriver "≈" före: sv *≈ 42 000 år sedan*, en *≈ 42,000 years ago*, de *≈ vor 42.000 Jahren*, es *≈ hace 42 000 años*, fr *≈ il y a 42 000 ans* (reglagets text behåller "för cirka"). För miljoner: sv *för 2 miljoner år sedan*, en *2 million years ago*, de *vor 2 Millionen Jahren*, es *hace 2 millones de años*, fr *il y a 2 millions d’années*. Under två skriver franskan singular: *il y a 1,8 million d’années*. Decimalkomma på tyska, spanska och franska (*vor 2,5 Millionen Jahren*), decimalpunkt på engelska (*2.5 million years ago*).
- **Inte i löptext:** "BP", "ka", "kyr" eller "Ma". De kan stå i källhänvisningar och i datafält.
- **Spann:** det äldre talet står först, som i källorna. Tankstreck i korta etiketter (*för 48 000–32 000 år sedan*, en *48,000–32,000 years ago*, de *vor 48.000–32.000 Jahren*). I löptext är spanska *hace entre 48 000 y 32 000 años* och franska *il y a 48 000 à 32 000 ans* naturligare.
- **Osäkerhetsord med fast betydelse** (förslag): *cirka* (en *about*, de *etwa*, utskrivet och inte *ca.*, es *unos/unas* böjt efter genus, fr *environ* framför mängder och *vers* framför årtal med f.Kr.) för ett ungefärligt tal; *troligen* (*probably*, *wahrscheinlich*, *probablemente*, *probablement*) när källan bedömer det sannolikt; *kanske* eller *möjligen* (*possibly*, *möglicherweise* och inte *vielleicht*, *posiblemente*, *peut-être*) när källan bara håller det för möjligt. Orden används inte omväxlande; de följer källans grad av säkerhet.

### 13.3 Siffror i stora tal (spanska)

- **Dagens regel** (avsnitt 3) ger mellanrum från fyra siffror i spanska och franska mängder ("4 000 años").
- **RAE (kontrollerat 2026-11-12, i andra hand):** Diccionario panhispánico de dudas, "números", § 2a, citerat ordagrant i spanska Wikipedia ("Separador decimal", med länk till DPD): *"Al escribir números de más de cuatro cifras, se agruparán estas de tres en tres, empezando por la derecha, y separando los grupos por espacios en blanco y no por puntos o comas"*. Mellanrum alltså **från fem siffror**: *4000 años*, *40 000 años*. Ortografía de la lengua española (samma artikel) säger att bara ett litet mellanrum är tillåtet, varken punkt eller komma. RAE:s egen webbplats stoppar automatiska besök (403), så sidan är inte läst direkt.
- **Innehållet blandar i dag formerna** (2 fall med mellanrum och 3 utan, i `data/handelser/` och `data/funfacts.json`, mätt av `sprak-es`); `data/ui/es.json` har inga sådana tal.
- **Beslut 2026-11-12 (DasKrokodil i #1245):** regeln i avsnitt 3 är ändrad för spanska till mellanrum från fem siffror, och de två fallen i innehållet är rättade. Franskan behåller sin regel.
- *mil millones* gäller oavsett (inte *billón*), och *2000 millones* hellre än *2 mil millones*.
- **Franska:** tusentalsavgränsaren är hårt mellanrum U+00A0, som i `data/ui/fr.json` (inte tunt U+202F).
- **Tyska i Schweiz:** den gemensamma formen *40.000* används medvetet, inte schweiziska *40'000* (antagande: ingen egen variant behövs).

### 13.4 Känsliga formuleringar

- **Inget "ras"** om människogrupper: sv *befolkningar* eller *grupper*, en *populations*, de *Populationen* eller *Gruppen* (inte *Bevölkerungen*, som låter som folkmängd), es *poblaciones* eller *grupos*, fr *populations*.
- **Inget "primitiv"** om neandertalare eller andra arter (en *primitive*, de *primitiv*, *Urmensch*, *Höhlenmensch*, es *primitivo*, fr *primitif*). Skriv vad källan säger att de gjorde. Spanska skriver *seres humanos* hellre än generiskt *el hombre*.
- **Ingen stege:** arterna beskrivs inte som steg mot *Homo sapiens* (inte en *ladder*, *more evolved*, de *Vorstufe des Menschen*, *Bindeglied*). Flera arter levde samtidigt.
- **Osäkerhet visas öppet**, med orden i 13.2 och med "Källorna skiljer sig" där de gör det (källpolicyn, punkt 4 och 6). Franska: *Les sources divergent* överallt (i dag finns också *Les sources diffèrent* i `data/ui/fr.json`).

**Granskat 2026-11-12** av `sprak-en`, `sprak-de`, `sprak-es` och `sprak-fr` (synpunkterna är införda). RAE-regeln i 13.3 är kontrollerad i andra hand (DPD citerad i spanska Wikipedia); spanskans *denisovanos* är inte kontrollerad.

## 14. Religioner på franska (#822)

Namnen i `data/religions.json` följer den franska regeln med liten bokstav i adjektiv och versal bara i första ordet och egennamn. Profeten skrivs med det etablerade franska namnet *Mahomet* och flykten till Medina *l’hégire* (som i franska Wikipedia).

| Svenska | Franska |
|---|---|
| kristendom | christianisme |
| islam | islam |
| judendom | judaïsme |
| zoroastrism | zoroastrisme |
| manikeism | manichéisme |
| buddhism | bouddhisme |
| hinduism | hindouisme |
| jainism | jaïnisme |
| sikhism | sikhisme |
| kinesisk religion (konfucianism, daoism) | religion chinoise (confucianisme, taoïsme) |
| tengrism | tengrisme |
| fornegyptisk religion | religion de l’Égypte antique |
| traditionell afrikansk religion | religion traditionnelle africaine |
| Nyckelår (rubrik i faktarutan) | Années clés |

## 15. Religioner på spanska (#809)

Profeten skrivs *Mahoma* och flykten till Medina *la hégira* (etablerade spanska former). Sikhernas gurur skrivs *Guru Nanak*, *Guru Arjan* och *Guru Gobind Singh* utan accent, som i händelsedatan, men substantivet är *gurú*. Svenskans "miljarder" skrivs som *millones* (2,3 miljarder = *2300 millones*), eftersom *millardo* sällan används.

| Svenska | Spanska |
|---|---|
| kristendom | cristianismo |
| judendom | judaísmo |
| buddhism | budismo |
| hinduism | hinduismo |
| sikhism | sijismo |
| shinto | sintoísmo |
| kinesisk religion (konfucianism, daoism) | religión china (confucianismo, taoísmo) |
| Nyckelår (rubrik i faktarutan) | Años clave |

## 16. Språkfynd ur expertgranskningen v6.3.0 (#1385)

Rättat 2026-11-14 efter [expertgranskningen före v6.3.0](granskningar/2026-11-13-expertgranskning-v6-3-0.md). Formerna gäller från nu i nya och ändrade texter.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| söva (före en operation) | *anaesthetise* (inte *put to sleep*, som också betyder avliva) | – | – | – |
| Källorna skiljer sig (rubrik) | The sources differ | *Die Quellen weichen voneinander ab* (enhetlig rubrik sedan #1715; inte *unterscheiden sich* eller *weichen ab*) | *Las fuentes difieren* (inte *Las fuentes no coinciden* eller *discrepan*) | *Les sources divergent* (13.4) |
| Om tiden (rubrik i en anteckning om datering) | About the time | *Zur Datierung* (inte *Zur Zeit*, som betyder "för närvarande") | – | – |
| folkvandringstiden, folkvandringen | – | *Völkerwanderung* | – | – |
| lager (i Lager-menyn och teckenförklaringen) | layer | Ebene | capa | *calque* överallt (inte *couche*; *couche* får stå om jordlager i händelsetexter) |
| inom {tid} från {år} | within {time} of {year} | – | – | *à moins de {within} de {at}* (inte *dans un rayon de*, som är ett avstånd) |
| flaggetikett | – | *Flagge von Niger*, *Flagge von Mali*, *Flagge von Benin* (som *Flagge von Sierra Leone*) | – | – |
| Licens: public domain (bildtext) | – | – | *Licencia: dominio público* | – |
| Okänd fotograf (kredit, `tools/bild_hamta.py`, #2118) | Unknown photographer | *Unbekannter Fotograf* som fristående kredit, *Fotograf unbekannt* i löpande bildtext | Fotógrafo desconocido | Photographe inconnu |
| Okänd konstnär (kredit, `tools/bild_hamta.py`, #2118) | Unknown artist | Unbekannter Künstler | *Artista desconocido* (*artista* är könsneutralt) | Artiste inconnu |
| Licens: public domain, licensfras i bildtext (`tools/bild_hamta.py`) | Licence: Public domain | Lizenz: gemeinfrei (äldre tyska bildtexter blandar formerna *Public domain* och *gemeinfrei* och ska jämnas ut senare) | Licencia: dominio público | Licence : domaine public (hårt mellanrum U+00A0 före kolon, inte U+202F) |
| CC-licenser i bildtext (CC0, CC BY 2.0, CC BY-SA 4.0) | oöversatta, lika på alla språk | – | – | – |
| Lgr22, årskurs 7–9 | Lgr22 (the Swedish compulsory school curriculum), Swedish school years 7–9 | – | – | *Lgr22 (le programme suédois de l'école obligatoire)*, *classes 7 à 9 (numérotation suédoise)* första gången i en text |

**Rikesnamn (kontrollerade 2026-11-14 mot öppnade artiklar på målspråkets Wikipedia):**

| Svenska | Tyska | Spanska | Franska | Anmärkning |
|---|---|---|---|---|
| Xixia (Västra Xia) | *Westliche Xia* (inte *Tanguten*, som är folket, eller *Westlich-Xia*); i löptext *die Westliche Xia*, *der Westlichen Xia* | – | – | de.wikipedia "Westliche Xia-Dynastie": "Das Reich der Westlichen Xia-Dynastie", "Geschichte der Westlichen Xia" |
| Heftaliter | – | *Heftalitas* | *Hephtalites* | es.wikipedia "Heftalita" (omdirigering från *Heftalitas*); fr.wikipedia "Shvetahûna" (omdirigering från *Hephtalites*, i texten "Ephthalites ou Hephthalites") |
| Aghlabider | – | *Aglabíes* | – | es.wikipedia "Aglabí" (omdirigering från *Aglabíes*, i texten "Los aglabíes") |
| Egyptens gamla rike | *Altes Reich* | – | *Ancien Empire* | utan "von Ägypten" och "de l'Égypte": riket står redan i gruppen Egypten |
| Norra Yuan | *Nördliche Yuan-Dynastie* (bindestreck) | – | – | |

- **Versal i spanska och franska rikesnamn:** första ordet får versal även när det är ett vanligt substantiv (*Reino visigodo*, *Dinastía Sui*, *Royaume de France*, *Dynastie Liao*), övriga ord följer avsnitt 3 (*Royaume ouïghour de Qocho*). Årtal hör inte till namnet (*Royaume de Norvège*, inte *royaume de Norvège (872-1397)*).

## 17. Land, rike, stat, nation, plats och tema (#1266)

Definitionerna står i [docs/produkt/13-ordlista.md](produkt/13-ordlista.md) ("Land, rike, stat, nation, plats och tema"). Tabellen ger ordet på varje språk. Där gränssnittet redan har ett ord står nyckeln, och ordet ändras inte här; ändringar görs i egna ärenden. Tilltalet följer avsnitt 1 (artigt, utom i texter för elever till och med 13 år).

| Svenska | Engelska | Tyska | Spanska | Franska | I `data/ui/` |
|---|---|---|---|---|---|
| plats (samlingsordet) | place | Ort (i dag; se fråga 1 nedan) | lugar | lieu | `place.label` |
| fliken "Länder och landskap" (platserna med eget kort, #1947; hette Platser till 2026-11-18) | Countries and provinces | Länder und Landschaften | Países y provincias históricas | Pays et provinces historiques | `focus.tab.places` |
| landskap (plural, knappen "Landskap i Sverige" i Sök och följ, #1947) | Provinces | Landschaften | Provincias históricas | Provinces historiques | `place.types.landskap` |
| land | country | Land | país | pays | `place.type.country`, `review.subject.Landet` |
| land (typraden på landkortet, #2470) | Country (today) | Land (heute) | País (hoy) | Pays (aujourd’hui) | `place.type.country` |
| kortets etikett när man följer en plats (#2470; Plats i en tur) | What you are following | Das verfolgen Sie gerade | Lo que está siguiendo | Ce que vous suivez | `place.followLabel` |
| försvunnet land (fliken: Försvunna länder, #2281) | former country (fliken: Vanished countries) | ehemaliges Land (fliken: Verschwundene Länder) | país desaparecido (fliken: Países desaparecidos) | pays disparu (fliken: Pays disparus) | `facts.kind.vanished`, `focus.tab.vanished` |
| självstyrt område | autonomous territory | autonomes Gebiet | territorio autónomo | territoire autonome | `place.type.autonomous` |
| rike | empire | Reich | imperio | empire | `facts.kind.empire` (se avsnitt 7, 9 och 11) |
| lagret och fliken som visar riken, stadsstäder, kulturområden och stater utan känd gräns (#2973; hette Riken) | States and areas | Staaten und Gebiete | Estados y áreas | États et aires | `layer.areas`, `focus.tab.empires`, `legend.empires`, `sources.group.empires` (neutralt namn: ordet "rike"/"empire" lovar för mycket; *Estado*/*État*/*State*/*Staat* med versal som i 9.1; spanska och franska skriver *áreas*/*aires* som i `area.kind.culture`) |
| stat | state | Staat | Estado | État | inget eget ord i gränssnittet |
| nation | nation | Nation | nación | nation | inget eget ord i gränssnittet |
| region (= världsdel) | continent | Kontinent | continente | continent | `region.<id>`, `hunt.progress`, `legend.continentNote` |
| tema (synligt ord sedan 2026-12-29: ämne) | subject (förut theme) | Bereich (förut Thema) | ámbito (förut tema) | domaine (förut thème) | `theme.label`, `focus.tab.themes` |
| platsens karta (regionvy i koden) | Place map | Karte des Ortes | Mapa del lugar | Carte du lieu | `focus.placeMap`, `regionView.title` |
| fliken "Nära en plats" (händelser nära en plats, #15; hette Vad hände här? till 2026-11-18, #1947, och dessförinnan Plats) | Near a place | In der Nähe eines Ortes | Cerca de un lugar | Près d’un lieu | `focus.tab.place` |
| urvalsraden överst i Länder och landskap (#1261): "Ett urval: N land/länder. Fler kommer." (N räknas ur de laddade länderna; ingen siffra för alla länder, den saknar källa) | A selection: N country/countries. More to come. | Eine Auswahl: N Land/Länder. Weitere folgen. | Una selección: N país/países. Habrá más. | Une sélection : N pays. D’autres suivront. | `focus.places.sample` (ett och flera) Från #2491 står landskapen också i raden: "N länder och M landskap" (`focus.places.sampleRegions`): Countries and provinces → "N countries and M provinces", "N Länder und M Landschaften", "N países y M provincias históricas", "N pays et M provinces historiques" (ordlistans ord för landskap). |
| beskedet när sökordet inte är ett land med kort (#1261; "kort" är radens kort, på tyska *Eintrag* i listan eftersom *Karte* kan läsas som karta; `sprak-de`, `sprak-es` och `sprak-fr` kontrollerar före release) | The country “…” is not among the cards yet. | Das Land „…“ hat noch keinen Eintrag in dieser Liste. | El país «…» aún no tiene ficha. | Le pays « … » n’a pas encore de fiche. | `focus.places.missing` |
| knappen i beskedet (går till fliken Nära en plats med sökordet med sig, #1261) | Go to Near a place | Zu „In der Nähe eines Ortes“ | Ir a «Cerca de un lugar» | Aller à « Près d’un lieu » | `focus.places.toNear` |

- **Land är inte rike på något språk.** *Country/Land/país/pays* är dagens land med dagens gräns; *empire/Reich/imperio/empire* är rikets historiska gräns. Översätt aldrig "landet" med *empire* eller *Reich*, eller "riket" med *country*.
- **Stat och nation används inte som synonymer till land.** *Nation*, *nación* och franska *nation* betyder folket, inte området. Delstaterna i USA heter *estados* respektive *États* (avsnitt 17.1).
- **Region** översätts inte med *region*, *Region*, *región* eller *région*, eftersom det på målspråken oftast betyder en del av ett land. Gränssnittet säger redan *continent*, *Kontinent*, *continente* och *continent*.
- **Platsens karta** (#1948) heter som i tabellen ovan. Både `place.regionMap` och `place.flatMap` använder samma knapptext för varje språk. Det står *Visa på kartan*, *Show on map*, *Auf der Karte zeigen*, *Ver en el mapa* och *Voir sur la carte*.
- **Stäng platsens karta och Sluta följa {plats}** (#3345): utgången ur kartan heter *Stäng platsens karta*, *Close the place map*, *Karte des Ortes schließen*, *Cerrar el mapa del lugar*, *Fermer la carte du lieu* (`regionView.leave`, före #3345 *Lämna …*), och medan kartan är öppen heter utgången i fokusraden *Sluta följa Småland*, *Stop following Småland*, *Småland nicht mehr folgen*, *Dejar de seguir Småland*, *Ne plus suivre Småland* (`focus.exitPlace`), så att de två utgångarna inte ser likadana ut. ?-knappen i rutan heter *Så använder du kartan*, *How to use the map*, *So nutzen Sie die Karte*, *Cómo usar el mapa*, *Comment utiliser la carte* (`regionView.help`). Artigt tilltal som i övrigt. **Ändrat i #4208:** utgången ur Följ heter i alla lägen *Lämna Följ*, *Leave Follow*, *Folgen verlassen*, *Salir de Seguir*, *Quitter Suivre* (`focus.exit` och `place.exit`; `focus.exitPlace` är borttagen), och de andra utgångarna har samma ordform: *Lämna turen*, *Lämna lektionen*, *Lämna jämförelsen*, *Lämna resan* (de *Vergleich verlassen*, *Reise verlassen*). Se [beslutet](beslut/2026-12-20-samma-utgang-4208.md). **Ändrat i #5637:** utgången ur Följ heter *Avsluta*, *End*, *Beenden*, *Terminar*, *Terminer*, och meningar som nämner knappen sätter namnet inom citattecken. Se [beslutet](beslut/2026-12-31-rattningar-helhetsgranskning-5637.md).
- **Regionvyns markörer** (#1642): *markör* är *marker*, *Markierung*, *marcador*, *marqueur* (som i övriga gränssnittet). *Hög* (markörer nära varandra på kartan) är *stack*, *Stapel*, *pila*, *pile*; *fälla ut* och *fälla ihop* är *fan out / fold up*, *auffächern / zuklappen*, *desplegar / plegar*, *déployer / refermer*. *Brickan* för händelser som gäller hela platsen är *badge*, *Schild*, *etiqueta*, *étiquette* (franskans *étiquette* är också ordet för kartans etiketter; det står kvar tills ett bättre ord hittas), och dess text är *Hela {plats}*, *All of {place}*, *Der ganze Ort: {Ort}* (inte *Ganz {Ort}*, som går sönder för platser med artikel: *ganz die Schweiz*), och på spanska och franska *Todo el lugar: {lugar}* och *Tout le lieu : {lieu}*, eftersom ett landsnamn där kräver artikel efter kön (*toda Escania*, *tout le Danemark*) och mallen inte kan välja den (avsnitt 17.2). *Markera* (en markör eller rad får ram) är *highlight*, *hervorheben*, *resaltar*, *mettre en évidence*. *Faktarutan* är *fact box*, *Faktenfeld* (som i övriga de.json), *ficha*, *fiche*. Tangenten *Enter* är *Enter*, *Eingabetaste*, *Intro*, *Entrée*, och piltangenterna på franska *touches fléchées* (som `help.s4t`). Nummer i listan skrivs *Nr.* på tyska och *n°* på franska. *Ungefärlig plats* är `place.approx`; *streckad ring* är *dashed ring*, *gestrichelter Ring*, *anillo discontinuo*, *anneau en pointillé*. Orden som kapar en platstext till ett ortnamn (`regionView.placeCut`, `regionView.placePrefix`) är listor per språk, med mellanslag runt orden.

### 17.1 Platstyper (för kommande platser; läggs i `place.type.<typ>` när typen byggs)

Förslag till typer som ännu inte finns i datan. Kolumnen "Kontrollerad" anger öppnad källa; rader med `–` kontrolleras mot målspråkets Wikipedia när typen byggs (avsnitt 4, regel 5).

| Svenska | Engelska | Tyska | Spanska | Franska | Kontrollerad |
|---|---|---|---|---|---|
| landskap (Sverige) | province (på kortet: Province) | Landschaft (historische Provinz) | provincia histórica | province historique | de: 2026-11-14, de.wikipedia "Landskap (Schweden)": "Landskap ist die schwedische Bezeichnung für eine historische Provinz"; aldrig *Provinz* ensamt, eftersom de.wikipedia "Provinz (Schweden)" leder till *Län*. en: 2026-11-14, en.wikipedia "Provinces of Sweden" ("The 25 provinces of Sweden are historical, geographical and cultural regions"); es: 2026-11-14, es.wikipedia "Escania" ("la provincia histórica o comarca (landskap) más meridional de Suecia"); fr: 2026-11-14, fr.wikipedia "Scanie" ("une province historique en Suède"). Byggd i `place.type.landskap` (#1159) |
| Bundesland (Tyskland, Österrike) | – | Land / Bundesland | – | – | de: 2026-11-14, de.wikipedia "Land (Deutschland)": *Land* är den officiella termen, "im allgemeinen Sprachgebrauch oft auch Bundesland genannt"; Österrike är inte kontrollerat. På kortet *Bundesland*, inte *Land*, eftersom *Land* redan är typen för ett land (`place.type.country`) |
| kanton (Schweiz) | – | Kanton | – | – | de: 2026-11-14, de.wikipedia "Schweiz": "26 teilsouveränen Kantonen" |
| delstat (USA och Australien) | state | Bundesstaat | estado | État | Kalifornien och New South Wales |
| prefektur | prefecture | Präfektur | prefectura | préfecture | Kyoto prefektur |
| provins | province | Provinz | provincia | province | Västra Kapprovinsen |
| departement (Peru) | department | Region | departamento | département | Cusco |
| territorium (Australien) | territory | Territorium | territorio | territoire | Northern Territory |
| grevskap (Irland) | county | Grafschaft | condado | comté | County Dublin |
| län (Estland, maakond) | county | Kreis | condado | comté | Harjumaa |
| region (Finland) | region | Region | región | région | Nyland |
| stad (huvudstad som eget kort) | city | Stadt | ciudad | ville | Kiev, Chișinău |
| guvernement (Egypten) | governorate | Gouvernement | gobernación | gouvernorat | Kairo, Giza |

De tre sista raderna gäller #3758 (R8). Typordet följer Natural Earths och Wikidatas typ för regionen (County, Region, City); `sprak-*` granskar före release, särskilt svenska "grevskap" för Irland och "län" för Estland samt tyska "Grafschaft" (Wikidata har "Kreis Harju" för Harjumaa).

De fyra sista raderna gäller #3751. Kontrollerade 2026-12-16 mot respektive språkversion av Wikipedia via språklänkarna för Q99, Q3224, Q120730, Q127167 och Q205057 i regionkort-1. Tyska använder *Region Cusco*. Singular står på kortet och plural i listan under landet.

### 17.2 Landsnamn med artikel och preposition (byggd, #1479)

**Regel:** `partOf` i `data/platser.json` lagrar **hela frasen per språk**, med den preposition och artikel som landet kräver, och mallen `place.typeOf` är bara `{type} {of}` på alla språk (ingen fast preposition i `data/ui/`). Kortets typrad är då typen följd av frasen: *Landskap i Sverige*, *Landschaft in Schweden*. Varje fras kontrolleras mot målspråkets Wikipedia när platsen byggs (avsnitt 4, regel 5), och schemat kräver en inledande preposition per språk, så att ett bart landsnamn avvisas. Skriv frasen så som språket säger den, aldrig ihopsatt för hand ur ett landsnamn. Beslut: [2026-11-14-landsnamn-med-artikel-1479.md](beslut/2026-11-14-landsnamn-med-artikel-1479.md).

**Fall från #1266 där en fast preposition blir fel** (kontrollerade mot målspråkets Wikipedia 2026-11-14; det enda i det här avsnittet som är källkontrollerat):

| Språk | Fast preposition fungerar | Kräver egen fras |
|---|---|---|
| Tyska | *in Schweden*, *in Dänemark*, *in Neuseeland* | *in der Schweiz* (de.wikipedia "Schweiz": "Die Schweiz …"), *in den USA* / *in den Vereinigten Staaten* (de.wikipedia "Vereinigte Staaten": "Die Vereinigten Staaten von Amerika", förkortat USA) |
| Franska | *en Suède* (femininum) | *au Danemark* (fr.wikipedia "Danemark": "Le Danemark …"), *aux États-Unis* (fr.wikipedia "États-Unis": "Les États-Unis …") |
| Engelska | *in Sweden*, *in Denmark* | *in the United States* (artikeln *the* behövs) |
| Spanska | *en Suecia*, *en Estados Unidos* (es.wikipedia "Estados Unidos" skriver namnet utan *los*) | – |

**Regler per språk för den som skriver en fras.** Reglerna är mönster för skribenten, inte uppgifter om världen. Alla exempel är *exempel, ej källkontrollerade här*: varje fras kontrolleras mot målspråkets Wikipedia (*Le/La/Les …*, *Die/Der …*, *El/La/Los …*, *The …*) när platsen byggs, och landets kön, tal och artikel avgörs av den källan, inte av namnet.

| Språk | Regel | Exempelformer (ej källkontrollerade här) |
|---|---|---|
| Tyska | *in* + kasus (dativ). Femininum *in der* (*in der Schweiz*), plural *in den* (*in den USA*), maskulinum och neutrum *im* (*in* + *dem*). Öar följer ofta *auf*. Kontrollera mot de.wikipedia. Som standard för delstatsfraser föreslår `sprak-de` *in den USA* (förslag från `sprak-de`, inte beslut) | *in Schweden*, *in der Schweiz*, *in den USA*, *im …*, *auf …* |
| Franska | Femininum eller maskulinum som börjar på vokal: *en*. Maskulinum som börjar på konsonant: *au*. Plural: *aux*. Öar och småstater tar ofta *à*. Delstat, region och kanton: *dans* + artikel. Könet syns inte på namnet, så fr.wikipedia (*Le/La/Les …*) avgör | *en Suède*, *au …*, *aux États-Unis*, *à …*, *dans le …* |
| Spanska | Artikeln står kvar efter *en*: *el*, *la*, *los*, *las*. *en* + *el* blir aldrig *al* eller *del*, så det är ingen kontraktion. *en Estados Unidos* och *en los Estados Unidos* är båda godtagbara; välj en form och använd den konsekvent. Mönster med artikel | *en Suecia*, *en el …*, *en los …*, *en las …* |
| Engelska | Artikeln *the* är det som oftast fallerar. Öar tar ofta *on*. Välj en form och använd den konsekvent (*the United Kingdom* eller *the UK*). *the* skrivs med liten bokstav mitt i frasen | *in Sweden*, *in the …*, *on …* |

**Frasen väljs för platsens typ.** Ett landskap kan ta *de* på spanska (öppen fråga i 17.3) medan ett land tar *en*; en delstat eller kanton kan ta *dans* på franska. Skribenten skriver därför den form som passar just typen och landet, inte en gemensam mall. **Schemakontrollen är bara ett nät:** den kräver en inledande preposition per språk (se beslutsfilen) och kan inte avgöra om artikel, kön eller kasus är rätt.

Skåne (#1159) är den första platsen med `partOf` och har frasen på alla fem språk: *i Sverige*, *in Sweden*, *in Schweden*, *en Suecia*, *en Suède*. Typraden är oförändrad (*Landskap i Sverige*, *Province in Sweden*, *Landschaft in Schweden*, *Provincia histórica en Suecia*, *Province historique en Suède*). Exemplen i högra kolumnen finns bara som provdata i `tests/platskort-landsnamn.test.mjs`; ingen plats i datan har dem än, och varje ny fras kontrolleras mot källan när platsen byggs. Fall att tänka på: Grönland "i Danmarks rike" på franska, en kanton, en amerikansk delstat.

### 17.3 Öppna frågor (ändras inte i #1266)

1. **Tyska samlingsordet: *Orte* eller *Gebiete*?** `sprak-de` föreslog *Gebiete* (planeringen i `docs/granskningar/2026-11-12-planering-regionhistoria.md`, punkt 11). Att tänka på före beslutet: *Gebiet* används redan i `data/ui/de.json` för andra områden (krigsområdet i `legend.warNote`, religionens område i `pop.religion`, Människans spridning i `layer.spreadNote` och typen *Autonomes Gebiet*), så ett kort om Grönland skulle få rubriken *Gebiet* och typen *Autonomes Gebiet*. Ändras det berörs `place.label` (*Ort*) och de övriga `place.*`-texterna med *Ort* i `data/ui/de.json`; fliken `focus.tab.places` heter sedan #1947 (2026-11-18) *Länder und Landschaften* och berörs inte längre. Avgörs av DasKrokodil efter granskning av `sprak-de`.
2. **Neuseeland/Aotearoa:** datan skriver *Neuseeland (Aotearoa)*, och de.wikipedia "Neuseeland" ger *Aotearoa* som maoriskt namn i inledningen. Ingen ändring behövs; samma mönster gäller de andra språken i `data/platser.json`.
3. **Spanska typraden för landskap: *en* eller *de*?** I dag *Provincia histórica en Suecia* (oförändrat från före #1479). `sprak-es` anmärker att *de* är normalt för administrativa indelningar (*… de Suecia*). Frasen i `data/platser.json` är hel per språk, så ändringen är en datarad (Skånes `partOf.es`), ingen kodändring. Avgörs av DasKrokodil efter granskning av `sprak-es`.
4. **Grönlands fras på franska.** *au Danemark* (som i tabellen ovan) eller ett förslag som *dans le Royaume du Danemark* (förslag, ej källkontrollerat här)? Grönland är en plats av typen `autonomous`, och Grönland ligger i Danmarks rike snarare än i Danmark. Kontrolleras mot fr.wikipedia när Grönland får `partOf`; avgörs av DasKrokodil.

## 18. Språkfynd ur översättningspasset före release 6.6.5 (#2780)

Rättat 2026-12-06 efter översättningspassen [2026-12-04](granskningar/underlag/2026-12-04-sprak-en.md) (en, [de](granskningar/underlag/2026-12-04-sprak-de.md), [es](granskningar/underlag/2026-12-04-sprak-es.md), [fr](granskningar/underlag/2026-12-04-sprak-fr.md)). Formerna gäller från nu i nya och ändrade texter. Svenskan har inte ändrats; fynd som kräver en ändring i svenskan eller en sakfråga ligger kvar i #2780.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| f.Kr. | alltid `BC`, aldrig `BCE` (sex nya händelser hade `BCE`) | – | – | – |
| platskort | *place card* | *Infokarte* | *ficha del lugar* | *fiche du lieu* (platsens karta heter *Carte du lieu*) |
| lektion | *lesson* | *Unterrichtsstunde* (knappen heter *Als Unterricht starten*) | *lección* | *leçon* |
| faktaruta | *fact box* (inte *fact card*) | *Faktenfeld* (inte *Karte*, *Faktenkarte*) | *ficha* | *fiche* |
| landskort | *country card*; i hjälptexten *country card* | *Länderkarte* (inte *Ländereintrag*) | *ficha* | *fiche* |
| Europeisk kulturhuvudstad | *European Capital of Culture* (versaler, egennamn) | *Kulturhauptstadt Europas* | *Capital Europea de la Cultura* | *capitale européenne de la culture* |
| Riksdagen (Sverige) | *the Riksdag* | första gången *schwedischer Reichstag (Riksdag)*, sedan *Riksdag*; *Reichstag* är Berlin för tyska och österrikiska läsare | *Riksdag* | *Riksdag* |
| händelse | *event* | *Ereignis* | *acontecimiento* (inte *evento*; *suceso* betyder också brott eller olycka) | *événement* |
| Nanjing | *Nanjing* | *Nanjing* | *Nankín* (som *Pekín*; *Tratado de Nankín*) | *Nanjing* |
| rikeslistan, lucka | *the list of empires*, *gap* | *Liste der Reiche*, *Lücke* | *la lista de imperios*, *hueco* (inte *vacío*, *intervalo vacío*, *laguna*) | *la liste des empires*, *lacune* (inte *royaumes*) |
| markör (plats på kartan) | *marker* | *Markierung* | *marcador* | *marqueur* (inte *repère*) |
| Voting Rights Act | *Voting Rights Act* | *Voting Rights Act* | *Ley de Derecho al Voto*, *Decimoquinta Enmienda* (ordningstal ska skrivas ut) | *Voting Rights Act*, *15e amendement* |
| Isländska fristaten | *Icelandic Commonwealth* | *Isländischer Freistaat* (*Freistaat* ensamt är Bayern, Sachsen och Thüringen) | *Mancomunidad Islandesa* | *État libre islandais* |
| Karamanlidynastin i Tripoli | *Karamanli dynasty* | *Karamanli-Dynastie (Tripolitanien)* (inte Karamaniderna i Anatolien) | *Dinastía Karamanli* | *Dynastie Karamanli* |

**Typografi som granskningen tog upp:** typografisk apostrof `’` i engelska och franska (inte rak `'`), utom i namn som *Rus'*, *Ge'ez*, *Qal'at*, *Chang'an*; `per cent` på engelska (inte `percent`); franska tal med procent skrivs `NN %` med hårt mellanrum (inte `pour cent`); franska citattecken `« text »` med hårda mellanrum, aldrig `“…”`; `Un día como hoy` (inte `Tal día como hoy`) i spanskan; tyska tusental med punkt från fyra siffror (`9.000`); `Geschichte der USA`, inte `von den USA`.

**Översättningen lägger aldrig till uppgifter.** Granskningen hittade fem tillägg som svenskan saknar (byggtiden 1863–1869 för järnvägen, "UN-Generalversammlung", "auf Öland", "Genehmigungserfordernis lief ins Leere", "environ" före ett exakt tal). De är borttagna. Är en sådan uppgift riktig och önskad läggs den först in i svenskan och källkontrolleras av historikern.

**Öppna frågor (inte avgjorda här):** Kyiv eller Kiev (de *Kiew (Kyjiw)*, fr *Kiev*) och riksdagens namn i äldre tyska texter beslutas i #2780; namn mot de.wikipedia och fr.wikipedia för *Anuschteginiden*, *Khoshut-Khanat*, *Chafadschi*, *Imperio jorezmita*, *Imperio Sur* och *Lydie* kontrolleras av historikern.

## 19. Språkfynd ur översättningspasset före release 6.7.0 (#2978)

Rättat 2026-12-07 efter [översättningspasset 2026-12-06](granskningar/underlag/2026-12-06-sprak.md). Formerna gäller från nu i nya texter.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| Panteleimon (helgonet, kyrkan i Gorno Nerezi) | *Saint Panteleimon* | *der heilige Panteleimon* (*dem heiligen Panteleimon geweiht*; inte *Pantaleon*), som svenskan | *San Pantaleón* (vedertaget spanskt namn, oförändrat) | *saint Pantéléimon* |
| notetiteln "Om årtalet" | *About the year* (inte *About the date*, som är "Om datumet") | *Zum Jahr* / *Zur Jahreszahl* | *Sobre el año* | *À propos de l’année* |
| "Idag i historien" (`jump.onThisDay`, ett och flera) | *On this day* | *Heute in der Geschichte* | *Un día como hoy* i både singular och plural (inte *Tal día como hoy*) | *Ce jour dans l’histoire* |
| landet i hjälptexten (`help.glossary.countryText`) | *On a country card, the country is the area inside present-day borders.* | *Auf der Länderkarte ist das Land das Gebiet innerhalb der heutigen Grenzen.* | *En la ficha de un país, el país es el territorio dentro de sus fronteras actuales.* | *Sur la fiche d’un pays, le pays est le territoire à l’intérieur des frontières actuelles.* |

**Spansk typografi (inte fransk):** inget mellanrum före `:` och `;`, inga mellanrum innanför «…», och klockslag utan mellanrum (*a las 5:17 h, hora local*). Det hårda mellanrummet före skiljetecken gäller bara franskan. `tests/typografi-fr-es.test.mjs` kontrollerar det.

## 20. Riksdag på tyska (#2999, beslut av DasKrokodil 2026-12-07)

Beslutet: ordlistans regel för Riksdag gäller i alla tyska händelsetexter. *Reichstag* är Berlin för tyska och österrikiska läsare.

| Svenska | Tyska |
|---|---|
| Riksdagen (Sverige), första gången i en text | *der schwedische Reichstag (Riksdag)* |
| Riksdagen (Sverige), därefter | *der Riksdag*; sammansättningar *Riksdagsabgeordnete*, *Riksdagsgebäude*; i rubriker *Riksdag* direkt |
| Tysklands riksdag (Bismarcks tid) | *der Reichstag* (rätt namn, behålls: `sjukforsakringslagen-1883`) |
| Danmarks riksdag | *Rigsdag* (*des dänischen Rigsdags* första gången) |
| Polen-Litauens riksdag | *Parlament, der Sejm* |
| Japans riksdag (Imperial Diet) | *Parlament*, *die Imperial Diet* (inte *Reichstag*) |

Genomfört i 18 händelser (`riksbanken-grundas`, `riksdagen-i-vasteras-1527`, `representationsreformen`, `regeringsformen-1809`, `balastugan`, `bernadotte-vald-i-orebro`, `allman-rostratt-for-man-1911`, `kvinnor-rostar-1921`, `sveriges-forsta-nationalparker`, `folkpensionen-1913`, `attatimmarsdagen-blir-lag-1919`, `umea-universitet-invigs`, `allmanna-tillaggspensionen-antas-1959`, `meankieli-blir-minoritetssprak`, `lublinunionen`, `meijikonstitutionen-1889`, `kvinnor-rostar-1946`, `kvinnlig-rostratt-danmark-1915`); `folkhemstalet-1928` och `forsta-samiska-landsmotet-i-ostersund` hade redan formen.

**Namn mot de.wikipedia (2026-12-07):** *Anuschteginiden* stämmer (de.wikipedia: Anuschteginiden). *Chafadschi* är de.wikipedias namn på begreppssidan för orten (artikeln heter Ḫafāǧī); texten behålls. *Khoshut-Khanat*: de.wikipedia har ingen sida "Khoshut" (404); formen är inte kontrollerad och står kvar.
**Menschenrechtsverletzungen:** `sanningskommissionen-i-sydafrika-1996`, `svalten-i-etiopien-1983-1985` och `xinjiang-fn-rapport-2022` jämfördes med svenskan: den säger *kränkningar av* eller *brott mot de mänskliga rättigheterna*, så *Menschenrechtsverletzungen* stämmer och står kvar (ingen ändring; Kina-noten i `platser.json` var det som sade "övergrepp").

## 21. Spanska fynd kvar efter #2780 (#3000)

- **Bahusia:** spanska Wikipedia heter landskapet *Bahusia* (artikeln "Bohuslän" omdirigerar dit). Alla spanska texter skriver nu *Bahusia* (sex fält ändrade från *Bohuslän*).
- **Acontecimiento, inte suceso/evento:** *suceso* betyder i Spanien oftast olycka eller brott; *evento* används för klimathändelser (*evento del 4,2 ka*, *evento climático*) och idrottsevenemang (*evento deportivo*), som står kvar. Övriga ställen där det betyder en händelse på kartan är *acontecimiento* (tio notetexter, en sammanfattning, ett landskortsfält; i bildtexten till `vietnamkriget` *episodio concreto*, eftersom det är en enskild händelse inom ett krig). *Los sucesos de enero* (Vilna), *Sette Giugno* och Adalen-skotten behåller *suceso* där det beskriver våld, och *sucesor/sucesores* är ett annat ord.
- **Kontrollerat mot es.wikipedia (2026-12-07):** *Ley de Derecho al Voto de 1965* (artikeln heter "Ley de derecho de voto de 1965", ingressen använder *Ley de Derecho al Voto de 1965*) och *Decimoquinta Enmienda a la Constitución de los Estados Unidos* stämmer; *Imperio jorezmita* stämmer (artikeltitel). *Imperio Sur* är **inte kontrollerat** (ingen sida öppnad) och står kvar.
- **Olivenza och Kosovo (beslut av DasKrokodil 2026-12-07: återge vad källorna säger och vem som säger det):** de spanska texterna återger redan svenskan sak för sak ("España administra el territorio. Portugal no reconoce la soberanía española sobre él. No hemos encontrado una postura explícita del Gobierno sueco."; Kosovos kort säger inget om erkännanden). Ingen ändring behövdes.

## 22. Franska fynd kvar efter #2780 (#3001)

- **Kyiv (beslut av DasKrokodil 2026-12-07):** staden skrivs *Kyiv* i alla franska texter (händelser, ortnamn, väg). *Rus’ de Kiev* behålls som namn på det historiska riket (så heter det på fr.wikipedia). Notera att fr.wikipedia själv skriver *Kiev* som artikeltitel (flyttskyddad; FN:s franska form är sedan 2022 *Kyïv*); beslutet gäller projektets enhetlighet med svenskan och engelskan.
- **Autochtones:** versal bara för Kanada. Om USA och Alaska skrivs *autochtones* med liten bokstav (nio ställen i fem händelser).
- **Procent:** *NN %* med hårt mellanrum (U+00A0); fyra fält rättade (två händelse- och rikesfält från #2957, ett fun fact och ett turssteg om Förintelsen).
- **Apostrof:** typografisk `’` i gränssnittstexten (`hunt.timeYear`). Raka apostrofer som är kvar står i namn och engelska titlar (*Tak'alik Ab'aj*, *Ma'in*, *Bunker's Hill*).
- **Kontrollerat mot fr.wikipedia (2026-12-07):** *Lydie*, *État libre islandais* och *Empire khwarezmien* stämmer. *ibn/ben*: *Ibn* skrivs *Ibn* (exempel Ibn Battûta); *Saïd ben Sultan* gick inte att kontrollera (sidan fanns inte på den adressen) och står kvar.
- **Avarga/Avraga:** inte avgjort här (historikern avgör). Fr.wikipedia har artikeln *Avarga* (texten skriver *Awarga*); *Avraga* finns inte där. Svenskan skriver *Avraga*; engelska, tyska, spanska och franska skriver *Avarga*. Raden är orörd.

## 23. Engelska fynd kvar efter #2780 (#2998)

- **Baekje:** kungariket skrivs *Baekje* (ordlistan, Wikidata Q28428), också i `sumo-vid-hovet-642` (förut *Paekche*, två fält). I det engelska Wikipedia-namnet *Later Paekche* används formen som titel och behålls där den citeras.
- **Per cent:** alltid *per cent* (britisk stavning) i löpande text, aldrig *percent*; åtta fält i sju händelser rättade. Platshållaren `{percent}%` i `data/ui/en.json` är en variabel och rörs inte.
- **BC:** aldrig *BCE* (`boplatsen-carbuna-negrub`).
- **Apostrof:** typografisk `’` i löpande text och possessiv efter plural (*Athens’*, *the empires’*, *the students’*; fem fält rättade). Raka apostrofer står kvar i namn: *mit'a*, *Ba'athist*, *Ra'iatea*, *Ge'ez*, *Matå'pang*, *al-Sa'di*, *Wu Cheng'en*, *d'Alembert*, *M'banza-Kongo*, *D'Entrecasteaux*, *Maz'un*, *Musta'sim*, *Te' K'inich*, *K'ak' Tiliw*, *Jami'*, *Rub' al Khali*, *Yatha'*, *Kievan Rus'*, *'Eua*, *L'Anse aux Meadows*.

## 24. Ordval om folk, tro och "upptäckter" (#4324, 2026-12-21)

Underlag: antropologens punkt K9 i [faktabalansgranskningen 2026-12-21](granskningar/2026-12-21-faktabalans/antropolog.md) och [beslutet 2026-12-21](beslut/2026-12-21-faktabalans-och-granskare-fran-folk.md). Inga fakta har ändrats, bara ordval.

| Svenska (före → efter) | Engelska | Tyska | Spanska | Franska | Varför och källa |
|---|---|---|---|---|---|
| paleoeskimåisk → *paleo-inuitisk (äldre benämning: paleoeskimåisk)* | *Paleo-Inuit (older term: Paleo-Eskimo)* | *paläo-inuitisch (älterer Begriff: paläoeskimoisch)* | *paleoinuit (término antiguo: paleoesquimal)* | *paléo-inuit(e) (terme ancien : paléo-esquimau/-aude)* | Inuit Circumpolar Council föreslår *Inuit* och *Paleo-Inuit* i stället för *Eskimo* och *Paleo-Eskimo* ([Paleo-Eskimo – Wikipedia](https://en.wikipedia.org/wiki/Paleo-Eskimo), `wp-paleo-eskimo`). Den äldre termen står kvar inom parentes, eftersom svensk facklitteratur (och sv.wikipedia) använder den och ingen svensk källa för *paleo-inuitisk* har hittats. Gäller Independence I, Dorset och bildtexten till Saqqaq. I Alaska används inte *Inuit* av alla, så termen används inte där. |
| de förfäderliga puebloindianerna → *pueblofolkens förfäder* | *the Ancestral Puebloans* (oförändrat) | *die Ancestral Puebloans* (oförändrat) | *los antepasados de los pueblos pueblo (Ancestral Puebloans)* (förut *los indios pueblo ancestrales*) | *les Pueblos ancestraux* (oförändrat) | Dagens pueblofolk föredrar *Ancestral Pueblo peoples*, och forskarna ser dem som föregångare till dagens pueblofolk ([Ancestral Puebloans – Wikipedia](https://en.wikipedia.org/wiki/Ancestral_Puebloans), `wp-ancestral-puebloans`). *Pueblofolkens förfäder* är en beskrivning i löptext, inte ett namn; namnregeln för gruppen *Ancestral Puebloans* (avsnitt 9.22) gäller fortfarande. Puebloerna → *pueblofolken* i `pueblorevolten-1680`, som i rutorna Om kartan. |
| Hedningarna → *den gamla trons anhängare*; hednisk dyrkan → *dyrkan av de gamla gudarna* | *adherents of the old faith*; *worship of the old gods* | *die Anhänger des alten Glaubens*; *Verehrung der alten Götter* | *los seguidores de la antigua fe*; *culto a los antiguos dioses* | *les fidèles de l’ancienne foi* ; *culte des anciens dieux* | *Hedning* är de kristnas ord om andra. Källan talar om de nordiska gudarna ([Christianization of Iceland – Wikipedia](https://en.wikipedia.org/wiki/Christianization_of_Iceland)). |
| upptäckte (om européer och platser där folk redan fanns) → *nådde*; annars med citattecken | *reached*; *“discovery”* | *erreichte*; *„Entdeckung“* | *llegó a*; *«descubrimiento»* | *atteint*; *« découverte »* | `balboa-nar-stilla-havet-1513` (*nådde Stilla havet*), bildtexten till `queiros-pa-espiritu-santo` (*som Queirós nådde*) och `hobsons-suveranitetsproklamationer` (*Cooks ”upptäckt”*, eftersom det var Storbritanniens eget skäl). Vetenskapliga upptäckter (grundämnen, himlakroppar, fynd) och obebodda platser (Frans Josefs land, Sydgeorgien, São Tomé) behåller *upptäckte*. `fedtjenkoglaciaren-upptacks-1878` säger nu vem som upptäckte glaciärens nedre del (V. F. Osjanin, `wp-ru-lednik-fedchenko`). Texter som granskar ordet (turen *Hur vet vi det här?* och missuppfattningen om Machu Picchu) är oförändrade. |
| egen mytologi → *egna berättelser* | *stories* | *Erzählungen* | *relatos* | *récits* | Beslutet [2026-12-03](beslut/2026-12-03-tro-utan-stat-kort-873.md): *berättelse* i stället för *myt*. Gäller `moriori-pa-chathamoarna`. *Grekisk mytologi* (asteroiden Asia) står kvar. |

**"Enligt Wikipedia" i sammanfattningar.** Källan står i händelsens `sources`, inte i texten (alla 142 berörda händelser hade redan Wikipedia-posten i `sources` och i `data/sources.json`). "Enligt Wikipedia", "Wikipedia kallar …", "Artikeln …", "Sidan säger …" och motsvarande på en, de, es och fr har tagits bort ur `summary`. Där påståendet är en bedömning (först, äldst, längst, bäst bevarad, rekord) skrivs det i stället *räknas som*, *beskrivs som* eller *har kallats* (en *is regarded as*, de *gilt als*, es *se considera*, fr *est considéré comme*), så att det inte blir säkrare än källan. Där en annan namngiven källa säger något annat står det kvar öppet: *enligt en källa* / *enligt en annan källa* (en *according to one source / another source*, de *einer (anderen) Quelle zufolge*, es *según una/otra fuente*, fr *selon une/une autre source*). I `note` (rutan "Källorna skiljer sig") får källorna fortfarande nämnas vid namn.

## 25. Kortare texter i rutorna (#4360, #4363, 2026-12-22)

Beslut: [2026-12-22-kortare-texter-och-platskortet-4360](beslut/2026-12-22-kortare-texter-och-platskortet-4360.md). Svenskan skrevs först; översättningarna ändrar inte fakta. Artigt tilltal (*Sie*, *usted*, *vous*) som förut.

| Svenska | Engelska | Tyska | Spanska | Franska | Anmärkning |
|---|---|---|---|---|---|
| Vad är det här? (knappen som fäller ut en förklaring) | What is this? | Was ist das? | ¿Qué es esto? | Qu’est-ce que c’est ? | Hårt mellanrum före ? på franska |
| Skämttexter (i stället för "Skämtbilder" i issuet: det är texter som skämtar, inte bilder) | Humorous texts | Scherztexte | Textos de humor | Textes humoristiques | |
| Stat (kortets och sökningens typ för ett rike; ordlistans *Rike* och "Rikets berättelse" är oförändrade) | State | Staat | Estado | État | Samma ord som i avsnitt 9.1a (stat utan känd gräns) |
| Hoppa till {time} (platskortets knapp till platsens nästa händelse) | Jump to {time} | Zu {time} springen | Ir a {time} | Aller à {time} | Samma mönster som Hoppa till {year} i Visste du?-kortet |
| Pausa uppspelningen när … (rubrik; valen fortsätter meningen) | Pause playback when … | Wiedergabe anhalten, wenn … | Pausar la reproducción cuando … | Mettre la lecture en pause quand … | Valen är satsdelar, ingen upprepning av Pausa |
| Visar ±{n} år runt {at} (märket i Just nu) | Showing ±{n} years around {at} | Zeigt ±{n} Jahre um {at} | Muestra ±{n} años en torno a {at} | Affiche ±{n} ans autour de {at} | |
| tidsskalan ändras här (teckenförklaringens skarv) | the time scale changes here | hier ändert sich der Zeitmaßstab | aquí cambia la escala de tiempo | l’échelle de temps change ici | |
| Om citatet (raden som fäller ut källa och regel) | About the quote | Über das Zitat | Sobre la cita | À propos de la citation | |

I texter som besökaren ser heter kortet *Visste du?-kort* (inte *fun fact*); Källor-sidan följer i #4340.

## 26. Slavhandeln (#399, 2026-12-24)

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| förslavade människor (inte "slavar") | enslaved people | versklavte Menschen | personas esclavizadas | personnes réduites en esclavage |
| Windward Coast | the Windward Coast | die Windward Coast | la Costa de Barlovento | la Côte au Vent (Windward Coast) |

## Punktskrift (#5560, 2026-12-30)

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| punktskrift, blindskrift (Brailles system) | braille | Brailleschrift | el braille | le braille |
| punktskrift (andra system med upphöjda punkter) | dot script | Punktschrift | escritura de puntos | écriture en points |
| upphöjda bokstäver, upphöjda punkter | raised letters, raised dots | erhabene Buchstaben, erhabene Punkte | letras en relieve, puntos en relieve | lettres en relief, points saillants |
| blinda (människor, elever) | blind people, blind pupils | blinde Menschen, blinde Schüler | personas ciegas, alumnos ciegos | les aveugles, élèves aveugles |
| Marrakechfördraget | the Marrakesh Treaty | der Vertrag von Marrakesch | el Tratado de Marrakech | le traité de Marrakech |

## Ämne (#5055, provläget ?prova=amnen)

**Ändrat 2026-12-29 (#5350 f, DasKrokodils ja):** gränssnittet har ett enda ord, "ämne", också för de 22 handplockade temana i `data/teman.json` (Sök, Meny, kort, Hjälp, Kom igång). I koden och datan heter de fortfarande teman (`theme.*`, `data/teman.json`); bara de synliga orden ändrades, inte strukturen. Svenskans "ämne" betyder alltså både en grupp av kategorier (data/amnen.json) och ett handplockat tema; på de andra språken gäller samma ord (engelska subject, tyska Bereich, spanska ámbito, franska domaine).

| Svenska | Engelska | Tyska | Spanska | Franska | Nyckel |
|---|---|---|---|---|---|
| ämne | subject | Bereich (inte Thema) | ámbito (inte tema) | domaine (inte thème) | `amne.*` |
| underämne (ett av de handplockade temana där de står under ett ämne, i ämnesarket) | subtopic | Unterbereich | subámbito | sous-domaine | `amne.themes`, `amne.antalUnderamnen` |
| lämna ämnet (utgången bredvid det valda ämnet) | leave subject | Bereich verlassen | salir del ámbito | quitter le domaine | `amne.leave` |

**Två nivåer (#5664):** i ämnesarket står de åtta ämnena och under dem de handplockade temana, som där heter **underämnen**. I Sök, på temats kort och i Meny heter de fortfarande ämnen (beslutet 2026-12-29).

## Teckenspråk (#5559, 2026-12-30)

Varje teckenspråk är ett eget språk med eget namn. Skriv *döv* (aldrig "dövstum"), *teckna* och *hörande*. I löptext skrivs namnet ut och förkortningen sätts inom parentes första gången.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| teckenspråk | sign language | Gebärdensprache (inte Zeichensprache) | lengua de señas | langue des signes |
| tecken; teckna | sign; to sign | Gebärde; gebärden | seña; usar señas | signe; signer |
| döva; hörande | deaf people; hearing people | Gehörlose; Hörende | personas sordas; oyentes | sourds; entendants |
| dövskola, skola för döva | school for deaf pupils | Gehörlosenschule | escuela para personas sordas | école pour sourds |
| talspråk | spoken language | Lautsprache | lengua hablada | langue parlée |
| amerikanskt teckenspråk (ASL) | American Sign Language (ASL) | Amerikanische Gebärdensprache (ASL) | lengua de señas estadounidense (ASL) | langue des signes américaine (ASL) |
| brittiskt teckenspråk (BSL) | British Sign Language (BSL) | Britische Gebärdensprache (BSL) | lengua de señas británica (BSL) | langue des signes britannique (BSL) |
| franskt teckenspråk (LSF) | French Sign Language (LSF) | Französische Gebärdensprache (LSF) | lengua de señas francesa (LSF) | langue des signes française (LSF) |
| svenskt teckenspråk | Swedish Sign Language | Schwedische Gebärdensprache | lengua de señas sueca | langue des signes suédoise |

## Akanfolkens berättelser (#5530, 2026-12-31)

Akan är flera folk: skriv *akanfolken*, och *asante*, *fante* eller *bono* när källan säger vilket. Gudarnas och gestalternas namn är desamma på alla språk. *Anansi* används bara om berättelserna i Karibien och Nederländerna.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| akanfolken | the Akan peoples | die Akan-Völker | los pueblos akan | les peuples akan |
| asantefolket; fantefolket | the Asante; the Fante | die Asante; die Fante | los asante; los fante | les Ashanti; les Fanti |
| Guldstolen | the Golden Stool | der Goldene Stuhl | el Trono de Oro | le Trône d’or |
| spindelberättelser (anansesem) | spider stories | Spinnengeschichten | cuentos de la araña | contes de l’araignée |
| skogsväsendet Mmoatia | the forest being Mmoatia | das Waldwesen Mmoatia | el ser del bosque Mmoatia | l’être de la forêt Mmoatia |
| dagsnamn | day names | Tagesnamen | nombres de los días | noms des jours |

## Slaviska gudar (#5536, 2026-12-31)

Skriv *Volos* i texter om eden 971 och *Veles* om den sentida myten; båda är samma gud. *Rodnovery* är den nya tron från 1900-talet och används aldrig om den gamla.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| Perun | Perun | Perun | Perún | Péroun |
| Svantevit | Svantevit | Swantewit | Svantevit | Svantevit |
| Triglav | Triglav | Triglaw | Triglav | Triglav |
| Svarozjits | Svarozhits | Svarožić | Svarozhits | Svarojits |
| Chors; Dazjbog; Mokosj | Khors; Dazhbog; Mokosh | Chors; Daschbog; Mokosch | Jors; Dazhbog; Mokosh | Khors; Dajbog; Mokoch |
| Nestorskrönikan | the Primary Chronicle | die Nestorchronik | la Crónica de Néstor | la Chronique de Nestor |
| ranerna | the Rani | die Ranen | los ranos | les Ranes |
| gudabild | idol | Götterbild | ídolo | idole |
| Velesboken | the Book of Veles | das Buch des Veles | el Libro de Veles | le Livre de Veles |

## Södra Afrikas berättelser (#5535, 2026-12-31)

Skriv folkets namn (*ǀxam*, *zulu*, *shona*, *hambukushu*) när källan säger vilket, annars *san*. Klickljuden skrivs med sina egna tecken (ǀ, ǁ, ǃ, ǂ), aldrig med lodstreck eller utropstecken. Äldre källors ord för san används bara i boktitlar.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| ǀxamfolket; på ǀxam | the ǀXam; in ǀXam | die ǀXam; auf ǀXam | los ǀXam; en ǀxam | les ǀXam; en ǀxam |
| Bönsyrsan (ǀKaggen) | the Mantis | die Gottesanbeterin | la Mantis | la Mante |
| koantilop | hartebeest | Kuhantilope | alcélafo | bubale |
| älgantilop | eland | Elenantilope | eland | éland |
| zulufolket | the Zulu | die Zulu | los zulúes | les Zoulous |
| Malotibergen | the Maloti Mountains | die Maloti-Berge | los montes Maloti | les monts Maloti |
| de invigda | the initiated | die Eingeweihten | los iniciados | les initiés |

## Koreanska berättelser (#5532, 2026-12-31)

Koreanska namn skrivs med den sydkoreanska latiniseringen (*Dangun*, *Jumong*, *Goguryeo*), på alla språk utom *Koguryo* på franska. Orter i Nordkorea skrivs som i engelska Wikipedia (*Paektu*, *Kangdong*). Skriv aldrig att riket grundades 2333 f.Kr.: det är legendens årtal.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| björnen som blev kvinna; björnkvinnan (Ungnyeo) | the bear who became a woman; the bear woman | die Bärin, die eine Frau wurde; die Bärenfrau | la osa que se convirtió en mujer; la mujer osa | l’ourse devenue femme ; la femme-ourse |
| malört | mugwort | Beifuß | artemisa | armoise |
| vindens gudinna (Yeongdeung) | the goddess of the wind | die Göttin des Windes | la diosa del viento | la déesse du vent |
| Dagen då himlen öppnades (Gaecheonjeol) | the day the heavens opened | der Tag, an dem sich der Himmel öffnete | el día en que se abrió el cielo | le jour où le ciel s’ouvrit |
| schaman | shaman | Schamane | chamán | chamane |

## Aboriginska berättelser (#5537, 2026-12-31)

Skriv alltid folkets namn (*aṉangu*, *bininj*, *gunditjmara*, *yuwaalaraay/euahlayi*), aldrig "aboriginerna tror". Folkens egna ord (*Tjukurpa*) översätts inte. *Drömtiden* används bara när ordet självt förklaras. Tyska: inte *Aborigines* i ny text. Ordet *mytologi* används bara om lagret Mytologi i den här delen.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| ursprungsfolk (i Australien) | First Peoples | die ersten Völker | los primeros pueblos | les premiers peuples |
| Drömtiden | Dreamtime | Traumzeit | Tiempo del Sueño | Temps du rêve |
| skaparförfader | creation ancestor | Schöpferahn, Schöpferahnin | antepasado creador, antepasada creadora | ancêtre créateur, ancêtre créatrice |
| skapelsespår | Dreaming path | Schöpfungspfad | senda de la creación | chemin de la création |
| Regnbågsormen | the Rainbow Serpent | die Regenbogenschlange | la Serpiente Arcoíris | le Serpent arc-en-ciel |
| fiskfällor | fish traps | Fischfallen | trampas para peces | pièges à poissons |
| Narransjön | Narran Lake | der Narran-See | el lago Narran | le lac Narran |

## Inuitiska berättelser (#5533, 2026-12-31)

Skriv *inuit*, aldrig det äldre ordet, som bara får stå i boktitlar. Skriv *angakkuq, en schaman* första gången. Namnen på havets moder följer den trakt berättelsen kommer från.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| inuit; inuitisk | the Inuit; Inuit | die Inuit; der Inuit (genitiv) | los inuit; inuit | les Inuit; inuit(e) |
| havets moder | the mother of the sea | die Mutter des Meeres | la madre del mar | la mère de la mer |
| Månens man | the Moon Man | der Mondmann | el Hombre de la Luna | l’Homme de la Lune |
| stormfågel | fulmar | Eissturmvogel | fulmar | fulmar |
| hjälpande | helping spirit | Hilfsgeist | espíritu auxiliar | esprit auxiliaire |
| trumdans och trumsång | drum dancing and singing | Trommeltanz und Trommelgesang | la danza y el canto con tambor | la danse et le chant au tambour |

## Berättelser som vandrar (#5603, 2026-12-31)

Forskningen talar om lån, påverkan, förlaga och gemensamt motiv. Skriv aldrig "stulen" eller "kopia", och skriv vem som menar vad när forskarna är oense.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| förlaga | source | Vorlage | fuente | source |
| lån (av en berättelse) | borrowing | Entlehnung | préstamo | emprunt |
| Utnapishtim | Utnapishtim | Utnapischtim | Utnapishtim | Utnapishtim |
| Noa; arken | Noah; the ark | Noah; die Arche | Noé; el arca | Noé ; l’arche |
| Nuh; berget Judi | Nuh; Mount Judi | Nuh; der Berg Dschudi | Nuh; el monte Yudi | Nuh ; le mont Joudi |
| Första Moseboken | Genesis | das Buch Genesis | el Génesis | la Genèse |
| Hesekiel | Ezekiel | Ezechiel | Ezequiel | Ézéchiel |
| Tammuz | Tammuz | Tammus | Tamuz | Tammouz |
| uttåget | the exodus | der Auszug | el éxodo | l’Exode |
| pesach | Passover | Pessach | Pésaj | Pessah |
| djupet (tehom) | the deep | die Tiefe | el abismo | l’abîme |

## Berättelser från Nordamerikas urfolk (#5534, 2026-12-31)

Skriv folkets namn (*navajo*, *cherokee*, *tlingit*, *haida*), aldrig "indiansk" eller "indianska myter". *Urfolk* bara när flera folk avses. *Korpen* är en person i berättelsen och har stor bokstav på svenska, spanska och franska.

| Svenska | Engelska | Tyska | Spanska | Franska |
|---|---|---|---|---|
| Nordamerikas urfolk | the Indigenous peoples of North America | die indigenen Völker Nordamerikas | los pueblos indígenas de Norteamérica | les peuples autochtones d’Amérique du Nord |
| navajofolket (diné) | the Navajo (Diné) | die Navajo (Diné) | los navajos (diné) | les Navajos (Diné) |
| cherokeefolket; östra cherokeefolket | the Cherokee; the Eastern Band of Cherokee | die Cherokee; die östlichen Cherokee | los cheroquis; los cheroquis del este | les Cherokees ; les Cherokees de l’Est |
| tlingit; haida | the Tlingit; the Haida | die Tlingit; die Haida | los tlingit; los haida | les Tlingit ; les Haïda |
| Korpen | Raven | der Rabe | el Cuervo | le Corbeau |
| Vattenspindeln | the Water Spider | die Wasserspinne | la Araña de Agua | l’Araignée d’eau |
| Spindelkvinnan | Spider Woman | die Spinnenfrau | la Mujer Araña | Femme Araignée |
| Monsterdödaren | Monster Slayer | der Monstertöter | el Matador de Monstruos | Tueur de Monstres |
| totempåle | totem pole | Totempfahl | tótem | mât totémique |
