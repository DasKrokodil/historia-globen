# Vändpunkter: pilot med fem händelser (#465, #2612)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.** Bygger på [beslutet 2026-11-13](2026-11-13-vandpunkter-med-kallor-465.md) (vändpunkter med källor i stället för alternativhistoria, fältet `turningPoint`, högst fem händelser i piloten) och på koden i #3350.

## Beslut
1. **Fem händelser får fältet `turningPoint`**, en mening per språk som återger vad källan själv säger om att utgången var öppen: Slaget vid Salamis, Slaget vid Marathon, Slaget vid Waterloo, Slaget vid Adwa och Kubakrisen. Texten säger alltid vem som säger det ("Enligt artikeln …", med den citerade historikern eller personen). Står två åsikter mot varandra (Waterloo: Parkinson mot Clausewitz) återges båda.
2. **Källorna** är de Wikipedia-artiklar som redan är händelsernas källor. Artiklarna öppnades 2026-12-18 och källornas kontrolldatum uppdaterades. Britannica, JFK-biblioteket, Navy History och den ryska lagtexten gick inte att öppna från molnet (403 eller ingen kontakt), så ingen primärkälla ersätter artiklarna.
3. **Valda efter vad källorna faktiskt säger**, inte efter förväntan. Slaget vid Midway (och Ain Jalut) togs inte med: artikeln beskriver Midway som en vändpunkt men säger inget om att utgången var öppen, och Ain Jalut-artikeln saknar ett sådant påstående. Adwa-artikeln är försiktig (en historikers bedömning, inte ett faktum) och återges så.
4. Kubakrisen (1962) räknas inte som en nutida konflikt; inget gäller folkmord. Vändpunkter är inte skolinnehåll för åk 4–6 (oförändrat).

## Berör
#465, #2611, #2612, `data/handelser/` (fkr, 1800-1899, 1946-1979), `data/sources.json`, `tests/turningpoint-data.test.mjs`.
