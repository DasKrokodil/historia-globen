# 2026-12-21: Det stora årtalet i sidhuvudet i IBM Plex Mono (#4211)

Beslut av DasKrokodil 2026-12-21 ("IBM Plex Mono").

- Siffrorna i det stora årtalet (`.year-big`) använder IBM Plex Mono (`--f-mono`, vikt 400) i stället för IM Fell English, eftersom 1 kan läsas som I i IM Fell English.
- IM Fell English finns kvar för rubriker och namn, och för tideräkningen (f.Kr./e.Kr.) bredvid årtalet.
- Typskalan och citatraden är oförändrade. Storlekarna är desamma som förut; `fitYear()` krymper årtalet i mobilbredd om det krockar med knapparna.
- Provbilder: grenen `skarmbilder`, `issue-4211/siffror-plex-*.webp`.
