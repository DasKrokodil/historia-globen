# Nytt på sidan (#553)

Besökarnas ändringslogg visas i en hopfällbar del i **Om källorna**, nära versionsraden. Den laddas först när dialogen öppnas. Nyaste datum visas först; samma datum sorteras efter versionsnummer. Datum formateras på valt språk utan att flyttas en dag av tidszonen. Punkterna behandlas som ren text, aldrig HTML.

`data/nytt.json` är från början tom. Det följer beslutet att börja med nästa release: denna PR skriver inga releasepåståenden i förväg. Utan poster döljs delen. Ett tillfälligt nätfel hindrar inte källregistret; nästa öppning försöker igen.

## I release-PR:en

1. Läs release-PR:ens faktiska innehåll och de PR:er som ingår. Skriv inte från minnet och beskriv inte arbete som ännu inte ingår.
2. Lägg en post i `releases` i `data/nytt.json`. `version` är det publicerade numret utan `v` och utan `-dev`, `date` är publiceringsdatumet som `ÅÅÅÅ-MM-DD`. En version får förekomma en gång.
3. `points` är 3–6 korta punkter. Varje punkt är ett objekt med `sv`, `en`, `de`, `es` och `fr`. Beskriv vad besökaren märker. Använd inga PR-nummer, tekniska detaljer eller HTML som ersättning för förklaringen. Alla fem språk uppdateras samtidigt.
4. Kör `python3 tools/oversattning.py`, `node --test tests/release-notes.test.mjs tests/i18n.test.mjs` och `bash scripts/build-site.sh`. Checka in översättningsbaslinjen om verktyget ändrar den. Filen ingår i översättningskontrollen och den befintliga schemavalideringen.
5. Prova **Om källorna → Nytt på sidan** i förhandsversionen på svenska och ett annat språk, i datorbredd och 400 px. Kontrollera den visade texten, datumet och att de 3–6 punkterna hör till rätt release. Publicering och ihopslagning görs av DasKrokodil som vanligt.

Formatet heter `historia-globen/nytt@1`. Roten har `schema` och `releases`. Varje release har `version`, `date` och `points`. Inga historiska händelser eller källposter ändras av loggen.

## Testunderlag

Webbläsarprovet `ENDAST="Nytt på sidan" node tests/webblasare.mjs <port>` styr hämtningen i minnet med tydliga testpunkter, två provversioner och alla fem språk. Det provar text, datum, ordning, tangentbord, stängning, tom logg och återförsök efter nätfel. Provtexterna sparas aldrig i `data/nytt.json`.
