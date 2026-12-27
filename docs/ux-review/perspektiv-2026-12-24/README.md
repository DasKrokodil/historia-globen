# Samma krig, olika namn: fem sätt att visa det (#558)

2026-12-24. DasKrokodil tyckte att det är intressant att samma krig har olika namn, och undrade om det kan visas på ett annat sätt än i provläget `?prova=perspektiv`. En historiker, en geograf, en ux-granskare, en lärare, en grafisk designer och en interaktionsdesigner (sex agenter, var för sig) har svarat. Här är fem alternativ som körbara skisser. Appen är inte ändrad.

## Rekommendation

**Bygg Namnspåret (1) och ta bort väljaren.** Alla fyra namnen syns samtidigt i krigets faktaruta, på en gemensam tidslinje. Då ser man direkt att start och slut skiljer sig, och kartan står stilla.

Fem av de sex rollerna satte namnen på en gemensam tidslinje först, eller som det enda som ska byggas om det bara blir en sak. Geografen satte Berättelsen först och tidslinjen tvåa. Fem av sex avrådde från att bara sätta namnen på globen.

| Ordning | Alternativ | Passar bäst för | Byggkostnad | Största risk |
|---|---|---|---|---|
| **1** | Namnspåret | alla, mobil, i egen takt | liten–medel | banden kan läsas som fyra olika krig |
| **2** | Året frågar | den som bara drar i tiden | liten–medel | "Ja" och "Nej" utan att man läser varför |
| **3** | Berättelsen | klassrum åk 7–9, projektor | medel | mest ny text på fem språk |
| **4** | Sida vid sida | pararbete, dator | liten–medel | ser ut som två motståndare |
| **5** | Namnen på globen | överblick på dator | stor | namnet läses som att hela landet tycker så |

1, 2 och 3 går att bygga i den ordningen; de använder samma rader. Byggkostnaden är en grov bedömning efter läsning av koden, inte en mätning.

Svara till exempel **"Bygg 1"**, **"Bygg 1 och 2"** eller **"Bygg 1, sedan 3"**.

## Varför väljaren bör bort

- **Den blandar ihop uppgifter.** Med Ryssland valt står det "Stora fosterländska kriget", men texten under handlar fortfarande om hela världskriget, med 60–75 miljoner döda och början i Polen. Det ryska namnet gäller bara östfronten.
- **Den visar ett namn i taget.** Man måste minnas det förra för att kunna jämföra.
- **Den flyttar året.** Står globen på 1940 och man väljer Ryssland hoppar den till 1941 utan förklaring.

## Skisserna

### 1. Namnspåret

**Det man ser:** fyra namn i faktarutan med ett band var, 1931–1945. Det ljusa strecket är globens år. Fyllt band betyder att året räknas in. Tryck på ett namn för originalskrift, förklaring och källor.

- **Bygger på:** rutan "Samma krig, andra namn" i `js/ui/panel.js`, som ersätts och flyttas upp.
- **Mobil:** alla fyra banden syns utan att man rullar.
- **Skärmläsare:** banden är dolda; namn, år och "räknas in" eller "räknas inte än" läses som text.
- **Fler krig:** fungerar för alla krig som får fältet `perspectives`.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/1-namnsparet-1938-dator.webp" width="560" alt="Namnspåret år 1938, dator"> | <img src="bilder/1-namnsparet-1938-mobil.webp" width="200" alt="Namnspåret år 1938, mobil"> |
| <img src="bilder/1-namnsparet-utfalld-dator.webp" width="560" alt="Namnspåret med det ryska namnet utfällt, dator"> | <img src="bilder/1-namnsparet-utfalld-mobil.webp" width="200" alt="Namnspåret med det ryska namnet utfällt, mobil"> |

### 2. Året frågar

**Det man ser:** ett Visste du?-kort som frågar "Räknas 1938 in i kriget?" och svarar ja eller nej för varje namn. Svaret ändras när man drar i tiden: ett ja 1935, två 1938, tre 1940 och fyra 1942.

- **Bygger på:** Visste du?-korten. Kräver en egen korttyp.
- **Styrka:** det enda alternativet som besökaren hittar utan att först öppna kriget.
- **Behöver 1:** knappen "Jämför namnen" leder dit.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/2-aret-fragar-1938-dator.webp" width="560" alt="Året frågar, 1938, dator"> | <img src="bilder/2-aret-fragar-1938-mobil.webp" width="200" alt="Året frågar, 1938, mobil"> |
| <img src="bilder/2-aret-fragar-1942-dator.webp" width="560" alt="Året frågar, 1942, dator"> | <img src="bilder/2-aret-fragar-1942-mobil.webp" width="200" alt="Året frågar, 1942, mobil"> |

### 3. Berättelsen

**Det man ser:** fem steg: 1931, 1937, 1939, 1941 och 1945. Globen vrids till händelsen där varje sätt att räkna börjar, och banden byggs på ett i taget. Sist kommer en elevfråga med svar.

- **Bygger på:** turerna. Alla fem händelserna finns redan på globen.
- **För skolan:** passar åk 7–9. Läraren vill behålla beslutet att inte ta med det i lektioner för åk 4–6.
- **Obs:** det första steget är det svagast belagda (en enda Wikipedia-artikel).

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/3-berattelsen-steg-1-dator.webp" width="560" alt="Berättelsen, steg 1, dator"> | <img src="bilder/3-berattelsen-steg-1-mobil.webp" width="200" alt="Berättelsen, steg 1, mobil"> |
| <img src="bilder/3-berattelsen-steg-4-dator.webp" width="560" alt="Berättelsen, steg 4, dator"> | <img src="bilder/3-berattelsen-steg-4-mobil.webp" width="200" alt="Berättelsen, steg 4, mobil"> |
| <img src="bilder/3-berattelsen-steg-5-dator.webp" width="560" alt="Berättelsen, sista steget, dator"> | <img src="bilder/3-berattelsen-steg-5-mobil.webp" width="200" alt="Berättelsen, sista steget, mobil"> |

### 4. Sida vid sida

**Det man ser:** två valfria namn i en tabell med dag för start och slut. Varje rad säger "Samma" eller "Skiljer sig".

- **Styrka:** visar att slutdagen skiljer sig, 9 maj och 2 september 1945. Det syns inte på årsbanden.
- **Svaghet:** bara två namn åt gången, och trångt på mobil.
- **Kräver:** ett nytt datumfält. I dag står dagarna bara i den löpande texten.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/4-sida-vid-sida-ryssland-kina-dator.webp" width="560" alt="Sida vid sida, Ryssland och Kina, dator"> | <img src="bilder/4-sida-vid-sida-ryssland-kina-mobil.webp" width="200" alt="Sida vid sida, Ryssland och Kina, mobil"> |

### 5. Namnen på globen

**Det man ser:** pratbubblor där berättaren finns, inte där kriget stod.

- **Svaghet:** USA syns aldrig samtidigt som Ryssland och Kina, eftersom klotet bara visar en sida. På mobil ryms en bubbla åt gången.
- **Risk:** en bubbla över ett land ser ut som att alla där säger så. Kinas två synsätt hamnar på samma plats.
- **Kräver:** koordinater i datan. Platserna i skissen är geografens förslag, inte källuppgifter.

| Dator 1280 px | Mobil 400 px |
|---|---|
| <img src="bilder/5-namnen-pa-globen-kina-dator.webp" width="560" alt="Namnen på globen, Ryssland och Kina, dator"> | <img src="bilder/5-namnen-pa-globen-kina-mobil.webp" width="200" alt="Namnen på globen, Ryssland och Kina, mobil"> |
| <img src="bilder/5-namnen-pa-globen-usa-dator.webp" width="560" alt="Namnen på globen, USA, dator"> | <img src="bilder/5-namnen-pa-globen-usa-mobil.webp" width="200" alt="Namnen på globen, USA, mobil"> |

## Regler som gäller vilket alternativ som än väljs

- **Ändras aldrig:** händelsens egna år, dagar och platser, antalet döda, parterna, markören och kartan.
- **Rubriken** blir "Kriget har flera namn", inte "Samma krig, andra namn". Det ryska namnet gäller en del av kriget, inte hela.
- **Skriv "räknas från"**, inte "började". Undvik "perspektiv", "version" och "sanning" i gränssnittet.
- **Behåll avsändaren:** "Kina, partiets syn sedan 2017" och "Kina, traditionell syn", aldrig bara "Kina".
- **Anspråk hör inte hit.** "X hävdar att …" kräver ett eget beslut (2026-11-03).
- **Inga flaggor, inga rikesfärger** på banden och ingen färgläggning av länder. Gränserna i kartdatan flyttar sig under kriget, och ockupation kan då läsas som tillhörighet.

## Hur säkra är de fyra raderna?

Historikern öppnade alla åtta källsidorna 2026-12-24. Namn och år stämmer.

| Rad | Belägg |
|---|---|
| USA:s nationalarkiv, 1939–1945 | Bäst: tre sidor hos National Archives |
| Ryssland, 1941–1945 | Medel: bara Wikipedia (engelska och ryska). En källa anger 8 maj som slut, en annan 9 maj |
| Kina, traditionell syn, 1937–1945 | Medel: Wikipedia, och ett beslut av folkkongressen för slutet |
| Kina, partiets syn, 1931–1945 | Svagast: en enda Wikipedia-artikel |

Raden för USA har samma namn och år som globen. Historikern tycker därför att den inte är ett eget perspektiv. Skisserna behåller den som jämförelse, med avsändaren "USA:s nationalarkiv".

## Fler krig: kandidater

Bara andra världskriget har fältet `perspectives` i dag. Inget nedan är inlagt. Historikern har öppnat de länkade sidorna; de flesta är Wikipedia, så en bättre källa bör sökas före införandet.

| Krig (händelse-id) | Vad som skiljer | Källa |
|---|---|---|
| **Paraguaykriget** (`paraguaykriget`), bäst härnäst | Guerra do Paraguai, Guerra de la Triple Alianza och Guerra Guasu. Samma år för alla | [pt](https://pt.wikipedia.org/wiki/Guerra_do_Paraguai), [es](https://es.wikipedia.org/wiki/Guerra_de_la_Triple_Alianza) |
| **Sjuårskriget** (`sjuarskriget`) | I USA French and Indian War, 1754–1763, bara Nordamerika. Globen har 1756–1763 | [USA:s utrikesdepartement](https://history.state.gov/milestones/1750-1775/french-indian-war), [en](https://en.wikipedia.org/wiki/French_and_Indian_War) |
| **Imjinkriget** (`imjinkriget`) | Korea och Japan har två namn för två invasioner, Kina ett eget | [en](https://en.wikipedia.org/wiki/Imjin_War) |
| **Indiska upproret** (`indiska-upproret-1857`) | Första frihetskriget eller Indian Mutiny. Namnen är omstridda även i Indien | [en](https://en.wikipedia.org/wiki/Indian_Rebellion_of_1857) |
| **Algeriska frihetskriget** (`algeriska-frihetskriget`), känsligt | Franska staten bytte namn på det i lag 1999 | [fr](https://fr.wikipedia.org/wiki/Guerre_d%27Alg%C3%A9rie), [franska senaten](https://www.senat.fr/dossier-legislatif/ppl98-418.html) |
| **Koreakriget** (`koreakriget`), känsligt | Olika namn i Syd- och Nordkorea och Kina | [en](https://en.wikipedia.org/wiki/Korean_War) |

**Bör vänta:** sexdagarskriget, jom kippurkriget, Vietnamkriget, Bangladeshs befrielsekrig och Koreakriget. Rysslands krig mot Ukraina ska inte tas med.

## Det här är inte prövat

- Ingen riktig skärmläsare, elev eller lärare har provat skisserna. Rollerna är agenter.
- Skisserna är bara på svenska.
- Ryska och kinesiska tecken saknas i sajtens typsnitt och visas med enhetens eget. De ser därför olika ut på olika enheter.
- I skisserna delas titeln i svenska och originalskrift av ett skript. I appen bör originalnamnet få ett eget fält, och det är en ändring av datamodellen som kräver ditt ja.

## Prova skisserna

De ligger inte på dev, eftersom `docs/` inte publiceras. Kör `python3 -m http.server 8123` i repots rot och öppna:

```
http://localhost:8123/docs/ux-review/perspektiv-2026-12-24/1-namnsparet.html
http://localhost:8123/docs/ux-review/perspektiv-2026-12-24/2-aret-fragar.html
http://localhost:8123/docs/ux-review/perspektiv-2026-12-24/3-berattelsen.html
http://localhost:8123/docs/ux-review/perspektiv-2026-12-24/4-sida-vid-sida.html
http://localhost:8123/docs/ux-review/perspektiv-2026-12-24/5-namnen-pa-globen.html
```

Uppgifterna plockas ur `data/handelser/1900-1945.json` med `gemensam/plocka.py`, som stannar om en dag inte står i radens not. Fem saker är skrivna för skisserna: vad varje namn omfattar, de korta avsändarna, berättelsens stegtexter, elevfrågan och platserna i skiss 5. Skärmbilderna görs med `gemensam/skarmbilder.mjs`.
