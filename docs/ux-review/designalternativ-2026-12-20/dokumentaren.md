# Designalternativ "Dokumentären" (2026-12-20)

> Kopierad 2026-12-20 från designerns arbetsmapp. Filnamnen på skärmbilder syftar på designerns egna bilder, som inte finns i repot; ett urval ligger på grenen `skarmbilder` under `designalternativ-2026-12-20/` (se [jämförelsen](../2026-12-20-designalternativ.md)).

Kortnamn `dokumentaren` · gren `prototyp/design-dokumentaren` · port 8404

## 1. Riktningen i en mening

**Historia-globen som ett vetenskapsreportage: en mörk, filmisk bild med en enda signalorange accent, stora årtal som rör sig och tidsstaplar som visar samtidigheten, i stället för att bara berätta om den.**

### Designberättelsen

Den som tittar på en bra vetenskapsdokumentär på tv eller läser ett datajournalistiskt reportage på webben får tre saker. För det första en lugn och mörk bild där ögat bara dras till det viktiga. För det andra stora siffror som står för sig själva ("1325", "3 500 km"). För det tredje grafik som visar sambandet på ett ögonblick: två staplar bredvid varandra säger "samtidigt" snabbare än en mening.

Förebilderna, beskrivna och inte kopierade:
- **Vetenskapsprogram på tv:** svart bakgrund, en tunn färgad linje vid rubriken och vit, ren text i nederkanten ("lower thirds") som presenterar en plats eller ett årtal.
- **Datajournalistik från stora tidningar:** tidsaxlar där varje rad är en händelse och en markerad linje säger "här är vi nu", siffror i monospace och korta förklarande rader ovanför grafiken.
- **Dokumentärfilmens kapitel:** när berättelsen byter scen kommer svarta band upptill (bredbild), rubriken glider in och stegräknaren säger "Kapitel · steg 2 av 3".

Varför det passar populärvetenskap: sidans kärna är *samtidighet och avstånd i tid*. Det är just det som datagrafik är bäst på att visa. Pyramiden och mammutarna blir inte längre två namn i en mening, utan en stapel som tonar in från en okänd början och en punkt mitt i den (bild `efter-bce-d`). Tonläget är lugnt och självsäkert: ingen pergamentkänsla och inga ramar efter tidsålder. Allt står i samma rena grafik, och det är innehållet som får vara spännande.

## 2. Designsystemet

### Typsnitt (alla fria, SIL Open Font License 1.1)

| Roll | Typsnitt | Licens | Används till |
|---|---|---|---|
| Rubrik och stora siffror | **Archivo** (Omnibus-Type), variabel bredd 62–125 | OFL 1.1 | Årtalet (800, smal bredd 72 %), rubriker i faktarutan, turen och panelerna, stora siffror |
| Brödtext | **Instrument Sans** (finns redan) | OFL 1.1 | All löptext och knappar |
| Data och bildtexter | **IBM Plex Mono** (finns redan) | OFL 1.1 | Etiketter i versaler, bildtexter ("BILD …"), årtal i staplarna, axlar |

IM Fell English används inte längre. Archivo hämtas från Google Fonts på samma sätt som de tre befintliga typsnitten. Det är alltså samma tjänst och inget nytt beroende i koden, men en ny typsnittsfil.

### Färgpalett (CSS-variabler i `css/dokumentar.css`)

```
--night:         #0a0c0f   bakgrund (nästan svart, kall)
--night-2:       #12161b   kort och paneler
--night-3:       #1c2229   hovring, knappbotten
--line:          #2a313a   avdelare
--control-line:  #5b6673   kontrollramar
--parchment:     #f2efe9   text (varmt vitt)
--parchment-dim: #a3abb5   sekundär text
--brass:         #ff7a3d   DEN ENDA accenten: signalorange
--brass-light:   #ffa274   fokusring
--ink-on-accent: #0a0c0f   text på orange
--dok-bar:       #d9d3c7   tidsstaplarna
--globe-sea:     #0f1f2b   havet (ny variabel, läses av js/globe.js)
--globe-land:    #d6cfc0   landet, benvitt
--globe-grid:    rgba(255,255,255,.06)   gradnät
--globe-equator: rgba(255,122,61,.38)    ekvatorn i orange
--globe-glow:    #5f7f98   atmosfären
```

Namnen `--brass` och `--parchment` är kvar, så att all befintlig CSS byter färg utan att skrivas om.

**Kontrast (WCAG AA kräver 4,5:1 för text och 3:1 för kontroller):**

| Förgrund | Bakgrund | Kontrast |
|---|---|---|
| text #f2efe9 | #0a0c0f | 17,1:1 |
| text #f2efe9 | kort #12161b | 15,8:1 |
| sekundär #a3abb5 | #0a0c0f / #12161b | 8,4:1 / 7,8:1 |
| orange #ff7a3d | #0a0c0f / #12161b | 7,6:1 / 7,0:1 |
| mörk text på orange | #ff7a3d | 7,6:1 |
| fokusring #ffa274 | #0a0c0f | 10,0:1 |
| kontrollram #5b6673 | #12161b | 3,1:1 |
| stapel #d9d3c7 | #12161b | 12,2:1 |

### Typskala

| Steg | Storlek | Typsnitt |
|---|---|---|
| Årtalet | clamp(64 px, 9vw, 128 px), mobil 52 px | Archivo 800, bredd 72 % |
| Rubrik 1 (faktarutan, panel) | clamp(24, 2,4vw, 32 px) | Archivo 800, bredd 80 % |
| Turens rubrik | 30 px (mobil 26, projektor 40) | Archivo 800 |
| Visste du?-texten | 20–22 px (mobil 18–19, projektor 28) | Archivo 700 |
| Stor siffra (km) | 34–40 px | Archivo 800, orange |
| Brödtext | 16 px (projektor 18) | Instrument Sans |
| Liten text | 14 px | Instrument Sans |
| Etikett | 12 px, bara korta versaler med spärrning | IBM Plex Mono |

Löptext är aldrig mindre än 13–14 px, enligt beslut 5 (2026-12-20).

### Ytor och kort

- Ett enda kort: svart (96–98 %), **en orange kantlinje på 4 px** (vänster på dator, överkant på mobil), hörnradie 2 px och en djup skugga. Faktarutan, Visste du?, turen, Samtidigt-panelen och hjälpen ser likadana ut. Det är rekommendation 10 ("ett formspråk"), driven hela vägen.
- Ramarna efter tidsålder (sten, papyrus, pergament med mera) stängs av i faktarutan.
- Knappar: platta och raka (radie 3 px), mörk glasbotten. Vald knapp får en orange understrykning och öppen knapp en orange fyllning. Gruppernas ramar är borta och gruppnamnen står som små orange etiketter.
- Vinjett runt hela bilden, så att kanterna mörknar som i en filmbild.

### Ikoner

Befintliga ikoner behålls. Nytt är bara grafiska tecken: ett orange streck före namnet "HISTORIA-GLOBEN", en orange punkt före seklet, en romb på tidslinjens nål och etiketten "BILD" före varje bildtext.

### Rörelse

| Vad | Hur | Lugn rörelse |
|---|---|---|
| Förtexter vid första laddningen | Globen tonar in, sedan årtalet, knapparna, tidslinjen och sist kortet (cirka 2,5 s). Ingen modal, ingen väntan, man kan klicka direkt | Av |
| Årtalet | Rullar fram till det nya året vid stora hopp, och lyser orange medan det rullar | Byts direkt |
| Tidsstaplarna | Växer fram en i taget. Nålen "du står här" tonar in sist | Står still |
| Stor siffra (km) | Räknas upp | Står still |
| Turens kapitelbyte | Svarta filmband glider in. Rubriken och texten glider in vid varje nytt steg | Av |
| Korten | Glider upp 18 px när de öppnas | Av |

`html.calm` och `prefers-reduced-motion` stänger av **all** animation och övergång i hela sidan, och årtalets räknare byter siffran direkt. Det är provat: med Lugn rörelse har korten `animation: none` och årtalet byts utan mellansteg.

### Bilder

Bilderna kommer först och är stora. I faktarutan är bilden 16:9 och går kant i kant, med bildtexten under i monospace ("BILD Mansa Musa på tronen …"), som i ett reportage. På mobil visas en låg bildremsa (21:9) redan i halvt läge, där bilden förut var dold. Bilderna får en lätt tonkorrigering (mättnad 85–90 %) och en mörk toning nertill, så att bildtexterna i Visste du? går att läsa. Märkningen "ILLUSTRATION" finns kvar och syns tydligare (vitt på svart).

## 3. Skärmbilder före och efter

Alla bilder ligger i `bilder/dokumentaren/` (WebP, 18–100 kB). Dator = 1280 × 800, mobil = 400 × 820, projektor = 1920 × 1080.

| Vy | Före | Efter |
|---|---|---|
| Startbilden, dator | `fore-start-d.webp` | `efter-start-d.webp` |
| Startbilden, mobil | `fore-start-m.webp` | `efter-start-m.webp` |
| Detaljvyn, dator | `fore-detalj-d.webp` | `efter-detalj-d.webp` |
| Detaljvyn, mobil | `fore-detalj-m.webp` | `efter-detalj-m.webp` |
| Samtidigt, dator | `fore-samtidigt-d.webp` | `efter-samtidigt-d.webp` |
| Samtidigt, mobil | `fore-samtidigt-m.webp` | `efter-samtidigt-m.webp` |
| Menyn, dator | `fore-meny-d.webp` | `efter-meny-d.webp` |
| Menyn, mobil | `fore-meny-m.webp` | `efter-meny-m.webp` |
| Turen steg 1, dator | `fore-tur-d.webp` | `efter-tur-d.webp` |
| Turen steg 2, dator | `fore-tur2-d.webp` | `efter-tur2-d.webp` |
| Turen steg 1, mobil | `fore-tur-m.webp` | `efter-tur-m.webp` |
| Turen steg 2, mobil | `fore-tur2-m.webp` | `efter-tur2-m.webp` |

Bara efter:
- `efter-visste-m.webp`: Visste du? utfällt på mobil, med tidsstaplar och avståndet.
- `efter-bce-d.webp`: kortet om mammutarna och pyramiden (2551 f.Kr.). Mammutarnas stapel tonar in från vänster, eftersom början är okänd i datan.
- `efter-start-p.webp`: projektorn, 1920 × 1080.

## 4. Enklare, snyggare och roligare

**Bort:**
- Dagens citat i årtalsrutan (finns kvar under Mer).
- Gruppramarna runt knapparna.
- Ramarna efter tidsålder i faktarutan.
- Raden med händelseknappar i Visste du? Staplarna är nu själva knapparna.
- Pergamentfärgen på korten och IM Fell English.
- Resultatet: en färg att lära sig (orange betyder "här och nu" eller "tryck här") och ett kortformat.

**Större:**
- Årtalet, 128 px på dator i stället för cirka 76 px. Det är sidans viktigaste siffra.
- Visste du?-texten som rubrik (22 px, fet).
- Rubrikerna i faktarutan och turen.
- Bilderna i faktarutan (16:9, kant i kant).
- Stegknapparna och Spela på projektor.

**Roligare, och varför:**
- **Tidsstaplarna** (`js/ui/dokumentar.js`): varje händelse i kortet får en stapel på samma tidsaxel, och en orange nål visar året man står på. Man *ser* att Mansa Musa och Ibn Battuta ligger ett år isär medan Tenochtitlan varar i 200 år. Ett tryck på en stapel öppnar händelsen. Det är beslut 1 i "Stora grepp" (dubbelspåret) gjort som grafik.
- **Avståndet i rum:** "3 500 km fågelvägen, Kairo – Tanger". Siffran räknas ur händelsernas egna koordinater (storcirkelavstånd, avrundat till hundratal) och räknas upp när kortet byts. Avstånd i tid och i rum står bredvid varandra.
- **Ärlig osäkerhet som grafik:** en händelse utan känd början (EDTF `../…`) tonar in från ingenting i stället för att få ett påhittat startår. Axelns ändar avrundas till jämna årtal, så att de inte läses som fakta.
- **Årtalet som rullar** och **filmbanden i turen** ger känslan av en berättelse som börjar.

## 5. Textexemplen

**Inga texter är omskrivna.** All text i prototypen kommer oförändrad ur `data/`. Grepp nummer ett i den här riktningen är att visa samtidigheten som grafik i stället för att skriva om texterna.

Nya gränssnittstexter i prototypen (bara på svenska och hårdkodade i `js/ui/dokumentar.js`; en riktig pull request lägger dem i alla fem filerna i `data/ui/`):
- "Samtidigt på tidslinjen"
- "Orange linje: året du står på"
- "okänd början"
- "km fågelvägen"
- "KAPITEL ·" (före stegräknaren i turen, i CSS)
- "BILD" (före bildtexten, i CSS)

## 6. Vad som ändras i koden och vad det kostar

| Fil | Ändring |
|---|---|
| `css/dokumentar.css` (ny, cirka 430 rader) | Hela utseendet: variabler, typsnitt, kort, knappar, menyer, tidslinje, tur, mobil, projektor och rörelse. Läggs ovanpå `style.css` |
| `js/ui/dokumentar.js` (ny, cirka 190 rader) | Tidsstaplar och avstånd, årtalets räknare, förtexter, turens scenbyte. Lyssnar bara på DOM:en och ändrar inget tillstånd |
| `js/globe.js` (+12 rader) | Grundkartans färger läses ur CSS-variabler (`--globe-*`), med samma färger som förut som reserv |
| `js/main.js` (+1 rad) | `window.__dokEvents = data.byId`, så att staplarna kan läsa händelserna. Bara för prototypen; en riktig lösning skickar `byId` till modulen |
| `index.html` (+4 rader) | Archivo från Google Fonts, den nya CSS-filen och modulen |

**Kostnad:** cirka 3–5 pull requests i en riktig version. Det mesta är CSS. Det som tar tid är att gå igenom alla tillstånd som prototypen inte har provat: lektionen, Platt karta, regionvyn, krig med Spela, jordens läge, jämförelsen, liggande telefon, iPad och de period-ramar som stängs av.

**Först, i 1–2 pull requests:**
1. **Tidsstaplarna i Visste du?** (med avståndet i km). De går att bygga i dagens tema med mässing i stället för orange. De ger mest och är en del av beslut 1 i "Stora grepp" (#4222). Inkluderar texterna på fem språk och ett nodtest för axeln (osäker början, f.Kr., avrundning).
2. **Typografin och färgerna som variabler** (Archivo för årtalet, globens färger som `--globe-*` och korten i ett formspråk), först bakom en inställning eller som prov på en gren, så att DasKrokodil kan jämföra med dagens tema.

## 7. Risker, förluster och krockar

**Det här förlorar man:**
- **Observatoriet.** CLAUDE.md säger "Rikard gillar stilen. Behåll den": mörkt observatorietema, pergament, mässing och IM Fell English. Den här riktningen byter pergament mot benvitt, mässing mot signalorange och IM Fell English mot Archivo. Det är den största krocken, och den kräver DasKrokodils beslut. Designgranskningen 2026-12-20 sa också: "Grundstilen håller … förfining, inte ett nytt tema".
- **Ramarna efter tidsålder** (#129) i faktarutan: en del av sidans charm och en ledtråd om tiden. Här stängs de av.
- **Känslan av en gammal karta.** Grafiken blir modern och journalistisk i stället för historisk.

**Krockar med beslut:**
- **Beslut 4 i "Stora grepp"** ("Årtalet på duken i Instrument Sans: nej nu, bara som provet i #4211") och beslut 10 i designgranskningen ("årtalets siffror prövas bara"). Prototypen byter årtalets typsnitt helt.
- **Startvyn 2026-12-10:** ingen välkomstmodal och ingen automatisk rotation. Prototypen håller sig till det, men förtexterna (cirka 2,5 s inton) är rörelse vid start. De är avstängda med Lugn rörelse.
- **Beslut 6 (Dagens citat):** prototypen döljer citatraden helt. Det går längre än beslutet, som bara flyttar ut citatet.
- **Rikespaletten och kategorifärgerna** är orörda, men de är gjorda för pergament. Mot det nya benvita landet behöver kontrasten mätas om.

**Risker:**
- **Avståndet i km** är en ny siffra som räknas fram av koden. Den följer källpolicyn punkt 5 (går att räkna fram ur datan), men en punkt för en region (till exempel "Mali" eller "Wrangelön") ger ett ungefärligt avstånd. Det står "fågelvägen" och avrundat till hundratal, men historikern bör godkänna regeln, till exempel att avståndet bara visas när båda platserna är städer eller punkter.
- **En orange accent för allt** kan bli tröttsam. Den används redan för både "nu" och "tryck här".
- **Prestanda:** vinjetten och skuggorna kostar lite på svaga telefoner. Det är inte mätt.
- **Inte provat:**
  - lektionsläget och Klassrummets duk (#4223)
  - Platt karta och regionvyn
  - krig i fokusläge
  - jordens läge
  - jämförelsen
  - liggande telefon
  - iPad
  - språken de/es/fr (de nya texterna finns bara på svenska)
  - skärmläsare (staplarna är knappar med namn och år, men inte provade med VoiceOver).
- **Inte omgjorda:** Lager-menyn (bara färgerna följer med), Hoppa till år, hjälpens innehåll, Om källorna, quizet och lärarkortet. De har nya färger men ingen egen formgivning.

## 8. Så kör ägaren prototypen

Gren: `prototyp/design-dokumentaren`

```
git fetch origin
git switch prototyp/design-dokumentaren
python3 -m http.server 8000
```

Öppna sedan `http://localhost:8000/` i webbläsaren. Fler adresser att pröva (kopiera en i taget):

```
http://localhost:8000/
http://localhost:8000/#y=-2550&l=funfacts
http://localhost:8000/#t=tre-platser-1325
```

Tryck "Visste du?" för att se staplarna, tryck en stapel för att öppna faktarutan och slå på Lugn rörelse under Mer → Inställningar för att se att allt står still.
