# Provläget 3D-figurer: stilla figurer och fältet `figure` (#4681)

Datum: 2026-12-24. DasKrokodil bad om en figur till för att se hur det ser ut innan fler läggs till. Gäller bara `?prova=figurer`.

1. **Datamodell:** händelser får ett valfritt fält `figure` med formens namn (i dag bara `pyramid`). Utan provläget läses det inte. Nya former läggs i `js/figurer.js` och i schemat.
2. **Cheopspyramiden och första omgången i #4695** (Stonehenge, Angkor Wat, Hagia Sofia, Taj Mahal, moai, Eiffeltornet) får fältet; DasKrokodil sa ja 2026-12-24. Högst 8 stilla figurer samtidigt (4 i smal skärm), de som är mest vända mot betraktaren. Figuren är en illustration, inte skalenlig, och påstår inget utöver händelsen.
3. Figuren syns när händelsens markör syns och står i markörens ställe (markören ritas inte, men går att klicka på). Utzoomat krymper den med klotet, ned till drygt halva storleken (bredden är 34 px som mest och 20 px som minst, minskad efter DasKrokodils andra prov) (DasKrokodil efter prov på telefon). Figuren står alltid på händelsens plats. Händelsen slås inte ihop i kluster, en klusterring som skulle täcka figuren flyttas ner under den, och hela figuren går att trycka på. Den reser sig en gång när den kommer i bild; med Lugn eller minskad rörelse står den direkt. I Platt karta ritas inget extra.
