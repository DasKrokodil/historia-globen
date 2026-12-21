# Rutor, menyer, texter och ikoner: tio beslut (#4334)

**Datum:** 2026-12-21

DasKrokodil 2026-12-21, ordagrant:

> "Jag har läst rapport i 4334 och jag håller med om rekommendationerna. Skapa issues"

**Underlag:** [docs/ux-review/2026-12-21-rutor-menyer-ikoner.md](../ux-review/2026-12-21-rutor-menyer-ikoner.md) (pull request #4334), avsnitten "Rekommendation", "Beslut DasKrokodil behöver ta", "Buggar" och "Förslag till issues". Granskarna är agenter, och fynden är hypoteser tills riktiga användare bekräftar dem.

## Beslut

Alla fem rekommendationerna gäller: buggarna först, det som hör till pågående issues läggs där, regeln för rutor bestäms före #4261, delningsbild, manifest och logga görs som ett paket, och namnbyten som går emot förra veckans beslut prövas i ett användartest innan de byggs.

### De tio frågorna

1. **Rutor öppna samtidigt: ja.** Högst 2 rutor på dator (en läsruta till höger och Visste du? till vänster, eller en meny; under cirka 1400 px fälls Visste du? ihop när Samtidigt öppnas) och 1 på iPad, mobil och liggande telefon. Dialoger ligger överst och ensamma, Esc stänger den senast öppnade rutan, och fokus går in i rutan och tillbaka till knappen. Regeln gäller i stängregistret `js/surfaces.js` och utvidgar "en sak i taget" på mobil (#4203) till alla skärmar. → #4354
2. **Avslutsord: ja.** × heter alltid "Stäng", "Dölj" används bara för sådant som går att visa igen, och "Lämna förslag" blir "Skicka förslag". → #4355
3. **"Markörer" i stället för "Händelser": ja, efter ett användartest.** Bara namnet på växeln ändras, inte modellen. Det byggs inte förrän nästa användartest (#4103) har prövat det. Detsamma gäller Lager-panelens rubrik ("Lager" i stället för "Förval: vad vill du se på kartan?"). → #4356
4. **Menyträdet i två nivåer: ja.** Det byggs in i #4261: uppe syns Samtidigt, Turer, Meny och språk; Meny har Karta (med "Gammal karta" i stället för stilen "Upptäcktsresor" och Jämför), Visa (med Sök i stället för "Sök och följ"), Hjälp, Om (med "Om dina uppgifter"), Dela och sist Börja om. "Gammal karta" tas med i användartestet så att det kan backas. → kommentar i #4261
5. **Låga ark på mobil: ja.** Lager och Teman blir högst cirka 45 % av höjden, så att globen syns medan man väljer. Tillägg till #4261. → kommentar i #4261
6. **Logga: ja.** Vindrosen i `favicon.svg`, som är projektets egen, blir märke i sidhuvudet, i Om projektet och på affischen. Inget nytt ritas, inga loggor från andra tjänster (Ko-fi, GitHub, Wikimedia, Wikidata; I-10) och inga nya beroenden. En egen logga kan göras senare av en människa. → #4357
7. **Delningsbild: ja.** En bild på 1200×630 tas ur appen med globen och ett årtal och läggs som `og:image`, och `twitter:card` blir stor bild. DasKrokodil godkänner motivet i pull requesten. → #4358
8. **Manifest och theme-color: ja.** `manifest.webmanifest`, `theme-color` och ikoner i 192, 512 och maskbar storlek, gjorda ur vindrosen. Ingen service worker. → #4359
9. **Kortare förklaringar: ja.** Högst en rad per panel och resten bakom "Vad är det här?", och en lättläst version överst i "Om dina uppgifter". → #4360, #4361
10. **Kategorisymboler: ja för teckenförklaringen, och nya symboler först efter en provbild.** Hjälp får en teckenförklaring för alla 14 kategorier. De 5 kategorier som saknar symbol och ekonomi (som delar skeppet med upptäcktsresor) får förslag som visas för DasKrokodil vid 11 px innan de byggs in, eftersom de ändrar kategoriernas utseende. → #4362

### Det här ändrar tidigare beslut

- **#4208, "Lämna …" ([2026-12-20-samma-utgang-4208.md](2026-12-20-samma-utgang-4208.md)):** ordformen "Lämna …" och "Lämna Följ" gäller oförändrat. Fråga 2 kompletterar den: × heter "Stäng", "Dölj" bara för det som går att visa igen, och "Lämna förslag" blir "Skicka förslag", så att "Lämna" bara betyder att ett läge tar slut. Granskarens förslag "Sluta följa Mali" (T-02) går emot #4208 och tas inte upp.
- **#4202, växeln "Händelser" ([2026-12-20-samtidigt-vaxel-4202.md](2026-12-20-samtidigt-vaxel-4202.md)):** fråga 3 kan byta namnet till "Markörer", men först efter användartestet. Tills dess gäller "Händelser". Modellen med två knappar ändras inte, och granskarens idé att ta bort knappen (L-01) tas inte upp.
- **#3617, "Förval" ([2026-12-14-ordval-3617.md](2026-12-14-ordval-3617.md)):** Lager-panelens rubrik kan bli "Lager" efter användartestet. Ordet "Förval" för själva förvalen står kvar.
- **#4203, en sak i taget på mobil:** fråga 1 utvidgar regeln till iPad, liggande telefon och dator (högst 2 där).

### Issues och kommentarer

Buggarna skapades före beslutet: #4336–#4348 (förslag 1–13).

| Förslag | Vad | Var |
|---|---|---|
| 14 | Regel för rutor öppna samtidigt (S-06, L-12) | #4354 |
| 15 | Avslutsord: Stäng, Dölj, Skicka förslag (T-01, T-10, T-11) | #4355 |
| 16 | "Markörer" och Lager-rubriken, prövas i användartestet (T-03, T-04, T-08, L-04) | #4356 (utan `redo` tills testet är gjort) |
| 17 | Menyträdet, låga ark på mobil, Jämför i menyn (L-02–L-06, L-09, L-10, L-16, S-04) | kommentar i #4261 |
| 18 | T-12 (Inställningar och Förslag), T-27, I-07, L-18; L-14 är gjort | kommentar i PR #4353 (#4210) |
| 19 | Ikonlistan, I-05, I-06, I-13, L-11, T-29 | kommentar i #4262 |
| 20 | S-11, L-22 | kommentar i #4204 |
| 21 | Märke med vindrosen (I-01, I-12) | #4357 |
| 22 | Delningsbild (I-02) | #4358 |
| 23 | Manifest, theme-color och ikoner (I-03, I-04) | #4359 |
| 24 | Kortare förklaringar (T-13, T-14, T-21, T-22, samt T-05, T-06, T-07) | #4360 |
| 25 | Lättläst "Om dina uppgifter" (T-24, T-23, T-09) | #4361 |
| 26 | Teckenförklaring och kategorisymboler (I-08, I-09) | #4362 |
| 27 | Platskortets "Nästa" och chipsen i fokusläget (T-16, T-15) | #4363 |
| 28 | Duken: parord och tangenttips (T-30) | #4364 |
| 29 | Kontroll: bekräftelse efter Dela (T-34) | #4365 |

#4357, #4358 och #4359 kan tas i samma pull request (rekommendation 4).

## Varför
Buggarna är små och märks direkt. Det som hör till pågående arbete (#4210, #4261, #4262, #4204) läggs där i stället för i nya issues, så att samma filer inte ändras från flera håll. Regeln för rutor bestäms före menyn, så att menyn och panelerna följer samma regel. Namnbyten som går emot beslut från förra veckan prövas på riktiga användare innan de byggs.

## Berör
#4334, #4336–#4348, #4354–#4365, #4261, #4210 (PR #4353), #4262, #4204, #4103, [2026-12-20-samma-utgang-4208.md](2026-12-20-samma-utgang-4208.md), [2026-12-20-samtidigt-vaxel-4202.md](2026-12-20-samtidigt-vaxel-4202.md), [2026-12-14-ordval-3617.md](2026-12-14-ordval-3617.md).
