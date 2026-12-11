# Stegfältet `task` för resespelet (#2625)

**Datum:** 2026-12-11. **Beslut (DasKrokodil, PR 3248):** "ja till alla rekommendationer utom 10, jag kommer inte göra något prov med barn. Vi bygger och sen kan man ändra om man får feedback."
**Bygger på:** [2026-12-01-resespel-9-10-ar-2624.md](2026-12-01-resespel-9-10-ar-2624.md), [2026-11-01-turformat-47.md](2026-11-01-turformat-47.md), [2026-11-08-tilltal-efter-alder.md](2026-11-08-tilltal-efter-alder.md), granskningen i PR 2637 (`docs/granskningar/2026-12-01-resespel-2624.md`, #2624), #472.
**Ersätter** punkten "barnprov med vuxen på skisserna" före bygge i beslutet 2026-12-01. Övrigt där gäller.

## Beslut i korthet

1. Stegfältet `task` (`goToYear`, `openEvent`, `answerFromChoices`) införs i turformatet enligt formatet nedan.
2. En resa får `group: "resa"` och en egen grupp sist under Turer. Ingen ny knapp i huvudmenyn och ingen ny flagga. Rubrikens text bestäms i bygget (arbetsnamn "Resor genom tiden").
3. Jakt och lektion hålls borta under en resa med en spärr i gränssnittet, utan ändrad `MODE_RULES` och utan sjätte läge.
4. `openEmpire` ingår inte i första versionen.
5. Ingen egen typografi; appens typsnitt behålls, men resekortet får större text och radavstånd.
6. "Res från början" kräver bekräftelse, "Avsluta resan" gör det inte.
7. `s=` i en delad länk ignoreras för resor.
8. Framsteg sparas lokalt i `hg-resa`, med **Res från början** som förstaval och **Fortsätt där du var** som separat val.
9. Passmärket är bara gränssnitt, utan datafält och bild.
10. **Inget barnprov före bygge.** Vi bygger och ändrar efter den återkoppling som kommer.
11. Byggordningen nedan gäller.

## Varför

Formatet för uppgifterna ändrar datamodellen och måste beslutas före kod (beslut 2026-12-01). Förslaget följer granskningarnas rekommendationer. Barnprovet stryks för att det inte blir av; återkoppling efter bygget får styra ändringar i stället.

## Berör

`data/turer/`, `data/turer/index.json`, `schemas/tour.schema.json`, `js/tour-format.js`, turspelaren, `scripts/validate-site.py`, `tests/tour.test.mjs`, `data/ui/*.json`, #2625, #2624.

## Bakgrund

DasKrokodil beslutade 2026-12-01 att resespelet görs för 9–10 år först, byggs på turformatet och inte blir ett sjätte läge i `MODES`. Beslutet säger att ett valfritt stegfält (till exempel `task` med `choices` och `correct`) och en eventuell ny grupp i menyn ändrar datamodellen och kräver en egen beslutsfil före kod. Det här är den filen.

Minsta första steg (#2625): en kort tur med tre verifierbara uppgifter och ett enkelt passmärke när den är klar. Dagens turformat kan redan styra år, kamera, lager och faktarutor, och har `question` och `answer` för lektioner, men saknar svarsalternativ och "vänta tills barnet har gjort något".

## Fältet `task` i ett turs steg

Ett steg i `data/turer/<id>.json` får ett valfritt fält `task`. Ett steg med `task` väntar på barnet: turspelaren går inte vidare förrän uppgiften är klar, och då visas **Fortsätt**. Tre sorter (`kind`) i första versionen:

| `kind` | Barnet gör | Klar när |
|---|---|---|
| `goToYear` | trycker på biljettens år (stor knapp; reglaget är en annan väg) | tidslinjen faktiskt visar stegets `at` |
| `openEvent` | öppnar händelsen från kartan eller med en stor textknapp | faktarutan för stegets `open` är synlig och färdigladdad |
| `answerFromChoices` | väljer ett av 2–3 svar | valt svars `id` är lika med `correct` |

Exempel (alla värden är platshållare, även år, kamera och lager; inga historiska påståenden):

```json
{
  "id": "steg-1",
  "at": 0,
  "camera": { "lat": 0, "lon": 0, "zoom": 1.6 },
  "text": { "sv": "<kort ramberättelse i du-form>", "en": "…", "de": "…", "es": "…", "fr": "…" },
  "layers": ["events"],
  "sources": ["<källa-id>"],
  "task": {
    "kind": "goToYear",
    "prompt": { "sv": "<uppmaning i du-form>", "en": "…", "de": "…", "es": "…", "fr": "…" },
    "hint": { "sv": "<ledtråd>", "en": "…", "de": "…", "es": "…", "fr": "…" }
  }
}
```

```json
{
  "id": "steg-2",
  "at": 0,
  "camera": { "lat": 0, "lon": 0, "zoom": 2.2 },
  "text": { "sv": "<…>", "en": "…", "de": "…", "es": "…", "fr": "…" },
  "layers": ["events"],
  "open": "<händelse-id>",
  "sources": ["<källa-id>"],
  "task": {
    "kind": "openEvent",
    "prompt": { "sv": "<uppmaning>", "en": "…", "de": "…", "es": "…", "fr": "…" }
  }
}
```

```json
{
  "id": "steg-3",
  "at": 0,
  "camera": { "lat": 0, "lon": 0, "zoom": 2.2 },
  "text": { "sv": "<…>", "en": "…", "de": "…", "es": "…", "fr": "…" },
  "layers": ["events"],
  "open": "<händelse-id>",
  "sources": ["<källa-id>"],
  "task": {
    "kind": "answerFromChoices",
    "prompt": { "sv": "<fråga i du-form>", "en": "…", "de": "…", "es": "…", "fr": "…" },
    "choices": [
      { "id": "a", "text": { "sv": "<svar A>", "en": "…", "de": "…", "es": "…", "fr": "…" } },
      { "id": "b", "text": { "sv": "<svar B>", "en": "…", "de": "…", "es": "…", "fr": "…" } },
      { "id": "c", "text": { "sv": "<svar C>", "en": "…", "de": "…", "es": "…", "fr": "…" } }
    ],
    "correct": "b",
    "hint": { "sv": "<ledtråd som pekar på faktarutan>", "en": "…", "de": "…", "es": "…", "fr": "…" },
    "explain": {
      "text": { "sv": "<kort förklaring av rätt svar>", "en": "…", "de": "…", "es": "…", "fr": "…" },
      "sources": ["<källa-id>"]
    }
  }
}
```

Fälten:

- `kind` (krävs): `goToYear`, `openEvent` eller `answerFromChoices`. `openEmpire` ingår inte i första versionen.
- `prompt` (krävs): uppmaningen per språk, du-form i alla fem språk (beslutet om tilltal efter ålder).
- `hint` (valfri): ledtråd per språk. Avslöjar inte svaret.
- `goToYear` mål är stegets egen `at` (heltal). Inget eget årsfält, så att två värden inte kan skilja sig. Turspelaren sätter kamera och lager men låter året stå kvar tills barnet har tryckt.
- `openEvent` mål är stegets egen `open` (krävs i det fallet). Turspelaren öppnar inte faktarutan själv; i smal skärm är "Läs om händelsen" själva handlingen.
- `answerFromChoices`: `choices` 2–3 poster `{ id, text }` med unika `id` (`^[a-z0-9-]+$`), `correct` är ett av dem, och `explain` (krävs) är förklaringen efter svaret med `sources` som är några av stegets egna källor. Rätt svar avgörs av `id`, aldrig av knappordning eller översatt text.
- **Källpolicyn gäller allt i `task`:** rätt svar och förklaringen säger bara det som stegets källor säger, och siffror och årtal stämmer med händelserna. Fel alternativ ska vara tydligt fel enligt källan, inte nya påståenden som kan läsas som fakta. Ramberättelsen (resenär, biljett, pass) är tydligt spel och påstår inget historiskt.
- Ett steg med `task` har inte `question` eller `answer` (lektionsfrågorna), så att barnet aldrig får två frågor i samma kort.

**Turens markering:** en tur är ett resespel om minst ett steg har `task`. Den får då `group: "resa"` (ett nytt värde i den fasta listan `kallkritik`, `krig`, `tid`, `fall`) och en rubrik `labels.group-resa` i `data/turer/index.json`. Ingen ny flagga och ingen ny version av formatet (`version` förblir 1). En resa har inte `lesson`, `war` eller `empire`.

**Passmärket** är gränssnitt, inte data: slutkortet visar ett märke med turens titel när alla uppgifter är klara. Inget nytt datafält och ingen bild i första versionen.

## Validering

- `schemas/tour.schema.json`: ny `$defs/task` med `additionalProperties: false`, `kind` som enum, `choices` 2–3, `prompt` och texter via befintliga `$defs/text`, `explain` som befintliga `$defs/answer`; `group` får värdet `resa`.
- `js/tour-format.js` (`tourProblems`, prövas i `tests/tour.test.mjs`): `correct` finns bland `choices`, unika choice-id, `openEvent` kräver `open`, `explain.sources` är en delmängd av stegets `sources`, alla fem språk finns i `prompt`, `hint`, `choices` och `explain`, inget `question`/`answer` i ett steg med `task`, `group: "resa"` om och bara om turen har `task`, ingen `lesson`/`war`/`empire` i en resa.
- `scripts/validate-site.py` (avsnittet Guidade turer): `open` finns i `events.json` och är synlig (inte `draft`), varje källa i `explain.sources` finns i `sources.json`, och samma schema körs som i dag.
- `python3 tools/oversattning.py`: de nya texterna räknas, och antalet oöversatta får inte öka.

## Jakt och lektion under en resa

Inget sjätte läge och ingen ändring i `MODE_RULES`. En resa är läget `tur`. Det blir en spärr i gränssnittet:

- Under en resa är Samtidighetsjakten (under Mer) och lektionsstart inte valbara; knappen säger kort varför.
- Startas en resa medan en lektion eller jakt pågår visas två val: **Avsluta det du gör och börja resan** eller **Tillbaka**. Inget avslutas tyst.
- En länk `#t=<resa>&m=lektion` startar resan utan lektionsläge (en resa har ingen `lesson`).
- Inget uppgiftssteg startar fristående Fokus (dagens tur och Fokus avslutar varandra). Händelser öppnas med befintliga faktarutor.

## Framsteg

- Egen nyckel `hg-resa` i `localStorage`, inte `STATE_VERSION`. Innehåll: `{ "v": 1, "tours": { "<tur-id>": { "step": "<steg-id>", "done": ["<steg-id>"] } } }`.
- Läsning, tolkning och skrivning i `try/catch`. Nekad eller full lagring stoppar inte spelet; startkortet säger att resan inte sparas på enheten.
- Sparade steg-id kontrolleras mot den laddade turen. Okända steg ger "Resan har ändrats" och **Res från början**.
- Inga namn, fria svar, felförsök, tider eller kamerarörelser sparas. Inget skickas till servern.

## Delningslänken

Befintliga `t=` och `s=`, inget nytt adressfält. `#t=<tur-id>` öppnar resans startkort. `s=` ignoreras för en resa, så att en länk aldrig kan hoppa över uppgifter. Barnets svar och framsteg följer aldrig med länken.

## Var i menyn

Under **Turer** (under Utforska), som egen grupp med rubriken `group-resa`. Ingen ny knapp i huvudmenyn. Gruppen står sist. Lärare delar i första hand länken `#t=<tur-id>`.

## Tillgänglighet (ur beslutet 2026-12-01 och granskningen)

- Fokus flyttas till kortets rubrik vid stegbyte (`tabindex="-1"`), när innehållet är färdigladdat.
- Återkoppling i `aria-live="polite"`, kort och utan uppläsningsloopar.
- Valt svar markeras med ordet **Valt** och en synlig ram, aldrig bara med färg.
- Tryckytor minst 44 × 44 px och minst 16 px mellan knapparna; **Avsluta resan** står åtskild från svaren.
- **Fortsätt** visas först efter rätt svar eller klar uppgift; ingen automatisk övergång, ingen tidspress, inga poäng.
- **Lyssna** på alla kort med webbläsarens `speechSynthesis` (inget beroende), med **Stoppa**, rätt språk och full textreserv när röst saknas. Ingen automatisk ljudstart. Krav för release, provat på riktiga enheter.
- Lugn rörelse respekteras. 400 px: en kolumn, scroll tillåten, ingen fast knapprad över sista svaret. Tangentbord och skärmläsare provas.
- Ny gränssnittstext i alla fem `data/ui/*.json` (och `labels` i `data/turer/index.json`) i samma pull request, du-form i alla språk.

## Vad som inte ingår

- `openEmpire` (rikeskort) i första versionen.
- Nytt läge i `MODES`, ändrad `MODE_RULES`, nytt uppdragsformat i `data/uppdrag.json` eller ett nytt lager.
- Fritext, poäng, topplistor, konton, inloggning, köp, serverlagring.
- Ny adressparameter (`m=resa` eller liknande) och ändrad `STATE_VERSION`.
- Fokus inifrån en uppgift.
- Nya typsnitt, nya beroenden eller nytt tema.
- Nya historiska händelser eller påståenden. Historikern väljer tur och händelser med källa i en separat pull request.
- Bild eller ritat passmärke som data.

## Byggordning

1. Schema, `tour-format.js`, `validate-site.py` och tester, med en provtur i testerna (inte i menyn). Skisserna och mikrotexterna ses över för 9–10 år i samma veva, utan barnprov.
2. Turspelaren med uppgifter, spärren och passmärket, utan lagring och ljud.
3. Lagring (`hg-resa`).
4. Talsyntes ("Lyssna").
5. Den första riktiga resan (historiker, källa per steg, fem språk). Ingen release förrän punkt 1–5 och proven på surfplatta, mobil och tangentbord är klara. Efter release ändras resan efter den återkoppling som kommer.
