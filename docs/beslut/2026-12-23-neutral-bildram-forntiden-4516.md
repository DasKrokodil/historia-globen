# Neutral bildram för forntiden, egyptisk ram bara i Egypten och Främre Orienten (#4516)

**Datum:** 2026-12-23. Beslutat på delegerat ok: DasKrokodil 2026-12-23 ("Kör på med allt i backloggen", #4497); rekommendationen i #4516 följdes.

## Beslut
1. **Ny grundstil `forntid`** (−2999 till −500) med egen ram: samma form som den egyptiska (smala linjer upptill och nedtill, breda sidor) men slät lerfärg utan papyrusfiber. Den gäller hela världen när ingen regional stil träffar.
2. **`egypten` blir en regional stil** med sin gamla ram. Regionen `egypten-framre-orienten` är två rutor: Egypten (25–34° öst, 22–32° nord) och Levanten, Mesopotamien och östra Anatolien (34–48° öst, 28–41° nord). Den egyptiska promptens alternativ är mesopotamisk relief, därför hör Mesopotamien dit.
3. **Utanför rutan, medvetet:** Kush (Kerma, Nuri, Napata), Grekland, Cypern, västra Anatolien, Persien och Indusdalen får den neutrala ramen. En egen stil för någon av dem är ett nytt beslut.
4. **`kina-tusch` och `indien-relief`** har ingen egen ram och får därför den neutrala i stället för den egyptiska före 500 f.Kr.
5. Inga händelser ändras. `image.style` i händelserna är en spårbarhetsuppgift om bilden och lämnas orörd, som i [beslutet om #2039](2026-11-20-bildstilar-afrika-2039.md).

## Räkning (alla händelser i `data/events.json`)
| Före | Efter | Antal |
|---|---|---|
| egypten | egypten | 38 |
| egypten | forntid | 173 |
| kina-tusch med egyptisk ram | kina-tusch med neutral ram | 5 |
| indien-relief med egyptisk ram | indien-relief med neutral ram | 6 |

Kontrast mot botten (WCAG 2.1, uträknat): text 10,4:1, dämpad text 5,6:1, länkar 6,2:1.

## Varför
Lapita på Fiji, dingon i Australien och hällristningarna i Tanum hade papyrusram och stilnamnet "Egyptisk väggmålning och papyrus", eftersom grundstilen för tiden var egyptisk.

## Berör
`data/styles.json`, `css/style.css`, `docs/bildpromptar.md` (genererad), `docs/datamodell.md`, `tests/bildstilar.test.mjs`.
