# Odlad mark ur HYDE (#8): bygg smalare

**Datum:** 2026-12-02. DasKrokodil skrev "Gör som rekommenderat" i en kommentar till PR [#2687](https://github.com/DasKrokodil/historia-globen/pull/2687) klockan 08:50 UTC.

**Underlag:**
- förstudien [2026-12-02-forstudie-hyde-odlingsmark.md](../granskningar/2026-12-02-forstudie-hyde-odlingsmark.md), med avsnittet "Rekommendation till DasKrokodil" och listan "Beslut som behövs från DasKrokodil";
- expertgranskningen av läraren, UX och tillgänglighet, arkitekten och historikern, sammanfattad i rapportens avsnitt 6;
- [beslutet 2026-12-02 om version 9](2026-12-02-version-9-efter-kallsokningen.md), punkt 2.

## Beslut

Lagret byggs smalare, enligt rapportens rekommendation.

1. **Lagret:** odlad mark visas som ett märkt bildlager i det befintliga bildlagret (bildlager v2, #1325) med namnet "Odlad mark (uppskattning)". Märkningen "Modellerad uppskattning (HYDE 3.2)" står i radens `note` och i teckenförklaringens rubrik.
2. **Data:** HYDE 3.2.1 används. Lagret visar närmaste steg utan toning mellan stegen, i grova klasser och nedtonat före 1 e.Kr.
3. **Inget bete i första versionen**, och **inget steg för 8000 f.Kr.**
4. **Kreditering** enligt CC BY 3.0. Båda licenserna (CC0 på DANS-posten, CC BY 3.0 i readme och artikeln) skrivs i `data/sources.json` med "Källorna skiljer sig".
5. **HYDE 3.3** tas upp först när filerna och dokumentationen går att läsa.

## Tolkat av dirigenten, DasKrokodil kan ändra

Rekommendationen svarade inte uttryckligen på de här punkterna i beslutslistan. Dirigenten har tolkat dem så här:

- **Punkt 3:** skivan 4000 f.Kr. börjar −4499. Inget extra steg för 5000 f.Kr.
- **Punkt 4:** klassen 1–5 % stryks för odling, enligt UX och tillgänglighet och WCAG 1.4.11.
- **Punkt 5:** stegen 1900 och 1950 läggs till. Rekommendationen säger "eventuellt", men stegen är billiga och arkitekten vill ha dem.
- **Punkt 6:** jordbruksperioden i `data/perioder.json` och händelser med källa om jordbrukets början ska finnas senast när lagret släpps.

## Bygget kräver också (från expertgranskningen)

- `swatch` för odling i `schemas/bildlager.schema.json` och en CSS-klass för den.
- `caveat` på fem språk på varje skiva.
- Märkningen ska vara minst 12 px och synas även när teckenförklaringen är ihopfälld på mobil.
- Klasserna ska ha ord för skärmläsare.
- Ett webbläsartest för skiva och år.
- En skärmbild i 400 px.
- `data/utkast/hyde/` rensas i bygg-PR:en.

## Varför

Förstudien visade att odlad mark från 4000 f.Kr. till 2000 stämmer med källans tabeller och blir billig att visa i det befintliga bildlagret. Betet och steget 8000 f.Kr. är svagare än resten och skulle ge falsk säkerhet. Alla fyra experterna rekommenderade bygg smalare eller godkände med krav.

## Berör

- issue #8
- [docs/granskningar/2026-12-02-forstudie-hyde-odlingsmark.md](../granskningar/2026-12-02-forstudie-hyde-odlingsmark.md)
- `schemas/bildlager.schema.json`
- `data/bildlager.json`
- `data/sources.json`
- `css/style.css`
