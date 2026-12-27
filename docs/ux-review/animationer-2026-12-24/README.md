# Fem animationer som kan göra globen levande (#4732)

2026-12-24. DasKrokodil gillade asteroiden i dinosaurieturen och frågade var något liknande passar. En grafisk designer och en interaktionsdesigner (två agenter, var för sig) har gått igenom sajten. Här är fem förslag som körbara skisser. Appen är inte ändrad.

## Rekommendation

**Bygg månskuggan 1919 först.** Båda formgivarna satte den överst, oberoende av varandra. Rörelsen är inte påhittad: NASA har räknat ut var skuggan var varje minut. Den visar också det sajten handlar om, två platser som hör ihop samma dag.

| Ordning | Animation | Är rörelsen belagd? | Byggkostnad | Största risk |
|---|---|---|---|---|
| **1** | Månskuggan 1919 | Ja, minut för minut | liten–medel | ny data per minut |
| **2** | Atlantkabeln 1858 | Ändpunkter och förlopp, inte farten | liten | ljuspunkterna räknas som meddelanden |
| **3** | Tjeljabinsk 2013 | Ja, riktning, lutning och fart | medel | ljusglimten |
| **4** | Krakatau 1883 | Höjd och räckvidd, inte formen | medel | många döda, kräver dämpad ton |
| **5** | Lindbergh 1927 | Start, mål och tid, inte vägen | medel | vägen ser exakt ut |

Svara till exempel **"Bygg 1"**, **"Bygg 1 och 2"** eller **"Bygg 3 först"**.

## Skisserna

De rörliga bilderna visar mobilen. Stillbilderna finns för både dator (1280 px) och mobil (400 px).

### 1. Månskuggan 1919

<img src="bilder/1-manskuggan-rorlig.webp" width="300" alt="Rörlig bild: Månskuggan 1919 på mobil">

**Det man ser:** månens skugga drar över Sydamerika, Atlanten och Afrika på 9 sekunder. Sobral och Príncipe tänds när den passerar. Det är där Einsteins teori prövades.

- **Händelse:** `eddingtons-formorkelse-pa-principe` och `formorkelsen-i-sobral-1919`, båda `source-checked`.
- **Belagt:** skuggans läge varje minut och bandets bredd, ur NASA:s bantabell (`nasa-espenak-se1919-bantabell`). Även att skuggan går fortare i början och slutet.
- **Förenklat:** halvskuggan ritas inte. Tiderna vid Sobral och Príncipe är närmaste minut på bandets mittlinje, därför "ca".
- **Byggkostnad:** liten till medel. Bandet finns redan på globen.
- **Risk:** skuggans läge per minut är ny data (198 rader) och ett nytt fält.

| Dator | Mobil |
|---|---|
| <img src="bilder/1-manskuggan-1-mitt-dator.webp" width="560" alt="Månskuggan 1919 på dator, 12.18 UT: skuggan har passerat Sobral"> | <img src="bilder/1-manskuggan-1-mitt-mobil.webp" width="200" alt="Månskuggan 1919 på mobil, 12.18 UT: skuggan har passerat Sobral"> |
| <img src="bilder/1-manskuggan-3-slut-dator.webp" width="560" alt="Månskuggan 1919 på dator, slutbilden: hela bandet och båda platserna"> | <img src="bilder/1-manskuggan-3-slut-mobil.webp" width="200" alt="Månskuggan 1919 på mobil, slutbilden: hela bandet och båda platserna"> |

### 2. Atlantkabeln 1858

<img src="bilder/2-atlantkabeln-rorlig.webp" width="300" alt="Rörlig bild: Atlantkabeln 1858 på mobil">

**Det man ser:** en ljuspunkt går genom kabeln från Irland till Newfoundland. Nästa är svagare. Sedan slocknar linjen.

- **Händelse:** `atlantkabeln-1858` med linjen `atlantkabeln-1858-linje`, båda `source-checked`.
- **Belagt:** ändpunkterna, datumet, att signalen snabbt blev sämre och att kabeln var förstörd efter tre veckor.
- **Förenklat:** kabelns lopp är okänt i datan (linjen är streckad) och ljusets fart är en illustration.
- **Byggkostnad:** liten. Linjen och en liknande ljuspärla finns redan. Marconis radiosignal 1901 kan få samma animation.
- **Risk:** två ljuspunkter kan tolkas som två meddelanden.

| Dator | Mobil |
|---|---|
| <img src="bilder/2-atlantkabeln-1-mitt-dator.webp" width="560" alt="Atlantkabeln 1858 på dator, det första meddelandet på väg"> | <img src="bilder/2-atlantkabeln-1-mitt-mobil.webp" width="200" alt="Atlantkabeln 1858 på mobil, det första meddelandet på väg"> |
| <img src="bilder/2-atlantkabeln-3-slut-dator.webp" width="560" alt="Atlantkabeln 1858 på dator, slutbilden: kabeln är förstörd"> | <img src="bilder/2-atlantkabeln-3-slut-mobil.webp" width="200" alt="Atlantkabeln 1858 på mobil, slutbilden: kabeln är förstörd"> |

### 3. Tjeljabinsk 2013

<img src="bilder/3-tjeljabinsk-rorlig.webp" width="300" alt="Rörlig bild: Tjeljabinsk 2013 på mobil">

**Det man ser:** meteorens sista fem sekunder i verklig tid, en ljusglimt och rökspåret som blir kvar. Den är närmast asteroiden i dinosaurieturen.

- **Händelse:** `tjeljabinskmeteoren-2013`, `two-sources`.
- **Belagt:** plats, höjd, fart, riktning och lutning i det ljusaste ögonblicket, ur NASA/JPL (`jpl-fireball-2013`).
- **Förenklat:** banan är en rät linje med samma fart hela vägen. Längder och höjder är ritade 20 gånger för stora, annars syns de inte. Rökspårets form är påhittad.
- **Byggkostnad:** medel. Delar av asteroidens kod går att återanvända.
- **Risk:** ljusglimten. Den växer under 0,8 sekunder och kommer en enda gång, så inget blinkar.

| Dator | Mobil |
|---|---|
| <img src="bilder/3-tjeljabinsk-1-mitt-dator.webp" width="560" alt="Tjeljabinsk 2013 på dator, 1,4 sekunder före det ljusaste ögonblicket"> | <img src="bilder/3-tjeljabinsk-1-mitt-mobil.webp" width="200" alt="Tjeljabinsk 2013 på mobil, 1,4 sekunder före det ljusaste ögonblicket"> |
| <img src="bilder/3-tjeljabinsk-3-slut-dator.webp" width="560" alt="Tjeljabinsk 2013 på dator, slutbilden: rökspåret 23,3 km upp"> | <img src="bilder/3-tjeljabinsk-3-slut-mobil.webp" width="200" alt="Tjeljabinsk 2013 på mobil, slutbilden: rökspåret 23,3 km upp"> |

### 4. Krakatau 1883

<img src="bilder/4-krakatau-rorlig.webp" width="300" alt="Rörlig bild: Krakatau 1883 på mobil">

**Det man ser:** askmolnet stiger den 26 augusti. Dagen efter går ljudet från den tredje explosionen ut som en ring, till ön Rodrigues 4 800 km bort.

- **Händelse:** `krakatau-1883`, `two-sources`. Rodrigues läge kommer från händelsen `rodriguessolitaren-dor-ut`.
- **Belagt:** molnets höjd (27 km), klockslaget och att smällen hördes på Rodrigues. Allt står i händelsens källa `wp-1883-krakatoa`, men **höjden och Rodrigues finns inte i vår data ännu**.
- **Förenklat:** molnets form och ringens fart. Höjden är ritad 20 gånger för stor.
- **Byggkostnad:** medel. Molnet kan sedan användas för Tambora och Pinatubo.
- **Risk:** minst 36 417 människor dog. Tonen är därför dämpad: ingen blixt och inget ljud. Ringen kan tas för tsunamin, så texten säger att det är ljudet.

| Dator | Mobil |
|---|---|
| <img src="bilder/4-krakatau-1-mitt-dator.webp" width="560" alt="Krakatau 1883 på dator, askmolnet den 26 augusti"> | <img src="bilder/4-krakatau-1-mitt-mobil.webp" width="200" alt="Krakatau 1883 på mobil, askmolnet den 26 augusti"> |
| <img src="bilder/4-krakatau-3-slut-dator.webp" width="560" alt="Krakatau 1883 på dator, slutbilden: ljudet har nått Rodrigues"> | <img src="bilder/4-krakatau-3-slut-mobil.webp" width="200" alt="Krakatau 1883 på mobil, slutbilden: ljudet har nått Rodrigues"> |

### 5. Lindbergh 1927

<img src="bilder/5-lindbergh-rorlig.webp" width="300" alt="Rörlig bild: Lindbergh 1927 på mobil">

**Det man ser:** ett litet plan flyger från New York till Paris medan klockan går till 33 timmar och 30 minuter.

- **Händelse:** `lindberghs-flygning-new-york-paris-1927` med linjen `lindberghs-flygning-linje`, båda `source-checked`.
- **Belagt:** start, mål, datum och flygtid.
- **Förenklat:** vägen är den kortaste mellan punkterna och farten är jämn. Den verkliga vägen är inte utritad i datan.
- **Byggkostnad:** medel. Planet är en ny form.
- **Risk:** den raka vägen kan tas för den verkliga. Den är svagast belagd av de fem, därför sist.

| Dator | Mobil |
|---|---|
| <img src="bilder/5-lindbergh-1-mitt-dator.webp" width="560" alt="Lindbergh 1927 på dator, planet över Nova Scotia"> | <img src="bilder/5-lindbergh-1-mitt-mobil.webp" width="200" alt="Lindbergh 1927 på mobil, planet över Nova Scotia"> |
| <img src="bilder/5-lindbergh-3-slut-dator.webp" width="560" alt="Lindbergh 1927 på dator, slutbilden: framme på Le Bourget"> | <img src="bilder/5-lindbergh-3-slut-mobil.webp" width="200" alt="Lindbergh 1927 på mobil, slutbilden: framme på Le Bourget"> |

## Så fungerar alla fem

- **Start:** bara med knappen Spela ögonblick i händelsens faktaruta. Inget startar av sig självt.
- **Stopp:** samma knapp eller Escape. Då visas slutbilden.
- **Minskad rörelse:** slutbilden visas direkt.
- **Mobil:** faktarutan fälls ned medan animationen går, som för raketerna i dag.
- **Vrider man på globen** fortsätter animationen, men kameran släpper taget.
- **Skärmläsare:** start och slut läses upp.

## Hur de fem valdes

Fyra av fem fanns på båda formgivarnas listor. **Den femte bytte jag själv.** De föreslog tsunamin från Kaskadia 1700 respektive Tunguska 1908. Kaskadia saknar en källkontrollerad plats i Japan, och Tunguskas riktning är inte belagd i vår data. För Tjeljabinsk finns riktning och fart i en källa som händelsen redan har.

Formgivarna avrådde också från att visa ljudets ring vid Krakatau, eftersom räckvidden inte står i vår data. Den står i händelsens källa, så skissen visar den för att du ska kunna bedöma den. Vill du inte ha ringen räcker molnet.

**Valdes bort:**

- **Hannibal:** den exakta vägen är okänd.
- **Karavan på Sidenvägen:** linjerna visar vilka platser som bands ihop, inte hur man färdades.
- **Pesten längs handelsvägarna:** smittvägen finns inte i datan. Platser som tänds i tur och ordning vore möjligt senare.
- **Titanic:** bara förlisningsplatsen finns, och omkring 1 500 människor dog.
- **Månens bildande:** en hypotes, utan plats i datan.
- **Apollo 11, skeppen på resorna och språkens rötter:** har redan animationer.
- **Bergskedjorna:** byggs i #4727.

## Att lösa i bygget

- **Provläge:** ögonblicken är redan öppna för alla besökare, så de nya måste spärras bakom `?prova=ogonblick` (namnförslag).
- **Datamodellen:** `data/moments.json` tillåter bara två typer och högst 4 sekunder. Det behövs nya typer, längre tid och fält för skuggans läge och meteorens fart. Ett ja till att bygga är också ett ja till det, och det skrivs som ett beslut.
- **Prestanda på mobil:** animationerna ligger som egna objekt ovanpå klotet, så den stora kartbilden ritas inte om i varje bildruta. I interaktionsdesignerns mätning, i en webbläsare utan grafikkort, tog en bild 52 ms utan och 149 ms med omritning. Siffrorna går bara att jämföra med varandra. Mät på en riktig telefon före bygget.
- **Tidsreglaget:** drar man i tiden ska animationen avbrytas. Det görs inte i dag.
- **Platt karta:** visar inga 3D-objekt, så slutbilden måste ritas där för sig.
- **Texter:** korta rader på fem språk per animation.

## Kontrollerat och inte kontrollerat

- **Kontrollerat i Chromium, 1280 och 400 px:** start, stopp, Escape, minskad rörelse, att globen kan vridas under uppspelning, tryckytor minst 44 px, ingen sidledsrullning, inga konsolfel och inga externa anrop.
- **Källor öppnade 2026-12-24:** NASA:s bantabell, NASA/JPL:s uppgifter om eldklotet och Wikipedias artikel om Krakatau. Övriga uppgifter kommer från sajtens egen data.
- **Inte kontrollerat:** riktig telefon, riktig skärmläsare, Safari och Firefox, andra språk än svenska, tidsreglaget och Platt karta.

## Köra skisserna själv

I repots rot, `python3 -m http.server 8123`, och öppna sedan:

```
http://localhost:8123/docs/ux-review/animationer-2026-12-24/1-manskuggan.html
http://localhost:8123/docs/ux-review/animationer-2026-12-24/2-atlantkabeln.html
http://localhost:8123/docs/ux-review/animationer-2026-12-24/3-tjeljabinsk.html
http://localhost:8123/docs/ux-review/animationer-2026-12-24/4-krakatau.html
http://localhost:8123/docs/ux-review/animationer-2026-12-24/5-lindbergh.html
```

Skärmbilderna görs med `gemensam/skarmbilder.mjs` och `gemensam/webp.py`, och händelserna plockas ur sajtens data med `gemensam/plocka.py`.
