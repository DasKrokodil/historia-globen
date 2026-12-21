# 2026-12-21: Panelmall, tre knapptyper och kaffeknappen i Mer (#4210)

- **Datum:** 2026-12-21
- **Beslutat av:** DasKrokodil, beslut 9 i [designgranskningen 2026-12-20](2026-12-20-designgranskning-tio-beslut.md) ("Ja till alla 10"). Den här filen beskriver hur beslutet byggdes (GD-02, GD-11, ID-08, MD-17, T-12).

## Vad som gäller nu

- **Panelmall** för Samtidigt, Teman, Sök och följ, Turer, Lager, Hjälp och Inställningar (och de andra korten som är Hjälp-kort: För lärare, Om projektet, Om dina uppgifter, Dagens citat):
  - bredd `--panel-w` (400 px) i datorbredd, så alla har samma vänsterkant (x 864 vid 1280 px; förut sju olika, 790-924);
  - en yta: `--panel-bg` med ram `1px solid var(--line)` och samma skugga;
  - en rubrikstil: IM Fell English, `--fs-4`, med en avdelare under;
  - samma kryss: en ring på 32 px med 44 px tryckyta, 11 px från överkanten och 12 px från högerkanten.
- **Samtidigt byter yta.** Panelen var pergament med guldram (#1317). Den har nu den mörka panelytan som de andra sex. Faktarutan och Visste du?-kortet behåller sitt pergament som läsytor. Färgerna är kvar som `--pn-*`; kontrasterna står i `tests/panelens-farger.test.mjs`. Vill DasKrokodil ha tillbaka pergamentet i Samtidigt är det en ändring av `.panel`-blocket i `css/style.css`.
- **Lager får en rubrik** ("Lager", samma text som knappen, ingen ny gränssnittstext) som de andra panelerna.
- **Tre knapptyper:** primär (fylld mässing; en stil i stället för fem: Följ, Gå, Skicka, Börja, Fortsätt), sekundär (ramad, `.chip-btn`) och tertiär (mässingslänk med understrykning, `.link-btn`). Klasserna `.btn-primary`, `.btn-secondary` och `.btn-tertiary` finns för nya knappar.
- **Kaffeknappen** finns bara i Mer (dator och mobil). Knappen efter Mer i toppraden är borttagen, och med den den tredje knappraden i 761-1350 px bredd.
- **Brödtext i Instrument Sans (T-12):** `.layer-note`, `.focus-note` och Källors statusrader står i Instrument Sans, minst 14 px. IBM Plex Mono är kvar för årtal och metadata.

## Inte med

- Menygruppernas namn (ID-08, ID-16): görs i #4261.
- Låga fönster (liggande telefon, höjd 480 px eller lägre): där gäller #4204 och de äldre reglerna; mallens yta, rubrik och kryss gäller inte där.

## Samtidigt i mörk yta
DasKrokodil 2026-12-21: "Behåll mörk bakgrund i Samtidigt". Samtidigt-panelen har alltså mörk yta, som de andra panelerna, i stället för pergament (#1317). Faktarutan och kortet Visste du? har kvar sitt pergament.
