# Grafisk designgenomgång, Historia-globen (dist/, 2026-12-29)

Metod: Playwright mot `dist/` på port 8131, svenskt språk (sv-SE), mobil 400x800 (isMobile, hasTouch, deviceScaleFactor 2, riktiga touch-tryck via page.touchscreen.tap) och dator 1280x800. Allt nedan är sett på skärmbild eller mätt i webbläsaren (getBoundingClientRect, getComputedStyle). Parbilder `*-p.png` = mobil (vänster) + dator (höger). Inget i repot ändrat. Redan inlagda fynd (#5276-#5283, #5325, #5327, #5328, #5260, #5233, #5171, #5078, #5280) är inte upprepade; där jag ser något nytt på samma yta står det.

Alla filer ligger i `/tmp/claude-0/s/497641744779/scratchpad/design/grafik/`.

## Täckning

Årtal som öppnats: 2600 f.Kr., 499/490/479 f.Kr., 1066, 1325 (inzoomat), 1500, 1512, 2001, 2022; Jordens läge 250-300 milj. år. Inte öppnat: -4200, 566 f.Kr., 1914, 2020.

| Yta | Läge | Storlek | Skärmbild | Resultat |
|---|---|---|---|---|
| Startvy | första besök, 2600 f.Kr. | m, d | start-m, start2-m, start-d | F1, F3, F20 |
| Rubrik (årtal, penna, Samtidigt, Sök, Meny) | vila | m, d | start-m/d | F3 (slogan på klotet), i övrigt ok |
| Årtalsruta (penna) | öppen | m, d | arhopp-m/d (-p) | F2, F4 |
| Tidsintervall (epoker) | öppen | m | intervall2-m (-p) | F2, F8 |
| Meny | stängd/öppen | m, d | meny-m/d | F11 |
| Meny > Kartor | utfälld | m, d | m-kartor-m/d | F11 |
| Platt karta | 1500 | m, d | karta-platt-m/d | F3, F15 |
| Gammal karta (Upptäcktsresor) | 1500 | m, d | karta-gammal-m/d | F8, F15 |
| Jämför två tider | 1500 | m, d | karta-jamfor-m/d | F16 |
| För lärare (panel) | öppen | m, d | m-larare-m/d | ok (se F9) |
| Lektion (Vikingatiden) | lektionsläge | m, d | larare-lektion-m/d | F2 |
| Presentationsläge | på | m, d | pres-m/d | F2 |
| Quiz "Vad hände samtidigt?" | öppen | m, d | larare-quiz-m/d | F9 |
| Dagens fråga | öppen | m, d | larare-daily-m/d | F9 |
| Samtidighetsjakten (uppdrag) | pågår | m, d | larare-hunt-m/d | F9 (liten) |
| Hjälp (+ Markörer/Kategorierna) | öppen | m, d | m-hjalp-m/d, hjalp2-m/d | F7 |
| Jordens historia | öppen, Mer, ordlista | m, d | m-jordhist-m/d, geo-mer-m, geo-ord-m/d | F17 |
| Jordens läge, tur Pangea | steg 1 av 6 | m, d | geo-tur-m/d | F17 |
| Språk | lista | m, d | m-sprak-m/d | ok |
| Större text | på | m, d | m-storre-m/d | ok |
| Om projektet | öppen | m, d | m-om-m/d | F9 |
| Källor (Om källorna) | öppen | m, d | m-kallor-m/d | F9, F13 |
| Inställningar | öppen | m, d | m-install-m/d | F9 |
| Om dina uppgifter | öppen | m, d | m-uppg-m/d | ok |
| Skicka förslag (formulär) | öppet | m, d | m-forslag-m/d | F10 |
| Sök | tom, "Napoleon", ingen träff, "1066", "Frankrike" | m, d | sok-tom/napoleon/inga/ar/land (-p) | F14 |
| Samtidigt-listan | 2600 f.Kr. | m, d | samtidigt-m/d | F3, F8 |
| Välj ett ämne (ark) | öppet | m, d | amnearkv-m/d | ok (F12 liten) |
| Ämne valt (Krig, Handel) | utan Följ | m, d | amne-krig-m/d, amne-handel-m/d | F3 |
| Följ ett ämne (Handel) | spelar | m, d | folj-m/d | F2, F6 |
| Följ-fältet med Mer öppet | | m, d | kunde inte öppnas (#focus-more dold i mitt läge; #5327 känd) | - |
| Följ ett krig (Perserkrigen) | stillastående | m, d | detalj-perser-m/d | F5, F6, F7, F16 |
| Spola tiden | spelar, paus vid Visste du? | m, d | spola1-m/d, spola2-m/d | F1, F4, F19 |
| Visste du?-kort | start, stor, hopfälld, "I perspektiv" | m, d | start-*, spola1-*, intro1-* | F1 |
| Händelsekort med bild (Cheops) | 2600 f.Kr. | m, d | detalj-cheops-m/d | F6, F7 |
| Händelsekort med bild (Marathon, Hastings, 11 sept) | | m, d | detalj-marathon, detalj-hastings, detalj-sept | F6, F7, F18 |
| Händelsekort utan bild | Perserkrigen | m, d | detalj-perser-m/d | F6, F7 |
| Kort med "Källorna skiljer sig" | Plataiai | m, d | skiljer1/2/3-m/d | F13 |
| Landskort + Följ land (Frankrike) | 1325 inzoomat | m, d | landkort-m/d, omplatsen-m/d | F7, F16 |
| Platskort/"Länder och landskap här" | inzoomat | m, d | inzoom2-m/d | F3 |
| Markörer, kluster, etiketter | 2600 f.Kr., 490, 1066, 1500, 2001 | m, d | detalj-cheops-d, detalj-marathon-d, plats-m/d | F3 |
| Tidslinje och prickar | normal, i Följ krig, i Följ land | m, d | start-d, detalj-perser-d, landkort-d | F5 |
| Animationsruta (Hunga Tonga, 11 sept) | spelar | m, d | anim-hunga1/2-m/d, anim-sept1/2-m/d | F18 |
| Introduktion (3 steg) | steg 1 och 3 | m, d | intro1-m/d, intro2-m/d, intro3-m/d | F12 |
| Felläge (datafil saknas) | laddningsfel | m, d | fel-m/d | F20 |
| Tidsresenären (spel.html) | | | kunde inte öppnas: finns bara bakom ?prova=resa, spel.html saknas i dist/ | - |
| "Börja här"-lappen | första besök | m, d | visades inte på 12 s (mått 0x0) | - |
| Måne-, släktskaps- och QR-dialoger, utskriftsblad, regionvyn | | | inte öppnade | - |

## Fynd, i prioritetsordning

Svårighet = uppskattad insats (låg = under en dag, medel = ett par dagar, hög = beslut eller omtag). "Dag" = kan rättas på en dag. "Beslut" = DasKrokodil bör avgöra först.

### F1. Visste du?-kortet: statusmärket får bredd 0 och krockar med "Källor"; länken når utanför kortet (VIKTIGT, dag)
- Var: startvyn och varje Visste du?-kort, mobil 400 px. Skärmbild: start-m.png, start2-m.png.
- Sett: "Två källor stämmer" (#ff-review) har uppmätt bredd 0 px och höjd 49 px, så texten bryts till tre rader ("Två / käl lor / stämmer") och ligger rakt över länken "Källor". "Nästa Visste du?: Konfucius lever och Sokrates l..." är 299 px bred från x=110 och klipps vid kortets kant (kortet slutar vid x=384).
- Varför det spelar roll: det är det allra första kortet en förstagångsbesökare ser, och källraden (K1 i kombination A) är exakt det som ska vara lugnt och läsbart. Nu ser det trasigt ut.
- Förslag: footerraden `flex-wrap: wrap` och `min-width: 0` på statusmärket, `white-space: nowrap` på märket, länken "Nästa..." på egen rad med radbrytning.
- Även (samma kort): på dator klipps brödtexten mitt i tredje raden vid starten ("De försvinner först runt 2000 f.Kr." halv avskuren, start-d.png) och i spola1-m.png står en tvåradig ellipsis ("skicka...") med en halv rad under. Lås textrutan till hela rader (line-clamp med ellipsis eller höjd i heltal rader) och dra ihop det 80 px luftiga gapet mellan "Källor" och "Nästa" i det stora mobilkortet.

### F2. Flytande knappar och kort ritas över dialoger och kort (VIKTIGT, dag)
- Var: (a) årtalsrutan (penna) mobil och dator, arhopp-m.png, arhopp-d.png; (b) Tidsintervall-dialogen mobil, intervall2-m.png; (c) lektionsläge dator, larare-lektion-d.png; (d) Följ-läge mobil, folj-m.png; (e) presentationsläge dator, pres-d.png.
- Sett och mätt: (a) `#jump-pop` är z-index 20 men "Välj ett ämne" (mobil y 536-580, popen y 168-605) och Visste du?-kortet ritas ovanpå och döljer epoklistans nedre rader; på dator döljer kortet "Välj ett tidsintervall"-länken. (b) pillen, kortet och spelknappen ligger över Tidsintervall-listan. (c) lektionskortet täcker "Välj ett ämne" till hälften (pillen står kvar i lektionsläget fast menyerna döljs). (d) händelsekortet täcker Följ-fältets tredje rad och ämnespillens överkant (cirka 15 px). (e) "Välj ett ämne" ligger över raden "Figurerna är illustrationer · mer".
- Varför: man kan inte läsa eller trycka på det man just öppnade, och det ser ut som fel.
- Förslag: ett fast lagerschema i CSS (klot < flytande knappar < kort < paneler < dialoger) och dölj `#amne-rad`, spelknappen och Visste du?-kortet medan en dialog/popover är öppen; dölj Välj ett ämne i lektionsläge.

### F3. Text på klotet och på land, mobil (VIKTIGT, dag; delvis nära #5328)
- Var: startvyn, Platt karta, 1066, Följ, Platt karta, Samtidigt-panelen. Skärmbilder: start-m.png, plats-m.png, karta-platt-m.png, detalj-cheops-m.png, amne-handel-m.png, inzoom2-m.png.
- Sett: (a) sloganen "Dra i tiden och se vad som hände samtidigt i världen." (`.brand-tag`, y 156-192) ligger över klotets övre kant och över etiketter ("Laxfisket vid Namu" i detalj-cheops-m.png). (b) Raderna "Figurerna är illustrationer · mer" och "Tom yta är ofta källbrist, inte tomt land" (Plex Mono 12 px, `--parchment` / `--parchment-dim` utan platta) hamnar ovanpå land och markörer på mobil. Mätt kontrast: `--parchment-dim` #a9a08c mot `--land` #c8b48a är 1,28:1 och `--parchment` mot land 1,54:1 (krav 4,5:1). (c) På mobil krockar "Välj ett ämne" med samma rad (spola1-m.png). (d) Inzoomat 1325 ligger "Länder och landskap här"-lådan över sloganen (inzoom2-m.png).
- Varför: nya besökare möter text som ligger på text och är oläslig; det är mobilens första bild.
- Förslag: flytta dessa tre notiser till rubrikblocket under årtalet (där de redan ligger på dator), göra sloganen till en enda rad i rubriken eller dölja den efter första tryck, och ge allt som ändå ligger över klotet en `--night`-platta med 0,8 opacitet. Kopplar till #5328 men gäller nya element.

### F4. Två fyllda mässingsknappar intill varandra (VIKTIGT, dag)
- Var: (a) paus i uppspelning, spola1-m.png / spola2-m.png (mobil och dator); (b) årtalsrutan, arhopp-d.png; (c) startvyn har "Välj ett ämne" och spelknappen båda fyllda.
- Sett och mätt: (a) "Fortsätt" (#pause-go 107x44, y 637) och spelknappen (#btn-play 46x44, y 696) är båda `rgb(214,176,106)` med 20 px mellanrum, rakt under varandra. (b) "Gå" (44x46), "e.Kr." (58x44, aria-pressed=true) och själva årtalet är tre fyllda mässingsytor samtidigt; dessutom är "e.Kr." vald fast årtalet är 2600 f.Kr. (c) första skärmen: ämnespillen och spelknappen.
- Varför: vad är huvudhandlingen? Ögat hittar ingen. Mässing ska vara "här är något att trycka på/aktivt läge".
- Förslag: under en paus gör spelknappen kontur (den gör ändå samma sak) eller göm den; omkopplaren f.Kr./e.Kr. visas som segmentkontroll med vald = kontur + mässingstext (samma som övriga lägesväljare) och förväljs efter det aktuella årtalets era; endast "Gå" är fylld.

### F5. Tidslinjen i Följ krig: etiketter kolliderar och är under typskalan (VIKTIGT, medel)
- Var: Följ Perserkrigen, dator. Skärmbild: detalj-perser-d.png (-p).
- Mätt: `.chap-label` är 9,5 px och `.wp-short` ("Krig", "Visste du?") 11 px, båda på y 734-735; "Fram till ”Slaget vid Marathon”" (x 16-241), "Krig", "Visste du?" och "Spela klart" skrivs över varandra, och "Nästa paus: ..." (12 px, brass) ligger mot spåret. Typskalan (`--fs-1`) har 12 px som golv.
- Varför: raden är oläslig mitt i det mest avancerade läget.
- Förslag: minst 12 px, en rad per etikett (växla över/under spåret eller visa bara närmaste), `Visste du?`/`Krig`-förklaringarna in i en teckenförklaring vid spelknappen i stället för på spåret. På mobil finns "Fram till ..." ovanför spåret (detalj-perser-m.png), bättre men fortfarande 11 px.

### F6. Händelsekortet på mobil: bilden saknas, texten kapas, huvudet är genomskinligt (VIKTIGT, medel)
- Var: alla händelsekort på 400 px. Skärmbilder: detalj-cheops-m.png, detalj-marathon-m.png, detalj-sept-m.png, skiljer2-m.png, cheops-scroll-m.png.
- Mätt/sett: (a) `figure.detail-fig` har `display: none` på 400 px (uppmätt för Cheopspyramiden: figuren, bilden och "Om bilden och källan" har 0x0), så ett händelsekort på mobil har ingen bild alls, medan dator visar bilden överst (detalj-cheops-d.png). (b) `#detail` är 336 px hög (42 % av 800) med 630-888 px innehåll; texten kapas hårt mitt i raden vid underkanten utan toning ("Vanliga missuppfattningar" halv, Marathon-texten halv). (c) Handtaget och krysset ligger på en genomskinlig remsa: rullad text syns som ett spöke genom dem (cheops-scroll-m.png: "Det källorna säger: Fynd vid arbetarläger nära Giza ..." ovanför handtaget; skiljer2-m.png), och på dator rullar titeln bort så att krysset hamnar över texten (skiljer2-d.png).
- Varför: kortet är appens huvudyta, och bilder är det besökaren ber om (jfr bilder på kända personer). Första intrycket på mobil är avskuren text utan bild.
- Förslag: visa bilden som en 140 px hög remsa under rubriken på mobil (samma bildtext och "Om bilden"), sticky rubrikrad (titel + kryss på solid `--night-2`), 24 px toning i underkanten och låt arket nå 55-60 % av höjden.

### F7. Mässing som textfärg i kort, kicker och länkar; rubrikordningen vänds (VIKTIGT, beslut)
- Var: detaljkort (metaraden), landkort, Hjälp, Källor, Följ-fält. Skärmbilder: detalj-marathon-d.png, detalj-perser-d.png, landkort-m.png, m-hjalp-p.png, m-kallor-p.png, skiljer2-m.png.
- Sett: metaraden "cirka 2600 f.Kr. · Giza, Egypten · Kultur och arkitektur" (Plex Mono, mässing), kickern "BAKGRUND: VARFÖR KRIGET BÖRJADE" (fet mono versaler i mässing, ovanför titeln: kickern är starkare än titeln), "DET HÄR FÖLJER DU", "HUVUDSTAD I DAG", "LANDETS HISTORIA I KORTHET", "RIKEN I KRIGET", "KÄLLORNA SKILJER SIG", länkar som "Visa på globen" och "Om bilden och källan", alla sammanfattningar i Hjälp, kort-chips i Källor. Minst tio element som inte är knappar eller aktiva lägen.
- Varför: regeln i CLAUDE.md är mässing på knappar och aktiva lägen. #5280 a tog bort pergamentramarna, men textfärgen finns kvar och urvattnar signalen "det här går att trycka på".
- Förslag (beslut): metadata i `--parchment-dim`, sektionsetiketter i `--parchment` 12 px versaler utan fetstil, endast länkar/knappar mässing (understrukna). Lägg titeln före kickern.

### F8. Plex Mono används för löpande text (VIKTIGT, beslut)
- Var: pausnotisen ("Pausad vid ett nytt Visste du?-kort, så att du hinner läsa", spola1-m.png), Gammal karta-panelen (karta-gammal-m.png: hela förklaringen, fetstil för "Täckning ... 35 %"), Tidsintervall-dialogen (intervall2-m.png), bildtexter i kursiv mono under bilderna (detalj-cheops-d.png, anim-hunga1-d.png), Samtidigt-listans metarader med hela platsbeskrivningar (samtidigt-d.png), lektionsbannern (larare-lektion-m.png), "Tom yta är ofta källbrist".
- Varför: rollerna är IM Fell = rubriker/namn, Instrument Sans = brödtext, Plex Mono = årtal/metadata. Meningar i mono är trögläst och gör att ytor känns olika.
- Förslag: sans för meningar, mono bara för årtal och korta etiketter; bildtexter i sans kursiv. Beslut eftersom det rör typografins roller.

### F9. Dialogramen är inte en familj (VIKTIGT, beslut, medel)
- Var: Om projektet/Hjälp/Inställningar/Lärare/Sök (docade höger på dator, kryss i rund ring + "Stäng"-knapp längst ned på mobil) mot Källor (centrerad modal, grå ram, "Stäng" som textpiller), Quiz/Dagens fråga/Introduktion (centrerad, mässingsram), Ämnesarket (blank × utan ring, mässingsram på mobil). Skärmbilder: m-om-p.png, m-kallor-p.png, larare-quiz-p.png, larare-daily-p.png, amnearkv-p.png, intro1-p.png.
- Sett: kryssets plats skiljer: Quiz uppe till höger, Dagens fråga uppe till VÄNSTER (larare-daily-p.png), ämnesarket utan ring. Tre olika ramtyper (grå, mässing, ingen). Ramfärg i mässing är dessutom "aktivt läge"-språk.
- Förslag: en dialogkomponent: ram `--control-line`, kryss 44 px rund uppe till höger, rubrik i IM Fell 20 px, "Stäng" bara på mobil. Sätt mässingsram bara för fokus. Beslut: gäller samtliga paneler, DasKrokodil bör godkänna enhetsformen.

### F10. Förslagsformuläret på dator (VIKTIGT, dag)
- Var: m-forslag-d.png. 
- Sett: dialogen är cirka 430 px hög på en 800 px hög skärm och visar 1,5 fält; "Källa eller referens" är avskuren; en rad "tecken." (hjälptexten till ett fält) läcker ut under dialogen över Visste du?-kortet; första raden "Det du skriver sparas privat" ligger tätt mot rubrikens avdelare (båda storlekar); ingen skärmdämpning bakom formuläret.
- Förslag: `max-height: calc(100vh - 120px)`, `overflow: hidden` på dialogen så inget läcker, 12 px överkant på första stycket, dämpad bakgrund.

### F11. Menyn: tolv likvärdiga piller, ingen gruppering (VIKTIGT, beslut)
- Var: meny-m.png, meny-d.png, m-kartor-m.png, m-kartor-d.png, m-storre-p.png.
- Sett/mätt: tolv knappar 44 px höga i samma stil; på mobil rullar listan (572 av 592 px) och "Börja om från början" (destruktivt val) ligger halvtonat längst ned; på dator tre kolumner där den tredje bara har "Skicka förslag". Gruppetiketterna (mg-map-l m.fl.) är dolda så det saknas ordning: Kartor, Hjälp, Jordens historia, Språk ... Kartor utfälld fylls med mässing (ett andra fyllt element bredvid Meny) och dess öppen-ikon är en trasig "┌"-glyf i stället för en uppåtvänd pil (crop-chev.png). Raderna Kartor/Hjälp/Jordens historia har olika mellanrum (0-6 px).
- Förslag: tre synliga grupper med 12 px etikett (Visa, Om, Dela), samma 8 px mellanrum, "Börja om" som textlänk längst ned, Kartor utfälld får kontur och pil upp. Beslut för grupperna, rättning för glyf och mellanrum.

### F12. Introduktion/Hjälp: text om "Meny under Visa" finns inte längre (önskvärt, dag)
- Var: intro3-m.png, intro3-d.png. Sett: steg 3 säger "Teman, urval av händelser som hör ihop, finns i Meny under Visa", men Meny har ingen grupp "Visa" (se meny-m.png); Hjälp säger redan "Välj ett ämne".
- Förslag: samma formulering som Hjälp ("under Välj ett ämne") i alla fem språkfilerna.

### F13. "Källorna skiljer sig" och källraden i detaljkortet (VIKTIGT, beslut)
- Var: skiljer2-m.png, skiljer2-d.png, m-kallor-p.png.
- Sett: längst ned i kortet står ett brett mässingsband "KÄLLORNA SKILJER SIG" och direkt under raden "Källor och osäkerhet · 3 källor · Händelsen: två källor stämmer": två motstridiga beskrivningar bredvid varandra. Källornas namn ligger bakom ett fällbart avsnitt längst ned (två skärmar rullning på mobil), medan Visste du?-kortet och animationsrutan visar dem direkt. K1 i kombination A (källraden alltid under texten) är alltså bara uppfylld på Visste du?-kortet.
- Förslag: för "skiljer"-händelser, ersätt "två källor stämmer" med "Källorna skiljer sig om dateringen" (en enda rad) intill statusmärket, och flytta den första källan (namn + länk) direkt under brödtexten. Beslut: formuleringen hör till historiker/DasKrokodil.

### F14. Sök: radernas form varierar, färg som enda kategorisignal (önskvärt, dag)
- Var: sok-land-p.png, sok-ar-p.png.
- Sett: landraden har en "Följ"-pill först och namnet indraget 58 px, medan alla andra rader har en färgad kvadrat; i Händelser-raderna är kategorin bara en 10 px färgruta (ingen text), årtal står i sans medan etiketterna är mono; "Inga träffar" ger bara "Inget namn innehåller ..." utan förslag.
- Förslag: samma radmall (ikon/ruta, namn, rad med år och plats), kategorinamnet som mono 12 px i raden, "Följ" som knapp till höger, och en tom-rad med två exempel ("Prova ett årtal eller ett land").

### F15. Platt karta och Gammal karta på mobil (önskvärt, medel)
- Var: karta-platt-m.png, karta-gammal-m.png.
- Sett: Platt karta visar bara Afrika/Europa utsnitt (inte hela världen) med kontrollerna +, -, glob och "Affisch" som tre olika former; rubriknotiserna ligger över kartan (se F3). Gammal karta-panelen täcker 40 % av klotet och förklaringen kapas ("dekorationerna." avskuret).
- Förslag: starta Platt karta med hela världen inpassad i bredd, gör "Affisch" till en 44 px rund ikonknapp, och låt Gammal karta-panelen vara hopfälld som standard med en rad.

### F16. Rubrikblockets platta syns som hård ruta på land (önskvärt, dag)
- Var: inzoom-p.png, detalj-perser-d.png, anim-sept2-d.png, landkort-d.png.
- Sett: när kartan är inzoomad lägger rubrikblocket en mörk, skarpkantad platta över beige land; "2000-TALET" och "Figurerna är illustrationer · mer" försvinner i plattans toning. På mobil täcker Följ-fältet (Spela från ..., Från början) klotet i en halvgenomskinlig ruta.
- Förslag: radiell toning (inte rektangel) som ligger bakom hela blocket, eller solid `--night-2` med 8 px rundning.

### F17. Jordens läge (önskvärt)
- Var: geo-tur-d.png, m-jordhist-p.png, geo-m3.png.
- Sett: turkortet på dator kapar klotet med en rak linje vid y=490 och har 710 px radlängd (cirka 100 tecken); på mobil ligger lägesväxlaren "Människans historia | Jordens historia" mitt på skärmen med cirka 100 px tomt över, och klotets överkant tangerar märket "Rekonstruktion (modell)".
- Förslag: begränsa löptexten till 60-70 tecken (`max-width: 36rem`), flytta växlaren till toppen, ge klotet 16 px marginal mot märket.

### F18. Animationsrutan (önskvärt)
- Var: anim-hunga1-p.png, anim-sept2-p.png, detalj-sept-p.png.
- Sett: "Visa tid och plats" är fylld mässing medan "Spela ögonblick" (samma funktion) är kontur; källänkarna efter "Illustration, inte skalenlig" bryts på tre rader med komma först; på dator står förbehållstexten som en tät 12 px-blockruta.
- Förslag: en enda stil för animationsknappen (kontur, fylld bara medan den spelar), källor som en egen rad med "Källor" som länk.

### F19. Tidslinjens skalnotis klipps (önskvärt, dag)
- Var: spola1-m.png, spola1-d.png. Sett: "Här går tiden långsammare: varje steg är kortare." (mässing, mono ~10 px) ligger vid skärmens underkant och är avskuren på mobil och överlappar tickarna på dator.
- Förslag: placera notisen ovanför spåret, 12 px, och försvinn efter tre sekunder.

### F20. Felläget lämnar en levande yta (önskvärt, dag)
- Var: fel-p.png. Sett: texten och "Försök igen" är bra, men årtalsplattan står tom med bara pennan, Samtidigt/Sök/Meny och den fyllda spelknappen ser aktiva ut. Spelknappen är starkare än "Försök igen".
- Förslag: inaktivera/dämpa headerknappar och spelknapp i felläget och gör "Försök igen" till den fyllda knappen.

## Det som fungerar (för balansen)
Rubrik med stort årtal i Plex Mono och sidhuvudets tre knappar är konsekventa (44 px träffyta, samma rundning); Visste du?-kortets pergament mot mörk bakgrund håller identiteten; Hjälps kategoriförklaring (färg + form + ikon + namn) uppfyller "färg inte enda signal"; introduktionens steg 3 har bara en fylld knapp (rätt); ämnesarkets rader (282/436 x 55 px) är jämna med tydliga träffytor; fokusringarna är synliga.

## Hoppade över/ej öppnat
Tidsresenären (spel.html saknas i dist/, bakom ?prova=resa), "Börja här"-lappen (syntes inte på 12 s), Följ-fältet med Mer öppet (känt, #5327), måne-/släktskaps-/QR-dialoger, utskriftsblad, regionvyn, kategori-/lagermenyerna (dolda i menyn), årtal -4200/566 f.Kr./1914/2020, WebKit/Firefox (bara Chromium).
