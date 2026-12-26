# k3. Tidskriften: ett tema är ett nummer med kapitel och slut (nyckel k3-tidskriften-med-scener)

Storstädningen (#4572), fas 4, bygge. Skrivet 2026-12-26. Prototyp: http://localhost:8873/k3-tidskriften-med-scener/index.html (egen server, fristående, aldrig i appen). Inget i repot, i `wt` eller i `f3` är ändrat; ingen issue, pull request eller kommentar är skapad. Bas: `f3/p5-berattaren` (kopia med `cp -a`), ändrad enligt Domstolens beslut för k3. Appens egna moduler (globe.js, animationer/*, figurer*, model.js) och `data/` används oförändrade via symlänkar; ingen fil i dem är rörd.

Art på uppgifterna: UPPMÄTT = siffra ur skript i Chromium (Playwright, programvaru-GL, sv-SE), skripten ligger i `skript/` och råsvaren i `maet.json` och `golv.json`. SETT = jag har tittat på skärmbilden. GISSAT = ingen mätning. "Ej provat" står där jag inte hunnit eller inte kan. Bildfrekvens är inte bedömd (programvaru-GL).

## Mening

Ett tema är ett nummer: du väljer ett av åtta nummer (eller läser det aktuella), läser kort i kapitel med källan under varje text, ser samtidigheten som parallella remsor ur Visste du?-kortets eget fönster, och spelar en scen i en ruta på kortet när du trycker, tills numret slutar med "Slut på numret".

## Det vilda

Det finns inget tidsreglage, ingen dragbar glob och inga kartlager; skrollen och kapitlen är ordningen, årtalet i toppen är en avläsning och globen är ett frimärke som vrids dit du läser. Man blir färdig med ett nummer i stället för att aldrig bli klar med ett verktyg. Nytt mot p5: åtta nummer som täcker alla 4 365 händelser, Sök som tar årtal, en kapitelskena som riktigt reglage, samtidighet bara ur kuraterade fönster, innehållsvarning på kort och i träffar, och scener i en ruta. Ytan är ljust tryckt papper (som i p5), vilket bryter det mörka observatorietemat i CLAUDE.md (ägarbeslut; en mörk variant är inte gjord, se "Ej provat").

## Slaktlistan: vad som försvinner (16 punkter, ur Domstolens beslut)

1. Tidsreglaget med det stora årtalet, Hoppa till år, stegknapparna och tidsintervallet (årtalet i toppen är en avläsning).
2. Uppspelningen (25 år per sekund, auto-pausen, de två Fortsätt).
3. Lager-panelen med 22 lager och Behåll mina lager.
4. De 8 förvalen (data/vyer.json används inte).
5. De cirka 30 kategoriknapparna som filter (kategorin blir färgkant och kategoriprickar).
6. Hela menyn med undermenyerna (sidhuvudet har två kontroller: tillbaka och sök).
7. Globen som kontrollyta: dra, zooma, klickbara markörer och bågar (kvar: ett 2D-frimärke; three.js hämtas bara när en scen spelas).
8. Turerna som eget läge (33 turer) och tur-spelaren.
9. Fokusläget för korta krig, de två tidsreglagen, Platt vy och affisch.
10. Alla dialoger med fokusfälla (Källor, Hjälp, Lager, Samtidigt-panelen): ersatta av sidor med egen adress.
11. De elva Sök-flikarna (ett sökfält med en träfflista).
12. Kom igång och Börja här, Gammal karta och bildlagren.
13. Lektioner och Quiz som egna lägen (lärarmaterialet har inget hem här).
14. Det mörka temat som enda tema (ersatt av ljust papper).
15. Fem av sex ingångar till Källor och statusmärket som upprepas (källorna står under varje kort).
16. Visste du?-romberna och Jämför-läget (uppslaget ersätter dem).

Tillkommer jämfört med p5 (borttaget i denna prototyp): p5:s egna samtidighetsregel (`simul`: händelser "minst 1 500 km bort" i växande tidsfönster). Den ersattes av kuraterade Visste du?-kort, så Hastings visar inte längre sex orelaterade "parallella spår" och kortens rad "Samtidigt på andra håll" är borta. Nytt tar bort mer än två saker var: åtta nummer ersätter lager, förval, 22 teman och kategoriknappar; uppslaget ersätter Samtidigt-panelen, Jämför och romberna; skenan ersätter tidsreglaget i läsvyn; scenrutan ersätter faktarutans skinn och provlägen.

## Vad som är lånat från vilket koncept

| Från | Idé | Hur den syns i prototypen | Hur sett |
|---|---|---|---|
| p8-scenen | F1: scen i en ruta på kortet | Rutan under noten på Hastings-kortet: "Visa tid och plats", spelar appens egen slagfältsanimation. Koden är p8:s `spelare.js` (kopia, ändrade importer), som kör appens moduler. | SETT: bevis/figur-mobil.png, hastings-mobil.png |
| p8-scenen | F2: två scener i samtidighetsuppslaget | Knappen "Visa de två scenerna" under remsorna startar mammutanimationen och pyramidfiguren. 2 WebGL-canvaser. | SETT: samtidighet-scener-mobil.png, samtidighet-scener-2-mobil.png |
| p8-scenen | F3: lätt glob som platsnål | p5:s globfrimärke (44 px mobil, 196 px dator) visar redan platsen; scenens egen glob är scenens golv. Ingen ny nål byggd. | SETT: hastings-dator.png |
| p0-forsiktig | V1: åtta kategoriteman med antal och kategoriprickar | Byt nummer är åtta rader (p0:s TEMAN ordagrant), med antal och prickar. Alla 4 365 händelser ingår i exakt ett nummer. | SETT: bevis/nummer-mobil.png |
| p0-forsiktig | V1: Sök som tar årtal | "1066" ger 70 händelser som pågick år 1066, Slaget vid Hastings som nummer 1; "2550 f.Kr." fungerar. | UPPMÄTT: maet.json (sok_ar), SETT: sok-ar-mobil.png |
| p6-rummet | S1: mammuten och pyramiden som flaggskepp | Omslagets Visste du?-kort och uppslaget `#/u/mammut-pyramid` med remsor, överlapp, noten och källraden. | SETT: start-mobil.png, samtidighet-mobil.png |
| p7-utomstaende | L3: spåret som riktigt reglage och noter öppet | Kapitelskenan: `role="slider"`, 44 px hög, piltangenter, Home och End, drag och tryck. Noten ligger öppen på kortet och vid remsan. | UPPMÄTT/SETT: bevis/tema-kapitel-skena-mobil.png |
| p3-ingen-glob | S3: samtidighet som rader med gemensam axel och markerat överlapp | Remsor på en axel (kortets eget fönster), överlappet inramat på varje remsa. | SETT: samtidighet-mobil.png |

## De tre uppgifterna steg för steg (400x800)

Dagens sajt: Hastings 9 tryck, samtidighet 4, tema 4 (givna).

**1. Slaget vid Hastings och dess källa: 2 tryck + 1 skrivning (3 handlingar), dagens 9. UPPMÄTT.**
1. Tryck i sökrutan på omslaget (sidan öppnar Sök med fokus). 2. Skriv "Hastings". 3. Tryck träffen "Slaget vid Hastings". Kortet visar år, plats, bild, text, noten "Om kalendern", scenrutan med knappen "Visa tid och plats" och bildtexten, och under allt de två källorna (Battle of Hastings, Wikipedia; Wikidata) med licens och kontrolldatum, statusen "Två källor". Källorna ligger 1 321 px ned, alltså 1,65 skärmhöjder (en skärm skroll, inget extra tryck). Med bara tangentbord: `/`, skriv, pil ned, Enter = 3 tangenttryck + skrivning. Via årtal: Sök "1066" ger Hastings som träff 1 av 70.

**2. Pyramiderna och mammutarna: 1 tryck, dagens 4. UPPMÄTT.**
1. Tryck på Visste du?-kortet på omslaget. Uppslaget visar kortets text, källraden med alla fyra källor och statusen "Två källor" (344 px ned, inom första skärmen), och remsorna på en gemensam axel (519 px ned) med överlapp inramat och noten "Om tidsspannet" under remsorna. Fönstret 2 651–2 451 f.Kr. är kortets eget (`funfacts.show`); mammutens remsa tonar ut åt båda hållen eftersom den fortsätter utanför fönstret. Scenerna: ett tryck till på "Visa de två scenerna".

**3. Ett tema från start till slut: 1 tryck, dagens 4, plus skrollning. UPPMÄTT.**
1. Tryck "Börja läsa" på omslaget (Mat och grödor, redaktionens utvalda nummer). 30 kort i 7 kapitel, 30 av 30 med källa, 5 med scen och 25 med "Ingen scen ännu", "Slut på numret" sist; 39,5 skärmhöjder skroll på 400 px. Ett annat nummer: Byt nummer (1), "Krig och fred" (2) = 2 tryck: 661 händelser i 7 kapitel (tidsperioder), 744,6 skärmhöjder, ritas i bitar om 40 kort när man närmar sig (alla 661 renderas på 0,58 s, 661 av 661 med källa). "Slut på numret" erbjuder "Välj nästa nummer" (manuellt, inte automatiskt).

## Figurer och animationer

Kvar och byggda på riktigt i prototypen (inte montage): scenrutan återanvänder `spelare.js` från p8-scenen (en kopia i prototypmappen, 190 rader) som i sin tur kör appens egna `js/globe.js`, `js/animationer/*` och `js/figurer*`. Det som hämtas först när man trycker: three.js, scenmodulerna och `loadAll()`.
- Fyra platser: (1) kortets ruta, (2) samtidighetsuppslagets två rutor, (3) "Scen: animation, cirka 41 s" eller "stilla figur" syns före tryck, (4) kort utan scen säger "Ingen scen ännu" (S7) och numrets sidhuvud säger "N scener av M händelser" (till exempel 37 av 661 i Krig och fred, 5 av 30 i Mat och grödor).
- Täckning UPPMÄTT ur datan: 590 av 4 365 synliga händelser (13,5 %) har en scen (126 animationer, 545 händelser med figurfält, med plats). 87 av 100 kort visar alltså "Ingen scen ännu".
- Provat: Hastings (animation, tragedy), mammutarna (animation) och pyramiden (stilla figur) körs utan konsolfel; Esc stänger en öppen scen; ingen scen startar före tryck (0 scener med skyltar efter 3 s på Hastings-kortet). Övriga 587 scener är inte provade i den här prototypen (p8 körde alla 126 animationer och 464 figurer utan fel, det är LÅNAT, inte mitt).
- Scenkrav: S1 noten står direkt ovanför rutan på kortet och som egen not vid remsan. S2 bildtexten och "Illustration, inte skalenlig" står i rutans ram hela tiden, före och efter tryck. S3 innehållsvarning står före kortet och scenknappen på varje kort/träff/direktlänk; Hastings är tragedy och knappen heter därför "Visa tid och plats" (appens egen text `moment.show`), inte "Spela" som bildarkets text sa. S4 inget startar av sig självt. S5 samtidighetsscener bara för Visste du?-kort med två händelser som båda har scen, ingen reservväg. S6 (historikerbatch av scenerna) är inte gjord. S7 "Ingen scen ännu".
- Figurernas utseende: pyramiden visas stor och symbolisk över kartan (scenen säger "Illustration, inte skalenlig"); SETT, inte bedömt konstnärligt.

## Före och efter (alla UPPMÄTT av mig, skript i `skript/`)

| Mått | Dagens sajt | k3 | Källa |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 | **4** (Börja läsa, Visste du?-kortet, Byt nummer, sökrutan) | maet.json start |
| Tryck: Hastings med källa | 9 | **2 + 1 skrivning** (källor efter 1,65 skärmar skroll) | maet.json hastings |
| Tryck: samtidighet | 4 | **1** (källraden och remsorna på första skärmen) | maet.json samtidighet |
| Tryck: ett tema | 4 | **1** (aktuellt nummer), **2** för ett annat (Byt nummer, raden) | maet.json tema_mat, krig |
| Fri yta vid start, mobil | 53,4 % (p0:s mått, annat) | **77,7 %** (100 % minus kontrollernas rutor, rastrering 1 px; inte jämförbart med k1 och k2) | maet.json start |
| MB vid start, okomprimerat, tom cache | 10,88 | **1,11** | maet.json start (1 163 824 byte) |
| MB Hastings (från omslaget) | ca 19,5 (p0 oförändrad) | 7,55 totalt, scenen +4,25 | maet.json, t2.js |
| MB samtidighet | - | 7,69 totalt, de två scenerna +3,96 | maet.json samtidighet |
| MB tema Mat och grödor | - | 9,0 totalt | maet.json tema_mat |
| MB tema Krig och fred | - | 6,5 första vyn, 9,0 när alla 661 kort ritats | maet.json krig |
| Fast list i läsvyn | - | 98 px av 800 (12,3 %): sidhuvud 54 + skena 44 | maet.json |

Laddvikten är ärligt hög för uppgifterna 1 till 3 (sources.json 3,45 MB hämtas vid första källvisningen, period-filer 0,5 till 0,7 MB, moments.json 0,75 MB för att veta vilka kort som har scen, scenmotorn 4 MB), eftersom prototypen läser appens data direkt. Med ett förbyggt index per nummer och ett `scen`-fält i händelseindexet (båda GISSAT, ej byggt) faller den kraftigt. Ingen gzip är mätt.

## Golvet: 400 px och tangentbord (UPPMÄTT, golv.json)

- Sex vyer (omslag, Hastings, samtidighet, Mat och grödor, Byt nummer, Sök) har ingen sidoscroll vid 400, 320, 267 (150 % zoom ungefär) och liggande 800x390. 200 % zoom (200 px) är inte provad.
- Minsta text 14 px i alla sex vyer vid alla fyra storlekar. Mål under 44 px höjd: 0 (knappar, fält, länkar som inte ligger inline i löptext). Skenan 44 px.
- Omslagets fyra kontroller syns utan skroll vid 400x800 (4 av 4) och liggande (4 av 4) men inte vid 320x568 (1 av 4) och 267x533 (0 av 4); det kräver skroll, inte sidoscroll.
- Tangentbord: tabbordning på omslaget Börja läsa, Visste du?-kortet, Byt nummer, sökrutan; `/` öppnar Sök; pilar i träfflistan; `j` och `k` hoppar mellan kort; skenan: pil höger 1 till 2 (aria-valuetext "Kapitel 2 av 7: Riset"), End till kapitel 7; Esc stänger scen, Sök och Byt nummer. Hastings med bara tangentbord = 3 tangenttryck + skrivning. Skärmläsare är inte prövad.
- Tillbaka: varje vy har egen adress (#/l/…, #/u/…, #/sok, #/nummer).
- Bilder har reserverad yta (aspect-ratio) så att skenans ankare inte hoppar när lata bilder laddas; det felet hittade jag själv (pil höger hamnade på fel kapitel) och rättade.
- Konsolfel: 0 i alla körningar (maet.json, golv.json, bevis).

## Källor och källpolicyn

- Allt som visas kommer ur `data/`: händelsetexter, noter, bilder med bildtext och licens, källor med titel, länk, licens och kontrolldatum (`sources.json`), Visste du?-kort och deras fönster (`funfacts.json`), animationernas bildtexter och steg (`moments.json`), förvarningen (`ui/sv.json`). Jag har inte skrivit någon historisk uppgift. Mina egna texter är gränssnittsetiketter och reservationsrader: Börja läsa, Byt nummer, Slut på numret, Visa figuren, Ingen scen ännu, "Scen: animation, cirka N s" (N ur datans duration), "Illustration" (appens `animation.illustration`), reservationen för figurer utan egen text ("Figuren är en förenklad bild, ingen rekonstruktion", p8:s ord) och mätrader som "70 händelser pågick år 1066" (räknade ur årtalen).
- Varje kort har källrad direkt under texten med status (Två källor eller Källa kontrollerad) ur `review`. Samtidighetskortet har en komprimerad källrad (alla fyra länkar, statusen) överst; licens och datum står på korten längre ned. `draft` visas inte.
- Samtidighet: ingen egen urvalsregel. Partnerna och fönstret är kortets egna (`events`, `show`, `relation`). Relationens ord ("Samtidigt") är appens egna (`ff.relation.together`). Överlappet är räknat ur de två händelsernas årtal och sägs "cirka" när en av dem är cirka-daterad.
- Oenighet visas öppet: noten ("Källorna skiljer sig", "Om kalendern", "Om tidsspannet") står på kortet och för mammuten även vid remsan, där startåret 2999 f.Kr. enligt noten inte är en källuppgift; kortet märks "Spannet: se noten" och uppslagets årtal i listen är fönstret, inte visningsspannet.
- Innehållsvarning: ur `teman.json` (Förintelsen, 35 händelser) före kortet, i träfflistan ("innehållsvarning") och i numrets sidhuvud (25 händelser i Krig och fred). Det är en text före innehållet, inte en grind med Fortsätt.
- Teman har ingen egen källpost för 20 av 22 (fas 1, F-05); inledningen i Mat och grödor märks öppet med det. De åtta numren har ingen inledning alls och säger det.

## Risker

1. Ingen fri tid och inget reglage: Hastings, Cheops och alla enskilda händelser nås mest via Sök (som nu tar årtal), men att se vad som hände i Peru 1300 går bara via platsnamn. Skrollen är inte tiden (årtalet nollställs mellan kapitlen).
2. Stora nummer är hundratals skärmar (Krig och fred 744 skärmhöjder, Idéer 772 händelser). Kapitel efter tidsperiod och en skena hjälper, men "läs allt" är inte rimligt. Kapitelindelningen (sju tidsperioder) är min egen och ogranskad; i Mat och grödor är kapitlen (potatisen, riset ...) en redaktionell gruppering som bör bli ett fält i `teman.json` (H7).
3. De åtta numren är p0:s indelning (ur k11), ingen historiker har granskat den (H3). Mat och grödor, ett av de 22 handplockade temana, nås bara via omslaget, inte bland de åtta; i en riktig version blir de 22 kapitel eller underrader inom de åtta.
4. Inledningar i `teman.json` hänvisar till kartlager ("Punkterna visar ..."). Prototypen klipper bort sådana meningar i klienten med ett reguljärt uttryck (en klientredigering av text som H5 förbjuder); riktiga texter måste skrivas om i data.
5. Alt-text saknas på bilderna (`alt=""`, som i p5); H8 (credit, licens och alt på alla 724 CC BY-bilder) är inte gjort.
6. Wikidata-länken går till startsidan för många händelser (H6) och "Två källor" betyder ofta Wikipedia plus Wikidata; oförändrat.
7. Förintelsen: förvarning på kort och träffar men ingen grind; Förintelsehändelserna har i datan sällan scen (provade: Novemberpogromen visar "Ingen scen ännu"). Historikerbatch av scenerna (S6) saknas.
8. Fönstret i uppslaget är kortets eget, men ingen historiker har granskat alla 106 fönster eller prövat remsorna på fler kort än mammut och pyramid (jag har sett bara det kortet; `apart`-kort och kort med 3 till 4 händelser är inte provade).
9. Scenmotorn: `loadAll()` hämtar hela händelseindexet, riken och källregistret (4 MB för en scen), två WebGL-renderare samtidigt på telefon är inte provade (programvaru-GL här), bildfrekvens är inte bedömd. Scenens egna texter följer webbläsarens språk (sv-SE i mina körningar); prototypen är i övrigt bara svenskan.
10. Ljust papper mot det mörka observatorietemat (ägarbeslut). En mörk variant är inte gjord.
11. Skenan tar 44 px av en 800 px hög skärm; på 320x568 blir listen 17 % av höjden (GISSAT ur 98/568).
12. Sök: årtalsrankningen (punkthändelser först, sedan "viktiga" enligt data) är min regel; bara "1066" och "2550 f.Kr." är provade.

## Ej provat / hann inte

- Mörk variant (stod som "om tid finns" i bildarket): inte gjord.
- Språkbyte (en, de, es, fr): ej byggt; ingen ny UI-text är översatt.
- Riktig telefon, riktig GPU, bildfrekvens, skärmläsare, Safari, Firefox, användartest.
- 200 % zoom och systemets stora text (texten är i px).
- Övriga 587 scener, scener på Förintelsekort, `apart`-kort, uppslag med 3 till 4 händelser, två scener samtidigt på verklig telefon.
- Alla 4 365 händelsers årsformat (H9) och alla 106 Visste du?-fönster.
- Omladdning mitt i läsningen (hoppar till toppen, som i p5), Esc i läsvyn (gör inget), tillbaka-scroll efter scen.
- Fri yta är inte jämförbar med k1 och k2 (annat mått).
