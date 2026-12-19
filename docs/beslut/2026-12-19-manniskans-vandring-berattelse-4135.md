# Människans vandring som berättelse (#4135, förslag 1 och 3)

**Beslutat på delegerat ok: DasKrokodil 2026-12-19 (nattkörningen, uppdraget #4135); rekommendationen följdes.** Inget nytt format, ingen ny kategori, inget nytt beroende. Förslag 2 i issuet (Spridningen ur Lager-listan) byggs inte.

## Rekommendation (som följdes)
1. **Förslag 1: Spridningen slås på av turen.** Alla steg i `data/turer/manniskans-vandring.json` har `layers: ["events", "spread"]`. Turmekanismen slår på stegets lager och stänger alla andra lager som turen styr, och lagren återställs när turen lämnas. Det var redan så turer fungerar, så ingen kod ändrades. Provat i 400 px: med Stater och områden, Krigsområden, Religioner, Nattljus och Istidens kust på före turen var bara Händelser och Människans spridning på under turen, och alla fem var på igen efter "Lämna turen".
2. **Förslag 3: berättelsen börjar med de första människorna.** Turen har nu 13 steg i fem kapitel (förut 8 i tre): *De tidiga arterna* (neandertalare, denisovaner), *Ut ur Afrika* (Qafzeh och Skhūl, Al Wusta), *Människor i flera delar av världen* (Panga ya Saidi, Tam Pa Ling, Blombos, Madjedbebe, Ranis), samt de gamla kapitlen om grottkonst, Amerika och jordbruket. Varje nytt steg bygger på en redan kontrollerad händelse i `data/handelser/` (texten är händelsens egen sammanfattning på alla fem språk, ingen ny fakta). Status per steg: `belagt` eller `omtvistat` (Qafzeh/Skhūl, Madjedbebe, White Sands och Monte Verde är omtvistade).
3. **Källor.** Varje steg pekar på öppnade källor i `data/sources.json`. Öppnades 2026-12-19: Nature (Sümer 2025, Ranis), Nature (Martinón-Torres 2021, Panga ya Saidi), Nature Communications (Jacobs 2025, denisovaner; Freidline 2023, Al Wusta och Tam Pa Ling), Wikipedia (Denisovan; Skhul and Qafzeh hominins, ny post `wp-skhul-qafzeh-hominins`). **Harvati & Reyes-Centeno 2022 gick inte att öppna** (reCAPTCHA och 403 från alla speglar); Qafzeh/Skhūl-steget förlitar sig därför på den redan kontrollerade händelsen och på korskontrollen mot Wikipedia, högst `source-checked`.
4. **Inga fler steg än källorna räcker till.** Lucy, Jebel Irhoud, Omo Kibish, Misliya och Homo naledi är utelämnade: de ligger före tidsreglagets golv 100 000 f.Kr. (beslut 2026-11-10, #1088) och kan inte visas som tursteg (ett steg före golvet visades som "100 000 f.Kr."). De nås via "Äldre fynd" (#3726).
5. **Samordning.** #1877 (artfärger på Spridningen, PR #4111) rör `data/spridning.json`, `js/layers/spread.js` och `js/ui/legend.js`; #3725 (arter) rör inte turdatan. Den här ändringen rör bara turfilen, `data/sources.json`, genererade filer och docs.

## Fråga till DasKrokodil (rekommendation: behåll golvet)
Vill du att berättelsen ska kunna börja före 100 000 f.Kr. (Jebel Irhoud, Omo, Lucy)? **Rekommendation:** nej, behåll golvet och låt "Äldre fynd" bära det äldsta; ett lägre golv är ett eget beslut om tidsreglagets skala.

## Berör
#4135, `data/turer/manniskans-vandring.json`, `data/sources.json`, `data/licenses.json`, `data/oversattning.json`.
