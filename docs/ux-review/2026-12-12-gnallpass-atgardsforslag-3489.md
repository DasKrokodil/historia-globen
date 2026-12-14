# Gnällpasset: kodverifiering och förslag till åtgärder (#3489)

Datum: 2026-12-12. Granskare: `ux-tillganglighet` (läste koden på `main` `671491cee` och mätte i Chromium: dator 1440, iPad 810, iPhone 13 390, Android 360). Underlag: [sammanställningen](2026-12-12-gnallpass-3489.md). Inget är ändrat i koden. Märkning: **B** bekräftad i kod eller uppmätt, **D** delvis, **T** testartefakt eller missförstånd, **H** hypotes (inte verifierad).

## Svar på frågan om öppna fönster
Ja, det var ett riktigt problem, men det finns redan ett stängregister (`js/surfaces.js`, #894/#1323) och det är bra. Det som brister är luckor i det:
1. **Hjälp hamnar under Samtidigt-panelen** (z-index 14 mot 15; en dialog stänger inte sidopanelen). Vid 1440 px täcks Hjälpens övre 280 px, rubrik och kryss. **B**, inte testartefakt.
2. **Escape i Platt karta stänger Platt karta fast en meny är öppen**: listan `OVERLAY_IDS` saknar `lang-menu`, `tour-menu` och Mer/Meny. Mätt: Escape med Språk, Mer eller Turer öppna ger Glob. **B**.
3. **Kryss saknas på dator och iPad för Lager, Sök och följ, Turer** (`.menu-x` göms över 761 px, och iPad 810 px räknas som dator). På mobil finns de (44 px). **B**.
4. **Bara Lager visar att knappen är öppen** (`#btn-layers[aria-expanded="true"]`). **B**.
5. Dialoger stänger inte sidopanel eller kort: Samtidigt + dialog + Visste du?-kort var öppna samtidigt (mätt). Visste du?-kortet, faktarutan, Följ-bandet och Hela jorden-rutan ligger utanför registret.

## Verifiering per klase (urval; hela tabellerna i agentens rapport, sammanfattade här)
- **A Öppet och stängning:** kryss saknas **B** (dator/iPad); paneler över varandra **B**; Hjälp bakom annan ruta **B**; Escape byter vy **B** (men "Escape finns inte på telefon" **T**); knappen visar inte öppet **B**; Visste du? kommer tillbaka **D** (vid kortbyte, inte efter aktivt val; ihopfällt kort sparas); "–" utan text **B**.
- **B Oklara knappar/ord:** Affisch **D** (laddar ned en A4-PNG utan besked; texten är 53 px i en 42 px knapp, alltså klippt); ramknappen **D** (är "Återställ kartan", läses som helskärm); "−" **B** (blir inte inaktiv vid minimal zoom); Mer-menyn 17 val **B**; Börja om nollställer inte allt **B men avsiktligt** (lämnar lager, förval, stil, filter, hastighet, Platt/Glob; namnet lovar mer); Samtidigt-siffran **D** (se nedan); regionsiffrorna **T/D** (de summerar rätt, flikarna räknar pågår + nära); BETA/BÊTA **T/D** (rätt stavning per språk, märket förklaras inte); Tillbaka efter flera hopp **B som avsikt** (en nivå, 20 s, WCAG 2.2.1).
- **C Text:** Hjälpens steg 4–5 har piltangenter och Home/End för alla enheter **B**; "Fönstret är bredare än det globen visar" och Cliopatria **B**.
- **D Täthet:** kluster zoomar ×2 i stället för lista **B**; etiketter i Alla händelser **H** (ej mätt).
- **E Av sig själva:** Kom igång hoppar **D** (steg 1 säger det, men året byts när dialogen öppnas); ▶ byter ikon **T/D** (ikon och etikett byter, men knappen är fylld i båda lägena); uppspelningens pauser **B som avsikt** (#1867).
- **G Träffytor:** "tidslinjen 12 px" **T** (spåret är 48 px, bara linjen är 12); kryss 30×30 (Samtidigt, Hjälp, Förslag, `detail-close`) och klusterknappar 28×28 **B**.
- **"en tiondel ≈ 71 år":** visas vid årsbyte i 5 s, 12 px mono, en rad, avklippt. Samma fynd som U-04 i #3394, fortfarande öppet. **B**.
- **Samtidigt-siffran:** antal händelser som pågår exakt valt år, räknas om vid varje ändring. "–" visas när lagret Händelser är av, vilket är fallet vid varje första besök (startförvalet Visste du?). Märket förklarar inte detta. **B**.

## Gemensam stängregel (rekommendation: delat beteende, inte per panel)
1. **Registret är enda sanningen:** byt de tre handskrivna `OVERLAY_IDS` (`main.js`, `focus.js`, `region.js`) mot registrets `anyOpen`; `CLOSES.dialog` stänger även sidopanel och kort; lokala Escape-lyssnare flyttas till central Escape.
2. **Kryss och öppen-stil i CSS:** `.menu-x` på alla bredder; en regel `.chip-btn[aria-expanded="true"]`; kryss minst 44 px på mobil.
3. **Ett prov som håller regeln:** går igenom alla anmälda ytor och kontrollerar synligt kryss, Escape, `aria-expanded` och att ingen ruta täcker en annan öppen rutas kryss.

| Sort | Exempel | Regel |
|---|---|---|
| Rullgardin | Mer/Meny, Språk, Hoppa till år, Lager, Sök och följ, Turer, (Teman) | knappen fylld + `aria-expanded`; stänger med knappen, ×, Escape, tryck utanför; högst en åt gången |
| Sidopanel och kort | Samtidigt, händelse-, plats-, rike-, religionskort | × (44 px mobil); Escape stänger det översta; tryck på kartan stänger inte (avsiktligt); smal skärm högst ett |
| Dialog och ark | Hjälp, Källor, Om, Citat, Inställningar, För lärare, Förslag, Kom igång | ×, Escape och "Stäng" längst ned för långa texter; överst och stänger rullgardiner, sidopanel och kort; en åt gången; tryck utanför stänger utom formulär och Källor |

Undantag med skäl: Visste du?-kortet är innehåll (ska ha läsbart "Dölj" och inte återkomma efter aktivt val); Följ-bandet och tur/lektion är lägen (synlig utgång); "Länder och landskap här", Hela jorden-rutan och teckenförklaringar har eget "Dölj". Ingen ny mekanism behövs: 22 ytor är redan anmälda.

## Avgränsning mot pågående arbete
- **#3465** (Teman-knapp): lägger en ny rullgardin; måste följa stängregeln (registrerad yta, ×, Escape, öppen-stil, ingen ny `OVERLAY_IDS`-rad).
- **#3466** ("Just nu"): löser delvis hem (E/F) men rör årtalsrutan; "Återställ vyn" och befintliga "Börja om" måste bli **en** funktion (beslut D4).
- **#3467:** löser temat helt (förvarning, återställning); mönstret kan återanvändas för Följ land/rike/krig, Kom igång och Visste du?-hoppet.
- **#3468:** löser delvis namnen; kvar: "Lager" som knappnamn, Upptäcktsresor som stil kontra lager, Börja om, Affisch, BETA, Tur/Lektion.

## Paket i rekommenderad ordning
**Snabba vinster utan beslut**
- **P1 Stängregeln del 1 (buggarna), medel.** `CLOSES.dialog` stänger sidopanel/kort; `OVERLAY_IDS` ersätts; `.menu-x` på alla bredder; kryss 44 px; prov "stängregler". Acceptans: skriptet visar 0 anmälda ytor utan synligt stängsätt; Escape i Platt med Språk, Mer, Turer öppna lämnar Platt kvar (3 av 3); Hjälps kryss går att klicka med Samtidigt öppen; alla kryss på 390 px minst 44×44.
- **P2 Små rättningar, liten.** "−" inaktiv vid minimal zoom; ramknappen får tydlig etikett ("Hela världen"); Affisch får plats på knappen och ett besked när nedladdningen startar (nya texter på fem språk). Acceptans: ingen klippt knapptext vid 360 px; besked efter Affisch.

**Kräver ja från DasKrokodil**
- **P3 Stängregeln del 2 (utseende), medel.** Beslut D1: alla rullgardinsknappar får samma fyllda stil som Lager när de är öppna? Rekommendation ja (alternativ: tunn ram/understrykning, eftersom fylld stil kan förväxlas med valda lägen som Glob/Platt).
- **P4 Samtidigt första gången, medel.** Beslut D2: **a)** behåll, men "Slå på Händelser" blir en tydlig knapp i panelen och märket får text ("av") i stället för "–"; **b)** Samtidigt slår på Händelser själv. Rekommendation **a** (b ändrar lager tyst, det personorna klagar på). Flytta förklaringsraden intill flikarna.
- **P5 Ord och mikrotext, medel, fem språk.** Beslut D3: ta bort eller skriv om "en tiondel ≈ N år" ("Här går tiden snabbare"); "Fun facten: källkontrollerad" → "Källkontrollerad"; "–" på Visste du? får texten "Dölj"; BETA förklaras i språklistan; Cliopatria får en halvmening; "Fönstret är bredare än …" skrivs om; Börja om ut ur "Lär dig". Orden föreslås i eget issue och DasKrokodil väljer.
- **P6 Hjälp i två nivåer och Mer-menyn, medel, fem språk.** Tre korta steg; tangentbordsraderna bara på dator (`hover:hover` + `pointer:fine`); steg 5 och ordlistan under "Mer om tidslinjen". Mer-menyns 17 val grupperas bättre. Acceptans: Hjälp på 390 px rymmer tre steg utan rullning.
- **P7 En gemensam återställning, medel, efter #3466.** Beslut D4: "Återställ vyn" nollställer år (med Tillbaka), kamera, fokus, lager och förval, filter, Upptäcktsresor och hastighet; lämnar språk, Glob/Platt och Inställningar; låst i tur och lektion. "Börja om" tas bort eller byter namn, så det finns en återställning. Acceptans: efter återställning är läget lika med ett första besök; förstagångsbesökare hittar hem på högst 2 handlingar.
- **P8 Täckande kort och täthet, stor, efter prov med människor och efter #3466.** Visste du?-kortets bilder täcker text på mobil, kluster som lista, etiketter, årtal som bryts.

## Gör inte
Låt inte tryck på kartan stänga Samtidigt; slå inte på Händelser tyst; ta inte bort Tillbaka-raden eller dess 20 s; ändra inte BETA/BÊTA till samma stavning; ändra inte tidslinjens ojämna skala (förklara den); lägg inte kryss automatiskt i alla ytor i första omgången; dubblera inte #3465–#3468.

## Prova med riktiga människor först
P4 och P5 (5 förstagångsbesökare, 3 på telefon), P8 (täthet är ej mätt), skärmläsare och tangentbord för rullgardinsmönstret (ingen har provat).

## Om bara tre hinns
1. **P1** (riktiga buggar, utan beslut). 2. **P5 delvis:** "en tiondel ≈ N år" och "–" på Samtidigt (mest upprepade fyndet i båda omgångarna). 3. **P7** tillsammans med #3466 (en återställning; 5 av 6 litar inte på "Börja om").

Mätskript och skärmbilder fanns i granskarens arbetsmapp (`probe/stang.cjs`) och är inte incheckade; skriptet kan vara grund för "skriptet i #3489 del 2".
