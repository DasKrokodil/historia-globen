# Turen om Pangea: egen liten turspelare i jordens läge (#1520)

Beslutat på delegerat ok: DasKrokodil 2026-12-23 (#4497, spår N1). Syns bara i provläget `?prova=jorden` tills DasKrokodil har godkänt.

**Datum:** 2026-12-23 · **Del av:** #1520, #397 · Följer [domänvakten 2026-12-19](2026-12-19-jordens-lage-domanvakten-3779.md), som sa att Pangea-turen får en egen ingång.

## Beslut
1. **Egen spelare, `js/ui/jordens-tur.js`.** Den vanliga turspelaren räknar i människans år, öppnar händelser och väljer lager som inte finns i jordens läge. Den förblir avstängd där (`store.canEnter`), och ingen av de 33 befintliga turerna ändras. Den nya spelaren är ett kort i jordens panel som sätter tiden (`ma`) genom samma spelare som reglaget.
2. **Eget format, `data/turer/jordens/<id>.json`** (`historia-globen/jordens-tur@1`): stegen har `ma` i stället för `at`. Resten följer turformatet: `status`, `sources`, `question` och `answer`, och lärarfälten i `lesson`. `earthTourProblems` kontrollerar formatet i `tests/jordens-tur.test.mjs`. Turen står inte i `data/turer/index.json`, så den syns inte i menyn Turer.
3. **Kartan rör sig mellan stegen** (cirka 2,4 sekunder), så att man ser kontinenterna glida isär. Vid lugnt läge och `prefers-reduced-motion` hoppar den.
4. **Tiderna är kartkällans egna steg** (300, 250, 200, 180, 65 och 0), så att kartan och avläsningen alltid visar samma tid. De noggrannare åldrarna står i texten.
5. **Knapparnas ord** kommer ur `labels` i `data/turer/index.json`, samma som i de andra turerna. Inga nya gränssnittstexter behövdes.

## Fakta och källor
Turen är `source-checked`. Alla källor fanns redan i `data/sources.json`. Dessa öppnades igen 2026-12-23:
- Nance 2022: Pangea cirka 325–200 miljoner år sedan, den senaste i en rad superkontinenter; Rodinia cirka 950–800; antal och tidpunkter dåligt bestämda. Stöder alltså att Pangea inte var den första.
- Correia och Murphy 2020: oenigheten om hur Gondwana och Laurasia satt ihop, och växtfossilen från 307–299 miljoner år sedan.
- Eagles och Eisermann 2020: sydvästra Gondwana 182–177 miljoner år sedan, och den senare delningen i väst och öst.
- Oliveira m.fl. 2023: trias–jura-utdöendet och den föreslagna orsaken.
- Skolverket, geografi i Lgr22, årskurs 7–9.

Uppgifterna om perm–trias och krita–paleogen följer `data/jordens/handelser.json`, som redan är källkontrollerad. Påståenden om vad som syns på kartan är jämförda med kustskivorna. Orsaker till utdöenden skrivs alltid "föreslagen orsak".

## Inte med
- Turen står inte i adressfältet: en länk kan inte öppna ett visst steg än.
- Utskrift av elev- och lärarblad.
- Pangaea och Gondwana som egna händelser (#4515).
