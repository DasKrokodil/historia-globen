# FÖRSLAG: stegfältet `task` för resespelet (#2625)

> **Det här är ett förslag, inte ett beslut.** Inget i filen gäller förrän DasKrokodil har svarat på frågorna längst ned. Ingen kod, inget schema och ingen data ändras förrän dess. När svaren finns skrivs filen om till ett vanligt beslut (rubrikerna Beslut, Varför, Berör) i samma pull request som svaren, eller ersätts av en ny beslutsfil.

**Datum:** 2026-12-11 (förslag)
**Bygger på:** [2026-12-01-resespel-9-10-ar-2624.md](2026-12-01-resespel-9-10-ar-2624.md), [2026-11-01-turformat-47.md](2026-11-01-turformat-47.md), [2026-11-08-tilltal-efter-alder.md](2026-11-08-tilltal-efter-alder.md), granskningen i PR 2637 (`docs/granskningar/2026-12-01-resespel-2624.md`, #2624), #472.

## Bakgrund

DasKrokodil beslutade 2026-12-01 att resespelet görs för 9–10 år först, byggs på turformatet och inte blir ett sjätte läge i `MODES`. Beslutet säger att ett valfritt stegfält (till exempel `task` med `choices` och `correct`) och en eventuell ny grupp i menyn ändrar datamodellen och kräver en egen beslutsfil före kod. Det här är förslaget till den filen.

Minsta första steg (#2625): en kort tur med tre verifierbara uppgifter och ett enkelt passmärke när den är klar. Dagens turformat kan redan styra år, kamera, lager och faktarutor, och har `question` och `answer` för lektioner, men saknar svarsalternativ och "vänta tills barnet har gjort något".

## Förslag: fältet `task` i ett turs steg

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

- `kind` (krävs): `goToYear`, `openEvent` eller `answerFromChoices`. `openEmpire` ingår inte i första versionen (se frågorna).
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

Inget sjätte läge och ingen ändring i `MODE_RULES`. En resa är läget `tur`. Förslaget är en spärr i gränssnittet:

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

Befintliga `t=` och `s=`, inget nytt adressfält. `#t=<tur-id>` öppnar resans startkort. `s=` ignoreras för en resa (se frågorna), så att en länk aldrig kan hoppa över uppgifter. Barnets svar och framsteg följer aldrig med länken.

## Var i menyn

Under **Turer** (under Utforska), som egen grupp med rubriken `group-resa`. Ingen ny knapp i huvudmenyn. Lärare delar i första hand länken `#t=<tur-id>`.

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

## Byggordning (om förslaget godkänns)

1. Barnprov med vuxen på skisserna (uppdaterade för 9–10 år). Bygget börjar inte före.
2. Schema, `tour-format.js`, `validate-site.py` och tester, med en provtur i testerna (inte i menyn).
3. Turspelaren med uppgifter, spärren och passmärket, utan lagring och ljud.
4. Lagring (`hg-resa`).
5. Talsyntes ("Lyssna").
6. Den första riktiga resan (historiker, källa per steg, fem språk). Ingen release förrän punkt 1–6 och proven på surfplatta, mobil och tangentbord är klara.

## Inte beslutat – frågor till DasKrokodil

1. **Stegfältet `task`** med `kind`, `prompt`, `hint`, `choices`, `correct` och `explain`, enligt formatet ovan. Målet för `goToYear` och `openEvent` hämtas ur stegets `at` och `open` i stället för egna fält.
   Rekommendation: ja.
   Svar: _ja / nej / annat_

2. **Markering och menyn:** en resa får `group: "resa"` och en egen rubrik under Turer, ingen ny knapp i huvudmenyn och ingen ny flagga.
   Rekommendation: ja. Rubrikens text (till exempel "Resor genom tiden") och om gruppen står först eller sist bestämmer du; jag föreslår sist.
   Svar: _ja / nej / annat_

3. **Jakt och lektion under en resa:** en spärr i gränssnittet, utan ändrad `MODE_RULES` och utan sjätte läge.
   Rekommendation: ja, som arkitekten föreslog.
   Svar: _ja / nej / annat_

4. **`openEmpire` i första versionen** (öppna rikeskort; läraren tyckte "rike" är svårt).
   Rekommendation: nej, utesluts i första versionen (gäller redan enligt beslutet 2026-12-01 tills du säger annat).
   Svar: _ja / nej / annat_

5. **Typografi:** får resespelet avvika typografiskt från resten av appen?
   Rekommendation: nej. Behåll appens typsnitt (Instrument Sans är redan läsvänlig sans; IM Fell English bara i rubriker), men tillåt större textstorlek och radavstånd inne i resekortet.
   Svar: _ja / nej / annat_

6. **Bekräftelse vid "Avsluta resan" och "Res från början":**
   Rekommendation: "Res från början" kräver en bekräftelse, eftersom den raderar framsteget. "Avsluta resan" kräver ingen, eftersom framsteget sparas och resan kan fortsätta.
   Svar: _ja / nej / annat_

7. **`s=` i en delad länk till en resa:**
   Rekommendation: ignorera `s=` helt för resor (länken öppnar alltid startkortet, och sparat framsteg erbjuds som "Fortsätt där du var"). Enklast och kan inte hoppa över uppgifter.
   Svar: _ja / nej / annat_

8. **Lagring på delade skolenheter:**
   Rekommendation: spara lokalt i `hg-resa`, men med **Res från början** som förstaval och **Fortsätt där du var** som separat val.
   Svar: _ja / nej / annat_

9. **Passmärket** som gränssnitt (märke med turens titel på slutkortet), utan datafält och utan bild i första versionen.
   Rekommendation: ja.
   Svar: _ja / nej / annat_

10. **Barnprovet före bygge:** skisserna från #2624 är gjorda för 7–8 år och ska ses över för 9–10 år, och sedan provas av ett barn i 9–10-årsåldern tillsammans med en vuxen innan någon kod skrivs. Vem gör provet, och räcker ett barn?
    Rekommendation: ja, provet krävs före punkt 2 i byggordningen. Du (eller en vuxen du väljer) gör det med minst ett barn på skisserna; en agent uppdaterar först skisserna och skriver ett kort provprotokoll med frågor att ställa. Inga personuppgifter om barnet skrivs i repot.
    Svar: _ja / nej / annat_

11. **Byggordningen** ovan (format och tester först, sedan spelare, lagring och talsyntes, sist den riktiga resan; ingen release förrän allt är klart och provat).
    Rekommendation: ja.
    Svar: _ja / nej / annat_
