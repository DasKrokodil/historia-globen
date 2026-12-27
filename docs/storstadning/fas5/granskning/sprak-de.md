# Språkgranskning tyska (de): 68 nya/ändrade gränssnittstexter

**Sammanfattning.** Tyskan är i huvudsak korrekt, naturlig och trogen svenskan; Sie-tilltal genomgående (ingen du-form behövs, inga elevtexter bland nycklarna), inga fakta ändrade, citattecken, f.Kr.-form och talformat inga problem. Ett systematiskt fel: `amnen.*` använder "Thema" för svenskans "ämne", trots ordlistan (avsnitt "Ämne": *Bereich, inte Thema*) och trots att `amne.*` redan säger "Bereich" och `amne.themes` "Themen im Bereich", så samma UI blandar "Thema" och "Bereich" för två olika saker (viktigt, bör rättas före release; 6 nycklar). Därtill: `marker.now` är missvisande ("aktuellen Jahr" läses som kalenderåret), `curve.note` bryter mot "Faktenfeld", `theme.species.note` bryter mot "Markierung(en)", och några mindre språkfynd. Övriga 50 nycklar är godkända utan ändring. Textlängd: inga nya knapptexter är orimligt långa; längsta kortknappar (`amnen.spela.start`, `amne.goNearest`) ryms enligt min bedömning på 400 px (antagande, ej provkörd).

| Nyckel | Allvar | Nuvarande | Förslag | Skäl |
|---|---|---|---|---|
| `amnen.andra` | viktigt | Gleichzeitig in anderen Themen: {namn} | Gleichzeitig in anderen Bereichen: {namn} | Ordlistan: ämne = Bereich (inte Thema); "Themen" är de 22 handplockade temana |
| `amnen.sok.annat` | viktigt | Anderes Thema: {namn} | Anderer Bereich: {namn} | som ovan |
| `amnen.sok.tema` | viktigt | Thema: {namn} | Bereich: {namn} | som ovan; matchar `amne.now` "Bereich: {name}" |
| `amnen.spela.start` | viktigt | Thema abspielen | Bereich abspielen | som ovan |
| `amnen.spela.slut` | viktigt | Ende des Themas | Ende des Bereichs | som ovan |
| `amnen.spela.tom` | viktigt | Ab diesem Jahr gibt es in diesem Thema nichts mehr. | Ab diesem Jahr gibt es in diesem Bereich nichts mehr. | som ovan |
| `marker.now` | viktigt | läuft im aktuellen Jahr | läuft im gewählten Jahr | "aktuell" = innevarande kalenderår (2026); svenskan "året du står på" är det valda året. Missvisande utan rättelse ("gewählten Jahr" används redan i hjälptexterna) |
| `curve.note` | viktigt | … siehe Infokasten. | … siehe Faktenfeld. | Etablerad term för "faktarutan" är *Faktenfeld* (`detail.sheetName`, `sources.factBox` m.fl.), inte *Infokasten* |
| `theme.species.note` | önskvärt | … keine Ereignismarker. | … keine Ereignismarkierungen. | Gränssnittet säger *Markierung(en)* överallt (`help.marks`, `layer.eventsNote`); *Marker* förekommer inte |
| `fel.layerImage` | önskvärt | … geladen werden, die Ebene zeigt daher derzeit nichts. | … geladen werden, weshalb die Ebene derzeit nichts zeigt. | Två huvudsatser med bara komma och "daher" är stilistiskt hackigt; bisats är korrekt |
| `amne.nearby` | önskvärt | {n} Ereignisse im Bereich in der Nähe dieses Jahres | {n} Ereignisse des Bereichs um dieses Jahr herum | "im Bereich in der Nähe" läses rumsligt (område på kartan) och staplar två prepositionsfraser; här avses tid |
| `amne.nearNone` | önskvärt | Keine Ereignisse im Bereich in der Nähe dieses Jahres | Keine Ereignisse des Bereichs um dieses Jahr herum | som ovan |
| `amne.goNearest` | önskvärt | Zum nächsten springen: {year} | Zum nächstgelegenen Ereignis: {year} | Svenskans "närmaste" = närmast; tyskans "nächsten" läses som "nästa". Ordlistans "Zu {year} springen" gäller ett annat kort |
| `amne.sheetNote` | önskvärt | Die Zahl gibt die Ereignisse in den Daten an. … tippen Sie auf Quellen. | Die Zahl gibt an, wie viele Ereignisse in den Daten stehen. … tippen Sie auf „Quellen“. | Bättre tyska; knappnamn i citattecken som i övriga texter („Sachfehler melden“) |
| `amnen.hemvy.besked` | önskvärt | Wir beginnen bei {year}: ein Moment, in dem zwei Dinge gleichzeitig geschahen. | Wir beginnen im Jahr {year}: ein Moment, in dem zwei Dinge gleichzeitig im Gange waren. | "bei 1066" är ovanligt; "pågick" = "im Gange waren" (pågående, inte inträffade). Antagande: {year} är ett vanligt årtal; är det en fri etikett (t.ex. "vor 66 Mio. Jahren") behåll "bei" |
| `amnen.spela.om` | önskvärt | Nochmal abspielen | Erneut abspielen | "nochmal" är talspråk; resten av UI:t är skriftspråk (jfr `common.retry` "Erneut versuchen") |
| `amnen.spela.tragedi` | önskvärt | Bei einem schweren Ereignis angehalten. Fahren Sie fort, … | Angehalten bei einem schweren Ereignis. Fahren Sie fort, … | Samma mönster som `play.paused*` ("Angehalten bei …") |
| `amne.count`, `amne.nearby` | önskvärt (antagande) | {n} Ereignisse | pluralform ("{n} Ereignis" / "{n} Ereignisse") | Om {n} kan vara 1 blir det "1 Ereignisse"; andra nycklar i de.json har redan singular/plural-par. Gäller även svenskans "1 händelser", så kontrollera i koden |
| `settings.bigTextNote` | önskvärt | … zum Beispiel für einen Projektor. | … zum Beispiel für einen Beamer. | "Beamer" är ordet i Tyskland, Österrike och Schweiz (används redan i `teacher.presentationText`); `settings.bigText` "(Projektor)" kan ändras på samma sätt för enhetlighet |
| `curve.million` | önskvärt (antagande) | {n} Mio. km² | oförändrad text | Texten är rätt. Kontrollera att {n} formateras med språkets decimaltecken (komma i DE/AT; Schweiz använder normalt punkt) |

**Godkända utan ändring (kontrollerade):** `common.retry`, `detail.loadFailed`, `fel.empire` (Staat som typord överensstämmer med `facts.kind.empire`; "Der Staat Römisches Reich" kan låta stelt om {name} innehåller "Reich", språkligt acceptabelt), `fel.tour`, `fel.year`, `amnen.kallor.*`, `amnen.skiljer`, `amnen.spela.paus`/`forts`/`npm`, `marker.past`/`future`/`major`/`unsure`/`person`, `story.mark.*`, `story.band.*`, `curve.total`/`area`/`totalTip`/`peakAt`/`peakFrom`/`aria`/`ariaMulti`/`noData`, `amne.open`/`now`/`nowOwn`/`own`/`all`/`allSub`/`sheetTitle`/`themes`/`tours`/`chosen`, `detail.sheetName`, `detail.handle.*` (följer `ff.handle`), `amne.bigText`.

**Möjligt sakfel att flagga till historikern:** inga; texterna innehåller inga fakta, årtal eller namn utöver verktygsnamnet Cliopatria (oförändrat).

Ordlistan: rekommenderas att "Bereich (inte Thema)" kompletteras med tyskans "Bereich abspielen"/"Anderer Bereich" när rättningen är gjord (ingen ny term, bara bekräftelse).
