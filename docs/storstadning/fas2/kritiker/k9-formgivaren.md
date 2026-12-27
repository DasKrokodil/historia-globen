# k9-formgivaren: tre riktningar för ett enhetligt formspråk (Storstädningen fas 2)

Inget i repot är ändrat. Skisserna är statiska HTML/SVG-sidor i `f2/skisser/` (öppnas direkt i webbläsaren, egna typsnitt och en bild ur repot kopierade dit). Rörelse, riktig bildfrekvens och användartest är inte bedömda (programvaru-GL i molnet, inga människor).

Skisserna:
- `(arbetsmapp, ej incheckad) skisser/fore.html` (nuläget, efterbildat)
- `(arbetsmapp, ej incheckad) skisser/a-observatoriet.html`
- `(arbetsmapp, ej incheckad) skisser/b-atlasbladet.html`
- `(arbetsmapp, ej incheckad) skisser/c-tyst-text.html`

Skärmbilder (1000x640, 400x800 och hela sidan med komponentblad): `f2/bevis/k9-formgivaren-skarm-*.png`. Varje sida är responsiv: 400 px-bilden är samma sida, inte en annan.

## Utgångsläget (UPPMÄTT av mig, `matt_css.py`)

16 frame-klasser, 30 typstorlekar, 32 hörnradier, 56 skuggor, 140 hexvärden, 146 variabler, 41 knappselektorer, 12 stäng-selektorer, tre ikonfamiljer. Mono står för 240 av 500 familjeanvändningar. Det stämmer med k1 och k4 (typstorlekar 30 mot deras 36, min regex är snävare). Slutsats: ingen regel, bara vana. Se `fore.html`.

## Riktning A: Observatoriet, rensat (rekommenderad)

**Princip.** Samma Historia-glob, men en komponent per roll. Det som tas bort är kod, inte karaktär.
**Typsnitt.** Fell för rubriker, Instrument Sans för all text, Plex Mono bara för siffror (årtal, tidsskala). Skala 14/16/20/28 + årtal 56; 12 px försvinner.
**Färg.** Natt #0b1219, panel #121c26, kantlinje #5e7485, text #ecdfc2, dämpad #a9a08c, mässing #d6b06a. UPPMÄTT kontrast: text/panel 13,0:1, dämpad 6,6:1, mässing 8,4:1, natt på mässing 9,2:1, kantlinje 3,5:1. Åtta kategorifärger (minsta ΔE76 40,3 normalt, 27,1 deuteranopi).
**Ikon och figur.** Ikonbladet (1,5 px, runda ändar) plus åtta kategorisymboler. Inga 3D-figurer, inga AI-bilder.
**Knappar.** Primär (mässingspill), sekundär (kantad pill), text (understruken), en ikonknapp (cirkel). Alla minst 44 px. Vald = mässingsfylld.
**Kort.** Mörk panel, 8 px hörn, en linje, en skugga. Tidsåldern är text, inte ram.
**Tas bort.** 16 ramar, cirka 35 knappklasser, cirka 11 stäng-klasser, 56 skuggor till 1, 32 radier till 2.
**Prov i skissen.** Ingen sidoscroll vid 400 px, 0 knappar under 44 px, tabb når alla knappar med 2 px mässingsring, 0 konsolfel.
**Risk/kostnad (GISSAT).** Låg risk; en till två veckor mest CSS.

## Riktning B: Atlasbladet (alternativ för skolsal och projektor)

**Princip.** Ett tryckt kartblad: papper, bläck, rubricerat rött. Globen är en planschkarta med hårfina bläcklinjer.
**Typsnitt.** Fell för titlar, Instrument Sans för allt annat inklusive årtalet (som i dag, #4211). Plex Mono bort helt; tabulära siffror stöds i Instrument Sans (provat: "1111" och "0000" lika breda).
**Färg.** Papper #f4ecd8, kort #ebe0c4, bläck #22190c, dämpad #5a4a30, rött #9c2a1e. UPPMÄTT: bläck/kort 13,2:1, dämpad 6,5:1, rött 5,8:1, vit på rött 7,1:1, papper på bläck 14,7:1, kantlinje 4,5:1. Åtta kategorifärger för papper (lägsta kontrast 3,9:1, ΔE76 32,5 / 21,3 deuteranopi).
**Ikon och figur.** Samma ikonblad men fyrkantiga ändar och 1,75 px linje (gravyr). Kategorisymboler i mörka toner.
**Knappar.** Sekundär: 1,5 px bläckram, 3 px hörn. Vald: bläckfylld. Primär: röd. Text: röd understruken.
**Kort.** Papper-2, 1,5 px bläckram, hård skugga.
**Tas bort.** Plex Mono (fyra filer), mässingspaletten, cirka tio egna kartpaletter (32 variabler) som ett ljust system, de 16 ramarna.
**Prov i skissen.** Ingen sidoscroll vid 400 px, 0 knappar under 44 px, 2 px röd fokusring.
**Risk/kostnad (GISSAT).** Byter ytsystem trots att mörkt tema var avsiktligt (CLAUDE.md). Alla lager och kartbotten måste ritas om och kontrastmätas mot ljust hav; två till fyra veckor. Vinst: läsbart i ljus sal och på projektor, passar affischen.

## Riktning C: Tyst text (radikal, har uppmätta problem)

**Princip.** Minst möjligt gränssnitt; kartan och tidslinjen bär allt.
**Typsnitt.** Bara Instrument Sans (400/500/600), även årtalet. Fell och Plex Mono bort (sex av åtta fontfiler).
**Färg.** Som A, men separation med tonskillnad, inte linjer.
**Ikon och figur.** Ikoner bara för spela, stäng och de åtta kategorisymbolerna. Resten är ord.
**Knappar.** Huvudmenyn är fyra textflikar, vald flik har mässingslinje; tonade piller för steg; mässingspill för primär.
**Kort.** 12 px hörn, ingen linje.
**Tas bort.** Fell och mono, alla kantlinjer på kontroller, ikonerna i menyn, Teman och Turer.
**UPPMÄTT problem 1.** Flikraden (4 flikar + språk, 16 px, vikt 500) kräver 350 px sv, 335 en, 381 de, 443 fr, 495 es; vid 400 px finns 368. Spanska och franska bryts, skissen löser det inte.
**UPPMÄTT problem 2.** Tonknappens botten mot natt är 1,25:1, långt under 3:1 för komponentgräns; etiketten (11,4:1) får bära identifieringen, vilket är sämre än dagens kantade knappar.
**GISSAT.** Tappar observatoriekaraktären; borderlösa knappar kan läsas som text.

## Gemensamt i alla tre

1. Åtta färggrupper för visning i stället för 15 (en visningsgruppering; ändrade kategorier kräver DasKrokodils ok). UPPMÄTT: dagens 15 har minsta ΔE76 15,6 normalt och 8,9 vid deuteranopi.
2. Ett faktakort för alla tidsåldrar.
3. Bara riktiga bilder med källa; inga AI-bilder, inga 3D-figurer.
4. Källpolicyn bevarad: varje skiss visar "Källor (2)" och "Källkontrollerad" på kortet; text och bild är ur appens egen data (Bastiljen, `data/handelser/1500-1799.json`, bild public domain).
5. 44 px som knappregel och 14 px som minsta text (utom dekorsiffror i globens markörer, 6 px i skissen: pröva separat).

## Rekommendation och förbehåll

A först. B om DasKrokodil vill ha skolsal och projektor som huvudsak och accepterar nytt ytsystem. C bara som experiment. Ej provat: rörelse, riktig GPU, telefon och projektor, användartest, skärmläsare, de/es/fr i A och B:s sidhuvud, riktiga lager, teman och turer i de nya stilarna. Kostnadsuppskattningarna är gissningar.

Maskinläsbart: `(arbetsmapp, ej incheckad) k9-formgivaren.json`. Skript: `f2/skript-k9-formgivaren/` (bygg.py, klot.py, farg.py, matt_css.py, ta.js, sok_farger2.py).
