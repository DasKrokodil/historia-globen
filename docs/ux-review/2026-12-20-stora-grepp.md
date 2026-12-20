# Stora grepp 2026-12-20: fyra koncept och en rekommendation

Del av #4103. Underlag: fyra koncept med klickbara prototyper, kopierade till [stora-grepp-2026-12-20/](stora-grepp-2026-12-20/). Bilderna ligger på grenen `skarmbilder` i mappen `stora-grepp-2026-12-20/`. Fyndnumren (S-, GD-, ID-, TG-, MD-) kommer från [användargranskningen](2026-12-20-stor-anvandargranskning.md) och [designgranskningen](2026-12-20-designgranskning.md).

## Bakgrund

Granskningarna tidigare i dag hittade mest småsaker: kontrast, textstorlek, knappar som krockar och ord som är otydliga. DasKrokodil tyckte att inga stora förslag kom fram och bad om **stora grepp i fyra riktningar**. Fyra agenter fick samma order. Ramarna var arkitekturen, källpolicyn (bara innehåll som redan finns i `data/`), mobil 400 px och stilen. Var och en byggde en prototyp på en egen gren. Ingen pull request är öppnad och inga issues är skapade.

## De fyra koncepten

### 1. Berättelsen först: globen blir en biograf

- **Idén:** sidan börjar som en dokumentär. Man trycker Spela, globen blir scenen och en berättelse om vad som hände samtidigt spelas upp. När man vill tar man över själv.
- **Besökaren:** möts av en *foajé* med Dagens berättelse och rader med korta "samtidigt-filmer" (byggda ur Visste du?-korten) och längre berättelser (ur turerna). Under en berättelse syns bara globen, årtalet och en bildtext. **Titta själv här** visar den vanliga sidan på samma år, och ett piller leder tillbaka. Barnet får "Din tur"-uppgifter, läraren ett klassrumsläge utan autouppspelning.
- **Bilder:** [foajén](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/berattelsen-forst/02-foaje-dator.webp), [samtidigt-scenen](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/berattelsen-forst/04-samtidigt-dator.webp), [Titta själv här](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/berattelsen-forst/05-titta-sjalv-dator.webp).
- **Kör:** gren `prototyp/stora-grepp-berattelsen-forst`. 1) `git fetch origin` och `git switch prototyp/stora-grepp-berattelsen-forst`. 2) `python3 -m http.server 8000`. 3) Öppna `http://localhost:8000/` (foajén) och `http://localhost:8000/?utforska` (vanliga sidan).
- Hela konceptet: [berattelsen-forst.md](stora-grepp-2026-12-20/berattelsen-forst.md).

### 2. Ny start: ögonblicket först

- **Idén:** första besöket börjar med ett ögonblick, inte ett gränssnitt. Man väljer ett av tre bildkort, globen reser dit, två platser lyser med en båge emellan, och först därefter drar man själv och resten av knapparna tonar in.
- **Besökaren:** ser tre kort ("Angkor Wat byggs samtidigt som Cahokia"), trycker, ser årtalet rulla och Visste du?-texten som poäng, med Källor direkt. Sedan "Nu drar jag själv" med en räknare ("46 händelser pågår år 2600 f.Kr."). Nästa besök: "Välkommen tillbaka" med Fortsätt där och Dagens ögonblick. Elevlänk `?start=elev` och klassläget `?start=klass` ("Gissa och se").
- **Bilder:** [startkorten](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/ny-start/1-start-dator.webp), [samtidigt-kortet](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/ny-start/3-samtidigt-dator.webp), [dra själv, mobil](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/ny-start/4-dra-mobil.webp).
- **Kör:** gren `prototyp/stora-grepp-ny-start`. 1) `git fetch origin` och `git switch prototyp/stora-grepp-ny-start`. 2) `python3 -m http.server 8000`. 3) Öppna `http://localhost:8000/`, sedan `?start=igen`, `?start=elev` och `?start=klass`. Fliken PROTOTYP byter läge.
- Hela konceptet: [ny-start.md](stora-grepp-2026-12-20/ny-start.md).

### 3. Klassrummet: ett eget läge för lektioner

- **Idén:** en egen ingång med tre skärmar (lärarens förberedelse, duken för klassen och elevens skärm), ihopknutna med en kort kod på tavlan (`VIK3`) i stället för konton eller server.
- **Besökaren:** läraren väljer lektion, ser en lektionsplan med samtalsfrågor, Lgr22, ordlista och QR, och trycker Visa på duken. Duken har inga menyer: stort årtal, faserna Gissa, Berätta och Samtal (med klocka för Själv, Par, Alla) och klickerstöd. Eleven skriver koden och får eget ark med ord, skrivruta och Visa stort. Den vuxna besökaren märker inget.
- **Bilder:** [duken, Samtal](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-duk-samtal-1920.webp), [lektionsplanen](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-plan-1280.webp), [elevens skärm](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/klassrummet/efter-elev-uppgift-400.webp).
- **Kör:** gren `prototyp/stora-grepp-klassrummet`. 1) `git fetch origin` och `git switch prototyp/stora-grepp-klassrummet`. 2) `python3 -m http.server 8000`. 3) Öppna `http://localhost:8000/?klass` och `http://localhost:8000/?k=VIK3`, välj Vikingatiden och tryck Visa på duken.
- Hela konceptet: [klassrummet.md](stora-grepp-2026-12-20/klassrummet.md).

### 4. Samtidigheten: tråden mellan två platser

- **Idén:** sidans minsta enhet blir ett par i stället för ett år: två platser med en tråd emellan och ett dubbelspår under, och tråden spänns bara när tiden står där båda pågår.
- **Besökaren:** ser klotet med tråden ("cirka 8 500 km") och fun factens text, drar nålen och ser tråden slakna. Lägena är **Tråden**, **Gissa först** (samtidigt, nära i tid eller långt isär) och **Medan …** (allt som pågick under en händelse). Din väv sparar sedda trådar. Klassläge är en knapp. Hela globen är ett klick bort.
- **Bilder:** [tråden](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/samtidigheten/efter-traden-d.webp), [Gissa först, mobil](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/samtidigheten/efter-gissa-fraga-m.webp), [Medan …](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/stora-grepp-2026-12-20/samtidigheten/efter-medan-d.webp).
- **Kör:** gren `prototyp/stora-grepp-samtidigheten`. 1) `git fetch origin` och `git switch prototyp/stora-grepp-samtidigheten`. 2) `python3 -m http.server 8000`. 3) Öppna `http://localhost:8000/samtidigt.html` (och `?m=gissa`, `?m=medan&ff=angkor-cahokia`, `?m=gissa&klass=1`). `index.html` är orörd.
- Hela konceptet: [samtidigheten.md](stora-grepp-2026-12-20/samtidigheten.md).

## Jämförelse

Kostnaderna är koncepten egna uppskattningar.

| Koncept | Löser | Nytt innehåll som krävs | Kostnad: första steget / helheten | Risker | Beslut som krävs |
|---|---|---|---|---|---|
| **Berättelsen först** | S-01, S-02, S-07, S-08, S-10, S-11, S-16, S-17, S-19, S-22, S-24, S-29; ID-01, ID-02, ID-03, ID-05, ID-10, ID-13; GD-04, GD-05, GD-10; TG-04, TG-14; MD-09, MD-11, MD-20 | Inget för första steget. Sedan: berättarmanus till fun facts (cirka 75 × 3 repliker, börja med 10), en "hook" per berättelse, lätt omskrivna turtexter, valfri inspelad röst, cirka 45 gränssnittsrader × 4 språk | 2 PR (spelaren för turer; samtidigt-filmer och knappen ▶ Berättelser) / 4 etapper: foajén som startsida, en enda spelare som ersätter turkortet och lektionsbandet, innehåll | Ändrar vad sidan *är*. Vuxna som vill utforska tappar ett klick. Fun facts blir tunna filmer utan manus. Autouppspelning av nästa kan kännas manipulativ. Talsyntes saknas på många enheter. Två spelare under övergången | Foajén som startsida; ersätta turkortet och lektionsbandet; autouppspelning av nästa berättelse ja/nej |
| **Ny start** | S-01, S-02, S-05, S-06, S-16, S-17, S-18, S-22, S-29; ID-01, ID-02, ID-03, ID-07; GD-05, GD-16; TG-02; MD-05, MD-09 | Inget för grundidén (urval ur 53 av 76 Visste du?-kort). Sedan: tre urvalslistor, cirka 35 gränssnittsrader × 4 språk, valfritt felsvar till Gissa först, diskussionsfrågor, minst 30 fler Visste du?-kort med bild på båda leden | 1–2 PR, medel / 3 etapper till, liten till medel var, plus innehåll | Intron kan hoppas över (mät det). Laddtid: korten måste hämtas först. Animation måste stå still vid Lugn rörelse. Platser långt isär syns inte samtidigt. Webbläsartesterna måste få en flagga. Urvalet blir redaktörens historia | Händelser på efter introt (krockar med beslut 2); startkort i stället för startvyn 2026-12-10; Visste du? hopfällt och citatet bort från start |
| **Klassrummet** | S-07, S-08, S-11, S-17, S-19, S-23, S-29; ID-05, ID-06; TG-02, TG-03; GD-16 | Stort: 3–5 lektioner för åk 4–6 (i dag 1), 69 möjliga svar på samtalsfrågor, 13 svar på exit ticket, ordlista för 10 lektioner, fältet `code` per lektion (inte fakta), elevtexter i du-form, cirka 60 gränssnittsrader × 4 språk | 1–2 PR, medel (duken för befintliga lektionslänkar; elevkoden ovanpå QR) / 3 etapper till, medel, medel och liten till medel. Innehållet är det största arbetet | En andra sida att underhålla. Ingen synk mellan elev och lärare (medvetet, ingen server). Elevsvar sparas inte. Gissa platsen kan bli fel ton i svåra lektioner. Koder kan krocka (`FORI`, `FORS`). QR på Chromebook är krångligt. Årtal i Instrument Sans avviker från stilen | Fältet `code` i data; årtal i Instrument Sans på duken; ta bort lektionsbandet, "Starta som lektion" och presentationsläget i sista etappen; spara elevsvar i fliken ja/nej |
| **Samtidigheten** | S-01, S-02, S-05, S-16, S-17, S-18, S-22; ID-01, ID-02, ID-03, ID-09, ID-19; GD-05, GD-10, GD-11, GD-16; TG-02, TG-13; MD-11 | Inget för steg 1 (66 par ur 76 fun facts). Sedan: 75–85 nya fun facts för att nå cirka 150 par, valfria korta platsnamn, cirka 40 gränssnittsrader × 4 språk | 1–2 PR utan nytt innehåll (dubbelspåret och Gissa först i dagens Visste du?-kort) / 4 steg till: Medan … ersätter Samtidigt-listan (medel), ny startvy (medel till stor), väven och klassläget (medel), fler fun facts (löpande) | Man förlorar överblicken över ett år på startbilden. 66 par tar slut snabbt. Långa händelser gör "samtidigt" billigt. Visningsgränser kan läsas som fakta. Platser nära motpolen. Tre kategorier kan vara abstrakta för 11-åringar | Ändrat utseende på Visste du?-kortet; Medan … i stället för Samtidigt-listan; startvyn i Tråden |

## Hur koncepten hänger ihop

**Alla fyra bygger på samma råvara, men inte på samma kod.** Berättelsen, Ny start och Samtidigheten bygger sina par ur `data/funfacts.json` (Visste du?-korten) med händelsernas årtal, platser och bilder. Berättelsen och Klassrummet bygger dessutom på turerna i `data/turer/`. I koden delar de ingenting: varje prototyp har en egen modul (`biograf.js`, `forsta-minuten.js`, `klassrum.js`, `proto/samtidigt.js`), och Samtidigheten har till och med en egen sida (`samtidigt.html`) med ett eget klot.

- **Berättelsen och Ny start gör nästan samma sak i början.** Båda tar ett Visste du?-kort, åker med kameran, rullar årtalet och visar två platser med båge och poängtext. Skillnaden är vad som händer sedan: Berättelsen spelar vidare, Ny start lämnar över till besökaren. Det bör vara **en** motor ("spela ett par") och inte två.
- **Samtidighetens par är den gemensamma grunden.** Dubbelspåret och tråden som spänns när båda pågår är det enda av de fyra som *visar* samtidigheten i stället för att berätta den. Reglerna (`js/proto/trad-regler.js`) bygger på `js/samtidighet.js`, samma regel som fun facts redan använder. Ny start och Berättelsen skulle bli tydligare med dubbelspåret i sin poängscen.
- **Klassrummet använder QR från #4185.** Prototypens `js/ui/qr.js` är samma fil som på grenen `claude/issue-4185-qr-lektion`, som ännu inte är ihopslagen. Klassrummet förutsätter alltså #4185 och bygger vidare på den.
- **Fyra klasslägen.** Varje koncept har ett eget läge för projektor: Berättelsens Klassrum, Ny starts `?start=klass` ("Gissa och se"), Samtidighetens Klassläge och Klassrummets duk. Dessutom är "Stor text (projektor)" redan beslutad i #4205. Det ska bli ett enda klassläge, och Klassrummets duk är det mest genomarbetade.
- **Gissa först finns i tre av fyra.** Ny start (skiss), Samtidigheten (byggt) och Klassrummet (Gissa platsen, byggt). Samma idé från benchmarken (Chronophoto, Kahoot).

**Förslag till gemensam riktning, i den här ordningen:**

1. **Paret som byggsten** (Samtidigheten steg 1): dubbelspåret och tråden i dagens Visste du?-kort. Startsidan rörs inte.
2. **Klassrummets duk** för befintliga lektionslänkar, ovanpå #4185 och #4205. Startsidan rörs inte här heller.
3. **En spelmotor för par och turer**, där Ny starts startkort och Berättelsens samtidigt-filmer blir två sätt att starta samma sak. Här krävs beslut om startsidan.
4. **Startsidan** (Ny starts korten eller Berättelsens foajé) först när steg 1–3 har provats, helst med riktiga användare.

## Krockar med beslut som redan är tagna

Kontrollerat i `docs/beslut/` 2026-12-20.

1. **Beslut 2 i designgranskningen** ([2026-12-20-designgranskning-tio-beslut.md](../beslut/2026-12-20-designgranskning-tio-beslut.md)): "Ska Händelser vara på när sidan öppnas? Nej, inte nu. Startvalet från 2026-12-10 gäller. Frågan prövas igen i nästa användartest." **Ny start krockar direkt:** händelserna är påslagna efter introt, och knappen Samtidigt visar en siffra i stället för "av". Konceptet skriver själv att det "går ett steg längre än beslut 2". Samma sak står i [2026-12-11-forsta-besoket-3404.md](../beslut/2026-12-11-forsta-besoket-3404.md): "Händelser är fortsatt av vid första besöket". Ny starts poäng är att globen aldrig är tom; det går inte utan att beslut 2 ändras.
2. **Startvalet 2026-12-10** ([2026-12-10-startvy-visste-du-2559.md](../beslut/2026-12-10-startvy-visste-du-2559.md)): ett nytt besök börjar i vyn Visste du? på år 1325, med kortet öppet, och "Ingen välkomstmodal, ingen automatisk bläddring eller rotation". Ett nodtest (`tests/start-view.test.mjs`) kräver startåret.
   - **Ny start** ersätter startvyn med startkort, fäller ihop Visste du? och tar bort citatet. Startkorten är i praktiken en välkomstruta. Krock.
   - **Berättelsen** ersätter startvyn med foajén. Nedräkningen "Nästa berättelse börjar om 12 s" är en automatisk övergång. Krock, i etapp 2. Etapp 1 rör inte startsidan.
   - **Samtidigheten** öppnar i Tråden i steg 4. Krock först där; steg 1 rör inte startsidan.
   - **Klassrummet** krockar inte: startsidan är oförändrad.
   - Att citatet tas bort från start krockar *inte*: det stämmer med #4178 och #4207.
3. **Esc och utgångar** (#4208: alla lägen lämnas med samma ordform, "Lämna …"; #4209: Esc avslutar inte en tur utan att fråga).
   - **Berättelsen** följer båda: Esc pausar och visar pillret, och knappen heter "Lämna berättelsen". Men den lägger till ett nytt hem (▶ Berättelser) och ett piller, alltså fler utgångar att hålla ihop.
   - **Ny start:** Esc avslutar klassläget direkt och stänger introt, och utgången heter "Hoppa över". Introt är ingen tur, så #4209 gäller inte bokstavligen, men klassläget är ett läge och bör följa #4208 och #4209.
   - **Klassrummet:** Esc stänger bara den stora QR-koden, vilket stämmer med #4209. Men utgångarna heter "Avsluta", "Lämna", "Tillbaka till planen" och "Fri glob". Det krockar med #4208 (samma ordform). Designgranskningen ville också ha "Tillbaka till {året du stod på}"; Klassrummet går i stället alltid tillbaka till planen.
   - **Samtidigheten:** prototypen har ingen Esc-hantering och utgången heter "Hela globen". Ingen tur, så ingen direkt krock, men en egen sida med egen utgång passar dåligt med #4208.
4. **Klassrummets årtal i Instrument Sans** mot GD-01 och #4211. Beslut 10 säger om årtalets siffror (GD-01): "ja till ett prov med en bild före och efter, inget mer". CLAUDE.md säger att IM Fell English används för rubriker och årtal. Klassrummet byter typsnitt för årtalet på duken för gott. Det går längre än beslutet. Det kan i stället bli just provet i #4211, med duken som exempel. De tre andra koncepten behåller IM Fell för årtalet.

**Arkitekturen:** inget av koncepten bryter mot den. Samtidigheten lägger till en andra sida (`samtidigt.html`) och Klassrummet föreslår `klass/index.html` som skickar vidare. Det är inget byggsteg, men två ingångar att underhålla; det bör DasKrokodil känna till.

## Rekommendation

**Välj kombinationen ovan, med Samtidighetens par som grund och Klassrummets duk som första klassläge.** Skälen:

- Det är de två som löser kärnproblemet (S-01, S-22: samtidigheten syns inte) och lärarproblemet (S-17, TG-02, GD-16) **utan att krocka med startbeslutet**. Båda kan göras utan nytt innehåll i första steget.
- Paret är byggstenen som Ny start och Berättelsen ändå behöver. Bygg den en gång.
- Startsidan är den stora frågan, och där krockar två beslut som togs i dag och den 10 december. Den bör avgöras när byggstenarna finns och kan provas.

**Första steget, två pull requests:**

1. **Dubbelspåret i Visste du?-kortet** (`js/ui/dubbelspar.js`): bågen lyser bara när båda händelserna pågår. Inget nytt innehåll. Kräver ja eftersom kortets utseende ändras.
2. **Duken för befintliga lektionslänkar:** stor typ, tidsremsa, Föregående och Nästa, klicker, faserna Berätta och Samtal. Lektionsbandet finns kvar som reserv. Görs efter #4185 och tillsammans med #4205, och följer #4208 och #4209.

**Svagheter i rekommendationen:**

- Den skjuter upp det som skulle märkas mest för en ny besökare: startsidan. En ny besökare möter fortfarande samma start som i dag tills steg 3–4.
- Dubbelspåret i ett kort som redan kritiserats för att vara tungt (GD-10, S-16) kan göra kortet tyngre, inte lättare.
- Klassrummets duk hjälper bara de 16 lektioner som finns, och bara en av dem är för åk 4–6. Utan nytt innehåll når den inte målgruppens mitt.
- Ingenting av detta är provat med riktiga människor (se nedan). Alla fynd och mål bygger på personor.

## Beslut DasKrokodil behöver ta

**DasKrokodil sa ja till alla nio 2026-12-20.** Besluten finns som issues #4222–#4226. Se [beslutsfilen](../beslut/2026-12-20-stora-grepp-nio-beslut.md).

1. **Ska Samtidighetens dubbelspår byggas in i Visste du?-kortet som första steg?** Rekommendation: **ja.**
2. **Ska Klassrummets duk byggas som lektionsläge för befintliga lektionslänkar, efter #4185 och tillsammans med #4205?** Rekommendation: **ja.**
3. **Ska de fyra klasslägena bli ett enda, med Klassrummets duk som grund?** Rekommendation: **ja.**
4. **Ska årtalet på duken skrivas i Instrument Sans?** Rekommendation: **nej nu.** Gör det som provet i #4211 (bild före och efter), som beslut 10 säger.
5. **Ska Ny starts startkort och Berättelsens samtidigt-filmer byggas på en gemensam motor ("spela ett par")?** Rekommendation: **ja**, men först efter beslut 1.
6. **Ska beslut 2 (Händelser av från start) och startvalet 2026-12-10 ändras nu, för Ny start eller foajén?** Rekommendation: **nej, inte nu.** Pröva i nästa användartest, som beslut 2 redan säger, och helst med riktiga människor.
7. **Ska Samtidigheten bli en egen sida (`samtidigt.html`)?** Rekommendation: **nej.** Bygg in delarna i `index.html`, så att det blir en sida och en utgång.
8. **Ska lektionsbandet, "Starta som lektion" och presentationsläget tas bort när duken fungerar?** Rekommendation: **ja**, men först i en senare etapp när duken har provats framför en klass.
9. **Ska nytt innehåll beställas nu (lektioner för åk 4–6, möjliga svar, fler fun facts med par)?** Rekommendation: **ja för 3 lektioner för åk 4–6**, eftersom målgruppens mitt nästan saknar lektioner. Övrigt vänta.

## Inte provat

Enligt koncepten själva:

- **Riktiga användare:** inget koncept har provats med riktiga människor. Alla mål bygger på personaagenter. Samtliga föreslår 5 vuxna och en skolklass.
- **Projektor:** storlekarna bygger på riktmärken. Ingen har provat på en riktig duk (samma förbehåll som TG-08).
- **Skärmläsare:** ingen prototyp är provad med skärmläsare. Ny start nämner VoiceOver, Berättelsen att automatiskt sidbyte är svårt med skärmläsare.
- **Safari och iPhone:** inget koncept säger att Safari är provat. Prototyperna kördes med Playwright i testmiljön.
- **Övrigt:** mobil liggande (Ny start, MD-01–MD-04), talsyntes (saknades i testmiljön, Berättelsen), Lugn rörelse med riktiga användare och QR-skanning på Chromebook.
