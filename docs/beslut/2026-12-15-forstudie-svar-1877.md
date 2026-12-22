# Människoarter (#1877): DasKrokodils svar på förstudien

**Datum:** 2026-12-15 (DasKrokodil i chatten: "ja till frågorna 2-12"; förslagslistan i kommentaren på #1877 hade elva frågor, så svaret läses som ja till 2–11)

Underlag: förstudien i #1877 (experterna `forhistoriker`, `ux-tillganglighet` och `historiker`). Det här beslutet gäller utöver [2026-11-14-rekonstruktioner-av-manniskoarter.md](2026-11-14-rekonstruktioner-av-manniskoarter.md) och [2026-12-15-ansiktsrekonstruktioner-1877.md](2026-12-15-ansiktsrekonstruktioner-1877.md), och avgör den omfattning som det senare lämnade öppen.

## Beslut (bildregler, avgjort)
1. **Omfattning:** ansiktsrekonstruktioner är i första hand **öppna, gråa, omålade approximationer** med fri licens (till exempel i stil med Moraes m.fl. 2026, CC BY) och **foton av skulpturer som har dokumenterat tillstånd från skulptören**. Inte egna ChatGPT-ansikten, eftersom verktyget väljer hud, hår och ögon själv.
2. **Punkt 5 i beslutet 2026-11-14 förtydligas för #1877:** det som skallen stöder (benbyggnad, proportioner) skiljs från konstnärens val (hud, hår, ögon, ansiktsuttryck). Det senare får visas bara märkt som tolkning. Ett färgat set med påhittad hudton och ansiktshår används inte.
3. **Skulptörens rätt är ett krav** för varje foto av en rekonstruktion: skulptören har själv laddat upp det, en VRTS-bekräftelse namnger skulptören och täcker verket, eller verket är fritt av ålder. Fotografens licens räcker inte.
4. **Ansikte bara där en skalle finns som grund:** neandertalare, tidig *Homo sapiens* (Jebel Irhoud), Harbinskallen (bildtexten säger att den 2025 kopplats till denisovaner) och *H. floresiensis* (LB1). Aldrig för *H. luzonensis* (fragment, ingen skalle) eller Ngandong (bara skalltak).
5. **Bakom ett steg och märkt:** rekonstruktionen visas efter fossil och fyndplats, bakom knappen "Visa tolkning av utseende", med etiketten TOLKNING, streckad ram och standardtexten direkt under bilden. Den används aldrig som artens miniatyr, ikon eller i jämförelsetabellen. Bildtexten för ett foto av en skulptur behöver en egen standardtext på fem språk (förslag i kommentaren på #1877) som granskas av språkexperterna före release.

## Beslut (utseende och innehåll, avgjort)
6. **Sapiens får en ny färg** i stället för mässingsgult (1,2:1 mot gränssnittets accent).
7. **Artjämförelsen heter "Arter"**, inte "Jämför" (det namnet är redan läget för två tider, #248).
8. **"← Äldre fynd (N)"** vid tidsreglagets vänsterkant, med N räknat ur datan, ersätter att flytta reglagets början. Reglaget flyttas inte nu. Det ändrar beslutet 2026-11-19 punkt 7 på så sätt att de äldsta fynden inte längre ska nås bara via Samtidigt (som når bara `homo-erectus-ngandong`, mätt med `windowEdges`).
9. **Hjärnvolym i jämförelsen:** bara ur CC BY-källor som `historiker` har godkänt (Hawks 2017 säkert, De Caro 2024 om den duger), med medelvärde ± sd och antal, annars "ingen uppgift i vår data". Smithsonian (©) och andra stängda källor används inte för mått förrän beslutet 2026-11-12 punkt 3 utvidgas.
10. ***Homo naledi* får en fyndplats (ingen yta)**, så att Afrika inte ser ut att bara ha haft en art. Det ändrar beslutet 2026-11-12 punkt 1 ("tas inte med som egen post") för *H. naledi* i #1877.
11. **Kropps-kontur per art i artjämförelsen (DasKrokodils beslut 2026-12-15, mot expertrådet).** Varje art med mått får en kontur bredvid en kontur av en genomsnittlig nutida människa, så att längdskillnader syns. `ux-tillganglighet` och `forhistoriker` rådde till en enda referensfigur med staplar (konturen per art är en tolkning av kroppen); DasKrokodil vill ha konturerna ändå. Förstudiens prototyp visar den lösning som minst går emot punkt 5 i beslutet 2026-11-14: konturen är **märkt som schematisk tolkning**, skalad efter spannets mitt och har **samma allmänna kroppsform för alla arter** (inga artspecifika proportioner som källorna inte stöder). Arter utan mått (denisovaner, *H. luzonensis*, Gua Dagang, Ngandong) får ingen kontur, eftersom den inte går att skala utan att hitta på ett mått.

## Beslut (alternativ D och kroppskonturer, avgjort 2026-12-15)
12. **Alternativ D byggs:** artlistan, artkorten och artjämförelsen ligger som temat **Människoarter under knappen Teman**, med artkortet från alternativ A och jämförelsetabellen från alternativ B inne i temakortet (ingen egen panel). Lagret Människans spridning ligger kvar i Lager. Artdata läggs i en egen fil `data/arter.json`.
13. **Kropps-kontur (punkt 11) med villkoren:** en kontur per art som har mått, bredvid en nutida referenskontur; en gemensam kroppsform, märkt som schematisk tolkning; ingen kontur för arter utan mått; artspecifika kroppsformer prövas först senare, med skelettstöd.

## Beslut (längd, vikt och referens, avgjort 2026-12-15)
14. **Mått visas som spann** med antal individer och märkt "uppskattat", inte som genomsnitt; "ingen uppgift i vår data" där tal saknas.
15. **Nya källposter får läggas till** i `data/sources.json` (Will m.fl. 2017 med flera), efter att `forhistoriker` och `historiker` jämfört värdena med källan.
16. **Referensen är nutida vuxna** (världsmedel 159 cm kvinnor, 171 cm män), med väljare för kvinnor, män och tidiga *Homo sapiens*.
17. ***Homo sapiens* får färgen `#eb6473`.**
18. **Längd och vikt visas bara för** *Homo sapiens*, neandertalare, *Homo erectus* (hela arten), *H. floresiensis* (LB1) och *H. naledi*, aldrig för denisovaner, *H. luzonensis*, Gua Dagang eller Ngandong.

## Inte avgjort ännu
Inget i förstudiens frågor återstår. Siffrorna kommer från `forhistoriker` och ska jämföras med källan i batchgranskningen före release.

## Berör
Issue #1877, `docs/bildpromptar.md`, `tools/bildpromptar.py` (`HUMAN_SPECIES_RULE`), `docs/bilder-ai-illustrationer.md`, `docs/referens/bilder.md`, `.claude/agents/forhistoriker.md`: de säger fortfarande "inga ansiktsrekonstruktioner" och uppdateras i den första bygg-PR:en, inte här.
