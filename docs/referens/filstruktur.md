# Filstruktur

Alla filer och mappar i repot med en rad om vad var och en gör. Flyttat ordagrant ur [CLAUDE.md](../../CLAUDE.md) 2026-11-23 (del av [beslutet 2026-11-23](../beslut/2026-11-23-farre-granskningar-sparar-tokens.md), punkt 5) för att kärnan ska bli kort. Reglerna är oförändrade.

```
index.html
CONTENT-LICENSE.md   sammanfattning av licenser för kod, data och bilder
THIRD-PARTY-NOTICES.md licenser för externa komponenter och datakällor
AGENTS.md             regler för Codex och andra agenter; pekar på CLAUDE.md
_headers              Cloudflare Pages cache-regler (no-cache, så att en release inte blandas med gamla filer)
manifest.webmanifest manifestet för hemskärmen (name, short_name, start_url, display standalone, nattfärgen som background_color och theme_color, ikoner 192, 512 och maskbar 512; ingen service worker, #4359)
favicon.ico          sidans ikon i 16, 32 och 48 px, där webbläsare letar utan länk (#4359); görs av tools/ikoner.mjs
css/style.css
fonts/               typsnitten som woff2 (IM Fell English, Instrument Sans, IBM Plex Mono, latin och latin-ext), fonts.css med @font-face och OFL-licenserna, från egen domän (#4239)
vendor/three/0.160.0/ three.module.min.js (three.js 0.160.0, samma fil som npm-paketet) och MIT-licensen, från egen domän (#4239)
affisch-a.html       prototyp av affisch A, "Vad hände samtidigt?": HTML-utskriftsvy för A4 och A3 (?year=1000&lang=sv&size=a4), egen sida utan att röra nuvarande affisch (#2582)
css/affisch-a.css     den ljusa utskriftsvyns stilmall och print-CSS (#2582)
js/main.js            startar allt och kopplar ihop delarna
js/controllers/       main.js uppdelad i val, fokus, faktarutor, omritning, uppspelning, berättelse, etiketter (#402), adressen (#501), tidsintervallet (range.js, #755), raden om en trasig länk (link-notice.js, #1324), återgång efter hopp (jump-back.js, #997), Börja om under Mer (restart.js, #3415), tryck på platsens kontur (places.js, #1161), fokus när faktarutan stängs (detail-focus.js, #1436) och presentationsläget (presentation.js, #488, #1315)
js/controllers/region.js regionvyn i Platt vy: knappen "Visa i regionvy", ramen, rutan, markörerna och listan som hör ihop, Escape och vägen ut (#1641, #1642)
js/controllers/flow.js   flödesmotorn: flödesbilden på klotet och i Platt vy och flödets klocka; ?flodesprov=1 visar provdata på dev (#399, docs/flodesmotor.md)
js/controllers/domain.js domänvakten (#3779): i jordens läge sätts body[data-domain], knappar med data-human-only blir grå med förklaring, lagren räknas om och ytor som hör till människans år stängs (docs/beslut/2026-12-19-jordens-lage-avstangningar-3779.md)
js/controllers/compare.js jämför två tider (#248): läget Jämför (MODE_RULES), den andra lagerbilden, skiljelinjen och ritningen av den andra tiden, som bara ritas om när något i den ändrats; på dator (#3484, #3485, docs/beslut/2026-12-12-jamfor-tva-tider-ritvag.md, docs/beslut/2026-12-13-jamfor-tva-tider-reglaget.md)
js/compare-rules.js    jämförelsens rena regler utan DOM: det andra årtalets reglage, skiljelinjens plats, startparet och nyckeln som avgör om den andra bilden ska ritas om (#3485)
js/controllers/ground.js kartbotten i platsens karta: ger raderna med kind "grund" i data/bildlager.json platsens ruta, släpper bilden när vyn stängs och visar märkningen med källa och licens (#2702)
js/controllers/linjer.js vald linje, linjens namn vid dess mitt, knappen Visa linjen på kartan i händelsens kort och kameran mot linjens mitt i smal skärm; klick och hovring räknas i skärmpixlar (#3463, del av #3460)
js/model.js           språk, kategorier, granskningsstatus, tidsformat, laddning
js/i18n.js            språkval och gränssnittets texter: ui('nyckel') ur data/ui/<språk>.json och data-i18n i index.html (#63)
js/url-state.js       adressformatet för delbara länkar och Bakåt/Framåt (#501, #64); fälten j och js bär jämförelsens andra tid och skiljelinje (#3550)
js/search-index.js    sökningens index och matchning (#570)
js/theme-lines.js    ett temas linjer: themeRouteIds(routes, eventIds) ger id:n på de synliga linjer vars route.event hör till temats händelser; inget nytt fält i data (#3465)
js/religion-card.js   tro utan stat som kort (en post i data/religions.json utan snapshots): tidlöst kort med raderna Tidsram, Status och Källurval; sambanden i avsnittet Besläktat (#5603); delas med testerna (#2615)
js/place-search.js    "Vad hände här?": platsförslag och händelser inom 300 km, i tidsordning (#15)
js/footprint.js       händelsens yta (fältet footprint, en Polygon): kontrollen av ringen och träffen för ett klick (#3461)
js/global-events.js   händelser som gäller hela jorden (scope "global"): isGlobal, hasPoint, splitGlobal och urvalet för rutan Hela jorden (#3386)
js/region-frame.js    regionvyns ramning: vilka platser som får vyn (högst 15 grader på marken i Platt vy sedan #2700, 15–60 grader på globen), den fria ytan, skalan med cos(mittbredden) och globflygets ram; delas med testerna (#1641, #1644)
js/region-markers.js  regionvyns markörer: numrering i listans ordning, brickan för hela platsen, högar, solfjäder och ortnamn utan krockar; delas med testerna (#1642)
js/region-paper.js    platsens kartas papperskarta och vatten (#2699): paintRegionBase ritar korn, fläckar, vattenlinjer, sjöar och floder ovanpå paintBase
js/area-lookup.js    punkt mot rike med marginal: vilket rike eller religionsområde en punkt ligger i, annars det närmaste inom 0,05 grader (#1524), delas med testerna
js/place-geo.js       vilka händelser som ligger inom en plats gräns, platsen under en punkt vid tryck och gränsrutan för inramning i Platt vy, delas med testerna (#579, #1161)
js/route-steps.js     stegningen mellan en resas stopp: Föregående och Nästa stopp i pausraden (#1380)
js/theme-stops.js     stoppen när man följer en plats eller ett tema: urval och ordning, flera samma år köas (#1255, #1620)
js/date-events.js     återanvändbart urval av händelser för år eller exakt datum (#483, #489, #485)
js/state.js           det gemensamma tillståndet (år, fokus, lager, filter) som lagren läser (#338), med åtgärder, prenumeration och JSON (#403), och lägeskontraktet (#893); teman och platser är fokustyper, inga egna lägen
js/surfaces.js        stängregistret för ytor: menyerna och sidopanelen anmäler sig i grupper och en öppnad yta stänger sin grupp (#894)
js/globe.js           3D-globen, kamera, styrning, ekvirektangulära canvasar, bågar
js/start-view.js      startbilden: kameran och startzoomen utan delad adress (#1317), delas med testerna
js/globe-detail.js    skarpt utsnitt av kartan vid inzoomning: samma ritning i högre upplösning för det som syns
js/year-clamp.js      gemensam klampning av år mot anroparens gränser (#1512)
js/prova.js             provläget ?prova=<namn> på dev: isProva(), märkningen "Provläge: …" och Stäng av; ignoreras i produktion (#4458)
js/prova-bygge.js       PROVLAGE = false i källträdet; bygget för dev sätter true i dist/ (scripts/provlage.py)
js/prova-uppflyttat.js  områden som flyttats upp ur provläge (#5127): på i dev, i produktion först när växeln sätts
js/overraska.js         provläget Överraska mig (?prova=overraska): knappen, det korta kortet, Visa mer och Dela, och frågan i Gissa först (?prova=gissa); hämtas bara med provläget (#4459)
js/overraska-urval.js   vilka fun facts som får överraska, första meningen i kortet och när det går att gissa vad som kom först (rena funktioner)
js/svarar.js            provläget Globen svarar (?prova=svarar): ringar med namnskyltar där något börjar när året byts, årtalsräkneverk och himmel per epok; hämtas bara med provläget (#4456)
js/svarar-urval.js      vilka händelser som ringas in (rena funktioner)
js/medaljer.js          provläget Medaljer med trådar (?prova=medaljer): kortets händelser som medaljer över globen med trådar till platserna; hämtas bara med provläget (#4456)
js/platt-prov.js         provläget Mjuk övergång (?prova=platt): klotet rullas ut till Platt karta med markörer, etiketter och bågar; hämtas bara med provläget (#3817)
js/prov-relief.js        provläget Relief (?prova=relief): dagens skuggade relief i grundkartan, bara i människans läge; hämtas bara med provläget (#4966)
js/platt-projektion.js   formeln för övergången (yta, markörer och bågar), utan three.js; provas i tests/platt-projektion.test.mjs (#3817)
js/rymden.js              rymdobjekt som rör sig på schematiska banor ovanför klotet, med skylt till händelsen; på som standard från uppsändningsåret, av med valet i Lager (#60, #4670)
js/uppskjutning.js        uppskjutningar: raket med ljusspår när ett ögonblick av typen launch spelas; döljs av valet Rymdobjekt i rörelse i Lager (#454, #4670)
js/himlaklot.js          månen och Mars som små klot i rymddialogen, med landningsplatserna; val i Lager (#4685, #4692)
js/figurer.js             provläget 3D-figurer (?prova=figurer): skepp ovanpå klotet på belagd sjöfärd, puls, Följ skeppet och pärla längs bågarna; hämtas bara med provläget (#4494)
js/figurer-rest-*.js  fler figurformer till provläget 3D-figurer: rymdfarkoster, byggnader och övrigt (#4695)
js/figurer-rymd-och-teknik.js  3D-figurer till animationerna om rymd och teknik, och deras stilla former i provläget 3D-figurer (#4904)
js/figurer-kraftverk.js   kärnkraftverket i Tjernobyl som 3D-figur, i provläget 3D-figurer och animationen nedfall (#4904)
js/figurer-sjoslag.js     flygplan med besättning och hangarfartyg som 3D-figurer, i provläget 3D-figurer och animationen av Midway (#4904)
js/figurer-ytor.js        ytor till 3D-figurerna: betong, tak, markskugga och mjuk rök, ritade i en canvas (#4904)
js/figurer-yta.js  ytor med struktur till figurerna: sten, trä, metall, papper och tegel, ritade i kod (#4904)
js/figurer-serier-a.js  figurformer till serierna om buddhismen, mynten, tryckkonsten, skriften, observatorierna, fotbollen, olympiska spelen och vaccinen (#4904)
js/animationer/seriefigur.js  ställer händelsens 3D-figur vid platsen som senast tändes i en serie (#4904)
js/animationer/skyltlage.js  var platsens skylt står, samma uträkning för skylten och för 3D-figuren (#4904)
js/figurer-delar.js       byggdelarna till 3D-figurerna (del med mörk kant, låda, stolpe, halvklot), delas av js/figurer.js och scenerna i js/animationer/ (#4904)
js/figurer-skepp.js       3D-figurer av fartyg, byggda i kod: skattflottans skepp, Titanic och isberget; används av provläget 3D-figurer och av scenen rutt (#4904)
js/figurer-byggdelar.js  provläget 3D-figurer: naturstenar, klippa, pelare och trappor som flera byggnader delar (#4906)
js/figurer-byggnader-hus.js  provläget 3D-figurer: palats, hus, broar och torn efter mått och foton (#4906)
js/figurer-byggnader-tempel.js  provläget 3D-figurer: tempel, pyramider och heliga platser efter mått och foton (#4906)
js/figurer-byggnader-heligt.js  moskéer, kyrkor och mausoleer i provläget 3D-figurer (#4906)
js/figurer-stenmonument.js  gravar och stenmonument i provläget 3D-figurer (#4906)
js/figurer-broar-och-murar.js  broar, akvedukter och murar i provläget 3D-figurer (#4906)
js/figurer-torn-och-palats.js  torn, fyrar, palats och andra kända hus i provläget 3D-figurer (#4906)
js/figurer-anlaggningar.js  vatten, gruvor och andra anläggningar i provläget 3D-figurer (#4906)
js/figurer-byggnader-tro.js  provläget 3D-figurer: kyrkor, moskéer och gravmonument efter mått och foton (#4906)
js/figurer-farder.js         3D-figurerna till ruttanimationerna: det som färdas, en form per resa; används av js/figurer.js och scenerna i js/animationer/ (#4904)
js/figurer-himmel.js         3D-figurer för himlens händelser: former till provläget och kometen, eldkloten, skogen, förmörkelseinstrumenten, visarna och brunnen i js/animationer/ (#4904)
js/figurer-trupper.js    trupper, skepp och föremål till slagen i tidsålderns stil (js/animationer/slagfalt.js), lätta nog för hundratals kopior (#4925)
js/figurer-krigare.js        provläget 3D-figurer: åtta krigartyper, skulpterade i kod, utan ansiktsdrag (#4695, #4906)
js/figurer-seder.js           provläget 3D-figurer: seder, högtider och folktro som föremål efter riktiga förebilder (#4981)
js/figurer-landskap.js        provläget 3D-figurer: landskap, berg, vulkaner, vägar och tunnlar (#4906)
js/figurer-minnen.js         3D-figurer för de stilla minnena och spridningarna: grindbyggnaden i Auschwitz-Birkenau, Berlinmuren, en valurna, vaccinationsnålen mot smittkoppor, ruinen i Hiroshima, stenpelaren i Nagasaki, World Trade Centers torn, skolhuset Tuol Sleng, fortet i Ouidah, galären, influensaviruset och lerkärlet (#4904)
js/figurer-vandrare.js       vandraren med käpp i Ibn Battutas resa, vald av DasKrokodil (#4901)
js/figurer-pestdoktorn.js    läkaren med näbbmask efter gravyren från 1656, i animationen av pesten i Rom (#4964)
js/figurer-mark.js           provläget 3D-figurer: hur en stilla figur står på marken, lutning och skugga (#4906)
js/figurer-portratt.js       provläget 3D-figurer: hur varje porträttbild beskärs till ovalen på globen (#5604)
js/figurer-farkoster.js       provläget 3D-figurer: farkoster till sjöss efter riktiga förebilder: Trieste, Endeavour, egyptiskt skepp, Fultons ångbåt (#4906)
js/figurer-foremal.js         provläget 3D-figurer: föremål efter riktiga förebilder: radio, telefon, filmkamera, ENIAC, sejdel, bryggeri, bärsäck, surdo (#4906)
js/figurer-satelliter.js      provläget 3D-figurer: tio små satelliter efter riktiga förebilder, från Sputnik 1 till Omid (#4906)
js/figurer-rymdskepp.js       provläget 3D-figurer: Vostok, Saljut 1, Mirs kärnmodul, Shenzhou, Zarja och Buran efter riktiga förebilder (#4906)
js/figurer-batar.js           provläget 3D-figurer: Pesse-, Dufuna-, La Marmotta- och Anawekakanoterna, den polynesiska kanoten, Belitungvraket och Osebergskeppet (#4906)
js/figurer-fordon.js          provläget 3D-figurer: fordon efter riktiga förebilder, byggda i förebildens mått: Rocket, ånglok, Bugatti, Ariane 1, Shinkansen, diesellok, Wright Flyer (#4906)
js/figurer-serier-b.js       provläget 3D-figurer: former till serie- och samtidighetsanimationerna, andra halvan (#4904)
js/lander.js              knappen Länder i menyn Visa (?prova=lander, på som standard i dev): öppnar listan världsdel, land, region (#4767)
js/platsruta.js           platsrutan (?prova=platsruta, på som standard i dev): ett tryck på kartan visar riket då och platsen i dag, med knappar (#4767)
js/lander.js              knappen Länder i menyn Visa (?prova=lander, av som standard): öppnar listan världsdel, land, region (#4767)
js/platsruta.js           platsrutan (?prova=platsruta, av som standard): ett tryck på kartan visar riket då och platsen i dag, med knappar (#4767)
js/tryck.js               provläget Tryck var som helst (?prova=tryck): bubbla med närmaste händelser vid ett tryck; hämtas bara med provläget (#4495)
js/animationer/skugga.js  scenen för Eratosthenes mätning: skuggan av en pinne på två platser (#4739)
js/amnen-hemvy.js        provläget Ämnen (?prova=amnen, #5056): regler för hemvy, "något led", källrad, Sök på årtal och ämne, Spela ämne; testad i node
js/amnen-start.js         lugn startbild i nya sidan (k1): klassen nya-start på body tills första tryck, tangent eller hjul; testad i node
js/ui/bildvisare.js        kortets bild hel (contain) och tryck för att se den stor (#5401)
js/ui/amnen-kort.js      provläget Ämnen (#5056): kopplar reglerna till Visste du?-kortet, Sök, Spela ämne och långt tryck
js/dittar.js              provläget Ditt år (?prova=dittar): en händelse per världsdel ett valt år, delbar länk; hämtas bara med provläget (#4496)
js/amnen-ark.js          ämnesarket och ämnesraden (?prova=amnen, #5055): Välj ett ämne, platt Meny; hämtas bara med provläget
js/amnen-ark-rules.js    ämnesarkets rena delar (räkning, aktivt ämne, tema till ämne, närmaste år)
js/animationer.js         provläget Animationer (?prova=animationer): uppspelaren för ögonblick av typen animation, med ruta, klocka, stegtexter och etiketter (#4739)
js/animationer/flygningar.js scenen för några korta flygningar i samma skala: bröderna Wright 1903 (#4964)
js/animationer/uppfart.js scenen för en uppskjutning som slutar i en olycka: en stilla höjdskala (#4739)
js/animationer/           en fil per scen (manskugga.js, rutt.js, vag.js, komet.js, meteor.js, minne.js, nedfall.js, raket.js, manfard.js, askmoln.js, balte.js, serie.js, samtidighet.js), motorn för en kropp i bana (kropp.js), en förstorad skiss på kartan (skiss.js), en 3D-figur som rör sig (figur3d.js), kollisionen på nära håll (kollision.js) och rena hjälpfunktioner (bana.js); en scen hämtas när den spelas, se docs/animationer.md
js/animationer/stjarnfall.js  scenen för en meteorskur sedd från rymden (#4739)
js/animationer/omraden.js scenen för en långsam spridning som mjuka, ungefärliga områden (#4739)
js/animationer/slagfalt.js scenen för ett slag i tidsålderns bildstil, med skulpterade trupper och skepp (#4925)
js/animationer/tidsstil.js bildstilarna: väggmålning, handskrift, kopparstick, litografi, foto och färgfilm (#4925)
js/animationer/sjoslag.js  slaget vid Midway i 3D, en scen per steg (#4904)
js/animationer/narbild.js  kameran och uppställningen när en 3D-figur visas på nära håll (#4904)
js/animationer/spridning.js scenen för spridning från plats till plats, till exempel en smitta (#4739)
js/animationer/signal.js  scenen för en radiosignal från en plats till en annan (#4739)
js/kallkritik.js          provläget Källkritisk karta (?prova=kallkritik): ringar efter hur säker uppgiften är; hämtas bara med provläget (#365)
js/musik.js               provläget Musik (?prova=musik): spelaren i faktarutan vid tonsättare, ur data/musik.json; figurerna ritas av js/figurer.js (#4723)
js/vasen.js               provläget Väsen (?prova=vasen): figurer ur folktro och sägner på klotet, med kort och lista, ur data/prova-vasen.json (#5019)
js/gestalter.js           gudar och gestalter: namnen och sökningen i mytologiernas lista, och hämtningen av korten ur data/gestalter/ (#5598)
js/figurer-vasen.js       provläget Väsen: de skulpterade figurerna (#5019)
js/figurer-vasen-yta.js   provläget Väsen: ytan på figurerna, med strån, fjädrar, hud, tyg och bark (#5019)
js/skojlatin.js           provläget Skojspråk (?prova=latin): några gränssnittsord på latin ur data/prova-latin.json (#1166)
js/sprakbord.js           provläget Språklabbet (?prova=sprakbord): samma ord på fem språk trycks fram i ett rotsystem, ur data/ord.json (#4200, #4697)
js/sprakbord-rot.js       Språklabbets rotsystem: språkens släktträd ritat i SVG och linjerna mellan släktord (#4697)
js/myten-och-kallorna.js  provläget Myten och källorna (?prova=missforstand): samling, jämförelse med historiska bilder och bild i faktarutan, ur data/missuppfattningar.json (#4977)
js/sprakhistoria.js       Språkens historia, öppnas i Lager: första texterna, släktingar, möten och ensamma språk, ur data/sprak.json (#4725)
js/sprakhistoria-klot.js  det mörka klotet i Språkens historia: nattkarta, ljus och trådar (#4725)
js/spela-par.js           provläget Spela ett par (?prova=par): motorn som spelar ett Visste du?-par med kameran, årtalet och källorna; hämtas bara med provläget (#4224)
js/period-range.js    epok som intervall: periodToRange klipper vid tidslinjens början och går till i dag för öppna perioder (#965)
js/orbit-track.js     banor runt jorden: vilka objekt som syns ett år och markspåret för ett varv, ren logik (#3742)
js/timeline.js        tidsreglage, segmenterad skala, uppspelning
js/time-scale.js      människans två skalposter, Före 3000 f.Kr. och 3000 f.Kr.–i dag: segment, skalstreck, skarvar, minsta fönster, upplösning, steg, fart och gränser, och `scaleForYear` som väljer post ur året (#1511, #1958)
js/time-metaphor.js   metern, 1 mm = 100 år: talen ur tidslinjens gränser för kortet i För lärare (#1103)
js/jordens-skala.js   jordens skalpost (#3778): segment, upplösning, steg, fart per nivå, läge i reglaget, enhet vid en tid och kartsteg för en tid, ur data/geologi.json och data/forntida-kartsteg.json; läses inte av appen än
js/geologic-preview.js jordens läge för alla besökare (#4659; ?geologi=1 är kvar som genväg, #3778): monterar lägesväxlaren och jordens tidsreglage; ?prova=jorden finns inte mer och ignoreras (#397); dinosaurieturerna visas bara i dev med ?prova=dinosaurier; visar dessutom de forntida kartorna, med start vid 250 miljoner år (#51)
js/jordens-spelare.js jordens spelare (#3778): sätta, stega och spela upp `ma` i jordens läge; utan DOM och egen klocka; läses inte av appen än
js/ui/jordens-ord.js     "Vad betyder orden?": förklaringarna av tidsåldrarna, ur data/geologi-forklaringar.json (#4677)
js/ui/jordens-reglage.js jordens tidsreglage (#3778, #1517): segment, brödsmula i nivåer, tidsrad, stegknappar, uppspelning, fart och kartrad; monteras inte än
js/ui/jordens-oversikt.js översiktsraden i jordens läge (#1519): hela jordens historia på en rad i ärlig skala
js/ui/jordens-tur.js    turen i jordens läge: ett kort som går steg för steg genom miljoner år, med frågor och lärarfält; turen om Pangea och Bergskedjorna för alla, dinosaurieturerna bara i dev med ?prova=dinosaurier (#1520, #4659)
js/jordens-figurer.js   3D-figurerna i turen Dinosaurernas tid: elva dinosaurier på fyndplatsen, skulpterade i kod; bara i dev med ?prova=dinosaurier, tills licensen för Paleobiology Database (#52) är kontrollerad (#4709)
js/jordens-bergskedjor.js bergskedjornas tecknade toppar i turen Bergskedjorna: växer med tiden längs linjen i data/jordens-bergskedjor.json; illustration, med turen Bergskedjorna för alla (#4720, #4659)
js/jordens-skulptur.js  formar en djurkropp ur kedjor av rundade segment till en yta med normaler, färg och skuggning; ren matematik (#4709)
js/figurer-skulpt.js         provläget 3D-figurer: byggdelar för skulpterade människor och hästar: kropp, plagg med veck, plattor och hårda föremål (#4906)
js/figurer-gestalt.js        provläget 3D-figurer: statyernas byggdelar: en kropp ur ledernas lägen, stora huvuden med drag, vingar (#4906)
js/figurer-murverk.js        provläget 3D-figurer: byggdelar, material och skuggor till byggnaderna (#4906)
js/figurer-statyer.js        provläget 3D-figurer: statyer och skulpturer, skulpterade i kod, utan sockel (#4906)
js/figurer-arter.js          3D-figurerna i arternas utbredning: människoarter och utdöda djur som går över kartan i scenen omraden (#4965)
js/figurer-istidsdjur.js     jättehjort och grottbjörn, skulpterade i kod, till animationerna om arters utbredning (#4965)
js/figurer-djur.js           provläget 3D-figurer: djur, kolosser, masker och små scener med människor, skulpterade i kod (#4906)
js/figurer-verk.js           provläget 3D-figurer: skrifter, stenar, instrument och andra föremål som ersätter äldre symboler (#4906)
js/figurer-omgang3.js        provläget 3D-figurer: Stora Buddhan, solstenen, Sjigiridolen, Hubble och andra omgjorda äldre figurer (#4906)
js/figurer-omgang4.js        provläget 3D-figurer: Rosettastenen, Gundestrupkitteln, Benz vagn, Watts maskin och andra omgjorda äldre figurer (#4906)
js/figurer-omgang5.js        provläget 3D-figurer: verktyg och instrument, till exempel Galileis kikare, vattenuret i Seoul och den första transistorn (#4906)
js/figurer-omgang6.js        provläget 3D-figurer: kärl, grödor och maskiner, till exempel krukan från Xianrendong, Göranssons ugn och Bairds tv (#4906)
js/figurer-omgang7.js        provläget 3D-figurer: medicin och teknik, till exempel Mortons eterinhalator, stenarna från Lomekwi och Froelichs traktor (#4906)
js/figurer-omgang8.js        provläget 3D-figurer: sport, mat och växter, till exempel persikokorgen från 1891 och nätet från Antrea (#4906)
js/figurer-omgang12.js       provläget 3D-figurer: de åtta sista äldre figurerna och flygeln, till exempel Drais springcykel, Skylab och Tianhe (#4906)
js/figurer-omgang11.js       provläget 3D-figurer: åtta äldre byggnader och broar, till exempel El Castillo, tornet i Pisa och Golden Gate-bron (#4906)
js/figurer-omgang10.js       provläget 3D-figurer: elva äldre föremål, till exempel Ambumstenen, Altair 8800 och Antikytheramekanismen (#4906)
js/figurer-omgang9.js        provläget 3D-figurer: tio äldre föremål till, till exempel stridsvagnen från Sintashta, Överhogdalsbonaderna och papyrusrullarna (#4906)
js/figurer-utokning-1.js     3D-figurer: omgång 1 av utökningen, åtta händelser utan figur, till exempel zigguraten Chogha Zanbil, Laki och Philae (#5654)
js/figurer-utokning-2.js     3D-figurer: omgång 2 av utökningen, tio händelser om krig och gudagestalter, till exempel stridsvagnen vid Kadesh, Lanzón och Durga Puja (#5654)
js/figurer-utokning-3.js     3D-figurer: omgång 3 av utökningen, tolv händelser från andra sidor i krigen och andra världsdelar, till exempel raketvagnen vid Haengju, tjuktjernas rustning och Pachacámac (#5654)
js/figurer-utokning-4.js     3D-figurer: omgång 4 av utökningen, tretton byggnader och monument som saknar bild, till exempel Jungfrutornet i Baku, Kuélap och Himeji (#5654)
js/figurer-stil.js           provläget 3D-figurer: gemensam stil för alla figurer av kantiga delar: dämpade färger, jämna ytor, ingen platta (#4906)
js/jordens-nedslag.js   nedslaget i sista steget av turen Dinosaurernas tid: asteroiden, explosionen, ringarna och dammet; en illustration, bara i dev med ?prova=dinosaurier (#4719)
js/ui/mode-switch.js lägesväxlaren "Människans historia | Jordens historia" i huvudet (#1517); bara i förhandsvisningen
js/layers/registry.js lagerregistret: ritordning, Lager-menyn, uppdatering och toning (#338)
js/layers/index.js    listan över lagren i Lager-menyns ordning; ett nytt lager läggs till här (#338)
js/focus/             fokustyperna som poster (#1327): registry.js (registret och kontraktet), index.js (listan) och en fil per typ (krig, rike, religion, resa, tema, plats); resor.js: raden Se resorna i ämnet Upptäcktsresor (#5245)
js/layers/area-style.js  mjuk kant för osäkra gränser och prickat inflytande (lydriken)
js/layers/area-transition.js  mjuk övergång när ett rike byter period, delas eller slås ihop (#78), och områdenas minne per vy (AreaViews, #3484)
js/layers/areas.js    lager: riken som områden som ändras över tid
js/layers/borders.js  lager: dagens landsgränser (av som standard)
js/layers/empiremarks.js rikenas symboler mitt i områdena, som klickbara markörer (#301)
js/layers/origins.js  religionens symbol där den uppstod, som klickbar markör (#271)
js/layers/places.js   lager: konturen av platsen man följer i Fokus (#579) och de prickade konturerna runt platser med kort när man har zoomat in (#1161)
js/layers/religions.js lager: religioner som områden, med symboler i områdena (#271)
js/layers/wars.js     lager: krigsområden runt krigets slag
js/layers/events.js   punktlager: händelser
js/layers/lines.js    linjelager: vägar och resor som ritas fram över tiden (#38)
js/perspektiv.js      I perspektiv (#128): kvoten ur de två värdena och korten för Visste du?-kortet
js/layers/images.js   bildlager: tidsstyrda rasterbilder ur data/bildlager.json på kartans lagerbild (#54, #1325)
js/layers/discovery.js upptäcktsvyn: gammal kartstil, havsmonster och dimma som resorna lyfter (#101)
js/layers/spread.js   människans spridning: antagna områden och vågor i förhistorien som tolkningar (#1094)
js/layers/orbits.js   lager: schematiska banor runt jorden (av som standard), ritas ur data/rymd-banor.json (#3742)
js/layers/moments.js  ögonblick: ringen som spelas på lagerbilden vid en händelse och den stilla markeringen efteråt, på globen och i Platt vy (#2605)
js/ui/clusters.js     klustring av händelser som ligger nära varandra
js/ui/cluster-list.js lista över en klunga som inte kan delas av zoom: ett tryck öppnar händelserna (#3551)
js/ui/focusmenu.js    fokusmenyn: välj ett krig, rike eller en religion att följa
js/ui/explain.js      raden "Vad är det här?": en fällbar förklaring i en ruta som redan är öppen (#4360)
js/ui/thememenu.js   knappen Teman: kortlista över temana med namn, antal händelser och tidsspann; ett val startar temafokus (#3465)
js/ui/help.js         kort hjälp i tre steg för nya besökare (knappen Hjälp)
js/ui/forget.js       knappen Glöm mina inställningar i Inställningar: tar bort allt sidan sparat i webbläsaren (#4244)
js/ui/layers.js       lagerväljaren: slå av och på lager
js/ui/sheet.js        faktarutan som ark nedifrån i mobilen (litet, halvt, helt)
js/ui/viewmenu.js     mobilmenyn Meny (Lager, Fokus, Turer, Platt vy, Kom igång, Källor, Hjälp, #530)
js/ui/zoomlevels.js   vad som syns på vilken zoomnivå: tre nivåer och tröskelvärden (#358)
js/ui/areacurve.js    rikets yta över tid som SVG-kurva i faktarutan (#77)
js/ui/comparebar.js    jämförelsens gränssnitt: knappen Jämför, det andra årtalet, raden Efter med eget tidsreglage och skiljelinjens mässingsknopp; hämtas först vid första tryck (#3485)
js/ui/citation.js     kopierbara hänvisningar till händelsens registrerade källor (#844)
js/ui/citat.js        kortet Dagens citat under Mer (#2617)
js/ui/humor.js        humorläget: satirrutan i faktarutan och kryssrutan i Inställningar (#924, #2623)
js/humor-policy.js    när humor visas: språk, skolspärr och godkänd variant (#924, #2623)
js/duk-rules.js       duken: lektionens ögonblick (Berätta, Samtal), tidsremsan och tangenterna, ren modul (#4223)
js/ui-scale.js       Stor text och förstoring av gränssnittet från 1 600 px: reglerna och kopplingen till Inställningar (#4205)
js/citat-rules.js     urvalet av dagens citat efter datum, spritt över världsdelar och tider (#2617)
js/watch-links.js     filmtipsen i faktarutan: vilka poster i fältet watch som blir länkar (bara https, högst två) och kontrolldatumet (#2620)
js/ui/legend.js       teckenförklaring, klickruta för religioner och information om dämpade lager (#166, #235)
js/ui/level-switch.js nivåväxlaren: en rad knappar för nivåer i ordning med en dörr (pil) vid kanten; används för tidsreglagen "Före 3000 f.Kr." och "3000 f.Kr.–i dag" och delas med lägesväxlaren i #1517 (#1959)
js/ui/year-field.js  skriv in år direkt: fältet vid tidsreglaget i människans och jordens läge (#5677)
js/year-field-rules.js tolkningsreglerna för det fältet utan DOM: språkets f.Kr.-förkortningar och miljoner år (#5677)
js/ui/landscape.js liggande telefon: panelen till höger och globen till vänster (setViewShift, klassen lp-panel och --lp-panel-w på roten) och knappen som fäller ihop tidsknapparna, bred layout under 480 px höjd (#4204)
js/ui/icons.js        delade spelikoner som SVG (spela, pausa, spela igen) för alla spelknappar, inget textmärke U+25B6 (#4346)
js/ui/status.js       gemensam statusrad för skärmläsare med prioritet för faktarutans rubrik (#1419)
js/ui/panel.js        "Samtidigt i världen" per världsdel, filter, detaljvy
js/ui/bildtext.js      kort bildrad i händelsekortet: kortas vid en meningsgräns, aldrig med "…" om en hel mening ryms (#4343)
js/ui/species-mark.js  märke (form + bokstav) för människoarter i artbrickor och kort (#3722)
js/ui/funfact.js      Samtidigt-kortet (fun facts m.m.) och bågar
js/ui/ff-cluster.js   listan för en klunga av Visste du?-märken i smal skärm (#4409)
js/ui/sources.js      sidan Om källorna
js/ui/sources-batches.js  källregistret i omgångar: första vyn kort, Visa fler (#3529)
js/ui/qr.js           egen QR-kodare (byte-läge, felkorrigering L och M, version 1–40, SVG med tyst zon), ren funktion utan beroenden; prov i tests/qr.test.mjs (#4185)
js/ui/qr-sheet.js     QR-kod och länk i lektionsläget: dialogen som visar koden stort på projektorn, en yta i stängregistret (#4185)
js/ui/moon.js         månvyn: Visa på månen öppnar en platt månkarta i en dialog, ingen ny renderingsväg (#1527)
js/ui/lineage-sheet.js  släktträdet: ett ark (dialog) med föregångare, riket och efterföljare som SVG-grenar; följbara och grå noder (#3782, beslut 2026-12-15-slaktrad-alternativ-b)
js/ui/flatmap.js      Platt vy: platt karta med zoom och panorering
js/ui/region-marks.js regionvyns numrerade markörer, bricka, högar och ortnamn som knappar och på kartans canvas (#1642)
js/ui/places-here.js   raden "Länder och landskap här": knappar för platserna under mitten av vyn när konturerna syns (#1954)
js/ui/mobil-lager.js   telefonen i ämnesläget: högst fyra lager över klotet; Spela och Mer i ämnesraden, etiketterna kort (#5554)
js/ui/global-box.js    rutan "Hela jorden": globala händelser för året eller intervallet, utan markör; en rad öppnar faktarutan (#3386)
js/ui/justnu.js       raden "Just nu" under årtalet medan man följer något: märken för läge, vy, tidsfönster och kategorier och ×, utan egen återställning (#3466, #4363)
js/just-nu-rules.js   vad märkena i raden Just nu säger (rena funktioner, prövade i tests/just-nu-rules.test.mjs, #3466)
js/map-gap-note.js    kartnoten om områden utan känd gräns (#4493)
js/ui/globe-region.js samma markörer ovanpå globen när den har flugit in till en stor plats (regionvyn på globen, #1644)
js/ui/poster.js       A4-affisch som PNG från Platt vy
js/affisch-a.js       utskriftsvyn för affisch A: läser år, språk och papper ur adressen och bygger bladet med karta, sex kort och numrerade källor (#2582)
js/poster-a.js       urval (godkänt blad eller spridning över världsdelar), korttexter, källnummer och kartpunkter för affisch A; ren logik som tests/affisch-a.test.mjs prövar (#2582)
js/ui/routepop.js     klickrutan för vägar och resor
js/ui/borjahar.js     lappen "Börja här!" vid första besöket: pekar på Visste du?-kortet, besked i stängregistret, stängs med kryss, Esc eller första trycket (#4262)
js/ui/intro.js        frivillig introduktion till samtidighet i tre stilla steg (#363)
js/ui/content-warning.js  förvarningen (Fortsätt/Tillbaka) före en tur eller ett tema med `contentWarning` (#4183)
js/ui/quiz.js         quizet "Vad hände samtidigt?" från För lärare, frågor ur befintliga fun facts (#65)
js/ui/resa.js         prototypen Tidsresenären på sidan spel.html, bara på dev (#472)
js/ui/resa-games.js   Tidsresenärens småspel (#472)
js/ui/resa-dom.js     liten elementhjälp för Tidsresenären (#472)
js/ui/resa-scen.js    spelsidans bilder och guiden Tick (#472)
js/ui/resa-ljudfx.js  musik och effekter i spelet, gjorda med WebAudio (#472)
js/ui/teacher.js      "För lärare" under Mer: lektioner, utskrift, quiz, jakt och knapp för presentationsläget; kortet är en dialog i stängregistret (#1315)
js/ui/print-sheet.js  utskrift av en lektionstur: elevblad och lärarblad ur turens lärarfält (#738)
js/ui/nowrap.js       håller årtals- och årskursspann ("965–1225", "4–6") på samma rad (#5346)
js/ui/uppdrag.js      elevuppdraget Samtidighetsjakten från För lärare, med knappen i faktarutan (#741)
js/uppdrag-rules.js   jaktens regler: år, världsdel och vad som räknas, delas med testerna (#741)
js/quiz-rules.js      quizets regler: frågor och säkert felaktiga svar, delas med testerna (#65)
js/resa-rules.js      Tidsresenärens regler: hopp, jobb, energi och pass, delas med testerna (#472)
js/spel.js            startar spel.html (#472)
spel.html, css/spel.css  Tidsresenärens egna sida, bara i dev-bygget (#472)
images/resa/          spelets AI-genererade illustrationer (docs/tidsresenaren-bilder.md)
js/daily-question.js  datumstyrd quizfråga med växling mellan världsdelar, utan poäng (#2666)
js/samtidighet.js     definitionen av "samtidigt" och "nära i tid" för fun facts, quiz och jakt, delas med testerna (#1311)
js/ff-tidsrad.js      raden under "Visste du?": relationen i tid, det gemensamma året och världsdelen, räknade ur händelserna (#5678)
js/paragraphs.js      långa faktatexter i korta stycken, ren presentation: orden är desamma, delas med testerna (#1571)
js/ui/viewmode.js     vyväljaren: Glob, Platt karta och Upptäcktsresor (#651)
js/ui/tour.js         guidade turer: spelar upp en tur ur data/turer/ steg för steg (#47)
js/ui/timebar-room.js gemensam hjälpfunktion: kortar menyer och kort så att de slutar ovanför tidsraden (#3418)
js/ui/lesson.js       lektionsläget: länken m=lektion döljer menyerna, låser år och lager och visar bandet med "Visa hela globen" (#795)
js/ui/duk.js          duken, klassrummets projektorläge för lektionslänkarna (v=duk): stort årtal, en sak i taget, tidsremsa och Föregående/Nästa (#4223)
js/tour-format.js     turformatets kontroll, delas med testerna (#47)
js/ui/feedback.js     formuläret för besökarnas förslag (avstängt som standard, docs/feedback.md)
js/feedback-rules.js  förslagens kategorier, gränser och validering (delas med functions/)
functions/api/feedback.js  Cloudflare Pages Function som skapar issues i ett privat repo (enda undantaget från punkt 1)
tests/                tester för functions/ och CSS-lagerordningen (#1065) med node:test (node --test 'tests/*.test.mjs')
tests/webblasare.mjs  webbläsartest med Playwright, körs i GitHub Actions varje natt och på release-PR (#339); delas i tretton Chromium-jobb med BREDD, ENDAST och UTAN (tests/urval.mjs, tests/jobb.json, #864)
tests/regionfokus.mjs fristående Playwright-kontroll av fokus från platskort till karta, 1280/400 px och reducerad rörelse (#1950); node tests/regionfokus.mjs <port>
tests/flodesmatning.mjs fristående mätning av flödesmotorn (bilder/s på dator och i mobilprofil, glob och Platt vy, #399); ingen kontroll
tests/fixtures/flodesprov.json PROVDATA för flödesmotorn (syntetiska värden, läses bara med ?flodesprov=1 som data/prov/flodesprov.json, som bara dev-bygget får, #399, #3868, docs/flodesmotor.md)
scripts/flodesprov.py     kopierar provdatan till dist/ bara för dev-bygget och kontrollerar att produktion inte får den (#3868)
scripts/provlage.py       slår på provlägen i dist/ bara för dev-bygget och kontrollerar att produktion inte får dem (#4458)
data/LICENSE          licens för data: CC BY 4.0
data/handelser/       händelserna, en redigeringsfil per period (fkr.json, 1-1499.json … 1946-1979.json, 1980-.json); här redigeras händelser (#394)
data/events.json      alla händelser i en fil, byggs av tools/dela_data.py ur data/handelser/; redigeras inte
data/watch-kanaler.json godkända kanal-id:n för valfria filmtips på händelser (#2619)
data/funfacts.json    fun facts (kopplade till händelse-id)
data/overraska.json     fun facts som Överraska mig hoppar över, med skäl (provläge, #4459)
data/missuppfattningar.json vanliga historiska missuppfattningar: påstående, vad källorna säger och ursprung (#838); visas i faktarutan för händelserna i `events`
data/platser.json          platser: kort om platsers historia med dagens gräns som kontur, följs i Fokus (#579); gränserna hämtas med tools/platser_gransar.py ur Natural Earth; källfilen: sidan läser listan data/genererat/platser.json och data/platser/gransen/ (#4255)
data/platser/gransen/  platsernas gränser, en fil per plats (<id>.json), skrivna av tools/dela_platser.py ur data/platser.json (#4255); redigeras inte
data/quiz.json        quizets tidsfrågor (Vad kom först?, Vad låg närmast?, #846); pekar bara på händelser med id, svaret räknas ur deras årtal; exclude: händelser som aldrig används i quizet (#4981)
data/resa.json        Tidsresenärens regelvärden och resmål (händelse-id, inga egna fakta, #472)
data/musik.json       musikutdragen i provläget Musik, ljudfiler i audio/musik/, klipps av tools/musik_in.py (#4723)
data/gestalter/       korten om gudar och gestalter, en fil per mytologi; namnen ligger i data/prova-vasen.json (#5598); schema i schemas/gestalter.schema.json
data/resa-ljud.json   språkspelets (#472) och språkvyns (#5558) ljudklipp, fylls av tools/ljud_sprak.py (ljudfiler i audio/resa/)
tools/ljud_sprak.py   hämtar språkspelets och språkvyns ljudklipp, körs av arbetsflödet Hämta språkljud (#472, #5558)
tools/punktskriftsfigurer.mjs   ritar de tre illustrationerna i turen om punktskriftens historia (#5599)
data/upptackt-europa.json Europa som hemregion i upptäcktsvyn, lyft från början (#872); byggs med tools/europa_dimma.py ur Natural Earth
data/perspektiv.json  I perspektiv: jämförelser med två led, värde och källa; kvoten räknas i js/perspektiv.js (#128)
data/bildlager.json   bildlager: tidsstyrda rasterbilder och deras källor, bland annat nattljus och istidens kust (#54, #1325)
data/teman.json        teman: namngivna urval av händelser som följs i Fokus (#398); innehåller temat Teknik (#105)
data/amnen.json        åtta Ämnen: visningsgruppering av kategorierna (#5054); schema schemas/amnen.schema.json, modul js/amnen.js
data/perioder.json    epoker i sju indelningar: människans förhistoria, Lgr22 (fem perioder), Nordens forntid (stenålder, bronsålder, järnålder enligt Historiska museet), antiken, industrialiseringen, jordbrukets början och tidiga högkulturer (sju regioner, #971), med årtal, källa och förenklingstext; epokknapparna i intervallformuläret läser den (#845, #965)
data/geologi.json     den geologiska tidsskalan: eon, era och period ur ICS-tabellen (2026-06), ålder som spann i miljoner år före nutid; läses inte av appen än (#1514)
data/forntida-kartsteg.json  kartstegen (Ma) i PaleoMAP PaleoCoastlines v7.3, byggd av tools/forntida_rotation.py --kartsteg-ut (#3778); läses inte av appen än
data/forntida-kust/       81 kustskivor (NNNMa.json) ur PaleoMAP PaleoCoastlines v7.3 för raden forntida-kust i data/bildlager.json (kind grund, domains geologic), skrivna av tools/forntida_kust_in.py; syns i jordens läge för alla (#51, #4659)
data/turer/jordens/pangea.json  turen om Pangea i jordens läge: steg med ma, källor, frågor och lärarfält (#1520)
data/turer/jordens/dinosaurernas-tid.json  turen Dinosaurernas tid i jordens läge: elva släkten ur data/jordens/slakten.json, trias till krita (#4702)
data/turer/jordens/fjaderdinosaurierna.json  turen Fjäderdinosaurierna: fem släkten med belagda fjädrar, borst, fjäderfästen eller fjäll (#4732)
data/turer/jordens/rekordjattarna.json  turen Rekordjättarna: fem av de största släktena, längd och vikt som uppskattningar (#4732)
data/jordens-bergskedjor.json  bergskedjornas mittlinje och bredd per kartsteg, spann och källor; byggd av tools/jordens_bergskedjor.py, inga höjder (#4720)
data/turer/jordens/bergskedjorna.json  turen Bergskedjorna i jordens läge: Appalacherna, Himalaya och Alperna reser sig, sju steg (#4720)
data/jordens/handelser.json  19 händelser i jordens historia: de fem stora massutdöendena (#53) och 14 övriga händelser, från månens uppkomst till senaste istidens maximum (#4515): tiden som spann i Ma, märkning, föreslagen orsak, källor; läses inte av appen än (#53)
data/jordens/slakten.json  54 släkten ur PBDB (36 från trias till krita och kambrium, 18 tidiga djur från ediacara till perm): spann i Ma, några fyndplatser av i dag, källor, byggd av tools/jordens_slakten.py; läses inte av appen än (#52)
data/intro.json       introduktionens steg och referenser till befintliga händelser/fun facts (#363)
data/uppdrag.json     elevuppdragen (Samtidighetsjakten): år, spann, antal världsdelar och texter (#741)
data/turer/           guidade turer: index.json (id, etiketter och en kort post per tur i meta, skriven av tools/tur_index.mjs; det enda som hämtas vid start) och en fil per tur, som hämtas när Turer-menyn öppnas eller en tur startar via länk (#47, #4247)
data/sources.json     källregister
data/citat.json       Dagens citat: original, egna översättningar och exakt plats i källan (#566, #2618)
data/ord.json         språklabbets ord på fem språk, grupperade efter ursprung med källa (provläge, #4200)
data/sprak.json       språken i Språkens historia: första och sista text, släktskap, möten och ensamma språk med källa (provläge, #4725)
data/humor/           humor.json: satirvarianter per händelse, bara sv och en, approved: true sätts av en människa (#924, #2623)
data/version.json     versionsnummer och länk till releaserna
data/affisch-a.json   godkända blad för affisch A: vilka händelser och källor år 1000 har (#2582, #2586)
data/licenses.json    genererat register över källornas licensuppgifter (#393)
data/borders.json     dagens landsgränser (Natural Earth)
data/land.json        grundkarta: Natural Earth 1:50m, färdigprojicerad SVG-path i 4096×2048
data/land-10m.json    finare kust: Natural Earth 1:10m, samma format; laddas först när utsnittet vid inzoomning används (tools/land_10m.mjs)
data/empires/         riken: index.json och en fil per rike, byggs med tools/riken.py ur Cliopatria
data/routes/          vägar och resor: index.json listar filerna, en fil per resa eller väg (#38)
data/genererat/       händelser och riken uppdelade i mindre filer som sidan laddar (#337), med en fil per språk ovanpå (#675), och platslistan platser.json med härledda fält (#4255); skrivs av tools/dela_data.py, redigeras inte
data/oversattning.json spärren mot oöversatta texter och registret över översättningar (#675); skrivs av tools/oversattning.py, publiceras inte
data/ortnamn-komplettering.json orter som Natural Earth saknar, med namn och punkt ur Wikidata (CC0), som tools/ortnamn.py lägger till (#1676); publiceras inte
data/textlangd.json   spärren mot långa faktatexter: sammanfattningar över 300 tecken per fil, som bara får minska (#1599); skrivs av tools/textlangd.py, publiceras inte
data/upptackt.json    upptäcktsvyn: perspektivrad, dimma och kartbilder (#101)
data/ortnamn/         ortnamn för regionvyn (#1643): en fil per plats med orter, grannländer och hav på fem språk ur Natural Earth; skrivs av tools/ortnamn.py, redigeras inte
data/vatten.json      sjöar och floder för platsens karta (#2699): Natural Earth 1:10m, public domain, banor i bildrymden 4096 × 2048; laddas först när platsens karta öppnas; skrivs av tools/vatten.py, redigeras inte för hand
tools/prototyper/kartovergang/  isolerat WebGL-experiment: glob ↔ befintlig Platt vy, förstudie #3817; körs från repots rot, publiceras inte
tools/hyde_forstudie.py förstudien om odlad mark och bete ur HYDE 3.2.1 (#8): hämtar ur DANS-zippen med Range-anrop, har en egen Deflate64-uppackare; kräver numpy och Pillow; utdata i data/utkast/hyde/ rensades i #3452
tools/hyde_odling.py  odlad mark ur HYDE 3.2.1 som grova rutnät (0,5°, fyra klasser) per tidssteg i data/hyde/ (#3451) och, med steget bilder, de åtta PNG-bilderna till bildlagret i images/lager/odlad-mark-*.png (#3452); bara standardbiblioteket; bygger på hyde_forstudie.py
tools/terrang.py      gör terrängskivorna (skuggad relief) för platsens karta ur Natural Earth Shaded Relief 1:10m (#2703); skivorna är raden "terrang" (kind grund) i data/bildlager.json
data/spridning.json   människans spridning: områden och vågor med platser ur händelser och Wikidata (#1094)
data/rymd.json        platser på andra himlakroppar (händelse, punkt på månen, källor) och månkartan, schema i schemas/rymd.schema.json (#1527)
data/rymd-banor.json schematiska banor runt jorden: Sputnik 1, Explorer 1, Mir, Hubble, ISS och Webb (bara kort), en källa per värde, schema i schemas/rymd-banor.schema.json (#3742)
data/moments.json     ögonblick (händelse, typ, längd, replay); typen animation har också scen, källor och texter (#4739); schema i schemas/moments.schema.json (#2605)
data/animationer/     animationernas mätvärden, en fil per händelse, hämtas när animationen spelas; schema i schemas/animation-track.schema.json (#4739)
data/vyer.json        grupperna och förvalen (förut förinställda vyer) i Lager (#357, #3468)
data/ui/              gränssnittets texter: sprak.json (språken, vem som översatte och granskade) och en fil per språk (#63)
data/religions.json   religioner som områden (statsreligion per rike ur Cliopatria) och faktarutor
data/religions-polities.json  rikenas områden per religion och period, laddas vid klick (tools/religioner_riken.py)
data/styles.json      bildstilar efter tidsålder och plats (ramar och promptar)
data/hyde/            odlad mark över tid ur HYDE 3.2.1 (#3451): odling-<steg>.json (längdkodade rutnät 720 × 360, klass 0–3) och odling-summor.json (summor mot artikelns tabeller, filstorlekar); skrivs av tools/hyde_odling.py, läses inte av appen än och publiceras inte (bildlagret byggs i #3452)
data/utkast/          utkast från massimport (draft), läses inte av appen; data/utkast/minne/ är utkast ur minnet som ska jämföras med källa med tools/kalla_hamta.py innan de flyttas (beslut 2026-12-01); hced.json byggs med tools/hced.py, bildkandidater/ med tools/bildkandidater.py och bildbatch/ med tools/bildbatch.py (granskningslistor, #2183) och fakta/ med tools/faktakandidater.py (#2583); program skriver bara hit (beslut 2026-11-22)
images/events/        bilder till händelser, <händelse-id>.webp, 800 × 600
audio/                ljudklipp till händelser, <händelse-id>-<n>.mp3, mono, under cirka 100 kB (#2407, beslut 2026-12-19)
audio/ord/            uttal till språklabbets ord, <ord>-<språk>.mp3, bara public domain, CC0 och CC BY (#4666)
images/arter/         bilder till artkorten: <id>-fossil.webp och <id>-tolkning.webp (märkt rekonstruktion) (#3728)
images/jordens/       bilder till släkten och händelser i jordens historia, <id>.webp, 800 × 600 (#3776); läses inte av appen än
images/vasen/         gamla bokbilder till provläget Väsen, med licens i data/prova-vasen.json; bara i bygget för dev (#5019)
images/licenses.json  genererat register över händelsebildernas licenser (#393)
images/karta/         kartbilder till upptäcktsvyn (public domain, ur gamla kartor) och terrängskivorna terrang-<plats>.webp för platsens karta (Natural Earth, #2703)
images/lager/         bildlagrens bilder: nattljus 2016 (NASA), istidens kust, en bild per modellsteg 10 000–80 000 år sedan (#1096), odlad mark ur HYDE 3.2.1, en PNG per tidssteg (#3452), och Ortelius världskarta 1570 inpassad på globen, 4096 och 2048 bildpunkter bred (#2694)
images/rymd/          månkartan i månvyn: LROC WAC Global Morphology Mosaic, 2048 × 1024 WebP (#1527)
images/incoming/      Rikards nya bilder, innan de konverteras
img/                  sidans ikon, markörernas symboler i icons/ och rikesflaggorna i flags/; delningsbilden img/delningsbild.png (og:image, #4358) tas med tools/delningsbild.mjs
img/icon-192.png, img/icon-512.png, img/icon-maskable-512.png, img/apple-touch-icon.png  manifestets ikoner och hemskärmsikonen, gjorda ur img/favicon.svg av tools/ikoner.mjs (Playwright, `node tools/ikoner.mjs`; `--kontroll` kontrollerar storlekarna); ändras favicon.svg körs skriptet om (#4359)
schemas/              JSON Schema för innehållsformaten, bland annat händelser, riken, turer, teman, platser, bildlager, rymden, Dagens citat (#2616) och religionerna med tro utan stat (#2615)
tools/                hjälpskript som körs för hand; tools/license_manifests.py genererar licensmanifesten, och dela_data.py körs efter ändring i data/handelser/, empires/index.json eller data/platser.json (den kör också tools/dela_platser.py, #4255)
docs/                 dokumentation: produkt (vision, användare, användningsfall, UX, granskningslinser i docs/produkt/), arkitektur, datamodell, beslutslogg, källarbete, bildpromptar, publicering (DEPLOYMENT.md), besökarnas förslag (feedback.md), externa granskningar (granskningar/)
scripts/              build-site.sh kopierar webbplatsens filer till dist/ och kör validate-site.py (publicering, ingen kodändring); pages-function-check.sh startar formulärets funktion som Cloudflare (#663); kontrolltackning.mjs bevisar att varje webbläsarkontroll ligger i exakt ett CI-jobb (#864)
.orchestra/           dirigenten och orkestern: project.md (projektets policy) och shared/ (fäst version, redigeras inte)
```

Nya lager läggs i `js/layers/`, ny UI i `js/ui/`, ny data i `data/`. Uppdatera filstrukturen i README.md när den ändras.
