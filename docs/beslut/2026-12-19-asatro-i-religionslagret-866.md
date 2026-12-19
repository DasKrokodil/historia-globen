# 2026-12-19: Asatro (germansk och nordisk religion) i religionslagret (#866)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

## Problemet

Religionslagret visade ingen religion över Norden under vikingatiden (till exempel år 866). Cliopatrias danska, svenska och norska riken och de skandinaviska småkungadömena har ingen religion i faktarutan på Wikipedia, och Norges faktaruta har bara en nutida procentsiffra. Lagret hade bara en regel för kristnandet (Danmark 965, Sverige 1100, Norge ingen) och ingen för tiden före. Germansk och nordisk religion hade bara områden för saxarna 300–799, Stora Frisland 650–799 och Isländska fristaten 950–999.

## Beslut

1. **Ny regel i `tools/religioner.py`: `before`.** Ett rike i registret (`data/religions.json`, `polities`) kan ha `before = {religion, sources, until?, note?}`: religionen före kristnandet. Före året i rikets `conversion` (eller före `until` när riket saknar byte) har riket den religionen. Området är alltid osäkert (`sure = false`, streckad kant), eftersom religionen inte står i rikets faktaruta utan följer av källorna om kristnandet. Valideras som `conversion` (känd religion, minst en källa, svensk `note`), och ett trasigt värde stoppar bygget.
2. **Rikena som får `before` (germansk):** Scandinavian minor kingdoms (hela tiden, 523–1002; täcker 800–949 där inget annat rike fanns), Kingdom of Denmark och dess parentespost "(Kingdom of Denmark)", Kingdom of Sweden, Old Kingdom of Norway och Jaemtland. Källor: Old Norse religion och Christianization of Scandinavia (Wikipedia, öppnade 2026-12-19), för Norge även Olaf II of Norway.
3. **Kristnandeår per rike, var och ett ur en öppnad källa:** Danmark 965 och Sverige 1100 (som förut). **Norge 1030** (nytt): källorna skiljer sig, och det står öppet i rutan ("Källorna skiljer sig"): traditionen säger 995 (Olav Tryggvason) och 1024 (kristen lag), de flesta forskare tror att Olav II hade litet med kristnandet att göra, kristna kungar fanns redan från Håkon den gode, biskopssätena kom omkring 1100 och ärkestiftet 1154. 1030 är året Olav II föll och hans kult befäste kristendomen. **Jämtland 1050** (nytt): Frösöstenen anger 1030–1050, vi tar det senare året i spannet.
4. **Rutan** visar meningen i `before.note` (på användarens språk) för områden med religionen före bytet (`js/ui/legend.js`, `conversionNote`).
5. **Inte med:** Viking settlements (täcker Normandie, Rus, Brittiska öarna, Island och Grönland; kristnandet skiljer sig för varje del och ingen öppnad källa gäller alla, så de får en egen uppföljning) och North Sea Empire (faktarutan anger redan "Christianity, Norse paganism").

## Hur det kontrollerades

Cliopatria v0.2.1 (sha256 `fc6f0d1e…8fc0a`) och shapely 2.2.0: en ombyggnad före ändringen gav samma filer som på `main`. Efter ändringen visar `germansk` över Norden 600–1099 (osäkert) och kristendom bara från varje rikes år: till exempel 950 ingen kristen yta över Norden, 1000 bara Danmark, 1050 Danmark och Norge, från 1100 hela Norden. Ögonblicksbilderna räknas var 50:e år, så Norge visas kristet från bilden som börjar 1050. Antalet oöversatta texter är oförändrat. Nya prov: `tests/religioner-norden.test.mjs` och tillägg i `tests/religioner-test.py`.

Resultatet har inte granskats av någon människa efter källkontrollen (beslut 2026-10-30); uppgifterna står som de öppnade källorna säger.
