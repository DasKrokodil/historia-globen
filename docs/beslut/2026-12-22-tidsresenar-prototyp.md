# Tidsresenären: en prototyp av ett tidsresenärsspel (2026-12-22)

**Beslut (DasKrokodil):** bygg en liten prototyp, en resa på 10–15 minuter, för cirka 10 år och uppåt. Resespelet för 7–8 år (beslut 2026-11-02) står kvar vid sidan av. Underlag och jämförelse med andra spel: #472.

**Så byggs den:**
- Nås bara med adressen `?prova=resa`, inte från menyn, tills den är utvärderad. Den fungerar bara på dev och aldrig i produktion ([provläget](2026-12-23-provlage-pa-dev-aldrig-i-produktion.md)).
- Resmålen är ett urval händelse-id:n i `data/resa.json`. Frågor, priser och stämplar räknas fram ur händelsernas årtal och platser, så inga nya fakta skrivs.
- Loop: landa, svara på ett jobb (när är du, eller vad hände samtidigt), betala ett hopp. Samtidigt på en annan världsdel är billigast.
- Målet är stämplar från 4 världsdelar och 3 tidsåldrar och sedan hem. 
- Bara topplistan sparas, i webbläsaren.

**Utseende (önskemål DasKrokodil 2026-12-22, ”i stil med Backpacker”):** en resedagbok i pergament med pass och stämplar, vykort med händelsens befintliga bild och resmål som biljetter. Egen grafik och egna färger ur sidans tema; inget kopieras från Backpacker.

**Småspel (önskemål DasKrokodil 2026-12-22: roliga småspel, och man vet inte vilket uppdrag som väntar):** sex jobb lottas vid landningen (tid, samtidighet, tidsordning, kurir på en karta, vykortspussel och bildmemory), aldrig något av de två senaste. Alla räknas ur befintlig data.

**Fler spel (samma dag, efter en granskning i rollen speldesigner):** laserlabyrinten Ljusarkivet, språk på ljudklipp (bara två språk finns än), språk på citat och sant eller rykte. Ett spel lottas bara om det går att spela på platsen, så att årtalet inte avslöjar svaret.

**Temajobb och mynt (beslut DasKrokodil 2026-12-22):** varje landning lottar en roll (arkivassistent, kurir, budbärare, fotografhjälp, tolk, reporter) med briefing (händelsens sammanfattning), två frågor (när är du, före eller efter) och ett småspel. Tidsenergin är ersatt av mynt: rätt svar och småspel ger lön, biljetter kostar, ledtråd och försäkring kan köpas. Tomt på mynt ger ett extrajobb i stället för att resan tar slut.

**Souvenirhandel och yrkesintyg (beslut DasKrokodil 2026-12-22):** en marknad efter varje jobb, priser per världsdel, väska med tre platser. Två lyckade småspel i samma roll ger intyg och ett mynt extra i lön. Souvenirerna är påhittade spelföremål utan historiska påståenden.

**Hemresa, poäng och stad (beslut DasKrokodil 2026-12-22):** målet är att samla fem delar till tidsmaskinen och resa hem. Man gissar året själv, väljer på en stadsskärm, sover före hoppet och får poäng och topplista (bara i webbläsaren, `hg-resa-top`). Se förlagan i `docs/forstudier/2026-12-22-tidsresenaren-ideforlaga.md`.

**Efter provspelet (beslut DasKrokodil 2026-12-23):** hemresan kräver både maskindelar och passets stämplar, försäkringen är borttagen, pussel och memory kan misslyckas, och spelet har fått tidshopp, egna ikoner, färg per tidsålder och egen ljudknapp.

**Inte med än:** ledtrådar som löses i tidslinjen och sparat pass.
