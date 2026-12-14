# Länderkort för hela världen: Oceanien, Europas småstater och Ryssland (18 länder, del av #3205)

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet att alla länder får kort](2026-12-11-alla-lander-far-kort.md). DasKrokodil: "ta nästa omgång, Oceanien och Europa" (efter "två PR:ar, börja med Amerika"). Omgången #3338 tas i en pull request och är den sista av de länder som saknade kort.

## Vad som gjordes
1. **18 landskort lades till** i `data/platser.json`.
   - Oceanien: Fiji, Kiribati, Marshallöarna, Mikronesiska federationen, Nauru, Palau, Papua Nya Guinea, Salomonöarna, Samoa, Tonga, Tuvalu, Vanuatu.
   - Europas småstater: Andorra, Liechtenstein, Monaco, San Marino, Vatikanstaten.
   - Ryssland.
   Varje kort har namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad, flagga, vy, `history` (egna ord, `source-checked`) ur landets artikel och, där den fanns, historikartikeln på engelska Wikipedia, och ortnamn.
2. **Huvudstäder:** Wikidatas P36 och Natural Earths `ADM0CAP` stämmer (`two-sources`) för alla utom två:
   - **Nauru** har ingen officiell huvudstad; Yaren är parlamentets säte (Wikipedia). Natural Earth markerar ingen huvudstad för Nauru, så kortet har `source-checked` med en öppen not. Läget är Wikidatas.
   - **Palau:** Wikidata anger Ngerulmud, Natural Earth anger platsen som Melekeok; koordinaterna ligger inom 2 km från varandra. `source-checked` med not; läget är Wikidatas.
   Kolonia (Mikronesien), Koror (Palau) och Sankt Petersburg (Ryssland) har slutdatum i Wikidata och tas inte med.
3. **Tuvalu saknas i Natural Earths 1:50m** (world-atlas `countries-50m.json`). `tools/platser_gransar.py` läser då landet ur samma pakets 1:10m-fil (`countries-10m.json`). Ingen ny datakälla; samma Natural Earth, public domain. Verktygets rubrik beskriver reserven.
4. **Flaggor.** De äldre flaggfilerna i `img/flags/` med landsnamn (till exempel `fiji.svg`, `tonga.svg`) är förenklade teckningar för rikeslagret och används inte på landskorten. Därför lades **18 nya filer** till (`<land>-flag.svg`): 15 är Commons-filerna själva, bara utan XML-prolog, titel och fast storlek. **Liechtensteins, San Marinos och Vatikanstatens** flaggor visar bara fälten, eftersom filerna med kronan eller statsvapnet är mycket stora (0,13–0,14 MB; vapnet kan läggas till senare). Fijis och Andorras flaggor har sitt vapen med (40 och 58 KB). För åtta länder fanns redan källposter för de förenklade teckningarna (`commons-flagga-fiji` med flera); de nya filerna har egna poster med suffixet `-kort`. Licenserna är de som Commons filsidors mallar anger (alla public domain), kontrollerade 2026-12-11. Vatikanstatens flagga är 2023 års version (`PD-retouched-user`).
5. **Vapnen lades inte till.** SVG-originalen hämtas hemifrån; listan ligger i `docs/utkast/issue-3205-oceanien-europa-1/vapen-lista.txt`.
6. **Viktiga händelser (`major`):** Vanuatu har tio synliga händelser och ingen markerad, och testet kräver minst en när en plats har fler än nio. Jag markerade `queiros-pa-espiritu-santo`, `kuwae-utbrottet` och `vanuatu-blir-sjalvstandigt`. Valet är mitt och granskas av `historiker` i batch före release. Papua Nya Guinea (21 händelser) och Ryssland (70) hade redan markerade; övriga länder har högst nio.

## Omstridda frågor
- **Ryssland:** konturen följer Natural Earth. Krim och de fyra regionerna som annekterades 2022 ligger i Ukrainas kontur och inte i Rysslands (fall 1 och 2 i [docs/omstridda-granser.md](../omstridda-granser.md); Sveriges hållning enligt UD, kontrollerad 2026-11-06). Abchazien och Sydossetien ligger i Georgiens kontur (fall 6). De södra Kurilerna ligger i Rysslands kontur (fall 15; punktprov mot konturen 2026-12-11: Kunashir och Iturup ligger innanför); Sverige har ingen uttalad hållning om dem som vi hittat. Kortets not säger detta på alla fem språken, och UD:s tre sidor (`ud-ukraina`, `ud-annekteringar-ukraina-2022`, `ud-georgien`) står bland kortets källor. **Granskas av `geograf` och `historiker` före release.**
- Övriga konturer är Natural Earths (1:50m, Tuvalu 1:10m).

## Källkontroll
Öppnade: landets artikel och, där den fanns, historikartikel på engelska Wikipedia (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11), infoboxen för Andorra, Liechtenstein, Monaco, San Marino och Vatikanstaten (årtal för självständighet, fördrag och konstitution), Commons filsidor (licensmallar) och SVG-filer för 18 flaggor, Wikidatas huvudstäder (ur `lander.json`), Natural Earths `ne_10m_populated_places_simple` och `docs/omstridda-granser.md`. För Andorra och Liechtenstein fanns bara landsartikelns inledning och infobox, inte historikartikelns brödtext; därför är deras texter kortare och bygger på dem. Där källorna anger olika tid skrevs spannet (Tongas bosättning "2 500–3 000 år sedan": landsartikeln och historikartikeln skiljer sig). Marshallöarnas självständighet är inte angiven med ett årtal, eftersom landsartikeln anger 1979 (konstitutionen erkänns) och full suveränitet genom associeringsavtalet; texten säger det.

## Följder
- `data/sources.json`: nya poster för Commons-flaggor och Wikipedia-sidor.
- Regionerna ingår inte ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Med denna omgång har alla länder som fanns i listan #3205 ett kort.
- Fakta granskas i batch före release av `historiker` (och `geograf` för gränser och huvudstäder).
