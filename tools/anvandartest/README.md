# Användartest med persona-agenter (#3394)

Verktyg för förstudien [docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md](../../docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md). Inga nya beroenden: Playwright finns redan (tests/webblasare.mjs). Allt körs i Chromium med enhetsprofiler, det är **inte** riktig Safari eller Firefox.

| Fil | Vad |
|---|---|
| `enheter.mjs` | Enhetsprofiler: iPhone (stående, liggande), iPhone 14 Pro i Safari (`iphone14pro` 393×660 stående och `iphone14pro-liggande` 852×340 liggande, båda med pekskärm, #3577), liten Android, iPad (stående, liggande, Pro 11), dator (1440, 1280, 1366), projektor 1920×1080, 200 % zoom |
| `ut.mjs` | Webbläsarstyrning som en persona-agent använder: `skarm`, `tryck`, `tryckpa`, `svep` (riktiga pekhändelser via CDP), `rulla`, `skriv`, `tangent`, `fokus`, `trad`, `bakat`, `ladda`, `vanta`, `slut`. Skriver `matning/pauser.json` (pausloggen: när pausrutan visades, hur länge, vad den sa) vid varje `vanta` och vid `slut` (#3577). Tryck på pekskärm får en slumpmässig förskjutning (±8 px) så att små träffytor straffar sig. Loggar varje handling (vad som träffades, möjligt dött klick, konsolfel) i `matning/` |
| `forbered.mjs` | Skapar en arbetsmapp för en persona (UPPDRAG.md = agentreglerna + personakortet + kommandon), kopierar verktygen dit och startar webbläsaren. Personan ser aldrig repots sökvägar |
| `kollisionskarta.mjs` | Lager A: öppnar ~20 lägen på valda enheter och mäter vad som täcks, träffytor under 44 px (24 px på dator), text under 12 px, paneler utanför skärmen, överlapp, andel av ytan där man når globen |
| `matt.mjs` | Mätfunktionen som körs i sidan |
| `stangmatning.mjs` | Stängmätningen (#3489 del 2): öppnar varje yta i stängregistret och några kort utanför det, på dator 1280 och mobil 400 px, och mäter stängsätt, Escape, tryck utanför, fokus, vad som ligger över vad, textmängd och knappar utan namn. Regressionsuppsättning efter varje release |
| `stangmatt.mjs` | Mätfunktionerna som körs i sidan för stängmätningen (rena läsfunktioner på `window.__sm`) |
| `stangtolkning.mjs` | Tolkningen av mätdata (problemkoder, namnstatus, markdownrapport). Rena funktioner, provade i `tests/stangmatning.test.mjs` |
| `foljmatt.mjs` | Följ plats (#3577): mätfunktionerna som körs i sidan: `matFolj` (lager över kartan, fri karta, över kanten och avkortat, var pausen ligger, Fortsätt, stegknappar, hjälptext) och `installeraPauslogg` (loggar pausrutan var 100:e ms) |
| `foljflode.mjs` | Följ plats (#3577): flödet med riktiga tryck: följ Småland eller Kazakstan i Sök och följ, Spela, vänta in pausen, håll-kvar-prov, Meny-prov, Fortsätt till nästa paus |
| `foljtolkning.mjs` | Följ plats (#3577): tolkningen (problemkoder, pausloggen till pauser, markdowntabell). Rena funktioner, provade i `tests/foljtolkning.test.mjs` |

## Så kör du en persona

```bash
bash scripts/build-site.sh && cp -r dist /tmp/site && rm -rf dist
node tools/anvandartest/forbered.mjs --persona docs/ux-review/personer/p1-maria.md --run /tmp/kor/p1 --site /tmp/site
# starta en agent med arbetsmappen /tmp/kor/p1 (se agentdefinitionen .claude/agents/anvandare.md), och läs loggen sedan:
cat /tmp/kor/p1/logg.md /tmp/kor/p1/matning/sammanfattning.json
```

## Kollisionskartan

```bash
node tools/anvandartest/kollisionskarta.mjs --site /tmp/site --ut /tmp/kollision --enheter iphone13,ipad,dator
```

## Stängmätningen (#3489 del 2)

Mäter **vad som är öppet och hur man stänger det**, ytan för ytan, utan agent i loopen. Det är en mätning, inget prov: exit-kod är 0 oavsett fynd. Skriptet kräver Playwright och körs inte i CI; tolkningen av mätdata provas i `node --test tests/stangmatning.test.mjs`.

```bash
bash scripts/build-site.sh && rm -rf /tmp/site && mv dist /tmp/site
node tools/anvandartest/stangmatning.mjs --site /tmp/site --ut /tmp/stang
# valfritt: --enheter dator1280,mobil400 (standard), --ytor help,layers (bara dessa), --utan-par (hoppa över staplingsprovet),
#           --ref "main <commit>" (skrivs i rapportens första rad så att man ser vad som mättes)
# utan nätverk till jsDelivr: --three <lokal kopia av three@0.160.0 build/three.module.js> (eller miljövariabeln THREE_LOCAL)
```

Det tar ungefär 10–25 minuter beroende på maskinens last (varje yta öppnas fyra gånger: mätning, Escape, kryss, tryck utanför). Resultat i `--ut`: `rapport.md` (tabellerna), `data.json` (alla mätvärden) och `bild/` (en skärmbild per yta). En baslinje checkas in som `docs/ux-review/<datum>-stangmatning-<namn>.md` och nästa körning jämförs med den.

**Vilka ytor.** Listan läses ur stängregistret (`surfaces.list()` i sidan, `js/surfaces.js`), så en ny yta som anmäler sig dyker upp i rapporten av sig själv. Har den inget recept i `RECEPT` i `stangmatning.mjs` står den som "ytor i registret utan recept" och mäts inte: lägg då till hur den öppnas (samma regel som kontrollen "stängregler" i `tests/webblasare.mjs`). Utanför registret mäts Visste du?-kortet, händelsekortet, turkortet och Följ-bandet (`UTANFOR`). Knapparna i `index.html` täcks av namnlistan, som läser alla synliga knappar i startläget och i varje öppnad yta.

**Hur registret nås utan att appens kod ändras.** Skriptet serverar en kopia av `js/main.js` med en rad tillagd som lägger `app` på `window.__stangmatning` (och, för popovers, `empireAreaPop`, `relLegend`, `routePop`, `showLine`). Filen på disken rörs inte. Om raderna i `main.js` flyttas (`APP_RAD` och `MARKOR` i skriptet) skriver skriptet en tydlig varning i rapporten i stället för att gissa.

**Vad som mäts per yta och enhet** (kolumnerna i `rapport.md`; problemkoderna står överst i rapporten):

| Mått | Hur |
|---|---|
| Öppna samtidigt | antal ytor i registret plus synliga kort och band utanför det, efter att ytan öppnats. Dialoger öppnas med Samtidigt-panelen öppen: en dialog ska stänga den |
| Stängsätt | ett synligt kryss (×), annars en knapp med Stäng, Klar, Avsluta eller Dölj, och för rullgardinerna knappen som öppnade dem. Mäts: storlek (minst 44 px på pekskärm, 24 px med mus), om den ligger inne i skärmen och om något annat ligger överst i dess mitt (`elementFromPoint`) |
| Escape och kryss | Escape stänger ytan; ett klick på stängsättet stänger ytan; fokus tillbaka på knappen som öppnade ytan (bara när den knappen syns) |
| Tryck utanför | ett tryck på en tom kartplats; jämförs med förväntan per grupp (`forvantanUtanfor`): menyer och popovers stänger, Samtidigt och platskortet stänger med flit inte, dialoger bedöms inte |
| Fokus vid öppning | i ytan eller på krysset (på knappen som öppnade den räknas för rullgardiner) |
| Täckning | ytans första kontroll (som inte är stängsättet och som rullats fram) täcks av något annat? |
| Textmängd | antal tecken synlig text (`innerText`); över 1 500 tecken markeras som texttung, en signal och inget fel |
| Namnlösa knappar | namnlös = varken text, aria-label, title eller bildtext; "bara tillgängligt namn" = ikon utan synlig text (grupperas per elementtyp). Namnet läses ur attribut, inte ur webbläsarens fulla namnberäkning |
| Staplade ytor | `PAR` i skriptet: öppna A och sedan B utan att stänga A, och räkna vad som är öppet och om något stängsätt täcks |

**Begränsningar.** Chromium med enhetsprofil, inte riktig Safari. Stängsättets träffyta mäts med `elementFromPoint` kring mitten (sedan #3522), så att en osynlig `::after`-yta räknas och det som ligger över räknas bort; kollisionskartan mäter fortfarande elementets egen ruta. "Tryck utanför" hoppar över punkter som ligger på en linje (ett tryck där öppnar linjens ruta med flit). Visste du?-kortets stängda läge i mobil räknas som stängt, och Escape för Visste du?-kortet och Följ-bandet visas som "nej (undantag)" (beslut 2026-12-12, stängregeln del 3). Escape på pekskärm är en testartefakt (en telefon har inget tangentbord): kolumnen visar vad tangentbordet gör, vilket är det som skärmläsare och tangentbord möter. "Tryck utanför" trycker på kartan, så ytor som täcker nästan hela skärmen kan sakna en tom plats ("ingen tom kartplats" i data.json). Namnlistan visar bara knappar i skärmen i det läge som öppnats. Mätningen ersätter inte `ux-tillganglighet`: den ser inte ord, ordning eller vad som är oväntat (sjätte frågan i genomgången, `docs/ux-review/fynd-som-missades.md`).

## Följ en plats och spela (#3577)

Uppföljning av [UX-rapporten om Följ plats och Spela](../../docs/ux-review/2026-12-13-folj-plats-spela.md) (#3557). Gnällpasset missade pausen, stapeln av rutor och den klippta etiketten i platsens karta eftersom ingen uppgift följde en plats och inget mätte tid (se raden 2026-12-13 i [fynd-som-missades.md](../../docs/ux-review/fynd-som-missades.md)). Det täcks nu på tre sätt.

**1. En persona med uppgiften.** Personakortet `docs/ux-review/personer/p13-folj-plats-telefon.md` (Jonas) följer Småland (landskap, öppnar platsens karta) och Kazakstan (land, visas på globen), trycker Spela, väntar en minut, öppnar Meny medan det spelar och tar sig ut. Kortet har `pauslogg: ja`: `forbered.mjs` lägger då till avsnittet "Pauslogg (obligatorisk)" i uppdraget. Personan uppmanas att **faktiskt trycka Spela och vänta en hel minut** (`./ut.mjs vanta 5000`, tolv gånger, med skärmbildens filnamn som klockslag) och att skriva en rad per paus: klockslag, vad som syntes, hur länge den stod, om hen hann läsa den och vad som var otydligt. Instrumentet loggar samtidigt pausen på sidans egen klocka (`matning/pauser.json`), så pausens längd är **uppmätt** och personans rad en hypotes. Kör kortet på två enheter:

```bash
node tools/anvandartest/forbered.mjs --persona docs/ux-review/personer/p13-folj-plats-telefon.md --run /tmp/kor/p13-staende --site /tmp/site
node tools/anvandartest/forbered.mjs --persona docs/ux-review/personer/p13-folj-plats-telefon.md --run /tmp/kor/p13-liggande --site /tmp/site --enhet iphone14pro-liggande
# valfritt: --enhet android (360×740)
```

Att köra personorna kostar tokens: det beslutar DasKrokodil eller dirigenten, och det görs inte av mätlägena nedan. Baslinjen för mätlägena (main `258fd51ba`, efter #3564) står i [docs/ux-review/2026-12-13-folj-plats-matbaslinje-3577.md](../../docs/ux-review/2026-12-13-folj-plats-matbaslinje-3577.md); nästa körning jämförs mot den.

**2. Kollisionskartans lägen utan agent.** `följ-småland` och `följ-kazakstan` (platsen följd, före Spela) och `följ-småland-paus` och `följ-kazakstan-paus` (efter Spela, vid första pausen). De följer platsen som en besökare (Meny, Sök och följ, sök, tryck på träffen) och mäter, utöver vanliga kollisionsmått, tabellen "Följ plats och paus" i `kollisionskarta.md`:

```bash
bash scripts/build-site.sh && rm -rf /tmp/site && mv dist /tmp/site
node tools/anvandartest/kollisionskarta.mjs --site /tmp/site --ut /tmp/kollision-folj --enheter iphone14pro,iphone14pro-liggande,android,dator1366 --lagen följ-småland,följ-småland-paus,följ-kazakstan,följ-kazakstan-paus
# valfritt: --spela 60 (spela vidare i en minut och mät varje paus), --utan-prov (hoppa över håll-kvar- och Meny-proven),
#           --three <lokal kopia av three@0.160.0 build/three.module.js> (utan nätverk till jsDelivr)
```

| Mått | Hur |
|---|---|
| Lager | rutor över kartan: årtalsraden, rutan Stäng platsens karta, Just nu, zoom, följarket, pausrutan (om den ligger för sig), stegraden (om stegknapparna syns), tidslinjen, platskort, Visste du?, etiketten vid markören |
| Fri karta | stående: höjden mellan den lägsta rutan i övre halvan och den högsta i nedre halvan (zoomknapparna räknas inte); liggande och dator: bara fri yta |
| Fri yta | andel av skärmen där ett tryck träffar kartan (rutnät 24 × 24, `elementFromPoint`) |
| Över kanten, avkortat | text- och knappelement i lagren som går utanför skärmen (innehåll i rullande ytor räknas inte), och text som kortas av med ellips (bildtexten i platskortet räknas inte) |
| Pausen | var den ligger (följarket, tidsraden, kortet), om den syns för ögat (en 1 × 1 px-ruta är bara för skärmläsare), och rubriken |
| Fortsätt | träffyta, om något täcker den, om den ligger inne i skärmen |
| Står kvar 6 s | efter skärmbilden: rör ingenting i sex sekunder; står pausen kvar och är året detsamma? |
| Meny stoppar spelet | Fortsätt och Meny trycks samtidigt (Meny-knappen i toppen), sedan väntar provet 3,5 s: står året kvar har menyn pausat spelningen (#3564 punkt 5). Kontroll: Fortsätt utan Meny flyttar spelningen till nästa paus (annars säger provet ingenting). På liggande telefon syns ingen Meny medan en plats följs, då står "ej mätt" |
| Pauser och paustid | `--spela N` och kontrollen mäter varje paus; pausloggen (sidans egen klocka, 100 ms upplösning) visar när pausen visades och hur länge |

Problemkoderna (`foljtolkning.mjs`, `FOLJ_PROBLEM`) har gränser som är mätvärden att jämföra mot, inga beslut: stående under 40 % fri karta (underlaget 5.2 punkt 6), liggande under 15 % fri yta (mätt på `main` efter #3564: 18 % Småland och 30 % Kazakstan), sju eller fler lager (läget som anmäldes), pausen kortare än sex sekunder utan att man rör något (underlaget 3.4). Ändras en gräns görs det i `GRANS` och i provet.

**3. Stängmätningens ytor.** `platsens-karta` (Småland följd: finns Stäng platsens karta, hur stor är träffytan, stänger Escape, kryss och tryck utanför) samt `folj-smaland-paus` och `folj-kazakstan-paus` (följarket vid första pausen: stängsättet "Sluta följa …", Escape som uttalat undantag, vad som är öppet samtidigt, och därefter samma Följ-prov som i kollisionskartan). Pausrutan räknas som `paus-ruta` bland ytorna som är öppna. Stängsättsvokabulären i `stangmatt.mjs` har fått "sluta följa" (ett följt landskap har inget annat utgångsord i följarket). Tabellen "Följ plats och paus" står sist i `rapport.md`.

```bash
node tools/anvandartest/stangmatning.mjs --site /tmp/site --ut /tmp/stang-folj --enheter iphone14pro,iphone14pro-liggande --ytor platsens-karta,folj-smaland-paus,folj-kazakstan-paus --utan-par
```

Ytorna ligger också i den vanliga körningen (utan `--ytor`), på dator 1280 och mobil 400 px. **Begränsningar:** Chromium med enhetsprofil, inte riktig Safari: iOS-zoomen från ett sökfält under 16 px, Safaris verktygsfält som ändrar höjden och safe area i liggande mäts inte, och 340 px är en gissning om en riktig iPhones synliga höjd i liggande. Kameran och kartritningen går långsamt i en belastad miljö; tiderna för när pausen dyker upp säger inget om en riktig telefon, men pausens längd och ordning gör det. Provet "Meny stoppar spelet" trycker Meny med ett skript i samma tick som Fortsätt (en människa hinner inte det), så det mäter om menyn pausar spelningen, inte hur det känns.

## Regler

- Personan får inte läsa repot. Det kan inte låsas tekniskt: granska loggen, och kassera en körning där agenten öppnat filer utanför sin mapp.
- `matning/` är instrumentets, inte personans. Det som mäts i `matning/` är **uppmätt**; det personan säger är en **hypotes** tills två körningar eller en riktig användare bekräftar det (docs/produkt/07-valideringsplan.md).
- Skärmbilder som hör till ett fynd checkas in i `docs/ux-review/`; resten stannar utanför repot.
