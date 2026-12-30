# Beslut 2026-12-30: Religion får underämnena Religioner och Mytologier

Del av #5485. Gäller den nya sidan (ämnesarket) och väsenlistan. Ändrar [2026-12-28-vasen-under-kultur.md](2026-12-28-vasen-under-kultur.md) för gudarna och hjältarna.

## DasKrokodils ord (ordagrant)

> "Ja, gör som rekommenderat. Skapa även issues för resterande mytologier som inte är byggda än. Jag är nöjd med piloten."

Det var svaret på frågan om Religion ska få två underämnen (Religioner och Mytologier) och om gruppen i Väsen ska heta Mytologi och tändas av Religion.

## Vad som gäller

- Ämnet **Religion** har två underämnen bakom pilen i ämnesarket: **Religioner** (samma lista som förut) och **Mytologier** (Grekisk och Nordisk, var och en med Spela som startar turen).
- Gruppen **Gudar och hjältar** i väsenlistan heter nu **Mytologi**.
- Gudarnas figurer tänds av ämnet **Religion**. Folktron (Näcken, troll, Yeti med flera) tänds som förut av **Kultur och arkitektur**.

## Val

- **Listan över mytologier** ligger i `data/amnen.json`, i fältet `mytologier` på ämnet Religion: `id`, `namn` på fem språk och `tur` (turens id i `data/turer/index.json`). En ny mytologi är en ny rad där, när dess tur finns. Schemat och `scripts/validate-site.py` kontrollerar raden. Turregistret genereras ur turfilerna och får inget nytt fält.
- **Egen rad i Lager.** Lager har nu **Mytologi** bredvid **Väsen ur folktro**, så att de kan tändas var för sig. Raden är av från början på den nya sidan, som väsen. Har man själv kryssat i Väsen får man kryssa i Mytologi också för att se gudarna.
- Listan över väsen går att öppna när någon av de två raderna är på, och visar båda grupperna. **Visa på globen** tänder den rad som figuren hör till.

## Min tolkning (inte hans ord)

- De två turerna står nu under Mytologier och inte längre bland turerna i Kultur och arkitektur, så att de inte står två gånger.
- Meningen i turernas första steg om var sammanfattningen finns säger nu "slå på Mytologi".
- Knappen heter **Spela**, som för religionerna.
