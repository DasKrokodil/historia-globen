# Bilder till släkten och händelser i jordens historia (#3776, steg 6–7 i #397)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 och 2026-12-18 (nattkörningen, #3805; rekommendationerna i #3776 antogs: märkta illustrationer som reserv, hemmakörning bara vid behov). **Datum:** 2026-12-19 · **Del av:** #3776, #397

## Vad som gjordes
- Bilderna lästes ur grenarna `inkommande/jordens-historia-1` och `-2` (ingen ny nedladdning; grenarna är orörda och mappen `inkommande/` har aldrig checkats in här). Commons API svarade nu (200), så licens och upphovsperson kontrollerades per fil med `tools/bild_hamta.py --lokal-mapp`, som också byggde webp-filerna (800 × 600, hela bilden inpassad, `--lista … passa-in`).
- **Motivet är sett per bild** (kontaktblad över alla valda): varje vald bild visar det bildtexten säger. Riktigt foto av fossil eller uppställt skelett först; för Allosaurus och Giraffatitan finns inget förenligt foto, så de har en märkt rekonstruktion ("Rekonstruktion … inte ett fynd", `kind: illustration`). För krita–paleogen-utdöendet en NASA-bild av ett asteroidnedslag, märkt som rekonstruktion.
- 34 av 36 släkten har bild (`image` i `data/jordens/slakten.json`), liksom krita–paleogen-utdöendet i `handelser.json`. Källposter `commons-bild-<id>` i `data/sources.json`.
- **Står utan bild:** Herrerasaurus (båda bilderna är GFDL/CC BY-NC-ND, inte förenliga), Paradoxides (enda bilden har licensen "Attribution only", som verktyget inte kan avgöra; ingen reservbild), och de 14 händelser som ännu inte ligger i `data/jordens/`. Ordoviciska utdöendets bild valdes bort: den visar gammastrålningsexplosionen som orsak, en hypotes som händelsens text inte påstår. Giraffatitans foto valdes bort av samma licensskäl; en frisläppt (PD) rekonstruktion används.
- **Ichthyosaurus:** filsidans mall säger CC BY-SA 2.5 men API:et CC BY-SA 4.0; båda är förenliga, den lägre versionen anges och motsägelsen står i källposten.
- Upphovsuppgifterna är rensade (inga e-postadresser eller metadatafraser). `tools/jordens_slakten.py` behåller `image` vid ombyggnad; `scripts/validate-site.py` kontrollerar att bildfilen finns och att källan finns i `sources.json`.

## Inte gjort
Bilderna visas inte (filerna läses inte av appen) och `images/licenses.json` omfattar inte `images/jordens/` än: det kommer när visningen byggs (då publiceras filerna och manifestet utökas). Attributionen finns i `image`-fälten och i `data/licenses.json`.
