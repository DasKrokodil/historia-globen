# Figurer i de stilla minnena (#4904)

Datum: 2026-12-25. DasKrokodil svarade "Ja till tabellen för minnena" på förslaget i [#4904](https://github.com/DasKrokodil/historia-globen/issues/4904). Fortsättning på [Den stilla byggnaden i minnet](2026-12-25-stilla-byggnad-i-minnet-4904.md).

## Beslut
| Minne | Figur |
|---|---|
| Berlinmurens fall | Fyra betongelement ur muren, vid Bornholmer Straße |
| Sydafrikas första fria val | En valurna med valsedel, vid Inanda |
| Smittkoppor utrotas | Den tvåuddade nålen och en flaska vaccin, vid Merca |
| Hiroshima och Nagasaki | Ruinen av industrihallen, och den svarta stenpelaren |
| 11 september 2001 | De två tornen, hela, i New York. Inga flygplan. Pentagon och Shanksville har bara sina punkter |
| Folkmordet i Kambodja | Skolhuset som blev fängelset S-21. Bildtexten säger att det blev fängelse 1976 |
| Den atlantiska slavhandeln | Fortet i Ouidah. Inget skepp |
| Babyn Jar, Holodomor, herero och nama, Armenien, Rwanda | **Ingen figur** |

De tre första byggs i den här ändringen. De fyra känsligare kommer i en egen pull request, så att de kan slås ihop för sig.

- Aldrig människor, offer, eld, rök eller rörelse. Figuren står där från första bilden.
- Figuren står på marken, utan fot eller platta (#4906).
- DasKrokodil 2026-12-25: "jag inte vill att animationerna och figurerna ser ut som leksaker". Figurerna har därför naturliga proportioner, matta och dämpade ytor med korn och slitage, runda former utan kanter och tunna detaljer, och en mjuk skugga i stället för en platta. Slitage, fläckar, fönstrens antal och andra smådetaljer är fritt valda.
- `figure` kan stå på en plats i spåret, inte bara på händelsen, eftersom flera minnen har mer än en plats. `figureDx` ställer figuren bredvid pricken när den annars skulle täcka en annan plats eller muren på kartan.

## Vad figurerna bygger på
| Figur | Källa | Inte ur källa |
|---|---|---|
| Berlinmuren: L-formade betongelement, 3,60 m höga och 1,20 m breda, med ett rör på 40 cm överst, från mitten av 1970-talet | [Landesdenkmalamt Berlin, Niederkirchnerstraße](https://www.berlin.de/landesdenkmalamt/denkmale/highlight-berliner-mauer/mauer-denkmale/niederkirchnerstrasse-649750.en.php), öppnad 2026-12-25. Wikipedia anger 1975 | Färgen, och att muren är utan klotter. Att just den här typen stod vid Bornholmer Straße är inte belagt: det bevarade där är inre mur av en annan typ. Bildtexten säger att figuren inte visar platsen |
| Nålen: av stål, med två uddar, använd i kampanjen mot smittkoppor | [Wikipedia, Bifurcated needle](https://en.wikipedia.org/wiki/Bifurcated_needle), öppnad 2026-12-25. [CDC](https://www.cdc.gov/smallpox/about/history.html) stöder kampanjen. Ingen öppnad källa säger att just den nålen användes i Merca, och det står inte heller | Flaskans form och färg, och storlekarna mot varandra |
| Valurnan | Ett tecken för att rösta. Händelsens foto visar Nelson Mandela med en valsedel, men ingen urna | Urnans utseende. Texten säger att den inte visar en bestämd urna från 1994 |
