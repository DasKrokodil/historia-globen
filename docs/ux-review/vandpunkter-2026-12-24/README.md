# Vändpunkt enligt källan: fem förslag på en snyggare ruta (#465)

2026-12-24. DasKrokodil ville att en grafisk designer skulle ta fram förslag på en snyggare presentation. En grafisk designer, en interaktionsdesigner, en tillgänglighetsgranskare och en lärare (fyra agenter, var för sig) har svarat. Här är fem körbara skisser. Appen är inte ändrad.

## Rekommendation

**Bygg Randnoten (1), med hoppknappen högt upp i faktarutan.** Den passar alla fem texterna som de är, kräver ingen ändrad data och ser inte längre ut som rutorna "Om datumet" och "Källorna skiljer sig".

Vill du gå ett steg till: visa Waterloos två bedömningar var för sig, som i Rösterna (3). Det kräver ändrad datamodell och därmed ditt ja.

| Plats | Förslag (skiss) | Styrka | Största risk | Byggkostnad | Höjd i mobil* |
|---|---|---|---|---|---|
| **1** | Randnoten (skiss 1) | ärlig för alla fem texterna | diskret | liten | 242–314 px |
| **2** | Rösterna (skiss 3) | visar vem som säger vad, bäst i klassrum | Marathon och Salamis har ingen namngiven röst | medel, ny datamodell | 265–352 px |
| **3** | Vägskälet (skiss 2) | känns igen direkt | symbolen lovar två utgångar, som bara Salamis text beskriver | liten | 249–321 px |
| **4** | Hopfälld (skiss 5) | tar minst plats | texten göms, och få öppnar den | liten–medel | 104 px stängd |
| **5** | Om och då (skiss 4) | går snabbast att läsa | ser ut som alternativhistoria | medel–stor, ny datamodell | 218–388 px |

\* Uppmätt i skisserna, svensk text. Byggkostnaden är en bedömning efter läsning av koden.

Svara till exempel **"Bygg 1"**, **"Bygg 1 med vägskälet som tecken"** eller **"Bygg 1, och 3 för Waterloo"**. Numren är skissernas nummer.

## Så ser det ut i dag

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/0-i-dag-waterloo-dator.webp" width="560" alt="Dagens ruta vid Waterloo, dator"> | <img src="bilder/0-i-dag-waterloo-mobil.webp" width="200" alt="Dagens ruta vid Waterloo, mobil"> |

- Rubriken sitter mot överkanten och källan mot nederkanten (0 px luft), med ett stort hål mellan rubrik och text.
- Rutan har samma platta och kantstreck som "Om datumet" och "Källorna skiljer sig", fast den säger något annat.
- Rubriken har brödtextens typsnitt. Bara den grå plattan visar att det är en bedömning.
- Källänken är 18 px hög. Projektets krav är 44 px.
- Rutan syns inte när faktarutan öppnas; man måste rulla.

## Skisserna

Alla fem har rubriken "Vändpunkt enligt källan" kvar, källan direkt under och en ny stödrad: **"Källans bedömning, inte en del av förloppet."** Läraren ville ha en sådan rad, eftersom elever kan läsa "vändpunkt" som något som hände.

### 1. Randnoten

**Det man ser:** en not i marginalen. Tunna linjer över och under, en liten asterisk och rubriken i IM Fell English. Ingen platta.

- **Hoppknappen:** "Vändpunkt enligt källan" ligger högt upp i faktarutan och leder ner till rutan. Den kan byggas till vilket förslag som helst.
- **Bygge:** egen klass och CSS, liten ändring i `turningPointHtml`, en knapp och stödraden på fem språk.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/1-randnoten-waterloo-dator.webp" width="560" alt="Randnoten, Waterloo, dator"> | <img src="bilder/1-randnoten-waterloo-mobil.webp" width="200" alt="Randnoten, Waterloo, mobil"> |
| <img src="bilder/1-randnoten-marathon-oppnad-dator.webp" width="560" alt="Hoppknappen när Marathon just öppnats, dator"> | <img src="bilder/1-randnoten-marathon-oppnad-mobil.webp" width="200" alt="Hoppknappen när Marathon just öppnats, mobil"> |
| <img src="bilder/1-randnoten-kubakrisen-dator.webp" width="560" alt="Randnoten, Kubakrisen, dator"> | <img src="bilder/1-randnoten-kubakrisen-mobil.webp" width="200" alt="Randnoten, Kubakrisen, mobil"> |

**Alla fem händelserna:**

<img src="bilder/1-randnoten-alla.webp" width="760" alt="Randnoten för alla fem händelserna">

### 2. Vägskälet

**Det man ser:** en väg som delar sig, centrerad över rubriken. Grenarna är exakt lika och har inga etiketter, så att ingen utgång pekas ut.

- **Passar bäst för:** Salamis, där källan själv nämner två utgångar. Svagast för Adwa (kriget efter slaget) och Kubakrisen (en risk).
- **Läraren avråder:** elever kan tro att det bara fanns två möjligheter.
- **Bygge:** som 1. Tecknet kan också ersätta asterisken i 1.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/2-vagskalet-waterloo-dator.webp" width="560" alt="Vägskälet, Waterloo, dator"> | <img src="bilder/2-vagskalet-waterloo-mobil.webp" width="200" alt="Vägskälet, Waterloo, mobil"> |
| <img src="bilder/2-vagskalet-marathon-dator.webp" width="560" alt="Vägskälet, Marathon, dator"> | <img src="bilder/2-vagskalet-marathon-mobil.webp" width="200" alt="Vägskälet, Marathon, mobil"> |

**Alla fem händelserna:**

<img src="bilder/2-vagskalet-alla.webp" width="760" alt="Vägskälet för alla fem händelserna">

### 3. Rösterna

**Det man ser:** ett inramat kort där namnet på den som bedömer står först. Waterloo får två lika stora röster under varandra. Inga citattecken, eftersom texterna är omskrivningar; stödraden säger "Återgivet med våra ord."

- **För skolan:** lärarens val på projektor i åk 8. Parkinson och Clausewitz svarar på olika frågor, så det får aldrig stå "mot" mellan dem.
- **Bygge:** `turningPoint` måste delas upp i avsändare och text på fem språk, med schema och validering.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/3-rosterna-waterloo-dator.webp" width="560" alt="Rösterna, Waterloo, dator"> | <img src="bilder/3-rosterna-waterloo-mobil.webp" width="200" alt="Rösterna, Waterloo, mobil"> |
| <img src="bilder/3-rosterna-kubakrisen-dator.webp" width="560" alt="Rösterna, Kubakrisen, dator"> | <img src="bilder/3-rosterna-kubakrisen-mobil.webp" width="200" alt="Rösterna, Kubakrisen, mobil"> |

**Alla fem händelserna:**

<img src="bilder/3-rosterna-alla.webp" width="760" alt="Rösterna för alla fem händelserna">

### 4. Om och då

**Det man ser:** villkoret till vänster och källans bedömning till höger, med ord ur källtexten. Hela texten står under.

- **Avråds av designern, läraren och tillgänglighetsgranskaren** i formen "två utgångar". Bara Salamis har två; Kubakrisen har ingen och får ingen uppställning.
- **Risk:** "Om kriget hade pågått två veckor till → etiopierna skulle ha besegrats" ser ut som ett förlopp, fast det är en historikers åsikt. Det ligger nära det som beslutet 2026-11-13 förbjuder.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/4-om-och-da-salamis-dator.webp" width="560" alt="Om och då, Salamis, dator"> | <img src="bilder/4-om-och-da-salamis-mobil.webp" width="200" alt="Om och då, Salamis, mobil"> |
| <img src="bilder/4-om-och-da-waterloo-dator.webp" width="560" alt="Om och då, Waterloo, dator"> | <img src="bilder/4-om-och-da-waterloo-mobil.webp" width="200" alt="Om och då, Waterloo, mobil"> |

**Alla fem händelserna:**

<img src="bilder/4-om-och-da-alla.webp" width="760" alt="Om och då för alla fem händelserna">

### 5. Hopfälld

**Det man ser:** en rad med rubriken och vem som bedömer. Tryck för att läsa. Källan syns även när rutan är stängd.

- **Avråds av tillgänglighetsgranskaren** och är interaktionsdesignerns reserv. Texten är bara en mening, så man sparar lite plats men gömmer poängen.
- **Bygge:** det öppna läget måste sparas för sig, annars öppnas "Om datumet" när kortet ritas om.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/5-hopfalld-waterloo-stangd-dator.webp" width="560" alt="Hopfälld, stängd, dator"> | <img src="bilder/5-hopfalld-waterloo-stangd-mobil.webp" width="200" alt="Hopfälld, stängd, mobil"> |
| <img src="bilder/5-hopfalld-waterloo-oppen-dator.webp" width="560" alt="Hopfälld, öppen, dator"> | <img src="bilder/5-hopfalld-waterloo-oppen-mobil.webp" width="200" alt="Hopfälld, öppen, mobil"> |

**Alla fem händelserna:**

<img src="bilder/5-hopfalld-alla.webp" width="760" alt="Hopfälld, öppen, för alla fem händelserna">

## Prövat på papper och bortvalt

- **Vågskål:** varje lutning blir vår dom, och en rak våg påstår en jämvikt som källan inte nämner.
- **Markering på en tidslinje:** ser ut som något som hände. "Två veckor till" är dessutom tid som aldrig inträffade.
- **Citatkort med citattecken:** texterna är omskrivningar, inte citat.
- **Mätare för Kubakrisen:** gör Kennedys bedömning, återgiven av Allison, till en skenbart exakt mätning.
- **Rubriken "Kunde det ha gått annorlunda?":** låter som vår fråga och lovar ett alternativt förlopp.

## Gäller vilket förslag som än byggs

- Rutan ligger kvar efter förloppet. Den visas aldrig i lektionsläget för åk 4–6, och det gäller även hoppknappen.
- Provläget Följder (`ledToHtml`) delar i dag klassen `detail-turning`. Det måste få en egen klass, annars får fakta samma utseende som bedömningar.
- Linjer och tecken använder `--card-accent`. `--card-line` är genomskinlig i den antika ramen och skulle försvinna vid Marathon och Salamis.
- Ingen rörelse, utom mjuk rullning vid hoppet. Med minskad rörelse sker hoppet direkt.

## Kontrollerat

I Chromium, 1280 och 400 px, för alla fem händelserna: minst 5,0:1 i textkontrast, minst 44 px höga tryckytor i rutan, minst 14 px text, ingen sidledsrullning, inga konsolfel och inga externa anrop. Hoppknappen flyttar fokus till rubriken, och den hopfällda rutan öppnas med Enter.

**Inte prövat:** riktig skärmläsare, elever eller lärare, 200 % text och de andra fyra språken.

**Frågor från läraren om texterna** (rör inte formen): säger artikeln till vems fördel Clausewitz menade att slaget hade avgjorts? Kan "fifty-fifty" bli "hälften"? Kan Salamis delas i två meningar?

## Prova skisserna

De ligger inte på dev, eftersom `docs/` inte publiceras. Kör `python3 -m http.server 8123` i repots rot och öppna:

```
http://localhost:8123/docs/ux-review/vandpunkter-2026-12-24/1-randnoten.html
http://localhost:8123/docs/ux-review/vandpunkter-2026-12-24/2-vagskalet.html
http://localhost:8123/docs/ux-review/vandpunkter-2026-12-24/3-rosterna.html
http://localhost:8123/docs/ux-review/vandpunkter-2026-12-24/4-om-och-da.html
http://localhost:8123/docs/ux-review/vandpunkter-2026-12-24/5-hopfalld.html
```

Skiss och händelse väljs överst. Faktarutan är appens egen HTML och CSS; klotet bakom är en skärmbild, och övriga knappar gör inget. Texterna är de rättade ur pull request #4748, hämtade med `gemensam/plocka.py`; bilden av i dag har den äldre texten. Uppdelningen i skiss 3 och 4 är gjord för skisserna, och skriptet stannar om ett ord i den inte finns i texten. `gemensam/hamta.mjs` hämtar faktarutorna, `gemensam/skarmbilder.mjs` gör skärmbilderna och kontrollerna.
