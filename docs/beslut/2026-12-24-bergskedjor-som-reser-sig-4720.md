# Bergskedjor som reser sig i Jordens historia, pilot (#4720)

Datum: 2026-12-24. DasKrokodil: "Ja, bygg den piloten med bergskedjorna också." Bara i provläget `?prova=jorden`.

- **Urval:** Appalacherna, Himalaya och Alperna, i en egen tur med sex steg från 325 miljoner år sedan till i dag. Vulkanutbrotten ingår inte.
- **Figuren** (`js/jordens-bergskedjor.js`) är ett lågt relief som ligger på klotets yta och växer medan tiden går genom kedjans spann. Den är en illustration: höjd och form är påhittade och överdrivna, även hur lågt Appalacherna ritas i dag. Det står på kortet ("Illustration, inte skalenlig"). I lugnt läge och med `prefers-reduced-motion` visas slutbilden direkt.
- **Läget** är dagens yta ur Natural Earth, roterad till varje kartsteg med samma plattmodell som kartan (`tools/jordens_bergskedjor.py`). Varje kedja följer en platta. Alperna byggdes av två; figuren följer den adriatiska, och kortet säger att den europeiska skulle ge ett läge cirka 300 km bort för 35 miljoner år sedan.
- **Tiden:** källorna är oense, och det står i texterna. Figuren växer 325–260 (Appalacherna, bara den sista av flera kollisioner), 50–0 (Himalaya) och 35–15 (Alperna) miljoner år sedan. Inga höjder eller hastigheter påstås.
- **Granskning före bygget:** en geograf- och en historikeragent öppnade källorna och kontrollerade läget; anmärkningarna är rättade och står i `data/utkast/jordens-historia/urval-bergskedjor.json`.
- **Format:** ny fil `data/jordens-bergskedjor.json` (`historia-globen/jordens-bergskedjor@1`: `span`, `plate`, `lines` per kartsteg med longitud, latitud och halv bredd). Stegen i `data/turer/jordens/*.json` kan ha `ranges` (id i den filen) och `camera.zoom` (gånger zoomen då hela klotet ryms); turen har `figureMark`, en kort märkning på statusraden.
