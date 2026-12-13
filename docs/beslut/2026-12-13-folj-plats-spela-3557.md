# Följ en plats och tryck Spela: pausen väntar, Spela börjar från början, färre rutor på telefon (#3557, #3563)

**Datum:** 2026-12-13 (DasKrokodils beslut i #3557 och #3563, efter UX-underlaget [docs/ux-review/2026-12-13-folj-plats-spela.md](../ux-review/2026-12-13-folj-plats-spela.md))

## Beslut

DasKrokodil valde **Alternativ A** i underlaget (ett följark i botten i stället för Följ-rad, pausruta och stegrad). Det görs i två steg: steg 1 är de små ändringarna nedan (#3563 och #3562), steg 2 är själva följarket (#3564). Alternativ B (bara städning runt Följ-raden) görs inte.

1. **Platsens paus väntar alltid på Fortsätt.** Ingen nedräkning för platspaus: den automatiska pausen på två sekunder i glesa platser (färre än tolv händelser) tas bort. Pausrutan säger "Står still tills du trycker Fortsätt." och skärmläsaren får samma ord (pausrutan är `role="status"`), aldrig "Fortsätter själv om N sekunder" för en plats. Det som redan väntade fortsätter vänta: stora platser, teman, krig, resor, religioner och riken. Visste du?-pausen är oförändrad (nedräkning efter textens längd när valet "Fortsätt själv efter Visste du?-kortet" är på). Valet påverkade aldrig platspausen och gör det inte nu heller; dess text ("efter Visste du?-kortet") stämmer därför och är oförändrad. Förslaget i underlaget (minst 6 s, håll kvar med ett tryck, valet gäller alla nedräkningar) väljs inte.
2. **Spela börjar vid platsens första händelse om året står före den.** I praktiken: första Spela i en gles plats går till platsens första händelse när ingen av platsens händelser har visats och året står där följningen började. Tidslinjen kan inte stå före platsens första händelse (fokusets spann börjar där), så det fall som ändras är när året där följningen började ligger efter den: Kazakstan följd från 1325 hoppade förut över Botaifolket och Guldmannen och började vid 1860. Har man själv flyttat året eller stegat med Föregående och Nästa händelse fortsätter Spela därifrån, som förut.
3. **Stegknapparna (−100 … +100 och hastigheten) döljs i glesa platser**, de som har Föregående och Nästa händelse. Där är de knapparna stegen, och hastigheten styr inget (övergången mellan stopp är fast). I övriga Följ-lägen (platser med tolv händelser eller fler, krig, riken, religioner, resor, teman) står stegraden kvar.
4. **Just nu-raden döljs för plats i platsens karta på telefon** (högst 760 px bred; i låg liggande yta var den redan dold). Platsens namn står i Följ-raden och Återställ vyn finns i Mer. I övriga Följ på telefon är raden **en enda rad som rullar i sidled** inuti sig själv (förut två eller tre rader, 94 px i Kazakstan på globen), som den redan var i platsens karta och i låg liggande yta.

## Vad som ändras i tidigare beslut

- **[2026-12-01-gles-platsuppspelning-2554.md](2026-12-01-gles-platsuppspelning-2554.md) är delvis ersatt:** "två sekunders automatisk paus" gäller inte längre; pausen väntar på Fortsätt (punkt 1). Att glesa platser visar alla händelser i tidsordning, den korta övergången, Föregående och Nästa händelse och att uppspelningen slutar vid sista händelsen gäller som förut. Spela börjar nu vid den första händelsen (punkt 2), och stegraden är dold där (punkt 3).
- **[2026-12-12-just-nu-rad.md](2026-12-12-just-nu-rad.md) (#3466) är delvis ersatt:** "När" och "Låg liggande yta" kompletteras av punkt 4: på telefon är raden en enda sidorullande rad i alla Följ-lägen, och för en plats i platsens karta döljs den. Märkena, ×, Återställ vyn och namnen är oförändrade, och på dator och surfplatta är raden som förut.
- Oförändrade: [2026-11-05-samtidigt-nedrakning-578](2026-11-05-samtidigt-nedrakning-578.md) (Visste du?-pausen), [2026-11-14-viktiga-handelser-platser-1620](2026-11-14-viktiga-handelser-platser-1620.md) (stora platser), [2026-12-11-platsens-karta-staende-mobil-3345.md](2026-12-11-platsens-karta-staende-mobil-3345.md) (rutan, utgångarnas namn och Följ-radens två rader; hjälptextens hopfällning hör till #3562).

## Varför

Uppmätt i #3557 (393 × 660, Småland i platsens karta): pausen syntes 2,7–2,9 s, kortare än rubriken tar att läsa, och den gick inte att hålla kvar. Stegknapparna styrde inget och +100 hoppade över händelser utan förvarning. Sju lager låg över kartan, och Just nu-raden upprepade det Följ-raden redan sade. En paus som väntar på Fortsätt ger tid att läsa (WCAG 2.2.1), och ett tryck per händelse är samma sak som stora platser redan gör.

## Berör

#3557, #3563 (detta), #3562 (sökfält, etikett vid markör, Följ-radens bredd i liggande, hjälptexten; görs parallellt), #3564 (följarket, steg 2). `js/controllers/playback.js` (`showThemeStop` utan nedräkning, raden `#pause-wait`, `firstPlaceStop`, klassen `place-sequence`), `js/theme-stops.js` (`firstPlaceStop`, provad i `tests/theme-stops.test.mjs`), `js/ui/justnu.js` (`data-focus`), `index.html` (`#pause-wait`), `css/style.css`, `data/ui/` (`play.waitsForContinue`, fem språk), `tests/webblasare.mjs` (nytt prov för #3563, provet för #2554 och berörda prov anpassade), `docs/arkitektur.md`. Inga lägen i `MODE_RULES`, ingen datamodell och inga beroenden ändras.
