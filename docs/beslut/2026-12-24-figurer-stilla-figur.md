# Provläget 3D-figurer: stilla figurer och fältet `figure` (#4681)

Datum: 2026-12-24. DasKrokodil bad om en figur till för att se hur det ser ut innan fler läggs till. Gäller bara `?prova=figurer`.

1. **Datamodell:** händelser får ett valfritt fält `figure` med formens namn (i dag bara `pyramid`). Utan provläget läses det inte. Nya former läggs i `js/figurer.js` och i schemat.
2. **Bara Cheopspyramiden** får fältet. Figuren är en illustration, inte skalenlig, och påstår inget utöver händelsen.
3. Figuren syns när händelsens markör syns och står i markörens ställe (markören ritas inte, men går att klicka på). Utzoomat krymper den med klotet, ned till ungefär halva storleken (DasKrokodil efter prov på telefon). Ingår markören i ett kluster står figuren strax ovanför klustrets ring. Den reser sig en gång när den kommer i bild; med Lugn eller minskad rörelse står den direkt. I Platt karta ritas inget extra.
