# 3D-figurer av vulkanutbrott i animationerna (#4904)

Datum: 2026-12-25. DasKrokodil: "Så genomgången vill jag ha 3D figurer till animationerna" och "Gå igenom de andra händelserna oxå och skapa 3D figurer för dessa". Gäller bara provlägena `?prova=animationer` och `?prova=figurer`. Tillsynens tolkning: en figur av det som händelsen handlar om, inte av människor.

## Beslut
1. **Samma figur på båda ställena.** Fältet `figure` på händelsen väljer formen, som förut. Former i `RORLIGA` (`js/figurer-vulkan-och-vag.js`) visas också i händelsens animation. Inga nya fält.
2. **Nära först, sedan ut.** Kameran börjar nära medan askmolnet stiger och glider ut innan våg eller aska sprids. Figuren blir då liten och står kvar. Ingen skakning, blixt eller annan effekt. Lugn rörelse visar bara slutbilden, utan inzoomning.
3. **Uppspelaren äger kameran.** Hjälpen `js/animationer/figur.js` ger bara lägen per tidpunkt, så Stoppa, Stäng och Spela om återställer som för alla scener.
4. **Inga människor och inga offer.** Texterna om de döda är oförändrade.
5. **Tiderna.** Animationerna börjar 3 till 4 sekunder senare än förut för att utbrottet ska hinna synas. Källornas tider är desamma, bara takten är ändrad.
6. **Inte leksaker.** DasKrokodil 2026-12-25: "Säg till alla agenter att jag inte vill att animationerna och figurerna ser ut som leksaker". Marken är en sammanhängande yta med raviner och åsar som tonar ut i kartan, utan platta, sockel eller konturlinjer. Askmolnet är en enda bolmande yta, inte klot. Färgerna är dämpade. Ytorna räknas ut i `js/figurer-terrang.js`.

## Vad varje figur bygger på
Sidorna öppnades 2026-12-25.

| Figur och händelse | Drag och källa | Tillagt eller osäkert |
|---|---|---|
| `eruption-krakatoa`, `krakatau-1883` | Tre vulkankäglor, svart askmoln, bara den södra tredjedelen kvar, en brant där en del av Rakata försvann ([Wikipedia](https://en.wikipedia.org/wiki/1883_eruption_of_Krakatoa)) | Käglornas storlek och avstånd. Källan nämner också små rester i norr, som inte är med |
| `eruption-thera`, `vulkanutbrottet-pa-thera` | Nästan sluten ring runt en grund lagun, med en ö i mitten som försvann ([Karátson 2018](https://doi.org/10.1038/s41598-018-25301-2), [Nomikou 2016](https://doi.org/10.1038/ncomms13332)). Den sydvästra öppningen kom till vid utbrottet ([Karstens 2023](https://doi.org/10.1038/s41467-023-38176-3)) | Ingen vet exakt hur ön såg ut, och det står i bildtexten. Klippornas form är tecknad. Källorna skiljer sig om var utbrottet började: Wikipedia säger på ön i mitten, Nomikou och Karstens utanför lagunen. Figuren visar molnet från mitten |
| `eruption-tambora`, `tambora-1815` | Tre pelare som gick ihop, höjden minskade från cirka 4 300 till 2 851 m och en kaldera bildades ([Wikipedia](https://en.wikipedia.org/wiki/1815_eruption_of_Mount_Tambora)) | Bergets branthet och paraplyet |
| `eruption-hunga-tonga`, `utbrottet-i-hunga-tonga-2022` | Två paraplyer, på 17 och 31 km ([Wikipedia](https://en.wikipedia.org/wiki/2022_Hunga_Tonga–Hunga_Haʻapai_eruption_and_tsunami)). Två öar som en vulkankägla hade fogat ihop ([Wikipedia](https://en.wikipedia.org/wiki/Hunga_Tonga–Hunga_Haʻapai)). Efteråt var käglan och stora delar av öarna borta ([NASA](https://science.nasa.gov/earth/earth-observatory/dramatic-changes-at-hunga-tonga-hunga-haapai-149367)) | Molnets ljusa färg är vald för att synas. Toppen på 58 km är inte med. En del av ön förstördes redan den 14 januari, vilket inte visas |
| `eruption-vesuvius`, `vesuvius-79` | En bred vulkan med en kaldera i toppen. Den stora käglan som syns i dag bildades vid utbrottet ([Wikipedia](https://en.wikipedia.org/wiki/Mount_Vesuvius)). Molnet liknade en pinje, enligt Plinius den yngre ([Wikipedia](https://en.wikipedia.org/wiki/Eruption_of_Mount_Vesuvius_in_79_AD)) | Kanten är högst i norr som dagens Monte Somma. Formen före 79 är osäker: en eller två toppar, och kalderan är bara möjlig ([Michigan Tech](https://www.geo.mtu.edu/volcanoes/boris/mirror/mirrored_html/VESUVIO_79.html)). Strömmarna kommer vid tiden för det första raset, men i figuren åt alla håll. Verkliga räckvidder och riktningar visar scenen |
| `eruption-samalas`, `samalas-utbrottet-1257` | Kan ha varit cirka 4 200 m (± 100 m) före. Grannen Rinjani är 3 726 m i dag, ligger vid kalderans östra kant och står kvar. Kalderan är 6–7 km bred ([Wikipedia](https://en.wikipedia.org/wiki/1257_Samalas_eruption)) | Bergens form. Kratersjön är inte med, och inte heller den del av Rinjani som rasade in i kalderan |
| `eruption-pinatubo`, `pinatubos-utbrott-1991` | Toppen rasade till en kaldera på 2,5 km, från 1 745 till 1 486 m, och heta strömmar fyllde dalarna. Regnet från tyfonen Yunya skymde det mesta ([Wikipedia](https://en.wikipedia.org/wiki/1991_eruption_of_Mount_Pinatubo)) | Dalarnas läge och bergets branthet. Molnet visas fast det skymdes av regnet. Kalderan ligger mitt på berget i figuren |
| `ash-layer`, `askan-fran-campi-flegrei-nar-don` | I animationen, och på kartan vid `kampanska-ignimbriten`, visas `eruption-campi-flegrei`. Asklagret ligger över en del av fynden ([Wikipedia](https://en.wikipedia.org/wiki/Kostyonki–Borshchyovo_archaeological_complex)). Dagens kaldera är cirka 12 × 15 km och rymmer även en yngre ([Wikipedia](https://en.wikipedia.org/wiki/Campanian_Ignimbrite_eruption)) | Händelsen ligger vid Don, så på kartan står ett uppskuret stycke jord där, inte en vulkan. Lagrens tjocklek, ljushet och jämnhet och stenarna är tecknade; på en av boplatserna verkar askan omlagrad. Hur Campi Flegrei såg ut före utbrottet har vi ingen källa för, så marken är platt |

Raviner, åsar, växtlighet och färger är tecknade och är inte ur källorna.

Vrider besökaren klotet under närbilden glider kameran ändå ut, och den som själv zoomar behåller sin zoom. Skyltarna göms i närbilden, händelsens egen ring döljs medan figuren visas, och på en låg skärm visar slutbilden bara vulkanens skylt.

Scener som visar ett litet område (Vesuvius och Samalas) har en stilla kamera. Där är figuren stor från början och krymper till sin plats innan askan sprids.
