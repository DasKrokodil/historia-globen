# Förvarning före tema och tur om Förintelsen (2026-12-20, #4183, del av #4103)

Beslutat: DasKrokodil sa ja 2026-12-20 ("Ja till alla", beslut 7 i användargranskningen, fynd S-28, bekräftat). Ett barn kunde ett tryck från Teman-listan få text om mord utan förvarning.

## Beslut

1. Temat och turen om Förintelsen visar en kort förvarning med knapparna **Fortsätt** och **Tillbaka** innan innehållet visas. Tillbaka börjar ingenting; Fortsätt börjar temat eller turen.
2. **Datastyrt, ett nytt valfritt fält:** `contentWarning` på ett tema (`data/teman.json`) och på en tur (`data/turer/<id>.json`) är en nyckel som pekar på `warning.<nyckel>` i `data/ui/<språk>.json`. Detta är en minimal datamodelländring som följer av beslut 7 (2026-12-20); den är dokumenterad i `docs/datamodell.md` och schemana (`teman.schema.json`, `tour.schema.json`). Ingen kod nämner ett enskilt id, så fler ämnen kan få förvarning genom ett fält och en text.
3. **En gång per besök och nyckel** (sessionStorage): den som har valt Fortsätt frågas inte igen när en annan tur eller ett annat tema med samma nyckel börjar, men en ny flik eller ett nytt besök frågar igen. Skälet: förvarningen ska skydda mot en överraskning, inte avbryta varje steg i en lektion. Alla ingångar frågar (menyerna, Sök och följ, lektionsstart och djuplänk).
4. Dialogen följer stängregistret (`js/surfaces.js`, grupp dialog): Escape, ett tryck utanför och en annan öppnad dialog är Tillbaka, fokus går in på Tillbaka och tillbaka till knappen som startade; knapparna är minst 44 px.
5. **Text** (sv): "Det här handlar om Förintelsen: nazistregimens förföljelse och mord på Europas judar. Innehållet beskriver massmord och passar från cirka 13 år." Texten tilltalar inte läsaren (inget Sie/usted/vous-val, [tilltal efter ålder](2026-11-08-tilltal-efter-alder.md)), och påståendena är de som turens och temats egna, källkontrollerade texter redan har. "Från cirka 13 år" är en rekommendation (Lgr22 kopplar turen till åk 7–9) och ska granskas av historiker och lärare före release.

## Berör

`js/ui/content-warning.js`, `js/controllers/focus.js`, `js/ui/tour.js`, `index.html`, `css/style.css`, `data/ui/*.json`, `tests/webblasare.mjs`, `tests/forvarning.test.mjs`.
