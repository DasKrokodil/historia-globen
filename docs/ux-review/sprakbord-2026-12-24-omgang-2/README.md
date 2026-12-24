# Språklabbet, omgång 2: träd där orden trycks fram (#4697)

2026-12-24. I [första omgången](../sprakbord-2026-12-24/README.md) var det svårt att välja. DasKrokodil gillar trädet (A1, B2) för att det är tydligt, men stjärnkartan (A2, B1) är roligare att titta på. Här är tre nya alternativ som förenar dem: ett träd där man trycker fram orden ett och ett. Alla är körbara skisser med de riktiga orden och källorna. Appen är inte ändrad.

## Rekommendation

**Bygg C1 Rötterna, med två detaljer från C2.** Det är den enda av skisserna som är både ett tydligt träd och en bild man vill titta på. Familj, gren och språk går att följa med ögat, och stjärnbilden växer fram när man trycker.

Ta med från C2:

- **Förklaringen väntar.** I C1 berättar texten om *hund* att *chien* är släkt innan man har hittat *chien*. C2 frågar först: "Läs den ändå".
- **Prickarna under ordvalet** som visar hur många ord man har hittat.

Vill du ha något enklare och säkrare är **C2** bäst. C3 är roligast att utforska men svårast att känna igen som träd.

## De tre alternativen

| Alternativ | Idé | Starkast | Svagast | Byggkostnad |
|---|---|---|---|---|
| **C1 Rötterna** | Språken är ett rotsystem, orden slår ut till stjärnor i rotspetsarna | Vackrast, och trädet är ändå tydligt | Djupet kan läsas som tid | medel till stor |
| **C2 Tänd trädet** | Klammerträdet från A1 på natthimmel, orden tänds som stjärnor | Lättast att förstå, trädet står still | Lite tomt innan man har tryckt | medel till stor |
| **C3 Följ tråden** | Trädkronan sedd uppifrån, man går från ord till ord | Mest överraskande | Mer att läsa, mindre likt ett träd | stor |

I alla tre är språkens släktskap dämpade grenar, rötter eller klamrar, och ordens släktskap ljusa linjer mellan stjärnor. "Visa alla" finns för den som inte vill leka. Finska har ett eget träd.

Formgivarnas egna motiveringar: [c-grafisk.md](c-grafisk.md) (C1) och [c-interaktion.md](c-interaktion.md) (C2 och C3).

## Bilder

Ordet är *hund*. Först när några ord är framme, sedan när alla är det.

### C1 Rötterna

| Dator | Mobil |
|---|---|
| <img src="bilder/c1-rotterna-delvis-dator.webp" width="560" alt="C1 Rötterna, några ord framme på dator"> | <img src="bilder/c1-rotterna-delvis-mobil.webp" width="200" alt="C1 Rötterna, några ord framme på mobil"> |

| Dator | Mobil |
|---|---|
| <img src="bilder/c1-rotterna-allt-dator.webp" width="560" alt="C1 Rötterna, alla ord framme på dator"> | <img src="bilder/c1-rotterna-allt-mobil.webp" width="200" alt="C1 Rötterna, alla ord framme på mobil"> |

Fler lägen: Start ([dator](bilder/c1-rotterna-start-dator.webp), [mobil](bilder/c1-rotterna-start-mobil.webp)); Lånet valt ([dator](bilder/c1-rotterna-lan-dator.webp), [mobil](bilder/c1-rotterna-lan-mobil.webp)); Ordet stjärna ([dator](bilder/c1-rotterna-stjarna-dator.webp), [mobil](bilder/c1-rotterna-stjarna-mobil.webp)); Uttal ([dator](bilder/c1-rotterna-ljud-dator.webp), [mobil](bilder/c1-rotterna-ljud-mobil.webp)).

### C2 Tänd trädet

| Dator | Mobil |
|---|---|
| <img src="bilder/c2-tand-tradet-delvis-dator.webp" width="560" alt="C2 Tänd trädet, några ord framme på dator"> | <img src="bilder/c2-tand-tradet-delvis-mobil.webp" width="200" alt="C2 Tänd trädet, några ord framme på mobil"> |

| Dator | Mobil |
|---|---|
| <img src="bilder/c2-tand-tradet-allt-dator.webp" width="560" alt="C2 Tänd trädet, alla ord framme på dator"> | <img src="bilder/c2-tand-tradet-allt-mobil.webp" width="200" alt="C2 Tänd trädet, alla ord framme på mobil"> |

Fler lägen: Start ([dator](bilder/c2-tand-tradet-start-dator.webp), [mobil](bilder/c2-tand-tradet-start-mobil.webp)); Byte av ord ([dator](bilder/c2-tand-tradet-byte-dator.webp), [mobil](bilder/c2-tand-tradet-byte-mobil.webp)); Uttal ([dator](bilder/c2-tand-tradet-ljud-dator.webp), [mobil](bilder/c2-tand-tradet-ljud-mobil.webp)).

### C3 Följ tråden

| Dator | Mobil |
|---|---|
| <img src="bilder/c3-folj-traden-delvis-dator.webp" width="560" alt="C3 Följ tråden, några ord framme på dator"> | <img src="bilder/c3-folj-traden-delvis-mobil.webp" width="200" alt="C3 Följ tråden, några ord framme på mobil"> |

| Dator | Mobil |
|---|---|
| <img src="bilder/c3-folj-traden-allt-dator.webp" width="560" alt="C3 Följ tråden, alla ord framme på dator"> | <img src="bilder/c3-folj-traden-allt-mobil.webp" width="200" alt="C3 Följ tråden, alla ord framme på mobil"> |

Fler lägen: Start ([dator](bilder/c3-folj-traden-start-dator.webp), [mobil](bilder/c3-folj-traden-start-mobil.webp)); Byte av ord ([dator](bilder/c3-folj-traden-byte-dator.webp), [mobil](bilder/c3-folj-traden-byte-mobil.webp)); Uttal ([dator](bilder/c3-folj-traden-ljud-dator.webp), [mobil](bilder/c3-folj-traden-ljud-mobil.webp)).

## Vad rekommendationen kostar att bygga

Medel till stor, helst i tre pull requests bakom samma provläge:

1. **Data:** familj och gren per språk med Glottolog som källa, och en beslutsfil. Det ändrar datamodellen, men du har redan sagt ja till trädet i #4698.
2. **Rötterna:** en ny modul som ritar rotsystemet och ny CSS. Panelen är 560 px bred i dag och behöver bli minst 1 040 px på dator. Annars visas mobilformen.
3. **Orden:** tryck fram ord, linjerna, förklaringen som väntar och prickarna. Nya texter på fem språk.

Rötterna ritas i kod. Inga bildfiler och inga nya beroenden behövs.

## Att lösa i bygget av C1

- **Djupet är inte tid.** Det står i dag under bilden. Prova på några personer om de ändå läser det så, och flytta i så fall upp texten.
- **Ordet stjärna:** alla linjer utgår från svenskan på dator, som om den vore ursprunget. Linjerna bör dras på ett annat sätt. På mobil saknas linjen till hindi tills franskan är framme.
- **Smårötterna** är bara dekoration, men kan tas för språk utan namn. De kan göras svagare.
- **Fler språk** måste placeras för hand. Datorn rymmer ungefär nio.
- **Fler ord** påverkar inte trädet, men vid cirka 20 behöver ordvalet delas i ämnen.
- **Ryska och hindi** saknas i sajtens typsnitt och ser olika ut på olika enheter.

Lånelinjen från *собака*, som gick till *chien* i några skisser förra omgången, pekar nu på hela gruppen i alla tre.

## Kontrollerat och inte kontrollerat

- **Kontrollerat i Chromium, 1280 och 400 px:** alla sju orden, ingen sidledsrullning, tryckytor minst 44 px, inga konsolfel, inga externa anrop, ingen animation med minskad rörelse, tangentbord och kontrast.
- **Inte kontrollerat:** riktig skärmläsare, riktig telefon, Safari och Firefox, riktiga användare, andra språk än svenska och skisserna inne i appens dialogruta.

## Köra skisserna själv

I repots rot, `python3 -m http.server 8123`, och öppna sedan:

```
http://localhost:8123/docs/ux-review/sprakbord-2026-12-24-omgang-2/c1-rotterna.html
http://localhost:8123/docs/ux-review/sprakbord-2026-12-24-omgang-2/c2-tand-tradet.html
http://localhost:8123/docs/ux-review/sprakbord-2026-12-24-omgang-2/c3-folj-traden.html
```
