# Kollisionskarta: övriga skärmstorlekar (2026-12-11, #3394)

Uppmätt av `tools/anvandartest/kollisionskarta.mjs` på en byggd kopia av sidan (samma som pilotens karta för iPhone 13, iPad och dator, se `../persona-pilot-2026-12-11/kollisionskarta.md`). 9 storlekar × 18–19 lägen = 168 lägen. Ingen agent i loopen; "ej nådd" betyder att läget inte nås med menyknappen på den storleken (inget fel).

## Sammanfattning per enhet

| Enhet | Lägen | Fri glob, lägsta / median / högsta (%) | Horis. scroll | Konsolfel | Mest täckta knappar | Mest små träffytor | Mest text <12 px |
|---|---|---|---|---|---|---|---|
| dator 1280 | 19 | 0 / 45 / 73 | 0 | 0 | 34 | 38 | 12 |
| dator 1366 | 19 | 0 / 47 / 75 | 0 | 0 | 34 | 38 | 12 |
| projektor 1920×1080 | 19 | 0 / 69 / 84 | 0 | 0 | 34 | 38 | 12 |
| dator 1024×640, zoom 125 % | 19 | 0 / 27 / 62 | 0 | 0 | 31 | 38 | 12 |
| iPhone 13 liggande | 18 | 0 / 11 / 35 | 0 | 0 | 31 | 39 | 2 |
| Android 360×740 | 18 | 0 / 8 / 66 | 0 | 0 | 35 | 39 | 3 |
| iPad liggande | 19 | 0 / 38 / 73 | 0 | 0 | 34 | 42 | 9 |
| iPad Pro 11" | 19 | 0 / 43 / 75 | 0 | 0 | 34 | 42 | 9 |
| zoom 200 % (640×400) | 18 | 0 / 15 / 50 | 0 | 0 | 33 | 38 | 2 |

**Läsning:** (1) Ingen horisontell scroll, inga konsolfel och inget utanför skärmen i något av 168 lägen. (2) 0 % fri glob avser Källor och Introduktion (helskärmsark) och är avsiktligt. (3) Liggande iPhone har ~11 % fri glob som median och 2 % i Platt karta, och 18 knappar täcks i Samtidigt: bekräftar Elias fynd (U-22). (4) Text under 12 px finns på alla datorstorlekar (12 st i Lager): bekräftar U-08. (5) På iPad (liggande och Pro) täcks 4–6 knappar av Turer/Hjälp/För lärare i start och flera paneler (bekräftar U-14 på ytterligare två storlekar). (6) "Täckta knappar" 29–35 i Upptäcktsresor/Källor/Introduktion är helskärmsark där allt bakom täcks avsiktligt och ska inte läsas som fel.

Tidslinjens markeringar är 74 st, minst 13×13 px, i alla lägen.

## Detaljtabell: iphone13-liggande, android, dator125

| Enhet | Läge | Täckta knappar | Små träffytor | Text <12 px | Utanför skärm | Överlapp | Fri glob % | Horis. scroll | Konsolfel | Tidslinjens markeringar |
|---|---|---|---|---|---|---|---|---|---|---|
| iphone13-liggande | start | 0 | 1 | 0 | 0 | 4 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | visste-du-läs-mer | 0 | 1 | 0 | 0 | 0 | 19 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | samtidigt | 18 | 3 | 0 | 0 | 11 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | samtidigt+händelse | 3 | 8 | 0 | 0 | 2 | 19 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | sök-och-följ | 16 | 10 | 0 | 0 | 10 | 8 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | lager | 14 | 1 | 0 | 0 | 10 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | turer | 12 | 1 | 0 | 0 | 10 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | mer | ej nådd | | | | | | | |
| iphone13-liggande | hjälp | 18 | 2 | 0 | 0 | 11 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | källor | 23 | 1 | 0 | 0 | 4 | 0 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | för-lärare | 18 | 1 | 0 | 0 | 11 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | inställningar | 18 | 4 | 0 | 0 | 11 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | dagens-citat | 18 | 2 | 0 | 0 | 11 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | introduktion | 22 | 3 | 0 | 0 | 3 | 0 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | språk | 7 | 6 | 1 | 0 | 10 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | årshopp | 8 | 4 | 2 | 0 | 9 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | platt-karta | 3 | 1 | 0 | 0 | 4 | 2 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | upptäcktsresor | 31 | 39 | 0 | 0 | 6 | 11 | nej | 0 | 74 st, minst 13×13 |
| iphone13-liggande | förhistoria | 0 | 0 | 0 | 0 | 0 | 35 | nej | 0 | 2 st, minst 13×13 |
| android | start | 3 | 1 | 0 | 0 | 0 | 39 | nej | 0 | 74 st, minst 13×13 |
| android | visste-du-läs-mer | 0 | 1 | 0 | 0 | 0 | 35 | nej | 0 | 74 st, minst 13×13 |
| android | samtidigt | 3 | 3 | 0 | 0 | 1 | 8 | nej | 0 | 74 st, minst 13×13 |
| android | samtidigt+händelse | 3 | 11 | 0 | 0 | 0 | 30 | nej | 0 | 74 st, minst 13×13 |
| android | sök-och-följ | 20 | 9 | 0 | 0 | 7 | 8 | nej | 0 | 74 st, minst 13×13 |
| android | lager | 9 | 1 | 0 | 0 | 6 | 5 | nej | 0 | 74 st, minst 13×13 |
| android | turer | 21 | 1 | 0 | 0 | 7 | 5 | nej | 0 | 74 st, minst 13×13 |
| android | mer | ej nådd | | | | | | | |
| android | hjälp | 21 | 2 | 0 | 0 | 7 | 8 | nej | 0 | 74 st, minst 13×13 |
| android | källor | 26 | 1 | 0 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| android | för-lärare | 21 | 1 | 0 | 0 | 7 | 8 | nej | 0 | 74 st, minst 13×13 |
| android | inställningar | 22 | 9 | 0 | 0 | 7 | 8 | nej | 0 | 74 st, minst 13×13 |
| android | dagens-citat | 9 | 2 | 0 | 0 | 6 | 8 | nej | 0 | 74 st, minst 13×13 |
| android | introduktion | 24 | 3 | 0 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| android | språk | 3 | 6 | 1 | 0 | 1 | 24 | nej | 0 | 74 st, minst 13×13 |
| android | årshopp | 9 | 4 | 3 | 0 | 5 | 7 | nej | 0 | 74 st, minst 13×13 |
| android | platt-karta | 3 | 1 | 0 | 0 | 0 | 33 | nej | 0 | 74 st, minst 13×13 |
| android | upptäcktsresor | 35 | 39 | 3 | 0 | 0 | 22 | nej | 0 | 74 st, minst 13×13 |
| android | förhistoria | 0 | 0 | 0 | 0 | 0 | 66 | nej | 0 | 2 st, minst 13×13 |
| dator125 | start | 1 | 0 | 3 | 0 | 4 | 45 | nej | 0 | 74 st, minst 13×13 |
| dator125 | visste-du-läs-mer | 0 | 0 | 4 | 0 | 0 | 40 | nej | 0 | 74 st, minst 13×13 |
| dator125 | samtidigt | 1 | 0 | 3 | 0 | 4 | 27 | nej | 0 | 74 st, minst 13×13 |
| dator125 | samtidigt+händelse | 0 | 0 | 4 | 0 | 0 | 36 | nej | 0 | 74 st, minst 13×13 |
| dator125 | sök-och-följ | 4 | 0 | 9 | 0 | 5 | 20 | nej | 0 | 74 st, minst 13×13 |
| dator125 | lager | 1 | 0 | 12 | 0 | 4 | 16 | nej | 0 | 74 st, minst 13×13 |
| dator125 | turer | 3 | 0 | 5 | 0 | 5 | 23 | nej | 0 | 74 st, minst 13×13 |
| dator125 | mer | 1 | 0 | 4 | 0 | 5 | 33 | nej | 0 | 74 st, minst 13×13 |
| dator125 | hjälp | 3 | 0 | 3 | 0 | 5 | 25 | nej | 0 | 74 st, minst 13×13 |
| dator125 | källor | 29 | 0 | 5 | 0 | 4 | 0 | nej | 0 | 74 st, minst 13×13 |
| dator125 | för-lärare | 4 | 0 | 5 | 0 | 5 | 23 | nej | 0 | 74 st, minst 13×13 |
| dator125 | inställningar | 4 | 8 | 5 | 0 | 5 | 23 | nej | 0 | 74 st, minst 13×13 |
| dator125 | dagens-citat | 3 | 0 | 3 | 0 | 5 | 20 | nej | 0 | 74 st, minst 13×13 |
| dator125 | introduktion | 28 | 0 | 5 | 0 | 3 | 0 | nej | 0 | 74 st, minst 13×13 |
| dator125 | språk | 2 | 0 | 4 | 0 | 8 | 44 | nej | 0 | 74 st, minst 13×13 |
| dator125 | årshopp | 1 | 0 | 3 | 0 | 4 | 45 | nej | 0 | 74 st, minst 13×13 |
| dator125 | platt-karta | 1 | 0 | 3 | 0 | 4 | 36 | nej | 0 | 74 st, minst 13×13 |
| dator125 | upptäcktsresor | 31 | 38 | 4 | 0 | 5 | 45 | nej | 0 | 74 st, minst 13×13 |
| dator125 | förhistoria | 0 | 0 | 4 | 0 | 0 | 62 | nej | 0 | 2 st, minst 13×13 |

## Detaljer (täckta knappar, utanför skärm och överlapp)

### iphone13-liggande · start

- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "Ibn Battuta ger sig avLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "TenochtitlanLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### iphone13-liggande · samtidigt

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av div.panel-head "× Samtidigt i världen Händelselagret är "
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (238×52) täcks av p#panel-sub.panel-sub "Händelselagret är avstängt."
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av p#panel-sub.panel-sub "Händelselagret är avstängt."
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av p#panel-sub.panel-sub "Händelselagret är avstängt."
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av button#panel-filter-toggle.panel-filter-toggle "Kategorier: alla 14▾"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av button#panel-filter-toggle.panel-filter-toggle "Kategorier: alla 14▾"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av button#panel-filter-toggle.panel-filter-toggle "Kategorier: alla 14▾"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av p.empty-note "Slå på Händelser för att se vad som händ"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av p.empty-note "Slå på Händelser för att se vad som händ"
- **Täckt:** button.step "1 år bakåt" (44×44) täcks av p.empty-note "Slå på Händelser för att se vad som händ"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×44) täcks av p.empty-note "Slå på Händelser för att se vad som händ"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av p.empty-note "Slå på Händelser för att se vad som händ"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#panel.panel.open "Samtidigt i världen" (12341 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (91904 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (12090 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (12090 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × span.ff-cap "TenochtitlanLäs mer ›" (12090 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (43080 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (97558 px²)

### iphone13-liggande · samtidigt+händelse

- **Täckt:** button.gcluster "5 händelser nära varandra: 2 riken och c" (28×28) täcks av h3 "Det första templet på Templo Mayor byggs"
- **Täckt:** button.gcluster "2 händelser nära varandra: 1 kulturhände" (28×28) täcks av div.meta.meta-when "cirka 1325 i"
- **Täckt:** button.glabel.glabel-near "Polynesier når Marquesasöarna, cirka 119" (300×24) täcks av button#detail-handle.sheet-handle "Faktarutan, halvt. Tryck för att visa me"
- **Överlapp:** button.glabel.glabel-near "Polynesier når Marquesasöarna, cirka 119" × section#detail.detail.detail-card "Om händelsen" (7203 px²)
- **Överlapp:** button.glabel.glabel-near "Polynesier når Marquesasöarna, cirka 119" × button#detail-handle.sheet-handle "Faktarutan, halvt. Tryck för att visa me" (7203 px²)

### iphone13-liggande · sök-och-följ

- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (55×44) täcks av div.layer-heading.first "Sök och följ"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (110×44) täcks av div.layer-heading.first "Sök och följ"
- **Täckt:** button#more-toggle.chip-btn.more-toggle "Meny" (65×44) täcks av button.menu-x "Stäng"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av input.focus-search "Sök händelser, krig, stater och områden,"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av button.chip-btn "Alla"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av button.chip-btn "Krig"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av button.chip-btn "Kronologiskt"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av div.focus-sort "Ordna efter"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av div.focus-sort "Ordna efter"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×44) täcks av button.chip-btn "Gruppera efter: Tidsålder"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av button.chip-btn "Gruppera efter: Tidsålder"
- **Täckt:** button.step "10 år framåt" (44×44) täcks av button.chip-btn "Gruppera efter: Tidsålder"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#focus-menu.layer-menu.focus-menu "Sök och följ" (27009 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (53064 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8229 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × span.ff-cap "TenochtitlanLäs mer ›" (12090 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (24120 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (58290 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### iphone13-liggande · lager

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av div#layer-menu.layer-menu "Lager"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av button.view-chip "Visste du?"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av button.view-chip "Översikt"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av button.view-chip "Översikt"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av button.view-chip "Översikt"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av button.view-chip "Översikt"
- **Täckt:** button.step "1 år bakåt" (44×44) täcks av button.view-chip "Alla händelser"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×44) täcks av button.view-chip "Alla händelser"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av button.view-chip "Alla händelser"
- **Täckt:** button.step "10 år framåt" (44×44) täcks av button.view-chip "Alla händelser"
- **Täckt:** button.step "100 år framåt" (44×44) täcks av button.view-chip "Bara kartan"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (50×44) täcks av button.view-chip "Bara kartan"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#layer-menu.layer-menu "Lager" (8147 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (60672 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (11886 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × span.ff-cap "TenochtitlanLäs mer ›" (12090 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (28440 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (71574 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### iphone13-liggande · turer

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av li.tour-group "Källkritik"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av p.layer-heading.tour-group-title "Källkritik"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av span.tour-pick-title "Hur vet vi det här? Sex saker många tror"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av span.tour-pick-title "Hur vet vi det här? Sex saker många tror"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av summary.tour-pick "Hur vet vi det här? Sex saker många tror"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av summary.tour-pick "Historiebruk: när historien används i nu"
- **Täckt:** button.step "10 år framåt" (44×44) täcks av summary.tour-pick "Historiebruk: när historien används i nu"
- **Täckt:** button.step "100 år framåt" (44×44) täcks av summary.tour-pick "Historiebruk: när historien används i nu"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (50×44) täcks av summary.tour-pick "Historiebruk: när historien används i nu"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×44) täcks av summary.tour-pick "Vad vet vi egentligen? Sex kända histori"
- **Täckt:** div#track.track "År, 3000 f.Kr.–i dag" (718×44) täcks av ul#tour-list.tour-list "KällkritikHur vet vi det här? Sex saker "
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" (6428 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (47872 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6807 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × span.ff-cap "TenochtitlanLäs mer ›" (12090 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (22440 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (56474 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### iphone13-liggande · hjälp

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av aside#help.help-card "Så använder du globen × Översättningen p"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (238×52) täcks av b "Dra globen"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av b "Dra globen"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av b "Dra globen"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av li "Byt år Tryck på årtalet eller dra i tids"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av li "Byt år Tryck på årtalet eller dra i tids"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av li "Byt år Tryck på årtalet eller dra i tids"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av b "Följ en berättelse"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av b "Följ en berättelse"
- **Täckt:** button.step "1 år bakåt" (44×44) täcks av b "Följ en berättelse"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×44) täcks av b "Följ en berättelse"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av b "Följ en berättelse"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#help.help-card "Så använder du globen × Översättningen p" (10905 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (90468 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (12090 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (12090 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "TenochtitlanLäs mer ›" (12090 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (43080 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (104110 px²)

### iphone13-liggande · källor

- **Täckt:** button#year-jump.year-jump "1325" (66×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (55×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (110×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#more-toggle.chip-btn.more-toggle "Meny" (65×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (238×52) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av p.src-total "4535 uppgifter har kontrollerad källa, o"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av p.src-total "4535 uppgifter har kontrollerad källa, o"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av h3 "Källregister"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "Ibn Battuta ger sig avLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "TenochtitlanLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### iphone13-liggande · för-lärare

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (238×52) täcks av aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av h3#teacher-lessons-h.teacher-h "Lektioner"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av h3#teacher-lessons-h.teacher-h "Lektioner"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av h3#teacher-lessons-h.teacher-h "Lektioner"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av span.teacher-lesson-title "Historiebruk: när historien används i nu"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av span.teacher-lesson-title "Historiebruk: när historien används i nu"
- **Täckt:** button.step "1 år bakåt" (44×44) täcks av span.teacher-lesson-title "Historiebruk: när historien används i nu"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×44) täcks av span.teacher-lesson-title "Historiebruk: när historien används i nu"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av span.teacher-lesson-title "Historiebruk: när historien används i nu"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" (10905 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (90468 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (12090 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (12090 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "TenochtitlanLäs mer ›" (12090 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (43080 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (104110 px²)

### iphone13-liggande · inställningar

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (238×52) täcks av aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av label.layer-row "Lugn rörelse ingen automatisk snurr, glo"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av label.layer-row "Lugn rörelse ingen automatisk snurr, glo"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av label.layer-row "Lugn rörelse ingen automatisk snurr, glo"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av div.layer-subheading "Pausa uppspelningen vid"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av div.layer-subheading "Pausa uppspelningen vid"
- **Täckt:** button.step "1 år bakåt" (44×44) täcks av div.layer-subheading "Pausa uppspelningen vid"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×44) täcks av div.layer-subheading "Pausa uppspelningen vid"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av div.layer-subheading "Pausa uppspelningen vid"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" (10905 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (90468 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (12090 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (12090 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "TenochtitlanLäs mer ›" (12090 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (43080 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (104110 px²)

### iphone13-liggande · dagens-citat

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (238×52) täcks av blockquote.quote-original "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av blockquote.quote-original "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (238×52) täcks av blockquote.quote-original "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av span "Mästaren sade: ”You, ska jag lära dig va"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av span "Mästaren sade: ”You, ska jag lära dig va"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av span "Mästaren sade: ”You, ska jag lära dig va"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av p.quote-note "Årtalen är Konfucius ungefärliga livstid"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av p.quote-note "Årtalen är Konfucius ungefärliga livstid"
- **Täckt:** button.step "1 år bakåt" (44×44) täcks av p.quote-note "Årtalen är Konfucius ungefärliga livstid"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×44) täcks av p.quote-note "Årtalen är Konfucius ungefärliga livstid"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av p.quote-note "Årtalen är Konfucius ungefärliga livstid"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" (10905 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (90468 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (12090 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (12090 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "TenochtitlanLäs mer ›" (12090 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (43080 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (104110 px²)

### iphone13-liggande · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (67×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (55×44) täcks av div.intro-box "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (110×44) täcks av div.intro-box "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#more-toggle.chip-btn.more-toggle "Meny" (65×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av h2#intro-title.intro-title "Ett år, en plats"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (358×52) täcks av div.intro-card.intro-event "Börja med en händelse på globen.På den h"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (358×52) täcks av div.intro-card.intro-event "Börja med en händelse på globen.På den h"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av p.intro-text "Börja med en händelse på globen."
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av p.intro-text "Börja med en händelse på globen."
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av h3.intro-event-title "Eiffeltornet står klart"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av h3.intro-event-title "Eiffeltornet står klart"
- **Överlapp:** header.masthead "Historia-globen 1889 1800-talet · även 1" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** span.ff-cap "Eiffeltornet står klartLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (5728 px²)
- **Överlapp:** span.ff-cap "Monarkin på Hawaiʻi störtasLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (5728 px²)

### iphone13-liggande · språk

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (718×36) täcks av button.lang-item "Svenska"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av button.lang-item "English"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av button.lang-item "Français bêta"
- **Täckt:** button.step "1 år framåt" (44×44) täcks av span "Deutsch"
- **Täckt:** button.step "10 år framåt" (44×44) täcks av button.lang-item "Deutsch Beta"
- **Täckt:** button.step "100 år framåt" (44×44) täcks av button.lang-item "Deutsch Beta"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (50×44) täcks av button.lang-item "Deutsch Beta"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × ul#lang-menu.lang-menu "Språk" (3163 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (23552 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6354 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × span.ff-cap "TenochtitlanLäs mer ›" (2891 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (11040 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (16744 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### iphone13-liggande · årshopp

- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (238×52) täcks av form#jump-pop.jump-pop "Hoppa till år eller datum"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (238×52) täcks av form#jump-pop.jump-pop "Hoppa till år eller datum"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av form#jump-pop.jump-pop "Hoppa till år eller datum"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av form#jump-pop.jump-pop "Hoppa till år eller datum"
- **Täckt:** button.step "1 år bakåt" (44×44) täcks av form#jump-pop.jump-pop "Hoppa till år eller datum"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×44) täcks av form#jump-pop.jump-pop "Hoppa till år eller datum"
- **Täckt:** button.level-btn.is-door "←Före 3000 f.Kr." (126×44) täcks av span.jump-epoch-name "100 000–10 000 f.Kr."
- **Täckt:** div#track.track "År, 3000 f.Kr.–i dag" (718×44) täcks av button.jump-epoch "500 f.Kr.–1000"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37906 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (12090 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6908 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (22560 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (59058 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "Ibn Battuta ger sig avLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### iphone13-liggande · platt-karta

- **Täckt:** button#flat-in.flat-zbtn "Zooma in" (44×44) täcks av button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att "
- **Täckt:** button#flat-out.flat-zbtn "Zooma ut" (44×44) täcks av button#ff-surprise.link-btn "Visste du? → 491 f.Kr."
- **Täckt:** button#flat-reset.flat-zbtn "Återställ kartan" (44×44) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "Ibn Battuta ger sig avLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "TenochtitlanLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### iphone13-liggande · upptäcktsresor

- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (238×52) täcks av button.rl-toggle "Upptäcktsresor"
- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes femte resa börjar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa börjar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa börjar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa slutar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"
- **Täckt:** button.troute "Zheng Hes sjätte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (15213 px²)
- **Överlapp:** aside#religion-legend.religion-legend "Teckenförklaring: upptäcktsresor" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (6431 px²)
- **Överlapp:** aside#religion-legend.religion-legend "Teckenförklaring: upptäcktsresor" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (5284 px²)
- **Överlapp:** span.ff-cap "Mansa Musa i KairoLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "Ibn Battuta ger sig avLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)
- **Överlapp:** span.ff-cap "TenochtitlanLäs mer ›" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (3808 px²)

### android · start

- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av button#ff-surprise.link-btn "Visste du? → 491 f.Kr."
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.step "1 år bakåt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.step "10 år framåt"

### android · samtidigt

- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av button#ff-surprise.link-btn "Visste du? → 491 f.Kr."
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.step "1 år bakåt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.step "10 år framåt"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#panel.panel.open "Samtidigt i världen" (5638 px²)

### android · samtidigt+händelse

- **Täckt:** button.gcluster "4 händelser nära varandra: 1 händelse om" (28×28) täcks av button#btn-panel.chip-btn.panel-toggle "Samtidigt, 53 pågår, 78 nära"
- **Täckt:** button.gcluster "2 händelser nära varandra: 1 kulturhände" (28×28) täcks av button#detail-handle.sheet-handle "Faktarutan, halvt. Tryck för att visa me"
- **Täckt:** button.gcluster "2 händelser nära varandra: 1 rike eller " (28×28) täcks av button#btn-panel.chip-btn.panel-toggle "Samtidigt, 53 pågår, 78 nära"

### android · sök-och-följ

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av div.layer-note.pad "Det som pågår inom ±200 år från 1325, nä"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av span "Teman (10)"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av button.focus-group-toggle "Teman (10)"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av button.focus-group-toggle "Teman (10)"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av button.focus-group-toggle "Stater och områden (731)"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.focus-group-toggle "Försvunna länder (11)"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.focus-group-toggle "Försvunna länder (11)"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av button.focus-group-toggle "Krig (64)"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av button.focus-group-toggle "Krig (64)"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av button.focus-group-toggle "Försvunna länder (11)"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av div.focus-body "Att följa"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av span "Religioner (22)"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#focus-menu.layer-menu.focus-menu "Sök och följ" (5672 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (82523 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6976 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6976 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × span.ff-cap "TenochtitlanLäs mer ›" (5486 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (40672 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (34908 px²)

### android · lager

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av button.view-chip "Resor och handel"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av button.view-chip "Människans spridning"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av button.view-chip "Framsteg"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av div.view-chips "Visste du?Bara Visste du?-korten och der"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av div#layer-menu.layer-menu "Lager"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.step "1 år bakåt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.step "10 år framåt"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av button#layer-customize.layer-customize "Fler val"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av button#layer-customize.layer-customize "Fler val"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#layer-menu.layer-menu "Lager" (5809 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (69623 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6976 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6976 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × span.ff-cap "TenochtitlanLäs mer ›" (5486 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (27772 px²)

### android · turer

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av p.layer-heading.tour-group-title "Krig"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av span.tour-pick-title "Andra världskriget i Europa och Stilla h"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av span.tour-pick-title "Andra världskriget i Europa och Stilla h"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av span.tour-pick-title "Andra världskriget i Europa och Stilla h"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av summary.tour-pick "Tre platser, 1324–1325"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av span.tour-pick-title "Vikingatiden och världen samtidigt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av span.tour-pick-title "Vikingatiden och världen samtidigt"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av span.tour-pick-title "Första världskriget på fyra kontinenter"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av summary.tour-pick "Första världskriget på fyra kontinenter"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av span.tour-pick-title "Tre platser, 1324–1325"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av summary.tour-pick "Vikingatiden och världen samtidigt"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av summary.tour-pick "Vikingatiden och världen samtidigt"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" (5809 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (82523 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6976 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6976 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × span.ff-cap "TenochtitlanLäs mer ›" (5486 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (40672 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (54378 px²)

### android · hjälp

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av span "Tidslinjen har två reglage, och det som "
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av span "Tidslinjen har två reglage, och det som "
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av span "Tidslinjen har två reglage, och det som "
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av span "Tidslinjen har två reglage, och det som "
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av span "Tidslinjen har två reglage, och det som "
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av span "Tidslinjen har två reglage, och det som "
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av aside#help.help-card "Så använder du globen × Översättningen p"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av li "Två reglage Tidslinjen har två reglage, "
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#help.help-card "Så använder du globen × Översättningen p" (4982 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (82523 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6976 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6976 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "TenochtitlanLäs mer ›" (5486 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (40672 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (50184 px²)

### android · källor

- **Täckt:** button#year-jump.year-jump "1325" (44×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (51×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (106×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#more-toggle.chip-btn.more-toggle "Meny" (61×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av span.src-group-meta "4902 källor · 3100 uppgifter"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av span.src-group-meta "4902 källor · 3100 uppgifter"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av span.src-group-meta "4902 källor · 3100 uppgifter"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av span.lv-txt "1898 källkontrollerade"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av span.src-group-name "Religioner"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av span.src-group-name "Religioner"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av span.src-group-name "Stater och områden"

### android · för-lärare

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av button.link-btn.teacher-lesson-copy "Kopiera lärarlänk till lektionen Andra v"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av span.teacher-lesson-title "Förintelsen: en lektionstur"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.tour-lesson-start.teacher-lesson-start "Starta som lektion: Förintelsen: en lekt"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av li.teacher-lesson "Andra världskriget i Europa och Stilla h"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av li.teacher-lesson "Andra världskriget i Europa och Stilla h"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av li.teacher-lesson "Andra världskriget i Europa och Stilla h"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e"
- **Täckt:** button.step "10 år bakåt" (44×44) täcks av span.teacher-lesson-meta "Lektion · årskurs 7–9 · 45 min"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" (4982 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (82523 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6976 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6976 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "TenochtitlanLäs mer ›" (5486 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (40672 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (50184 px²)

### android · inställningar

- **Täckt:** input (16×16) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av label.layer-row "Visste du?-kortet även när du följer en "
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av span "Visste du?-kortet även när du följer en "
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av span "Visste du?-kortet även när du följer en "
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av span "Visste du?-kortet även när du följer en "
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av label.layer-row "Fortsätt själv efter Visste du?-kortet n"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av label.layer-row "När ett krig bryter ut"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av label.layer-row "När ett krig bryter ut"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av span.layer-note "nedräkning efter textens längd; av = stå"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av span.layer-note "nedräkning efter textens längd; av = stå"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av label.layer-row "När ett krig bryter ut"
- **Täckt:** button.step "100 år bakåt" (44×44) täcks av aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" (4982 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (82523 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6976 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6976 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "TenochtitlanLäs mer ›" (5486 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (40672 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (50184 px²)

### android · dagens-citat

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av p.quote-note "Årtalen är Konfucius ungefärliga livstid"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av a "Wikisource (kinesiska): 論語/爲政第二 (Analekt"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av p.quote-source "Källa: Wikisource (kinesiska): 論語/爲政第二 ("
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av p.quote-source "Källa: Wikisource (kinesiska): 論語/爲政第二 ("
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.step "1 år bakåt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.step "10 år framåt"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av button.focus-action.quote-go "Gå till cirka 515 f.Kr. och öppna händel"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av button.focus-action.quote-go "Gå till cirka 515 f.Kr. och öppna händel"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" (4982 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (69259 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6976 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6976 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "TenochtitlanLäs mer ›" (5486 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (27409 px²)

### android · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (44×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (51×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (106×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#more-toggle.chip-btn.more-toggle "Meny" (61×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av div.intro-card.intro-event "Börja med en händelse på globen.På den h"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (163×52) täcks av h3.intro-event-title "Eiffeltornet står klart"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (163×52) täcks av div.intro-event "På den här platsenEiffeltornet står klar"
- **Täckt:** button.ff-chip "Eiffeltornet står klart" (165×44) täcks av div.intro-box "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-chip "Monarkin på Hawaiʻi störtas" (202×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av button#intro-skip.link-btn "Hoppa över"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av button#intro-next.focus-action "Nästa"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"

### android · språk

- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av button#ff-surprise.link-btn "Visste du? → 491 f.Kr."
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.step "1 år bakåt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.step "10 år framåt"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × ul#lang-menu.lang-menu "Språk" (2869 px²)

### android · årshopp

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (328×36) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (108×52) täcks av button.jump-epoch "1000–1500"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (108×52) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (108×52) täcks av button.jump-epoch "1500–1800"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av button#ff-surprise.link-btn "Visste du? → 491 f.Kr."
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.step "1 år bakåt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.step "10 år framåt"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (62248 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6976 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (6976 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "TenochtitlanLäs mer ›" (5486 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (20398 px²)

### android · platt-karta

- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av button#ff-surprise.link-btn "Visste du? → 491 f.Kr."
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.step "1 år bakåt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.step "10 år framåt"

### android · upptäcktsresor

- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×44) täcks av button#ff-surprise.link-btn "Visste du? → 491 f.Kr."
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×44) täcks av button.step "1 år bakåt"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×44) täcks av button.step "10 år framåt"
- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa börjar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa börjar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa börjar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"

### dator125 · start

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)

### dator125 · samtidigt

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)

### dator125 · sök-och-följ

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Täckt:** button.step "100 år framåt" (44×32) täcks av button.focus-group-toggle "Krig (64)"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×32) täcks av button.focus-group-toggle "Krig (64)"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av button.focus-group-toggle "Stater och områden (731)"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (55476 px²)

### dator125 · lager

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)

### dator125 · turer

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×32) täcks av summary.tour-pick "Första världskriget på fyra kontinenter"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av summary.tour-pick "Tre platser, 1324–1325"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (53856 px²)

### dator125 · mer

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** div#extra-menu.extra-menu "Mer" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (5789 px²)

### dator125 · hjälp

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×32) täcks av li "Två reglage Tidslinjen har två reglage, "
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av span "Tidslinjen har två reglage, och det som "
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (46920 px²)

### dator125 · källor

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×32) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×34) täcks av button#sources-close.chip-btn "Stäng"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×31) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)

### dator125 · för-lärare

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Täckt:** button.step "100 år framåt" (44×32) täcks av aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×32) täcks av span.teacher-lesson-title "Förintelsen: en lektionstur"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av button.tour-lesson-start.teacher-lesson-start "Starta som lektion: Förintelsen: en lekt"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (52440 px²)

### dator125 · inställningar

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Täckt:** button.step "100 år framåt" (44×32) täcks av aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×32) täcks av label.layer-row "Stora händelser när man följer ett krig"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av label.layer-row "Nyckelår när man följer ett rike varför "
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (52440 px²)

### dator125 · dagens-citat

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Täckt:** button.step "100 år framåt" (44×32) täcks av aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×32) täcks av aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (10944 px²)

### dator125 · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (124×73) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×32) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×31) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (189×132) täcks av p#intro-progress.intro-progress "Steg 1 av 3"
- **Överlapp:** header.masthead "Historia-globen 1889 1800-talet · även 1" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1889 1800-talet · även 1" × span.ff-cap "Eiffeltornet står klartLäs mer ›" (10336 px²)
- **Överlapp:** header.masthead "Historia-globen 1889 1800-talet · även 1" × span.ff-cap "Monarkin på Hawaiʻi störtasLäs mer ›" (6561 px²)

### dator125 · språk

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av span "Français"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × ul#lang-menu.lang-menu "Språk" (22943 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (31648 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10277 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × span.ff-cap "TenochtitlanLäs mer ›" (3299 px²)

### dator125 · årshopp

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)

### dator125 · platt-karta

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)

### dator125 · upptäcktsresor

- **Täckt:** button#year-jump.year-jump "1325" (123×73) täcks av img
- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes femte resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes sjätte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa börjar"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (37219 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6854 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8734 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (3080 px²)
- **Överlapp:** aside#religion-legend.religion-legend "Teckenförklaring: upptäcktsresor" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (5256 px²)

## Detaljtabell: ipad-liggande, ipadpro11, zoom200

| Enhet | Läge | Täckta knappar | Små träffytor | Text <12 px | Utanför skärm | Överlapp | Fri glob % | Horis. scroll | Konsolfel | Tidslinjens markeringar |
|---|---|---|---|---|---|---|---|---|---|---|
| ipad-liggande | start | 4 | 3 | 0 | 0 | 4 | 52 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | visste-du-läs-mer | 0 | 2 | 1 | 0 | 0 | 52 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | samtidigt | 4 | 5 | 0 | 0 | 4 | 39 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | samtidigt+händelse | 0 | 14 | 1 | 0 | 0 | 49 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | sök-och-följ | 6 | 17 | 4 | 0 | 5 | 25 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | lager | 4 | 3 | 9 | 0 | 4 | 29 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | turer | 6 | 3 | 2 | 0 | 5 | 25 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | mer | 4 | 3 | 1 | 0 | 4 | 38 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | hjälp | 5 | 3 | 0 | 0 | 5 | 28 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | källor | 34 | 3 | 2 | 0 | 4 | 0 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | för-lärare | 6 | 8 | 2 | 0 | 5 | 25 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | inställningar | 6 | 12 | 2 | 0 | 5 | 25 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | dagens-citat | 4 | 4 | 0 | 0 | 4 | 32 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | introduktion | 32 | 5 | 0 | 0 | 3 | 0 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | språk | 5 | 8 | 1 | 0 | 9 | 51 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | årshopp | 4 | 3 | 0 | 0 | 4 | 52 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | platt-karta | 4 | 3 | 0 | 0 | 4 | 45 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | upptäcktsresor | 30 | 42 | 1 | 0 | 2 | 54 | nej | 0 | 74 st, minst 13×13 |
| ipad-liggande | förhistoria | 0 | 3 | 1 | 0 | 0 | 73 | nej | 0 | 2 st, minst 13×13 |
| ipadpro11 | start | 0 | 3 | 0 | 0 | 0 | 54 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | visste-du-läs-mer | 0 | 2 | 1 | 0 | 0 | 56 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | samtidigt | 0 | 5 | 0 | 0 | 0 | 44 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | samtidigt+händelse | 3 | 16 | 1 | 0 | 1 | 54 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | sök-och-följ | 0 | 17 | 4 | 0 | 0 | 25 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | lager | 0 | 3 | 9 | 0 | 1 | 35 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | turer | 0 | 3 | 2 | 0 | 0 | 22 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | mer | 0 | 3 | 1 | 0 | 0 | 43 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | hjälp | 0 | 5 | 0 | 0 | 0 | 25 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | källor | 34 | 8 | 2 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | för-lärare | 4 | 11 | 2 | 0 | 1 | 20 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | inställningar | 0 | 12 | 2 | 0 | 0 | 27 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | dagens-citat | 0 | 4 | 0 | 0 | 0 | 38 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | introduktion | 32 | 5 | 0 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | språk | 1 | 8 | 1 | 0 | 0 | 51 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | årshopp | 4 | 6 | 3 | 0 | 4 | 47 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | platt-karta | 0 | 3 | 0 | 0 | 0 | 50 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | upptäcktsresor | 30 | 42 | 4 | 0 | 0 | 53 | nej | 0 | 74 st, minst 13×13 |
| ipadpro11 | förhistoria | 0 | 3 | 1 | 0 | 0 | 75 | nej | 0 | 2 st, minst 13×13 |
| zoom200 | start | 3 | 0 | 0 | 0 | 0 | 20 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | visste-du-läs-mer | 0 | 0 | 0 | 0 | 0 | 24 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | samtidigt | 18 | 0 | 0 | 0 | 7 | 12 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | samtidigt+händelse | 3 | 0 | 0 | 0 | 2 | 20 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | sök-och-följ | 18 | 0 | 0 | 0 | 6 | 15 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | lager | 18 | 0 | 0 | 0 | 7 | 14 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | turer | 16 | 0 | 0 | 0 | 6 | 15 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | mer | ej nådd | | | | | | | |
| zoom200 | hjälp | 21 | 0 | 0 | 0 | 7 | 12 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | källor | 26 | 0 | 0 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | för-lärare | 21 | 0 | 0 | 0 | 7 | 12 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | inställningar | 21 | 4 | 0 | 0 | 7 | 12 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | dagens-citat | 21 | 1 | 0 | 0 | 7 | 12 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | introduktion | 24 | 0 | 0 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | språk | 6 | 0 | 1 | 0 | 5 | 18 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | årshopp | 14 | 0 | 2 | 0 | 5 | 18 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | platt-karta | 7 | 0 | 0 | 0 | 0 | 12 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | upptäcktsresor | 33 | 38 | 0 | 0 | 1 | 20 | nej | 0 | 74 st, minst 13×13 |
| zoom200 | förhistoria | 0 | 0 | 0 | 0 | 0 | 50 | nej | 0 | 2 st, minst 13×13 |

## Detaljer (täckta knappar, utanför skärm och överlapp)

### ipad-liggande · start

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)

### ipad-liggande · samtidigt

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)

### ipad-liggande · sök-och-följ

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×44) täcks av button.focus-group-toggle "Religioner (22)"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av button.focus-group-toggle "Resor (19)"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (45665 px²)

### ipad-liggande · lager

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)

### ipad-liggande · turer

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×44) täcks av p.layer-heading.tour-group-title "Hur föll det?"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av summary.tour-pick "Hur föll Västromerska riket?"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (58344 px²)

### ipad-liggande · mer

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)

### ipad-liggande · hjälp

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av summary "Markörer, klungor och religioner"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (51000 px²)

### ipad-liggande · källor

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×44) täcks av h2#sources-title "Om källorna"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×44) täcks av button#sources-close.chip-btn "Stäng"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×44) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×44) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av p.src-total "4535 uppgifter har kontrollerad källa, o"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)

### ipad-liggande · för-lärare

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×44) täcks av button.link-btn.teacher-lesson-copy "Kopiera lärarlänk till lektionen Första "
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av button.tour-lesson-start.teacher-lesson-start "Starta som lektion: Hur föll Västromersk"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (57000 px²)

### ipad-liggande · inställningar

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×44) täcks av span.layer-note "platser med datum i resans data"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av span "Händelser när man följer en plats eller "
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (47945 px²)

### ipad-liggande · dagens-citat

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)

### ipad-liggande · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (130×77) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Överlapp:** header.masthead "Historia-globen 1889 1800-talet · även 1" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1889 1800-talet · även 1" × span.ff-cap "Eiffeltornet står klartLäs mer ›" (5215 px²)
- **Överlapp:** header.masthead "Historia-globen 1889 1800-talet · även 1" × span.ff-cap "Monarkin på Hawaiʻi störtasLäs mer ›" (3310 px²)

### ipad-liggande · språk

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av button.lang-item "Français bêta"
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × ul#lang-menu.lang-menu "Språk" (23661 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (33488 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (2045 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10277 px²)

### ipad-liggande · årshopp

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av canvas#globe-canvas.globe-canvas "Snurrbar jordglob. Dra för att snurra, s"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)

### ipad-liggande · platt-karta

- **Täckt:** button#year-jump.year-jump "1325" (129×77) täcks av img
- **Täckt:** button#ff-sources.link-btn "Källor" (44×44) täcks av div#flat-view.flat-view "+ − Affisch ?"
- **Täckt:** button#ff-next.link-btn "Nästa" (44×44) täcks av div#flat-view.flat-view "+ − Affisch ?"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (77×44) täcks av div#flat-view.flat-view "+ − Affisch ?"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (28794 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3458 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (5338 px²)
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × span.ff-cap "TenochtitlanLäs mer ›" (1554 px²)

### ipad-liggande · upptäcktsresor

- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av aside#religion-legend.religion-legend "Teckenförklaring: upptäcktsresor"
- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa börjar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa börjar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes femte resa börjar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes sjätte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (7492 px²)
- **Överlapp:** aside#religion-legend.religion-legend "Teckenförklaring: upptäcktsresor" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (5256 px²)

### ipadpro11 · samtidigt+händelse

- **Täckt:** button.gcluster "3 händelser nära varandra: 1 religiös hä" (28×28) täcks av img
- **Täckt:** button.gcluster "2 händelser nära varandra: 1 vetenskapli" (28×28) täcks av h3 "Det första templet på Templo Mayor byggs"
- **Täckt:** button.glabel.glabel-near "Vulkanen Quilotoa vaknar, cirka 1280: ha" (268×24) täcks av span.meta-place "Tenochtitlan (i dag Mexico City, Mexiko)"
- **Överlapp:** button.glabel.glabel-near "Vulkanen Quilotoa vaknar, cirka 1280: ha" × section#detail.detail.detail-card "Om händelsen" (5500 px²)

### ipadpro11 · lager

- **Överlapp:** div#layer-menu.layer-menu "Lager" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (3218 px²)

### ipadpro11 · källor

- **Täckt:** button#year-jump.year-jump "1325" (102×59) täcks av h3 "Källregister"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×44) täcks av button#sources-close.chip-btn "Stäng"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×44) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×44) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×44) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×44) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×44) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av span.lv-txt "1442 historiska bilder, 38 illustratione"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av span.lv-txt "1442 historiska bilder, 38 illustratione"

### ipadpro11 · för-lärare

- **Täckt:** button.step "10 år framåt" (44×44) täcks av span.teacher-lesson-title "Hur föll Aztekriket?"
- **Täckt:** button.step "100 år framåt" (44×44) täcks av span.teacher-lesson-title "Hur föll Aztekriket?"
- **Täckt:** button#btn-speed.step.speed "Uppspelningshastighet: 25 år/s. Tryck fö" (64×44) täcks av span.teacher-lesson-title "Hur föll Aztekriket?"
- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av button.tour-lesson-start.teacher-lesson-start "Starta som lektion: Hur föll Aztekriket?"
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (57000 px²)

### ipadpro11 · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (103×59) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (189×132) täcks av p.intro-text "Börja med en händelse på globen."

### ipadpro11 · språk

- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×44) täcks av button.lang-item "Svenska"

### ipadpro11 · årshopp

- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av button.jump-epoch "3000–500 f.Kr."
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av button.jump-epoch "500 f.Kr.–1000"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (125×132) täcks av button.jump-epoch "500 f.Kr.–1000"
- **Täckt:** button#ff-min.ff-min "Fäll ihop Visste du?-kortet" (26×26) täcks av button.jump-epoch "sedan 1950"
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (89817 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (8397 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10277 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "TenochtitlanLäs mer ›" (8130 px²)

### ipadpro11 · upptäcktsresor

- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes femte resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa börjar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa börjar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa börjar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa slutar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa börjar"
- **Täckt:** button.troute "Zheng Hes sjätte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa börjar"
- **Täckt:** button.troute "Zheng Hes sjätte resa slutar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"

### zoom200 · start

- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av button#btn-play.play "Spela upp tiden"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av button.step "100 år framåt"

### zoom200 · samtidigt

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av div.panel-head "× Samtidigt i världen Händelselagret är "
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (201×52) täcks av button#panel-filter-toggle.panel-filter-toggle "Kategorier: alla 14▾"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av button#panel-filter-toggle.panel-filter-toggle "Kategorier: alla 14▾"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av button#panel-filter-toggle.panel-filter-toggle "Kategorier: alla 14▾"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av button.link-btn.panel-enable-events "Slå på händelselagret"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av div#event-list.event-list "Slå på Händelser för att se vad som händ"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av div#event-list.event-list "Slå på Händelser för att se vad som händ"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av div#event-list.event-list "Slå på Händelser för att se vad som händ"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av div#event-list.event-list "Slå på Händelser för att se vad som händ"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av div#event-list.event-list "Slå på Händelser för att se vad som händ"
- **Täckt:** button.step "100 år bakåt" (44×34) täcks av div#event-list.event-list "Slå på Händelser för att se vad som händ"
- **Täckt:** button.step "10 år bakåt" (44×34) täcks av div#event-list.event-list "Slå på Händelser för att se vad som händ"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#panel.panel.open "Samtidigt i världen" (14098 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (111872 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (10227 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10227 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × span.ff-cap "TenochtitlanLäs mer ›" (10227 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (24320 px²)
- **Överlapp:** aside#panel.panel.open "Samtidigt i världen" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (27892 px²)

### zoom200 · samtidigt+händelse

- **Täckt:** button.gcluster "3 händelser nära varandra: 1 religiös hä" (28×28) täcks av h3 "Det första templet på Templo Mayor byggs"
- **Täckt:** button.gcluster "2 händelser nära varandra: 1 kulturhände" (28×28) täcks av span.meta-place "Tenochtitlan (i dag Mexico City, Mexiko)"
- **Täckt:** button.glabel.glabel-near "Vulkanen Quilotoa vaknar, cirka 1280: ha" (268×24) täcks av button#detail-handle.sheet-handle "Faktarutan, halvt. Tryck för att visa me"
- **Överlapp:** button.glabel.glabel-near "Vulkanen Quilotoa vaknar, cirka 1280: ha" × section#detail.detail.detail-card "Om händelsen" (5344 px²)
- **Överlapp:** button.glabel.glabel-near "Vulkanen Quilotoa vaknar, cirka 1280: ha" × button#detail-handle.sheet-handle "Faktarutan, halvt. Tryck för att visa me" (4808 px²)

### zoom200 · sök-och-följ

- **Täckt:** button.focus-group-toggle "Länder och landskap (104)" (388×44) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av input.focus-search "Sök händelser, krig, stater och områden,"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av div.focus-tabs.has-more-right "Visa"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av div.focus-tabs.has-more-right "Visa"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av button.chip-btn "Gruppera efter: Tidsålder"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av div.focus-sort "Ordna efter"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av div.focus-sort "Ordna efter"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av div.focus-sort "Ordna efter"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av div.focus-sort "Ordna efter"
- **Täckt:** button.step "1 år bakåt" (44×34) täcks av div.focus-head "× Sök och följ AllaLänder och landskapHä"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×34) täcks av div.focus-head "× Sök och följ AllaLänder och landskapHä"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#focus-menu.layer-menu.focus-menu "Sök och följ" (9321 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (73968 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10091 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × span.ff-cap "TenochtitlanLäs mer ›" (10227 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (16080 px²)
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (47838 px²)

### zoom200 · lager

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av button.view-chip "Visste du?"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av button.view-chip "Visste du?"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av button.view-chip "Översikt"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av button.view-chip "Makt och gränser"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av button.view-chip "Resor och handel"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av button.view-chip "Resor och handel"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av button.view-chip "Resor och handel"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av button.view-chip "Resor och handel"
- **Täckt:** button.step "10 år bakåt" (44×34) täcks av button.view-chip "Makt och gränser"
- **Täckt:** button.step "1 år bakåt" (44×34) täcks av button.view-chip "Makt och gränser"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×34) täcks av button.view-chip "Makt och gränser"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#layer-menu.layer-menu "Lager" (10991 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (87216 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (3420 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10227 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × span.ff-cap "TenochtitlanLäs mer ›" (10227 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (18960 px²)
- **Överlapp:** div#layer-menu.layer-menu "Lager" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (59250 px²)

### zoom200 · turer

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av p.layer-heading.tour-group-title "Källkritik"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av span.tour-pick-title "Hur vet vi det här? Sex saker många tror"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av span.tour-pick-title "Hur vet vi det här? Sex saker många tror"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av span.tour-pick-title "Vad vet vi egentligen? Sex kända histori"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av span.tour-pick-title "Vad vet vi egentligen? Sex kända histori"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av summary.tour-pick "Historiebruk: när historien används i nu"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av summary.tour-pick "Historiebruk: när historien används i nu"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av summary.tour-pick "Historiebruk: när historien används i nu"
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×34) täcks av summary.tour-pick "Vad vet vi egentligen? Sex kända histori"
- **Täckt:** button.step "1 år framåt" (44×34) täcks av summary.tour-pick "Vad vet vi egentligen? Sex kända histori"
- **Täckt:** button.step "10 år framåt" (44×34) täcks av summary.tour-pick "Vad vet vi egentligen? Sex kända histori"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" (8672 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (68816 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8669 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × span.ff-cap "TenochtitlanLäs mer ›" (10227 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (14960 px²)
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (46750 px²)

### zoom200 · hjälp

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av b "Dra globen"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (201×52) täcks av li "Byt år Tryck på årtalet eller dra i tids"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av li "Byt år Tryck på årtalet eller dra i tids"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av li "Byt år Tryck på årtalet eller dra i tids"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av li "Läs om en plats Zooma in: en prickad kon"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av li "Läs om en plats Zooma in: en prickad kon"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av li "Läs om en plats Zooma in: en prickad kon"
- **Täckt:** button.step "100 år bakåt" (44×34) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Täckt:** button.step "10 år bakåt" (44×34) täcks av span "Zooma in: en prickad kontur runt en plat"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#help.help-card "Så använder du globen × Översättningen p" (12882 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (111872 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (10227 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10227 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × span.ff-cap "TenochtitlanLäs mer ›" (10227 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (24320 px²)
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (72352 px²)

### zoom200 · källor

- **Täckt:** button#year-jump.year-jump "1325" (47×44) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (55×38) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (110×38) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#more-toggle.chip-btn.more-toggle "Meny" (65×38) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av div#sources-body.sheet-body "Läget just nu 4562 uppgifter har kontrol"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (201×52) täcks av div#sources-body.sheet-body "Läget just nu 4562 uppgifter har kontrol"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av div#sources-body.sheet-body "Läget just nu 4562 uppgifter har kontrol"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av div#sources-body.sheet-body "Läget just nu 4562 uppgifter har kontrol"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av div#sources-body.sheet-body "Läget just nu 4562 uppgifter har kontrol"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av div#sources-body.sheet-body "Läget just nu 4562 uppgifter har kontrol"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av div#sources-body.sheet-body "Läget just nu 4562 uppgifter har kontrol"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av p.src-intro "Källorna är grupperade efter vad de anvä"

### zoom200 · för-lärare

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (201×52) täcks av h3#teacher-lessons-h.teacher-h "Lektioner"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av h3#teacher-lessons-h.teacher-h "Lektioner"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av h3#teacher-lessons-h.teacher-h "Lektioner"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av button.link-btn.teacher-lesson-copy "Kopiera lärarlänk till lektionen Histori"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button.step "100 år bakåt" (44×34) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Täckt:** button.step "10 år bakåt" (44×34) täcks av li.teacher-lesson "Historiebruk: när historien används i nu"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" (12882 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (111872 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (10227 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10227 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × span.ff-cap "TenochtitlanLäs mer ›" (10227 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (24320 px²)
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (72352 px²)

### zoom200 · inställningar

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (201×52) täcks av span "Lugn rörelse"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av label.layer-row "Lugn rörelse ingen automatisk snurr, glo"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av label.layer-row "Lugn rörelse ingen automatisk snurr, glo"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av label.layer-row "Visste du?-kortet fun facts och annat so"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av label.layer-row "Visste du?-kortet fun facts och annat so"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av label.layer-row "Visste du?-kortet fun facts och annat so"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av label.layer-row "Visste du?-kortet fun facts och annat so"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av label.layer-row "Visste du?-kortet fun facts och annat so"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av label.layer-row "Visste du?-kortet fun facts och annat so"
- **Täckt:** button.step "100 år bakåt" (44×34) täcks av span "Visste du?-kortet även när du följer en "
- **Täckt:** button.step "10 år bakåt" (44×34) täcks av span "Visste du?-kortet även när du följer en "
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" (12882 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (111872 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (10227 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10227 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × span.ff-cap "TenochtitlanLäs mer ›" (10227 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (24320 px²)
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (72352 px²)

### zoom200 · dagens-citat

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av blockquote.quote-original "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (201×52) täcks av span.quote-label "Översättning (Historia-globens egen):"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av span "Mästaren sade: ”You, ska jag lära dig va"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (201×52) täcks av span "Mästaren sade: ”You, ska jag lära dig va"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av p.quote-source "Källa: Wikisource (kinesiska): 論語/爲政第二 ("
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av p.quote-source "Källa: Wikisource (kinesiska): 論語/爲政第二 ("
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av p.quote-source "Källa: Wikisource (kinesiska): 論語/爲政第二 ("
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av div#quote-body.quote-body "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」Översättnin"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av div#quote-body.quote-body "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」Översättnin"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av div#quote-body.quote-body "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」Översättnin"
- **Täckt:** button.step "100 år bakåt" (44×34) täcks av div#quote-body.quote-body "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」Översättnin"
- **Täckt:** button.step "10 år bakåt" (44×34) täcks av div#quote-body.quote-body "子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是知也。」Översättnin"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" (12882 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (111872 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (10227 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10227 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × span.ff-cap "TenochtitlanLäs mer ›" (10227 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (24320 px²)
- **Överlapp:** aside#quote.help-card.quote-card "Dagens citat × 子曰：「由，誨女知之乎！知之爲知之，不知爲不知，是" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (69787 px²)

### zoom200 · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (48×44) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (55×38) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (110×38) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#more-toggle.chip-btn.more-toggle "Meny" (65×38) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av h2#intro-title.intro-title "Ett år, en plats"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (303×52) täcks av p.intro-text "Börja med en händelse på globen."
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (303×52) täcks av p.intro-text "Börja med en händelse på globen."
- **Täckt:** button.ff-chip "Eiffeltornet står klart" (165×34) täcks av div.intro-card.intro-event "Börja med en händelse på globen.På den h"
- **Täckt:** button.ff-chip "Monarkin på Hawaiʻi störtas" (202×34) täcks av div.intro-event "På den här platsenEiffeltornet står klar"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av p.intro-event-meta "1889 · Paris, Frankrike"
- **Täckt:** button#ff-next.link-btn "Nästa" (34×24) täcks av p.intro-event-meta "1889 · Paris, Frankrike"
- **Täckt:** button#ff-surprise.link-btn "Visste du? → 491 f.Kr." (122×24) täcks av div.intro-box "Steg 1 av 3 × Ett år, en plats Börja med"

### zoom200 · språk

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av button.lang-item "English"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av button.lang-item "Français bêta"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av ul#lang-menu.lang-menu "Språk"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av ul#lang-menu.lang-menu "Språk"
- **Täckt:** button#ff-sources.link-btn "Källor" (34×24) täcks av span.lang-beta "beta"
- **Överlapp:** header.masthead "Historia-globen 1325 1300-talet · även 5" × ul#lang-menu.lang-menu "Språk" (4267 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (33856 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8216 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × span.ff-cap "TenochtitlanLäs mer ›" (1029 px²)
- **Överlapp:** ul#lang-menu.lang-menu "Språk" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (7360 px²)

### zoom200 · årshopp

- **Täckt:** button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att " (608×36) täcks av label.jump-label "År eller datum"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (201×52) täcks av input#jump-input.jump-input
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (201×52) täcks av input#jump-input.jump-input
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av span.jump-epoch-name "100 000–10 000 f.Kr."
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av span.jump-epoch-name "10 000–3000 f.Kr."
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av button.step "100 år framåt"
- **Täckt:** button.step "100 år bakåt" (44×34) täcks av button.jump-epoch "100 000–10 000 f.Kr."
- **Täckt:** button.step "10 år bakåt" (44×34) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Täckt:** button.step "1 år bakåt" (44×34) täcks av button.jump-epoch "10 000–3000 f.Kr."
- **Täckt:** button#btn-play.play "Spela upp tiden" (46×34) täcks av button.jump-epoch "10 000–3000 f.Kr."
- **Täckt:** button.step "1 år framåt" (44×34) täcks av button.jump-epoch "10 000–3000 f.Kr."
- **Täckt:** button.step "10 år framåt" (44×34) täcks av form#jump-pop.jump-pop "Hoppa till år eller datum"
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (69184 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (10227 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8771 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × div.ff-foot "Fun facten: källkontrollerad Källor Näst" (15040 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (49022 px²)

### zoom200 · platt-karta

- **Täckt:** button#flat-in.flat-zbtn "Zooma in" (44×44) täcks av button#ff-handle.ff-handle "Visste du?-kortet, halvt. Tryck för att "
- **Täckt:** button#flat-out.flat-zbtn "Zooma ut" (44×44) täcks av span.ff-name "Tenochtitlan"
- **Täckt:** button#flat-reset.flat-zbtn "Återställ kartan" (44×44) täcks av span#ff-pager.ff-pager "1 av 4"
- **Täckt:** button#flat-poster.flat-zbtn.flat-poster "Affisch" (44×44) täcks av button#ff-surprise.link-btn "Visste du? → 491 f.Kr."
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av button#btn-play.play "Spela upp tiden"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av button.step "100 år framåt"

### zoom200 · upptäcktsresor

- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×34) täcks av footer.timebar "Spela klart ▶ Föregående stopp Nästa sto"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×34) täcks av button#btn-play.play "Spela upp tiden"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×34) täcks av button.step "100 år framåt"
- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Överlapp:** aside#religion-legend.religion-legend "Teckenförklaring: upptäcktsresor" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (6012 px²)

## Detaljtabell: dator1280, dator1366, projektor

| Enhet | Läge | Täckta knappar | Små träffytor | Text <12 px | Utanför skärm | Överlapp | Fri glob % | Horis. scroll | Konsolfel | Tidslinjens markeringar |
|---|---|---|---|---|---|---|---|---|---|---|
| dator1280 | start | 0 | 0 | 3 | 0 | 0 | 56 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | visste-du-läs-mer | 0 | 0 | 4 | 0 | 0 | 55 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | samtidigt | 0 | 0 | 3 | 0 | 0 | 45 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | samtidigt+händelse | 0 | 0 | 4 | 0 | 0 | 53 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | sök-och-följ | 0 | 0 | 9 | 0 | 1 | 34 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | lager | 0 | 0 | 12 | 0 | 0 | 39 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | turer | 1 | 0 | 5 | 0 | 1 | 37 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | mer | 0 | 0 | 4 | 0 | 0 | 48 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | hjälp | 1 | 0 | 3 | 0 | 1 | 37 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | källor | 34 | 0 | 8 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | för-lärare | 1 | 0 | 5 | 0 | 1 | 37 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | inställningar | 1 | 9 | 5 | 0 | 1 | 37 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | dagens-citat | 0 | 0 | 3 | 0 | 0 | 40 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | introduktion | 32 | 0 | 5 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | språk | 1 | 0 | 4 | 0 | 0 | 53 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | årshopp | 8 | 0 | 6 | 0 | 4 | 56 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | platt-karta | 0 | 0 | 3 | 0 | 0 | 46 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | upptäcktsresor | 29 | 38 | 4 | 0 | 0 | 59 | nej | 0 | 74 st, minst 13×13 |
| dator1280 | förhistoria | 0 | 0 | 4 | 0 | 0 | 73 | nej | 0 | 2 st, minst 13×13 |
| dator1366 | start | 0 | 0 | 3 | 0 | 0 | 59 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | visste-du-läs-mer | 0 | 0 | 4 | 0 | 0 | 58 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | samtidigt | 0 | 0 | 3 | 0 | 0 | 49 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | samtidigt+händelse | 0 | 0 | 4 | 0 | 0 | 57 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | sök-och-följ | 1 | 0 | 9 | 0 | 1 | 39 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | lager | 0 | 0 | 12 | 0 | 0 | 41 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | turer | 1 | 0 | 5 | 0 | 1 | 39 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | mer | 0 | 0 | 4 | 0 | 0 | 50 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | hjälp | 1 | 0 | 3 | 0 | 1 | 42 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | källor | 34 | 0 | 8 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | för-lärare | 1 | 0 | 5 | 0 | 1 | 39 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | inställningar | 1 | 9 | 5 | 0 | 1 | 39 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | dagens-citat | 0 | 0 | 3 | 0 | 0 | 44 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | introduktion | 32 | 0 | 5 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | språk | 0 | 0 | 4 | 0 | 0 | 54 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | årshopp | 9 | 0 | 6 | 0 | 4 | 59 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | platt-karta | 0 | 0 | 3 | 0 | 0 | 47 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | upptäcktsresor | 27 | 38 | 4 | 0 | 0 | 61 | nej | 0 | 74 st, minst 13×13 |
| dator1366 | förhistoria | 0 | 0 | 4 | 0 | 0 | 75 | nej | 0 | 2 st, minst 13×13 |
| projektor | start | 0 | 0 | 3 | 0 | 0 | 75 | nej | 0 | 74 st, minst 13×13 |
| projektor | visste-du-läs-mer | 0 | 0 | 4 | 0 | 0 | 76 | nej | 0 | 74 st, minst 13×13 |
| projektor | samtidigt | 0 | 0 | 3 | 0 | 0 | 71 | nej | 0 | 74 st, minst 13×13 |
| projektor | samtidigt+händelse | 0 | 0 | 4 | 0 | 0 | 74 | nej | 0 | 74 st, minst 13×13 |
| projektor | sök-och-följ | 0 | 0 | 9 | 0 | 0 | 65 | nej | 0 | 74 st, minst 13×13 |
| projektor | lager | 0 | 0 | 12 | 0 | 0 | 67 | nej | 0 | 74 st, minst 13×13 |
| projektor | turer | 0 | 0 | 5 | 0 | 0 | 60 | nej | 0 | 74 st, minst 13×13 |
| projektor | mer | 0 | 0 | 4 | 0 | 0 | 71 | nej | 0 | 74 st, minst 13×13 |
| projektor | hjälp | 0 | 0 | 3 | 0 | 0 | 63 | nej | 0 | 74 st, minst 13×13 |
| projektor | källor | 34 | 1 | 8 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| projektor | för-lärare | 1 | 0 | 5 | 0 | 1 | 59 | nej | 0 | 74 st, minst 13×13 |
| projektor | inställningar | 0 | 9 | 5 | 0 | 0 | 64 | nej | 0 | 74 st, minst 13×13 |
| projektor | dagens-citat | 0 | 0 | 3 | 0 | 0 | 68 | nej | 0 | 74 st, minst 13×13 |
| projektor | introduktion | 32 | 0 | 5 | 0 | 0 | 0 | nej | 0 | 74 st, minst 13×13 |
| projektor | språk | 0 | 0 | 4 | 0 | 0 | 74 | nej | 0 | 74 st, minst 13×13 |
| projektor | årshopp | 3 | 0 | 6 | 0 | 4 | 69 | nej | 0 | 74 st, minst 13×13 |
| projektor | platt-karta | 0 | 0 | 3 | 0 | 0 | 69 | nej | 0 | 74 st, minst 13×13 |
| projektor | upptäcktsresor | 27 | 38 | 7 | 0 | 0 | 74 | nej | 0 | 74 st, minst 13×13 |
| projektor | förhistoria | 0 | 0 | 4 | 0 | 0 | 84 | nej | 0 | 2 st, minst 13×13 |

## Detaljer (täckta knappar, utanför skärm och överlapp)

### dator1280 · sök-och-följ

- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (6790 px²)

### dator1280 · turer

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av summary.tour-pick "Kolonierna: erövring, motstånd och själv"
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (43384 px²)

### dator1280 · hjälp

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av summary "Vad betyder land, stat och rike?"
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (37400 px²)

### dator1280 · källor

- **Täckt:** button#year-jump.year-jump "1325" (130×77) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×32) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×31) täcks av button#sources-close.chip-btn "Stäng"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×31) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×31) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×34) täcks av div#sources-body.sheet-body "Läget just nu 4535 uppgifter har kontrol"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×31) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4535 upp"

### dator1280 · för-lärare

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av li.teacher-lesson "Första världskriget på fyra kontinenterL"
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (41800 px²)

### dator1280 · inställningar

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av label.layer-row "Händelser när man följer en plats eller "
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (16857 px²)

### dator1280 · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (131×77) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×32) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×31) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×31) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×31) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×31) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"

### dator1280 · språk

- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av button.lang-item "Svenska"

### dator1280 · årshopp

- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av span#jump-era-label "Tideräkning"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av div.jump-era "Tideräkning f.Kr. e.Kr."
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (125×132) täcks av button.jump-era-btn "e.Kr."
- **Täckt:** button#ff-min.ff-min "Fäll ihop Visste du?-kortet" (26×26) täcks av button.jump-epoch "10 000–3000 f.Kr."
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×27) täcks av button.jump-epoch "1800–1950"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×27) täcks av button.jump-epoch "sedan 1950"
- **Täckt:** button.ff-chip "Tenochtitlan" (119×27) täcks av button.jump-epoch "Idag2026 e.Kr."
- **Täckt:** button#ff-start-empires.link-btn "Visa riken" (56×24) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (149460 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (8397 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10277 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "TenochtitlanLäs mer ›" (8130 px²)

### dator1280 · upptäcktsresor

- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa börjar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes fjärde resa börjar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa börjar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa börjar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes femte resa börjar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa börjar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa börjar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes sjätte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes sjunde och sista resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"

### dator1366 · sök-och-följ

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av button.focus-group-toggle "Resor (19)"
- **Överlapp:** div#focus-menu.layer-menu.focus-menu "Sök och följ" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (14830 px²)

### dator1366 · turer

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av span.tour-pick-title "Kolonierna: erövring, motstånd och själv"
- **Överlapp:** div#tour-menu.layer-menu.tour-menu "× Guidade turer KällkritikHur vet vi det" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (43384 px²)

### dator1366 · hjälp

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av summary "Vad betyder land, stat och rike?"
- **Överlapp:** aside#help.help-card "Så använder du globen × Översättningen p" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (37400 px²)

### dator1366 · källor

- **Täckt:** button#year-jump.year-jump "1325" (130×77) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×32) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×31) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"

### dator1366 · för-lärare

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av li.teacher-lesson "Första världskriget på fyra kontinenterL"
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (41800 px²)

### dator1366 · inställningar

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av label.layer-row "Händelser när man följer en plats eller "
- **Överlapp:** aside#settings.help-card.settings-card "Inställningar × Rörelse Lugn rörelse ing" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (24457 px²)

### dator1366 · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (131×77) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×32) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×31) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"

### dator1366 · årshopp

- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av input#jump-input.jump-input
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av input#jump-input.jump-input
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (125×132) täcks av input#jump-input.jump-input
- **Täckt:** button#ff-min.ff-min "Fäll ihop Visste du?-kortet" (26×26) täcks av form#jump-pop.jump-pop "Hoppa till år eller datum"
- **Täckt:** button.ff-chip "Mansa Musa i Kairo" (156×27) täcks av button.jump-epoch "1000–1500"
- **Täckt:** button.ff-chip "Ibn Battuta ger sig av" (165×27) täcks av button.jump-epoch "1500–1800"
- **Täckt:** button.ff-chip "Tenochtitlan" (120×27) täcks av button.jump-epoch "1800–1950"
- **Täckt:** button#ff-start-empires.link-btn "Visa riken" (56×24) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Täckt:** button#ff-start-layers.link-btn "Fler lager" (54×24) täcks av button.jump-epoch "Idag2026 e.Kr."
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (161304 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (10277 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (10277 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "TenochtitlanLäs mer ›" (8130 px²)

### dator1366 · upptäcktsresor

- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes tredje resa slutar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes fjärde resa börjar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa börjar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa börjar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes femte resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes sjätte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes sjunde och sista resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"

### projektor · källor

- **Täckt:** button#year-jump.year-jump "1325" (130×77) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×32) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×34) täcks av div.sheet-head "Om källorna Stäng"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×34) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×31) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av div#sources-dialog.sheet "Om källorna Stäng Läget just nu 4562 upp"

### projektor · för-lärare

- **Täckt:** button.level-btn "3000 f.Kr.–i dag" (113×32) täcks av button.tour-lesson-start.teacher-lesson-start "Starta som lektion: Hur föll Aztekriket?"
- **Överlapp:** aside#teacher.help-card.teacher-card "För lärare × Ingen inloggning och inga e" × footer.timebar "Spela klart ▶ Föregående stopp Nästa sto" (41800 px²)

### projektor · introduktion

- **Täckt:** button#year-jump.year-jump "1889" (131×77) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-lang.chip-btn.lang-toggle "Språk: Svenska" (62×32) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-globe.chip-btn "Glob" (55×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-flat.chip-btn "Platt karta" (89×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-discovery.chip-btn "Upptäckts­resor" (120×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-panel.chip-btn.panel-toggle "Samtidigt, Händelselagret är avstängt." (120×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-focus.chip-btn "Sök och följ" (95×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-tour.chip-btn "Turer" (58×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-layers.chip-btn "Lager" (61×34) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button#btn-more.chip-btn.extra-toggle "Mer" (71×31) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Eiffeltornet står k" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"
- **Täckt:** button.ff-pic.frame-1800-tal "Bildkort: Läs mer om Monarkin på Hawaiʻi" (189×132) täcks av aside#intro.intro-dialog "Steg 1 av 3 × Ett år, en plats Börja med"

### projektor · årshopp

- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Mansa Musa i Kairo" (125×132) täcks av button.jump-epoch "Idag2026 e.Kr."
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Ibn Battuta ger sig" (125×132) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Täckt:** button.ff-pic.frame-medeltid "Bildkort: Läs mer om Tenochtitlan" (125×132) täcks av div#jump-epochs.jump-epochs "100 000–10 000 f.Kr.10 000–3000 f.Kr.300"
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × section#funfact.funfact.ff-has-pics "Visste du?-kortet" (44180 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Mansa Musa i KairoLäs mer ›" (6580 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "Ibn Battuta ger sig avLäs mer ›" (8460 px²)
- **Överlapp:** form#jump-pop.jump-pop "Hoppa till år eller datum" × span.ff-cap "TenochtitlanLäs mer ›" (6371 px²)

### projektor · upptäcktsresor

- **Täckt:** button.troute "Zheng Hes första resa börjar" (3×16) täcks av button.troute "Zheng Hes tredje resa börjar"
- **Täckt:** button.troute "Zheng Hes första resa slutar" (3×16) täcks av button.troute "Zheng Hes tredje resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa börjar" (3×16) täcks av button.troute "Zheng Hes tredje resa slutar"
- **Täckt:** button.troute "Zheng Hes andra resa slutar" (3×16) täcks av button.troute "Zheng Hes fjärde resa börjar"
- **Täckt:** button.troute "Zheng Hes tredje resa börjar" (3×16) täcks av button.troute "Zheng Hes fjärde resa börjar"
- **Täckt:** button.troute "Zheng Hes tredje resa slutar" (3×16) täcks av button.troute "Zheng Hes fjärde resa slutar"
- **Täckt:** button.troute "Zheng Hes fjärde resa börjar" (3×16) täcks av button.troute "Zheng Hes femte resa börjar"
- **Täckt:** button.troute "Zheng Hes fjärde resa slutar" (3×16) täcks av button.troute "Zheng Hes femte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes femte resa slutar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes sjätte resa börjar" (3×16) täcks av button.troute "Zheng Hes sjätte resa slutar"
- **Täckt:** button.troute "Zheng Hes sjunde och sista resa börjar" (3×16) täcks av button.troute "Zheng Hes sjunde och sista resa slutar"

