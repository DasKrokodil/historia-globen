# Ändringar mot den rena kopian (p0-forsiktig)

Kopian är gjord av arbetskopia av main 0aeb1e00 (index.html, js/, css/, favicon.ico, manifest.webmanifest). Mapparna data, vendor, fonts, images, img och audio är symlänkar dit; ingen fil i data/ är ändrad. Varken wt eller repot är rört. En orörd kopia av de tre ändrade filernas ursprung ligger i (arbetsmapp fas 3, ej incheckad) p0-orig-for-diff/ (index.html, js/, css/).

## Ändrade filer

1. index.html: två rader. En `<link rel="stylesheet" href="css/koncept.css">` efter css/style.css, och `<script type="module" src="js/koncept/forsiktig.js">` efter js/main.js. Inget annat i markupen är ändrat.
2. js/main.js: tre rader efter `await address.start();`: `window.__koncept = { app, panel, layers, timeline, ff, store, data };` och en händelse `koncept-redo` som tillägget väntar på. Ger tillägget åtkomst till appens delar; ingen annan logik rörd.
3. css/style.css: orörd.

## Nya filer

4. css/koncept.css (151 rader). Läses efter style.css. Innehåll: (a) formspråk A: `--f-mono` pekar på Instrument Sans, IBM Plex Mono bara för årtal, tidsskala, hoppa-fältet och mått; 8 px hörn och en skugga på korten; (b) slaktlistan som `display: none !important` på id och klass (Händelser-växeln, Turer, Samtidigt-knappen, Lager, Teman, Karta-gruppen, Kom igång, För lärare, Dagens citat, Dela, kaffe, Börja om, gruppknappar och rubriker, Börja här, citatraden, teckenraden, stegknapparna, hastighet, skalval, Visste du?-märkena på tidslinjen, kategorirader, Sök-flikar och sorteringsrader, skalnoten och kartnoten); (c) toppraden och den platta Meny; (d) temaraden, temaarket och dess rader; (e) golvet: Hoppa till år rullar och ryms i liggande telefon, Större text-klassen, Visste du?-kortet ovanför tidsraden och med läsbar text i stängt läge, handtag 44 px; (f) ett faktakort: alla `.detail-card[class*="frame-"]` får samma mörka panel, kantlinje och skugga (99 procents täckning, så att Chromium inte släpper globens canvas bakom kortet, samma lösning som #4213); (g) källraden i faktarutan.
5. js/koncept/forsiktig.js (267 rader). Gör: åtta teman (TEMAN, med kategorier och lager) och temaarket; Välj ett tema-knappen och statusraden under den (antal nära året, Gå till närmaste); första-besöksmeningen (localStorage hg-koncept-vad-sett); Sök-knappen flyttas ut ur Meny till toppraden; Meny får raderna Språk (den riktiga språkväljaren flyttas in) och Större text (localStorage hg-koncept-stor); Tillbaka stänger översta ytan (pushState vid öppnad yta, popstate fångas före adressens lyssnare, adressens flush körs först); fokusfälla i dialogerna Källor, Hjälp, Inställningar, Om, Integritet, förslag, intro och temaarket; Visste du?-kortet fälls ihop på mobil och uppspelningen pausar inte vid nya kort; faktarutans källrad (details med review-badge) flyttas upp under datumet.
6. skript/ (lib.js, lib2.js, mat.js, bevis.js, vikt.js, t_golv.js, t_play.js): mät- och bevisskript (Playwright, NODE_PATH=/opt/node-tools/node_modules).
7. bevis/: skärmbilder (mobil 400 x 800 och dator, högst 1000 px breda) och bevis-resultat.json, mat-slut-mobil.json, mat-slut-dator.json.

## Ny UI-text som behöver översättas (i prototypen bara på svenska)

Välj ett tema; Tema: {namn}; de åtta temanamnen (Makt och riken, Krig och fred, Tro och berättelser, Handel, resor och upptäckter, Människan: ursprung, vardag och lek, Jorden och himlen, Idéer, konst och språk, Uppfinningar och hälsa); Samtidigt: alla teman; Allt på en gång, med Visste du?-korten; {n} händelse/händelser i temat nära det här året; Inga händelser i temat nära det här året.; Gå till närmaste: {år}; Antalet är händelser i datan. Varje händelse har en källa; öppna en händelse och tryck Källor.; Större text; Språk:; Sök (som toppknappens text); Stäng. Kategorinamnen i temaraderna kommer ur appens egna kategorilista (redan översatta).
