# Språkgranskning fr: 68 nya/ändrade gränssnittstexter

**Sammanfattning.** Franskan är genomgående korrekt, i vous-form (inga elevtexter bland nycklarna, så du-undantaget är inte aktuellt), med rätt apostrof (’), hårda mellanrum före `:` och `;` och inga fakta ändrade. Jag hittade inget blockerande och inga sakfel att lyfta till historikern. Två fynd är viktiga och bryter mot ordlistan: `amnen.*` skriver *sujet* där ordlistan (avsnittet Ämne) kräver *domaine* (inte *thème*), vilket ger två ord för samma sak i samma flöde (`amne.*` har *domaine*), och `fel.layerImage` har *couche* där ordlistan kräver *calque* (avsnitt 16). Övrigt är önskvärt: ett saknat hårt mellanrum före %, tre ord som skiljer sig från resten av filen (*encadré*, *Fiche finale*, *Samtidigt*-ordet), singular/plural vid n=1 och några klumpiga formuleringar. Textlängden ser ut att rymmas; `curve.million` är den längsta av de korta etiketterna (se nedan). Antalet oöversatta texter ökar inte: alla 68 nycklar finns på franska.

## Viktigt

| Nyckel | Nuvarande | Föreslagen | Skäl |
|---|---|---|---|
| `amnen.andra` | En même temps dans d’autres sujets : {namn} | Au même moment dans d’autres domaines : {namn} | Ordlistan: ämne = *domaine* (inte *thème*). *Sujet* används i `amnen.*` men *domaine* i `amne.*`. "Samtidigt" som rubrik för det som pågår samtidigt heter *Au même moment* (panel.title, top.panel); *En même temps* finns i filen men bara i löpande text. Antagande: samma rubrikord som i `panel.title` är önskat. |
| `amnen.sok.annat` | Autre sujet : {namn} | Autre domaine : {namn} | Samma, *domaine*. |
| `amnen.sok.tema` | Sujet : {namn} | Domaine : {namn} | Samma, *domaine*. (Namnet på nyckeln säger "tema", men sv-texten är "Ämne".) |
| `amnen.spela.start` | Lire le sujet | Lire le domaine | Samma. *Lire* är rätt ord för Spela (story.hint: « Lire »). |
| `amnen.spela.slut` | Fin du sujet | Fin du domaine | Samma. |
| `amnen.spela.tom` | Plus rien dans ce sujet à partir de cette année. | Plus rien dans ce domaine à partir de cette année. | Samma. |
| `fel.layerImage` | L’image de la couche {name} n’a pas pu être chargée, la couche n’affiche donc rien pour le moment. | L’image du calque {name} n’a pas pu être chargée ; le calque n’affiche donc rien pour le moment. | Ordlistan avsnitt 16: lager = *calque* överallt (inte *couche*). Dessutom bättre med semikolon än kommatecken före *donc* (hårt mellanrum före ;). |
| `amne.all` | En même temps : tous les domaines | Au même moment : tous les domaines | Samma rubrikord som `amnen.andra` och `panel.title` (antagande, se ovan). |

## Önskvärt

| Nyckel | Nuvarande | Föreslagen | Skäl |
|---|---|---|---|
| `settings.bigTextNote` | … à 125–150 %, … c’est 125 %. | … à 125–150 %, … c’est 125 %. (U+00A0 före % på båda ställena) | Ordlistan avsnitt 3: hårt mellanrum före enhet. Nu vanligt mellanrum, som kan brytas före %. |
| `fel.empire` | L’État {name} n’a pas pu être chargé et manque donc sur la carte. | Les données de {name} n’ont pas pu être chargées et manquent donc sur la carte. | {name} är ofta ett namn som *Empire romain*, och "L’État Empire romain" läser konstigt. Dessutom genus (État/Empire/dynastie) går inte att böja rätt; "données" gör meningen genusneutral. |
| `fel.tour` | La visite n’a pas pu être ouverte, car elle n’a pas pu être récupérée. Vérifiez votre connexion et réessayez. | La visite n’a pas pu être ouverte, car son chargement a échoué. Vérifiez votre connexion et réessayez. | Upprepning av "n’a pas pu être" tre gånger. |
| `fel.year` | Les événements de cette année n’ont pas pu être chargés, car ils n’ont pas pu être récupérés. … | Les événements de cette année n’ont pas pu être chargés, car leur chargement a échoué. … | Samma upprepning. |
| `curve.note` | … voir l’encadré. | … voir la fiche. | Svenskans "faktarutan" heter *fiche* i filen och i ordlistan (rad "faktaruta"); *encadré* är ett annat ord. |
| `curve.totalTip` | …, additionnées par année | …, additionnées pour chaque année | *Par année* är krångligt; *pour chaque année* är naturligare. |
| `curve.million` | {n} millions de km² | {n} millions de km² men singular vid n < 2 (*1,5 million de km²*), eller kortare *{n} M km²* | Franska har singular under 2 (*1,5 million*). Texten är dessutom den längsta av de korta etiketterna (sv *milj.*, de *Mio.*); om den står i diagramaxeln kan den bli för lång på 400 px. Antagande: n kan vara 0,5–1,9. |
| `amne.count`, `amne.nearby` | {n} événements …, {n} événements du domaine près de cette année | Singular vid n = 0 och 1 (*1 événement*), t.ex. som `justnu.windowYears` med två former | Koden anropar `ui('amne.count', {n})` och `amne.nearby` bara när n > 0, så n = 1 inträffar ("1 événements" är fel). Samma sak gäller en/es/de. Antagande: `ui()` kan välja form ur en lista som för `justnu.*`; annars behöver koden en liten ändring (utanför granskningen). |
| `amne.sheetNote` | Le nombre indique les événements dans les données. Chaque événement a une source ; ouvrez-en un et touchez Sources. | Le nombre est celui des événements présents dans les données. Chaque événement a une source ; ouvrez-en un et touchez « Sources ». | "Indique les événements" är otydligt; knappnamn inom « » (hårda mellanrum innanför) som i resten av filen, t.ex. story.hint. |
| `story.mark.end` | Fiche finale : comment la guerre s’est terminée | Carte finale : comment la guerre s’est terminée | Svenskan "Slutkort" är ett kort/steg, inte en faktaruta; *fiche* är reserverat för faktarutan i ordlistan, och *carte* används för Nästa kort. (en *End card*, de *Schlusskarte*.) |
| `marker.future` | viendra plus tard | aura lieu plus tard | Parallellt med `marker.past` ("a déjà eu lieu"); *viendra plus tard* är ungefärligt. |

Utan anmärkning (kontrollerade): `theme.species.note`, `common.retry`, `detail.loadFailed`, `amnen.hemvy.besked`, `amnen.kallor.*`, `amnen.skiljer` (stämmer med ordlistan, *Les sources divergent*), `amnen.spela.paus/forts/om/npm/tragedi`, `marker.now/past/major/unsure/person`, `story.mark.major/unsure`, `story.band.*`, `curve.total/area/peakAt/peakFrom/aria/ariaMulti/noData`, `amne.open/now/nowOwn/own/allSub/sheetTitle/goNearest/themes/tours/chosen/bigText`, `detail.sheetName` (*Fiche* stämmer med ordlistan), `detail.handle.*` (genus och tilltal rätt).
