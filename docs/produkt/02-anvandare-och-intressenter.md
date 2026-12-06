# 02. Användare och intressenter

**Status:** genomgånget inför v6.7.0 2026-12-06 (personorna fortfarande antaganden; "Idag byggt för?" uppdaterad för D, H och J). Utkast 2026-11-08. **Personorna är antaganden**, byggda på det vi har byggt för (lektion 1 åk 7–9, lektion 2 åk 4–6, Samtidighetsjakten, quiz, introduktion) och på analyserna i [docs/granskningar/](../granskningar/README.md). Ingen användarstudie eller klasspilot har gjorts. Det som är observerat är märkt så.

## Användare

Huvudgruppen är "normala människor med ett intresse för historia"; skolan är en bonus, inte styrande (beslut 2026-11-08, se [01](01-vision-och-mal.md#vem-det-är-för)). Projektet söker inte aktivt upp användare, så personorna förblir antaganden tills någon kommer till oss med input.

| ID | Användare | Roll | Idag byggt för? |
|---|---|---|---|
| A | Historieintresserad person (ofta uppvuxen med strategispel) | **Huvudgrupp** | Ja: glob, Samtidigt, Fokus, Sök, Källor |
| B | Historielärare | Sekundär: den som vill använda det | Ja: turer, lektionsläge, utskrift, lärarfält |
| C | Elev 10–13 år (åk 4–6) | Sekundär (skolan, bonus) | Ja: lektion 2, Samtidighetsjakten (du-form) |
| D | Elev 13–16 år (åk 7–9) | Sekundär (skolan, bonus) | Ja: lektion 1, quiz; sedan 2026-12 också lektionsturerna om Förintelsen, första världskriget och historiebruk 1911–1938 (alla tre länkade mot Lgr22 åk 7–9; ingen lärare eller elev har prövat dem) |
| E | Gymnasieelev (16–19) och äldre | Sekundär: hela skoltiden ska täckas | Delvis: samma innehåll, ingen egen väg |
| F | Nyfiken förstagångsbesökare | Sekundär, men ingången för alla | Ja: introduktion, Visste du?-kort |
| G | Bidragsgivare och granskare (faktafel, förslag) | Sekundär | Ja: Rapportera faktafel, förslagsformulär |
| H | Besökare med funktionsnedsättning | Tvärgående | Delvis: tangentbord, lugn rörelse, kontrast; ingen skärmläsarattest; sedan 2026-12 uppläsning av faktarutan med webbläsarens röst (prototyp, bara där en röst för språket finns) |
| I | Besökare vid fysisk glob | **Parkerad** (beslut 2026-11-08) | Arkitekturen tillåter det, men inget byggs för det nu |
| K | Elev eller vuxen med svenska som andraspråk | **Framtid**, ingen prioritet nu (beslut 2026-11-08) | Delvis: fem språk finns, men ingen enklare svenska |
| J | Barn i förskoleklass–åk 3 (med vuxen) | Sekundär: "något för alla" | Delvis: ingen egen väg; vuxna visar, barn utforskar själva (beslut 2026-11-08). Ett resespel för 9–10 år är beslutat (2026-12-01, du-form) men inte byggt, och 9–10 år ligger i åk 3–4, mellan J och C |

### Persona-mall

Varje persona beskrivs med samma frågor, så att de går att jämföra och granska mot.

#### A. Historieintresserad person ("Maria, 45", eller hens tonåring)

- **Bakgrund (DasKrokodils egen):** många i gruppen är uppvuxna med Age of Empires, Age of Mythology, Civilization och Europa Universalis och är vana vid att lära sig passivt genom att utforska. Antagande: de förväntar sig att dra, klicka och följa, inte läsa en lektion.

- **Mål:** få nya samband och bli överraskad; fördjupa sig i en period eller ett krig; kunna lita på det som står.
- **Förkunskap:** vet årtal och stora händelser per land, men sällan vad som hände samtidigt i andra världsdelar.
- **Enhet:** dator på kvällen, mobil i korta stunder.
- **Frågar sidan:** "Vad hände samtidigt som X?", "Hur stort var Y?", "Hur vet ni det?"
- **Frustreras av:** påståenden utan källa, överlastad karta, tvingande konton, reklam.
- **Behöver:** Samtidigt, Sök och följ, källor synliga, Dela länk, djup (turer, riken, krig).
- **Antagande att pröva:** hon hittar ingången själv utan guide, och går vidare efter första "wow".

#### B. Historielärare ("Johan, 38, SO-lärare åk 7–9")

- **Mål:** en lektion som fungerar utan lång förberedelse; material som går att skriva ut; innehåll som går att försvara inför elever och föräldrar.
- **Förkunskap:** ämnet och läroplanen (Lgr22); pedagogisk utbildning; blandad teknisk vana.
- **Enhet:** klassrumsdator med projektor, ibland elevdatorer eller surfplattor, skolnätets begränsningar.
- **Frågar sidan:** "Kan jag skicka en länk och vet att alla ser samma sak?", "Matchar det kursplanen?", "Kan jag skriva ut?", "Vem har skrivit detta?"
- **Frustreras av:** inloggning, tid som går åt till att lära sig verktyget, innehåll som inte är källbelagt, att menyer ligger i vägen på projektorn.
- **Behöver:** turlänk, lektionsläge som döljer menyerna, lärarblad och elevblad, tydlig källhantering, lugn rörelse, att funktionen fungerar offline-nära (inga konton).
- **Antagande att pröva:** en lärare hittar lektionen utan att fråga oss, och lärarbladet räcker som förberedelse.

#### C. Elev 10–13 år (åk 4–6)

- **Mål:** klara uppgiften ("hitta tre händelser i olika världsdelar år X"), ha roligt, få veta något häftigt.
- **Förkunskap:** begränsad tidsuppfattning; lär sig årtal och världsdelar; läsförmåga varierar.
- **Enhet:** surfplatta eller skoldator, ibland mobil hemma.
- **Frågar sidan:** "Vad ska jag göra?", "Var är det här?"
- **Frustreras av:** långa texter, svåra ord, "döda ändar", små träffytor.
- **Behöver:** du-form (beslut 2026-11-08), korta texter, tydlig nästa-knapp, stora träffytor, inga artiga formuleringar i fel ton.
- **Antagande att pröva:** eleven klarar jakten utan lärarens hjälp efter instruktionen.

#### D. Elev 13–16 år (åk 7–9)

- **Mål:** få veta vad som behövs till provet; förstå orsaker, inte bara årtal; helst att det inte känns barnsligt.
- **Förkunskap:** kronologi, begrepp som imperium och revolution; känner till världskrigen i grunden.
- **Frågar sidan:** "Vad hände före och efter?", "Varför hände det?"
- **Frustreras av:** att barnsliga formuleringar eller tvingande frågor förminskar dem; att inte hitta tillbaka.
- **Behöver:** berättelseläget med kapitel, frågor att fundera på, källorna synliga (källkritik), kontext (andra världskriget i hela världen, inte bara Europa).

#### E. Gymnasieelev (16–19) och äldre

- **Mål:** underlag till uppsats eller redovisning; jämföra och källhänvisa; ibland bara nyfikenhet.
- **Behöver:** källregister och citerbara uppgifter, exakta spann och osäkerhet. Inget i dag är skrivet specifikt för dem; hela skoltiden ska täckas (beslut 2026-11-08), så glappet ska prövas när input kommer.

#### F. Nyfiken förstagångsbesökare

Ingången för alla ovan. Kommer från en delad länk eller sökning, har inget sammanhang. Måste i första skärmen förstå *vad* det är, *vad man kan göra* och *hur man tar sig vidare*. Introduktionen i tre steg (#363) och Hjälp finns, men om ingången fungerar utan dem är inte belagt.

#### G. Bidragsgivare och granskare

*Välkomna att föreslå och hjälpa till, men projektet är DasKrokodils och han bestämmer ensam (se [01](01-vision-och-mal.md#hur-projektet-styrs)).* Rapporterar faktafel eller föreslår innehåll via faktarutans länk eller förslagsformuläret (avstängt som standard i production). Behöver en väg som inte kräver GitHub-konto och en rimlig förväntan på svar.

#### H. Besökare med funktionsnedsättning

Tvärgående krav, inte en egen grupp: tangentbord, skärmläsare, kontrast, zoom, lugn rörelse, färgblindhet (kategorifärger!). Se [06, tillgänglighet](06-granskningsperspektiv.md#7-tillgänglighet).

#### I. Besökare vid fysisk glob (parkerad)

Den ursprungliga idén parkeras (beslut 2026-11-08). En nedskalad variant kan göras i framtiden. Webben går först, och läsbarhet på mobil och surfplatta går före hänsyn till en framtida hårdvara. Beslut 1 (ekvirektangulär rendering) består, eftersom Platt vy och affischen också bygger på den.

#### K. Elev eller vuxen med svenska som andraspråk (framtid)

Ingen prioritet nu (DasKrokodil 2026-11-08), men noterad. Antagande: gruppen drar nytta av fem språk, korta meningar och bilder; enklare svenska är inte byggt. Tas upp igen om input visar behov (#917).

#### J. Barn i förskoleklass–åk 3 (med vuxen)

- **Mål:** titta, peka och upptäcka tillsammans med en vuxen; häftiga bilder och djur (mammutar!).
- **Förkunskap:** läser ännu inte flytande; tidsbegrepp som "f.Kr." är obegripliga.
- **Behöver:** bilder före text, stora träffytor, få val, en vuxen som kan visa. Ingenting är byggt för gruppen i dag.
- **Beslutat 2026-11-08:** det räcker att vuxna visar barn. Barnen kan själva snurra, trycka och se färger och vad som händer. Ingen egen läsfri väg byggs.

## Intressenter

Vem påverkas av, eller kan påverka, projektet. "Vad de bryr sig om" är det vi ska ta hänsyn till vid beslut.

| Intressent | Roll | Bryr sig om | Vad vi behöver från dem / till dem |
|---|---|---|---|
| **DasKrokodil** | Ägare, projektledare, beslutar, slår ihop och publicerar | Sanning, utseende, att det blir klart och begripligt; inte själv utvecklare | Beslut, godkännande, prioritet; vi ger korta svenska förklaringar |
| **Einzbeng** | Medarbetare med egna agenter | Att kunna bidra utan att krocka | Tydliga regler i CLAUDE.md/AGENTS.md; han slår inte ihop |
| **Agenter** (Claude Code, Codex, Copilot) | Arbetare och granskare | Tydliga issues, filgränser, testbara krav | Kontextkarta, kökontroll, granskning med kommentar |
| **Lärare och skolor** | Användare och förmedlare | Tid, läroplan, tillgänglighet på skoldatorer och nät | Lärarpaket, stabil länk, kunna lita på innehållet |
| **Elever och vårdnadshavare** | Användare; integritet | Att det är säkert, begripligt och inte spårar | Ingen elevdata, ingen tredjepartsstatistik |
| **Skolverket / läroplanen** | Extern ram | Ämnesinnehåll och begrepp (nya läro- och kursplaner på remiss 2026-11-09 till 2027-01-20 enligt benchmarken) | Epokerna (#845, #476) följer öppnad text, godkänns av DasKrokodil |
| **Datakällor** (Natural Earth, Cliopatria, Wikidata, Wikimedia Commons, Library of Congress) | Leverantörer av öppna data | Rätt attribution och licensvillkor | Licensregeln i CLAUDE.md; källregister och licensmanifest |
| **Historiker och källgranskare** | **Inte en fokusgrupp** (beslut 2026-11-08); tar gärna emot faktafel | Att osäkerhet och oenighet visas | Faktafel-vägen och öppen oenighet; ingen akademisk eller politisk debatt, och ingen aktiv granskning utöver källkontrollen |
| **Översättare och språkgranskare** | Kvalitet i fyra språk | Rätt betydelse, termer, tilltal | Ordlistan, översättningsregeln, granskning vid release |
| **Plattformar** (GitHub, Cloudflare Pages, jsDelivr/three.js) | Drift och leverans | Villkor, tillgänglighet, kostnad | Ett enda externt beroende; no-cache-regler; rollback |
| **Framtida hårdvarupartner** | Fysisk glob (parkerad) | Bildformat, upplösning, läsbarhet | Inget nu; den platta bilden finns kvar |
| **Kommande bidragsgivare / öppen källkod-communityt** | Potentiella medhjälpare; **föreslår, bestämmer inte** (beslut 2026-11-08) | Begriplig dokumentation, licens | README (Bidra), CONTENT-LICENSE, dessa dokument. Förslag välkomnas, men DasKrokodil bestämmer ensam |

## Konflikter mellan intressenter (att hålla koll på)

- **Djup mot enkelhet:** vuxna vill ha djup och exakthet, yngre barn vill ha färre ord. Lösning hittills: lager och turer, du-form efter ålder. Risk: ett gränssnitt som är för tungt för C och J och för barnsligt för D och E.
- **Urval mot full lista:** historiskt intresserade vill ha heltäckande, lärare vill ha överblick. Lösning: tydligt att det är ensam redaktörs urval ([08](08-urvalsriktlinje.md)).
- **Hastighet mot källkontroll:** snabb täckning (massimport) mot manuell källkontroll. Källpolicyn vinner.
- **Skolans krav mot det öppna:** lärare vill ha stabilitet; vi släpper ofta. Release-rutinen och no-cache-regeln är motvikten.

## Att kontrollera vid uppdatering

- [ ] Har en granskning eller användarkontakt gett en observation som ersätter ett antagande ovan? Skriv datum och källa. *Nej 2026-12-06 (se genomgången nedan).*
- [ ] Finns det en användare eller intressent som inte står här (till exempel en förälder, ett bibliotek, ett museum)?
- [x] Stämmer "idag byggt för?" med funktionerna i [03](03-anvandningsfall-och-funktioner.md)?

**Genomgång inför v6.7.0 (2026-12-06):** läst mot `main` `61486ea`. **Inga observationer från riktiga användare** finns i repot, så personorna är fortfarande antaganden. Det som kallas utvärdering i repot sedan förra genomgången är agentarbete: landpiloten ([2026-11-28](../granskningar/utvardering-landspiloten-2026-11-28.md)) mättes mot `data/platser.json` och `data/events.json`, och lärarens bedömning kom från agenten `larare` som läste skärmbilder och texter utan att testa i webbläsare; releasegranskningarna 2026-11-28 och 2026-12-04 är experter som agenter med en lins. "Idag byggt för?" är uppdaterat för D och H (ovan) och J (resespelet). Ny intressent eller användare som tillkommit sedan 2026-11-09: ingen enligt repot; en ny relation att nämna är att **Codex och Copilot** nu tar fakta- och källkontrollsissues (beslut 2026-11-28) och att **Andreas agenter** får ta landskort (beslut 2026-11-28), vilket rör raden Agenter men inte användarna. Tabellen över intressenter är i övrigt inte omläst.

**Genomgång inför v6.1.0 (2026-11-09):** läst mot `main` `c5935f5`. Inga nya observationer från riktiga användare, så personorna är fortfarande antaganden. "Idag byggt för?" för A och B stämmer fortfarande, men A får nu också tidsintervall, epoker och fliken Plats, och B kan välja en epok enligt läroplanen i intervallformuläret (UC18–UC20 i [03](03-anvandningsfall-och-funktioner.md)); tabellraderna är inte ändrade. Ingen ny användare eller intressent har tillkommit som jag känner till.
