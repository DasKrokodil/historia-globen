# k16-fr Språkgranskare franska (Storstädningen fas 2)

**Helhetsutslag:** Franskan är korrekt och läsbar nästan överallt: inga fel i hårda mellanrum före ; : ? ! och » eller efter « i hela filen, inga saknade nycklar mot svenskan, och i de 40 slumpurvalen och de 60 första nycklarna hittade jag inga grammatikfel, bara ordval och stelhet (UPPMÄTT med skript över hela filen, SETT i de lästa texterna). De värsta bristerna är ordval som krockar (carte = karta och kort, Faits = Händelser och Fakta, visite/voyage, anecdote/fait insolite, État = Stat/Delstat), tilltal som sticker ut i två turer och elevbladet, och rester av det förbjudna "Focus". Det är sådant som en fransk läsare märker, men inget stoppar användningen. De 15 franska fynden går att rätta på en eftermiddag; det som kostar är att svenskan måste ändras först när svenskan har skälet. Ingen människa som talar franska har granskat språket (sprak.json: reviewed av Codex, en AI). Det är en brist som inte syns i någon mätning här.

## Fynd (värst först)

### k16-fr-001 (allvar 2, uppmätt): "carte" betyder både karta och kort: "Lisez la carte ci-dessous" pekar på kartan
*Område:* Franska: ordval i startvy, Samtidigt och hjälp

Franskan använder "carte" för kartan (Carte plane, Carte ancienne och "la carte" i Lager: 108 nycklar med ordet) och samtidigt för Visste du?-kortet ("la carte « Le saviez-vous ? »", 23 nycklar med "Le saviez-vous", bland andra ff.card, layer.funfacts, layers.pFf, play.wpFfWhat, status.noCard) och för startvyns kort. start.line = "Lisez la carte ci-dessous." (sv: "Läs kortet nedanför.") och start.lineTap = "Touchez la carte ci-dessous." En fransk förstagångsbesökare läser det som en uppmaning att titta på kartan, och en skärmläsare säger samma sak. "Carte" i betydelsen kort är ordlistans eget val (avsnitt 5, beslut 2026-11-16), så ordlistan skapar kollisionen. Fler exempel: review.subjectHelp.Fun facten "la comparaison de la carte elle-même", layers.pAutoNote "une fois la carte lue". Franskan har redan "fiche" för platskort (56 nycklar), så ordet finns att välja.

*Förslag:* Låt "carte" betyda bara karta. Kortet: "la fiche « Le saviez-vous ? »" eller bara « Le saviez-vous ? » där ordet kort inte behövs; start.line "Lisez la fiche ci-dessous." Uppdatera ordlistans rad 132 i samma åtgärd. ANTAGANDE: "fiche" blir inte dubbeltydigt eftersom både platsfichen och Visste du?-kortet är kort av samma slag.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-skanning.txt, (arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt, arbetskopia av main 0aeb1e00/data/ui/fr.json (start.line, start.lineTap, ff.card, layer.funfacts)

### k16-fr-002 (allvar 3, sett): Förbjudna "Focus" kvar i släktträdet, och "Quitter Suivre" fungerar inte som franska
*Område:* Franska: Följ-läget (lineage.*, focus.exit, theme.huntImpossible)

lineage.followLabel = "Suivre {name} en Focus" och lineage.legend = "peut être suivi en Focus": ordet Focus är förbjudet enligt ordlistan avsnitt 5 (beslut 2026-11-11). focus.exit = "Quitter Suivre": en infinitiv som egennamn efter "Quitter", som läses "lämna att följa". Samma text citeras för barn i theme.huntImpossible: "Choisis « Quitter Suivre » si tu veux continuer la chasse." focus.label "Vous suivez" är däremot korrekt franska (men 11 mot 6 tecken, se k16-fr-013). "placez le focus" i speciesCompare.scroll är tangentbordsfokus och korrekt fransk tillgänglighetsterm; det ska stå kvar.

*Förslag:* lineage.followLabel "Suivre {name}"; lineage.legend "peut être suivi"; focus.exit "Arrêter de suivre" (alternativt "Ne plus suivre"); theme.huntImpossible "Choisis « Arrêter de suivre » si tu veux continuer la chasse." Svenskans "Lämna Följ" måste ändras först eftersom svenskan gäller.

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/fr.json (lineage.followLabel, lineage.legend, focus.exit, theme.huntImpossible), (arbetsmapp, ej incheckad) bevis/k16-fr-skanning.txt

### k16-fr-003 (allvar 3, uppmätt): Tilltalet blandas: två rikes-fall-turer har tu, övriga vous; elevbladet har vous där svenskan har du
*Område:* Franska: tilltal i turer och utskrifter

Uppmätt med mönstersökning över fr-fälten i data/turer/*.json och läst efter. abbasidkalifatet-fall (steg 11) "Quelle année choisirais-tu pour le califat abbasside" och ming-fall (steg 12) "Quelle date choisirais-tu, et pourquoi ?" har tu, medan hanrikets-fall, inkariket-fall, songhairikets-fall, mongolvaldet-fall och vastroms-fall har vous. Rikes-fall-turerna är inte elevtexter upp till 13 år, så beslutet 2026-11-08 ger vous. Omvänt har print.detectiveIntro ("Allez à l’étape ... appuyez ... Lisez ... répondez") vous medan svenskan har "du" och texten riktar sig till eleven som löser en uppdragstur (GISSAT att eleven är under 13; åldersmärkningen har jag inte kontrollerat). Du-formen är rätt i hur-vet-vi-det-har, mammuten-och-pyramiden, Resan (resa.*) och hunt.*. Spanska och tyska har motsvarande avvikelser enligt k15.

*Förslag:* Byt "choisirais-tu" till "choisiriez-vous" i ming-fall steg 12 och abbasidkalifatet-fall steg 11. Avgör med åldersmärkningen om print.detectiveIntro ska ha tu. Valfritt: ett test som jämför tilltalsmönster per tur mot åldersfältet.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-tilltal-turer.txt, (arbetsmapp, ej incheckad) bevis/k16-fr-tilltal-ui.txt, (arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt

*Tar bort:* den manuella tilltalsgranskningen i översättningspasset; ordlistans avsnitt 1 som bara beskriver tilltalet i prosa

### k16-fr-004 (allvar 3, uppmätt): Ett begrepp, flera franska ord: "visite" och "voyage" för turen, "anecdote" och "fait insolite" för Visste du?
*Område:* Franska: ordval (turer, fun facts)

Turen heter "Visites" i menyn (top.tours) och "Terminer la visite" (tour.close), men "Quitter le voyage" (tour.endTrip) och "voyage" i tour.trip.* och tour.resume.* (uppmätt i nycklarna tour.*: visite 10 träffar, voyage 10). Utgångsverben växlar: Quitter Suivre / Terminer la chasse / Terminer la visite / Quitter le voyage / Quitter la comparaison. Fun facts: kortets namn "Le saviez-vous ?" (23 nycklar) men "Fait insolite" i sources.funfact, sources.highlight och sources.policy6, och "Anecdote" i review.subject.Fun facten samt "tirées des anecdotes" i top.quizTitle. "Anecdote" är dessutom semantiskt skev: en anekdot är en berättad episod, inte en överraskande samtidighet. Samma mönster beskrivs för svenskan i k15-005.

*Förslag:* Ett ord för turen och ett utgångsverb ("Terminer"). Om "visite" (som betyder besök av en plats) ska bytas mot "parcours" är ett ANTAGANDE som en fransk läsare bör avgöra. Fun facts: "Le saviez-vous ?" som namn och "fait surprenant" i löpande text; ta bort "anecdote". Ändra svenskan först om svenskans ord ändras.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-skanning.txt, (arbetsmapp, ej incheckad) bevis/k16-fr-forsta60-startvy-meny.txt, arbetskopia av main 0aeb1e00/data/ui/fr.json (top.tours, tour.close, tour.endTrip, tour.trip.*, sources.funfact, review.subject.Fun facten, top.quizTitle)

### k16-fr-005 (allvar 4, sett): "Faits" står både för Händelser (kort form) och för Fakta
*Område:* Franska: sidhuvud

top.eventsShort = "Faits" för Händelser-knappen i smal rad (sv: "Händelser", samma ord som lång form). focus.facts = "Faits" är ordlistans ord för Fakta (avsnitt 5), och "Fait partie de" och "Fait !" finns också. En fransk besökare kan inte veta att "Faits" i sidhuvudet betyder Événements. "Événements" är 10 tecken mot svenskans 9, så den korta formen sparar knappt något. GISSAT att "Événements" ryms i 400 px: jag har ingen webbläsare och mätte inte.

*Förslag:* Använd "Événements" också som kort form; ta bort nyckeln top.eventsShort om den blir lika lång, annars mät först i 400 px.

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/fr.json (top.eventsShort, focus.facts), (arbetsmapp, ej incheckad) bevis/k16-fr-forsta60-startvy-meny.txt

### k16-fr-006 (allvar 4, uppmätt): Jämförelsen heter "moments" i menyn men "époques" inne i läget; jakten heter "Chasse au même moment" men "chasse à la simultanéité" i en annan text
*Område:* Franska: Jämför och Samtidighetsjakten

Ordlistan (avsnitt 5): Jämför två tider = "Comparer deux moments", och top.compare följer den. compare.title = "Comparer deux époques", compare.splitLabel "entre les deux époques", compare.started och compare.blocked.narrow "deux époques" (4 nycklar). Samtidighetsjakten heter "Chasse au même moment" (top.hunt) men range.blocked skriver "la chasse à la simultanéité"; "simultanéité" är dessutom ett abstrakt ord för en text som barn läser (även help.s6t, legend.symbols.faded och time.windowNoteAsym använder "simultanés", där det går an).

*Förslag:* compare.* till "deux moments"; range.blocked till "pendant une visite, une leçon ou la chasse au même moment". Rätta efter svenskan (Jämför två tider).

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-forsta60-startvy-meny.txt, (arbetsmapp, ej incheckad) bevis/k16-fr-skanning.txt, arbetskopia av main 0aeb1e00/data/ui/fr.json (compare.title, compare.splitLabel, compare.started, range.blocked, top.hunt)

### k16-fr-007 (allvar 4, sett): Mitt i en intervallmening läses fältnamnen "Du" och "Au" som pronomen: "Du et au sont la même année"
*Område:* Franska: tidsintervall

range.from = "Du", range.to = "Au" (etiketter) fungerar som "Du … au …", men range.same = "Du et au sont la même année. Choisissez deux années différentes ou utilisez le saut d’année pour une seule année." citerar etiketterna som om de vore substantiv (svenskans "Från och till är samma år" fungerar, franskans gör det inte). "Du" liknar dessutom tyskans och svenskans du.

*Förslag:* range.same: "Les années de début et de fin sont identiques. Choisissez deux années différentes ou utilisez le saut d’année pour une seule année."

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/fr.json (range.from, range.to, range.same), (arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt

### k16-fr-008 (allvar 4, uppmätt): "État" betyder både Stat och Delstat
*Område:* Franska: platstyper och ordlista

place.type.state = "État" (sv: Delstat), facts.kind.empire = "État" (sv: Stat), help.glossary.state = "État": samma ord på samma skärm för två olika saker. k15-002 hävdar att även Status kolliderar, men i franskan är Status "Statut" (facts.card.status, sourcesSummary.filter), så kollisionen gäller bara Stat/Delstat i fr (uppmätt genom att slå upp nycklarna).

*Förslag:* place.type.state: "État fédéré" (ANTAGANDE att alla platser med typen Delstat är federerade delar, till exempel amerikanska delstater och tyska Länder; historikern/geografen kontrollerar). Lägg termen i ordlistan.

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/fr.json (place.type.state, facts.kind.empire, help.glossary.state, facts.card.status), (arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt

### k16-fr-009 (allvar 4, sett): Hårdkodat tal och svensk kalkyl i temats ingress: "Cinquante-trois femmes décédées"
*Område:* Franska: data, tema Kvinnor (d:teman/themes/kvinnor/intro)

Franskan (och svenskan, "Femtiotre avlidna kvinnor") har ett räknat tal inskrivet i löpande text i stället för ett värde som följer datan. Om temat får en kvinna till stämmer texten inte längre på något språk. Franskan är dessutom stel: "Une sélection choisie à la main" (kalkering av "handplockat"; "Une sélection soignée"), "de l’histoire des femmes parmi les événements du globe" och "reines et dirigeantes" där "femmes à la tête d’États" eller "souveraines et cheffes d’État" är vanligare. FLAGGA TILL HISTORIKERN: stämmer siffran 53 mot temats Personnages-händelser i dag? Jag har inte räknat.

*Förslag:* Ta bort talet ur löptexten eller räkna fram det vid rendering. Franska: "Une sélection soignée, et non une liste exhaustive, de l’histoire des femmes à travers les événements du globe".

*Bevis:* (arbetsmapp, ej incheckad) bevis/../k15-sprakprov.json (d:teman/themes/kvinnor/intro)

### k16-fr-014 (allvar 4, gissat): Franska "quatre états" i turens titel kan läsas som "fyra stater"
*Område:* Franska: titel (data/turer/index.json, tro-makt-och-fyra-stand)

Titeln "Foi, pouvoir et quatre états, 1517–1691" översätter "fyra stånd". Med liten bokstav och utan förklaring läses "états" i franskan som stater eller tillstånd (jfr Stat/Delstat ovan). ANTAGANDE: den franska termen för ståndsriksdagen är "les quatre ordres" (adel, präster, borgare, bönder), men namnet är inte kontrollerat mot fr.wikipedia här; ordlistan avsnitt 4 regel 5 kräver att en fransk läsare öppnar artikeln.

*Förslag:* Kontrollera mot fr.wikipedia; sannolikt "Foi, pouvoir et quatre ordres, 1517–1691".

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt, arbetskopia av main 0aeb1e00/data/turer/index.json (rad 54)

### k16-fr-010 (allvar 5, sett): Möjligt sakfel att flagga till historikern: Schöningen-spjuten "337 000 à 300 000 ans" i fallande ordning
*Område:* Franska/svenska: teacher.prehist.p3

teacher.prehist.p3: "380 000 à 400 000 ans" (stigande) men sedan "337 000 à 300 000 ans" (fallande), och svenskan har samma "337 000–300 000 år". Spannet läses omvänt. Jag ändrar inget och bedömer inte fakta; historikern avgör om det ska vara 300 000–337 000 och om "Spjuten kan alltså vara yngre än flintorna" följer av källan.

*Förslag:* Historikern kontrollerar spannet mot källan; rätta därefter alla fem språken samtidigt.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt

### k16-fr-011 (allvar 5, uppmätt): Åtta franska nycklar har rak apostrof och två har raka citattecken i stället för « … »
*Område:* Franska: typografi

Uppmätt: 531 nycklar har typografisk apostrof (’) men 8 har rak (tour.task.goYear, tour.task.retry, tour.task.doneEvent, teacher.tripLocked, tour.trip.confirm, tour.resume.notSaved, resa.ageEarly, resa.jobMeanwhile). Ordlistan kräver konsekvens i samma fil. print.detectiveIntro och print.detectiveTeacher har "En savoir plus sur l’événement" med raka citattecken i stället för « … » med hårda mellanrum. Mellanrumen före ; : ? ! » och efter « är däremot rätt (0 avvikelser; skriptet k16-fr/skanna.py kontrollerade både U+0020 och hårda mellanrum).

*Förslag:* Byt till ’ och « … » i de tio nycklarna; testet tests/typografi-fr-es.test.mjs kan utvidgas med apostrof- och citattecken-kontrollen, men det behövs inte om nycklarna bara rättas en gång.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-skanning.txt

### k16-fr-012 (allvar 5, sett): Ensamma tal utan singularform: "1 continents sur 3", "Il te reste 1 pièces", och könsböjning i barnspelet
*Område:* Franska: böjning (hunt.progress, resa.*)

hunt.progress = "{n} continents sur {count}" används med n = found.length (js/ui/uppdrag.js rad 126), alltså "1 continents sur 3" efter första fyndet. resa.won "Il te reste {n} pièces", resa.plusCoins "+{n} pièces" och resa.cost "{n} pièces" har inga .one-varianter (SETT i koden; rendering ej provat i webbläsare). I Resan antas manligt: resa.vaultOut "Tu es sorti avec le document", resa.vaultCaught "Tu as été découvert", resa.off "Tu t’es trompé de {n} ans". En flicka som spelar läser "sorti" och "découvert" om sig själv.

*Förslag:* hunt.progress: "Continents : {n} sur {count}". Pluralnycklar (.one/.other) för resa.* med {n} pièces. Resan utan könsböjt participium: resa.vaultOut "Tu as réussi à sortir avec le document.", resa.vaultCaught "Aïe, la lumière ! Retour au départ.", resa.off "Écart : {n} ans".

*Bevis:* arbetskopia av main 0aeb1e00/data/ui/fr.json (hunt.progress, resa.won, resa.vaultOut, resa.vaultCaught, resa.off), arbetskopia av main 0aeb1e00/js/ui/uppdrag.js (rad 126)

### k16-fr-013 (allvar 5, gissat): Fransk bredd och stelhet: långa former och småkalkeringar
*Område:* Franska: längd och naturlighet

Längd fr/sv i sidhuvudet och Meny: top.panel "Au même moment" 14 mot 9 tecken, top.teacher "Pour les enseignants" 20 mot 10, focus.label "Vous suivez" 11 mot 6 (G i skanningen). Om de ryms i 400 px har jag inte mätt (GISSAT: de ryms eftersom Meny-raden är en lista, men toppraden och fokusraden är trängre). Småstelheter: help.s4 "Lisez à propos d’un lieu" (kalkering av "Läs om"; "Découvrez un lieu"), hunt.reflect "À méditer :" för barn (sv "Att fundera på": "Pour réfléchir :"), daily.error "Veuillez réessayer" mot "Réessayez" på andra ställen, regionView.marked "En évidence : n° {n}" (sv "Markerad": "Sélectionné : n° {n}"), legend.symbols.faded "Médaille estompée : a eu lieu ... " där medaljen inte kan "avoir lieu".

*Förslag:* Rätta formuleringarna vid nästa språkpass; mät bredd i 400 px före en eventuell förkortning.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-skanning.txt, (arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt, (arbetsmapp, ej incheckad) bevis/k16-fr-forsta60-startvy-meny.txt

### k16-fr-015 (allvar 5, sett): Betatexten säger olika saker på svenska och franska
*Område:* Franska: lang.beta

lang.beta fr: "Des événements, des récits et certains boutons s’affichent encore en anglais et, plus rarement, en suédois." sv: "... visas än så länge på svenska." Franskan beskriver reservkedjan (fr, sedan en, sedan sv) riktigare än svenskan, men svenskan gäller och är därmed föråldrad (CLAUDE.md: saknas ett språk visas en, sedan sv).

*Förslag:* Rätta svenskan så att den säger det franskan säger ("på engelska och ibland på svenska"), inte tvärtom.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k16-fr-forsta60-startvy-meny.txt

## Täckning
- Franska UI-texter, hela filen data/ui/fr.json (2231 nycklar): typografi, apostrof, citattecken, tu/vous, svenska och engelska rester, längd mot svenskan: skannat med skript och läst träffarna ((arbetsmapp, ej incheckad) bevis/k16-fr-skanning.txt, (arbetsmapp, ej incheckad) bevis/k16-fr-tilltal-ui.txt)
- 40 slumpvis valda längre franska UI-texter (seed 1612) utanför resa.* och prova.*: läst med svenska bredvid ((arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt)
- De 10 franska texterna i k15-sprakprov.json (lineage.followLabel, place.type.state, abbasidkalifatet-fall, review.subject.Fun facten, focus.exit, kvinnor/intro, range.same, focus.label, hunt.reflect, ...): läst och bedömt en och en (fynd 002, 003, 004, 007, 008, 009, 013) ((arbetsmapp, ej incheckad) k15-sprakprov.json)
- De 60 första synliga gränssnittsnycklarna i startvy och Meny (ur index.html i DOM-ordning, utan lektions-, QR- och glob-etiketter): läst med svenska bredvid ((arbetsmapp, ej incheckad) bevis/k16-fr-forsta60-startvy-meny.txt)
- Tilltal i turer (data/turer/*.json, fr-fälten, 36 filer): mönstersökt och läst ((arbetsmapp, ej incheckad) bevis/k16-fr-tilltal-turer.txt)
- Tilltal i UI per nyckelgrupp (resa, tour, teacher, hunt, theme, top): mönstersökt ((arbetsmapp, ej incheckad) bevis/k16-fr-tilltal-ui.txt)
- Namn som mottagarlandet använder: Mansa Moussa, Moyen Âge, Seconde Guerre mondiale, Calques, Réglages, Hiroshima-dômen: läst i ordlistan och i stickproven; inga fel funna utom "quatre états" (fynd 014); Hiroshima-kupolens namn (animation.figure.dome-ruin "palais préfectoral de promotion industrielle") är inte kontrollerat mot Wikipedia fr och står som GISSAT ((arbetsmapp, ej incheckad) bevis/k16-fr-stickprov-40.txt)

## Provat
- Skannade alla 2231 nycklar i fr.json med skript (blankt mellanrum före ; : ? ! », efter «, apostrof, citattecken, tu/vous, svenska ord, texter identiska med sv/en, längd mot sv för top.* och menu.*): fr-fynd 001, 003, 011, 012.
- Läste 40 slumpurval ur fr.json (seed 1612) med svenskan bredvid.
- Läste alla 10 franska texter i k15-sprakprov.json.
- Läste de 60 första synliga nycklarna i startvy och Meny och jämförde med ordlistans avsnitt 5.
- Räknade tu/vous per tur och per nyckelgrupp.
- Kontrollerade att fr.json inte saknar nycklar mot sv.json (0) och att platshållarna stämmer (1 avvikelse: _om, inte en text).
- Läste js/ui/uppdrag.js rad 126 för att bekräfta hunt.progress utan singularform.

## Ej provat
- Hur de franska texterna ryms i 400 px: ingen webbläsare i min roll; bredd uppskattad från teckenantal (fynd 005 och 013, GISSAT).
- Rörelse, bildfrekvens och hur texterna hörs i skärmläsare: ej provat (ingen webbläsare, programvaru-GL).
- Fransk text i data/handelser, funfacts och riken (76 437 textobjekt): bara det som k15 hämtade ut (turer, teman) lästes; stickprov ur händelsernas texter gjordes inte.
- Känsliga ämnen (Förintelsen, kolonialism, slaveri, kriget i Algeriet, Vichy): fransk ton i dessa turer lästes inte i sin helhet; jag skummade bara titlar. Bör läsas av en fransk läsare, särskilt kolonierna, forintelsen, kalla-kriget och andra-varldskriget.
- Användning av ordlistans avsnitt 9 (rikesnamn) mot fr.wikipedia: kräver nätverk, inte provat.
- Plural vid n = 1 för alla {n}-nycklar: bara hunt.progress verifierades i koden; resten är läst i nyckeltexten.