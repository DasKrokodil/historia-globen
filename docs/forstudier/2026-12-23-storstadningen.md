# Storstädningen: kritisk genomgång av hela sidan (förslag till plan)

**Datum:** 2026-12-23. **Status:** godkänd av DasKrokodil ([beslut](../beslut/2026-12-23-storstadningen.md)), inte startad. Inget är byggt.
Tar över och breddar #4103 (UX-studie 2) och #4456 (göra sidan mindre tråkig).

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

## Faser

| Fas | Vad | Resultat |
|---|---|---|
| 0. Kartläggning | Varje knapp, funktion, lager och läge, och vägen dit. Mått: synliga kontroller vid start, antal tryck för 8 vanliga uppgifter, andel fri glob. | Före-siffror och funktionslista |
| 1. Tortyrtest | Skript provar lager × lägen × språk × skärm i par, plus slumpklickning med fasta krav. Bygger på `tools/anvandartest/`. | En fellista |
| 2. Kritiken | Oberoende kritiker går igenom helheten. | Vad som stör, med bevis |
| 3. Vilda idéer | Sju formgivare med var sitt tvång, blinda för varandra. Klickbara prototyper på `prototyp/…`. | Sju koncept |
| 4. Domstolen | Koncepten attackeras och vägs ihop. | Högst 3 hela koncept, vart och ett med slaktlista. **DasKrokodil väljer genom att prova.** |
| 5. Bygg och pröva om | Byggs i etapper. Fas 0 och 1 körs om. | Före/efter-siffror, release |

Fel från fas 1 rättas inte direkt, utom krascher, faktafel och sådant som stänger ute en besökare. Mycket kan försvinna i fas 4.

## Agenterna

### Test (fas 0 och 1)

| Agent | Uppdrag |
|---|---|
| Kartläggaren | Funktionslistan och måtten |
| Kombinatören | Parvisa kombinationer av lager, lägen, språk och skärmar |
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

### Vilda idéer (fas 3), ett tvång var

1. **En sak i taget:** inga lager.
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

## Begränsningar

- Agenter är inte människor. Glädje och skönhet bedömer de dåligt. Låt 3 personer i din omgivning prova de två bästa prototyperna.
- Testet körs i emulerad webbläsare. Prova själv 10 minuter på en riktig iPhone och iPad.

## Beslutat 2026-12-23

1. Planen gäller, som ett engångsundantag från beslutet 2026-11-23 om färre granskningar.
2. Regel 1 och 2 gäller: bara källor, licenser, personuppgifter, ingen push till `main` och grundläggande tillgänglighet är heliga.

Vid start: be uttryckligen om ett "workflow", så att alla faser får köras med många agenter. Testare och personor körs på en
billigare modellnivå, idéer och vägning på den starkaste.
