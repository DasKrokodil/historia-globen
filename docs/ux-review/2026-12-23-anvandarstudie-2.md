# Användarstudie 2: teman, namn och omkörningar (#4103)

**Datum:** 2026-12-23. **Underlag:** 13 blinda körningar mot `main` samma dag.

## Kort svar
Sidans idé går hem: jämförelsen Eiffeltornet och Nintendo samma år fick beröm av fyra personor. Det som mest står i vägen är att saker man trycker på inte svarar, och att teman blir röriga.

1. **Rätta tre fel:** "Gör ett uppdrag" startar inget (#4608), pennan vid årtalet går inte att trycka på (#4609) och Samtidigt i mobil visar ingen händelse när den öppnas (#4610).
2. **Besluta om teman:** globen bör följa med till varje händelse (#4611).
3. **Behåll namnet Händelser** och byt raden under Lager (#4356).

## Vad som testades
Testpersonerna är agenter som spelar besökare, **inte riktiga människor**. De ser bara skärmbilder och vet inget om hur sidan är byggd.

| Del | Körningar | Fråga |
|---|---|---|
| Namntest | 3 personor × 2 varianter | Är "Markörer" tydligare än "Händelser"? Förstår man rubriken Lager? |
| Teman | Amira (dator 1366), Stig (iPhone 13) | Går det att följa ett tema? |
| Omkörningar | Maria, Tuva och den rastlösa (iPhone 13), Ida (iPad), Anna (tyska, dator) | Vad stör efter ändringarna sedan 2026-12-20? |

Benchmarken mot andra webbplatser, den andra delen av #4103, gjordes [2026-12-20](../granskningar/2026-12-20-benchmark-globar-tidslinjer-spel.md). Den här omgången kompletterar [den stora granskningen samma dag](2026-12-20-stor-anvandargranskning.md) och ersätter den inte.

**Hur säkra fynden är:** *uppmätt* betyder att felet har upprepats två gånger i webbläsaren utan agent. *Bekräftat i text eller kod* betyder att källfilen visar det. *Hypotes* betyder att bara personorna har sagt det.

## Rangordnad lista

| # | Fynd | Vilka | Säkerhet | Vart det går |
|---|---|---|---|---|
| 1 | "Gör ett uppdrag" i Kom igång öppnar inget | Ida gav upp | Uppmätt | #4608 |
| 2 | Samtidigt i mobil öppnas utan en enda hel händelserad | Karin, Lova, Maria, rastlös | Uppmätt | #4610 |
| 3 | I ett tema står globen kvar vid första händelsen | Stig | Uppmätt | #4611 (beslut) |
| 4 | För många rutor när ett tema öppnas (4 på dator, 5 på mobil) | Amira, Stig | Hypotes | #4611 (beslut) |
| 5 | Pennan vid årtalet svarar inte | Anna, rastlös | Uppmätt | #4609 |
| 6 | Introt säger "knappen Teman", som inte syns i mobil och på surfplatta | Maria, Ida, Tuva, Stig | Bekräftat i text | #4608 |
| 7 | "Läs kortet nedanför" när kortet är hopfällt | alla på mobil och iPad | Känt sedan tidigare | #4571 |
| 8 | Tyskt datum, `14.07.1789`, tas inte emot | Anna | Bekräftat i kod | #4612 (beslut) |
| 9 | Tom glob efter "Utforska fritt" | Maria, Ida, Tuva | Hypotes; följer startvalet 2026-12-10 | Se nedan |
| 10 | Siffrorna går inte ihop: 74, 54, 34, "Hände 1", "Pågick då 20" | flera | Hypotes | #3641 |
| 11 | Ord som inte förstås: "I bild", "±50 år", "25/s", "Förval ändrat" | flera | Hypotes | #3641 |
| 12 | Religioner-rutan täcker kartan i vyn Makt och gränser | Mehmet, Lova | Hypotes | Bara här |
| 13 | Liten text i teckenförklaringen | flera | Hypotes | Bara här |

### Ser ut som fel men är beslutat
- **Samtidigt tänder Händelser och lämnar dem på** (alla sex i namntestet, Stig). Så ska det vara enligt [#4177](../beslut/2026-12-20-samtidigt-slar-pa-handelser-4177.md) och [#4202](../beslut/2026-12-20-samtidigt-vaxel-4202.md).
- **"Från 1889 · Tillbaka" ligger kvar efter Börja om** (Amira, Stig, rastlös). Det är avsiktligt enligt koden.
- **Händelser är av från start.** #4202 ville pröva det igen i nästa test. Tre av fem i omkörningarna mötte en tom glob efter introt. Det talar för att tända Händelser när introt avslutas, men det är för lite för att ändra beslutet.

## Namntestet (#4356)

| Fråga | "Händelser" (i dag) | "Markörer" (förslag) |
|---|---|---|
| Valde rätt knapp först | 3 av 3 | 2 av 3 |
| Ville behålla ordet | – | 0 av 3 |

Alla sex förstod att de hamnat rätt i Lager tack vare raden under rubriken, men alla tre som såg ordet "Förval" klagade på det. Raden är därför bytt till "Välj vad kartan ska visa". Två saker lurade personorna i båda varianterna: "av" på knappen lästes på olika sätt, och jordglobsikonen för språk togs för kartan.

## Det som är roligt och ska behållas
- Eiffeltornet och Nintendo i introt (Maria, Ida, Tuva, Stig).
- Korten "Visste du?" med bilder, till exempel om Mansa Musa.
- "Lämna Följ" tar en tillbaka med ett tryck.
- Det går att byta språk mitt i en tur utan att tappa platsen.
- Börja om frågar först.
- Källorna står vid händelsen.

**Riktningen framåt:** personorna vill ha mindre åt gången, inte mindre innehåll. För teman betyder det en ruta med rubrik, kort text, bild och Nästa, medan globen vrider sig dit. Källknappen ska finnas kvar i den rutan.

## Begränsningar
- 13 körningar, en per persona och variant. Namntestet visar en riktning, inte statistik.
- Bara Chromium med emulerade enheter. Ingen riktig telefon, Firefox eller Safari.
- Platt vy, regionkort och Jämför hade inga egna uppgifter i den här omgången, och kollisionskartan kördes inte om.
- Personornas funderingar under "Att kolla" i loggarna är **frågor om fakta, inte konstaterade fel**. De ska till historikern vid nästa granskning före release.

## Underlag
Loggar och mätningar ligger i [persona-omgang-2026-12-23/](persona-omgang-2026-12-23/) (`namn-a` är dagens namn, `namn-b` de föreslagna). Inga konsolfel i någon körning, och ingen agent läste filer utanför sin mapp. Personakorten finns i [personer/](personer/).
