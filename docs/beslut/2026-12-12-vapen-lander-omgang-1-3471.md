# Vapen på landskorten, omgång 1: 20 afrikanska länder (#3471, del av #3205)

**Datum:** 2026-12-12. DasKrokodil hämtade SVG-originalen hemma (`inkommande/vapen-lander`, 136 filer, 41 MB) efter [hämtlistan i #3472](https://github.com/DasKrokodil/historia-globen/pull/3472). Claude Code tillämpade rekommendationen i #3471 (licenskontroll per fil, samma linje som #3361). DasKrokodil har inte svarat uttryckligen på rekommendationen (issuet har `beslut-krävs`); beslutet är hans att godkänna eller ändra i den här pull requesten.

## Vad som gjordes
1. **Alla 136 filsidor på Commons lästa** (wikitext via `action=raw`, 2026-12-12) och SVG-filerna kontrollerade mot hämtlistans sha256. Filerna granskades efter `<script>`, händelseattribut, `foreignObject`, inbäddade bilder, externa länkar och `<!ENTITY>`.
2. **Omgång 1 (20 länder, bara Afrika):** vapnet lades som `emblems` (`kind: arms`) på landskortet, `img/flags/<land>-arms.svg`, källpost `commons-vapen-<land>` i `data/sources.json`, rad i `data/licenses.json` (genererad) och i `THIRD-PARTY-NOTICES.md`, som för de sex länderna i #3361. Bildtexten på fem språk är härledd ur landets flaggtext (samma landsnamn och artikel, ordet "flagga" byts mot riksvapen, statsemblem eller statssigill efter vad Commons kallar filen). Där filen saknar `viewBox` lades det till (ur filens egen `width` och `height`); inget annat ändrades.
3. **Urval för omgång 1:** Afrikas länder med klar licens och fil under 1 MB, utan särskilda frågor. Övriga länder tas i senare omgångar (högst 20 per pull request, PR-taket på fyra gäller).

| Land | Vad Commons kallar filen | Upphovsperson | Licens enligt filsidan |
|---|---|---|---|
| Burundi | Coat of arms | Tonyjeff | PD-self |
| Benin | Coat of arms | Tinynanorobots, Fenn-O-maniC | CC BY-SA 3.0 |
| Centralafrikanska republiken | Coat of arms | okänd | PD-Central African Republic, PD-ineligible |
| Kongo-Brazzaville | Coat of arms | Louis Mühlemann, Fenn-O-maniC | PD-Republic of the Congo |
| Kap Verde | Coat of arms | Tonyjeff | PD-user, PD-self |
| Djibouti | Emblem | Zscout370 | PD-Djibouti |
| Gabon | Coat of arms | Louis Mühlemann, Fenn-O-maniC | PD-self |
| Gambia | Coat of arms | Nicholas Potin, Fenn-O-maniC | CC BY-SA 3.0 |
| Guinea | Coat of arms | Turn685 | CC BY-SA 3.0 |
| Ekvatorialguinea | Coat of arms | Szczepan1990 | PD-self |
| Guinea-Bissau | Emblem | DzWiki | CC BY-SA 3.0 |
| Komorerna | Seal | Tonyjeff m.fl. | PD-self |
| Lesotho | Coat of arms | Fenn-O-maniC | PD-user |
| Madagaskar | Seal | Ndriana | PD-self |
| Malawi | Coat of arms | Sodacan | CC BY-SA 3.0 |
| Moçambique | Emblem | Jam123 | CC0 |
| Seychellerna | Coat of arms | Sodacan | CC BY-SA 3.0 och PD-Seychelles |
| Sierra Leone | Coat of arms | Yuma m.fl. | GFDL och CC BY-SA 3.0 |
| Somalia | Coat of arms | Thommy9 | CC0 och PD-Somalia |
| Sydsudan | Coat of arms | okänd | PD-Sudan |

## Det som utelämnades och varför
- **Togo:** filsidan (`Armoiries du Togo.svg`) har en **raderingsbegäran** på Commons ("Nothing in Commons:Copyright rules by territory/Togo … indicates that Togolese state symbols are inherently in the public domain"). Ingen fil läggs in så länge den är öppen.
- **Oman:** Commons-filen är märkt OGL-om; licensen går inte att bedöma här ([alla länder får kort](2026-12-11-alla-lander-far-kort.md)). Läggs inte in.
- **Indonesien, Tanzania och Zimbabwe:** SVG-filerna innehåller `foreignObject` (Indonesien, Zimbabwe) eller en inbäddad bild och en extern länk (Tanzania). Ingen fil ritas om eller rensas; de läggs inte in utan ett eget beslut.
- **Elfenbenskusten, São Tomé och Príncipe, Venezuela, Saint Lucia, Bhutan, Myanmar och Nordkorea:** över 1 MB per fil (1,0–1,8 MB). De tas i en egen omgång med ett beslut om filstorlek: hela uppsättningen är 41 MB, och en fil laddas bara när kortet öppnas.
- **Övriga länder** (Amerika, Asien, Oceanien, Europa och resten av Afrika och Västasien) är inte bedömda än och tas i omgång 2 och framåt. Licensmallarna är lästa men varje fil ska bedömas för sig (bland annat Dominica och Nicaragua, där filsidan bara anger `Attribution`, och Israel, som har `Insignia-Israel`).

## Osäkerhet att känna till
Nästan alla filer är märkta `insignia` (generell varning om att användningen av statliga symboler kan vara begränsad, oberoende av upphovsrätten), samma som för de 24 landskapsvapnen och de sex vapnen i #3361. Vapnen visas som information om landet, utan kommersiellt syfte. Vill DasKrokodil ha en säkrare linje tas de bort (ett emblem per land i `data/platser.json`, filen i `img/flags/`).

## Berör
#3471, #3205, #2553, `data/platser.json`, `data/sources.json`, `data/licenses.json`, `THIRD-PARTY-NOTICES.md`, `img/flags/*-arms.svg`, `docs/utkast/vapen-lander/vapen-lista.txt`.
