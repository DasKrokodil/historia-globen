# Jämför två tider: vad kostar en andra lagerbild? (2026-12-12)

**Del av #3453** (milstolpen Version 9: Atlas och jämförelse, förebild #248). Rapport, ingen kod. Provet gjordes lokalt, utanför repot, och finns inte kvar; pull requesten ändrar bara `docs/`. Inget är byggt.

## Svar: ja, men dator först

- **Ja för dator.** En andra lagerbild (två år, var sitt canvas, ritade i tur och ordning med `drawOverlay(ctx, W, H)`) kostar på dator cirka **+78 MB** (canvas och textur) och cirka **10 ms** per växling mellan de två åren med vanliga lager. Det ryms.
- **Troligen ja för mobil, men inte bevisat.** I mobilprofilen blir det cirka **+22 MB** och cirka 40–60 ms per växling (strypt processor, programvarugrafik). Mobilens egentliga gräns går inte att mäta i den här miljön; se [Mät på en riktig telefon](#mät-på-en-riktig-telefon).
- **Men två hinder måste byggas bort först**, annars visar jämförelsen fel bild: den skarpa detaljbilden (`js/globe-detail.js`) och övergångsminnet `lastYear` (`js/layers/areas.js`). Båda är mätta nedan.
- **Ett tredje fynd:** lagret Upptäcktsresor ritar om sin dimma i flera sekunder när året växlar (se nedan). Det gäller redan i dag, men gör jämförelsen oanvändbar med det lagret på.
- **Rekommendation: bygg för dator först** (ritväg och tillstånd per vy), mät på en riktig telefon, och öppna mobilen först därefter. Det är en arkitekturändring och kräver DasKrokodils ja: förslag i [docs/beslut/2026-12-12-jamfor-tva-tider-ritvag.md](../beslut/2026-12-12-jamfor-tva-tider-ritvag.md). Inget är byggt.

## Metod

Playwright med Chromium utan grafikkort: WebGL körs i programvara (SwiftShader). Appen kördes oförändrad från `main` `4cd33dc` via en lokal webbserver; mätkoden injicerades utifrån (en kopia av `js/` med appobjektet exponerat) och ligger inte i repot.

- **Dator:** 1400×900, bildpunktstäthet 1. Lagerbild 4096×2048. Skarp detaljbild 2048×2048.
- **Mobilprofil:** 400×800, pekskärm, bildpunktstäthet 2, processorn strypt fyra gånger (CDP `Emulation.setCPUThrottlingRate`). Lagerbild 2048×1024. Skarp detaljbild 1536×1536.
- **Två tider:** år A = 1420 och år B = 1750. "Två år" = `registry.update(A)` + ritning på ett första canvas, sedan `registry.update(B)` + ritning på det levande canvaset. "Ett år" = dagens ritning.
- **Lagerval:** *standard* (appens förval) och *tung* (händelser, riken, religioner, vägar, gränser, krig, spridning, fun facts). Upptäcktsresor mättes för sig, eftersom det visade sig dominera allt annat.
- **Minne:** summan av process-PSS för renderarprocessen och grafikprocessen, median av tre nystartade webbläsare per profil, med uppvärmning (`/proc/<pid>/smaps_rollup`). Totalt PSS för hela webbläsaren brusar för mycket, särskilt i mobilprofilen.

## Mätvärden

### Tid per ritning (median, ms; 95:e percentilen inom parentes)

| Profil | Lager | Ett år | Två år (A+B) | Hela uppdateringen (`refresh`) |
|---|---|---|---|---|
| Dator | standard | 5,2 (13,9) | 10,3 (14,8) | 17,1 |
| Dator | tung | 6,0 | 9,2 (14,8) | 15,8 |
| Dator | tung + nattljus | 6,4 | 8,9 | 13,1 |
| Mobil | standard | 27,1 (38,1) | 41,3 (85,6) | 81,8 |
| Mobil | tung | 31,3 | 52,0 (72,1) | 108,8 |
| Mobil | tung + bildlager | 35,4 | 58,7 | 92,9 |

Två år kostar alltså ungefär **dubbelt** mot ett år, som väntat, och ligger långt under 100 ms på dator. På mobil är siffrorna högre men i samma storleksordning som dagens uppdatering. Tiden för en ritning gäller *en växling*, inte en bildruta: globen snurrar utan omritning av lagerbilden.

### Uppladdning av texturen till grafiken

| | Dator | Mobil |
|---|---|---|
| Rendering utan andra textur | 2,3 ms | 8,1 ms |
| Första uppladdningen av andra texturen | 105 ms | 84,6 ms |
| Bildruta med andra texturen stillastående | 1,9 ms | 10,7 ms (+2,6) |
| Ny uppladdning per omritning | 64 ms | 68,9 ms |
| (Dagens lagerbild, ny uppladdning) | 67 ms | 71,8 ms |

En omritning av en lagerbild kostar alltså en uppladdning på cirka 65–70 ms i den här miljön, **för varje bild som ritas om**. Med programvarugrafik är det troligen överdrivet; på ett riktigt grafikkort är det oftast en bråkdel. Det är inte mätt.

### Minne (renderar- plus grafikprocess, median av tre nystarter, MB)

| Steg | Dator | Mobil |
|---|---|---|
| Utgångsläge, uppvärmd | 538 (renderare 308 + grafik 230) | 405 (renderare 248 + grafik 156) |
| + andra lagerbildens canvas ritad | +42 | +19,6 |
| + texturen uppladdad (totalt för en andra lagerbild) | **+78** | **+22,4** |
| + en andra skarp detaljbild (canvas och textur) | **+115** | **+42,6** |

Räknat på bytes: ett canvas på 4096×2048×4 är 32 MiB, och texturen med mipnivåer är cirka 42,7 MiB (×1,33), alltså cirka **2,3 gånger** canvasens storlek per lagerbild. På mobil (2048×1024) är motsvarande 8 MiB och 10,7 MiB.

**Det här rättar en tidigare uppskattning.** [Helanalysen 2026-11-13](2026-11-13-helganalys-b-arkitektur-mot-backloggen.md) räknade med cirka 32 MB på dator och 8 MB på mobil för en andra lagerbild. Det är canvasens storlek; **texturkopian i grafikminnet saknades**. Rätt belopp är cirka 75 MB på dator och cirka 19 MB på mobil (22 MB uppmätt) för en andra lagerbild, och ytterligare cirka 37 respektive 21 MB för en andra skarp detaljbild.

Uppmätt inventering av 2D-canvas i appen i utgångsläget (nominellt): dator 103,7 MB, mobil 41,7 MB; 32 WebGL-texturer.

## Hinder 1: skarp detaljbild (`js/globe-detail.js`)

**Vad som händer:** vid inzoomning ritar `GlobeDetail` ett skarpt utsnitt (N×N bildpunkter) som läggs över den vanliga texturen. Det ritas om 220 ms efter en förändring genom en återanropsfunktion från `js/controllers/render.js`. Den har **ingen årsparameter** och ritar det som lagren senast fick från `registry.update`.

**Mätt:** med zoom 3,2 och detaljbilden aktiv (ritning 41–71 ms på dator, 209–288 ms på mobil) gjordes `update(A)` följd av en detaljritning, och bilden jämfördes med rena bilder för A och B (nedskalade till 512²):

| | Skillnad mot ren A | Skillnad mot ren B |
|---|---|---|
| Dator | 0 bildpunkter | 13 764 bildpunkter |
| Mobil | 0 | 67 990 |

Om en jämförelse avslutar sin cykel med `update(A)` visar alltså det **skarpa utsnittet i den levande B-vyn år A**. Det ser ut som ett buggigt, halvt utbytt klot.

**Det som krävs:** (a) detaljfunktionen får ett tillstånd eller år och kör `update` innan den ritar; (b) en andra detaljcanvas och textur, och logiken som gör hål i grundtexturen, per vy (+37 MB på dator, +21 MB på mobil); eller (c) att detaljbilden stängs av i jämförelseläget och bara grundtexturen används (billigast, men oskarpt vid inzoomning).

## Hinder 2: övergångsminnet `lastYear` (`js/layers/areas.js`)

**Vad som händer:** `AreasLayer.update` jämför med `lastYear`. När två år ligger högst `MAX_JUMP_YEARS = 10` ifrån varandra och områdesmängderna skiljer sig, startar lagret en mjuk övergång (`AreaTransition.track`) med fördelning mellan förra och nya årets områden. Med två vyer som delar *samma* lagerinstanser ser lagret varje växling som en kort tidshopp och blandar de två åren.

**Mätt:** med åren 1110 och 1111 och omväxlande `update`/ritning:

| | Områden som tonar | Bildpunkter som avviker från ren bild | Efter 700 ms |
|---|---|---|---|
| Dator | 23 | 1 261 | `animating()` falsk, kvar 39 |
| Mobil | – | 1 129 | kvar 44 |

Med åren 1420 och 1750 (mer än 10 år isär) startar ingen övergång och `animating()` är falsk. Felet syns alltså bara när de två tiderna ligger nära varandra, vilket är precis fallet som en användare som jämför "före och efter" ett krig gärna vill se.

**Det som krävs:** övergångstillstånd och `lastYear` **per vy** (separata lagerinstanser, eller en nyckel per vy), eller att jämförelsen tvingar `smooth: false` och tömmer övergången vid byte av vy. Samma gäller andra lager med eget tillstånd mellan två `update`.

## Hinder 3 (fynd): Upptäcktsresor ritar om dimman i sekunder

`js/layers/discovery.js` har en enda cacheplats för dimman (`fogKey`, `fogDirty`) och en egen canvas (`fogCanvas`, W×H). När året växlar mellan två värden hamnar nyckeln utanför cachen varje gång:

| | Samma år ritas om | Två år omväxlande | Kallt första årsbyte (95:e perc.) |
|---|---|---|---|
| Dator | 65 ms (varmt, ett år: 60 ms) | **4 216 ms** (4 424) | 2 721 ms |
| Mobil | – | **12 950 ms** | 7 477 ms |

Vid omväxlande år tar dimman 1,6–2,1 s av ritningen; andra lager ligger på 3–30 ms (religioner 22–30 ms när kalla, områden 3–10 ms). Årsbytet med lagret på är alltså **redan i dag långsamt i den här miljön**, oberoende av jämförelsen. Det är inte kontrollerat på riktig hårdvara, så jag har inte skapat något eget issue; en sökning efter dubbletter gav inga relevanta träffar (bara stängda, orelaterade #3410, #1917, #1577, #651). För jämförelsen krävs en cache per vy (en andra plats) eller att jämförelsen inte stöder lagret förrän dimman är billigare.

## Vad headless Chromium inte säger

- **Det ersätter inte en riktig mobil.** Miljön saknar grafikkort: WebGL, rastrering och texturuppladdning körs i programvara. Processorstrypningen påverkar bara huvudtråden, inte grafikprocessen, och efterliknar en telefon dåligt. Siffrorna visar **var kostnaden finns och hur den växer**, inte vilka bilder/s eller vilket minnestak en telefon får.
- **Minnestak på riktiga telefoner mättes inte.** Mobilens 405 MB utgångsläge är mätt i en dators webbläsare; en telefon kan döda fliken (mobilwebbläsare har minnesgränser per flik, men var de ligger har jag inte mätt) vid betydligt lägre belopp. **Att +22 MB (+43 MB med skarp detaljbild) ryms är därför en uppskattning, inte ett bevis.**
- Bruset mellan körningar är märkbart: tiderna ovan är medianer och spridningen (95:e perc.) är stor, särskilt på mobil.
- Två år ritades i tur och ordning, aldrig samtidigt; en rit-väg med två *synliga* vyer (till exempel delad skärm) testades inte.

## Mät på en riktig telefon

Ingen provkod finns i repot. Det här utdraget kräver ingen kod från repot: det skapar 1–3 extra canvas i lagerbildens storlek (4096×2048 på dator, 2048×1024 på smal stående mobil), ritar i dem, laddar upp dem som WebGL-texturer med mipnivåer (samma arbete som en andra lagerbild) och skriver ut tiden. Fliken ska **inte** kopplas till appen; gör det på en tom flik, och notera om fliken laddas om eller dör ("Aw, Snap!") vid 2 eller 3.

På Android: koppla telefonen med USB, öppna `chrome://inspect` i Chrome på datorn, öppna en tom flik (`about:blank`) på telefonen, välj den, öppna konsolen och klistra in:

```
(async()=>{const m=innerWidth<=760&&innerHeight>innerWidth,W=m?2048:4096,H=m?1024:2048,med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],gl=document.createElement('canvas').getContext('webgl'),keep=[],ut=[];for(let k=1;k<=3;k++){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),t=[];for(let i=0;i<5;i++){const a=performance.now();x.fillStyle='hsl('+(i*70)+',60%,50%)';x.fillRect(0,0,W,H);x.fillStyle='#000';for(let j=0;j<400;j++)x.fillRect((j*97)%W,(j*53)%H,40,40);const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.finish();t.push(performance.now()-a);if(i<4)gl.deleteTexture(tx);else keep.push(tx)}keep.push(c);ut.push('totalt '+k+' extra lagerbild(er) ('+W+'x'+H+'): rita+ladda upp, median '+med(t).toFixed(0)+' ms')}console.log(ut.join('\n'));console.log('JS-heap (MB):',performance.memory?(performance.memory.usedJSHeapSize/1048576).toFixed(0):'saknas');window.__behall=keep})()
```

På iPhone: Safari på en Mac, menyn Utvecklare, vald telefon, tom flik, samma rad i konsolen. Skriv ned tiden per steg och om fliken överlevde. Gå sedan till appen på samma telefon och kontrollera att den fortfarande fungerar jämte; vill du ha appens egen minnesbild, öppna den i Chrome DevTools, fliken Memory, "Take heap snapshot" (visar bara JS, inte grafikminnet; därför är utdragets test med flera lagerbilder det som säger mest).

**Så tolkas svaret:** överlever fliken 2 extra lagerbilder (= en andra lagerbild och en andra skarp detaljbild) och uppladdningen tar under cirka 100 ms (riktvärde, inte uppmätt gräns) talar det för att mobilen klarar det; dör den vid 1–2 är det nej för mobil och jämförelsen bör vara bara dator. Svaret ändrar inte ordningen (dator först), men avgör om mobilen får stödet.

## Rekommendation

**Ja, bygg jämförelsen, men dator först.** Mät på en riktig telefon innan mobilen öppnas; är det nej där visas jämförelsen bara på stora skärmar (eller på mobil som växling mellan två tider med ett enda lagerbild, vilket inte kräver något av det här).

Arbetet ligger i tre delar: (1) en andra lagerbild (canvas och textur) i `js/globe.js`, (2) tillstånd per vy för lagren (`lastYear`, övergångar, dimman) och detaljfunktion med år, (3) UI i `js/ui/`. Del 1–2 är arkitekturändringar och kräver DasKrokodils ja; förslaget är skrivet som [beslutsfil](../beslut/2026-12-12-jamfor-tva-tider-ritvag.md). Det går att ta det i den här ordningen: rit- och tillståndsvägen med ett prov på dator, sedan telefonmätningen, sedan gränssnittet. Det finns samordningsvinst med den redan beslutade flödescanvasen (#2604): den bygger också en andra textur i `js/globe.js`, så de två bör byggas med samma mekanism.
