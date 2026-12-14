# Terräng ur GEBCO: omgång 4, Gästrikland, Uppland, Västmanland, Hälsingland och Härjedalen (2026-12-11, del av #3019)

Uppföljning av [omgång 3](2026-12-11-terrang-gebco-landskap-omgang-3-3019.md). DasKrokodil svarade "ta nästa" efter att omgång 3 slagits ihop. Samma verktyg, källa (`gebco-2026`), skuggning (höjdlägesfaktor 8) och marginal som förut. Skillnaden mot omgång 1–3: dessa landskap ligger helt eller delvis **norr om 60° N**, som omgång 3 sköt upp till en kontroll av källan.

## Kontroll av källan norr om 60° N

- GEBCO:s egen sida om rutnätet (lästes 2026-12-11): söder om 60° N är landet SRTM15+ V2.8; norr om 60° N kommer det "largely" ur IceBridge BedMachine Greenland (Grönland), Svalbards terrängmodell, **GMTED2010** och GSHHG. För Sverige är det i praktiken GMTED2010.
- GMTED2010 (USGS, DOI 10.5066/F7J38R2N): USGS EROS-sida (läst 2026-12-11) märker produkten "Sources/Usage: Public Domain" och ger den i 30, 15 och 7,5 bågsekunder; sidan säger också att täckningen är svag norr om 60° N "that lack good elevation data". Själva källistan (OFR 2011-1073 och GMTED:s metadata) gick inte att läsa härifrån (403 och 404), så vilka inmatningsdata GMTED använder över Sverige är inte kontrollerat. Licensen för GEBCO som helhet är oförändrad: public domain, bearbetning och kommersiell användning tillåten, källan ska anges (användarvillkoren, 2026-12-11).
- Mätning i data: över 60° N (14–16° E) ändrar GEBCO inte karaktär märkbart i gradienten, men reliefen är något mjukare (andraderivatan i förhållande till lutningen är cirka 30 % lägre än strax söder om gränsen), vilket stämmer med en grövre källa. Ingen synlig kant i de skuggade bilderna.
- Källposten `gebco-2026` och README:s licensavsnitt säger nu uttryckligen att norr om 60° N kommer landet ur andra källor och att reliefen där är mjukare.

## Beslut

1. **Fem landskap:** Gästrikland, Uppland, Västmanland, Hälsingland och Härjedalen (de fem minsta som återstod). Skivornas rutor överlappar grannarna delvis (tillåtet, #3018) och `groundSliceFor` väljer landskapets egen skiva (#3342). Noten på raden "terrang" nämner dem på fem språk.
2. **Kvar:** Medelpad, Värmland, Västerbotten, Ångermanland, Dalarna, Jämtland, Norrbotten och Lappland. Norrbotten (cirka 4,4 miljoner celler) och Lappland (cirka 13 miljoner) är större än taket i GEBCO-läget (4 miljoner celler per hämtning, `GEBCO_MAX_CELLS`) och kräver att verktyget delar hämtningen eller att skivan görs mindre än 240 bildpunkter per grad; det är en egen ändring.

## Storlek

| Landskap | Bild | Avkodad | Bildpunkter per grad |
|---|---|---|---|
| Gästrikland | 722 × 417 | 1,1 MiB | 240 |
| Uppland | 1200 × 644 (liten 800 × 429) | 2,9 MiB (liten 1,3) | 226 |
| Västmanland | 1200 × 530 (liten 800 × 353) | 2,4 MiB (liten 1,1) | 228 |
| Hälsingland | 1200 × 571 (liten 800 × 381) | 2,6 MiB (liten 1,2) | 211 |
| Härjedalen | 1200 × 572 (liten 800 × 381) | 2,6 MiB (liten 1,2) | 203 |

Alla är långt under det största på listan (5,4 MiB).

## Berör

#3019, `images/karta/terrang-{gastrikland,uppland,vastmanland,halsingland,harjedalen}*.webp`, `data/bildlager.json`, `data/sources.json`, `data/licenses.json`, `README.md`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `data/oversattning.json`.
