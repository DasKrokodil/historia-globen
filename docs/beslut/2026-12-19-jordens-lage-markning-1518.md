# Märkningen av kartan i jordens läge: Fynd, Rekonstruktion, Omstritt (#1518)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805) och hans beslut 2026-11-14 på #1518 (tre nivåer med text, förbjudna formuleringar, dagens kust som referens); rekommendationen följdes. Skissen i 400 px med simulerad färgblindhet kunde inte visas för DasKrokodil före bygget i det här passet: i stället är märkningen byggd så att den inte kan bero på färg (streckad kant, text), och den prövades med en färgblindhetsfilter-skärmbild i 400 px. DasKrokodil ser den i förhandsvisningen `?geologi=1&ma=150` innan jordens läge slås på.

**Datum:** 2026-12-19 · **Del av:** #1518, #1516, #397 · **Ändrar inget för besökare:** `GEOLOGIC_ENABLED` är `false`.

## Beslut
1. **Märkningen står alltid** i huvudet under den stora avläsningen, med streckad kant (formen visar att det inte är en observation, inte bara färgen): "Globen visar dagens kust, inte hur jorden såg ut då. Kontinenterna låg på andra ställen. Kartor för jordens tid är under arbete." Den ersätter raden "Kartan visar just den här tiden", som påstod för mycket så länge globen ritar dagens kust (kartbilderna är #51).
2. **När kustkartorna finns (#51)** ersätts texten av grundkartans egen märkning (`label`, rubrik och osäkerhet i `data/bildlager.json`, #1420) med issuets föreslagna text: "Rekonstruktion. Kust enligt Kocsis & Scotese, PaleoMAP PaleoCoastlines v7.3, CC BY 4.0. Visar högsta havsnivå under skedet; läget i öst–väst är osäkrare än i nord–syd; andra modeller ger andra lägen." Den texten ligger då i datan, inte i koden, och översätts i #51:s pull request.
3. **"Om kartan"** (hopfälld details under reglaget, 44 px sammanfattning) är teckenförklaringens textalternativ: de tre nivåerna som text (Fynd = en hel markör och "här har fossil hittats", aldrig "här levde", åldern som spann; Rekonstruktion = en modells uppskattning, streckad eller tonad, med modellens namn och version; Omstritt = "Källorna skiljer sig"), att fossilfynd inte visas i den här versionen, att en fyndkarta visar var man har grävt och att avsaknad av fynd inte betyder att inget fanns, hur åldrar anges (cirka N miljoner år sedan, ICS-tabellens version) och var kustlinjerna kommer ifrån (Kocsis och Scotese, PaleoMAP PaleoCoastlines v7.3, CC BY 4.0; öst–väst osäkrare än nord–syd).
4. **Stegraden** ("Kartkällan har ett kartsteg för just den här tiden", "Närmaste kartsteg i källan: N", och förklaringen att kartor bara finns för fanerozoikum) flyttas in i "Om kartan" och talar om källans steg, inte om vad globen visar.
5. **Förbjudet i all text** (följs i alla fem språk): "här levde", "inga fynd" som "fanns inte", täthetskartor utan texten att de visar var man har grävt, orsaker till utdöenden som fakta (de skrivs "föreslagen orsak" när fynd och utdöenden kommer).

## Källor
Texterna om kustlinjer och åldrar kommer ur `data/sources.json` (`paleocoastlines-v7-3`, Kocsis & Scotese, CC BY 4.0, kontrollerad 2026-12-11) och `data/geologi.json` (ICS-tabellversion 2026-06, CC BY 4.0). Påståendet om öst–väst kommer ur issuets förslag på märkning (designunderlaget 2026-11-14).

## Prov
Webbläsarkontrollen "jordens läge: märkningen av kartan …" (dator och 400 px): märkningen syns med streckad kant för tid med och utan karta, "Om kartan" är hopfälld och innehåller de tre nivåerna, källan och ICS, och påstår inte "här levde".

## Inte med här
- Fossilfynden och omstridda poster (#52): inga fynd visas, så märkningen Fynd och Omstritt är bara förklarad, inte ritad.
- Märkningen på affischen och i Platt vy när en rekonstruktion visas hör till #51 (grundkartans `label` går redan till affischen, #1420).
- Granskning av `forhistoriker`, `ux-tillganglighet` och `larare` sker i batch före release (beslut 2026-11-23).
