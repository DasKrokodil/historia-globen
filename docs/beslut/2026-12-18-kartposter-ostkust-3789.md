# Nästa kartposter: Nordamerikas östkust före 1700 (#3789, del av #1072)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

**Datum:** 2026-12-18. Fortsättning på [kartposter omgång 1](2026-12-18-kartposter-omgang-1-1072.md), där östkusten före 1700 stod kvar eftersom ingen karta från före 1700 gick att öppna. Library of Congress gick att nå vid den här körningen (katalogposter och bilder via `tile.loc.gov`).

## Tre nya poster i `knowledge` (`data/upptackt.json`)

| Post | Från | Nivå | Källa | Täcker |
|---|---|---|---|---|
| `nordamerika-ostkust-1562` | 1562 | 0,3 | Diego Gutiérrez, *Americae sive qvartae orbis partis nova et exactissima descriptio* (Antwerpen 1562; redan källa i `data/sources.json`, bilden öppnad 2026-12-18) | Ett kustband från Florida till Nova Scotia, Newfoundland och Labrador. Kartan har namnen Tierra Francisca, Norumbega, Canada, Baccalaos och Labrador, men inlandet är antytt och en inskription säger att landet längre västerut förblev okänt: därför bara nivå 0,3 |
| `saint-lawrence-stora-sjoarna-1657` | 1657 | 0,8 | Francesco Bressani (tillskriven), *Novae Franciae accurata delineatio* (1657; BnF via Library of Congress, World Digital Library; ny källa `loc-bressani-new-france-1657`, bilden och katalogtexten öppnade 2026-12-18) | Saint Lawrence med mynning, Acadia, Ontariosjön och Huronsjön (Mare Dulce). Library of Congress beskriver Stora sjöarna som anmärkningsvärt noggranna; inlandet söder och norr om sjöarna är bara antytt |
| `atlantkusten-nya-nederlanderna-1657` | 1657 | 0,5 | samma Bressani-karta | Kustbandet från Cape Ann till Chesapeake med namnen Nova Belgium, Nova Suecia och Virginia |

1. **Nivåerna** (0,3, 0,5 och 0,8) är vår tolkning enligt [nivåfältet](2026-12-16-nivafalt-kartkunskap-1072.md) och står i `note` på fem språk.
2. **Geometrin är en försiktig tolkning**: grova månghörningar lagda över nutida kustlinjer som bara ska täcka det kartan återger, inte moderna gränser. Alla `note` säger "tolkning", att perspektivet är europeisk kartografi och att kartan inte säger vad de folk som bodde där kände till.
3. **Provet per nyckelår** (#3788) i `tests/webblasare.mjs`: 1600 lyfter nu Atlantkusten (kustbandet), 1700 också Saint Lawrence och Stora sjöarna; Ohiodalen och Mississippi lyfts fortfarande först 1755. Provpunkten för Tanners Kanadapost flyttades från (-61, 48) (Sankt Lorenzbukten, som Bressani nu lyfter) till (-90, 50), som bara Tanner lyfter.
4. **Källor och licens:** en ny källa i `data/sources.json` (kartan från 1657, public domain enligt Library of Congress), README:s licensavsnitt uppdaterat. Inga kartor eller texter kopieras.
5. **Granskning före release:** `geograf` och `historiker` i batch. Särskilt ytornas form, och att "Mare Dulce" här är Huronsjön (vi har tolkat utifrån Library of Congress beskrivning och kartans läge).

## Inte gjort

Inget som ändrar Ohiodalen eller Mississippi (de ligger kvar i dimma före 1755): det kräver en karta från före 1755 som visar dem, till exempel Marquette och Jolliets karta från 1673.

## Berör
#3789, #1072, #3788; `data/upptackt.json`, `data/sources.json`, `tests/webblasare.mjs`, `README.md`.
