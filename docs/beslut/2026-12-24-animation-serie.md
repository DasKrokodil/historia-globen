# Animationer på globen: serien, platser i årsordning (#4739)

**Datum:** 2026-12-24 · **Del av:** #4739 · Bygger vidare på [ramverket](2026-12-24-animationer-ramverk-4739.md). DasKrokodil sa ja 2026-12-24: "Bygg serier och samtidighet".

## Beslut
1. **Scenen `serie`** tänder platser i årsordning. De förblir tända, och rutan räknar åren. Posten i `data/moments.json` är en lista med händelser (`events`).
2. **Serien har inga egna fakta.** Plats, år, osäkerhet och källor kommer ur händelserna i `data/events.json`. Filen i `data/animationer/` säger bara hur fort åren går (`clock`), hur skyltarna skrivs (`labels`) och vilken vy som används (`view`).
3. **Inga linjer mellan platserna.** Ordningen är känd men inte någon väg. För spridning längs belagda vägar finns rörelsetypen `spridning`.
4. **Två vyer.** `world` är en platt världskarta framför jordgloben, `globe` är jordgloben själv. Världskartan är en skiss som i `raket` och `manfard`, med jordglobens egen grundkarta som bild. Faktarutan döljs så länge, för att ge kartan plats.
5. **En serie får vara 30 sekunder** (andra animationer högst 20). Tjugo platser hinner annars inte läsas.
6. **Ett ungefärligt spann tonas in** under hela spannet, i stället för att tändas ett visst år.
7. **Första serien är kvinnlig rösträtt 1869–2015**, 21 platser, ett urval. Året är när rätten beslutades, utom i Sverige och Japan, där det är när kvinnor först röstade till parlamentet, och i Saudiarabien, där det är när de först röstade i kommunalval. Texten säger inte vem som var först.

## Varför en platt karta
På en jordglob syns bara halva jorden. Rösträtten hoppar mellan Wyoming, Nya Zeeland, Finland och Brasilien, så globen skulle behöva snurra ett halvt varv i sekunden, och slutbilden skulle visa hälften av platserna. DasKrokodil vill kunna se hela världen samtidigt.

## Konsekvenser
- Arkitekturen är oförändrad: grundkartan ritas en gång och används som bild en gång till, inget ritas på lagerbilden medan serien spelas.
- Alla händelser i en serie får knappen Spela ögonblick på sitt kort i provläget.

## Osäkert
Rätten kom ofta stegvis, och källorna räknar olika. Inter-Parliamentary Union har Turkiet både 1930 och 1934, Mexiko 1947 och 1953 och Japan 1945 och 1947. Det står i bildtexten.
