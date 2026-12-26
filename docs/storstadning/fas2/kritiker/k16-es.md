# k16-es: modersmålsgranskning, spanska

**Helhetsutslag:** Spanskan är genomgående begriplig, rätt tilltal (usted) i det mesta och rätt typografi (¿ ¡ a. C. «»); jag hittade inga sakfel, inga svenska rester och inga oöversatta nycklar. De allvarligaste bristerna är tre: (1) "Estado" används för stat, delstat och status på samma skärm (fynd 002), (2) tilltalet är fel eller blandat på fyra ställen (003) och (3) texter som är skrivna för Spanien och som blir främmande eller anstötliga i Latinamerika, främst "coge" i lärartexten (004, 005). Därtill kvarvarande "Enfoque" (001) och navigationstexter till en meny "Más" som inte finns (006). Inget blockerar användning; ingen modersmålsläsare har läst texten och sprak.json säger ändå "reviewed" (015).

Ändrat: ingenting i repot. Alla uppgifter hämtade från kopian i storstadning/wt.

## Fynd (värst först)

### k16-es-001 (allvar 2, sett): Det förbjudna ordet "Enfoque" och den otympliga utgången "Salir de Seguir" finns kvar
*Område:* Gränssnitt: lineage, focus

ui:lineage.followLabel = "Seguir {name} en Enfoque"; ui:lineage.legend = "…se puede seguir en Enfoque. Marco discontinuo…". Ordlistan (beslut 2026-11-11, #1140) förbjuder "Enfoque"/"modo Enfoque" i gränssnittet, och läget heter "siguiendo/Seguir". Dessutom focus.exit = "Salir de Seguir" (ett lägesnamn som objekt till verbet, läses som en titel, inte som en handling); i #3345 användes redan "Dejar de seguir". ui:speciesCompare.scroll "enfoque la tabla" är tangentbordsfokus och kan läsas som substantivet Enfoque bredvid det förbjudna lägesnamnet. Svenskan har samma kvarlevor (sv: "i Fokus"), så rättningen börjar i sv.

*Förslag:* followLabel: "Seguir {name}"; legend: "…se puede seguir (botón Seguir)…"; focus.exit: "Dejar de seguir"; speciesCompare.scroll: "…coloque el cursor en la tabla y use las flechas" (utan ordet enfoque).
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt, arbetskopia av main 0aeb1e00/data/ui/es.json

### k16-es-002 (allvar 2, sett): "Estado" betyder fyra olika saker på samma skärm: stat, delstat, status och granskningsstatus
*Område:* Gränssnitt: Källor, faktaruta, plats, ordlista

ui:facts.kind.empire "Estado" (Stat), ui:place.type.state "Estado" (Delstat), ui:facts.card.status "Estado" och ui:sourcesSummary.filter "Estado" (Status = granskningsnivå), plus "el estado se refiere…" (review.subjectHelp.*) med gemen. En spansk läsare som ser filtret "Estado" i Källor tror att det gäller stater, inte Utkast/Källkontrollerad. Svenska skiljer Stat/Delstat/Status. Att "Estado" skrivs med versal i riken och gemen för granskningsstatus räddar det inte: versalen syns inte i en rubrik eller en knapp. Bekräftar k15-sprakprov (3 rader) och k15-stickprov. Gäller även en (State) och fr (État) men inte de.

*Förslag:* Status (granskning): "Nivel de revisión" (filter och kort); Delstat: "Estado federado" (eller "provincia/región" när landet inte är en federation: lägg i ordlistan); Stat: "Estado" oförändrat. Skriv de tre i ordlistan avsnitt 5 så att de inte kolliderar igen.
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt, (arbetsmapp, ej incheckad) k15-sprakprov.json

### k16-es-003 (allvar 2, sett): Tilltalet är fel eller blandat på fyra ställen: elevuppdraget Källdetektiven, mongolvaldet-fall, prova.vasen, lärarbladets lektionstext
*Område:* Tilltal (tú/usted)

(a) ui:print.detectiveIntro (elevblad för Källdetektiven, ett elevuppdrag enligt beslut 2026-11-07 skolpilot och 2026-11-08 punkt 2): sv har "du" men es har "Vaya… pulse… Lea… responda" (usted); uppdragstexter ska ha tú. (b) d:turer/mongolvaldet-fall (steps nar-foll-det och ett-rike-eller-fyra-1304): "definirías tú", "te fijarías" medan övriga rikes-fall-turer och de/fr har artigt tilltal (bekräftar k15). Ska bli "¿Cómo definiría usted…?", "¿En qué se fijaría…?". (c) ui:prova.vasen.intro "Acerca el mapa" (tú) i en allmän yta där resten är usted: ska vara "Acerque el zoom". (d) lärarbladet: teacher.young.q1 "Haga girar" (usted, till läraren), q2 "creen los niños" (tredje person; sv "Hur tror ni"), q3 "Miren" (ustedes, till barnen), q4 "Elija… mire" (usted), medan teacher.metre.p1/p5/p6 och teacher.prehist.q3 har tú. Tre tilltalsformer i en lista. Och tour.*: "Pulse Esc de nuevo" (tour.escAgain) bredvid "Ya puedes continuar" (tour.task.goOn) i samma tur-yta. Mängden tú-nycklar i resa.* (36) följer svenskan men saknar belagt beslut om vem Resan riktar sig till (antagande: åk 4-6).

*Förslag:* (a) tú: "Ve al paso del recorrido… pulsa… Lee… y responde"; (b) usted; (c) "Acerque el zoom del mapa…"; (d) lektionsfrågor till klassen i ustedes ("Giren el globo. ¿Dónde estamos?… ¿Cómo creen que vivían?"), lärarens egen instruktion i usted, och en regel i ordlistan: yta -> målgrupp -> form. Pröva även om Resan (resa.*) är åk 4-6 och skriv det i beslutet.
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt, (arbetsmapp, ej incheckad) k15-sprakprov.json, arbetskopia av main 0aeb1e00/data/ui/es.json

### k16-es-004 (allvar 2, sett): "coge una cinta métrica" i lärartexten: "coger" är vulgärt i Mexiko, Argentina och flera länder
*Område:* Mottagarlandets perspektiv: ordval

ui:teacher.metre.p6 = "Pruébalo tú mismo: coge una cinta métrica…". Verbet "coger" betyder samlag i stora delar av Latinamerika (Mexiko, Argentina, Chile m.fl.) och är normalt i Spanien. Texten visas för elever. Neutralt: "toma"/"busca". Det är det enda fall av "coger" jag hittade (1 träff), men det är ett läsarkänsligt ord i en text för barn.

*Förslag:* "Pruébalo tú mismo: toma una cinta métrica y mide {recentCm} cm desde el extremo."
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt

### k16-es-005 (allvar 3, sett): Spaniensspanska ord i en text som ska fungera i hela spansktalande världen
*Område:* Mottagarlandets perspektiv: neutral spanska

UPPMÄTT med mönstersökning: "billete" för biljett (resa.cost, resa.broke, resa.priceHelp; Latinamerika säger boleto/pasaje), "con el móvil" (qr.title; Latinamerika: celular; neutralt "teléfono"), "como deberes" (print.detectiveTeacher; Latinamerika: tarea; och "tarea" används redan för uppdrag, så ordet är dubbelt), "En cada objeto pone dónde vale más" (resa.tick.market; "pone" = står i Spanien, "dice" neutralt), "Intro" för Enter (14 träffar, 0 för Enter; Spaniens tangentbord heter Intro, latinamerikanska Enter), "pulse" överallt (Latinamerika: presione/oprima/toque), "ratón", och "alumnado/profesorado" (13 nycklar; Spanien, i Latinamerika säger man alumnos/estudiantes och docentes). Inget av detta är fel i Spanien; det blir främmande eller komiskt i delar av Latinamerika. Antagande: målgruppen är bådadera (så säger uppdraget).

*Förslag:* billete -> "El viaje cuesta {n} monedas" (omskrivning) eller "pasaje/boleto" om en variant måste väljas (be en latinamerikansk läsare); móvil -> "teléfono"; deberes -> "tarea para la casa" (och byt uppdrag till "actividad" så att tarea inte är dubbelt); pone -> "dice"; Intro -> "Intro (Enter)" första gången i hjälpen, "Intro" kvar i korta rader; pulse -> "toque/presione" efter enhet; alumnado/profesorado -> "estudiantes"/"docentes" (docentes används redan i knappen Para docentes). Lägg regeln "neutral spanska" med dessa ord i ordlistan.
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt

### k16-es-006 (allvar 3, sett): Hänvisningar till en meny "Más › Ajustes" som inte finns (menyn heter Menú)
*Område:* Gränssnitt: hjälp och navigation

ui:play.pausesAt "Se cambia en Más › Ajustes"; ui:teacher.shareText "con Compartir, en Más"; ui:sources.urval.p5 "en el menú «Menú», en «Compartir»" (ordagrant efter sv "i menyn Meny", otympligt). Sedan #4261 heter menyn Menú och gruppen "Compartir"/"Mostrar"/"Acerca de"; "Más" finns inte som meny. Orsaken är gammal svenska ("Mer › Inställningar" i sv play.pausesAt och teacher.shareText), som es följt.

*Förslag:* "Se cambia en Menú › Acerca de › Ajustes."; "con Compartir, en Menú"; "en Menú, en Compartir". Rätta svenskan först.
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt, arbetskopia av main 0aeb1e00/data/ui/es.json

### k16-es-007 (allvar 3, sett): "Zona en blanco: suelen faltar fuentes, no gente" säger något annat än svenskan
*Område:* Gränssnitt: kartnot (synlig på kartan)

sv: "Tom yta är ofta källbrist, inte tomt land". es: "no gente" ändrar ordet land/mark till människor. Det är en påstående om befolkning, inte om kartan, och blir ett sakpåstående (möjligt sakfel: flaggas till historikern). Dessutom "Zona en blanco" i stället för "Una zona en blanco…".

*Förslag:* "Una zona en blanco suele indicar falta de fuentes, no tierra deshabitada" (nära svenskan, men historikern avgör om "tierra vacía" ska stå).
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt, (arbetsmapp, ej incheckad) bevis/k16-es-60-nycklar.txt

### k16-es-008 (allvar 3, sett): Samtidighetsjakten heter "Caza de la simultaneidad" och hunt.place säger "no puede contar"
*Område:* Gränssnitt: elevtext upp till 13 år

ui:top.hunt "Caza de la simultaneidad": "simultaneidad" är ett abstrakt ord för ett barn, och direktöversättningen av ett svenskt sammansatt substantiv ("Samtidighetsjakten") ger en stel titel som ingen spanskspråkig skola skulle ha. ui:hunt.place "no puede contar" (sv "kan inte räknas") läses som "kan inte räkna". ui:top.huntTitle "Encuentra acontecimientos…" är däremot naturlig tú.

*Förslag:* Titel: "Caza de coincidencias" eller "Busca lo que pasó a la vez"; hunt.place och hunt.hidden: "no se puede contar" / "no cuenta". Ändra i ordlistan i samma veva.
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt, arbetskopia av main 0aeb1e00/data/ui/es.json

### k16-es-013 (allvar 3, sett): Karthjälp och noter blir textväggar: focus.note.empires är 530 tecken i en liten ruta, "Cliopatria", "lydriken" och "vasaller" förklaras inte
*Område:* Gränssnitt: kartnoter

ui:focus.note.empires (es, 530 tecken, sju satser) nämner Cliopatria (ett forskningsdataset som en spansk läsare inte känner), "estados tributarios y vasallos según Cliopatria" och "metrópoli" utan förklaring. Bekräftar k15-sprakprov. På 400 px blir det en lång blockruta.

*Förslag:* Dela i en kort rad ("Fronteras según Cliopatria, datos de investigación") och en "Más información" bakom en knapp; ta bort "borde suave y difuminado"-meningen till teckenförklaringen.
*Bevis:* (arbetsmapp, ej incheckad) k15-sprakprov.json

### k16-es-015 (allvar 3, sett): Ingen modersmålsläsare har granskat spanskan; "reviewedBy" visar "Codex (DasKrokodil)" och språket är märkt complete: true
*Område:* Granskningsstatus (sprak.json)

data/ui/sprak.json: es = "reviewed", reviewedBy "Codex (DasKrokodil)", translatedBy "Claude Code, Codex", complete: true, beta: "beta". Min genomläsning av 9 k15-rader, 60 synliga nycklar (bevis K) och 42 slumpvisa texter hittade 0 grova fel men 13 fynd ovan, varav sex på ordval, tilltal och regionala ord som en modersmålsläsare ser direkt. "Reviewed" överdriver. Språkväljaren märker redan es med beta och lang.beta-texten är sann (visar en/sv där text saknas), vilket är bra.

*Förslag:* Sätt review "ai-checked" (ej "reviewed") tills en spansktalande läst de ~150 mest synliga texterna (startvy, Meny, hjälp, tur). Behåll beta-märket. Minska inte ambitionen: spanskan är i övrigt bättre än man väntar sig.
*Tar bort:* reviewedBy-raden "Codex (DasKrokodil)" i sprak.json (ger sken av granskning); _om-fältet i data/ui/es.json (svensk metadata som aldrig visas)
*Bevis:* arbetskopia av main 0aeb1e00/data/ui/es.json

### k16-es-009 (allvar 4, uppmatt): Ordval som skiftar för samma sak: Acontecimientos/Hechos, momentos/épocas, Acerca de/Sobre, Fuente comprobada/Comprobado en la fuente
*Område:* Terminologi

UPPMÄTT: knappen Händelser heter "Acontecimientos" (top.events) och "Hechos" (top.eventsShort, samma knapp i smal bredd); "Hechos" kan läsas som fakta (Fakta=Datos). Jämförelsen heter "Comparar dos momentos" (knapp, ordlista) men "Comparar dos épocas" (compare.title, 5 nycklar till). Menyn "Acerca de" (menu.about, detail.imageAbout, poster.sources) men "Sobre" i 20+ nycklar (about.title, top.sourcesTitle, theme.cardLabel). "Fuente comprobada" (sourcesSummary.checked.label) mot "Comprobado en la fuente" (review.source-checked) för samma status. Recorrido/viaje blandas i tour.* (k15-stickprov). Ordlistan är tydlig på flera av dem men testen fångar inte det.

*Förslag:* Välj ett: top.eventsShort "Eventos" eller behåll "Acontecimientos" och korta ned till "Acont." (ej bra); compare.* -> "momentos"; "Sobre" överallt, menyns gruppetikett "Sobre el sitio"; "Comprobado en la fuente" överallt.
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt, (arbetsmapp, ej incheckad) bevis/k16-es-60-nycklar.txt

### k16-es-010 (allvar 4, sett): Stela ord- och frasvalet som läses som översättning: "proyecto de afición", "dura el tiempo", "fiestas vivas hoy", "el año del globo", "en los datos en {within} de {at}"
*Område:* Språk och ton

sources.topnote: "un proyecto de afición de una sola persona" (sv hobbyprojekt: "proyecto personal, hecho como afición"); teacher.metre.title "¿Cuánto dura el tiempo?" (sv "Hur lång är tiden?": rubriken över en måttbandsövning; ska vara "mide"); tema seder-och-ritualer: "fiestas vivas hoy" (= "fiestas que se siguen celebrando") och "el año del globo" (= "el año que muestra el globo"); panel.empty/emptyPrehistory "Nada en los datos en {within} de {at}" (två "en" i rad; "a menos de {within}" eller "dentro de"); top.compareTitle "…con un control deslizante en medio" (-> "entre ambos"); focus.note.empires "Los puntos dispersos… son influencia" (-> "zona de influencia") och "estados tributarios" med gemen medan resten skriver Estados med versal (ordlistan avsnitt 9.1a). Inget är sakfel; läsaren förstår, men ser att texten är översatt.

*Förslag:* teacher.metre.title: "¿Cuánto mide el tiempo?"; topnote: "un proyecto personal de una sola persona, sin equipo editorial"; temaintro: "fiestas que se siguen celebrando hoy" och "el año que marca el globo"; panel.empty: "Nada en los datos a menos de {within} de {at}"; compareTitle: "…con un control deslizante entre los dos"; note: "zonas de influencia".
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt, (arbetsmapp, ej incheckad) k15-sprakprov.json

### k16-es-011 (allvar 4, sett): Raka citattecken i stället för « » i print.detective*
*Område:* Typografi

ui:print.detectiveIntro och print.detectiveTeacher har "Leer sobre el acontecimiento" med raka citattecken, medan alla övriga es-texter och ordlistan (avsnitt 3) använder «…». Svenskan har raka tecken här; es ärvde dem. testen typografi-fr-es kontrollerar bara mellanrum (3 av 3 ok, uppmätt), inte citattecknen.

*Förslag:* Byt till «Leer sobre el acontecimiento» i båda; lägg en rad i typografitestet.
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt

### k16-es-012 (allvar 4, gissat): Textlängd: es är 18 procent längre än svenskan och två texter bryts eller klipps; pixelbredd ej mätt
*Område:* Plats i gränssnittet

Från k15 (UPPMÄTT teckenantal): es focus.placeholder 54 tecken mot 47, time.metreFirst 83 mot 62 (F-33, F-34), "Controles de la línea de tiempo" (time.switchLabel) och "Ocultar los controles de tiempo" mot sv "Tidsreglage"/"Dölj tidsknapparna". Jag har ingen webbläsare: ej provat om något klipps på 400 px. Förkortningsförslag: focus.placeholder "Hecho, guerra, Estado, país, religión, viaje" (-9 tecken, tar bort "o"); time.metreFirst "En una línea de 1 m: los primeros {n} cm, aprox." ; restart.button "Empezar de nuevo desde el principio" (redundant, sv "Börja om från början" är lika) -> "Volver a empezar".

*Förslag:* Korta de tre; mät i webbläsare i en annan roll.
*Bevis:* (arbetsmapp, ej incheckad) k15-sprakprov.json, (arbetsmapp, ej incheckad) bevis/k16-es-60-nycklar.txt

### k16-es-014 (allvar 4, gissat): Hjälpen och svenska skolbegrepp utan bakgrund: Lgr22, "cursos 1–3", "escuela obligatoria", "ciencias sociales", "hoja del profesorado"
*Område:* Mottagarlandets perspektiv: skolbegrepp

ui:teacher.prehist.lgr: "Vinculado a Lgr22 (el currículo sueco de la escuela obligatoria). Materias de ciencias sociales en los cursos 1–3": förklaringen är bra, men "cursos" är Spaniens ordning (curso = läsår) medan Latinamerika säger grados, och åldern saknas (för sv står årskurs; på lärarbladet för yngre barn är åldern "de 6 a 9 años" korrekt använd i teacher.young.title, men inte i prehist.lgr). Texten "la página está hecha para un público sueco" (sources.urval.balance) är ärlig men stämmer inte för läsare som valt spanska. Antagande: spanskan ska användas av lärare utomlands.

*Förslag:* Lägg åldern i parentes ("1.º–3.º, de 7 a 9 años"), eller använd bara "de 6 a 9 años"-formen som teacher.young.title; säg i ordlistan att Lgr22-referenser står kvar men åldern alltid anges.
*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt

## Täckning

- **Verktygsfältet och Meny: de 37 första synliga nycklarna (top.*, menu.*, restart.*, share.*, privacy.link, quote.title)** ((arbetsmapp, ej incheckad) bevis/k16-es-60-nycklar.txt): Naturliga och konsekventa, utom: events/eventsShort (k16-es-009), "Acerca de" mot "Sobre" (009), compareTitle "en medio" (010), restart.button längd (012). "Intro" för Enter och "móvil" syns bara längre in. Tilltal usted rätt.
- **Startvy: de 23 nycklarna efter Meny (brand.tagline, start.*, time.track*, tlegend.*, panel.*, map.gapNote, compare.*)** ((arbetsmapp, ej incheckad) bevis/k16-es-60-nycklar.txt): brand.tagline och start.here fungerar bra. map.gapNote ändrar betydelsen (k16-es-007). panel.empty "en … en" (010).
- **k15-sprakprov: alla 9 es-rader (lineage.followLabel, sourcesSummary.filter, place.type.state, 2 mongolvaldet-fall, focus.note.empires, seder-och-ritualer intro, time.metreFirst, focus.placeholder)** ((arbetsmapp, ej incheckad) k15-sprakprov.json): Alla 9 bekräftade (fynd 001, 002, 003, 010, 012, 013).
- **Tilltal usted/tú i es.json: mönstersökning (tú-verb och -pronomen) per nyckelgrupp, träffar lästa** ((arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt): Fynd 003. Resa-spelet (36 nycklar) följer svenskans du; vem det riktar sig till är oklart (antagande).
- **Regionala ord (Spanien mot Latinamerika): billete, móvil, coger, deberes, pone, Intro, pulse, ratón, alumnado/profesorado** ((arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt): Fynd 004 och 005. UPPMÄTT som träffar, bedömningen att de är regionala är min kunskap om språket (SETT, inte provat med läsare).
- **Typografi: a. C./d. C., ¿ ¡, tusental, citattecken** ((arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt): a. C./d. C. och ¿ ¡ är rätta (0 frågor eller utrop utan inledande tecken, UPPMÄTT). Raka citattecken i 2 nycklar (fynd 011). typografi-fr-es.test.mjs: 3 av 3 ok (UPPMÄTT).
- **Svenska rester i es.json** ((arbetsmapp, ej incheckad) bevis/k16-es-monsterkontroll.txt): Inga svenska ord i synliga texter (mönstersökning på och/att/för/med/som/är/det/inte och å/ä/ö gav bara _om och "Schöningen", UPPMÄTT). Inga månadsnamn eller "-tal"-fel hittade (0 träffar på "siglo [0-9]").
- **Stickprov: 42 slumpvisa es-texter över 25 ytor (seed 2612), lästa mot svenskan** (arbetskopia av main 0aeb1e00/data/ui/es.json): Fynd 009, 010, 003, 014; i övrigt naturligt. Inga sakfel; ett möjligt betydelseskifte (007) flaggat till historikern.
- **Mottagarlandets begrepp: Norden/Skandinavien, Lgr22, Eswatini/Suazilandia, "público sueco"** (arbetskopia av main 0aeb1e00/data/ui/es.json): "los países nórdicos" används rätt (Norden); "Escandinavia" i prehist.d2 följer sv "Skandinavien" (ok). Lgr22 i 014. Suazilandia/Esuatini: ordlistan säger att en språkgranskare ska avgöra; ej undersökt i den här körningen (data/platser.json, ej UI).
- **Text får plats (400 px): pixelbredd** ((arbetsmapp, ej incheckad) k15-sprakprov.json): Ej provat: ingen webbläsare. Teckenantal från k15 (fynd 012).
- **Alla texter finns på es (oöversatta)** (arbetskopia av main 0aeb1e00/data/ui/es.json): 2 231 av 2 231 nycklar finns (UPPMÄTT: 0 nycklar i sv saknas i es; es har 80 fler nycklar än sv, de är sv-lösa tillägg som top.view, hunt.* titlar).

## Provat

- Alla 9 es-rader i k15-sprakprov.json, läst mot svenskan och ordlistan
- Alla 60 första synliga nycklar i startvy och Meny (bevis 60-nycklar), sv mot es
- 42 slumpvisa es-texter (seed 2612) mot svenskan
- Mönstersökningar i alla 2 231 es-nycklar: tú/usted, regionala ord, Más/Menú, Enfoque, Estado, citattecken, ¿ ¡, a. C., svenska rester, Intro/Enter
- Ordlista avsnitt 1-9 och beslut 2026-11-08 om tilltal läst
- node --test tests/typografi-fr-es.test.mjs: 3 av 3 ok

## Ej provat

- Pixelbredd på 400 px (ingen webbläsare): om "Acontecimientos", "Controles de la línea de tiempo" eller placeholdern klipps
- Hur en latinamerikansk läsare faktiskt uppfattar "coger", "billete", "móvil": mina bedömningar bygger på språkkunskap, inte på läsare (antagande)
- es i data/ (händelser, turer, teman): bara de tre rader k15 valde och temaintrot, inte de 76 000 textobjekten
- Vem Resan (resa.*) riktar sig till: ingen källa funnen
- Ljud och uppläsning av es-texter (screen reader-uttal av "Hechos", "¿Sabía que…?")