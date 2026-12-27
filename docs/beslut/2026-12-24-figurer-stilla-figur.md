# Provläget 3D-figurer: stilla figurer och fältet `figure` (#4681)

Datum: 2026-12-24. DasKrokodil bad om en figur till för att se hur det ser ut innan fler läggs till. Gäller bara `?prova=figurer`.

1. **Datamodell:** händelser får ett valfritt fält `figure` med formens namn (i dag bara `pyramid`). Utan provläget läses det inte. Nya former läggs i `js/figurer.js` och i schemat.
2. **Cheopspyramiden och första omgången i #4695** (Stonehenge, Angkor Wat, Hagia Sofia, Taj Mahal, moai, Eiffeltornet) får fältet; DasKrokodil sa ja 2026-12-24. Högst 8 stilla figurer samtidigt (4 i smal skärm), de som är mest vända mot betraktaren. Figuren är en illustration, inte skalenlig, och påstår inget utöver händelsen.
3. Figuren syns när händelsens markör syns och står i markörens ställe (markören ritas inte, men går att klicka på). Utzoomat krymper den med klotet, ned till drygt halva storleken (bredden är 34 px som mest och 20 px som minst, minskad efter DasKrokodils andra prov) (DasKrokodil efter prov på telefon). Figuren står alltid på händelsens plats. Händelsen slås inte ihop i kluster, en klusterring som skulle täcka figuren flyttas ner under den, och hela figuren går att trycka på. Den reser sig en gång när den kommer i bild; med Lugn eller minskad rörelse står den direkt. I Platt karta ritas inget extra.

## Omgång A (#4695, DasKrokodils ja samma dag)

Nio figurer till: Stora Zimbabwe, Aksums steler, Solpyramiden i Teotihuacan, Machu Picchu, Wright Flyer, latte-stenarna, Borobudur, Colosseum och Osebergsskeppet. Förslaget kom från historiker- och lärarrollerna. Inga krigsfigurer och inga människofigurer. Formerna bygger på händelsernas bilder; för Stora Zimbabwes torn öppnade historikerrollen Wikipedia. Flygplanet är på DasKrokodils önskan en klassisk dubbeldäckare och inte en rekonstruktion av Wright Flyer, som saknade kropp och hade höjdrodret fram. Raden i provläget säger nu "Figurerna är illustrationer, inte skalenliga".

## Målningar i tavelram (#4695, DasKrokodil samma dag)

Figuren `painting` visar händelsens egen fria bild i en ram. Tre prov: Nattvakten, väggmålningarna i Ajanta och i Bonampak, valda för att ligga i tre världsdelar. Väggmålningar har ingen ram i verkligheten; ramen är bara globens sätt att märka ut konst. Upphovsperson och licens står som förut i händelsens kort.

## Omgång B (#4695, DasKrokodil samma dag: "Bygg klart resten av dem")

Sjutton figurer till: Akropolis, Förbjudna staden, Lalibela, Sydneyoperan, Saturn V, ångloket Rocket, Hadrianus mur, Persepolis, Shwezigon, Haʻamonga, Göbekli Tepe, Vasa, Jellingestenen, Sputnik, Frihetsgudinnan, Faros fyr och Burj Khalifa. Formerna följer händelsernas bilder och sammanfattningar (Burj Khalifa har ingen bild: avsatserna i spiral står i sammanfattningen). Faros fyr följer en senare teckning; ingen vet säkert hur den såg ut. Runstenen har streck i stället för runor. Byggnaders och varumärkens rättigheter (främst Sydneyoperan) är inte kontrollerade; figurerna finns bara i provläget och rättigheten ska kontrolleras före publicering.

## Målningar, del 2 (#4695, DasKrokodil: "börja med att ta fram och skapa det som vi redan vet idag")

Sexton verk till i tavelram, ur historikerrollens lista i #4695. Urfolks hällkonst som hör till levande tro eller kulturarv är inte med. Sixtinska taket och Codex Zouche-Nuttall visas beskurna.

## Målningar, del 3

Tjugo platta verk till ur listan i #4695 där händelsens bild visar verket. Hälsingegårdarna (bilden visar ett rum), Guru Nanak och Konstantinopels fall (kräver eget ställningstagande) är inte med. Senare konstverk som skildrar en händelse väntar på DasKrokodils beslut.

## Uppfinningar och teknik (#4695, DasKrokodil: "bygg de tekniska uppfinningarna")

Tjugosju figurer i `js/figurer-uppfinningar.js`: hjulet, tryckpressen, teleskopet (ersätter månteckningarnas tavelram vid samma händelse), telefonen, papperet, kompassen, snabbtåget, mobiltelefonen, motorvagnen, ångmaskinen, radion och radiomasterna, filmprojektorn, ENIAC, mikroskopet, kon (kokopporna), tre observatorier och urtorn, Rundetårn, kugghjulen, radio- och optiska teleskop, ballongen och två flygplan. Flera händelser saknar bild; där följer formen händelsens sammanfattning och är en förenkling. Glödlampan har fått en egen händelse (`glodlampan-menlo-park-1879`), eftersom Edisons personhändelse inte visas på globen.

## Fler uppfinningar och konstverk (#4695, DasKrokodil: "Bygg uppfinningarna och konstverken")

82 uppfinningar ur historikerns lista (`js/figurer-uppf-a.js` till `-c.js`), 35 skulpturformer (`js/figurer-skulpturer.js`), tavelramar för målningar och 36 nya källkontrollerade händelser för konstverken. Poseidon i Göteborg har form men ingen händelse än, eftersom Västergötland då får tio händelser och en måste väljas som viktig. Målningar utan bild visar en neutral skiss tills bilden hämtats (`data/utkast/hamta-kvar/malningar.txt`).

**Rättigheter:** Den lilla sjöjungfrun, Kristusstatyn i Rio och Guernica är enligt konsthistorikerns underlag fortfarande skyddade. DasKrokodil vill ändå ha figurerna. De är grova symboler, inga kopior, och ingen bild av verken används. Utred innan de visas utanför provläget.
