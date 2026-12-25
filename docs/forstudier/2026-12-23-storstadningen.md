# Storstädningen: kritisk genomgång av hela sidan (förslag till plan)

**Datum:** 2026-12-23. **Status:** godkänd av DasKrokodil ([beslut](../beslut/2026-12-23-storstadningen.md)), inte startad. Inget är byggt.
Tar över och breddar #4103 (UX-studie 2) och #4456 (göra sidan mindre tråkig).

## Huvudfrågan: ett tema i taget (tillägg 2026-12-25)

**Ska besökaren välja ett tema (krig, religion, kultur, språkhistoria …) i stället för att tända många lager samtidigt, och hur
hänger helheten då ihop?** Allt annat i planen är underordnat den frågan.

I dag finns fyra sätt att välja vad man ser: 22 lager, 8 förval, 22 teman och 36 turer. Hypotesen att pröva är att de blir
**ett** val: ett tema är en egen vy med sin egen form (språkhistoria visar till exempel ord och släktskap, inte ännu ett lager),
och fri blandning av lager försvinner.

Varje koncept ska visa:

- hur man väljer tema, byter och hittar hem, och hur menyerna delas upp,
- **bilden först:** ett kort visar högst två meningar, resten bakom "mer",
- källorna bakom en diskret knapp, fortfarande ett tryck bort,
- hur något kan berättas i steg, med animation,
- vad medaljerna (provläget `?prova=medaljer`) kan bära.

## Saknas-listan (tillägg 2026-12-25)

Medan allt gås igenom samlas det som **saknas** i en lista i `docs/`: en stor världshändelse, en viktig person, ett kort, en
animation, en 3D-figur, en bild eller en medalj. Per rad: vad, vilket tema, vilken form, varför det är viktigt (enligt
måttstocken) och en källa att öppna. En kandidat ur minnet är bara en kandidat och förs inte in i `data/` förrän källan är
öppnad. Agenten **Luckletaren** letar luckor per tema och **Gestaltaren** föreslår formen. Listan blir egna issues efter valet.

## Glömda ämnen, nya teman och strykningar (tillägg 2026-12-25)

Genomgången ska också leta ur ett historiskt perspektiv efter det som **inte har tänkts på**: mytologiska varelser och väsen,
andra myter och berättelser, och andra ämnen som kan bli teman. Lika viktigt är vad som ska **slås ihop eller strykas**.

- Väsen och folktro blir ett eget tema (beslutat, #4981). Genomgången prövar hur det hänger ihop med Myter och gudaberättelser.
- Uppslag att pröva, inte beslut: sjöfarare och pirater, djuren och människan, döden och begravningar, olösta gåtor och
  försvunna platser, pengar och handel.
- Per förslag: vad det är, exempel med källa att öppna, om det räcker till ett tema, vad det slås ihop med eller ersätter, och en
  rekommendation (lägg till, slå ihop eller stryk).
- Väsen och myter visas som berättelser folk har berättat, aldrig som fakta. Levande tro behandlas inte som folktro.
- En ny kategori kräver DasKrokodils ja.

**Temaspanaren** håller i arbetet med `historiker`, `forhistoriker` och `antropolog`.

## Ett enhetligt formspråk, och skisser före ändring (tillägg 2026-12-25)

Allt grafiskt granskas på djupet för att se var det **spretar**: figurer och illustrationer i olika stilar, ikoner, medaljer,
typsnitt, textstorlekar, färger, former, knappar, paneler och kartans utseende, jämfört mellan alla vyer.

1. **Inventering.** Alla figurer, ikoner och komponenter läggs sida vid sida i en bildvägg. Antalet typsnitt, textstorlekar, färger,
   hörnradier och knapptyper mäts i den körande sidan.
2. **Kritik.** Var det spretar, rangordnat, med bilder.
3. **Förslag.** Två till tre helhetsriktningar för ett enhetligt formspråk. Även mörka temat, typsnitten, färgerna och
   figurstilen får bytas helt.
4. **Skisser.** Varje riktning visas som före och efter av riktiga vyer, på mobil och dator. **Inget utseende ändras på sidan
   förrän DasKrokodil har sett skisserna och valt.** Det gäller också nya menyer och teman.

Agenterna kan inte generera bilder. Skisserna görs i kod (HTML och SVG). Kräver en riktning nya illustrationer skriver agenterna
några provpromptar, och DasKrokodil genererar proverna innan riktningen väljs.

## Sju tillägg (2026-12-25, kväll)

Beslutade av DasKrokodil ("Lägg till alla sju", på tillsynens förslag). Beslut: [2026-12-25-storstadningen-sju-tillagg.md](../beslut/2026-12-25-storstadningen-sju-tillagg.md).

1. **Provlägen.** Varje provläge (`?prova=relief`, `vasen`, `missforstand`, `figurer`, `animationer`, `medaljer`, `latin` och
   eventuella fler) blir en rad i täckningslistan med ett förslag: bli standard, parkeras eller tas bort. DasKrokodil väljer.
2. **Prestanda och datamängd.** Mät laddtid vid första besöket, antal filer och bytes i `dist/`, storleken på datafilerna och
   minnet, per skärm. Rörelsegranskaren har tidigare uppmätt cirka 6 bilder per sekund i en animation på mobil (N88, Cannae).
   Agenterna kan inte mäta riktiga telefoner, så den lämnar också en kort checklista för DasKrokodils egen telefon.
3. **Faktarevision av det som lagts till de senaste dagarna.** `historiker` med `forhistoriker`, `geograf` och `antropolog`
   går igenom allt nytt innehåll i batch, med öppnade källor: bland annat #4979, #5013, Simorg, leprechaunen och de minnesutkast
   som ligger kvar i `data/utkast/minne/`. Resultatet är en daterad rapport i `docs/granskningar/`.
4. **Licensgranskning av alla bilder.** Varje bild ska ha licens, upphovsperson och källa i `images/licenses.json` och
   `THIRD-PARTY-NOTICES.md`. Bilderna till väsenprovet (`images/vasen/`) finns inte där än.
5. **Testernas täckning.** Genomgången föreslår att enhetsproven ingår i den obligatoriska kontrollen, eftersom ett rött
   typografiprov (franskan, #1715) kom till `main` den 2026-12-25 trots grön kontroll. En ändring av arbetsflödet kräver
   DasKrokodils ok och görs inte av agenterna.
6. **Alla öppna `beslut-krävs`-issues sorteras** när genomgången är klar: avgjorda, parkerade eller stängda, med DasKrokodils val
   sammanställda i en lista.
7. **Leksaksutseendet är ett eget kriterium** för Formspråksgranskaren. DasKrokodil har flera gånger sagt att figurer och
   animationer ser ut som leksaker eller dockor. Det prövas för människor, djur, väsen, krigare och slag, med bild före och efter.

## Varför den fortfarande känns rörig

Mätt 2026-12-23 (Chromium, första besöket):

- Dator 1366 × 768: 123 klickbara saker vid start, varav ungefär 97 är Visste du?-romber på tidslinjen.
- Mobil 400 × 800: 32, med knapparna överst på två rader.
- Med Händelser på blir globen full av sifferringar (2, 18, 22 …).

Troliga orsaker (bedömning, inte mätt): varje granskning har lagt till något och nästan inget har tagits bort, förslagen har godkänts
ett i taget, och de stora greppen 2026-12-20 blev nya lägen bredvid de gamla. Därför är huvudregeln den här gången **att ta bort**.

**Om lagren:** hypotesen är att globen ska visa en sak i taget (en fråga, till exempel "Vem styrde?" eller "Vart reste de?") och
att "lager" försvinner som begrepp. Den ska prövas mot andra idéer, inte antas.

## När den startar

1. Öppna pull requests (38 st 2026-12-23) är ihopslagna eller stängda.
2. `main` är grön: inga öppna CI-fel (i dag bland annat #4418, #4385, #4369, #4227).
3. Beslutade utseendeissues (till exempel #4224, #4225, #4135) är byggda eller parkerade.
4. Sedan stopp för nya funktioner och nytt utseende tills valet är gjort. Innehåll och översättningar får fortsätta.

Version 8, Rymden och "Senare"-milstolparna behöver inte vara klara.

## Täckningslistan: så vet vi att allt är genomgånget (tillägg 2026-12-25)

Fas 0 gör en lista där **varje** funktion, knapp, meny, undermeny, lager, läge, dialog, animation och tom eller trasig vy är en
rad. Kolumnerna är testad, grafik, interaktion, rörelse, språk och urval. Varje ruta ska ha ett bevis (bild, film eller mätning)
eller "inte provat" med skäl. Genomgången är inte klar förrän alla rutor är ifyllda. En egen agent, **Revisorn**, stickprovar
bevisen och skickar tillbaka tomma eller tunna rutor. Nya funktioner som tillkommit läggs till som rader när fas 0 körs.

## Faser

| Fas | Vad | Resultat |
|---|---|---|
| 0. Kartläggning | Varje knapp, funktion, lager och läge, och vägen dit. Mått: synliga kontroller vid start, antal tryck för 8 vanliga uppgifter, andel fri glob. | Före-siffror och funktionslista |
| 1. Tortyrtest | Skript provar lager × lägen × språk × skärm i par, plus slumpklickning med fasta krav. Bygger på `tools/anvandartest/`. | En fellista |
| 2. Kritiken | Oberoende kritiker går igenom helheten, urvalet, grafiken, interaktionen, rörelsen och språket. | Vad som stör, med bevis, och ett utslag per ämne |
| 3. Vilda idéer | Sju formgivare med var sitt tvång, blinda för varandra. Klickbara prototyper på `prototyp/…`. | Sju koncept |
| 4. Domstolen | Koncepten attackeras och vägs ihop. | Högst 3 hela koncept, vart och ett med slaktlista. **DasKrokodil väljer genom att prova.** |
| 5. Bygg och pröva om | Byggs i etapper. Fas 0 och 1 körs om. | Före/efter-siffror, release |

Fel från fas 1 rättas inte direkt, utom krascher, faktafel och sådant som stänger ute en besökare. Mycket kan försvinna i fas 4.

### Vad som provas i fas 1 (ändrat 2026-12-25)

Alla blandningar av lager provas **inte**, eftersom målet är teman. Fas 1 provar varje lager för sig, varje förval, tema och tur,
allt på samtidigt (värsta fallet), varje meny och undermeny i varje läge, och teman × språk × skärm. När ett koncept är valt
provas dess teman grundligt.

## Agenterna

### Test (fas 0 och 1)

| Agent | Uppdrag |
|---|---|
| Kartläggaren | Funktionslistan och måtten |
| Kombinatören | Varje lager, förval, tema, tur och meny, i alla lägen, språk och skärmar |
| Kaosapan | Slumpklick, snabba tryck, vridning, bakåtknappen, omladdning mitt i ett läge |
| Tumtestaren | Riktiga pekhändelser på 400 px, liggande telefon och surfplatta |
| Återvändaren | Delade länkar, sparade val, långsamt nät, avbruten laddning |

Fasta krav i fas 1: inga konsolfel; allt öppet går att stänga; en delad länk ger samma vy; inget ligger över en knapp; när man
lämnar ett läge kommer man tillbaka dit man var.

### Kritik (fas 2)

| Agent | Uppdrag |
|---|---|
| Slaktaren | Måste ta bort hälften av allt och försvara det |
| Nykomlingar (`anvandare`) | 11-åring, tonåring, förälder på mobil, pensionär, lärare, skeptiker |
| Informationsarkitekten | Menyer, namn, hierarki: hittar man det man söker? |
| Redaktören | Varje synligt ord; halvera textmängden |
| Benchmarkaren | Kartor, tidslinjer, spel och museer på nätet (kräver att vissa domäner öppnas) |
| `larare`, `ux-tillganglighet` | Klassrum respektive mobil, tangentbord och läsbarhet |

### Urvalet: hur mycket ska finnas? (fas 2, tillägg 2026-12-25)

Läget 2026-12-25: 4 346 händelser, 106 Visste du?-kort, 36 turer, 742 riken och områden. Krig är 659 händelser (15 %) men 164
av de 500 som är märkta som viktiga (33 %).

**Frågan per ämne:** ska allt visas som i dag (A), bara det viktigaste först med resten bakom "visa mer" (B), eller ska bara det
viktigaste finnas kvar (C)?

Ämnena är alla kategorier (krig, civilisationer, kultur, vetenskap och uppfinningar, ekonomi, religion, människan, natur, hälsa,
katastrofer, upptäckter, sport, rymden, klimat, barn) samt riken, lager, bildlager, turer, Visste du?-kort och textmängden.

| Agent | Uppdrag |
|---|---|
| Måttstocken | Föreslår före allt annat **hur** "viktigast" avgörs, med yttre mått och deras skevheter, till exempel läroplanen, antalet språkversioner på Wikipedia och balansen mellan världsdelar. Inte smak och inte minnet. |
| Nedskäraren | Argumenterar per ämne för en kort kärna (till exempel 10, 25 eller 50) och visar vad som faller bort |
| Försvararen | Argumenterar för det som hotas: vad förlorar besökaren, eleven och läraren? |
| `historiker`, `forhistoriker`, `antropolog`, `geograf` | Prövar kärnlistorna: saknas något självklart, blir det europeiskt eller manligt snedvridet? |

Resultatet är ett utslag per ämne (A, B eller C) med kärnlista, vad som försvinner, balans per världsdel och en bild av globen
före och efter. Krig prövas först. Ingen data ändras eller raderas under genomgången.

### Design, rörelse och språk (fas 2, tillägg 2026-12-25)

| Agent | Uppdrag |
|---|---|
| Grafikkritikern | Mycket hård: typografi, färger (även 15 kategorifärger), ikoner, symboler, luft, hierarki, bildstilar, kartans utseende och enhetlighet. Varje vy på mobil, dator och projektor, i en bildvägg. |
| Interaktionskritikern | Mycket hård: varje tryck, drag och gest, vad som öppnas och stängs, bakåt, fokus, återvändsgränder, och var samma sak görs på flera sätt. |
| Formspråksgranskaren | Jämför alla vyer mot varandra: figurstilar, ikoner, typsnitt, färger och former. Gör inventeringen, bildväggen och mätningen. |
| Formgivaren | Två till tre riktningar för ett enhetligt formspråk, som skisser före och efter |
| Rörelsegranskaren | Varje animation: kameraflygningar, årsbyten, markörer, paneler, ark, uppspelning, filmer och figurer. Filmar, mäter hack, trycker mitt i rörelsen, provar två rörelser samtidigt och Lugn rörelse. Säger vilka som ska bort. |
| Språkgranskaren och `sprak-en`, `-de`, `-es`, `-fr` | Varje synlig text: klarspråk, samma ord för samma sak, ålder, för lång text, text som inte får plats. |

Allt körs i molnmiljön; ingen egen dator kopplas in (2026-12-25). Den saknar grafikkort, så Rörelsegranskaren bedömer filmer och
mätningar men kan inte lova att rörelserna **flyter** på en riktig enhet. Den lämnar en kort checklista som kan gås igenom på telefon.

### Vilda idéer (fas 3), ett tvång var

Alla sju svarar på huvudfrågan om teman, var och en med sitt tvång.

1. **Temat som egen värld:** varje tema ser ut och fungerar på sitt eget sätt.
2. **Inga knappar:** bara globen och gester.
3. **Ingen glob i mitten:** vad om globen inte är huvudsaken?
4. **Allt är spel.**
5. **Berättaren:** serie, tidning eller film.
6. **Rummet:** hur fungerar det med en fysisk glob och ett vred?
7. **Utomstående:** en formgivare från brädspel, tv-väder eller tunnelbanekartor.

### Vägning (fas 4)

Djävulens advokat (attackerar varje koncept), `arkitekt` (vad kostar det), `historiker` (går källkravet att hålla) och
Syntesen (högst tre koncept).

## Regler för agenterna

### Alla

1. **Det enda heliga:** källpolicyn (varje uppgift som visas har en källa inom ett tryck, inget ur minnet, prototyper använder bara
   `data/`), inga personuppgifter, inga bilder eller data med oförenlig licens, aldrig push till `main`, prototyper slås aldrig ihop.
2. **Golvet:** fungerar på 400 px utan sidoscroll, går att använda med tangentbord, läsbar text.
3. **Allt annat får föreslås bort:** globen, mörka temat, typsnitten, tidslinjen, lagren, menyerna, turerna, lektionerna, quizen,
   spelen och arkitekturbesluten (med angiven kostnad). Att bygga det kräver DasKrokodils ja.
4. Skilj på **uppmätt**, **sett** och **gissat**. Säg vad som inte provades.
5. Högst tre agenter med webbläsare samtidigt, var och en med egen worktree och port.
6. Inga nya issues under fas 1–4. Allt samlas i en katalog; issues skapas efter valet.

### Testarna

7. Rätta inget, bara logga. Varje fel återskapas två gånger, med steg, skärm, adress och skärmbild. Dubbletter slås ihop.

### Kritikerna

8. Personaagenterna läser aldrig koden eller dokumenten.
9. Den som föreslår något nytt måste samtidigt ta bort två saker.

### Idéagenterna

10. Läs inte varandras förslag eller gamla granskningar före första utkastet.
11. Ett koncept var, förklarat i en mening, med en lista över vad som försvinner.
12. Högst 5 synliga kontroller vid start på mobil, och tre uppgifter ska gå att visa i prototypen.
13. Snällt räknas inte: varje förslag ska ha minst en sak som känns för vild.

### Syntesen

14. Inga listor med småbeslut att säga ja till. Högst tre hela koncept, med slaktlista, före/efter-siffror och prototyp.

### Design, rörelse, språk och urval

15. "Det ser bra ut" godtas inte. Säg vad som prövades, och rangordna de värsta felen.
16. Varje fynd har ett bevis (bild, film eller mätning) och en rad i täckningslistan.
17. Urvalet motiveras med måttstocken, aldrig med smak eller minnet. Siffror räknas ur datafilerna.
18. Varje förslag som ändrar utseende, menyer eller teman har skisser. Inget byggs in på sidan före DasKrokodils val.

## Begränsningar

- Agenter är inte människor. Glädje och skönhet bedömer de dåligt. Låt 3 personer i din omgivning prova de två bästa prototyperna.
- Testet körs i emulerad webbläsare. Prova själv 10 minuter på en riktig iPhone och iPad.

## Beslutat 2026-12-23

1. Planen gäller, som ett engångsundantag från beslutet 2026-11-23 om färre granskningar.
2. Regel 1 och 2 gäller: bara källor, licenser, personuppgifter, ingen push till `main` och grundläggande tillgänglighet är heliga.

Vid start: be uttryckligen om ett "workflow", så att alla faser får köras med många agenter. Testare och personor körs på en
billigare modellnivå, idéer och vägning på den starkaste.
