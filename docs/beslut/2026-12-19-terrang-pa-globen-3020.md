# Terräng på globen som världsskiva (#3020)

Datum: 2026-12-19. Beslutat av DasKrokodil genom "Ja till rekommendationen" i #3020 (2026-12-08): "Vänta tills länderna 5–15 grader och landskapen är klara. Ta sedan upp en världsskiva i 4096 × 2048 som en svag ton på globen (cirka 32 MiB avkodad, så mätning i mobil först) i stället för regionala skivor." Länderna 5–15 grader och landskapen är klara (#3018, #3019, #3668, #3670).

## Beslut

- Ett nytt bildlager **"Terräng i dag (Natural Earth)"** (rad `terrang-i-dag`, `kind: lager`, grupp `perspective`) i `data/bildlager.json`. Av som standard, som skoglagret (#3666).
- Bilden är **dagens** relief som en fast bild (`"fixed": true`) vid alla år, märkt "Kartans år: 2026" och med en varning om att den inte visar landskapet vid händelsens tid. Den visas som en svag ton (genomskinlighet 0,85 i lagret, reglage i Lager) över landet; hav och jämn mark är genomskinliga.
- Källa och licens: Natural Earth 1:10m Shaded Relief (SR_HR) och `ne_10m_land`, public domain (`natural-earth-relief` i `data/sources.json`, villkoren öppnade 2026-12-19). Samma källa och samma sepiaton som skivorna i platsens karta.
- Två bilder: 4096 × 2048 (1,5 MB på disk, 32 MiB avkodad) för dator och 2048 × 1024 (0,4 MB, 8 MiB) som `small` för smal skärm. Mobilens minnestak (#3021) följs genom att `small` används i smal skärm; världsbilden på 32 MiB laddas bara när lagret slås på.
- Byggs av `tools/terrang_globen.py` (ett kommando, inget nätverk utöver källfilerna).

## Konsekvenser

- Länder över 15 grader (Kina, Ryssland, USA, Brasilien …) får terräng på globen utan egna skivor. Platsens karta har sina egna, skarpare skivor (#3670).
- Ingen ny arkitektur: ett vanligt bildlager (som `skog-i-dag`).
- Upplösningen är cirka 11 bildpunkter per grad: tillräcklig som ton på globen, inte för detaljer.
