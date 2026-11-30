# Källor till klimatzoner, naturresurser, sjöfart, en världskarta, reservat och konflikter i Oceanien

Alla källor nedan öppnades den 30 november 2026 för #2585. Version 9 kan gå vidare med ett klimatlager, ett första urval av markresurser och ett regionalt exempel på sjöfart. Världsomspännande sjöfart samt lager för malm och olja behöver ytterligare underlag.

## #55 Klimatzoner

Beck med flera publicerar Köppen–Geiger-klasser som GeoTIFF med en teckenförklaring som kopplar pixelvärden till klimatklasser. Datasetets version 2 anger **CC BY 4.0**. Det räcker till ett globalt lager. I arkivets filförteckning finns exempelvis `1991_2020/koppen_geiger_0p5.tif`. Den kan användas till en översiktskarta märkt ”Klimatzoner 1991–2020”. Framtidsscenarierna har egna filer och behöver märkas som prognoser om de används. Ange upphovspersoner, datasetversion och eventuell bearbetning. [Figshares källpost med licens och filförteckning](https://api.figshare.com/v2/articles/21789074) · [GeoTIFF-arkiv](https://ndownloader.figshare.com/files/61012822)

## #8 Naturresurser

ESA WorldCover 2021 v200 räcker till ett första lager för odlingsmark och trädtäcke. Det är en global satellitbaserad klassning av marktäcket. Klassernas definitioner finns i handbokens tabell 3. Licensen är **Creative Commons Attribution 4.0 International**. Använd ESA:s kartkreditering för 2021. Jämförelser med 2020 påverkas av att algoritmen byttes mellan utgåvorna. [WorldCover, licens och kreditering](https://esa-worldcover.org/en/data-access) · [Produkthandbok](https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/docs/WorldCover_PUM_V2.0.pdf)

Malm och olja kvarstår. USGS:s MRDS beskriver rapporterade mineralförekomster. Täckningen är ojämn utanför USA och uppgifterna kan vara äldre än dagens gruvdrift. Metadata anger ”none” för användningsbegränsningar, men jag kunde inte belägga någon av projektets uttryckligen godtagna licenser för denna sammanställning. Jag har heller inget kontrollerat oljedataset att rekommendera. [MRDS, originalmetadata](https://mrdata.usgs.gov/metadata/mrds.xml)

## #58 Sjöfart

NOAA:s AccessAIS anger **CC0 1.0 Universal**. Tjänsten ger observerade fartygspositioner med en minuts intervall i USA:s kustvatten, bland annat som CSV. Det räcker för att ta fram ett daterat, regionalt urval av färdspår. Välj område och period, ordna positionerna per fartyg och bryt spåret vid observationsluckor så att kartan inte drar linjer över dem. Färdiga ruttlinjer ingår inte i denna nedladdning. Underlag för ett globalt urval av rutter återstår. [MarineCadastre, AccessAIS med databeskrivning och licens](https://coast.noaa.gov/accessais/)

## #249 Historisk världskarta

Abraham Ortelius världskarta *Typus Orbis Terrarum* från 1570 finns som en skannad bild på 5 816 × 3 961 pixlar. Filsidan anger Library of Congress som källa och **public domain** för verket och reproduktionen. I bilden syns ekvatorn, vändkretsarna och ett gradnät över den ovala kartytan. Det räcker för ett georefereringsprov. Använd spridda korsningar i gradnätet, kontrollera vilken nollmeridian kartans längdgrader utgår från och reservera andra korsningar för att mäta felet. Kartans egna kustlinjer ska få ligga kvar där Ortelius ritade dem. Inpassning och mätning återstår före publicering. [Filsida med originalbild, proveniens och rättighetsuppgift](https://commons.wikimedia.org/wiki/File:OrteliusWorldMap1570.jpg)

## #2544 Urfolksnationernas områden i USA

U.S. Census Bureaus nationella TIGER/Line-fil AIANNH för 2023 innehåller områdesgeometrier. I dokumentationens avsnitt 1.1–1.2 anger myndigheten att federala verk saknar upphovsrättsskydd enligt 17 USC §105 (**public domain i USA**) och ber användaren ange källan och märka ompaketeringar. Avsnitt 4.1.2 skiljer mellan rättsligt definierade områden och statistiska områden. Ett första lager kan visa *federalt erkända reservat enligt Census Bureau 2023* efter urval av just den områdestypen. Att rita hela filen under den rubriken skulle ge en felaktig karta. Myndigheten säger uttryckligen att kartgränserna inte avgör jurisdiktion eller äganderätt. [Originalfil för 2023](https://www2.census.gov/geo/tiger/TIGER2023/AIANNH/tl_2023_us_aiannh.zip) · [Teknisk dokumentation](https://www2.census.gov/geo/pdfs/maps-data/data/tiger/tgrshp2023/TGRSHP2023_TechDoc.pdf)

Navajo Nations eget program för övergivna gruvor beskriver en karta med nationens område, lokala förvaltningsområden och gruvprojekt. Jag fann inget tillstånd i handledningen att återpublicera geometrierna. Den kan användas som hänvisning till nationens egen kartpresentation. För historiska områden, anspråk och överlappande gränser återstår nationernas egna belägg och besked om rättigheter. Valet av visningssätt ligger kvar i #2544. [Navajo Nations karthandledning](https://aml.navajo-nsn.gov/Portals/0/HowToUseTheWebMap.pdf?ver=2019-02-25-162412-863)

## #2345 Konflikter i Oceanien före 1500

Parton med flera redovisar en kol-14-datering av befästningen vid Lapaha på Tongatapu till 1300–1400 e.Kr. Artikelsidan anger **CC BY 4.0**. I fulltexten skiljer författarna dateringen från den muntliga berättelsen om ett hotande bakhåll. Studien belägger befästningen, som redan nämns i händelsen om Tu‘i Tonga. Det saknas fortfarande ett daterat slag för en egen krigshändelse utifrån detta underlag. [Artikelsida med licens](https://pacificarchaeology.org/index.php/journal/article/view/231) · [Studien i fulltext, avsnittet om befästningarna på östra Tongatapu](https://pacificarchaeology.org/index.php/journal/article/download/231/Parton/1262)
