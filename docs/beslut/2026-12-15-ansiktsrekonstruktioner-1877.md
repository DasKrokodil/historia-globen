# Ansiktsrekonstruktioner av människoarter får användas i #1877

**Datum:** 2026-12-15 (DasKrokodil i chatten: "I detta vill jag tillåta ansiktsrekonstruktioner.")

## Beslut
Punkt 3 i [2026-11-14-rekonstruktioner-av-manniskoarter.md](2026-11-14-rekonstruktioner-av-manniskoarter.md) ("ansiktsrekonstruktioner görs inte som standard") ändras så att **ansiktsrekonstruktioner av människoarter får användas i arbetet med #1877** (arterna som lager med färg, ikoner, bilder och jämförelse). Det gamla beslutet ändras inte; det här beslutet gäller utöver det, för #1877.

**Punkterna 1, 2 och 4–7 i beslutet 2026-11-14 gäller kvar oförändrade:**
1. Riktiga bilder först: fossil, fyndplatser, verktyg och andra fynd från Wikimedia Commons med tillåten licens (public domain, CC0, CC BY, CC BY-SA). En rekonstruktion är ett komplement och visas efter de riktiga fynden, inte i stället för dem.
2. Landskap och föremål är andrahandsval när det inte finns en riktig bild.
4. Varje illustration har synlig bildtext som börjar med standardtexten på fem språk (sv: "Illustration, tolkning, inte en historisk bild", och en, de, es, fr enligt beslutet 2026-11-14) och en spårbar prompt i `image` (stil, verktyg, datum, exakt prompt).
5. En prompt får inte innehålla hudfärg, hår, kroppsbehåring, ansiktsdrag, kroppsbyggnad, hållning, kläder, smycken eller beteende som källan inte stöder. Står det inte i källan, står det inte i prompten. En ansiktsrekonstruktion som bygger på en skalle ska säga vilken skalle den bygger på.
6. Inga stereotyper: inga "grottmänniskor", inga apmänniskor, ingen hopsjunken hållning eller tom blick som tecken på en "primitiv" art, ingen marschrad av arter mot nutidsmänniskan.
7. `forhistoriker` granskar varje bild (motiv, bildtext och prompt) innan den läggs in, utöver den vanliga källkontrollen.

## Omfattningen är inte avgjord
*Avgjord samma dag, se [2026-12-15-formstudie-svar-1877.md](2026-12-15-formstudie-svar-1877.md): öppna gråa approximationer och foton med dokumenterat tillstånd från skulptören, inte egna ChatGPT-ansikten.*

DasKrokodil har inte sagt om han menar **foton av museirekonstruktioner**, **egna illustrationer** eller **båda**. Det gissas inte. Förstudien i #1877 **föreslår**, och **DasKrokodil bekräftar** innan något byggs eller läggs in. Tills dess läggs ingen ansiktsrekonstruktion in i data eller `images/`.

## Hur bilderna skaffas
- **Agenter kan inte generera bilder.** En egen illustration skapas av DasKrokodil med en spårbar prompt enligt [docs/bildpromptar.md](../bildpromptar.md).
- **Foton av museirekonstruktioner** får bara användas om licensen på Commons är public domain, CC0, CC BY eller CC BY-SA, filsidan är öppnad och kontrollerad, och ingen NC-licens gäller. Även skulpturens egen upphovsrätt kontrolleras, inte bara fotografens licens.
- **Många filer, originalfiler eller 429 från Wikimedia:** försök inte om i molnet. Förbered en lista och ge DasKrokodil kommandot ([docs/hamta-lokalt.md](../hamta-lokalt.md)).

## Varför
DasKrokodil vill se hur människoarterna såg ut. Reglerna om märkning, källstöd och stereotyper behålls eftersom en ansiktsrekonstruktion visar mer än källorna kan stå för: skallens form är ett fynd, men hudfärg, hår och ansiktsuttryck är konstnärens val.

## Berör
Issue #1877, [2026-11-14-rekonstruktioner-av-manniskoarter.md](2026-11-14-rekonstruktioner-av-manniskoarter.md), `docs/bildpromptar.md`, `.claude/agents/forhistoriker.md`.
