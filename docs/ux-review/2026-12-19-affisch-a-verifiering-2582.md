# Affisch A, steg 3: verifiering (#2582)

**Datum:** 2026-12-19. Del av #2555 och #2582, steg 3 enligt issuet. Gäller prototypen `affisch-a.html` ([steg 2](../beslut/2026-12-09-affisch-a-steg-2-2582.md)). Provet är `tests/affisch-a.webblasare.mjs` (körs för hand mot `dist/`, se filens huvud).

## Vad som är kontrollerat (automatiskt, Chromium)

| Punkt i steg 3 | Resultat |
|---|---|
| **Utskrift A4 och A3** | Chromiums riktiga PDF (`preferCSSPageSize`) blir **en enda sida** på alla fem språk, för ett rikt år (1000), ett tunt år (2026) och ett tomt år (5000), både A4 och A3: 30 PDF:er. |
| **0, 1 och 6 händelser** | Tomt år (0), styrt underlag med ett kort (1) och år 1000 (6): allt ryms, ingen utfyllnad, förklaringen om urvalet visas. |
| **Långa översättningar (fr, de)** | Ryms på ett A4 utan att korten går över urvalsraden. Franska med längst texter visuellt granskad: rubrikerna bryts på två rader utan att kollidera. |
| **Gråskala** | All text på bladet har minst 4,5:1 i luminans mot sin bakgrund i utskriftsläget, så läsbarheten beror inte på färg. Händelserna skiljs med siffror i svarta cirklar, inte med färg. |
| **Fulla källor utan nät** | Sidan gör inga anrop utanför sig själv utom typsnitten (som då faller tillbaka). Varje källa står i listan med hel adress som text (texten är samma som länken), och varje `[n]` i korten pekar på en rad i listan. |
| **400 px** | Ingen horisontell scroll (fr, det längsta språket). |
| **Tangentbord** | Alla kontroller (år, språk, papper, Skriv ut) och källhänvisningarna nås med Tab, har tillgängligt namn och synlig fokusram. **Rättat:** källhänvisningarna i korten och adresserna i källistan hade bara webbläsarens tunna standardram; de har nu samma 3 px-ram som verktygsraden (`css/affisch-a.css`). |
| **Skärmläsarens struktur** | En `h1`, rubriknivåer utan hopp, ett `main`-landmärke, kartan som `role="img"` med beskrivande text, inga kontroller eller länkar utan namn (sv och fr). Text på reservspråk märks med `lang` (steg 2). |

## Vad som inte är gjort här (kräver en människa eller utrustning)

- **Provutskrift på riktigt papper** (skrivare, A3) och gråskala på en riktig skrivare. PDF:erna är kontrollerade, men inte papperet.
- **Provlyssning med en riktig skärmläsare** (NVDA, VoiceOver, TalkBack). Strukturen ovan är kontrollerad, inte upplevelsen.
- **Webbtypsnitten** (IM Fell English, Instrument Sans) hämtas från Google Fonts och var spärrade i molnet: rubriker och brödtext i provet är reservtypsnitt, så radbrytningarna kan skilja något på din dator.
- Frågorna till DasKrokodil i steg 2-beslutet är obesvarade: ska vyn ersätta knappen Affisch, och ska fler år få handplockade blad? Ingen länk från appen och ingen ändring av nuvarande affisch görs före svar.
- Granskning av urvalet och fakta (`historiker`) och av gränssnittet (`ux-tillganglighet`) görs i batchen före release.

## Uppföljning 2026-12-20: text i utskrift minst 8 pt
`ux-tillganglighet` mätte utskriftstexten i Affisch A till 6,8–7,6 pt (kartbildtext, "inget orsakssamband", källor, kicker, metarad, fot). DasKrokodil sa ja till 8 pt (#2582). All utskriftstext under 8 pt är nu 8 pt i `css/affisch-a.css`; A3 skalas med samma faktor och blir därmed större. Allt ryms fortfarande på en sida (riktig PDF, A4 och A3, fem språk, tre år) och ett nytt prov i `tests/affisch-a.webblasare.mjs` kräver minst 8 pt på alla fem språk. Skärmens 11 px och verktygsfältens 36 px är oförändrade (inte beställt).

## Uppföljning 2026-12-23: verktygsfältet på skärm är minst 44 px
DasKrokodil sa ja till rekommendationerna 2026-12-23. Fälten, knappen Skriv ut och länken tillbaka är nu minst 44 px höga (36 px förut), och ett nytt prov i `tests/affisch-a.webblasare.mjs` kräver det på alla fem språk i 400 px bredd. Utskriften är oförändrad. De två öppna frågorna till DasKrokodil har ingen rekommendation och står kvar.
