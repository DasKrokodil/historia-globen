# 3D-figurer till ruttanimationerna: det som färdas (#4904)

Datum: 2026-12-25. DasKrokodil: "Så genomgången vill jag ha 3D figurer till animationerna" och "Gå igenom de andra händelserna oxå och skapa 3D figurer för dessa". Gäller bara provlägena `?prova=figurer` och `?prova=animationer`, tills han har bedömt figurerna.

## Beslut
1. **En figur av det som färdas**, en egen form per resa i `js/figurer-farder.js`. Inga människofigurer med ansikten.
2. **Bara drag med öppnad källa.** Färger som inte står i tabellen är valda för att figuren ska synas. Alla figurer är illustrationer, inte skalenliga, och märks så av provlägena.
3. **Osäkert utseende sägs öppet.** Hur Columbus och da Gamas skepp exakt såg ut är inte känt.
4. **Fören pekar åt +x** i alla former, så att en scen kan vända figuren åt färdhållet.
5. **Inte leksaker.** DasKrokodil, samma dag: "Säg till alla agenter att jag inte vill att animationerna och figurerna ser ut som leksaker". Formerna har därför rundade skrov med bord, tunna master med rigg, segel med våder och dämpade färger, utan svarta kanter och utan fot eller platta. Skeppen är skurna vid vattenlinjen, så att de inte svävar med botten synlig.

## Vad varje figur bygger på
Alla sidor öppnades 2026-12-25.

| Händelse och figur | Drag och källa | Osäkert eller utelämnat |
|---|---|---|
| `columbus`, `square-caravel` | En karavell, som Niña och Pinta. Niña riggades om med råsegel på Kanarieöarna ([Wikipedia, Niña](https://en.wikipedia.org/wiki/Ni%C3%B1a_(ship))). Råsegel på de två främre masterna och ett trekantigt segel akterut: Ravenstein om typen caravela redonda ([Journal of the First Voyage, bilagan om fartygen](https://www.gutenberg.org/ebooks/46440)). Lägre kastell än en karack ([Wikipedia, Caravel](https://en.wikipedia.org/wiki/Caravel)) | Skeppens exakta utformning är inte känd ([Niña](https://en.wikipedia.org/wiki/Ni%C3%B1a_(ship)), [Santa María](https://en.wikipedia.org/wiki/Santa_Mar%C3%ADa_(ship))). Källorna skiljer sig om vilka master som hade råsegel: enligt Wikipedia bara fockmasten. Hur Niñas segel satt efter ombyggnaden är inte känt, och hon kan ha haft fyra master. Columbus själv seglade på Santa María, en nao, som inte visas. Seglet på bogsprötet är utelämnat, och vimpeln är tillagd |
| `vasco-da-gama-nar-indien`, `castled-carrack` | São Gabriel: tydliga kastell i för och akter, ännu inte så höga som senare, tre master och bogspröt, råsegel utom det trekantiga längst akterut, mastkorgar på två master, kaptenens röda flagga vid mastkorgen och Kristusordens kors på varje segel ([Ravenstein, samma bilaga](https://www.gutenberg.org/ebooks/46440)). Sex segel ([Wikipedia, Carrack](https://en.wikipedia.org/wiki/Carrack)) | Ravenstein skriver att ingen samtida beskrivning eller bild finns. Dragen kommer från en rekonstruktion från 1800-talet, byggd på resans historieskrivare och en äldre handskrift om skeppsbygge. En målning från omkring 1550 visar enligt honom samma typ. Seglet på bogsprötet och kungens standar är utelämnade, och korset och flaggan är förenklade |
| `magellans-jordenruntsegling`, `ortelius-carrack` | Victoria på Ortelius karta över Stilla havet: ett stort råsegel, ett litet toppsegel, ett trekantigt segel, två synliga master, hög akter med räcke och röda vimplar ([kartdetaljen på Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Detail_from_a_map_of_Ortelius_-_Magellan%27s_ship_Victoria.png)). Karack ([Wikipedia, Victoria](https://en.wikipedia.org/wiki/Victoria_(ship))) | Kartan är från 1589 (Commons anger 1590 för detaljen), nästan 70 år efter resan. Magellans eget skepp var Trinidad; Victoria var det som fullbordade varvet. Ängeln, kanonerna, människorna, flaggan i aktern, det lilla seglet högt på den aktre masten och duken vid bogsprötet är utelämnade |
| `hokulea-seglar-till-tahiti-1976`, `hokulea-canoe` | Två skrov, åtta tvärbommar, däck med räcken och två master ([Polynesian Voyaging Society](https://archive.hokulea.com/build.html)). Seglens form och färg, de ljusa höga stävarna, de bruna skroven och det täckta skyddet på däck: fotot från återkomsten från Tahiti, händelsens egen bild ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hokule%27a.jpg)). Lång styråra ([Wikipedia, Hōkūleʻa](https://en.wikipedia.org/wiki/H%C5%8Dk%C5%ABle%CA%BBa)) | Figuren visar kanoten från 1975, inte en forntida: den byggdes efter äldre förebilder men med plywood, glasfiber och kanvas, och riggen avviker från de traditionella (samma sida). Flaggorna och människorna på fotot är utelämnade |

Inga bilder är kopierade till repot.

## Granskning
`historiker` granskade de fyra första figurerna 2026-12-25; alla måste- och bör-punkter om dem är åtgärdade.
