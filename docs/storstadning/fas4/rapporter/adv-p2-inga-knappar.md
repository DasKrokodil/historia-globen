# Djävulens advokat: p2-inga-knappar (Globen är knappen)

Storstädningen (#4572), fas 4. Nyckel `adv-p2-inga-knappar`. Inget i repot är ändrat. Mätt i Chromium (programvaru-GL) på port 8863, skriptade pekhändelser via CDP, ingen bildfrekvens bedömd. Bevis: `bevis/adv-p2-inga-knappar-*.png`, skript i `skript/`, svep i `sweep-a.txt` och `sweep-b.txt`. Fullständig data: `adv-p2-inga-knappar.json`.

## Utslag: SLÅ UT (helheten), rädda idéerna

Konceptet håller som tanke ("ett tema i taget" som en svepkö) men inte som enda ingång. Det faller på det heliga: källa inom ett tryck, och på att 74 % av händelserna saknar väg på telefon.

## 1. Egna mätningar mot konceptets siffror (UPPMÄTT)

| Mått | Konceptet | Mitt | Stämmer? |
|---|---|---|---|
| Kontroller vid start, mobil 400x800 | 4 | 4 (hela ytan, temaknappen, två källänkar) | ja |
| Tryck Hastings | 3 (2 till 4) | 2 bäst, 7 vid 3 px miss, 12 vid 6 px miss | bästa fall |
| Tryck samtidighet | 2 | 2 (remsa + långt tryck 800 ms) | ja |
| Tryck tema | 3 | 3 att starta filmen; hela temat = 1 svep + ca 29 steg | tekniskt ja, innehållsligt nej |
| Fri yta, mobil | start 54 %, Hastings 60, samtidigt 46, tema 44 | 54, 60, 46, tema-slut 50 (urval av 122 kort: 47 till 60) | ja (tema beror på kort) |
| Fri yta, dator | 66 % | 66 % (440 px kolumn av 1280) | ja |
| MB | 7,56 (start) | 7,56 start, 8,24 Hastings, 7,59 samtidigt, 9,21 hela Mat; gzip av start ca 1,7 till 2,0 (GISSAT att värden komprimerar) | start ja, uppgifter högre |

Konceptets "dagens: 33 / 9 / 4 / 4" omprovade jag inte.

Tidsåtgången: kanttryck väntar 345 ms (dubbeltryckfönster) och remsan är 1,65 händelser per pixel. Hastings 1066 ligger mellan Stiklestad 1030 (x=53) och Ghana 1076 (x=54). Remsans höjd flyttar sig mellan 383 och 519 px eftersom bladet växer med texten.

## 2. Sabotage: det som gick sönder

Rangordnat efter allvar (1 till 5). Steg och skärm står i JSON.

1. **(5) Källor utanför skärmen vid stor text, liten skärm, liggande.** Svep över 110 till 122 händelser. 200x400 (= 200 % zoom): källänk utanför i 109 av 110, sammanfattning utanför i 105. 267x533 (150 %): 62 av 110. 320x568: 12 av 122, noten helt borta i 23. Liggande 800x360: 29 av 110; 667x375: 13; 640x400: 6. 400x800 och 360x640: 0. Bladet har `overflow:hidden` och ingen scroll. Bevis: `-320x568-gobekli.png`, `-200x400-alexandria.png`, `-800x360-naqada.png`.
2. **(5) Stora årtalet visar påhittade spann för 8 händelser** (öppen start eller slut i edtf, som prototypens `tid()` ignorerar): mammutarna "ca 3 000–2 000 f.Kr." (2999 f.Kr. är enligt händelsens egen not en visningsgräns), Neandertalare "ca 100 000–37 000", Denisovaner "ca 100 000–30 000", Oxford "1096–2026", Rysslands invasion av Ukraina "2022–2026" (pågående krig visas som avslutat). Dagens app har sedan/fram till (`js/model.js` rad 563 till 564), så detta är en försämring. Samtidighetens mittpunkt för mammutarna blir -2499, mitt i det påhittade spannet. Bevis: `-ukraina-ar-mobil.png`, `-samtidigt-mobil.png`.
3. **(5) 74 % av händelserna har inget tema.** Prototypens tio teman täcker 1 122 av 4 364 (25,7 %); utan tema: civilisationer 855, kultur 677, vetenskap 309, ekonomi 288, religion 284, människan 153, hälsa 140, katastrofer 138. På pekskärm finns ingen sökning. Det är villkoret "teman ska täcka allt" ouppfyllt.
4. **(4) Hastings på mobil.** Se tabellen ovan. Bevis: `-hastings-mobil.png`.
5. **(4) Inget säger vad sajten är.** Första bilden är Tobautbrottet i "Natur och djur 2/10"; spöket går i ca 22 s och försvinner vid första beröring; hjälp (`?`) finns bara med tangentbord. Bevis: `-start-mobil-0s.png`, `-start-mobil-spoke.png`.
6. **(4) Avkortade noter och källrader.** 42 av 122 noter avkortade på 400x800. Mammutens not klipps vid "Startåret 2999 f.Kr. är inge…", alltså vid just den mening som säger att spannet inte är en källuppgift. Källraden klipper licens och kontrolldatum ("CC BY-SA 4.0 · 2…").
7. **(3) Samtidighetens påståenderuta följer med till alla 30 kort.** Cheops/mammut-påståendet med "två källor" står ovanför bland annat "Det kungliga spelet från Ur" (7 av 30). Bevis: `-samtidigt-fun-pa-annat-kort.png`.
8. **(3) Kanttryck över en källrad öppnar källan i ny flik** i stället för att stega (kontrollerat på Akko-kortet). Bevis: `-kanttryck-kalla.png`.
9. **(3) Två snabba tryck på kanten startar filmen** i stället för två steg.
10. **(3) Vilande tumme 650 ms på texten byter till Samtidigt-läge.**
11. **(3) Filmen går 6,55 s per händelse.** Alla 30 sammanfattningar i Mat är 35 till 69 ord (median 46), alltså över 10 s läsning vid 200 ord/min, plus not upp till 63 ord. Bevis: `-tema-slut-mobil.png`.
12. **(3) Avbruten hämtning.** Offline visas "Slaget vid Hastings 1066" med rubrik men utan sammanfattning, källa eller besked. Datafel vid start visar en röd stacktrace. Bevis: `-offline.png`, `-datafel.png`.
13. **(3) Tillbaka lämnar sidan** (historiklängd 2 före och efter tre byten, `replaceState`); omladdning tappar samtidigt-läget; ändrad hash ignoreras. Konceptet erkänner Tillbaka-valet.
14. **(3) 344 händelser har fler än tre källor** och visar "+N källor till finns i datan" utan länk; av 122 two-sources-händelser med fler än tre ligger Wikidata utanför de tre synliga i 88.
15. **(3) `touch-action:none` och `user-select:none`** på hela ytan: ingen knip-zoom av sidan, ingen markering (ej provat på telefon).
16. **(2) Sök efter en händelse utan plats** ("första kalender") hoppar till fel händelse (Kylan i Kapovagrottan). Gäller 1 av 4 365.
17. **(2) PageDown hoppar 66 händelser i Krig** (1066 till 1520). En presentationsfjärr gör just PageDown. Projektor 1920x1080: 16 px brödtext, 12 px källor i en 440 px kolumn. Bevis: `-projektor-1920.png`.

Inte hittat: konsolfel (0), externa anrop (0 av 15), sidoscroll på 400 px (0), kvarvarande tabbstopp utöver fyra (ordning: ytan, temaknapp, två källänkar), snabba teman-svep (12 svep, tillstånd konsekvent).

## 3. Skeptikerns källpolicy-granskning

- Håller: 4 365 av 4 365 icke-utkast har detaljpost och minst en löst källa; händelse utan källa visas inte. Källraden syns utan tryck på 400x800 och dator.
- Ser säkrare ut än källan: de åtta påhittade spannen ovan (störst text på sidan). Samtidigt-listan är en beräkning (±5 %, minst 30 år) men märkt som fönster; funfacts-rutan (granskad, two-sources) hängs på alla kort.
- Visas inte hela: kontrolldatum och licens klipps på 400 px; noter avkortas; källor utöver tre och Wikidata i 88 av 122 fall syns inte.
- Källa inom ett tryck bryts vid 150 till 200 % text, 320 px, liggande och offline.
- Positivt: ingen kopierad text, inga externa anrop.

## 4. Åtta besökare

| Besökare | Klarar sig? | Varför |
|---|---|---|
| 11-åring | delvis | Vrid och prickar går; texten är vuxenspråk, filmen för snabb, inga lektioner eller frågor, inget går att söka. |
| Tonåring | ja, bäst | Vertikalsvep som flöde, långt tryck lätt att lära; faller på delning av samtidigt och oavsiktligt dubbeltryck. |
| Förälder på mobil | delvis | Enhandsbruk går; Tillbaka tappar platsen, dåligt nät ger kort utan källa, 74 % av innehållet nås inte. |
| Pensionär | nej | 12 px källrader, knip-zoom spärrad, 150 % text ger källor utanför i 62 av 110, gester utan hjälp. |
| Lärare på projektor | nej som verktyg | 16 px i 440 px kolumn, fjärrens PageDown hoppar 66, inga lektioner, filmen för snabb. Piltangent och Enter fungerar. |
| Skeptiker | nej | Ukrainakriget "2022–2026", mammutspannet med klippt förklaring, samma ruta över Ur-spelet, klippt kontrolldatum, ingen markering. |
| Inte svenska | ej i prototypen | Spöket är ordlöst, men allt innehåll och hjälpen är svenska; översättningsfilerna finns i data men används inte. |
| Skärmläsare | nej på pekskärm (GISSAT) | `role=application`, med tangentbord bara temaknapp och två länkar; pekstyrningen stjäls av skärmläsarens svep; live-texten dubblerar kortet; ej provat. |

## 5. Vad man förlorar, och värsta fallet

Förlorar (kostnad): fri tid och Hoppa till år (hög); allt utanför tio teman på telefon, 3 242 händelser (hög); sök (hög); meny, Om källorna, Skicka förslag och licenssida (medel till hög, juridiskt ej utrett); lektioner, lärarverktyg, Quiz, Dagens fråga, Samtidighetsjakten (hög för lärare); 22 lager, 8 förval, 33 turer, riken, Gammal karta, Platt vy (medel); **figurer och animationer: konceptet har inget hem åt dem** (strider mot DasKrokodils önskan); Tillbaka, markering, sidzoom, språkväljare; ca 178 av 302 JS-filer och 25 till 40 arbetsdagar (konceptets gissning).

Värsta fallet: det byggs och lanseras. De som inte vet att man kan svepa lämnar, de med stor text eller liten telefon ser kort utan källa, ett pågående krig står som avslutat i 26 px först på sidan, och tre fjärdedelar av innehållet saknar väg på mobil. Lektioner, sök, meny, förslagsväg och figurer är borta, och det första som brister är det heliga.

## 6. Idéer värda att rädda

- Källraden under texten, noll tryck (i ett skrollbart blad, aldrig avklippt).
- "Händelsen visas inte: den saknar källa i datan" (stäng även hålet vid misslyckad hämtning).
- Samtidigt som en gest eller knapp med funfacts-påståendet överst och dess källor, men bara på kort som funfacts pekar ut; etiketten "Samtidigt · ±N år" som öppet visar fönstret.
- Tangentbordsgrammatiken (←/→, Skift ×10, Home/End, ↑/↓ tema, Enter samtidigt, Mellanslag film, `/` sök, `?` hjälp); ändra PageUp/PageDown.
- Ett tema som en berättelse från första händelsen, med "N av M" och strecklista.
- Webbadressen följer händelsen (`#tema/id`); utöka med pushState och hashchange.
- Remsan med rullande årtal som scrubbning (proportionell mot tid, med synlig etikett).
- Gestspöket som engångsintro med synlig hjälpväg och `prefers-reduced-motion`.
- Live-raden som skärmläsartext (men inte per kort under filmen).
- Temanamnet 44 px som enpekaralternativ till vertikalsvep.

## Ej provat

Riktiga fingrar och telefoner, pinch, skärmläsare, röststyrning, bildfrekvens, andra språk, dagens sajt (ej omkörd av mig), temaindelningens kvalitet.
