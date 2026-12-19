# Lägesväxlaren och jordens tidslinje i nivåer (#1517)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen i #1517 och skissen i issuet följdes (växlare i huvudet, brödsmulor som knappar, segment per nivå, stor avläsning; svenskan först, översättningarna i samma pull request).

**Datum:** 2026-12-19 · **Del av:** #1517, #1516, #397 · **Ändrar inget för besökare:** `GEOLOGIC_ENABLED` är `false`; växlaren och nivåerna finns bara i den dolda förhandsvisningen `?geologi=1`.

## Beslut
1. **Lägesväxlaren** (`js/ui/mode-switch.js`, två knappar i huvudet: "Människans historia" och "Jordens historia", `aria-pressed`) byter domän med `store.setDomain` och ber adressen skriva en egen post i historiken (Bakåt går tillbaka till det andra läget). Jordens läge öppnas på tiden det hade senast (först 66 miljoner år sedan). Den monteras bara när förhandsvisningen är på (senare: när `GEOLOGIC_ENABLED` är på).
2. **Förhandsvisningen startar i människans läge.** Bara en länk med `&ma=` i frågesträngen eller `#d=geologic` startar i jordens läge. Tidigare öppnades `?geologi=1` alltid i jordens läge; det ändras nu, eftersom växlaren finns.
3. **Stor avläsning i huvudet** ("cirka 150 miljoner år sedan", avrundad som förut av `formatMa`) i samma typsnitt som årtalet. Texten i reglaget är kvar för skärmläsaren (`aria-live`). Smal skärm: växlaren och avläsningen ligger under kontrollraden.
4. **Nivåer.** Brödsmulan "Jordens historia › Fanerozoikum › Mesozoikum › Jura" är knappar (minst 44 px). Ett tryck på en nivå visar den nivåns barn som segment: Mesozoikum visar Trias, Jura och Krita med bredd efter längd i tid; hela jorden visar de sex segmenten som förut. En enhet utan barn (en period) visas som ett enda segment. Reglaget spänner över nivåns tid, med start och slut som text under ("Tidsspann: cirka 252 miljoner år sedan → cirka 66 miljoner år sedan"). Nivån som visas är markerad med färg och understrykning och `aria-current`.
5. **Farten följer nivån** som visas (eon, era eller period), inte den finaste nivån för tiden (`GeologicPlayer.setLevel`).
6. **Stegen och uppspelningen går över nivåns gräns:** vyn följer med till grannen på samma djup (`keepView` i `js/jordens-skala.js`; Mesozoikum → Kenozoikum, Jura → Paleogen). Bara jordens egna ändar (4 600 och 0 miljoner år) stänger stegknapparna.
7. **Smala segment** skriver namnet på höjden (Hadeikum, Kvartär; i 400 px även de medelsmala) så att inga etiketter ligger över varandra; hela namnet står i `title`.
8. **Kartan bara för fanerozoikum.** För tid före cirka 540 miljoner år säger raden under reglaget varför kartan saknas ("Karta finns bara för fanerozoikum, de senaste cirka 540 miljoner åren; för äldre tid saknas den eftersom kartkällan inte räcker längre bakåt").
9. **Lager** visar redan avstängda lager med förklaring ("Gäller inte jordens historia", #3779); inget nytt behövdes.

## Inte med här
- **Kartbilderna** (#51): globen visar fortfarande dagens kust under jordens tid, och raden "Kartan visar just den här tiden" talar därför för mycket i förhandsvisningen. Märkningen "Rekonstruktion" och teckenförklaringen byggs i #1518 och raden om kartsteget ses över där.
- **Översiktsraden** (hela jordens historia på en rad, människans tid utmärkt) är #1519.
- **Rekommendation till DasKrokodil:** `GEOLOGIC_ENABLED` slås på först när kartbilderna (#51) och märkningen (#1518) finns.
