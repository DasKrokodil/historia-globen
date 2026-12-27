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
| Digerdöden | En genuesisk galär vid Sicilien, från oktober 1347. Den står still |
| Spanska sjukan | Ett förenklat influensavirus ute i Atlanten, så att det inte pekar ut något ursprung |
| Bantuexpansionen | Ett lerkärl av urewetyp vid Victoriasjön, från omkring 500 f.Kr. |
| Babyn Jar, Holodomor, herero och nama, Armenien, Rwanda | **Ingen figur** |

De tre första, de fyra känsligare och de tre spridningarna byggs i var sin pull request, så att de kan slås ihop för sig.

De fyra känsligare har figuren bara i själva minnet (`figure` på platsen i spåret), inte på händelsen. Därför visas de inte bland de andra figurerna i `?prova=figurer`.

- Aldrig människor, offer, eld, rök eller rörelse. Figuren står där från första bilden.
- Vad figuren är står direkt efter "Illustration, inte skalenlig." i rutan, så att den aldrig står oförklarad (antropolog, 2026-12-25). På en låg mobil står det under Mer fakta och källor.
- Figuren står på marken, utan fot eller platta (#4906).
- DasKrokodil 2026-12-25: "jag inte vill att animationerna och figurerna ser ut som leksaker". Figurerna har därför naturliga proportioner, matta och dämpade ytor med korn och slitage, runda former utan kanter och tunna detaljer, och en mjuk skugga i stället för en platta. Slitage, fläckar, fönstrens antal och andra smådetaljer är fritt valda.
- `figure` kan stå på en plats i spåret, inte bara på händelsen, eftersom flera minnen har mer än en plats. `figureDx` ställer figuren bredvid pricken när den annars skulle täcka en annan plats eller muren på kartan.

## Vad figurerna bygger på
| Figur | Källa | Inte ur källa |
|---|---|---|
| Berlinmuren: L-formade betongelement, 3,60 m höga och 1,20 m breda, med ett rör på 40 cm överst, från mitten av 1970-talet | [Landesdenkmalamt Berlin, Niederkirchnerstraße](https://www.berlin.de/landesdenkmalamt/denkmale/highlight-berliner-mauer/mauer-denkmale/niederkirchnerstrasse-649750.en.php), öppnad 2026-12-25. Wikipedia anger 1975 | Färgen, och att muren är utan klotter. Att just den här typen stod vid Bornholmer Straße är inte belagt: det bevarade där är inre mur av en annan typ. Bildtexten säger att figuren inte visar platsen |
| Nålen: av stål, med två uddar, använd i kampanjen mot smittkoppor | [Wikipedia, Bifurcated needle](https://en.wikipedia.org/wiki/Bifurcated_needle), öppnad 2026-12-25. [CDC](https://www.cdc.gov/smallpox/about/history.html) stöder kampanjen. Ingen öppnad källa säger att just den nålen användes i Merca, och det står inte heller | Flaskans form och färg, och storlekarna mot varandra |
| Valurnan | Ett tecken för att rösta. Händelsens foto visar Nelson Mandela med en valsedel, men ingen urna | Urnans utseende. Texten säger att den inte visar en bestämd urna från 1994 |
| Hiroshima: ruinen av industrihallen från 1915, med ytterväggar och kupolens stålskelett, världsarv sedan 1996 | [Wikipedia, Hiroshima Peace Memorial](https://en.wikipedia.org/wiki/Hiroshima_Peace_Memorial). UNESCO:s sida gick inte att öppna. [Hiroshima stad](https://www.city.hiroshima.lg.jp/english/peace/1029869/1009936.html), öppnad vid granskningen: tre våningar, och fem i mittdelen | Väggarnas höjder, fönstrens antal och färgerna |
| Nagasaki: svart stenpelare vid platsen under explosionen, trekantig | [Wikipedia, Nagasaki Peace Park](https://en.wikipedia.org/wiki/Nagasaki_Peace_Park); formen enligt [Nagasaki Atomic Bomb Museum, "The signpost of the hypocenter"](https://artsandculture.google.com/asset/the-signpost-of-the-hypocenter-hisashi-ishida/YwHXSw1EyDp8jg), som också säger att märket har byggts om flera gånger | Proportionerna |
| World Trade Center: två lika breda torn, 417 och 415 m, 63 m i fyrkant, smala fönster, antenn bara på det norra | [Wikipedia, World Trade Center (1973–2001)](https://en.wikipedia.org/wiki/World_Trade_Center_(1973%E2%80%932001)) | Antalet fönsterband |
| Tuol Sleng: skolhus i tre våningar med öppna korridorer, byggt 1962, fängelse från 1976 | [Museets sida om byggnaderna](https://tuolsleng.gov.kh/en/?p=36) och [Wikipedia](https://en.wikipedia.org/wiki/Tuol_Sleng_Genocide_Museum). Källorna skiljer sig: museet räknar fyra byggnader, Wikipedia nämner både fyra och fem. Museet säger att S-21 hade fångar från 1975; Wikipedia att institutionen fanns från augusti 1975 och att skolan togs i bruk 1976. Båda säger att fångarna torterades och dödades | Antalet rum per våning och färgen |
| Fortet i Ouidah: byggt 1721 för slavhandeln, liten fyrkant med torn i hörnen, kyrka och bostadshus, som restaurerat. Det var det sista av tre europeiska fort i staden, förstördes 1743 och byggdes upp igen. Det ursprungliga var av torkad lera | [Wikipedia, São João Baptista de Ajudá](https://en.wikipedia.org/wiki/S%C3%A3o_Jo%C3%A3o_Baptista_de_Ajud%C3%A1) | Färgerna, tornens runda form och husens lägen. Kyrkan är inte ritad. Den raka porten, tegeltaken, det valmade taket och den mörka sockeln är avlästa ur två foton ([entrén](https://musicinafrica.net/wp-content/uploads/2015/09/historicalmuseumofouidah.jpg), [bostadshuset](https://heroesofadventure.com/wp-content/uploads/2018/12/21582778922_8d2fba85d5_b.jpg)), som bara är länkade |
| Galären: lång och låg, latinsegel, åror i rad och sporre i fören. Tolv genuesiska galärer kom till Sicilien i oktober 1347 | [Wikipedia, Galley](https://en.wikipedia.org/wiki/Galley) och [Black Death](https://en.wikipedia.org/wiki/Black_Death) | Antalet åror och färgerna. Årorna satt två eller tre per bänk men är ritade i en jämn rad. Den mindre förmasten har seglet hopbundet. Sidorodren är inte ritade |
| Influensaviruset: en rundad kropp med två sorters taggar (HA och NA) | [Wikipedia, Influenza A virus](https://en.wikipedia.org/wiki/Influenza_A_virus) | Färgerna, antalet taggar och den runda formen (små virus är ofta ellipsformade) |
| Lerkärlet: avfasad mynning, streckad hals, band runt buken och grop i bottnen (gropen syns inte) | [Wikipedia, Urewe](https://en.wikipedia.org/wiki/Urewe) | Proportionerna och färgen. Källan skriver att kulturen kan motsvara östliga bantuspråk ("may correspond"), så figurtexten kallar kopplingen en tolkning |

De tre spridningarna har figuren i spårets fält `figure` (`form`, `at`, `from`), inte på händelsen. Annars skulle viruset stå vid händelsens plats i `?prova=figurer` och peka ut ett ursprung.

Alla sidor öppnades 2026-12-25.
