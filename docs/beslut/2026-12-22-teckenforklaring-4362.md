# Teckenförklaring för kategorierna, och förslag på nya kategorisymboler (#4362)

**Datum:** 2026-12-22
**Beslutat av:** DasKrokodil, granskningen 2026-12-21 ([2026-12-21-rutor-menyer-ikoner.md](2026-12-21-rutor-menyer-ikoner.md), fråga 10; fynd I-08 och I-09). Byggt av Claude Code (Sonnet high, gränssnitt).
**Gäller:** `index.html`, `js/ui/kategoriforklaring.js` (ny), `js/ui/layers.js`, `js/main.js`, `css/style.css`, `data/ui/` (alla fem språk), `tests/`, `docs/utkast/kategorisymboler-4362/` (ny).

## Beslut

1. **Teckenförklaringen är byggd (steg 1).** I Hjälp, inne i avsnittet "Markörer, klungor och religioner", står under rubriken "Kategorierna" ett rutnät med alla kategorier: en färgprick (eller kategorins form, `CAT_SHAPE`, som på kategorichipsen), symbolen (`CAT_ICON`) i en liten medalj och namnet. Rutnätet byggs av `js/ui/kategoriforklaring.js` ur `CATEGORIES`, `CAT_ICON` och `CAT_SHAPE` i `js/model.js` och har ingen egen data eller egen lista: en kategori som läggs till eller tas bort syns eller försvinner utan annan ändring (prov: `tests/kategoriforklaring.test.mjs`). En kategori som saknar symbol visar bara pricken eller formen och namnet. Texten får inte säga hur många kategorier eller former det finns.
2. **Varje ruta har text.** Namnet är rutans enda text; pricken, formen och symbolen är dekor (`aria-hidden`, tom `alt`). Inget bärs av bara färg eller bild.
3. **Genvägen från Lager.** Under Kategorier i Lager (Fler val) står en länk som öppnar Hjälp på avsnittet: avsnittet fälls ut, rubriken "Kategorierna" läggs överst i kortet och får fokus. Hjälp öppnas som förut genom stängregistret (`js/surfaces.js`: Hjälp är en dialog, så Lager-menyn stängs av registret); inga egna lyssnare för att stänga något. Escape stänger Hjälp, och fokus går tillbaka till Lager-knappen (i smal skärm Meny).
4. **Avvikelse från issuet: länken heter "Vad betyder kategorisymbolerna?"**, inte "Vad betyder symbolerna?". Det avsnittet finns redan som sista raden i Lager-menyn (`legend.symbols`, #3416) och förklarar medaljerna, punkterna och klungorna; två rader med samma namn som gör olika saker i samma meny vore förvirrande. DasKrokodil kan ändra `layers.catLegend` om han vill ha det andra namnet.
5. **Nya texter** (`help.cats`, `help.catsT`, `layers.catLegend`) finns på sv, en, de, es och fr i samma pull request; antalet oöversatta texter är oförändrat (`python3 tools/oversattning.py`).
6. **Förslagen på nya symboler är inte byggda (steg 2 väntar på DasKrokodils ja).** Förslag som SVG för natur, människans ursprung, sport, hälsa och katastrofer och för ekonomi (som i dag delar skeppet med Upptäcktsresor) ligger i `docs/utkast/kategorisymboler-4362/`, i samma stil som `img/icons/ship.svg` (24-ruta, linje 1,6, rundade ändar). De ligger **inte** i `img/icons/`, och `CAT_ICON` i `js/model.js` är inte ändrad. En provbild med alla 14 kategorier vid 11, 16 och 24 px på kartans hav, medaljens botten och pergament ligger på grenen `skarmbilder` (`issue-4362/provbild-kategorisymboler.webp`). Efter hans ja: SVG-filerna flyttas till `img/icons/`, `CAT_ICON` uppdateras (ekonomi byter från `ship`) och teckenförklaringen visar dem av sig själv. Det kan bli en andra pull request.
7. **Symbolerna är en andra kodning bredvid formerna** i `CAT_SHAPE` (#1931), inte en ersättning. Kategorierna, deras färger och former är oförändrade.

## Inte gjort

- Kategorierna, färgerna och formerna är orörda.
- Teckenförklaringen finns inte som genväg i kategorichipsen i Samtidigt-panelen, bara under Kategorier i Lager (som issuet säger).
- Nya symboler (se punkt 6).

## Granskning

Den som byggde hade inget agentverktyg i det här passet och kunde inte kalla in `ux-tillganglighet`, `sprak-en`, `sprak-de`, `sprak-es` och `sprak-fr`. Genomgången är gjord av den som byggde och bör tas med i batchgranskningen före release: särskilt de tre nya texterna på de fyra översatta språken (fransk hårt mellanrum före "?", artigt tilltal behövs inte eftersom texterna är opersonliga) och tangentbordsvägen genom genvägen och Hjälp.
