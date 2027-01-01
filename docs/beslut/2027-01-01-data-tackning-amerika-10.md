# Täckning för Amerika, omgång 10 (#3846)

Beslutat på delegerat ok: DasKrokodil 2026-12-16 ("gör som rekommenderat"), bekräftat 2026-12-28 ("gör enligt rekommendationerna"). Rekommendationen i #3761 följs.

## Beslut

Elva amerikanska regioner får tjugo nya händelser (räknat med `tools/regioner_tackning.py` 2027-01-01). Fyra regioner går från tre till fem: Mato Grosso, Moquegua, Nunavut och Castries. Sju tunna regioner (högst två perioder eller minst hälften krig) är inte längre tunna: South Carolina, Haitis Nord, Bogotá, Guanajuato, Morelos, Missouri och North Carolina. Ingen ny händelse är ett krig.

Kategorier: civilisationer 6, kultur 6, ekonomi 2, katastrofer 2, människan 1, upptäckter 1, vetenskap 1, sport 1, krig 0.

Alla källor är öppnade 2027-01-01. Status är `source-checked`, utom Dizzy Gillespie som är `two-sources` (South Carolina Encyclopedia och engelska Wikipedia).

## Källa per händelse

| Region | Händelse (id) | År | Källor (`data/sources.json`) | Status |
|---|---|---|---|---|
| Mato Grosso | `santa-elina-hangsmycken-av-jattesengangare` | omkring 25 000 f.Kr. | `rspb-santa-elina-2023`, `wp-santa-elina` | source-checked |
| Mato Grosso | `cuiaba-guldet-1719` | 1719 | `wp-cuiaba` | source-checked |
| Moquegua | `mariategui-fods-1894` | 1894 | `wp-mariategui`, `wp-moquegua` (koordinat) | source-checked |
| Moquegua | `quellaveco-gruvan-2022` | 2022 | `wp-quellaveco` | source-checked |
| Nunavut | `frobisher-nar-baffinon-1576` | 1576 | `wp-martin-frobisher`, `wp-frobisher-bay` (koordinat) | source-checked |
| Nunavut | `nunavut-bildas-1999` | 1999 | `wp-nunavut` | source-checked |
| Castries | `fransmannen-vid-carenage-1650` | 1650 | `wp-castries` | source-checked |
| Castries | `julien-alfred-os-guld-2024` | 2024 | `wp-julien-alfred`, `wp-paris-2024-100m-women`, `wp-castries` (koordinat) | source-checked |
| South Carolina | `dizzy-gillespie-fods-1917` | 1917 | `scencyclopedia-gillespie`, `wp-dizzy-gillespie`, `wp-cheraw` (koordinat) | two-sources |
| Nord (Haiti) | `cap-francais-grundas-1670` | 1670 | `wp-cap-haitien` | source-checked |
| Nord (Haiti) | `cercle-des-philadelphes-1784` | 1784 | `wp-cercle-des-philadelphes` | source-checked |
| Nord (Haiti) | `henri-christophe-kung-1811` | 1811 | `wp-henri-christophe`, `wp-cap-haitien` | source-checked |
| Nord (Haiti) | `citadellen-och-sans-souci-varldsarv-1982` | 1982 | `unesco-national-history-park-haiti` | source-checked |
| Bogotá | `bogota-grundas-1538` | 1538 | `wp-bogota` | source-checked |
| Guanajuato | `chupicuaro-kulturen` | omkring 500 f.Kr.–300 | `wp-chupicuaro` | source-checked |
| Guanajuato | `diego-rivera-fods-1886` | 1886 | `wp-diego-rivera` | source-checked |
| Morelos | `chalcatzingo-hugger-reliefer` | omkring 900–500 f.Kr. | `wp-chalcatzingo` | source-checked |
| Morelos | `jordbavningen-i-puebla-och-morelos-2017` | 2017 | `wp-puebla-2017`, `wp-axochiapan` (koordinat) | source-checked |
| Missouri | `st-louis-grundas-1764` | 1764 | `wp-st-louis` | source-checked |
| North Carolina | `orkanen-helene-i-north-carolina-2024` | 2024 | `wp-helene-north-carolina`, `wp-asheville` (koordinat) | source-checked |

Licenser: Wikipediasidorna är CC BY-SA 4.0, artikeln i Proceedings of the Royal Society B är CC BY 4.0. UNESCO:s sida och South Carolina Encyclopedia är bara länkade som källor. Ingen text är kopierad.

## Platser som inte är källans punkt rakt av

- **St. Louis:** Natural Earth 1:10m lägger artikelns koordinat (38.627, -90.198) i Illinois. Markören är flyttad cirka 1 km västerut till -90.21, med `locationPrecision: region`.
- **Santa Elina:** artikeln anger longituden 56°46′93″ V, vilket inte är en giltig sekundangivelse. Markören är ungefärlig (-56.78, -15.46), `locationPrecision: region`.
- **Frobisher, Nunavut, Christophe, jordbävningen och Helene:** ungefärlig plats, `locationPrecision: region`.
- **Julien Alfred:** markören står i hemstaden Castries, loppet gick i Paris. Det står i `place`.

## Källkonflikter

- **Cuiabá:** 1719 räknas som grundår, den formella grundningen var 1 januari 1727. Står i `note`.
- **Chupícuaro:** dateringarna skiljer sig (500 f.Kr.–300, 400 f.Kr.–200, eventuellt från 800 f.Kr.). Står i `note`.
- **Santa Elina:** hur tidigt människor kom till Amerika är omdiskuterat. Står i `note`.
- **Puebla 2017:** Mexikos och USA:s seismologer anger olika epicentrum. Står i `note`. Dödstalet i artikeln är 361 respektive 370, så texten säger "över 360".
- **Castries namnbyte:** artikeln anger både 1756 och 1785. Texten anger inget år.

## Gick inte att öppna

- The Canadian Encyclopedia och IBGE svarade 403, Dictionary of Canadian Biography tog för lång tid. Ingen händelse bygger på dem, så Frobisher och Nunavut har bara Wikipedia.
- Wikipedia svarade 429 vid snabba hämtningar. Sidorna hämtades om med pauser. Alla källor i tabellen är öppnade.

## Valdes bort

- **La Navidad** (Haiti): artikeln lägger platsen i departementet Nord-Est, inte Nord.
- **Nacional (Dominikanska republiken):** väntar på historikerns val av en `major` (se omgång 9). Orört.

## Frågor till historikern

1. Nacional: vilken händelse ska vara `major` när Santo Domingo 1496/1498 och Montesinos predikan 1511 byggs?
2. Santa Elina: räcker artikeln i Proceedings of the Royal Society B tillsammans med Wikipedia för `two-sources`? Den står som `source-checked`, eftersom Wikipedia bygger på samma forskargrupp.
3. Cuiabá: är 1719 rätt år, eller ska 1727 stå?

## Kvar

Texas har fem händelser men bara två perioder (tunn). Den fick inte plats under taket på 20.
