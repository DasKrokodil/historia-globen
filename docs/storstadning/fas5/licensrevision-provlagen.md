# Licensrevision av bilder och ljud i provlägena (#5125, del av #4572)

Datum: 2026-12-27. Bakgrund: DasKrokodil vill ha med figurer, animationer, väsen, musik och relief i den ombyggda sidan. Innan något släpps ur provläge måste varje bild- och ljudfil ha en känd, förenlig licens och korrekt attribution.

**Resultat i en mening:** alla 242 tredjepartsfiler i grupperna väsen, myter, jordens historia, musik, ord, språkspel, händelseljud, arter och rymd är **förenliga och registrerade** (plus bildlager och kartor, se tabellen); sex anmärkningar nedan är bra att känna till, och **29 bilder i `images/resa/` saknar deklarerad licens** (de är AI-genererade och egna, inte tredjepartsverk, men licensen måste deklareras av DasKrokodil). Inget annat blockerar.

## Så gjordes kontrollen

1. Filerna listades efter vad `scripts/build-site.sh` och provlägenas kod faktiskt läser: `images/vasen/`, `images/myter/`, `images/jordens/`, `audio/musik/`, `audio/ord/`, `audio/resa/`, `audio/*.mp3`, `images/arter/`, `images/rymd/`, `images/lager/`, `images/karta/`, `images/resa/`, `images/turer/` och `data/forntida-kust/`.
2. Varje fil kopplades till sin registerpost (`images/licenses.json`, `data/prova-vasen.json`, `data/musik.json`, `data/ord.json`, `data/resa-ljud.json`, `data/arter.json`, `data/rymd.json`, `data/bildlager.json`, turerna, `data/sources.json`). Ingen fil under de här mapparna saknar registerpost (förutom `images/resa/`, se nedan). De extra filerna i `images/lager/` som ser oregistrerade ut (`*-2048.webp`, `istidens-land-*.webp`) är lågupplösta versioner och masker som hör till ett registrerat lagerskivor.
3. **Filsidan öppnades på nytt 2026-12-27** (`action=raw` på Commons, ett anrop per fil, med mellanrum) för alla 7 väsenbilder, 21 musikfiler, 46 jordensbilder, 17 ordklipp och 110 resaklipp, 201 filer. Licensmallen på filsidan jämfördes med den registrerade licensen. Resultat: alla stämmer; avvikelserna står under "Anmärkningar". Kommandot `api.php` gav 429 från molnet och användes inte vidare (rutinen i `docs/bilder-riktiga.md`).
4. **Inte omkontrollerad idag** (registrerad med kontrolldatum och läst källsida vid inläggningen): myterna (34, `checked` 2026-12-10 till 2026-12-25), händelseljuden (3), människoarterna (2), rymdkartorna (2), bildlagren och reliefen (källor och användarvillkor, `checked` 2026-11-13 till 2026-12-23) samt turbilden. De har fullständiga poster med källa och licens. Rekommendation: omkontrolleras hemifrån i batch före releasen om DasKrokodil vill ha det (kommando längst ned).

## Tabell per grupp

| Grupp | Antal | Licens | Upphovsperson (urval) | Status |
|---|---|---|---|---|
| Väsen, bokbilder (`images/vasen/`) | 7 | 6 Public domain (PD-old, PD-Art), 1 CC0 | Kittelsen (2), Bilibin, Nyström, Budge, Jersey Devil-teckningen (upphov okänt, tidning 1909), Metropolitan Museum (Simorg) | ok, omkontrollerad 2026-12-27. Registrerad i `data/prova-vasen.json` men inte i `images/licenses.json`; täcks nu av THIRD-PARTY-NOTICES |
| Myter (`images/myter/`) | 34 | 26 Public domain, 3 CC BY-SA 3.0, 2 CC BY 3.0, 2 LoC "No known restrictions", 1 CC0, 1 CC BY-SA 2.0 | Poynter, Gillray (LoC), Ketham (LoC) m.fl. | ok (registrerad, ej omkontrollerad idag) |
| Jordens historia (`images/jordens/`) | 46 | Public domain, CC BY 2.0/3.0/4.0, CC BY-SA 2.5/3.0/4.0 | Fred Wierum, Nobu Tamura, Eduard Solà, Steveoc 86 m.fl. (kredit i bildtexten) | ok, omkontrollerad. Anmärkning 2 |
| Musik (`audio/musik/`) | 21 | 11 Public domain, 1 CC0, 4 CC BY 3.0, 1 CC BY 4.0, 2 CC BY-SA 3.0, 1 CC BY-SA 2.0, 1 CC BY-SA 1.0 | US Air Force, Marine Band, Musopen, Kevin MacLeod, MIT Concert Choir m.fl. | ok, omkontrollerad. Anmärkning 1 och 3 |
| Ord, uttal (`audio/ord/`) | 17 | 15 CC BY 2.0 fr (Shtooka), 1 CC0, 1 CC BY 3.0 us | The Shtooka Project, Vealhurl m.fl. | ok, omkontrollerad |
| Språkspelet (`audio/resa/`) | 110 | 60 CC BY-SA 4.0, 47 CC0, 3 CC BY 4.0 | Lingua Libre-talare, namnet står i `data/resa-ljud.json` (`speaker`) | ok, omkontrollerad |
| Händelseljud (`audio/*.mp3`) | 3 | CC0, CC BY-SA 3.0, CC BY-SA 4.0 | Commons-uttal (luxemburgska, rätoromanska) | ok (registrerad) |
| Människoarter (`images/arter/`) | 2 | CC BY-SA 4.0 | Cicero Moraes, Jonathan Chen | ok (registrerad) |
| Rymden (`images/rymd/`) | 2 | Public domain | NASA/GSFC/ASU (LROC), USGS (Viking) | ok (registrerad) |
| Bildlager och relief (`images/lager/`, `images/karta/`, `data/forntida-kust/`, `data/hyde/`) | 63 + 647 + 81 + 9 | Public domain (GEBCO, Natural Earth, NASA), CC BY 4.0, CC BY 3.0/CC0 (HYDE) | Se källposterna i `data/sources.json` | ok (registrerad, villkoren lästa vid inläggningen). Reliefen (`?prova=relief`) bygger på `images/lager/terrang-2026*.webp` (GEBCO 2026, Public domain) och Natural Earth (Public domain) |
| Figurer och animationer | `js/figurer-*.js`, 126 filer i `data/animationer/` | Egen kod, GPL-3.0 | Projektet | ok: inga externa bilder, ljud eller adresser hittades i figurernas kod eller i animationsdatan |
| Tidsresenärens bilder (`images/resa/`) | 29 | **Saknas** | AI-genererade med Google Gemini av DasKrokodil 2026-12-23 | **saknas**: ingen licens deklarerad |
| Fontfiler, flaggor och vapen | utanför uppdraget | | | Redan i THIRD-PARTY-NOTICES |

## Anmärkningar (inget av dem blockerar)

1. **Musik, Public domain-inspelningar.** Fyra musikfiler är Public domain på grund av upphovspersonens eget avstående eller USA:s regler, inte bara tonsättarens dödsår: Musopen-inspelningar (Grieg, Chopin, Beethovens femte, Månskenssonaten, mallen PD-author), och Verdi–Smirnov (rysk inspelning före 1917, mallen PD-old-70; filsidan har ingen särskild USA-tagg, men inspelningar före 1923 är public domain i USA). Bach–Air, Beethoven–An die Freude, Strauss och Dvořák är amerikanska militärorkestrar (PD-USGov). Plaatje (1923) och Gauhar Jaan (1905) är gamla inspelningar med PD-mallar. Bedömning: förenliga; en människa kan välja att byta ut Verdi-inspelningen om hen vill ha noll tvivel.
2. **GFDL-filer i Jordens historia.** Fem fotografier (Massospondylus, Rhamphorhynchus: GFDL med `migration=relicense`; Kentrosaurus, Compsognathus, Iguanodon: GFDL och CC BY-SA 3.0 i en och samma mall) och två Nobu Tamura-illustrationer (GFDL och CC BY 3.0) används under den Creative Commons-licens som står i registret. Det är den licens Commons erbjuder för filerna, så registret är riktigt. `leaellynasaura.webp` (CC BY-SA 3.0, mallen `cc-by-sa-3.0`) bekräftades.
3. **Delningsvillkor i musik.** Fyra inspelningar är CC BY-SA (Vivaldi 1.0, Händel 2.0, Cumparsita och Guqin 3.0). Utdragen är bearbetningar och behåller inspelningens licens, vilket `data/musik.json` redan säger ("ljudfilen behåller sin egen licens"). De blir inte CC BY 4.0 och går inte in i datalicensen. Vivaldi (CC BY-SA 1.0) är den äldsta licensversionen; utdraget behandlas som ett eget verk med inspelningens licens, så attribution och samma licens gäller för det.
4. **Sockerplommonfén.** Källadressen i `data/sources.json` var en omdirigering till `File:Dance of the Sugar Plum Fairies (ISRC USUAN1100270).oga`. Licensen där är CC BY 3.0 med fast attributionstext (Kevin MacLeod, incompetech.com) och stämmer med registret. Posten har fått en rad om omdirigeringen och nytt kontrolldatum (rättat i den här pull requesten).
5. **Troll och Huldra (Kittelsen).** Mallen är `Licensed-PD-Art` (verket är public domain; fotografens CC BY 4.0 erbjuds dessutom). Registrerad som Public domain: riktigt.
6. **Jersey Devil.** Upphovsperson okänd, mallen `PD-old`. DasKrokodil har redan bestämt att bilden används (beslutet 2026-12-25, `docs/beslut/2026-12-25-vasen-prov-5019.md`); bildtexten säger "Upphovsperson okänd".

## Det som blockerar

1. **`images/resa/` (29 bilder, Tidsresenären, `?prova=resa`): licensen är inte deklarerad.** Bilderna är AI-genererade av DasKrokodil med Google Gemini 2026-12-23. De är inte tredjepartsverk, men varken `docs/tidsresenaren-bilder.md`, README eller något register säger under vilken licens de ges ut. Övriga egna AI-illustrationer ges ut under CC BY 4.0 (README, "Illustrationer ... licensieras under CC BY 4.0 som övrig data").
   - **Rekommendation till DasKrokodil:** deklarera samma sak för `images/resa/`: "AI-genererade illustrationer (Google Gemini, 2026-12-23), skapade av DasKrokodil, CC BY 4.0", och skriv det i `docs/tidsresenaren-bilder.md` och THIRD-PARTY-NOTICES. Kontrollera först att Googles användarvillkor för Gemini tillåter att resultatet ges ut under en öppen licens (det får DasKrokodil som kontoinnehavare avgöra; jag har inte kunnat öppna villkoren här). Tills det är gjort ska `?prova=resa` inte släppas ur provläge.
   - Ändras inte av agent: licensdeklaration för DasKrokodils eget material är hans beslut (`beslut-krävs`).

Inga filer är oförenliga med CC BY 4.0 (data) eller GPL-3.0 (kod) och inga ska utelämnas ur utsläppet av licensskäl.

## Rättat i den här pull requesten

- `THIRD-PARTY-NOTICES.md`: ny sektion "Bilder och ljud som provlägena använder" med grupp, antal, register och licenser (väsenbilderna fanns bara i `data/prova-vasen.json`).
- `data/sources.json`: posten för Sockerplommonfén (omdirigering och kontrolldatum).
- `data/licenses.json` och `images/licenses.json` kördes om med `tools/license_manifests.py` (ingen ändring i innehållet).

## Rekommenderad kontroll före release (valfritt)

Grupperna som inte omkontrollerades idag (punkt 4 under metoden) kan läsas om hemifrån i batch enligt `docs/hamta-lokalt.md` om DasKrokodil vill ha det; de har redan fullständiga registerposter med källa, licens och kontrolldatum.
