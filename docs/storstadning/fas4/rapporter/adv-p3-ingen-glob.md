# Djävulens advokat: p3-ingen-glob (Världsremsan)

**Utslag: SLÅ UT.** Som ersättare för dagens produkt slås Världsremsan ut: (1) den uppfyller inte DasKrokodils två uttalade önskemål, globen som idé och att figurer/animationer kan finnas kvar (ingen väg dit); (2) mina mätningar underkänner tre av konceptets egna påståenden (MB, 267 px, Tillbaka från Källor-arket) och finner två källpolicybrott som dagens app inte har på samma sätt (funfact med en av två källor i 26 % av korten; 'samma år' för ca-datum), (3) 40 stopp per tema täcker 6-9 % och mekaniskt urval tappar Hastings, medan sök, som blir enda vägen till resten, inte hittar 'pyramiderna'; (4) lärare/projektor och språk uppfylls inte. Huvudfrågan (ett tema i taget som enda val) svarar den: 4 kontroller och 2-3 tryck är riktigt uppmätt, men det visar att sättet att välja kan bli ett, inte att globen kan försvinna. Idéerna nedan är värda att behålla i en annan produkt.

Skrivet 2026-12-26. Inget i repot rättat, inget skapat på GitHub. Mätt själv i Chromium (Playwright) mot prototypen på port 8864 och mot dagens app i `wt` (egen kortvarig server). Art: UPPMÄTT, SETT, GISSAT anges per rad. Allvar 1 = värst, 5 = smärre.

## 1. Mina mätningar mot konceptets

| Mått | Konceptet | Mitt | Stämmer? |
|---|---|---|---|
| Kontroller vid start, mobil 400x800 | 4 (dagens 33) | 4 (3 riktiga + osynlig kortknapp 338x820); dagens 34 | ja |
| Tryck Hastings / samtidighet / tema | 3 / 2 / 2 | 3 / 2 / 2 (men 'pyramiderna' ger 0 träffar, 'pyramid' krävs) | ja, med förbehåll |
| Fri yta, mobil | 82,8 % | 82,8 % (samma metod); text bara 36,8 %; 39 av 40 kort > 800 px | ja, men missvisande |
| Överfört, start | 6,15 MB | 6,15 MB | ja |
| Överfört, alla tre | 6,2 / 6,9 MB | 7,57 MB efter två sökuppgifter, 9,18 mobil / 9,51 dator med ett helt tema | **nej** |
| Sidscroll vid 267 px | 0 | 4 px (31 vid 240, 71 vid 200) | **nej** |
| Tillbaka stänger rutan | provat | Tema/Sök ja, Källor-arket **nej** (lämnar sidan) | **delvis** |
| Skenan Home/End | provat | End når kort 35 av 40, andra End 39 | **nej** |

Helhetsbedömning: `stammer_med_konceptets_egna_siffror` = **false** (kärnsiffrorna stämmer, fyra påståenden gör det inte).

## 2. Det som går sönder (allvar, art, bevis)

**[2] Tillbaka med Källor-arket öppet lämnar sidan** (UPPMÄTT (history och url före/efter))  
400x800. Öppna sidan, tryck på ett kort (Källor och detaljer), tryck webbläsarens Tillbaka. Sidan går till about:blank (lämnar appen). Rapporterades som åtgärdat och 'provat' i konceptet, men bara Tema/Sök använder openDlg (pushState); openSheet kallar dK.showModal() direkt. Samma fel som fas 2 fynd 1.  
Skärm: Källark öppet, Android-bakåt/Tillbaka. Bevis: adv-p3-ingen-glob-back-efter-kallark.png

**[2] Visste du?-meningen visas med bara en av sina källor (26 % av funfact-korten)** (SETT i webbläsare (Oxford) + UPPMÄTT över data (52/196))  
Börja med tema Ekonomi, Sök 'oxford', tryck träffen 'Undervisning i Oxford'. Kortet visar 'När Tenochtitlan grundas 1325 har det redan undervisats i Oxford i minst 229 år', och källraden under rubriken säger bara 'University of Oxford – Wikipedia + 1 till · Två oberoende källor jämförda'. Öppna Källor: arket har bara Oxford och de fem raderna, Tenochtitlan (1325) och siffran 229 saknar källa var som helst inom ett tryck. Samma sak för 52 av 196 (händelse, funfact)-par (uppmätt genom att köra appens egen region/crossSection-kod på hela datan): partnerhändelsen ligger utanför ±fönstret eller delar världsdel med en annan rad.  
Skärm: Ögonblickskort för en händelse som ingår i en funfact. Bevis: adv-p3-ingen-glob-oxford-funfact-kort.png, adv-p3-ingen-glob-oxford-funfact-kalla.png

**[3] 'Samma år' för ungefärliga datum (falsk exakthet)** (SETT + UPPMÄTT stickprov)  
Sök 'pyramid', tryck Cheopspyramiden byggs. Raden Europa: 'Lerkärlet från Vinkovci tolkas som en kalender, Rymden · samma år (ca 2600 f.Kr.)'. Båda datumen är 'ca' (precision 7, EDTF ~). Av 1 201 'samma år'-rader i ett stickprov (var sjunde händelse) är 143 (12 %) ungefärliga. Källpolicyn: osäkerhet ska visas öppet, inte som exakt sammanfall.  
Skärm: Rad under Samtidigt i världen. Bevis: adv-p3-ingen-glob-samt-cheops-1.png, adv-p3-ingen-glob-samt-cheops-2.png

**[3] Märket 'Två oberoende källor jämförda' ser säkrare ut än källorna är** (SETT + UPPMÄTT i data)  
Hastings-kortet visar märket direkt under rubriken och sammandraget, ovanför fem 'samtidigt'-rader som har egna (ofta svagare) nivåer. I arket är andra källan 'Wikidata – en post per händelse' med länk till https://www.wikidata.org/ (startsidan, inte posten). I datan: 749 av 1 034 two-sources-händelser har den generiska Wikidata-startsidan som länk; 695 av 1 034 har bara Wikipedia och Wikidata som källor (Wikidata hämtar ofta från Wikipedia, alltså inte oberoende). Samma status som i dagens app, men konceptet lyfter den till varje kort.  
Skärm: Ögonblickskort och källark. Bevis: adv-p3-ingen-glob-hastings-kort.png, adv-p3-ingen-glob-hastings-kalla.png

**[3] Sidscroll och avklippt tema-namn vid 267, 240 och 200 px (150-200 % zoom på 400)** (UPPMÄTT)  
Emulera viewport 267x533 (motsvarar 150 % zoom på 400 px mobil), öppna #tema=g-krig. document.scrollWidth = 271 mot clientWidth 267. Vid 240: 31 px, vid 200: 71 px. Sökknappen ligger vid 219-263 och skenan når 271, så på 200 ligger sök delvis utanför skärmen. Temaknappen visar 'Kri…'. Fungerar vid 320 och 400.  
Skärm: Alla vyer, sidhuvudet. Bevis: adv-p3-ingen-glob-hdr-267-start.png, adv-p3-ingen-glob-hdr-320-start.png, adv-p3-ingen-glob-storlek-267-hastings.png, adv-p3-ingen-glob-storlek-200-mobil-start.png

**[3] Skenan: End/Home och piltangenter når inte slutet, sista årtalet visas aldrig** (UPPMÄTT)  
Tema Krig, fokusera skenan, tryck End. Efter 6 s står skenan på 'Ögonblick 35 av 40: 1962' (scrollY 30 821 av max 34 697): den mjuka rullningen avbryts när kort längre ned fylls på lat och höjden växer (33 255 till 35 006 px). Andra End: 39 av 40. Sidhuvudets år och skenans värde når aldrig kort 40 (2006).  
Skärm: Remsan, mobil och dator. Bevis: adv-p3-ingen-glob-skena-end2-mobil.png, adv-p3-ingen-glob-skena-end-mobil.png

**[3] Tangentbord: fokus hamnar på Sök-knappen efter träff, 16 Tab till kortet** (UPPMÄTT)  
Desktop, tema Tro och kultur. Enter på Sök, skriv hastings, Tab, Enter. Fokus är på #sok. Pinnat kort (Hastings) nås efter 16 Tab genom 15 kort. Efter Escape i källarket går fokus tillbaka till rätt kort (bra).  
Skärm: Remsan efter sökträff. Bevis: adv-p3-ingen-glob-tangentbord-fokus-kort.png

**[3] Sök hittar inte det man skriver (böjningsformer, engelska, årtal med e.Kr.)** (UPPMÄTT (20 söktermer))  
Skriv 'pyramiderna' (ordet i uppgiften): 0 träffar. 'Hastings 1066': 0. 'pyramids', 'mammoth', 'Fall of Rome', 'romarriket' (ger pester): 0 eller fel. '44 e.Kr.', 'år 1066', '1066 e.Kr.', '-44', 'ca 1066': 'Inga träffar i datan'. '44 f.Kr.' fungerar. '2500' och '3000' ger ändå 'Hela världen år 3000' (framtid) med tomma rader. Sök är dessutom enda vägen till ca 91 % av händelserna (teman nås 8,6 %).  
Skärm: Sökrutan. Bevis: adv-p3-ingen-glob-sok-pyramiderna-noll.png, adv-p3-ingen-glob-sok-1066-ekr-noll.png, adv-p3-ingen-glob-sok-hastings.png

**[3] Utan källor visas påståenden ändå** (SETT)  
Blockera sources.json. Kortet visar Visste du?-meningen och de fem raderna, bara med texten 'Källorna kunde inte hämtas just nu. Ingen granskningsstatus visas.' Ärligt om status, men påståendena står kvar utan källa.  
Skärm: Remsan. Bevis: adv-p3-ingen-glob-fel-sources-blockerad.png

**[3] Inget ögonblick ryms på en skärm; källöppnaren syns inte** (UPPMÄTT + SETT)  
400x800, Krig: korthöjd min 773, median 874, max 933 px, 39 av 40 över 800. Första kortet är 820 px och hela kortet är en osynlig knapp; texten 'Källor och detaljer ›' ligger under skärmkanten. Den som inte rullar vet inte att kortet är tryckbart, och rullar man hamnar Samtidigt-raderna (kärnan i idén) under nästa skärm.  
Skärm: Första skärmen. Bevis: adv-p3-ingen-glob-start-mobil-adv.png, adv-p3-ingen-glob-hastings-kort.png

**[4] Ogiltig länk ger tom sida utan innehåll** (UPPMÄTT)  
Öppna index.html#h=bogus, #ar=abc, #tema=g-krig&h=bogus eller #tema=samtidighet&h=hastings (rätt id är slaget-vid-hastings). Sidan visar 'Tema …', inget år och ingen remsa (render() hoppas över när pinIt inte hittar händelsen). #ar=99999999 ger ett kort för år 99999999.  
Skärm: Hela sidan. Bevis: adv-p3-ingen-glob-hash-bogus.png

**[4] Rått felmeddelande när data inte kan hämtas** (SETT)  
Blockera genererat/handelser.json. Sidan visar bara 'Fel: Failed to fetch' (exakt F-12 som konceptet säger sig ha löst; löst bara för källorna).  
Skärm: Hela sidan. Bevis: adv-p3-ingen-glob-fel-data-blockerad.png

**[4] Konceptets MB-påstående för hela sessionen stämmer inte** (UPPMÄTT)  
Kör uppgifterna i en session med CDP: 7,57 MB efter Hastings och Cheops (land.json 0,75 MB med), 9,18 MB (mobil) / 9,51 MB (dator) efter att Krig-temat rullats igenom. Konceptet: 6,2 / 6,9. Ej mätt på riktig telefon eller komprimerad värd.  
Skärm: Nätverk. Bevis: ingen bild

**[4] 'Samtidigt' med fönster upp till ±99 061 år; staplar klipps av fönstret** (SETT)  
Startkortet (3,3 miljoner år sedan) har raden 'Lucy ... Människans ursprung · 80 000 år efter'. Diagrammet ritar upp till 60 händelser per världsdel som en sammanhängande stapel och klipper längre förlopp vid fönsterkanten (hela raden Amerika/Oceanien blir en kontinuerlig list på Hastings-kortet). Texten är ärlig om ± men ordet Samtidigt och bilden antyder mer än data visar.  
Skärm: Startkort, Hastings-kort. Bevis: adv-p3-ingen-glob-start-mobil-adv.png, adv-p3-ingen-glob-hastings-kort.png

**[4] Texten i px: går inte att förstora utom med zoom** (UPPMÄTT (CSS) + GISSAT (följd på riktig enhet))  
app.css har 40 font-deklarationer i px och inga rem. En användare som höjt webbläsarens eller telefonens grundtextstorlek får inget utslag i alla delar (ej provat på riktig telefon; Chromes Android-skalning kan hjälpa, iOS Safari inte). Min text 13,5 px, median 14 px; på projektor 1024x768 är kortet 688 px (67 % av bredden) med 14 px-text.  
Skärm: Alla. Bevis: adv-p3-ingen-glob-projektor-1024x768.png

**[4] Skenan 44 px med touch-action:none i högerkanten** (UPPMÄTT för hoppet, GISSAT för känslan)  
Rullning och dragning i den högra 44 px-remsan styr korthopp (pointer-events) i stället för vanlig rullning: ett drag upp till y=200 gav 'Ögonblick 8 av 40' (6 091 px). Hur det känns för en högerhänt tumme på riktig telefon: ej provat (mitt touch-svep i Playwright rullade inte ens en kontrollsida, så svepet är inte bedömt).  
Skärm: Mobil. Bevis: ingen bild

**[5] Lyssna-knappen är det mest framträdande i Källor-arket och går inte att stoppa** (SETT)  
Öppna Källor: den gula knappen 'Lyssna på samtidigheten (7 s)' ligger överst, före någon källa. Ingen stoppknapp och ingen volymkontroll; ej hört (provas bara att den schemalägger toner).  
Skärm: Källark. Bevis: adv-p3-ingen-glob-hastings-kalla.png

**[5] Escape i sökfältet kräver två tryck** (UPPMÄTT)  
Skriv i sökrutan, tryck Escape: fältet töms men rutan stänger först vid andra Escape (webbläsarens standardbeteende för type=search).  
Skärm: Sökruta, dator. Bevis: ingen bild

## 3. Källpolicyn (skeptikerns granskning)

- BRIST 1 (allvar 2): Visste du?-meningen får bara huvudhändelsens källa. 52 av 196 (26 %) (händelse, funfact)-par visar meningen utan att partnerhändelsen finns i källraden eller i arket. Exempel: Oxford/Tenochtitlan (229 år), Harvard/Newton, fax/telefon, Konfucius/Sokrates. Regeln 'fun facts behöver källa för alla led' (CLAUDE.md, källpolicy 5) bryts. I Samtidigt-temat (funfact som kort) är alla led med; felet gäller korten i övriga teman och i sök.
- BRIST 2 (allvar 3): 'Samma år' för datum med precision 7 och EDTF ~ (12 % av 'samma år'-raderna i stickprovet). Falsk exakthet.
- BRIST 3 (allvar 3): märket 'Två oberoende källor jämförda' står direkt under rubriken och verkar gälla hela kortet, men gäller bara huvudhändelsen. De fem raderna har inget märke på kortet (en av raderna i Hastings, svälten i Egypten, har 'Bara en källa' först i arket).
- BRIST 4 (allvar 3): 749 av 1 034 two-sources-händelser länkar till https://www.wikidata.org/ (startsidan) som andra källa; 695 av 1 034 har enbart Wikipedia/Wikidata. 'Oberoende' är för starkt ord på kortets märke. Ärvt från datan, men konceptet synliggör det mer.
- BRIST 5 (allvar 3): påståenden står kvar när källorna inte kan hämtas (bara statusen döljs).
- BRIST 6 (allvar 4): raderna Samtidigt i världen visas utan källa på kortet; arket nås med ett tryck (OK enligt kravet 'inom ett tryck', men ett tryck på ett kort man inte ser är tryckbart, se brott 12).
- BRA: ingen temaintro utan källa; 'Inget i vår data inom ±N år' i stället för tystnad; Hastings 'Källorna skiljer sig' och kalenderanmärkning syns öppet; 'Bara en källa' syns i arket; alla 4 364 visade händelser har källa (jag kontrollerade inte om alla id:n finns, konceptets uppgift); region är tolkning, ej datafält (konceptet säger det själv).
- Region: ur koden (region() i app.js, läst, inte testad punkt för punkt): Västpapua (lon 138) hamnar i Asien, Cypern i Asien, Azorerna i Europa; Kaukasus och Egeiska öarna kan hamna fel (konceptet nämner det själv). Ej verifierat mot facit.

## 4. Åtta besökare

- **11-aring**: delvis. GISSAT/SETT: första skärmen är en 3,3 miljoner år gammal stenverktygsmening, ingen 'börja här', ingen lek, inget quiz; kortet är högre än skärmen och 'Tema' förklaras inte. Kan fastna på 'Samtidigt (±99 061 år)'. Funfact-meningarna är det som fungerar (stor serif, kort).
- **tonaring**: ja men tråkigt. GISSAT: snabb sök (ett tryck) och inga menyer är bra; inget att göra utom att rulla 40 kort, ingen glob/animation/figur som lockar; Lyssna kan vara kul men oprövad.
- **forald_pa_mobil**: ja. SETT: tre kontroller, stor text, Hastings på 3 tryck. Men 'tema från start till slut' är 40 svep, 46 skärmar; ingen översikt; omladdning mitt i går tillbaka till första kortet (uppmätt).
- **pensionar**: delvis. UPPMÄTT: texten är 14-16 px och ska förstoras med zoom; vid 150 % zoom (267 px) 4 px sidscroll och temanamnet klipps till 'Kri…'; sök med 'pyramiderna' ger noll träffar, man måste skriva stammen. Kortet är tryckbart men det syns inte.
- **larare_pa_projektor**: nej. UPPMÄTT/SETT: på 1024x768 är kortet 67 % bred med 14 px-text, ingen helskärm, inget lektionsläge, ingen utskrift, ingen QR, ingen elevlänk, ingen 'berätta på en minut'. 40 kort per tema är inte ett lektionsflöde. Konceptet erkänner det.
- **skeptiker**: ja, med oro. SETT: ser källan direkt och 'Källorna skiljer sig'; men 'Två oberoende källor' + Wikidata-startsidan, Visste du?-meningar med en av två källor (Oxford/Tenochtitlan) och 'samma år' för ca-datum ger honom precis det han letar efter.
- **ej_svensk_lasare**: nej. UPPMÄTT: bara svenska i prototypen; sök efter 'pyramids', 'mammoth', 'Fall of Rome' ger 0 träffar. De andra språken finns i data men är inte kopplade (konceptet erkänner).
- **skarmlasare**: delvis. UPPMÄTT (accessibility-träd, ej skärmläsare): rubriker, listor, role=slider, dialoger och diagram med textalternativ är bra. Brister: fokus efter sökträff hamnar på Sök (16 Tab till kortet); End på skenan når inte sista kortet; 'Mitten är 1274 f.Kr.. Fönstret' (dubbelt punkt); 40 kort ger 653 rader i trädet; Lyssna kan inte stoppas. Ej provat med riktig skärmläsare.

## 5. Vad man förlorar

- **Globen som huvudvy**: Identiteten: projektet definieras i CLAUDE.md som 'en snurrbar jordglob'; namnet Historia-globen; planerad fysisk glob. 'Var?' är en liten 640x320-karta i ett ark. Konceptet föreslår själv att det prövas som ett av två lägen.
- **Figurer och animationer (3D-figurer, 126 animationer)**: DasKrokodil vill ha dem kvar om det går. Konceptet har ingen väg dit: 'inte nåbara från remsan', ingen yta och ingen karta.
- **Rikena som områden och bildlagren**: Konceptet kallar det själv dyraste förlusten: en produkt om platser utan yta att rita platser på.
- **Lektionsläge, Quiz, utskrift, QR, lärarruta**: Lärare och elever (k14): 21 lektioner, 101 frågor. Projektor 1024x768 mätt: kortet 67 % bredd, 14 px-text.
- **Fem språk**: Bara svenska byggt; sök 0 träffar på engelska; ca 30 UI-strängar x 4 språk kvar (konceptets uppgift).
- **Tidsreglage, uppspelning, Hoppa till år**: Man kan inte 'dra i tiden' till ett exakt år: skenan har bara streck per kort. År via sök, men 'år 1066', '44 e.Kr.', '1066 e.Kr.' ger noll träffar. Uppspelning som berättar finns inte.
- **Turer (33), fokusläge för korta krig, jämför två tider**: Berättade resor och jämförelser; turen blir ett tema med 40 jämnt fördelade stopp, inte en berättelse.
- **Bred täckning via teman**: Urval 377 stopp av 4 364 händelser (8,6 %); Krig 40 av 661 utan Hastings. Resten bara via sök, som missar böjda former.
- **Det kuraterade intrycket**: Mekaniskt urval (två källor, större händelser först, jämnt fördelat) ersätter dagens val; varje tema kräver en historiker som kuratorn.
- **Hela provläget/kod som tas bort före DasKrokodils val**: Ca 178 av 302 JS-filer och 32 921 rader webbläsartest (konceptets och fas 2:s uppgift). Svåråterkalleligt; DasKrokodil har bestämt att inget tas bort före hans val.

**Värsta fallet:** Om det byggs som ersättare för appen: en lång textremsa som kallar sig Historia-globen men saknar glob, figurer, animationer, lärarverktyg, rikesytor och språk, där 26 % av Visste du?-meningarna står med en av två källor, 'samma år' sägs om ca-datum och märket 'Två oberoende källor' hänvisar till Wikidatas startsida. Källpolicyn (projektets heliga princip) blir mindre synlig i praktiken än i dag, 178 filer är raderade och DasKrokodil ser först då att produkten han äger inte längre är den han gillade. Tillbaka lämnar dessutom sidan från Källor-arket, så den enda sorgfälliga vägen till en källa fungerar sämst på mobilens bakåtgest.

## 6. Idéer att rädda även om helheten slås ut

- Ett val: temaväljaren med 8 grupper byggda på de 15 kategorierna + 'Samtidigt' (kräver DasKrokodils ok på grupperingen); funkar med dagens glob som filter.
- Ögonblickskortet med fem rader, en per världsdel, vid samma år, och rad utan händelse som 'Inget i vår data inom ±N år' i stället för tystnad.
- Samtidighetsdiagrammet (fem rader, lodlinje, text som alternativ) som liten komponent, med 'ca' ritat som spann och inte som punkt.
- Sök som toppknapp (ett tryck) och 'Hela världen år N', om sökningen får stammar/böjningsformer, e.Kr., engelska och flera termer.
- Ett ord 'Källor' och granskningsnivån en gång per kort; ärliga felmeddelanden ('Källorna kunde inte hämtas ... Ingen granskningsstatus visas', Försök igen).
- Ingen temaintro utan källa; funfact visas bara med källor för alla led (rättat: regeln som konceptet hävdar men inte uppfyller).
- Inbyggda <dialog> för fokusfälla och Escape, med historikpost även för Källor-arket.
- Skenan som tangentbordsstyrbar slider (role=slider, piltangenter) om End/Home rättas.
- Delning av sources.json i delfiler (konceptets egen siffra 3,45 MB) som oberoende vinst för dagens app.
- Ögonblicksposten (år, fönster, fem platser med färg) som gränssnitt mot en fysisk glob med fem lampor, en färg per världsdel.
- Läs-lätta kortformatet: serif 18 px funfact-ruta, stor årsrad, 44 px tryckytor, 13,5 px som golv.

## Ej provat
Riktig telefon, iOS Safari, Firefox; riktig skärmläsare; ljud (Lyssna hördes inte); riktig tumdragning på skenan (Playwrights touch-svep rullar inte ens en kontrollsida); användare; kontrast: jag räknade kvoter ur färgvariablerna: ink/dim/brass/regionfärger 5,97-13,2:1 på kortet, inget under 4,5:1 i texten som räknades, men halvtransparenta lager ej mätta; bildfrekvens (programvaru-GL och ingen glob ritas).

Skript: (arbetsmapp fas 4, ej incheckad) adv-p3-skript/. Bevis: (arbetsmapp fas 4, ej incheckad) bevis/adv-p3-ingen-glob-*.png