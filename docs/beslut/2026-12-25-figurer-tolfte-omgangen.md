# Provläget 3D-figurer: tolfte omgången äldre figurer (#4906)

Datum: 2026-12-25. Fortsätter [elfte omgången](2026-12-25-figurer-elfte-omgangen.md) med samma regler, med stöd av DasKrokodils "Ja till #4929, rita om de äldre figurerna". Här är de åtta sista händelsefigurerna med den gamla formen. Eiffeltornet och Burj Khalifa hittades i `js/figurer.js` när listan gicks igenom en sista gång. Kvar från början är `painting`, tavelramen som visar händelsens egen bild. Den är inte omritad.

## Fel som rättas
- **Drais 1817** visades som en höghjuling med pedaler. Springcykeln hade två lika stora hjul och inga pedaler.
- **Tianhe 2021** visades som hela rymdstationen. Den 29 april 2021 sköts bara kärnmodulen upp.
- **Bibi-Heybat 1846** visades med ett högt borrtorn. Ingen öppnad källa beskriver något torn, och borrningen gjordes med trästänger.
- **Skylab** visades utan Apollofarkosten och solskyddet, och teleskopfästets fyra solvingar satt fel.

## Kännetecken och källor
| Figur | Ur källan | Antaget | Källa (öppnad) |
|---|---|---|---|
| Bibi-Heybat | borrhål som slogs med trästänger | det låga stativet, borrspetsen, järnskarvarna, fodret i hålet och jordhögen; inget av det är beskrivet | [Trend](https://en.trend.az/business/energy/3116001.html), [president.az](https://president.az/ru/articles/view/23441) |
| Vassbåten vid H3 | surrade vassbuntar, svart bitumen utvändigt, tvåbent mast enligt en målad lerskiva | båtens form, längd och stävar, stagen; segel är inte belagt | [Connan m.fl. 2005](https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/IndOc-Gulf/Gulf-Connan2005.pdf), [Wikipedia](https://en.wikipedia.org/wiki/H3_(Kuwait)) |
| Garins cykel 1903 | svart stålram, trikolorfärgat styrhuvud, träfälgar, fast utväxling, troligen ingen broms | styrets form, hjulens storlek, antalet ekrar, färgernas ordning | [BikeRadar](https://www.bikeradar.com/features/tech/tour-de-france-bike-evolution), [Tonton Vélo](https://www.tontonvelo.com/LaFrancaise_Eng.htm) |
| Drais springcykel | rak träram, två lika stora vagnshjul, stoppad sadel, stoppat armstöd, smal styrstång, tvärbräda bakom sadeln, snöre till broms på bakhjulet; mått efter en bevarad från cirka 1818 | färgen, åtta ekrar, bromsens form, järnskoningen | [Cycling UK](https://www.cyclinguk.org/cycle/draisienne-1817-2017-200-years-cycling-innovation-design), [The Henry Ford](https://www.thehenryford.org/collections/explore/artifact/232261), [Wikipedia](https://de.wikipedia.org/wiki/Draisine_(Laufmaschine)) |
| Skylab | verkstad 14,6 × 6,6 m med guldfolie, luftsluss, adapter, Apollo, åttkantigt teleskopfäste med fyra solvingar, en enda solvinge på verkstaden, guldfärgat skrynkligt solskydd | solvingarnas mått, Apollofarkostens detaljer | [NASA, mått](https://www.nasa.gov/wp-content/uploads/static/history/SP-4012/vol3/table2.48.htm), [NASA, bild i omloppsbana](https://www.nasa.gov/image-article/skylab-orbit/), [solskyddet](https://www.nasa.gov/image-article/parasol-skylab/) |
| Tianhe | 16,6 m lång, 4,2 m bred, dockningsnod, smalt och brett parti, två solvingar, robotarm | partiernas längd, vingarnas mått och fäste, färgen; vingarna är mindre än källans 134 m² för att få plats | [Tiangong](https://en.wikipedia.org/wiki/Tiangong_space_station), [Tianhe](https://en.wikipedia.org/wiki/Tianhe_core_module) |
| Eiffeltornet 1889 | kvadratisk bas på 125 m, fackverk, första planet på 57 m, översta plattformen på 276 m, mjukt krökt form, rödbrun färg från början | andra planets höjd, bågarnas form, toppens utseende 1889, fundamenten | [Wikipedia](https://en.wikipedia.org/wiki/Eiffel_Tower) |
| Burj Khalifa | 828 m, tre flyglar i Y-form runt en kärna, 27 avsatser i spiral, spira på 244 m, fasad av glas och rostfritt stål med lodräta lister | flyglarnas mått, avsatsernas höjd, rundade flygelspetsar | [Wikipedia](https://en.wikipedia.org/wiki/Burj_Khalifa) |
| Flygeln | Conrad Graf, Wien, omkring 1838: 125 × 237,5 cm, låda fanerad med valnöt, vita tangenter av elfenben och svarta av ebenholts, omfång från kontra-C till f, raka strängar, svarvade ben med trissor, notställ, lyra med fyra pedaler | lådans och benens höjd, lockets vinkel, antalet synliga strängar | [Metropolitan Museum, foto CC0](https://commons.wikimedia.org/wiki/File:Fortepiano_MET_DP225542.jpg), [Wikipedia](https://en.wikipedia.org/wiki/Conrad_Graf) |

## Valt
Skylab visas som i juni 1973, när den första besättningen hade satt upp solskyddet och fällt ut solvingen. Vid uppskjutningen den 14 maj satt vingen fast, och den andra slets av.

## Där källorna skiljer sig
- Bibi-Heybat: 1846, 1847 eller 1848, och trästänger eller linborrning.
- Vassbåten: Connan m.fl. daterar bitumenet till 5300–4900 f.Kr., alltså senare än händelsen. Det är ett eget ärende, #5013.

## Städat
`js/figurer-rest-saknade.js` var tom efter omgången och är borttagen.

## Tillägg: flygeln
`grand-piano` används av fem stycken i `data/musik.json`, inte av någon händelse, och missades därför i räkningen ovan. Den är omritad efter en flygel av Conrad Graf, vars instrument både Beethoven och Chopin spelade på. Samma flygel visas också för Debussy 1905 och Joplin 1899, som kom efter Grafs tid; deras instrument såg annorlunda ut. Därmed är alla former med den gamla stilen som någon data använder omritade, utom tavelramen `painting`.
