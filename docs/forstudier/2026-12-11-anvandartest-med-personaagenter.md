# Förslag: stor UX-genomgång med användaragenter (persona-test)

2026-12-11. Förslag till DasKrokodil. **Inget är byggt eller beslutat.** Ändrar inget i appen, datan eller reglerna. Enligt CLAUDE.md ("Ny idé: föreslå ett issue") slutar dokumentet i ett issue-förslag och en lista med beslut som är dina.

> **Uppdatering efter piloten (2026-12-11, #3394):** fas 0 och 1 är gjorda. Resultat och förslag till port: [pilotrapporten](../ux-review/2026-12-11-pilot-persona-test-3394.md). Viktigast: persona-agenter måste startas utanför repot (annars får de CLAUDE.md i sitt sammanhang), och en körning kostade 122–159 tusen tokens, så en full omgång blir omkring 3–4 miljoner i stället för 4–10.

## 1. Kort version

**Idén:** låt agenter spela de typiska användare du redan definierat (personorna A–K i [docs/produkt/02](../produkt/02-anvandare-och-intressenter.md)), men **utan att de känner till koden eller dokumentationen**. De får bara en webbläsare, en enhet och en uppgift. De ska tänka högt före varje klick ("jag förväntar mig att …"), och vi mäter samtidigt objektivt vad som händer. Det här kompletterar UX-experten och ersätter den inte.

**Tre lager, som fångar olika saker:**

| Lager | Vad | Fångar | Kostnad |
|---|---|---|---|
| A. Mätinstrument (skript, ingen agent) | Går igenom ~30 lägen × 8 skärmstorlekar och mäter överlapp, träffytor, textstorlek, avklippt innehåll, konsolfel | "Saker som är i vägen för varandra", objektivt och återupprepbart | Låg |
| B. Persona-agenter (blinda) | 13 personor, ~26 körningar på mobil, iPad och dator | "Krångligt", "väntade mig något annat", "hittar inte", "förstår inte", förslag | Hög |
| C. Experter och syntes | `ux-tillganglighet` läser flaggade kartor; en syntesagent klustrar, rangordnar och skriver ändringsförslagen; `larare` läser skolpersonorna | Gör råmaterialet till tydliga, prioriterade ändringsförslag | Medel |

**Vad du får ut:** en rangordnad katalog med ändringsförslag (problem, bevis, konkret förslag, kostnad, om det kräver ditt ja), en kollisionskarta över alla lägen och enheter, en lista på högst tio beslut åt dig, och ett återanvändbart regressionsset som kan köras före varje release.

**Det jag rekommenderar:** gör det i faser med en port efter en liten pilot (3 körningar). Kör hela omgången först när du sett att agenterna beter sig som människor och inte som robotar. Se avsnitt 9 och 12.

## 2. Vad som redan finns, och vad som saknas

**Finns:**

- Personorna A–K med mål, enhet och frustrationer ([02](../produkt/02-anvandare-och-intressenter.md)). De är uttryckligen **antaganden**: ingen riktig användare har provat sidan ([07](../produkt/07-valideringsplan.md), genomgång 2026-12-06).
- `ux-tillganglighet`: genomgång per yta med fem frågor (förväntan, först, ointressant, tillstånd, läsbarhet), baslinje 2026-11-16 och en rapport före varje release.
- `tests/webblasare.mjs` (≈19 700 rader) som provar tekniska krav i Chromium, och ett test av toppraden i tre iPad-format.
- Fem flöden som testplan i [05](../produkt/05-ux-oversikt.md) och en lista med "lägen att alltid prova".

**Saknas (det här förslaget fyller det):**

1. **Ingen går in "kallt".** UX-experten läser koden, dokumenten och tidigare rapporter och vet därför vad knapparna gör. De fynd genomgångarna missade ([fynd-som-missades.md](../ux-review/fynd-som-missades.md)) handlar nästan alla om *förväntan* ("jag trodde jag redan var i regionvyn", "vägen dit kändes inte logisk") och om *lägeskombinationer*. Det är sådant en som kan sidan har svårast att se.
2. **Ett perspektiv i taget.** En expert med en lins ser inte hur en lärare med projektor, en elev på 11 med surfplatta och en förälder med ett barn i knät faktiskt rör sig.
3. **Mobil och iPad är bara delvis provade** ([05](../produkt/05-ux-oversikt.md), "Surfplatta: övriga flöden återstår"). Safari, Firefox, skärmläsare och riktig röst är inte provade alls ([releasegranskningen 2026-12-06](../ux-review/2026-12-06-release-6-7-0.md), "Kunde inte provas").
4. **Ingen mätning över tid.** Vi kan inte säga "ingången blev bättre" eftersom vi aldrig mätt den.

## 3. Så gör vi agenterna trovärdiga som användare

Den stora risken är att en språkmodell är en *alldeles för bra* användare: tålmodig, uppmärksam, läser allt, hittar rätt av ren slutledningsförmåga och är hjälpsam mot sidan. Då missar vi precis det en otålig människa stöter på. Därför gäller följande regler för alla persona-körningar:

1. **Blind start.** Agenten får bara en adress, en persona, en enhet och en uppgift. Den får **inte** läsa repot, `docs/`, `data/` eller källkoden, bara skärmbilder, synlig text och ett tillgänglighetsträd från sidan. Körningen startas från en tom arbetsmapp med en byggd kopia av sidan (`bash scripts/build-site.sh`) på en egen port. Det kan inte tekniskt låsas helt (agenten har skal), så regeln är: en körning där agenten öppnat en fil utanför sin mapp kasseras, och jag granskar loggen efter det.
2. **Förväntan före handling.** Före varje klick skriver agenten en rad: *"Mål: … Jag förväntar mig att … om jag trycker på …"*. Efter klicket: *"Det hände …, det stämde/stämde inte"*. Skillnaden mellan förväntan och utfall är den mest värdefulla datan vi får.
3. **Tålamodsbudget och uppgiftsslut.** Varje persona har en budget (till exempel 25 handlingar, eller "ger upp efter tre misslyckade försök i rad"). Gav agenten upp, är det ett fynd: *var* och *varför*.
4. **Agenten ser det en människa ser.** Den får skärmbild på enhetens riktiga storlek och får bara tala om text den faktiskt kunde läsa i bilden. "Texten var för liten för att läsa" är ett giltigt fynd.
5. **Ingen hjälpsamhet.** Den får inte gissa vad en knapp gör genom att läsa koden. Den frågar inte oss. Den söker hjälp i sidan som en människa (Hjälp, Kom igång) och skriver ned att den gjorde det.
6. **Slarvigt finger.** Mätinstrumentet lägger slumpmässig förskjutning (±8 px, för barnpersonorna ±12 px) på varje tryck på pekskärmsenheter. Små träffytor straffar sig då på riktigt, så som de gör för en tumme.
7. **Fakta bedöms inte.** Persona-agenter är inte historiker. Tycker en agent att något "verkar fel" skriver den det i en separat lista **Att kolla** (aldrig som ett fynd, och aldrig in i data). Det håller oss inom källpolicyn: ingen fakta ur minnet.
8. **Flera körningar, tydlig bevisnivå.** Ett fynd är **bekräftat** om det är *uppmätt* av instrumentet eller dyker upp hos minst två oberoende personor eller körningar. Annars är det en **hypotes**. Det följer regeln i [07](../produkt/07-valideringsplan.md): en agent ersätter ingen människa, och agentens bedömning räknas som hypotes tills en riktig användare bekräftat den.
9. **Positivt också.** Varje körning lämnar "det här fungerade bra och ska behållas". Annars riskerar vi att ändra det som fungerar.

**Modellnivå (förslag, jag byter inte själv):** persona-körningar på Sonnet medium (billigare, och en mindre allvetande agent spelar lekman lättare; det är ett antagande som piloten prövar). Syntesen på Opus eller Sonnet high.

## 4. Persona-katalog

Alla är påhittade och bär ingen personuppgift. Varje persona får ett kort (`docs/ux-review/personer/<id>.md`) med bakgrund, enhet, språk och tilltal, tålamod, uppgifter och vad hen *inte* kan. Kopplingen till personorna A–K i [02](../produkt/02-anvandare-och-intressenter.md) och målen M1–M7 i [01](../produkt/01-vision-och-mal.md) anges.

| ID | Persona (utkast) | Enhet(er) | Uppgifter (urval) | Tålamod och särdrag | Prövar |
|---|---|---|---|---|---|
| **P1** | **Maria, 45**, historieintresserad, uppvuxen med strategispel (A) | Dator 1440×900 (kväll), mobil 390×664 | Fri utforskning 10 min utan uppdrag; "Vad hände samtidigt som pyramiderna byggdes?"; följ ett krig till slutkortet; "hur vet jag att det stämmer?"; skicka en länk till en vän | Hög, men lämnar vid första döda änden. Väntar sig mushjul, drag och klick som i ett strategispel | M1, M2 |
| **P2** | **Johan, 38**, SO-lärare åk 7–9 (B) | Dator 1920×1080 (projektor), iPad liggande 1080×810 | Hitta en lektion utan hjälp; starta lektionsläge; skriv ut elev- och lärarblad (utskriftsvy provas); dela länk; presentationsläge; "en elev öppnade länken på sin telefon, ser hen samma?" | Låg tolerans för inlärning ("fem minuter före lektionen"). Rädd för menyer som kommer i vägen på projektorn | M3, V1 |
| **P3** | **Ida, 11**, åk 5 (C) | iPad stående 810×1080 | Samtidighetsjakten med bara instruktionen; "hitta tre händelser i olika världsdelar år 1500"; en tur | Läser långsamt, "f.Kr." är obekant, trycker på allt som är guld eller blått. Du-form. Stor fingerförskjutning | M3, V3 |
| **P4** | **Elias, 14**, åk 8 (D) | Mobil 390×664 (och liggande) | Öppnar en delad länk till en lektionstur (första världskriget); quiz; "varför hände det?"; hitta tillbaka efter ett hopp | Ger upp efter 20 sekunder utan respons. Läser inte mer än två rader. Tycker illa om barnsliga formuleringar | M3, M1 |
| **P5** | **Sofia, 17**, gymnasist med uppsats (E) | Dator 1366×768 (skolbärbar), mobil | Hitta en källa att citera; jämför två händelser; hitta exakta spann och osäkerhet; öppna Källor; dela en vy | Målmedveten. Väntar sig citerbara uppgifter och sökbarhet | M2, V5 |
| **P6a** | **Nora, 28**, förstagångare via delad länk (F) | Mobil | Öppnar en länk direkt till en händelse. Vad är det här? Vad kan jag göra härifrån? Hitta till startvyn | Aldrig sett sidan. Tålamod en minut | M1, V2 |
| **P6b** | **Ove, 62**, nyfiken, låg teknikvana (F) | Dator 1280×800, sidzoom 125 % | Kommer från en sökning till startsidan. "Vad är detta?" Gör något roligt. Byt språk | Läser allt, men klickar bara på det som ser ut som en knapp | M1, M5 |
| **P6c** | **Tuva, 34**, 10-sekunderstestet (F) | Mobil | Efter 10 sekunder: vad tror du att det här är, och vad kan du göra? (en handling, sedan svar) | Bara första intrycket | M1, V2 |
| **P7** | **Kalle, 50**, har hittat ett fel (G) | Dator | Hitta hur man rapporterar ett fel; hitta Om källorna, licens och hur man bidrar | Vill inte skapa konto | M2, flöde 7 i 05 |
| **P8a** | **Tangentbordsanvändare** (H) | Dator, aldrig mus | Flöde 1, 2 och 3 bara med Tab, Enter, Escape och piltangenter; mät fokusordning, fokusfällor, synligt fokus, var fokus hamnar när något stängs | Strikt. Varje oanvändbar knapp är ett stopp | M5, V8 |
| **P8b** | **Skärmläsaranvändare, simulerad** (H) | Dator | Samma flöden, men agenten får **inte** skärmbild, bara tillgänglighetsträdet och synlig text | Hypotes; ersätter inte en riktig attest (se 11) | M5, V8 |
| **P8c** | **Låg syn och färgblind** (H) | Dator och mobil, 200 % zoom (640×400), protanopi och deuteranopi (webbläsarens egen emulering), lugn rörelse | Flöde 1 och 2; kategorifärger; kontrast; text som flyter ut ur ytor | Mäts mest av instrumentet, agenten bedömer läsbarhet | M5 |
| **P9** | **Förälder med barn 5 år**, "tryck på allt" (J) | iPad stående | Barnet trycker slumpmässigt i 3 minuter; föräldern vill visa mammutar och ta sig ur lägen barnet hamnat i | Oavsiktliga tryck, ingen läsning | M1, J |
| **P10a–c** | **Språkgäster** (K): de (Sie), es (usted), fr (vous), tre körningar | Dator och mobil | Byt språk; gör flöde 1 och 2; lista **obegripliga ord** (personan läser med litet ordförråd); leta överlopp, avklippt text, svenska rester, fel datumformat | Prövar översättningsluckor (som #983) och långa tyska ord | M7, V |
| **P11** | **Skeptikern, 50**, litar inte på något | Dator | "Hur vet ni det här?"; "varför finns inte X med?" (urvalet, [08](../produkt/08-urvalsriktlinje.md)); "vad visar linjen, den gamla eller dagens gräns?" (V10); öppna en notis "Källorna skiljer sig" | Letar efter skäl att misstro | M2, V5, V7, V10 |
| **P12a–c** | **Den rastlöse klickaren** (stresstest, tre enheter) | Mobil, iPad, dator | Kombinera lägen i konstig ordning: tur + Samtidigt, lektion + språkbyte, Fokus + Platt vy, bakåt-knappen, ladda om mitt i, trasig länk, snabba tryck, kort öppna samtidigt | Inget tålamod, ingen plan | M5, lägeskombinationer |

**Antal:** ca 26 körningar i första omgången (P1 ×2, P2 ×2, P3, P4 ×2, P5 ×2, P6 ×3, P7, P8 ×4, P9, P10 ×3, P11, P12 ×3). Kärnpersonorna P1–P6 kan köras en andra gång med ett annat uppgiftsurval ("frö") för att se om samma problem återkommer.

## 5. Enheter och lägen

Alla körs i Chromium via Playwrights enhetsprofiler (finns redan installerat; inget nytt beroende). Det är **inte** riktig Safari.

| Grupp | Storlekar |
|---|---|
| Mobil | iPhone 13 stående 390×664 och liggande, liten Android 360×740 |
| Surfplatta | iPad stående 810×1080, liggande 1080×810, iPad Pro 11 (834×1194) |
| Dator | 1440×900, 1280×800, 1366×768 (skolbärbar), 1920×1080 (projektor, presentationsläge) |
| Tillgänglighet | 200 % zoom (640×400), lugn rörelse, färgsynsemulering |
| Utskrift | A4 (elev- och lärarblad) via `page.pdf` |

**Tekniskt hinder att lösa i Fas 0:** drag på pekskärm (globen, tidsreglaget, ark) måste skickas som riktiga pekhändelser via CDP, annars testar vi inte det en tumme gör. Tryck med muspekare är inte samma sak.

## 6. Lager A: kollisionskartan (mäter "saker som är i vägen för varandra")

Skript, ingen agent i loopen, kör på varje version och ger en tabell man kan jämföra över tid.

**Lägen (~30):** start, faktaruta, Samtidigt, Samtidigt + faktaruta, Visste du? öppet/hopfällt, Sök och följ, Lager, Mer, Hjälp, Källor, tur (första/mitt/sista steg), lektion, lektion + faktaruta, presentationsläge, quiz, jakt, Fokus på krig, regionvy (globen och Platt), platsens karta, Platt vy, Upptäcktsvy, förhistoria, intervallformulär, trasig länk (felrad), varje språk, kombinationer med tur, lektion och Fokus.

**Mått per läge och skärmstorlek (≈240 kombinationer):**

- Skärmbild.
- **Ligger något i vägen?** För varje synlig knapp: `elementFromPoint` i dess mitt. Är det en annan komponent som svarar, täcks knappen.
- Överlapp mellan fasta, synliga komponenter (ark, kort, rader, tidslinje, årtal).
- Element utanför skärmen eller avklippta.
- Träffytor under 44 px (mobil, surfplatta) och 24 px (dator), text under 12 px.
- Horisontell scroll, konsolfel, WebGL-fel.
- **Var hamnar fokus** när ett läge stänger?
- Hur mycket av globen syns ("andel fri glob") i varje läge. Ett kort som döljer mer än hälften är ett fynd.

`ux-tillganglighet` läser sedan bara de kombinationer instrumentet flaggar. Det är billigare och mer fullständigt än att låta en agent gå runt och titta.

## 7. Uppgiftsbank

Varje uppgift är skriven som en människa tänker, inte som en funktion:

- **Fri utforskning** (utan mål, 10 minuter): "Gör det som lockar. Berätta vad du tror att det här är."
- **Hitta:** "Vad hände samtidigt som pyramiderna byggdes?", "Hitta mammutarna.", "Vad hände i Afrika år 1325?"
- **Följ:** ett krig från start till slut, en tur, en lektion.
- **Förstå källan:** "Hur vet du att det här stämmer?", "Vad visar linjen?"
- **Dela och komma tillbaka:** skicka en länk, öppna den, gå bakåt med webbläsaren, ladda om.
- **Fel och återhämtning:** trasig länk, avbruten laddning, fel språk.
- **Undervisa:** starta lektion, skriv ut, projicera.

## 8. Resultat: format som ger tydliga ändringsförslag

**Körningslogg** (en fil per körning, `docs/ux-review/persona-2026-12/<persona>-<enhet>.md`): tabell med *steg · mål · jag förväntade mig · jag gjorde · det hände · stämde det? · frustration 1–5 · skärmbild*. Därefter: uppgift klar? (ja, delvis, gav upp), antal handlingar, döda klick, hjälp sökt, **obegripliga ord**, **Att kolla** (fakta), **fungerade bra**, och fritt: vad skulle du ändra?

**Fyndkort** (syntesen skapar dem, ett per sammanslaget fynd):

| Fält | Innehåll |
|---|---|
| ID och yta | till exempel `U-014`, platskort |
| Problem i en mening | ur användarens synvinkel |
| Bevis | steg och skärmbild per körning, mått från instrumentet |
| Vem och var | personor, enheter, hur många av hur många körningar |
| Bevisnivå | bekräftat (uppmätt eller två körningar) eller hypotes |
| Allvar | blockerar / viktigt / önskvärt (samma skala som UX-rapporterna) |
| **Förslag** | konkret: vad som ändras, var, storlek eller text före och efter, en enkel skiss för de tio viktigaste |
| Alternativ | minst ett, och varför det inte valdes |
| Mål | M1–M7 |
| Kostnad | S, M eller L, och filer som berörs (så att åtgärder kan grupperas mot filkrockar) |
| Kräver DasKrokodils ja? | ja eller nej, och varför (utseende, funktion, tilltal och produktval är alltid ja) |
| Hur vi verifierar | vilken persona-uppgift som körs om, och vilket mått som ska ändras |

**Prioritering:** allvar × räckvidd (hur många personor och enheter) × bevisnivå ÷ kostnad. Utdata:

1. Rangordnad katalog, topp 25 med fyndkort.
2. **Snabba vinster:** högst en dags arbete, inget beslut krävs (blir `redo`-issues).
3. **Dina beslut:** högst tio, var och en med rekommendation och bild (blir `beslut-krävs`).
4. Kollisionskarta (läge × läge × enhet).
5. Sammanfattning per enhet (mobil, iPad, dator) och per persona.
6. **Behåll-listan** (det som fungerar).
7. Uppdateringar av personorna A–K i [02](../produkt/02-anvandare-och-intressenter.md), märkta som hypoteser med datum.
8. Nya frågor till [fynd-som-missades.md](../ux-review/fynd-som-missades.md) och ett **regressionsset** på 6 körningar att köra före varje release.

## 9. Faser och portar

| Fas | Vad | Resultat | Port |
|---|---|---|---|
| **0. Förberedelse** | Bygg mätinstrumentet (`tools/anvandartest/`: webbläsarstyrning med pekdrag, fingerförskjutning, kollisionskartan, loggning), agentdefinitionen `.claude/agents/anvandare.md`, personakorten och uppgiftsbanken. Ingen produktändring. En pull request. | Verktyg och kort | Du godkänner personakorten (de bär dina antaganden) |
| **1. Pilot** | 3 körningar (P1 mobil, P6a mobil, P2 iPad) och kollisionskartan för tre skärmstorlekar. | Tre loggar, första kartan, bedömning av metoden | **Du läser en logg och säger om agenterna beter sig som människor.** Avgör om vi kör hela omgången och om prompterna justeras |
| **2. Huvudkörning** | ~26 körningar i omgångar om fem, hela kollisionskartan, `ux-tillganglighet` läser flaggade kartor, `larare` läser P2, P3 och P4. | Loggar och karta | Stickprov av mig: skräp, fusk (agenter som läst koden) och bortfall |
| **3. Syntes** | En syntesagent klustrar, rangordnar och skriver fyndkorten. | Katalogen, beslutslistan, kartorna | Jag kontrollerar mot råloggarna att inget är påhittat |
| **4. Beslut** | Du går igenom "Dina beslut" (högst tio). | Beslutsfiler i `docs/beslut/` | Du |
| **5. Åtgärder** | Issues per yta (inte per persona), så att ändringar i samma fil (`css/style.css`, kort och ark) inte krockar. Snabba vinster först. | Pull requests, högst fyra öppna per person enligt CLAUDE.md | Vanlig kö och kontroller |
| **6. Omkörning** | Kärnpersonorna körs om på den nya versionen. Före/efter-mått: handlingar till uppgift klar, andel klara, döda klick, frustration, antal "stämde inte". | Bevis att det blev bättre, regressionsset | Du |

**Omfång och kostnad (grov uppskattning, inget mätt):** en persona-körning är 40–100 handlingar med skärmbilder, ungefär 150–400 tusen tokens. 26 körningar blir alltså storleksordningen 4–10 miljoner tokens, plus syntes och experter. Piloten mäter det på riktigt, och jag justerar uppskattningen då. Ett smalare alternativ (10 körningar: P1, P2, P3, P4, P6a, P6c, P8a, P10a, P12a och P12b) tar ungefär 40 procent av det. Räkna med fyra till fem arbetspass för hela kedjan fram till beslutslistan.

**Hur agenterna körs:** persona-agenter som vanliga agenter i omgångar om fem på egna portar. Vill du att jag styr hela omgången som ett automatiserat flöde (ett så kallat workflow) behöver du säga det uttryckligen, eftersom det kan starta dussintals agenter.

## 10. Det som troligen är mest givande

I fallande ordning, efter värde per körning:

1. **Förstagångsbesökare (P6a–c).** Ingången avgör allt (M1), och antagandet V2 är helt obeprövat. Billigast per fynd.
2. **Kollisionskartan och den rastlöse klickaren (P12).** Många kort, ark, paneler och lägen på små ytor. De flesta fynd som genomgångarna missat hittills är läges- och förväntansproblem.
3. **Läraren i klassrummet (P2).** Skolspåret hänger på V1, och projektor, presentationsläge och utskrift är svåra ytor.
4. **Elever och barn (P3, P4, P9).** Träffytor, ord och fingrar.
5. **Språkgäster (P10).** Billigt och rikt: textspill och luckor syns mest här.
6. **Tillgänglighet (P8).** Instrumentet bär det mesta; agentens bidrag är begränsat (se 11).
7. **Skeptikern (P11) och bidragsgivaren (P7).** Smalare, men prövar kärnan i M2.

## 11. Ärliga begränsningar

- **En agent är inte en människa.** Den är för tålmodig, för verbal och har inga riktiga motoriska eller kognitiva begränsningar. Reglerna i avsnitt 3 minskar det men tar inte bort det. Allt är hypoteser tills en riktig användare bekräftat. Du har sagt att projektet inte söker upp användare ([07](../produkt/07-valideringsplan.md)); det respekteras. Ett billigt tillval är att be tre personer i din omgivning göra samma uppgifter i 20 minuter (T1 i 07) och jämföra med agenterna, så att vi lär oss hur mycket agenterna ska tros.
- **Bara Chromium.** Safari/iOS (fönsterhöjd, bakåtsvep, urtag, tal, WebGL-gränser) och Firefox provas inte. Därför finns checklistan i avsnitt 13 som du gör på en riktig iPhone och iPad.
- **Skärmläsare och röst** kan inte provas riktigt. P8b är en grov simulering. En riktig attest (T6 i 07) behövs fortfarande.
- **Estetik och glädje** kan agenter knappt bedöma. Utseendet är ditt.
- **Emulerad grafik.** Testmiljön ritar WebGL utan grafikkort. Fynd som liknar ritfel måste därför bekräftas på riktig enhet (se första iakttagelserna nedan).
- **Kollision med dina egna regler:** beslutet 2026-11-23 ("färre granskningar sparar tokens") begränsar granskningar. Det här är en **engångsinsats utanför releasegranskningen**, ingen ny stående rutin, utom regressionsuppsättningen på sex körningar som du kan välja att köra före större releaser. Det behöver ditt ja och en budget (avsnitt 12).

## 12. Dina beslut (ja eller nej)

1. **Genomföra enligt faserna?** Rekommendation: ja, med port efter piloten.
2. **Omfång:** hela (26 körningar) eller det smalare alternativet (10 körningar)? Rekommendation: pilot först, sedan avgör vi med uppmätt kostnad.
3. **Tak:** ett högsta antal tokens eller körningar du är beredd på? (Jag stannar vid taket och rapporterar.)
4. **Personakorten** godkänns av dig i Fas 0, eftersom de bär dina antaganden om användarna. Vill du lägga till eller ta bort någon persona nu?
5. **Modellnivå:** Sonnet medium för personorna, Opus eller Sonnet high för syntesen.
6. **Nya filer:** `tools/anvandartest/` (skript, inga nya beroenden, Playwright finns redan) och `.claude/agents/anvandare.md`. Nya filer, ingen ändrad arkitektur.
7. **Regressionsset** på sex körningar efter åtgärderna: ja eller nej?
8. **Tillval:** tre riktiga personer som jämförelse (T1)?
9. **Workflow-läge** för att köra omgångarna automatiskt: ja eller nej?

## 13. Det du kan göra själv på 10 minuter (det agenterna inte kan)

På en riktig iPhone (Safari) och en riktig iPad, medan Fas 0 byggs:

- Öppna sidan; rotera; dra i globen och scrolla sidan. Slåss de om gesten?
- Öppna Visste du?-kortet och Samtidigt; svep bakåt (Safari). Hamnar du utanför sidan?
- Låt adressfältet gömma sig och komma tillbaka. Hoppar något?
- Tryck på Läs upp. Hörs en röst, och på vilket språk?
- Zooma in med fingrarna. Fastnar något?
- Skriv ned vad du förväntade dig före varje tryck, så som personorna ska göra.

## 14. Första iakttagelser (ur en snabb testkörning idag, inte bekräftade)

Jag öppnade en lokal kopia av sidan i tre profiler (iPhone 13, iPad stående, dator 1440×900) och tittade på startbilden. Det visar att metoden fungerar här. Det här är **tre saker att kontrollera i piloten**, ingen är bekräftad:

1. **iPhone-profilen (390×664):** efter 15 sekunder syns globen bara som en smal rand överst bakom en mörk rektangel, och Visste du?-kortet täcker mer än halva skärmen. Det kan vara ett artefakt av emulerad grafik, men det kan också vara ett riktigt läge på en liten telefon.
2. **Dator och iPad:** Visste du?-kortet ligger *öppet* vid första besöket och täcker västra delen av globen, trots att [05](../produkt/05-ux-oversikt.md) (#1867) säger att det ska starta litet. Antingen är dokumentet föråldrat eller så beror det på ett sparat läge i testmiljön.
3. **Märket "Samtidigt 0"** syns i första synfältet vid år 1325 samtidigt som kortet visar tre samtida händelser. För en förstagångsbesökare kan "0" läsas som "här finns inget". Det är en hypotes för P6a–c.

## 15. Issue-förslag

**Titel:** Stor UX-genomgång med användaragenter (persona-test) och kollisionskarta

**Etiketter:** `beslut-krävs`, `ux`

**Beskrivning (utkast):** Förstudien finns i `docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md`. Mål: hitta krångel, förväntansbrott, kollisioner och buggar på mobil, iPad och dator, och få en rangordnad katalog med tydliga ändringsförslag. Genomförs i fas 0–6 med en port efter piloten. Påbörjas inte före DasKrokodils ja på besluten i avsnitt 12.

**Rekommendation till DasKrokodil:** ja till faserna 0 och 1 (verktyg, kort och pilot med tre körningar). Beslut om full omgång tas efter piloten, med uppmätt kostnad.

---

Nya issues skapade: nej (förslaget ligger som issue-utkast ovan, väntar på ditt ja).
Kvar att ta i den här tråden: inga.
