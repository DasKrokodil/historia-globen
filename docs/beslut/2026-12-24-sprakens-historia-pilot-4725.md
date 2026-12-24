# Språkens historia som eget läge: pilot med fyra sätt att titta (#4725)

**Datum:** 2026-12-24

DasKrokodil ville inte börja med engelskan utan bad om förslag från en språkhistoriker ([förstudien](../forstudier/2026-12-24-sprakens-historia-vyer.md)). Han gillade flera av dem, och sa ja till en pilot som kombinerar fyra.

## Beslut

1. **Ett läge, fyra vyer, en i taget:** Röster (när och var ett språk går att läsa), Släktingar (trådar mellan avlägsna släktspråk), Möten (nya språk ur möten) och Ensamma (språk utan känd släkting). "Samma språk, två kartor" väntar.
2. **Skilt från Språklabbet.** Labbet handlar om enskilda ord. Det här läget handlar om språk, i tid och på karta.
3. **Ny datafil `data/sprak.json`**, med källa för varje post.
4. **Eget mörkt klot i en dialog**, som månens klot (#4685). Jordgloben, dess lager och dess år rörs inte. Dialogen har därför ett eget tidsreglage. Blir läget kvar efter piloten ska det prövas om tiden i stället ska vara tidslinjens, eftersom ett tidsläge annars styr allt.
5. **Mörker är inte tystnad.** Tre platser i mörkret går att trycka på och säger att språk talades där. Röster visar språk som först skrevs före 1800.
6. **Släktingar har inget tidsreglage**, eftersom trådarna är desamma hela tiden. Tiderna står i korten.
7. **Provläge:** `?prova=sprakhistoria`.

## Att pröva
Tror någon att mörkret var folktomt, eller att det första ljuset är världens äldsta språk? Då måste formen ändras.

## Berör
`js/sprakhistoria.js`, `js/sprakhistoria-klot.js`, `css/style.css`, `data/sprak.json`, `schemas/sprak.schema.json`, `scripts/validate-site.py`, `scripts/build-site.sh`; #4699, #4697.
