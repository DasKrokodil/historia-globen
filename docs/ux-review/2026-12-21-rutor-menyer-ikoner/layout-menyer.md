# Layout och menyer (layout-menyer), 2026-12-21

> Del av [rutor, menyer och ikoner 2026-12-21](../2026-12-21-rutor-menyer-ikoner.md). Granskat på `main` 9899e3033 av en agent. Fynden är hypoteser tills riktiga användare bekräftar dem. Skärmbilderna ligger på grenen `skarmbilder` i `textgranskning-2026-12-21/`.


Testat med Playwright mot en lokal server (`python3 -m http.server`) på dator 1280x800, mobil 400x800 (även 360x740), iPad 1024x768 och liggande telefon 844x390 (även 667x375 och 932x430). Inga konsolfel. Ingen horisontell scroll på någon skärm. Bilderna finns längst ned.

## 1. Menyträdet i dag

**Dator och iPad (sidhuvudet, tre rader uppe till höger)**
```
Rad 1:  [SV språk]  VY: [Glob] [Platt karta]  STIL: [Upptäcktsresor]
Rad 2:  UTFORSKA: [Samtidigt | Händelser 64/av] [Teman] [Sök och följ] [Turer] [Lager] [Jämför]
Rad 3:  [… Mer]  [Bjud på en kaffe ↗]
Uppe till vänster: titel, tagline, stort år (klickbart, öppnar år/datum-ruta)
Vänster: Visste du?-kort (iPad: liten pill "Visste du? 4")
Längst ned: [← Före 3000 f.Kr.] [-100 -10 -1 ▶ +1 +10 +100 hastighet] [3000 f.Kr.–i dag] + tidslinje med Visste du?-romber
```
Vad varje val öppnar:
- SV: språkmeny (5 språk).
- Glob / Platt karta: byter vy. Platt karta öppnar en egen helbredds-ruta (`flat-box`).
- Upptäcktsresor (under STIL): byter kartunderlag till gammal karta, plus en ruta "Täckning ... 15 %". Det är alltså en kartstil, inte resor.
- Samtidigt: panel "Samtidigt i världen" (ljus pergamentpanel). Tänder Händelser om den är av.
- Händelser: växlar markörerna på globen. Ingen panel.
- Teman: mörk panel "Teman" med 13 teman.
- Sök och följ: mörk panel med sökfält, filterchips och inbäddade grupper (Teman 13, Länder och landskap 299, Krig 66 ...).
- Turer: mörk panel "Guidade turer" (turer och lektioner).
- Lager: panel med rubriken "Förval: vad vill du se på kartan?" (8 förval plus "Fler val" och "Vad betyder symbolerna?").
- Jämför: delad skärm med reglage (döljer titel och tagline, ändrar tidsknappar).
- Mer: Börja om från början / Hjälp och guide (Hjälp, Kom igång) / För skolan (För lärare) / Läs mer (Källor, Om projektet, Dagens citat) / Anpassa (Inställningar) / Dela och bidra (Dela, Lämna förslag). Hjälp, För lärare, Om projektet, Dagens citat och Inställningar är dialogrutor till höger, Kom igång och Källor täcker hela skärmen.

**Mobil (400 px)**
```
Uppe:  [år]  [SV] [Samtidigt | av] [Meny v]
Meny (en lång rullande lista): VY (Glob, Platt karta) / STIL (Upptäcktsresor) / UTFORSKA (Teman, Sök och följ, Turer, Lager, Jämför)
        / Börja om från början / HJÄLP OCH GUIDE / FÖR SKOLAN / LÄS MER / ANPASSA / DELA OCH BIDRA (Dela, Lämna förslag, Bjud på en kaffe)
Nere:  Visste du?-handtag, tidsknappar, dörrknappar, tidslinje
```
På mobil är Händelser-knappen (en liten "av"-pill) ihopbyggd med Samtidigt. Titel och tagline är dolda.

**Liggande telefon (844x390)**: som dator men utan Jämför (dold av `@media (max-height: 600px)`, ligger inte heller i Mer). Under 700 px bredd används mobilmenyn.

## 2. Fynd

Förkortningar: allvar 1 (smått) till 3 (allvarligt). Kostnad liten/medel/stor.

### Menyer och namn

**L-01. "av"-pillen läses som "Samtidigt av"** (mobil, dator; [mobil-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-mobil-start.webp), [dator-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-start.webp))
Vad: På mobil står bara "Samtidigt | av" uppe. På dator står "Händelser [av]". "av" är räknaren/läget för Händelser, men sitter i ett knappar-par som ser ut som en enda knapp.
Varför: Besökaren tror att Samtidigt är avstängt. Samtidigt-panelen blir tom när Händelser är av ([dator-samtidigt-tomt.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-samtidigt-tomt.webp), bra tomt tillstånd med knapp, men bara ett symptom).
Förslag: Ta bort Händelser som knapp i navigationen. Låt Samtidigt alltid tända markörerna. Markörer av/på flyttas in i panelen eller Lager ("Visa markörer"). Hör nära #4261 men det beslutet nämner inte Händelser-knappen. Allvar 2, kostnad medel.

**L-02. "Upptäcktsresor" under STIL är en kartstil med fel namn** (dator, mobil; [dator-stil-upptacktsresor.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-stil-upptacktsresor.webp))
Vad: En enda knapp i en egen grupp ger gammal karta. Samma ord är en händelsekategori ("Upptäcktsresor · 14 juni 1325") och en sorts tur.
Varför: Tre olika saker heter likadant. Gruppen STIL med en knapp tar en hel ruta i hörnet.
Förslag: Slå ihop VY och STIL till en grupp "Karta" med tre lägen: Glob, Platt karta, Gammal karta (byt namn från Upptäcktsresor). Allvar 2, kostnad liten (text) till medel (gruppering).

**L-03. Sök och följ dubblerar Teman, Turer och Länder** (dator; [dator-lager.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-lager.webp) visar Lager, Sök och följ syns i flödet)
Vad: Panelen Sök och följ har sektionerna "Teman (13)", Länder, Krig, Resor och en text som säger "Teman finns under knappen Teman". Filterchipet "Resor" och "Teman" finns också. Samma innehåll nås från Teman, Turer och Sök och följ.
Varför: Tre ingångar till samma sak, och panelen förklarar själv att dubbletten finns.
Förslag: Byt namn till "Sök" och låt den bara söka och lista träffar. Teman och Turer ligger kvar som egna val i menyn (se trädet). "Följ" (fokusläget) är oklart som ord, flytta det till träffarnas detaljvy. Allvar 2, kostnad medel.

**L-04. Lager-knappen heter en sak, panelen en annan** (dator; [dator-lager.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-lager.webp))
Vad: Knappen "Lager", panelrubriken "Förval: vad vill du se på kartan?", och förvalet "Visste du?" betyder bara Visste du?-korten. Förvalen heter "Översikt", "Alla händelser", "Bara kartan".
Varför: Besökaren känner inte igen att panelen är samma sak som knappen. "Lager" är dessutom ett tekniskt ord.
Förslag: Namnge både knapp och panel "Visa på kartan". Allvar 2, kostnad liten.

**L-05. Mer-menyn: gruppnamn och ordning** (dator; [dator-mer.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-mer.webp), [mobil-meny.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-mobil-meny.webp))
Vad: Sex grupper för tio val, fyra av dem har ett enda val (För skolan, Anpassa, plus Börja om utan rubrik). "Läs mer" blandar Källor, Om projektet och Dagens citat. "Hjälp" och "Kom igång" ligger bredvid varandra utan skillnad i namnet. "Dela och bidra" blandar Dela, Lämna förslag och (på mobil) Bjud på en kaffe. På mobil är val i rader om 1, 2 och 3 per rad, så rytmen skiftar. "Börja om från början" är det mest framträdande valet (överst, egen rad) fast det är det mest destruktiva.
Varför: Det går att hitta allt, men gruppnamnen hjälper inte. Ingen dubblett i själva Mer, däremot Hjälp/Kom igång/Om projektet som tre ingångar till "förklara sidan".
Förslag: se trädet nedan. Allvar 2, kostnad liten.

**L-06. "Dagens citat" ligger under "Läs mer"** (dator, mobil)
Vad: Ett citat bland Källor och Om projektet. Det är ett innehåll, inte information om projektet.
Förslag: Flytta till Samtidigt-vyn eller tonen "Dagens" under Hjälp/Utforska, eller ta bort från menyn om det ändå visas som kort. Allvar 1, kostnad liten.

**L-07. Jämför försvinner helt i låga fönster** (liggande telefon, dator med fönsterhöjd under 600 px; verifierat 844x390, 667x375, 932x430)
Vad: `.btn-compare {display:none}` vid `max-height: 600px`. Knappen finns inte heller i Mer.
Varför: Funktionen går inte att nå alls (inte ens via Mer). Det räcker att en bärbar dator har ett lågt webbläsarfönster.
Förslag: Lägg Jämför i Mer/Meny när höjden är låg i stället för att dölja den. Hör till #4204 men fallet "helt oåtkomlig" är inte fångat där. Allvar 2, kostnad liten.

### Hörn och placering

**L-08. Övre högra hörnet är överfullt** (dator, iPad; [dator-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-start.webp), [ipad-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-ipad-start.webp))
Vad: 11 val på tre rader med tre märkta grupper (VY, STIL, UTFORSKA), plus Mer och "Bjud på en kaffe ↗" på en egen tredje rad. Kaffeknappen är lika stor som navigationsknapparna. På iPad täcker de tre raderna globens övre kant.
Varför: Det som ska stå i centrum (globen, tiden, samtidigheten) delar blick med verktygsraden. Stödknappen har samma vikt som Teman och Turer.
Förslag: Flytta Bjud på en kaffe in i Meny (som på mobil). Efter #4261: bara Samtidigt, Turer och Meny syns uppe. Allvar 2, kostnad liten.

**L-09. Gruppetiketterna (VY, STIL, UTFORSKA) ligger över ramens kant och klipps i liggande** (dator, liggande; [lig-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-lig-start.webp))
Vad: Små mono-etiketter som sitter på ramlinjen. I liggande telefon trycks "UTFORSKA" in i ramen och "VY" och "STIL" skär mot kanten.
Förslag: Ta bort etiketterna när trädet är enklare (L-02, #4261). Allvar 1, kostnad liten.

**L-10. Rubrikblocket flyttar sig mellan skärmar** (iPad; [ipad-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-ipad-start.webp))
Vad: På dator ligger titel och år uppe till vänster (y=16). På iPad ligger blocket vid y=207, mitt på vänsterkanten, med stor tom yta ovanför. På mobil ligger bara året uppe.
Varför: Ögat letar efter året på tre olika ställen. Tiden är sidans viktigaste sak.
Förslag: Håll året uppe till vänster även på iPad (menyn är redan flyttad till höger). Allvar 2, kostnad liten.

**L-11. Året ser inte klickbart ut** (dator, mobil; [dator-arhopp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-arhopp.webp))
Vad: Pennikonen som visar att året går att klicka syns bara vid hover/fokus. Anvisningen "Dra, eller tryck på året för att hoppa" ligger längst ned med en ×, på 8 px från skärmens kant, och försvinner.
Förslag: Visa en liten pennikon eller understrykning permanent. Året-rutan (år/datum, tideräkning, tidsintervall) fungerar bra. Allvar 1, kostnad liten. (Överlappar delvis #4262.)

**L-12. Samtidigt-panel och Visste du?-kort täcker ungefär en tredjedel av globen samtidigt** (dator, mobil; [dator-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-start.webp), se #4210)
Vad: På dator står kortet (380x336) nere till vänster och panelen (400x479) till höger, globen 520 px bred emellan. På mobil visas panelens fällda topp (176 px) och Visste du?-handtaget (36 px) över varandra med globen i en glugg ovanför tidsknapparna.
Varför: Globen är det viktigaste men får den minsta ytan när två ytor är öppna. Kortet öppnas automatiskt.
Förslag: Visste du?-kortet stängs när en panel öppnas (på mobil och iPad görs det redan som pill). Allvar 2, kostnad liten till medel. Panelmallen hör till #4210.

**L-13. Visste du?-kortet har en vilsen år-pin och en halvt klippt rad** (dator; [dator-kortpin.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-kortpin.webp))
Vad: En pin "1325" med lodrät linje sitter i kortets nedre vänstra hörn och pekar ned mot tidslinjens vänstra del (3000 f.Kr.), inte mot 1325 i mitten. Nedtill syns halva raden "Mansa Musa i Kairo 1324" bakom en toning.
Varför: Pinnen ser ut att peka fel och den halva raden ser ut som ett fel.
Förslag: Ta bort pinnen eller flytta den till verkligt läge (x för 1325 på tidslinjen), och klipp listan vid hel rad. Allvar 2, kostnad liten.

### Konsekvens

**L-14. Panelerna har olika bredd, färg och rubrikstil** (dator; [dator-lager.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-lager.webp), [dator-samtidigt-tomt.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-samtidigt-tomt.webp))
Vad: Bredd 374/394/400/402/474 px, Samtidigt i ljus pergamentpanel med serifrubrik och cirkel-×, övriga mörka med mono-versalrubrik och löst ×, Sök och följ saknar synlig rubrik och ×:et ligger över fältets kant. Höjd 426–495 px.
Förslag: Hör till #4210 (gemensam panelmall). Inget nytt att tillägga utom att mallen bör ha en fast bredd och en fast plats för ×. Allvar 2, kostnad medel.

**L-15. Dubbla beteckningar för samma år** (dator, djupa tiden)
Vad: Åldern visas som "3001 f.Kr." stort och "3001 F.KR." i mono direkt under.
Förslag: Ta bort ena raden. Allvar 1, kostnad liten.

**L-16. Mobilmenyn täcker hela skärmen och blir en lång rullista** (mobil; [mobil-meny.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-mobil-meny.webp))
Vad: Meny är en 574 px hög lista med 20 val, man ser knappt hälften. Samtidigt och Meny skiljer sig i vikt men Turer ligger tre rullningar ned. Menyn täcker året och taglinen.
Förslag: Tvånivåmeny enligt trädet nedan (Turer och Samtidigt direkt synliga). Hör till #4261, #4262. Allvar 2, kostnad medel.

### Tidslinje och tidsknappar

Testat: -100, -10, -1, +1, +10, +100 flyttar året rätt (1325 → 1335 → 1235 → 1236 → 1235 → 1335 → 1325), play spelar (1325 → 1351 på 2,5 s vid 25 år/s), hastighetsknappen byter (25 → 100 år/s), "← Före 3000 f.Kr." växlar till jordens läge med nya knappar (-10 000 ... +10 000) och höger dörr "3000 f.Kr.–i dag →", klick på spåret hoppar, år-rutan öppnas. **Allt fungerar.** Det som kan förbättras:

**L-17. Visste du?-romberna på tidslinjen är 13x13 px och trängs** (mobil, dator; [mobil-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-mobil-start.webp))
Vad: Över 80 romber (knappar) som är 13 px stora; på 400 px smälter de samman till block (1300-talet, 1850-1990). Minimistorleken för tryckmål är 24 px (WCAG 2.2) och 44 px för mobil.
Förslag: Gör tryckytan större utan att ändra utseendet (padding/pseudo-element) och slå ihop närliggande romber till en klunga. Allvar 2, kostnad medel.

**L-18. Dörrknapparna: samma form, olika betydelse** (dator; [dator-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-start.webp))
Vad: I människans läge är "3000 f.Kr.–i dag" fylld mässing (ser ut som huvudknapp men visar bara att man är där) och "← Före 3000 f.Kr." är en kontur (en dörr). I jordens läge är det omvänt: aktivt "Före 3000 f.Kr." är fyllt, dörren är kontur med pil.
Förslag: Behandla läget som en flik (understruken) och dörrarna som pilknappar, i linje med #4210 (tre knapptyper). Allvar 1, kostnad liten.

**L-19. Hastighetsknappen visar bara nuläget** (dator, mobil)
Vad: "25 år/s" som knapp utan antydan att den byter värde (aria-label säger "Tryck för att byta").
Förslag: Lägg en liten cykelikon eller tooltip. Allvar 1, kostnad liten.

**L-20. Hjälptexten i djupa tiden ligger mot nederkanten** (dator; [dator-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-start.webp))
Vad: "Dra, eller tryck på året för att hoppa" och "På en tidslinje på en meter är det här de första cirka 97 cm." ligger vid y=790–792 av 800 utan marginal.
Förslag: Lägg `padding-bottom` (och `env(safe-area-inset-bottom)` på telefon). Allvar 1, kostnad liten.

### Tomma och laddande tillstånd

**L-21. Tomma tillstånd är bra, laddning är minimal** (mobil, dator)
Vad: Samtidigt-panelen utan Händelser har en tydlig förklaring och en "Slå på Händelser"-knapp. Vid laddning visas "Laddar globen..." mitt på en tom skärm, men tidsknapparna syns och ser användbara ut, och Samtidigt-knappen saknas tills sidan är klar. Ingen framstegsindikator.
Förslag: Dölj eller dimma tidsraden tills globen är klar, och lägg en liten spinner. Allvar 1, kostnad liten.

### Liggande telefon (fångat i #4204, bara kompletterat)

**L-22. Liggande telefon: globen är nästan helt täckt** ([lig-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-lig-start.webp), [lig-samtidigt.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-lig-samtidigt.webp))
Vad: Menyraderna tar halva höjden, "Visste du?"-pillen ligger mitt i globen, och Samtidigt-panelen täcker högra halvan och den överlappar sidhuvudets knappar. Toasten ("Thulefolket ...") ligger under SV-knappen.
Förslag: Genomför #4204. Jämför-bortfallet (L-07) är det enda nya.

## 3. Föreslaget menyträd (högst två nivåer, med hänsyn till #4261)

Uppe (alltid synligt, samma på alla skärmar): **Samtidigt**, **Turer**, **Meny**. Språk (SV) bredvid. Allt annat ligger i Meny, en nivå ner, med högst sex grupper.

```
[Samtidigt]  [Turer]  [Meny v]        [SV]
                         |
                         +-- Karta
                         |     Glob
                         |     Platt karta
                         |     Gammal karta        (nytt namn, tidigare "Upptäcktsresor")
                         |     Jämför två tider    (tillgängligt även i låga fönster)
                         +-- Visa
                         |     Visa på kartan      (tidigare "Lager", med markörer av/på här)
                         |     Teman
                         |     Sök                 (tidigare "Sök och följ")
                         +-- Hjälp
                         |     Kom igång           (slås ihop med Hjälp: en ingång, två flikar)
                         |     För lärare
                         +-- Om
                         |     Om projektet
                         |     Källor
                         |     Inställningar
                         +-- Dela
                         |     Dela
                         |     Lämna förslag
                         |     Bjud på en kaffe
                         +-- Börja om             (längst ned, avskild, bekräftelse)
```
Vad som ska bort, slås ihop eller döpas om:
- **Bort:** knappen Händelser i sidhuvudet (flyttas in i "Visa på kartan"); gruppetiketterna VY, STIL och UTFORSKA; Bjud på en kaffe ur sidhuvudet; "Dagens citat" som menyval (visas som innehåll); Teman-sektionen i Sök-panelen.
- **Slås ihop:** VY och STIL till "Karta"; Hjälp och Kom igång till ett val "Hjälp" med flikarna Kom igång och Frågor; Källor, Om projektet och Inställningar till "Om"; Dela och Lämna förslag stannar tillsammans med Bjud på en kaffe.
- **Döpas om:** Upptäcktsresor (stil) till "Gammal karta"; Lager till "Visa på kartan"; Sök och följ till "Sök"; Läs mer försvinner som gruppnamn.
- **Tvåbladsregeln:** Samtidigt och Turer är de enda panelöppnarna uppe, så globen får hela mitten. På mobil är dessa två plus Meny allt som syns, och Meny är en lista med sex rubriker som fälls ut (nivå två), inte en 20 val lång rullista.

## Topp 5

1. **L-08 + #4261: tömma övre högra hörnet.** 11 val i tre rader plus kaffeknapp. Behåll Samtidigt, Turer, Meny; flytta kaffeknappen in i Meny. (allvar 2, liten)
2. **L-01: Händelser-knappen och "av"-pillen.** Ser ut som att Samtidigt är av och ger en tom panel. Tänd alltid markörerna med Samtidigt och flytta av/på in i "Visa på kartan". (allvar 2, medel)
3. **L-02/L-04/L-03: namn som krockar.** Upptäcktsresor (kartstil, kategori, tur), Lager/"Förval", Sök och följ som dubblerar Teman och Turer. Döp om och slå ihop enligt trädet. (allvar 2, liten till medel)
4. **L-07: Jämför är oåtkomlig i låga fönster** (hela liggande telefon och bärbara med fönsterhöjd under 600 px): finns varken i raden eller i Mer. Lägg den i menyn. (allvar 2, liten)
5. **L-12 + L-13 + L-17: globen får för lite yta.** Visste du?-kortet ligger öppet samtidigt med panelen och har en felpekande år-pin; tidslinjens romber är 13 px och smälter samman på mobil. Stäng kortet när en panel öppnas, ta bort/flytta pinnen, förstora tryckytan. (allvar 2, liten till medel)

Fynd totalt: 22 (L-01 till L-22).

## Skärmbilder

![layout-menyer dator-arhopp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-arhopp.webp)

![layout-menyer dator-kortpin.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-kortpin.webp)

![layout-menyer dator-lager.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-lager.webp)

![layout-menyer dator-mer.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-mer.webp)

![layout-menyer dator-samtidigt-tomt.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-samtidigt-tomt.webp)

![layout-menyer dator-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-start.webp)

![layout-menyer dator-stil-upptacktsresor.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-dator-stil-upptacktsresor.webp)

![layout-menyer ipad-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-ipad-start.webp)

![layout-menyer lig-samtidigt.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-lig-samtidigt.webp)

![layout-menyer lig-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-lig-start.webp)

![layout-menyer mobil-meny.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-mobil-meny.webp)

![layout-menyer mobil-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/layout-menyer-mobil-start.webp)
