# Tidsresenären får en egen sida (2026-12-23)

DasKrokodil: spelet ska inte vara en liten ruta på globen, det ska vara mer levande och förklarande, med genomtänkta illustrationer. Han gillade förslaget om en egen sida med en guide, och tog fram bilderna i Gemini.

1. Spelet ligger på `spel.html`. `?prova=resa` leder dit. Sidan finns bara i bygget för dev (#4458); produktionen får varken sidan, stilmallen eller bilderna.
2. Guiden Tick förklarar varje skärm. Tick säger bara hur spelet går till, aldrig historiska fakta.
3. Illustrationerna är AI-genererade och märkta ([tidsresenaren-bilder.md](../tidsresenaren-bilder.md)). Tidsmiljöerna används inte som påstående om hur en plats såg ut.
4. Musik och effekter görs i webbläsaren (WebAudio), börjar först vid ett tryck och går att stänga av.

Öppet: torget och tidsmiljöerna ser europeiska ut, fast resmålen ligger över hela världen. Bör ses över före en lansering utanför dev.
