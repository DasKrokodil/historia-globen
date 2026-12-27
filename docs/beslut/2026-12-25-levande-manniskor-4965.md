# Människoarterna får ansikten, hud och hår (#4965)

**Datum:** 2026-12-25
**Bestämt av:** DasKrokodil, efter att ha provat animationerna: "Gör de mer människolika och levande. Det såg konstigt ut i provet. Neandertalarna ser väldigt mycket ut som vanliga människor"

## Beslut
- Figurerna av människoarter i animationerna om utbredning får ansikten med drag, naturliga hudtoner och hår.
- Varje art har ett eget huvud efter sina fossil. Ingen form delas.
- Figurerna går med rörliga ben och armar medan platsen ändras, och står annars stilla.
- Det är ett undantag från [beslutet om rekonstruktioner](2026-11-14-rekonstruktioner-av-manniskoarter.md), som kräver DasKrokodils ja. Undantaget gäller bara de här 3D-figurerna, inte bilder.
- DasKrokodil har inte själv använt ordet "ansiktsrekonstruktion". Orden läses så att de täcker drag i ansiktet. Pull requesten säger det öppet, så att DasKrokodil kan säga nej.
- Ansiktsdragen är en tolkning efter fossilen och inte ett porträtt av någon känd individ.
- Punkt 6 i det beslutet gäller fortfarande: ingen "grottmänniska", ingen hopsjunken hållning. Neandertalaren går lika upprätt som människan.

## Stöd för varje drag
| Drag | Neandertalare | Homo sapiens |
|---|---|---|
| Skalle | lång och låg (Neubauer m.fl. 2018; Profico m.fl. 2023; Weaver 2009), ibland med en bula i bakhuvudet (Weaver 2009) | rund, med brant panna och ett litet, indraget ansikte. De äldsta skallarna, som Jebel Irhoud, var inte runda; dagens form nåddes för cirka 100 000–35 000 år sedan (Neubauer m.fl. 2018). Figuren börjar gå för cirka 70 000 år sedan, enligt animationens egen tidslinje |
| Ögonbryn | kraftiga valkar som skjuter fram mest nära mitten och smalnar av utåt (Holliday m.fl. 2025) | svagare än neandertalarens (Holliday m.fl. 2025) |
| Näsa | bred och framskjuten (Holliday m.fl. 2025) | smalare och kortare än neandertalarens; formen är en gissning |
| Haka | saknar benhaka (Weaver 2009; Rubini m.fl. 2026) | haka (Rubini m.fl. 2026) |
| Kropp | tung, bred bål och korta underben och underarmar (Holliday m.fl. 2025; Gómez-Olivencia m.fl. 2018; Weaver 2009) | smalare bål och längre underben (samma källor) |
| Hållning | upprätt (Haeusler m.fl. 2019) | upprätt |
| Hudton | mellanton, **en gissning**. DNA tyder på att både ljusare och mörkare hud förekom (Dannemann och Kelso 2017) | mörk. Alla typade istida prov i studien utom ett har mörk hud, och det sista en mellanton (Perretti m.fl. 2025). De är från Europa och Sibirien; för Afrika och Amerika har vi ingen egen källa, så där är tonen en gissning |
| Hårets färg | brun, **en gissning** med samma stöd som hudtonen | mörk (Perretti m.fl. 2025). För Afrika och Amerika är färgen en gissning |

## Homo erectus
| Drag | Stöd |
|---|---|
| Skalle | lång, låg och med flack panna (Baab m.fl. 2013; Curnoe 2011) |
| Ögonbryn | kraftig, framskjutande valk med en fåra bakom (Baab m.fl. 2013; Curnoe 2011); tunnare hos små skallar som DAN5 (Baab m.fl. 2025) |
| Ansikte | framskjutande (Lacruz m.fl. 2013, som bygger på ett enda fossil); DAN5 är plattare (Baab m.fl. 2025) |
| Näsa | bred näsöppning (Baab m.fl. 2025); den yttre näsan är en tolkning |
| Haka | ingen, indirekt stöd (Hublin m.fl. 2026) |
| Kropp | bred och djup bröstkorg (Bastir m.fl. 2022), cirka 163 cm (Will m.fl. 2017) eller 154 cm lång (Villmoare m.fl. 2019) |
| Hållning | upprätt gång, efter fotspåren i Ileret (Hatala m.fl. 2016) |
| Hud, hår och kläder | **ingen källa hittad.** Hudtonen, håret och höftskynket är gissningar. Skynket finns för att figuren inte ska vara naken. Det står i animationens ruta |

## Rena gissningar
Frisyren, ansiktets övriga drag, öronen, ögonfärgen, klädernas snitt och färg och fotbeklädnaden. Skinnet är löst sittande och inte trasigt. Gissningarna i stort står i animationens ruta. Skägg visas inte, eftersom ingen källa säger något om det.

## Varför
Ett slätt, stengrått huvud såg ut som en docka och dolde det som faktiskt skiljer arterna åt. Skallens form är det bäst belagda vi har.

## Alternativ som valdes bort
- **Behålla stentonen och bara lägga till skallens form:** löste inte att figurerna såg livlösa ut.
- **Göra gången genom att byta mellan färdiga poser:** hackar, och kräver flera hela figurer.

## Berör
`js/figurer-arter.js`, `js/figurer-skulpt.js`, `js/animationer/omraden.js`, `data/animationer/neandertalare.json`, `data/animationer/jebel-irhoud.json`. *Homo erectus* följer samma regler, och spåret är `data/animationer/homo-erectus-ngandong.json`.
