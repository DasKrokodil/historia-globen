# Meny i två nivåer: Samtidigt och Turer synliga, resten i Meny (#4261)

Datum: 2026-12-21. Gäller issue #4261 och granskningspunkterna L-02, L-03, L-05, L-06, L-09, L-16 (och S-04).

## Beslut

Toppraden har bara fyra saker, i alla skärmbredder: **Samtidigt** (med Händelser-växeln, #4202), **Turer**, **Meny** och **språk**. Allt annat ligger i en enda meny, i två nivåer. Mer-menyn på dator och Meny på mobil är därmed samma meny.

```
Meny
  Karta    Glob, Platt karta, Gammal karta, Jämför två tider
  Visa     Lager, Teman, Sök
  Hjälp    Hjälp, Kom igång, För lärare
  Om       Om projektet, Källor, Inställningar, Om dina uppgifter, Dagens citat
  Dela     Dela, Lämna förslag, Bjud på en kaffe
  ----
  Börja om (frågar först: Ja / Avbryt)
```

- **Dator:** de fem grupperna står öppna med rubrik, i två kolumner. **Mobil (upp till 760 px):** sex rubriker (fem grupper och Börja om) där en grupp fälls ut i taget (L-16).
- Grupprubrikerna Vy, Stil och Utforska är borta (L-09).
- **Namn:** Upptäcktsresor som kartstil heter nu **Gammal karta** (lagret heter fortfarande Upptäcktsresor), Sök och följ heter **Sök**, Jämför heter **Jämför två tider** i menyn. Meningen om att Teman finns under en egen knapp är borta ur Sök (L-03). Fliken Teman i sökningen finns kvar tills DasKrokodil beslutar annat, så att ingen funktion försvinner.
- **Börja om** ligger sist och avskilt och frågar först (L-05). Det ersätter "Den frågar inte" från 2026-12-12 för just det här knapptrycket.
- **Dagens citat** ligger kvar under Om: citatremsan kan stängas för gott (#3649) och menyvalet är då enda vägen tillbaka (L-06 ber om att det flyttas ut ur "Läs mer", vilket sker).
- **Jämför** nås i alla fönsterhöjder. Regeln som dolde knappen under 600 px höjd är borttagen (stänger #4341).
- **Lager och Teman** är låga ark i stående mobil, högst 45 % av höjden, med globen synlig ovanför (S-04).
- Ytregeln (`js/surfaces.js`) gäller som förut: på dator stänger menyn läsrutan, på iPad och mobil visas en ruta i taget.

## Inte med

- Hjälp och Kom igång som flikar i ett enda menyval (L-05, T-09): de är två val under Hjälp.
- "Skicka förslag" som nytt ord för Lämna förslag: hör till #4355.
- Årtalet uppe till vänster på iPad (L-10, valfritt).
- Expertgranskning av ux-tillganglighet och språkexperterna gjordes som egen genomgång, inte av egna agenter (inget agentverktyg fanns i den här körningen).
