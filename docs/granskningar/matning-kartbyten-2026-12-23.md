# Mätning: minne och omritning när grundkartan byts i jordens läge (#1521)

**Datum:** 2026-12-23 · **Del av:** #1521, #397 · **Mätt i:** provläget `?prova=jorden`, Chromium utan skärm med mjukvarurenderad grafik (ingen grafikkrets). Mätningen på en riktig telefon återstår, se sist.

## Kort svar
- Ett kartbyte är **en** omritning. Koden för själva ritningen tar högst 5 ms; resten av tiden är bildrutan där texturen skickas till grafiken.
- Alla 81 kartor tillsammans är liten data. Minnet begränsas av globens textur, som är lika stor med och utan kartbyten.
- **Förslag:** behåll aktuell karta och en granne åt varje håll (tre i minnet), som i dag. Inget behöver byggas om innan telefonen är mätt.

## Filstorlek
| | Värde |
|---|---|
| Antal kartor | 81 |
| Summa | 6,0 MB (2,3 MB med gzip) |
| Största filen | `50Ma.json`, 217 kB |
| Hämtas vid start i provläget | aktuell karta och grannarna, inte alla |

## Tid per kartbyte
Uppspelning från 535 miljoner år sedan till i dag i högsta farten (50 miljoner år per sekund, cirka 11 s), en körning per rad. Tiden räknas från bytet tills nästa bild är ritad, vilket är två bildrutor. En vanlig bildruta tar här 146–168 ms (median) eftersom grafiken räknas i processorn, så siffrorna är mycket högre än på en riktig enhet. **De säger att bytet inte sticker ut, inte hur snabbt det är i en telefon.**

| Läge | Byten | Ritkod, median / längst | Byte till bild, median / längst | Alla bildrutor, median / längst |
|---|---|---|---|---|
| Mobil (Pixel 7 emulerad) | 77 | 0 / 1 ms | 211 / 257 ms | 168 / 199 ms |
| Mobil, processorn 4 gånger långsammare | 60 | 1 / 5 ms | 600 / 763 ms | 400 / 526 ms |
| Dator (1280 px) | 76 | 0 / 2 ms | 187 / 224 ms | 146 / 185 ms |

- Med långsam processor hoppas kartor över (60 byten i stället för 77): uppspelningen går i rätt fart och den karta som ligger närmast tiden visas.
- I högsta farten byts kartan ungefär sju gånger i sekunden. I provlägets startfart (10 miljoner år per sekund) blir det drygt ett byte i sekunden.

## Minne
| | JavaScript-minne |
|---|---|
| Före uppspelningen | 27–28 MB |
| Efter hela uppspelningen | 28–29 MB |
| Tillskott om 80 kartor hålls inlästa samtidigt (egen mätning) | cirka 6 MB |

Kartornas ritvägar (`Path2D`) och texturen ligger utanför JavaScript-minnet och syns inte här. Texturen är räknad, inte mätt: 33,5 MB på dator och 8,4 MB på mobil (#1521), och den återanvänds vid varje byte.

## Mätpunkten
- `Globe.setBase` skickar händelsen `hg:base` på globens canvas med `count` (antal byten), `draw` (ritkoden, ms) och `frame` (till ritad bild, ms). Webbläsartestet läser den och kontrollerar att ett byte ger exakt en omritning.
- I provläget står summan längst ner i **Om kartan**, så att den går att läsa i en telefon.

## Mätning på en riktig telefon (återstår)
Ingen telefon går att nå från molnet. Så här görs den:

1. Öppna https://dev.historiagloben.se/?prova=jorden i telefonen.
2. Välj den högsta farten och tryck på spela. Titta efter om kartan blinkar eller blir tom.
3. Öppna **Om kartan** när uppspelningen är klar och läs av raden "Mätning i provläget".
4. Skriv raden, telefonens modell och om det blinkade i #1521.

**Gräns att bedöma mot (förslag):** i snitt under 100 ms och ingen blinkning räcker. Är det mer föreslås lägre högsta fart på mobil före någon ombyggnad.
