# Skog i platsens karta: testbygge för Öland (2026-12-14)

**Del av #3022.** Bara ett testbygge som skärmbild. Inget är publicerat, inget ligger i `data/bildlager.json` och ingen bild eller ny källa har lagts i repot. Issuet förblir öppet för DasKrokodils beslut. Källkontrollen står i [2026-12-11-skogsdata-kallkontroll.md](2026-12-11-skogsdata-kallkontroll.md).

## Vad som gjordes

- Källa: ESA WorldCover 2021 v200 (CC BY 4.0), rutorna N54E015 och N57E015, hämtade hemifrån (`inkommande/skog-1`, filernas kontrollsummor står i `index.json` där).
- Pillow läste översiktsnivå 3 (4 500 × 4 500 bildpunkter per ruta, cirka 75 m per bildpunkt). Klasserna är WorldCover-koder; 10 betyder träd. Vatten (80) och områden utan data är inte land.
- Samma ram som terrängskivan för Öland (15,454–18,059 ö. l., 55,701–57,871 n. br.), nedräknad till 1 250 × 1 041 bildpunkter. Varje bildpunkt är andelen träd i sin ruta, så skogen får mjuka kanter i stället för hård klassgräns.
- I ramen är 77 % av marken träd (mest fastlandet i Småland; Öland själv är mest odlad mark och alvar, och syns ljus).
- Bygget är provkört i den riktiga appen genom att svaret på `data/bildlager.json` och `data/sources.json` byttes ut i webbläsaren (som provet för kartbotten gör), alltså utan att något i repot ändrades. Tre varianter: 1. dagens relief (som nu), 2. skogen ensam som grön ton, 3. skogen inbakad i reliefen.
- Storlek: 123 kB (ensam) och 345 kB (inbakad i reliefen) som WebP.

![Mobil, tre varianter](bilder/2026-12-14-skog-oland-mobil.png)

![Dator, skog i reliefen](bilder/2026-12-14-skog-oland-dator.png)

## Märkning i bygget

Raden hade märkningen "Skogen på kartan är dagens (2021), inte skogen vid händelsens tid (ESA WorldCover 2021)" och källraden "ESA WorldCover 10 m 2021 v200 · CC BY 4.0, bearbetad", som visas i platsens ruta. Kreditraden ska ordagrant vara källans text: "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium".

## Vad som syns och vad som saknas

- Skogen ser trovärdig ut och särskiljer fastlandets täta skog från Ölands öppna mark. Den inbakade varianten (3) gör att reliefen och skogen följs åt och kräver bara en kartbotten; den ensamma (2) är renare men ersätter reliefen, eftersom bara en kartbotten ritas åt gången.
- **Märket på kartytan** säger fast "Relief i dag" (`regionView.groundBadge`). För en skogsbotten måste märket följa raden (till exempel "Skog i dag"), vilket är en kodändring i `js/controllers/ground.js` och en ny text i alla fem `data/ui/`-filer.
- Skivans kant syns som en rak linje på fastlandet, eftersom skivan följer platsens ruta (samma sak gäller terrängen).
- Skogen är från 2021; nivåerna är nedräknade och träffsäkerheten enligt källan är cirka 77 %.

## Rekommendation till DasKrokodil

Svara "ja" om du vill ha variant 3 (skogen inbakad i reliefen) för Öland som första riktiga skiva, "ja 2" för skogen ensam, eller "nej" om du hellre låter reliefen vara. Vid ja: byggs den som en vanlig skiva med märkning på fem språk, märket följer raden, källan läggs i `data/sources.json` och README:ns licensavsnitt, och Polen kommer efter Öland. Utan ditt ja görs ingenting mer.
