# Personakort för användartestet (#3394)

Förstudie: [docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md](../../forstudier/2026-12-11-anvandartest-med-personaagenter.md). Verktyg: [tools/anvandartest/](../../../tools/anvandartest/README.md).

Varje kort är en påhittad besökare med enhet, uppgifter och tålamod. Korten bär DasKrokodils antaganden om användarna (personorna A–K i [docs/produkt/02](../../produkt/02-anvandare-och-intressenter.md)) och **godkänns av honom** innan de används i full omgång. Kortens text går direkt in i agentens uppdrag, så skriv dem som personen själv, utan kunskap om hur sidan är byggd.

Pilot (fas 1): `p1-maria.md`, `p6a-nora.md`, `p2-johan.md`. Hela omgången (fas 2, 2026-12-11): `p3-ida`, `p4-elias`, `p5-sofia`, `p6b-ove`, `p6c-tuva`, `p7-kalle`, `p8a-tangentbord`, `p8b-skarmlasare`, `p8c-lagsyn-fargblind`, `p9-foralder-barn`, `p10a-anna-de`, `p10b-lucia-es`, `p10c-marc-fr`, `p11-skeptikern`, `p12-rastlos`. Korten P3–P12 skrevs av Claude utifrån personatabellen i förstudien (avsnitt 4) som DasKrokodil bad om att få köra; de är hypoteser om användarna, inte forskningsdata. Resultat: [hela omgångens rapport](../2026-12-11-persona-test-hela-omgangen-3394.md).

Följ en plats och spela (#3577, uppföljning av #3557): `p13-folj-plats-telefon.md` (Jonas) följer Småland och Kazakstan, trycker Spela, väntar en minut och för en obligatorisk pauslogg (`pauslogg: ja` i kortet; `forbered.mjs` lägger till avsnittet i uppdraget). Kör kortet på två enheter, samma uppgifter: `--enhet iphone14pro` (393 × 660 stående, kortets egen) och `--enhet iphone14pro-liggande` (852 × 340 liggande). Gnällpasset (g1–g6) hade ingen uppgift och följde ingen plats i platsens karta; det är därför ett eget kort. Mätningen utan agent finns som lägena `följ-*` i `tools/anvandartest/kollisionskarta.mjs` och `stangmatning.mjs` ([README](../../../tools/anvandartest/README.md)).

Gnällpass om teman (2026-12-14, uppföljning av #3633): `g7-gunnar-dator`, `g8-elsa-iphone13`, `g9-tore-ipad`, `g10-wilma-android`. Del A är ett gnällpass med uppgifter om teman (Teknik och medicin, Spela, temakortet, Himlen), Del B ber personan reagera på förslagen i `docs/ux-review/gnallpass-2026-12-14/forslag-till-personorna.md` först när loggen är sparad. Rapport: [2026-12-14-gnallpass-teman.md](../2026-12-14-gnallpass-teman.md).

Användarstudie 2 (2026-12-23, #4103): `n1-karin`, `n2-mehmet` och `n3-lova` prövar namn på knappar och paneler, samma kort mot två varianter av sidan; `t1-amira` och `t2-stig` följer teman. Korten är skrivna av Claude och är hypoteser om användarna. Rapport: [2026-12-23-anvandarstudie-2.md](../2026-12-23-anvandarstudie-2.md).

**Alla personor är gnälliga (DasKrokodil 2026-12-12, #3394).** Regel 7b i `.claude/agents/anvandare.md` gäller varje persona i varje framtida granskning, inte bara gnällpassen (g1–g10): klaga konkret på allt som stör, sålla inget bort för att det är litet.
