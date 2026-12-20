> **Länkarna är ändrade 2026-12-20:** bildlänkarna pekar nu på grenen `skarmbilder` (`stora-grepp-2026-12-20/klassrummet/`). Där ligger högst 8 utvalda bilder per koncept; bilder märkta "inte uppladdad" finns bara i prototypens arbetsmapp. Texten i övrigt är oförändrad från konceptet.

# Klassrummet: ett eget läge för lektioner (stora grepp 2026-12-20)

Kortnamn: `klassrummet`. Gren: `prototyp/stora-grepp-klassrummet`. Skrivet av en designer av digitala läromedel. Allt innehåll i prototypen kommer ur turernas lärarfält i `data/turer/`. Inget nytt innehåll är skrivet.

## 1. Idén i en mening

**Klassrummet är en egen ingång med tre skärmar: lärarens förberedelse, duken som visas för klassen och elevens egen skärm. De knyts ihop med en kort kod på tavlan, till exempel `VIK3`, i stället för med konton eller en server.**

### Problemet den löser

Dagens lektionsläge är den vanliga sidan med ett band överst. Lektionen ärver därför alla problem som gäller utforskaren:

- **Rörigt framför klass.** Läraren i användartestet sa "ostadigt framför klass" (S-17). Etiketter som inte hör till lektionen dyker upp (S-17), och kortet är två rader högt när skärmen ligger ned (S-23, U-22).
- **För liten text på duken.** Det mesta är 13–16 px på en projektor (S-07, S-08, TG-02, GD-16). Årsskalan dimmas till 1,9:1 just under lektionen (TG-03). Se före-bilden nedan: i 1920 px tar lektionskortet en sjättedel av duken.
- **Det bästa ligger i data men syns inte.** Lektionerna har redan mycket bra material i data:
  - frågor att samtala om, möjliga svar och exit ticket
  - ordlista, förkunskaper och lärartext
  - koppling till Lgr22 med källa
  
  I dag syns det mesta bara på utskriften. Utskriften fungerade inte för läraren i testet (testartefakt, men "Johan gav upp på utskrift").
- **Tur eller lektion är oklart.** Läraren förstår inte skillnaden (S-19), och Hjälpen säger inget om lektioner (S-29).
- **Eleverna har ingen egen roll.** Det finns en elevlänk. Men eleven får samma sida som läraren, med menyerna dolda. Där finns ingenstans att svara på frågan.
- **Utgångarna är oklara.** Det är otydligt hur man kommer hem och vart man hamnar efteråt (S-11, ID-05, ID-06).

Benchmarken säger samma sak från andra hållet:

- **Kahoot:** man läser upp frågan och eleverna svarar utan att läsa. Livespelet kräver dock en server och passar inte här.
- **nullschool:** visar ett läge där allt utom globen göms.
- **SO-rummet:** har en rad med tid och verktyg under rubriken (benchmark idé 6).

Klassrummet tar det som går att göra utan server: **duken styr samtalet, och koden på tavlan ersätter uppkopplingen.**

## 2. Upplevelsen steg för steg

### Läraren med projektor (huvudpersonen)

**Första 30 sekunderna (kvällen före eller i rasten):**

- Läraren går till `historiagloben.se/klass`. I prototypen heter adressen `?klass`, och ingången finns också överst i För lärare.
- Hon ser två dörrar: **Jag är lärare** och **Jag är elev**.
- Under Jag är lärare finns lektionerna som kort, filtrerade på årskurs. Varje kort visar årskurs, minuter, antal steg och hur många samtal lektionen har.
- Hon väljer "Vikingatiden och världen samtidigt" (åk 4–6).

**Första 5 minuterna (förberedelse):**

- **Lektionsplanen** visar lektionens gång som en lodrät tidslinje:
  - stegen med årtal och kapitel
  - märket **Samtal** där steget har en fråga
  - märket "Forskare oense" där källorna säger det
  - frågan och det möjliga svaret, som fälls ut med ett tryck
  - sist exit ticket
- Till höger står:
  - elevkoden och en QR-kod
  - kopplingen till Lgr22 med länk till Skolverket
  - förkunskaper, ord att kunna och lärartexten
- Har lektionen en förvarning (Förintelsen) står den här, till läraren. Den visas inte på duken. Läget "gissa platsen" är då avstängt från början.
- Hon kryssar i om klassen ska få gissa platsen. Sedan trycker hon **Visa på duken**.

**På duken (lektionen):**

- **Duken** har inga menyer. Den visar:
  - årtalet stort i Instrument Sans (cirka 100 px vid 1920 px)
  - lektionens namn
  - en tidsremsa längst ner med en prick per steg, så att avståndet i tid syns
  - koden **Följ med VIK3** i hörnet
  - Föregående och Nästa (64 px)
- Varje steg har upp till tre faser:
  1. **Gissa:** "År 868. Var på jorden är vi nu?" Globen står kvar där förra steget var. Eleverna pekar. Nästa: globen flyger till Dunhuang. Själva flygningen visar samtidigheten, som är sidans kärna.
  2. **Berätta:** stegets rubrik i cirka 60 px och texten i 28–34 px. Kortet står till vänster, och klotet flyttas så att platsen syns bredvid kortet.
  3. **Samtal:** frågan stort över en mörkad glob. Under den finns knapparna **1. Själv 1 min, 2. Par 2 min, 3. Alla** med en klocka. Knappen **Visa ett möjligt svar** visar svaret ur data, med kort S.
- Sist visas **Exit ticket** och en sida "Klart" med två val: Tillbaka till planen eller Fri glob.
- **Klicker och tangenter:** PageDown och PageUp (det är vad en presentationsklicker skickar), pilarna, Q för den stora QR-koden och S för svaret.
- **Avsluta** leder alltid tillbaka till planen. Det finns aldrig mer än en utgång.

**Nästa besök:**

- Läraren går till samma adress och väljer en ny lektion.
- Planen är samma sida som hon skriver ut från. Koden för steget hon vill börja på står vid varje steg i planen (`VIK5`), så att hon kan börja mitt i nästa gång.
- (Inte byggt: "senast visad" i webbläsarens minne. Kräver beslut, se avsnitt 6.)

### Barnet, 11 år, åk 5

**Första 30 sekunderna:**

- Barnet ser `VIK3` på duken, öppnar `historiagloben.se/klass` på sin Chromebook eller surfplatta, skriver `vik3` och trycker **Gå in**.
- Koden fungerar med små och stora bokstäver. En felskriven kod ger svaret "Den koden finns inte. Den står på tavlan, till exempel VIK3."
- Med kamera går det också att skanna QR-koden.

**Första 5 minuterna:**

- **Elevens skärm** visar globen överst och ett ark under. På dator ligger arket som en panel till höger. Arket innehåller:
  - årtal och kapitel
  - stegets rubrik och text i 18 px
  - **Ord** som knappar. "bokrulle" fälls ut med förklaringen ur lektionens ordlista. Bara de ord som finns i stegets text visas.
- I steg med samtal visas rutan **Fundera och prata i par**: frågan, en skrivruta och raden "Det du skriver sparas inte och skickas inte."
- **Visa stort** gör svaret till svart text på pergament över hela skärmen. Eleven kan hålla upp skärmen som en miniwhiteboard.
- **Jämför med ett möjligt svar (när läraren säger till)** ligger bakom ett tryck.
- Barnet kan bläddra själv. Koden på duken visar var klassen är.

**Nästa besök:** inget att logga in på. Ny lektion, ny kod.

### Den nyfikna vuxna

- Den vuxna märker inget av Klassrummet. Startsidan är som förut.
- Klassrummet är ett eget rum med en egen adress. Det lägger ingenting nytt ovanpå utforskaren.
- Hittar hon dit, kan hon läsa en lektionsplan som en berättelse med frågor och svar, och starta duken på sin egen dator.
- **Nästa besök:** som förut. Konceptet ändrar inget i utforskaren. Det tar bort lektionstrycket från den (se avsnitt 4).

## 3. Skärmbilder

Alla bilder ligger i skärmbildsgrenen (`skarmbilder`, mappen `stora-grepp-2026-12-20/klassrummet/`).

**Före och efter: lektionen på projektor, 1920 px.** Före: lektionskortet är 480 px brett, och brödtexten är 16 px:
![före lektion 1920](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/fore-lektion-1920.webp)
Efter: duken, fasen Berätta:
![efter duk berätta 1920](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-duk-beratta-1920.webp)

**Samtal med klockan och svaret visat (1920 px):**
![samtal](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-duk-samtal-1920.webp)

**Gissa platsen (1280 px) och den stora QR-koden (1920 px):**
![gissa](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-duk-gissa-1280.webp)
*(qr: bilden är inte uppladdad)*

**Före och efter: lärarens ingång.** Före: För lärare är ett kort under Mer, ovanpå globen:
*(före För lärare: bilden är inte uppladdad)* *(före För lärare mobil: bilden är inte uppladdad)*
Efter: Klassrummets start och lektionsplanen:
*(hem: bilden är inte uppladdad)* ![hem mobil](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-hem-400.webp)
![plan](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-plan-1280.webp) *(plan mobil: bilden är inte uppladdad)*
*(förvarning i planen: bilden är inte uppladdad)*

**Före och efter: elevens skärm (400 px och Chromebook 1366 px).** Före: eleven får samma lektionsvy som läraren:
*(före lektion mobil: bilden är inte uppladdad)*
Efter:
![elev](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-elev-400.webp) ![elev uppgift](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-elev-uppgift-400.webp) *(visa stort: bilden är inte uppladdad)*
*(elev dator: bilden är inte uppladdad)*

**Duken i mobilbredd** (läraren styr från telefonen eller speglar den):
*(duk mobil: bilden är inte uppladdad)* *(duk samtal mobil: bilden är inte uppladdad)*

Ingen vy har horisontell scroll vid 400 px. Konsolen visade inga fel i någon av körningarna.

## 4. Vad som ändras i dagens sida

**Nytt:**

- **Klassrummet** med tre vyer:
  - start med två dörrar
  - lektionsplan
  - duk
  - elevens skärm
- **Elevkoder** per lektion och steg (`VIK3`, `FORI1`). Koden byggs ur turens id i prototypen. I riktig drift bör den vara ett fast fält i data.
- **Faserna** Gissa, Berätta och Samtal, med klockan Själv, Par och Alla.
- **Klickerstöd** med PageUp och PageDown.
- **Förvarningen** flyttas till läraren, i planen, i stället för att visas för hela klassen på duken. Eleven får den som förut på sin egen skärm.

**Flyttas:**

- Ingången **För lärare** under Mer blir en länk till Klassrummet. Lektionslistan, "Starta som lektion", "Kopiera lärarlänk" och Presentationsläge flyttar dit.
- **Utskriften** flyttar till lektionsplanen, där läraren redan har bestämt sig.
- **QR-koden från #4185** återanvänds. Den visas på duken och i planen, inte i en dialog.

**Tas bort (i sista etappen, inte i första steget):**

- **Lektionsbandet** och lektionsläget ovanpå utforskaren, alltså `m=lektion`. Gamla länkar skickas vidare till duken eller elevens skärm.
- **Knappen "Starta som lektion"** i Turer. Turer blir bara turer. Då försvinner frågan om tur eller lektion (S-19).
- **Presentationsläget** (`?presentation=1`). Duken gör det jobbet bättre.

**Oförändrat:** utforskaren, startsidan, turerna, globen och datamodellen. Arkitekturen är densamma: inget byggsteg, ES-moduler, three.js och ingen server.

## 5. Nytt innehåll som krävs

Prototypen visar bara det som finns. Men den visar också var luckorna är. Räknat ur `data/turer/` 2026-12-20:

| Innehåll | Finns | Saknas | Märkning |
|---|---|---|---|
| Lektioner för åk 4–6 | 1 (Vikingatiden) | Minst 3–5 till. Det är målgruppens mitt. | Nytt innehåll krävs, ska källkontrolleras |
| Lektioner för F–3 | 2 | (inte målgrupp) | – |
| Lektioner för åk 7–9 | 13 | – | – |
| Möjligt svar på samtalsfrågor | 10 av 79 frågor | 69 svar | Nytt innehåll krävs, ska källkontrolleras (svaren ska bygga på stegets källor) |
| Möjligt svar på exit ticket | 3 av 16 | 13 | Nytt innehåll krävs, ska källkontrolleras |
| Ordlista | 6 av 16 lektioner | 10 lektioner | Nytt innehåll krävs, ska källkontrolleras |
| Elevkod per lektion | 0 | 16 korta fält (`code`) | Inte fakta, bara ett id |
| Elevtexter (du-form, enklare) för åk 4–6 | delvis (#1316, `young`) | Per steg i nya lektioner | Nytt innehåll krävs, ska källkontrolleras |

- **Gränssnittstext:** cirka 60 nya strängar i fem språk. Det är vanligt översättningsarbete.
- **Läroplanen:** kopplingen till Lgr22 finns redan i data, med källa, och prototypen visar den som den står. Inget nytt om läroplanen är skrivet.

## 6. Risker och motargument

- **"Det blir en andra sida att underhålla."** Sant. Men den återanvänder turspelaren, globen och datan. Det som tillkommer är cirka 430 rader JS och 220 rader CSS i prototypen. Det som tas bort i sista etappen (lektionsbandet, lektionsundantagen i `tour.js`, presentationsläget) är också mycket kod. Netto blir det troligen jämnt, och lektionsundantagen i utforskaren försvinner.
- **"Utan server följer eleverna inte läraren av sig själva."** Det stämmer, och det är ett medvetet val. Koden på duken byts per steg, så den som tappar bort sig skriver den nya koden. En skeptiker säger att Kahoot-känslan uteblir. Svaret är att samtalet i klassrummet är poängen, inte att alla skärmar blinkar samtidigt. Synk skulle kräva en server och bryter mot arkitekturbeslutet.
- **Elevernas svar sparas inte.** En elev som laddar om tappar texten. Det är rätt för integriteten. Men det kommer att irritera. Alternativ som kräver beslut:
  - spara i webbläsaren (`sessionStorage`) tills fliken stängs
  - "Kopiera mitt svar" till skolans eget verktyg
- **Gissa platsen kan bli fel ton.** I svåra lektioner blir det en lek med något allvarligt. Därför är Gissa av från början när lektionen har en förvarning. Det bör granskas av `ux-tillganglighet` och en lärare.
- **Kortkoder kan krocka eller missförstås.** `FORI` och `FORS` (Förintelsen och Första världskriget) ligger nära varandra. I riktig drift: fasta, granskade koder i data, och inga koder som bildar olämpliga ord.
- **QR-skanning på Chromebook är krångligt** (kameran sitter fel). Därför är den skrivbara koden huvudvägen och QR reserv.
- **Projektorn är inte provad på en riktig duk.** Storlekarna bygger på riktmärken (minst cirka 24 px brödtext vid 1280 px). De måste provas i ett riktigt klassrum (samma förbehåll som TG-08).
- **Typsnittet avviker:** årtalet står i Instrument Sans på duken, inte i IM Fell. Skälet är att IM Fells siffror läses som bokstäver på avstånd (GD-01). Det är ett avsteg från stilen och kräver DasKrokodils ja. Rubriker och frågor står kvar i IM Fell.
- **Det man förlorar:**
  - Lektionen är inte längre "samma sida" som utforskaren.
  - En elev som vill utforska fritt mitt i lektionen måste lämna.
  - Duken har bara "Öppna händelsen" och "Källor", inte Samtidigt-panelen.
  
  Det är avsiktligt: färre vägar framför klass.

## 7. Kostnad och etapper

**Etapp 1 (1–2 pull requests): Duken.**

1. Duken som nytt läge för befintliga lektionslänkar:
   - stor typ, tidsremsa och Föregående och Nästa
   - klicker och tangenter
   - faserna Berätta och Samtal, med Själv, Par och Alla och "Visa ett möjligt svar" där svar finns
   
   Lektionsbandet finns kvar som reserv. Löser S-17, S-07 och S-08 på projektor, TG-02, TG-03 och GD-16.
2. Elevkoden på duken och den skrivbara koden på `?k=`, ovanpå QR från #4185. Kräver beslut om fältet `code` i data.

**Etapp 2: Lektionsplanen och Klassrummets start.** För lärare under Mer pekar dit, och utskriften flyttar dit. Förvarningen flyttar till planen.

**Etapp 3: Elevens skärm:** ord, skrivruta och Visa stort.

**Etapp 4: Städa.** Lektionsbandet, "Starta som lektion" i Turer och presentationsläget tas bort, och gamla länkar skickas vidare. Hjälpen och `historiagloben.se/klass` (en liten `klass/index.html` som skickar vidare, utan byggsteg).

**Löpande, innehåll:** 3–5 lektioner för åk 4–6, 69 möjliga svar och 13 svar på exit ticket. Det är det största arbetet, och det är historikerarbete enligt källpolicyn.

**Grov uppskattning:** etapp 1 medel, etapp 2–3 medel, etapp 4 liten till medel. Innehållet är stort.

## 8. Hur man vet att det fungerar

**Med personor (samma verktyg som 2026-12-20):**

- **p2 Johan på projektor 1920.** Han förbereder och kör en lektion i tre steg.
  - Mäts: tid från start till första steget på duken, antal tryck och irritation.
  - Fråga: "Är skärmen lugn nog framför klass?" (S-17)
- **Ett barn (11 år) på Chromebook 1366 och iPhone 400** skriver in koden från en skärmbild av duken.
  - Mäts: hur ofta det lyckas på första försöket och tid till rätt steg.
- **Skeptikern p11:** syns källorna fortfarande i Klassrummet?

**Mätinstrument:**

- Kollisionskartan på duken i 1920, 1280 och 400 px.
- Minsta textstorlek på duken: mål minst 24 px brödtext vid 1280 px, mätt.
- Kontrast i tidsremsan: mål minst 4,5:1.

**Med riktiga människor (det som räknas):**

- En lärare och en klass i 20 minuter med en riktig projektor.
  - Kan eleverna i sista raden läsa frågan?
  - Hinner Själv, Par och Alla på 3 minuter?
  - Hur många elever kommer in med koden inom 1 minut?

**Ett mål att följa:** läraren ska kunna starta en lektion på duken inom 30 sekunder från adressen, utan hjälp.

## 9. Så kör DasKrokodil prototypen

Gren:
```
prototyp/stora-grepp-klassrummet
```

1. Hämta grenen och starta sidan:
```
git fetch origin
git switch prototyp/stora-grepp-klassrummet
python3 -m http.server 8000
```
2. Öppna lärarens ingång och elevens kod i webbläsaren (gärna elevens på telefonen eller i ett smalt fönster):
```
http://localhost:8000/?klass
http://localhost:8000/?k=VIK3
```
3. Välj "Vikingatiden och världen samtidigt" och tryck **Visa på duken**. Bläddra med pilarna eller PageDown. Prova Q (elevkod), S (svar) och F (helskärm). I Samtal: tryck "1. Själv" för klockan.

Ingången finns också i den vanliga sidan under Mer → För lärare, "Öppna Klassrummet (prototyp)". Prototypen är bara på svenska, och texterna står i koden. Det får inte göras i den riktiga sidan.
