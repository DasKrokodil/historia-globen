# Terrängbotten: fyra länder till (2026-12-09, del av #2703)

Uppföljning av [pilotbeslutet 2026-12-07](2026-12-07-terrangbotten-pilot-2703.md). DasKrokodil svarade "Ja till rekommendationen" 2026-12-08 på förslaget i #2703: fler länder med dagens källa, nästlade rutor tillåtna, landskap väntar på finare data. Beslutet fattas av Claude Code inom den ramen; ingen ny källa, ingen ny regel och inget nytt beroende.

## Beslut

1. **Källa oförändrad: Natural Earth Shaded Relief (SR_HR 2.0.0) och `ne_10m_land` (v5.1.2), public domain.** Användarvillkoren (https://www.naturalearthdata.com/about/terms-of-use/) öppnades och lästes på nytt 2026-12-09: "All versions of Natural Earth raster + vector map data … are in the public domain". Källposten `natural-earth-relief` har `checked: 2026-12-09`. Zip-filen (SR_HR.zip, SHA-256 `b2619fff…41a5`) hämtades från naciscdn.org och landfilen från natural-earth-vector v5.1.2.
2. **Nya skivor: Island, Kenya, Taiwan och Cypern**, samma verktyg (`tools/terrang.py`) och samma marginal (0,5) som Polen och Egypten, samma rad `terrang` i `data/bildlager.json`, avslagen från början och alltid märkt "Terräng i dag: …". Spridning: Europa, Afrika, Asien och Medelhavet. Island, Kenya och Taiwan har tydlig relief (Island: höglandet och vulkanzonerna; Kenya: Riftdalen och Mount Kenya; Taiwan: Centralbergskedjan). Cypern ligger helt inom Egyptens ruta: det visar att nästlade rutor fungerar också för en ö i Medelhavet (platsens karta väljer Cyperns egen skiva, `groundSliceFor`).
3. **Landskap väntar fortfarande.** Natural Earth har en bågminut (cirka 1,85 km) per bildpunkt; Taiwans och Cyperns skivor är därför uppskalade tre gånger och mjuka, och Öland är kvar som den enda skivan i landskapsskala. Finare terräng kräver ETOPO 2022 eller GEBCO, vilket inte är godkänt (se pilotbeslutet, punkt 4).

## Vad som valdes bort och varför

- **Bara platser som får platsens karta kan använda en skiva.** `REGION_MAX_DEG` är 15 grader på marken (`js/region-frame.js`); Peru, Japan, Indien, Mexiko, Kina, USA, Australien och Aotearoa är större och får globflyget. En första körning gjorde skivor för Peru och Japan, men de togs bort innan incheckning: de hade aldrig visats.
- **Frankrike, Italien, Tyskland, Etiopien, Grekland, Nigeria och de flesta europeiska länderna** har en ruta som delvis överlappar Polens eller Egyptens (varken nästlad eller skild), vilket `scripts/validate-site.py` förbjuder. Det går inte att lösa med smalare marginal utan att skivan blir mindre än platsens ruta: Polens södra kant ligger på 45,9° N, mitt i Alperna, och Etiopiens ruta når 22,2° N medan Egyptens södra kant ligger på 16,6° N. Se rekommendationen nedan.
- **Malta, Luxemburg och Kosovo** är så små (några tiotal kilometer) att källans bildpunkter på 1,85 km knappt ger någon relief. **Belgien och Irland** har låg relief. Balkanländerna (Albanien, Montenegro, Nordmakedonien) har rutor som delvis överlappar varandra.

## Storlek

Fyra länder, 1,7 MB på disk: Island 78 kB (stor) och 25 kB (liten), Kenya 897 och 293 kB, Taiwan 206 och 102 kB, Cypern 28 kB (ingen liten bild). Avkodad i minnet är den stora bilden 1,6 till 8,7 MiB, den lilla 0,9 till 2,2 MiB. De laddas först när platsens karta är öppen och raden är på, och släpps när kartan stängs (som i piloten).

## Rekommendation till DasKrokodil (beslut väntar)

**Tillåt också delvis överlappande rutor för kartbottnar.** Då kan Frankrike, Italien, Tyskland, Etiopien, Grekland, Nigeria och fler länder få skivor. Förslaget: `scripts/validate-site.py` godtar delvis överlapp för `kind: grund` och `groundSliceFor` fortsätter välja den skiva som täcker mest av platsens ruta och sedan den minsta rutan. Risken är att en skiva som bara täcker en del av platsens ruta syns som en lagning vid kanten; den bör prövas på Frankrike och Italien i en liten pull request först. Identiska rutor ska fortfarande vara fel.

## Berör

#2703, #2702, #2556, `tools/terrang.py`, `data/bildlager.json` (rad `terrang`: fyra skivor och noten på fem språk), `data/sources.json` (`checked`), `images/karta/terrang-{island,kenya,taiwan,cypern}*.webp`, `README.md`, `docs/datamodell.md`, `tests/grund-skivor.test.mjs`, `tests/webblasare.mjs` (bara kommentar), `data/oversattning.json`.
