# Provläge på dev, aldrig i produktion (#4458)

**Datum:** 2026-12-23

## Beslut
Nya idéer byggs på `main` bakom URL-parametern `?prova=<namn>` (flera: `?prova=a,b`), av som standard. Den fungerar bara i bygget för dev (`CF_PAGES_BRANCH=main`, eller `INKLUDERA_PROVLAGE=1` lokalt och i CI) och ignoreras helt i produktion: källträdet har `PROVLAGE = false`, bara `scripts/provlage.py` sätter `true` i `dist/`, och `scripts/validate-site.py` underkänner ett produktionsbygge där den är på. Ett påslaget prov märks på sidan ("Provläge: … · Stäng av"), sparas inte och följer inte med i delade länkar, utom när ett provläges egen länk behöver det för att kunna provas.

## Varför
DasKrokodil är den enda som provar och gör det på telefonen mot dev. Standardvyn och produktionen ska vara oförändrade tills han har sagt ja.

## Berör
`js/prova.js`, `js/prova-bygge.js`, `scripts/provlage.py`, `scripts/build-site.sh`, `scripts/validate-site.py`; #4456, #4459; mönstret från [beslutet 2026-12-17](2026-12-17-provdata-for-flodet-pa-dev-aldrig-i-produktion.md).
