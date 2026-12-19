# Ljudklipp: fält, spelare och märkning (#2627, del av #2407)

**Datum:** 2026-12-19

Beslutat på delegerat ok: DasKrokodil, "Gör enligt rekommendation" i [#2407](https://github.com/DasKrokodil/historia-globen/issues/2407) 2026-11-28 (rekommendationen: ett eget beslut om fält och spelare, sedan en pilot med 3–5 klipp) och licensbeslutet i [#2626](https://github.com/DasKrokodil/historia-globen/issues/2626) ([2026-12-01](2026-12-01-ljudfiler-cc-by-sa.md)). Rekommendationen följdes.

## Beslut

1. **Fält:** ett valfritt fält `audio` på händelsen, en lista med högst 2 klipp. Varje klipp är `{ file, source, speaker, lang, text, translation, reconstructed, reconstruction }`:
   - `file`: `audio/<händelse-id>-<n>.mp3`, mono, högst cirka 100 kB och högst cirka 15 sekunder. mp3 spelas i alla webbläsare (Ogg Vorbis, som många Commons-filer har, gör det inte på iPhone). Omkodningen är en bearbetning som CC BY-SA och CC BY tillåter; licensen följer med.
   - `source`: id i `data/sources.json` för **filsidan** (Wikimedia Commons eller Lingua Libre), med licens och kontrolldatum. Licensen visas ur källposten, den skrivs inte två gånger.
   - `speaker`: talarens eller inspelarens namn eller användarnamn precis som filsidan anger det.
   - `lang`: språkkod (BCP 47) för uttalat språk.
   - `text` (det som sägs, på originalspråket) och `translation` (per språk, `sv` först): båda är **alltid synliga** och är textversionen för den som inte kan eller vill lyssna.
   - `reconstructed`: `true` eller `false`, obligatoriskt. Är det `true` krävs `reconstruction: { text, source }`: vilken rekonstruktion uttalet följer (`text` per språk) och en öppnad källa för den.
2. **Märkning:** ett rekonstruerat klipp har ett synligt märke före knappen: "Rekonstruerat uttal enligt <källan>, ingen inspelning från tiden". Ett klipp med `reconstructed: false` är en inspelning av ett levande språk och märks "Inspelning". Aldrig något annat sätt att låta ett utdött språk låta som en verklig inspelning.
3. **Spelare:** i faktarutan, under texten om vad som hände, en ruta med webbläsarens egen `<audio controls preload="none">` (tangentbord, skärmläsare och mobil ingår, ingenting laddas före tryck). Ingen autouppspelning, aldrig ljud när ett kort bara öppnas, och högst ett klipp spelar åt gången: byter man händelse eller stänger kortet pausas klippet. Under spelaren står talare, licens (länk till filsidan) och texterna ur punkt 1. Rutan har en etikett på användarens språk. Ingen ny dependens och inget eget spelargränssnitt.
4. **Källpolicy och licens:** bara PD, CC0, CC BY och CC BY-SA. Filsidans licens kontrolleras per fil. CC BY-NC och alla rättigheter förbehållna är förbjudet. Talarens namn visas om licensen kräver det. `data/LICENSE` ändras inte: filen behåller sin egen licens.
5. **Respekt för talarna:** helst modersmålstalare som själva har publicerat inspelningen. Inga inspelningar där talaren inte själv har släppt dem, och inga klipp som gör narr av ett språk eller en dialekt.
6. **Validering:** `schemas/event.schema.json` och `scripts/validate-site.py` kontrollerar att filen finns och är under storleksgränsen, att `source` finns och har en tillåten licens, att `reconstruction` finns när `reconstructed` är `true`, och att `text` och `translation.sv` är icke-tomma. Fältet läggs bland de långa fälten (`DETAIL` i `tools/dela_data.py`). Gränssnittstexter på alla fem språken i `data/ui/`.
7. **Hämtning:** ljud från Wikimedia hämtas hemifrån (beslut 2026-12-09), med ett läge i `tools/hamta_lokalt.py`. Licens, talare och motiv kontrolleras på filsidan av agenten.
8. **Pilot (#2628):** högst 5 klipp, utvärderas innan fler läggs in.

## Varför
Ett fält på händelsen följer `image` och `watch` och kräver ingen ny fil eller ny modell. Webbläsarens egen spelare ger tillgänglighet utan egen kod. Texten bredvid och märkningen gör att ett rekonstruerat uttal aldrig kan tas för en inspelning från tiden, i linje med källpolicyn.

## Berör
[#2407](https://github.com/DasKrokodil/historia-globen/issues/2407), [#2627](https://github.com/DasKrokodil/historia-globen/issues/2627), [#2628](https://github.com/DasKrokodil/historia-globen/issues/2628), [2026-12-01-ljudfiler-cc-by-sa.md](2026-12-01-ljudfiler-cc-by-sa.md), `schemas/event.schema.json`, `js/ui/panel.js`, `tools/dela_data.py`, `tools/hamta_lokalt.py`, `docs/datamodell.md`.
